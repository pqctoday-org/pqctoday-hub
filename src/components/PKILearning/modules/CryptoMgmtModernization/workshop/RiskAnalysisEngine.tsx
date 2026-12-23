// SPDX-License-Identifier: AGPL-3.0-only
/* eslint-disable security/detect-object-injection */
import React, { useMemo, useState } from 'react'
import { AlertTriangle, CheckCircle2, Info } from 'lucide-react'
import type { CbomExportItem } from '../data/workshopTypes'
import { TagChip, RoleButton } from '@/components/grammar'

interface RiskAnalysisEngineProps {
  cbomAssets: CbomExportItem[]
}

type RiskLevel = 'critical' | 'high' | 'medium' | 'low'
type FilterLevel = 'all' | RiskLevel

interface RankedAsset extends CbomExportItem {
  riskScore: number
  riskLevel: RiskLevel
  factors: string[]
  action: string
}

const RISK_STYLES: Record<RiskLevel, { badge: string; label: string }> = {
  critical: {
    badge: 'bg-status-error/15 text-status-error border-status-error/30',
    label: 'Critical',
  },
  high: {
    badge: 'bg-status-warning/15 text-status-warning border-status-warning/30',
    label: 'High',
  },
  medium: { badge: 'bg-status-info/15 text-status-info border-status-info/30', label: 'Medium' },
  low: { badge: 'bg-status-success/15 text-status-success border-status-success/30', label: 'Low' },
}

const SAMPLE_ASSETS: CbomExportItem[] = [
  {
    name: 'OpenSSL',
    version: '1.1.1w',
    type: 'library',
    fipsStatus: 'historical',
    esvStatus: 'not-validated',
    pqcSupport: 'None — upgrade to OpenSSL 3.5 (native ML-KEM, ML-DSA, SLH-DSA)',
    posture: 'red',
    notes: 'EoL September 2023. CMVP cert historical.',
    eolDate: '2023-09-11',
  },
  {
    name: 'Bouncy Castle FIPS',
    version: '1.0.2.4',
    type: 'library',
    fipsStatus: 'historical',
    esvStatus: 'not-validated',
    pqcSupport:
      'Current BC-FJA certificate #4943 lists LMS signature verification as its only PQC-family algorithm',
    posture: 'red',
    notes:
      'Example: the certificate for this deployed version has reached its sunset date, so CMVP lists it as Historical. (The current BC-FJA certificate, #4943, is Active.)',
  },
  {
    name: 'Azure Dedicated HSM (Luna 7)',
    version: 'fw 7.0.3',
    type: 'hsm',
    fipsStatus: 'historical',
    esvStatus: 'not-validated',
    pqcSupport: 'No PQC in FIPS boundary for this firmware',
    posture: 'red',
    notes:
      'FIPS 140-2 validation (Historical list). Azure lists no PQC algorithm; PQC needs a customer-administered firmware upgrade.',
  },
  {
    name: 'wolfCrypt FIPS',
    version: '5.2.1',
    type: 'library',
    fipsStatus: 'active',
    esvStatus: 'active',
    pqcSupport: 'PQC available but outside FIPS boundary per CMVP #4718',
    posture: 'yellow',
    notes: 'PQC APIs exist but not inside FIPS boundary.',
  },
  {
    name: 'OpenSSL FIPS Provider',
    version: '3.0.9',
    type: 'library',
    fipsStatus: 'historical',
    esvStatus: 'not-validated',
    pqcSupport: 'None in 3.0.9; FIPS provider 3.5.9 (#5586) lists ML-KEM, ML-DSA and SLH-DSA',
    posture: 'yellow',
    notes:
      'CMVP #4282 (3.0.8 and 3.0.9, FIPS 140-2) is Historical since its sunset date. Active provider certificates are #4985 (3.1.2) and #5586 (3.5.9).',
  },
  {
    name: 'AWS-LC 3 Cryptographic Module (dynamic)',
    version: '3.1.0',
    type: 'library',
    fipsStatus: 'active',
    esvStatus: 'active',
    pqcSupport: 'ML-KEM approved on CMVP #5298; ML-DSA not listed on it',
    posture: 'yellow',
    notes:
      'CMVP #5298 (static variant #5314) is Active, FIPS 140-3 Level 1, and lists ML-KEM KeyGen and EncapDecap as approved but no ML-DSA. The module takes its entropy from the calling application, outside its boundary. Posture is a scenario judgement. (#5244 is the BoringCrypto module, a different certificate.)',
  },
  {
    name: 'Thales Luna Network HSM 7',
    version: 'fw 7.8.4',
    type: 'hsm',
    fipsStatus: 'active',
    esvStatus: 'active',
    pqcSupport: 'None at fw 7.8.4 (ML-KEM and ML-DSA arrive in fw 7.9.0)',
    posture: 'yellow',
    notes: 'CMVP #4684 (Luna K7 module) covers fw 7.8.4 and 7.8.5 and lists no PQC algorithm.',
  },
]

