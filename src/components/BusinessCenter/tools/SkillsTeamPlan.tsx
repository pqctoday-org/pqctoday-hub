// SPDX-License-Identifier: AGPL-3.0-only
import { decisionModelToCsv } from '@/services/export/decisionModelCsv'
import React, { useCallback, useLayoutEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ExportableArtifact } from '@/components/PKILearning/common/executive/ExportableArtifact'
import { TeamAllocationEditor } from '@/components/PKILearning/modules/SkillsTeamStructurePqc/components/TeamSizingCalculator'
import { useModuleStore } from '@/store/useModuleStore'
import { useExecutiveModuleData } from '@/hooks/useExecutiveModuleData'
import { useSavedArtifactInputs, useSavedArtifactOutput } from '@/hooks/useSavedArtifactInputs'
import { PreFilledBanner } from '@/components/BusinessCenter/widgets/PreFilledBanner'
import { ToolStartBar } from '@/components/BusinessCenter/widgets/ToolStartBar'
import { PickerField, SetupSheet, StatTiles, SwitchField } from '@/components/grammar'
import {
  ROLE_CROSSWALK,
  INSTANCES_PER_PRODUCT_ESTIMATE,
  FTE_PER_CRYPTO_INSTANCES,
  FTE_PER_CRYPTO_INSTANCES_PRODUCTION,
  type FrameworkRoleId,
} from '@/data/roleCrosswalk'
import { NICE_COMPONENTS_VERSION, NICE_WORK_ROLES } from '@/data/niceFramework'
import { FRAMEWORK_NAME, FRAMEWORK_URL } from '@/data/frameworkPhases'
import {
  ALLOCATION_ROLE_ORDER,
  allocationMarkdown,
  assessTeamAllocation,
  editTeamAllocation,
  fteText,
  seedTeamAllocation,
  type TeamSizingContext,
} from '@/utils/teamSizingModel'
import { formatDateStamp } from '@/lib/format'

