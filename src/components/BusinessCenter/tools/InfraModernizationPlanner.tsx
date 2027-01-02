// SPDX-License-Identifier: AGPL-3.0-only
import { HSM_VENDORS } from '@/components/PKILearning/modules/HsmPqc/data/hsmVendorData'
import { InfrastructureLifetimeFields } from '../widgets/InfrastructureBlankInputs'
import { ToolStartBar } from '../widgets/ToolStartBar'
import { PreFilledBanner } from '../widgets/PreFilledBanner'
import { decisionModelToCsv } from '@/services/export/decisionModelCsv'
/**
 * Infrastructure Modernization Planner — Phase 6 (Infrastructure Modernization &
 * Performance) Command Center deliverable.
 *
 * The single P6 artifact that consolidates the framework's Phase 6 activities
 * (6.1–6.5): the PKI modernization plan (cert-lifetime targets, dual-stack CA,
 * Merkle Tree Certificate tracking), the HSM/KMS upgrade schedule (inventory,
 * firmware, hardware refresh, cloud KMS), the network compatibility report
 * (PQC-handshake protocol testing and middlebox readiness), and the capacity
 * plan (CPU, bandwidth, and certificate-storage impact).
 *
 * Emits a downloadable markdown artifact and saves it to the Command Center,
 * mirroring the other phase tools.
 */
import React, { useMemo, useState } from 'react'
import { Link, useInRouterContext } from 'react-router'
import { Server } from 'lucide-react'
import {
  AccordionGroup,
  EvidenceChip,
  StatTiles,
  SwitchField,
  useToolUrlParamOrLocal,
} from '@/components/grammar'
import { useToolStartFrame } from '@/components/BusinessCenter/lib/toolSeedContext'
import { Input } from '@/components/ui/input'
import { ExportableArtifact } from '@/components/PKILearning/common/executive/ExportableArtifact'
import { useModuleStore } from '@/store/useModuleStore'
import { useExecutiveModuleData } from '@/hooks/useExecutiveModuleData'
import { useSavedArtifactInputs } from '@/hooks/useSavedArtifactInputs'
import { formatDateStamp } from '@/lib/format'

export interface InfraModernizationState {
  sample?: boolean
  // PKI modernization
  rootCaYears: string
  intermediateCaYears: string
  endEntityDays: string
  dualStackCa: boolean
  trackingMtc: boolean
  // HSM / KMS
  hsmInventory: string
  firmwareUpgradeScheduled: boolean
  hardwareReplacementPlanned: boolean
  cloudKmsConfigured: boolean
  hsmReadyDate?: string
  pkiCutoverDate?: string
  // Network & middleboxes
  protocols: Record<ProtocolId, boolean>
  // Capacity plan
  cpuImpactPct: string
  bandwidthImpact: string
  certStorageMultiplier: string
}

/** Protocol topics selected for sample compatibility planning; no handshake is executed here. */
export const PROTOCOL_OPTIONS = [
  'TLS 1.3',
  'IKEv2/IPsec',
  'QUIC',
  'All production middleboxes',
] as const
export type ProtocolId = (typeof PROTOCOL_OPTIONS)[number]

const PROTOCOL_WIRE_BUDGETS: Record<ProtocolId, string> = {
  'TLS 1.3':
    'RFC 10024 X25519MLKEM768 adds 1,216-byte ClientHello and 1,120-byte ServerHello key shares (fits TCP IW10 ~14.6 KiB), whereas a 3-certificate ML-DSA-65 chain (~15.8 KiB of signatures + public keys) exceeds IW10 and motivates dual-stack CAs or Merkle Tree Certificates.',
  'IKEv2/IPsec':
    'RFC 9370 ML-KEM-768/1024 payloads exceed typical 1,500-byte UDP MTU; enable RFC 7383 IKEv2 fragmentation and RFC 9242 IKE_INTERMEDIATE and verify firewalls do not drop fragmented UDP 500/4500.',
  QUIC: 'RFC 9000 enforces a 1,200-byte minimum Initial datagram and a 3x anti-amplification limit before client address validation; X25519MLKEM768 spans 2 Initial packets and full ML-DSA chains require RETRY/NEW_TOKEN validation.',
  'All production middleboxes':
    'Inspect TLS-terminating WAFs, IDS/IPS deep-packet inspectors, and enterprise proxies for fixed 2-4 KiB ClientHello buffer caps and unknown TLS named-group intolerance (0x11EC).',
}

