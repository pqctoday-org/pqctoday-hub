// SPDX-License-Identifier: AGPL-3.0-only
import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Expander, RoleButton } from '@/components/grammar'
import { StoryRow } from '@/components/storybook'
import {
  START_BRANCHES,
  crosswalkRows,
  phaseHeading,
  routingSourceNote,
  type StartBranch,
} from '@/components/PKILearning/guidedRouting'

/**
 * "Where do I start?" on a phone: the same six statements, first stops and framework crosswalk
 * the desktop disclosure offers, read from the one shared file (guidedRouting.ts) so the two
 * cannot drift. Choose the statement that fits, read why and which phase it enters, then start
 * at the module or page it names.
 *
 * Focus follows the reader: choosing a statement moves focus to the answer's heading, and
 * "Back to all paths" returns it to the statement just chosen.
 */
export function MobileGuidedRoutingView() {
  const navigate = useNavigate()
  const [selected, setSelected] = useState<StartBranch | null>(null)
  const answerHeading = useRef<HTMLHeadingElement>(null)
  const choiceButtons = useRef(new Map<string, HTMLButtonElement>())
  const lastChosen = useRef<string | null>(null)

  useEffect(() => {
    if (selected) {
      answerHeading.current?.focus()
    } else if (lastChosen.current) {
      choiceButtons.current.get(lastChosen.current)?.focus()
    }
  }, [selected])

  if (selected) {
    const rows = crosswalkRows(selected.phase)
    return (
      <div className="flex flex-col gap-3" data-testid="mobile-guided-answer">
        <RoleButton emphasis="quiet" onClick={() => setSelected(null)} className="w-fit">
          <ArrowLeft size={14} aria-hidden="true" />
          Back to all paths
        </RoleButton>

        <StoryRow tone="highlight" className="flex flex-col gap-2.5">
          <h2 ref={answerHeading} tabIndex={-1} className="type-block-title focus:outline-none">
            {selected.question}
          </h2>
          <p className="type-body text-muted-foreground">{selected.rationale}</p>
          <p className="type-eyebrow">{phaseHeading(selected.phase)}</p>
          <RoleButton emphasis="primary" onClick={() => navigate(selected.to)} className="w-full">
            {selected.cta}
            <ArrowRight size={15} aria-hidden="true" />
          </RoleButton>
        </StoryRow>

        {rows.length > 0 && (
          <Expander title="This phase in other frameworks">
            <dl className="flex flex-col gap-2.5">
              {rows.map((row) => (
                <div key={row.key}>
                  <dt className="type-eyebrow">{row.label}</dt>
                  <dd className="type-body mt-0.5 break-words">{row.text}</dd>
                </div>
              ))}
            </dl>
          </Expander>
        )}

        <p className="type-small text-muted-foreground">{routingSourceNote()}</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3" data-testid="mobile-guided-choices">
      <div>
        <h2 className="type-block-title">Where do I start?</h2>
        <p className="type-body mt-0.5 text-muted-foreground">
          Pick the statement that best describes your program today.
        </p>
      </div>
      <ul className="flex flex-col gap-2">
        {START_BRANCHES.map((b) => (
          <li key={b.id}>
            <RoleButton
              ref={(el) => {
                if (el) choiceButtons.current.set(b.id, el)
                else choiceButtons.current.delete(b.id)
              }}
              onClick={() => {
                lastChosen.current = b.id
                setSelected(b)
              }}
              className="w-full justify-between text-left"
            >
              <span className="min-w-0 flex-1">{b.question}</span>
              <ArrowRight size={15} className="shrink-0" aria-hidden="true" />
            </RoleButton>
          </li>
        ))}
      </ul>
      <p className="type-small text-muted-foreground">{routingSourceNote()}</p>
    </div>
  )
}