const SOURCING_OPTIONS = ['build', 'borrow', 'buy'] as const
type Sourcing = (typeof SOURCING_OPTIONS)[number]
const SOURCING_LABEL: Record<Sourcing, string> = {
  build: 'Build (hire / train internally)',
  borrow: 'Borrow (contractors / partners)',
  buy: 'Buy (buy the tool; run it internally)',
}
export const ROLE_ORDER = ALLOCATION_ROLE_ORDER
const DEFAULT_SOURCING: Record<FrameworkRoleId, Sourcing> = {
  qrpm: 'build',
  'exec-sponsor': 'build',
  'crypto-architect': 'build',
  'security-eng': 'build',
  'appsec-lead': 'build',
  'ot-specialist': 'borrow',
  'vendor-lead': 'build',
  'pmo-analyst': 'build',
}
export interface PlanState {
  estateInstances: string
  sizingPhase: 'early' | 'production'
  sourcing: Record<FrameworkRoleId, Sourcing>
  otInScope?: boolean
  allocationDraft?: unknown
}
const contextFor = (state: PlanState): TeamSizingContext => ({
  estateInstances: state.estateInstances,
  sizingPhase: state.sizingPhase,
  otInScope: state.otInScope ?? false,
})
function niceTitles(id: FrameworkRoleId): string {
  return ROLE_CROSSWALK[id].niceRoles.map((nid) => NICE_WORK_ROLES[nid]?.title ?? nid).join(', ')
}
export function buildMarkdown(state: PlanState): string {
  const context = contextFor(state)
  const draft =
    state.allocationDraft === undefined ? seedTeamAllocation(context) : state.allocationDraft
  return [
    '# Skills & Team Plan',
    '',
    allocationMarkdown(context, draft),
    '',
    '## Build / borrow / buy summary',
    ...SOURCING_OPTIONS.map(
      (option) =>
        `- **${SOURCING_LABEL[option]}:** ${
          ROLE_ORDER.filter((id) => state.sourcing[id] === option)
            .map((id) => ROLE_CROSSWALK[id].label)
            .join(', ') || '(none)'
        }`
    ),
    '',
    `## NICE work roles (NIST SP 800-181r1 / NICE Framework v${NICE_COMPONENTS_VERSION})`,
    ...ROLE_ORDER.map((id) => `- ${ROLE_CROSSWALK[id].label}: ${niceTitles(id)}`),
    '',
    `Reference: ${FRAMEWORK_NAME}, Skills & Team Structure (pp. 160–164), ${FRAMEWORK_URL}. Ratios and role bands are references; fractional defaults and allocation weights are Hub teaching assumptions. Work-role titles aligned to NIST SP 800-181 Rev. 1 / NICE Framework Components v${NICE_COMPONENTS_VERSION}. Governance reading: https://doi.org/10.6028/NIST.CSWP.39-upd1`,
  ].join('\n')
}
export const SkillsTeamPlan: React.FC<{
  hideHeader?: boolean
  initialModelInput?: string
  initialChoices?: Record<string, string>
}> = ({ hideHeader = false, initialModelInput, initialChoices }) => {
  const addExecutiveDocument = useModuleStore((state) => state.addExecutiveDocument)
  const storedInputs = useSavedArtifactInputs<PlanState>('skills-team-plan')
  const savedScopingOutput = useSavedArtifactOutput<{
    estateInstances?: string
    unit?: string
  }>('initial-scoping')
  const saved = initialModelInput === undefined && !initialChoices ? storedInputs : undefined
  const { myProducts } = useExecutiveModuleData()
  const scopingInstances =
    savedScopingOutput?.unit === 'cryptographic-instances' &&
    savedScopingOutput.estateInstances &&
    /^\d+$/.test(savedScopingOutput.estateInstances)
      ? savedScopingOutput.estateInstances
      : ''
  const seedInstances =
    scopingInstances ||
    (myProducts.length ? String(myProducts.length * INSTANCES_PER_PRODUCT_ESTIMATE) : '')
  const [state, setState] = useState<PlanState>(() => {
    const initial = {
      estateInstances:
        initialChoices?.estateInstances ??
        initialModelInput ??
        saved?.estateInstances ??
        seedInstances,
      sizingPhase:
        initialChoices?.sizingPhase === 'production'
          ? 'production'
          : (saved?.sizingPhase ?? 'early'),
      otInScope: initialChoices ? initialChoices.otInScope === 'true' : (saved?.otInScope ?? false),
      sourcing: {
        ...DEFAULT_SOURCING,
        ...saved?.sourcing,
        ...(saved?.sourcing?.['exec-sponsor'] === 'buy' ? { 'exec-sponsor': 'build' } : {}),
      },
    } satisfies PlanState
    for (const role of ROLE_ORDER) {
      const source = initialChoices?.[role]
      if (
        (source === 'build' || source === 'borrow' || source === 'buy') &&
        !(role === 'exec-sponsor' && source === 'buy')
      )
        initial.sourcing[role] = source
    }
    const context = contextFor(initial)
    const draft =
      saved?.allocationDraft === undefined ? seedTeamAllocation(context) : saved.allocationDraft
    const managerFte = initialChoices?.managerFte
    return {
      ...initial,
      allocationDraft: managerFte ? editTeamAllocation(context, draft, 'qrpm', managerFte) : draft,
    }
  })
  const [seedDismissed, setSeedDismissed] = useState(false)
  const [notice, setNotice] = useState('')
  const context = contextFor(state)
  const assessment = assessTeamAllocation(context, state.allocationDraft)
  const markdown = buildMarkdown(state)
  const current = useRef({ state, assessment, markdown })
  useLayoutEffect(() => {
    current.current = { state, assessment, markdown }
  }, [state, assessment, markdown])
  const handleExport = useCallback(() => {
    const value = current.current
    if (value.assessment.status !== 'ready') return
    addExecutiveDocument({
      id: `skills-team-plan-${Date.now()}`,
      moduleId: 'pqc-governance',
      type: 'skills-team-plan',
      title: `Skills & Team Plan — ${formatDateStamp(new Date())}`,
      data: value.markdown,
      inputs: { ...value.state },
      createdAt: Date.now(),
    })
  }, [addExecutiveDocument])
  const updateContext = (patch: Partial<TeamSizingContext>) => {
    setState((previous) => {
      const next = { ...previous, ...patch }
      return { ...next, allocationDraft: seedTeamAllocation(contextFor(next)) }
    })
    setNotice('Sample allocations reset for changed inputs.')
  }
  const startWith = (estateInstances: string) => {
    setSeedDismissed(estateInstances === '')
    updateContext({ estateInstances })
  }
  return (
    <div className="space-y-4">
      <ToolStartBar
        loadSample={() => startWith('2400')}
        seedFromAssessment={() => {
          setSeedDismissed(false)
          updateContext({ estateInstances: seedInstances })
        }}
      />
      {seedInstances !== '' && !seedDismissed && state.estateInstances === seedInstances && (
        <PreFilledBanner
          sources={[
            scopingInstances ? 'your Initial Scoping Assessment' : 'your /migrate selection',
          ]}
          summary={
            scopingInstances
              ? 'Estate cryptographic instance count seeded from your saved Initial Scoping Assessment.'
              : 'Seed from my assessment fills the estate instance-count assumption from your Migrate selection.'
          }
          onClear={() => {
            setSeedDismissed(true)
            updateContext({ estateInstances: '' })
          }}
        />
      )}

      <header>
        <h2 className={hideHeader ? 'sr-only' : 'type-section-title'}>Skills &amp; Team Plan</h2>
        <p className={hideHeader ? 'hidden' : 'text-sm text-muted-foreground'}>
          Size and source a fictional migration team. Delivery and coordination allocations add to
          the same headline shown in the export.
        </p>
      </header>
      <section className="rounded-2xl border border-border bg-card p-4 space-y-3">
        <SetupSheet
          count={3}
          current={`${state.estateInstances ? `${state.estateInstances} instances` : 'Not recorded'} · ${state.sizingPhase === 'early' ? 'Year 1–2' : 'Production rollout'}`}
        >
          <label htmlFor="skills-estate-instances" className="block text-sm font-semibold">
            Estate-size estimate
          </label>
          <p className="text-xs text-muted-foreground">
            Use one consistent CBOM instance-count definition; do not add unlike counts of
            endpoints, HSMs and suppliers.
          </p>
          <Input
            id="skills-estate-instances"
            type="number"
            min="1"
            step="1"
            value={state.estateInstances}
            onChange={(event) => updateContext({ estateInstances: event.target.value })}
          />
          <PickerField
            id="skills-program-stage"
            label="Program stage"
            options={[
              { value: 'early', label: `Year 1–2 (1:${FTE_PER_CRYPTO_INSTANCES})` },
              {
                value: 'production',
                label: `Production rollout (1:${FTE_PER_CRYPTO_INSTANCES_PRODUCTION})`,
              },
            ]}
            value={state.sizingPhase}
            onChange={(v) => updateContext({ sizingPhase: v as 'early' | 'production' })}
          />
          <SwitchField
            id="skills-ot-in-scope"
            label="OT in scope"
            checked={context.otInScope}
            onChange={(checked) => updateContext({ otInScope: checked })}
          />
        </SetupSheet>
        {notice && (
          <p role="status" className="text-sm">
            {notice}
          </p>
        )}
      </section>
      {assessment.status === 'ready' && (
        <StatTiles
          title="Team size"
          tiles={[
            {
              id: 'delivery',
              label: 'Delivery',
              value: `${fteText(assessment.delivery)} FTE`,
              hint: `Ratio reference ${fteText(assessment.reference)} FTE`,
              origin: { word: 'Model' },
            },
            {
              id: 'coordination',
              label: 'Coordination',
              value: `${fteText(assessment.coordination)} FTE`,
              origin: { word: 'Model' },
            },
            {
              id: 'total',
              label: 'Program total',
              value: `${fteText(assessment.total)} FTE`,
              origin: { word: 'Model' },
            },
            {
              id: 'difference',
              label: 'Delivery against the ratio',
              value: `${assessment.delivery >= assessment.reference ? '+' : '−'}${fteText(Math.abs(assessment.delivery - assessment.reference))} FTE`,
              origin: { word: 'Model' },
            },
          ]}
        />
      )}
      <TeamAllocationEditor
        context={context}
        draft={state.allocationDraft}
        onEdit={(id, value) =>
          setState((previous) => ({
            ...previous,
            allocationDraft: editTeamAllocation(
              contextFor(previous),
              previous.allocationDraft,
              id,
              value
            ),
          }))
        }
        onReset={() => {
          setState((previous) => ({
            ...previous,
            allocationDraft: seedTeamAllocation(contextFor(previous)),
          }))
          setNotice('Sample allocations reset.')
        }}
        renderRoleDetail={(id) => (
          <>
            <p className="text-xs text-muted-foreground">NICE work roles: {niceTitles(id)}</p>
            <div
              className="flex flex-wrap gap-1"
              role="group"
              aria-label={`${ROLE_CROSSWALK[id].label} sourcing`}
            >
              {(id === 'exec-sponsor'
                ? SOURCING_OPTIONS.filter((opt) => opt !== 'buy')
                : SOURCING_OPTIONS
              ).map((option) => (
                <Button
                  key={option}
                  variant="ghost"
                  size="sm"
                  aria-pressed={state.sourcing[id] === option}
                  className={
                    state.sourcing[id] === option
                      ? 'bg-primary/10 text-primary ring-1 ring-primary/40'
                      : 'text-muted-foreground'
                  }
                  title={SOURCING_LABEL[option]}
                  onClick={() =>
                    setState((previous) => ({
                      ...previous,
                      sourcing: { ...previous.sourcing, [id]: option },
                    }))
                  }
                >
                  {option}
                </Button>
              ))}
            </div>
          </>
        )}
      />
      <section className="rounded-2xl border border-border bg-card p-4 text-xs text-muted-foreground">
        <h3 className="type-block-title">Where this sizing comes from</h3>
        <p>
          Reference:{' '}
          <a
            href={FRAMEWORK_URL}
            target="_blank"
            rel="noreferrer"
            className="text-primary underline"
          >
            {FRAMEWORK_NAME}, Skills &amp; Team Structure (pp. 160–164)
          </a>
          . Reference ratio: one FTE per {FTE_PER_CRYPTO_INSTANCES} instances in the early phase,
          then one per {FTE_PER_CRYPTO_INSTANCES_PRODUCTION} during production rollout. The Hub uses
          that ratio to seed delivery and adds coordination separately; this population split is a
          fictional teaching assumption, not a source-prescribed staffing allocation or adequacy
          finding.
        </p>
        <p>
          Work-role mapping: NIST SP 800-181 Rev. 1 / NICE Framework Components v
          {NICE_COMPONENTS_VERSION}. Governance reading:{' '}
          <a
            href="https://doi.org/10.6028/NIST.CSWP.39-upd1"
            target="_blank"
            rel="noreferrer"
            className="text-primary underline"
          >
            NIST CSWP 39 §5
          </a>
          .
        </p>
      </section>
      {/* The export bar is always there; until the inputs are valid its buttons are disabled. */}
      <fieldset
        aria-label="Skills and team plan actions"
        disabled={assessment.status !== 'ready'}
        className="min-w-0"
      >
        <ExportableArtifact
          title="Skills & Team Plan — Export"
          exportData={markdown}
          filename="skills-team-plan"
          formats={['markdown', 'pdf', 'docx', 'csv']}
          csvData={decisionModelToCsv({
            inputs: state,
            result: assessment,
            decisionBrief: markdown,
          })}
          wideTable
          onExport={handleExport}
        >
          <p className="text-sm">
            {assessment.status === 'ready'
              ? 'Save or export the current role allocations, total and sourcing choices.'
              : Number.isInteger(Number(state.estateInstances)) && Number(state.estateInstances) > 0
                ? `Save is off until this is fixed: ${assessment.reason}`
                : 'Save is off until the Estate-size estimate at the top has a whole number above 0. Type one there, or press Load sample.'}
          </p>
        </ExportableArtifact>
      </fieldset>
    </div>
  )
}
export default SkillsTeamPlan