function formatPctDisplay(raw: string): string {
  const trimmed = raw.trim()
  if (!trimmed) return '_(TBD)_'
  return trimmed.endsWith('%') ? trimmed : `${trimmed}%`
}

function formatMultiplierDisplay(raw: string): string {
  const trimmed = raw.trim()
  if (!trimmed) return '_(TBD)_'
  return /[x×]$/i.test(trimmed) ? trimmed.replace(/x$/i, '×') : `${trimmed}×`
}

const yesNo = (on: boolean): string => (on ? 'Yes' : 'No')

/** Read a whole value or ascending range with its optional unit. */
export function parseUpperNumber(s: string, unit?: 'percent' | 'factor'): number | null {
  const match = s
    .trim()
    .match(/^([+]?[0-9]+(?:\.[0-9]+)?)(?:\s*[-–]\s*([0-9]+(?:\.[0-9]+)?))?\s*([%x×])?$/i)
  if (!match) return null
  const [, first, last, suffix] = match
  if ((unit === 'percent' && suffix && suffix !== '%') || (unit === 'factor' && suffix === '%')) {
    return null
  }
  const lower = Number(first)
  const upper = Number(last ?? first)
  return Number.isFinite(upper) && lower <= upper ? upper : null
}

function scheduleFit(state: InfraModernizationState): string {
  const ready = state.hsmReadyDate ?? ''
  const cutover = state.pkiCutoverDate ?? ''
  if (!ready || !cutover) return 'Enter the HSM readiness and PKI cutover dates.'
  for (const value of [ready, cutover]) {
    const date = new Date(value)
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
      !Number.isFinite(date.getTime()) ||
      date.toISOString().slice(0, 10) !== value
    ) {
      return 'Enter valid calendar dates for the HSM and PKI milestones.'
    }
  }
  if (cutover < ready) return 'Schedule conflict. The PKI cutover precedes its HSM readiness date.'
  if (cutover === ready) return 'Same-day milestones. Record the prerequisite check before cutover.'
  return 'The planned HSM readiness date precedes the PKI cutover.'
}

/**
 * Derive capacity-readiness flags from the parsed inputs — the tool's "capacity
 * plan" should analyse the numbers, not just echo them. Thresholds: CPU impact
 * ≥ 20% needs headroom verification; a cert-storage multiplier ≥ 2 needs
 * provisioning ahead of cutover.
 */
export function capacityFlags(cpuImpactPct: string, certStorageMultiplier: string): string[] {
  const out: string[] = []
  const cpu = parseUpperNumber(cpuImpactPct, 'percent')
  if (cpu === null && cpuImpactPct.trim()) {
    out.push('CPU impact is unassessed. Enter one percentage or an ascending range.')
  }
  if (cpu !== null && cpu >= 20) {
    out.push(
      `High CPU impact (up to ${cpu}%) - verify compute headroom or plan to scale out before PQC cutover.`
    )
  }
  const mult = parseUpperNumber(certStorageMultiplier, 'factor')
  if (mult === null && certStorageMultiplier.trim()) {
    out.push('Certificate storage is unassessed. Enter one multiplier or an ascending range.')
  }
  if (mult !== null && mult >= 2) {
    out.push(
      `Certificate stores grow ~${mult}x - provision additional cert-store capacity before cutover.`
    )
  }
  return out
}

