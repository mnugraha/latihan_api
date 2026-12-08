# Full-Stack API Mahasiswa (Node.js + MySQL + JWT + 31 Automated Tests + CI/CD + React)

Proyek ini adalah paket lengkap aplikasi **Full-Stack Manajemen Data Mahasiswa** yang terdiri dari:
1. **Backend REST API** (`Node.js` + `Express.js` + `MySQL` + `JWT` + `CORS`).
2. **31 Pengujian Otomatis** (`Jest` + `Supertest`) di folder `tests/`.
3. **CI/CD Pipeline** (`GitHub Actions`) di `.github/workflows/ci-cd.yml`.
4. **Frontend Web App** (`React` + `Vite`) siap pakai di folder `frontend/`.

---

## Daftar Isi
1. [Struktur Folder Proyek](#1-struktur-folder-proyek)
2. [Prasyarat Perangkat Lunak](#2-prasyarat-perangkat-lunak)
3. [Langkah 1: Membuka Proyek & Instalasi Dependensi](#3-langkah-1-membuka-proyek--instalasi-dependensi)
4. [Langkah 2: Setup & Import Database MySQL](#4-langkah-2-setup--import-database-mysql)
5. [Langkah 3: Konfigurasi Environment (.env)](#5-langkah-3-konfigurasi-environment-env)
6. [Langkah 4: Menjalankan 31 Pengujian Otomatis (npm test)](#6-langkah-4-menjalankan-31-pengujian-otomatis-npm-test)
7. [Langkah 5: Menjalankan Aplikasi Full-Stack (Backend + React Frontend)](#7-langkah-5-menjalankan-aplikasi-full-stack-backend--react-frontend)
8. [Langkah 6: Panduan Percobaan Lengkap Melalui Web React (UI)](#8-langkah-6-panduan-percobaan-lengkap-melalui-web-react-ui)
9. [Langkah 7: Panduan Percobaan Endpoint API Satu per Satu (Postman/cURL)](#9-langkah-7-panduan-percobaan-endpoint-api-satu-per-satu-postmancurl)
10. [Langkah 8: Uji Coba CI/CD GitHub & Modern Hosting](#10-langkah-8-uji-coba-cicd-github--modern-hosting)
11. [Troubleshooting Umum](#11-troubleshooting-umum)

---

## 1. Struktur Folder Proyek

```text
api-mahasiswa-jwt/
├── .github/
│   └── workflows/
│       └── ci-cd.yml            # Workflow pengujian otomatis GitHub Actions
├── middleware/
│   └── auth.middleware.js       # Middleware verifikasi Bearer Token JWT
├── routes/
│   ├── auth.routes.js           # Endpoint Register & Login
│   └── mahasiswa.routes.js      # Endpoint CRUD Mahasiswa
├── tests/
│   ├── 01-health.test.js        # 4 pengujian health check, 404, JSON error, & CORS
│   ├── 02-auth.test.js          # 9 pengujian register & login
│   ├── 03-middleware.test.js    # 4 pengujian proteksi token JWT
│   └── 04-mahasiswa.test.js     # 14 pengujian CRUD mahasiswa lengkap
├── frontend/
│   ├── .env                     # Konfigurasi URL API backend (VITE_API_URL)
│   ├── index.html               # Entry HTML Vite React
│   ├── package.json             # Dependensi React & Vite
│   ├── vite.config.js           # Konfigurasi Vite server (port 5173)
│   └── src/
│       ├── api.js               # Lapisan HTTP client + Bearer Token otomatis
│       ├── App.jsx              # Halaman Login, Register, & Dashboard CRUD
│       ├── App.css              # Styling antarmuka modern
│       └── main.jsx             # Entry point React
├── .env                         # Konfigurasi environment backend siap pakai
├── .env.example                 # Template environment backend
├── .gitignore                   # Pengecualian file sensitif & node_modules
├── app.js                       # Konfigurasi Express, CORS, routing, & error handler
├── database.sql                 # Skema database MySQL, tabel, & 3 data awal
├── db.js                        # Koneksi pool MySQL (mysql2/promise)
├── package.json                 # Dependensi backend & skrip (start, dev, build, test)
├── server.js                    # Entry point server HTTP dengan validasi env
├── README.md                    # Panduan instalasi & uji coba lengkap (file ini)
└── PENJELASAN.md                # Penjelasan mendalam arsitektur & syntax kode
```

---

## 2. Prasyarat Perangkat Lunak

Pastikan aplikasi berikut sudah terinstal di komputer Anda:
- **Node.js** versi 18 atau lebih baru (cek di terminal: `node -v`)
- **NPM** (cek di terminal: `npm -v`)
- **MySQL Server** (menggunakan **XAMPP**, **Laragon**, **WAMP**, atau MySQL standalone)
- **Visual Studio Code** (disarankan)
- **Postman** atau **Thunder Client** (opsional, jika ingin menguji API secara langsung di luar browser)

---

## 3. Langkah 1: Membuka Proyek & Instalasi Dependensi

### 3.1. Ekstrak & Buka di VS Code
1. Klik kanan file ZIP proyek ini, pilih **Extract All...**, lalu pastikan folder hasil ekstrak bernama `api-mahasiswa-jwt`.
2. Buka **Visual Studio Code**, klik menu **File > Open Folder...**, dan pilih folder `api-mahasiswa-jwt`.
3. Buka terminal di VS Code dengan menekan **`Ctrl + ~`** (atau menu **Terminal > New Terminal**).

### 3.2. Instal Dependensi Backend (Root Folder)
Pastikan terminal berada di root folder `api-mahasiswa-jwt`, lalu jalankan:
```bash
npm install
```
Tunggu hingga folder `node_modules/` selesai dibuat.

### 3.3. Instal Dependensi Frontend React (`frontend/`)
Masuk ke folder `frontend` dan instal paket React + Vite:
```bash
cd frontend
npm install
cd ..
```
*(Perintah `cd ..` mengembalikan posisi terminal Anda ke root folder proyek).*

---

## 4. Langkah 2: Setup & Import Database MySQL

1. Nyalakan layanan **MySQL** di **XAMPP Control Panel** atau **Laragon** (klik tombol **Start** pada MySQL).
2. Impor file `database.sql` yang sudah tersedia di root folder proyek menggunakan salah satu metode berikut:

### Metode A: Menggunakan phpMyAdmin (Browser)
1. Buka `http://localhost/phpmyadmin`.
2. Klik tab **Import** di menu atas.
3. Klik **Choose File**, arahkan ke folder `api-mahasiswa-jwt`, lalu pilih file **`database.sql`**.
4. Scroll ke bawah dan klik tombol **Import** / **Go**.
5. Database **`db_mahasiswa`** beserta tabel **`users`**, tabel **`mahasiswa`**, dan **3 data mahasiswa contoh** (`2023001`, `2023002`, `2024001`) akan otomatis dibuat.

### Metode B: Menggunakan Terminal / MySQL CLI
```bash
mysql -u root -p < database.sql
```
*(Langsung tekan **Enter** jika password root MySQL Anda kosong).*

---

## 5. Langkah 3: Konfigurasi Environment (`.env`)

Proyek ini sudah menyertakan dua file `.env` siap pakai:

1. **File `.env` (Backend - Root Folder):**
   ```env
   NODE_ENV=development
   PORT=3000

   DB_HOST=localhost
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=
   DB_NAME=db_mahasiswa

   JWT_SECRET=rahasia_super_aman_api_mahasiswa_2026
   JWT_EXPIRES_IN=1d
   CORS_ORIGIN=*
   ```
   > **Catatan:** Jika MySQL lokal Anda memakai password (misalnya `root`) atau port berbeda (misalnya `3307`), ubah nilai `DB_PASSWORD` dan `DB_PORT` di file `.env` ini.

2. **File `frontend/.env` (Frontend React):**
   ```env
   VITE_API_URL=http://localhost:3000
   ```

---

## 6. Langkah 4: Menjalankan 31 Pengujian Otomatis (`npm test`)

Sebelum menjalankan aplikasi secara manual, verifikasi bahwa seluruh komponen backend bekerja 100% normal menggunakan Jest & Supertest.

Di terminal root proyek (`api-mahasiswa-jwt`), jalankan:
```bash
npm test
```

**Hasil yang diharapkan:**
```text
PASS  tests/01-health.test.js
PASS  tests/02-auth.test.js
PASS  tests/03-middleware.test.js
PASS  tests/04-mahasiswa.test.js

Test Suites: 4 passed, 4 total
Tests:       31 passed, 31 total
```
> **Info:** Pengujian otomatis ini membuat user & data mahasiswa sementara, menguji 31 skenario positif maupun negatif, lalu otomatis membersihkan data uji dari MySQL setelah selesai.

---

## 7. Langkah 5: Menjalankan Aplikasi Full-Stack (Backend + React Frontend)

Anda memerlukan **2 terminal aktif secara bersamaan** di VS Code (klik ikon **`+`** di panel terminal VS Code untuk menambah terminal kedua):

### Terminal 1: Menjalankan Backend API (Port 3000)
Pastikan posisi berada di root folder `api-mahasiswa-jwt`:
```bash
npm start
```
*(Atau gunakan `npm run dev` untuk mode auto-reload dengan Nodemon).*
Terminal akan menampilkan:
```text
Server [development] aktif di http://0.0.0.0:3000
```

### Terminal 2: Menjalankan Frontend React (Port 5173)
Pindah ke folder `frontend` lalu jalankan Vite:
```bash
cd frontend
npm run dev
```
Terminal akan menampilkan:
```text
VITE v6.x.x  ready in xxx ms
➜  Local:   http://localhost:5173/
```

---

## 8. Langkah 6: Panduan Percobaan Lengkap Melalui Web React (UI)

Buka browser Anda dan kunjungi **`http://localhost:5173`**, lalu ikuti urutan percobaan berikut:

1. **Uji Registrasi Akun Baru:**
   - Pada halaman awal, klik link **`Belum punya akun? Register di sini`**.
   - Masukkan **Username** (misalnya: `admin`) dan **Password** minimal 6 karakter (misalnya: `password123`).
   - Klik tombol **`Daftar Sekarang`**. Muncul notifikasi hijau *"Registrasi berhasil! Silakan login dengan akun baru."*

2. **Uji Login & Penyimpanan Token JWT:**
   - Masukkan **Username** `admin` dan **Password** `password123`, lalu klik **`Login`**.
   - Aplikasi otomatis menyimpan token JWT ke `localStorage` browser dan membuka **Dashboard Manajemen Data Mahasiswa** yang sudah menampilkan 3 data awal dari database.

3. **Uji Tambah Data Mahasiswa (`CREATE`):**
   - Isi form bagian atas:
     - **NIM:** `2024099`
     - **Nama Lengkap:** `Dewi Lestari`
     - **Program Studi:** `Teknik Elektro`
     - **Angkatan:** `2024`
   - Klik tombol **`+ Tambah`**. Data baru langsung tersimpan di MySQL dan muncul di tabel.

4. **Uji Pencarian Data (`SEARCH`):**
   - Ketik `Dewi` atau `2024099` pada kotak pencarian di pojok kanan atas tabel untuk memfilter data secara *real-time*.

5. **Uji Ubah Data (`UPDATE`):**
   - Klik tombol **`Edit`** pada baris `Dewi Lestari`.
   - Form atas otomatis terisi data lama. Ubah **Program Studi** menjadi `Teknik Telekomunikasi`, lalu klik **`Simpan Perubahan`**.

6. **Uji Hapus Data (`DELETE`) & Logout:**
   - Klik tombol **`Hapus`** pada baris `Dewi Lestari`, lalu klik **OK** pada dialog konfirmasi.
   - Terakhir, klik tombol **`Logout`** di pojok kanan atas. Token JWT dihapus dari browser dan tampilan kembali ke halaman Login.

---

## 9. Langkah 7: Panduan Percobaan Endpoint API Satu per Satu (Postman/cURL)

Jika Anda juga ingin menguji endpoint REST API secara langsung melalui **Postman** atau **Thunder Client**:

| Urutan | Skenario | Method | URL | Header Wajib | Body JSON |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **1** | Cek Status Server | `GET` | `http://localhost:3000/` | - | - |
| **2** | Uji Akses Tanpa Token (Harus `401`) | `GET` | `http://localhost:3000/api/mahasiswa` | - | - |
| **3** | Register Akun Operator | `POST` | `http://localhost:3000/api/auth/register` | `Content-Type: application/json` | `{"username":"operator1","password":"password123"}` |
| **4** | Login & Salin `token` | `POST` | `http://localhost:3000/api/auth/login` | `Content-Type: application/json` | `{"username":"operator1","password":"password123"}` |
| **5** | Lihat Semua Mahasiswa | `GET` | `http://localhost:3000/api/mahasiswa` | `Authorization: Bearer <TOKEN>` | - |
| **6** | Tambah Mahasiswa Baru | `POST` | `http://localhost:3000/api/mahasiswa` | `Authorization: Bearer <TOKEN>` | `{"nim":"2025001","nama":"Rina Marlina","prodi":"Informatika","angkatan":2025}` |
| **7** | Lihat Detail 1 Mahasiswa | `GET` | `http://localhost:3000/api/mahasiswa/4` | `Authorization: Bearer <TOKEN>` | - |
| **8** | Update Data Mahasiswa | `PUT` | `http://localhost:3000/api/mahasiswa/4` | `Authorization: Bearer <TOKEN>` | `{"nim":"2025001","nama":"Rina M.","prodi":"Data Science","angkatan":2025}` |
| **9** | Hapus Data Mahasiswa | `DELETE` | `http://localhost:3000/api/mahasiswa/4` | `Authorization: Bearer <TOKEN>` | - |

---

## 10. Langkah 8: Uji Coba CI/CD GitHub & Modern Hosting

### 10.1. Menjalankan CI/CD di GitHub Actions
1. Buat repositori baru di GitHub bernama `api-mahasiswa-jwt`.
2. Jalankan perintah berikut di terminal root proyek:
   ```bash
   git init
   git add .
   git commit -m "feat: fullstack api mahasiswa jwt dengan 31 tests & react frontend"
   git branch -M main
   git remote add origin https://github.com/USERNAME_ANDA/api-mahasiswa-jwt.git
   git push -u origin main
   ```
3. Buka tab **Actions** pada repositori GitHub Anda. Workflow `.github/workflows/ci-cd.yml` akan otomatis menyalakan MySQL 8.0 virtual, mengimpor `database.sql`, dan menjalankan seluruh **31 pengujian otomatis** hingga centang hijau.

### 10.2. Simulasi Build Produksi
- **Build Verifikasi Backend:** `npm run build` (di root folder)
- **Build Produksi Frontend React:**
  ```bash
  cd frontend
  npm run build
  ```
  *(Menghasilkan folder `frontend/dist/` siap deploy ke Vercel/Netlify).*

---

## 11. Troubleshooting Umum

| Pesan Error / Masalah | Penyebab | Solusi |
| :--- | :--- | :--- |
| `Error: connect ECONNREFUSED 127.0.0.1:3306` | Service MySQL belum berjalan | Klik **Start** pada MySQL di XAMPP / Laragon |
| `Access denied for user 'root'@'localhost'` | Password MySQL lokal berbeda dengan `.env` | Sesuaikan `DB_PASSWORD` di file `.env` root folder |
| `Unknown database 'db_mahasiswa'` | File `database.sql` belum diimpor | Impor file `database.sql` lewat phpMyAdmin atau CLI |
| `[FATAL] Variabel environment berikut belum diatur` | File `.env` hilang atau variabel wajib kosong | Pastikan file `.env` ada di root folder proyek |
| Frontend gagal terhubung (`Failed to fetch`) | Server backend port `3000` belum dijalankan | Jalankan `npm start` di terminal root proyek |
| `409 NIM sudah terdaftar` / `Username sudah digunakan` | Menginput NIM atau username yang sudah ada di database | Gunakan NIM atau username lain yang belum terdaftar |
