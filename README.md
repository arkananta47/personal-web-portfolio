# Aqil Alqadri — Personal Portfolio

Personal portfolio website for **Aqil Alqadri** (**Muh. Aqil Alqadri Syahid**), an undergraduate **Informatics Engineering (S1 Teknik Informatika)** student at **Institut Teknologi Sepuluh Nopember (ITS)** focusing on **data analysis, SQL, data visualization, and statistics**.

- **GitHub:** [github.com/arkananta47](https://github.com/arkananta47)
- **LinkedIn:** [linkedin.com/in/muhaqilalqadri](https://www.linkedin.com/in/muhaqilalqadri/)

---

## Features

- **Dark & Light Mode** — Persistent theme toggle (`localStorage`) with an animated cosmic canvas that stays crisp in both modes: rotating 3-arm spiral galaxy, twinkling stars, periodic shooting stars, and gliding paper airplanes.
- **Opening Intro & Motion** — Lightweight welcome splash (`planet-orbit.lottie`), scroll progress bar, directional scroll-reveal transitions (`IntersectionObserver`), subtle parallax, cursor spotlight, and card tilt effects — all respecting `prefers-reduced-motion`.
- **Minimal Seamless Header** — Centered navigation (`Home`, `Profile`, `Projects`, `Activities`, `Admin`) that blends into the background with animated active indicators.
- **LinkedIn-Style Profile (`/about`)** — Editable profile picture and 3:1 cover banner, About summary, **Experience** (with organization logos & documentation photos), **Education** (with school/campus logos), **Licenses & Certifications**, **Honors & Awards**, and **Skills & Tools**.
- **Projects (`/portfolio`)** — Case studies in data analysis, SQL, and visualization with category filters, search, preview lightbox, release dates, and live view counters.
- **Activities (`/activities`)** — Timeline covering workshops, competitions, volunteering, and personal **Hobby & Fun** categories (`Hobby`, `Fun`, `Travel`, `Sports`, `Creative`, `Gaming`) with highlighted photo strip, lightbox, posted dates, and view counters.
- **Built-In Image Editor** — Interactive `<canvas>` editor for cropping, resizing, zooming, panning, rotating, flipping, Fit/Cover modes, and aspect ratios (`1:1`, `3:1`, `4:1`, `4:3`, `16:9`). Existing uploaded images can be re-edited without re-uploading.
- **Admin Dashboard (`/admin/login` → `/admin`)** — JWT-protected panel with 7 CRUD tabs (`Profile`, `Experience`, `Education`, `Certifications`, `Awards`, `Projects`, `Activities`) and smooth FLIP manual reordering (`↑` / `↓`).
- **Responsive Design** — Adapts cleanly from mobile screens to wide desktops.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, TypeScript, Vite 6, Tailwind CSS v4, React Router v7, `@lottiefiles/dotlottie-react`, Lucide React |
| **Backend** | FastAPI, SQLAlchemy 2, PostgreSQL (`psycopg` v3), Pydantic v2, PyJWT, bcrypt |
| **Deployment** | Multi-stage `Dockerfile` + `railway.json` (single-service deploy on Railway with PostgreSQL) |

---

## Project Structure

```text
.
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI app, CORS, static SPA & upload serving, schema checks
│   │   ├── config.py            # Environment settings & Postgres URL normalization
│   │   ├── database.py          # SQLAlchemy engine & session setup
│   │   ├── models.py            # PostgreSQL table definitions
│   │   ├── schemas.py           # Pydantic v2 request/response schemas
│   │   ├── auth.py              # bcrypt hashing & JWT Bearer authentication
│   │   ├── uploads.py           # Image validation & upload storage helper
│   │   ├── seed.py              # Idempotent sample data seeder
│   │   ├── init_db.py           # CLI helper for table initialization & column updates
│   │   └── routers/             # auth, profile, profile_sections, projects, activities
│   ├── .env.example             # Environment variable template (no real secrets)
│   ├── requirements.txt
│   └── Procfile
├── frontend/
│   ├── public/animations/       # Free .lottie animations from LottieFiles
│   ├── src/
│   │   ├── components/          # Navbar, Footer, StarfieldBg, WelcomeSplash, ImageEditorModal, ReorderList, etc.
│   │   ├── lib/                 # API client, AuthContext, ThemeContext, formatters
│   │   ├── pages/               # HomePage, AboutPage, PortfolioPage, ActivitiesPage, Admin pages
│   │   └── types/               # TypeScript interfaces
│   ├── .env.example
│   ├── package.json
│   └── vite.config.ts
├── Dockerfile                   # Multi-stage build (Vite dist + FastAPI)
├── railway.json                 # Railway deployment & healthcheck config
├── DEPLOY_RAILWAY.md            # Step-by-step Railway deployment guide
└── README.md
```

---

## Local Development

### Prerequisites

- **Node.js** 20+
- **Python** 3.11+
- **PostgreSQL** (local or cloud instance)

### 1. Create a Database

```sql
CREATE DATABASE portfolio_db;
```

### 2. Configure & Run the Backend

```powershell
cd backend
py -3 -m venv .venv
.\.venv\Scripts\pip.exe install -r requirements.txt
Copy-Item .env.example .env

# Generate a strong random JWT_SECRET
.\.venv\Scripts\python.exe -c "import secrets; print(secrets.token_hex(32))"
```

Edit `backend/.env` and set `DATABASE_URL`, `JWT_SECRET`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD`, then initialize the schema and start the server:

```powershell
.\.venv\Scripts\python.exe -m app.init_db
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```

- Health Check: `http://localhost:8000/api/health`
- Interactive API Docs: `http://localhost:8000/docs`

### 3. Run the Frontend

Open a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

- App URL: `http://localhost:5173`
- Production Build: `npm run build`

---

## API Overview

| Resource | Public | Admin (JWT Bearer) |
| --- | --- | --- |
| Health | `GET /api/health` | — |
| Auth | `POST /api/auth/login` | `GET /api/auth/me` |
| Profile | `GET /api/profile` | `PUT /api/profile`, `POST /api/profile/upload-avatar`, `POST /api/profile/upload-banner` |
| Experience | `GET /api/experiences` | `POST`, `PUT /{id}`, `DELETE /{id}`, `POST /upload-logo`, `POST /upload-image` |
| Education | `GET /api/educations` | `POST`, `PUT /{id}`, `DELETE /{id}`, `POST /upload-logo` |
| Certifications | `GET /api/certifications` | `POST`, `PUT /{id}`, `DELETE /{id}` |
| Honors & Awards | `GET /api/achievements` | `POST`, `PUT /{id}`, `DELETE /{id}` |
| Projects | `GET /api/projects`, `POST /api/projects/{id}/view` | `POST`, `PUT /{id}`, `DELETE /{id}`, `POST /upload-image` |
| Activities | `GET /api/activities`, `POST /api/activities/{id}/view` | `POST`, `PUT /{id}`, `DELETE /{id}`, `POST /upload-image` |
| Reordering | — | `PUT /api/reorder/{resource}` |

---

## Environment Variables & Security

No credentials, database URLs, or secrets are hardcoded in this repository. Copy `backend/.env.example` (and optionally `frontend/.env.example`) for local setup, and configure variables directly in your hosting platform for production.

| Variable | Required | Description |
| --- | --- | --- |
| `DATABASE_URL` | Yes | PostgreSQL connection string (`postgres://` and `postgresql://` are normalized automatically) |
| `JWT_SECRET` | Yes | Long random string used to sign admin JWT tokens |
| `ADMIN_EMAIL` | Recommended | Initial admin login email (seeded only when both email and password are set) |
| `ADMIN_PASSWORD` | Recommended | Initial admin login password |
| `ADMIN_NAME` | No | Display name for the admin account |
| `CORS_ORIGINS` | No | Comma-separated origins allowed during local or split-service deployment |
| `SEED_DATA` | No | Set `true` to populate starter entries when tables are empty (idempotent) |

> **Uploaded Media:** Uploaded images are stored under `backend/uploads/`. On ephemeral cloud containers (such as Railway), attach a persistent Volume mounted at `/app/backend/uploads` or use external image URLs so uploads survive redeployments.

---

## Deployment

See **[DEPLOY_RAILWAY.md](DEPLOY_RAILWAY.md)** for full step-by-step Railway deployment instructions.

---

## Assets & Credits

Free `.lottie` animations sourced from [LottieFiles](https://lottiefiles.com/).
