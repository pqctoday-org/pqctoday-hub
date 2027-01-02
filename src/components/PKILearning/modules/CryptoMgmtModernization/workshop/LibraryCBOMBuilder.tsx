// SPDX-License-Identifier: AGPL-3.0-only
import {
  Chip,
  DOWNLOAD_FORMAT_LABELS,
  RoleButton,
  StatTiles,
  type ChipTone,
} from '@/components/grammar'
import { HsmCapabilityEvidence } from '@/components/PKILearning/common/HsmCapabilityEvidence'
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useInRouterContext, useNavigate } from 'react-router'
import { ArrowRight, FlaskConical } from 'lucide-react'
import { FilterDropdown } from '@/components/common/FilterDropdown'
import { useAssessmentStore } from '@/store/useAssessmentStore'
import { useAlgorithmChipsByCategory } from '@/data/cryptoAlgorithmChips'
import { parseCbom } from '@/components/Assess/cbomImport'
import { storeIndexOf } from '@/components/Assess/redesign/assessFlowModel'
import {
  CRYPTO_LIBRARIES,
  type EsvStatus,
  type FipsStatus,
  type RiskColor,
} from '../data/cryptoLibraries'
import { HSM_VENDORS, getHsmPqcPosture } from '../data/hsmVendors'
import { FILE_ARTIFACTS } from '../data/fileArtifacts'
import { SAMPLE_SBOMS } from '../data/sampleSBOMs'
import type { CbomExportItem } from '../data/workshopTypes'
import {
  buildCbomDocument,
  downloadCbomJson,
  type CbomComponentInput,
} from '@/services/cbom/cycloneDx'
import { buildAssessmentCbom } from '@/services/cbom/assessmentCbom'
import { summarizeCbom, type CbomReportSummary } from '@/services/cbom/reportSummary'
import {
  cbomRowToCbomInput,
  fileArtifactToCbomInput,
  hsmToCbomInput,
  libraryToCbomInput,
  matchLibrary,
  componentValidation,
  eolLabel,
  isPastEol,
  type CbomRow,
} from './cbomAdapters'
import { ExportableArtifact } from '@/components/PKILearning/common/executive/ExportableArtifact'
import { useModuleStore } from '@/store/useModuleStore'
import { useSavedArtifactInputs } from '@/hooks/useSavedArtifactInputs'
import { useAlgorithmTransitionsForAssessment } from '@/hooks/useAlgorithmTransitionsForAssessment'
import { useExecutiveModuleData } from '@/hooks/useExecutiveModuleData'
import { PreFilledBanner } from '@/components/BusinessCenter/widgets/PreFilledBanner'
import { ToolStartBar } from '@/components/BusinessCenter/widgets/ToolStartBar'
import { FacetPill, useToolUrlParamOrLocal } from '@/components/grammar'
import { useToolStartFrame } from '@/components/BusinessCenter/lib/toolSeedContext'
import { SampleDataBadge } from '@/components/BusinessCenter/widgets/SampleDataBadge'
import { InlineTooltip } from '@/components/ui/InlineTooltip'
import { useLiveCmvpStatus } from '@/hooks/useLiveCmvpStatus'
import { LiveCmvpBadge } from '@/components/BusinessCenter/widgets/LiveCmvpBadge'
import { formatDateStamp } from '@/lib/format'

type Mode = 'sbom' | 'libs' | 'hsm' | 'files' | 'assessment'

const FIPS_LABEL: Record<FipsStatus, string> = {
  active: 'FIPS active',
  'active-pqc': 'FIPS active (PQC)',
  historical: 'historical',
  revoked: 'revoked',
  'in-mip': 'in MIP queue',
  'not-validated': 'not validated',
  unknown: 'Unknown',
}

const FIPS_TONE: Record<FipsStatus, ChipTone> = {
  active: 'ok',
  'active-pqc': 'ok',
  historical: 'warn',
  revoked: 'critical',
  'in-mip': 'info',
  'not-validated': 'mute',
  unknown: 'mute',
}

const ESV_LABEL: Record<EsvStatus, string> = {
  active: 'ESV active',
  historical: 'ESV historical',
  revoked: 'ESV revoked',
  'in-mip': 'ESV in queue',
  'not-validated': 'not validated',
  unknown: 'Unknown',
}

const ESV_TONE: Record<EsvStatus, ChipTone> = {
  active: 'ok',
  historical: 'warn',
  revoked: 'critical',
  'in-mip': 'info',
  'not-validated': 'mute',
  unknown: 'mute',
}

/** The status as the Markdown export prints it: the other values keep their catalogue ids. */
const exportedStatus = (status: string): string => (status === 'unknown' ? 'Unknown' : status)

const POSTURE_LIGHT: Record<RiskColor, string> = {
  red: 'bg-status-error',
  yellow: 'bg-status-warning',
  green: 'bg-status-success',
}

export interface SbomDraftState {
  text: string
  selectedSbom: string
  mode: Mode
  valid: boolean
  issue: string | null
  count: number
  unmatched: number
  source: string
}

interface LibraryCBOMBuilderProps {
  initialSbomDraft?: SbomDraftState
  onSbomDraftChange?: (state: SbomDraftState) => void
  onCbomExport?: (items: CbomExportItem[]) => void
}

interface SavedCbomInputs {
  mode?: string
  selectedSbom?: string
  assessmentSeed?: string[]
  /** Structured summary the /report CBOM section reads back — see
   *  cbom-cyclonedx17-registry-report-section-plan-07092026.md, Part 2.1. */
  reportSummary?: CbomReportSummary
}

const VALID_MODES: readonly Mode[] = ['sbom', 'libs', 'hsm', 'files', 'assessment']

