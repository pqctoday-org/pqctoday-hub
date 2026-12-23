// SPDX-License-Identifier: AGPL-3.0-only
import React, { useMemo, useState } from 'react'
import { FileSignature, AlertTriangle, CheckCircle2, FlaskConical } from 'lucide-react'
import { FilterDropdown } from '@/components/common/FilterDropdown'
import { KatValidationPanel } from '@/components/shared/KatValidationPanel'
import type { KatTestSpec } from '@/utils/katRunner'
import { CompleteStepAction } from '../../../common/CompleteStepAction'
import {
  SIGNING_SCHEMES,
  DEFAULT_SIGNING_PLAN,
  planSigning,
  type SchemeId,
  type SigningPlanInputs,
  type SigningUse,
} from '../data/signingLabData'

interface FirmwareSigningLabProps {
  onComplete: () => void
  initial?: Partial<SigningPlanInputs>
}

/** Fixed verifier samples: ML-DSA reference signatures and RFC 8554 HSS/LMS.
 *  The selected signing plan remains a byte/capacity model, not a signing run. */
export const OT_SIGNING_KAT_SPECS: KatTestSpec[] = [
  {
    id: 'ot-fw-mldsa87-sigver',
    useCase: 'Firmware / project signature verification (ML-DSA-87)',
    standard: 'FIPS 204 ML-DSA · NIST reference signature',
    referenceUrl: 'https://csrc.nist.gov/pubs/fips/204/final',
    libraryRefId: 'FIPS 204',
    kind: { type: 'mldsa-sigver', variant: 87 },
  },
  {
    id: 'ot-fw-mldsa65-sigver',
    useCase: 'Firmware / project signature verification (ML-DSA-65)',
    standard: 'FIPS 204 ML-DSA · NIST reference signature',
    referenceUrl: 'https://csrc.nist.gov/pubs/fips/204/final',
    libraryRefId: 'FIPS 204',
    kind: { type: 'mldsa-sigver', variant: 65 },
  },
  {
    id: 'ot-fw-hss-tc1',
    useCase: 'HSS/LMS firmware verifier, RFC 8554 Test Case 1',
    standard: 'IETF RFC 8554 Appendix F',
    referenceUrl: 'https://www.rfc-editor.org/rfc/rfc8554#appendix-F',
    libraryRefId: 'RFC 8554',
    kind: { type: 'lms-sigver', testCase: 1 },
  },
]

const USE_OPTIONS: { id: SigningUse; label: string }[] = [
  { id: 'firmware', label: 'Vendor firmware releases (few, central)' },
  { id: 'project', label: 'PLC project / logic downloads (many, at workstations)' },
]

function fmtYears(y: number): string {
  if (!Number.isFinite(y)) return 'never (stateless)'
  return y >= 1000 ? `${Math.round(y).toLocaleString()} years` : `${y} years`
}

