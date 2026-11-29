import sqlite3
import hashlib

DB_NAME = "labcore.db"

def hash_password(password: str) -> str:
    return hashlib.sha256(password.encode("utf-8")).hexdigest()

def get_db():
    conn = sqlite3.connect(DB_NAME)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db()
    cursor = conn.cursor()

    # 1. Kullanicilar Tablosu (Ogrenci, Lab Gorevlisi, Teknisyen)
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            full_name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL,
            role TEXT NOT NULL CHECK(role IN ('student', 'staff', 'technician'))
        )
    """)

    # 2. Laboratuvar Ekipmanlari Tablosu
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS equipment (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            asset_code TEXT UNIQUE NOT NULL,
            name TEXT NOT NULL,
            category TEXT NOT NULL,
            lab_location TEXT NOT NULL,
            status TEXT NOT NULL DEFAULT 'available'
                CHECK(status IN ('available', 'reserved', 'checked_out', 'under_maintenance'))
        )
    """)

    # 3. Rezervasyon ve Odunc Alma Tablosu
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS reservations (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            equipment_id INTEGER NOT NULL,
            purpose TEXT NOT NULL,
            status TEXT NOT NULL DEFAULT 'pending'
                CHECK(status IN ('pending', 'approved', 'rejected', 'returned_ok', 'returned_faulty')),
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id),
            FOREIGN KEY (equipment_id) REFERENCES equipment(id)
        )
    """)

    # 4. Otomatik Ariza ve Bakim Kayitlari Tablosu
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS fault_tickets (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            equipment_id INTEGER NOT NULL,
            reservation_id INTEGER,
            reported_by INTEGER NOT NULL,
            issue_description TEXT NOT NULL,
            ticket_status TEXT NOT NULL DEFAULT 'open'
                CHECK(ticket_status IN ('open', 'in_progress', 'resolved')),
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            resolved_at TIMESTAMP,
            FOREIGN KEY (equipment_id) REFERENCES equipment(id),
            FOREIGN KEY (reservation_id) REFERENCES reservations(id),
            FOREIGN KEY (reported_by) REFERENCES users(id)
        )
    """)

    # Ornek Kullanicilar (Demo girisleri icin)
    demo_users = [
        ("Egemen Efe Ergun (Ogrenci)", "student@istinye.edu.tr", hash_password("1234"), "student"),
        ("Ayse Yilmaz (Lab Gorevlisi)", "staff@istinye.edu.tr", hash_password("1234"), "staff"),
        ("Mehmet Kaya (Teknisyen)", "tech@istinye.edu.tr", hash_password("1234"), "technician"),
    ]
    cursor.executemany(
        "INSERT OR IGNORE INTO users (full_name, email, password_hash, role) VALUES (?, ?, ?, ?)",
        demo_users,
    )

    # Ornek Laboratuvar Ekipmanlari
    demo_equipment = [
        ("LAB-101", "Rigol DS1054Z Dijital Osiloskop", "Elektronik", "B-Blok Elektronik Lab", "available"),
        ("LAB-102", "Raspberry Pi 5 Gelistirme Kiti (8GB)", "Gomulu Sistem", "A-Blok IoT Lab", "available"),
        ("LAB-103", "Arduino Mega 2560 Sensor Seti", "Mikrodenetleyici", "A-Blok IoT Lab", "available"),
        ("LAB-104", "Meta Quest 3 VR Baslik", "AR / VR", "C-Blok Dijital Tasarim Lab", "available"),
        ("LAB-105", "Canon EOS R50 Kamera + Tripod", "Medya", "C-Blok Medya Studyosu", "available"),
        ("LAB-106", "Fluke 117 Dijital Multimetre", "Olcum Cihazi", "B-Blok Elektronik Lab", "available"),
    ]
    cursor.executemany(
        "INSERT OR IGNORE INTO equipment (asset_code, name, category, lab_location, status) VALUES (?, ?, ?, ?, ?)",
        demo_equipment,
    )

    conn.commit()
    conn.close()
    print("Veritabani basariyla kuruldu: labcore.db")

if __name__ == "__main__":
    init_db()