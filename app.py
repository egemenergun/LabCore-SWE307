import sqlite3
import hashlib
from functools import wraps
from flask import Flask, render_template, request, redirect, url_for, session, flash
from database import init_db, DB_NAME

app = Flask(__name__)
app.secret_key = "labcore_swe307_secret_key_2026"

def get_db():
    conn = sqlite3.connect(DB_NAME)
    conn.row_factory = sqlite3.Row
    return conn

def hash_password(password: str) -> str:
    return hashlib.sha256(password.encode("utf-8")).hexdigest()

def login_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        if "user_id" not in session:
            return redirect(url_for("login"))
        return f(*args, **kwargs)
    return decorated

@app.route("/")
def index():
    if "user_id" in session:
        return redirect(url_for("dashboard"))
    return redirect(url_for("login"))

@app.route("/login", methods=["GET", "POST"])
def login():
    if request.method == "POST":
        email = request.form.get("email", "").strip()
        password = request.form.get("password", "").strip()

        conn = get_db()
        user = conn.execute(
            "SELECT * FROM users WHERE email = ? AND password_hash = ?",
            (email, hash_password(password)),
        ).fetchone()
        conn.close()

        if user:
            session["user_id"] = user["id"]
            session["full_name"] = user["full_name"]
            session["role"] = user["role"]
            flash(f"Hoş geldiniz, {user['full_name']}!", "success")
            return redirect(url_for("dashboard"))
        else:
            flash("Hatalı e-posta veya şifre girdiniz.", "danger")

    return render_template("login.html")

@app.route("/logout")
def logout():
    session.clear()
    flash("Oturum kapatıldı.", "info")
    return redirect(url_for("login"))

@app.route("/dashboard")
@login_required
def dashboard():
    conn = get_db()
    equipment_list = conn.execute("SELECT * FROM equipment ORDER BY asset_code ASC").fetchall()

    reservations = conn.execute("""
        SELECT r.*, u.full_name AS student_name, e.asset_code, e.name AS equipment_name
        FROM reservations r
        JOIN users u ON r.user_id = u.id
        JOIN equipment e ON r.equipment_id = e.id
        ORDER BY r.created_at DESC
    """).fetchall()

    fault_tickets = conn.execute("""
        SELECT f.*, e.asset_code, e.name AS equipment_name, e.lab_location, u.full_name AS reporter_name
        FROM fault_tickets f
        JOIN equipment e ON f.equipment_id = e.id
        JOIN users u ON f.reported_by = u.id
        ORDER BY f.created_at DESC
    """).fetchall()

    stats = {
        "total": len(equipment_list),
        "available": sum(1 for item in equipment_list if item["status"] == "available"),
        "checked_out": sum(1 for item in equipment_list if item["status"] in ("reserved", "checked_out")),
        "maintenance": sum(1 for item in equipment_list if item["status"] == "under_maintenance"),
    }
    conn.close()

    return render_template(
        "dashboard.html",
        equipment_list=equipment_list,
        reservations=reservations,
        fault_tickets=fault_tickets,
        stats=stats,
    )

# 1. Ogrenci: Ekipman Rezervasyon Talebi Olusturma
@app.route("/reserve/<int:equipment_id>", methods=["POST"])
@login_required
def reserve_equipment(equipment_id):
    if session.get("role") != "student":
        flash("Sadece öğrenciler ekipman talep edebilir.", "danger")
        return redirect(url_for("dashboard"))

    purpose = request.form.get("purpose", "").strip() or "Ders / Proje Çalışması"
    conn = get_db()
    item = conn.execute("SELECT * FROM equipment WHERE id = ?", (equipment_id,)).fetchone()

    if not item or item["status"] != "available":
        conn.close()
        flash("Bu ekipman şu anda müsait değil.", "warning")
        return redirect(url_for("dashboard"))

    conn.execute(
        "INSERT INTO reservations (user_id, equipment_id, purpose, status) VALUES (?, ?, ?, 'pending')",
        (session["user_id"], equipment_id, purpose),
    )
    conn.execute("UPDATE equipment SET status = 'reserved' WHERE id = ?", (equipment_id,))
    conn.commit()
    conn.close()

    flash(f"{item['asset_code']} için rezervasyon talebiniz oluşturuldu.", "success")
    return redirect(url_for("dashboard"))

