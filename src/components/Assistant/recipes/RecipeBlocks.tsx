// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The parts the 18 recipe headers are made of. Every header sits in one `RecipeShell`, whose height is capped by the card's
 * `--assistant-header-max` (120 px in the desktop drawer, 106 px on the phone sheet; handoff 8.1). A header chooses what to
 * show so it fits; the cap is the last guard, so the open card never scrolls.
 */
import type { ReactNode } from 'react'
import { Chip, Eyebrow, StickerCard, StoryButton } from '@/components/storybook'
import { cn } from '@/lib/utils'
import type { AssistantRow } from '@/services/assistant/contract'

export interface RecipeProps {
  /** The phone sheet: shorter text, no lane. */
  phone: boolean
  /** Opens a record the way a row's own action does. */
  onOpen: (row: AssistantRow) => void
}

export function RecipeShell({
  recipe,
  label,
  children,
}: {
  recipe: string
  label: string
  children: ReactNode
}) {
  return (
    <StickerCard
      tone="highlight"
      padding="none"
      role="group"
      aria-label={label}
      data-recipe={recipe}
      className="max-h-[var(--assistant-header-max,120px)] overflow-hidden px-2.5 py-1.5"
    >
      {children}
    </StickerCard>
  )
}

/** "Open ›" for a row, or the row's own verb when it is "Try it here". */
export function OpenLink({
  row,
  onOpen,
  label,
}: {
  row: AssistantRow
  onOpen: (row: AssistantRow) => void
  label?: string
}) {
  const word = label ?? (row.action === 'Try it here' ? 'Try it here' : 'Open')
  return (
    <StoryButton
      variant="quiet"
      onClick={() => onOpen(row)}
      aria-label={`${word}: ${row.title}`}
      className="min-h-[24px] shrink-0 px-1 text-xs font-extrabold"
    >
      {word} ›
    </StoryButton>
  )
}

/** The top line: a label (eyebrow style) or chips on the left, one action on the right. Never wraps. */
export function HeadLine({
  children,
  action,
  eyebrow = true,
}: {
  children: ReactNode
  action?: ReactNode
  eyebrow?: boolean
}) {
  return (
    <div className="flex min-h-[24px] items-center gap-1.5 overflow-hidden whitespace-nowrap">
      {eyebrow ? (
        <Eyebrow as="p" className="flex min-w-0 flex-1 items-center gap-1.5 truncate">
          {children}
        </Eyebrow>
      ) : (
        <div className="flex min-w-0 flex-1 items-center gap-1.5 overflow-hidden">{children}</div>
      )}
      {action}
    </div>
  )
}

/** A short chip that shortens a long name to one line. */
export function NameChip({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <Chip className={cn('min-w-0 max-w-[34%] shrink truncate text-xs', className)}>{children}</Chip>
  )
}

/** A line of the Hub's own words, cut at a word boundary by the line limit and marked where it is cut. */
export function Words({
  children,
  lines,
  className,
}: {
  children: ReactNode
  lines: 1 | 2 | 3
  className?: string
}) {
  const clamp = lines === 1 ? 'line-clamp-1' : lines === 2 ? 'line-clamp-2' : 'line-clamp-3'
  return (
    <p className={cn(clamp, 'text-[12.5px] leading-snug text-foreground/90', className)}>
      {children}
    </p>
  )
}
