const assert = require('assert');
const app = require('../app');
const mongoose = require('mongoose');

const PORT = 4001;
const BASE = `http://localhost:${PORT}/api/v1`;

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options
  });
  const body = await res.json().catch(() => ({}));
  return { status: res.status, body };
}

async function run() {
  const server = app.listen(PORT);
  console.log('Running tests against', BASE);

  try {
    const roleData = { name: 'tester', description: 'Test role' };
    let r = await request('/roles', { method: 'POST', body: JSON.stringify(roleData) });
    assert.strictEqual(r.status, 201);
    const role = r.body;
    assert.strictEqual(role.name, 'tester');

    const userData = {
      username: 'john',
      password: 'secret',
      email: 'john@example.com',
      fullName: 'John Doe',
      role: role._id
    };
    r = await request('/users', { method: 'POST', body: JSON.stringify(userData) });
    assert.strictEqual(r.status, 201);
    const user = r.body;

    r = await request(`/users?username=jo`);
    assert.strictEqual(r.status, 200);
    assert.ok(Array.isArray(r.body));
    assert.ok(r.body.some(u => u._id === user._id));

    r = await request(`/users/${user._id}`);
    assert.strictEqual(r.status, 200);
    assert.strictEqual(r.body.email, 'john@example.com');

    r = await request(`/roles/${role._id}/users`);
    assert.strictEqual(r.status, 200);
    assert.ok(r.body.some(u => u._id === user._id));

    r = await request('/users/enable', { method: 'POST', body: JSON.stringify({ email: 'john@example.com', username: 'john' }) });
    assert.strictEqual(r.status, 200);
    assert.strictEqual(r.body.user.status, true);

    r = await request('/users/disable', { method: 'POST', body: JSON.stringify({ email: 'john@example.com', username: 'john' }) });
    assert.strictEqual(r.status, 200);
    assert.strictEqual(r.body.user.status, false);

    r = await request(`/users/${user._id}`, { method: 'DELETE' });
    assert.strictEqual(r.status, 200);

    r = await request(`/users/${user._id}`);
    assert.strictEqual(r.status, 404);

    console.log('All tests passed ✅');
  } catch (err) {
    console.error('Test failed:', err);
    process.exit(1);
  } finally {
    await mongoose.connection.dropDatabase().catch(() => {});
    server.close();
    process.exit(0);
  }
}

run();
