# LIC Customer Dashboard

Next.js (frontend + API routes), MongoDB Atlas, Cloudinary. Deploys to Vercel as-is.

## Setup
1. `cp .env.example .env.local` and fill `MONGODB_URI`, `JWT_SECRET`, `CLOUDINARY_*`.
2. `npm run dev`
3. The admin account (`ADMIN_USERNAME` / `ADMIN_PASSWORD`) is seeded in MongoDB on server start / first DB connection (password stored bcrypt-hashed).

## Vercel
Add the same env vars in Project Settings → Environment Variables, then deploy. Whitelist `0.0.0.0/0` in Atlas Network Access (Vercel IPs are dynamic).

## Tabs
Dashboard (due in 10/5/3/2/1/0 days + overdue) · Customers · Policy Maintenance (policies, documents, record payment w/ receipt) · Payments · Reports (CSV/Excel, optional commission column) · Personal (you & family).
Documents (Study Certificate, Photo, Aadhaar Proof, Policy Bond, Other) are available for customers, policies and personal records.
