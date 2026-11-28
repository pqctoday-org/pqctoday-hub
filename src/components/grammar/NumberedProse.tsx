// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Prose block (11) for a page of numbered sections (Terms, Editorial independence): the sections are
 * written as `<NumberedSection number slug title>` children, and each becomes a section of the
 * contents rail and reading column with the anchor `#<slug of "4. Export compliance">`.
 * An older address `#<oldPrefix><slug>` still lands on its section.
 */
import * as React from 'react'
import { useLocation, useNavigate } from 'react-router'
import { ProseBlock } from './blocks'
import { slugify } from './url/recordUrl'

export interface NumberedSectionProps {
  number: number
  /** The older address name of the section (used with `oldAnchorPrefix`). */
  slug: string
  title: string
  children: React.ReactNode
}

/** Declarative: `NumberedProse` reads the props and renders the section. */
export function NumberedSection(props: NumberedSectionProps): React.ReactElement | null {
  void props
  return null
}

/** `#4-export-compliance-and-sanctions`: the slug of the numbered heading (handoff 3.2). */
export const numberedSectionId = (number: number, title: string): string =>
  slugify(`${number}. ${title}`)

export interface NumberedProseProps {
  /** Names the block for assistive technology (it is not shown). */
  title: string
  /** Older addresses were `#<prefix><slug>`: "terms-" for `#terms-license`. */
  oldAnchorPrefix?: string
  children: React.ReactNode
}

export function NumberedProse({ title, oldAnchorPrefix, children }: NumberedProseProps) {
  const items = React.Children.toArray(children).filter(
    (c): c is React.ReactElement<NumberedSectionProps> =>
      React.isValidElement(c) && c.type === NumberedSection
  )
  const { hash } = useLocation()
  const navigate = useNavigate()
  React.useEffect(() => {
    if (!oldAnchorPrefix || !hash.startsWith(`#${oldAnchorPrefix}`)) return
    const old = hash.slice(oldAnchorPrefix.length + 1)
    const hit = items.find((el) => el.props.slug === old)
    if (hit)
      navigate(
        { hash: `#${numberedSectionId(hit.props.number, hit.props.title)}` },
        { replace: true, preventScrollReset: true }
      )
  }, [hash, items, navigate, oldAnchorPrefix])
  return (
    <ProseBlock
      title={title}
      hideTitle
      contentsOpenOnPhone
      sections={items.map((el) => ({
        id: numberedSectionId(el.props.number, el.props.title),
        heading: `${el.props.number}. ${el.props.title}`,
        body: (
          <div className="space-y-3 text-foreground [&_a]:text-secondary [&_a]:underline [&_strong]:text-secondary">
            {el.props.children}
          </div>
        ),
      }))}
    />
  )
}
