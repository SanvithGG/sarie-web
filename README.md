# Kora & Zari — Handloom Saree Shop

A mobile-first saree shop built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, and **Supabase** (Postgres + Auth + Storage + Row Level Security).

## Features

- **Home (`/`)**: Mobile-first editorial hero, pauseable marquee heritage ticker, scroll-driven unrolling saree banner, **Six Moods** temple-arch frames, **Try the Look** interactive shoppable ensemble builder, **Pick a Silk** fanned 3D tilt deck, **The Rack** horizontal garment rail with lift-inspection modal, **Feel the Drape** counter-scrolling muse showcase, **Bridal Collection** 3D curved arch carousel, and **Three Silks, One Weave** 15%-off trousseau bundle builder.
- **Catalogue (`/catalogue`)**: Filter by fabric, colour, price tier, search query, and in-stock availability, with Grid / Rail View toggle and instant colour preview swatches.
- **Saree Detail (`/sarees/[slug]`)**: Tap-to-zoom weave inspection, circular colour-change photo reveal, variant stock status, and a pre-filled **Order on WhatsApp** button (saree name, fabric, selected colour, and INR price).
- **Atelier Admin (`/admin` & `/admin/login`)**: Authenticated admin dashboard to add/edit sarees and colour variants, auto-compress uploaded photos to ~200 KB WebP in Supabase Storage (`saree-photos`), toggle sold-out status per saree or per colour variant, and delete entries.
- **Database & Security**: Postgres tables `sarees`, `saree_variants`, and `admin_users` with strict Row Level Security so public visitors can read while only verified admin accounts can write to tables or Storage.
- **Animations & Accessibility**:
  - View Transitions API (`document.startViewTransition` + `@view-transition`) morphing clicked cards into the detail view
  - CSS Scroll-Driven Animations (`animation-timeline: scroll()` and `view()`) for the top scroll progress bar, card reveals, and unrolling saree banner
  - Card 3D hover tilt & silk shine, tap-to-zoom, circular colour reveal
  - Full `prefers-reduced-motion` support and content visibility without scroll-timeline support

## Local Development

```bash
npm install
npm run dev
```

Configure `.env.local` (see `.env.example`):

```env
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=...
NEXT_PUBLIC_WHATSAPP_NUMBER=919876543210
NEXT_PUBLIC_SHOP_NAME=Kora & Zari
```
