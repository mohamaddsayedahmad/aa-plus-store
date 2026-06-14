# CLAUDE.md — AA+ Luxury Menswear

Guidance for Claude Code when working in this Next.js + Sanity e-commerce project.

## Stack

- **Framework**: Next.js 16 App Router (TypeScript, Turbopack)
- **Styling**: Tailwind CSS v4 (`@import "tailwindcss"` in CSS, `postcss.config.mjs` with `@tailwindcss/postcss` — no `tailwind.config.ts`)
- **CMS**: Sanity v6 (GROQ, ISR, Visual Editing / Presentation tool)
- **Animation**: Framer Motion, GSAP, Lenis
- **State**: Zustand (cart, search stores)
- **Checkout**: WhatsApp handoff by default (`NEXT_PUBLIC_CHECKOUT_MODE=whatsapp`)

## Key conventions

- All prices go through `lib/formatPrice.ts` — always `toLocaleString("en-US")` for Western numerals on Arabic-locale devices
- Filter/sort state is URL-driven (`useSearchParams`) — no `useState` for filter state, no `useEffect` that calls `router.replace` on mount
- Server components fetch with `sanityFetch` from `sanity/lib/fetch.ts`; client components read from Zustand or props
- `stega` is only ON in draft mode (Visual Editing preview) — never touches number fields, never contaminates price formatting

---

## Magic MCP

The project uses [Magic by 21st.dev](https://21st.dev/magic) for AI-powered UI component generation.

### Setup

```json
// .mcp.json (already committed)
{
  "mcpServers": {
    "magic": {
      "command": "npx",
      "args": ["-y", "@21st-dev/magic@latest"],
      "env": {
        "API_KEY": "${MAGIC_API_KEY}"
      }
    }
  }
}
```

Set `MAGIC_API_KEY` in your Claude Code environment settings (or `~/.claude/.env`). The key is never committed.

### Usage

Describe the component you want and Magic fetches production-ready, inspected UI components from the 21st.dev registry:

```
/magic create a responsive product card with hover zoom and a WhatsApp CTA button
/magic dark luxury navbar with cart icon badge
```

---

## ui-ux-pro-max Skill

Comprehensive design intelligence: 50+ UI styles, 161 color palettes, 57 font pairings, 161 product types, 99 UX guidelines, 25 chart types, stack-specific guidelines for Next.js, React, Tailwind, shadcn/ui, and more.

### Auto-activation

The skill activates automatically when you work on:
- New pages or layouts (landing, dashboard, admin, e-commerce, mobile)
- UI components (buttons, modals, forms, tables, cards, charts)
- Color, typography, spacing, or animation decisions
- Accessibility and UX review

### Manual invocation

```
/ui-ux-pro-max design a luxury product listing grid for AA+
/ui-ux-pro-max review the cart drawer for accessibility
/ui-ux-pro-max suggest a color palette for a dark-mode storefront
```

### Search the database directly

```bash
# Style recommendations
python3 .claude/skills/ui-ux-pro-max/scripts/search.py "luxury e-commerce" --domain style

# Font pairings
python3 .claude/skills/ui-ux-pro-max/scripts/search.py "editorial serif" --domain typography

# Color palettes
python3 .claude/skills/ui-ux-pro-max/scripts/search.py "dark minimal" --domain color

# Next.js-specific stack guidelines
python3 .claude/skills/ui-ux-pro-max/scripts/search.py "server components" --stack nextjs

# UX best practices
python3 .claude/skills/ui-ux-pro-max/scripts/search.py "mobile checkout" --domain ux
```

Available domains: `product`, `style`, `typography`, `color`, `landing`, `chart`, `ux`  
Available stacks: `nextjs`, `react`, `html-tailwind`, `shadcn`, `vue`, `nuxtjs`, `svelte`, `swiftui`, `react-native`, `flutter`

### Recommended UI-building workflow

1. **Search first** — run a domain search to get style/palette/font recommendations before writing any code
2. **Use Magic MCP** — generate the component skeleton with `/magic`
3. **Apply the skill** — invoke `/ui-ux-pro-max` to review the generated component against UX guidelines and AA+ brand standards (ink-on-cream palette, Fraunces display, Inter body, minimal luxury aesthetic)
4. **Animate** — add Framer Motion or GSAP transitions that respect `prefers-reduced-motion`
5. **Verify** — check WCAG AA contrast (4.5:1 minimum for small text) and keyboard navigation
