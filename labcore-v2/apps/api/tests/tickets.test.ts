import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { pool } from '../src/db/pool.js';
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

describe('fault tickets: listing, assignment and technician workflow', () => {
  let staff: Agent;
  let admin: Agent;
  let mehmet: Agent;
  let can: Agent;
  let student: Agent;
  let freshTicketId: number; // open ticket assigned to Can, created in beforeAll
  let freshEquipmentId: number;

  beforeAll(async () => {
    await resetDatabase();
    staff = await loginAs(ACCOUNTS.staff);
    admin = await loginAs(ACCOUNTS.admin);
    mehmet = await loginAs(ACCOUNTS.mehmet);
    can = await loginAs(ACCOUNTS.can);
    student = (await createStudentAgent(admin)).agent;

    freshEquipmentId = await equipmentIdOf(staff, 'LAB-102');
    const reservationId = await checkOut(student, staff, freshEquipmentId);
    const res = await staff
      .post(`/api/reservations/${reservationId}/return`)
      .send({ condition: 'faulty', issueDescription: 'No output on channel 1', priority: 'low' })
      .expect(200);
    freshTicketId = res.body.ticket.id;
  });
  afterAll(closeDatabase);

  it('lists tickets with the open one first, supports filters and pagination', async () => {
    const all = await mehmet.get('/api/tickets').expect(200);
    expect(all.body.total).toBe(3);
    expect(all.body.items[0]).toMatchObject({ id: freshTicketId, status: 'open' });
    expect(all.body.items.map((t: { status: string }) => t.status)).toEqual(['open', 'in_progress', 'resolved']);

    const mine = await mehmet.get('/api/tickets').query({ assignedTo: 'me' }).expect(200);
    expect(mine.body.items).toHaveLength(1);
    expect(mine.body.items[0].assignedTo.fullName).toBe('Mehmet Kaya');

    const high = await staff.get('/api/tickets').query({ priority: 'high' }).expect(200);
    expect(high.body.items.every((t: { priority: string }) => t.priority === 'high')).toBe(true);

    const paged = await staff.get('/api/tickets').query({ pageSize: 2, page: 2 }).expect(200);
    expect(paged.body).toMatchObject({ page: 2, pageSize: 2, total: 3 });
    expect(paged.body.items).toHaveLength(1);
  });

  it('returns a single ticket and 404 for an unknown one', async () => {
    const res = await staff.get(`/api/tickets/${freshTicketId}`).expect(200);
    expect(res.body).toMatchObject({ id: freshTicketId, resolutionNote: null, startedAt: null, resolvedAt: null });
    await staff.get('/api/tickets/99999').expect(404);
  });

  it('staff can reassign an open ticket to another technician', async () => {
    const mehmetId = (await mehmet.get('/api/auth/me')).body.user.id;
    const res = await staff.post(`/api/tickets/${freshTicketId}/assign`).send({ technicianId: mehmetId }).expect(200);
    expect(res.body.assignedTo.fullName).toBe('Mehmet Kaya');
    expect(res.body.status).toBe('open');
    const canId = (await can.get('/api/auth/me')).body.user.id;
    await admin.post(`/api/tickets/${freshTicketId}/assign`).send({ technicianId: canId }).expect(200);
  });

  it('assigning to a user who is not a technician is rejected (409)', async () => {
    const studentId = (await student.get('/api/auth/me')).body.user.id;
    const res = await staff.post(`/api/tickets/${freshTicketId}/assign`).send({ technicianId: studentId }).expect(409);
    expect(res.body.error.message).toBe('Selected user is not an active technician');
  });

  it('assigning to an unknown user is 404; a technician may not assign (403)', async () => {
    await staff.post(`/api/tickets/${freshTicketId}/assign`).send({ technicianId: 99999 }).expect(404);
    await mehmet.post(`/api/tickets/${freshTicketId}/assign`).send({ technicianId: 4 }).expect(403);
  });

  it('a technician cannot start a ticket assigned to a colleague (403) and staff cannot start at all (403)', async () => {
    await mehmet.post(`/api/tickets/${freshTicketId}/start`).expect(403);
    await staff.post(`/api/tickets/${freshTicketId}/start`).expect(403);
  });

  it('resolving a ticket that was never started is an illegal transition (409)', async () => {
    await can.post(`/api/tickets/${freshTicketId}/resolve`).send({ resolutionNote: 'Replaced the fuse' }).expect(409);
  });

  it('the assignee starts the ticket: status in_progress with startedAt set', async () => {
    const res = await can.post(`/api/tickets/${freshTicketId}/start`).expect(200);
    expect(res.body.status).toBe('in_progress');
    expect(res.body.startedAt).not.toBeNull();
  });

  it('starting the same ticket twice is a 409', async () => {
    await can.post(`/api/tickets/${freshTicketId}/start`).expect(409);
  });

  it('a technician who is not the assignee cannot resolve (403)', async () => {
    const res = await mehmet.post(`/api/tickets/${freshTicketId}/resolve`).send({ resolutionNote: 'Trying to help out' }).expect(403);
    expect(res.body.error.code).toBe('FORBIDDEN');
  });

  it('resolving needs a meaningful note (400)', async () => {
    await can.post(`/api/tickets/${freshTicketId}/resolve`).send({ resolutionNote: 'ok' }).expect(400);
  });

  it('the assignee resolves the ticket: equipment becomes available again', async () => {
    expect(await equipmentStatusOf(staff, freshEquipmentId)).toBe('under_maintenance');
    const res = await can.post(`/api/tickets/${freshTicketId}/resolve`).send({ resolutionNote: 'Replaced the output fuse' }).expect(200);
    expect(res.body).toMatchObject({ status: 'resolved', resolutionNote: 'Replaced the output fuse' });
    expect(res.body.resolvedAt).not.toBeNull();
    expect(await equipmentStatusOf(staff, freshEquipmentId)).toBe('available');
  });

  it('a resolved ticket cannot be resolved again or reassigned (409)', async () => {
    await can.post(`/api/tickets/${freshTicketId}/resolve`).send({ resolutionNote: 'Resolved twice' }).expect(409);
    await staff.post(`/api/tickets/${freshTicketId}/assign`).send({ technicianId: 4 }).expect(409);
  });

  it('starting an unassigned ticket assigns it to the technician who starts it', async () => {
    const equipmentId = await equipmentIdOf(staff, 'LAB-103');
    const inserted = await pool.query<{ id: number }>(
      `INSERT INTO fault_tickets (equipment_id, reported_by, issue_description) VALUES ($1, 3, 'Display flickers') RETURNING id`,
      [equipmentId],
    );
    const res = await mehmet.post(`/api/tickets/${inserted.rows[0]!.id}/start`).expect(200);
    expect(res.body).toMatchObject({ status: 'in_progress', assignedTo: { fullName: 'Mehmet Kaya' } });
  });

  it('ticket actions write audit rows', async () => {
    const res = await staff.get('/api/audit-logs').query({ entity: 'fault_ticket', entityId: freshTicketId }).expect(200);
    const actions = res.body.items.map((r: { action: string }) => r.action);
    expect(actions).toEqual(expect.arrayContaining(['FaultTicketCreated', 'FaultTicketAssigned', 'FaultTicketStarted', 'FaultTicketResolved']));
  });
});
