# Node Mailer Basic Project

This project has:
- `frontend` (React + Vite) form UI
- `backend` (Express + Nodemailer) email API

## Single Setup (Run both together)
From project root:

```bash
npm install
npm run install:all
npm run dev
```

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:5050`

## Features
- Send one email to multiple recipients
- Add subject and message content
- Upload one PDF (resume / cover letter) as attachment
- Choose sender email and password/app-password
- Optional SMTP host/port/secure fields

## Run Backend
```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

Backend runs on `http://localhost:5050`.

## Run Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Frontend runs on `http://localhost:5173`.
In development, frontend uses a Vite proxy (`/api`) to backend on port `5050`, which avoids browser CORS issues.

## Deploy on Vercel (single project)
This repo is set up for a single Vercel project deployment:

- Static frontend from `frontend/dist`
- API served by `api/index.js` (which uses backend Express app)
- Frontend calls backend via `/api/*`

Required Vercel environment variables:
- `MONGODB_URI`
- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET`
- `GOOGLE_REDIRECT_URI` (your Vercel domain callback, e.g. `https://<your-domain>/api/auth/google/callback` if using `/api` route externally)
- `FRONTEND_URL` (your Vercel app URL)

## Notes
- For Gmail, use an app password (not your normal account password).
- Recipients should be comma-separated (example: `a@mail.com, b@mail.com`).
- Attachment accepts PDF only.

## Google SSO (Send using logged-in account)
You can login with Google and send email without manually typing SMTP password.

1. Go to Google Cloud Console and create OAuth credentials (Web application).
2. Add authorized redirect URI:
   - `http://localhost:5050/auth/google/callback`
3. In `backend/.env`, set:
   - `GOOGLE_CLIENT_ID=...`
   - `GOOGLE_CLIENT_SECRET=...`
   - `GOOGLE_REDIRECT_URI=http://localhost:5050/auth/google/callback`
   - `FRONTEND_URL=http://localhost:5173`
   - `MONGODB_URI=...`
4. Start backend and frontend, click **Sign in with Google**, then send email.

## Applied History and Follow-up
- Every sent application is saved in MongoDB.
- `Applied` tab loads saved entries from DB.
- You can click `Send Follow-up` to resend to the same recipients.
