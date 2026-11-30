import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import type { PoolClient } from 'pg';
import { AuditLogRepository } from '../repositories/AuditLogRepository.js';
import { EquipmentRepository } from '../repositories/EquipmentRepository.js';
import { FaultTicketRepository } from '../repositories/FaultTicketRepository.js';
import { ReservationRepository } from '../repositories/ReservationRepository.js';
import { UserRepository } from '../repositories/UserRepository.js';
import { BCRYPT_COST } from '../services/UserService.js';
import { pool, withTransaction } from './pool.js';

export const DEMO_PASSWORD = 'LabCore!2026';

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;

const USERS = [
  { key: 'ali', fullName: 'Ali Demir', email: 'student@labcore.test', role: 'student', studentNo: '2309110001' },
  { key: 'zeynep', fullName: 'Zeynep Arslan', email: 'student2@labcore.test', role: 'student', studentNo: '2309110002' },
  { key: 'staff', fullName: 'Ayşe Yılmaz', email: 'staff@labcore.test', role: 'staff', studentNo: null },
  { key: 'mehmet', fullName: 'Mehmet Kaya', email: 'tech@labcore.test', role: 'technician', studentNo: null },
  { key: 'can', fullName: 'Can Öztürk', email: 'tech2@labcore.test', role: 'technician', studentNo: null },
  { key: 'admin', fullName: 'System Admin', email: 'admin@labcore.test', role: 'admin', studentNo: null },
] as const;

const B = 'B-Block Electronics Lab';
const A = 'A-Block IoT Lab';
const C = 'C-Block Digital Design Lab';
const M = 'C-Block Media Studio';

const EQUIPMENT = [
  ['LAB-101', 'Tektronix TBS1052C Digital Oscilloscope', 'Electronics', B, '50 MHz, 2-channel digital storage oscilloscope with 7-inch display.'],
  ['LAB-102', 'Rigol DP832 Programmable Power Supply', 'Electronics', B, 'Triple-output 30 V / 3 A linear bench power supply.'],
  ['LAB-103', 'Fluke 117 True-RMS Multimeter', 'Measurement', B, 'Handheld digital multimeter with non-contact voltage detection.'],
  ['LAB-104', 'Meta Quest 3 VR Headset', 'AR/VR', M, 'Standalone mixed-reality headset with two Touch Plus controllers.'],
  ['LAB-105', 'Raspberry Pi 5 8GB Starter Kit', 'Embedded Systems', A, 'Raspberry Pi 5 with active cooler, power supply and 64 GB microSD card.'],
  ['LAB-106', 'Canon EOS R50 Mirrorless Camera', 'Media', M, '24.2 MP APS-C camera with RF-S 18-45 mm kit lens.'],
  ['LAB-107', 'Arduino Uno R4 WiFi Kit', 'Microcontrollers', A, 'Arduino Uno R4 WiFi with breadboard, jumper wires and sensor set.'],
  ['LAB-108', 'Prusa MK4S 3D Printer', '3D Printing', C, 'FDM printer with 250 x 210 x 220 mm build volume and PEI spring-steel sheet.'],
  ['LAB-109', 'Cisco Catalyst 2960-X 24-Port Switch', 'Networking', A, '24-port Gigabit managed switch for VLAN and routing labs.'],
  ['LAB-110', 'ESP32-S3-DevKitC-1 Set (5 pcs)', 'Microcontrollers', A, 'Wi-Fi and Bluetooth LE development boards with 8 MB flash.'],
  ['LAB-111', 'Microsoft HoloLens 2', 'AR/VR', M, 'Untethered holographic headset for augmented-reality projects.'],
  ['LAB-112', 'Rode Wireless GO II Microphone Kit', 'Media', M, 'Dual-channel wireless microphone system with two transmitters.'],
] as const;

