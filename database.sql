-- 1. Buat database jika belum ada
CREATE DATABASE IF NOT EXISTS db_mahasiswa
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE db_mahasiswa;

-- 2. Buat tabel users untuk autentikasi (Register & Login)
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Buat tabel mahasiswa untuk operasi CRUD
CREATE TABLE IF NOT EXISTS mahasiswa (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nim VARCHAR(20) NOT NULL UNIQUE,
  nama VARCHAR(100) NOT NULL,
  prodi VARCHAR(100) NOT NULL,
  angkatan INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 4. Data contoh awal (digunakan juga sebagai referensi uji konflik NIM #27)
INSERT IGNORE INTO mahasiswa (nim, nama, prodi, angkatan) VALUES
  ('2023001', 'Budi Santoso', 'Teknik Informatika', 2023),
  ('2023002', 'Siti Aminah', 'Sistem Informasi', 2023),
  ('2024001', 'Andi Pratama', 'Ilmu Komputer', 2024);
