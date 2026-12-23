# TCL Guide — Design Direction

## Product

TCL Guide is a bilingual local discovery directory for Tachileik, Myanmar. It
should feel local, trustworthy, practical, and lightweight — a useful field
guide, not a generic SaaS dashboard.

## Theme

Field-guide palette drawn from Tachileik at dusk: warm paper neutrals, deep
hill green, and a saffron/gold accent. Define all colors as semantic tokens in
`src/styles/globals.css`; use `bg-highlight` / `text-highlight-foreground` for
the single accent, `bg-primary` for actions, and `bg-accent` for the editorial
submission band. Dark mode mirrors the same semantic roles.

Typography is Archivo for Latin and Noto Sans Myanmar for Burmese, exposed as
`font-sans` / `font-heading`. Headings use `font-bold`; labels and chips use
`font-medium` or `font-semibold`.

## Layout

- Strong hierarchy comes from size, weight, spacing, rules, and muted surfaces.
- Public pages use one content column with a max width of `max-w-6xl`; prose
  uses narrower widths so lines stay readable.
- The landing hero is a full-width dusk photo with a bottom-aligned editorial
  block: eyebrow, thesis headline, one line of context, a single map CTA, and
  a ruled footer with place count and coordinates. Search stays in the
  directory, grouped with the category filters.
- The directory has a ruled header, a search and horizontally scrollable
  category row in one control group, then a responsive multi-column card grid
  on desktop and a single column on mobile.
- Place detail leads with the photo, then name, description, location, and a
  sticky visit card. Nearby places stay a compact list.
- The map keeps its full-bleed shell: floating search/chips on mobile, a side
  drawer on desktop, gold markers, and a compact popup with View Place and
  Directions.

## Type scale

- `text-5xl` / `text-3xl`: page and place titles
- `text-2xl` / `text-xl`: section titles
- `text-base`: body and descriptions
- `text-sm` / `text-xs`: metadata, labels, chips

Avoid all-caps eyebrows, decorative punctuation, and invented status signals.
Open/closed text may appear only when daily hours can be parsed.

## Components

Use shadcn primitives first: `Button`, `Badge`, `Card`, `InputGroup`, `Empty`,
`Skeleton`, `Drawer`, and `Dialog`. Use semantic tokens rather than raw colors.
Prefer `rounded-2xl` on public surfaces, with `rounded-lg`/`rounded-xl` for
controls, chips, and compact affordances.

## Place cards

Prioritize, in order: photo, name, category, area, then hours/price. Do not
invent photos, ratings, or open status. Use honest text or omit missing data.

## Responsive

- Mobile is a first-class layout, not a shrunken desktop layout.
- Category chips scroll inside the viewport; no horizontal page overflow.
- Keep tap targets comfortable and let place information wrap.
- Use one column on mobile until multiple columns make scanning harder.

## Motion

Minimal. Use hover transitions only where they confirm an action, and respect
`prefers-reduced-motion`.
