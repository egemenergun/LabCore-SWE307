import type { AuditLogDTO, EquipmentDTO, FaultTicketDTO, ReservationDTO, UserDTO } from '@labcore/shared';
import type {
  AuditLogRow,
  EquipmentRow,
  FaultTicketDetailRow,
  ReservationDetailRow,
  UserRow,
} from './repositories/rows.js';

const iso = (date: Date | null): string | null => (date ? date.toISOString() : null);

export function toUserDTO(row: UserRow): UserDTO {
  return {
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    role: row.role,
    studentNo: row.student_no,
    isActive: row.is_active,
  };
}

export function toEquipmentDTO(row: EquipmentRow): EquipmentDTO {
  return {
    id: row.id,
    assetCode: row.asset_code,
    name: row.name,
    category: row.category,
    labLocation: row.lab_location,
    description: row.description,
    status: row.status,
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
  };
}

export function toReservationDTO(row: ReservationDetailRow, now: Date = new Date()): ReservationDTO {
  return {
    id: row.id,
    status: row.status,
    purpose: row.purpose,
    dueAt: row.due_at.toISOString(),
    createdAt: row.created_at.toISOString(),
    decidedAt: iso(row.decided_at),
    decisionNote: row.decision_note,
    checkedOutAt: iso(row.checked_out_at),
    returnedAt: iso(row.returned_at),
    isOverdue: row.status === 'approved' && row.due_at.getTime() < now.getTime(),
    user: { id: row.user_id, fullName: row.user_full_name, email: row.user_email, studentNo: row.user_student_no },
    equipment: { id: row.equipment_id, assetCode: row.asset_code, name: row.equipment_name, labLocation: row.lab_location },
    decidedBy: row.decided_by !== null && row.decided_by_name !== null ? { id: row.decided_by, fullName: row.decided_by_name } : null,
  };
}

export function toFaultTicketDTO(row: FaultTicketDetailRow): FaultTicketDTO {
  return {
    id: row.id,
    status: row.status,
    priority: row.priority,
    issueDescription: row.issue_description,
    resolutionNote: row.resolution_note,
    createdAt: row.created_at.toISOString(),
    startedAt: iso(row.started_at),
    resolvedAt: iso(row.resolved_at),
    reservationId: row.reservation_id,
    equipment: { id: row.equipment_id, assetCode: row.asset_code, name: row.equipment_name, labLocation: row.lab_location },
    reportedBy: { id: row.reported_by, fullName: row.reported_by_name },
    assignedTo: row.assigned_to !== null && row.assigned_to_name !== null ? { id: row.assigned_to, fullName: row.assigned_to_name } : null,
  };
}

export function toAuditLogDTO(row: AuditLogRow): AuditLogDTO {
  return {
    id: row.id,
    entity: row.entity,
    entityId: row.entity_id,
    action: row.action,
    fromStatus: row.from_status,
    toStatus: row.to_status,
    details: row.details,
    createdAt: row.created_at.toISOString(),
    actor: row.actor_id !== null && row.actor_name !== null ? { id: row.actor_id, fullName: row.actor_name } : null,
  };
}
