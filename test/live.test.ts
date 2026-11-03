// Runs the API against a real MongoDB server when MONGODB_TEST_URI is set:
//   MONGODB_TEST_URI=mongodb://localhost:27017/learn_mongodb_test npm test
// CI starts a mongo:8 service container and sets the variable.
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { app } from '../src/server.js';
import { connectDatabase, INITIAL_SEED_USERS } from '../src/db.js';
import { UserModel } from '../src/models/userModel.js';

const uri = process.env.MONGODB_TEST_URI;

describe.skipIf(!uri)('API against a live MongoDB server', () => {
  beforeAll(async () => {
    const status = await connectDatabase(uri);
    expect(status.isLive).toBe(true);
    await mongoose.connection.dropDatabase();
    await UserModel.syncIndexes(); // builds the unique email index and the ESR index
    await UserModel.insertMany(INITIAL_SEED_USERS);
  });

  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });

  it('reports live mode', async () => {
    const res = await request(app).get('/health');
    expect(res.body.mode).toBe('mongodb-live');
  });

  it('filters and paginates with a stable sort', async () => {
    const page1 = await request(app).get('/api/users?department=Engineering&page=1&pageSize=2');
    const page2 = await request(app).get('/api/users?department=Engineering&page=2&pageSize=2');
    expect(page1.body.source).toBe('mongodb');
    expect(page1.body.meta.total).toBe(3);
    const ids = [...page1.body.data, ...page2.body.data].map((u: { _id: string }) => u._id);
    expect(new Set(ids).size).toBe(3);
  });

  it('uses the ESR index for the list query', async () => {
    const plan = await UserModel.find({ department: 'Engineering' })
      .sort({ registrationDate: -1, _id: 1 })
      .explain('queryPlanner');
    const text = JSON.stringify(plan);
    expect(text).toContain('department_1_registrationDate_-1__id_1');
    expect(text).not.toContain('"stage":"SORT"');
  });

  it('rejects a duplicate email through the unique index', async () => {
    const body = { firstName: 'Dup', lastName: 'User', email: 'ALEX.MORGAN@enterprise.io' };
    const res = await request(app).post('/api/users').send(body);
    expect(res.status).toBe(409);
    await expect(
      UserModel.create({ ...body, email: 'alex.morgan@enterprise.io' })
    ).rejects.toMatchObject({ code: 11000 });
  });

  it('creates, updates and deletes a user', async () => {
    const created = await request(app)
      .post('/api/users')
      .send({ firstName: 'Jordan', lastName: 'Lee', email: 'Jordan.Lee@Test.io', age: 30 });
    expect(created.status).toBe(201);
    expect(created.body.data.email).toBe('jordan.lee@test.io');
    expect(created.body.data.fullName).toBe('Jordan Lee');

    const id = created.body.data._id;
    const updated = await request(app).put(`/api/users/${id}`).send({ age: 31, $unset: { email: 1 } });
    expect(updated.body.data.age).toBe(31);
    expect(updated.body.data.email).toBe('jordan.lee@test.io');

    const invalid = await request(app).put(`/api/users/${id}`).send({ age: -5 });
    expect(invalid.status).toBe(400);
    expect(invalid.body.error).toMatch(/Age cannot be negative/);

    expect((await request(app).delete(`/api/users/${id}`)).status).toBe(200);
    expect((await request(app).get(`/api/users/${id}`)).status).toBe(404);
  });

  it('runs a real aggregation pipeline', async () => {
    const res = await request(app)
      .post('/api/aggregate')
      .send({
        pipeline: [
          { $unwind: '$tags' },
          { $group: { _id: '$tags', n: { $sum: 1 } } },
          { $sort: { n: -1, _id: 1 } },
          { $limit: 1 }
        ]
      });
    expect(res.body.source).toBe('mongodb');
    expect(res.body.results).toEqual([{ _id: 'mongodb', n: 3 }]);
  });

  it('returns facets in one round trip', async () => {
    const res = await request(app).get('/api/users/faceted?page=1&pageSize=2');
    expect(res.body.result.metadata).toEqual([{ totalCount: 5 }]);
    expect(res.body.result.data).toHaveLength(2);
    expect(res.body.result.departmentStats.length).toBe(3);
  });
});