export function buildMarkdown(s: InfraModernizationState): string {
  const lines: string[] = []
  lines.push('# Infrastructure Modernization Plan')
  lines.push('')
  lines.push(
    '*Phase 6 — Infrastructure Modernization & Performance. Consolidates activities 6.1–6.5: ' +
      'PKI modernization, HSM/KMS upgrade schedule, network compatibility, and capacity planning.*'
  )
  lines.push('')

  if (s.sample) lines.push('Sample data', '')
  lines.push('## PKI Modernization')
  lines.push('')
  lines.push('| Certificate tier | Lifetime target |')
  lines.push('|---|---|')
  lines.push(`| Root CA | ${s.rootCaYears.trim() || '_(TBD)_'} years |`)
  lines.push(`| Intermediate CA | ${s.intermediateCaYears.trim() || '_(TBD)_'} years |`)
  lines.push(`| End-entity | ${s.endEntityDays.trim() || '_(TBD)_'} days |`)
  lines.push('')
  lines.push(`- **Dual-stack CA deployed:** ${yesNo(s.dualStackCa)}`)
  lines.push(`- **Tracking Merkle Tree Certificates (MTC) for web PKI:** ${yesNo(s.trackingMtc)}`)
  lines.push('')

  lines.push('## HSM & KMS Upgrade Schedule')
  lines.push('')
  lines.push(
    `- **HSMs inventoried (model/firmware/PQC status):** ${s.hsmInventory.trim() || '_(not yet inventoried)_'}`
  )
  lines.push(`- **Firmware upgrade scheduled:** ${yesNo(s.firmwareUpgradeScheduled)}`)
  lines.push(`- **Hardware replacement planned (2–4 yr):** ${yesNo(s.hardwareReplacementPlanned)}`)
  lines.push(`- **Cloud KMS configured for PQC:** ${yesNo(s.cloudKmsConfigured)}`)
  lines.push(`- **Planned HSM readiness:** ${s.hsmReadyDate || '_(TBD)_'}`)
  lines.push(`- **Planned PKI cutover:** ${s.pkiCutoverDate || '_(TBD)_'}`)
  lines.push(`- **Dependency check:** ${scheduleFit(s)}`)
  lines.push('')

  lines.push('## Network Compatibility Planning')
  lines.push('')
  lines.push(
    'Selected planning topics only, including any defaults. This tool executes no handshakes or middlebox checks; protocol compatibility is not assessed. Use production tools to test the exact client/server versions and network path, and inspect negotiated parameters and failures.'
  )
  lines.push('')
  const selected = PROTOCOL_OPTIONS.filter((id) => s.protocols[id])
  if (selected.length === 0) {
    lines.push('_No protocol topics selected._')
  } else {
    lines.push('Selected protocol planning topics:')
    lines.push('')
    for (const id of selected) {
      lines.push(`- ${id}`)
    }
  }
  lines.push('')

  lines.push('## Capacity Plan')
  lines.push('')
  lines.push(`- **Estimated CPU impact:** ${formatPctDisplay(s.cpuImpactPct)}`)
  lines.push(`- **Bandwidth impact:** ${s.bandwidthImpact.trim() || '_(TBD)_'}`)
  lines.push(
    `- **Certificate-storage multiplier:** ${formatMultiplierDisplay(s.certStorageMultiplier)}`
  )
  if (selected.length > 0) {
    lines.push('')
    lines.push('**Protocol wire-size reference budgets:**')
    for (const id of selected) {
      lines.push(`- **${id}:** ${PROTOCOL_WIRE_BUDGETS[id]}`)
    }
  }
  const flags = capacityFlags(s.cpuImpactPct, s.certStorageMultiplier)
  if (flags.length > 0) {
    lines.push('')
    lines.push('**Capacity readiness flags:**')
    for (const f of flags) lines.push(`- ⚠ ${f}`)
  }
  lines.push('')

  lines.push('---')
  lines.push('')
  lines.push(
    '*Aligned to the Applied Quantum Phase 6 — Infrastructure Modernization & Performance ' +
      '(activities 6.1–6.5).*'
  )
  lines.push(
    '*PKI modernization and network/protocol compatibility both grounded in NIST CSWP 39 §3.2.1 ' +
      '(Preserving Protocol Interoperability — long-lived CA certificates hinder algorithm ' +
      'transitions). https://doi.org/10.6028/NIST.CSWP.39-upd1*'
  )
  return lines.join('\n')
}