function seedCbomAlgorithmsIntoAssessment(
  algorithms: string[],
  algosByCategory: Record<string, { storedKey: string }[]>
): number {
  if (algorithms.length === 0) return 0
  const initial = useAssessmentStore.getState()
  if (initial.cryptoUnknown) initial.setCryptoUnknown(false)
  const store = useAssessmentStore.getState()
  const openedCategories = new Set(store.currentCryptoCategories)
  const alreadySelected = new Set(store.currentCrypto)
  const categoryEntries = Object.entries(algosByCategory)
  let addedCount = 0
  for (const algo of algorithms) {
    const match = categoryEntries.find(([, chips]) => chips.some((c) => c.storedKey === algo))
    if (match && !openedCategories.has(match[0])) {
      openedCategories.add(match[0])
      store.toggleCryptoCategory(match[0])
    }
    if (!alreadySelected.has(algo)) {
      alreadySelected.add(algo)
      store.toggleCrypto(algo)
      addedCount += 1
    }
  }
  const latest = useAssessmentStore.getState()
  if (addedCount > 0 && latest.assessmentStatus === 'complete') {
    useAssessmentStore.setState({ assessmentStatus: 'in-progress' })
  }
  const effectiveMode = latest.assessmentMode ?? 'quick'
  const cryptoStepIdx = storeIndexOf(effectiveMode, 'crypto')
  if (cryptoStepIdx >= 0) {
    latest.setStep(cryptoStepIdx)
  }
  return addedCount
}

const UseInAssessButton: React.FC<{
  algorithms: string[]
  algosByCategory: Record<string, { storedKey: string }[]>
  disabled: boolean
}> = ({ algorithms, algosByCategory, disabled }) => {
  const navigate = useNavigate()
  return (
    <RoleButton
      emphasis="primary"
      dense
      disabled={disabled}
      onClick={() => {
        const addedCount = seedCbomAlgorithmsIntoAssessment(algorithms, algosByCategory)
        const effectiveMode = useAssessmentStore.getState().assessmentMode ?? 'quick'
        const cryptoStepParam = storeIndexOf(effectiveMode, 'crypto') + 1
        navigate(`/assess?step=${cryptoStepParam}`, {
          state: { cbomSeeded: addedCount },
        })
      }}
      data-testid="cbom-use-in-assess"
    >
      Use in Risk Assessment
      <ArrowRight size={13} aria-hidden="true" />
    </RoleButton>
  )
}

