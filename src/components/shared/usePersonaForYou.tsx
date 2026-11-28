// SPDX-License-Identifier: AGPL-3.0-only
import type { ReactNode } from 'react'
import { PAGE_PERSONA_NOTES } from '@/data/pagePersonaNotes'
import { PERSONAS } from '@/data/learningPersonas'
import { PERSONA_IDS } from '@/data/personaIds'
import { usePersonaStore } from '@/store/usePersonaStore'

/**
 * The persona note as the page header's "For you, <role>: what this means" line (part A): the
 * selected role's sentence, or every role's sentence when none is picked. It stays closed until
 * asked for, so it does not push a page's first prompt below the fold. Undefined for a route
 * with no notes.
 */
export function usePersonaForYou(route: string): { role: string; content: ReactNode } | undefined {
  const selectedPersona = usePersonaStore((s) => s.selectedPersona)
  // eslint-disable-next-line security/detect-object-injection -- route is a literal passed by the page component, not user input
  const notes = PAGE_PERSONA_NOTES[route]
  if (!notes) return undefined
  if (selectedPersona) {
    return {
      // eslint-disable-next-line security/detect-object-injection -- selectedPersona is the typed PersonaId union
      role: PERSONAS[selectedPersona].label,
      // eslint-disable-next-line security/detect-object-injection -- selectedPersona is the typed PersonaId union
      content: <p data-testid="persona-page-note">{notes[selectedPersona]}</p>,
    }
  }
  return {
    role: 'every role',
    content: (
      <dl
        data-testid="persona-page-note"
        className="grid gap-1 sm:grid-cols-[max-content_1fr] sm:gap-x-3"
      >
        {PERSONA_IDS.map((id) => (
          <div key={id} className="contents">
            {/* eslint-disable-next-line security/detect-object-injection -- id comes from the PERSONA_IDS const tuple */}
            <dt className="font-bold text-heading">{PERSONAS[id].label}</dt>
            {/* eslint-disable-next-line security/detect-object-injection -- id comes from the PERSONA_IDS const tuple */}
            <dd className="m-0">{notes[id]}</dd>
          </div>
        ))}
      </dl>
    ),
  }
}