/**
 * Thales Luna is the fleet vendor for this demo org. Derived from `HSM_VENDORS`
 * (itself catalog-derived, see that module's header) rather than re-typed here,
 * so a firmware/support update in the single source of truth doesn't leave this
 * sample input stating a stale fact.
 */
const THALES_LUNA_VENDOR = HSM_VENDORS.find((v) => v.id === 'thales-luna')
const thalesLunaInventoryLine = (): string => {
  const v = THALES_LUNA_VENDOR
  if (!v) return 'Thales Luna Network HSM 7; 4 units across 2 data centers'
  return `${v.product} — the capability record lists ${v.supportedPQCAlgorithms.join(', ')} as available in firmware 7.9.0 or newer; 4 units across 2 data centers`
}

export function infraModernizationPlanState(sector: string): InfraModernizationState {
  return {
    rootCaYears: '10',
    intermediateCaYears: '5',
    endEntityDays: '90',
    dualStackCa: true,
    trackingMtc: sector === 'telecom' || sector === 'financial',
    hsmInventory: thalesLunaInventoryLine(),
    firmwareUpgradeScheduled: true,
    hardwareReplacementPlanned: false,
    cloudKmsConfigured: sector !== 'government',
    hsmReadyDate: '2027-06-30',
    pkiCutoverDate: '2027-09-30',
    protocols: Object.fromEntries(PROTOCOL_OPTIONS.map((p) => [p, p !== 'QUIC'])) as Record<
      (typeof PROTOCOL_OPTIONS)[number],
      boolean
    >,
    cpuImpactPct: '15',
    bandwidthImpact: 'Negligible (<2%) for TLS; +5-10% for IPsec under load',
    certStorageMultiplier: '2.5',
  }
}

function initialInfrastructureState(): InfraModernizationState {
  return {
    rootCaYears: '10',
    intermediateCaYears: '5',
    endEntityDays: '90',
    dualStackCa: false,
    trackingMtc: false,
    hsmInventory: '',
    firmwareUpgradeScheduled: false,
    hardwareReplacementPlanned: false,
    cloudKmsConfigured: false,
    hsmReadyDate: '',
    pkiCutoverDate: '',
    protocols: {
      'TLS 1.3': true,
      'IKEv2/IPsec': false,
      QUIC: false,
      'All production middleboxes': false,
    },
    cpuImpactPct: '',
    bandwidthImpact: '',
    certStorageMultiplier: '',
  }
}

