// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Common questions at the end of a lesson section. Each lesson keeps its questions in
 * `data/sectionQuestions.ts`; the block shows those of one section, each answer behind its
 * question. A native `<details>` keeps it usable by keyboard and by Find in page.
 */
import React, { useContext } from 'react'
import { SectionQuestionsContext } from './sectionQuestionsContext'

export interface SectionQuestion {
  /** Section the question belongs to. */
  section: string
  /** Stable id, unique within the lesson. */
  id: string
  question: string
  /** One to four sentences each a statement of its own. */
  answer: string[]
}

interface SectionQuestionsProps {
  section: string
  /** Left out: the questions `ModuleShell` was given for this lesson. */
  items?: readonly SectionQuestion[]
}

export const SectionQuestions: React.FC<SectionQuestionsProps> = ({ section, items }) => {
  const shared = useContext(SectionQuestionsContext)
  const own = (items ?? shared).filter((item) => item.section === section)
  if (own.length === 0) return null
  return (
    <div className="mt-6 border-t border-border pt-4" data-section-questions={section}>
      <h3 className="type-block-title mb-2">Common questions</h3>
      <div className="divide-y divide-border">
        {own.map((item) => (
          <details key={item.id} id={`q-${item.id}`} className="py-2">
            <summary className="cursor-pointer text-sm font-medium text-foreground">
              {item.question}
            </summary>
            <p className="mt-2 text-sm text-muted-foreground">{item.answer.join(' ')}</p>
          </details>
        ))}
      </div>
    </div>
  )
}
