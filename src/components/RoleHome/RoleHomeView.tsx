// SPDX-License-Identifier: AGPL-3.0-only
/* eslint-disable security/detect-object-injection */
import { useState, type KeyboardEvent } from 'react'
import { Link, useInRouterContext } from 'react-router'
import { PERSONAS, type PersonaId, type LearningPersona } from '@/data/learningPersonas'
import { RoleButton, roleButtonClass } from '@/components/grammar'
import { RoleOpticGraphic } from '@/components/Landing/RoleOpticGraphic'
import { PILOT_HOME } from '@/data/pilotGrammarCopy'
import { usePhoneGutter } from '@/hooks/usePhoneGutter'
import { cn } from '@/lib/utils'

export interface RoleHomeViewProps {
  /** Fires ONLY when the visitor explicitly confirms "Use this role". */
  onSelectPersona: (id: PersonaId) => void
  /** Footer escape hatch — "Show me everything". */
  onSkip: () => void
  /** Optional Home → World hero bridge action (opens World in Quantum view). */
  onExploreWorld?: () => void
}

type TrackKind = 'essentials' | 'fullCorpus'

interface RoleCopy {
  urgency: string
  firstWin: string
  track: TrackKind
}

export const ROLE_COPY: Record<PersonaId, RoleCopy> = {
  executive: {
    urgency: 'Boards are asking. You need a defensible position before the next audit cycle.',
    firstWin: 'First win — answer the board · 11 min',
    track: 'essentials',
  },
  grc: {
    urgency:
      "Auditors want evidence, not intentions. Know what you can already prove — and what you can't yet.",
    firstWin: 'First win — trace one obligation to its source · 10 min',
    track: 'essentials',
  },
  developer: {
    urgency: 'OpenSSL, BoringSSL and JOSE already ship PQC. Find what fits your stack.',
    firstWin: 'First win — hybrid ML-KEM + X25519 key exchange · 5 min',
    track: 'essentials',
  },
  architect: {
    urgency: 'Hybrid certs and key growth reshape every PKI. Map the redesign first.',
    firstWin: 'First win — flip a policy, watch it rekey · 15 min',
    track: 'essentials',
  },
  ops: {
    urgency: 'Certs rotate slower, keys get bigger, HSMs get pickier. Plan the cutover.',
    firstWin: 'First win — size your HSM fleet · 10 min',
    track: 'essentials',
  },
  'cert-engineer': {
    urgency:
      'A certificate covers one module, one boundary, one algorithm list. Know exactly what yours will prove.',
    firstWin: 'First win — run the validation tests',
    track: 'essentials',
  },
  researcher: {
    urgency: 'FIPS 203/204/205 are out. Trace it end to end.',
    firstWin: 'No funnel — open the evidence workspace',
    track: 'fullCorpus',
  },
  curious: {
    urgency:
      'No publicly known quantum computer can break today’s encryption. What runs underneath the padlock is changing anyway.',
    firstWin: 'First win — see what breaks · 6 min',
    track: 'essentials',
  },
}

export const ROLE_ORDER: PersonaId[] = [
  'executive',
  'grc',
  'developer',
  'architect',
  'ops',
  'researcher',
  'cert-engineer',
  'curious',
]

export function trackLine(persona: LearningPersona, track: TrackKind): string {
  if (track === 'fullCorpus') return `full corpus · ${persona.estimatedMinutes} min available`
  return `then ${persona.essentials.length} modules · ${persona.essentialsMinutes} min`
}

/** Swiss 1 px-ruled role list reused inside the returning homepage's Switch role disclosure. */
export function RoleCardGrid({
  title,
  hideTitle,
  onSelect,
  onSkip,
}: {
  title: string
  hideTitle?: boolean
  aside?: string
  detailed?: boolean
  onSelect: (id: PersonaId) => void
  onSkip?: () => void
}) {
  return (
    <section aria-label={title}>
      {!hideTitle && <h3 className="type-block-title mb-2">{title}</h3>}
      <ul className="flex flex-col border-t border-border">
        {ROLE_ORDER.map((id) => {
          const persona = PERSONAS[id]
          return (
            <li
              key={id}
              className="flex flex-wrap items-center justify-between gap-3 border-b border-border py-2.5"
            >
              <div className="min-w-0">
                <p className="text-sm font-semibold text-foreground">{persona.label}</p>
                <p className="type-small text-muted-foreground">{persona.subtitle}</p>
              </div>
              <RoleButton
                emphasis="secondary"
                dense
                aria-label={`${persona.label} — ${persona.subtitle}`}
                onClick={() => onSelect(id)}
              >
                Use this role →
              </RoleButton>
            </li>
          )
        })}
        {onSkip && (
          <li className="flex flex-wrap items-center justify-between gap-3 border-b border-border py-2.5">
            <div>
              <p className="text-sm font-semibold text-foreground">Show me everything</p>
              <p className="type-small text-muted-foreground">See the full catalog, unfiltered.</p>
            </div>
            <RoleButton emphasis="quiet" dense onClick={onSkip}>
              Show me everything →
            </RoleButton>
          </li>
        )}
      </ul>
    </section>
  )
}

