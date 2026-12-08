// app.js
const express = require('express');
const cors = require('cors');
const mahasiswaRoutes = require('./routes/mahasiswa.routes');
const authRoutes = require('./routes/auth.routes');
const verifyToken = require('./middleware/auth.middleware');

const app = express();

// Mengizinkan akses lintas-origin (Frontend React -> Backend API)
// const allowedOrigins = process.env.CORS_ORIGIN
//   ? process.env.CORS_ORIGIN.split(',')
//   : '*';
const allowedOrigins =
  !process.env.CORS_ORIGIN || process.env.CORS_ORIGIN === '*'
    ? '*'
    : process.env.CORS_ORIGIN.split(',');

app.use(
  cors({
    origin: allowedOrigins,
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

app.use(express.json());

// Endpoint root (Health Check)
app.get('/', (req, res) => {
  res.json({
    status: 'success',
    environment: process.env.NODE_ENV || 'development',
    message: 'API Mahasiswa berjalan dengan autentikasi JWT',
  });
});

// Route publik untuk Register dan Login
app.use('/api/auth', authRoutes);

// Route terproteksi JWT untuk CRUD Mahasiswa
app.use('/api/mahasiswa', verifyToken, mahasiswaRoutes);

// Penanganan 404 (Route tidak ditemukan)
app.use((req, res) => {
  res.status(404).json({
    status: 'error',
    message: `Route ${req.method} ${req.originalUrl} tidak ditemukan`,
  });
});

// Global Error Handler
app.use((err, req, res, next) => {
  if (process.env.NODE_ENV !== 'test') {
    console.error(err);
  }

  if (err.type === 'entity.parse.failed') {
    return res
      .status(400)
      .json({ status: 'error', message: 'Format JSON tidak valid' });
  }

  if (err.code === 'ER_DUP_ENTRY') {
    const isUsernameDup = err.message && err.message.includes('username');
    return res.status(409).json({
      status: 'error',
      message: isUsernameDup
        ? 'Username sudah digunakan'
        : 'NIM sudah terdaftar',
    });
  }

  res
    .status(500)
    .json({ status: 'error', message: 'Terjadi kesalahan pada server' });
});

module.exports = app;