/** Inserts the demo users, equipment and a realistic reservation / ticket history with matching audit rows. */
async function insertDemoData(tx: PoolClient): Promise<void> {
  const users = new UserRepository();
  const equipment = new EquipmentRepository();
  const reservations = new ReservationRepository();
  const tickets = new FaultTicketRepository();
  const audit = new AuditLogRepository();
  const now = Date.now();
  const ago = (ms: number) => new Date(now - ms);
  const ahead = (ms: number) => new Date(now + ms);

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, BCRYPT_COST);
  const userId: Record<string, number> = {};
  for (const { key, ...user } of USERS) {
    userId[key] = (await users.insert(tx, { ...user, passwordHash })).id;
  }

  const equipmentId: Record<string, number> = {};
  for (const [assetCode, name, category, labLocation, description] of EQUIPMENT) {
    equipmentId[assetCode] = (await equipment.insert(tx, { assetCode, name, category, labLocation, description })).id;
  }
  const setStatus = (assetCode: string, status: 'reserved' | 'checked_out' | 'under_maintenance') =>
    equipment.setStatus(tx, equipmentId[assetCode]!, status);

  const logReservation = (id: number, actor: number, action: string, from: string | null, to: string, at: Date, details?: Record<string, unknown>) =>
    audit.insert(tx, { actorId: actor, entity: 'reservation', entityId: id, action, fromStatus: from, toStatus: to, details: details ?? null, createdAt: at });

  /** Creates an approved loan (request + approval) and returns its id with the audit rows for both steps. */
  const createLoan = async (borrower: string, assetCode: string, purpose: string, requestedAt: Date, dueAt: Date, outcome?: 'returned_ok' | 'returned_faulty', returnedAt?: Date) => {
    const checkedOutAt = new Date(requestedAt.getTime() + 2 * HOUR_MS);
    const id = await reservations.insert(tx, {
      userId: userId[borrower]!,
      equipmentId: equipmentId[assetCode]!,
      purpose,
      dueAt,
      status: outcome ?? 'approved',
      decidedBy: userId.staff,
      decidedAt: checkedOutAt,
      checkedOutAt,
      returnedAt: returnedAt ?? null,
      receivedBy: returnedAt ? userId.staff : null,
      createdAt: requestedAt,
    });
    await logReservation(id, userId[borrower]!, 'ReservationCreated', null, 'pending', requestedAt, { equipmentId: equipmentId[assetCode], dueAt: dueAt.toISOString() });
    await logReservation(id, userId.staff!, 'ReservationApproved', 'pending', 'approved', checkedOutAt);
    if (outcome && returnedAt) {
      const action = outcome === 'returned_ok' ? 'EquipmentReturnedOk' : 'EquipmentReturnedFaulty';
      await logReservation(id, userId.staff!, action, 'approved', outcome, returnedAt, { equipmentId: equipmentId[assetCode] });
    }
    return id;
  };

  // Two loans returned in good condition (equipment stays available).
  await createLoan('ali', 'LAB-101', 'Signal analysis for the Electronics II lab report', ago(20 * DAY_MS), ago(13 * DAY_MS), 'returned_ok', ago(14 * DAY_MS));
  await createLoan('zeynep', 'LAB-103', 'Measuring supply voltages for the IoT sensor node project', ago(12 * DAY_MS), ago(5 * DAY_MS), 'returned_ok', ago(6 * DAY_MS));

  // Earlier faulty return, ticket already resolved by Can Öztürk (equipment is available again).
  const oldFaultAt = ago(15 * DAY_MS);
  const oldLoan = await createLoan('ali', 'LAB-107', 'Smart-home prototype for the Embedded Systems course', ago(25 * DAY_MS), ago(18 * DAY_MS), 'returned_faulty', oldFaultAt);
  const resolvedCreatedAt = oldFaultAt;
  const resolvedAt = new Date(resolvedCreatedAt.getTime() + 26.5 * HOUR_MS);
  const resolvedTicket = await tickets.insert(tx, {
    equipmentId: equipmentId['LAB-107']!,
    reservationId: oldLoan,
    reportedBy: userId.staff!,
    assignedTo: userId.can!,
    issueDescription: 'USB-C connector is loose and the board resets when the cable moves.',
    priority: 'medium',
    status: 'resolved',
    resolutionNote: 'Re-soldered the USB-C connector and verified stable power and upload.',
    createdAt: resolvedCreatedAt,
    startedAt: new Date(resolvedCreatedAt.getTime() + 4 * HOUR_MS),
    resolvedAt,
  });
  const logTicket = (id: number, actor: number, action: string, from: string | null, to: string, at: Date, details?: Record<string, unknown>) =>
    audit.insert(tx, { actorId: actor, entity: 'fault_ticket', entityId: id, action, fromStatus: from, toStatus: to, details: details ?? null, createdAt: at });
  await logTicket(resolvedTicket, userId.staff!, 'FaultTicketCreated', null, 'open', resolvedCreatedAt, { priority: 'medium' });
  await logTicket(resolvedTicket, userId.staff!, 'FaultTicketAssigned', 'open', 'open', resolvedCreatedAt, { technicianId: userId.can, automatic: true });
  await logTicket(resolvedTicket, userId.can!, 'FaultTicketStarted', 'open', 'in_progress', new Date(resolvedCreatedAt.getTime() + 4 * HOUR_MS));
  await logTicket(resolvedTicket, userId.can!, 'FaultTicketResolved', 'in_progress', 'resolved', resolvedAt);

  // Recent faulty return: ticket in progress with Mehmet Kaya, equipment under maintenance.
  const faultAt = ago(2 * DAY_MS);
  const faultyLoan = await createLoan('zeynep', 'LAB-108', 'Printing enclosure parts for the Digital Design capstone', ago(9 * DAY_MS), ago(2 * DAY_MS), 'returned_faulty', faultAt);
  await setStatus('LAB-108', 'under_maintenance');
  const openTicket = await tickets.insert(tx, {
    equipmentId: equipmentId['LAB-108']!,
    reservationId: faultyLoan,
    reportedBy: userId.staff!,
    assignedTo: userId.mehmet!,
    issueDescription: 'Extruder clogs after a few minutes and the first layers fail to stick to the bed.',
    priority: 'high',
    status: 'in_progress',
    createdAt: faultAt,
    startedAt: new Date(faultAt.getTime() + 20 * HOUR_MS),
  });
  await logTicket(openTicket, userId.staff!, 'FaultTicketCreated', null, 'open', faultAt, { priority: 'high' });
  await logTicket(openTicket, userId.staff!, 'FaultTicketAssigned', 'open', 'open', faultAt, { technicianId: userId.mehmet, automatic: true });
  await logTicket(openTicket, userId.mehmet!, 'FaultTicketStarted', 'open', 'in_progress', new Date(faultAt.getTime() + 20 * HOUR_MS));

  // Currently checked out and not overdue (Ali).
  await createLoan('ali', 'LAB-104', 'Prototyping a VR campus tour for the Interaction Design course', ago(3 * DAY_MS), ahead(4 * DAY_MS));
  await setStatus('LAB-104', 'checked_out');

  // Checked out and overdue (Zeynep).
  await createLoan('zeynep', 'LAB-106', 'Filming the documentary project for Media Production', ago(10 * DAY_MS), ago(3 * DAY_MS));
  await setStatus('LAB-106', 'checked_out');

  // Pending request waiting for staff (Ali).
  const pendingAt = ago(3 * HOUR_MS);
  const pending = await reservations.insert(tx, {
    userId: userId.ali!,
    equipmentId: equipmentId['LAB-105']!,
    purpose: 'Running the object-detection demo for the AI course project',
    dueAt: ahead(7 * DAY_MS),
    createdAt: pendingAt,
  });
  await setStatus('LAB-105', 'reserved');
  await logReservation(pending, userId.ali!, 'ReservationCreated', null, 'pending', pendingAt, { equipmentId: equipmentId['LAB-105'] });
}

/** Seeds the demo data. Idempotent: does nothing when users already exist, unless `reset` truncates everything first. */
export async function seedDatabase(options: { reset?: boolean } = {}): Promise<boolean> {
  return withTransaction(async (tx) => {
    if (options.reset) {
      await tx.query(
        'TRUNCATE audit_logs, fault_tickets, reservations, equipment, users, user_sessions RESTART IDENTITY CASCADE',
      );
    } else {
      const { rows } = await tx.query<{ count: number }>('SELECT COUNT(*) AS count FROM users');
      if (rows[0]!.count > 0) return false;
    }
    await insertDemoData(tx);
    return true;
  });
}

function isMainModule(): boolean {
  return process.argv[1] !== undefined && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
}

if (isMainModule()) {
  seedDatabase({ reset: process.argv.includes('--reset') })
    .then((seeded) => console.log(seeded ? 'Demo data seeded' : 'Database already contains data (use --reset to start over)'))
    .catch((error) => {
      console.error(error);
      process.exitCode = 1;
    })
    .finally(() => pool.end());
}
