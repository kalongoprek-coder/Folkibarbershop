# FÓLKI Barbershop — Project Guardrails

Read `docs/PRD.md`, `docs/DESIGN_SYSTEM.md`, and `docs/ARCHITECTURE.md` before changing application behavior. They are the source of truth. If a request conflicts with the PRD, stop and clarify before implementing.

## Engineering constraints
- JavaScript only: `.js`, `.jsx`, or `.mjs`. Never add TypeScript files.
- Use Next.js App Router, Tailwind CSS, ESLint, `jsconfig.json` alias `@/*`, Zod runtime validation, and Supabase SSR.
- Keep database identifiers in canonical `snake_case`; map them once in `src/lib/publicData.js` before they reach UI components.
- Validate all public forms, Server Action input, price conversions (`z.coerce.number()`), and external URLs with Zod.
- Use `lucide-react` with `strokeWidth={1.5}` and the thin custom scissors/star SVGs where specified.
- Never add payment processing, customer accounts, public admin signup, internal live chat, or automatic double-booking.
- Never hardcode credentials, expose `SUPABASE_SERVICE_ROLE_KEY`, or put privileged server code in the client bundle.
- Public content must remain statically rendered/ISR with `revalidate = 3600`; never use `force-dynamic` or `no-store` for `/`.
- Admin pages are `force-dynamic`. Every admin mutation must verify `auth.getUser()` and `admin_users`, validate input, then call `revalidatePath('/')`.
- Browser image uploads must use `src/lib/imageCompression.js`, WebP, randomized names, and storage cleanup for unreferenced files.
- Keep every viewport from 360px to 1440px+ free of horizontal overflow, clipped content, and overlapping controls.
- Match the editorial system in `docs/DESIGN_SYSTEM.md`; avoid generic dashboard/card layouts and unapproved colors.
- If Supabase environment variables are absent locally, render complete data from `src/data/fallbackConfig.js`. If configured production reads fail, propagate the error so healthy ISR content is retained.

## Before finishing
- Run the focused tests, ESLint, and `next build`.
- Confirm there are no `.ts`/`.tsx` files and no secrets in client code.
- Report any setup or verification limits explicitly.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
