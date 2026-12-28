# Architecture and Data Contract

## Runtime and route cache
- Next.js App Router on the installed stable version; JavaScript only.
- `/` exports `revalidate = 3600` and uses a server-side public read at build/revalidation time. No request-time Supabase client, `force-dynamic`, or `no-store` is allowed on the public route.
- If Supabase env is absent locally, use complete `fallbackConfig.js`. If configured production reads fail, throw so Next retains the last healthy ISR output.
- Admin routes export `dynamic = 'force-dynamic'`; they verify `auth.getUser()` and the matching `admin_users.user_id` in the server.
- Every authorized admin Server Action validates input and revalidates `/` only after successful mutation.

## Supabase
- Browser client uses only `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` (a current project may label this the publishable key). SSR clients use `@supabase/ssr` and Next cookies.
- Never use a service-role key. Disable public Auth signup; provision the one admin out of band and insert its Auth UUID/email into `admin_users`.
- Canonical tables and columns are defined in `supabase/schema.sql`. Services use `service_type` (`service` or `package`) to separate haircut packages from individual services; optional `price_note` carries labels such as `START FROM`. UI-facing records are normalized once by `src/lib/publicData.js`; retain database `snake_case` in queries and persistence.
- The current public site does not expose a business-origin story. Applying the schema to an existing database does not drop older `about_*` columns, so existing data is left untouched.
- Enable RLS on every table. Public reads only see active/available records; admins may read and mutate all content. `public.is_admin()` uses `SECURITY DEFINER SET search_path = public` and checks `auth.uid()` against `admin_users`.
- `folki-media` is public-read only; writes/deletes require `is_admin()`. Images are JPEG/PNG/WebP up to 2 MB; MP4/WebM video up to 1 GB is restricted to `motion_color` and requires the project Storage global upload limit to allow 1 GB.

## Media lifecycle
- Browser image input is restricted to JPEG/PNG/WebP and 10 MB raw. Resize proportionally to 1400px (hero) or 1200px (other images), encode WebP at quality 0.8, require <=2 MB, name with `crypto.randomUUID()`, upload with `cacheControl: '31536000'`. In Motion videos accept MP4/WebM up to 1 GB, use UUID names and resumable TUS uploads in 6 MB chunks. Playback is muted, inline, looped, limited to visible clips, and paused for reduced-motion preferences.
- Keep object paths in the browser's image URL when possible. On replacement/removal, delete old objects only after verifying no configured content record still references the URL.
- Next image transforms are disabled (`images.unoptimized: true`); use dimensions and aspect wrappers to prevent layout shift.

## Reservation handoff
- No reservation/payment backend. Public reservation data remains in the visitor's browser until the visitor opens WhatsApp.
- Zod validates public form shape, normalized Indonesian WhatsApp number, WIB date limits, selected active slot, and service IDs against current available data.
- Generate a dated random reference, build a readable message and encode it for `https://wa.me/`. Open with `noopener noreferrer`; offer clipboard fallback. Local draft stores service IDs/quantities only and is reconciled with currently available services.

## Design and reliability
- Palette, responsive behavior, accessibility, and motion are governed by `docs/DESIGN_SYSTEM.md`.
- Select only required columns for public reads; treat database failures as errors in configured production.
- Do not add tables, API routes, payment behavior, or hidden persistence outside the PRD.
