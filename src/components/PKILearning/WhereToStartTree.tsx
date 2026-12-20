// SPDX-License-Identifier: AGPL-3.0-only
/**
 * "Where do I start?" router + framework crosswalk widget (Applied Quantum
 * App. B routing, p.192; App. G crosswalk, p.199).
 *
 * Additive: a collapsed `<details>` on the Learn dashboard. When closed the page
 * is unchanged. When opened it offers a small decision tree that branches by the
 * learner's self-reported migration status and routes to the right first module
 * (or page), plus a compact CSF 2.0 / PQCC / ETSI / Dutch crosswalk read off the
 * canonical phase model (`@/data/frameworkPhases`) — no new data invented here.
 *
 * Fully keyboard-accessible: the disclosure is a native `<details>`/`<summary>`
 * and every branch/target is a shared-UI-kit `<Button>`.
 */
import React, { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { ChevronRight } from 'lucide-react'
import { AccordionGroup, Heading, RoleButton } from '@/components/grammar'
import {
  START_BRANCHES,
  crosswalkRows,
  phaseHeading,
  routingSourceNote,
  type StartBranch,
} from './guidedRouting'

interface WhereToStartTreeProps {
  /**
   * Render open by default. Used for a link that asked for the guided view (?mode=guided) and for
   * the cold-start page with no role, so a first-time learner sees the router at once instead of
   * a closed row. Still fully collapsible.
   */
  defaultOpen?: boolean
}

const ITEM_ID = 'where-to-start'

/** The title of the "Where do I start?" row, for the accordion item and for a page's closed section. */
export const WHERE_TO_START_TITLE =
  'Where do I start? Find the right first module for where you are'

/**
 * The router itself (the six statements, then the first module and the crosswalk): no frame of its own.
 * Focus follows the reader: choosing a statement moves focus to the answer's heading, and "Back to
 * all paths" returns it to the statement just chosen.
 */
export const WhereToStartContent: React.FC = () => {
  const navigate = useNavigate()
  const [selected, setSelected] = useState<StartBranch | null>(null)
  const rows = selected ? crosswalkRows(selected.phase) : []
  const answerHeading = useRef<HTMLHeadingElement>(null)
  const choiceButtons = useRef(new Map<string, HTMLButtonElement>())
  const lastChosen = useRef<string | null>(null)

  useEffect(() => {
    if (selected) answerHeading.current?.focus()
    else if (lastChosen.current) choiceButtons.current.get(lastChosen.current)?.focus()
  }, [selected])

  return (
    <div className="flex flex-col gap-3" data-testid="where-to-start">
      {selected === null ? (
        <>
          <p className="type-small text-muted-foreground">
            Pick the statement that best describes your program today:
          </p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {START_BRANCHES.map((b) => (
              <RoleButton
                key={b.id}
                ref={(el: HTMLButtonElement | null) => {
                  if (el) choiceButtons.current.set(b.id, el)
                  else choiceButtons.current.delete(b.id)
                }}
                emphasis="secondary"
                onClick={() => {
                  lastChosen.current = b.id
                  setSelected(b)
                }}
                className="h-auto w-full justify-between gap-2 whitespace-normal py-2 text-left"
              >
                <span>{b.question}</span>
                <ChevronRight size={16} strokeWidth={3} aria-hidden="true" className="shrink-0" />
              </RoleButton>
            ))}
          </div>
        </>
      ) : (
        <div className="flex flex-col gap-3">
          <RoleButton
            emphasis="quiet"
            dense
            onClick={() => setSelected(null)}
            className="self-start"
          >
            ‹ Back to all paths
          </RoleButton>
          <div className="flex flex-col gap-2 rounded-[6px] border border-border bg-card p-3">
            <Heading
              ref={answerHeading}
              tabIndex={-1}
              className="type-body font-semibold focus:outline-none"
            >
              {selected.question}
            </Heading>
            <p className="type-small text-muted-foreground">{selected.rationale}</p>
            <div className="flex flex-wrap items-center gap-2">
              <span className="type-eyebrow">{phaseHeading(selected.phase)}</span>
              <RoleButton emphasis="primary" onClick={() => navigate(selected.to)}>
                {selected.cta}
              </RoleButton>
            </div>
          </div>
          {rows.length > 0 && (
            <div className="rounded-2xl border-2 border-border bg-card p-3">
              <p className="type-small mb-2 font-semibold">This phase in other frameworks</p>
              <dl className="flex flex-col gap-1.5">
                {rows.map((row) => (
                  <div key={row.key} className="grid grid-cols-[7rem_1fr] gap-2 type-small">
                    <dt className="font-semibold text-muted-foreground">{row.label}</dt>
                    <dd>{row.text}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>
      )}
      <p className="type-small text-muted-foreground">{routingSourceNote()}</p>
    </div>
  )
}

export const WhereToStartTree: React.FC<WhereToStartTreeProps> = ({ defaultOpen = false }) => {
  const [openId, setOpenId] = useState<string | null>(defaultOpen ? ITEM_ID : null)
  // A link that asks for the guided view while this page is open opens the card.
  const [seenOpen, setSeenOpen] = useState(defaultOpen)
  if (seenOpen !== defaultOpen) {
    setSeenOpen(defaultOpen)
    if (defaultOpen) setOpenId(ITEM_ID)
  }

  return (
    <AccordionGroup
      title="Where do I start?"
      hideTitle
      openId={openId}
      onOpenChange={setOpenId}
      items={[
        {
          id: ITEM_ID,
          title: WHERE_TO_START_TITLE,
          content: <WhereToStartContent />,
        },
      ]}
    />
  )
}
