import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { ACCOUNTS, app, closeDatabase, loginAs, resetDatabase } from './helpers.js';

describe('health and authentication', () => {
  beforeAll(resetDatabase);
  afterAll(closeDatabase);

  it('health endpoint answers ok without authentication', async () => {
    const res = await request(app).get('/api/health').expect(200);
    expect(res.body).toEqual({ status: 'ok' });
  });

  it('login succeeds, returns the user DTO and sets an httpOnly labcore.sid cookie', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: ACCOUNTS.student, password: 'LabCore!2026' }).expect(200);
    expect(res.body.user).toEqual({
      id: expect.any(Number),
      fullName: 'Ali Demir',
      email: 'student@labcore.test',
      role: 'student',
      studentNo: '2309110001',
      isActive: true,
    });
    expect(JSON.stringify(res.body)).not.toContain('password');
    const cookie = String(res.headers['set-cookie']);
    expect(cookie).toContain('labcore.sid=');
    expect(cookie).toContain('HttpOnly');
    expect(cookie).toContain('SameSite=Lax');
  });

  it('login with a wrong password gives the generic 401 message', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: ACCOUNTS.student, password: 'wrong' }).expect(401);
    expect(res.body.error).toMatchObject({ code: 'UNAUTHENTICATED', message: 'Invalid e-mail or password' });
  });

  it('login with an unknown e-mail gives the same generic 401 message', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'nobody@labcore.test', password: 'LabCore!2026' }).expect(401);
    expect(res.body.error.message).toBe('Invalid e-mail or password');
  });

  it('login with a malformed e-mail is rejected by validation with field errors', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'not-an-email', password: 'x' }).expect(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(res.body.error.details.fieldErrors.email).toBeDefined();
  });

  it('inactive users cannot log in', async () => {
    const admin = await loginAs(ACCOUNTS.admin);
    const created = await admin
      .post('/api/users')
      .send({ fullName: 'Inactive Person', email: 'inactive@labcore.test', password: 'Password#123', role: 'student' })
      .expect(201);
    await admin.patch(`/api/users/${created.body.id}`).send({ isActive: false }).expect(200);
    const res = await request(app).post('/api/auth/login').send({ email: 'inactive@labcore.test', password: 'Password#123' }).expect(401);
    expect(res.body.error.message).toBe('Invalid e-mail or password');
  });

  it('GET /auth/me without a session is 401', async () => {
    const res = await request(app).get('/api/auth/me').expect(401);
    expect(res.body.error.code).toBe('UNAUTHENTICATED');
  });

  it('GET /auth/me returns the logged-in user', async () => {
    const agent = await loginAs(ACCOUNTS.staff);
    const res = await agent.get('/api/auth/me').expect(200);
    expect(res.body.user).toMatchObject({ email: 'staff@labcore.test', role: 'staff' });
  });

  it('logout ends the session', async () => {
    const agent = await loginAs(ACCOUNTS.student);
    await agent.post('/api/auth/logout').expect(204);
    await agent.get('/api/auth/me').expect(401);
  });

  it('a session of a user deactivated later is rejected', async () => {
    const admin = await loginAs(ACCOUNTS.admin);
    const created = await admin
      .post('/api/users')
      .send({ fullName: 'Soon Gone', email: 'soon.gone@labcore.test', password: 'Password#123', role: 'student' })
      .expect(201);
    const agent = await loginAs('soon.gone@labcore.test', 'Password#123');
    await agent.get('/api/auth/me').expect(200);
    await admin.patch(`/api/users/${created.body.id}`).send({ isActive: false }).expect(200);
    await agent.get('/api/auth/me').expect(401);
  });

  it('unknown routes return a 404 error envelope', async () => {
    const res = await request(app).get('/api/does-not-exist').expect(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });

  it('malformed JSON bodies return a 400 error envelope', async () => {
    const res = await request(app).post('/api/auth/login').set('Content-Type', 'application/json').send('{ nope').expect(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });
});