export const FirmwareSigningLab: React.FC<FirmwareSigningLabProps> = ({ onComplete, initial }) => {
  const [inputs, setInputs] = useState<SigningPlanInputs>({ ...DEFAULT_SIGNING_PLAN, ...initial })
  const result = useMemo(() => planSigning(inputs), [inputs])
  const stateful = SIGNING_SCHEMES.find((s) => s.id === inputs.scheme)?.stateful ?? true
  const set = <K extends keyof SigningPlanInputs>(k: K, v: SigningPlanInputs[K]) =>
    setInputs((p) => ({ ...p, [k]: v }))

  return (
    <div className="space-y-6">
      <p className="text-sm text-muted-foreground">
        A PLC or IED trusts whatever its bootloader&rsquo;s public key verifies. Pick a PQC
        signature scheme for firmware or for engineering-workstation project signing and see what it
        costs in bytes and — for the stateful hash-based schemes — how long one key lasts and what
        managing its state means in an OT setting.
      </p>

      <div className="rounded-2xl border border-border bg-card p-4">
        <div className="flex items-center gap-2 mb-4">
          <FileSignature size={16} className="text-primary" />
          <h3 className="type-block-title">Signing plan</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <span className="block text-xs text-muted-foreground mb-1">Scheme</span>
            <FilterDropdown
              noContainer
              selectedId={inputs.scheme}
              onSelect={(id) => set('scheme', id as SchemeId)}
              items={SIGNING_SCHEMES.map((s) => ({ id: s.id, label: s.label }))}
            />
          </div>
          <div>
            <span className="block text-xs text-muted-foreground mb-1">What is being signed</span>
            <FilterDropdown
              noContainer
              selectedId={inputs.use}
              onSelect={(id) => set('use', id as SigningUse)}
              items={USE_OPTIONS}
            />
          </div>
          <label className="block">
            <span className="text-xs text-muted-foreground block mb-1">
              Signatures per year: {inputs.signaturesPerYear.toLocaleString()}
            </span>
            <input
              type="range"
              min={10}
              max={20000}
              step={10}
              value={inputs.signaturesPerYear}
              onChange={(e) => set('signaturesPerYear', Number(e.target.value))}
              className="w-full accent-primary max-md:min-h-touch"
            />
          </label>
          <label className="block">
            <span className="text-xs text-muted-foreground block mb-1">
              Signing HSMs: {inputs.statePartitions}
            </span>
            <input
              type="range"
              min={1}
              max={8}
              step={1}
              value={inputs.statePartitions}
              disabled={!stateful}
              onChange={(e) => set('statePartitions', Number(e.target.value))}
              className="w-full accent-primary max-md:min-h-touch"
            />
          </label>
          <label className="block sm:col-span-2">
            <span className="text-xs text-muted-foreground block mb-1">
              Years the key must keep signing: {inputs.serviceYears}
            </span>
            <input
              type="range"
              min={5}
              max={40}
              step={1}
              value={inputs.serviceYears}
              onChange={(e) => set('serviceYears', Number(e.target.value))}
              className="w-full accent-primary max-md:min-h-touch"
            />
          </label>
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card p-4 space-y-3">
        <div className="flex items-center gap-2 flex-wrap">
          <h3 className="type-block-title">{result.scheme.label}</h3>
          <span className="type-small rounded px-1.5 py-0.5 border bg-muted text-muted-foreground border-border">
            {result.scheme.validation === 'acvp-kat'
              ? 'ML-DSA reference signature checks available below'
              : result.scheme.validation === 'rfc8554-kat'
                ? 'RFC 8554 HSS/LMS verifier sample available below; sizes per RFC 8554'
                : 'Size/capacity model only — no XMSS signature check is available'}
          </span>
          {result.scheme.cnsa2 !== 'not-cnsa' && (
            <span className="type-small rounded px-1.5 py-0.5 bg-primary/10 text-primary">
              {result.scheme.cnsa2 === 'firmware-signing'
                ? 'CNSA 2.0 software/firmware signing (SP 800-208)'
                : 'CNSA 2.0 signature parameter set'}
            </span>
          )}
        </div>
        <p className="text-xs text-muted-foreground">{result.scheme.note}</p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
          <div>
            <p className="type-small text-muted-foreground">Signature</p>
            <p className="type-stat">{result.scheme.signatureBytes.toLocaleString()} B</p>
            <p className="type-small text-muted-foreground">
              +{result.extraBytesVsEcdsa.toLocaleString()} B vs ECDSA P-256
            </p>
          </div>
          <div>
            <p className="type-small text-muted-foreground">Public key in bootloader</p>
            <p className="type-stat">
              {(result.scheme.publicKeyBytes * result.publicKeyCount).toLocaleString()} B
            </p>
            {result.publicKeyCount > 1 && (
              <p className="type-small text-muted-foreground">
                {result.publicKeyCount} keys, one per HSM
              </p>
            )}
          </div>
          <div>
            <p className="type-small text-muted-foreground">Signatures per HSM</p>
            <p className="type-stat">
              {Number.isFinite(result.perPartitionCapacity)
                ? result.perPartitionCapacity.toLocaleString()
                : 'unlimited'}
            </p>
          </div>
          <div>
            <p className="type-small text-muted-foreground">Key lasts</p>
            <p
              className={`type-stat ${
                result.coversServiceLife ? 'text-status-success' : 'text-status-error'
              }`}
            >
              {fmtYears(result.yearsToExhaustion)}
            </p>
          </div>
        </div>
        {result.warnings.length > 0 ? (
          <ul className="space-y-1.5">
            {result.warnings.map((w) => (
              <li key={w} className="text-xs flex items-start gap-2 text-foreground/80">
                <AlertTriangle size={14} className="text-status-warning shrink-0 mt-0.5" />
                {w}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-xs flex items-start gap-2 text-foreground/80">
            <CheckCircle2 size={14} className="text-status-success shrink-0 mt-0.5" />
            This plan covers the service life with no state-management caveats.
          </p>
        )}
      </div>

      <div className="rounded-2xl border border-border bg-card p-4">
        <h3 className="type-block-title mb-2">All schemes at a glance</h3>
        <div
          className="overflow-x-auto"
          // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- required by WCAG: a scrollable region with no focusable content is unreachable by keyboard; axe's documented fix for `scrollable-region-focusable` (same pattern as VpnSimulationPanel.tsx).
          tabIndex={0}
          role="region"
          aria-label="Scrollable table"
        >
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-border text-muted-foreground">
                <th className="text-left p-2 font-medium">Scheme</th>
                <th className="text-right p-2 font-medium">Signature (B)</th>
                <th className="text-right p-2 font-medium">Public key (B)</th>
                <th className="text-right p-2 font-medium">Signatures per key</th>
                <th className="text-left p-2 font-medium">Stateful</th>
              </tr>
            </thead>
            <tbody>
              {SIGNING_SCHEMES.map((s) => (
                <tr key={s.id} className="border-b border-border/50">
                  <td className="p-2 text-foreground">{s.label}</td>
                  <td className="p-2 text-right font-mono">{s.signatureBytes.toLocaleString()}</td>
                  <td className="p-2 text-right font-mono">{s.publicKeyBytes.toLocaleString()}</td>
                  <td className="p-2 text-right font-mono">
                    {Number.isFinite(s.capacity) ? `2^${Math.log2(s.capacity)}` : '—'}
                  </td>
                  <td className="p-2">{s.stateful ? 'yes' : 'no'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="type-small text-muted-foreground mt-2">
          LMS/HSS sizes computed from RFC 8554 (n = 32, W8); ML-DSA from FIPS 204; XMSS from RFC
          8391.
        </p>
      </div>

      <div className="rounded-2xl border border-border bg-card p-4 space-y-2">
        <div className="flex items-center gap-2">
          <FlaskConical size={16} className="text-primary" />
          <h3 className="type-block-title">What runs, and what is only modelled</h3>
        </div>
        <p className="text-xs text-muted-foreground">
          Run the checks below to verify fixed ML-DSA reference signatures and the RFC 8554 Appendix
          F HSS/LMS sample in the in-browser SoftHSM. Before a run, no verifier outcome has been
          established; the panel reports passes, failures and checks that could not run. The signing
          plan above computes bytes and capacity from published parameters. These checks do not sign
          firmware, test state management or verify that plan. Changing a plan input resets the
          displayed check results so an earlier pass cannot be mistaken for a check of the new plan.
          No XMSS signature is computed or checked here.
        </p>
      </div>
      <KatValidationPanel
        key={JSON.stringify(inputs)}
        specs={OT_SIGNING_KAT_SPECS}
        label="Firmware signing Known Answer Tests"
        authorityNote="FIPS 204 ML-DSA reference signature checks · RFC 8554 Appendix F HSS/LMS Test Case 1"
      />

      <div className="flex justify-end pt-2">
        <CompleteStepAction recordsArtifact={false} onClick={onComplete} />
      </div>
    </div>
  )
}
