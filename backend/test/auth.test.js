import { before, after, beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../src/app.js';
import { readConfig } from '../src/config.js';
import { User } from '../src/user.js';
let mongo, app;
const secret = randomBytes(64).toString('hex');
const origin = 'https://trawenza.lovable.app';
const account = { name: 'Test Traveller', email: 'traveller@example.com', phone: '9000000000', password: 'Example123' };
before(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri()); await User.init();
  app = await createApp({ JWT_SECRET: secret, origins: [origin] });
});
beforeEach(async () => { await User.deleteMany({}); });
after(async () => { await mongoose.disconnect(); await mongo?.stop(); });
test('registration persists profile and bcrypt hash, never plaintext', async () => {
  const res = await request(app).post('/api/auth/register').send(account).expect(201);
  assert.deepEqual(res.body.user, { id: res.body.user.id, name: account.name, email: account.email, phone: account.phone });
  assert.equal('passwordHash' in res.body.user, false);
  const stored = await User.findOne({ email: account.email }).select('+passwordHash');
  assert.ok(stored); assert.notEqual(stored.passwordHash, account.password);
  assert.equal(await bcrypt.compare(account.password, stored.passwordHash), true);
  assert.equal(bcrypt.getRounds(stored.passwordHash), 12);
  const claims = jwt.verify(res.body.token, secret, { algorithms: ['HS256'], issuer: 'trawenza-api', audience: 'trawenza-web' });
  assert.equal(claims.sub, res.body.user.id); assert.equal(claims.exp - claims.iat, 86400);
});
test('login, protected profile, logout and revoked JWT work end to end', async () => {
  await request(app).post('/api/auth/register').send(account).expect(201);
  const login = await request(app).post('/api/auth/login').send({ email: account.email.toUpperCase(), password: account.password }).expect(200);
  const auth = `Bearer ${login.body.token}`;
  const profile = await request(app).get('/api/auth/me').set('Authorization', auth).expect(200);
  assert.equal(profile.body.user.email, account.email);
  assert.equal(profile.headers['cache-control'], 'no-store');
  await request(app).post('/api/auth/logout').set('Authorization', auth).expect(200);
  await request(app).get('/api/auth/me').set('Authorization', auth).expect(401);
  await request(app).post('/api/auth/login').send({ email: account.email, password: account.password }).expect(200);
});
test('duplicate emails are case-insensitive and database-enforced', async () => {
  const results = await Promise.all([request(app).post('/api/auth/register').send(account), request(app).post('/api/auth/register').send({ ...account, email: ' TRAVELLER@example.com ' })]);
  assert.deepEqual(results.map(r => r.status).sort(), [201, 409]);
  assert.equal(await User.countDocuments(), 1);
});
test('wrong password and unknown account return the same meaningful rejection', async () => {
  await request(app).post('/api/auth/register').send(account).expect(201);
  const wrong = await request(app).post('/api/auth/login').send({ email: account.email, password: 'WrongPassword' }).expect(401);
  const absent = await request(app).post('/api/auth/login').send({ email: 'absent@example.com', password: account.password }).expect(401);
  assert.deepEqual(wrong.body, absent.body);
});
test('rejects unvalidated registration, weak passwords, oversized bcrypt inputs and injection', async () => {
  for (const bad of [{ ...account, phone: '123' }, { ...account, password: 'short' }, { ...account, password: 'a'.repeat(73) }, { ...account, email: { $ne: null } }]) await request(app).post('/api/auth/register').send(bad).expect(400);
  assert.equal(await User.countDocuments(), 0);
});
test('rejects missing, forged and expired tokens on protected API', async () => {
  await request(app).get('/api/auth/me').expect(401);
  await request(app).get('/api/auth/me').set('Authorization', 'Bearer forged').expect(401);
  const expired = jwt.sign({ v: 0 }, secret, { subject: new mongoose.Types.ObjectId().toString(), issuer: 'trawenza-api', audience: 'trawenza-web', expiresIn: -1 });
  await request(app).get('/api/auth/me').set('Authorization', `Bearer ${expired}`).expect(401);
});
test('CORS allows only exact configured website origins', async () => {
  const allowed = await request(app).options('/api/auth/login').set('Origin', origin).set('Access-Control-Request-Method', 'POST').expect(204);
  assert.equal(allowed.headers['access-control-allow-origin'], origin);
  const blocked = await request(app).post('/api/auth/login').set('Origin', 'https://malicious.example').send(account).expect(403);
  assert.equal(blocked.headers['access-control-allow-origin'], undefined);
});
test('startup fails closed for missing credentials and insecure production CORS', () => {
  assert.throws(() => readConfig({}));
  assert.throws(() => readConfig({ MONGODB_URI: 'mongodb://localhost/test', JWT_SECRET: secret, CORS_ORIGINS: '*' }));
  assert.throws(() => readConfig({ MONGODB_URI: 'mongodb://localhost/test', JWT_SECRET: secret, CORS_ORIGINS: 'http://localhost:8080', NODE_ENV: 'production' }));
});