# 2. Lab Gorevlisi: Talebi Onayla veya Reddet
@app.route("/reservation/<int:res_id>/<action>", methods=["POST"])
@login_required
def handle_reservation(res_id, action):
    if session.get("role") != "staff":
        flash("Bu işlem için Lab Görevlisi yetkisi gerekir.", "danger")
        return redirect(url_for("dashboard"))

    conn = get_db()
    res = conn.execute("SELECT * FROM reservations WHERE id = ?", (res_id,)).fetchone()
    if not res:
        conn.close()
        return redirect(url_for("dashboard"))

    if action == "approve":
        conn.execute("UPDATE reservations SET status = 'approved' WHERE id = ?", (res_id,))
        conn.execute("UPDATE equipment SET status = 'checked_out' WHERE id = ?", (res["equipment_id"],))
        flash("Talep onaylandı ve cihaz öğrenciye teslim edildi.", "success")
    elif action == "reject":
        conn.execute("UPDATE reservations SET status = 'rejected' WHERE id = ?", (res_id,))
        conn.execute("UPDATE equipment SET status = 'available' WHERE id = ?", (res["equipment_id"],))
        flash("Talep reddedildi, cihaz tekrar müsait duruma alındı.", "info")

    conn.commit()
    conn.close()
    return redirect(url_for("dashboard"))

# 3. Lab Gorevlisi: Iade Alma ve Otomatik Ariza Kaydi (Fault-Ticket) Tetikleme
@app.route("/return/<int:res_id>", methods=["POST"])
@login_required
def return_equipment(res_id):
    if session.get("role") != "staff":
        flash("Bu işlem için Lab Görevlisi yetkisi gerekir.", "danger")
        return redirect(url_for("dashboard"))

    condition = request.form.get("condition")
    issue_desc = request.form.get("issue_description", "").strip()

    conn = get_db()
    res = conn.execute("SELECT * FROM reservations WHERE id = ?", (res_id,)).fetchone()
    if not res:
        conn.close()
        return redirect(url_for("dashboard"))

    if condition == "ok":
        conn.execute("UPDATE reservations SET status = 'returned_ok' WHERE id = ?", (res_id,))
        conn.execute("UPDATE equipment SET status = 'available' WHERE id = ?", (res["equipment_id"],))
        flash("Cihaz sorunsuz teslim alındı ve tekrar kullanıma açıldı.", "success")
    elif condition == "faulty":
        description = issue_desc if issue_desc else "İade kontrolünde donanımsal arıza tespit edildi."
        conn.execute("UPDATE reservations SET status = 'returned_faulty' WHERE id = ?", (res_id,))
        conn.execute("UPDATE equipment SET status = 'under_maintenance' WHERE id = ?", (res["equipment_id"],))
        conn.execute(
            """INSERT INTO fault_tickets (equipment_id, reservation_id, reported_by, issue_description, ticket_status)
               VALUES (?, ?, ?, ?, 'open')""",
            (res["equipment_id"], res_id, session["user_id"], description),
        )
        flash("Arızalı iade kaydedildi! Cihaz bakıma alındı ve otomatik arıza kaydı (ticket) açıldı.", "warning")

    conn.commit()
    conn.close()
    return redirect(url_for("dashboard"))

# 4. Teknisyen: Ariza Kaydini Isleme Alma ve Cozme
@app.route("/ticket/<int:ticket_id>/<action>", methods=["POST"])
@login_required
def update_ticket(ticket_id, action):
    if session.get("role") != "technician":
        flash("Bu işlem için Teknisyen yetkisi gerekir.", "danger")
        return redirect(url_for("dashboard"))

    conn = get_db()
    ticket = conn.execute("SELECT * FROM fault_tickets WHERE id = ?", (ticket_id,)).fetchone()
    if not ticket:
        conn.close()
        return redirect(url_for("dashboard"))

    if action == "progress":
        conn.execute("UPDATE fault_tickets SET ticket_status = 'in_progress' WHERE id = ?", (ticket_id,))
        flash("Arıza kaydı işleme alındı.", "info")
    elif action == "resolve":
        conn.execute(
            "UPDATE fault_tickets SET ticket_status = 'resolved', resolved_at = CURRENT_TIMESTAMP WHERE id = ?",
            (ticket_id,),
        )
        conn.execute("UPDATE equipment SET status = 'available' WHERE id = ?", (ticket["equipment_id"],))
        flash("Arıza giderildi! Cihaz tekrar 'Müsait' olarak güncellendi.", "success")

    conn.commit()
    conn.close()
    return redirect(url_for("dashboard"))

if __name__ == "__main__":
    init_db()
    app.run(debug=True)