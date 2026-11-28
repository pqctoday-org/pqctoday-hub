// SPDX-License-Identifier: AGPL-3.0-only
import React, { useMemo } from 'react'
import { Link } from 'react-router'
import { ArrowRight } from 'lucide-react'
import { BlockFrame, StatTiles, roleButtonClass } from '@/components/grammar'
import type { ComplianceRecord } from '../../types'
import {
  isCurrentRecord,
  isNistValidationType,
  isPqcApplicable,
  isSecurityTargetType,
  pqcCoverageState,
  pqcNames,
} from '../../recordSemantics'

interface Props {
  /** Cert records from useComplianceRefresh / the compliance service. */
  records: readonly ComplianceRecord[]
  /** Replaces the developer-facing closing sentence (which points at the CI
   *  gate snippet in DeveloperImplementationView). */
  closingNote?: React.ReactNode
}

/**
 * Module-level certification status panel (P11-P1-05).
 *
 * Surfaces the FIPS 140-3 / NIST CAVP / CC / CSPN snapshot from
 * compliance-data.json as a small "where the industry is" summary so a
 * developer can see how many crypto modules already carry PQC validation and
 * how many don't — without scrolling the full records table.
 *
 * Counts CURRENT records only (Active / Validated): a Historical, Revoked or
 * Archived certificate is not a current validation. "Validated" tiles count
 * NIST records only (FIPS 140-3 Approved Algorithms list, CAVP validations);
 * a PQC algorithm merely named in a CC / EUCC / CSPN Security Target is
 * reported separately, never as validated. pqcCoverage '' (page not read) is
 * unknown, not classical-only.
 *
 * Computes counts client-side from the records the caller already loaded; no
 * extra fetch.
 */
export const ModuleCertificationStatus: React.FC<Props> = ({ records, closingNote }) => {
  const counts = useMemo(() => computeCounts(records), [records])

  // Empty data → render nothing (compliance service may still be loading).
  if (counts.total === 0) return null

  const pqcPct = counts.nistTotal > 0 ? Math.round((counts.pqc / counts.nistTotal) * 100) : 0

  return (
    <BlockFrame
      title="Module certification landscape"
      description="Current FIPS 140-3 / NIST CAVP / CC / CSPN records in the published snapshot"
      dataAttrs={{ 'data-section-id': 'developer-module-cert-status' }}
      className="scroll-mt-20"
    >
      <StatTiles
        title="Certification counts"
        tiles={[
          { id: 'current', label: 'Current records', value: counts.total.toLocaleString() },
          {
            id: 'pqc',
            label: 'PQC in NIST validation',
            value: counts.pqc.toLocaleString(),
            hint: `${pqcPct}% of NIST`,
          },
          { id: 'mlkem', label: 'ML-KEM validated', value: counts.mlkem.toLocaleString() },
          { id: 'mldsa', label: 'ML-DSA validated', value: counts.mldsa.toLocaleString() },
        ]}
      />

      <p className="type-small text-muted-foreground">
        {counts.noPqc.toLocaleString()} records list no PQC algorithm
        {counts.unanalyzed > 0 && (
          <> · {counts.unanalyzed.toLocaleString()} not read / not yet analyzed for PQC</>
        )}
        {counts.stNamed > 0 && (
          <>
            {' '}
            · {counts.stNamed.toLocaleString()} CC / EUCC / CSPN records name PQC in their Security
            Target (not a validation)
          </>
        )}{' '}
        {closingNote ?? (
          <>
            — if your dependency tree includes classical-only modules, the CI gate above will trip.
            Browse the full Records tab to find your exact upstream.
          </>
        )}
      </p>

      <div>
        <Link to="/compliance?tab=records" className={roleButtonClass('quiet', true)}>
          Open the Records tab
          <ArrowRight size={12} aria-hidden="true" />
        </Link>
      </div>
    </BlockFrame>
  )
}

interface CertCounts {
  total: number
  nistTotal: number
  stNamed: number
  pqc: number
  noPqc: number
  unanalyzed: number
  mlkem: number
  mldsa: number
  slhdsa: number
  lms: number
}

function computeCounts(records: readonly ComplianceRecord[]): CertCounts {
  const c: CertCounts = {
    total: 0,
    nistTotal: 0,
    stNamed: 0,
    pqc: 0,
    noPqc: 0,
    unanalyzed: 0,
    mlkem: 0,
    mldsa: 0,
    slhdsa: 0,
    lms: 0,
  }
  for (const r of records) {
    if (!isCurrentRecord(r)) continue
    // An entropy source validation says nothing about PQC: it is neither "unknown" nor "none".
    if (!isPqcApplicable(r.type)) continue
    c.total++
    const nist = isNistValidationType(r.type)
    if (nist) c.nistTotal++
    const state = pqcCoverageState(r.pqcCoverage)
    if (state === 'none') {
      c.noPqc++
      continue
    }
    if (state !== 'named') {
      // '' (page not read), pending, name-match heuristics, bare booleans.
      c.unanalyzed++
      continue
    }
    if (!nist) {
      if (isSecurityTargetType(r.type)) c.stNamed++
      continue
    }
    c.pqc++
    const cov = pqcNames(r.pqcCoverage).join(', ')
    if (/ML-KEM/i.test(cov)) c.mlkem++
    if (/ML-DSA/i.test(cov)) c.mldsa++
    if (/SLH-DSA/i.test(cov)) c.slhdsa++
    if (/\bLMS\b/i.test(cov)) c.lms++
  }
  return c
}
