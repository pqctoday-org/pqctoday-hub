// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Common questions at the end of a lesson section. Each lesson keeps its questions in
 * `data/sectionQuestions.ts`; the block shows those of one section, closed under one line, each
 * answer behind its question. A native `<details>` keeps it usable by keyboard and by Find in page.
 */
import React, { useContext } from 'react'
import { Expander } from '@/components/grammar'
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
      <Expander title={`Common questions (${own.length})`}>
        <div className="mt-2 divide-y divide-border">
          {own.map((item) => (
            <div key={item.id} id={`q-${item.id}`} className="py-1">
              <Expander title={item.question} compact>
                <p className="mt-1 text-sm text-muted-foreground">{item.answer.join(' ')}</p>
              </Expander>
            </div>
          ))}
        </div>
      </Expander>
    </div>
  )
}
