# FÓLKI Barbershop — Product Requirements

## Goal
Rebuild FÓLKI Barbershop Bekasi as an editorial public website and a private, single-admin maintenance panel. The public page is the primary discovery and reservation surface; confirmed customer intent is handed off to the admin through WhatsApp.

## People and permissions
- **Public visitor:** browse services and packages, photos, reviews, location, and create a reservation message. No customer account is required.
- **One maintenance admin:** an existing Supabase Auth account listed in `admin_users` can maintain content and media. No public admin registration.

## Public route `/`
- Sticky, responsive navigation and editorial hero slideshow using two replaceable images, a compact headline and reservation CTA, supporting copy below the image, manual navigation, pause control, and reduced-motion support.
- Black-and-white cut gallery with an auto-advancing slideshow, manual navigation, pause, and reduced-motion support; color motion gallery and optional space gallery.
- Current services and promotions; unavailable services are hidden. Promo price is shown only when promo is enabled and original price exceeds current price.
- Editable review score, review count/period/link, and featured testimonials displayed in an auto-advancing slideshow with manual controls, a pause button, and reduced-motion support. The Google reviews link uses the configured URL or a Google Maps business search when the URL is unset.
- Location, business hours, map, Instagram, and WhatsApp links.
- The private admin login is accessed directly at `/admin/login`; admin role verification remains server-side.
- Reservation drawer in `booking` mode (services, date, active slot) or `retail` mode (services and quantities).
- Draft selection in local storage, prices as estimates, Zod validation, and a structured Indonesian WhatsApp message with service subtotals, total estimate, booking details, and copy fallback. After handing off to WhatsApp, clear the saved draft and return the site to its initial state.
- Static/ISR delivery from the Vercel CDN; Supabase is read only at static generation and revalidation, not per visitor request.

## Private routes
- `/admin/login`: existing Supabase email/password sign-in; an authenticated user outside `admin_users` is explicitly denied.
- `/admin`: dynamic, server-verified maintenance panel. Five areas: settings/hero, services/packages/promos, gallery/motion/space, testimonials/review metrics, and time slots.
- Admin actions validate with Zod, authorize the account on the server, update only allowlisted columns/records, clean up unreferenced media, and revalidate `/`.
- Upload state communicates compression, upload, save, and cache refresh; actions are disabled while pending and destructive changes use a custom confirmation dialog.

## Acceptance criteria
1. `/` renders a complete useful fallback if Supabase env is not configured; with configured production credentials, query errors are surfaced and never replace good cached content with placeholders.
2. The home route builds as static/ISR with `revalidate = 3600`. Admin routes are `force-dynamic`.
3. Reservation input is checked client-side and server-side with Zod; the resulting `wa.me` URL is encoded and opened safely, with a copy-message fallback.
4. Selecting a service or package opens the reservation drawer with the item selected; visitors can add or remove items there before preparing the WhatsApp message.
5. No payment, invoice, customer login/history/points, public admin signup, internal chat, or automated double-booking exists.
6. JPEG/PNG/WebP images up to 10 MB are compressed to UUID-named WebP files up to 2 MB. Only the In Motion gallery additionally accepts MP4/WebM videos up to 1 GB using resumable uploads; playback is muted, inline, looped, pauses offscreen, and respects reduced-motion preferences.
7. All public and admin layouts remain usable without overlap or horizontal page overflow at 360, 375, 414, 768, 1024, 1280, and 1440px.
8. JavaScript-only code passes ESLint and `next build`; no service-role key reaches client code.

## Non-goals
Payment processing, transfer automation, checkout, PDF invoices, public/customer accounts, booking history, loyalty points, admin registration, internal live chat, and automated double-booking prevention.

## Content that must be confirmed before launch
Replace every `PLACEHOLDER` value: approved photos/alt text, operating hours, admin WhatsApp, maps/Instagram/Google review URLs, review metrics/period, and any initial promo dates or pricing. Configure package contents and prices in the maintenance panel; no package price is assumed.
