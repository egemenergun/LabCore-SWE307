/**
 * @labcore/shared — the single source of truth for domain enums, DTO types,
 * request validation schemas (Zod) and state-machine transition tables.
 * Used by BOTH apps/api (validation + rules) and apps/web (forms + allowed actions).
 *
 * Owner: Muhammet Aytaç İpekel (System Architect)
 */
import { z } from 'zod';

/* ------------------------------------------------------------------ */
/* Enums                                                               */
/* ------------------------------------------------------------------ */

export const ROLES = ['student', 'staff', 'technician', 'admin'] as const;
export type Role = (typeof ROLES)[number];

export const EQUIPMENT_STATUSES = ['available', 'reserved', 'checked_out', 'under_maintenance', 'retired'] as const;
export type EquipmentStatus = (typeof EQUIPMENT_STATUSES)[number];

export const RESERVATION_STATUSES = ['pending', 'approved', 'rejected', 'cancelled', 'returned_ok', 'returned_faulty'] as const;
export type ReservationStatus = (typeof RESERVATION_STATUSES)[number];

export const TICKET_STATUSES = ['open', 'in_progress', 'resolved'] as const;
export type TicketStatus = (typeof TICKET_STATUSES)[number];

export const TICKET_PRIORITIES = ['low', 'medium', 'high'] as const;
export type TicketPriority = (typeof TICKET_PRIORITIES)[number];

/* ------------------------------------------------------------------ */
/* Business rules (constants referenced by the decision table)         */
/* ------------------------------------------------------------------ */

export const BUSINESS_RULES = {
  /** A student may hold at most this many active (pending + approved) reservations. */
  MAX_ACTIVE_RESERVATIONS_PER_STUDENT: 3,
  /** Default loan period when the student does not choose a due date. */
  DEFAULT_LOAN_DAYS: 7,
  /** Maximum loan period a student may request. */
  MAX_LOAN_DAYS: 14,
} as const;

/* ------------------------------------------------------------------ */
/* State machines (State pattern — transition tables)                  */
/* ------------------------------------------------------------------ */

export type ReservationAction = 'cancel' | 'approve' | 'reject' | 'return_ok' | 'return_faulty';
export type TicketAction = 'assign' | 'start' | 'resolve';

/** Allowed reservation transitions: from-status -> action -> to-status. */
export const RESERVATION_TRANSITIONS: Record<ReservationStatus, Partial<Record<ReservationAction, ReservationStatus>>> = {
  pending: { cancel: 'cancelled', approve: 'approved', reject: 'rejected' },
  approved: { return_ok: 'returned_ok', return_faulty: 'returned_faulty' },
  rejected: {},
  cancelled: {},
  returned_ok: {},
  returned_faulty: {},
};

/** Which role may perform each reservation action. */
export const RESERVATION_ACTION_ROLES: Record<ReservationAction, Role[]> = {
  cancel: ['student'],
  approve: ['staff', 'admin'],
  reject: ['staff', 'admin'],
  return_ok: ['staff', 'admin'],
  return_faulty: ['staff', 'admin'],
};

/** Allowed ticket transitions. 'assign' keeps the status (open -> open, in_progress -> in_progress). */
export const TICKET_TRANSITIONS: Record<TicketStatus, Partial<Record<TicketAction, TicketStatus>>> = {
  open: { assign: 'open', start: 'in_progress' },
  in_progress: { assign: 'in_progress', resolve: 'resolved' },
  resolved: {},
};

export const TICKET_ACTION_ROLES: Record<TicketAction, Role[]> = {
  assign: ['staff', 'admin'],
  start: ['technician'],
  resolve: ['technician'],
};

/** Equipment status implied by each reservation status (used by the reservation service). */
export const EQUIPMENT_STATUS_AFTER_RESERVATION: Partial<Record<ReservationStatus, EquipmentStatus>> = {
  pending: 'reserved',
  approved: 'checked_out',
  rejected: 'available',
  cancelled: 'available',
  returned_ok: 'available',
  returned_faulty: 'under_maintenance',
};

export function canTransitionReservation(from: ReservationStatus, action: ReservationAction): boolean {
  return RESERVATION_TRANSITIONS[from][action] !== undefined;
}

