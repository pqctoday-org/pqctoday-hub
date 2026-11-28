// SPDX-License-Identifier: AGPL-3.0-only
//
// The single consolidated assist strip — replaces the legacy stack of
// PersonaHint + WhyWeAskHint + info banner. One closed, one-line "Why we ask" toggle (the grammar's
// expander: a row, keyboard reachable, `aria-expanded`), so it costs one line until it is opened.
// (The "Use recommended" smart-default action stays as the step's own in-pane
// escape hatch, which the question pane renders below this strip.)
import React from 'react'
import { Expander } from '@/components/grammar'

interface AssessAssistStripProps {
  why: string
  /** The line that says what the question is for; it sits in the disclosure with the reason. */
  lead?: string
}

export const AssessAssistStrip: React.FC<AssessAssistStripProps> = ({ why, lead }) => (
  <Expander title="Why we ask" compact>
    <div className="flex flex-col gap-1.5">
      {lead && <p className="type-small text-muted-foreground">{lead}</p>}
      <p className="type-small text-muted-foreground">{why}</p>
    </div>
  </Expander>
)
