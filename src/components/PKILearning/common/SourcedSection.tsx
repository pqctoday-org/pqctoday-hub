// SPDX-License-Identifier: AGPL-3.0-only
import React from 'react'
import { Link } from 'react-router'
import { getStandard } from '@/data/standardsRegistry'
import { Expander, slugify } from '@/components/grammar'
import { LearnSection } from './LearnSection'
import { ReaderSection, ReaderSubsection } from './ReaderSection'
import { formatInlineCitationLabel } from './inlineCitationFormat'

/** One lesson sentence that reports what a named Library document says, with the place it rests on. */
export interface SourcedSentence {
  id: string
  text: string
  /** Library reference id of the document the sentence rests on */
  sourceId: string
  /** Edition of the document, as the sentence was read */
  edition: string
  /** Where in the document the sentence rests */
  locator: string
}

export interface SourcedBlock {
  heading: string
  /** At most one sentence linking the block to the one before; a signpost, not a fact */
  bridge?: string
  sentences: SourcedSentence[]
}

/** A NICE Framework statement (task, knowledge or skill) the section teaches towards. */
export interface SectionNiceStatement {
  /** Official NICE Framework Components v2.2.0 statement id, e.g. 'S0882' */
  id: string
  /** The statement's official wording */
  statement: string
}

export interface SourcedSectionData {
  /** Learn-section id, as listed in the module manifest */
  id: string
  title: string
  /** NICE Framework statements this section answers; ids are checked against the vendored v2.2.0 components */
  nice?: SectionNiceStatement[]
  /** What the section is about and why it matters; a signpost, not a fact */
  lead: string
  blocks: SourcedBlock[]
}

export const InlineCitationBadge: React.FC<{
  sourceId: string
  edition: string
  locator: string
  deepLink: string
}> = ({ sourceId, edition, locator, deepLink }) => {
  const label = formatInlineCitationLabel(sourceId, edition, locator)
  return (
    <Link
      to={deepLink}
      data-citation-badge={sourceId}
      aria-label={`Source: ${edition}, ${locator}`}
      className="inline-flex items-center gap-1 rounded-full border border-chip-info-border bg-chip-info-bg px-2 py-0.5 align-baseline type-code font-medium text-chip-info-fg hover:underline"
    >
      <span>{label}</span>
      <span aria-hidden="true">↗</span>
    </Link>
  )
}

export const SourcedLine: React.FC<{ sentence: SourcedSentence }> = ({ sentence }) => {
  const std = getStandard(sentence.sourceId)
  return (
    <li className="type-body leading-relaxed text-foreground" data-claim={sentence.id}>
      <span>{sentence.text}</span>{' '}
      <InlineCitationBadge
        sourceId={sentence.sourceId}
        edition={sentence.edition}
        locator={sentence.locator}
        deepLink={std.deepLink}
      />
    </li>
  )
}

/** The body of a lesson section built only from sourced sentences: a lead, then blocks under headings. */
export const SourcedSectionBody: React.FC<{ section: SourcedSectionData }> = ({ section }) => {
  const footnotes = React.useMemo(() => {
    const seen = new Set<string>()
    const list: {
      key: string
      sourceId: string
      edition: string
      locator: string
      deepLink: string
    }[] = []
    for (const block of section.blocks) {
      for (const s of block.sentences) {
        const key = `${s.sourceId}|${s.edition}|${s.locator}`
        if (seen.has(key)) continue
        seen.add(key)
        list.push({
          key,
          sourceId: s.sourceId,
          edition: s.edition,
          locator: s.locator,
          deepLink: getStandard(s.sourceId).deepLink,
        })
      }
    }
    return list
  }, [section.blocks])

  return (
    <div className="space-y-5" data-sourced-section={section.id}>
      <p className="text-sm text-foreground/80">{section.lead}</p>
      {section.blocks.map((block) => (
        // Each block is a subsection: it has an anchor, and a section too tall for one screen shows them as steps.
        <ReaderSubsection
          key={block.heading}
          subsectionId={`${section.id}--${slugify(block.heading)}`}
          className="space-y-2"
        >
          <h3 className="type-block-title">{block.heading}</h3>
          {block.bridge ? <p className="text-sm text-foreground/80">{block.bridge}</p> : null}
          <ul className="space-y-2.5">
            {block.sentences.map((s) => (
              <SourcedLine key={s.id} sentence={s} />
            ))}
          </ul>
        </ReaderSubsection>
      ))}
      {footnotes.length > 0 && (
        <Expander
          compact
          printOpen
          title={`Sources cited in this section (${footnotes.length})`}
          className="border-t border-border pt-2"
        >
          <ol className="mt-1 list-decimal space-y-1 pl-5 type-small text-muted-foreground">
            {footnotes.map((fn) => (
              <li key={fn.key}>
                <Link to={fn.deepLink} className="text-primary hover:underline">
                  {fn.edition}
                </Link>
                , {fn.locator}
              </li>
            ))}
          </ol>
        </Expander>
      )}
    </div>
  )
}

/** A sourced section as a standalone panel, for modules whose learn tab is a stack of plain `<section data-section-id>` blocks. */
export const SourcedSectionPanel: React.FC<{
  section: SourcedSectionData
  steps?: boolean | 'headings' | 'auto'
}> = ({ section, steps }) => (
  <ReaderSection sectionId={section.id} steps={steps} bodyClassName="space-y-4">
    <h2 className="type-section-title">{section.title}</h2>
    <SourcedSectionBody section={section} />
  </ReaderSection>
)

/** A sourced section inside the shared anchored accordion, for modules whose learn tab is a stack of `LearnSection`s. */
export const SourcedLearnSection: React.FC<{
  section: SourcedSectionData
  icon: React.ReactNode
  /** D2: show the blocks as steps, for a section taller than the budget. */
  steps?: boolean | 'headings' | 'auto'
}> = ({ section, icon, steps }) => (
  <div data-section-id={section.id} className="scroll-mt-20">
    <LearnSection sectionId={section.id} title={section.title} icon={icon} steps={steps}>
      <SourcedSectionBody section={section} />
    </LearnSection>
  </div>
)
