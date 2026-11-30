import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { FaultTicketRepository } from '../src/repositories/FaultTicketRepository.js';
import {
  ACCOUNTS,
  checkOut,
  closeDatabase,
  createStudentAgent,
  equipmentIdOf,
  equipmentStatusOf,
  loginAs,
  resetDatabase,
  type Agent,
} from './helpers.js';

interface AuditItem {
  action: string;
  fromStatus: string | null;
  toStatus: string | null;
}

describe('faulty return workflow (one transaction)', () => {
  let staff: Agent;
  let admin: Agent;
  let student: Agent;

  beforeAll(async () => {
    await resetDatabase();
    staff = await loginAs(ACCOUNTS.staff);
    admin = await loginAs(ACCOUNTS.admin);
    student = (await createStudentAgent(admin)).agent;
  });
  afterAll(closeDatabase);
  afterEach(() => vi.restoreAllMocks());

  async function auditActions(entity: string, entityId: number): Promise<string[]> {
    const res = await staff.get('/api/audit-logs').query({ entity, entityId }).expect(200);
    return (res.body.items as AuditItem[]).map((row) => row.action);
  }

  it('faulty return creates exactly one ticket, locks the equipment and auto-assigns the least-loaded technician', async () => {
    const equipmentId = await equipmentIdOf(staff, 'LAB-111');
    const reservationId = await checkOut(student, staff, equipmentId);

    const res = await staff
      .post(`/api/reservations/${reservationId}/return`)
      .send({ condition: 'faulty', issueDescription: 'Left lens is cracked', priority: 'high' })
      .expect(200);

    expect(res.body.reservation.status).toBe('returned_faulty');
    expect(res.body.ticket).toMatchObject({
      status: 'open',
      priority: 'high',
      issueDescription: 'Left lens is cracked',
      reservationId,
      equipment: { assetCode: 'LAB-111' },
      reportedBy: { fullName: 'Ayşe Yılmaz' },
      // seed: Mehmet has 1 in-progress ticket, Can has none -> Can is the least loaded
      assignedTo: { fullName: 'Can Öztürk' },
    });
    expect(await equipmentStatusOf(staff, equipmentId)).toBe('under_maintenance');

    const detail = await staff.get(`/api/equipment/${equipmentId}`).expect(200);
    expect(detail.body.tickets).toHaveLength(1);
  });

  it('the faulty return writes audit rows for the reservation and the ticket', async () => {
    const equipmentId = await equipmentIdOf(staff, 'LAB-111');
    const detail = await staff.get(`/api/equipment/${equipmentId}`).expect(200);
    const ticketId = detail.body.tickets[0].id;
    const reservationId = detail.body.tickets[0].reservationId;

    expect(await auditActions('reservation', reservationId)).toEqual(
      expect.arrayContaining(['ReservationCreated', 'ReservationApproved', 'EquipmentReturnedFaulty']),
    );
    const ticketActions = await auditActions('fault_ticket', ticketId);
    expect(ticketActions).toEqual(expect.arrayContaining(['FaultTicketCreated', 'FaultTicketAssigned']));
    const returned = await staff.get('/api/audit-logs').query({ entity: 'reservation', entityId: reservationId }).expect(200);
    expect(returned.body.items[0]).toMatchObject({ action: 'EquipmentReturnedFaulty', fromStatus: 'approved', toStatus: 'returned_faulty', actor: { fullName: 'Ayşe Yılmaz' } });
  });

  it('the next faulty return goes to the other technician once loads are equal (ties: lowest id)', async () => {
    // Now Mehmet = 1 and Can = 1 -> tie -> Mehmet (lower id)
    const equipmentId = await equipmentIdOf(staff, 'LAB-112');
    const reservationId = await checkOut(student, staff, equipmentId);
    const res = await staff
      .post(`/api/reservations/${reservationId}/return`)
      .send({ condition: 'faulty', issueDescription: 'Receiver does not pair any more' })
      .expect(200);
    expect(res.body.ticket.priority).toBe('medium');
    expect(res.body.ticket.assignedTo.fullName).toBe('Mehmet Kaya');
  });

  it('a failure while creating the ticket rolls the whole return back (no partial state)', async () => {
    const equipmentId = await equipmentIdOf(staff, 'LAB-110');
    const reservationId = await checkOut(student, staff, equipmentId);
    const ticketsBefore = (await staff.get('/api/tickets').expect(200)).body.total;
    vi.spyOn(FaultTicketRepository.prototype, 'insert').mockRejectedValueOnce(new Error('simulated database failure'));

    const res = await staff
      .post(`/api/reservations/${reservationId}/return`)
      .send({ condition: 'faulty', issueDescription: 'Antenna broken off' })
      .expect(500);
    expect(res.body.error.code).toBe('INTERNAL');

    const reservation = (await staff.get('/api/reservations').query({ status: 'approved', pageSize: 100 }).expect(200)).body.items.find(
      (r: { id: number }) => r.id === reservationId,
    );
    expect(reservation.status).toBe('approved');
    expect(reservation.returnedAt).toBeNull();
    expect(await equipmentStatusOf(staff, equipmentId)).toBe('checked_out');
    expect((await staff.get('/api/tickets').expect(200)).body.total).toBe(ticketsBefore);
    expect(await auditActions('reservation', reservationId)).not.toContain('EquipmentReturnedFaulty');
  });

  it('after a rolled-back attempt the same return can be retried successfully', async () => {
    const approved = await staff.get('/api/reservations').query({ status: 'approved', pageSize: 100 }).expect(200);
    const target = approved.body.items.find((r: { equipment: { assetCode: string } }) => r.equipment.assetCode === 'LAB-110');
    const res = await staff
      .post(`/api/reservations/${target.id}/return`)
      .send({ condition: 'faulty', issueDescription: 'Antenna broken off' })
      .expect(200);
    expect(res.body.ticket).not.toBeNull();
  });

  it('a faulty return without a description or with an invalid priority is rejected before anything changes', async () => {
    const equipmentId = await equipmentIdOf(staff, 'LAB-109');
    const reservationId = await checkOut(student, staff, equipmentId);
    await staff.post(`/api/reservations/${reservationId}/return`).send({ condition: 'faulty' }).expect(400);
    await staff
      .post(`/api/reservations/${reservationId}/return`)
      .send({ condition: 'faulty', issueDescription: 'Port 3 is dead', priority: 'urgent' })
      .expect(400);
    expect(await equipmentStatusOf(staff, equipmentId)).toBe('checked_out');
  });

  it('returning the same reservation twice is a 409 and creates no second ticket', async () => {
    const equipmentId = await equipmentIdOf(staff, 'LAB-102');
    const reservationId = await checkOut(student, staff, equipmentId);
    await staff.post(`/api/reservations/${reservationId}/return`).send({ condition: 'faulty', issueDescription: 'Output 2 is dead' }).expect(200);
    await staff.post(`/api/reservations/${reservationId}/return`).send({ condition: 'faulty', issueDescription: 'Output 2 is dead' }).expect(409);
    const detail = await staff.get(`/api/equipment/${equipmentId}`).expect(200);
    expect(detail.body.tickets).toHaveLength(1);
  });

  it('students cannot perform the return inspection', async () => {
    await student.post('/api/reservations/1/return').send({ condition: 'ok' }).expect(403);
  });
});
