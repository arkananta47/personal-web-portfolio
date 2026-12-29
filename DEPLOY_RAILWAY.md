# Panduan Deploy ke Railway (All-in-One)

Repository ini sudah dikonfigurasi untuk deploy **1 Aplikasi (React + FastAPI)** + **1 PostgreSQL** di [Railway](https://railway.com) menggunakan `Dockerfile` multi-stage:
- **Stage 1 (`node:22-alpine`)** membangun frontend React + Vite + Tailwind ke `dist/`.
- **Stage 2 (`python:3.12-slim`)** menjalankan FastAPI yang melayani `/api/*` **sekaligus** website frontend dari satu domain (tanpa ribet masalah CORS).

---

## Langkah 1 — Push Project ke GitHub

Pastikan file `.env` tidak ikut ter-push (sudah dicegah oleh `.gitignore`). Jalankan di root folder project:

```powershell
git status
git init
git add .
git commit -m "Initial commit: Personal portfolio"
git branch -M main
git remote add origin https://github.com/USERNAME_KAMU/NAMA_REPO.git
git push -u origin main
```

---

## Langkah 2 — Buat Project Baru di Railway

1. Login ke [railway.com](https://railway.com) menggunakan akun GitHub.
2. Klik **New Project**.
3. Pilih **Add PostgreSQL** untuk membuat service database.

---

## Langkah 3 — Hubungkan Repository GitHub

1. Di dalam project Railway yang sama, klik **+ Create** → **GitHub Repo**.
2. Pilih repository kamu.
3. Railway akan otomatis mendeteksi `railway.json` dan `Dockerfile`.

---

## Langkah 4 — Atur Environment Variables

Klik service aplikasi (bukan Postgres), buka tab **Variables**, lalu tambahkan variabel berikut:

| Key | Value | Keterangan |
| --- | --- | --- |
| `ENVIRONMENT` | `production` | Mode produksi |
| `DATABASE_URL` | `${{Postgres.DATABASE_URL}}` | Referensi otomatis ke PostgreSQL Railway (sesuaikan nama service DB jika berbeda) |
| `JWT_SECRET` | *(string acak panjang)* | Generate lokal dengan `python -c "import secrets; print(secrets.token_hex(32))"` |
| `ADMIN_EMAIL` | *(email admin kamu)* | Email login dashboard Admin |
| `ADMIN_PASSWORD` | *(password kuat)* | Password login dashboard Admin |
| `ADMIN_NAME` | *(nama lengkap kamu)* | Nama akun Admin |
| `SEED_DATA` | `true` | Otomatis membuat tabel & data awal saat deploy pertama (idempotent) |

> **Catatan:** Jangan menyimpan nilai asli `JWT_SECRET`, `ADMIN_PASSWORD`, atau URL database di repository publik. Backend otomatis mengubah format `postgres://` atau `postgresql://` menjadi `postgresql+psycopg://`.

---

## Langkah 5 — Deploy & Generate Domain Publik

1. *(Opsional tapi disarankan untuk foto upload)* Tambahkan **Persistent Volume** lewat Dashboard Railway pada service `personal-web-portfolio` (klik kanan canvas / **+ Create → Volume**, pilih attach ke service `personal-web-portfolio`, lalu set **Mount Path** ke **`/app/backend/uploads`**). Volume ini memastikan foto profil, banner, logo SMA/ITS, proyek, dan kegiatan yang di-upload tetap tersimpan saat redeploy.
2. Klik **Deploy** (atau tunggu auto-deploy selesai).
3. Setelah status service **Active**, buka tab **Settings** → **Networking** → klik **Generate Domain**.
4. Verifikasi endpoint setelah domain aktif:
   - Website utama: `https://DOMAIN_KAMU/`
   - Health check API & DB: `https://DOMAIN_KAMU/api/health`
   - Dokumentasi API: `https://DOMAIN_KAMU/docs`
   - Login Admin: `https://DOMAIN_KAMU/admin/login`

---

## Catatan Update & Maintenance

- Setiap kali kamu `git push` ke branch `main`, Railway otomatis melakukan build & redeploy.
- Data profil, experience, education, sertifikasi, penghargaan, proyek, dan kegiatan disimpan permanen di PostgreSQL Railway.
- Jika ingin deploy **frontend & backend terpisah** sebagai 2 service:
  - Backend: Root Directory = `backend`, start command ada di `backend/Procfile`, set `CORS_ORIGINS=https://DOMAIN_FRONTEND_KAMU`.
  - Frontend: Root Directory = `frontend`, build `npm run build`, set `VITE_API_URL=https://DOMAIN_BACKEND_KAMU`.
