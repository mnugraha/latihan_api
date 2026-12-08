# Penjelasan Arsitektur, Alur Kerja, dan Syntax Proyek Full-Stack

Dokumen ini menjelaskan secara menyeluruh arsitektur sistem **Full-Stack API Mahasiswa**, bagaimana **React Frontend** berkomunikasi dengan **Node.js Backend**, cara kerja **31 Pengujian Otomatis**, serta alur **CI/CD GitHub Actions**.

---

## 1. Gambaran Umum Arsitektur Full-Stack

```text
┌──────────────────────────┐        HTTP + JSON + Bearer Token        ┌──────────────────────────┐
│   React Frontend (Vite)  │ ───────────────────────────────────────► │  Express.js Backend API  │
│  http://localhost:5173   │ ◄─────────────────────────────────────── │  http://localhost:3000   │
└──────────────────────────┘         JSON Response (200/201/4xx)      └────────────┬─────────────┘
                                                                                   │
                                                                           mysql2/promise
                                                                           (Connection Pool)
                                                                                   │
                                                                                   ▼
                                                                      ┌──────────────────────────┐
                                                                      │     Database MySQL       │
                                                                      │     (db_mahasiswa)       │
                                                                      │  - tabel: users          │
                                                                      │  - tabel: mahasiswa      │
                                                                      └──────────────────────────┘
```

---

## 2. Penjelasan Komponen Backend (`app.js`, `server.js`, `db.js`, `routes/`, `middleware/`)

### 2.1. `app.js` — Pusat Konfigurasi Express & CORS
- **`cors({ origin: allowedOrigins, ... })`**: Middleware *Cross-Origin Resource Sharing* yang memberi izin kepada browser agar aplikasi React (`localhost:5173`) boleh mengirim request ke API (`localhost:3000`).
- **`app.use(express.json())`**: Mem-parsing body HTTP berformat JSON menjadi objek `req.body`.
- **`app.use('/api/auth', authRoutes)`**: Rute terbuka (*public*) untuk `/register` dan `/login`.
- **`app.use('/api/mahasiswa', verifyToken, mahasiswaRoutes)`**: Rute tertutup (*protected*). Setiap request wajib melewati middleware `verifyToken` terlebih dahulu.
- **Global Error Handler `(err, req, res, next)`**: Menangkap seluruh error aplikasi secara terpusat:
  - `entity.parse.failed` -> `400 Bad Request` (JSON tidak valid).
  - `ER_DUP_ENTRY` -> `409 Conflict` (Username atau NIM sudah terdaftar).
  - Error lainnya -> `500 Internal Server Error`.

### 2.2. `server.js` — Entry Point & Validasi Produksi
- Memeriksa keberadaan variabel wajib (`DB_HOST`, `DB_USER`, `DB_NAME`, `JWT_SECRET`) sebelum server menerima koneksi. Jika ada yang kosong, proses langsung berhenti dengan `process.exit(1)` agar kegagalan konfigurasi terdeteksi sejak awal saat *deployment*.
- Menggunakan `HOST = '0.0.0.0'` agar kompatibel dengan platform container hosting modern (Railway, Render, Docker).

### 2.3. `middleware/auth.middleware.js` — Penjaga Token JWT
- Membaca header `Authorization: Bearer <token>`.
- Memverifikasi tanda tangan kriptografi dan masa berlaku token menggunakan `jwt.verify(token, process.env.JWT_SECRET)`.
- Jika tidak ada token -> balas `401 Unauthorized`. Jika token palsu atau kedaluwarsa -> balas `403 Forbidden`.

---

## 3. Penjelasan 31 Pengujian Otomatis (`tests/`)

Pengujian menggunakan **Jest** (*test runner*) dan **Supertest** (simulator request HTTP tanpa membuka port jaringan):

1. **`tests/01-health.test.js` (4 Tests):** Memastikan endpoint root aktif (`200`), rute ngawur menghasilkan `404`, JSON rusak menghasilkan `400`, dan header `Access-Control-Allow-Origin` tersedia.
2. **`tests/02-auth.test.js` (9 Tests):** Menguji validasi registrasi (field kosong, password < 6 karakter, username duplikat `409`), login gagal (`400`, `401`), hingga login sukses yang mengembalikan string `token` JWT (`200`).
3. **`tests/03-middleware.test.js` (4 Tests):** Menguji penolakan akses tanpa header (`401`), header tanpa awalan `Bearer` (`401`), token palsu (`403`), dan token yang sudah kedaluwarsa (`403`).
4. **`tests/04-mahasiswa.test.js` (14 Tests):** Menguji seluruh siklus hidup data mahasiswa (`GET` semua, `POST` tambah, `POST` duplikat NIM `409`, `GET/:id`, `PUT/:id`, `PUT` konflik NIM `409`, `DELETE/:id`, dan `GET/:id` setelah dihapus `404`).

---

## 4. Penjelasan CI/CD GitHub Actions (`.github/workflows/ci-cd.yml`)

Setiap kali terjadi `git push` atau `pull_request` ke branch `main`:
1. GitHub menyalakan mesin virtual Ubuntu dan container `mysql:8.0` sementara.
2. Mengunduh kode dengan `actions/checkout@v4` dan memasang Node.js 20.
3. Menginstal library menggunakan `npm ci` (berdasarkan `package-lock.json`).
4. Mengimpor `database.sql` ke MySQL virtual.
5. Menjalankan `npm test` untuk memverifikasi seluruh **31 pengujian**.

---

## 5. Penjelasan Frontend React (`frontend/src/`)

### 5.1. `frontend/src/api.js` — HTTP Client Wrapper
- Membaca alamat backend dari `import.meta.env.VITE_API_URL`.
- Secara otomatis mengambil `token` dari `localStorage` dan menyisipkan header `Authorization: Bearer <token>` pada setiap panggilan API.
- Menyeragamkan penanganan error dengan melempar objek `Error` yang membawa `error.status` (misalnya `401` atau `403`).

### 5.2. `frontend/src/App.jsx` — Manajemen State & Antarmuka
- **Conditional Rendering berdasarkan `token`:** Jika `token` kosong, aplikasi menampilkan form **Login / Register**. Begitu login berhasil, aplikasi langsung beralih ke **Dashboard CRUD Mahasiswa**.
- **`useEffect(() => { if (token) fetchMahasiswa(); }, [token])`**: Otomatis memuat daftar mahasiswa dari MySQL segera setelah pengguna berhasil login.
- **Auto-Logout pada Error 401/403:** Jika token kedaluwarsa saat pengguna sedang membuka dashboard, aplikasi otomatis menghapus `localStorage` dan mengembalikan pengguna ke layar login.
