# MotorMap — Tamil Nadu Vehicle Marketplace & Automotive Business Directory

Find. List. Connect. (`https://motormap.in/`)

## System Requirements

- Node.js 20+ (tested on Node.js 22.11.0)
- npm 10+

## Quick Start on a New System

1. Install dependencies (rebuilds native modules like `better-sqlite3` and `sharp` for your OS):

   ```bash
   npm install
   ```

2. Build the production Next.js app:

   ```bash
   npm run build
   ```

3. Start the server (default port `3000`, or pass `-p 3099`):

   ```bash
   npm start
   ```

   For development mode with hot reload:

   ```bash
   npm run dev
   ```

## Super Admin Portal & Account Setup

- **Dedicated Admin Login URL**: `/admin/login/`
- **Admin Dashboard URL**: `/admin/` (redirects to `/admin/login/` if not signed in as an admin)
- Create or update a dedicated Super Admin email and password at any time via CLI:

  ```bash
  npx tsx scripts/set-superadmin.ts admin@yourdomain.com "YourStrongPassword" "Super Admin"
  ```

## Database & Media Storage

- **SQLite Database**: `data/motormap.db` (seeded across all 38 Tamil Nadu districts, vehicle categories, brands, and business categories).
- **Local Assets & Uploads**: `public/districts/`, `public/vehicles/`, `public/brand/`, and user uploads under `public/uploads/`.
- To re-seed a clean database from scratch, remove `data/motormap.db*` and run `npm run db:seed`.

## Optional Environment Configuration

See `.env.example` for optional variables (`SESSION_SECRET`, `NEXT_PUBLIC_APP_URL`, Google OAuth credentials, and `RESEND_API_KEY` / `EMAIL_WEBHOOK_URL`).
