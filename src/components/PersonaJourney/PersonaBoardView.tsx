// SPDX-License-Identifier: AGPL-3.0-only
import { useId, useState, type ReactNode } from 'react'
import { useNavigate, Link } from 'react-router'
import { ArrowRight, BookOpen, Briefcase, ChevronDown, Wrench } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  CardGrid,
  Chip,
  ChoiceChips,
  PageHeader,
  PageSection,
  RecordList,
  RoleButton,
  StatTiles,
  roleButtonClass,
  verbLabel,
  type GridCard,
} from '@/components/grammar'
import { PersonaPageNote } from '@/components/shared/PersonaPageNote'
import { usePersonaForYou } from '@/components/shared/usePersonaForYou'
import { RoleCardGrid } from '@/components/RoleHome/RoleHomeView'
import { LEARN_MODULES } from '@/data/generated/learnModules.generated'
import { MODULE_STEP_COUNTS, LEARN_MODULE_COUNT } from '@/components/PKILearning/moduleData'
import { cn } from '@/lib/utils'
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
import { REGION_LABELS } from '@/data/regionIndustryOptions'
import { logRoleBoardVariantSelected, logRoleBoardCtaClick } from '@/utils/analytics'
import { useExecDecisionMode } from '@/services/featureFlags'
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
}

type SideCardTone = PersonaJourneyBoard['sideCard']['tone']
type SideCardProvenance = PersonaJourneyBoard['sideCard']['provenance']

/** bad -> critical, warn -> warning, info -> primary (NOT text-status-info —
 *  see IMPLEMENTATION-PLAN-2026-08-01.md §5 on the info/cyan vs --info hue
 *  distinction), accent -> accent. */
const TONE_BORDER_BG: Record<SideCardTone, string> = {
  bad: 'bg-critical/5',
  warn: 'bg-warning/5',
  info: 'bg-primary/5',
  accent: 'bg-accent/5',
}

const TONE_TEXT: Record<SideCardTone, string> = {
  bad: 'text-destructive-legible',
  warn: 'text-warning',
  info: 'text-primary',
  accent: 'text-accent',
}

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

/** The path position of a step, "P3" from the framework phase id `p3`; none for a step with no phase. */
const phaseMark = (phaseId: string): string | undefined =>
  /^p\d+$/.test(phaseId) ? phaseId.toUpperCase() : undefined
const phaseNumber = (phaseId: string): number =>
  /^p\d+$/.test(phaseId) ? Number(phaseId.slice(1)) : Number.MAX_SAFE_INTEGER

const STAGE_BY_MODULE = new Map(LEARN_MODULES.map((m) => [m.id, m]))