function computeRisk(item: CbomExportItem): { score: number; factors: string[]; action: string } {
  let score = 0
  const factors: string[] = []

  if (item.fipsStatus === 'revoked') {
    score += 4
    factors.push('FIPS cert revoked')
  } else if (item.fipsStatus === 'historical') {
    score += 3
    factors.push('FIPS cert historical')
  } else if (item.fipsStatus === 'not-validated') {
    score += 2
    factors.push('No FIPS 140-3 validation')
  } else if (item.fipsStatus === 'unknown') {
    // No record for this component: the gap is flagged for research with the same weight a
    // missing validation carries, but it is not reported as a validation that was found absent.
    score += 2
    factors.push('FIPS 140-3 status not established')
  } else if (item.fipsStatus === 'in-mip') {
    score += 1
    factors.push('FIPS cert in MIP queue')
  }

  if (item.esvStatus === 'revoked') {
    score += 2
    factors.push('ESV cert revoked')
  } else if (item.esvStatus === 'historical') {
    score += 1
    factors.push('ESV cert historical')
  } else if (item.esvStatus === 'not-validated') {
    score += 1
    factors.push('No SP 800-90B ESV validation')
  } else if (item.esvStatus === 'unknown') {
    score += 1
    factors.push('SP 800-90B ESV status not established')
  }

  const noPqc =
    item.pqcSupport === '—' ||
    item.pqcSupport.toLowerCase().startsWith('none') ||
    item.pqcSupport.toLowerCase().startsWith('no pqc')
  const pqcOutsideBoundary =
    !noPqc &&
    /outside (the )?fips|not yet inside|non-fips path|no pqc algorithm in the approved/i.test(
      item.pqcSupport
    )
  if (noPqc) {
    score += 2
    factors.push('No PQC support')
  } else if (pqcOutsideBoundary) {
    score += 1
    factors.push('PQC outside FIPS boundary')
  }

  if (item.posture === 'red') {
    score += 1
    factors.push('Overall posture: critical')
  }

  if (item.eolDate) {
    const eolMs = new Date(item.eolDate).getTime()
    const now = Date.now()
    const oneYear = 365 * 24 * 3600 * 1000
    if (eolMs < now) {
      score += 2
      factors.push('Past end-of-life')
    } else if (eolMs - now < oneYear) {
      score += 1
      factors.push('EoL within 12 months')
    }
  }

  const riskLevel: RiskLevel =
    score >= 7 ? 'critical' : score >= 5 ? 'high' : score >= 3 ? 'medium' : 'low'

  const action =
    riskLevel === 'critical'
      ? 'Immediate action — open remediation ticket this sprint; assess Mitigate or Migrate path (Step 8).'
      : riskLevel === 'high'
        ? 'Plan remediation within 90 days; add to next PDCA cycle backlog.'
        : riskLevel === 'medium'
          ? 'Schedule for next quarterly review; confirm roadmap for PQC readiness.'
          : 'Monitor — re-assess at next annual PDCA cycle.'

  return { score, factors, action }
}

const FILTER_LABELS: FilterLevel[] = ['all', 'critical', 'high', 'medium', 'low']

