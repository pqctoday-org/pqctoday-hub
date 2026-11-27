// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Round 9, wave 2 (2026-09-19) — "For your role" on a module or tool, from
 * `src/data/personaBlocks.ts`. With a persona set, that persona's paragraph
 * (nothing if the item does not claim it); with none, every claimed persona's
 * paragraph as a definition list. Renders nothing for an item with no blocks.
 */
import { personaBlocksFor } from '@/data/personaBlocks'
import { PERSONAS } from '@/data/learningPersonas'
import { PERSONA_IDS } from '@/data/personaIds'
import { usePersonaStore } from '@/store/usePersonaStore'
import { cn } from '@/lib/utils'
import { LinkedText } from '@/components/ui/LinkedText'

interface PersonaBlockProps {
  route: string
  className?: string
  /** Only the text, with no box and no "For your role" label: for a page header's "For you" line, which names the role itself. */
  bare?: boolean
}

export function PersonaBlock({ route, className, bare }: PersonaBlockProps) {
  const selectedPersona = usePersonaStore((s) => s.selectedPersona)
  const blocks = personaBlocksFor(route)
  if (!blocks) return null
  // eslint-disable-next-line security/detect-object-injection -- PersonaId from the typed union
  const listed = PERSONA_IDS.filter((p) => blocks[p])
  if (listed.length === 0) return null
  const box = cn('glass-panel p-4', className)
  if (selectedPersona) {
    // eslint-disable-next-line security/detect-object-injection -- PersonaId from the typed union
    const text = blocks[selectedPersona]
    if (!text) return null
    if (bare)
      return (
        <p data-testid="persona-block" className={className}>
          <LinkedText>{text}</LinkedText>
        </p>
      )
    return (
      <section aria-label="For your role" data-testid="persona-block" className={box}>
        <p className="text-sm leading-relaxed text-muted-foreground">
          <span className="font-bold text-heading">For your role:</span>{' '}
          <LinkedText>{text}</LinkedText>
        </p>
      </section>
    )
  }
  if (bare)
    return (
      <dl
        data-testid="persona-block"
        className={cn('grid gap-1 sm:grid-cols-[max-content_1fr] sm:gap-x-3', className)}
      >
        {listed.map((id) => (
          <div key={id} className="contents">
            {/* eslint-disable-next-line security/detect-object-injection -- id from PERSONA_IDS */}
            <dt className="font-bold text-heading">{PERSONAS[id].label}</dt>
            <dd className="m-0">
              {/* eslint-disable-next-line security/detect-object-injection -- id from PERSONA_IDS */}
              <LinkedText>{blocks[id] ?? ''}</LinkedText>
            </dd>
          </div>
        ))}
      </dl>
    )
  return (
    <section aria-label="For your role" data-testid="persona-block" className={box}>
      <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-heading">
        For your role
      </p>
      <dl className="mt-1.5 grid gap-1 text-sm leading-relaxed text-muted-foreground sm:grid-cols-[max-content_1fr] sm:gap-x-3">
        {listed.map((id) => (
          <div key={id} className="contents">
            {/* eslint-disable-next-line security/detect-object-injection -- id from PERSONA_IDS */}
            <dt className="font-bold text-heading">{PERSONAS[id].label}</dt>
            <dd className="m-0">
              {/* eslint-disable-next-line security/detect-object-injection -- id from PERSONA_IDS */}
              <LinkedText>{blocks[id] ?? ''}</LinkedText>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