export function canTransitionTicket(from: TicketStatus, action: TicketAction): boolean {
  return TICKET_TRANSITIONS[from][action] !== undefined;
}

/* ------------------------------------------------------------------ */
/* DTOs (API response shapes — camelCase, ISO-8601 date strings)       */
/* ------------------------------------------------------------------ */

export interface UserDTO {
  id: number;
  fullName: string;
  email: string;
  role: Role;
  studentNo: string | null;
  isActive: boolean;
}

export interface EquipmentDTO {
  id: number;
  assetCode: string;
  name: string;
  category: string;
  labLocation: string;
  description: string | null;
  status: EquipmentStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ReservationDTO {
  id: number;
  status: ReservationStatus;
  purpose: string;
  dueAt: string;
  createdAt: string;
  decidedAt: string | null;
  decisionNote: string | null;
  checkedOutAt: string | null;
  returnedAt: string | null;
  /** true when status === 'approved' and dueAt is in the past (derived, not stored). */
  isOverdue: boolean;
  user: { id: number; fullName: string; email: string; studentNo: string | null };
  equipment: { id: number; assetCode: string; name: string; labLocation: string };
  decidedBy: { id: number; fullName: string } | null;
}

export interface FaultTicketDTO {
  id: number;
  status: TicketStatus;
  priority: TicketPriority;
  issueDescription: string;
  resolutionNote: string | null;
  createdAt: string;
  startedAt: string | null;
  resolvedAt: string | null;
  reservationId: number | null;
  equipment: { id: number; assetCode: string; name: string; labLocation: string };
  reportedBy: { id: number; fullName: string };
  assignedTo: { id: number; fullName: string } | null;
}

export interface AuditLogDTO {
  id: number;
  entity: 'equipment' | 'reservation' | 'fault_ticket' | 'user';
  entityId: number;
  action: string;
  fromStatus: string | null;
  toStatus: string | null;
  details: Record<string, unknown> | null;
  createdAt: string;
  actor: { id: number; fullName: string } | null;
}

export interface EquipmentDetailDTO extends EquipmentDTO {
  reservations: ReservationDTO[];
  tickets: FaultTicketDTO[];
}

export interface DashboardStatsDTO {
  equipment: { total: number; available: number; reserved: number; checkedOut: number; underMaintenance: number; retired: number };
  reservations: { pending: number; active: number; overdue: number };
  tickets: { open: number; inProgress: number; resolvedLast30Days: number; avgResolutionHours: number | null };
  /** Equipment with the most fault tickets (top 5), for the reports panel. */
  mostFaultyEquipment: { equipmentId: number; assetCode: string; name: string; ticketCount: number }[];
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

/** Error envelope for every non-2xx response. */
export interface ApiErrorBody {
  error: {
    code: 'VALIDATION_ERROR' | 'UNAUTHENTICATED' | 'FORBIDDEN' | 'NOT_FOUND' | 'CONFLICT' | 'RATE_LIMITED' | 'INTERNAL';
    message: string;
    details?: unknown;
  };
}

/* ------------------------------------------------------------------ */
/* Request schemas (Zod)                                               */
/* ------------------------------------------------------------------ */

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid e-mail address'),
  password: z.string().min(1, 'Password is required'),
});
export type LoginInput = z.infer<typeof loginSchema>;

const pagination = {
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
};

export const equipmentQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  status: z.enum(EQUIPMENT_STATUSES).optional(),
  category: z.string().trim().max(60).optional(),
  ...pagination,
});
export type EquipmentQuery = z.infer<typeof equipmentQuerySchema>;

export const createEquipmentSchema = z.object({
  assetCode: z.string().trim().regex(/^LAB-\d{3,4}$/, 'Asset code must look like LAB-101'),
  name: z.string().trim().min(2).max(120),
  category: z.string().trim().min(2).max(60),
  labLocation: z.string().trim().min(2).max(120),
  description: z.string().trim().max(500).optional().nullable(),
});
export type CreateEquipmentInput = z.infer<typeof createEquipmentSchema>;