export const LibraryCBOMBuilder: React.FC<LibraryCBOMBuilderProps> = ({
  onCbomExport,
  initialSbomDraft,
  onSbomDraftChange,
}) => {
  const assessmentTransitions = useAlgorithmTransitionsForAssessment()
  const { myProducts } = useExecutiveModuleData()
  const hasAssessmentCrypto = assessmentTransitions.length > 0 || myProducts.length > 0
  // Restore the last-saved view (mode + SBOM selection) so the CBOM builder
  // round-trips like every other Command Center tool.
  const savedInputs = useSavedArtifactInputs<SavedCbomInputs>('crypto-cbom')
  const savedMode =
    savedInputs?.mode && (VALID_MODES as readonly string[]).includes(savedInputs.mode)
      ? (savedInputs.mode as Mode)
      : null
  // An explicitly saved scope stays selected even when its current inputs
  // are empty; do not substitute unrelated catalogue records on restore.
  const routed = useToolStartFrame()
  const [urlMode, setUrlMode] = useToolUrlParamOrLocal('lens', VALID_MODES, routed)
  const [ownMode, setOwnMode] = useState<Mode>(
    initialSbomDraft?.mode ?? savedMode ?? (hasAssessmentCrypto ? 'assessment' : 'libs')
  )
  // The inventory view is ?lens=<view> inside the Business tool frame; the address wins over the saved view.
  const mode: Mode = urlMode ?? ownMode
  const setMode = (next: Mode) => {
    setOwnMode(next)
    setUrlMode(next)
  }
  const [selectedSbom, setSelectedSbom] = useState<string>(
    initialSbomDraft?.selectedSbom ??
      (savedInputs?.selectedSbom && SAMPLE_SBOMS.some((s) => s.id === savedInputs.selectedSbom)
        ? savedInputs.selectedSbom
        : SAMPLE_SBOMS[0].id)
  )
  const [userSbom, setUserSbom] = useState<string>(initialSbomDraft?.text ?? '')
  const addExecutiveDocument = useModuleStore((s) => s.addExecutiveDocument)
  const liveCmvp = useLiveCmvpStatus()

  const activeSbom = useMemo(() => {
    if (userSbom.trim().length > 0) {
      return { id: 'user', filename: 'user-provided.json', content: userSbom }
    }
    return SAMPLE_SBOMS.find((s) => s.id === selectedSbom) ?? SAMPLE_SBOMS[0]
  }, [selectedSbom, userSbom])

  const parsedSbom = useMemo((): { valid: boolean; issue: string | null; rows: CbomRow[] } => {
    let parsed: unknown
    try {
      parsed = JSON.parse(activeSbom.content)
    } catch {
      return {
        valid: false,
        issue: 'Malformed JSON: fix the syntax before mapping this draft.',
        rows: [],
      }
    }
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
      return {
        valid: false,
        issue:
          'Unsupported input shape: this teaching mapper needs an object with a components array.',
        rows: [],
      }
    }
    const document = parsed as Record<string, unknown>
    if ('spdxVersion' in document || '@graph' in document || !('components' in document)) {
      return {
        valid: false,
        issue:
          'Unsupported input format: SPDX and other document shapes are not mapped here. Use the components-shaped teaching subset.',
        rows: [],
      }
    }
    if (!Array.isArray(document.components)) {
      return { valid: false, issue: 'Malformed components: components must be an array.', rows: [] }
    }
    const rows: CbomRow[] = []
    for (const [index, raw] of document.components.entries()) {
      if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
        return {
          valid: false,
          issue: `Malformed component ${index + 1}: each entry must be an object.`,
          rows: [],
        }
      }
      const component = raw as Record<string, unknown>
      if (
        typeof component.name !== 'string' ||
        component.name.trim() === '' ||
        (component.version !== undefined && typeof component.version !== 'string')
      ) {
        return {
          valid: false,
          issue: `Malformed component ${index + 1}: name must be a nonblank string and version, when supplied, must be a string.`,
          rows: [],
        }
      }
      const name = component.name
      const version = (component.version as string | undefined) ?? ''
      const purl =
        typeof component.purl === 'string' && component.purl.trim().length > 0
          ? component.purl.trim()
          : undefined
      const lib = matchLibrary(name, version)
      const validation = lib ? componentValidation(lib, version) : undefined
      rows.push({
        name,
        version,
        ...(purl ? { purl } : {}),
        matched: Boolean(lib),
        // A component with no catalogue record has no known validation status; saying
        // "not-validated" would state a fact the record cannot support.
        fipsStatus: validation?.fipsStatus ?? 'unknown',
        esvStatus: lib?.esvStatus ?? 'unknown',
        pqcSupport: lib?.pqcSupport ?? '—',
        posture: lib?.posture ?? 'yellow',
        notes: validation?.notes ?? 'No posture record — add to inventory and research.',
        eolDate: lib ? lib.eolDate : undefined,
      })
    }
    return { valid: true, issue: null, rows }
  }, [activeSbom])
  const cbomSlice = parsedSbom.rows
  const latestSbomValidity = useRef(parsedSbom.valid)
  // Layout updates precede the shared export component's passive unmount flush.
  useLayoutEffect(() => {
    latestSbomValidity.current = parsedSbom.valid
  }, [parsedSbom.valid])
  useEffect(() => {
    onSbomDraftChange?.({
      text: userSbom,
      selectedSbom,
      mode,
      valid: parsedSbom.valid,
      issue: parsedSbom.issue,
      count: cbomSlice.length,
      unmatched: cbomSlice.filter((row) => !row.matched).length,
      source: userSbom.trim() ? 'Pasted components draft' : activeSbom.filename,
    })
  }, [userSbom, selectedSbom, mode, parsedSbom, cbomSlice, activeSbom.filename, onSbomDraftChange])

  useEffect(() => {
    if (!onCbomExport || !parsedSbom.valid) return
    const items: CbomExportItem[] = cbomSlice.map((row) => ({
      name: row.name,
      version: row.version,
      type: 'library' as const,
      fipsStatus: row.fipsStatus,
      esvStatus: row.esvStatus,
      pqcSupport: row.pqcSupport,
      posture: row.posture,
      notes: row.notes,
      eolDate: row.eolDate,
    }))
    onCbomExport(items)
  }, [cbomSlice, parsedSbom.valid, onCbomExport])

  /** The current mode's inventory, in the neutral shape both the CycloneDX
   *  export and the /report structured summary are derived from — computed
   *  once so the two can never drift apart. */
  const cbomInputs = useMemo((): CbomComponentInput[] => {
    switch (mode) {
      case 'sbom': {
        const seenCounts = new Map<string, number>()
        return cbomSlice.map((row) => {
          const key = `${row.name}@@${row.version}`
          const ordinal = (seenCounts.get(key) ?? 0) + 1
          seenCounts.set(key, ordinal)
          return cbomRowToCbomInput(row, ordinal)
        })
      }
      case 'hsm':
        return HSM_VENDORS.map(hsmToCbomInput)
      case 'files':
        return FILE_ARTIFACTS.map(fileArtifactToCbomInput)
      case 'assessment':
        return [] // handled as self-reported algorithm records below
      // Library mode exports the catalogue posture inventory.
      default:
        return CRYPTO_LIBRARIES.map(libraryToCbomInput)
    }
  }, [mode, cbomSlice])

  /** A schema-valid CycloneDX 1.7 CBOM for the current mode's inventory. Unlike
   *  the Markdown export, this is a real machine-readable artifact downstream
   *  tooling (Dependency-Track, scanners, auditors) can ingest. */
  const assessmentCbom = useMemo(
    () => buildAssessmentCbom(assessmentTransitions, myProducts),
    [assessmentTransitions, myProducts]
  )
  const cycloneDxJson = useMemo(() => {
    if (mode === 'assessment') return assessmentCbom.json
    return buildCbomDocument(cbomInputs, {
      toolName: 'PQC Today CBOM Builder',
      properties: [{ name: 'pqctoday:mode', value: mode }],
    }).json
  }, [cbomInputs, mode, assessmentCbom])

  const handleDownloadCycloneDx = useCallback(() => {
    if (mode === 'sbom' && !latestSbomValidity.current) return
    downloadCbomJson(cycloneDxJson, 'crypto-bom-cyclonedx')
  }, [cycloneDxJson, mode])

  const inRouter = useInRouterContext()
  const assessmentStatus = useAssessmentStore((s) => s.assessmentStatus)
  const isUserScopedAssessMode = mode === 'sbom' || mode === 'assessment'
  const algosByCategory = useAlgorithmChipsByCategory()
  const wizardAlgoOptions = useMemo(
    () => Object.values(algosByCategory).flatMap((chips) => chips.map((c) => c.storedKey)),
    [algosByCategory]
  )
  const recognisedAssessAlgorithms = useMemo(() => {
    if (mode === 'sbom' && !parsedSbom.valid) return []
    try {
      return parseCbom(cycloneDxJson, wizardAlgoOptions).recognised
    } catch {
      return []
    }
  }, [cycloneDxJson, wizardAlgoOptions, mode, parsedSbom.valid])

  /** Compact structured summary persisted alongside the save so /report can
   *  render real numbers without re-parsing the CycloneDX JSON. */
  const reportSummary = useMemo(
    () => (mode === 'assessment' ? assessmentCbom.summary : summarizeCbom(cbomInputs, mode)),
    [cbomInputs, mode, assessmentCbom]
  )

  /** Markdown serialization of the current CBOM slice + library posture +
   *  HSM coverage for Command Center export. The format mirrors a CycloneDX
   *  CBOM slice but as a human-readable table since downstream tooling
   *  varies. The markdown captures whichever mode the user is currently in. */
  const exportMarkdown = useMemo(() => {
    const lines: string[] = []
    lines.push('# Crypto Bill of Materials (CBOM)')
    lines.push('')
    const modeLabel =
      mode === 'sbom'
        ? 'SBOM → CBOM'
        : mode === 'libs'
          ? 'Library posture'
          : mode === 'hsm'
            ? 'HSM inventory'
            : mode === 'files'
              ? 'File artifacts'
              : 'From your assessment'
    lines.push(`Mode: **${modeLabel}**`)
    lines.push('')
    lines.push(
      'Per NIST CSWP.39 §5 (Inventory step) — a machine-readable crypto asset inventory feeding ' +
        'downstream risk scoring and management-tool coverage.'
    )
    lines.push('')
    if (mode === 'assessment') {
      lines.push(
        `## Assessment-derived crypto inventory — ${assessmentTransitions.length} algorithm${assessmentTransitions.length !== 1 ? 's' : ''}`
      )
      lines.push('')
      lines.push(
        '_Joined from your assessment Step 3 selections against the NIST algorithm transitions catalog._'
      )
      lines.push('')
      if (assessmentTransitions.length > 0) {
        lines.push('| Classical | Function | PQC replacement | Deprecation | Standard | Region |')
        lines.push('|---|---|---|---|---|---|')
        for (const t of assessmentTransitions) {
          const classical = t.keySize ? `${t.classical} (${t.keySize})` : t.classical
          lines.push(
            `| ${classical} | ${t.function} | ${t.pqc} | ${t.deprecationDate || '—'} | ${t.status} | ${t.region} |`
          )
        }
      } else {
        lines.push('_No assessment crypto recorded._')
      }
      lines.push('')
      if (myProducts.length > 0) {
        lines.push(
          `## Products from /migrate — ${myProducts.length} item${myProducts.length !== 1 ? 's' : ''}`
        )
        lines.push('')
        lines.push('| Product | Vendor | FIPS | PQC support | Layer |')
        lines.push('|---|---|---|---|---|')
        for (const p of myProducts) {
          lines.push(
            `| ${p.softwareName} | ${p.vendorId || '—'} | ${p.fipsValidated || '—'} | ${p.pqcSupport || '—'} | ${p.infrastructureLayer || '—'} |`
          )
        }
        lines.push('')
      }
    }
    if (mode === 'sbom') {
      lines.push(
        activeSbom.id === 'user'
          ? 'Pasted components draft'
          : `Sample SBOM: ${activeSbom.filename}`,
        ''
      )
      lines.push(
        `## CBOM slice — ${cbomSlice.length} component${cbomSlice.length !== 1 ? 's' : ''}`
      )
      lines.push('')
      if (cbomSlice.length > 0) {
        lines.push(
          '| Component | Version | EoL | Reported FIPS status | ESV | PQC | Posture | Notes |'
        )
        lines.push('|---|---|---|---|---|---|---|---|')
        for (const row of cbomSlice) {
          const safeNotes = row.notes.replace(/\|/g, '\\|')
          lines.push(
            `| ${row.name} | ${row.version || '—'} | ${eolLabel(row)} | ${exportedStatus(row.fipsStatus)} | ${exportedStatus(row.esvStatus)} | ${row.pqcSupport} | ${row.posture} | ${safeNotes} |`
          )
        }
      } else {
        lines.push('_No components parsed from the active SBOM._')
      }
      lines.push('')
    }
    if (mode === 'libs') {
      // These rows follow the displayed catalogue, not the separately selected SBOM.
      // Entity-escape cell content so pipes/newlines cannot create extra rows or columns.
      const cell = (value: string | number | null | undefined): string =>
        value === null || value === undefined || value === ''
          ? '—'
          : String(value)
              .replace(/&/g, '&amp;')
              .replace(/</g, '&lt;')
              .replace(/>/g, '&gt;')
              .replace(/\\/g, '&#92;')
              .replace(/\|/g, '&#124;')
              .replace(/\r\n|\r|\n/g, '&#10;')
              .replace(/[*_`[\]]/g, (character) => `&#${character.charCodeAt(0)};`)
      lines.push(
        `## Library catalogue — ${CRYPTO_LIBRARIES.length} component${CRYPTO_LIBRARIES.length !== 1 ? 's' : ''}`
      )
      lines.push('')
      lines.push(
        '| Catalogue ID | Component | Vendor | Version | EoL | Reported FIPS status | CMVP catalogue association | Reported ESV status | PQC support | High CVEs (1y) | Posture | Notes |'
      )
      lines.push('|---|---|---|---|---|---|---|---|---|---|---|---|')
      for (const lib of CRYPTO_LIBRARIES) {
        const values = [
          lib.id,
          lib.name,
          lib.vendor,
          lib.latestVersion,
          lib.eolDate === null ? 'active' : lib.eolDate,
          FIPS_LABEL[lib.fipsStatus],
          lib.cmvpCertNumber,
          ESV_LABEL[lib.esvStatus],
          lib.pqcSupport,
          lib.openCveHigh,
          lib.posture,
          lib.notes,
        ]
        lines.push(`| ${values.map(cell).join(' | ')} |`)
      }
      lines.push('')
    }
    if (mode === 'hsm') {
      lines.push(
        `## HSM inventory — ${HSM_VENDORS.length} vendor${HSM_VENDORS.length !== 1 ? 's' : ''}`
      )
      lines.push('')
      lines.push(
        '| Vendor | Product | Firmware | Reported FIPS level | Reported FIPS status | PQC support | Notes |'
      )
      lines.push('|---|---|---|---|---|---|---|')
      for (const v of HSM_VENDORS) {
        const safeNotes = (v.notes ?? '').replace(/\|/g, '\\|')
        lines.push(
          `| ${v.vendor} | ${v.product} | ${v.firmwareRev} | L${v.fipsLevel} | ${v.fipsStatus} | ${v.pqcSupport} | ${safeNotes} |`
        )
      }
      lines.push('')
    }
    if (mode === 'files') {
      lines.push(
        `## File artifacts — ${FILE_ARTIFACTS.length} item${FILE_ARTIFACTS.length !== 1 ? 's' : ''}`
      )
      lines.push('')
      lines.push(
        '_Covers the "Files" asset type — one of the nine asset types NIST CSWP.39 identifies for ' +
          'a cryptographic asset inventory: application codes, libraries, software, hardware, ' +
          'firmware, user-generated content, communication protocols, enterprise services, and ' +
          'systems._'
      )
      lines.push('')
      lines.push('| Artifact | Category | Classical | PQC target | Posture | Notes |')
      lines.push('|---|---|---|---|---|---|')
      for (const f of FILE_ARTIFACTS) {
        const safeNotes = (f.notes ?? '').replace(/\|/g, '\\|')
        lines.push(
          `| ${f.label} | ${f.category} | ${f.classical} | ${f.pqcTarget} | ${f.posture} | ${safeNotes} |`
        )
      }
      lines.push('')
    }
    return lines.join('\n')
  }, [mode, cbomSlice, assessmentTransitions, myProducts, activeSbom])

  return (
    <div className="space-y-6">
      <p className="text-sm text-muted-foreground">
        Use the linked sample inventory views to map an SBOM into a crypto-focused{' '}
        <InlineTooltip term="CBOM">CBOM</InlineTooltip> slice, inspect library posture, and review
        reported HSM levels and certificate associations.
      </p>

      <p className="text-xs text-muted-foreground">
        CMVP snapshot links cover FIPS 140-3 records only (FIPS 140-2 certificates moved to the
        Historical list on 21 September 2026). A missing link does not establish certificate absence
        or validity; check the original source for its standard, module and configuration scope.
      </p>

      <ToolStartBar
        loadSample={userSbom.trim() ? undefined : () => setMode('sbom')}
        seedFromAssessment={() => setMode('assessment')}
      />

      <div className="flex flex-wrap gap-2" role="group" aria-label="CBOM inventory view">
        {(
          [
            ...(hasAssessmentCrypto || mode === 'assessment'
              ? ([['assessment', 'From your assessment']] as const)
              : []),
            ['sbom', 'SBOM → CBOM'],
            ['libs', 'Library posture'],
            ['hsm', 'HSM inventory'],
            ['files', 'File artifacts'],
          ] as const
        ).map(([id, label]) => (
          <FacetPill key={id} label={label} pressed={mode === id} onToggle={() => setMode(id)} />
        ))}
      </div>

      {mode === 'assessment' && (
        <div className="space-y-3">
          <PreFilledBanner
            sources={[
              assessmentTransitions.length > 0 && 'your assessment',
              myProducts.length > 0 && 'your /migrate selection',
            ].filter((s): s is string => typeof s === 'string')}
            summary={
              ([
                assessmentTransitions.length > 0 &&
                  `${assessmentTransitions.length} algorithm${assessmentTransitions.length !== 1 ? 's' : ''} from your assessment`,
                myProducts.length > 0 &&
                  `${myProducts.length} product${myProducts.length !== 1 ? 's' : ''} from /migrate`,
              ]
                .filter(Boolean)
                .join(' + ') ||
                'No assessment algorithm or selected product records are available in this view') +
              '.'
            }
            onClear={() => setMode('libs')}
          />
          <div className="overflow-x-auto bg-muted/40 rounded-lg p-3 border border-border">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-muted/60 text-left">
                  <th className="p-2 font-bold">Classical algorithm</th>
                  <th className="p-2 font-bold">Function</th>
                  <th className="p-2 font-bold">PQC replacement</th>
                  <th className="p-2 font-bold">Deprecation</th>
                  <th className="p-2 font-bold">Standard</th>
                  <th className="p-2 font-bold">Region</th>
                </tr>
              </thead>
              <tbody>
                {assessmentTransitions.map((t) => (
                  <tr key={t.storedKey} className="border-t border-border align-top">
                    <td className="p-2">
                      <div className="font-bold text-foreground">{t.classical}</div>
                      {t.keySize && (
                        <div className="type-small text-muted-foreground">{t.keySize}</div>
                      )}
                    </td>
                    <td className="p-2 text-muted-foreground">{t.function}</td>
                    <td className="p-2 font-mono text-foreground">{t.pqc}</td>
                    <td className="p-2 text-muted-foreground">{t.deprecationDate || '—'}</td>
                    <td className="p-2">
                      {t.statusUrl ? (
                        <a
                          href={t.statusUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-primary hover:underline"
                        >
                          {t.status}
                        </a>
                      ) : (
                        <span className="text-muted-foreground">{t.status}</span>
                      )}
                    </td>
                    <td className="p-2 text-muted-foreground">{t.region}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="type-small text-muted-foreground italic mt-3">
              Source: NIST algorithm transitions catalog. Use this slice as the seed for your full
              CBOM — match each row to actual library / HSM owners on your team.
            </p>
          </div>
          {myProducts.length > 0 && (
            <div className="overflow-x-auto bg-muted/40 rounded-lg p-3 border border-border">
              <h3 className="type-block-title mb-2">
                Selected products from /migrate ({myProducts.length})
              </h3>
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-muted/60 text-left">
                    <th className="p-2 font-bold">Product</th>
                    <th className="p-2 font-bold">Category</th>
                    <th className="p-2 font-bold">Catalogue PQC support</th>
                    <th className="p-2 font-bold">Catalogue FIPS status</th>
                  </tr>
                </thead>
                <tbody>
                  {myProducts.map((p) => (
                    <tr key={p.softwareName} className="border-t border-border align-top">
                      <td className="p-2 font-bold text-foreground">{p.softwareName}</td>
                      <td className="p-2 text-muted-foreground">{p.categoryName || '—'}</td>
                      <td className="p-2 text-muted-foreground">{p.pqcSupport || '—'}</td>
                      <td className="p-2 text-muted-foreground">{p.fipsValidated || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {mode === 'sbom' && (
        <div className="space-y-4">
          <p className="text-xs text-muted-foreground">
            Teaching subset only: an object with a components array; each entry needs a name and may
            have a string version. This is not a full CycloneDX or SPDX parser. Blank text uses the
            selected bundled sample. Pasted text stays in this mounted module; saved reports do not
            restore pasted source after a reload.
          </p>
          <div>
            <div className="text-xs font-bold text-foreground block mb-2">Sample SBOM</div>
            <FilterDropdown
              items={SAMPLE_SBOMS.map((s) => ({ id: s.id, label: s.filename }))}
              selectedId={selectedSbom}
              onSelect={(id) => {
                setSelectedSbom(id)
                setUserSbom('')
              }}
              ariaLabel="Sample SBOM"
              size="sm"
            />
            <p className="type-small text-muted-foreground mt-2">
              {SAMPLE_SBOMS.find((s) => s.id === selectedSbom)?.description}
            </p>
            <label
              htmlFor="cmm-user-sbom"
              className="text-xs font-bold text-foreground block mt-3 mb-1"
            >
              Paste components-shaped JSON
            </label>
            <textarea
              id="cmm-user-sbom"
              value={userSbom}
              onChange={(e) => setUserSbom(e.target.value)}
              className="max-md:min-h-touch w-full h-24 bg-background border border-input rounded px-2 py-1 type-code font-mono text-foreground"
              placeholder="Paste an object with a components array to override the sample"
            />
          </div>

          <div className="border-t border-border pt-4">
            <div className="font-bold text-sm text-foreground mb-2">CBOM slice</div>
            {parsedSbom.valid && cbomSlice.length > 0 && (
              <p role="status" className="text-xs text-muted-foreground mb-2">
                {cbomSlice.length} mapped sample rows;{' '}
                {cbomSlice.filter((row) => !row.matched).length} without a catalogue match.
                Unmatched posture/status values are teaching fallbacks, not confirmed certification
                or availability findings.
              </p>
            )}
            {parsedSbom.valid && cbomSlice.length > 0 && (
              <StatTiles
                title="CBOM slice summary"
                className="mb-3"
                tiles={[
                  {
                    id: 'components',
                    label: 'Components mapped',
                    value: String(cbomSlice.length),
                    origin: { word: userSbom.trim() ? 'Yours' : 'Sample' },
                  },
                  {
                    id: 'unmatched',
                    label: 'Without a catalogue match',
                    value: String(cbomSlice.filter((row) => !row.matched).length),
                    origin: { word: 'Catalogue' },
                  },
                  {
                    id: 'past-eol',
                    label: 'Past end of life',
                    value: String(cbomSlice.filter((row) => isPastEol(row)).length),
                    origin: { word: 'Catalogue' },
                  },
                  {
                    id: 'fips-active',
                    label: 'FIPS active',
                    value: String(
                      cbomSlice.filter(
                        (row) => row.fipsStatus === 'active' || row.fipsStatus === 'active-pqc'
                      ).length
                    ),
                    origin: { word: 'Catalogue' },
                  },
                ]}
              />
            )}
            {!parsedSbom.valid ? (
              <p role="alert" className="text-xs text-status-error">
                {parsedSbom.issue} Save and export are unavailable for this draft. Any existing
                valid mapping or saved report is left unchanged; fix the draft or explicitly select
                a bundled sample.
              </p>
            ) : cbomSlice.length === 0 ? (
              <p role="status" className="text-xs text-muted-foreground italic">
                Supported empty components sample: no rows were supplied. This does not establish
                that an organization has no cryptographic dependencies.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="bg-muted/60 text-left">
                      <th className="p-2 font-bold">Library</th>
                      <th className="p-2 font-bold">Version</th>
                      <th className="p-2 font-bold">EoL</th>
                      <th className="p-2 font-bold">FIPS status</th>
                      <th className="p-2 font-bold">ESV (SP 800-90B)</th>
                      <th className="p-2 font-bold">PQC support</th>
                      <th className="p-2 font-bold">Posture</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cbomSlice.map((row, i) => (
                      <tr key={i} className="border-t border-border">
                        <td className="p-2 font-mono">{row.name}</td>
                        <td className="p-2">{row.version}</td>
                        <td className="p-2">
                          {isPastEol(row) ? (
                            <Chip family="category" word={eolLabel(row)} tone="critical" />
                          ) : (
                            <span className="text-muted-foreground">{eolLabel(row)}</span>
                          )}
                        </td>
                        <td className="p-2">
                          <Chip
                            family="category"
                            word={FIPS_LABEL[row.fipsStatus]}
                            tone={FIPS_TONE[row.fipsStatus]}
                          />
                        </td>
                        <td className="p-2">
                          <Chip
                            family="category"
                            word={ESV_LABEL[row.esvStatus]}
                            tone={ESV_TONE[row.esvStatus]}
                          />
                        </td>
                        <td className="p-2 text-muted-foreground">{row.pqcSupport}</td>
                        <td className="p-2">
                          <span className="inline-flex items-center gap-1.5">
                            <span
                              aria-hidden="true"
                              className={`inline-block w-3 h-3 rounded-full ${POSTURE_LIGHT[row.posture]}`}
                            />
                            <span className="capitalize">{row.posture}</span>
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {(mode === 'libs' || mode === 'hsm') && (
        <div className="rounded-md border border-status-warning/40 bg-status-warning/10 p-3 flex items-start gap-2">
          <FlaskConical size={14} className="text-status-warning shrink-0 mt-0.5" />
          <p className="text-xs text-foreground">
            <span className="font-semibold">Illustrative data for teaching.</span> Cert numbers,
            firmware revisions, and PQC support claims below are educational snapshots, not live{' '}
            <InlineTooltip term="CMVP">CMVP</InlineTooltip> records. Verify against the{' '}
            <a
              href="https://csrc.nist.gov/projects/cryptographic-module-validation-program"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary underline"
            >
              NIST CMVP database
            </a>{' '}
            and the vendor&apos;s product page before quoting.
          </p>
        </div>
      )}

      {mode === 'libs' && (
        <div className="overflow-x-auto bg-muted/40 rounded-lg p-3 border border-border">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-muted/60 text-left">
                <th className="p-2 font-bold">Library</th>
                <th className="p-2 font-bold">Version</th>
                <th className="p-2 font-bold">EoL</th>
                <th className="p-2 font-bold">Reported FIPS status</th>
                <th className="p-2 font-bold">ESV (SP 800-90B)</th>
                <th className="p-2 font-bold">PQC</th>
                <th className="p-2 font-bold">High CVEs (1y)</th>
                <th className="p-2 font-bold">Posture</th>
              </tr>
            </thead>
            <tbody>
              {CRYPTO_LIBRARIES.map((lib) => (
                <tr key={lib.id} className="border-t border-border align-top">
                  <td className="p-2">
                    <div className="font-bold text-foreground">{lib.name}</div>
                    <div className="type-small text-muted-foreground">{lib.vendor}</div>
                  </td>
                  <td className="p-2 font-mono">{lib.latestVersion}</td>
                  <td className="p-2 text-muted-foreground">{lib.eolDate ?? 'active'}</td>
                  <td className="p-2">
                    <Chip
                      family="category"
                      word={FIPS_LABEL[lib.fipsStatus]}
                      tone={FIPS_TONE[lib.fipsStatus]}
                    />
                    {lib.cmvpCertNumber && (
                      <div className="type-small text-muted-foreground mt-1 flex items-center gap-1 flex-wrap">
                        <span>{lib.cmvpCertNumber}</span>
                        <SampleDataBadge />
                        <LiveCmvpBadge
                          match={liveCmvp.matchById(lib.cmvpCertNumber, 'FIPS 140-3')}
                        />
                      </div>
                    )}
                  </td>
                  <td className="p-2">
                    <Chip
                      family="category"
                      word={ESV_LABEL[lib.esvStatus]}
                      tone={ESV_TONE[lib.esvStatus]}
                    />
                  </td>
                  <td className="p-2 text-muted-foreground max-w-[220px]">{lib.pqcSupport}</td>
                  <td className="p-2 text-center">{lib.openCveHigh}</td>
                  <td className="p-2">
                    <span className="inline-flex items-center gap-1.5">
                      <span
                        aria-hidden="true"
                        className={`inline-block w-3 h-3 rounded-full ${POSTURE_LIGHT[lib.posture]}`}
                      />
                      <span className="capitalize">{lib.posture}</span>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="type-small text-muted-foreground italic mt-3">
            Illustrative values for teaching purposes. Verify live against the NIST CMVP
            validated-modules list and vendor pages.
          </p>
        </div>
      )}

      {mode === 'hsm' && (
        <div className="overflow-x-auto bg-muted/40 rounded-lg p-3 border border-border">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-muted/60 text-left">
                <th className="p-2 font-bold">Vendor / Product</th>
                <th className="p-2 font-bold">Firmware</th>
                <th className="p-2 font-bold">Reported FIPS level</th>
                <th className="p-2 font-bold">ESV (SP 800-90B)</th>
                <th className="p-2 font-bold">Algorithm evidence and scope</th>
                <th className="p-2 font-bold">Platform binding</th>
                <th className="p-2 font-bold">Posture</th>
              </tr>
            </thead>
            <tbody>
              {HSM_VENDORS.map((h) => (
                <tr key={h.id} className="border-t border-border align-top">
                  <td className="p-2">
                    <div className="font-bold text-foreground">{h.product}</div>
                    <div className="type-small text-muted-foreground">{h.vendor}</div>
                  </td>
                  <td className="p-2 font-mono type-code">
                    <span>{h.firmwareRev}</span>{' '}
                    <SampleDataBadge tooltip="Firmware revision is an illustrative sample. Verify against the vendor's product page." />
                  </td>
                  <td className="p-2">
                    <Chip
                      family="category"
                      word={`L${h.fipsLevel} · ${FIPS_LABEL[h.fipsStatus]}`}
                      tone={FIPS_TONE[h.fipsStatus]}
                    />
                    {h.cmvpCertNumber && (
                      <div className="type-small text-muted-foreground mt-1 flex items-center gap-1 flex-wrap">
                        <span>{h.cmvpCertNumber}</span>
                        <SampleDataBadge />
                        <LiveCmvpBadge match={liveCmvp.matchById(h.cmvpCertNumber, 'FIPS 140-3')} />
                      </div>
                    )}
                  </td>
                  <td className="p-2">
                    <Chip
                      family="category"
                      word={ESV_LABEL[h.esvStatus]}
                      tone={ESV_TONE[h.esvStatus]}
                    />
                  </td>
                  <td className="p-2 text-muted-foreground max-w-[360px]">
                    <HsmCapabilityEvidence softwareName={h.catalogName} />
                  </td>
                  <td className="p-2 text-muted-foreground max-w-[180px]">{h.platformBinding}</td>
                  <td className="p-2">
                    <span className="inline-flex items-center gap-1.5">
                      <span
                        aria-hidden="true"
                        className={`inline-block w-3 h-3 rounded-full ${POSTURE_LIGHT[getHsmPqcPosture(h)]}`}
                      />
                      <span className="capitalize">{getHsmPqcPosture(h)}</span>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="type-small text-muted-foreground mt-3">
            Posture color shows PQC availability from the product catalog (green: available; yellow:
            partial, roadmap or unverified; red: none). The FIPS level and certificate column is
            separate: green does not mean the PQC algorithms are FIPS-validated.
          </p>
          <p className="type-small text-muted-foreground italic mt-3">
            CMVP certificates bind to a specific firmware revision and platform list. A firmware
            upgrade on an HSM may invalidate its current cert — subscribe to NIST CMVP change
            notices and include the query in the Assurance pillar&apos;s monthly monitor.
          </p>
        </div>
      )}

      {mode === 'files' && (
        <div className="overflow-x-auto bg-muted/40 rounded-lg p-3 border border-border">
          <p className="text-xs text-muted-foreground mb-3">
            Cryptographically protected files: signed binaries, encrypted data-at-rest, certificate
            files, key files, archive signatures. Covers the "Files" asset type — one of the nine
            asset types <InlineTooltip term="CSWP 39">NIST CSWP.39</InlineTooltip> identifies for a
            cryptographic asset inventory: application codes, libraries, software, hardware,
            firmware, user-generated content, communication protocols, enterprise services, and
            systems.
          </p>
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-muted/60 text-left">
                <th className="p-2 font-bold">Artifact</th>
                <th className="p-2 font-bold">Category</th>
                <th className="p-2 font-bold">Classical</th>
                <th className="p-2 font-bold">PQC target</th>
                <th className="p-2 font-bold">Posture</th>
              </tr>
            </thead>
            <tbody>
              {FILE_ARTIFACTS.map((f) => (
                <tr key={f.id} className="border-t border-border align-top">
                  <td className="p-2">
                    <div className="font-bold text-foreground">{f.label}</div>
                    <div className="type-small text-muted-foreground">{f.notes}</div>
                  </td>
                  <td className="p-2 text-muted-foreground">{f.category}</td>
                  <td className="p-2 font-mono text-foreground">{f.classical}</td>
                  <td className="p-2 font-mono text-foreground max-w-[260px]">{f.pqcTarget}</td>
                  <td className="p-2">
                    <span className="inline-flex items-center gap-1.5">
                      <span
                        aria-hidden="true"
                        className={`inline-block w-3 h-3 rounded-full ${POSTURE_LIGHT[f.posture]}`}
                      />
                      <span className="capitalize">{f.posture}</span>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="type-small text-muted-foreground italic mt-3">
            Illustrative defaults for teaching. Replace with the actual file artifacts in your
            environment before quoting.
          </p>
        </div>
      )}

      {/* Machine-readable CycloneDX 1.7 export & Assess handoff */}
      <div className="rounded-lg border border-border bg-muted/40 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1 flex-1 min-w-0">
          <p className="text-sm text-muted-foreground">
            The Download menu offers a schema-valid{' '}
            <span className="font-medium text-foreground">CycloneDX 1.7 (ECMA-424)</span> CBOM of
            the current view — a machine-readable sample artifact for Dependency-Track, scanners, or
            auditors (PQC and classical algorithms emit as <code>cryptographic-asset</code>{' '}
            components; align production schemas with CISA minimum CBOM elements due 19 March 2027
            under EO 14412).
          </p>
          {isUserScopedAssessMode ? (
            recognisedAssessAlgorithms.length > 0 && (
              <p className="type-small text-muted-foreground">
                Seeds{' '}
                <strong className="text-foreground">{recognisedAssessAlgorithms.length}</strong>{' '}
                recognized algorithm{recognisedAssessAlgorithms.length === 1 ? '' : 's'} into Risk
                Assessment Step 3 (Crypto in use).
                {assessmentStatus === 'complete' &&
                  ' Adding new algorithms reopens your completed assessment at Step 3 so scores recalculate.'}
              </p>
            )
          ) : (
            <p className="type-small text-muted-foreground">
              Switch to <strong className="text-foreground">SBOM → CBOM</strong> or{' '}
              <strong className="text-foreground">From your assessment</strong> to seed your scoped
              algorithms into Risk Assessment (reference catalog views are not seeded wholesale).
            </p>
          )}
        </div>
        <div className="shrink-0">
          {inRouter ? (
            <UseInAssessButton
              algorithms={recognisedAssessAlgorithms}
              algosByCategory={algosByCategory}
              disabled={
                !isUserScopedAssessMode ||
                (mode === 'sbom' && !parsedSbom.valid) ||
                recognisedAssessAlgorithms.length === 0
              }
            />
          ) : (
            <RoleButton
              emphasis="primary"
              dense
              disabled={
                !isUserScopedAssessMode ||
                (mode === 'sbom' && !parsedSbom.valid) ||
                recognisedAssessAlgorithms.length === 0
              }
              onClick={() =>
                seedCbomAlgorithmsIntoAssessment(recognisedAssessAlgorithms, algosByCategory)
              }
              data-testid="cbom-use-in-assess"
            >
              Use in Risk Assessment
              <ArrowRight size={13} aria-hidden="true" />
            </RoleButton>
          )}
        </div>
      </div>

      {/* Save to Command Center / export */}
      {(mode !== 'sbom' || parsedSbom.valid) && (
        <ExportableArtifact
          title="CBOM - Export"
          exportData={exportMarkdown}
          filename="crypto-bom"
          formats={['markdown', 'pdf', 'docx']}
          wideTable
          extraDownloads={[
            { id: 'cbom', label: DOWNLOAD_FORMAT_LABELS.cbom, onSelect: handleDownloadCycloneDx },
          ]}
          onExport={() => {
            if (mode === 'sbom' && !latestSbomValidity.current) return
            addExecutiveDocument({
              id: `crypto-cbom-${Date.now()}`,
              moduleId: 'crypto-mgmt-modernization',
              type: 'crypto-cbom',
              title: `CBOM — ${formatDateStamp(new Date())}`,
              data: exportMarkdown,
              inputs: {
                mode,
                selectedSbom,
                assessmentSeed:
                  mode === 'assessment' ? assessmentTransitions.map((t) => t.storedKey) : undefined,
                reportSummary,
              } satisfies SavedCbomInputs,
              createdAt: Date.now(),
            })
          }}
        >
          <p className="text-sm text-muted-foreground">
            Save the CBOM slice to your Command Center under the Assets zone, or export as markdown
            / PDF / DOCX.
          </p>
        </ExportableArtifact>
      )}
    </div>
  )
}
