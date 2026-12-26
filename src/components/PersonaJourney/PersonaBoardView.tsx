// SPDX-License-Identifier: AGPL-3.0-only
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { useNavigate, Link } from 'react-router'
import { BookOpen, Briefcase, Wrench } from 'lucide-react'
import {
  CardGrid,
  Chip,
  ChoiceChips,
  ClosedSection,
  ListPage,
  NextAction,
  PageHeader,
  RecordList,
  RoleButton,
  StatTiles,
  roleButtonClass,
  verbLabel,
  type GridCard,
  type ShapeSection,
} from '@/components/grammar'
import { useIsBelowMdViewport } from '@/hooks/useIsBelowMdViewport'
import { toolsForRole } from '@/data/roleTools'
import { usePersonaForYou } from '@/components/shared/usePersonaForYou'
import { RoleCardGrid } from '@/components/RoleHome/RoleHomeView'
import { LEARN_MODULES } from '@/data/generated/learnModules.generated'
import { MODULE_STEP_COUNTS, LEARN_MODULE_COUNT } from '@/components/PKILearning/moduleData'
import {
  PERSONA_JOURNEY_BOARD_VARIANTS,
  resolveRoleBoardVariant,
  type PersonaJourneyBoard,
} from '@/data/personaConfig'
import { PERSONAS, type PersonaId } from '@/data/learningPersonas'
import { essentialsTrackChips } from '@/data/trackChips'
import { WORKSHOP_TOOLS } from '@/components/Playground/workshopRegistry'
import { RoleToolsRow } from './RoleToolsRow'
import { boardRelatedLinks } from '@/data/boardRelatedLinks'
import { DeveloperPythonEntry } from './DeveloperPythonEntry'
import { usePersonaStore } from '@/store/usePersonaStore'
import { useModuleStore } from '@/store/useModuleStore'
import { useRightPanelStore } from '@/store/useRightPanelStore'
import { useAssistantSessionStore } from '@/store/useAssistantSessionStore'
import { useChatStore } from '@/store/useChatStore'
import { RoleOpticGraphic } from '@/components/Landing/RoleOpticGraphic'
import { REGION_LABELS } from '@/data/regionIndustryOptions'
import {
  logRoleBoardVariantSelected,
  logRoleBoardCtaClick,
  logPersonaSelected,
} from '@/utils/analytics'
import { useExecDecisionMode } from '@/services/featureFlags'
import { PILOT_ROLE_BOARDS } from '@/data/pilotGrammarCopy'
import {
  executiveDecisionStep,
  formatTrackMinutes,
  fullPathModuleCount,
  FULL_PATH_HREF,
} from '@/data/executiveDecisionMode'

/**
 * PersonaBoardView — shared, persona-agnostic board skeleton for the
 * persona-journeys A-grade redesign (IMPLEMENTATION-PLAN-2026-08-01.md §3.3).
 *
 * Renders ANY persona's board purely from `PERSONA_JOURNEY_BOARD_VARIANTS[personaId]`
 * — the option chips, hero, side card, 3-card grid and track strip. The only persona-specific
 * branching in this file is (a) the `customSideCard` override slot, which
 * only ever applies to `researcher`, and (b) the capstone chip being
 * genuinely optional (absent for researcher, present for the other five) —
 * both are explicitly called out in the design plan, not ad hoc branching.
 * Every other pixel of copy comes from the config object.
 *
 * ctaPrimary/ctaSecondary navigate to `board.ctaPrimaryHref`/`ctaSecondaryHref`
 * (2026-08-01 fix: these rendered as inert `<Button>`s with no click behavior
 * at all — "none of the buttons on the page does anything").
 */
