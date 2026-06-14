# Koovix-Vendor — Design Brief

## Direction
Gradely.co inspired edtech aesthetic applied to a smart refrigeration vendor platform. Bright, optimistic, and trustworthy — built for African entrepreneurs who run their business from a phone. The UI feels like a modern fintech app: clean whites, vivid green primary, purple accent for depth, and friendly rounded cards that signal reliability.

## Tone
Professional yet approachable. Data-dense but never overwhelming. Confident greens signal growth and health; purple adds fintech credibility. The design rewards vendors who check their device daily.

## Differentiation
Not a dark industrial IoT dashboard. Bright, card-first, mobile-optimised layout that reads like a personal finance app. Color-coded status badges replace raw sensor numbers. Friendly copy throughout.

## Color Palette

| Token | OKLCH | Hex | Usage |
|---|---|---|---|
| `--primary` | `0.75 0.22 145` | `#00C853` | CTAs, active nav, status-active |
| `--accent` | `0.60 0.25 285` | `#7C4DFF` | Accent cards, charts, highlights |
| `--warning` | `0.72 0.17 60` | `#F59E0B` | Pending/charging badges |
| `--destructive` | `0.58 0.22 25` | `#EF4444` | Errors, overdue, critical |
| `--background` | `0.98 0.00 0` | `#FAFAFA` | Page background |
| `--card` | `1.00 0.00 0` | `#FFFFFF` | Card surfaces |
| `--foreground` | `0.15 0.01 250` | `#111827` | Body text |
| `--muted` | `0.96 0.01 250` | `#F3F4F6` | Muted surfaces |
| `--muted-foreground` | `0.55 0.02 250` | `#6B7280` | Secondary text |

## Typography
| Role | Font | Weight | Size |
|---|---|---|---|
| Display | Inter | 700–800 | 2xl–4xl |
| Body | Inter | 400–500 | sm–base |
| Mono | JetBrains Mono | 400 | xs–sm |

## Elevation & Depth
- `shadow-card`: `0 1px 3px rgba(0,0,0,0.08), 0 1px 2px rgba(0,0,0,0.06)` — default card
- `shadow-elevated`: `0 4px 12px rgba(0,0,0,0.1)` — modals, floating panels
- `shadow-subtle`: `0 1px 2px rgba(0,0,0,0.05)` — inline elements
- No border + shadow together. Cards use shadow-card OR border, never both.

## Structural Zones
| Zone | Background | Border |
|---|---|---|
| Sidebar | `bg-card` | `border-r border-border` |
| Top bar | `bg-card` | `border-b border-border` |
| Page content | `bg-background` | — |
| Cards | `bg-card` | `shadow-card` |
| Alternating sections | `bg-muted/40` | — |
| Footer | `bg-muted/40` | `border-t border-border` |

## Spacing & Rhythm
- Base unit: 4px. Page padding: 16px mobile / 24px desktop.
- Card padding: `p-4` (16px). Section gaps: `gap-3` (mobile) / `gap-4` (desktop).
- Border radius: `--radius: 1rem` → `rounded-2xl` for cards, `rounded-xl` for inputs/buttons.

## Component Patterns
- **Status badges**: small pill with `bg-{color}/10 text-{color} border-{color}/20`. Never solid fills.
- **Metric cards**: icon + label + large value. `bg-primary/10` or `bg-accent/10` tint backgrounds.
- **Nav items**: active state uses `bg-primary text-primary-foreground rounded-lg`.
- **Buttons**: `rounded-xl`, verb-first labels. Primary = `bg-primary text-primary-foreground`.
- **Tables**: sticky header, `bg-card`, row hover `bg-muted/40`.

## Motion
- Entrance: `fade-in 0.3s ease-out` + `slide-up` for cards.
- Hover: `transition-colors duration-200` on all interactive elements.
- Reduced-motion: no transforms, only opacity.

## Constraints
- NEVER use raw Tailwind color classes (`bg-white`, `text-gray-*`, `bg-green-*`, etc.).
- ALL colors via semantic tokens (`bg-primary`, `text-foreground`, `bg-warning`, etc.).
- Dark mode tokens mirror light theme with inverted lightness values.
- Icon-only buttons always include `aria-label`.

## Signature Detail
Green active state glows: `shadow-[0_0_0_3px_oklch(0.75_0.22_145_/_0.15)]` on focused primary inputs. Battery/temperature indicators use color-coded inline icons from lucide-react. Device status dots pulse with CSS animation for live metrics.
