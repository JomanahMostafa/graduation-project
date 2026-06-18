# PMS Hotel Management System

This repository contains a hotel management system with a Django backend and two web frontends:

- `backend/`: Django REST API for hotel operations, bookings, users, services, housekeeping, invoices, analytics, and chatbot support.
- `dashboard-website/`: React + Vite admin/dashboard interface.
- `markting-website/`: Next.js marketing/public website.

## Requirements

- Python 3.11+ (or a compatible Python 3 version)
- Node.js 18+ / npm 10+ (for frontend installs and builds)
- Git

## Backend (Django)

### Install dependencies

Open a terminal in `backend/` and run:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install --upgrade pip
pip install -r requirements.txt
```

### Run locally

The backend is configured for local development using SQLite and synchronous Celery execution.

```powershell
cd backend
.\.venv\Scripts\Activate.ps1
python manage.py migrate
python manage.py runserver
```

The API will be available at `http://127.0.0.1:8000/` by default.

### Development behavior

- Uses `core.settings.development` by default.
- Local development uses SQLite at `backend/db.sqlite3`.
- Celery tasks run synchronously inline via `CELERY_TASK_ALWAYS_EAGER = True`.
- Emails are printed to the console instead of sending.

### Common management commands

```powershell
python manage.py makemigrations
python manage.py migrate
python manage.py createsuperuser
python manage.py test
```

## Dashboard Frontend

The admin/dashboard frontend is in `dashboard-website/`.

### Install dependencies

```powershell
cd dashboard-website
npm install
```

### Run in development

```powershell
npm run dev
```

### Build for production

```powershell
npm run build
npm run preview
```

## Marketing Website

The public website is in `markting-website/`.

### Install dependencies

```powershell
cd markting-website
npm install
```

### Run in development

```powershell
npm run dev
```

### Build for production

```powershell
npm run build
npm run start
```

## Notes

- If you need environment variables or production settings, review the Django settings in `backend/core/settings/`.
- `backend/manage.py` uses `core.settings.development` by default for local development.
- For production deployment, configure a proper database, Redis broker, and secure secrets.