/**
 * First-visit "Who's asking?" front door (Interference v4.0):
 * Browse-before-committing 8-role list on the left and live preview with optical diagram
 * on the right. Hover, focus or arrow keys update the preview without mutating stored persona;
 * only clicking/activating "Use this role →" commits.
 */
export const RoleHomeView = ({ onSelectPersona, onSkip, onExploreWorld }: RoleHomeViewProps) => {
  const phoneGutter = usePhoneGutter()
  const inRouter = useInRouterContext()
  // Neutral prompt until a visitor explores a role (Interference v4.0 §"First visit").
  const [previewId, setPreviewId] = useState<PersonaId | null>(null)

  const handleRowKeyDown = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      const next = ROLE_ORDER[(index + 1) % ROLE_ORDER.length]
      setPreviewId(next)
      document.getElementById(`role-preview-trigger-${next}`)?.focus()
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      const prev = ROLE_ORDER[(index - 1 + ROLE_ORDER.length) % ROLE_ORDER.length]
      setPreviewId(prev)
      document.getElementById(`role-preview-trigger-${prev}`)?.focus()
    }
  }

  const activePersona = previewId ? PERSONAS[previewId] : null
  const activeCopy = previewId ? ROLE_COPY[previewId] : null

  return (
    <section
      aria-labelledby="role-home-heading"
      className={cn(phoneGutter, 'mx-auto w-full max-w-5xl py-2 md:py-4')}
    >
      {/* Top eyebrow + World quantum bridge */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="type-eyebrow">Post-quantum cryptography, explained and provable</p>
        {onExploreWorld && (
          // eslint-disable-next-line no-restricted-syntax -- inline editorial text action without padded button box
          <button
            type="button"
            onClick={onExploreWorld}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary-legible transition-colors hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
          >
            <span>Explore the World (Quantum view)</span>
            <span aria-hidden="true">→</span>
          </button>
        )}
      </div>

      {/* 56 / 36 px Editorial Italic Hero Question */}
      <h1 id="role-home-heading" className="type-editorial-hero mt-2 text-foreground">
        Who&apos;s asking?
      </h1>

      <p data-page-part="decision" className="mt-3 type-body font-bold text-foreground">
        {PILOT_HOME.decision}
      </p>
      <p data-page-part="takeaway" className="mt-1 text-sm text-muted-foreground">
        {PILOT_HOME.takeaway}
      </p>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
        Data encrypted with RSA or ECC today can be intercepted now and decrypted later once a
        cryptographically relevant quantum computer arrives. Start with the 15-minute PQC 101
        lesson, explore what breaks in PQC World, or preview the workspace tailored to your role.
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-2.5">
        {inRouter ? (
          <Link to="/learn/pqc-101" className={roleButtonClass('primary')}>
            Start PQC 101 (15 min) →
          </Link>
        ) : (
          <a href="/learn/pqc-101" className={roleButtonClass('primary')}>
            Start PQC 101 (15 min) →
          </a>
        )}
        {onExploreWorld ? (
          <RoleButton emphasis="secondary" onClick={onExploreWorld}>
            See What Breaks in PQC World
          </RoleButton>
        ) : inRouter ? (
          <Link to="/world?mode=quantum" className={roleButtonClass('secondary')}>
            See What Breaks in PQC World
          </Link>
        ) : (
          <a href="/world?mode=quantum" className={roleButtonClass('secondary')}>
            See What Breaks in PQC World
          </a>
        )}
      </div>

      {/* Two-column browse-before-committing split */}
      <div className="mt-7 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:items-start">
        <div>
          <p className="type-eyebrow mb-2">{ROLE_ORDER.length} roles</p>
          <ul className="flex flex-col border-t border-border" aria-label="Roles">
            {ROLE_ORDER.map((id, index) => {
              const persona = PERSONAS[id]
              const copy = ROLE_COPY[id]
              const isSelectedPreview = previewId === id
              return (
                <li key={id} className="border-b border-border" data-role-row={id}>
                  <div
                    className={cn(
                      'flex items-center gap-2 transition-colors duration-120',
                      isSelectedPreview
                        ? 'border-l-[3px] border-l-primary bg-highlight'
                        : 'border-l-[3px] border-l-transparent hover:bg-muted/50'
                    )}
                  >
                    {/* eslint-disable-next-line no-restricted-syntax -- full-width 1px-ruled role row with 3px left accent */}
                    <button
                      id={`role-preview-trigger-${id}`}
                      type="button"
                      aria-label={persona.label}
                      aria-expanded={isSelectedPreview}
                      aria-controls="role-home-preview-pane"
                      onClick={() => setPreviewId(id)}
                      onKeyDown={(e) => handleRowKeyDown(e, index)}
                      className={cn(
                        'flex min-h-[52px] min-w-0 flex-1 items-center justify-between gap-3 px-3 py-2.5 text-left type-body focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid',
                        isSelectedPreview
                          ? 'font-bold text-primary-legible'
                          : 'font-normal text-foreground'
                      )}
                    >
                      <span className="min-w-0">
                        <span className="block truncate">{persona.label}</span>
                        <span className="block truncate text-xs font-normal text-muted-foreground">
                          {persona.subtitle}
                        </span>
                      </span>
                      {!isSelectedPreview && (
                        <span
                          aria-hidden="true"
                          className="shrink-0 text-base leading-none text-muted-foreground"
                        >
                          ›
                        </span>
                      )}
                    </button>
                    {isSelectedPreview && (
                      <div className="hidden pr-3 lg:block">
                        <RoleButton
                          emphasis="primary"
                          dense
                          onClick={() => onSelectPersona(id)}
                          aria-label={`Use this role — ${persona.label}`}
                        >
                          Use this role →
                        </RoleButton>
                      </div>
                    )}
                  </div>

                  {/* Inline expansion on touch / sub-lg viewports */}
                  {isSelectedPreview && (
                    <div className="bg-muted/55 px-4 pb-4 pt-3 lg:hidden">
                      <RoleOpticGraphic
                        personaId={id}
                        className="mb-3 rounded-[4px] bg-card px-3 py-2"
                      />
                      <p className="type-small text-muted-foreground">{persona.subtitle}</p>
                      <p className="mt-2 text-sm text-foreground">{copy.urgency}</p>
                      <div className="my-3 border-t border-border" />
                      <p className="text-xs font-bold text-foreground">{copy.firstWin}</p>
                      <p className="mt-0.5 font-mono text-xs text-muted-foreground">
                        {trackLine(persona, copy.track)}
                      </p>
                      <div className="mt-3">
                        <RoleButton
                          emphasis="primary"
                          onClick={() => onSelectPersona(id)}
                          aria-label={`Use this role — ${persona.label}`}
                        >
                          Use this role →
                        </RoleButton>
                      </div>
                    </div>
                  )}
                </li>
              )
            })}
          </ul>
        </div>

        {/* Desktop live preview pane */}
        <div
          id="role-home-preview-pane"
          aria-live="polite"
          className="hidden lg:flex lg:flex-col rounded-[6px] border border-border bg-muted/45 p-6"
        >
          {activePersona && activeCopy && previewId ? (
            <>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="type-section-title text-foreground">{activePersona.label}</h2>
                  <p className="mt-0.5 text-sm text-muted-foreground">{activePersona.subtitle}</p>
                </div>
                <RoleButton
                  emphasis="primary"
                  onClick={() => onSelectPersona(previewId)}
                  aria-label={`Use this role — ${activePersona.label}`}
                >
                  Use this role →
                </RoleButton>
              </div>
              <RoleOpticGraphic
                personaId={previewId}
                className="mt-4 rounded-[4px] bg-card px-4 py-3"
              />
              <p className="mt-4 type-body leading-relaxed text-foreground">{activeCopy.urgency}</p>
              <div className="my-4 border-t border-border" />
              <p className="text-sm font-bold text-foreground">{activeCopy.firstWin}</p>
              <p className="mt-1 font-mono text-xs text-muted-foreground">
                {trackLine(activePersona, activeCopy.track)}
              </p>
            </>
          ) : (
            <div className="flex min-h-[340px] flex-col justify-between">
              <div className="rounded-[4px] bg-card px-4 py-5">
                <RoleOpticGraphic personaId="curious" />
              </div>
              <div className="mt-6">
                <p className="type-eyebrow">Browse before committing</p>
                <h2 className="mt-1.5 type-section-title text-foreground">
                  Preview any role on the left
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  Click any of the eight roles on the left to inspect its starting win, recommended
                  modules and focus. Your selection stays locked while you read — click{' '}
                  <strong className="font-semibold text-foreground">Use this role →</strong> when
                  ready.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom escape doors: Explore PQC World + Show me everything */}
      <div className="mt-8 grid grid-cols-1 gap-6 border-t border-border pt-4 sm:grid-cols-2">
        <div>
          {inRouter ? (
            <Link
              to="/world"
              aria-label="Explore PQC World — interactive globe and city map"
              className="inline-flex items-center gap-2 type-body font-bold text-primary-legible hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
            >
              <span>Explore PQC World</span>
              <span aria-hidden="true">→</span>
            </Link>
          ) : (
            <a
              href="/world"
              aria-label="Explore PQC World — interactive globe and city map"
              className="inline-flex items-center gap-2 type-body font-bold text-primary-legible hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
            >
              <span>Explore PQC World</span>
              <span aria-hidden="true">→</span>
            </a>
          )}
          <p className="mt-0.5 type-small text-muted-foreground">Interactive Globe &amp; City</p>
        </div>

        <div>
          {/* eslint-disable-next-line no-restricted-syntax -- inline editorial escape link matching Explore PQC World Link */}
          <button
            type="button"
            onClick={onSkip}
            aria-label="Show me everything"
            className="inline-flex items-center gap-2 type-body font-bold text-primary-legible hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
          >
            <span>Show me everything</span>
            <span aria-hidden="true">→</span>
          </button>
          <p className="mt-0.5 type-small text-muted-foreground">
            See the full catalog, unfiltered.
          </p>
        </div>
      </div>
    </section>
  )
}
