// SPDX-License-Identifier: AGPL-3.0-only
//
// The CSWP.39 agility tab (decision 70: its own tab again), as the list shape. A navigable,
// role-aware playbook with three views — the 5-step agility cycle, a 4-tier maturity exploration,
// and an auditor evidence map. The views are the pills of the one filter row (`?cswpview=`) and the
// At a glance doors; the selected view is the main block: the steps and tiers are step strips
// (block 12), the frameworks tagged for a step are a record list (block 1) whose rows open the one
// record viewer. The playbook's source note, the regulation and hybrid stances (card grids, block
// 6) and the auditor dossiers (accordion group, block 7) are closed sections.

import { useMemo, useState } from 'react'
import { Check, ExternalLink } from 'lucide-react'
import { Link } from 'react-router'
import {
  AccordionGroup,
  BlockFrame,
  CardGrid,
  Chip,
  ChipRow,
  EmptyState,
  RecordList,
  RoleButton,
  StatTiles,
  StepStrip,
  roleButtonClass,
  verbLabel,
  type AccordionItem,
  type GridCard,
  type ShapeSection,
} from '@/components/grammar'
import { ComplianceTabFrame, type ComplianceChrome } from '../ComplianceTabFrame'
import { Cswp39SectionBadge } from '@/components/BusinessCenter/widgets/Cswp39SectionBadge'
import { usePersonaStore } from '@/store/usePersonaStore'
import { deepLinkSelector, useScrollToDeepLinkTarget } from '@/hooks/useScrollToDeepLinkTarget'
import { MaturityEvidenceGrid } from '../MaturityEvidenceGrid'
import { maturityRequirements } from '@/data/maturityGovernanceData'
import { complianceFrameworks } from '@/data/complianceData'
import {
  CSWP39_STEPS,
  CSWP39_TIERS,
  CSWP39_CROSS_WALK,
  CSWP39_SOURCE_METADATA,
  frameworksForStep,
  type CSWP39Step,
} from '../cswp39Data'
import {
  STEP_OWNERS,
  SATISFIES_ROWS,
  HYBRID_ROWS,
  DOSSIER_DEFS,
  personaLabel,
  resolveCswp39View,
  type Cswp39SubView as SubView,
} from './cswp39RedesignData'
import type { Cswp39Params } from '../useComplianceUrlState'

const SUB_VIEWS: { id: SubView; label: string }[] = [
  { id: 'cycle', label: 'Agility cycle' },
  { id: 'maturity', label: 'Explore maturity tiers' },
  { id: 'evidence', label: 'Evidence map' },
]

interface CSWP39AgilityExplorerProps {
  chrome: ComplianceChrome
  /** Jump to the Landscape pillar table pre-filtered to a framework. */
  onNavigateToFramework?: (
    targetTab: 'standards' | 'technical' | 'certification' | 'compliance',
    searchQuery: string
  ) => void
  /**
   * Open one framework in the record viewer (?framework=<id>). Used for the "Frameworks
   * tagged for this step" list: those rows span every pillar, so a jump to the
   * Compliance pillar filtered by label landed on an empty table for the ones
   * that are standards or certification bodies (deep-link refresh, 2026-10-02).
   */
  onOpenFramework?: (frameworkId: string) => void
  /** Deep-link into the authoritative-evidence grid, filtered to a source refId. */
  evref?: string
  onClearEvref?: () => void
  /**
   * URL state (ADDED 2026-09-29, deep-link PR 2): `?cswpview=cycle|maturity|
   * evidence`, `?step=<step id>`, `?mtier=<1-4>` (not `tier` — that is the
   * page-wide trust-tier filter) and `?dossier=<dossier id>`. When
   * `onParamsChange` is omitted the explorer keeps the same state locally.
   */
  params?: Cswp39Params
  /** Selection / view changes replace; opening a dossier passes `push`. */
  onParamsChange?: (patch: Cswp39Params, opts?: { push?: boolean }) => void
}