export function PersonaBoardView({
  personaId,
  customSideCard,
  variantId,
  onSelectVariant,
}: PersonaBoardViewProps) {
  const navigate = useNavigate()
  // eslint-disable-next-line security/detect-object-injection -- personaId is the typed PersonaId union, not user input
  const variants = PERSONA_JOURNEY_BOARD_VARIANTS[personaId]
  const active = resolveRoleBoardVariant(personaId, variantId)
  const board = active.board
  const relatedLinks = boardRelatedLinks(active)
  const useCustomSideCard = personaId === 'researcher' && customSideCard !== undefined
  // Executive decision mode (design note 16 Oct 2026): one next step, one
  // "after that" link, the rest folded under "More for this question".
  const decision = executiveDecisionStep(personaId, active.id, useExecDecisionMode())
  const [moreOpen, setMoreOpen] = useState(false)
  const nextHeadingId = useId()
  const moreRegionId = useId()
  const forYou = usePersonaForYou('/')
  const { setPersona } = usePersonaStore()
  const [stageFilter, setStageFilter] = useState<string | null>(null)

  // Live region/industry badge (2026-09-03, home-scenarios remediation
  // WS7.2). `board.heroBadge.text` used to be static per-board copy —
  // e.g. every executive board read "Americas · Finance & Banking"
  // regardless of what the visitor actually selected, while
  // MobileHomeBoard.tsx already computed and rendered the real
  // selectedRegion/selectedIndustries (see that file's own note on why
  // desktop and mobile disagreed). This mirrors that computation so both
  // shells show the same thing. Tone is always 'illustrative' now — the
  // badge is the visitor's own stored input, not a repo-sourced fact, which
  // is exactly what that provenance label means ("THIS USER'S INPUTS").
  const { selectedRegion, selectedIndustries } = usePersonaStore()
  const regionLabel = selectedRegion ? REGION_LABELS[selectedRegion] : null
  const industryLabel = selectedIndustries.length > 0 ? selectedIndustries.join(', ') : null
  const liveBadgeText = [regionLabel, industryLabel].filter(Boolean).join(' · ')

  const variantChips = (
    <>
      {/* Board option switcher — the role's top three use cases in a PQC
      migration. Rendered as a real radio group rather than styled buttons
      so the relationship (one of three, one selected) is announced, not
      just implied by colour. */}
      <ChoiceChips
        className="mb-6"
        label="Choose what you want to do"
        testId="board-variant-chips"
        value={active.id}
        options={variants.map((v) => ({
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
    </>
  )

  const heroText = (
    <>
      <p className="type-eyebrow">{board.heroEyebrow}</p>

      {liveBadgeText && (
        <div className="mt-2">
          <Chip family="category" word={liveBadgeText} />
        </div>
      )}

      <h1 className="type-hero mt-3 text-heading">{board.headline}</h1>

      <p className="type-body mt-3 max-w-2xl text-muted-foreground">{board.sub}</p>
    </>
  )

  const ctaRow = (
    <div className="mt-5 flex flex-wrap items-center gap-3">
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
    </div>
  )

  const proofChips = (
    <ul className="mt-5 flex flex-wrap gap-2" aria-label="Proof points">
      {board.proofChips.map((chip, i) => (
        <li key={chip}>
          <Chip family="category" word={i === 0 ? `\u2713 ${chip}` : chip} />
        </li>
      ))}
    </ul>
  )

  const sideCard = (
    <div className="w-full shrink-0 lg:w-[340px]" data-testid="side-card">
      {useCustomSideCard ? (
        customSideCard
      ) : (
        <div
          className={cn(
            'glass-panel flex h-full flex-col gap-3 p-5',
            TONE_BORDER_BG[board.sideCard.tone]
          )}
          data-testid="default-side-card"
        >
          <ProvenanceChip label={PROVENANCE_LABEL[board.sideCard.provenance]} />

          <h2 className={cn('type-section-title', TONE_TEXT[board.sideCard.tone])}>
            {board.sideCard.title}
          </h2>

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
                      className="ml-1.5 inline-flex align-middle text-primary hover:underline"
                    >
                      <BookOpen size={12} aria-hidden="true" />
                    </Link>
                  )}
                </dd>
              </div>
            ))}
          </dl>

          <p className="type-body mt-1 font-bold text-foreground">{board.sideCard.punchline}</p>

          {board.sideCard.footnote && (
            <p className="type-small text-muted-foreground">{board.sideCard.footnote}</p>
          )}
        </div>
      )}
    </div>
  )

  const gridAndRelated = (
    <div className="flex flex-col gap-6 md:gap-8">
      {/* 3-card grid: the grammar's card grid, one action per linked card, the third card put forward */}
      <PageSection title={board.gridTitle} description={board.gridSub}>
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
      </PageSection>

      {/* Related on this site — the variant's modules, workshops and Command
        Center tools. Until round 9 (2026-09-19) only the workshops rendered;
        the moduleIds and businessToolIds were validated metadata nobody could
        reach from the board. See src/data/boardRelatedLinks.ts. */}
      {relatedLinks.length > 0 && (
        <PageSection title="Related on this site">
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
        </PageSection>
      )}
    </div>
  )

  const toolsRow = (
    <>
      {/* Round 9, wave 1.3 (2026-09-19) — every tool the role can reach, so a
        tool without a board card still has a board. See src/data/roleTools.ts. */}
      <RoleToolsRow personaId={personaId} />
    </>
  )

  if (decision) {
    const fullPathCount = fullPathModuleCount(personaId)
    // eslint-disable-next-line security/detect-object-injection -- personaId is the typed PersonaId union, not user input
    const persona = PERSONAS[personaId]
    return (
      <div className="w-full" data-testid="exec-decision-mode">
        <PersonaPageNote route="/" className="mb-6" />
        {variantChips}

        <div className="min-w-0">{heroText}</div>

        {/* Your next step — the one thing this board asks of a sponsor. */}
        <section
          className="glass-panel mt-6 flex flex-col gap-3 bg-primary/5 p-5"
          aria-labelledby={nextHeadingId}
          data-testid="exec-next-step"
        >
          <h2 id={nextHeadingId} className="type-block-title">
            Your next step
          </h2>
          <div>
            <RoleButton
              emphasis="primary"
              data-testid="exec-next-step-link"
              onClick={() => {
                logRoleBoardCtaClick(personaId, active.id, 'decision_next_href', decision.nextHref)
                navigate(decision.nextHref)
              }}
            >
              {decision.nextLabel}
              <ArrowRight size={16} aria-hidden="true" />
            </RoleButton>
          </div>
          <p className="type-small text-muted-foreground">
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
        </section>

        {/* Track strip — the essentials only; the full path is optional. */}
        <div className="mt-8 border-t border-border pt-6" data-testid="exec-essentials-track">
          <h2 className="type-block-title">
            Background, if you want it: {persona.essentials.length} essentials,{' '}
            {formatTrackMinutes(persona.essentialsMinutes)}
          </h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {essentialsTrackChips(personaId, board.trackChips).map((chip, i) => {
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
          </ul>
          <Link
            to={FULL_PATH_HREF}
            data-testid="exec-full-path-link"
            className="type-small mt-3 inline-block text-muted-foreground underline underline-offset-4 hover:text-foreground"
          >
            Full path, optional — {fullPathCount} modules
          </Link>
        </div>

        {/* Everything else on this board, folded — nothing removed. */}
        <div className="mt-8 border-t border-border pt-4">
          <Button
            type="button"
            variant="ghost"
            aria-expanded={moreOpen}
            aria-controls={moreRegionId}
            data-testid="exec-more-toggle"
            onClick={() => setMoreOpen((o) => !o)}
            className="h-auto w-full justify-between px-0 py-2 text-sm font-semibold text-foreground hover:bg-transparent"
          >
            More for this question
            <ChevronDown
              size={16}
              aria-hidden="true"
              className={cn('transition-transform', moreOpen && 'rotate-180')}
            />
          </Button>
          <div id={moreRegionId} hidden={!moreOpen} data-testid="exec-more-region">
            {moreOpen && (
              <div className="mt-4">
                <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
                  <div className="min-w-0 flex-1">
                    {ctaRow}
                    {proofChips}
                  </div>
                  {sideCard}
                </div>
                <hr className="my-8 border-border" />
                {gridAndRelated}
                {toolsRow}
              </div>
            )}
          </div>
        </div>
      </div>
    )
  }

  // ── The role's board: the mockup's page first, the board's live sections after it (decision 84).
  const persona = PERSONAS[personaId]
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

  return (
    <div className="flex w-full flex-col gap-5">
      <PageHeader
        eyebrow={`Home · ${persona.label}`}
        title={board.headline}
        titleClassName="page-title"
        summary="Your role board: what to do next, the background you need, and the tools for this role."
        count={{ value: variants.length, unit: 'steps for your role' }}
        forYou={forYou}
      />

      <PageSection title={`Your path as ${persona.label}`} aside="role-board steps, by phase">
        <ChoiceChips
          arrows
          label="Choose what you want to do"
          testId="board-variant-chips"
          value={active.id}
          options={steps.map((v) => ({
            value: v.id,
            label: v.chipLabel,
            suffix: phaseMark(v.phaseId),
            title: v.chipDescription,
            testId: `board-variant-chip-${v.id}`,
          }))}
          onChange={(id) => {
            logRoleBoardVariantSelected(personaId, id)
            onSelectVariant?.(id)
          }}
        />
        <p className="type-small -mt-2 text-muted-foreground">{active.chipDescription}</p>
      </PageSection>

      <PageSection title="Your background" aside="modules tagged for this role">
        <StatTiles
          title="Your background"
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
      </PageSection>

      <PageSection title="Start with these" aside="modules for your role, Basics first">
        <RecordList
          title="Start with these"
          hideTitle
          rows={listed}
          initialSize={12}
          emptyThing="modules"
          toRow={(m) => ({
            tag: m.id,
            title: MODULE_TITLE(m.id),
            before: <Chip family="category" word="Module" />,
            meta: [`${m.meta?.stageName ?? ''} · ${MODULE_STEP_COUNTS[m.id] ?? 0} workshop steps`],
          })}
          onOpen={(id) => navigate(`/learn/${id}`)}
        />
      </PageSection>

      {/* The selected step's own board: its why, the two actions, the proof and the side card. */}
      <PageSection title={board.heroEyebrow}>
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
          <div className="min-w-0 flex-1">
            {liveBadgeText && (
              <div className="mb-2">
                <Chip family="category" word={liveBadgeText} />
              </div>
            )}
            <p className="type-body max-w-2xl text-muted-foreground">{board.sub}</p>
            {personaId === 'developer' && <DeveloperPythonEntry />}
            {ctaRow}
            {proofChips}
          </div>
          {sideCard}
        </div>
      </PageSection>

      {gridAndRelated}

      <RoleToolsRow personaId={personaId} />

      <PageSection title={board.trackTitle} description={board.trackNote}>
        <ul className="flex flex-wrap gap-2">
          {essentialsTrackChips(personaId, board.trackChips).map((chip, i) => {
            // trackChips are persona-appropriate labels, not module titles (see
            // personaConfig.test.ts's drift guard) - but they're positionally
            // 1:1 with the persona's real essentials module ids, so each chip
            // can still link to its real /learn/:moduleId.
            // eslint-disable-next-line security/detect-object-injection -- personaId is the typed PersonaId union, i is a small array index, neither is user input
            const moduleId = PERSONAS[personaId].essentials[i]
            return (
              <li key={chip}>
                <Link to={`/learn/${moduleId}`} className={roleButtonClass('secondary', true)}>
                  {chip}
                </Link>
              </li>
            )
          })}

          {/* Rendered only when the board defines one — never an empty chip. */}
          {board.capstoneChip && (
            <li data-testid="capstone-chip">
              <Chip family="category" word={board.capstoneChip.label} />
            </li>
          )}
        </ul>
      </PageSection>

      <RoleCardGrid
        title="Switch role"
        aside={`${Object.keys(PERSONAS).length} roles`}
        onSelect={(id) => setPersona(id)}
      />
    </div>
  )
}

const MODULE_TITLE = (id: string): string => STAGE_BY_MODULE.get(id)?.title ?? id
