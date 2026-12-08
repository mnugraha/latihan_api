const request = require('supertest');
const app = require('../app');

describe('1. Health Check, Routing Dasar & CORS', () => {
  test('1. GET / mengembalikan status 200 dan pesan aktif', async () => {
    const res = await request(app).get('/');
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('success');
  });

  test('2. Route yang tidak terdaftar mengembalikan 404', async () => {
    const res = await request(app).get('/api/halaman-ngawur');
    expect(res.statusCode).toBe(404);
    expect(res.body.status).toBe('error');
  });

  test('3. Mengirim format JSON rusak mengembalikan 400', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .set('Content-Type', 'application/json')
      .send('{"username": "admin",');
    expect(res.statusCode).toBe(400);
    expect(res.body.message).toBe('Format JSON tidak valid');
  });

  test('4. Response menyertakan header CORS', async () => {
    const res = await request(app).get('/');
    expect(res.headers['access-control-allow-origin']).toBeDefined();
  });
});
