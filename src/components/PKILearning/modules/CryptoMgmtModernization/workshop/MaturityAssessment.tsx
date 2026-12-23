// SPDX-License-Identifier: AGPL-3.0-only
import React, { useEffect, useMemo, useState } from 'react'
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from 'recharts'
import { Database } from 'lucide-react'
import { MaturityEvidenceGrid } from '@/components/Compliance/MaturityEvidenceGrid'
import { maturityRequirements } from '@/data/maturityGovernanceData'
import {
  PILLARS,
  MATURITY_LEVEL_LABELS,
  ASSET_CLASSES,
  ASSET_CLASS_LABELS,
  ASSET_CLASS_META,
  type MaturityLevel,
  type PillarId,
  type AssetClass,
} from '../data/cpmMaturityModel'
import type { MaturityOutput } from '../types'
import { RoleButton } from '@/components/grammar'

type AssetScores = Record<AssetClass, MaturityLevel>
type Scores = Record<PillarId, AssetScores>

const initialScores = (): Scores =>
  PILLARS.reduce(
    (acc, p) => ({
      ...acc,
      [p.id]: ASSET_CLASSES.reduce(
        (a, ac) => ({ ...a, [ac]: 1 as MaturityLevel }),
        {} as AssetScores
      ),
    }),
    {} as Scores
  )

interface MaturityAssessmentProps {
  onOutput?: (output: MaturityOutput) => void
}

