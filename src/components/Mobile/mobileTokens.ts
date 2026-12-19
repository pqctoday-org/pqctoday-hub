// SPDX-License-Identifier: AGPL-3.0-only
import { cva } from 'class-variance-authority'

/**
 * Design-token mapping for the mobile UX layer
 * (design_handoff_pqc_mobile_ux/README.md "Design tokens" section), resolved
 * onto this repo's existing semantic tokens in `src/styles/index.css` rather
 * than the handoff's literal hsl() values — so dark mode / high-contrast
 * come free, and the palette stays in sync if the base tokens ever move.
 *
 * | Handoff value                     | This repo's token       | Match     |
 * | ---------------------------------- | ------------------------ | --------- |
 * | Accent `hsl(189 90% 24%)`          | `--primary`               | exact     |
 * | Page bg `hsl(210 40% 98%)`         | `--background`            | exact     |
 * | Border `hsl(214 32% 91%)`          | `--border`                | exact     |
 * | Chip fill `hsl(210 40% 96%)`       | `--muted`                 | exact     |
 * | Text secondary `hsl(215 16% 35%)`  | `--muted-foreground`      | exact     |
 * | Text muted `hsl(215 16% 45%)`      | `--muted-foreground`      | folded — the repo has one muted grey, not two; see below |
 * | Danger `hsl(0 84% 50%)`            | `--destructive`           | exact     |
 * | Caution `hsl(38 92% 26%)`          | `--warning`               | exact     |
 * | Success `hsl(153 60% 32%)`         | `--success`               | MISMATCH — handoff's value does not exist in this repo (`--success` is `142.1 76.2% 25%`, a different hue). Use `--success`, never the handoff's literal. |
 * | Reference group `hsl(255 85% 45%)` | `--secondary`             | close — repo's `--secondary` is `255 85% 60%` (lighter); use `--secondary`, not a new token, for the same reason as success above. |
 *
 * "Text muted" (215 16% 45%) is a second grey the handoff wants but this
 * repo doesn't have — every existing surface (NAV_PATH_LABELS captions,
 * card sub-text, etc.) already uses `--muted-foreground` for both roles.
 * Adding a second grey token here would be new design-system surface no
 * desktop component uses; the mobile layer folds onto the one grey the
 * app already has rather than introducing one, per the plan's Rule 3
 * (distill, never invent).
 */

/** 32px wide × 44px tall icon button — clean borderless header utility icon. */
export const mobileIconButton =
  'flex h-touch w-8 items-center justify-center rounded-[6px] border border-transparent bg-transparent text-foreground hover:bg-muted'

/** Role pill in the header — clean flat muted trigger. */
export const mobileRolePill =
  'flex h-touch items-center gap-1.5 rounded-[6px] border border-transparent bg-muted px-2.5 type-small font-medium text-foreground'

/** Track chips (Foundations / Strategy / …) and filter chips. */
export const mobileChip =
  'inline-flex items-center rounded-full bg-muted px-3 py-1.5 type-small font-medium text-foreground'

/** Bottom-bar tab: 2 px top teal indicator bar on active tab, matching Codex Mobile-Light. */
export const mobileNavTab = cva(
  'flex h-full min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-none border-t-2 px-0.5 py-1.5 transition-colors',
  {
    variants: {
      active: {
        true: 'border-t-primary bg-transparent text-primary',
        false: 'border-t-transparent bg-transparent text-muted-foreground',
      },
    },
    defaultVariants: { active: false },
  }
)

/**
 * Sheet scrim — uses the semantic `--scrim` overlay token so it adapts
 * cleanly across light and dark themes.
 */
export const mobileSheetOverlay = 'fixed inset-0 z-overlay bg-scrim/60'

/** Sheet panel chrome, shared by every sheet in the mobile layer. */
export const mobileSheetPanel =
  'fixed inset-x-0 bottom-0 z-dialog rounded-t-[6px] border-t border-border bg-card shadow-lg'

/** The docked workshop bar, pinned above the bottom nav. */
export const mobileDockPanel =
  'fixed inset-x-0 z-mobile-dock rounded-none border-t-2 border-primary bg-card shadow-md'
