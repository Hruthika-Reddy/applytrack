const request = require('supertest');
const db = require('./setup');
const app = require('../src/app');

beforeAll(db.connect);
afterEach(db.clear);
afterAll(db.disconnect);

const user = { name: 'Hruthika', email: 'Hruthika@Example.com', password: 'secret123' };

describe('Auth API', () => {
  test('registers a new user and returns a token', async () => {
    const res = await request(app).post('/api/auth/register').send(user);
    expect(res.status).toBe(201);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.email).toBe('hruthika@example.com'); // stored lowercase
    expect(res.body.user.password).toBeUndefined(); // never leaked
  });

  test('rejects invalid registration input with field details', async () => {
    const res = await request(app).post('/api/auth/register').send({ name: '', email: 'bad', password: '1' });
    expect(res.status).toBe(400);
    const fields = res.body.details.map((d) => d.field);
    expect(fields).toEqual(expect.arrayContaining(['name', 'email', 'password']));
  });

  test('rejects a duplicate email with 409', async () => {
    await request(app).post('/api/auth/register').send(user);
    const res = await request(app).post('/api/auth/register').send(user);
    expect(res.status).toBe(409);
  });

  test('logs in with correct credentials (email is case-insensitive)', async () => {
    await request(app).post('/api/auth/register').send(user);
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'HRUTHIKA@example.com', password: user.password });
    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
  });

  test('rejects a wrong password with 401', async () => {
    await request(app).post('/api/auth/register').send(user);
    const res = await request(app).post('/api/auth/login').send({ email: user.email, password: 'wrong-pass' });
    expect(res.status).toBe(401);
    expect(res.body.message).toBe('Invalid email or password');
  });

  test('GET /me requires a valid token', async () => {
    const noToken = await request(app).get('/api/auth/me');
    expect(noToken.status).toBe(401);

    const badToken = await request(app).get('/api/auth/me').set('Authorization', 'Bearer abc.def.ghi');
    expect(badToken.status).toBe(401);

    const reg = await request(app).post('/api/auth/register').send(user);
    const ok = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${reg.body.token}`);
    expect(ok.status).toBe(200);
    expect(ok.body.user.name).toBe('Hruthika');
  });
});

describe('General error handling', () => {
  test('unknown routes return 404 JSON', async () => {
    const res = await request(app).get('/api/does-not-exist');
    expect(res.status).toBe(404);
    expect(res.body.message).toMatch(/Route not found/);
  });

  test('malformed JSON returns 400', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .set('Content-Type', 'application/json')
      .send('{"email": ');
    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Malformed JSON in request body');
  });
});
