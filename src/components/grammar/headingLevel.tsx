// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The heading-level contract of the grammar (handoff 2.6 type styles, axe "heading-order").
 *
 * A page has one H1 (PageHeader). Under it a section is an H2 (`PageSection`) and a block title is
 * the next level down from whatever holds it: an H3 inside a section, an H2 when a block sits
 * straight under the page title. Levels never skip, so the order stays valid for assistive
 * technology while the look stays the one block-title style.
 *
 * The level travels in a React context, so a block does not need a prop: `BlockFrame` reads the
 * level, draws its title at it and hands the next level to its content (a card title inside a
 * block is one level below the block). A drawer that holds its own H2 (the record viewer) sets the
 * level for its content with `HeadingLevelProvider`.
 */
import * as React from 'react'
import { cn } from '@/lib/utils'

export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6

/** The level a block takes when nothing above it set one: the first level under the page's H1. */
export const DEFAULT_BLOCK_LEVEL: HeadingLevel = 2

const HeadingLevelContext = React.createContext<HeadingLevel>(DEFAULT_BLOCK_LEVEL)

/** The level the next heading at this place takes. */
export function useHeadingLevel(): HeadingLevel {
  return React.useContext(HeadingLevelContext)
}

/** One level below `level`, never past H6. */
export function nextHeadingLevel(level: HeadingLevel): HeadingLevel {
  return Math.min(6, level + 1) as HeadingLevel
}

export function HeadingLevelProvider({
  level,
  children,
}: {
  level: HeadingLevel
  children?: React.ReactNode
}) {
  return <HeadingLevelContext.Provider value={level}>{children}</HeadingLevelContext.Provider>
}

/** Gives the content one level below the heading just drawn. */
export function HeadingLevelBelow({
  level,
  children,
}: {
  level: HeadingLevel
  children?: React.ReactNode
}) {
  return <HeadingLevelProvider level={nextHeadingLevel(level)}>{children}</HeadingLevelProvider>
}

export interface HeadingProps extends React.HTMLAttributes<HTMLHeadingElement> {
  /** Defaults to the level of the place the heading sits in. */
  level?: HeadingLevel
  /** The heading element, for a part that moves focus to it (with `tabIndex={-1}`). */
  ref?: React.Ref<HTMLHeadingElement>
}

/** A heading at the contract's level; the look comes from the class the caller passes (a type style). */
export function Heading({ level, children, ...rest }: HeadingProps) {
  const here = useHeadingLevel()
  const Tag = `h${level ?? here}` as 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'
  return <Tag {...rest}>{children}</Tag>
}

export interface PageSectionProps {
  /** The section's H2 (Section title style). */
  title: string
  /** Hides the title visually and keeps it for assistive technology. */
  hideTitle?: boolean
  id?: string
  className?: string
  /** Small text at the right of the heading line ("architecture pack"; the section's note, as a block's `aside`). */
  aside?: React.ReactNode
  /** One line under the heading that says what the section holds. */
  description?: React.ReactNode
  children?: React.ReactNode
}

/**
 * A section of a page: an H2 in the Section title style. The blocks inside it are H3, and a card
 * title inside a block is H4.
 */
export function PageSection({
  title,
  hideTitle,
  id,
  className,
  aside,
  description,
  children,
}: PageSectionProps) {
  const headingId = React.useId()
  return (
    <section aria-labelledby={headingId} id={id} className={cn('flex flex-col gap-2.5', className)}>
      {aside && !hideTitle ? (
        <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
          <h2 id={headingId} className="type-section-title flex-auto">
            {title}
          </h2>
          <span className="type-small text-muted-foreground">{aside}</span>
        </div>
      ) : (
        <h2 id={headingId} className={cn('type-section-title', hideTitle && 'sr-only')}>
          {title}
        </h2>
      )}
      {description && <p className="type-small -mt-2 text-muted-foreground">{description}</p>}
      <HeadingLevelProvider level={3}>{children}</HeadingLevelProvider>
    </section>
  )
}
