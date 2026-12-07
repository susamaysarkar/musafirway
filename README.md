# MusafirWay — Tour & Travel Management Platform

> **MusafirWay** — *Every Journey Has a Story.*

Full-stack Indian & International Tour and Travel Website, CRM, Reservations, Finance Ledger, Departure Operations, and Studio CMS built on **React 18 + TypeScript + Vite + Tailwind CSS** and **Node.js + Express + Prisma ORM + PostgreSQL**.

---

## 1. Technology Stack

| Layer | Technology |
|---|---|
| **Frontend** | React `18.3.1`, TypeScript `~5.6.2`, Vite `6.0.5`, React Router DOM `6.28`, TanStack React Query `5`, React Hook Form + Zod, Framer Motion, Recharts, Tailwind CSS `3.4` |
| **Backend API** | Node.js `>=20`, Express `4.21`, TypeScript, Zod validation, Helmet, CORS, `express-rate-limit`, `cookie-parser`, `multer`, `nodemailer` / Resend |
| **Authentication & RBAC** | HTTP-only JWT Access + Rotating Refresh Cookies (`mw_access_token` / `mw_refresh_token`), `bcryptjs`, 7-role RBAC enforced at middleware level |
| **Database & ORM** | PostgreSQL + Prisma ORM `6.2.1` (26 relational models with audit logs, soft-deletes, financial ledger & migrations) |

---

## 2. Recommended Hostinger Deployment Architecture

### Why Hostinger Managed Node.js Hosting + External PostgreSQL?
1. **Hostinger Managed Node.js Web Apps** (included in Hostinger **Business Web Hosting** and **Cloud Hosting** plans under **hPanel → Websites → Add Website → Node.js Web App**) natively runs Node.js `20 LTS` / `22 LTS` Express servers with GitHub auto-deploy or ZIP upload, automatic `PORT` injection, reverse-proxy SSL, and zero VPS Linux administration.
2. **Unified Single-Service Deployment (Recommended)**: Express (`server.cjs` → `backend/dist/server.js`) serves `/api/v1/*`, `/uploads/*`, and the compiled Vite SPA (`dist/`) with client-side route fallback on your primary Hostinger domain (`https://<your-domain>`). Because frontend and API share the same origin, HTTP-only authentication cookies work seamlessly with zero cross-site cookie issues.
3. **Database Compatibility Note**: Hostinger shared/managed plans include MySQL only (not PostgreSQL). To preserve the full 26-model Prisma PostgreSQL schema without rewriting queries or losing data types, connect an **External Managed PostgreSQL** database via `DATABASE_URL`:
   - **Supabase PostgreSQL** *(Hostinger hPanel includes a built-in 1-click Supabase Database Connect Wizard inside the Node.js dashboard)*, or
   - **Neon Serverless PostgreSQL** (generous free/low-cost tier, pooled SSL connection string), or **Railway / Aiven PostgreSQL**.

*(Optional Split Architecture)*: If you prefer hosting `dist/` separately as a static site (with `public/.htaccess` SPA routing) and running the Express API on `api.<your-domain>`, set `VITE_API_BASE_URL=https://api.<your-domain>/api/v1` and `FRONTEND_URL=https://<your-domain>`.

---

## 3. Production Environment Variables

Never commit `.env` or `backend/.env` to GitHub. Copy `.env.example` and `backend/.env.example` locally, and enter the following variables in **Hostinger hPanel → Node.js → Environment Variables**:

