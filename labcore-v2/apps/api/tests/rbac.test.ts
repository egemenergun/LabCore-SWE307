import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { ACCOUNTS, app, closeDatabase, equipmentIdOf, loginAs, resetDatabase, type Agent } from './helpers.js';

describe('role-based access control', () => {
  let student: Agent;
  let staff: Agent;
  let technician: Agent;

  beforeAll(async () => {
    await resetDatabase();
    student = await loginAs(ACCOUNTS.student);
    staff = await loginAs(ACCOUNTS.staff);
    technician = await loginAs(ACCOUNTS.mehmet);
  });
  afterAll(closeDatabase);

  it('protected endpoints return 401 without a session', async () => {
    for (const path of ['/api/equipment', '/api/reservations', '/api/tickets', '/api/dashboard/stats', '/api/users', '/api/audit-logs']) {
      await request(app).get(path).expect(401);
    }
  });

  it('a student cannot approve a reservation', async () => {
    const pending = await staff.get('/api/reservations').query({ status: 'pending' }).expect(200);
    const res = await student.post(`/api/reservations/${pending.body.items[0].id}/approve`).expect(403);
    expect(res.body.error.code).toBe('FORBIDDEN');
  });

  it('a technician cannot create equipment', async () => {
    await technician
      .post('/api/equipment')
      .send({ assetCode: 'LAB-201', name: 'Forbidden Device', category: 'Electronics', labLocation: 'B-Block Electronics Lab' })
      .expect(403);
  });

  it('staff cannot resolve a ticket (technicians only)', async () => {
    const tickets = await staff.get('/api/tickets').query({ status: 'in_progress' }).expect(200);
    await staff.post(`/api/tickets/${tickets.body.items[0].id}/resolve`).send({ resolutionNote: 'Fixed it myself' }).expect(403);
  });

  it('students cannot see tickets, audit logs or the user list', async () => {
    await student.get('/api/tickets').expect(403);
    await student.get('/api/audit-logs').expect(403);
    await student.get('/api/users').expect(403);
  });

  it('only students can create reservations', async () => {
    const equipmentId = await equipmentIdOf(staff, 'LAB-102');
    await staff.post('/api/reservations').send({ equipmentId, purpose: 'Staff trying to borrow' }).expect(403);
  });

  it('students cannot manage equipment', async () => {
    const equipmentId = await equipmentIdOf(student, 'LAB-102');
    await student.patch(`/api/equipment/${equipmentId}`).send({ name: 'Renamed' }).expect(403);
    await student.post(`/api/equipment/${equipmentId}/retire`).expect(403);
  });

  it('only admins can manage users', async () => {
    await staff
      .post('/api/users')
      .send({ fullName: 'Someone New', email: 'someone@labcore.test', password: 'Password#123', role: 'student' })
      .expect(403);
    await staff.patch('/api/users/1').send({ isActive: false }).expect(403);
  });
});
