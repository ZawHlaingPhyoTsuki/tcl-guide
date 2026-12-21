# TCL Guide — Design Direction

## Product

TCL Guide is a bilingual local discovery directory for Tachileik, Myanmar. It
should feel local, trustworthy, practical, and lightweight — a useful guide,
not a generic SaaS dashboard.

## Theme

Use the shadcn default neutral tokens and components already in the project.
No custom palette, gradients, glass, or decorative color. Inter is the only
typeface.

## Layout

- Strong hierarchy comes from size, weight, spacing, rules, and muted surfaces.
- Public pages use one content column with a max width of `max-w-6xl`; prose
  uses narrower widths so lines stay readable.
- The landing hero pairs the headline with a single map CTA. Search stays in
  the directory, grouped with the category filters.
- The directory has a ruled header, a search and horizontally scrollable
  category row in one control group, then a responsive card grid.
- Place detail leads with the photo, then name, description, location, and a
  sticky visit card. Nearby places stay a compact list.
- About and contact use editorial prose with one clear next action, not a row
  of identical feature cards.

## Type scale

- `text-5xl` / `text-3xl`: page and place titles
- `text-2xl` / `text-xl`: section titles
- `text-base`: body and descriptions
- `text-sm` / `text-xs`: metadata, labels, chips

Use `font-semibold` for headings, `font-medium` for labels, and regular weight
for body copy. Avoid all-caps eyebrows and decorative punctuation.

## Components

Use shadcn primitives first: `Button`, `Badge`, `Card`, `InputGroup`, `Empty`,
`Skeleton`, `Drawer`, and `Dialog`. Use semantic tokens (`bg-muted`,
`text-muted-foreground`, `bg-primary`) rather than raw colors. Prefer
`rounded-2xl` on public surfaces to match buttons and inputs.

## Place cards

Prioritize, in order: photo, name, category, area, then hours/price. Do not
invent photos, ratings, or open status. Use honest text or omit missing data.

## Responsive

- Mobile is a first-class layout, not a shrunken desktop layout.
- Category chips scroll inside the viewport; no horizontal page overflow.
- Keep tap targets comfortable and let place information wrap.
- Use one column until multiple columns make scanning harder.

## Motion

Minimal. Use hover transitions only where they confirm an action, and respect
`prefers-reduced-motion`.
