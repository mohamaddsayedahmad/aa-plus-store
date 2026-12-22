# AA+ — Luxury Multi-Brand Men's Wear E-Commerce

Production-grade e-commerce site built with Next.js (App Router), Sanity CMS, Framer Motion, GSAP, and Lenis. Deployed on Vercel.

---

## Quick Start

```bash
# 1. Clone and install
npm install

# 2. Configure environment
cp .env.example .env.local
# Fill in at minimum: NEXT_PUBLIC_SANITY_PROJECT_ID

# 3. Initialize Sanity
npx sanity@latest init --env .env.local
# → Choose existing project ID or create a new one
# → Dataset: production

# 4. Seed placeholder content
npm run seed

# 5. Run dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) for the site and [http://localhost:3000/studio](http://localhost:3000/studio) for the CMS.

---

## Environment Variables

Copy `.env.example` to `.env.local` and fill in:

| Variable | Required | Notes |
|---|---|---|
| `NEXT_PUBLIC_SANITY_PROJECT_ID` | ✓ | From [sanity.io/manage](https://sanity.io/manage) |
| `NEXT_PUBLIC_SANITY_DATASET` | ✓ | Default: `production` |
| `SANITY_API_TOKEN` | ✓ | Read+write token for seed script |
| `SANITY_API_READ_TOKEN` | ✓ | Viewer token for Visual Editing preview. Can reuse `SANITY_API_TOKEN` |
| `NEXT_PUBLIC_SITE_URL` | ✓ | e.g. `https://aapluslb.com` |
| `NEXT_PUBLIC_CHECKOUT_MODE` | Optional | `whatsapp` (default) or `full` — see below |
| `N8N_WEBHOOK_URL` | If `full` mode | Server-side only. Never exposed to client |
| `N8N_NEWSLETTER_WEBHOOK_URL` | Optional | Receives footer newsletter signups. The form is hidden until this is set |
| `WHISH_ENABLED` | If `full` mode | `true` to enable Whish Money |
| `WHISH_CHANNEL` | If Whish | Your Whish channel ID |
| `WHISH_SECRET` | If Whish | Your Whish secret |
| `NEXT_PUBLIC_META_PIXEL_ID` | Optional | Meta (Facebook) Pixel ID |
| `NEXT_PUBLIC_GA4_MEASUREMENT_ID` | Optional | Google Analytics 4 |
| `NEXT_PUBLIC_CONSENT_REQUIRED` | Optional | Default `true` |
| `UPSTASH_REDIS_REST_URL` | Optional | Rate limiting (in-memory fallback if unset) |
| `UPSTASH_REDIS_REST_TOKEN` | Optional | Rate limiting |

---

## Client Guide — Managing Content in Sanity Studio

Go to `/studio` to access the CMS. No code required for any of the below.

### Adding Products

1. Click **Products** → **New Product**
2. Fill in: Name, Brand, Category (Tops/Bottoms/Outerwear), Price in USD
3. Upload images — first image is the primary. Clean cutout shots on plain backgrounds work best.
4. Add Colors — enter a name and pick a hex colour. Optionally upload colour-specific images.
5. Under **Stock Availability**, toggle each Color + Size combination in or out of stock.
6. Tick **Featured** to show the product in the hero and New In section.

### Adding Brands

1. Click **Brands** → **New Brand**
2. Enter the brand name and a slug (auto-generated).
3. Upload a **Featured Image** — this appears on the Shop by Brand tiles and the hero cycle.
4. Set **Display Order** to control the homepage brand order.

### Adjusting the Exchange Rate

1. Go to **Site Settings**
2. Update **LBP / USD Exchange Rate** — all prices recalculate automatically everywhere.

### Activating Whish Money

1. Set `WHISH_ENABLED=true` in `.env.local` (or Vercel env vars)
2. Fill in `WHISH_CHANNEL` and `WHISH_SECRET` from your Whish Pay dashboard.

---

## Editing on the site (Visual Editing)

Visual Editing lets you click directly on any text, image, or price on the live storefront preview inside `/studio` and immediately jump to the exact field in the CMS — no more hunting for the right document.

### One-time setup (developer)

