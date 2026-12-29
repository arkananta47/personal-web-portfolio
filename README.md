# Personal Portfolio — Aqil Alqadri

Website portofolio personal untuk **Aqil Alqadri** (**Muh. Aqil Alqadri Syahid**) — Data Enthusiast & Mahasiswa S1 Teknik Informatika, **Institut Teknologi Sepuluh Nopember (ITS)**, dengan fokus bidang **Data Analysis, SQL, Visualisasi Data, dan Statistik**.

Mengusung **Dark Mode (`#0B1120` — Starry Minimal Slate)** dengan animasi bintang (*twinkling*, *gentle drift*, *parallax*, dan *shooting star* tipis), animasi LottieFiles gratis berlatar transparan, serta **scrolling animation** yang halus.

---

## Fitur Utama

- **Dark Mode Minimalis (`#0B1120`)** — Kontras nyaman dibaca dengan animasi `<canvas>` bintang bergerak lembut.
- **Header Minimalis** — Navigasi bersih terpusat (`Home`, `Profile`, `Projects`, `Activities`, `Admin`) tanpa logo atau nama di header.
- **Scrolling Animation Halus** — Progress bar tipis di atas layar (`ScrollProgress`) dan reveal *fade-in* halus via `IntersectionObserver` (`Reveal`), menghormati `prefers-reduced-motion`.
- **Profil Ala LinkedIn (`/about`)** — About, Experience, Education, Licenses & Certifications, Honors & Awards, Skills, serta tautan GitHub & LinkedIn.
- **Projects (`/portfolio`)** — Galeri studi kasus data analysis, SQL, dan visualisasi dengan filter kategori, pencarian, dan modal detail.
- **Activities (`/activities`)** — Timeline kegiatan sebelumnya yang mendukung **upload foto** (JPG/PNG/WEBP, maks. 5 MB) atau URL gambar, lengkap dengan strip **highlight**, preview di kartu, dan lightbox full-size.
- **Admin Dashboard (`/admin/login` → `/admin`)** — Form login minimalis (JWT) dengan 7 tab CRUD: `Profile`, `Experience`, `Education`, `Certifications`, `Awards`, `Projects`, dan `Activities`.

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite 6, Tailwind CSS v4, React Router v7, `@lottiefiles/dotlottie-react`, Lucide React
- **Backend**: FastAPI (Python), SQLAlchemy 2, PostgreSQL (`psycopg` v3), Pydantic v2, PyJWT, bcrypt
- **Deployment**: Multi-stage `Dockerfile` + `railway.json` (all-in-one di Railway)

---

## Menjalankan Secara Lokal (Windows PowerShell)

### 1. Setup Database PostgreSQL

Buat database di **pgAdmin** atau **SQL Shell (`psql`)**:

```sql
CREATE DATABASE portfolio_db;
```

### 2. Setup Backend

```powershell
cd backend
py -3 -m venv .venv
.\.venv\Scripts\pip.exe install -r requirements.txt
Copy-Item .env.example .env

# Generate JWT_SECRET acak
.\.venv\Scripts\python.exe -c "import secrets; print(secrets.token_hex(32))"

# Edit backend/.env dan isi DATABASE_URL, JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD
notepad .env
```

### 3. Inisialisasi / Update Skema & Jalankan Backend (Terminal 1)

```powershell
cd backend

# Aman untuk database yang sudah ada (menambah kolom baru seperti image_url tanpa menghapus data):
.\.venv\Scripts\python.exe -m app.init_db

# Jalankan server API:
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```

> Untuk mengganti seluruh isi database dengan data awal placeholder terbaru, tersedia flag `python -m app.init_db --reset`. **Jangan gunakan `--reset` jika sudah ada data penting di database.**

- Health Check: `http://localhost:8000/api/health`
- API Docs: `http://localhost:8000/docs`

### 4. Jalankan Frontend (Terminal 2)

```powershell
cd frontend
npm install
npm run dev
```

- Website: `http://localhost:5173`
- Build produksi: `npm run build`

---

## Endpoint API Utama

| Resource | Publik | Admin (JWT Bearer) |
| --- | --- | --- |
| Health | `GET /api/health` | — |
| Auth | `POST /api/auth/login` | `GET /api/auth/me` |
| Profile | `GET /api/profile` | `PUT /api/profile` |
| Experience | `GET /api/experiences` | `POST`, `PUT /{id}`, `DELETE /{id}` |
| Education | `GET /api/educations` | `POST`, `PUT /{id}`, `DELETE /{id}` |
| Certifications | `GET /api/certifications` | `POST`, `PUT /{id}`, `DELETE /{id}` |
| Honors & Awards | `GET /api/achievements` | `POST`, `PUT /{id}`, `DELETE /{id}` |
| Projects | `GET /api/projects` | `POST`, `PUT /{id}`, `DELETE /{id}` |
| Activities | `GET /api/activities` | `POST`, `PUT /{id}`, `DELETE /{id}`, `POST /upload-image` |

---

## Keamanan & Penyimpanan Foto

- **Jangan pernah commit file `.env`**, password database, `JWT_SECRET`, atau kredensial admin ke repository publik (file `.env` sudah masuk di `.gitignore`).
- Gunakan `backend/.env.example` dan `frontend/.env.example` sebagai referensi nama variabel.
- Foto kegiatan yang di-upload disimpan di `backend/uploads/activities/` dan dilayani melalui `/uploads/activities/...`. Saat deploy di Railway, jika ingin foto upload tetap persisten lintas redeploy, pasang **Railway Volume** pada path `/app/backend/uploads` (atau gunakan URL gambar eksternal).

---

## Deploy ke Railway

Panduan lengkap tersedia di **[DEPLOY_RAILWAY.md](DEPLOY_RAILWAY.md)**.
