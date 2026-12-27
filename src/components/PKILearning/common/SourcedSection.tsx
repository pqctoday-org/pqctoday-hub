// SPDX-License-Identifier: AGPL-3.0-only
import React from 'react'
import { Link } from 'react-router'
import { getStandard } from '@/data/standardsRegistry'
import { Expander, slugify } from '@/components/grammar'
import { LearnSection } from './LearnSection'
import { SectionQuestions } from './SectionQuestions'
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
  footnoteNumber?: number
}> = ({ sourceId, edition, locator, deepLink, footnoteNumber }) => {
  const baseLabel = formatInlineCitationLabel(sourceId, edition, locator).trim() || 'Source'
  const visibleLabel = footnoteNumber !== undefined ? `[${footnoteNumber}] ${baseLabel}` : baseLabel
  const fullCitation = [edition.trim(), locator.trim()].filter(Boolean).join(', ')
  const accessibleLabel = fullCitation ? `${visibleLabel} — Source: ${fullCitation}` : visibleLabel
  const hoverTitle = fullCitation ? `Source: ${fullCitation}` : visibleLabel

  return (
    <Link
      to={deepLink}
      data-citation-badge={sourceId || 'source'}
      aria-label={accessibleLabel}
      title={hoverTitle}
      className="inline-flex items-center gap-1 rounded-full border border-chip-info-border bg-chip-info-bg px-2 py-0.5 align-baseline type-code font-medium text-chip-info-fg hover:underline"
    >
      <span>{visibleLabel}</span>
      <span aria-hidden="true">↗</span>
    </Link>
  )
}

export const SourcedLine: React.FC<{
  sentence: SourcedSentence
  footnoteNumber?: number
}> = ({ sentence, footnoteNumber }) => {
  const std = getStandard(sentence.sourceId)
  return (
    <li className="type-body leading-relaxed text-foreground" data-claim={sentence.id}>
      <span>{sentence.text}</span>{' '}
      <InlineCitationBadge
        sourceId={sentence.sourceId}
        edition={sentence.edition}
        locator={sentence.locator}
        deepLink={std.deepLink}
        footnoteNumber={footnoteNumber}
      />
    </li>
  )
}

/** The body of a lesson section built only from sourced sentences: a lead, then blocks under headings. */
export const SourcedSectionBody: React.FC<{ section: SourcedSectionData }> = ({ section }) => {
  const { footnotes, indexByKey } = React.useMemo(() => {
    const map = new Map<string, number>()
    const list: {
      key: string
      number: number
      sourceId: string
      edition: string
      locator: string
      deepLink: string
    }[] = []
    for (const block of section.blocks) {
      for (const s of block.sentences) {
        const key = `${s.sourceId}|${s.edition}|${s.locator}`
        if (map.has(key)) continue
        const number = list.length + 1
        map.set(key, number)
        list.push({
          key,
          number,
          sourceId: s.sourceId,
          edition: s.edition,
          locator: s.locator,
          deepLink: getStandard(s.sourceId).deepLink,
        })
      }
    }
    return { footnotes: list, indexByKey: map }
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
              <SourcedLine
                key={s.id}
                sentence={s}
                footnoteNumber={indexByKey.get(`${s.sourceId}|${s.edition}|${s.locator}`)}
              />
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
              <li key={fn.key} value={fn.number}>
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
    <SectionQuestions section={section.id} />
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
      <SectionQuestions section={section.id} />
    </LearnSection>
  </div>
)
