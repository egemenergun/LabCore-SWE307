import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { ACCOUNTS, closeDatabase, loginAs, resetDatabase, type Agent } from './helpers.js';

describe('dashboard, users and audit log', () => {
  let admin: Agent;
  let staff: Agent;
  let student: Agent;

  beforeAll(async () => {
    await resetDatabase();
    admin = await loginAs(ACCOUNTS.admin);
    staff = await loginAs(ACCOUNTS.staff);
    student = await loginAs(ACCOUNTS.student);
  });
  afterAll(closeDatabase);

  it('dashboard statistics match the seeded demo data', async () => {
    const res = await student.get('/api/dashboard/stats').expect(200);
    expect(res.body).toEqual({
      equipment: { total: 12, available: 8, reserved: 1, checkedOut: 2, underMaintenance: 1, retired: 0 },
      reservations: { pending: 1, active: 2, overdue: 1 },
      tickets: { open: 0, inProgress: 1, resolvedLast30Days: 1, avgResolutionHours: 26.5 },
      mostFaultyEquipment: [
        { equipmentId: expect.any(Number), assetCode: 'LAB-107', name: 'Arduino Uno R4 WiFi Kit', ticketCount: 1 },
        { equipmentId: expect.any(Number), assetCode: 'LAB-108', name: 'Prusa MK4S 3D Printer', ticketCount: 1 },
      ],
    });
  });

  it('staff can list users and filter by role', async () => {
    const all = await staff.get('/api/users').expect(200);
    expect(all.body.items).toHaveLength(6);
    expect(JSON.stringify(all.body)).not.toContain('passwordHash');
    const technicians = await staff.get('/api/users').query({ role: 'technician' }).expect(200);
    expect(technicians.body.items.map((u: { fullName: string }) => u.fullName).sort()).toEqual(['Can Öztürk', 'Mehmet Kaya']);
    await staff.get('/api/users').query({ role: 'janitor' }).expect(400);
  });

  it('admin creates a user (201) and the new user can log in', async () => {
    const res = await admin
      .post('/api/users')
      .send({ fullName: 'Deniz Teknisyen', email: 'Deniz@LabCore.test', password: 'Password#123', role: 'technician' })
      .expect(201);
    expect(res.body).toMatchObject({ email: 'deniz@labcore.test', role: 'technician', isActive: true, studentNo: null });
    await loginAs('deniz@labcore.test', 'Password#123');
  });

  it('creating a user validates input and rejects duplicate e-mails', async () => {
    await admin.post('/api/users').send({ fullName: 'Short Pw', email: 'short@labcore.test', password: '123', role: 'student' }).expect(400);
    await admin.post('/api/users').send({ fullName: 'Bad Role', email: 'badrole@labcore.test', password: 'Password#123', role: 'root' }).expect(400);
    await admin.post('/api/users').send({ fullName: 'Duplicate', email: ACCOUNTS.student, password: 'Password#123', role: 'student' }).expect(409);
  });

  it('admin can change another user role and deactivate them', async () => {
    const list = await admin.get('/api/users').query({ role: 'student' }).expect(200);
    const target = list.body.items.find((u: { email: string }) => u.email === ACCOUNTS.student2);
    const promoted = await admin.patch(`/api/users/${target.id}`).send({ role: 'staff' }).expect(200);
    expect(promoted.body.role).toBe('staff');
    const deactivated = await admin.patch(`/api/users/${target.id}`).send({ isActive: false }).expect(200);
    expect(deactivated.body.isActive).toBe(false);
  });

  it('an admin cannot deactivate or demote their own account (409)', async () => {
    const me = (await admin.get('/api/auth/me')).body.user;
    await admin.patch(`/api/users/${me.id}`).send({ isActive: false }).expect(409);
    await admin.patch(`/api/users/${me.id}`).send({ role: 'staff' }).expect(409);
    await admin.patch(`/api/users/${me.id}`).send({ role: 'admin' }).expect(200);
  });

  it('updating users validates the payload and the id', async () => {
    await admin.patch('/api/users/1').send({}).expect(400);
    await admin.patch('/api/users/99999').send({ isActive: false }).expect(404);
  });

  it('the audit log lists seeded and new entries newest first, with filters and pagination', async () => {
    const res = await staff.get('/api/audit-logs').query({ pageSize: 5 }).expect(200);
    expect(res.body.total).toBeGreaterThan(10);
    expect(res.body.items).toHaveLength(5);
    expect(res.body.items[0]).toMatchObject({ entity: 'user', action: 'UserUpdated', actor: { fullName: 'System Admin' } });
    const times = res.body.items.map((r: { createdAt: string }) => Date.parse(r.createdAt));
    expect([...times].sort((a, b) => b - a)).toEqual(times);

    const tickets = await staff.get('/api/audit-logs').query({ entity: 'fault_ticket' }).expect(200);
    expect(tickets.body.items.every((r: { entity: string }) => r.entity === 'fault_ticket')).toBe(true);
    expect(tickets.body.total).toBe(7);

    const page2 = await staff.get('/api/audit-logs').query({ pageSize: 5, page: 2 }).expect(200);
    expect(page2.body.items[0].id).not.toBe(res.body.items[0].id);
    await staff.get('/api/audit-logs').query({ entity: 'spaceship' }).expect(400);
  });
});
