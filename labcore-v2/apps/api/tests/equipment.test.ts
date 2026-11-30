import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { ACCOUNTS, closeDatabase, equipmentIdOf, loginAs, resetDatabase, type Agent } from './helpers.js';

const NEW_ITEM = { assetCode: 'LAB-201', name: 'Keysight EDUX1002G Oscilloscope', category: 'Electronics', labLocation: 'B-Block Electronics Lab', description: '70 MHz, 2 channels' };

describe('equipment catalogue', () => {
  let student: Agent;
  let student2: Agent;
  let staff: Agent;

  beforeAll(async () => {
    await resetDatabase();
    student = await loginAs(ACCOUNTS.student);
    student2 = await loginAs(ACCOUNTS.student2);
    staff = await loginAs(ACCOUNTS.staff);
  });
  afterAll(closeDatabase);

  it('lists the 12 seeded items sorted by asset code with pagination metadata', async () => {
    const res = await student.get('/api/equipment').expect(200);
    expect(res.body).toMatchObject({ total: 12, page: 1, pageSize: 20 });
    const codes = res.body.items.map((e: { assetCode: string }) => e.assetCode);
    expect(codes[0]).toBe('LAB-101');
    expect(codes).toEqual([...codes].sort());
    expect(res.body.items[0]).toEqual(
      expect.objectContaining({ id: expect.any(Number), name: expect.any(String), category: expect.any(String), labLocation: expect.any(String), status: 'available', createdAt: expect.any(String) }),
    );
  });

  it('paginates: page 3 of size 5 holds the last 2 items', async () => {
    const res = await student.get('/api/equipment').query({ page: 3, pageSize: 5 }).expect(200);
    expect(res.body).toMatchObject({ total: 12, page: 3, pageSize: 5 });
    expect(res.body.items.map((e: { assetCode: string }) => e.assetCode)).toEqual(['LAB-111', 'LAB-112']);
  });

  it('filters by status, category and free-text search (case-insensitive)', async () => {
    const reserved = await student.get('/api/equipment').query({ status: 'reserved' }).expect(200);
    expect(reserved.body.items.map((e: { assetCode: string }) => e.assetCode)).toEqual(['LAB-105']);

    const vr = await student.get('/api/equipment').query({ category: 'AR/VR' }).expect(200);
    expect(vr.body.total).toBe(2);

    const search = await student.get('/api/equipment').query({ q: 'quest' }).expect(200);
    expect(search.body.items.map((e: { assetCode: string }) => e.assetCode)).toEqual(['LAB-104']);

    const combined = await student.get('/api/equipment').query({ category: 'Media', status: 'checked_out' }).expect(200);
    expect(combined.body.items.map((e: { assetCode: string }) => e.assetCode)).toEqual(['LAB-106']);

    const none = await student.get('/api/equipment').query({ q: '100%' }).expect(200);
    expect(none.body.total).toBe(0);
  });

  it('rejects invalid query parameters', async () => {
    await student.get('/api/equipment').query({ status: 'broken' }).expect(400);
    await student.get('/api/equipment').query({ pageSize: 101 }).expect(400);
    await student.get('/api/equipment').query({ page: 0 }).expect(400);
  });

  it('lists the distinct categories', async () => {
    const res = await student.get('/api/equipment/categories').expect(200);
    expect(res.body.categories).toEqual(['3D Printing', 'AR/VR', 'Electronics', 'Embedded Systems', 'Measurement', 'Media', 'Microcontrollers', 'Networking']);
  });

  it('detail shows reservation and ticket history to staff', async () => {
    const id = await equipmentIdOf(staff, 'LAB-108');
    const res = await staff.get(`/api/equipment/${id}`).expect(200);
    expect(res.body).toMatchObject({ assetCode: 'LAB-108', status: 'under_maintenance' });
    expect(res.body.reservations).toHaveLength(1);
    expect(res.body.tickets).toHaveLength(1);
    expect(res.body.tickets[0]).toMatchObject({ status: 'in_progress', assignedTo: { fullName: 'Mehmet Kaya' } });
  });

  it('detail only shows a student their own reservations', async () => {
    const id = await equipmentIdOf(staff, 'LAB-106');
    const other = await student.get(`/api/equipment/${id}`).expect(200);
    expect(other.body.reservations).toHaveLength(0);
    const owner = await student2.get(`/api/equipment/${id}`).expect(200);
    expect(owner.body.reservations).toHaveLength(1);
    expect(owner.body.reservations[0].isOverdue).toBe(true);
  });

  it('detail of an unknown id is 404 and of a malformed id is 400', async () => {
    await student.get('/api/equipment/99999').expect(404);
    await student.get('/api/equipment/abc').expect(400);
  });

  it('staff can add equipment (201, status available)', async () => {
    const res = await staff.post('/api/equipment').send(NEW_ITEM).expect(201);
    expect(res.body).toMatchObject({ assetCode: 'LAB-201', status: 'available', description: '70 MHz, 2 channels' });
  });

  it('a duplicate asset code is a 409', async () => {
    const res = await staff.post('/api/equipment').send(NEW_ITEM).expect(409);
    expect(res.body.error.code).toBe('CONFLICT');
  });

  it('an invalid asset code or missing fields are a 400', async () => {
    await staff.post('/api/equipment').send({ ...NEW_ITEM, assetCode: 'XYZ-1' }).expect(400);
    await staff.post('/api/equipment').send({ assetCode: 'LAB-202' }).expect(400);
  });

  it('staff can edit equipment; empty updates and duplicate codes are rejected', async () => {
    const id = await equipmentIdOf(staff, 'LAB-201');
    const res = await staff.patch(`/api/equipment/${id}`).send({ name: 'Keysight EDUX1002A Oscilloscope', description: null }).expect(200);
    expect(res.body).toMatchObject({ name: 'Keysight EDUX1002A Oscilloscope', description: null, assetCode: 'LAB-201' });
    await staff.patch(`/api/equipment/${id}`).send({}).expect(400);
    await staff.patch(`/api/equipment/${id}`).send({ assetCode: 'LAB-101' }).expect(409);
    await staff.patch('/api/equipment/99999').send({ name: 'Does not exist' }).expect(404);
  });

  it('retire works only for available equipment', async () => {
    const reserved = await equipmentIdOf(staff, 'LAB-105');
    const blocked = await staff.post(`/api/equipment/${reserved}/retire`).expect(409);
    expect(blocked.body.error.code).toBe('CONFLICT');

    const available = await equipmentIdOf(staff, 'LAB-201');
    const res = await staff.post(`/api/equipment/${available}/retire`).expect(200);
    expect(res.body.status).toBe('retired');
    await staff.post(`/api/equipment/${available}/retire`).expect(409);
  });

  it('retired equipment can no longer be reserved', async () => {
    const retired = await equipmentIdOf(staff, 'LAB-201');
    const res = await student.post('/api/reservations').send({ equipmentId: retired, purpose: 'Retired device' }).expect(409);
    expect(res.body.error.message).toBe('Equipment is not available');
  });
});