/** The extraction figures of the evidence map (also the evidence tile of At a glance). */
function useEvidenceKpi() {
  return useMemo(() => {
    const uniqueSources = new Set(maturityRequirements.map((r) => r.refId)).size
    const cswpRequirements = maturityRequirements.filter(
      (r) => /CSWP\s*39/i.test(r.sourceName) || /CSWP\s*39/i.test(r.refId)
    )
    // 4 levels × 5 pillars = 20 cells in the canonical agility grid.
    const populated = new Set(cswpRequirements.map((r) => `${r.maturityLevel}:${r.pillar}`)).size
    const confidenceMap = { low: 25, medium: 60, high: 95 } as const
    const confidenceSum = cswpRequirements.reduce(
      (sum, r) => sum + (confidenceMap[r.confidence] ?? 0),
      0
    )
    const meanConfidence = cswpRequirements.length
      ? Math.round(confidenceSum / cswpRequirements.length)
      : 0
    return {
      uniqueSources,
      coverage: Math.round((populated / 20) * 100),
      populated,
      total: 20,
      meanConfidence,
      recordCount: cswpRequirements.length,
    }
  }, [])
}

export function CSWP39AgilityExplorer({
  chrome,
  onNavigateToFramework,
  onOpenFramework,
  evref,
  onClearEvref,
  params: urlParams,
  onParamsChange,
}: CSWP39AgilityExplorerProps) {
  const persona = usePersonaStore((s) => s.selectedPersona)
  const [localParams, setLocalParams] = useState<Cswp39Params>({})
  const params = onParamsChange ? (urlParams ?? {}) : localParams
  const update = (patch: Cswp39Params, opts?: { push?: boolean }) =>
    onParamsChange ? onParamsChange(patch, opts) : setLocalParams((prev) => ({ ...prev, ...patch }))
  // A fresh evref deep-link (e.g. from a framework's crosswalk button) shows the evidence view
  // unless the URL names another one explicitly; the page's cross-walk handler drops `cswpview`
  // when it sets a new `evref`.
  const { view, step: stepId, tier, dossier: openDossier } = resolveCswp39View(params, evref)
  const setView = (v: SubView) => update({ cswpview: v })
  const setStepId = (id: CSWP39Step['id']) => update({ step: id })
  const setTier = (t: number) => update({ mtier: String(t) })
  // Opening a dossier is opening a resource (push, Back closes it); closing replaces.
  const setOpenDossier = (id: string | null) =>
    update({ dossier: id, ...(id ? { cswpview: 'evidence' } : {}) }, { push: !!id })

  // A linked dossier is far down the evidence view — bring it on screen. A
  // dossier the reader opened by hand is already there.
  const [selfOpenedDossier, setSelfOpenedDossier] = useState<string | null>(null)
  const dossierScrollKey = openDossier && openDossier !== selfOpenedDossier ? openDossier : null
  useScrollToDeepLinkTarget(
    dossierScrollKey,
    dossierScrollKey ? deepLinkSelector(`dossier-${dossierScrollKey}`) : null
  )
  const toggleDossier = (id: string | null) => {
    setSelfOpenedDossier(id)
    setOpenDossier(id)
  }

  const ownedSteps = useMemo(
    () =>
      persona
        ? CSWP39_STEPS.filter((s) => STEP_OWNERS[s.id].includes(persona)).map((s) => s.title)
        : [],
    [persona]
  )
  const kpi = useEvidenceKpi()
  const door = (id: SubView, label: string, value: string, hint?: string) => ({
    id,
    label,
    value,
    hint,
    action: 'See the list ›',
    pressed: view === id,
    onSelect: () => setView(id),
  })
  const tiles = (
    <StatTiles
      title="At a glance"
      hideTitle={false}
      aside={`${CSWP39_SOURCE_METADATA.documentVersion} · ${CSWP39_SOURCE_METADATA.publicationDate}`}
      tiles={[
        door('cycle', 'Agility cycle steps', String(CSWP39_STEPS.length)),
        door('maturity', 'Maturity tiers', String(CSWP39_TIERS.length)),
        door(
          'evidence',
          'Extracted records',
          maturityRequirements.length.toLocaleString('en-GB'),
          `from ${kpi.uniqueSources} sources`
        ),
        {
          id: 'population',
          label: 'Hub grid population',
          value: `${kpi.coverage}%`,
          hint: `${kpi.populated}/${kpi.total} cells populated; not organizational readiness`,
        },
      ]}
    />
  )

  const satisfies: GridCard[] = SATISFIES_ROWS.map((r) => ({
    id: r.regulation,
    title: r.regulation,
    chips: <Chip family="category" word={r.phase} />,
    body: (
      <dl className="flex flex-col gap-1 type-small">
        <div>
          <dt className="type-eyebrow">Obligation</dt>
          <dd className="text-muted-foreground">{r.obligation}</dd>
        </div>
        <div>
          <dt className="type-eyebrow">Example evidence that supports it</dt>
          <dd className="font-semibold">{r.deliverable}</dd>
        </div>
      </dl>
    ),
  }))
  const hybrid: GridCard[] = HYBRID_ROWS.map((h) => ({
    id: h.regime,
    title: h.regime,
    chips: <Chip family="category" word={h.stance} />,
    body: (
      <p className="type-small text-muted-foreground">
        <span className="font-semibold text-foreground">{h.jurisdiction}</span> — {h.position}
      </p>
    ),
  }))
  const dossiers: AccordionItem[] = DOSSIER_DEFS.map((d) => ({
    id: d.id,
    title: (
      <span data-deeplink-id={`dossier-${d.id}`} className="flex min-w-0 flex-wrap gap-x-2">
        <span>{d.regulation}</span>
        <span className="min-w-0 font-normal text-muted-foreground">{d.focus}</span>
      </span>
    ),
    content: (
      <ul className="flex flex-col gap-1.5">
        {d.items.map((item, i) => (
          <li key={i} className="flex items-start gap-2 type-small">
            <Check size={13} className="mt-0.5 shrink-0" aria-hidden="true" />
            {item}
          </li>
        ))}
      </ul>
    ),
  }))

  const main = (
    <BlockFrame
      title="Operational playbook based on NIST CSWP 39"
      aside={SUB_VIEWS.find((v) => v.id === view)?.label}
    >
      {view === 'cycle' && (
        <CycleView
          persona={persona}
          stepId={stepId}
          onStepChange={setStepId}
          onNavigateToFramework={onNavigateToFramework}
          onOpenFramework={onOpenFramework}
        />
      )}
      {view === 'maturity' && <MaturityView tier={tier} onTierChange={setTier} />}
      {view === 'evidence' && <EvidenceView evref={evref} onClearEvref={onClearEvref} kpi={kpi} />}
    </BlockFrame>
  )

  const sections: ShapeSection[] = [
    {
      id: 'about-playbook',
      title: 'About this playbook',
      summary: 'PQC Today synthesis — not NIST’s section structure',
      content: (
        <div className="flex flex-col gap-2">
          <p className="type-small text-muted-foreground">
            PQC Today synthesis — not NIST&apos;s section structure · 5-step cycle · 4-tier
            self-check · {CSWP39_SOURCE_METADATA.documentVersion} ·{' '}
            {CSWP39_SOURCE_METADATA.publicationDate}
          </p>
          {persona && ownedSteps.length > 0 && (
            <p className="type-small">
              <span className="type-eyebrow">Role lens</span> As{' '}
              <span className="font-semibold">{personaLabel(persona)}</span>, you own{' '}
              <span className="font-semibold">{ownedSteps.join(' · ')}</span> in this playbook.
            </p>
          )}
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={CSWP39_SOURCE_METADATA.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Source ›: Official PDF"
              className={roleButtonClass('secondary', true)}
            >
              <ExternalLink size={14} aria-hidden="true" />
              {verbLabel('source')}
            </a>
            <Link to="/learn/standards-bodies" className={roleButtonClass('quiet', true)}>
              Learn module
            </Link>
          </div>
        </div>
      ),
    },
    ...(view === 'evidence'
      ? [
          {
            id: 'regulations',
            title: 'Regulations, obligations and example evidence',
            summary: 'What each regulation asks and the evidence that supports it',
            count: satisfies.length,
            content: (
              <CardGrid
                title="Regulations, obligations and example evidence"
                hideTitle
                cards={satisfies}
              />
            ),
          },
          {
            id: 'hybrid',
            title: 'Hybrid vs pure-PQC stance',
            summary: 'How each regime treats hybrid and pure post-quantum schemes',
            count: hybrid.length,
            content: <CardGrid title="Hybrid vs pure-PQC stance" hideTitle cards={hybrid} />,
          },
          {
            id: 'dossiers',
            title: 'Auditor evidence dossiers',
            summary: 'What an auditor asks for, by regulation',
            count: dossiers.length,
            defaultOpen: !!openDossier,
            content: (
              <AccordionGroup
                title="Auditor evidence dossiers"
                hideTitle
                items={dossiers}
                openId={openDossier}
                onOpenChange={toggleDossier}
              />
            ),
          },
        ]
      : []),
  ]

  return (
    <ComplianceTabFrame
      chrome={chrome}
      pills={{
        facetKey: 'cswpview',
        label: 'View',
        allLabel: SUB_VIEWS[0].label,
        facets: SUB_VIEWS.slice(1).map((v) => ({ slug: v.id, label: v.label })),
        value: view === 'cycle' ? null : view,
        onChange: (slug) => setView((slug as SubView | null) ?? 'cycle'),
      }}
      tiles={tiles}
      main={main}
      sections={sections}
    />
  )
}

// ── D1: Agility cycle ───────────────────────────────────────────────────────

function CycleView({
  persona,
  stepId,
  onStepChange,
  onNavigateToFramework,
  onOpenFramework,
}: {
  persona: ReturnType<typeof usePersonaStore.getState>['selectedPersona']
  stepId: CSWP39Step['id']
  onStepChange: (id: CSWP39Step['id']) => void
  onNavigateToFramework?: CSWP39AgilityExplorerProps['onNavigateToFramework']
  onOpenFramework?: CSWP39AgilityExplorerProps['onOpenFramework']
}) {
  const sel = CSWP39_STEPS.find((s) => s.id === stepId) ?? CSWP39_STEPS[0]
  const crosswalk = CSWP39_CROSS_WALK.find((c) => c.stepId === sel.id)?.frameworks ?? []
  const owners = STEP_OWNERS[sel.id]
  // Live, data-driven — reflects each compliance row's own cswp39_tags
  // (unlike CSWP39_CROSS_WALK above, which is hand-curated and static).
  const liveFrameworks = useMemo(() => frameworksForStep(sel.id, complianceFrameworks), [sel.id])

  return (
    <div className="space-y-4">
      <StepStrip
        label="Agility cycle steps"
        steps={CSWP39_STEPS.map((s) => ({
          id: s.id,
          label:
            persona && STEP_OWNERS[s.id].includes(persona) && s.id !== stepId
              ? `${s.title} · Your step`
              : s.title,
        }))}
        currentId={stepId}
        onSelect={(id) => onStepChange(id as CSWP39Step['id'])}
        className="flex-wrap"
      />
      <p className="type-small italic text-muted-foreground">
        The cycle repeats continuously — agility is never &lsquo;done&rsquo;.
      </p>

      {/* Selected-step detail */}
      <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="type-block-title">{sel.title}</h3>
          <Chip family="category" word={sel.cpmPillar} />
          <Cswp39SectionBadge sectionRef={sel.sectionRef} />
        </div>
        <p className="type-small text-muted-foreground">{sel.explainer}</p>

        <div className="grid gap-5 md:grid-cols-2">
          <BlockFrame title="What the playbook recommends">
            <ul className="flex flex-col gap-1.5">
              {sel.requirements.map((r, i) => (
                <li key={i} className="flex items-start gap-2 type-small">
                  <Check size={13} className="mt-0.5 shrink-0" aria-hidden="true" />
                  {r}
                </li>
              ))}
            </ul>
          </BlockFrame>

          <div className="flex flex-col gap-4">
            <BlockFrame title="Maps to frameworks">
              <ul className="flex flex-col gap-1.5">
                {crosswalk.map((fw) => (
                  <li key={fw.label} className="flex flex-wrap items-center gap-2">
                    <RoleButton
                      dense
                      onClick={() => onNavigateToFramework?.(fw.targetTab, fw.searchQuery)}
                    >
                      {fw.label}
                    </RoleButton>
                    <span className="type-small text-muted-foreground">{fw.hint}</span>
                  </li>
                ))}
              </ul>
            </BlockFrame>
            {liveFrameworks.length > 0 ? (
              <RecordList
                title="Frameworks tagged for this step"
                rows={liveFrameworks}
                total={liveFrameworks.length}
                toRow={(fw) => ({
                  tag: `CMP:${fw.id}`,
                  title: fw.label,
                  meta: fw.enforcementBody ? [fw.enforcementBody] : [],
                })}
                onOpen={(tag) => {
                  const id = tag.slice('CMP:'.length)
                  const fw = liveFrameworks.find((f) => f.id === id)
                  if (onOpenFramework) onOpenFramework(id)
                  else onNavigateToFramework?.('compliance', fw?.label ?? id)
                }}
                emptyThing="frameworks"
              />
            ) : (
              <BlockFrame title="Frameworks tagged for this step">
                <EmptyState
                  thing={`compliance rows tagged ${sel.cpmPillar.toLowerCase()}`}
                  reason="not-recorded"
                />
              </BlockFrame>
            )}
            <ChipRow
              label="Owned by"
              chips={owners.map((pid) => ({
                family: 'category' as const,
                word: pid === persona ? `${personaLabel(pid)} (you)` : personaLabel(pid),
              }))}
            />
          </div>
        </div>
      </div>
    </div>
  )
}

// ── D2: Maturity exploration ────────────────────────────────────────────────

function MaturityView({ tier, onTierChange }: { tier: number; onTierChange: (t: number) => void }) {
  const cur = CSWP39_TIERS.find((t) => t.level === tier) ?? CSWP39_TIERS[0]
  const next = CSWP39_TIERS.find((t) => t.level === tier + 1)
  const atTop = !next

  return (
    <div className="space-y-4">
      <p className="type-small text-muted-foreground">
        Select a tier to explore its characteristics. This navigation does not assess or establish
        your organization’s maturity.
      </p>
      {/* Tier selector: choosing a tier explores it; no tier is marked reached or done. */}
      <StepStrip
        label="Maturity tiers"
        steps={CSWP39_TIERS.map((t) => ({
          id: String(t.level),
          label: `Tier ${t.level} · ${t.name}`,
        }))}
        currentId={String(tier)}
        onSelect={(id) => onTierChange(Number(id))}
        className="flex-wrap"
      />

      <div className="grid gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-2 rounded-2xl border border-border bg-card p-4">
          <h3 className="type-block-title">
            Exploring tier {tier} · {cur.name}
          </h3>
          <p className="type-small text-muted-foreground">{cur.characteristics}</p>
        </div>

        {atTop ? (
          <div className="flex flex-col gap-2 rounded-2xl border border-border bg-card p-4">
            <h3 className="type-block-title">Highest tier in this overview</h3>
            <p className="type-small text-muted-foreground">
              In this adaptive example, consider policy-as-code enforcement, continuous CMVP/ACVP
              monitoring and executive reporting. Selecting it does not show these capabilities
              exist.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-2 rounded-2xl border border-border bg-card p-4">
            <h3 className="type-block-title">Explore next · {next!.name}</h3>
            <ol className="flex list-decimal flex-col gap-1.5 pl-5 type-small">
              {next!.howToReach.map((a, i) => (
                <li key={i}>{a}</li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </div>
  )
}

// ── D3: Evidence map ────────────────────────────────────────────────────────

function EvidenceView({
  evref,
  onClearEvref,
  kpi,
}: {
  evref?: string
  onClearEvref?: () => void
  kpi: ReturnType<typeof useEvidenceKpi>
}) {
  // Extracted candidate mappings need source and applicability review.
  return (
    <div className="flex flex-col gap-4">
      <div>
        <h3 className="type-block-title">
          Candidate governance mappings — {maturityRequirements.length} extracted records from{' '}
          {kpi.uniqueSources} sources
        </h3>
        <p className="type-small text-muted-foreground">
          Machine-extracted text mapped into the Hub teaching grid. Check the original source,
          context and applicability before treating a row as an obligation; extraction and a source
          link do not establish independent review. Click a highlighted cell to inspect the recorded
          passage.
        </p>
        <p className="type-small text-muted-foreground">
          Mean extraction-label score{' '}
          {kpi.recordCount > 0 ? `${kpi.meanConfidence}/100` : 'Not available'}
          {kpi.recordCount > 0
            ? ' (Hub display rule: low 25, medium 60, high 95; not a measured probability or assurance score)'
            : ' (no CSWP-39 records available for this display rule)'}{' '}
          · {kpi.recordCount} CSWP-39 source records (rows in the CSWP-39 slice).
        </p>
      </div>
      <MaturityEvidenceGrid
        requirements={maturityRequirements}
        initialRefFilter={evref}
        onClearRefFilter={onClearEvref}
      />
    </div>
  )
}
