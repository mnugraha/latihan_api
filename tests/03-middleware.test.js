const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../app');

describe('3. Middleware Proteksi Token JWT', () => {
  test('14. Ditolak (401) jika tidak menyertakan header Authorization', async () => {
    const res = await request(app).get('/api/mahasiswa');
    expect(res.statusCode).toBe(401);
  });

  test('15. Ditolak (401) jika format header tanpa awalan Bearer', async () => {
    const res = await request(app)
      .get('/api/mahasiswa')
      .set('Authorization', 'TokenSembarangTanpaBearer');
    expect(res.statusCode).toBe(401);
  });

  test('16. Ditolak (403) jika token JWT tidak valid / dipalsukan', async () => {
    const res = await request(app)
      .get('/api/mahasiswa')
      .set('Authorization', 'Bearer ini.token.palsu');
    expect(res.statusCode).toBe(403);
  });

  test('17. Ditolak (403) jika token JWT sudah kedaluwarsa (expired)', async () => {
    const expiredToken = jwt.sign(
      { id: 999, username: 'expired_user' },
      process.env.JWT_SECRET,
      { expiresIn: '-10s' }
    );
    const res = await request(app)
      .get('/api/mahasiswa')
      .set('Authorization', `Bearer ${expiredToken}`);
    expect(res.statusCode).toBe(403);
  });
});