export const RiskAnalysisEngine: React.FC<RiskAnalysisEngineProps> = ({ cbomAssets }) => {
  const [filter, setFilter] = useState<FilterLevel>('all')

  const source = cbomAssets.length > 0 ? cbomAssets : SAMPLE_ASSETS
  const usingLive = cbomAssets.length > 0

  const ranked: RankedAsset[] = useMemo(
    () =>
      source
        .map((item) => {
          const { score, factors, action } = computeRisk(item)
          const riskLevel: RiskLevel =
            score >= 7 ? 'critical' : score >= 5 ? 'high' : score >= 3 ? 'medium' : 'low'
          return { ...item, riskScore: score, riskLevel, factors, action }
        })
        .sort((a, b) => b.riskScore - a.riskScore),
    [source]
  )

  const counts = useMemo(
    () => ({
      critical: ranked.filter((r) => r.riskLevel === 'critical').length,
      high: ranked.filter((r) => r.riskLevel === 'high').length,
      medium: ranked.filter((r) => r.riskLevel === 'medium').length,
      low: ranked.filter((r) => r.riskLevel === 'low').length,
    }),
    [ranked]
  )

  const visible = filter === 'all' ? ranked : ranked.filter((r) => r.riskLevel === filter)

  return (
    <div className="space-y-6">
      <p className="text-sm text-muted-foreground">
        CSWP.39 §5 (Prioritise) says a risk assessment engine informed by cryptographic policy
        should be used to analyse the inventory and recommend actions. This is a simple teaching
        version: it scores each CBOM asset on FIPS validation status, ESV status, PQC readiness,
        posture, and EoL.
      </p>

      {/* Data source banner */}
      <div
        className={`flex items-start gap-2 rounded-lg p-3 border text-xs ${usingLive ? 'bg-status-success/10 border-status-success/30' : 'bg-muted/40 border-border'}`}
      >
        <Info
          size={14}
          className={`mt-0.5 shrink-0 ${usingLive ? 'text-status-success' : 'text-muted-foreground'}`}
        />
        <p className={usingLive ? 'text-status-success' : 'text-muted-foreground'}>
          {usingLive
            ? `Using CBOM loaded from Step 3 — ${source.length} assets.`
            : `No CBOM loaded from Step 3 yet. Showing ${SAMPLE_ASSETS.length} educational sample assets; their statuses and postures are practice scenarios, not live records, so check the CMVP certificate for any real module. Complete Step 3 to analyse your own CBOM.`}
        </p>
      </div>

      {/* Risk summary row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {(['critical', 'high', 'medium', 'low'] as RiskLevel[]).map((lvl) => (
          <div key={lvl} className={`rounded-lg p-3 border text-center ${RISK_STYLES[lvl].badge}`}>
            <div className="type-stat text-current">{counts[lvl]}</div>
            <div className="text-xs font-bold mt-0.5">{RISK_STYLES[lvl].label}</div>
          </div>
        ))}
      </div>

      {/* Filter row */}
      <div className="flex flex-wrap gap-2">
        {FILTER_LABELS.map((f) => (
          <RoleButton
            emphasis="primary"
            key={f}
            onClick={() => setFilter(f)}
            className="text-xs capitalize"
          >
            {f === 'all'
              ? `All (${ranked.length})`
              : `${RISK_STYLES[f as RiskLevel].label} (${counts[f as RiskLevel]})`}
          </RoleButton>
        ))}
      </div>

      {/* Ranked asset table */}
      <div className="divide-y divide-border">
        {visible.length === 0 && (
          <div className="flex items-center gap-2 text-status-success text-sm">
            <CheckCircle2 size={16} />
            No assets in this risk category.
          </div>
        )}
        {visible.map((asset, i) => (
          <div key={i} className="space-y-2 py-3 first:pt-0 last:pb-0">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-bold text-foreground text-sm">{asset.name}</span>
                <span className="text-xs text-muted-foreground font-mono">{asset.version}</span>
                <TagChip
                  className={`px-1.5 py-0.5 rounded border ${RISK_STYLES[asset.riskLevel].badge}`}
                >
                  {RISK_STYLES[asset.riskLevel].label} · score {asset.riskScore}
                </TagChip>
                <span className="type-small text-muted-foreground border border-border rounded px-1.5 py-0.5">
                  {asset.type}
                </span>
              </div>
            </div>

            {/* Risk factors */}
            <div className="flex flex-wrap gap-1.5">
              {asset.factors.map((f) => (
                <span
                  key={f}
                  className="type-small bg-muted/60 text-muted-foreground border border-border rounded px-1.5 py-0.5"
                >
                  {f}
                </span>
              ))}
            </div>

            {/* Action */}
            <div className="flex items-start gap-1.5">
              <AlertTriangle size={12} className="text-status-warning mt-0.5 shrink-0" />
              <p className="text-xs text-foreground/80">{asset.action}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="text-xs text-muted-foreground">
        <strong className="text-foreground">Next:</strong> For Critical and High assets, proceed to
        Step 8 (Mitigate or Migrate) to run the CSWP.39 §4.6 crypto-agility decision wizard and
        determine whether a crypto gateway or full algorithm migration is appropriate.
      </div>
    </div>
  )
}
