import { useState, useEffect } from 'react';
import { authApi, mahasiswaApi } from './api';
import './App.css';

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem('token') || '');
  const [usernameUser, setUsernameUser] = useState(
    () => localStorage.getItem('username') || ''
  );

  // State Form Auth (Login / Register)
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [authForm, setAuthForm] = useState({ username: '', password: '' });

  // State Data & Form CRUD Mahasiswa
  const [mahasiswaList, setMahasiswaList] = useState([]);
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [mhsForm, setMhsForm] = useState({
    nim: '',
    nama: '',
    prodi: '',
    angkatan: new Date().getFullYear(),
  });

  // State Notifikasi & Loading
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState({ type: '', text: '' });

  const showAlert = (type, text) => {
    setAlert({ type, text });
    setTimeout(() => setAlert({ type: '', text: '' }), 4000);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    setToken('');
    setUsernameUser('');
    setMahasiswaList([]);
  };

  const fetchMahasiswa = async () => {
    try {
      setLoading(true);
      const res = await mahasiswaApi.getAll();
      setMahasiswaList(res.data || []);
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        handleLogout();
        showAlert('error', 'Sesi token berakhir. Silakan login kembali.');
      } else {
        showAlert('error', err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchMahasiswa();
    }
  }, [token]);

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      if (isRegisterMode) {
        await authApi.register(authForm);
        showAlert('success', 'Registrasi berhasil! Silakan login dengan akun baru.');
        setIsRegisterMode(false);
        setAuthForm({ ...authForm, password: '' });
      } else {
        const res = await authApi.login(authForm);
        localStorage.setItem('token', res.token);
        localStorage.setItem('username', res.user.username);
        setToken(res.token);
        setUsernameUser(res.user.username);
        setAuthForm({ username: '', password: '' });
      }
    } catch (err) {
      showAlert('error', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleMhsSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      if (editingId) {
        await mahasiswaApi.update(editingId, mhsForm);
        showAlert('success', 'Data mahasiswa berhasil diperbarui');
      } else {
        await mahasiswaApi.create(mhsForm);
        showAlert('success', 'Mahasiswa baru berhasil ditambahkan');
      }
      resetMhsForm();
      fetchMahasiswa();
    } catch (err) {
      showAlert('error', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleEditClick = (mhs) => {
    setEditingId(mhs.id);
    setMhsForm({
      nim: mhs.nim,
      nama: mhs.nama,
      prodi: mhs.prodi,
      angkatan: mhs.angkatan,
    });
  };

  const handleDeleteClick = async (id, nama) => {
    if (!window.confirm(`Yakin ingin menghapus data mahasiswa ${nama}?`)) return;
    try {
      setLoading(true);
      await mahasiswaApi.remove(id);
      showAlert('success', 'Data mahasiswa dihapus');
      fetchMahasiswa();
    } catch (err) {
      showAlert('error', err.message);
    } finally {
      setLoading(false);
    }
  };

  const resetMhsForm = () => {
    setEditingId(null);
    setMhsForm({
      nim: '',
      nama: '',
      prodi: '',
      angkatan: new Date().getFullYear(),
    });
  };

  const filteredList = mahasiswaList.filter(
    (m) =>
      m.nama.toLowerCase().includes(search.toLowerCase()) ||
      m.nim.toLowerCase().includes(search.toLowerCase()) ||
      m.prodi.toLowerCase().includes(search.toLowerCase())
  );

  // HALAMAN 1: FORM LOGIN & REGISTER
  if (!token) {
    return (
      <div className="container auth-box">
        <h1>Sistem Akademik Mahasiswa</h1>
        <p className="subtitle">
          {isRegisterMode ? 'Buat akun operator baru' : 'Masuk untuk mengelola data'}
        </p>

        {alert.text && <div className={`alert ${alert.type}`}>{alert.text}</div>}

        <form onSubmit={handleAuthSubmit} className="card form-stack">
          <label>
            Username
            <input
              type="text"
              required
              placeholder="Contoh: admin"
              value={authForm.username}
              onChange={(e) =>
                setAuthForm({ ...authForm, username: e.target.value })
              }
            />
          </label>
          <label>
            Password
            <input
              type="password"
              required
              minLength={6}
              placeholder="Minimal 6 karakter"
              value={authForm.password}
              onChange={(e) =>
                setAuthForm({ ...authForm, password: e.target.value })
              }
            />
          </label>
          <button type="submit" disabled={loading}>
            {loading ? 'Memproses...' : isRegisterMode ? 'Daftar Sekarang' : 'Login'}
          </button>
        </form>

        <button
          type="button"
          className="link-btn"
          onClick={() => setIsRegisterMode(!isRegisterMode)}
        >
          {isRegisterMode
            ? 'Sudah punya akun? Login di sini'
            : 'Belum punya akun? Register di sini'}
        </button>
      </div>
    );
  }

  // HALAMAN 2: DASHBOARD CRUD MAHASISWA
  return (
    <div className="container">
      <header className="topbar">
        <div>
          <h1>Manajemen Data Mahasiswa</h1>
          <span className="badge">Operator: {usernameUser}</span>
        </div>
        <button onClick={handleLogout} className="btn-danger">
          Logout
        </button>
      </header>

      {alert.text && <div className={`alert ${alert.type}`}>{alert.text}</div>}

      <section className="card">
        <h2>{editingId ? 'Edit Data Mahasiswa' : 'Tambah Mahasiswa Baru'}</h2>
        <form onSubmit={handleMhsSubmit} className="grid-form">
          <input
            type="text"
            placeholder="NIM (Contoh: 2024010)"
            required
            value={mhsForm.nim}
            onChange={(e) => setMhsForm({ ...mhsForm, nim: e.target.value })}
          />
          <input
            type="text"
            placeholder="Nama Lengkap"
            required
            value={mhsForm.nama}
            onChange={(e) => setMhsForm({ ...mhsForm, nama: e.target.value })}
          />
          <input
            type="text"
            placeholder="Program Studi"
            required
            value={mhsForm.prodi}
            onChange={(e) => setMhsForm({ ...mhsForm, prodi: e.target.value })}
          />
          <input
            type="number"
            placeholder="Angkatan"
            required
            value={mhsForm.angkatan}
            onChange={(e) =>
              setMhsForm({ ...mhsForm, angkatan: Number(e.target.value) })
            }
          />
          <div className="form-actions">
            <button type="submit" disabled={loading}>
              {editingId ? 'Simpan Perubahan' : '+ Tambah'}
            </button>
            {editingId && (
              <button type="button" className="btn-secondary" onClick={resetMhsForm}>
                Batal
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="card">
        <div className="table-header">
          <h2>Daftar Mahasiswa ({filteredList.length})</h2>
          <input
            type="search"
            className="search-input"
            placeholder="Cari NIM, nama, atau prodi..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>No</th>
                <th>NIM</th>
                <th>Nama</th>
                <th>Program Studi</th>
                <th>Angkatan</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filteredList.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center' }}>
                    {loading ? 'Memuat data...' : 'Tidak ada data mahasiswa'}
                  </td>
                </tr>
              ) : (
                filteredList.map((mhs, idx) => (
                  <tr key={mhs.id}>
                    <td>{idx + 1}</td>
                    <td>{mhs.nim}</td>
                    <td>{mhs.nama}</td>
                    <td>{mhs.prodi}</td>
                    <td>{mhs.angkatan}</td>
                    <td className="action-cell">
                      <button
                        className="btn-secondary"
                        onClick={() => handleEditClick(mhs)}
                      >
                        Edit
                      </button>
                      <button
                        className="btn-danger"
                        onClick={() => handleDeleteClick(mhs.id, mhs.nama)}
                      >
                        Hapus
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
