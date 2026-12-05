const { test, before, after } = require('node:test');
const assert = require('node:assert');
const request = require('supertest');
const { app, pool } = require('./app');

const email = 'test-user@example.com';

before(() => pool.query(
  'CREATE TABLE IF NOT EXISTS users (id SERIAL PRIMARY KEY, name TEXT NOT NULL, email TEXT UNIQUE NOT NULL)'));

after(async () => {
  await pool.query('DELETE FROM users WHERE email = $1', [email]);
  await pool.end();
});

test('POST /users creates a user stored in the database', async () => {
  const res = await request(app).post('/users').send({ name: 'Test', email });
  assert.strictEqual(res.status, 201);

  const { rows } = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
  assert.strictEqual(rows.length, 1);
  assert.strictEqual(rows[0].name, 'Test');
});
