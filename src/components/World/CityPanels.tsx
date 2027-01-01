// SPDX-License-Identifier: AGPL-3.0-only
// The city's cards and controls, drawn in the Hub's shared Storybook Blue grammar: hover card,
// building panel, use-case card, picture-story viewer, the critical-threats tour card, the legend
// and the first-time explainer of the two quantum attack types.
import {
  Fragment,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import {
  CHIP_FAMILIES,
  Chip,
  ChoiceChips,
  Expander,
  FacetPill,
  ImageLightbox,
  LearningFrame,
  RoleButton,
  TagChip,
} from '@/components/grammar'
import { AskAssistantButton } from '@/components/ui/AskAssistantButton'
import { ShareButton } from '@/components/ui/ShareButton'
import { useCityProgressStore } from '@/store/useCityProgressStore'
import { usePersonaStore } from '@/store/usePersonaStore'
import { Link, useSearchParams } from 'react-router'
import {
  ArrowUpRight,
  Bot,
  Bug,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleDashed,
  Eye,
  Footprints,
  Globe,
  Images,
  KeyRound,
  List,
  Maximize2,
  Network,
  PenLine,
  ShieldCheck,
  ShieldHalf,
  ShieldX,
  UserRound,
  X,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { threatMatchesClass } from '@/components/Threats/threatClassification'
import { stageOf, type LandscapeStage } from '@/components/Algorithms/landscapeStage'
import { aiAttacksHref } from '@/components/Threats/threatsUrlParams'
import {
  AI_ATTACK_RECORDS,
  aiAttacksForStory,
  loadAiAttackRecords,
  reportedCaseForStory,
} from '@/data/aiAttackRecords'
import type { IndustryUseCase } from '@/data/industryLandscapeData'
import { THREAT_RECORD_TYPE_LABELS, getThreatRecordType } from '@/data/threatRecordTypes'
import { canonicalThreatIndustry } from '@/data/threatRowRules'
import { threatsData, type ThreatData } from '@/data/threatsData'
import { migrationPaths, replacementText } from '@/data/migrationPath'
import type { BreakMode } from './CityView'
import {
  ALL_BUILDINGS,
  CITY_GROUPS,
  GROUP_SWATCH,
  type CityBuilding,
  type CityGroup,
} from './cityBuildings'
import { CityText } from './CityText'
import { serviceName, servicePlain } from './cityServiceWords'
import { algorithmInWords, algorithmShort, constructionInWords, protocolInWords } from './cityWords'
import { CITY_ROOMS, type AttackerGain, type CityRoom } from './cityRooms'
import { logWorldRoomOpened } from '@/utils/analytics'
import { placePicture, roomPicture } from './cityPlaces'
import {
  ATTACK_KIND_TEXT,
  isAttack,
  threatsUrl,
  useCaseThreats,
  type BuildingThreats,
  type IndustryThreats,
} from './cityThreats'
import { CITY_LIGHTS, type CityLight } from './cityLight'
import { PALETTE } from './cityPalette'
import type { CityLink } from './cityLinks'
import type { WorldSearchEntry } from './worldSearch'
import { READING_CARD, STORY_PANEL, readingArea, type SidePanel } from './worldCardLayout'
import { QuantumLevels } from './QuantumLevels'
import { useReadingPanel } from './useReadingPanel'
import { threatIdsForStory } from './threatWorldTargets'
import { worldStoryHref } from './worldHref'
import { publisherInWords, storyRecord, type NamedRecord } from './cityRecords'
import { sourcesOfStory } from './cityStorySources'
import { BuildingQuestionCount, CityProgressLine, StoryCheck } from './CityProgressParts'
import { questionForStory } from './cityStoryQuestions'
import { StoryStepContext, stepFromAddress } from './storyStep'
import {
  STORY_BASIS_HINT,
  STORY_BASIS_LABEL,
  STORY_IMAGE_DIR,
  STORY_KIND_HINT,
  STORY_KIND_LABEL,
  openingStep,
  type CityStory,
  type CityStoryStep,
  type CitedSource,
  type StoryPhase,
} from './cityStories'
import {
  THREAT_STORY,
  WHY_NO_STORY,
  relatedStory,
  storyBuilding,
  storyById,
  untoldThreats,
  type TourStop,
  type UntouredAttack,
} from './cityTour'
import { publishedTitle, tourSentence, tourTitle } from './cityTourText'
import { CityLinkKey } from './CityLinkKey'
import { CitySearch } from './CitySearch'
import { BUILDING_PURPOSE } from './cityPurpose'
import {
  AI_STORY_BASES,
  AI_STORY_BASIS_LABEL,
  aiStoriesInWords,
  aiStoriesOf,
  aiStoryBasis,
} from './cityAiStories'
import { ALGORITHM_EXPLANATIONS } from '@/data/algorithmExplanations'
import {
  COUNT_IS_UPPER_LIMIT,
  HOW_THE_FIX_STOPS_IT,
  WHAT_STILL_HOLDS,
  WHY_IT_BREAKS,
  classifyUseCaseCrypto,
  classifyUseCaseSubjectKind,
  serviceCounts,
  serviceCountsInWords,
  type QuantumFocus,
} from './worldCrypto'
import { quantumFocusLevel } from './quantumFocusLevels'
import { PERSONAS } from '@/data/learningPersonas'
import { isPersonaId } from '@/data/personaIds'
import { getCrqcForecast } from '@/components/PKILearning/modules/QuantumThreats/data/quantumConstants'
import {
  AI_LESSONS,
  QUANTUM_LESSON,
  buildingAiReferences,
  buildingAdvice,
  certificationChangeInWords,
  certificationLevelInWords,
  learnLink,
  learningFrameForBuilding,
  learningFrameForUseCase,
  namedScheme,
  nextSteps,
  paramHref,
  protocolHref,
  roleNextStep,
  type NextLink,
} from './worldNext'

const eyebrow = 'type-eyebrow mb-1'

const THREAT_TITLE = new Map(threatsData.map((t) => [t.threatId, publishedTitle(t)]))
const THREAT_ID_SET = new Set(THREAT_TITLE.keys())

/** What an illustrated scene is, for the first time a visitor meets one. */
const ILLUSTRATION_HINT =
  'A drawn scene of how this could happen. It is not a measurement or a record of one event.'

/** Marks a drawn scene. The words beside it say what that means, not only its tooltip. */
function IllustrationTag() {
  return (
    <span title={ILLUSTRATION_HINT}>
      <TagChip>Illustration</TagChip>
    </span>
  )
}

function GroupChip({ group }: { group: CityGroup }) {
  const g = CITY_GROUPS.find((x) => x.id === group)!
  return (
    <TagChip>
      <span
        className={`mr-1 inline-block h-2 w-2 rounded-full border border-border ${GROUP_SWATCH[group]}`}
        aria-hidden
      />
      {g.label}
    </TagChip>
  )
}

function SeverityBadge({ criticality }: { criticality: string }) {
  if (Object.hasOwn(CHIP_FAMILIES.severity, criticality)) {
    return <Chip family="severity" word={criticality as keyof (typeof CHIP_FAMILIES)['severity']} />
  }
  return <TagChip>{criticality}</TagChip>
}

function AttackKinds({ decryptLater, forgeLater }: { decryptLater: boolean; forgeLater: boolean }) {
  return (
    <span className="inline-flex flex-wrap gap-1">
      {decryptLater && (
        <TagChip>
          <Eye className="mr-1 inline h-3 w-3" aria-hidden /> {ATTACK_KIND_TEXT.decryptLater.label}
        </TagChip>
      )}
      {forgeLater && (
        <TagChip>
          <PenLine className="mr-1 inline h-3 w-3" aria-hidden />{' '}
          {ATTACK_KIND_TEXT.forgeLater.label}
        </TagChip>
      )}
    </span>
  )
}

function ThreatStatusLine({ bt }: { bt: BuildingThreats }) {
  if (bt.status === 'none')
    return (
      <p className="mt-1.5">
        <TagChip>No threat record published yet</TagChip>
      </p>
    )
  if (bt.status === 'no-attack')
    return (
      <p className="mt-1.5">
        <TagChip>Guidance published · no attack scenario yet</TagChip>
      </p>
    )
  return (
    <div className="mt-1.5 space-y-1">
      <p className="text-sm font-semibold text-status-error">
        {bt.attacks.length} published attack scenario{bt.attacks.length === 1 ? '' : 's'}
        {bt.hasCritical ? ', at least one critical' : ''}
      </p>
      <AttackKinds decryptLater={bt.decryptLater} forgeLater={bt.forgeLater} />
    </div>
  )
}

function roomOutcome(b: CityBuilding, mode: BreakMode) {
  return b.rooms.map((r) => CITY_ROOMS[r]?.[mode]).find(Boolean)
}

/** The hover card's one-line story in AI mode. */
function IllustrativeStory({ b, mode }: { b: CityBuilding; mode: BreakMode }) {
  const outcome = roomOutcome(b, mode)
  if (!outcome) return null
  return (
    <div className="mt-2 rounded-xl border-2 border-dashed border-border p-2">
      <IllustrationTag />
      <p className="mt-1 text-sm">
        <span className="font-semibold text-foreground">{outcome.indicator}. </span>
        <span className="text-fg2">{outcome.impact}</span>
      </p>
    </div>
  )
}

/** Tap-to-enlarge picture wrapper: preserves full 3:2 (960×640) framing with zero cropping and opens ImageLightbox. */
function ZoomablePicture({
  src,
  alt,
  label,
  frameClassName = '',
  imgClassName = 'block aspect-[3/2] w-full object-contain',
}: {
  src: string
  alt: string
  label?: string
  frameClassName?: string
  imgClassName?: string
}) {
  const [open, setOpen] = useState(false)
  const effectiveLabel = label ?? (alt || 'Illustration')
  return (
    <>
      <div className={`group relative overflow-hidden bg-muted/40 ${frameClassName}`}>
        <Button
          type="button"
          variant="ghost"
          onClick={() => setOpen(true)}
          aria-label={`Enlarge illustration: ${effectiveLabel}`}
          className="relative block h-auto w-full cursor-zoom-in rounded-none p-0 text-left hover:bg-transparent"
        >
          <img src={src} alt={alt} width={960} height={640} className={imgClassName} />
          <span
            aria-hidden
            className="type-small pointer-events-none absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-[4px] border border-border bg-card/90 px-2 py-0.5 font-medium text-fg2 opacity-85 shadow-sm transition-opacity group-hover:opacity-100"
          >
            <Maximize2 className="h-3 w-3" />
            Zoom
          </span>
        </Button>
      </div>
      <ImageLightbox
        open={open}
        onClose={() => setOpen(false)}
        src={src}
        alt={effectiveLabel}
        label={effectiveLabel}
        width={960}
        height={640}
      />
    </>
  )
}

const STAKE_ROWS: { mode: BreakMode; label: string }[] = [
  { mode: 'normal', label: 'When it holds' },
  { mode: 'quantum', label: 'Quantum breaks it' },
  { mode: 'ai', label: 'AI-assisted attack' },
]

/** Which of the two quantum attacks an outcome or story shows. */
function AttackKindTag({ kind }: { kind: 'decryptLater' | 'forgeLater' }) {
  const k = ATTACK_KIND_TEXT[kind]
  return (
    <span className="mb-0.5 mr-1 inline-block align-middle">
      <TagChip>{k.label}</TagChip>
    </span>
  )
}

/** The attacker's side of a break: who benefits and what they get. */
type CitedDocument = Pick<CitedSource, 'title' | 'publisher' | 'url'>

function WhoGains({ gain, example }: { gain: AttackerGain; example?: boolean }) {
  return (
    <span className="mt-1 block rounded-lg border-2 border-dashed border-border px-2 py-1 text-xs text-fg2">
      <span className="font-bold text-foreground">
        {example ? 'Who gains, in our example: ' : 'Who gains: '}
        {gain.actor}.{' '}
      </span>
      <CityText>{gain.gain}</CityText>
    </span>
  )
}

function StakeRows({ id, room, mode }: { id: string; room: CityRoom; mode: BreakMode }) {
  const rows = STAKE_ROWS.filter(({ mode: m }) => {
    if (mode === 'quantum') return m !== 'ai'
    if (mode === 'ai') return m !== 'quantum'
    return true
  })
  return (
    <dl className="mt-1 grid gap-1.5">
      {rows.map(({ mode: m, label }) => {
        const o = room[m]
        if (!o) return null
        const current = m === mode
        const pic = current ? roomPicture(id, m) : undefined
        return (
          <div
            key={m}
            className={`rounded-lg px-2 py-1 ${current ? 'border border-highlight-border bg-card' : 'border border-transparent'}`}
          >
            <dt
              className={`text-xs font-bold ${m === 'normal' ? 'text-status-success' : 'text-status-error'}`}
            >
              {label}
              {current && <span className="sr-only"> (shown now)</span>}
            </dt>
            <dd className={`text-sm ${current ? 'text-foreground' : 'text-fg2'}`}>
              {pic && (
                <ZoomablePicture
                  src={pic}
                  alt={
                    m !== 'normal'
                      ? `${room.title}: ${o.indicator}`
                      : `Drawing: ${room.title} working as intended, its protected links shown as closed padlocks.`
                  }
                  label={`${room.title} (${label})`}
                  frameClassName="mb-1.5 mt-1 rounded-lg border border-border"
                />
              )}
              {m === 'quantum' && o.attack && <AttackKindTag kind={o.attack} />}
              <span className="font-semibold">{o.indicator}. </span>
              <CityText>{o.impact}</CityText>
              {current && o.gain && <WhoGains gain={o.gain} example />}
              {current && m === 'ai' && <AiLessons />}
            </dd>
          </div>
        )
      })}
    </dl>
  )
}

/** A role in the PQC Today tower leads to that role's learning path. */
function RolePath({ id }: { id: string }) {
  const persona = id.startsWith('persona-') ? id.slice('persona-'.length) : ''
  if (!isPersonaId(persona)) return null
  return (
    <Link
      className="mt-1 inline-flex items-center gap-1 text-sm text-primary hover:underline"
      to={`/learn?persona=${encodeURIComponent(persona)}`}
    >
      The learning path for this role <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
    </Link>
  )
}

/** A PQC Today role: its responsibility, in the words of its learning path, then its duties. */
function RoleRows({ id, room }: { id: string; room: CityRoom }) {
  const persona = id.slice('persona-'.length)
  const picture = roomPicture(id, 'normal')
  if (!isPersonaId(persona)) return null
  const roleTitle = room.title.split(' · ')[0]
  return (
    <div className="mt-1 text-sm text-foreground">
      {picture && (
        <ZoomablePicture
          src={picture}
          alt={`Drawing: ${roleTitle} at work, with the main tasks of the role around them.`}
          label={roleTitle}
          frameClassName="mb-1.5 rounded-lg border border-border"
        />
      )}
      <p className="font-semibold">
        <CityText>{PERSONAS[persona].description}</CityText>
      </p>
      <ul className="mt-1 grid list-disc gap-0.5 pl-4">
        {room.duties?.map((duty) => (
          <li key={duty}>
            <CityText>{duty}</CityText>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** What each part of the place does, and what happens to it when its cryptography is broken. */
function AtStake({
  building,
  mode,
  bare = false,
  initialRoomId = null,
}: {
  building: CityBuilding
  mode: BreakMode
  /** True when already wrapped inside BuildingPanel's outer Expander (prevents nested Expanders & duplicate headings). */
  bare?: boolean
  initialRoomId?: string | null
}) {
  const rooms = building.rooms
    .map((id) => ({ id, room: CITY_ROOMS[id] }))
    .filter((r): r is { id: string; room: CityRoom } => !!(r.room?.normal || r.room?.duties))
  const [params] = useSearchParams()
  if (rooms.length === 0) return null
  const tower = building.id === 'pqc-today'
  const byRoom = initialRoomId ? rooms.findIndex((r) => r.id === initialRoomId) : -1
  const byRole = rooms.findIndex((r) => r.id === `persona-${params.get('role')}`)
  const open = byRoom >= 0 ? byRoom : Math.max(byRole, 0)
  return (
    <section className={bare ? '' : 'mb-3'}>
      {!bare && (
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="type-eyebrow mb-0">{tower ? 'The team' : 'What is at stake here'}</h3>
          {!tower && <IllustrationTag />}
        </div>
      )}
      <div className={`${bare ? '' : 'mt-1.5 '}grid gap-2`}>
        {rooms.map(({ id, room }, i) =>
          bare || rooms.length === 1 ? (
            <div
              key={id}
              className={
                bare && rooms.length > 1
                  ? 'rounded-xl border border-border bg-background/60 p-2.5'
                  : ''
              }
            >
              <p className="text-sm font-semibold text-heading">{room.title}</p>
              {tower ? (
                <RoleRows id={id} room={room} />
              ) : (
                <StakeRows id={id} room={room} mode={mode} />
              )}
              <RolePath id={id} />
            </div>
          ) : (
            <Expander
              key={`${id}-${i === open}`}
              title={room.title}
              defaultOpen={i === open}
              onOpenChange={(isOpen) => isOpen && logWorldRoomOpened(id)}
            >
              {tower ? (
                <RoleRows id={id} room={room} />
              ) : (
                <StakeRows id={id} room={room} mode={mode} />
              )}
              <RolePath id={id} />
            </Expander>
          )
        )}
      </div>
    </section>
  )
}

function PlacePicture({
  building,
  embedded = false,
}: {
  building: CityBuilding
  embedded?: boolean
}) {
  const pic = placePicture(building.id)
  if (!pic) return null
  return (
    <figure
      className={
        embedded
          ? 'mb-3 overflow-hidden rounded-2xl border border-border'
          : '-mx-3 -mt-3 mb-2.5 border-b border-border'
      }
    >
      <ZoomablePicture
        src={pic.src}
        alt={pic.alt}
        label={building.name}
        // On a short screen the picture gives way to the services below it.
        imgClassName="block aspect-[3/2] w-full object-contain [@media(max-height:950px)]:aspect-auto [@media(max-height:950px)]:h-[20dvh]"
      />
    </figure>
  )
}

export function HoverCard({
  building,
  cases,
  broken,
  threats,
  mode,
  x,
  y,
}: {
  building: CityBuilding
  cases: IndustryUseCase[]
  broken: number
  threats: BuildingThreats
  mode: BreakMode
  x: number
  y: number
}) {
  const tower = building.id === 'pqc-today'
  return (
    <div
      className="glass-panel pointer-events-none absolute z-30 w-72 p-3 text-sm"
      style={{ left: Math.min(x + 16, window.innerWidth - 320), top: Math.max(8, y - 20) }}
    >
      <p className="font-display text-base font-semibold text-heading">{building.name}</p>
      <div className="mt-1">
        <GroupChip group={building.group} />
      </div>
      {tower ? (
        <p className="mt-1.5 text-fg2">
          Eight roles that plan and run the move to post-quantum cryptography, which is made to
          resist quantum computers. Click to see what each role does.
        </p>
      ) : (
        <>
          {mode === 'normal' && (
            <p className="mt-1.5 text-foreground">
              Cryptography protects {cases.length} services here.
            </p>
          )}
          {mode === 'ai' && <p className="mt-1.5 text-foreground">{aiStoriesInWords(building)}.</p>}
          {mode === 'quantum' && (
            <>
              <p className="mt-1.5 font-semibold text-status-error">
                A quantum computer could break the cryptography in up to {broken} of {cases.length}{' '}
                services.
              </p>
              <ThreatStatusLine bt={threats} />
              <QuantumLevels cases={cases} bt={threats} />
            </>
          )}
          {mode === 'ai' && <IllustrativeStory b={building} mode="ai" />}
        </>
      )}
    </div>
  )
}

function ThreatItem({
  t,
  industry,
  highlighted = false,
  openStory,
}: {
  t: ThreatData
  industry: string
  highlighted?: boolean
  openStory?: (s: CityStory) => void
}) {
  const itemRef = useRef<HTMLLIElement>(null)
  useEffect(() => {
    if (highlighted) itemRef.current?.scrollIntoView({ block: 'nearest' })
  }, [highlighted])
  const storyId = THREAT_STORY[t.threatId]
  const story = storyId ? storyById(storyId) : undefined
  const recordType = getThreatRecordType(t)
  const isImplVuln = recordType === 'implementation vulnerability'
  return (
    <li
      ref={itemRef}
      data-threat-id={t.threatId}
      className={`rounded-xl border-2 p-2 ${
        highlighted ? 'border-primary bg-primary/10' : 'border-border'
      }`}
    >
      <Link
        to={threatsUrl(industry, t.threatId)}
        className="font-semibold text-primary hover:underline"
      >
        {publishedTitle(t)}
      </Link>
      <div className="mt-1 flex flex-wrap items-center gap-1 text-xs">
        <SeverityBadge criticality={t.criticality} />
        {isImplVuln ? (
          <TagChip>{THREAT_RECORD_TYPE_LABELS[recordType]}</TagChip>
        ) : (
          <AttackKinds
            decryptLater={t.threatClass === 'hndl' || t.threatClass === 'both'}
            forgeLater={t.threatClass === 'hnfl' || t.threatClass === 'both'}
          />
        )}
        {story && openStory && (
          <Button
            variant="outline"
            size="sm"
            type="button"
            className="ml-auto gap-1"
            onClick={() => openStory(story)}
          >
            <Images className="h-3.5 w-3.5" aria-hidden /> See what happens
          </Button>
        )}
      </div>
      {Object.hasOwn(WHY_NO_STORY, t.threatId) && (
        <p className="mt-1 text-xs text-fg2" data-why-no-story>
          {WHY_NO_STORY[t.threatId]}
        </p>
      )}
    </li>
  )
}

function OtherRecords({
  rows,
  industry,
  highlightThreatId,
}: {
  rows: ThreatData[]
  industry: string
  highlightThreatId?: string | null
}) {
  if (!rows.length) return null
  const shown = rows.slice(0, 3)
  if (
    highlightThreatId &&
    !shown.some((r) => r.threatId === highlightThreatId) &&
    rows.some((r) => r.threatId === highlightThreatId)
  ) {
    shown.unshift(rows.find((r) => r.threatId === highlightThreatId)!)
  }
  return (
    <ul className="grid gap-1">
      {shown.map((t) => (
        <li
          key={t.threatId}
          className={`text-sm ${
            highlightThreatId === t.threatId
              ? 'rounded-lg border-2 border-primary bg-primary/10 px-2 py-1'
              : ''
          }`}
        >
          <Link to={threatsUrl(industry, t.threatId)} className="text-primary hover:underline">
            {publishedTitle(t)}
          </Link>
          <span className="text-xs text-fg2">
            {' '}
            · {THREAT_RECORD_TYPE_LABELS[getThreatRecordType(t)]}
          </span>
        </li>
      ))}
    </ul>
  )
}

function matchesThreatFocus(t: ThreatData, focus: QuantumFocus): boolean {
  return focus === 'hndl' || focus === 'hnfl' ? threatMatchesClass(t, focus) : true
}

function ThreatsSection({
  bt,
  highlightThreatId,
  openStory,
  quantumFocus = 'all',
  onClearQuantumFocus,
  exposed,
}: {
  bt: BuildingThreats
  /** The place's own services are exposed to the attack the filter is about. */
  exposed: boolean
  highlightThreatId?: string | null
  openStory?: (s: CityStory) => void
  quantumFocus?: QuantumFocus
  onClearQuantumFocus?: () => void
}) {
  const main = bt.industries.filter((i) => !i.minor)
  const filteringAttacks = quantumFocus === 'hndl' || quantumFocus === 'hnfl'
  const totalAttacks = main.reduce((n, ind) => n + ind.attacks.length, 0)
  const shownAttacks = filteringAttacks
    ? main.reduce(
        (n, ind) => n + ind.attacks.filter((t) => matchesThreatFocus(t, quantumFocus)).length,
        0
      )
    : totalAttacks
  const focusLabel =
    quantumFocus === 'hndl'
      ? ATTACK_KIND_TEXT.decryptLater.label
      : quantumFocus === 'hnfl'
        ? ATTACK_KIND_TEXT.forgeLater.label
        : null

  return (
    <section className="mb-3">
      <h3 className={eyebrow}>On the Threats page</h3>
      {filteringAttacks && focusLabel && (
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-primary/40 bg-primary/10 px-2.5 py-1 text-xs text-foreground">
          <span>
            Filtered to <span className="font-bold">{focusLabel}</span> ({shownAttacks} of{' '}
            {totalAttacks} published {totalAttacks === 1 ? 'attack scenario' : 'attack scenarios'})
          </span>
          {onClearQuantumFocus && (
            <Button
              variant="link"
              type="button"
              className="h-auto p-0 text-xs font-bold"
              onClick={onClearQuantumFocus}
            >
              Show all
            </Button>
          )}
        </div>
      )}
      {!filteringAttacks && <ThreatStatusLine bt={bt} />}
      {filteringAttacks && shownAttacks === 0 && (
        <p className="mt-1.5 text-xs text-fg2">
          {exposed
            ? `The cryptography used here is exposed to this, but the Threats page has no attack scenario of this kind for this place yet.`
            : 'No service here is exposed to this attack, and the Threats page has no attack scenario of this kind for it.'}
        </p>
      )}
      {main.map((ind) => {
        const attacks = filteringAttacks
          ? ind.attacks.filter((t) => matchesThreatFocus(t, quantumFocus))
          : ind.attacks
        return (
          <div key={ind.industry} className="mt-2">
            {attacks.length > 0 && (
              <ul className="grid gap-1.5">
                {attacks.map((t) => (
                  <ThreatItem
                    key={t.threatId}
                    t={t}
                    industry={ind.industry}
                    highlighted={highlightThreatId === t.threatId}
                    openStory={openStory}
                  />
                ))}
              </ul>
            )}
            {ind.other.length > 0 && (
              <div className="mt-2">
                <p className="text-xs font-bold text-fg2">What is being done</p>
                <OtherRecords
                  rows={ind.other}
                  industry={ind.industry}
                  highlightThreatId={highlightThreatId}
                />
              </div>
            )}
          </div>
        )
      })}
      <ul className="mt-2 grid gap-0.5">
        {bt.industries.map((ind) => (
          <li key={ind.industry}>
            <Link
              to={threatsUrl(ind.industry)}
              className="inline-flex items-center gap-1 text-sm text-primary hover:underline"
            >
              {/* No sector's name holds a glossary word, so no button lands inside this link. */}
              See all threats for <CityText>{ind.industry}</CityText>{' '}
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

function DependencySection({
  building,
  links,
  nameOf,
  onSelectBuilding,
  certificateCount,
  totalBuildings,
  unlisted,
}: {
  building: CityBuilding
  links: CityLink[]
  nameOf: (id: string) => string
  onSelectBuilding?: (id: string) => void
  certificateCount: number
  totalBuildings: number
  unlisted: boolean
}) {
  const out = links.filter((l) => l.from === building.id)
  const inbound = links.filter((l) => l.to === building.id)
  if (!out.length && !inbound.length && !unlisted) return null
  return (
    <section>
      {out.length > 0 && (
        <ul className="grid gap-0.5 text-sm">
          {out.map((l) => (
            <li key={l.to}>
              {onSelectBuilding ? (
                <Button
                  variant="link"
                  type="button"
                  className="h-auto p-0 text-sm font-semibold"
                  onClick={() => onSelectBuilding(l.to)}
                >
                  {nameOf(l.to)}
                </Button>
              ) : (
                <span className="font-semibold text-foreground">{nameOf(l.to)}</span>
              )}
              <span className="text-fg2"> for {l.label}</span>
            </li>
          ))}
        </ul>
      )}
      {inbound.length > 0 && (
        <p className="mt-1 text-sm text-foreground">
          {inbound.length} other building{inbound.length === 1 ? '' : 's'} rely on it
          {building.id === 'office-tower-every-organisation' &&
            `: ${certificateCount} of ${totalBuildings} buildings use certificates`}
          .
        </p>
      )}
      <p className="mt-1 text-xs text-fg2">
        Places are linked when their services use the same kind of secure connection, certificate or
        key store.
        {unlisted &&
          ' Not every service names one, and power and water are not recorded yet, so links may be missing.'}
      </p>
    </section>
  )
}

/** The services in parts that add up to the whole bar; the sentence beside it says the same. */
function ExposureBar({ cases }: { cases: IndustryUseCase[] }) {
  const { total, exposed, exposedInPilot, moved, movedInPart } = serviceCounts(cases)
  if (total === 0) return null
  const width = (n: number) => ({ width: `${(n / total) * 100}%` })
  return (
    <div
      className="mt-1.5 flex h-2 w-full overflow-hidden rounded-full border border-border bg-muted"
      role="img"
      aria-label="The same counts as a bar"
      data-service-bar
    >
      {moved > movedInPart && (
        <div className="h-full bg-status-success" style={width(moved - movedInPart)} />
      )}
      {movedInPart > 0 && <div className="h-full bg-primary" style={width(movedInPart)} />}
      {exposedInPilot > 0 && <div className="h-full bg-primary/60" style={width(exposedInPilot)} />}
      {exposed > exposedInPilot && (
        <div className="h-full bg-destructive" style={width(exposed - exposedInPilot)} />
      )}
    </div>
  )
}

/** The way into a building's stories, at the top of its panel: one button, and the list when there are several. */
function StoryEntry({
  stories,
  matched,
  mode,
  listKey,
  openStory,
}: {
  /** The stories offered, the one the button opens first. */
  stories: CityStory[]
  /** False when none fits the chosen view, so the stories of the other views are offered. */
  matched: boolean
  mode: BreakMode
  listKey: string
  openStory: (s: CityStory) => void
}) {
  const [first] = stories
  if (!first) return null
  return (
    <section className="mb-3 grid gap-1.5" aria-label="Stories" data-story-entry>
      {!matched && (
        <p className="text-xs text-fg2">
          {mode === 'ai'
            ? 'This story is about another kind of attack:'
            : 'No story here for this view yet. This one is about another kind of attack:'}
        </p>
      )}
      <BuildingStoryButton story={first} emphasis="primary" openStory={openStory} />
      {stories.length > 1 && (
        <Expander key={listKey} title={`Stories (${stories.length})`} compact>
          <ul className="grid gap-1.5 pt-1.5">
            {stories.map((s) => (
              <li key={s.id}>
                <BuildingStoryButton story={s} emphasis="secondary" openStory={openStory} />
              </li>
            ))}
          </ul>
        </Expander>
      )}
    </section>
  )
}

/** For a place without an AI story: that there is none, and the reported cases the Threats page holds. */
function PlaceWithoutAiStory({ building, mode }: { building: CityBuilding; mode: BreakMode }) {
  if (aiStoriesOf(building).length > 0) return null
  const cases = loadAiAttackRecords().filter(
    (r) => r.basis === 'incident' && r.buildingIds.includes(building.id)
  )
  return (
    <section
      className="mb-3 rounded-xl border border-border bg-muted/40 px-2.5 py-2 text-sm text-fg2"
      aria-label="AI attacks at a place like this"
      data-no-ai-story
    >
      <p>
        We have no story about an AI-assisted attack at this place.{' '}
        {cases.length === 0
          ? 'The Threats page lists no reported AI case for a place like it either.'
          : `The Threats page lists ${cases.length === 1 ? 'a reported AI case' : `${cases.length} reported AI cases`} for a place like it:`}
      </p>
      {cases.length > 0 && (
        <ul className="mt-1 grid gap-1">
          {cases.map((r) => (
            <li key={r.id}>
              <Link
                to={aiAttacksHref(r.id)}
                className="font-medium text-primary hover:underline max-md:inline-flex max-md:min-h-touch max-md:items-center"
              >
                {r.title}
              </Link>
            </li>
          ))}
        </ul>
      )}
      {mode === 'ai' && building.rooms.some((r) => CITY_ROOMS[r]?.ai) && (
        <p className="mt-1">The AI scene further down is an example of our own.</p>
      )}
    </section>
  )
}

/** What an AI story rests on, or that a story shows research or a forecast. */
function storyBasisWords(s: CityStory): string {
  const ai = aiStoryBasis(s)
  if (ai) return ` (${AI_STORY_BASIS_LABEL[ai].toLowerCase()})`
  return s.basis ? ` (${STORY_BASIS_LABEL[s.basis].toLowerCase()})` : ''
}

function BuildingStoryButton({
  story: s,
  emphasis,
  openStory,
}: {
  story: CityStory
  emphasis: 'primary' | 'secondary'
  openStory: (s: CityStory) => void
}) {
  return (
    <RoleButton
      emphasis={emphasis}
      dense
      className="h-auto w-full justify-start gap-2 whitespace-normal text-left"
      onClick={() => openStory(s)}
    >
      <Images className="h-4 w-4 shrink-0" aria-hidden /> See what happens: {s.title}
      {storyBasisWords(s)}
    </RoleButton>
  )
}

export function BuildingPanel({
  building,
  cases,
  broken,
  threats,
  highlightThreatId,
  initialRoomId = null,
  links,
  nameOf,
  onSelectBuilding,
  certificateCount,
  totalBuildings,
  unlisted,
  mode,
  quantumFocus = 'all',
  onClearQuantumFocus,
  storiesFor,
  buildingStories,
  openUseCase,
  openStory,
  onOpenGlobe,
  storyOpen = false,
  onClose,
  rolePrompt,
  embedded = false,
  takeFocus = true,
  children,
}: {
  building: CityBuilding
  cases: IndustryUseCase[]
  broken: (u: IndustryUseCase) => boolean
  threats: BuildingThreats
  highlightThreatId?: string | null
  initialRoomId?: string | null
  links: CityLink[]
  nameOf: (id: string) => string
  onSelectBuilding?: (id: string) => void
  certificateCount: number
  totalBuildings: number
  unlisted: boolean
  mode: BreakMode
  quantumFocus?: QuantumFocus
  onClearQuantumFocus?: () => void
  storiesFor: (useCaseId: string) => CityStory[]
  buildingStories: CityStory[]
  openUseCase: (id: string) => void
  openStory: (s: CityStory) => void
  /** Opens the Globe on this building's real-world sites; absent when it has none there. */
  onOpenGlobe?: () => void
  /** A story is open over this panel. */
  storyOpen?: boolean
  onClose: () => void
  /** Optional Wave 2 role-specific decision prompt when a persona is active. */
  rolePrompt?: { roleLabel: string; decision: string } | null
  /** Render inline inside a MobileSheet without the floating desktop chrome. */
  embedded?: boolean
  /** False during the tour, whose card keeps the focus while buildings open beside it. */
  takeFocus?: boolean
  children?: React.ReactNode
}) {
  // Opening a service, or going back from one, removes the button that was pressed.
  const panel = useReadingPanel(onClose, {
    shown: !embedded,
    subject: `${building.id}${children ? '|service' : ''}`,
    takeFocus,
  })
  const recordVisit = useCityProgressStore((s) => s.recordVisit)
  useEffect(() => recordVisit(building.id), [building.id, recordVisit])
  const tower = building.id === 'pqc-today'
  const brokenCount = cases.filter(broken).length
  const outLinks = links.filter((l) => l.from === building.id)
  const inboundLinks = links.filter((l) => l.to === building.id)
  const advice = buildingAdvice(cases, threats, inboundLinks.length, brokenCount, mode)
  const matchesStoryMode = (s: CityStory): boolean => {
    if (mode === 'quantum') {
      if (s.kind === 'ai') return false
      if (quantumFocus === 'hndl') return s.quantumAttack === 'decryptLater'
      if (quantumFocus === 'hnfl') return s.quantumAttack === 'forgeLater'
      return true
    }
    if (mode === 'ai') return s.kind === 'ai'
    return true
  }
  // The building's own stories, then those of its services, each once.
  const allStories = [
    ...new Map(
      [...buildingStories, ...cases.flatMap((u) => storiesFor(u.useCaseId))].map((s) => [s.id, s])
    ).values(),
  ]
  // In AI mode a reported attack comes before research, and research before a forecast.
  const strength = (s: CityStory) => {
    const basis = mode === 'ai' ? aiStoryBasis(s) : undefined
    return basis ? AI_STORY_BASES.indexOf(basis) : 0
  }
  const matching = allStories.filter(matchesStoryMode).sort((a, b) => strength(a) - strength(b))
  const offeredStories = matching.length > 0 ? matching : allStories
  const hasVisibleStory = (useCaseId: string) => storiesFor(useCaseId).some(matchesStoryMode)
  const [params] = useSearchParams()
  const hasRoomDeepLink =
    (tower && !!params.get('role')) || (!!initialRoomId && building.rooms.includes(initialRoomId))
  const roomCount = building.rooms.filter(
    (r) => !!(CITY_ROOMS[r]?.normal || CITY_ROOMS[r]?.duties)
  ).length
  const body = (
    <>
      {embedded && (
        <div className="mb-3 flex flex-wrap items-center gap-1.5">
          <GroupChip group={building.group} />
          <BuildingQuestionCount building={building} />
        </div>
      )}
      {children ?? (
        <>
          <PlacePicture building={building} embedded={embedded} />
          {/* R-Ladder Level 1: what this place is, its stories, and how many services are exposed */}
          <section className="mb-3 space-y-2" aria-label="About this place">
            {BUILDING_PURPOSE[building.id] && (
              <p
                className="border-l-[3px] border-heading pl-2.5 text-sm font-medium text-foreground"
                data-building-purpose
              >
                {BUILDING_PURPOSE[building.id]}
              </p>
            )}
            {tower && mode === 'quantum' && (
              <p className="text-sm text-fg2">
                This building holds no service of its own, so it stays protected here: it teaches
                how to protect the others.
              </p>
            )}
          </section>
          {!tower && mode === 'ai' && <PlaceWithoutAiStory building={building} mode={mode} />}
          <StoryEntry
            stories={offeredStories}
            matched={matching.length > 0}
            mode={mode}
            listKey={`stories-${building.id}-${mode}`}
            openStory={openStory}
          />
          {!tower && mode !== 'ai' && <PlaceWithoutAiStory building={building} mode={mode} />}
          {!tower && (mode !== 'ai' || aiStoriesOf(building).length > 0) && (
            <section className="mb-3" aria-label="In numbers">
              {mode === 'ai' ? (
                // Quantum readiness says nothing about an AI-assisted attack: say what the stories rest on.
                <p className="text-xs text-fg2" data-ai-stories>
                  {aiStoriesInWords(building)}.
                </p>
              ) : (
                cases.length > 0 && (
                  <>
                    <p className="text-sm text-foreground" data-service-counts>
                      {serviceCountsInWords(cases)}
                    </p>
                    <ExposureBar cases={cases} />
                    {mode === 'quantum' && (
                      <QuantumLevels cases={cases} bt={threats} focus={quantumFocus} />
                    )}
                    {brokenCount > 0 && (
                      <p className="mt-1 text-xs text-fg2">{COUNT_IS_UPPER_LIMIT}</p>
                    )}
                  </>
                )
              )}
            </section>
          )}

          {/* R-Ladder Level 2: What cryptography protects here (Services, Long-lived records, Hardware / ID, Policy) */}
          {cases.length > 0 &&
            (() => {
              const filterPqc = mode === 'quantum' && quantumFocus === 'pqc'
              const shownCases = filterPqc
                ? cases.filter((u) => u.migrationStatus === 'production')
                : cases
              return (
                <section className="mb-3">
                  <h3 className={eyebrow}>
                    What cryptography protects here (
                    {filterPqc ? `${shownCases.length} of ${cases.length}` : cases.length})
                  </h3>
                  {filterPqc && (
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-primary/40 bg-primary/10 px-2.5 py-1 text-xs text-foreground">
                      <span>
                        Showing only services where some products already use post-quantum
                        cryptography
                      </span>
                      {onClearQuantumFocus && (
                        <Button
                          variant="link"
                          type="button"
                          className="h-auto p-0 text-xs font-bold"
                          onClick={onClearQuantumFocus}
                        >
                          Show all
                        </Button>
                      )}
                    </div>
                  )}
                  {shownCases.length === 0 ? (
                    <p className="text-xs text-fg2">
                      No service here uses post-quantum cryptography in production yet.
                    </p>
                  ) : (
                    <ul className="grid gap-0.5">
                      {shownCases.map((u) => {
                        const subjectKind = classifyUseCaseSubjectKind(u)
                        const rowStory = hasVisibleStory(u.useCaseId)
                        return (
                          <li key={u.useCaseId}>
                            <Button
                              variant="ghost"
                              type="button"
                              className="flex h-auto w-full items-start justify-start gap-2 whitespace-normal px-2 py-1.5 text-left text-sm"
                              onClick={() => openUseCase(u.useCaseId)}
                            >
                              <UseCaseMark
                                u={u}
                                broken={mode === 'quantum' ? broken(u) : undefined}
                                plain={mode === 'ai'}
                              />
                              <span className="min-w-0 flex-1 text-foreground">
                                {serviceName(u)}
                              </span>
                              <span className="ml-auto flex shrink-0 items-center gap-1.5">
                                {subjectKind !== 'Service' && <TagChip>{subjectKind}</TagChip>}
                                {rowStory && (
                                  <Images
                                    className="h-4 w-4 shrink-0 text-fg2"
                                    aria-label="Has a picture story"
                                  />
                                )}
                              </span>
                            </Button>
                          </li>
                        )
                      })}
                    </ul>
                  )}
                </section>
              )
            })()}
          {onOpenGlobe && (
            <section className="mb-3" aria-label="Real-world sites">
              <Button
                variant="outline"
                type="button"
                size="sm"
                className="w-full justify-start gap-2"
                onClick={onOpenGlobe}
              >
                <Globe className="h-4 w-4 shrink-0" aria-hidden />{' '}
                {embedded ? 'See real-world sites like this' : 'See real-world sites on the Globe'}
              </Button>
            </section>
          )}
          {mode === 'quantum' && !tower && (
            <ThreatsSection
              bt={threats}
              highlightThreatId={highlightThreatId}
              openStory={openStory}
              quantumFocus={quantumFocus}
              onClearQuantumFocus={onClearQuantumFocus}
              exposed={quantumFocusLevel(cases, threats, quantumFocus) !== null}
            />
          )}
          {mode === 'ai' && !tower && <AiReferencesSection cases={cases} />}
          <section className="mb-3" data-building-advice>
            <h3 className={eyebrow}>
              {rolePrompt && !tower
                ? `For your role: ${rolePrompt.roleLabel}`
                : 'What to do about it'}
            </h3>
            <p className="text-sm text-foreground">
              <CityText>{rolePrompt && !tower ? rolePrompt.decision : advice}</CityText>
            </p>
            {rolePrompt && !tower && (
              <>
                <p className="mt-1 text-sm text-fg2">{advice}</p>
                <Button
                  variant="link"
                  type="button"
                  className="h-auto p-0 text-xs font-semibold"
                  onClick={() => window.dispatchEvent(new CustomEvent('pqc:open-role-switcher'))}
                >
                  Change role
                </Button>
              </>
            )}
          </section>

          {/* R-Ladder Level 4: Evidence & context (Depth ① Expander — single level, zero nested Expanders) */}
          {tower ? (
            <AtStake building={building} mode={mode} initialRoomId={initialRoomId} />
          ) : (
            roomCount > 0 && (
              <div className="mb-2">
                <Expander
                  key={`rooms-${building.id}-${hasRoomDeepLink}`}
                  title={`What is at stake here (${roomCount} ${roomCount === 1 ? 'scene' : 'scenes'})`}
                  defaultOpen={hasRoomDeepLink}
                >
                  <div className="pt-1">
                    <AtStake building={building} mode={mode} bare initialRoomId={initialRoomId} />
                  </div>
                </Expander>
              </div>
            )
          )}
          {!tower && (outLinks.length > 0 || inboundLinks.length > 0 || unlisted) && (
            <div className="mb-2">
              <Expander
                title={`Shared services: relies on ${outLinks.length}, relied on by ${inboundLinks.length}`}
                defaultOpen={false}
              >
                <div className="pt-1">
                  <DependencySection
                    building={building}
                    links={links}
                    nameOf={nameOf}
                    onSelectBuilding={onSelectBuilding}
                    certificateCount={certificateCount}
                    totalBuildings={totalBuildings}
                    unlisted={unlisted}
                  />
                </div>
              </Expander>
            </div>
          )}

          {/* R-Ladder Level 5: Limits & production mapping (building-level LearningFrame) */}
          {!tower && cases.length > 0 && mode !== 'ai' && (
            <div className="mt-2">
              <Expander title="What this shows, and its limits" defaultOpen={false}>
                <LearningFrame
                  {...learningFrameForBuilding(building.name, cases, brokenCount)}
                  layout="stack"
                  className="mt-1.5"
                />
              </Expander>
            </div>
          )}
        </>
      )}
    </>
  )
  if (embedded) return <div data-world-building>{body}</div>
  return (
    <aside
      ref={panel}
      tabIndex={-1}
      // Below 1400px the mode switch reaches over the panel, so the panel starts under it.
      className={`glass-panel absolute bottom-3 right-3 z-20 flex w-[min(390px,92vw)] flex-col overflow-hidden outline-none focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-solid ${
        // Behind an open story it starts where the story does, so its header does not show above.
        storyOpen ? 'top-[4.25rem]' : 'top-3 max-[1400px]:top-[4.25rem]'
      }`}
      aria-label={building.name}
      data-world-building
    >
      <header className="flex items-start justify-between gap-2 border-b border-border p-3">
        <div>
          <h2 className="type-section-title">{building.name}</h2>
          <div className="mt-1 flex flex-wrap items-center gap-1.5">
            <GroupChip group={building.group} />
            <BuildingQuestionCount building={building} />
          </div>
        </div>
        <Button
          variant="ghost"
          size="icon"
          type="button"
          className="min-h-touch min-w-touch"
          onClick={onClose}
          aria-label="Close"
        >
          <X className="h-4 w-4" aria-hidden />
        </Button>
      </header>
      <div className="flex-1 overflow-y-auto p-3">{body}</div>
    </aside>
  )
}

function UseCaseMark({
  u,
  broken,
  plain = false,
}: {
  u: IndustryUseCase
  /** Whether a quantum computer breaks it; left out where the view does not say. */
  broken?: boolean
  /** A bullet only: quantum migration says nothing about an AI-assisted attack. */
  plain?: boolean
}) {
  const icon = 'mt-0.5 h-4 w-4 shrink-0'
  if (!plain && classifyUseCaseCrypto(u) === 'production-hybrid-kem')
    return (
      <ShieldHalf
        role="img"
        className={`${icon} text-heading`}
        aria-label="Post-quantum for agreeing on keys, not yet for signatures"
      />
    )
  if (!plain && u.migrationStatus === 'production')
    return (
      <ShieldCheck
        role="img"
        className={`${icon} text-status-success`}
        aria-label="Already post-quantum"
      />
    )
  if (!plain && u.migrationStatus === 'pilot')
    return (
      <ShieldHalf
        role="img"
        className={`${icon} text-heading`}
        aria-label={
          broken
            ? 'Post-quantum being tested; still broken by a quantum computer'
            : 'Post-quantum being tested'
        }
      />
    )
  // Exposure is a shape and a name, never the colour alone.
  if (!plain && broken)
    return (
      <ShieldX
        role="img"
        className={`${icon} text-status-error`}
        aria-label="Broken by a quantum computer"
      />
    )
  if (!plain && broken === false)
    return (
      <CircleDashed
        role="img"
        className={`${icon} text-fg2`}
        aria-label="Not counted as quantum-exposed"
      />
    )
  return (
    <span
      className="mt-1.5 inline-block h-2.5 w-2.5 shrink-0 rounded-full border border-border bg-muted"
      aria-hidden
    />
  )
}

/** How far the use has come, said of the use: the algorithms' own standards may be final. */
const MIGRATION_STATUS_FOR_USE: Record<LandscapeStage, string> = {
  production: 'Some products already use post-quantum protection here. Check yours.',
  pilot: 'Post-quantum protection is being tested for this use.',
  published:
    'A post-quantum standard for this use is published. We have found no use of it here yet.',
  'in-draft': 'Standards for adopting post-quantum algorithms in this use are still being drafted.',
  none: 'We have no reviewed evidence yet that this service is moving to post-quantum protection.',
}

function NextLinkItem({ link, kind }: { link: NextLink; kind: string }) {
  return (
    <li>
      <span className="text-xs font-bold text-fg2">{kind}: </span>
      <Link className="text-sm text-primary hover:underline" to={link.href}>
        {link.label}
      </Link>
    </li>
  )
}

/** "What to do next": a list under its heading, or closed behind it. */
function WhatToDoNext({
  heading: Heading = 'h3',
  folded,
  children,
}: {
  heading?: 'h3' | 'h4'
  folded: boolean
  children: ReactNode
}) {
  const [open, setOpen] = useState(!folded)
  const listId = useId()
  return (
    <section className="mt-3" aria-label="What to do next">
      <Heading className={eyebrow}>
        {folded ? (
          <Button
            variant="ghost"
            type="button"
            aria-expanded={open}
            aria-controls={listId}
            onClick={() => setOpen(!open)}
            className="-ml-2 h-auto gap-1 px-2 py-1 max-md:min-h-touch"
          >
            What to do next
            <ChevronRight
              className={`h-4 w-4 transition-transform motion-reduce:transition-none ${open ? 'rotate-90' : ''}`}
              aria-hidden
            />
          </Button>
        ) : (
          'What to do next'
        )}
      </Heading>
      <div id={listId} hidden={!open}>
        {children}
      </div>
    </section>
  )
}

/** Where to go next from a service: its lesson, hands-on tools, products and sources on the site. */
export function NextStepsBlock({
  useCase,
  heading: Heading = 'h4',
  recordOnly = false,
  folded = false,
}: {
  useCase: IndustryUseCase
  heading?: 'h3' | 'h4'
  /** After a story where the cryptography did not fail: its post-quantum steps would not help there. */
  recordOnly?: boolean
  /** Closed behind its heading until it is opened: after a story, the question comes first. */
  folded?: boolean
}) {
  const n = nextSteps(useCase)
  const selectedPersona = usePersonaStore((s) => s.selectedPersona)
  const forRole = roleNextStep(selectedPersona)
  return (
    <WhatToDoNext heading={Heading} folded={folded}>
      <ul className="grid gap-1">
        {forRole && <NextLinkItem link={forRole} kind="For your role" />}
        {!recordOnly && (
          <>
            {n.learn && <NextLinkItem link={n.learn} kind="Learn" />}
            {n.tools.map((t) => (
              <NextLinkItem key={t.href} link={t} kind="Try it" />
            ))}
            {n.products && <NextLinkItem link={n.products} kind="Products" />}
            {n.source && (
              <NextLinkItem
                link={n.source}
                kind={
                  useCase.sourceCitationType === 'driver'
                    ? 'The rule or report behind this'
                    : 'Main source'
                }
              />
            )}
            {n.mechanismSources.slice(0, 2).map((ms) => (
              <NextLinkItem key={ms.href} link={ms} kind="Technical document" />
            ))}
          </>
        )}
        <NextLinkItem link={n.record} kind="Full record" />
      </ul>
    </WhatToDoNext>
  )
}

/** Reviewed Hub AI & cryptography references matched to a building's services. */
function AiReferencesSection({ cases }: { cases: IndustryUseCase[] }) {
  const refs = buildingAiReferences(cases)
  return (
    <section className="mb-3" aria-label="AI and cryptography references">
      <h3 className={eyebrow}>On the AI &amp; Cryptography page</h3>
      {refs.length > 0 && (
        <ul className="grid gap-1">
          {refs.map((r) => (
            <li key={r.referenceId} className="text-sm">
              <Link to={r.href} className="text-primary hover:underline">
                {r.title}
              </Link>
              {r.publisher && <span className="text-xs text-fg2"> · {r.publisher}</span>}
            </li>
          ))}
        </ul>
      )}
      <p className="mt-1.5 text-xs text-fg2">
        The stories here are illustrations. All reviewed sources are on{' '}
        <Link to="/ai" className="text-primary hover:underline">
          AI &amp; cryptography references
        </Link>
        .
      </p>
    </section>
  )
}

/** Links to the site's lessons on AI and cryptography. */
function AiLessons() {
  if (!AI_LESSONS.length) return null
  return (
    <ul className="mt-2 grid gap-1">
      {AI_LESSONS.map((l) => (
        <NextLinkItem key={l.href} link={l} kind="Learn" />
      ))}
    </ul>
  )
}

/** Algorithm names, each opening the site's plain explanation, with a link to where it is used. */
function AlgorithmRow({ label, values }: { label: string; values: string[] }) {
  if (!values.length) return null
  return (
    <div className="mb-1.5">
      <dt className="text-xs font-bold text-fg2">{label}</dt>
      <dd className="grid gap-1 text-sm text-foreground">
        {values.map((name) => {
          const e = Object.hasOwn(ALGORITHM_EXPLANATIONS, name)
            ? ALGORITHM_EXPLANATIONS[name]
            : undefined
          if (!e) return <span key={name}>{algorithmInWords(name)}</span>
          return (
            <Expander key={name} title={algorithmInWords(name)} compact>
              <p className="mt-1 text-xs text-foreground">
                <CityText>{e.plain}</CityText>
              </p>
              <p className="mt-1 text-xs text-fg2">
                <CityText>{e.whyItMattersForPqc}</CityText>
              </p>
              <Link
                className="mt-1 inline-flex items-center gap-1 text-xs text-primary hover:underline"
                to={`/algorithms?tab=landscape&mechanism=${encodeURIComponent(name)}`}
              >
                Where {algorithmShort(name)} is used{' '}
                <ArrowUpRight className="h-3 w-3" aria-hidden />
              </Link>
            </Expander>
          )
        })}
      </dd>
    </div>
  )
}

function ProtocolRow({ label, protocolIds }: { label: string; protocolIds: string[] }) {
  if (!protocolIds.length) return null
  return (
    <div className="mb-1.5">
      <dt className="text-xs font-bold text-fg2">{label}</dt>
      <dd className="mt-0.5 flex flex-wrap gap-1 text-sm text-foreground">
        {protocolIds.map((id) => (
          <Link
            key={id}
            to={protocolHref(id)}
            className="inline-flex items-center gap-0.5 rounded-full border border-border bg-muted/60 px-2 py-0.5 text-xs font-medium text-primary hover:border-primary/50 hover:underline"
          >
            {protocolInWords(id)}
            <ArrowUpRight className="h-3 w-3" aria-hidden />
          </Link>
        ))}
      </dd>
    </div>
  )
}

function ParamRow({ label, params }: { label: string; params: string[] }) {
  if (!params.length) return null
  return (
    <div className="mb-1.5">
      <dt className="text-xs font-bold text-fg2">{label}</dt>
      <dd className="mt-0.5 flex flex-wrap gap-1 text-sm text-foreground">
        {params.map((p) => (
          <Link
            key={p}
            to={paramHref(p)}
            className="inline-flex items-center gap-0.5 rounded-full border border-border bg-muted/60 px-2 py-0.5 text-xs font-medium text-primary hover:border-primary/50 hover:underline"
          >
            {p}
            <ArrowUpRight className="h-3 w-3" aria-hidden />
          </Link>
        ))}
      </dd>
    </div>
  )
}

function PlainListRow({ label, values }: { label: string; values: string[] }) {
  if (!values.length) return null
  return (
    <div className="mb-1.5">
      <dt className="text-xs font-bold text-fg2">{label}</dt>
      <dd className="mt-0.5 flex flex-wrap gap-1 text-xs text-foreground">
        {values.map((v) => (
          <TagChip key={v}>{constructionInWords(v)}</TagChip>
        ))}
      </dd>
    </div>
  )
}

const CERTIFICATION_IN_WORDS: Record<string, string> = {
  mandated: 'required by the rules named as sources',
  'de-facto': 'common practice, not required',
}

/**
 * The certifications the record's sources ask for. One that was looked for and not found, or not
 * looked for yet, is left out: neither is something a visitor can act on.
 */
function CertificationBlock({ u }: { u: IndustryUseCase }) {
  const level =
    u.fipsCertificationLevel && u.fipsCertificationLevel !== 'not-specified'
      ? certificationLevelInWords(u.fipsCertificationLevel)
      : '140-3'
  const asked = [
    { name: `FIPS ${level} (US tests of cryptographic products)`, value: u.fipsCertification },
    { name: 'Common Criteria (an international security evaluation)', value: u.ccCertification },
    { name: 'PCI (rules of the payment card industry)', value: u.pciCertification },
  ].filter((c) => Object.hasOwn(CERTIFICATION_IN_WORDS, c.value))
  const scheme =
    Object.hasOwn(CERTIFICATION_IN_WORDS, u.ccCertification) && namedScheme(u.ccScheme)
      ? u.ccScheme
      : ''
  if (asked.length === 0 && !u.certificationFuture) return null
  return (
    <section className="mt-2.5 rounded-xl border border-border bg-background/60 p-2.5 text-xs">
      <h4 className={eyebrow}>{asked.length ? 'Certificates asked for' : 'Certificates'}</h4>
      <dl className="grid gap-1">
        {asked.map((c) => (
          <div key={c.name}>
            <dt className="inline font-bold text-foreground">{c.name}: </dt>
            <dd className="inline text-fg2">{CERTIFICATION_IN_WORDS[c.value]}</dd>
          </div>
        ))}
      </dl>
      {asked.length > 1 && u.certificationLogic === 'any-of' && (
        <p className="mt-1 text-fg2">Any one of these is enough.</p>
      )}
      {asked.length > 1 && u.certificationLogic === 'all-of' && (
        <p className="mt-1 text-fg2">All of these are needed.</p>
      )}
      {(scheme || u.certificationFuture) && (
        <Expander title="Details for specialists" compact>
          {scheme && (
            <p className="mt-1 text-fg2">
              <span className="font-bold text-foreground">Common Criteria scheme: </span>
              <CityText>{scheme}</CityText>
            </p>
          )}
          {u.certificationFuture && (
            <p className="mt-1 text-fg2">
              <span className="font-bold text-foreground">What is changing: </span>
              <CityText>{certificationChangeInWords(u.certificationFuture)}</CityText>
            </p>
          )}
        </Expander>
      )}
    </section>
  )
}

function UseCaseCryptoVerdict({ u }: { u: IndustryUseCase }) {
  const cls = classifyUseCaseCrypto(u)
  switch (cls) {
    case 'exposed':
      return (
        <p className="mt-2 rounded-xl border-2 p-2 text-sm bg-status-error text-status-error">
          A large quantum computer could break the public-key cryptography used here.
        </p>
      )
    case 'production-hybrid-kem':
      return (
        <p className="mt-2 rounded-xl border-2 border-primary/50 bg-primary/10 p-2 text-sm text-foreground">
          Partly protected. In some products, agreeing on a key is already post-quantum, so what is
          recorded there today stays secret. The signatures that prove who is who are not yet.
        </p>
      )
    case 'production-full':
      return (
        <p className="mt-2 rounded-xl border-2 p-2 text-sm bg-status-success text-status-success">
          Some products already use post-quantum cryptography for this service. Others may not yet,
          so check yours.
        </p>
      )
    case 'legacy-symmetric':
      return (
        <p className="mt-2 rounded-xl border border-border bg-caution p-2 text-sm text-caution-foreground">
          {u.classicalMechanisms.includes('3DES')
            ? 'Still uses Triple DES, an old kind of encryption with one shared key. It needs replacing with AES, with or without quantum computers.'
            : 'The radio link is encrypted with one shared key. A quantum computer weakens such encryption but does not break it; longer keys keep it safe.'}
        </p>
      )
    case 'symmetric-safe':
      return (
        <p className="mt-2 rounded-xl border border-border bg-muted/60 p-2 text-sm text-foreground">
          The record names no key here that a quantum computer could break. {WHAT_STILL_HOLDS}
        </p>
      )
    case 'policy-or-unmapped':
      return (
        <p className="mt-2 rounded-xl border border-border bg-muted/60 p-2 text-sm text-fg2">
          The record names no public-key cryptography in use today, so this is not counted as
          exposed. That does not mean it has been checked and found safe.
        </p>
      )
  }
}

/** The published record in its own technical words, for a reader who wants them. */
function TechnicalRecord({ u }: { u: IndustryUseCase }) {
  return (
    <div className="mt-2.5" data-technical-record>
      <Expander title="The published record, for specialists">
        <p className="mt-1.5 text-sm font-semibold text-foreground">
          <CityText>{u.useCaseLabel}</CityText>
        </p>
        {u.summary && (
          <p className="mb-2 mt-1 text-sm text-foreground">
            <CityText>{u.summary}</CityText>
          </p>
        )}
        <dl>
          <ParamRow label="Key types and sizes today" params={u.classicalParameters} />
          <ParamRow label="Key types and sizes after the change" params={u.pqcParameters} />
        </dl>
      </Expander>
    </div>
  )
}

export function UseCaseCard({
  useCase: u,
  broken,
  mode,
  stories,
  threats,
  onBack,
  openStory,
}: {
  useCase: IndustryUseCase
  broken: boolean
  mode: BreakMode
  stories: CityStory[]
  threats: BuildingThreats
  onBack: () => void
  openStory: (s: CityStory) => void
}) {
  const minor: IndustryThreats | undefined = useCaseThreats(threats, u.useCaseId)
  const subjectKind = classifyUseCaseSubjectKind(u)
  const plain = servicePlain(u.useCaseId)
  const assistantQuestion =
    u.pqcMechanisms.length > 0
      ? `How does ${u.useCaseLabel} in ${u.industry} migrate from ${u.classicalMechanisms.join(', ') || 'classical cryptography'} to ${u.pqcMechanisms.join(', ')}?`
      : `What post-quantum cryptography standards apply to ${u.useCaseLabel} in ${u.industry}?`
  return (
    <div>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <Button variant="link" type="button" className="px-0" onClick={onBack}>
          <ChevronLeft className="h-4 w-4" aria-hidden /> All services
        </Button>
        <AskAssistantButton variant="text" label="Ask Assistant" question={assistantQuestion} />
      </div>
      <div className="mb-1 flex flex-wrap items-center gap-1.5">
        <TagChip>{subjectKind}</TagChip>
        <span className="text-xs text-fg2">
          <CityText>{u.industry}</CityText>
        </span>
      </div>
      <h3 className="type-block-title">{serviceName(u)}</h3>
      {plain && (
        <p className="mt-1 text-sm text-foreground" data-service-plain>
          {plain}
        </p>
      )}
      {mode === 'ai' ? (
        <div className="mb-2" />
      ) : (
        <p className="mb-2 mt-1 flex items-start gap-1.5 text-sm font-semibold">
          <UseCaseMark u={u} broken={broken} />
          <span
            className={
              classifyUseCaseCrypto(u) === 'production-full'
                ? 'text-status-success'
                : 'text-foreground'
            }
          >
            {MIGRATION_STATUS_FOR_USE[stageOf(u)]}
          </span>
        </p>
      )}
      {stories.length > 0 && (
        <div className="mb-3 grid gap-2">
          {stories.map((s) => (
            <RoleButton
              key={s.id}
              emphasis={
                stories.length === 1 || (s.kind === 'ai') === (mode === 'ai')
                  ? 'primary'
                  : 'secondary'
              }
              className="h-auto w-full gap-2 whitespace-normal"
              onClick={() => openStory(s)}
            >
              <Images className="h-4 w-4 shrink-0" aria-hidden /> See what happens
              {stories.length > 1 && `: ${STORY_KIND_LABEL[s.kind]}`}
              {storyBasisWords(s)}
            </RoleButton>
          ))}
        </div>
      )}
      <dl>
        <ProtocolRow
          label="Secure connections and formats today"
          protocolIds={u.protocolsCurrent}
        />
        <AlgorithmRow label="Cryptography today" values={u.classicalMechanisms} />
        <AlgorithmRow label="Post-quantum replacement" values={u.pqcMechanisms} />
        <PlainListRow
          label="How the new cryptography is put together"
          values={u.pqcConstructions}
        />
        <ProtocolRow
          label="Secure connections and formats after the change"
          protocolIds={u.protocolsTarget}
        />
      </dl>
      {mode !== 'ai' && <UseCaseCryptoVerdict u={u} />}
      <CertificationBlock u={u} />
      <TechnicalRecord u={u} />
      {mode === 'quantum' && minor && (minor.attacks.length > 0 || minor.other.length > 0) && (
        <section className="mt-3">
          <h4 className={eyebrow}>
            On the Threats page: <CityText>{minor.industry}</CityText>
          </h4>
          <ul className="grid gap-1.5">
            {minor.attacks.map((t) => (
              <ThreatItem key={t.threatId} t={t} industry={minor.industry} />
            ))}
          </ul>
          <OtherRecords rows={minor.other} industry={minor.industry} />
        </section>
      )}
      {/* R-Ladder Level 3: Actions & Hub next steps before Level 5 Limits */}
      <NextStepsBlock useCase={u} />
      <LearningFrame {...learningFrameForUseCase(u, broken)} layout="stack" className="mt-3" />
    </div>
  )
}

/** The part of a service's move that stops a story's attack: key exchange or signatures, not both. */
function storyMigrationPaths(story: CityStory, useCase: IndustryUseCase) {
  if (story.kind !== 'quantum') return []
  const group = story.quantumAttack === 'decryptLater' ? 'key-exchange' : 'signature'
  return migrationPaths(useCase).filter((p) => p.group === group && p.replacements.length > 0)
}

/** Today's algorithms, what replaces each with its standard, and how far the move has come. */
function MigrationLine({
  useCase,
  story,
}: {
  useCase: IndustryUseCase
  /** Beside a story's fix, only the part that fix is about, and only when a replacement is recorded. */
  story?: CityStory
}) {
  const paths = story ? storyMigrationPaths(story, useCase) : migrationPaths(useCase)
  if (paths.length === 0) return null
  // The algorithms' standards may be final while the sector's own are not: say whose status it is.
  const status = MIGRATION_STATUS_FOR_USE[stageOf(useCase)]
  // A story's text says when no method has been settled: "Replacement" beside it would say one has.
  const proposed =
    useCase.pqcClaimBasis === 'proposed' || (story && useCase.migrationStatus !== 'production')
  return (
    <div className="grid gap-1 text-sm text-foreground" data-migration-line>
      {story && <p className="text-xs text-fg2">From our own record of this service:</p>}
      {paths.map((p) => (
        <p key={p.group}>
          {paths.length > 1 && <span className="font-bold">{p.label}. </span>}
          <span className="font-semibold">Today:</span>{' '}
          <CityText>
            {p.today.length > 0 ? p.today.join(', ') : 'none recorded for this use yet'}
          </CityText>{' '}
          <span aria-hidden>→</span>{' '}
          <span className="font-semibold">
            {proposed && p.replacements.length > 0 ? 'Proposed for this use' : 'Replacement'}:
          </span>{' '}
          <CityText>
            {p.replacements.length > 0
              ? p.replacements.map(replacementText).join(', ')
              : 'none recorded for this use yet'}
          </CityText>
          {paths.length === 1 && ` · ${status}`}
        </p>
      ))}
      {paths.length > 1 && <p>{status}</p>}
    </div>
  )
}

/** Who at PQC Today works on a story's fix, the lesson that teaches it, and how far migration has come. */
function FixLinks({
  step,
  story,
  useCase,
}: {
  step: CityStoryStep
  story: CityStory
  useCase?: IndustryUseCase
}) {
  const lesson = step.lesson ? learnLink(step.lesson) : undefined
  // Only a quantum break is fixed by moving to the replacement algorithms.
  const path = useCase && storyMigrationPaths(story, useCase).length > 0
  const fixDetail = [
    story.quantumAttack ? HOW_THE_FIX_STOPS_IT[story.quantumAttack] : '',
    // How far post-quantum adoption has come says nothing about a fix that is not cryptography.
    useCase && !path && story.kind === 'quantum' ? MIGRATION_STATUS_FOR_USE[stageOf(useCase)] : '',
  ]
    .filter(Boolean)
    .join(' ')
  return (
    <div className="mt-2 space-y-2 rounded-xl border-2 border-border p-2.5">
      {path && <MigrationLine useCase={useCase} story={story} />}
      {fixDetail && (
        <p className="text-xs text-fg2">
          <CityText>{fixDetail}</CityText>
        </p>
      )}
      <ul className="grid gap-1">
        {/* The general reader is a role on this site, not someone who works on a fix. */}
        {step.role && step.role !== 'curious' && (
          <li>
            <span className="text-xs font-bold text-fg2">Who works on it: </span>
            <Link
              className="text-sm text-primary hover:underline"
              to={`/world?level=city&building=pqc-today&role=${step.role}`}
            >
              {PERSONAS[step.role].label}
            </Link>
          </li>
        )}
        {lesson && <NextLinkItem link={lesson} kind="Learn" />}
      </ul>
    </div>
  )
}

/** The Threats page's records this story retells, beside its source record, each on its side of the page. */
function StoryThreatsLine({ story }: { story: CityStory }) {
  const links = [
    ...threatIdsForStory(story, THREAT_ID_SET)
      .filter((id) => id !== story.recordId)
      .map((id) => ({
        id,
        title: THREAT_TITLE.get(id) ?? 'A threat record',
        href: `/threats?open=${encodeURIComponent(id)}`,
      })),
    // A reported case is named in the story's header, with its link.
    ...aiAttacksForStory(story)
      .filter((r) => r !== reportedCaseForStory(story))
      .map((r) => ({ id: r.id, title: r.title, href: aiAttacksHref(r.id) })),
  ]
  if (links.length === 0) return null
  return (
    <p
      data-testid="story-threats-link"
      className="mt-2.5 rounded-xl border border-border bg-muted/40 px-2.5 py-1.5 text-xs text-fg2"
    >
      <span className="font-semibold text-foreground">On the Threats page: </span>
      {links.map((l, i) => (
        <span key={l.id}>
          {i > 0 && '; '}
          <Link to={l.href} className="font-medium text-primary hover:underline">
            {l.title}
          </Link>
        </span>
      ))}
    </p>
  )
}

/** One document by its title and publisher, as a link: the Hub's own record of it, or the document. */
function DocumentName({ record, cited }: { record?: NamedRecord; cited?: CitedDocument }) {
  const document = record ? record.document : cited
  const toRecord = record && (
    <Link to={record.href} className="font-medium text-primary hover:underline">
      {record.title}
    </Link>
  )
  if (document)
    return (
      <>
        <a
          href={document.url}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-primary hover:underline"
        >
          {document.title}
          <ArrowUpRight className="inline h-3 w-3" aria-hidden />
        </a>{' '}
        (
        {record ? (
          <>
            {record.place}: {toRecord}
          </>
        ) : (
          cited?.publisher
        )}
        )
      </>
    )
  if (!record) return null
  return (
    <>
      {toRecord} (
      {record.publisher && (
        <>
          <CityText>{publisherInWords(record.publisher)}</CityText>,{' '}
        </>
      )}
      {record.place}
      {record.unverified && ', where it is not yet verified'})
    </>
  )
}

const documentTitle = (record?: NamedRecord, cited?: CitedDocument): string =>
  (record?.document ?? record ?? cited)?.title ?? ''

/** What the documents say about this step, each beside its name; or that the step is our own. */
function StoryProvenanceLine({ story, phase }: { story: CityStory; phase: StoryPhase }) {
  const record = story.recordId ? storyRecord(story.recordId) : undefined
  const cited = story.citedSource
  if (!record && !cited) return null
  const { sources, retells } = sourcesOfStory(story.id)
  const said = sources.filter((s) => s.says[phase])
  // Every document of the story is named on every step, its own source first.
  const others = sources.flatMap((s) => (s.recordId ? [storyRecord(s.recordId)] : []))
  return (
    <div
      data-story-source
      className="mt-2.5 grid gap-1 rounded-xl border border-border bg-muted/40 px-2.5 py-1.5 text-xs text-fg2"
    >
      {said.map((s) => (
        <p key={s.recordId ?? 'own'} data-source-says>
          <span className="font-semibold text-foreground">What the source says: </span>
          <CityText>{s.says[phase] ?? ''}</CityText>
          {sources.length > 1 && (
            <> ({documentTitle(s.recordId ? storyRecord(s.recordId) : record, cited)})</>
          )}
        </p>
      ))}
      {said.length === 0 && (
        <p data-own-explanation>
          {retells?.includes(phase)
            ? 'This step retells what the source says.'
            : phase === 'fix'
              ? 'This advice is ours, not the source’s.'
              : 'This step is our own explanation, not a statement of the source.'}
        </p>
      )}
      <p>
        <span className="font-semibold text-foreground">
          {others.length > 0 || cited?.alsoUrl ? 'Sources: ' : 'Source: '}
        </span>
        <DocumentName record={record} cited={cited} />
        {cited?.alsoUrl && cited.alsoTitle && cited.alsoPublisher && (
          <>
            {' and '}
            <DocumentName
              cited={{
                title: cited.alsoTitle,
                publisher: cited.alsoPublisher,
                url: cited.alsoUrl,
              }}
            />
          </>
        )}
        {others.map((r) => (
          <Fragment key={r.href}>
            {'; '}
            <DocumentName record={r} />
          </Fragment>
        ))}
        {cited && ` · copy saved ${cited.savedOn}`}
      </p>
    </div>
  )
}

export function StoryViewer({
  story,
  useCase,
  mode,
  onClose,
  fullScreen = false,
  returnFocus,
}: {
  story: CityStory
  /** The service the story shows, when it shows one: its record says how far the fix has come. */
  useCase?: IndustryUseCase
  mode: BreakMode
  onClose: () => void
  /** Full-viewport swipeable overlay for phone screens. */
  fullScreen?: boolean
  /** Where focus goes when the story closes and the button that opened it has been drawn anew. */
  returnFocus?: () => HTMLElement | null | undefined
}) {
  // A story with its own fifth step says what protects it there; the others read it off the record.
  const fixFrom =
    !story.steps.some((s) => s.phase === 'fix') &&
    useCase &&
    useCase.pqcMechanisms.length > 0 &&
    story.kind === 'quantum'
      ? useCase
      : undefined
  const inAddress = useContext(StoryStepContext)
  const [own, setOwn] = useState(() => openingStep(story, mode))
  // On the City page the step is kept in the address; a viewer drawn on its own keeps it itself.
  const i = !inAddress
    ? own
    : inAddress.storyId === story.id
      ? stepFromAddress(inAddress.raw, story.steps.length)
      : openingStep(story, mode)
  const setI = useCallback(
    (n: number) => {
      const to = Math.min(Math.max(n, 0), story.steps.length - 1)
      if (inAddress) inAddress.setStep(story.id, to)
      else setOwn(to)
    },
    [inAddress, story]
  )
  const step = story.steps[i]
  const last = story.steps.length - 1
  const reportedCase = reportedCaseForStory(story)
  const fromRealCase = aiStoryBasis(story) === 'reported'
  const panel = useReadingPanel(onClose, { returnFocus })
  const touchStartX = useRef<number | null>(null)
  const answered = useCityProgressStore((s) => s.answeredStoryIds.includes(story.id))
  // Until its question is answered, the last step's main button leads there; leaving is a choice.
  const hasQuestion = i === last && questionForStory(story.id) !== undefined
  const asks = hasQuestion && !answered
  const goToQuestion = () => {
    const check = panel.current?.querySelector<HTMLElement>('[data-story-check]')
    check?.scrollIntoView?.({ block: 'start' })
    // The question itself takes the focus, so it is read out first; the answers come next.
    check?.querySelector<HTMLElement>('[data-question-focus]')?.focus({ preventScroll: true })
  }
  useEffect(() => {
    // The arrow keys step the story while focus is in it; the page keeps them everywhere else.
    const onKey = (e: KeyboardEvent) => {
      if (!(e.target instanceof Node) || !panel.current?.contains(e.target)) return
      // In the check question the arrow keys choose an answer.
      if (e.target instanceof HTMLInputElement) return
      if (e.key === 'ArrowRight') setI(i + 1)
      if (e.key === 'ArrowLeft') setI(i - 1)
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [i, setI, panel])
  const phaseLabel = {
    normal: 'When it works',
    breach: 'The break',
    attacker: 'What the attacker gains',
    impact: 'What happens next',
    fix: 'The protection',
  }
  return (
    <aside
      ref={panel}
      tabIndex={-1}
      aria-label={story.title}
      data-world-story
      data-record-viewer
      // It lies over the City, which would jump sideways if the left menu folded to make room.
      data-over-page
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0]?.clientX ?? null
      }}
      onTouchEnd={(e) => {
        const startX = touchStartX.current
        touchStartX.current = null
        const endX = e.changedTouches[0]?.clientX
        if (startX === null || endX === undefined) return
        const delta = endX - startX
        if (delta <= -45) setI(i + 1)
        else if (delta >= 45) setI(i - 1)
      }}
      className={
        fullScreen
          ? 'fixed inset-0 z-dialog flex flex-col bg-card pb-[env(safe-area-inset-bottom)] pt-[env(safe-area-inset-top)]'
          : STORY_PANEL
      }
    >
      <div className="flex min-h-0 flex-1 flex-col">
        <header className="flex items-start justify-between gap-2 border-b border-border p-3">
          <div>
            <div className="flex flex-wrap gap-1.5">
              <IllustrationTag />
              <Chip family="category" word={STORY_KIND_LABEL[story.kind]} />
              {story.basis && (
                <Chip family="category" tone="warn" word={STORY_BASIS_LABEL[story.basis]} />
              )}
              {aiStoryBasis(story) === 'reported' && (
                <TagChip>{AI_STORY_BASIS_LABEL.reported}</TagChip>
              )}
              {story.quantumAttack && (
                <TagChip>{ATTACK_KIND_TEXT[story.quantumAttack].label}</TagChip>
              )}
            </div>
            <h2 className="type-section-title mt-1">{story.title}</h2>
            <p className="text-xs text-fg2">
              {story.basis ? STORY_BASIS_HINT[story.basis] : STORY_KIND_HINT[story.kind]}
            </p>
            {!story.basis && <p className="text-xs text-fg2">{ILLUSTRATION_HINT}</p>}
            {reportedCase && (
              <p data-testid="story-reported-case" className="mt-1 text-xs text-fg2">
                <span className="font-semibold text-foreground">Based on a reported case: </span>
                <Link
                  to={aiAttacksHref(reportedCase.id)}
                  className="font-medium text-primary hover:underline"
                >
                  {reportedCase.title}
                </Link>
                . The setting and the people are illustrative.
              </p>
            )}
            <ShareButton
              title={story.title}
              url={worldStoryHref(story, storyBuilding(story, ALL_BUILDINGS))}
              copyLabel="Copy link to this story"
              buttonClassName="-ml-2 max-md:min-h-touch"
            />
          </div>
          <Button
            variant="ghost"
            size="icon"
            type="button"
            className="min-h-touch min-w-touch"
            onClick={onClose}
            aria-label="Close story"
          >
            <X className="h-4 w-4" aria-hidden />
          </Button>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto p-3">
          {step.image ? (
            <ZoomablePicture
              key={step.image}
              src={`${STORY_IMAGE_DIR}${step.image}`}
              alt={[`${step.title}. ${step.text}`, step.imageAlt].filter(Boolean).join(' ')}
              label={`${story.title} — ${step.title}`}
              frameClassName="mx-auto max-w-full rounded-2xl border border-border bg-muted"
              // Sized by its width, so its place is kept before the picture has arrived. Smaller where
              // a question follows, so the text and the question come up the panel.
              imgClassName={`mx-auto block aspect-[3/2] h-auto w-full object-contain ${
                hasQuestion ? 'max-w-[39dvh]' : 'max-w-[63dvh]'
              }`}
            />
          ) : step.phase !== 'attacker' ? null : (
            <div className="flex aspect-[3/1] w-full flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-muted p-4 text-center">
              <p className={eyebrow}>Who gains{!fromRealCase && ', in our example'}</p>
              <p className="type-section-title">{story.gain?.actor ?? 'The attacker'}</p>
            </div>
          )}
          <p className={`${eyebrow} mt-3`}>
            {phaseLabel[step.phase]} · step {i + 1} of {story.steps.length}
            {asks && ' · a question follows'}
          </p>
          <p className="font-display text-base font-semibold text-foreground">{step.title}</p>
          <p className="text-sm text-fg2">
            <CityText>{step.text}</CityText>
          </p>
          {step.phase === 'breach' && story.cause && (
            <p className="mt-2 rounded-xl border-2 border-border p-2 text-sm text-foreground">
              <span className="font-bold">How it breaks: </span>
              <CityText>{story.cause}</CityText>
            </p>
          )}
          {step.phase === 'fix' && <FixLinks step={step} story={story} useCase={useCase} />}
          {step.phase === 'impact' && fixFrom && (
            <div className="mt-2 space-y-2 rounded-xl border-2 border-border p-2">
              <p className="text-sm font-bold text-foreground">The fix</p>
              <MigrationLine useCase={fixFrom} />
              {story.quantumAttack && (
                <p className="text-xs text-fg2">
                  <CityText>{HOW_THE_FIX_STOPS_IT[story.quantumAttack]}</CityText>
                </p>
              )}
            </div>
          )}
          {(step.phase === 'attacker' || step.phase === 'impact') && story.gain && (
            <p className="mt-2 text-sm">
              <WhoGains gain={story.gain} example={!fromRealCase} />
            </p>
          )}
          {i === last && <StoryCheck key={story.id} storyId={story.id} />}
          {asks && (
            <Button variant="ghost" type="button" onClick={onClose}>
              Skip the question
            </Button>
          )}
          <StoryProvenanceLine story={story} phase={step.phase} />
          <StoryThreatsLine story={story} />
          {i === last && story.kind === 'ai' && (
            <WhatToDoNext folded>
              <AiLessons />
            </WhatToDoNext>
          )}
          {i === last && story.kind !== 'ai' && useCase && (
            <NextStepsBlock
              useCase={useCase}
              heading="h3"
              recordOnly={story.kind === 'other'}
              folded
            />
          )}
        </div>
        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-border p-3">
          <Button variant="outline" type="button" disabled={i === 0} onClick={() => setI(i - 1)}>
            <ChevronLeft className="h-4 w-4" aria-hidden /> Back
          </Button>
          <div
            className="flex flex-wrap items-center justify-center gap-1 max-md:order-first max-md:w-full"
            role="group"
            aria-label="Story phases"
          >
            {story.steps.map((s, n) => {
              const shortPhase: Record<CityStoryStep['phase'], string> = {
                normal: 'Works',
                breach: 'Break',
                attacker: 'Gain',
                impact: 'Impact',
                fix: 'Fix',
              }
              return (
                <Button
                  key={`${s.phase}-${n}`}
                  variant="ghost"
                  type="button"
                  aria-current={n === i ? 'step' : undefined}
                  aria-label={`Step ${n + 1}: ${phaseLabel[s.phase]}`}
                  onClick={() => setI(n)}
                  className={`h-auto rounded-[6px] border border-border px-2 py-0.5 text-xs font-semibold transition-colors max-md:min-h-touch ${
                    n === i
                      ? 'bg-secondary text-secondary-foreground'
                      : 'bg-card text-fg2 hover:bg-muted hover:text-foreground'
                  }`}
                >
                  {shortPhase[s.phase]}
                </Button>
              )
            })}
          </div>
          {i < last ? (
            <RoleButton emphasis="primary" onClick={() => setI(i + 1)}>
              Next <ChevronRight className="h-4 w-4" aria-hidden />
            </RoleButton>
          ) : asks ? (
            <RoleButton emphasis="primary" onClick={goToQuestion}>
              Answer one question
            </RoleButton>
          ) : (
            <RoleButton emphasis="primary" onClick={onClose}>
              Done
            </RoleButton>
          )}
        </footer>
      </div>
    </aside>
  )
}

/**
 * For a stop's attacks that have no story of their own: another story of the same place, said to be
 * another attack, or where to look when the place has none at all.
 */
export function TourStopStory({
  stop,
  placeName,
  openStory,
}: {
  stop: TourStop
  placeName: string
  openStory: (s: CityStory) => void
}) {
  const untold = untoldThreats(stop)
  if (untold.length === 0) return null
  const why = untold.length === 1 ? WHY_NO_STORY[untold[0].threatId] : undefined
  const story = relatedStory(stop, ALL_BUILDINGS)
  if (!story)
    return (
      <p className="mt-2 text-sm text-fg2">
        {why ?? 'No story here yet.'} The panel for {placeName} shows what its cryptography
        protects.
      </p>
    )
  return (
    <div className="mt-2 grid gap-1" data-tour-related-story>
      <p className="text-xs text-fg2">
        {why
          ? why
          : untold.length === stop.threats.length
            ? untold.length === 1
              ? 'No story shows this attack yet.'
              : 'No story shows these attacks yet.'
            : `No story shows “${untold.map(tourTitle).join('” or “')}” yet.`}{' '}
        Another attack at this place, as a story:
      </p>
      <BuildingStoryButton story={story} emphasis="secondary" openStory={openStory} />
    </div>
  )
}

/**
 * One Critical record on the tour: what could happen in plain words, then the title it has on the
 * Threats page with its terms explained, and its story when there is one.
 */
export function TourRecord({ t, openStory }: { t: ThreatData; openStory: (s: CityStory) => void }) {
  const storyId = THREAT_STORY[t.threatId]
  const story = storyId ? storyById(storyId) : undefined
  const attack = isAttack(t)
  return (
    <li className="rounded-xl border-2 border-border p-2 text-sm">
      <h3 className="font-semibold text-foreground">{attack ? tourTitle(t) : publishedTitle(t)}</h3>
      {attack && (
        <p className="mt-0.5 text-foreground" data-tour-sentence>
          <CityText>{tourSentence(t)}</CityText>
        </p>
      )}
      <div className="mt-1.5 flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
        {story && (
          <Button
            variant="outline"
            size="sm"
            type="button"
            className="gap-1"
            onClick={() => openStory(story)}
          >
            <Images className="h-3.5 w-3.5" aria-hidden /> See what happens
          </Button>
        )}
        <Link
          to={threatsUrl(canonicalThreatIndustry(t.industry), t.threatId)}
          className="text-xs font-semibold text-primary hover:underline max-md:inline-flex max-md:min-h-touch max-md:items-center"
          aria-label={`Open the record on the Threats page: ${publishedTitle(t)}`}
        >
          Open the record
        </Link>
      </div>
      {attack && (
        <p className="mt-1 text-xs text-fg2" data-tour-published>
          {THREAT_RECORD_TYPE_LABELS[getThreatRecordType(t)]} on the Threats page:{' '}
          <CityText>{publishedTitle(t)}</CityText>
        </p>
      )}
    </li>
  )
}

/** The Critical attacks without a stop, each with its place and why no story tells it. */
export function UntouredAttacks({
  untold,
  nameOf,
}: {
  untold: readonly UntouredAttack[]
  nameOf: (id: string) => string
}) {
  return untold.map(({ threat: t, buildingId }) => (
    <p key={t.threatId} className="mt-1 text-sm text-fg2" data-tour-untold={t.threatId}>
      One Critical attack is not on the tour:{' '}
      <Link
        to={threatsUrl(canonicalThreatIndustry(t.industry), t.threatId)}
        className="text-primary hover:underline"
      >
        {tourTitle(t)}
      </Link>{' '}
      ({nameOf(buildingId)}). <CityText>{WHY_NO_STORY[t.threatId]}</CityText>
    </p>
  ))
}

export function TourCard({
  stop,
  index,
  total,
  buildingName,
  stopNames,
  threatCount,
  underwayCount,
  leftOut,
  untold,
  nameOf,
  panelOpen,
  storyOpen = false,
  onBack,
  onNext,
  onSelectStop,
  onLeave,
  openStory,
}: {
  stop?: TourStop
  index: number
  total: number
  buildingName?: string
  stopNames?: string[]
  /** Critical attack records across the whole tour. */
  threatCount: number
  /** Other Critical records (deadlines, milestones, guidance, evidence) shown along the way. */
  underwayCount: number
  /** Critical records that are not attacks and sit outside the tour's buildings. */
  leftOut: number
  /** Critical attacks without a stop, named at the end. */
  untold: readonly UntouredAttack[]
  nameOf: (id: string) => string
  /** What is open on the right: the card keeps to the space beside it. */
  panelOpen: SidePanel | boolean
  /** A story is open: it has its own Back and Next, so the card keeps to its text. */
  storyOpen?: boolean
  onBack: () => void
  onNext: () => void
  onSelectStop?: (index: number) => void
  onLeave: () => void
  openStory: (s: CityStory) => void
}) {
  // The button that starts the tour is drawn anew when the tour ends.
  const card = useReadingPanel(onLeave, {
    returnFocus: () => document.querySelector<HTMLElement>('[data-tour-start]'),
  })
  return (
    <div
      ref={card as React.RefObject<HTMLDivElement>}
      tabIndex={-1}
      className={`glass-panel pointer-events-auto absolute bottom-3 z-40 mx-auto ${stop ? 'max-w-[560px]' : 'max-w-[560px] lg:max-w-[860px]'} p-3 outline-none focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-solid max-md:bottom-[calc(var(--mobile-nav-height,64px)+0.75rem)] ${readingArea(panelOpen)}`}
      role="region"
      aria-label="Critical threats tour"
    >
      <div className="flex items-start justify-between gap-2">
        <p className={eyebrow}>
          <Footprints className="mr-1 inline h-3.5 w-3.5" aria-hidden />
          Critical threats tour · {stop ? `stop ${index + 1} of ${total}` : 'end of the tour'}
        </p>
        <Button variant="ghost" size="sm" type="button" onClick={onLeave}>
          Leave tour
        </Button>
      </div>
      {stop ? (
        <>
          <h2 className="type-section-title">{buildingName}</h2>
          <p className="text-xs text-fg2">
            {stop.threats.length} Critical {stop.threats.length === 1 ? 'attack' : 'attacks'}
            {stop.underway.length > 0 &&
              ` and ${stop.underway.length} other Critical ${stop.underway.length === 1 ? 'record' : 'records'}`}{' '}
            from the Threats page
          </p>
          <div className="mt-2 max-h-[min(16rem,calc(45dvh-12rem))] min-h-[6rem] overflow-y-auto pr-1">
            <ul className="grid gap-1.5">
              {stop.threats.map((t) => (
                <TourRecord key={t.threatId} t={t} openStory={openStory} />
              ))}
            </ul>
            <TourStopStory
              stop={stop}
              placeName={buildingName ?? 'this place'}
              openStory={openStory}
            />
            {stop.underway.length > 0 && (
              <>
                <h3 className="type-eyebrow mb-1 mt-2">Other Critical records here</h3>
                <ul className="grid gap-1.5">
                  {stop.underway.map((t) => (
                    <TourRecord key={t.threatId} t={t} openStory={openStory} />
                  ))}
                </ul>
              </>
            )}
          </div>
        </>
      ) : (
        <>
          <h2 className="type-section-title">
            You visited {untold.length === 0 && 'all '}
            {threatCount} Critical attacks in {total} buildings
          </h2>
          <p className="mt-1 text-sm text-fg2">
            {underwayCount > 0 &&
              `${underwayCount} more Critical ${underwayCount === 1 ? 'record' : 'records'} came up along the way. `}
            {leftOut > 0 &&
              `${leftOut} more ${leftOut === 1 ? 'sits' : 'sit'} in buildings with no Critical attack (deadlines, milestones or guidance). `}
            The{' '}
            <Link to="/threats" className="text-primary hover:underline">
              Threats page
            </Link>{' '}
            lists every threat scenario, and keeps the other records apart as background.
          </p>
          <UntouredAttacks untold={untold} nameOf={nameOf} />
          <p className="mt-1 text-sm text-fg2">
            The coloured lines in the City now join these buildings to the shared services they rely
            on:
          </p>
          <CityLinkKey mode="normal" className="mt-1" />
          <p className="mt-1.5 text-sm text-fg2">
            Your next step:{' '}
            <Link to="/assess" className="text-primary hover:underline">
              Assess your readiness
            </Link>{' '}
            ·{' '}
            <Link to="/learn" className="text-primary hover:underline">
              Continue in Learn
            </Link>
            .
          </p>
        </>
      )}
      {onSelectStop && total > 1 && !storyOpen && (
        <div
          className="mt-2.5 flex flex-wrap items-center gap-1"
          role="group"
          aria-label="Tour stops"
        >
          {Array.from({ length: total }, (_, n) => {
            const label = stopNames?.[n] ?? `Stop ${n + 1}`
            const isCurrent = !!stop && n === index
            const isVisited = !stop || n < index
            return (
              <Button
                key={n}
                variant="ghost"
                type="button"
                aria-current={isCurrent ? 'step' : undefined}
                aria-label={`Stop ${n + 1}: ${label}`}
                title={label}
                onClick={() => onSelectStop(n)}
                className={`h-8 min-w-8 rounded-[6px] border border-border px-2 py-0 text-xs font-semibold transition-colors max-md:min-h-touch max-md:min-w-touch ${
                  isCurrent
                    ? 'bg-primary text-primary-foreground'
                    : isVisited
                      ? 'bg-status-success/20 text-status-success hover:bg-status-success/30'
                      : 'bg-card text-fg2 hover:bg-muted'
                }`}
              >
                {n + 1}
              </Button>
            )
          })}
        </div>
      )}
      {!storyOpen && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <Button variant="outline" type="button" disabled={index === 0} onClick={onBack}>
            <ChevronLeft className="h-4 w-4" aria-hidden /> Back
          </Button>
          {stop ? (
            <RoleButton emphasis="primary" onClick={onNext}>
              {index + 1 < total ? 'Next stop' : 'Finish'}{' '}
              <ChevronRight className="h-4 w-4" aria-hidden />
            </RoleButton>
          ) : (
            <RoleButton emphasis="primary" onClick={onLeave}>
              Close
            </RoleButton>
          )}
        </div>
      )}
    </div>
  )
}

export type GroupFilter = 'all' | 'life' | 'support'

export function Legend({
  filter,
  setFilter,
  showLinks,
  setShowLinks,
  onTour,
  onPlaces,
  touring,
  mode = 'normal',
  searchEntries,
  onSelectSearch,
  activeSearchLabel,
  onClearSearch,
  roleLabel,
  roleFilter,
  onToggleRoleFilter,
  startCollapsed = false,
  hidden = false,
  light = 'day',
  onChangeLight,
  showNames = true,
  setShowNames,
}: {
  filter: GroupFilter
  setFilter: (f: GroupFilter) => void
  showLinks: boolean
  setShowLinks: (v: boolean) => void
  onTour: () => void
  /** Opens the list of every place, which needs no pointer. */
  onPlaces?: () => void
  touring: boolean
  /** The view, which the key to the dependency lines follows. */
  mode?: BreakMode
  searchEntries?: WorldSearchEntry[]
  onSelectSearch?: (entry: WorldSearchEntry) => void
  activeSearchLabel?: string | null
  onClearSearch?: () => void
  roleLabel?: string | null
  roleFilter?: boolean
  onToggleRoleFilter?: () => void
  light?: CityLight
  /** Left out where the City has no time of day (the flat map). */
  onChangeLight?: (light: CityLight) => void
  showNames?: boolean
  /** Left out where the names are always there (the flat map). */
  setShowNames?: (shown: boolean) => void
  /** Start closed, where the panel would cover part of the flat map. */
  startCollapsed?: boolean
  /** Out of the way while a card (tour, explainer, first visit) has the space; comes back as it was. */
  hidden?: boolean
}) {
  const [userCollapsed, setUserCollapsed] = useState(startCollapsed)
  const collapsed = touring || userCollapsed
  const options: { value: GroupFilter; label: string }[] = [
    { value: 'all', label: 'Everything' },
    { value: 'life', label: 'My day' },
    { value: 'support', label: 'Behind the scenes' },
  ]

  return (
    <div
      hidden={hidden}
      className={`glass-panel absolute bottom-3 left-3 z-30 p-3 text-sm ${
        collapsed ? 'w-auto' : 'w-[min(300px,80vw)] xl:w-[min(360px,80vw)]'
      }`}
    >
      <Expander
        title="Map controls"
        open={!collapsed}
        onOpenChange={(next) => {
          if (!touring) setUserCollapsed(!next)
        }}
      >
        <div className="pt-2">
          {!touring && (
            <RoleButton
              emphasis="primary"
              className="mb-2.5 w-full gap-2"
              onClick={onTour}
              data-tour-start
            >
              <Footprints className="h-4 w-4" aria-hidden /> Tour the critical threats
            </RoleButton>
          )}
          {onPlaces && (
            <RoleButton emphasis="secondary" className="mb-2.5 w-full gap-2" onClick={onPlaces}>
              <List className="h-4 w-4" aria-hidden /> All places
            </RoleButton>
          )}
          <CityProgressLine />
          <ul className="mb-2 grid gap-1">
            {CITY_GROUPS.map((g) => (
              <li key={g.id} className="flex items-center gap-2">
                <span
                  className={`inline-block h-3 w-3 shrink-0 rounded-full border border-border ${GROUP_SWATCH[g.id]}`}
                  aria-hidden
                />
                <span className="font-semibold text-foreground">{g.label}</span>
                <span className="text-xs text-fg2">{g.hint}</span>
              </li>
            ))}
          </ul>
          <div className="mb-2 flex flex-wrap items-center gap-1.5">
            <ChoiceChips
              label="Show buildings"
              options={options}
              value={filter}
              onChange={(v) => setFilter(v as GroupFilter)}
            />
            {roleLabel && onToggleRoleFilter && (
              <FacetPill
                label={`For ${roleLabel}`}
                pressed={!!roleFilter}
                onToggle={onToggleRoleFilter}
              />
            )}
          </div>
          {searchEntries && onSelectSearch && (
            <CitySearch entries={searchEntries} onSelect={onSelectSearch} />
          )}
          {activeSearchLabel && onClearSearch && (
            <div className="mb-2 flex items-center justify-between gap-2 rounded-lg border border-primary/40 bg-primary/10 px-2 py-1 text-xs">
              <span className="truncate font-semibold text-foreground">{activeSearchLabel}</span>
              <Button
                variant="link"
                type="button"
                className="h-auto shrink-0 p-0 text-xs"
                onClick={onClearSearch}
              >
                Clear
              </Button>
            </div>
          )}
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant={showLinks ? 'default' : 'outline'}
              size="dense"
              type="button"
              aria-pressed={showLinks}
              className="grow gap-2"
              onClick={() => setShowLinks(!showLinks)}
            >
              <Network className="h-4 w-4" aria-hidden /> Show dependencies
            </Button>
            {setShowNames && (
              <FacetPill
                label="Names"
                pressed={showNames}
                onToggle={() => setShowNames(!showNames)}
              />
            )}
            {onChangeLight && (
              <ChoiceChips
                label="Time of day in the City"
                className="shrink-0 gap-1.5"
                options={CITY_LIGHTS.map((l) => ({
                  value: l.id,
                  label: l.label,
                  icon: l.id === light ? <Check className="h-3 w-3" /> : undefined,
                }))}
                value={light}
                onChange={(v) => onChangeLight(v as CityLight)}
              />
            )}
          </div>
          {showLinks && <CityLinkKey mode={mode} className="mt-2" />}
        </div>
      </Expander>
    </div>
  )
}

const FORECAST = getCrqcForecast()

const AI_ATTACK_WAYS = [
  {
    icon: Bug,
    label: 'Find a flaw',
    text: 'AI searches the software or device that runs the cryptography for a mistake: a check that can be skipped, weak random numbers, a leak.',
  },
  {
    icon: KeyRound,
    label: 'Steal a key',
    text: 'AI helps an attacker find and take a private key from a server, a build system or a backup.',
  },
  {
    icon: UserRound,
    label: 'Impersonate a person',
    text: 'AI imitates a trusted voice, face or writing style, so a real person approves or signs the wrong thing.',
  },
  {
    icon: Bot,
    label: 'Fool a machine’s AI',
    text: 'In tests and simulations, researchers have shown that misleading objects, signs or wording can trick the AI guiding a vehicle, robot or drone into a wrong decision. No key is broken.',
  },
]

/** "Got it" stays in sight however long the card is; "About the World" leads to the first-visit card. */
function ExplainerActions({
  onClose,
  onAboutWorld,
  embedded,
}: {
  onClose: () => void
  onAboutWorld?: () => void
  embedded: boolean
}) {
  return (
    // The bar covers the scrolling area's own padding too, so no text shows below or beside it.
    <div
      className={`sticky z-10 mt-2 flex flex-wrap items-center gap-3 border-t border-border bg-card pt-2 ${
        embedded ? '-bottom-4 -mx-4 -mb-4 px-4 pb-4' : '-bottom-3 -mx-3 -mb-3 px-3 pb-3'
      }`}
    >
      <RoleButton emphasis="primary" className="flex-1" onClick={onClose}>
        Got it
      </RoleButton>
      {onAboutWorld && (
        <Button
          variant="link"
          type="button"
          className="h-auto p-0 text-xs font-bold"
          onClick={onAboutWorld}
        >
          About the World
        </Button>
      )}
    </div>
  )
}

export function AiExplainer({
  onClose,
  onAboutWorld,
  hidden = false,
  embedded = false,
}: {
  onClose: () => void
  /** Opens the World's first-visit card in place of this one. */
  onAboutWorld?: () => void
  hidden?: boolean
  embedded?: boolean
}) {
  const ref = useReadingPanel(onClose, { shown: !hidden && !embedded })
  const Tag = embedded ? 'div' : 'aside'
  return (
    <Tag
      ref={ref as never}
      tabIndex={embedded ? undefined : -1}
      hidden={hidden}
      className={embedded ? 'text-sm' : READING_CARD}
      aria-label={embedded ? undefined : 'How an AI-assisted attack gets past cryptography'}
    >
      <p className="font-display text-base font-semibold text-heading">
        AI does not break the mathematics
      </p>
      <p className="mt-1 text-fg2">
        The City’s stories show four ways attackers succeed without breaking the cryptography:
      </p>
      <ul className="mt-2 grid gap-2">
        {AI_ATTACK_WAYS.map(({ icon: Icon, label, text }) => (
          <li key={label} className="flex gap-2">
            <Icon className="mt-0.5 h-5 w-5 shrink-0 text-heading" aria-hidden />
            <span>
              <span className="font-semibold">{label}. </span>
              {text}
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-xs text-fg2">
        These are illustrative stories: each one shows how such an attack could work and who would
        gain. A story based on a published record of a reported case says so and links to it.{' '}
        {AI_ATTACK_RECORDS.length === 0
          ? 'AI attack records are being reviewed, and none are published yet on the '
          : 'Reviewed AI attack records are on the '}
        <Link className="text-primary hover:underline" to="/threats?side=ai">
          AI side of the Threats page
        </Link>
        .{' '}
        <Link className="text-primary hover:underline" to="/ai">
          AI &amp; cryptography references
        </Link>
      </p>
      <AiLessons />
      <ExplainerActions onClose={onClose} onAboutWorld={onAboutWorld} embedded={embedded} />
    </Tag>
  )
}

export function QuantumExplainer({
  onClose,
  onAboutWorld,
  hidden = false,
  embedded = false,
}: {
  onClose: () => void
  /** Opens the World's first-visit card in place of this one. */
  onAboutWorld?: () => void
  hidden?: boolean
  embedded?: boolean
}) {
  const ref = useReadingPanel(onClose, { shown: !hidden && !embedded })
  const Tag = embedded ? 'div' : 'aside'
  return (
    <Tag
      ref={ref as never}
      tabIndex={embedded ? undefined : -1}
      hidden={hidden}
      className={embedded ? 'text-sm' : READING_CARD}
      aria-label={embedded ? undefined : 'How a quantum computer breaks cryptography'}
    >
      <p className="font-display text-base font-semibold text-heading">
        Two ways a quantum computer hurts you
      </p>
      <p className="mt-1 text-fg2">
        A large enough quantum computer does not exist yet. This is what one could do:
      </p>
      <ul className="mt-2 grid gap-2">
        <li className="flex gap-2">
          <Eye className="mt-0.5 h-5 w-5 shrink-0 text-heading" aria-hidden />
          <span>
            <span className="font-semibold">{ATTACK_KIND_TEXT.decryptLater.label}. </span>
            {ATTACK_KIND_TEXT.decryptLater.text}
          </span>
        </li>
        <li className="flex gap-2">
          <PenLine className="mt-0.5 h-5 w-5 shrink-0 text-heading" aria-hidden />
          <span>
            <span className="font-semibold">{ATTACK_KIND_TEXT.forgeLater.label}. </span>
            {ATTACK_KIND_TEXT.forgeLater.text}
          </span>
        </li>
      </ul>
      <p className="mt-2 text-fg2" data-colour-key>
        <span
          className="mr-1.5 inline-block h-3 w-3 rounded-[3px] align-[-0.1em]"
          style={{ backgroundColor: PALETTE.quantum }}
          aria-hidden
        />
        <span className="font-semibold text-foreground">In the City: </span>
        the redder a place, the more of its services a quantum computer could break.
      </p>
      <Expander compact title="How it works" className="mt-2">
        <p className="mt-1 text-sm">{ATTACK_KIND_TEXT.crqc}</p>
        <p className="mt-2 text-sm">
          <span className="font-semibold text-foreground">Why it breaks. </span>
          {WHY_IT_BREAKS}
        </p>
        <p className="mt-2 text-sm">
          <span className="font-semibold text-foreground">What still holds. </span>
          {WHAT_STILL_HOLDS}
        </p>
        <p className="mt-2 text-sm">
          <span className="font-semibold text-foreground">Shields. </span>A green shield marks a
          service where some products already use post-quantum cryptography, made to resist such a
          computer. A half shield means it is being tested, or only partly changed.
        </p>
        <p className="mt-2 text-sm">
          <span className="font-semibold text-foreground">When. </span>
          <CityText>{FORECAST.label}</CityText>.{' '}
          <Link className="text-primary hover:underline" to="/threats">
            Forecast and deadlines on the Threats page
          </Link>{' '}
          ·{' '}
          <Link className="text-primary hover:underline" to="/quantum">
            Quantum computing references
          </Link>
        </p>
        {QUANTUM_LESSON && (
          <ul className="mt-1 grid gap-1">
            <NextLinkItem link={QUANTUM_LESSON} kind="Learn" />
          </ul>
        )}
      </Expander>
      <ExplainerActions onClose={onClose} onAboutWorld={onAboutWorld} embedded={embedded} />
    </Tag>
  )
}
