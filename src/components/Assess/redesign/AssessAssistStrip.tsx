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
}

export const AssessAssistStrip: React.FC<AssessAssistStripProps> = ({ why }) => (
  <Expander title="Why we ask">
    <p className="type-small text-muted-foreground">{why}</p>
  </Expander>
)
