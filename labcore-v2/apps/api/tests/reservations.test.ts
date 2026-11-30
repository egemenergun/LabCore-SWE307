import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  ACCOUNTS,
  closeDatabase,
  createStudentAgent,
  equipmentIdOf,
  equipmentStatusOf,
  loginAs,
  resetDatabase,
  type Agent,
} from './helpers.js';

const DAY_MS = 24 * 60 * 60 * 1000;
const inDays = (days: number) => new Date(Date.now() + days * DAY_MS).toISOString();

describe('reservations: eligibility rules and lifecycle', () => {
  let ali: Agent; // 2 active reservations after seeding (1 pending, 1 checked out)
  let zeynep: Agent; // has an overdue loan after seeding
  let staff: Agent;
  let admin: Agent;

  beforeAll(async () => {
    await resetDatabase();
    ali = await loginAs(ACCOUNTS.student);
    zeynep = await loginAs(ACCOUNTS.student2);
    staff = await loginAs(ACCOUNTS.staff);
    admin = await loginAs(ACCOUNTS.admin);
  });
  afterAll(closeDatabase);

  it('C1: reserving equipment that is not available is 409', async () => {
    const reserved = await equipmentIdOf(ali, 'LAB-105');
    const res = await ali.post('/api/reservations').send({ equipmentId: reserved, purpose: 'Second try' }).expect(409);
    expect(res.body.error).toMatchObject({ code: 'CONFLICT', message: 'Equipment is not available' });
  });

  it('C1: reserving a non-existent equipment id is 409 "Equipment is not available"', async () => {
    const res = await ali.post('/api/reservations').send({ equipmentId: 9999, purpose: 'Ghost device' }).expect(409);
    expect(res.body.error.message).toBe('Equipment is not available');
  });

  it('C1 is checked before C2 (unavailable equipment wins over overdue loan)', async () => {
    const reserved = await equipmentIdOf(zeynep, 'LAB-105');
    const res = await zeynep.post('/api/reservations').send({ equipmentId: reserved, purpose: 'Order check' }).expect(409);
    expect(res.body.error.message).toBe('Equipment is not available');
  });

  it('C2: a student with an overdue loan cannot reserve', async () => {
    const free = await equipmentIdOf(zeynep, 'LAB-102');
    const res = await zeynep.post('/api/reservations').send({ equipmentId: free, purpose: 'Another device' }).expect(409);
    expect(res.body.error.message).toBe('You have overdue equipment; return it first');
  });

  it('creating a reservation succeeds: pending, default due date about 7 days, equipment becomes reserved', async () => {
    const id = await equipmentIdOf(ali, 'LAB-102');
    const res = await ali.post('/api/reservations').send({ equipmentId: id, purpose: 'Power supply for lab 4' }).expect(201);
    expect(res.body).toMatchObject({ status: 'pending', isOverdue: false, decidedBy: null, equipment: { assetCode: 'LAB-102' }, user: { email: 'student@labcore.test' } });
    const dueInDays = (new Date(res.body.dueAt).getTime() - Date.now()) / DAY_MS;
    expect(dueInDays).toBeGreaterThan(6.9);
    expect(dueInDays).toBeLessThan(7.1);
    expect(await equipmentStatusOf(ali, id)).toBe('reserved');
  });

  it('C3: a student with 3 active reservations cannot create a 4th', async () => {
    const free = await equipmentIdOf(ali, 'LAB-109');
    const res = await ali.post('/api/reservations').send({ equipmentId: free, purpose: 'One too many' }).expect(409);
    expect(res.body.error.message).toBe('Maximum of 3 active reservations reached');
  });

  it('C4: a due date in the past is a 400 validation error', async () => {
    const { agent } = await createStudentAgent(admin);
    const free = await equipmentIdOf(agent, 'LAB-109');
    const res = await agent.post('/api/reservations').send({ equipmentId: free, purpose: 'Back to the past', dueAt: inDays(-1) }).expect(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('C4: a due date more than 14 days ahead is a 400 validation error', async () => {
    const { agent } = await createStudentAgent(admin);
    const free = await equipmentIdOf(agent, 'LAB-109');
    const res = await agent.post('/api/reservations').send({ equipmentId: free, purpose: 'Far future', dueAt: inDays(15) }).expect(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(await equipmentStatusOf(agent, free)).toBe('available');
  });

  it('C4: a due date within 14 days is accepted', async () => {
    const { agent } = await createStudentAgent(admin);
    const free = await equipmentIdOf(agent, 'LAB-109');
    const due = inDays(10);
    const res = await agent.post('/api/reservations').send({ equipmentId: free, purpose: 'Ten day loan', dueAt: due }).expect(201);
    expect(new Date(res.body.dueAt).toISOString()).toBe(due);
  });

  it('a too-short purpose is rejected by validation', async () => {
    const free = await equipmentIdOf(ali, 'LAB-110');
    const res = await ali.post('/api/reservations').send({ equipmentId: free, purpose: 'x' }).expect(400);
    expect(res.body.error.details.fieldErrors.purpose).toBeDefined();
  });

  it('two students racing for the same item: exactly one wins, the other gets 409', async () => {
    const first = await createStudentAgent(admin);
    const second = await createStudentAgent(admin);
    const id = await equipmentIdOf(first.agent, 'LAB-110');
    const results = await Promise.all([
      first.agent.post('/api/reservations').send({ equipmentId: id, purpose: 'Race participant A' }),
      second.agent.post('/api/reservations').send({ equipmentId: id, purpose: 'Race participant B' }),
    ]);
    expect(results.map((r) => r.status).sort()).toEqual([201, 409]);
    const list = await staff.get('/api/reservations').query({ status: 'pending', pageSize: 100 }).expect(200);
    expect(list.body.items.filter((r: { equipment: { id: number } }) => r.equipment.id === id)).toHaveLength(1);
  });

  it('a student can cancel their own pending reservation and the equipment is released', async () => {
    const mine = await ali.get('/api/reservations').query({ status: 'pending' }).expect(200);
    const reservation = mine.body.items.find((r: { equipment: { assetCode: string } }) => r.equipment.assetCode === 'LAB-102');
    const res = await ali.post(`/api/reservations/${reservation.id}/cancel`).expect(200);
    expect(res.body.status).toBe('cancelled');
    expect(await equipmentStatusOf(ali, reservation.equipment.id)).toBe('available');
  });

  it("a student cannot cancel another student's reservation (403)", async () => {
    const pending = await staff.get('/api/reservations').query({ status: 'pending' }).expect(200);
    const alisPending = pending.body.items.find((r: { equipment: { assetCode: string } }) => r.equipment.assetCode === 'LAB-105');
    await zeynep.post(`/api/reservations/${alisPending.id}/cancel`).expect(403);
  });

  it('cancelling a reservation that is already approved is an illegal transition (409)', async () => {
    const approved = await staff.get('/api/reservations').query({ status: 'approved' }).expect(200);
    const alisLoan = approved.body.items.find((r: { user: { email: string } }) => r.user.email === ACCOUNTS.student);
    const res = await ali.post(`/api/reservations/${alisLoan.id}/cancel`).expect(409);
    expect(res.body.error.code).toBe('CONFLICT');
  });

  it('approving a pending reservation checks the equipment out and records who decided', async () => {
    const pending = await staff.get('/api/reservations').query({ status: 'pending' }).expect(200);
    const target = pending.body.items.find((r: { equipment: { assetCode: string } }) => r.equipment.assetCode === 'LAB-105');
    const res = await staff.post(`/api/reservations/${target.id}/approve`).expect(200);
    expect(res.body).toMatchObject({ status: 'approved', decidedBy: { fullName: 'Ayşe Yılmaz' } });
    expect(res.body.checkedOutAt).not.toBeNull();
    expect(await equipmentStatusOf(staff, target.equipment.id)).toBe('checked_out');
  });

  it('approving the same reservation twice is a 409', async () => {
    const approved = await staff.get('/api/reservations').query({ status: 'approved' }).expect(200);
    const target = approved.body.items.find((r: { equipment: { assetCode: string } }) => r.equipment.assetCode === 'LAB-105');
    await staff.post(`/api/reservations/${target.id}/approve`).expect(409);
  });

  it('rejecting requires a reason; with a reason the equipment is released', async () => {
    const { agent } = await createStudentAgent(admin);
    const id = await equipmentIdOf(agent, 'LAB-111');
    const created = await agent.post('/api/reservations').send({ equipmentId: id, purpose: 'AR demo' }).expect(201);
    await staff.post(`/api/reservations/${created.body.id}/reject`).send({}).expect(400);
    const res = await staff.post(`/api/reservations/${created.body.id}/reject`).send({ reason: 'Needed for an exam' }).expect(200);
    expect(res.body).toMatchObject({ status: 'rejected', decisionNote: 'Needed for an exam' });
    expect(await equipmentStatusOf(staff, id)).toBe('available');
  });

  it('returning a pending reservation is an illegal transition (409)', async () => {
    const { agent } = await createStudentAgent(admin);
    const id = await equipmentIdOf(agent, 'LAB-111');
    const created = await agent.post('/api/reservations').send({ equipmentId: id, purpose: 'AR demo again' }).expect(201);
    await staff.post(`/api/reservations/${created.body.id}/return`).send({ condition: 'ok' }).expect(409);
    await agent.post(`/api/reservations/${created.body.id}/cancel`).expect(200);
  });

  it('returning in good condition marks the loan returned and frees the equipment', async () => {
    const approved = await staff.get('/api/reservations').query({ status: 'approved' }).expect(200);
    const target = approved.body.items.find((r: { equipment: { assetCode: string } }) => r.equipment.assetCode === 'LAB-105');
    const res = await staff.post(`/api/reservations/${target.id}/return`).send({ condition: 'ok' }).expect(200);
    expect(res.body.ticket).toBeNull();
    expect(res.body.reservation).toMatchObject({ status: 'returned_ok', isOverdue: false });
    expect(res.body.reservation.returnedAt).not.toBeNull();
    expect(await equipmentStatusOf(staff, target.equipment.id)).toBe('available');
  });

  it('students only see their own reservations; staff can filter overdue loans', async () => {
    const mine = await zeynep.get('/api/reservations').expect(200);
    expect(mine.body.items.every((r: { user: { email: string } }) => r.user.email === ACCOUNTS.student2)).toBe(true);
    const overdue = await staff.get('/api/reservations').query({ view: 'overdue' }).expect(200);
    expect(overdue.body.total).toBe(1);
    expect(overdue.body.items[0]).toMatchObject({ isOverdue: true, user: { email: ACCOUNTS.student2 }, equipment: { assetCode: 'LAB-106' } });
  });

  it('reservation list is paginated and newest first', async () => {
    const page = await staff.get('/api/reservations').query({ pageSize: 3 }).expect(200);
    expect(page.body).toMatchObject({ page: 1, pageSize: 3 });
    expect(page.body.items).toHaveLength(3);
    expect(page.body.total).toBeGreaterThan(3);
    const dates = page.body.items.map((r: { createdAt: string }) => Date.parse(r.createdAt));
    expect([...dates].sort((a, b) => b - a)).toEqual(dates);
  });

  it('acting on an unknown reservation is 404 and a bad id is 400', async () => {
    await staff.post('/api/reservations/99999/approve').expect(404);
    await staff.post('/api/reservations/abc/approve').expect(400);
  });
});
