# LabCore — Smart Campus & Lab Equipment Checkout and Automated Fault Management System

**Course:** SWE307 – Software Systems Analysis and Design (Fall 2026)  
**Institution:** İstinye University  
**Group:** Group 18 (`LabCore`)  
**Repository:** <https://github.com/egemenergun/LabCore-SWE307>

> **The final system is in [`labcore-v2/`](labcore-v2/).** It is a React + Node.js + PostgreSQL application, with the report, slides, video and team notes; see [`labcore-v2/README.md`](labcore-v2/README.md).
>
> The files in this root folder (`app.py`, `database.py`, `templates/`, `test_app.py`) are the **iteration-1 prototype** (Flask + SQLite). They are kept unchanged because the report refers to them: the two-iteration process in section 5.5 and alternative A5 in section 5.9. The rest of this page describes that prototype.

---

## 1. Project Overview
**LabCore** is a role-based web application designed to digitize university laboratory equipment inventory, student reservation workflows, staff handover/return inspections, and automated maintenance ticket generation. When a laboratory staff member flags a returned device as faulty, the system automatically locks the equipment into `under_maintenance` status and generates an open `fault_ticket` assigned to technical staff.

---

## 2. Team Members & Roles (Group 18)

| Student ID | Name Surname | Primary Role | Key Responsibilities |
| :--- | :--- | :--- | :--- |
| `2309111072` | **Egemen Efe Ergün** *(Leader)* | Backend Developer | Flask backend, SQLite schema, authentication, automated fault-ticket workflow |
| `2509111066` | **Muhammet Aytaç İpekel** | System Architect | System architecture, ER diagram, UML & DFD analysis/design models |
| `2309011086` | **Kerem Albayrak** | Business Analyst | Problem definition, scope, stakeholder analysis, Fishbone & requirements |
| `2309111030` | **İlyas Güney** | QA / Test Engineer | Test plan, test cases, defect verification, screenshots & setup guide |
| `2309111034` | **Ertuğrul Doğan** | UX/UI Designer | User flows, wireframes, usability improvements & presentation slides |
| `2309111057` | **Berke Göçü** | Value / Finance Analyst | Weighted decision matrix, 5-dimension feasibility (incl. KVKK), NPV/ROI/Payback |
| `2309111047` | **Emin İbrahimoğlu** | Frontend Developer | UI implementation, HTML/CSS templates & academic literature review |
| `2409011057` | **Deniz Çalışkan** | Project Manager | Project planning, SDLC justification, WBS, Gantt/PERT, CPM & contribution matrix |

---

## 3. System Architecture & Database Schema
- **Backend:** Python 3, Flask (`app.py`)
- **Frontend:** HTML5, Bootstrap 5, Jinja2 Templates (`templates/`)
- **Database:** SQLite3 (`database.py` -> `labcore.db`) with 4 normalized tables:
  1. `users` (`id`, `full_name`, `email`, `password_hash`, `role`)
  2. `equipment` (`id`, `asset_code`, `name`, `category`, `lab_location`, `status`)
  3. `reservations` (`id`, `user_id`, `equipment_id`, `purpose`, `status`, `created_at`)
  4. `fault_tickets` (`id`, `equipment_id`, `reservation_id`, `reported_by`, `issue_description`, `ticket_status`, `created_at`, `resolved_at`)

---

## 4. Setup & Run Instructions

1. **Install dependencies:**

       pip install -r requirements.txt

2. **Initialize the SQLite database with sample seed data:**

       python database.py

3. **Start the web server:**

       python app.py

4. **Open in browser:** Navigate to `http://127.0.0.1:5000`

### Demo Login Credentials
| Role | Email | Password |
| :--- | :--- | :--- |
| **Student** | `student@istinye.edu.tr` | `1234` |
| **Lab Staff** | `staff@istinye.edu.tr` | `1234` |
| **Technician** | `tech@istinye.edu.tr` | `1234` |

---

## 5. Automated Testing
Run the automated workflow test suite (`unittest`) to verify authentication, reservation, automated fault-ticket creation, and technician resolution:

    python test_app.py