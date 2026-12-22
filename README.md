# AA+ — Luxury Menswear Storefront

AA+ is an e-commerce storefront for a multi-brand luxury menswear boutique in Lebanon. Shoppers browse by brand, category and size. They build a cart and send the order to the store on WhatsApp, which is how most small shops in Lebanon take orders today. The owner manages products, prices, stock and page copy in an embedded Sanity Studio, without touching code.

> **Demo data:** the brands, products and prices in this project are placeholder content created by the seed script. They do not represent a real catalogue.

---

## Screenshots

<!-- Add screenshots here, e.g. ![Home](docs/screenshots/home.png) -->

| Home | Shop | Product | Cart → WhatsApp |
|---|---|---|---|
| _coming soon_ | _coming soon_ | _coming soon_ | _coming soon_ |

---

## Main features

- **Catalogue**
  - Shop by brand, category and size, with sorting and text search.
  - All filter state lives in the URL, so every view can be shared and bookmarked.
- **Product pages**
  - Colour-specific galleries and a full-screen lightbox.
  - Sold-out sizes per colour.
  - A size guide editable in the CMS.
  - Sale pricing: the original price is struck through and a SALE tag is shown.
- **Cart**
  - The cart persists across visits.
  - Prices and stock are re-checked against the CMS before every order.
- **WhatsApp ordering**
  - One tap opens WhatsApp with the items, sizes, colours and total pre-filled.
  - An optional on-site checkout with payment and order-webhook integration can be enabled with a flag.
- **Dual-currency pricing**
  - The owner enters prices in USD.
  - Shoppers see Lebanese pounds (L.L.) first and an approximate USD price second.
  - Changing the exchange rate in the CMS updates every price on the site.
- **Content management** — an embedded Sanity Studio at `/studio`, with click-to-edit Visual Editing on a live preview of the storefront.
- **Privacy** — Meta Pixel and Google Analytics load only after the visitor accepts cookies.
- **Accessibility**
  - Keyboard focus is kept inside open dialogs, and Esc closes them.
  - Focus outlines are visible.
  - The motion-heavy hero has a pause button.
  - Respects `prefers-reduced-motion`.
  - Text meets WCAG AA contrast.
- **SEO** — sitemap, robots, Open Graph images, and Product structured data (JSON-LD).

---

## Tech stack

| Area | Tools |
|---|---|
| Framework | Next.js 16 (App Router, React 19, TypeScript, incremental static regeneration) |
| Styling | Tailwind CSS 4 with CSS-variable design tokens, `@tailwindcss/typography` |
| CMS | Sanity 6: embedded Studio, GROQ, Presentation tool and Visual Editing |
| State | Zustand (persisted cart) |
| Motion | Framer Motion, GSAP, Lenis smooth scrolling |
| Fonts | Playfair Display (display) and Inter (body) via `next/font` |
| Quality | ESLint (`eslint-config-next` flat config), strict TypeScript |

---

## Hard problems solved

### 1. Live cart prices: no order is sent at a stale price

A saved cart can sit in a browser for days while the owner changes prices, starts a sale or sells out a size. Before any order goes out:

- The cart sends its product IDs to `POST /api/cart/prices`. That route reads **published** content straight from the Sanity API, with no CDN and no Next.js cache.
- Each line gets the current effective price (the sale price when one is set). Deleted products and sold-out colour/size combinations are marked unavailable and block the order.
- The order button stays disabled until a check has succeeded. A check runs when the cart loads, after every add, and while the cart stays open. If the check fails or times out, the shopper sees a retry option rather than being allowed to order at an unconfirmed price.
- Each request is numbered, and only the newest response is applied. Lines added while a request is in flight wait for the next check.

### 2. WhatsApp ordering

The "Order on WhatsApp" button builds a `wa.me` link with a fully URL-encoded message:

```
Hi AA+, I'd like to order:
• 2× Brand Oversized Wool Coat — Black · M — 230,910,000 L.L.
Total: 230,910,000 L.L.
My name: ___ | Area: ___ | Payment: Whish or Cash on Delivery
```

The message is built from the cart at the moment of the click, after prices are confirmed, so the total in the chat matches the catalogue. The persisted cart is loaded only after the page has hydrated. This keeps the server HTML and the first client render identical, which avoids React hydration errors for returning shoppers.

