// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The ways in to the Algorithms page. A reader with a role gets that role's one entry (two for an EU
 * executive) as a line of the header's For-you note; a reader with no role gets the five questions as
 * the closed section "What are you trying to do?" (cards, each going to its tab). The wording of every
 * entry stays in `algorithmEntryIntents`.
 */
import { useEffect, useState } from 'react'
import { CardGrid } from '@/components/grammar'
import type { PersonaId } from '@/data/learningPersonas'
import type { Region } from '@/store/usePersonaStore'
import {
  INTENTS,
  PERSONA_INTENTS,
  EU_EXECUTIVE_INTENTS,
  type Intent,
} from '@/data/algorithmEntryIntents'

const DISMISS_KEY = 'algorithms-entry-strip-dismissed'

/** Whether the five questions were used this session (they then stay out of the way). */
export function useEntryDismissed(): [boolean, () => void] {
  const [dismissed, setDismissed] = useState(() => {
    try {
      return sessionStorage.getItem(DISMISS_KEY) === '1'
    } catch {
      return false
    }
  })
  useEffect(() => {
    if (!dismissed) return
    try {
      sessionStorage.setItem(DISMISS_KEY, '1')
    } catch {
      // sessionStorage unavailable: the section simply shows again next visit
    }
  }, [dismissed])
  return [dismissed, () => setDismissed(true)]
}

/**
 * The role's own entries. EU: BSI and ANSSI diverge (see the comment above EU_EXECUTIVE_INTENTS), so
 * the executive gets both, distinctly labeled, instead of one line that would blur the disagreement.
 */
export function personaEntryIntents(persona: PersonaId | null, region: Region | null): Intent[] {
  if (persona === 'executive' && region === 'eu') return EU_EXECUTIVE_INTENTS
  const own = persona ? PERSONA_INTENTS[persona] : undefined
  return own ? [own] : []
}

/** The five questions as cards. */
export function AlgorithmEntryDoors({
  onApply,
}: {
  onApply: (params: Record<string, string | null>) => void
}) {
  return (
    <CardGrid
      title="What are you trying to do?"
      hideTitle
      cards={INTENTS.map((intent) => ({
        id: intent.label,
        icon: intent.icon,
        title: intent.label,
        body: intent.description,
        action: { label: 'Go', onClick: () => onApply(intent.params), ariaLabel: intent.label },
      }))}
    />
  )
}
