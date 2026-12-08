// server.js
require('dotenv').config();
const app = require('./app');

// Validasi variabel environment wajib sebelum server menyala
const requiredEnv = ['DB_HOST', 'DB_USER', 'DB_NAME', 'JWT_SECRET'];
const missingEnv = requiredEnv.filter((key) => !process.env[key]);

if (missingEnv.length > 0) {
  console.error(
    `[FATAL] Variabel environment berikut belum diatur: ${missingEnv.join(', ')}`
  );
  process.exit(1);
}

const PORT = process.env.PORT || 3000;
const HOST = '0.0.0.0';

app.listen(PORT, HOST, () => {
  console.log(
    `Server [${process.env.NODE_ENV || 'development'}] aktif di http://${HOST}:${PORT}`
  );
});
