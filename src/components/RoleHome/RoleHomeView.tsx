// SPDX-License-Identifier: AGPL-3.0-only
/* eslint-disable security/detect-object-injection */
import type { MouseEvent } from 'react'
import type { LucideIcon } from 'lucide-react'
import {
  Briefcase,
  Code,
  Globe,
  ShieldCheck,
  GraduationCap,
  BadgeCheck,
  Server,
  Lightbulb,
  LayoutGrid,
} from 'lucide-react'
import { PERSONAS, type PersonaId, type LearningPersona } from '@/data/learningPersonas'
import { CardGrid, ListPage, PageHeader, RoleButton, type GridCard } from '@/components/grammar'
import { PILOT_HOME } from '@/data/pilotGrammarCopy'
import { usePhoneGutter } from '@/hooks/usePhoneGutter'
import { cn } from '@/lib/utils'

export interface RoleHomeViewProps {
  /** Fires immediately on card click — there is no further wizard step. */
  onSelectPersona: (id: PersonaId) => void
  /** Footer escape hatch — "Show me everything". Caller owns what this actually does
   *  (e.g. `setPersona(null)` + `skipPersonalization()`); this component just reports
   *  the click. */
  onSkip: () => void
  /** Optional Home → World hero bridge action (opens World in Quantum view). */
  onExploreWorld?: () => void
}

const PERSONA_ICONS: Record<LearningPersona['icon'], LucideIcon> = {
  Briefcase,
  Code,
  ShieldCheck,
  GraduationCap,
  BadgeCheck,
  Server,
  Lightbulb,
}

/** Which track-line template a persona's card uses. Every persona shows an
 *  "essentials" summary except researcher, who gets the full-corpus framing
 *  (no funnel) instead — see `trackLine` below. */
type TrackKind = 'essentials' | 'fullCorpus'

interface RoleCopy {
  /** Why-now hook — editorial copy from the approved design, not derived data. */
  urgency: string
  /** First concrete action + time cost. Also editorial copy. */
  firstWin: string
  track: TrackKind
}

/**
 * Per-role front-door copy. The urgency hook and first-win line are literal
 * editorial copy from the approved design — they are not derivable from
 * `PERSONAS`. Module counts / minutes are deliberately NOT hardcoded here:
 * `trackLine()` below reads `essentials.length` / `essentialsMinutes` /
 * `estimatedMinutes` live from `PERSONAS[id]` (src/data/learningPersonas.ts) so
 * this screen can never silently drift from the real learning-path config.
 */