export interface PersonaBoardViewProps {
  personaId: PersonaId
  /**
   * Researcher-only override slot for the side card. When `personaId` is
   * `'researcher'` and this is supplied, it fully replaces the data-driven
   * side card. This is how the researcher field-watch feature
   * (`ResearcherFieldWatchCard`) plugs in, without this component needing to
   * know anything about its internals.
   */
  customSideCard?: ReactNode
  /**
   * Which of the role's three board options to render. Defaults to the
   * order-1 variant — the board the role opens on — when omitted or unknown.
   * An unrecognised id falling back rather than throwing is deliberate: the
   * value can come from a persisted store or a `?variant=` URL, neither of
   * which is trustworthy after a variant is renamed or retired.
   */
  variantId?: string
  /** Called when the visitor picks a different option from the chip row. */
  onSelectVariant?: (variantId: string) => void
  /** The notice band (the page's one band, and any note that is only there sometimes). */
  notice?: ReactNode
  /** More closed sections after the board's own (the doors, the belt, Backup & Restore). */
  extraSections?: ShapeSection[]
}

type SideCardProvenance = PersonaJourneyBoard['sideCard']['provenance']

/**
 * What a side card's numbers ARE, said in the card's own chip.
 *
 * Two values used to cover three meanings. `illustrative` rendered as
 * "ILLUSTRATIVE — THIS USER'S INPUTS", which is true of a card standing in for
 * an answer you have not given yet (your exposure window, your score) and
 * false of a card stating a general rule — "Hybrid vs pure: a policy call, not
 * a maths one" is not this user's input and never becomes it. Sixteen of
 * thirty-six boards carried that label over content it did not describe.
 *
 * `guidance` is the third meaning: a rule of thumb this site is asserting, not
 * data it read and not a placeholder for yours. Labelling it honestly is the
 * whole point — a page that grades its own claims cannot mis-grade them.
 */
export const PROVENANCE_LABEL: Record<SideCardProvenance, string> = {
  sourced: 'Sourced data',
  illustrative: "Illustrative from this user's inputs",
  guidance: 'Guidance: a rule of thumb',
}

/**
 * workshopId -> display name, for the "Related on this site" row below.
 *
 * Added 2026-09-03 (home-scenarios remediation, WS7.1). Every
 * `RoleBoardVariant.workshopIds` entry was compiled into the generated file
 * and read by nothing — several boards' own proof chips named a workshop
 * that lived only in this unrendered metadata (e.g. "Real SSH handshake"
 * with no link to the SSH workshop anywhere on the board). This map is what
 * makes those ids renderable as real links instead of dead metadata.
 */
export const WORKSHOP_NAME_BY_ID: Record<string, string> = Object.fromEntries(
  WORKSHOP_TOOLS.map((w) => [w.id, w.name])
)

/** The side card's tag: what its numbers are (decision 32). One category chip, the words carry the meaning. */
function ProvenanceChip({ label }: { label: string }) {
  return (
    <span className="w-fit">
      <Chip family="category" word={label} />
    </span>
  )
}

/** Plain-English migration phase shown inside the active board description (never as a P# suffix on path chips). */
const PHASE_LABELS: Record<string, string> = {
  p0: 'Migration phase 0 · Mandate & governance',
  p1: 'Migration phase 1 · Discovery & posture',
  p2: 'Migration phase 2 · Cryptography inventory',
  p3: 'Migration phase 3 · Risk & compliance',
  p4: 'Migration phase 4 · Architecture & roadmap',
  p5: 'Migration phase 5 · Pilot & cutover',
  p6: 'Migration phase 6 · Key infrastructure & capacity',
  p7: 'Migration phase 7 · Suppliers & assurance',
  'verify-close': 'Verification & closeout',
}
const phaseLabel = (phaseId: string): string | undefined =>
  // eslint-disable-next-line security/detect-object-injection -- fixed phaseId lookup
  PHASE_LABELS[phaseId]
const phaseNumber = (phaseId: string): number =>
  /^p\d+$/.test(phaseId) ? Number(phaseId.slice(1)) : Number.MAX_SAFE_INTEGER

