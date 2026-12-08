// routes/auth.routes.js
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../db');

const router = express.Router();

// REGISTER: Mendaftarkan akun baru
router.post('/register', async (req, res, next) => {
  try {
    const { username, password } = req.body || {};

    if (!username || !password) {
      return res.status(400).json({
        status: 'error',
        message: 'username dan password wajib diisi',
      });
    }

    if (String(password).length < 6) {
      return res.status(400).json({
        status: 'error',
        message: 'password minimal 6 karakter',
      });
    }

    const hashedPassword = await bcrypt.hash(String(password), 10);

    const [result] = await pool.query(
      'INSERT INTO users (username, password) VALUES (?, ?)',
      [username.trim(), hashedPassword]
    );

    res.status(201).json({
      status: 'success',
      message: 'Registrasi berhasil',
      data: {
        id: result.insertId,
        username: username.trim(),
      },
    });
  } catch (err) {
    next(err);
  }
});

// LOGIN: Verifikasi kredensial & terbitkan token JWT
router.post('/login', async (req, res, next) => {
  try {
    const { username, password } = req.body || {};

    if (!username || !password) {
      return res.status(400).json({
        status: 'error',
        message: 'username dan password wajib diisi',
      });
    }

    const [rows] = await pool.query('SELECT * FROM users WHERE username = ?', [
      username.trim(),
    ]);

    if (rows.length === 0) {
      return res.status(401).json({
        status: 'error',
        message: 'Username atau password salah',
      });
    }

    const user = rows[0];
    const isPasswordValid = await bcrypt.compare(String(password), user.password);

    if (!isPasswordValid) {
      return res.status(401).json({
        status: 'error',
        message: 'Username atau password salah',
      });
    }

    const token = jwt.sign(
      { id: user.id, username: user.username },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
    );

    res.json({
      status: 'success',
      message: 'Login berhasil',
      token,
      user: {
        id: user.id,
        username: user.username,
      },
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
