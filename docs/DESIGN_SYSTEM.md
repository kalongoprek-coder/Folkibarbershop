# FÓLKI Editorial Design System

## Visual rules
- Surfaces: dark `#181818`, warm bone `#EFECE5`; ink `#141414`.
- Primary accent: acid lime `#D2F832` for primary CTA, selected headline emphasis, ratings, and footer ribbon only.
- Promo/error: `#D63324` for small promotion labels and inline validation errors only.
- Muted text: `#57554F` on bone and `#B8B5AD` on dark. Verify text contrast for each use.
- Display: Archivo Black or Space Grotesk, weight 800–900, uppercase, tight leading and tracking.
- Meta: IBM Plex Mono, 11–12px, uppercase, tracking `0.08em`. Prices, ratings, hours, and admin tables use tabular figures.
- Body: Inter/DM Sans, line length 48–56ch.
- All corners are square (0px radius). Use crisp 1px borders and dashed dividers. No soft shadow; the primary CTA may use a crisp 2px offset hover edge.
- Container: `mx-auto w-full max-w-[1400px] px-4 sm:px-6 md:px-8 lg:px-12`.
- Use fine, non-interactive grain only on dark sections (`opacity: 0.03–0.05`).
- Scissors are represented by a thin custom SVG line drawing, never an emoji. Use a solid custom star SVG for review marks.

## Editorial composition
- Alternate bone and dark surfaces as specified in the PRD. Prefer whitespace, typography, and strong image crops to decorative cards.
- No gradients, glass, glow, arbitrary bento grids, floating WhatsApp bubble, card soup, generic icon-feature triples, heavy animation, or AI-cliché copy.
- Motion is functional and 150–200ms; honor `prefers-reduced-motion`.
- Images have explicit dimensions, a locked 3:4, 4:5, or 16:10 ratio, `object-cover`, and `object-top` for hair/head shots. Hero uses high fetch priority; below-fold photos lazy-load.

## Responsive zero-overlap matrix
Validate at 360, 375, 414, 768, 1024, 1280, and 1440px.

| Area | Small screens | Larger screens |
|---|---|---|
| Global | `overflow-x: clip`; children that can shrink use `min-w-0`; controls have at least 44px touch height | Container max 1400px, disciplined stacking contexts |
| Navbar | One-line brand, compact booking CTA, menu drawer below `lg` | One-line logo, anchor navigation, booking CTA |
| Hero slideshow | 16:9 photo with compact, right-aligned slideshow controls in a bar below it; supporting copy strip follows, then headline and CTA in a separate panel; touch targets stay at least 44px high | Full-width 16:9 photo with controls attached below; supporting strip and headline/CTA panel follow |
| B&W haircut gallery | Auto-advancing single-image carousel; pause/navigation controls stay at least 44px and respect reduced motion | Single-image carousel with discreet pause/navigation controls |
| Motion gallery | Two columns | Four columns from `md` |
| Services | Name, description, includes, price and action stacked | 4/5/3-column row from `md` |
| Testimonials | One review per slide; 44px pause/previous/next controls and dashed dividers | One review per slide with discreet controls and a slide count |
| Location | Single column; action links stack at full width | 12-column split; action links wrap safely |
| Order drawer | Bottom/full sheet, max `92dvh`; fixed header/footer, scrollable body, safe-area footer | Right slide-over, max width 460px |
| Admin lists | Vertical dashed rows; right-aligned actions; horizontally scrolling tab bar | Semantic tables from `md`, right-aligned actions |

## Interaction and layering
- `--nav-height: 68px`, 76px from `md`; all section anchors use matching scroll margin.
- Content `z-0`; grain `pointer-events:none`; sticky navigation `z-40`; menu/order drawer `z-50`; confirmation dialog `z-[60]`.
- Never use risky decorative absolute positioning or large negative margins.
- Below-fold sections reveal once with a 180ms fade and 12px rise; gallery photos use a 1.015 hover scale and outlined actions use a crisp offset edge. All effects respect reduced-motion, and content remains visible without JavaScript.
- Dialogs and drawers lock background scroll, preserve focus visibility, and keep interactive controls reachable.
