const request = require('supertest');
const mongoose = require('mongoose');
const db = require('./setup');
const app = require('../src/app');
const Application = require('../src/models/Application');

beforeAll(db.connect);
afterEach(db.clear);
afterAll(db.disconnect);

async function registerAndGetToken(email = 'a@test.com') {
  const res = await request(app)
    .post('/api/auth/register')
    .send({ name: 'Tester', email, password: 'secret123' });
  return res.body.token;
}

const auth = (token) => ({ Authorization: `Bearer ${token}` });

describe('Applications API', () => {
  let token;
  beforeEach(async () => {
    token = await registerAndGetToken();
  });

  test('requires authentication', async () => {
    const res = await request(app).get('/api/applications');
    expect(res.status).toBe(401);
  });

  test('creates an application and saves it in MongoDB', async () => {
    const res = await request(app)
      .post('/api/applications')
      .set(auth(token))
      .send({ company: 'Frigga Cloud', role: 'Software Developer Intern', status: 'Applied' });

    expect(res.status).toBe(201);
    expect(res.body._id).toBeDefined();

    // Validate the database operation, not just the response
    const inDb = await Application.findById(res.body._id);
    expect(inDb.company).toBe('Frigga Cloud');
    expect(inDb.status).toBe('Applied');
  });

  test('ignores attempts to set the owner through the request body', async () => {
    const otherId = new mongoose.Types.ObjectId();
    const res = await request(app)
      .post('/api/applications')
      .set(auth(token))
      .send({ company: 'X', role: 'Y', user: otherId });
    expect(res.status).toBe(201);
    expect(res.body.user).not.toBe(otherId.toString());
  });

  test('validates required fields, status enum and URL', async () => {
    const res = await request(app)
      .post('/api/applications')
      .set(auth(token))
      .send({ status: 'Hired', jobLink: 'not-a-url' });
    expect(res.status).toBe(400);
    const fields = res.body.details.map((d) => d.field);
    expect(fields).toEqual(expect.arrayContaining(['company', 'role', 'status', 'jobLink']));
  });

  test('lists with status filter, search and pagination', async () => {
    const items = [
      { company: 'Infosys', role: 'Systems Engineer', status: 'Applied' },
      { company: 'TCS', role: 'Developer', status: 'Interview' },
      { company: 'Frigga Cloud', role: 'MERN Intern', status: 'Interview' },
      { company: 'C++ Labs', role: 'Intern', status: 'Rejected' },
    ];
    for (const item of items) {
      await request(app).post('/api/applications').set(auth(token)).send(item);
    }

    const byStatus = await request(app).get('/api/applications?status=Interview').set(auth(token));
    expect(byStatus.body.total).toBe(2);

    const bySearch = await request(app).get('/api/applications?search=mern').set(auth(token));
    expect(bySearch.body.items.map((a) => a.company)).toEqual(['Frigga Cloud']);

    // special regex characters in the search must not crash the query
    const special = await request(app).get('/api/applications?search=C%2B%2B').set(auth(token));
    expect(special.status).toBe(200);
    expect(special.body.total).toBe(1);

    const paged = await request(app).get('/api/applications?limit=3&page=2').set(auth(token));
    expect(paged.body.items).toHaveLength(1);
    expect(paged.body.pages).toBe(2);

    const badFilter = await request(app).get('/api/applications?status=Hired').set(auth(token));
    expect(badFilter.status).toBe(400);
  });

  test('updates an application', async () => {
    const created = await request(app).post('/api/applications').set(auth(token)).send({ company: 'A', role: 'B' });
    const res = await request(app)
      .put(`/api/applications/${created.body._id}`)
      .set(auth(token))
      .send({ status: 'Offer', notes: 'Offer letter received' });
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('Offer');
    expect(res.body.company).toBe('A'); // untouched fields stay the same
  });

  test('rejects an invalid status on update', async () => {
    const created = await request(app).post('/api/applications').set(auth(token)).send({ company: 'A', role: 'B' });
    const res = await request(app)
      .put(`/api/applications/${created.body._id}`)
      .set(auth(token))
      .send({ status: 'Maybe' });
    expect(res.status).toBe(400);
  });

  test('deletes an application', async () => {
    const created = await request(app).post('/api/applications').set(auth(token)).send({ company: 'A', role: 'B' });
    const del = await request(app).delete(`/api/applications/${created.body._id}`).set(auth(token));
    expect(del.status).toBe(200);
    expect(await Application.countDocuments()).toBe(0);

    const again = await request(app).get(`/api/applications/${created.body._id}`).set(auth(token));
    expect(again.status).toBe(404);
  });

  test('returns 400 for a malformed id and 404 for a missing one', async () => {
    const bad = await request(app).get('/api/applications/123').set(auth(token));
    expect(bad.status).toBe(400);

    const missing = await request(app)
      .get(`/api/applications/${new mongoose.Types.ObjectId()}`)
      .set(auth(token));
    expect(missing.status).toBe(404);
  });

  test("users cannot read, edit or delete someone else's applications", async () => {
    const created = await request(app).post('/api/applications').set(auth(token)).send({ company: 'Mine', role: 'R' });
    const otherToken = await registerAndGetToken('b@test.com');

    const read = await request(app).get(`/api/applications/${created.body._id}`).set(auth(otherToken));
    const edit = await request(app)
      .put(`/api/applications/${created.body._id}`)
      .set(auth(otherToken))
      .send({ company: 'Hacked' });
    const del = await request(app).delete(`/api/applications/${created.body._id}`).set(auth(otherToken));
    const list = await request(app).get('/api/applications').set(auth(otherToken));

    expect([read.status, edit.status, del.status]).toEqual([404, 404, 404]);
    expect(list.body.total).toBe(0);
    expect((await Application.findById(created.body._id)).company).toBe('Mine');
    expect((await Application.findById(created.body._id)).status).toBe('Applied');
  });

  test('stats counts applications by status', async () => {
    const past = new Date(Date.now() - 86400000).toISOString();
    await request(app).post('/api/applications').set(auth(token)).send({ company: 'A', role: 'R', status: 'Applied', followUpDate: past });
    // Fixed: Code0 had removed .set(auth(token)) from the next two lines, which broke this test
    await request(app).post('/api/applications').set(auth(token)).send({ company: 'B', role: 'R', status: 'Applied' });
    await request(app).post('/api/applications').set(auth(token)).send({ company: 'C', role: 'R', status: 'Offer' });

    const res = await request(app).get('/api/applications/stats').set(auth(token));
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(3);
    expect(res.body.byStatus).toMatchObject({ Applied: 2, Offer: 1, Interview: 0 });
    expect(res.body.dueFollowUps).toBe(1);
  });

  // Added with Code0: another user must not be able to change status or delete
  test("another user cannot modify another user's application status or delete it", async () => {
    const myRes = await request(app)
      .post('/api/applications')
      .set(auth(token))
      .send({ company: 'MyApp', role: 'Intern' });
    const myId = myRes.body._id;

    // Register another user so we have a different token
    const otherToken = await registerAndGetToken('b@test.com');

    // Other user tries to update status on myId → expect 404
    const update = await request(app)
      .put(`/api/applications/${myId}`)
      .set(auth(otherToken))
      .send({ status: 'Offer' });
    expect(update.status).toBe(404);

    // Other user tries to delete myId → expect 404
    const del = await request(app).delete(`/api/applications/${myId}`).set(auth(otherToken));
    expect(del.status).toBe(404);

    // List for the other user should not contain myId and total 0
    const list = await request(app).get('/api/applications').set(auth(otherToken));
    expect(list.body.total).toBe(0);

    // The original application's record in the database must be unchanged
    const origDoc = await Application.findById(myId);
    expect(origDoc.company).toBe('MyApp');
    expect(origDoc.status).toBe('Applied');
  });
});