| Variable | Example / Value | Purpose |
|---|---|---|
| `NODE_ENV` | `production` | Enables production optimizations, secure cookies & static SPA serving |
| `DATABASE_URL` | `postgresql://<user>:<pass>@<host>:5432/<db>?schema=public&sslmode=require` | External PostgreSQL connection string |
| `FRONTEND_URL` | `https://<your-domain>,https://www.<your-domain>` | Allowed CORS origins & password-recovery/staff email links |
| `VITE_SITE_URL` | `https://<your-domain>` | Canonical SEO, Open Graph & JSON-LD base URL |
| `VITE_API_BASE_URL` | `/api/v1` | Same-origin API path (or full API URL if split-hosted) |
| `VITE_USE_LIVE_API` | `true` | Connects React frontend to live Express + PostgreSQL API |
| `JWT_ACCESS_SECRET` | *(64+ char random hex via `openssl rand -hex 48`)* | Signs HTTP-only staff access tokens |
| `JWT_REFRESH_SECRET` | *(64+ char random hex via `openssl rand -hex 48`)* | Signs rotating 7-day refresh tokens |
| `EMAIL_DRIVER` | `smtp` *(or `resend` / `console`)* | Selects SMTP, Resend API, or console email transport |
| `EMAIL_FROM` | `MusafirWay Concierge <concierge@<your-domain>>` | Sender identity for enquiry, booking, staff & recovery emails |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASS` | `smtp.hostinger.com` / `465` / mailbox credentials | Hostinger Business/Titan Email SMTP (or set `RESEND_API_KEY`) |
| `STORAGE_DRIVER` | `cloudinary` *(recommended in prod)* or `local` | Persists uploaded vouchers/KYC files across Git redeployments |

---

## 4. Exact Build, Migration & Start Commands

### Unified Hostinger Node.js Web App Settings
- **Node.js Version**: `20.x` (LTS) or `22.x` (LTS)
- **Root Directory**: `./`
- **Build Command**:
  ```bash
  npm run build:full
  ```
  *(Compiles the React/Vite SPA into `dist/`, installs backend dependencies, runs `prisma generate`, and compiles Express TypeScript into `backend/dist/`.)*
- **Non-Destructive Production Database Migration** *(run once per schema update before or during release — never drops data)*:
  ```bash
  npm run db:migrate:deploy
  ```
- **Entry File** *(for Hostinger Express preset)*:
  ```text
  server.cjs
  ```
- **Start Command**:
  ```bash
  npm start
  ```

---

## 5. Step-by-Step Hostinger Deployment Guide

### Option A — Deploy via GitHub Repository (Recommended)
1. **Provision External PostgreSQL**: Create a PostgreSQL database on **Supabase** or **Neon** and copy the SSL connection string (`DATABASE_URL`).
2. **Apply Prisma Schema Safely**: Run `DATABASE_URL="<your_prod_postgres_url>" npm run db:migrate:deploy` from your local terminal (and optionally `npm --prefix backend run prisma:seed` **only** on a brand-new empty database).
3. **Push to Private GitHub Repo**: Verify `.env` and `backend/.env` are ignored via `git status` (`.gitignore` excludes all `.env` files and `pgdata`), then push your repository to GitHub.
4. **Create Hostinger Node.js Web App**:
   - Log in to **Hostinger hPanel → Websites → Add Website → Node.js Apps**.
   - Connect your GitHub account and select your repository and production branch (`main`).
   - Select **Node.js 20 LTS** (or **22 LTS**), Framework **Express**, Build command `npm run build:full`, and Entry file `server.cjs`.
   - Open **Environment Variables** and add the variables from Section 3 (`NODE_ENV=production`, `DATABASE_URL`, `FRONTEND_URL`, `VITE_SITE_URL`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, SMTP keys).
   - Click **Deploy**. Hostinger builds both frontend and backend and starts `server.cjs` automatically.

### Option B — Deploy via ZIP Upload (No GitHub Required)
1. Locally run `npm run build:full` to verify clean compilation, then create a `.zip` archive of the project **excluding** `node_modules`, `backend/node_modules`, `backend/pgdata`, `.git`, and `.env` files.
2. In **Hostinger hPanel → Websites → Add Website → Node.js Apps → Upload your website files**, upload the `.zip` archive.
3. Set Build command `npm run build:full`, Entry file `server.cjs`, add your Environment Variables, and click **Deploy**.

---

## 6. Connecting Your Hostinger Domain, DNS & Free SSL

1. **Assign Domain to the Node.js Web App**: Inside **hPanel → Websites**, attach your existing Hostinger domain to the newly created Node.js Web App.
2. **DNS Records** *(if your domain uses Hostinger Nameservers, hPanel configures these automatically; if external DNS is used, set)*:
   - `A` record for `@` → Hostinger Web App IP shown in **hPanel → Plan Details**.
   - `CNAME` record for `www` → `<your-domain>` (or Hostinger target hostname).
3. **SSL / HTTPS**:
   - Open **hPanel → Security → SSL** and verify Hostinger's free **Let's Encrypt Lifetime SSL** status is **Active** for both `<your-domain>` and `www.<your-domain>`.
   - Enable **Force HTTPS** in hPanel so all `http://` traffic redirects to `https://` (`backend/src/app.ts` already sets `app.set('trust proxy', 1)` so secure HTTP-only JWT cookies work cleanly behind Hostinger's HTTPS proxy).
4. **Post-Domain Checklist**:
   - Update `FRONTEND_URL` and `VITE_SITE_URL` in hPanel Environment Variables to `https://<your-domain>`.
   - Update `public/robots.txt` and `public/sitemap.xml` (`yourdomain.com` → `<your-domain>`).
   - Sign in at `https://<your-domain>/admin/login`, rotate staff passwords, and update your live phone, WhatsApp, office address, and legal entity details in **Studio CMS → Brand & Legal**.

---

## 7. Local Development Quickstart

```bash
# 1. Install dependencies
npm install
cd backend && npm install && cd ..

# 2. Start Backend API + Local PostgreSQL (:4000)
cd backend && npm run dev

# 3. Start Vite Frontend (:5173)
npm run dev
```