export const MaturityAssessment: React.FC<MaturityAssessmentProps> = ({ onOutput }) => {
  const [scores, setScores] = useState<Scores>(initialScores())

  const setScore = (pillarId: PillarId, ac: AssetClass, level: MaturityLevel) =>
    setScores((s) => ({ ...s, [pillarId]: { ...s[pillarId], [ac]: level } }))

  const chartData = useMemo(
    () =>
      PILLARS.map((p) => ({
        pillar: p.label,
        certificates: scores[p.id].certificates,
        libraries: scores[p.id].libraries,
        software: scores[p.id].software,
        keys: scores[p.id].keys,
        fullMark: 4,
      })),
    [scores]
  )

  const allScores = useMemo(
    () => PILLARS.flatMap((p) => ASSET_CLASSES.map((ac) => scores[p.id][ac])),
    [scores]
  )

  const average = useMemo(
    () => allScores.reduce((s, v) => s + v, 0) / allScores.length,
    [allScores]
  )

  const weakest = useMemo(() => {
    let minScore = 5 as unknown as MaturityLevel
    let weakPillar = PILLARS[0]
    let weakAsset: AssetClass = 'certificates'
    for (const p of PILLARS) {
      for (const ac of ASSET_CLASSES) {
        if (scores[p.id][ac] < minScore) {
          minScore = scores[p.id][ac]
          weakPillar = p
          weakAsset = ac
        }
      }
    }
    return { pillar: weakPillar, asset: weakAsset, score: minScore }
  }, [scores])

  const nextMilestone = useMemo(() => {
    if (average < 2)
      return 'Establish a unified CBOM and a baseline cert-expiry dashboard within 90 days.'
    if (average < 3)
      return 'Document policy, roll out ACME for public TLS, and subscribe to CMVP change notices.'
    if (average < 4)
      return 'Automate cert renewal end-to-end, instrument SIEM drift alerts, launch FIPS-freshness KPI.'
    return 'Highest Hub self-rating band selected — discuss monitoring and executive reporting capabilities; this does not establish Tier 4 maturity.'
  }, [average])

  const currentTier = useMemo(() => {
    if (average < 2) return 1 as MaturityLevel
    if (average < 3) return 2 as MaturityLevel
    if (average < 4) return 3 as MaturityLevel
    return 4 as MaturityLevel
  }, [average])

  const uniqueSources = useMemo(() => new Set(maturityRequirements.map((r) => r.refId)).size, [])

  useEffect(() => {
    if (onOutput) {
      onOutput({
        weakestAssetClass: weakest.asset,
        weakestPillar: weakest.pillar.label,
        averageScore: average,
      })
    }
  }, [onOutput, weakest, average])

  const cswp39Tier = useMemo(() => {
    if (average < 2)
      return {
        label: 'Tier 1 — Partial',
        description:
          'Crypto practices unstructured; teams select their own algorithms; no formal policy; supply-chain crypto risks unknown.',
      }
    if (average < 3)
      return {
        label: 'Tier 2 — Risk-Informed',
        description:
          'Management-approved crypto policy exists but not organisation-wide; cryptographic architecture being developed; risk assessments drive prioritisation.',
      }
    if (average < 4)
      return {
        label: 'Tier 3 — Repeatable',
        description:
          'Crypto agility formally integrated into risk management; roles defined; automated discovery and remediation tools deployed; agility practices tested.',
      }
    return {
      label: 'Tier 4 — Adaptive',
      description:
        'Crypto agility measured and reported to executives; linked to financial and mission objectives; policies updated in near-real-time as standards and threats evolve.',
    }
  }, [average])

  return (
    <div className="space-y-6">
      <p className="text-sm text-muted-foreground">
        Use this Hub self-rating exercise to discuss each pillar and asset class on a 1–4 scale.
        Defaults are example ratings, not assessed maturity. The average and radar chart summarize
        your selections; they do not verify capabilities, establish a NIST tier or demonstrate
        equivalence between frameworks. Suggested actions are illustrative discussion prompts.
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="divide-y divide-border">
          {PILLARS.map((p) => {
            const minLevel = Math.min(
              ...ASSET_CLASSES.map((ac) => scores[p.id][ac])
            ) as MaturityLevel
            return (
              <div key={p.id} className="py-3 first:pt-0 last:pb-0">
                <div className="mb-2">
                  <div className="font-bold text-foreground">{p.label}</div>
                  <p className="text-xs text-muted-foreground mt-1">{p.question}</p>
                </div>
                <div className="space-y-2 mb-2">
                  {ASSET_CLASSES.map((ac) => (
                    <div key={ac} className="flex items-center gap-2">
                      <span className="type-small text-muted-foreground w-28 shrink-0">
                        {ASSET_CLASS_LABELS[ac]}
                      </span>
                      <div className="flex gap-1 flex-1">
                        {([1, 2, 3, 4] as MaturityLevel[]).map((lvl) => (
                          <RoleButton
                            emphasis="primary"
                            key={lvl}
                            onClick={() => setScore(p.id, ac, lvl)}
                            className="max-md:min-h-touch flex-1 py-0.5 type-small font-bold h-7 min-w-0"
                          >
                            {lvl}
                          </RoleButton>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
                <p className="type-small text-muted-foreground italic">{p.indicators[minLevel]}</p>
              </div>
            )
          })}
        </div>

        <div className="space-y-4">
          <div>
            <div className="font-bold text-foreground mb-2">Sample self-rating radar</div>
            <div className="w-full h-[380px]">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={chartData}>
                  <PolarGrid />
                  <PolarAngleAxis dataKey="pillar" tick={{ fontSize: 11 }} />
                  <PolarRadiusAxis angle={30} domain={[0, 4]} tickCount={5} />
                  {ASSET_CLASSES.map((ac) => (
                    <Radar
                      key={ac}
                      name={ASSET_CLASS_META[ac].label}
                      dataKey={ac}
                      stroke={ASSET_CLASS_META[ac].stroke}
                      fill={ASSET_CLASS_META[ac].fill}
                      fillOpacity={0.12}
                    />
                  ))}
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-primary/5 rounded-lg p-4 border border-primary/20">
            <div className="flex justify-between items-center mb-2">
              <div className="font-bold text-foreground">Average self-rating</div>
              <div className="type-stat text-primary">{average.toFixed(1)} / 4.0</div>
            </div>
            <div className="text-xs text-muted-foreground mb-3">
              Lowest self-rated combination:{' '}
              <strong className="text-foreground">{weakest.pillar.label}</strong>
              {' · '}
              <strong className="text-foreground">{ASSET_CLASS_LABELS[weakest.asset]}</strong>
              {' (L'}
              {weakest.score} · {MATURITY_LEVEL_LABELS[weakest.score]})
            </div>
            <div className="text-sm font-bold text-accent mb-1">Illustrative next discussion</div>
            <p className="text-xs text-foreground/80">{nextMilestone}</p>
            <div className="mt-3 border-t border-border pt-3 space-y-1">
              <span className="type-eyebrow text-muted-foreground">
                Illustrative tier example — Hub heuristic, not a NIST assessment
              </span>
              <p className="text-sm text-foreground font-medium">{cswp39Tier.label}</p>
              <p className="text-xs text-muted-foreground">{cswp39Tier.description}</p>
            </div>
            <div className="mt-3 border-t border-border pt-3">
              <span className="type-eyebrow text-muted-foreground">
                Existing illustrative cross-framework labels — not equivalences
              </span>
              <div className="mt-1.5 grid grid-cols-1 md:grid-cols-2 gap-x-3 gap-y-1 type-small">
                <div>
                  <span className="text-muted-foreground">Illustrative Meta label: </span>
                  <span className="font-medium text-foreground">
                    {currentTier === 1
                      ? average < 1.5
                        ? 'PQ-Unaware'
                        : 'PQ-Aware'
                      : currentTier === 2
                        ? 'PQ-Ready'
                        : currentTier === 3
                          ? 'PQ-Hardened'
                          : 'PQ-Enabled'}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground">Illustrative CMMI label: </span>
                  <span className="font-medium text-foreground">
                    {currentTier === 1
                      ? average < 1.5
                        ? 'Level 1 · Initial'
                        : 'Level 2 · Managed'
                      : currentTier === 2
                        ? 'Level 3 · Defined'
                        : currentTier === 3
                          ? 'Level 4 · Quantitatively Managed'
                          : 'Level 5 · Optimizing'}
                  </span>
                </div>
                <div className="col-span-2">
                  <span className="text-muted-foreground">Illustrative ENISA / NCCoE label: </span>
                  <span className="font-medium text-foreground">
                    {average < 1.5
                      ? '1 · Awareness'
                      : average < 2.5
                        ? '2 · Assessment'
                        : average < 3.5
                          ? '3 · Planning / Implementation'
                          : '5 · Operations'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Authoritative Evidence */}
      <section className="rounded-2xl border border-border bg-card p-5 border border-border rounded-lg">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-accent/10">
            <Database size={20} className="text-accent" />
          </div>
          <div>
            <h3 className="type-block-title">
              Source reading references — {maturityRequirements.length} entries from {uniqueSources}{' '}
              sources
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              This Hub heuristic places the average self-rating ({average.toFixed(1)} / 4.0) beside{' '}
              <strong className="text-foreground">{cswp39Tier.label}</strong>. Click the{' '}
              <strong className="text-foreground">Tier {currentTier}</strong> row to see the source
              reading entries associated with that example tier. The ratings do not show that any
              requirement has been met.
            </p>
          </div>
        </div>
        <MaturityEvidenceGrid requirements={maturityRequirements} />
      </section>
    </div>
  )
}
