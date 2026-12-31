// SPDX-License-Identifier: AGPL-3.0-only
import React, { useMemo } from 'react'
import { Link } from 'react-router'
import { EyeOff } from 'lucide-react'
import {
  Chip,
  DataTable,
  RoleButton,
  roleButtonClass,
  verbLabel,
  type DataColumn,
} from '@/components/grammar'
import { isThreatScenario } from '@/data/threatRecordTypes'
import type { ThreatData } from '../../data/threatsData'
import { useThreatsData } from '../../hooks/useThreatsData'
import { implementationAttackChip } from '@/components/Threats/threatGrammar'
import { INDUSTRY_TO_THREATS_MAP } from '@/data/personaConfig'

/** Maps assess-module industry names to threats CSV industry column values —
 *  the same map the Threats page uses, so a sector shows the same threats on
 *  both pages. */
export const ASSESS_TO_THREATS_INDUSTRY: Record<string, string[]> = INDUSTRY_TO_THREATS_MAP

/** The attack scenarios of an assessment industry: the records the Threats page lists and counts. */
export function reportThreatsFor(industry: string, threats: readonly ThreatData[]): ThreatData[] {
  // eslint-disable-next-line security/detect-object-injection
  const names = ASSESS_TO_THREATS_INDUSTRY[industry] ?? []
  return threats.filter((t) => isThreatScenario(t) && names.includes(t.industry))
}

interface ReportThreatsAppendixProps {
  industry: string
  /** User's selected algorithms — rows matching these get highlighted. */
  userAlgorithms?: string[]
  hiddenThreatIds: string[]
  onHideThreat?: (id: string) => void
}

/** Check if a threat's cryptoAtRisk field mentions any of the user's algorithms. */
function threatMatchesAlgorithms(cryptoAtRisk: string, algorithms: string[]): boolean {
  const normalized = cryptoAtRisk.toLowerCase()
  return algorithms.some((algo) => {
    // Normalize algo names for fuzzy matching (e.g., "ECDSA P-256" → "ecdsa", "RSA-2048" → "rsa")
    const base = algo.toLowerCase().split(/[-\s]/)[0]
    return normalized.includes(base)
  })
}

export const ReportThreatsAppendix: React.FC<ReportThreatsAppendixProps> = ({
  industry,
  userAlgorithms,
  hiddenThreatIds,
  onHideThreat,
}) => {
  const { data: threatsData } = useThreatsData()
  const hiddenSet = useMemo(() => new Set(hiddenThreatIds), [hiddenThreatIds])

  const industryThreats = useMemo(
    () => reportThreatsFor(industry, threatsData).filter((t) => !hiddenSet.has(t.threatId)),
    [industry, hiddenSet, threatsData]
  )

  const columns: DataColumn<ThreatData>[] = [
    {
      key: 'threatId',
      header: 'Threat ID',
      className: 'whitespace-nowrap',
      render: (t) => (
        <span className="flex flex-wrap items-center gap-1">
          {/* The id opens the threat on /threats (its detail dialog); Source keeps the external link. */}
          <Link
            to={`/threats?id=${encodeURIComponent(t.threatId)}`}
            className={roleButtonClass('quiet', true)}
            aria-label={`Open ${t.threatId} on the Threats page`}
          >
            {t.threatId}
          </Link>
          {t.sourceUrl && (
            <a
              href={t.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={roleButtonClass('quiet', true, 'print:hidden')}
              aria-label={`Source for ${t.threatId}`}
            >
              {verbLabel('source')}
            </a>
          )}
        </span>
      ),
    },
    {
      key: 'criticality',
      header: 'Criticality',
      render: (t) =>
        t.criticality === 'Critical' ||
        t.criticality === 'High' ||
        t.criticality === 'Medium' ||
        t.criticality === 'Low' ? (
          <Chip family="severity" word={t.criticality} />
        ) : (
          <Chip family="category" word={t.criticality} />
        ),
    },
    {
      key: 'description',
      header: 'Description',
      className: 'min-w-[16rem]',
      render: (t) => {
        const label = implementationAttackChip(t)
        return (
          <>
            {label && <Chip {...label} className="mr-1" />}
            {t.description}
          </>
        )
      },
    },
    { key: 'cryptoAtRisk', header: 'Crypto at Risk' },
    { key: 'pqcReplacement', header: 'PQC Replacement' },
    ...(onHideThreat
      ? [
          {
            key: 'hide',
            header: 'Hide',
            className: 'print:hidden',
            render: (t: ThreatData) => (
              <RoleButton
                emphasis="quiet"
                dense
                aria-label="Hide this threat"
                className="print:hidden"
                onClick={() => onHideThreat(t.threatId)}
              >
                <EyeOff size={14} aria-hidden="true" />
              </RoleButton>
            ),
          },
        ]
      : []),
  ]

  return (
    <DataTable
      title="Industry attack scenarios"
      hideTitle
      columns={columns}
      rows={industryThreats}
      getTag={(t) => t.threatId}
      rowMarked={(t) =>
        userAlgorithms?.length ? threatMatchesAlgorithms(t.cryptoAtRisk, userAlgorithms) : false
      }
      printAll
      emptyThing="attack scenarios for this industry"
      emptyReason="not-recorded"
    />
  )
}
