/**
 * Basic Phase 1 integration tests.
 * Requires a running test database with `npm run prisma:migrate` and
 * `npm run seed` already applied (see README for a dedicated test DB setup).
 */
require('dotenv').config();
const request = require('supertest');
const app = require('../src/app');
const prisma = require('../src/config/db');

const ADMIN_EMAIL = process.env.SEED_ADMIN_EMAIL || 'admin@pallian.co.zm';
const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD || 'ChangeMe!2026';

describe('Health check', () => {
  it('GET /api/health returns ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });
});

describe('Auth flow', () => {
  it('rejects login with missing credentials', async () => {
    const res = await request(app).post('/api/auth/login').send({});
    expect(res.status).toBe(400);
  });

  it('rejects login with wrong password', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: ADMIN_EMAIL, password: 'wrong-password' });
    expect(res.status).toBe(401);
  });

  it('logs in the seeded super administrator', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD });
    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.roles).toContain('Super Administrator');
  });

  it('rejects protected routes without a token', async () => {
    const res = await request(app).get('/api/users');
    expect(res.status).toBe(401);
  });

  it('allows access to /api/users with a valid admin token', async () => {
    const login = await request(app).post('/api/auth/login').send({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD });
    const token = login.body.token;

    const res = await request(app).get('/api/users').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
  });
});

describe('RBAC', () => {
  it('blocks a non-admin role from managing users', async () => {
    // Seeded by prisma/seed.js as the "Read-only Management" demo account.
    const login = await request(app)
      .post('/api/auth/login')
      .send({ email: 'read.only.management@pallian.co.zm', password: 'Demo!2026' });
    const token = login.body.token;

    const res = await request(app)
      .post('/api/users')
      .set('Authorization', `Bearer ${token}`)
      .send({ fullName: 'Test User', email: 'test@pallian.co.zm', password: 'password123', roleIds: [1] });

    expect(res.status).toBe(403);
  });
});

describe('Provinces (reference data)', () => {
  it('lists the 10 seeded Zambian provinces', async () => {
    const login = await request(app).post('/api/auth/login').send({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD });
    const token = login.body.token;

    const res = await request(app).get('/api/provinces').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBeGreaterThanOrEqual(10);
  });
});

afterAll(async () => {
  await prisma.$disconnect();
});
