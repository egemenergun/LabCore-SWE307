-- LabCore v2 — initial schema (PostgreSQL 16)
-- Owner: Egemen Efe Ergün (Backend) — reviewed by Muhammet Aytaç İpekel (Architecture)

CREATE TYPE user_role          AS ENUM ('student', 'staff', 'technician', 'admin');
CREATE TYPE equipment_status   AS ENUM ('available', 'reserved', 'checked_out', 'under_maintenance', 'retired');
CREATE TYPE reservation_status AS ENUM ('pending', 'approved', 'rejected', 'cancelled', 'returned_ok', 'returned_faulty');
CREATE TYPE ticket_status      AS ENUM ('open', 'in_progress', 'resolved');
CREATE TYPE ticket_priority    AS ENUM ('low', 'medium', 'high');

CREATE TABLE users (
    id             SERIAL PRIMARY KEY,
    full_name      TEXT NOT NULL,
    email          TEXT NOT NULL UNIQUE,
    password_hash  TEXT NOT NULL,
    role           user_role NOT NULL,
    student_no     TEXT UNIQUE,
    is_active      BOOLEAN NOT NULL DEFAULT TRUE,
    created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE equipment (
    id             SERIAL PRIMARY KEY,
    asset_code     TEXT NOT NULL UNIQUE,
    name           TEXT NOT NULL,
    category       TEXT NOT NULL,
    lab_location   TEXT NOT NULL,
    description    TEXT,
    status         equipment_status NOT NULL DEFAULT 'available',
    created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE reservations (
    id               SERIAL PRIMARY KEY,
    user_id          INT NOT NULL REFERENCES users(id),
    equipment_id     INT NOT NULL REFERENCES equipment(id),
    purpose          TEXT NOT NULL,
    status           reservation_status NOT NULL DEFAULT 'pending',
    due_at           TIMESTAMPTZ NOT NULL,
    decided_by       INT REFERENCES users(id),
    decided_at       TIMESTAMPTZ,
    decision_note    TEXT,
    checked_out_at   TIMESTAMPTZ,
    returned_at      TIMESTAMPTZ,
    received_by      INT REFERENCES users(id),
    created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- At most one active (pending/approved) reservation per equipment item.
CREATE UNIQUE INDEX uq_active_reservation_per_equipment
    ON reservations(equipment_id)
    WHERE status IN ('pending', 'approved');

CREATE INDEX idx_reservations_user   ON reservations(user_id);
CREATE INDEX idx_reservations_status ON reservations(status);

CREATE TABLE fault_tickets (
    id                 SERIAL PRIMARY KEY,
    equipment_id       INT NOT NULL REFERENCES equipment(id),
    reservation_id     INT REFERENCES reservations(id),
    reported_by        INT NOT NULL REFERENCES users(id),
    assigned_to        INT REFERENCES users(id),
    issue_description  TEXT NOT NULL,
    priority           ticket_priority NOT NULL DEFAULT 'medium',
    status             ticket_status NOT NULL DEFAULT 'open',
    resolution_note    TEXT,
    created_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
    started_at         TIMESTAMPTZ,
    resolved_at        TIMESTAMPTZ
);

CREATE INDEX idx_tickets_status      ON fault_tickets(status);
CREATE INDEX idx_tickets_assigned_to ON fault_tickets(assigned_to);

CREATE TABLE audit_logs (
    id           BIGSERIAL PRIMARY KEY,
    actor_id     INT REFERENCES users(id),
    entity       TEXT NOT NULL,
    entity_id    INT NOT NULL,
    action       TEXT NOT NULL,
    from_status  TEXT,
    to_status    TEXT,
    details      JSONB,
    created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_audit_entity ON audit_logs(entity, entity_id);

-- Session store used by connect-pg-simple
CREATE TABLE user_sessions (
    sid     VARCHAR NOT NULL PRIMARY KEY,
    sess    JSON NOT NULL,
    expire  TIMESTAMP(6) NOT NULL
);
CREATE INDEX idx_user_sessions_expire ON user_sessions(expire);
