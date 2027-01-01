// SPDX-License-Identifier: AGPL-3.0-only
// The first-visit card: what the World is for, what its three modes mean, and two ways to start.
import { useEffect, useRef } from 'react'
import { Footprints } from 'lucide-react'
import { RoleButton } from '@/components/grammar'
import { useOverlayEscape } from '@/hooks/useOverlayEscape'
import { WORLD_INTRO_TITLE } from './useWorldIntro'
import { WORLD_BREAK_MODES, type WorldLevel } from './useWorldParams'
import { READING_CARD, readingCardArea } from './worldCardLayout'
import type { BreakMode } from './worldCrypto'

const MODE_MEANING: Record<BreakMode, string> = {
  normal: 'the cryptography holds and each service works as intended.',
  quantum:
    'what a large enough quantum computer could read, even in traffic recorded years earlier, or forge where a service relies on classical public-key cryptography.',
  ai: 'how attackers use AI to succeed without breaking the mathematics of cryptography.',
}

interface IntroProps {
  /** The view the visitor is on: the Globe has places to pick, the City has buildings. */
  level?: WorldLevel
  onSelect: () => void
  onTour: () => void
  /** The phone lists the Globe's places instead of drawing them on a map. */
  phone?: boolean
}

function IntroBody({ level = 'city', onSelect, onTour, phone = false }: IntroProps) {
  const globe = level === 'globe'
  return (
    <>
      <p className="mt-1 text-foreground">
        {globe && phone
          ? 'The Globe lists real places that digital life depends on, such as data centers, payment systems and undersea cables. Pick a place to see what cryptography protects at that kind of place, or choose a country: beside its flag you see its post-quantum work. The City shows the same cryptography in daily life. On a tablet or computer, the Globe is a map you can turn.'
          : globe
            ? 'The Globe shows real places that digital life depends on, such as data centers, payment systems and undersea cables. Select a marker to see what cryptography protects at that kind of place, or a flag to see that country’s post-quantum work. The City shows the same cryptography in daily life.'
            : 'The City shows how cryptography protects daily life. The Globe shows real infrastructure sites the world runs on.'}
      </p>
      <h3 className="type-eyebrow mb-1 mt-3">Three ways to look at it</h3>
      <ul className="grid gap-1 text-fg2">
        {WORLD_BREAK_MODES.map((m) => (
          <li key={m.id}>
            <span className="font-semibold text-foreground">{m.label}:</span> {MODE_MEANING[m.id]}
          </li>
        ))}
      </ul>
      <div className="mt-3 flex flex-wrap gap-2">
        <RoleButton emphasis="primary" type="button" onClick={onSelect}>
          {globe ? 'Show me an example place' : 'Select a building'}
        </RoleButton>
        <RoleButton emphasis="secondary" type="button" className="gap-2" onClick={onTour}>
          <Footprints className="h-4 w-4" aria-hidden /> {globe ? 'Tour the City' : 'Take the tour'}
        </RoleButton>
      </div>
    </>
  )
}

/** The phone's version, inside a bottom sheet that brings its own title, focus and Escape. */
export function WorldIntroSheetBody(props: IntroProps) {
  return (
    <div className="text-sm">
      <IntroBody {...props} phone />
    </div>
  )
}

/** The desktop card: a reading panel, not a modal. It takes focus and closes on Escape. */
export function WorldIntroCard({
  panelOpen,
  onClose,
  ...body
}: IntroProps & {
  panelOpen: boolean
  onClose: () => void
}) {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => ref.current?.focus({ preventScroll: true }), [])
  useOverlayEscape(true, onClose, { rootRef: ref })
  return (
    <div className={readingCardArea(panelOpen)}>
      <aside
        ref={ref}
        tabIndex={-1}
        aria-labelledby="world-intro-title"
        className={READING_CARD}
        data-world-intro
      >
        <h2 id="world-intro-title" className="type-section-title">
          {WORLD_INTRO_TITLE}
        </h2>
        <IntroBody {...body} />
      </aside>
    </div>
  )
}
