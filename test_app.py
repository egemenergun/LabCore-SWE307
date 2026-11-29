import os
import unittest
import database
import app as labcore_app

TEST_DB = "test_labcore.db"

class LabCoreWorkflowTest(unittest.TestCase):
    def setUp(self):
        database.DB_NAME = TEST_DB
        labcore_app.DB_NAME = TEST_DB
        if os.path.exists(TEST_DB):
            os.remove(TEST_DB)
        database.init_db()
        labcore_app.app.config["TESTING"] = True
        self.client = labcore_app.app.test_client()

    def tearDown(self):
        if os.path.exists(TEST_DB):
            os.remove(TEST_DB)

    def login(self, email, password):
        return self.client.post(
            "/login",
            data={"email": email, "password": password},
            follow_redirects=True,
        )

    def test_01_authentication_and_invalid_login(self):
        res_bad = self.login("student@istinye.edu.tr", "wrongpass")
        self.assertIn("Hatalı e-posta veya şifre".encode("utf-8"), res_bad.data)

        res_ok = self.login("student@istinye.edu.tr", "1234")
        self.assertIn("LabCore Kontrol Paneli".encode("utf-8"), res_ok.data)

    def test_02_student_equipment_reservation(self):
        self.login("student@istinye.edu.tr", "1234")
        self.client.post(
            "/reserve/1",
            data={"purpose": "SWE307 Unit Test"},
            follow_redirects=True,
        )
        conn = database.get_db()
        item = conn.execute("SELECT status FROM equipment WHERE id = 1").fetchone()
        res = conn.execute("SELECT status FROM reservations WHERE equipment_id = 1").fetchone()
        conn.close()

        self.assertEqual(item["status"], "reserved")
        self.assertEqual(res["status"], "pending")

    def test_03_staff_approval_and_automated_fault_ticket(self):
        # 1. Ogrenci rezervasyon yapar
        self.login("student@istinye.edu.tr", "1234")
        self.client.post("/reserve/1", data={"purpose": "Lab Experiment"}, follow_redirects=True)

        # 2. Lab gorevlisi onaylar ve ardindan arizali iade alir
        self.login("staff@istinye.edu.tr", "1234")
        self.client.post("/reservation/1/approve", follow_redirects=True)
        self.client.post(
            "/return/1",
            data={"condition": "faulty", "issue_description": "Screen calibration failure"},
            follow_redirects=True,
        )

        conn = database.get_db()
        item = conn.execute("SELECT status FROM equipment WHERE id = 1").fetchone()
        ticket = conn.execute("SELECT * FROM fault_tickets WHERE equipment_id = 1").fetchone()
        conn.close()

        self.assertEqual(item["status"], "under_maintenance")
        self.assertIsNotNone(ticket)
        self.assertEqual(ticket["ticket_status"], "open")
        self.assertEqual(ticket["issue_description"], "Screen calibration failure")

    def test_04_technician_resolves_fault_ticket(self):
        self.login("student@istinye.edu.tr", "1234")
        self.client.post("/reserve/1", data={"purpose": "Circuit Test"}, follow_redirects=True)

        self.login("staff@istinye.edu.tr", "1234")
        self.client.post("/reservation/1/approve", follow_redirects=True)
        self.client.post(
            "/return/1",
            data={"condition": "faulty", "issue_description": "Power cable damaged"},
            follow_redirects=True,
        )

        # 3. Teknisyen arizayi cozer ve cihazi tekrar musait yapar
        self.login("tech@istinye.edu.tr", "1234")
        self.client.post("/ticket/1/resolve", follow_redirects=True)

        conn = database.get_db()
        item = conn.execute("SELECT status FROM equipment WHERE id = 1").fetchone()
        ticket = conn.execute("SELECT ticket_status FROM fault_tickets WHERE id = 1").fetchone()
        conn.close()

        self.assertEqual(ticket["ticket_status"], "resolved")
        self.assertEqual(item["status"], "available")

if __name__ == "__main__":
    unittest.main(verbosity=2)