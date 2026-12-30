# Design System — Habit Tracker

## "Calm Productivity" Visual Language

The application uses a hand-crafted design system called **Calm Productivity**. It is implemented as CSS custom properties in `src/app/globals.css` and surfaced as Tailwind utility classes via `@theme inline`.

The goal: a premium, modern consumer productivity application that feels calm, focused and motivating.

---

## Color Palette

All colors are defined as semantic CSS variables and must only be referenced via the token names below — never hard-code a hex value in a component.

### Light Mode

| Token | Tailwind class | Hex | Usage |
|---|---|---|---|
| `--primary` | `bg-primary` / `text-primary` | `#245C46` | Primary buttons, links, active states |
| `--primary-hover` | `hover:bg-primary-hover` | `#1C4937` | Hover state for primary |
| `--primary-light` | `bg-primary-light` | `#E3EEE5` | Light tints, icon backgrounds, progress track |
| `--background` | `bg-background` | `#F7F7F2` | App background (warm ivory) |
| `--card` | `bg-card` | `#FFFFFF` | Card surfaces |
| `--surface-secondary` | `bg-surface-secondary` | `#EFF2ED` | Secondary surfaces, hover backgrounds |
| `--foreground` | `text-foreground` | `#202923` | Primary text |
| `--muted-foreground` | `text-muted-foreground` | `#6D786F` | Secondary / supporting text |
| `--border` | `border-border` | `#E1E6DE` | Borders, dividers |
| `--success` | `bg-success` / `text-success` | `#438A64` | Success states |
| `--warning` | `bg-warning` / `text-warning` | `#D49B48` | Warning states |
| `--error` / `--destructive` | `bg-destructive` | `#C76D6D` | Error / destructive actions |
| `--info` | `bg-info` / `text-info` | `#738DC5` | Informational states |

### Dark Mode

Dark mode values are defined on `.dark` and automatically swap via the `dark:` Tailwind variant (or class-based via `next-themes`).

| Token | Hex |
|---|---|
| `--background` | `#121814` |
| `--card` | `#1C241F` |
| `--primary` | `#A9CCAF` |
| `--foreground` | `#F1F4EF` |
| `--border` | `#344138` |

### Category Colors

| Category | CSS token |
|---|---|
| Health & Fitness | `--category-health` (muted coral) |
| Career | `--category-career` (sage green) |
| Education | `--category-education` (soft blue) |
| Spirituality | `--category-spirituality` (soft lavender) |
| Productivity | `--category-productivity` (muted amber) |
| Personal Development | `--category-development` (soft teal) |
| Relationships | `--category-relationships` (dusty pink) |
| Finance | `--category-finance` (olive green) |
| Custom | `--category-custom` (neutral green) |

Use `CATEGORY_META` from `src/lib/constants.ts` to get `bgClass` and `textClass` Tailwind classes for each category.

---

## Typography

Font: **Geist Sans** (variable, via `next/font` package `geist`), fallback: `system-ui`.
Mono font: **Geist Mono** for code and tabular data.

Scale:

| Role | Size | Weight |
|---|---|---|
| Display | 36px / `text-4xl` | Semibold `font-semibold` |
| Page heading | 28px / `text-3xl` | Semibold |
| Section heading | 20px / `text-xl` | Semibold |
| Card title | 16px / `text-base` | Medium `font-medium` |
| Body | 14–16px | Regular |
| Supporting | 13px / `text-sm` | Regular |
| Label | 12px / `text-xs` | Medium |

Use `tabular` class (font-variant-numeric: tabular-nums) for all statistics, counters, and progress values.

---

## Border Radius

| Token | Value | Usage |
|---|---|---|
| `rounded-sm` | `0.5rem / 8px` | Tags, badges |
| `rounded-md` | `0.75rem / 12px` | Buttons, inputs |
| `rounded-lg` | `1rem / 16px` | Habit cards |
| `rounded-xl` | `1.25rem / 20px` | Dashboard cards |
| `rounded-2xl` | `1.5rem / 24px` | Modals, bottom sheets |
| `rounded-full` | `9999px` | Avatars, category tag pills |

---

## Spacing

Base: 4px and 8px grid.

| Usage | Value |
|---|---|
| Page horizontal padding (mobile) | `px-4` (16px) or `px-5` (20px) |
| Card internal padding | `p-4` (16px) |
| Section spacing | `py-6` or `mb-6` (24px) |
| Card list gap | `gap-2` or `gap-3` (8–12px) |
| Minimum touch target | 44px (enforced via `min-h-[44px]` or `py-3`) |

---

## Component Conventions

### Buttons

- **Primary:** `bg-primary text-primary-foreground hover:bg-primary-hover rounded-md`
- **Secondary:** `bg-secondary text-secondary-foreground rounded-md`
- **Ghost:** `hover:bg-accent text-foreground rounded-md`
- **Destructive:** `bg-destructive text-destructive-foreground hover:bg-destructive/90 rounded-md`

Use the shadcn `Button` component with the appropriate `variant` prop.

### Cards

```tsx
<div className="rounded-xl border border-border bg-card p-4 shadow-sm">
```

For the main dashboard progress card:
```tsx
<div className="rounded-xl bg-primary text-primary-foreground p-5">
```

### Form inputs

```tsx
<input className="rounded-md border border-input bg-background h-10 px-3 text-sm" />
```

Use the shadcn `Input` component.

### Habit cards

```tsx
<div className="flex items-center gap-3 rounded-xl bg-card border border-border p-4">
  {/* Left: colored icon container */}
  <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: habit.color + '22' }}>
    <Icon className="w-5 h-5" style={{ color: habit.color }} />
  </div>
  {/* Middle: text */}
  <div className="flex-1 min-w-0">
    <p className="font-medium text-foreground truncate">{habit.name}</p>
    <p className="text-sm text-muted-foreground">{target}</p>
  </div>
  {/* Right: completion control */}
</div>
```

---

## Icons

Library: **Lucide React** (`lucide-react`).

Stroke widths:
- Navigation icons: `strokeWidth={1.75}` (inactive), `strokeWidth={2}` (active)
- Habit card icons: 20px, `strokeWidth={1.75}`
- Inline action icons: 16px

Do not mix emoji, filled icons, and outline icons within the same view.

---

## Navigation

**Mobile (< md):** Fixed bottom navigation bar (`BottomNav` component).
- 5 tabs: Today, Habits, Goals, Insights, Profile
- Active: `text-primary`; inactive: `text-muted-foreground`
- Safe-area inset padding via `.pb-safe` utility

**Desktop (≥ md):** Fixed left sidebar (`SidebarNav` component), 256px wide.
- Same navigation structure
- Main content has `md:pl-64` left margin to clear the sidebar

---

## Animations

Default durations: 150–250ms, ease-out.

Key transitions:
- Color changes: 150ms (default on all elements via base layer)
- Progress ring arc: 500ms ease-out (`transition-[stroke-dashoffset]`)
- Sheet/modal entrance: 250ms slide-up

Respect `prefers-reduced-motion` — transitions are disabled in the base layer for users who prefer it.

---

## PWA

Theme color: `#245C46` (light) / `#1C241F` (dark).
Icons: 192×192, 512×512, maskable 512×512, Apple touch 180×180 — in `public/icons/`.
Manifest: `public/manifest.json`.

---

## File Locations

| Concern | Location |
|---|---|
| Design tokens | `src/app/globals.css` |
| App constants (category meta) | `src/lib/constants.ts` |
| Core UI components | `src/components/ui/` |
| Layout components | `src/components/layout/` |
| shadcn config | `components.json` |
