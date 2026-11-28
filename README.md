# Vaibhav Silks — B2B Corporate Web Frontend (`vaibhav-skills-web`)

Decoupled Next.js 16 (App Router, TypeScript, Tailwind CSS) frontend repository for **Vaibhav Silks** (`www.vaibhavsilks.com`).
Designed to pair with a separate Backend API + Admin repository (`vaibhav-silks-api`).

## Features Implemented (Phase 1 — Design Approval Build)

- **Official Brand Assets (`public/brand/`):** Extracted vector SVGs (`vaibhav-main-logo.svg`, `vaibhav-mark.svg`, `vaibhav-silks-wordmark.svg`) with exact brand colors (`#0071BC`, `#F5821F`, `#ED1C24`, `#0A2540`) on a crisp white B2B corporate theme.
- **Multilingual + Arabic RTL (`src/i18n/` & `src/proxy.ts`):**
  - Default English at `/`
  - French at `/fr/...`
  - Arabic (RTL) at `/ar/...`
  - Spanish at `/es/...`
  - Scalable registry ready for future languages (e.g., Portuguese `pt`)
  - Reciprocal `hreflang` alternates and self-canonical tags per route
- **Design Approval Pages:**
  - Homepage (`/`) with all 9 ordered sections per specification
  - 13 Fabric Category Pages (`/fabrics/[category]`) with PDF regional SEO copy
  - Canonical Individual Product Pages (`/fabrics/[category]/[slug]`, including *Japanese Satin Crepe* demo)
  - 15-field B2B Enquiry Form (`/contact-us`) with `?product=` auto-population, file upload validation, honeypot protection, and `/api/enquiries` forwarding hook for the Backend repo
  - Supporting pages: `/about-us`, `/finished-textile-products`, `/applications` (9 applications + 5 regional hubs), `/export`, `/privacy-policy`

## Local Development

```bash
npm install
cp .env.example .env.local
npm run dev
```

## Backend Integration Contract

When the separate Backend API repository (`D:\src\vaibhav-backend`) is running, set `BACKEND_API_URL` and `NEXT_PUBLIC_API_URL` in `.env.local`. `/api/enquiries` forwards submissions (`POST /api/v1/enquiries`) for MongoDB persistence and SMTP routing (`sales@vaibhavsilks.com`, `vaibhav@vaibhavsilks.com`, auto-confirmation via `info@vaibhavsilks.com`).