const STAGE_BY_MODULE = new Map(LEARN_MODULES.map((m) => [m.id, m]))

export function PersonaBoardView({
  personaId,
  customSideCard,
  variantId,
  onSelectVariant,
  notice,
  extraSections = [],
}: PersonaBoardViewProps) {
  const navigate = useNavigate()
  const phone = useIsBelowMdViewport()
  // eslint-disable-next-line security/detect-object-injection -- personaId is the typed PersonaId union, not user input
  const variants = PERSONA_JOURNEY_BOARD_VARIANTS[personaId]
  const active = resolveRoleBoardVariant(personaId, variantId)
  const board = active.board
  const relatedLinks = boardRelatedLinks(active)
  const useCustomSideCard = personaId === 'researcher' && customSideCard !== undefined
  // Executive decision mode (design note 16 Oct 2026): one next step, one
  // "after that" link; the rest of the board stays in its closed sections.
  const decision = executiveDecisionStep(personaId, active.id, useExecDecisionMode())
  const forYou = usePersonaForYou('/')
  const { setPersona } = usePersonaStore()
  const [stageFilter, setStageFilter] = useState<string | null>(null)
  const chipRowRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const row = chipRowRef.current
    if (!phone || !row) return
    const chosen = row.querySelector<HTMLElement>('[aria-checked="true"]')
    if (!chosen) return
    const left = chosen.offsetLeft - row.offsetLeft
    if (left < row.scrollLeft || left + chosen.offsetWidth > row.scrollLeft + row.clientWidth) {
      row.scrollLeft = Math.max(0, left - 8)
    }
  }, [phone, active.id])
  // eslint-disable-next-line security/detect-object-injection -- personaId is the typed PersonaId union, not user input
  const persona = PERSONAS[personaId]

  // Live region/industry badge (2026-09-03, home-scenarios remediation WS7.2): the visitor's own
  // stored region and industry, shown beside the board's text.
  const { selectedRegion, selectedIndustries } = usePersonaStore()
  const regionLabel = selectedRegion ? REGION_LABELS[selectedRegion] : null
  const industryLabel = selectedIndustries.length > 0 ? selectedIndustries.join(', ') : null
  const liveBadgeText = [regionLabel, industryLabel].filter(Boolean).join(' · ')

  const steps = [...variants].sort(
    (x, y) => phaseNumber(x.phaseId) - phaseNumber(y.phaseId) || x.order - y.order
  )
  // The role's own modules, Basics first (the stage of each lesson), the quiz left out.
  const roleModules = persona.recommendedPath
    .filter((id) => id !== 'quiz')
    .map((id, i) => ({ id, i, meta: STAGE_BY_MODULE.get(id) }))
    .filter((m) => m.meta)
    .sort((x, y) => (x.meta?.stage ?? 99) - (y.meta?.stage ?? 99) || x.i - y.i)
  const atStage = (name: string) => roleModules.filter((m) => m.meta?.stageName === name).length
  const listed = stageFilter
    ? roleModules.filter((m) => m.meta?.stageName === stageFilter)
    : roleModules
  const tile = (id: string, label: string, value: number, stage: string | null) => ({
    id,
    label,
    value: value.toLocaleString('en-GB'),
    action: 'See the list ›',
    pressed: stage !== null && stageFilter === stage,
    onSelect: () => setStageFilter(stage !== null && stageFilter === stage ? null : stage),
  })

  // The two actions of the selected step sit in the page header, beside the one-line summary.
  const headerActions = (
    <>
      <RoleButton
        emphasis="primary"
        onClick={() => {
          logRoleBoardCtaClick(personaId, active.id, 'cta_primary_href', board.ctaPrimaryHref)
          navigate(board.ctaPrimaryHref)
        }}
      >
        {board.ctaPrimary}
      </RoleButton>
      <RoleButton
        onClick={() => {
          logRoleBoardCtaClick(personaId, active.id, 'cta_secondary_href', board.ctaSecondaryHref)
          navigate(board.ctaSecondaryHref)
        }}
      >
        {board.ctaSecondary}
      </RoleButton>
    </>
  )

  const activePhaseLabel = phaseLabel(active.phaseId)

  // The one filter row: the role's steps, one chosen (they switch the whole board).
  const stepChoice = (
    <div data-filter-part className="flex flex-col gap-1.5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-2">
        <h2 className="type-block-title">Your path as {persona.label}</h2>
        <span className="type-small hidden text-muted-foreground md:inline">Recommended path</span>
      </div>
      {/* On a phone the steps are one row that scrolls sideways, so they never push the next step
          off the first screen; the chosen step is scrolled into view. */}
      <div
        ref={chipRowRef}
        data-testid="board-variant-chip-row"
        className={cn(phone && '-mx-1 overflow-x-auto px-1 pb-1')}
      >
        <ChoiceChips
          arrows={!phone}
          className={cn(
            'gap-x-1 gap-y-1 [&_button]:px-2 md:[&_button]:px-2.5',
            phone && 'flex-nowrap [&_button]:shrink-0 [&_button]:whitespace-nowrap'
          )}
          label="Choose what you want to do"
          testId="board-variant-chips"
          value={active.id}
          options={steps.map((v) => ({
            value: v.id,
            label: v.chipLabel,
            title: v.chipDescription,
            testId: `board-variant-chip-${v.id}`,
          }))}
          onChange={(id) => {
            logRoleBoardVariantSelected(personaId, id)
            onSelectVariant?.(id)
          }}
        />
      </div>
      <p className="type-small text-muted-foreground">
        {activePhaseLabel && (
          <>
            <span className="font-medium text-foreground">{activePhaseLabel}</span>
            {' · '}
          </>
        )}
        {active.chipDescription}
      </p>
    </div>
  )

  const sideCard = useCustomSideCard ? (
    <div data-testid="side-card">{customSideCard}</div>
  ) : (
    <div className="flex flex-col gap-3" data-testid="side-card">
      <div className="flex flex-col gap-3" data-testid="default-side-card">
        <ProvenanceChip label={PROVENANCE_LABEL[board.sideCard.provenance]} />
        <h3 className="type-block-title">{board.sideCard.title}</h3>
        <dl className="flex flex-col gap-2">
          {board.sideCard.rows.map((row) => (
            <div key={row.label} className="type-small flex items-baseline justify-between gap-3">
              <dt className="text-muted-foreground">{row.label}</dt>
              <dd className="text-right font-semibold text-foreground">
                {row.value}
                {row.source && (
                  <Link
                    to={row.source}
                    aria-label={`Source for ${row.label}`}
                    title="Open the source"
                    className="ml-1.5 inline-flex align-middle text-primary-legible hover:underline"
                  >
                    <BookOpen size={12} aria-hidden="true" />
                  </Link>
                )}
              </dd>
            </div>
          ))}
        </dl>
        <p className="type-body font-bold text-foreground">{board.sideCard.punchline}</p>
        {board.sideCard.footnote && (
          <p className="type-small text-muted-foreground">{board.sideCard.footnote}</p>
        )}
      </div>
    </div>
  )

  const proofChips = (
    <ul className="flex flex-wrap gap-2" aria-label="Proof points">
      {board.proofChips.map((chip, i) => (
        <li key={chip}>
          <Chip family="category" word={i === 0 ? `\u2713 ${chip}` : chip} />
        </li>
      ))}
    </ul>
  )

  // ── The closed sections, in the order the board reads: the step's why, what you walk out with,
  // related pages, tools, the background track, then the page-level extras (switch role, doors, belt).
  const sections: ShapeSection[] = []
  const roleAndRegion = [persona.label, liveBadgeText].filter(Boolean).join(' · ')
  const stepEvidenceBody = (
    <div className="flex flex-col gap-3">
      {phone && (
        <>
          <p className="type-eyebrow">{board.heroEyebrow}</p>
          {forYou?.content}
          <p>{board.sub}</p>
        </>
      )}
      {liveBadgeText && (
        <div className="w-fit">
          <Chip family="category" word={liveBadgeText} />
        </div>
      )}
      {personaId === 'developer' && <DeveloperPythonEntry />}
      {decision && <div className="flex flex-wrap gap-2">{headerActions}</div>}
      {proofChips}
      {sideCard}
    </div>
  )
  const stepEvidence = (
    <ClosedSection
      id="this-step"
      title={board.heroEyebrow}
      className="w-full"
      summary={board.proofChips[0]}
    >
      {stepEvidenceBody}
    </ClosedSection>
  )
  // On a phone the step's own evidence sits in the first closed section, under the next
  // step, instead of a second role line in the header (the role row above already names the role).
  if (phone) {
    sections.push({
      id: 'this-step',
      title: 'About this step',
      summary: 'Step context and evidence',
      level: 'evidence',
      content: stepEvidenceBody,
    })
  }
  sections.push({
    id: 'walk-out',
    title: board.gridTitle,
    summary: board.gridSub,
    count: board.gridCards.length,
    level: personaId === 'curious' ? undefined : 'evidence',
    content: (
      <CardGrid
        title={board.gridTitle}
        hideTitle
        cards={board.gridCards.map((card, i): GridCard => ({
          id: card.title,
          title: card.title,
          body: card.body,
          emphasis: i === 2,
          data: { testid: `grid-card-${i}`, highlighted: String(i === 2) },
          action: card.href
            ? {
                label: verbLabel('open'),
                ariaLabel: `${verbLabel('open')} ${card.title}`,
                href: card.href,
                onNavigate: () =>
                  logRoleBoardCtaClick(personaId, active.id, `grid_card_href:${i}`, card.href!),
              }
            : undefined,
        }))}
      />
    ),
  })
  if (!decision) {
    sections.push({
      id: 'role-modules',
      title: 'Learning modules for your role',
      summary: 'Background modules tagged for this role, Basics first',
      count: roleModules.length,
      level: 'related',
      content: (
        <div className="flex flex-col gap-4">
          <StatTiles
            title="Your background"
            className="max-md:[&_ul]:grid-cols-2 max-md:[&_button]:grid max-md:[&_button]:grid-cols-[auto_1fr] max-md:[&_button]:items-baseline max-md:[&_button]:gap-x-2 max-md:[&_[data-tile-action]]:col-span-2 max-md:[&_[data-tile-action]]:inline"
            hideTitle={false}
            aside="modules tagged for this role"
            tiles={[
              tile('role-modules', 'modules for your role', roleModules.length, null),
              tile('basics', 'at Basics', atStage('Basics'), 'Basics'),
              tile('practitioner', 'at Practitioner', atStage('Practitioner'), 'Practitioner'),
              {
                id: 'all-modules',
                label: 'modules in total',
                value: LEARN_MODULE_COUNT.toLocaleString('en-GB'),
                action: 'See the list ›',
                onSelect: () => navigate('/learn?mode=browse'),
              },
            ]}
          />
          <RecordList
            title="Start with these"
            aside="modules for your role, Basics first"
            rows={listed}
            initialSize={12}
            emptyThing="modules"
            toRow={(m) => ({
              tag: m.id,
              title: MODULE_TITLE(m.id),
              ladderOrder: true,
              before: <Chip family="category" word="Module" />,
              meta: [
                `${m.meta?.stageName ?? ''} · ${MODULE_STEP_COUNTS[m.id] ?? 0} workshop steps`,
              ],
            })}
            onOpen={(id) => navigate(`/learn/${id}`)}
          />
        </div>
      ),
    })
  }
  if (relatedLinks.length > 0)
    sections.push({
      id: 'related',
      title: 'Related on this site',
      summary: 'Lessons, Playground tools and Command Center tools for this step',
      count: relatedLinks.length,
      level: 'related',
      content: (
        <ul className="flex flex-wrap gap-2" aria-label="Related on this site">
          {relatedLinks.map((l) => (
            <li key={l.to}>
              <Link to={l.to} className={roleButtonClass('secondary', true)}>
                {l.kind === 'module' ? (
                  <BookOpen size={12} aria-hidden="true" />
                ) : l.kind === 'business' ? (
                  <Briefcase size={12} aria-hidden="true" />
                ) : (
                  <Wrench size={12} aria-hidden="true" />
                )}
                {l.name}
                <span className="sr-only">
                  {l.kind === 'module'
                    ? ' (Learn module)'
                    : l.kind === 'business'
                      ? ' (Command Center tool)'
                      : ' (Playground tool)'}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ),
    })
  const tools = toolsForRole(personaId)
  const toolCount = tools.playground.length + tools.business.length
  if (toolCount > 0)
    sections.push({
      id: 'tools',
      title: 'Tools for this role',
      summary: 'Every Playground and Command Center tool the role can reach',
      count: toolCount,
      level: 'related',
      content: <RoleToolsRow personaId={personaId} />,
    })
  sections.push({
    id: 'background',
    // The executive's board names the background by its size, not by the long contrast the other roles read.
    title: decision ? 'Background, if you want it' : board.trackTitle,
    summary: decision
      ? `${persona.essentials.length} essentials, ${formatTrackMinutes(persona.essentialsMinutes)}`
      : (board.trackNote ?? 'The essentials for your role; the full path is optional'),
    level: 'related',
    content: (
      <div
        className="flex flex-col gap-3"
        data-testid={decision ? 'exec-essentials-track' : undefined}
      >
        <ul className="flex flex-wrap gap-2">
          {essentialsTrackChips(personaId, board.trackChips).map((chip, i) => {
            // trackChips are persona-appropriate labels, not module titles (see
            // personaConfig.test.ts's drift guard) - but they're positionally
            // 1:1 with the persona's real essentials module ids, so each chip
            // can still link to its real /learn/:moduleId.
            // eslint-disable-next-line security/detect-object-injection -- i is a small array index, not user input
            const moduleId = persona.essentials[i]
            return (
              <li key={chip}>
                <Link to={`/learn/${moduleId}`} className={roleButtonClass('secondary', true)}>
                  {chip}
                </Link>
              </li>
            )
          })}
          {/* Rendered only when the board defines one — never an empty chip. */}
          {!decision && board.capstoneChip && (
            <li data-testid="capstone-chip">
              <Chip family="category" word={board.capstoneChip.label} />
            </li>
          )}
        </ul>
        {decision && (
          <Link
            to={FULL_PATH_HREF}
            data-testid="exec-full-path-link"
            className="type-small w-fit text-muted-foreground underline underline-offset-4 hover:text-foreground"
          >
            Full path, optional — {fullPathModuleCount(personaId)} modules
          </Link>
        )}
      </div>
    ),
  })
  sections.push({
    id: 'switch-role',
    title: 'Switch role',
    summary: 'The same board, led by another role',
    count: Object.keys(PERSONAS).length,
    level: 'details',
    content: (
      <RoleCardGrid
        title="Switch role"
        hideTitle
        onSelect={(id) => {
          setPersona(id)
          if (id !== personaId) logPersonaSelected(id, 'switch')
        }}
      />
    ),
  })
  sections.push(...extraSections)

  // Executive decision mode: the next step is the page's main block, with its "after that" link.
  const nextStep = decision ? (
    <CardGrid
      title="Your next step"
      hideTitle={false}
      aside={
        <span>
          {persona.essentials.length} essentials, {formatTrackMinutes(persona.essentialsMinutes)} of
          background if you want it
        </span>
      }
      cards={[
        {
          id: 'exec-next-step',
          title: decision.nextLabel,
          emphasis: true,
          data: { testid: 'exec-next-step' },
          body: (
            <p>
              After that:{' '}
              <Link
                to={decision.afterHref}
                data-testid="exec-after-that-link"
                className="font-semibold text-primary-legible underline underline-offset-4"
                onClick={() =>
                  logRoleBoardCtaClick(
                    personaId,
                    active.id,
                    'decision_after_href',
                    decision.afterHref
                  )
                }
              >
                {decision.afterLabel}
              </Link>
            </p>
          ),
          action: {
            label: 'Start',
            ariaLabel: decision.nextLabel,
            dataAttrs: { 'data-testid': 'exec-next-step-link' },
            onClick: () => {
              logRoleBoardCtaClick(personaId, active.id, 'decision_next_href', decision.nextHref)
              navigate(decision.nextHref)
            },
          },
        },
      ]}
    />
  ) : undefined

  // eslint-disable-next-line security/detect-object-injection -- personaId is a typed PersonaId
  const roleCopy = PILOT_ROLE_BOARDS[personaId]
  const assistantTurns = useAssistantSessionStore((s) => s.turns)
  const latestTurn = assistantTurns.length > 0 ? assistantTurns[assistantTurns.length - 1] : null
  const defaultAssistantQuestion: Record<PersonaId, string> = {
    executive: 'Which systems carry harvest-now, decrypt-later risk?',
    grc: 'Which PQC deadlines apply to our compliance frameworks?',
    developer: 'Which key can I share in hybrid ML-KEM + X25519?',
    architect: 'How do hybrid certificates affect TLS handshake size?',
    ops: 'Which HSM firmware versions support ML-KEM and ML-DSA?',
    researcher: 'How do FIPS 203, 204 and 205 security categories map?',
    'cert-engineer': 'Which ACVP test groups validate ML-DSA-65 sigVer?',
    curious: 'Why do quantum computers break RSA but not lattice keys?',
  }
  // eslint-disable-next-line security/detect-object-injection -- personaId is a typed PersonaId
  const threadQuestion = latestTurn?.question ?? defaultAssistantQuestion[personaId]

  const completedOrStartedModules = Object.values(useModuleStore((s) => s.modules)).some(
    (m) => m?.status === 'completed' || m?.status === 'in-progress'
  )
  const continuityHeading =
    completedOrStartedModules || assistantTurns.length > 0
      ? 'Continue where you left off'
      : 'Start your first step'

  return (
    <div data-testid={decision ? 'exec-decision-mode' : undefined}>
      <ListPage
        header={
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,0.85fr)] lg:items-center">
            <PageHeader
              eyebrow={`${persona.label} · ${persona.subtitle}`}
              title={board.headline}
              titleClassName="page-title"
              decision={roleCopy?.decision}
              takeaway={roleCopy?.takeaway}
              summary={phone || roleCopy ? undefined : board.sub}
              count={phone ? undefined : { value: variants.length, unit: 'steps for your role' }}
              forYou={
                !phone && forYou
                  ? {
                      ...forYou,
                      role: roleAndRegion,
                    }
                  : undefined
              }
              actions={phone ? undefined : stepEvidence}
            />
            <div className="max-md:hidden flex justify-end">
              <RoleOpticGraphic personaId={personaId} className="max-w-[360px]" />
            </div>
          </div>
        }
        notice={notice}
        filters={stepChoice}
        main={
          <div className="flex flex-col gap-6">
            {/* Editorial returning continuity block (Wave Equator Home-Light) */}
            <section aria-label={continuityHeading} className="border-t border-border pt-5">
              <div className="mb-3 flex flex-wrap items-baseline justify-between gap-3">
                <h2 className="type-editorial text-foreground">{continuityHeading}</h2>
                <Link
                  to="/learn?mode=journey&jview=my-work"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary-legible hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
                >
                  <span>My Work</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </div>

              <div className="grid grid-cols-1 border-l-[3px] border-l-primary bg-muted/60 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] md:divide-x md:divide-border">
                <div className="p-5">
                  {nextStep ?? (
                    <div className="flex flex-col gap-3" data-testid="step-action-panel">
                      <p className="type-eyebrow">
                        {phaseLabel(active.phaseId) ?? `Active focus · ${persona.label}`}
                      </p>
                      {board.sub && <p className="type-body text-foreground">{board.sub}</p>}
                      <NextAction
                        className="border-y-0 py-1"
                        hubStep={{
                          label: board.ctaPrimary,
                          onClick: () => {
                            logRoleBoardCtaClick(
                              personaId,
                              active.id,
                              'cta_primary_href',
                              board.ctaPrimaryHref
                            )
                            navigate(board.ctaPrimaryHref)
                          },
                        }}
                        secondaryStep={
                          board.ctaSecondary && board.ctaSecondaryHref
                            ? {
                                label: board.ctaSecondary,
                                onClick: () => {
                                  logRoleBoardCtaClick(
                                    personaId,
                                    active.id,
                                    'cta_secondary_href',
                                    board.ctaSecondaryHref
                                  )
                                  navigate(board.ctaSecondaryHref)
                                },
                              }
                            : undefined
                        }
                        ownToolsStep={roleCopy?.ownToolsStep ?? ''}
                      />
                    </div>
                  )}
                </div>

                <div className="flex flex-col justify-between border-t border-border p-5 md:border-t-0">
                  <div>
                    <p className="type-eyebrow">Assistant thread</p>
                    <p className="mt-1.5 text-base font-bold text-foreground">
                      {latestTurn ? 'Active session' : 'Role essentials'}
                    </p>
                    <p className="mt-1 font-serif italic text-base leading-snug text-foreground">
                      {threadQuestion}
                    </p>
                  </div>
                  <div className="mt-4">
                    {/* eslint-disable-next-line no-restricted-syntax -- inline editorial text link action inside resume strip */}
                    <button
                      type="button"
                      onClick={() => {
                        if (!latestTurn) {
                          useChatStore.getState().setPendingQuestion(threadQuestion)
                        }
                        useRightPanelStore.getState().open('chat')
                      }}
                      className="inline-flex items-center gap-2 text-sm font-semibold text-primary-legible hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
                    >
                      <span>{latestTurn ? 'Resume conversation' : 'Ask in Assistant'}</span>
                      <span aria-hidden="true">→</span>
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* Swiss 1px-ruled direct action rows ("Choose what you want to do") */}
            {relatedLinks.length > 0 && (
              <section aria-label="Choose what you want to do">
                <h2 className="type-section-title mb-2 text-foreground">
                  Choose what you want to do
                </h2>
                <ul className="flex flex-col border-t border-border">
                  {relatedLinks.slice(0, 4).map((l) => (
                    <li key={l.to} className="border-b border-border">
                      <Link
                        to={l.to}
                        className="grid min-h-[48px] grid-cols-[9rem_minmax(0,1fr)_auto] items-center gap-3 px-1 py-2.5 transition-colors hover:bg-muted/40 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid max-sm:grid-cols-[minmax(0,1fr)_auto]"
                      >
                        <span className="type-eyebrow max-sm:hidden">
                          {l.kind === 'module'
                            ? 'Learn'
                            : l.kind === 'business'
                              ? 'Business tools'
                              : 'Playground'}
                        </span>
                        <span className="type-body font-bold text-primary-legible">{l.name}</span>
                        <span aria-hidden="true" className="text-primary-legible">
                          →
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        }
        sections={sections}
      />
    </div>
  )
}

const MODULE_TITLE = (id: string): string => STAGE_BY_MODULE.get(id)?.title ?? id
