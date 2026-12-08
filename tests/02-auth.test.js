const request = require('supertest');
const app = require('../app');
const pool = require('../db');

describe('2. Autentikasi Register & Login', () => {
  const testUser = {
    username: `tester_${Date.now()}`,
    password: 'password123',
  };

  afterAll(async () => {
    await pool.query('DELETE FROM users WHERE username = ?', [testUser.username]);
  });

  test('5. Register gagal (400) jika body kosong', async () => {
    const res = await request(app).post('/api/auth/register').send({});
    expect(res.statusCode).toBe(400);
  });

  test('6. Register gagal (400) jika username kosong', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ password: 'password123' });
    expect(res.statusCode).toBe(400);
  });

  test('7. Register gagal (400) jika password kurang dari 6 karakter', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ username: 'userpendek', password: '123' });
    expect(res.statusCode).toBe(400);
  });

  test('8. Register berhasil (201) untuk user baru', async () => {
    const res = await request(app).post('/api/auth/register').send(testUser);
    expect(res.statusCode).toBe(201);
    expect(res.body.status).toBe('success');
    expect(res.body.data.username).toBe(testUser.username);
    expect(res.body.data.password).toBeUndefined();
  });

  test('9. Register gagal (409) jika username duplikat', async () => {
    const res = await request(app).post('/api/auth/register').send(testUser);
    expect(res.statusCode).toBe(409);
    expect(res.body.message).toBe('Username sudah digunakan');
  });

  test('10. Login gagal (400) jika kredensial tidak lengkap', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ username: testUser.username });
    expect(res.statusCode).toBe(400);
  });

  test('11. Login gagal (401) jika username tidak terdaftar', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ username: 'tidak_ada_user', password: 'password123' });
    expect(res.statusCode).toBe(401);
  });

  test('12. Login gagal (401) jika password salah', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ username: testUser.username, password: 'passwordsalah' });
    expect(res.statusCode).toBe(401);
  });

  test('13. Login berhasil (200) dan mengembalikan token JWT', async () => {
    const res = await request(app).post('/api/auth/login').send(testUser);
    expect(res.statusCode).toBe(200);
    expect(res.body.token).toBeDefined();
    expect(typeof res.body.token).toBe('string');
  });
});
