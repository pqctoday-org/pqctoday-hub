// SPDX-License-Identifier: AGPL-3.0-only
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { ClosedSection, EmptyState, Expander, roleButtonClass } from '@/components/grammar'
import { findLibraryItemByRef } from '@/data/libraryData'
import { QA_INTENTS, lessonQaAnchor, lessonQaFor, type LessonQa } from '@/data/lessonQa'
import { formatDate } from '@/lib/format'
import { MANIFEST_BY_ID } from '../manifest/registry'

interface ModuleQaTabProps {
  moduleId: string
  /** Opens a section of this lesson in its Learn tab. */
  onOpenSection: (sectionId: string) => void
}

const sectionLabel = (moduleId: string, sectionId: string) =>
  MANIFEST_BY_ID[moduleId]?.learnSections?.find((s) => s.id === sectionId)?.label ?? sectionId // eslint-disable-line security/detect-object-injection

function Answer({ qa, onOpenSection }: { qa: LessonQa } & Pick<ModuleQaTabProps, 'onOpenSection'>) {
  const here = qa.sectionModuleId === qa.moduleId
  const label = sectionLabel(qa.sectionModuleId, qa.sectionId)
  const sources = qa.libraryRefs.flatMap((ref) => {
    const item = findLibraryItemByRef(ref)
    return item ? [{ ref, title: item.documentTitle }] : []
  })
  return (
    <div className="flex flex-col items-start gap-3">
      <p className="type-body whitespace-pre-line">{qa.answer}</p>
      <Link
        to={`/learn/${qa.sectionModuleId}?tab=learn&section=${qa.sectionId}`}
        className={roleButtonClass('secondary', true, 'max-md:min-h-touch')}
        onClick={here ? () => onOpenSection(qa.sectionId) : undefined}
      >
        Read the section: {label}
        {here ? '' : ` (${MANIFEST_BY_ID[qa.sectionModuleId]?.title ?? qa.sectionModuleId})`}
      </Link>
      {sources.length > 0 && (
        <p className="type-small text-muted-foreground">
          Sources:{' '}
          {sources.map((s, i) => (
            <span key={s.ref}>
              {i > 0 && ' · '}
              <Link
                to={`/library?ref=${encodeURIComponent(s.ref)}`}
                className="underline underline-offset-2 text-primary-legible"
              >
                {s.title}
              </Link>
            </span>
          ))}
        </p>
      )}
      {qa.lastChecked && (
        <p className="type-small text-muted-foreground">
          Checked {formatDate(qa.lastChecked, 'day')}
        </p>
      )}
    </div>
  )
}

/**
 * The Q&A tab: questions people ask about the lesson's subject, grouped by what they want to know, each with a short answer
 * and the way to the section that explains it in full. A group is open on arrival and can be folded. `#q-<name>` opens one question.
 */
export function ModuleQaTab({ moduleId, onOpenSection }: ModuleQaTabProps) {
  const [linked] = useState(() => window.location.hash.replace(/^#/, ''))
  const all = lessonQaFor(moduleId)
  useEffect(() => {
    if (linked.startsWith('q-'))
      document.getElementById(linked)?.scrollIntoView?.({ block: 'start' })
  }, [linked])
  if (all.length === 0) return <EmptyState thing="questions" reason="not-reviewed" />
  return (
    <div className="flex flex-col gap-2" data-testid="lesson-qa">
      {QA_INTENTS.map(({ id, label }) => {
        const group = all.filter((qa) => qa.intent === id)
        if (group.length === 0) return null
        return (
          <ClosedSection
            key={id}
            id={`qa-group-${id}`}
            title={label}
            count={`${group.length} ${group.length === 1 ? 'question' : 'questions'}`}
            defaultOpen
            printOpen
          >
            {group.map((qa) => {
              const anchor = lessonQaAnchor(qa.id)
              return (
                <div key={qa.id} id={anchor} className="scroll-mt-20">
                  <Expander title={qa.question} defaultOpen={linked === anchor} printOpen>
                    <Answer qa={qa} onOpenSection={onOpenSection} />
                  </Expander>
                </div>
              )
            })}
          </ClosedSection>
        )
      })}
    </div>
  )
}
