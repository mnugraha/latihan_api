const request = require('supertest');
const app = require('../app');
const pool = require('../db');

describe('4. CRUD Endpoint /api/mahasiswa', () => {
  let authToken = '';
  let createdId = null;
  const crudUser = {
    username: `crud_admin_${Date.now()}`,
    password: 'password123',
  };
  const nimUnik1 = `TEST${Date.now().toString().slice(-6)}A`;
  const nimUnik2 = `TEST${Date.now().toString().slice(-6)}B`;

  beforeAll(async () => {
    await request(app).post('/api/auth/register').send(crudUser);
    const loginRes = await request(app).post('/api/auth/login').send(crudUser);
    authToken = loginRes.body.token;
  });

  afterAll(async () => {
    await pool.query('DELETE FROM mahasiswa WHERE nim IN (?, ?)', [
      nimUnik1,
      nimUnik2,
    ]);
    await pool.query('DELETE FROM users WHERE username = ?', [
      crudUser.username,
    ]);
    await pool.end();
  });

  test('18. GET /api/mahasiswa berhasil (200) mengambil daftar mahasiswa', async () => {
    const res = await request(app)
      .get('/api/mahasiswa')
      .set('Authorization', `Bearer ${authToken}`);
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  test('19. POST /api/mahasiswa gagal (400) jika field tidak lengkap', async () => {
    const res = await request(app)
      .post('/api/mahasiswa')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ nim: nimUnik1, nama: 'Tanpa Prodi' });
    expect(res.statusCode).toBe(400);
  });

  test('20. POST /api/mahasiswa gagal (400) jika body kosong', async () => {
    const res = await request(app)
      .post('/api/mahasiswa')
      .set('Authorization', `Bearer ${authToken}`)
      .send({});
    expect(res.statusCode).toBe(400);
  });

  test('21. POST /api/mahasiswa berhasil (201) menyimpan mahasiswa baru', async () => {
    const res = await request(app)
      .post('/api/mahasiswa')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        nim: nimUnik1,
        nama: 'Rina Marlina',
        prodi: 'Teknik Informatika',
        angkatan: 2024,
      });
    expect(res.statusCode).toBe(201);
    expect(res.body.data.id).toBeDefined();
    createdId = res.body.data.id;
  });

  test('22. POST /api/mahasiswa gagal (409) jika NIM duplikat', async () => {
    const res = await request(app)
      .post('/api/mahasiswa')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        nim: nimUnik1,
        nama: 'Duplikat NIM',
        prodi: 'Sistem Informasi',
        angkatan: 2024,
      });
    expect(res.statusCode).toBe(409);
    expect(res.body.message).toBe('NIM sudah terdaftar');
  });

  test('23. GET /api/mahasiswa/:id berhasil (200) mengambil detail 1 data', async () => {
    const res = await request(app)
      .get(`/api/mahasiswa/${createdId}`)
      .set('Authorization', `Bearer ${authToken}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.data.nim).toBe(nimUnik1);
  });

  test('24. GET /api/mahasiswa/:id gagal (404) untuk ID tidak ditemukan', async () => {
    const res = await request(app)
      .get('/api/mahasiswa/99999999')
      .set('Authorization', `Bearer ${authToken}`);
    expect(res.statusCode).toBe(404);
  });

  test('25. PUT /api/mahasiswa/:id gagal (400) jika field tidak lengkap', async () => {
    const res = await request(app)
      .put(`/api/mahasiswa/${createdId}`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({ nama: 'Hanya Nama' });
    expect(res.statusCode).toBe(400);
  });

  test('26. PUT /api/mahasiswa/:id gagal (404) untuk ID tidak ditemukan', async () => {
    const res = await request(app)
      .put('/api/mahasiswa/99999999')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        nim: nimUnik2,
        nama: 'Ghost User',
        prodi: 'Informatika',
        angkatan: 2024,
      });
    expect(res.statusCode).toBe(404);
  });

  test('27. PUT /api/mahasiswa/:id gagal (409) jika NIM bentrok dengan data lain', async () => {
    const res = await request(app)
      .put(`/api/mahasiswa/${createdId}`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        nim: '2023001',
        nama: 'Rina Bentrok',
        prodi: 'Teknik Informatika',
        angkatan: 2024,
      });
    expect(res.statusCode).toBe(409);
  });

  test('28. PUT /api/mahasiswa/:id berhasil (200) memperbarui data mahasiswa', async () => {
    const res = await request(app)
      .put(`/api/mahasiswa/${createdId}`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        nim: nimUnik2,
        nama: 'Rina Marlina Updated',
        prodi: 'Data Science',
        angkatan: 2025,
      });
    expect(res.statusCode).toBe(200);
    expect(res.body.data.nama).toBe('Rina Marlina Updated');
  });

  test('29. DELETE /api/mahasiswa/:id gagal (404) untuk ID tidak ditemukan', async () => {
    const res = await request(app)
      .delete('/api/mahasiswa/99999999')
      .set('Authorization', `Bearer ${authToken}`);
    expect(res.statusCode).toBe(404);
  });

  test('30. DELETE /api/mahasiswa/:id berhasil (200) menghapus data', async () => {
    const res = await request(app)
      .delete(`/api/mahasiswa/${createdId}`)
      .set('Authorization', `Bearer ${authToken}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.message).toBe('Mahasiswa dihapus');
  });

  test('31. GET /api/mahasiswa/:id setelah dihapus mengembalikan 404', async () => {
    const res = await request(app)
      .get(`/api/mahasiswa/${createdId}`)
      .set('Authorization', `Bearer ${authToken}`);
    expect(res.statusCode).toBe(404);
  });
});