const ROLE_COPY: Record<PersonaId, RoleCopy> = {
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

/** Card render order — matches the approved design layout. */
const ROLE_ORDER: PersonaId[] = [
  'executive',
  'grc',
  'developer',
  'architect',
  'ops',
  'researcher',
  'cert-engineer',
  'curious',
]

/** Live "then X modules / Y min" (or, for researcher, "full corpus" framing) —
 *  always computed from the persona object passed in, never a literal number. */
function trackLine(persona: LearningPersona, track: TrackKind): string {
  if (track === 'fullCorpus') return `full corpus · ${persona.estimatedMinutes} min available`
  return `then ${persona.essentials.length} modules · ${persona.essentialsMinutes} min`
}

/** The cards of every role, with "Show me everything" last when the page offers it. One list for the first-visit chooser and the board's Switch role section. */
export function RoleCardGrid({
  title,
  hideTitle,
  aside,
  detailed,
  onSelect,
  onSkip,
}: {
  title: string
  hideTitle?: boolean
  aside?: string
  /** Adds each role's why-now line, first win and track line (the chooser); the board's list shows the subtitle only. */
  detailed?: boolean
  onSelect: (id: PersonaId) => void
  /** Offered as one more card ("Show me everything"). */
  onSkip?: () => void
}) {
  const cards: GridCard[] = ROLE_ORDER.map((id) => {
    const persona = PERSONAS[id]
    const copy = ROLE_COPY[id]
    const Icon = PERSONA_ICONS[persona.icon]
    return {
      id,
      title: persona.label,
      icon: <Icon size={18} />,
      body: detailed ? (
        <>
          <p className="type-small text-muted-foreground">{persona.subtitle}</p>
          <p className="mt-1.5">{copy.urgency}</p>
          <p className="type-small mt-2 font-bold text-accent-legible">{copy.firstWin}</p>
          <p className="type-small text-muted-foreground">{trackLine(persona, copy.track)}</p>
        </>
      ) : (
        <p className="type-small text-muted-foreground">{persona.subtitle}</p>
      ),
      action: {
        label: 'Use this role',
        ariaLabel: `${persona.label} — ${persona.subtitle}`,
        onClick: () => onSelect(id),
      },
    }
  })
  if (onSkip) {
    cards.push(
      {
        id: 'explore-world',
        title: 'Explore PQC World',
        icon: <Globe size={18} />,
        body: (
          <>
            <p className="type-small text-muted-foreground">Interactive Globe &amp; City</p>
            <p className="mt-2">
              See where cryptography sits across global infrastructure and industry buildings — no
              role required.
            </p>
            <p className="type-small mt-3 text-muted-foreground">
              Visual landscape linked to Hub standards, threats and products
            </p>
          </>
        ),
        action: {
          label: 'Explore World',
          ariaLabel: 'Explore PQC World — interactive globe and city map',
          href: '/world',
        },
      },
      {
        id: 'everything',
        title: 'Show me everything',
        icon: <LayoutGrid size={18} />,
        body: (
          <>
            <p className="type-small text-muted-foreground">No filtering</p>
            <p className="mt-2">
              Not sure which fits, or don&apos;t want to commit? See the full catalog, unfiltered.
            </p>
            <p className="type-small mt-3 text-muted-foreground">
              You can pick a role later from any page
            </p>
          </>
        ),
        action: { label: 'Show me everything', ariaLabel: 'Show me everything', onClick: onSkip },
      }
    )
  }
  const handleCardSurfaceClick = (e: MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null
    if (!target || target.closest('button, a')) return
    if (window.getSelection()?.toString()) return
    const card = target.closest('li')
    const action = card?.querySelector<HTMLElement>('button:not(:disabled), a[href]')
    action?.click()
  }

  return (
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- delegates pointer clicks on card chrome to the single accessible button/link inside each <li>; keyboard focus and activation stay on the native button/link
    <div
      onClick={handleCardSurfaceClick}
      className={cn(
        '[&_li]:relative [&_li]:cursor-pointer [&_li]:py-2.5 [&_li]:transition-colors [&_li:hover]:bg-accent/5',
        "[&_li_a]:after:absolute [&_li_a]:after:inset-0 [&_li_a]:after:content-['']",
        "[&_li_button]:after:absolute [&_li_button]:after:inset-0 [&_li_button]:after:content-['']",
        detailed && 'xl:[&_ul]:grid-cols-4 [&_ul]:gap-2.5'
      )}
    >
      <CardGrid title={title} hideTitle={hideTitle} aside={aside} cards={cards} />
    </div>
  )
}

/**
 * Role Home: the pre-personalization front door, a "Who's asking?" screen. Pick a role and commit
 * immediately (region and industry default from that persona's `PERSONA_TIMELINE_REGION` and
 * `PERSONA_THREATS_DEFAULT_INDUSTRIES` and stay editable later from the top bar), or skip.
 *
 * Self-contained: the caller decides where this renders and what `onSelectPersona` / `onSkip` do.
 */
export const RoleHomeView = ({ onSelectPersona, onSkip, onExploreWorld }: RoleHomeViewProps) => {
  const phoneGutter = usePhoneGutter()
  return (
    <section
      aria-labelledby="role-home-heading"
      className={cn(phoneGutter, '[&_[data-page-part="A"]]:gap-1.5 [&>div]:gap-4')}
    >
      <ListPage
        header={
          <PageHeader
            eyebrow="Post-quantum cryptography, explained and provable"
            title="Who's asking?"
            titleClassName="page-title"
            decision={PILOT_HOME.decision}
            takeaway={PILOT_HOME.takeaway}
            count={{ value: ROLE_ORDER.length, unit: 'roles' }}
            headingId="role-home-heading"
            actions={
              onExploreWorld ? (
                <RoleButton emphasis="secondary" type="button" onClick={onExploreWorld}>
                  <Globe className="h-4 w-4" aria-hidden />
                  Explore the World (Quantum view)
                </RoleButton>
              ) : undefined
            }
          />
        }
        main={
          <RoleCardGrid
            title="Roles"
            hideTitle
            detailed
            onSelect={onSelectPersona}
            onSkip={onSkip}
          />
        }
      />
    </section>
  )
}