export const updateEquipmentSchema = createEquipmentSchema.partial().refine((v) => Object.keys(v).length > 0, {
  message: 'At least one field must be provided',
});
export type UpdateEquipmentInput = z.infer<typeof updateEquipmentSchema>;

export const reservationQuerySchema = z.object({
  status: z.enum(RESERVATION_STATUSES).optional(),
  /** 'active' = pending + approved; 'overdue' = approved and past due. */
  view: z.enum(['all', 'active', 'overdue', 'history']).default('all'),
  ...pagination,
});
export type ReservationQuery = z.infer<typeof reservationQuerySchema>;

export const createReservationSchema = z.object({
  equipmentId: z.coerce.number().int().positive(),
  purpose: z.string().trim().min(3, 'Please describe the purpose (min. 3 characters)').max(300),
  /** ISO date string; optional — defaults to now + DEFAULT_LOAN_DAYS. Must be in the future and within MAX_LOAN_DAYS. */
  dueAt: z.string().datetime({ offset: true }).optional(),
});
export type CreateReservationInput = z.infer<typeof createReservationSchema>;

export const rejectReservationSchema = z.object({
  reason: z.string().trim().min(3, 'Please give a reason').max(300),
});
export type RejectReservationInput = z.infer<typeof rejectReservationSchema>;

export const returnReservationSchema = z.discriminatedUnion('condition', [
  z.object({ condition: z.literal('ok') }),
  z.object({
    condition: z.literal('faulty'),
    issueDescription: z.string().trim().min(5, 'Describe the fault (min. 5 characters)').max(1000),
    priority: z.enum(TICKET_PRIORITIES).default('medium'),
  }),
]);
export type ReturnReservationInput = z.infer<typeof returnReservationSchema>;

export const ticketQuerySchema = z.object({
  status: z.enum(TICKET_STATUSES).optional(),
  priority: z.enum(TICKET_PRIORITIES).optional(),
  assignedTo: z.union([z.literal('me'), z.coerce.number().int().positive()]).optional(),
  ...pagination,
});
export type TicketQuery = z.infer<typeof ticketQuerySchema>;

export const assignTicketSchema = z.object({
  technicianId: z.coerce.number().int().positive(),
});
export type AssignTicketInput = z.infer<typeof assignTicketSchema>;

export const resolveTicketSchema = z.object({
  resolutionNote: z.string().trim().min(5, 'Describe what was fixed (min. 5 characters)').max(1000),
});
export type ResolveTicketInput = z.infer<typeof resolveTicketSchema>;

export const userQuerySchema = z.object({
  role: z.enum(ROLES).optional(),
});

export const createUserSchema = z.object({
  fullName: z.string().trim().min(3).max(100),
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  role: z.enum(ROLES),
  studentNo: z.string().trim().regex(/^\d{10}$/, 'Student number must be 10 digits').optional().nullable(),
});
export type CreateUserInput = z.infer<typeof createUserSchema>;

export const updateUserSchema = z.object({
  role: z.enum(ROLES).optional(),
  isActive: z.boolean().optional(),
});
export type UpdateUserInput = z.infer<typeof updateUserSchema>;

export const auditQuerySchema = z.object({
  entity: z.enum(['equipment', 'reservation', 'fault_ticket', 'user']).optional(),
  entityId: z.coerce.number().int().positive().optional(),
  ...pagination,
});

/* ------------------------------------------------------------------ */
/* Display helpers (shared labels so UI and docs use the same words)   */
/* ------------------------------------------------------------------ */

export const STATUS_LABELS: Record<EquipmentStatus | ReservationStatus | TicketStatus, string> = {
  available: 'Available',
  reserved: 'Reserved',
  checked_out: 'Checked out',
  under_maintenance: 'Under maintenance',
  retired: 'Retired',
  pending: 'Pending',
  approved: 'Checked out',
  rejected: 'Rejected',
  cancelled: 'Cancelled',
  returned_ok: 'Returned',
  returned_faulty: 'Returned (faulty)',
  open: 'Open',
  in_progress: 'In progress',
  resolved: 'Resolved',
};

export const ROLE_LABELS: Record<Role, string> = {
  student: 'Student',
  staff: 'Lab Staff',
  technician: 'Technician',
  admin: 'Administrator',
};