export const InfraModernizationPlanner: React.FC<{
  hideHeader?: boolean
  initialModelInput?: string
  initialChoices?: Record<string, string>
}> = ({ hideHeader = false, initialModelInput, initialChoices }) => {
  const inRouter = useInRouterContext()
  const { myProducts } = useExecutiveModuleData()
  const addExecutiveDocument = useModuleStore((s) => s.addExecutiveDocument)
  const storedInputs = useSavedArtifactInputs<InfraModernizationState>('infra-modernization-plan')
  const savedInputs = initialModelInput === undefined && !initialChoices ? storedInputs : undefined
  // Restore the user's last-saved plan so it round-trips across visits.
  const [state, setState] = useState<InfraModernizationState>(() => {
    const base = initialInfrastructureState()
    if (initialChoices) {
      return {
        ...base,
        rootCaYears: initialChoices.rootCaYears ?? '',
        intermediateCaYears: initialChoices.intermediateCaYears ?? '',
        endEntityDays: initialChoices.endEntityDays ?? '',
        protocols: { ...base.protocols, 'TLS 1.3': false },
      }
    }
    if (initialModelInput) return { ...base, hsmInventory: initialModelInput }
    if (savedInputs) {
      return { ...base, ...savedInputs, protocols: { ...base.protocols, ...savedInputs.protocols } }
    }
    return base
  })

  const set = <K extends keyof InfraModernizationState>(
    key: K,
    value: InfraModernizationState[K]
  ) => setState((prev) => ({ ...prev, [key]: value }))

  const toggleProtocol = (id: ProtocolId) =>
    setState((prev) => ({
      ...prev,
      protocols: { ...prev.protocols, [id]: !prev.protocols[id] },
    }))

  const exportMarkdown = useMemo(() => buildMarkdown(state), [state])

  const capacityNotes = useMemo(
    () => capacityFlags(state.cpuImpactPct, state.certStorageMultiplier),
    [state.cpuImpactPct, state.certStorageMultiplier]
  )

  const protocolCount = PROTOCOL_OPTIONS.filter((id) => state.protocols[id]).length
  const switches = [
    state.dualStackCa,
    state.trackingMtc,
    state.firmwareUpgradeScheduled,
    state.hardwareReplacementPlanned,
    state.cloudKmsConfigured,
  ]
  const plannable = switches.length
  const planned = switches.filter(Boolean).length
  // The open group is ?group= inside the Business tool frame, and kept in the part elsewhere.
  const routed = useToolStartFrame()
  const [urlGroup, setUrlGroup] = useToolUrlParamOrLocal('group', undefined, routed)

  return (
    <div className="space-y-4">
      <ToolStartBar
        loadSample={() => setState({ ...infraModernizationPlanState('general'), sample: true })}
        seedFromAssessment={
          myProducts.length > 0
            ? () => {
                const hsmOrPki = myProducts.filter((p) =>
                  /hsm|kms|pki|certificate|key/i.test(
                    `${p.categoryName ?? ''} ${p.infrastructureLayer ?? ''} ${p.softwareName}`
                  )
                )
                const source = hsmOrPki.length > 0 ? hsmOrPki : myProducts.slice(0, 4)
                setState((prev) => ({
                  ...prev,
                  sample: false,
                  hsmInventory: source
                    .map(
                      (p) =>
                        `${p.softwareName} (PQC: ${p.pqcSupport || 'unverified'}, FIPS: ${p.fipsValidated || 'unverified'})`
                    )
                    .join('; '),
                }))
              }
            : undefined
        }
      />
      {state.sample && (
        <PreFilledBanner
          summary="Sample data"
          onClear={() => setState(initialInfrastructureState())}
        />
      )}

      <header className="flex items-start gap-3">
        <Server size={24} className={hideHeader ? 'hidden' : 'text-primary shrink-0 mt-0.5'} />
        <div>
          <h2 className={hideHeader ? 'sr-only' : 'type-section-title'}>
            Infrastructure Modernization Planner
          </h2>
          <p className={hideHeader ? 'hidden' : 'text-sm text-muted-foreground'}>
            Phase 6 — Infrastructure Modernization &amp; Performance. Consolidate the PKI
            modernization plan, HSM/KMS upgrade schedule, network compatibility report, and capacity
            plan into one deliverable (activities 6.1–6.5).
          </p>
        </div>
      </header>

      <StatTiles
        title="Progress"
        tiles={[
          {
            id: 'switches',
            label: 'Items planned',
            value: `${planned} of ${plannable}`,
            origin: { word: state.sample ? 'Sample' : 'Yours' },
          },
          {
            id: 'protocols',
            label: 'Protocol topics',
            value: `${protocolCount} of ${PROTOCOL_OPTIONS.length}`,
            origin: { word: state.sample ? 'Sample' : 'Yours' },
          },
          {
            id: 'dates',
            label: 'Dates recorded',
            value: `${[state.hsmReadyDate, state.pkiCutoverDate].filter((d) => (d ?? '').trim()).length} of 2`,
            origin: { word: state.sample ? 'Sample' : 'Yours' },
          },
          {
            id: 'unknown',
            label: 'Not yet decided',
            value: String(plannable - planned + (PROTOCOL_OPTIONS.length - protocolCount)),
            origin: { word: state.sample ? 'Sample' : 'Yours' },
          },
        ]}
      />
      <AccordionGroup
        title="Planning groups"
        hideTitle
        openId={urlGroup ?? 'pki'}
        onOpenChange={(id) => setUrlGroup(id === 'pki' ? null : id)}
        items={[
          {
            id: 'pki',
            title: 'PKI Modernization',
            content: (
              <div className="space-y-3 pt-2">
                <p className="type-small text-muted-foreground rounded-md border border-border bg-muted/30 p-2">
                  <span className="font-semibold text-foreground">Why these defaults:</span> the
                  framework&apos;s PKI modernization guidance (activity 6.1) recommends shortening
                  root CA lifetimes from 20+ years to 10 years, intermediate CAs to 5 years, and
                  end-entity certificates to 90 days or shorter (public TLS already stepped down to
                  200 days in March 2026 and moves to 100 days in March 2027 and 47 days in 2029
                  under CA/B Forum SC-081v3) — this limits Trust-Now-Forge-Later exposure on
                  long-lived signing keys and builds the certificate-rotation discipline needed
                  before dual-stack/PQC certificates arrive (NIST CSWP 39 §3.2.1 — Preserving
                  Protocol Interoperability).
                </p>
                <InfrastructureLifetimeFields values={state} onChange={set} />
                <div
                  className="flex flex-wrap gap-2"
                  role="group"
                  aria-label="PKI modernization options"
                >
                  <div className="flex items-center gap-2">
                    <SwitchField
                      id="infra-dual-stack"
                      label="Dual-stack CA deployed"
                      checked={state.dualStackCa}
                      onChange={() => set('dualStackCa', !state.dualStackCa)}
                    />
                    <EvidenceChip word={state.dualStackCa ? 'Planned' : 'Unknown'} />
                  </div>
                  <div className="flex items-center gap-2">
                    <SwitchField
                      id="infra-mtc"
                      label="Tracking Merkle Tree Certificates (MTC) for web PKI"
                      checked={state.trackingMtc}
                      onChange={() => set('trackingMtc', !state.trackingMtc)}
                    />
                    <EvidenceChip word={state.trackingMtc ? 'Planned' : 'Unknown'} />
                  </div>
                </div>
              </div>
            ),
          },
          {
            id: 'hsm',
            title: 'HSM & KMS Upgrade Schedule',
            content: (
              <div className="space-y-3 pt-2">
                <p className="text-xs text-muted-foreground">
                  In this planning check, the CA depends on the upgraded HSM. Enter the target dates
                  and compare the sequence. A date records a plan; verify access to the required
                  mechanism and active FIPS 140-3 module validation in staging (FIPS 140-2
                  certificates moved to the Historical list in September 2026).
                </p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label htmlFor="infra-hsm-ready-date" className="block text-xs font-medium">
                    Planned HSM readiness date
                    <Input
                      id="infra-hsm-ready-date"
                      type="date"
                      className="mt-1"
                      value={state.hsmReadyDate ?? ''}
                      onChange={(event) => set('hsmReadyDate', event.target.value)}
                    />
                  </label>
                  <label htmlFor="infra-pki-cutover-date" className="block text-xs font-medium">
                    Planned PKI cutover date
                    <Input
                      id="infra-pki-cutover-date"
                      type="date"
                      className="mt-1"
                      value={state.pkiCutoverDate ?? ''}
                      onChange={(event) => set('pkiCutoverDate', event.target.value)}
                    />
                  </label>
                </div>
                <p
                  role="status"
                  aria-label="Infrastructure schedule result"
                  className="text-sm font-semibold"
                >
                  {scheduleFit(state)}
                </p>
                <div className="block">
                  <label
                    htmlFor="infra-hsm-inventory"
                    className="text-xs font-medium text-muted-foreground"
                  >
                    HSMs inventoried (model/firmware/PQC status)
                  </label>
                  <Input
                    id="infra-hsm-inventory"
                    className="mt-1"
                    value={state.hsmInventory}
                    onChange={(e) => set('hsmInventory', e.target.value)}
                    placeholder="Fictional example: Northstar HSM-10, fw 3.2, signing evidence pending"
                  />
                  <p className="mt-1 type-small text-muted-foreground">
                    Record the installed model, firmware, intended signing operation and the
                    compatibility evidence that must be complete before the CA uses the HSM.
                  </p>
                </div>
                <div
                  className="flex flex-wrap gap-2"
                  role="group"
                  aria-label="HSM and KMS upgrade actions"
                >
                  <div className="flex items-center gap-2">
                    <SwitchField
                      id="infra-firmware"
                      label="Firmware upgrade scheduled"
                      checked={state.firmwareUpgradeScheduled}
                      onChange={() =>
                        set('firmwareUpgradeScheduled', !state.firmwareUpgradeScheduled)
                      }
                    />
                    <EvidenceChip word={state.firmwareUpgradeScheduled ? 'Planned' : 'Unknown'} />
                  </div>
                  <div className="flex items-center gap-2">
                    <SwitchField
                      id="infra-hardware"
                      label="Hardware replacement planned (2–4 yr)"
                      checked={state.hardwareReplacementPlanned}
                      onChange={() =>
                        set('hardwareReplacementPlanned', !state.hardwareReplacementPlanned)
                      }
                    />
                    <EvidenceChip word={state.hardwareReplacementPlanned ? 'Planned' : 'Unknown'} />
                  </div>
                  <div className="flex items-center gap-2">
                    <SwitchField
                      id="infra-cloud-kms"
                      label="Cloud KMS configured for PQC"
                      checked={state.cloudKmsConfigured}
                      onChange={() => set('cloudKmsConfigured', !state.cloudKmsConfigured)}
                    />
                    <EvidenceChip word={state.cloudKmsConfigured ? 'Planned' : 'Unknown'} />
                  </div>
                </div>
              </div>
            ),
          },
          {
            id: 'network',
            title: `Network & Middleboxes · ${protocolCount} protocol${protocolCount === 1 ? '' : 's'} selected`,
            content: (
              <div className="space-y-3 pt-2">
                <p className="text-xs text-muted-foreground">
                  Select topics for sample compatibility planning; TLS 1.3 is preselected as an
                  example. No handshake or middlebox test runs here. With your production tools,
                  test the exact client/server versions and network path; inspect negotiated
                  parameters and failure cases. Protocol compatibility remains unassessed.
                </p>
                <div
                  className="flex flex-wrap gap-2"
                  role="group"
                  aria-label="Network compatibility protocol planning topics"
                >
                  {PROTOCOL_OPTIONS.map((id) => (
                    <div key={id} className="flex items-center gap-2">
                      <SwitchField
                        id={`infra-protocol-${id}`}
                        label={id}
                        checked={state.protocols[id]}
                        onChange={() => toggleProtocol(id)}
                      />
                      <EvidenceChip word={state.protocols[id] ? 'Planned' : 'Unknown'} />
                    </div>
                  ))}
                </div>
                {protocolCount > 0 && (
                  <div className="rounded-md border border-border bg-muted/30 p-2.5 space-y-1.5">
                    <p className="text-xs font-semibold text-foreground">
                      Wire-size &amp; packet-budget reference for selected protocols
                    </p>
                    <ul className="list-disc pl-4 space-y-1">
                      {PROTOCOL_OPTIONS.filter((id) => state.protocols[id]).map((id) => (
                        <li key={id} className="type-small text-muted-foreground">
                          <strong className="text-foreground">{id}:</strong>{' '}
                          {PROTOCOL_WIRE_BUDGETS[id]}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ),
          },
          {
            id: 'capacity',
            title: 'Capacity Plan',
            content: (
              <div className="space-y-3 pt-2">
                <p className="type-small text-muted-foreground rounded-md border border-border bg-muted/30 p-2">
                  The worksheet flags a stated CPU impact of at least 20% and a storage multiplier
                  of at least 2× for further review. Use a value or an ascending range per field.
                  Measure capacity limits for the target workload and equipment; explore HSM key
                  sizing and PKI certificate chains in the{' '}
                  {inRouter ? (
                    <Link to="/learn/hsm-pqc" className="text-primary underline">
                      HSM &amp; PQC
                    </Link>
                  ) : (
                    <a href="/learn/hsm-pqc" className="text-primary underline">
                      HSM &amp; PQC
                    </a>
                  )}{' '}
                  and{' '}
                  {inRouter ? (
                    <Link to="/learn/pki-workshop" className="text-primary underline">
                      PKI Workshop
                    </Link>
                  ) : (
                    <a href="/learn/pki-workshop" className="text-primary underline">
                      PKI Workshop
                    </a>
                  )}{' '}
                  modules.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="block">
                    <label
                      htmlFor="infra-cpu-impact"
                      className="text-xs font-medium text-muted-foreground"
                    >
                      Estimated CPU impact (%)
                    </label>
                    <Input
                      id="infra-cpu-impact"
                      className="mt-1"
                      value={state.cpuImpactPct}
                      onChange={(e) => set('cpuImpactPct', e.target.value)}
                      placeholder="e.g. 5–15"
                    />
                  </div>
                  <div className="block">
                    <label
                      htmlFor="infra-bandwidth-impact"
                      className="text-xs font-medium text-muted-foreground"
                    >
                      Bandwidth impact
                    </label>
                    <Input
                      id="infra-bandwidth-impact"
                      className="mt-1"
                      value={state.bandwidthImpact}
                      onChange={(e) => set('bandwidthImpact', e.target.value)}
                      placeholder="e.g. +1–2 KB per handshake"
                    />
                  </div>
                  <div className="block">
                    <label
                      htmlFor="infra-cert-storage"
                      className="text-xs font-medium text-muted-foreground"
                    >
                      Cert-storage multiplier (×)
                    </label>
                    <Input
                      id="infra-cert-storage"
                      className="mt-1"
                      inputMode="numeric"
                      value={state.certStorageMultiplier}
                      onChange={(e) => set('certStorageMultiplier', e.target.value)}
                      placeholder="e.g. 3"
                    />
                  </div>
                </div>
                {capacityNotes.length > 0 && (
                  <div className="rounded-md border border-status-warning/30 bg-status-warning/5 p-2 space-y-1">
                    <p className="text-xs font-semibold text-status-warning">Capacity readiness</p>
                    <ul className="list-disc pl-4 space-y-0.5">
                      {capacityNotes.map((f) => (
                        <li key={f} className="type-small text-muted-foreground">
                          {f}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ),
          },
        ]}
      />

      <ExportableArtifact
        title="Infrastructure Modernization Plan — Export"
        exportData={exportMarkdown}
        filename="infra-modernization-plan"
        formats={['markdown', 'pdf', 'docx', 'csv']}
        csvData={decisionModelToCsv({
          inputs: state,
          result: { capacityNotes, dependency: scheduleFit(state) },
          decisionBrief: exportMarkdown,
        })}
        onExport={() => {
          addExecutiveDocument({
            id: `infra-modernization-plan-${Date.now()}`,
            moduleId: 'network-security-pqc',
            type: 'infra-modernization-plan',
            title: `Infrastructure Modernization Plan — ${formatDateStamp(new Date())}`,
            data: exportMarkdown,
            inputs: state,
            createdAt: Date.now(),
          })
        }}
      >
        <p className="text-sm text-muted-foreground">
          Save this plan to your Command Center, or export as Markdown, PDF, Word or CSV. This is
          the single Phase-6 deliverable consolidating PKI modernization, the HSM/KMS upgrade
          schedule, network compatibility, and the capacity plan.
        </p>
      </ExportableArtifact>
    </div>
  )
}

export default InfraModernizationPlanner
