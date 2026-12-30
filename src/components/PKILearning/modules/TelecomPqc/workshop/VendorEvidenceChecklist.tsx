// SPDX-License-Identifier: AGPL-3.0-only
import { useState, type FC } from 'react'
import { ChoiceChips, Expander } from '@/components/grammar'
import {
  CHECKLIST_CLOSING,
  CHECKLIST_INTRO,
  CHECKLIST_ITEMS,
  VAGUE_CLAIM,
  type EvidenceMark,
} from '../data/vendorChecklist'
import { StepDone } from './StepDone'

const MARKS: { value: EvidenceMark; label: string }[] = [
  { value: 'evidence', label: 'Evidence received' },
  { value: 'claim-only', label: 'Claim only' },
  { value: 'no-answer', label: 'No answer' },
]

/** Only received evidence closes an item; a claim, no answer and an unmarked item all stay open. */
export function openItems(marks: ReadonlyMap<string, EvidenceMark>): number {
  return CHECKLIST_ITEMS.filter((i) => marks.get(i.id) !== 'evidence').length
}

export const VendorEvidenceChecklist: FC = () => {
  const [marks, setMarks] = useState<ReadonlyMap<string, EvidenceMark>>(new Map())
  const done = marks.size === CHECKLIST_ITEMS.length
  const open = openItems(marks)
  return (
    <div className="space-y-6">
      <p className="type-body text-foreground/90">{CHECKLIST_INTRO}</p>
      <blockquote className="border-l-4 border-primary pl-4 type-body italic">
        “{VAGUE_CLAIM}”
      </blockquote>
      <p className="type-body font-semibold" role="status">
        {open === 0
          ? 'You marked evidence received for every question. Check that each document matches the exact product version you run.'
          : `${open} of ${CHECKLIST_ITEMS.length} questions are still open.`}
      </p>
      <div className="space-y-4">
        {CHECKLIST_ITEMS.map((item) => (
          <article key={item.id} className="space-y-3 rounded-xl border border-border bg-card p-5">
            <p className="type-eyebrow text-primary">{item.topic}</p>
            <h3 className="type-block-title">{item.question}</h3>
            <p className="type-body text-foreground/90">{item.why}</p>
            <p className="type-body text-foreground/90">
              <strong>Ask for: </strong>
              {item.evidence}
            </p>
            <Expander compact title="Compare a weak and a strong answer (both invented)">
              <dl className="mt-2 space-y-2 type-body">
                <div>
                  <dt className="font-semibold">Weak</dt>
                  <dd className="text-muted-foreground">{item.weakAnswer}</dd>
                </div>
                <div>
                  <dt className="font-semibold">Strong</dt>
                  <dd className="text-muted-foreground">{item.strongAnswer}</dd>
                </div>
              </dl>
            </Expander>
            <ChoiceChips
              label={`Vendor answer: ${item.topic}`}
              options={MARKS}
              value={marks.get(item.id) ?? ''}
              onChange={(v) => {
                const next = MARKS.find((m) => m.value === v)
                if (next) setMarks((prev) => new Map(prev).set(item.id, next.value))
              }}
            />
          </article>
        ))}
      </div>
      {done && <p className="type-body text-foreground/90">{CHECKLIST_CLOSING}</p>}
      <StepDone
        stepId="vendor-evidence-checklist"
        stepIndex={3}
        ready={done}
        remaining={`${marks.size} of ${CHECKLIST_ITEMS.length} questions marked.`}
      />
    </div>
  )
}