1. Create a **Viewer** API token in [sanity.io/manage](https://sanity.io/manage) → your project → **API** → **Tokens**.
2. Add it to your environment variables (Vercel + `.env.local`):
   ```
   SANITY_API_READ_TOKEN=sk...your_viewer_token
   ```
   > You can reuse `SANITY_API_TOKEN` if you prefer; a dedicated Viewer token is safer.
3. Redeploy.

### Editing content (client)

1. Open `/studio` and log in.
2. Click the **Presentation** tab in the top nav.
3. The storefront opens in an iframe on the right. Click any text, image title, or description — a blue outline appears and the matching field opens in the editor on the left.
4. Edit the field. The preview updates live (no save needed to see the change).
5. Click **Publish** to push the change to the live site.

### How it works (technical)

- Clicking "Presentation" in Studio calls `/api/draft-mode/enable` with a signed Sanity secret to enable Next.js draft mode. Only authenticated Studio users can do this.
- While draft mode is on, `sanityFetch` switches to `"previewDrafts"` perspective (shows unpublished edits) and enables stega — invisible Unicode metadata embedded in string fields that the `<VisualEditing />` overlay uses to map DOM elements back to Studio fields.
- `<VisualEditing />` and `<SanityLive />` are rendered **only** when draft mode is enabled. Normal visitors see zero overlay code and zero stega encoding.
- Numbers (`priceUSD`, `exchangeRate`) are Sanity number fields — stega never touches them, so LBP/USD price formatting is safe.
- Exiting Presentation or navigating to `/api/draft-mode/disable` turns draft mode off and returns to the normal published site.

---

## Checkout Mode

The site ships with `NEXT_PUBLIC_CHECKOUT_MODE=whatsapp` (the default). This controls which purchase flow is active.

### `whatsapp` mode (default — for launch)

- Cart drawer and `/cart` page show an **"Order on WhatsApp"** button.
- Clicking it opens `wa.me/<number>` in a new tab with a pre-filled message:
  ```
  Hi AA+, I'd like to order:
  • 1× Brand Name — Black · M — 1,250,000 L.L.
  Total: 1,250,000 L.L.
  My name: ___ | Area: ___ | Payment: Whish or Cash on Delivery
  ```
- Delivery and payment are confirmed in the WhatsApp chat — no on-site form.
- `/checkout`, `/order/confirmed`, and `/api/order` are not reachable from the UI.
- `WHISH_ENABLED` and `N8N_WEBHOOK_URL` can be left unset — nothing runs or costs anything.
- Analytics: fires a `Contact` Meta Pixel / GA4 event on click (the conversion signal).

### `full` mode (on-site checkout)

All existing code — `/checkout` form, Whish payment, n8n webhook, order confirmation — is active.

**Steps to switch to `full` mode:**

1. Set `NEXT_PUBLIC_CHECKOUT_MODE=full` in your env vars (Vercel + `.env.local`).
2. Set `WHISH_ENABLED=true`, `WHISH_CHANNEL`, and `WHISH_SECRET` (from Whish Pay dashboard).
3. Set `N8N_WEBHOOK_URL` to your n8n HTTP Trigger URL.
4. Build the n8n workflow (see [n8n Workflow Contract](#n8n-workflow-contract) below).
5. Redeploy (`npx vercel --prod`).

---

## n8n Workflow Contract

The site POSTs the following JSON to `N8N_WEBHOOK_URL` on every order:

```json
{
  "orderId": "AA123456",
  "createdAt": "2024-01-01T12:00:00.000Z",
  "customer": { "name": "...", "phone": "...", "email": "..." },
  "delivery": { "area": "Beirut", "city": "...", "address": "...", "notes": "..." },
  "items": [
    { "brand": "...", "name": "...", "color": "...", "size": "M", "qty": 1, "priceUSD": 290, "priceLBP": 25955000 }
  ],
  "subtotalUSD": 290, "subtotalLBP": 25955000,
  "deliveryFeeUSD": 3, "deliveryFeeLBP": 268500,
  "codFeeUSD": 0, "codFeeLBP": 0,
  "totalUSD": 293, "totalLBP": 26223500,
  "paymentMethod": "cod",
  "paymentStatus": "pending"
}
```

**Recommended n8n workflow:**
1. HTTP Trigger → receives the webhook
2. Google Sheets node → append row to "Orders" sheet
3. Telegram node → message to owner (use a bot + your chat ID)
4. IF node → check `customer.email` is present
5. Send Email node → confirmation to customer (order #, summary, WhatsApp link)

---

## Deployment (Vercel)

```bash
# Link to Vercel project
npx vercel

# Set all environment variables in Vercel dashboard, then:
npx vercel --prod
```

ISR (Incremental Static Regeneration) is configured so Sanity content updates appear within 60 seconds without rebuilding.

---

## Tech Stack

- **Next.js 16** (App Router, TypeScript, ISR)
- **Tailwind CSS 4** (CSS variable tokens)
- **Sanity v6** (headless CMS, embedded Studio at /studio)
- **Framer Motion** (page transitions, reveals, drawer, cart animations)
- **GSAP + ScrollTrigger** (hero float/tilt, parallax)
- **Lenis** (smooth scrolling)
- **Zustand** (cart state, persisted to localStorage)
- **Vercel** (deploy target)
