// SPDX-License-Identifier: AGPL-3.0-only
// Shared surface, button, chip and field variants. Every colour is a semantic token
// from src/styles/index.css; structural corners are 0–6 px with 1 px rules and no offset shadows.
import { cva } from 'class-variance-authority'

/** Focus ring for every focusable control: 2 px violet outline with 2 px gap (--ring). */
export const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid'

/** Kept as empty strings for existing callers; ornamental offset edges are retired. */
export const edgeUnderCard = 'shadow-none'
export const edgeUnderButton = 'shadow-none'

/** Structural surface container: 1 px border, 6 px structural corners, no offset shadow. */
export const stickerCardVariants = cva('border rounded-[6px] text-card-foreground shadow-none', {
  variants: {
    tone: {
      default: 'bg-card border-border',
      /** Selected or highlighted surface (at most one per area). */
      highlight: 'bg-highlight border-highlight-border',
    },
    padding: {
      none: '',
      default: 'p-5',
      roomy: 'p-6 md:p-8',
    },
  },
  defaultVariants: { tone: 'default', padding: 'default' },
})

/** Row inside a list: 1 px horizontal bottom rule, open surface, no individual card box. */
export const storyRowVariants = cva(
  'bg-transparent border-0 border-b border-border rounded-none text-foreground transition-colors duration-120 hover:bg-muted/50',
  {
    variants: {
      padding: { none: '', default: 'px-2 py-3' },
      tone: {
        default: '',
        highlight: 'bg-muted border-l-[3px] border-l-highlight-border pl-3',
      },
    },
    defaultVariants: { padding: 'default', tone: 'default' },
  }
)

/** Structural action buttons: 44 px minimum touch target, 6 px corners, 120 ms colour transition. */
export const storyButtonVariants = cva(
  `inline-flex items-center justify-center gap-2 whitespace-nowrap font-semibold text-sm transition-colors duration-120 disabled:pointer-events-none disabled:opacity-50 ${focusRing}`,
  {
    variants: {
      variant: {
        primary:
          'min-h-touch px-4 rounded-[6px] border border-primary bg-primary text-primary-foreground hover:bg-primary-hover',
        secondary:
          'min-h-touch px-4 rounded-[6px] border border-border bg-card text-card-foreground hover:bg-muted',
        /** Quiet text action. */
        quiet:
          'min-h-touch px-2.5 rounded-[6px] border border-transparent bg-transparent text-foreground hover:bg-muted',
      },
    },
    defaultVariants: { variant: 'primary' },
  }
)

/** Labels and interactive filter pills: read-only labels use 4 px corners; interactive toggles use flat muted pills. */
export const chipVariants = cva('inline-flex items-center gap-1 font-medium text-xs leading-none', {
  variants: {
    interactive: {
      true: `min-h-[30px] px-3 py-1 rounded-[4px] type-small border border-transparent bg-muted text-foreground cursor-pointer transition-colors duration-120 hover:bg-muted-strong ${focusRing} aria-pressed:bg-highlight aria-pressed:text-foreground aria-pressed:border-highlight-border`,
      false: 'px-2 py-0.5 rounded-[4px] bg-chip text-chip-foreground',
    },
  },
  defaultVariants: { interactive: false },
})

/** Status chip tones. The status word is always rendered; colour never carries the meaning alone. */
export const statusToneClass = {
  active: 'bg-chip text-chip-foreground',
  'in-focus': 'bg-highlight text-heading border-highlight-border',
  now: 'bg-highlight text-heading border-highlight-border',
  completed: 'bg-chip text-chip-foreground',
  'not-started': 'bg-caution text-caution-foreground',
  changed: 'bg-caution text-caution-foreground',
} as const

export type StatusKind = keyof typeof statusToneClass

export const statusWord: Record<StatusKind, string> = {
  active: 'Active',
  'in-focus': 'In focus',
  now: 'Now',
  completed: 'Completed',
  'not-started': 'Not started',
  changed: 'Changed since',
}

/** Eyebrow label: Inter 700, uppercase, 0.12em tracking, secondary ink. */
export const eyebrowClass = 'type-eyebrow font-bold text-muted-foreground'

/** Eyebrow tag: 6 px structural corners, 1 px rule. */
export const eyebrowPillClass = `inline-flex items-center rounded-[4px] border border-border bg-ribbon px-2.5 py-0.5 ${eyebrowClass}`

/** Input and text area: card fill, 1 px border, 6 px structural corners. */
const fieldBase = `w-full border border-input bg-card text-card-foreground font-sans text-sm placeholder:text-muted-foreground transition-colors duration-120 aria-[invalid=true]:border-destructive disabled:cursor-not-allowed disabled:opacity-50 ${focusRing}`
export const storyInputClass = `${fieldBase} min-h-touch rounded-[6px] px-3`
export const storyTextareaClass = `${fieldBase} min-h-[96px] rounded-[6px] px-3 py-2.5`
