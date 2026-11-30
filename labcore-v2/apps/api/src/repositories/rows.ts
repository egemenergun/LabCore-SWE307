import type { EquipmentStatus, ReservationStatus, Role, TicketPriority, TicketStatus } from '@labcore/shared';

export interface UserRow {
  id: number;
  full_name: string;
  email: string;
  password_hash: string;
  role: Role;
  student_no: string | null;
  is_active: boolean;
  created_at: Date;
}

export interface EquipmentRow {
  id: number;
  asset_code: string;
  name: string;
  category: string;
  lab_location: string;
  description: string | null;
  status: EquipmentStatus;
  created_at: Date;
  updated_at: Date;
}

export interface ReservationRow {
  id: number;
  user_id: number;
  equipment_id: number;
  purpose: string;
  status: ReservationStatus;
  due_at: Date;
  decided_by: number | null;
  decided_at: Date | null;
  decision_note: string | null;
  checked_out_at: Date | null;
  returned_at: Date | null;
  received_by: number | null;
  created_at: Date;
}

/** Reservation joined with its borrower, equipment and deciding staff member. */
export interface ReservationDetailRow extends ReservationRow {
  user_full_name: string;
  user_email: string;
  user_student_no: string | null;
  asset_code: string;
  equipment_name: string;
  lab_location: string;
  decided_by_name: string | null;
}

export interface FaultTicketRow {
  id: number;
  equipment_id: number;
  reservation_id: number | null;
  reported_by: number;
  assigned_to: number | null;
  issue_description: string;
  priority: TicketPriority;
  status: TicketStatus;
  resolution_note: string | null;
  created_at: Date;
  started_at: Date | null;
  resolved_at: Date | null;
}

/** Ticket joined with its equipment, reporter and assignee. */
export interface FaultTicketDetailRow extends FaultTicketRow {
  asset_code: string;
  equipment_name: string;
  lab_location: string;
  reported_by_name: string;
  assigned_to_name: string | null;
}

export interface AuditLogRow {
  id: number;
  actor_id: number | null;
  actor_name: string | null;
  entity: 'equipment' | 'reservation' | 'fault_ticket' | 'user';
  entity_id: number;
  action: string;
  from_status: string | null;
  to_status: string | null;
  details: Record<string, unknown> | null;
  created_at: Date;
}
