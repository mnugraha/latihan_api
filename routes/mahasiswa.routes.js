// routes/mahasiswa.routes.js
const express = require('express');
const pool = require('../db');

const router = express.Router();

// READ: Ambil semua mahasiswa
router.get('/', async (req, res, next) => {
  try {
    const [rows] = await pool.query('SELECT * FROM mahasiswa ORDER BY id ASC');
    res.json({ status: 'success', data: rows });
  } catch (err) {
    next(err);
  }
});

// READ: Ambil satu mahasiswa berdasarkan ID
router.get('/:id', async (req, res, next) => {
  try {
    const [rows] = await pool.query('SELECT * FROM mahasiswa WHERE id = ?', [
      req.params.id,
    ]);

    if (rows.length === 0) {
      return res
        .status(404)
        .json({ status: 'error', message: 'Mahasiswa tidak ditemukan' });
    }
    res.json({ status: 'success', data: rows[0] });
  } catch (err) {
    next(err);
  }
});

// CREATE: Tambah mahasiswa baru
router.post('/', async (req, res, next) => {
  try {
    const { nim, nama, prodi, angkatan } = req.body || {};

    if (!nim || !nama || !prodi || !angkatan) {
      return res.status(400).json({
        status: 'error',
        message: 'nim, nama, prodi, dan angkatan wajib diisi',
      });
    }

    const [result] = await pool.query(
      'INSERT INTO mahasiswa (nim, nama, prodi, angkatan) VALUES (?, ?, ?, ?)',
      [nim, nama, prodi, Number(angkatan)]
    );

    res.status(201).json({
      status: 'success',
      data: {
        id: result.insertId,
        nim,
        nama,
        prodi,
        angkatan: Number(angkatan),
      },
    });
  } catch (err) {
    next(err);
  }
});

// UPDATE: Perbarui data mahasiswa berdasarkan ID
router.put('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { nim, nama, prodi, angkatan } = req.body || {};

    if (!nim || !nama || !prodi || !angkatan) {
      return res.status(400).json({
        status: 'error',
        message: 'nim, nama, prodi, dan angkatan wajib diisi',
      });
    }

    const [ada] = await pool.query('SELECT id FROM mahasiswa WHERE id = ?', [
      id,
    ]);
    if (ada.length === 0) {
      return res
        .status(404)
        .json({ status: 'error', message: 'Mahasiswa tidak ditemukan' });
    }

    await pool.query(
      'UPDATE mahasiswa SET nim = ?, nama = ?, prodi = ?, angkatan = ? WHERE id = ?',
      [nim, nama, prodi, Number(angkatan), id]
    );

    res.json({
      status: 'success',
      data: {
        id: Number(id),
        nim,
        nama,
        prodi,
        angkatan: Number(angkatan),
      },
    });
  } catch (err) {
    next(err);
  }
});

// DELETE: Hapus data mahasiswa berdasarkan ID
router.delete('/:id', async (req, res, next) => {
  try {
    const [result] = await pool.query('DELETE FROM mahasiswa WHERE id = ?', [
      req.params.id,
    ]);

    if (result.affectedRows === 0) {
      return res
        .status(404)
        .json({ status: 'error', message: 'Mahasiswa tidak ditemukan' });
    }
    res.json({ status: 'success', message: 'Mahasiswa dihapus' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
