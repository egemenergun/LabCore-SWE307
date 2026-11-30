import request from 'supertest';
import { createApp } from '../src/app.js';
import { pool } from '../src/db/pool.js';
import { DEMO_PASSWORD, seedDatabase } from '../src/db/seed.js';

export type Agent = ReturnType<typeof request.agent>;

export const app = createApp();

export const ACCOUNTS = {
  student: 'student@labcore.test',
  student2: 'student2@labcore.test',
  staff: 'staff@labcore.test',
  mehmet: 'tech@labcore.test',
  can: 'tech2@labcore.test',
  admin: 'admin@labcore.test',
} as const;

/** Truncates everything and re-seeds the demo data (ids restart, so they are identical on every run). */
export async function resetDatabase(): Promise<void> {
  await seedDatabase({ reset: true });
}

export async function closeDatabase(): Promise<void> {
  await pool.end();
}

/** A supertest agent that keeps the session cookie after logging in. */
export async function loginAs(email: string, password: string = DEMO_PASSWORD): Promise<Agent> {
  const agent = request.agent(app);
  await agent.post('/api/auth/login').send({ email, password }).expect(200);
  return agent;
}

let studentCounter = 0;

/** Creates a brand-new student through the admin API and returns a logged-in agent for it. */
export async function createStudentAgent(admin: Agent): Promise<{ agent: Agent; id: number }> {
  studentCounter += 1;
  const email = `new.student${studentCounter}@labcore.test`;
  const created = await admin
    .post('/api/users')
    .send({
      fullName: `New Student ${studentCounter}`,
      email,
      password: 'Student#2026',
      role: 'student',
      studentNo: String(2400000000 + studentCounter),
    })
    .expect(201);
  return { agent: await loginAs(email, 'Student#2026'), id: created.body.id };
}

export async function equipmentIdOf(agent: Agent, assetCode: string): Promise<number> {
  const res = await agent.get('/api/equipment').query({ q: assetCode }).expect(200);
  return res.body.items[0].id;
}

export async function equipmentStatusOf(agent: Agent, id: number): Promise<string> {
  const res = await agent.get(`/api/equipment/${id}`).expect(200);
  return res.body.status;
}

/** Student requests, staff approves: returns the approved reservation id. */
export async function checkOut(student: Agent, staff: Agent, equipmentId: number): Promise<number> {
  const created = await student.post('/api/reservations').send({ equipmentId, purpose: 'Lab experiment' }).expect(201);
  await staff.post(`/api/reservations/${created.body.id}/approve`).expect(200);
  return created.body.id;
}