### 3. LBP and USD on Arabic-locale phones

All prices go through one formatter (`lib/formatPrice.ts`). It converts USD to LBP with the CMS exchange rate and always formats with `en-US`. Without that, phones set to Arabic would render Eastern Arabic digits (١٤٣٬٢٠٠٬٠٠٠) in prices and in the WhatsApp message.

### 4. Visual editing that never leaks to shoppers

Editors click any text on the live preview inside Studio and jump to the matching field.

- **Who can turn it on:** draft mode is enabled only through a signed Sanity secret (`/api/draft-mode/enable`). Visitors who aren't logged in get `401`.
- **What visitors get:** in draft mode, queries switch to the drafts perspective and enable stega, invisible metadata inside strings. For normal visitors, stega is explicitly off and the Visual Editing overlay is never rendered.
- **Prices are safe:** prices are number fields, so stega can never corrupt price formatting.
- **Studio layout:** the Studio lives outside the storefront's route group, so it renders without the shop's navigation, cart or smooth scrolling.

---

## Running locally

Requirements: Node.js 20.9 or newer, and a free [Sanity](https://www.sanity.io) project.

```bash
# 1. Install
npm install

# 2. Configure environment
cp .env.example .env.local
# Fill in at least NEXT_PUBLIC_SANITY_PROJECT_ID, SANITY_API_TOKEN (Editor role) and SANITY_API_READ_TOKEN (Viewer role)

# 3. Load the demo catalogue
npm run seed

# 4. Start the dev server
npm run dev
```

- Storefront: http://localhost:3000
- Studio: http://localhost:3000/studio (add `http://localhost:3000` as a CORS origin in your Sanity project settings)

| Script | What it does |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Production build (includes type checking) |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint over the whole project |
| `npm run seed` | Create demo brands, products, delivery zones and site settings in Sanity |

### Environment variables

| Variable | Required | Notes |
|---|---|---|
| `NEXT_PUBLIC_SANITY_PROJECT_ID` | Yes | From sanity.io/manage |
| `NEXT_PUBLIC_SANITY_DATASET` | Yes | Usually `production` |
| `SANITY_API_TOKEN` | For seeding | Write token, server-only |
| `SANITY_API_READ_TOKEN` | For Visual Editing | Viewer token, server-only |
| `NEXT_PUBLIC_SITE_URL` | Yes | Public URL, used in the sitemap, Open Graph tags and structured data |
| `NEXT_PUBLIC_CHECKOUT_MODE` | No | `whatsapp` (default) or `full` for the on-site checkout |
| `NEXT_PUBLIC_STORE_WA_NUMBER` | No | Fallback WhatsApp number for the error page |
| `NEXT_PUBLIC_META_PIXEL_ID`, `NEXT_PUBLIC_GA4_MEASUREMENT_ID` | No | Loaded only after cookie consent |
| `NEXT_PUBLIC_CONSENT_REQUIRED` | No | Cookie banner on unless set to `false` |
| `N8N_NEWSLETTER_WEBHOOK_URL` | No | The newsletter form is hidden until this is set |
| `N8N_WEBHOOK_URL`, `WHISH_*` | `full` mode only | Order webhook and payment gateway |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | No | Rate limiting; falls back to in-memory |

Secrets never use the `NEXT_PUBLIC_` prefix, and every `.env*` file except `.env.example` is git-ignored.

---

## Project structure

```
app/
  (store)/        storefront routes and their layout (nav, cart, consent, analytics)
  studio/         embedded Sanity Studio (own layout, no storefront chrome)
  api/            cart prices, draft mode, orders, newsletter, settings
components/       UI by area: cart, product, shop, home, layout, analytics
lib/              pricing, WhatsApp links, filters, size guide, cart store, focus trap
sanity/           client, queries, schemas
scripts/seed.ts   demo content
```

---

## Managing content (Studio)

- **Products:** name, brand, category, USD price, optional sale price, images, colours, and stock for each colour and size.
- **Brands:** name, logo, featured image, display order.
- **Site Settings:** exchange rate, WhatsApp number, contact details, size guide, About copy, policies.
- **Presentation tab:** click any element on the live preview to edit it, then publish. Changes appear on the site within about a minute.
