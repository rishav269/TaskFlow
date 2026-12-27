import 'dotenv/config';
import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import mongoose from 'mongoose';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-only-secret-that-is-at-least-32-characters';
const uri = process.env.MONGO_URI_TEST || 'mongodb://127.0.0.1:27017/taskflow_test';

const { createApp } = await import('../app.js');
const { connectDB } = await import('../config/db.js');
const app = createApp();

const alice = request.agent(app);
const bob = request.agent(app);
const password = 'Passw0rd123';
let taskId;

before(async () => {
  assert.match(new URL(uri).pathname, /_test$/, 'Refusing to drop a database not ending in _test');
  await connectDB(uri);
  await mongoose.connection.dropDatabase();
  await Promise.all(Object.values(mongoose.models).map((m) => m.init()));
});
after(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

describe('authentication', () => {
  it('registers a user with an HTTP-only cookie and hashed password', async () => {
    const res = await alice.post('/api/auth/register').send({ name: 'Alice', email: 'Alice@Example.com', password });
    assert.equal(res.status, 201);
    assert.equal(res.body.user.email, 'alice@example.com');
    assert.equal(res.body.user.password, undefined);
    assert.match(res.headers['set-cookie'][0], /HttpOnly/);
    const stored = await mongoose.connection.collection('users').findOne({ email: 'alice@example.com' });
    assert.match(stored.password, /^\$2[aby]\$/);
    await bob.post('/api/auth/register').send({ name: 'Bob', email: 'bob@example.com', password }).expect(201);
  });
  it('rejects duplicates and invalid registration data', async () => {
    await request(app).post('/api/auth/register').send({ name: 'Alice', email: 'alice@example.com', password }).expect(409);
    await request(app).post('/api/auth/register').send({ name: 'A', email: 'nope', password: 'short' }).expect(400);
  });
  it('logs in, and rejects bad credentials and injection', async () => {
    await request(app).post('/api/auth/login').send({ email: 'alice@example.com', password }).expect(200);
    await request(app).post('/api/auth/login').send({ email: 'alice@example.com', password: 'wrong-pass1' }).expect(401);
    await request(app).post('/api/auth/login').send({ email: 'ghost@example.com', password }).expect(401);
    await request(app).post('/api/auth/login').send({ email: { $ne: null }, password }).expect(400);
  });
  it('returns the current user', async () => {
    const res = await alice.get('/api/auth/me').expect(200);
    assert.equal(res.body.user.name, 'Alice');
  });
});

describe('unauthorized requests', () => {
  it('rejects requests without a valid cookie', async () => {
    for (const path of ['/api/tasks', '/api/tasks/stats', '/api/auth/me']) await request(app).get(path).expect(401);
    await request(app).post('/api/tasks').send({ title: 'x' }).expect(401);
    await request(app).get('/api/tasks').set('Cookie', 'token=forged').expect(401);
  });
  it('rejects writes from a foreign origin', async () => {
    await alice.post('/api/tasks').set('Origin', 'https://evil.example').send({ title: 'x' }).expect(403);
  });
});

describe('tasks', () => {
  it('creates tasks', async () => {
    const res = await alice.post('/api/tasks').send({ title: 'Write report (v1)', priority: 'High', dueDate: '2020-01-01' });
    assert.equal(res.status, 201);
    assert.equal(res.body.task.status, 'Pending');
    taskId = res.body.task._id;
    await alice.post('/api/tasks').send({ title: 'Plan sprint', status: 'In Progress', dueDate: '2099-01-01' }).expect(201);
    await alice.post('/api/tasks').send({ title: 'No deadline', status: 'Completed', priority: 'Low' }).expect(201);
  });
  it('retrieves one task and a paginated list', async () => {
    await alice.get(`/api/tasks/${taskId}`).expect(200);
    const res = await alice.get('/api/tasks?limit=2&page=2').expect(200);
    assert.equal(res.body.tasks.length, 1);
    assert.deepEqual(res.body.pagination, { page: 2, limit: 2, total: 3, pages: 2 });
  });
  it('searches, filters and sorts', async () => {
    const titles = async (qs) => (await alice.get(`/api/tasks?${qs}`).expect(200)).body.tasks.map((t) => t.title);
    assert.deepEqual(await titles('search=' + encodeURIComponent('(V1)')), ['Write report (v1)']);
    assert.deepEqual(await titles('status=In%20Progress'), ['Plan sprint']);
    assert.deepEqual(await titles('priority=Low'), ['No deadline']);
    assert.deepEqual(await titles('overdue=true&today=2026-01-01'), ['Write report (v1)']);
    assert.deepEqual(await titles('overdue=true&status=Completed'), []);
    assert.deepEqual(await titles('sort=due_asc'), ['Write report (v1)', 'Plan sprint', 'No deadline']);
    assert.deepEqual(await titles('sort=due_desc'), ['Plan sprint', 'Write report (v1)', 'No deadline']);
    assert.deepEqual(await titles('sort=oldest'), ['Write report (v1)', 'Plan sprint', 'No deadline']);
    assert.deepEqual(await titles('sort=newest'), ['No deadline', 'Plan sprint', 'Write report (v1)']);
  });
  it('computes statistics from stored data', async () => {
    const { body } = await alice.get('/api/tasks/stats?today=2026-01-01').expect(200);
    assert.equal(body.total, 3);
    assert.equal(body.completed, 1);
    assert.equal(body.pending, 1);
    assert.equal(body.inProgress, 1);
    assert.equal(body.overdue, 1);
    assert.equal(body.completionPercentage, 33);
    assert.deepEqual(body.openByPriority, { High: 1, Medium: 1, Low: 0 });
    assert.equal(body.upcoming.length, 1);
  });
  it('updates a task without resetting other fields', async () => {
    const { body } = await alice.put(`/api/tasks/${taskId}`).send({ status: 'Completed' }).expect(200);
    assert.equal(body.task.status, 'Completed');
    assert.equal(body.task.priority, 'High');
    assert.ok(body.task.dueDate);
  });
  it('rejects invalid requests', async () => {
    await alice.post('/api/tasks').send({ title: '   ' }).expect(400);
    await alice.post('/api/tasks').send({ title: 'x', dueDate: '2026-02-30' }).expect(400);
    await alice.post('/api/tasks').send({ title: 'x', user: new mongoose.Types.ObjectId() }).expect(400);
    await alice.put(`/api/tasks/${taskId}`).send({}).expect(400);
    await alice.put(`/api/tasks/${taskId}`).send({ status: 'Done' }).expect(400);
    await alice.get('/api/tasks/not-an-id').expect(400);
    await alice.get('/api/tasks?limit=1000').expect(400);
    await alice.get('/api/tasks?status=A&status=B').expect(400);
    await alice.post('/api/tasks').set('Content-Type', 'application/json').send('{bad').expect(400);
    await alice.get('/api/nope').expect(404);
  });
  it('isolates data between users', async () => {
    await bob.get(`/api/tasks/${taskId}`).expect(404);
    await bob.put(`/api/tasks/${taskId}`).send({ title: 'hijacked' }).expect(404);
    await bob.delete(`/api/tasks/${taskId}`).expect(404);
    assert.equal((await bob.get('/api/tasks').expect(200)).body.pagination.total, 0);
    assert.equal((await bob.get('/api/tasks/stats').expect(200)).body.total, 0);
    assert.equal((await alice.get(`/api/tasks/${taskId}`).expect(200)).body.task.title, 'Write report (v1)');
  });
  it('deletes a task', async () => {
    await alice.delete(`/api/tasks/${taskId}`).expect(204);
    await alice.get(`/api/tasks/${taskId}`).expect(404);
  });
});

describe('logout', () => {
  it('invalidates the old token, not only the browser cookie', async () => {
    const login = await request(app).post('/api/auth/login').send({ email: 'alice@example.com', password }).expect(200);
    const cookie = login.headers['set-cookie'][0].split(';')[0];
    await request(app).post('/api/auth/logout').set('Cookie', cookie).expect(204);
    await request(app).get('/api/auth/me').set('Cookie', cookie).expect(401);
  });
});
