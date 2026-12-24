# Portfolio — Eka Revandi

Interactive Software Engineer portfolio with GSAP + Lenis scroll-morphing animations, hardware device showcases (MacBook Pro + iPhone), Dennis Snellenberg-inspired elastic navigation & page transitions, Orbiting Tech Stack, and a built-in Admin CMS dashboard backed by **Supabase PostgreSQL + Drizzle ORM**.

---

## Tech Stack

- **Framework**: Next.js `16.5.3` (App Router, Turbopack, `cacheComponents: true`, `partialPrefetching: true`)
- **UI & Styling**: React `19.3.1`, Tailwind CSS v4 (`@tailwindcss/turbopack`), `lucide-react`
- **Fonts**: `Plus Jakarta Sans` (sans), `Instrument Serif` (editorial italic serif), `Geist Mono`
- **Motion & Smooth Scroll**: `gsap` (ScrollTrigger, SVG path morphing, `getPointAtLength` flight paths) + `lenis`
- **Database & ORM**: **Supabase PostgreSQL** + **Drizzle ORM** (`lib/db/schema.ts`, `lib/cms-store.ts`), dengan fallback ke `data/cms.json` jika `DATABASE_URL` tidak diset.

---

## Akses Admin CMS & Akun

- **URL Lokal**: `http://localhost:3000/admin`
- **URL Production (setelah deploy)**: `https://<domain-anda>/admin`
- **Autentikasi**: Menggunakan **Admin Passcode** (tanpa username/email)
  - **Passcode**: `admin123` *(didefinisikan di `app/admin/page.tsx` -> `ADMIN_PASSCODE`, disimpan di `sessionStorage` dengan key `revan_cms_auth`)*
- **Fitur di `/admin`**:
  - Tambah / edit / hapus **Projects** + toggle **Featured in Collage** (tampil di **Recent Works** & **Selected Works**)
  - Live Preview URL & upload thumbnail/portrait
  - Edit **Profile & Hero**, **Experience**, dan **Testimonials** (langsung tersimpan ke Supabase PostgreSQL)

> **Catatan Keamanan**: Disarankan mengganti `ADMIN_PASSCODE` di `app/admin/page.tsx` atau memindahkannya ke server-side auth sebelum / setelah publish ke publik.

---

## Quick Start (Local Development)

```bash
npm install
npm run dev
```

1. Pastikan `.env.local` berisi kredensial Supabase Anda (`DATABASE_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`).
2. Push skema jika menggunakan database baru:
   ```bash
   npm run db:push
   ```
3. Jalankan production build check:
   ```bash
   npm run build
   ```

---

## Routes & Pages

| Route | Purpose |
| :--- | :--- |
| `/` | Landing page: Hero, Partner Marquee, Recent Works Carousel (MacBook + iPhone), Intro, Process, Tech Stack Orbit, Selected Works, About Preview, CTA, Footer |
| `/works` | Halaman arsip semua project dengan filter tag & pencarian |
| `/works/[slug]` | Halaman detail project dengan inline Live Preview iframe (Desktop / Tablet / Mobile) |
| `/about` | Halaman profil lengkap, galeri highlights, experience timeline, pendidikan & sertifikasi |
| `/contact` | Halaman kontak interaktif (copy email, kontak langsung, social links, form inquiry) |
| `/admin` | Dashboard CMS internal (passcode: `admin123`) |

---

## Project Structure

| Path | Purpose |
| :--- | :--- |
| `app/layout.tsx` | Root fonts (`Plus Jakarta Sans`, `Instrument Serif`, `Geist Mono`) dan `<TransitionProvider>` |
| `app/globals.css` | Theme tokens, orbit keyframes, portrait fade mask, marquee animation, MacBook Pro CSS frame |
| `app/api/cms/route.ts` | `GET` and `PUT` handlers for reading/saving CMS data |
| `app/api/upload/route.ts` | `POST` multipart image upload handler (writes to `public/uploads/`) |
| `components/PortfolioLanding.tsx` | Main landing page |
| `components/WorksPageClient.tsx` | All Works archive page with tag filter & search |
| `components/AboutPageClient.tsx` | Detailed About page with gallery, experience, education & certifications |
| `components/ContactPageClient.tsx` | Interactive Contact page |
| `components/TechStackOrbit.tsx` | Orbiting Circles tech stack section with 1:1 avatar center |
| `components/SocialLinks.tsx` | Brand SVG social links (`caidenrev`: Instagram, TikTok, LinkedIn, GitHub) |
| `components/DennisNavbar.tsx` | Top navbar, floating menu button, and elastic jelly drawer |
| `components/TransitionProvider.tsx` | Greeting preloader + symmetric jelly route transition curtain (waits for Suspense & assets) |
| `components/ProjectThumbnail.tsx` | Lazy-mounted live iframe preview or uploaded image thumbnail |
| `components/ProjectDetailClient.tsx` | Project detail view with inline responsive iframe browser |
| `lib/db/schema.ts` & `lib/db/index.ts` | Drizzle PostgreSQL schema (`site_settings`, `projects`, `experiences`, `testimonials`) & pool |
| `lib/cms-store.ts` | Server-side read/write abstraction over PostgreSQL with auto-seed from `data/cms.json` |
| `data/cms.json` | Seeded CMS content |

---

## Deploy Checklist (Vercel)

1. Masukkan Environment Variables berikut di **Vercel Project Settings -> Environment Variables**:
   - `DATABASE_URL` (gunakan Session/Transaction Pooler Supabase agar kompatibel IPv4/serverless)
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
2. *(Opsional)* Jika ingin upload gambar langsung di Vercel tanpa disk lokal, hubungkan `app/api/upload/route.ts` ke **Supabase Storage** atau **Vercel Blob** (saat ini menulis ke `public/uploads/`).
3. Pastikan `npm run build` berjalan sukses tanpa error.
