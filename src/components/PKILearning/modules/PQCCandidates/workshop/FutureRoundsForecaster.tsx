// SPDX-License-Identifier: AGPL-3.0-only
import React from 'react'
import { Clock, Compass, GitBranch } from 'lucide-react'
import { KEM_HISTORY } from '../data/kemHistory'
import { CANDIDATES } from '../data/candidates'
import { FAMILIES } from '../data/families'
import { TagChip } from '@/components/grammar'

const PHASES = [
  {
    id: 'now',
    label: 'Now (2025–2026)',
    body: 'Round 3 evaluation of the on-ramp candidates (nine selected in May 2026; HAWK withdrawn in July). ML-KEM, ML-DSA and SLH-DSA in production deployment; FN-DSA (FIPS 206) and HQC not yet published as standards. ISO/IEC published a first post-quantum KEM amendment (18033-2 Amd 2) in June 2026.',
  },
  {
    id: 'near',
    label: 'Near (2027–2028)',
    body: 'Round 3 started on 14 May 2026. The 7th NIST PQC Standardization Conference is scheduled for 9–11 June 2027 in Gaithersburg. NIST has set no standardisation year; HAWK, the only lattice candidate, was withdrawn in July 2026.',
  },
  {
    id: 'mid',
    label: 'Mid (2029–2030)',
    body: 'KpqC winners (SMAUG-T, NTRU+, HAETAE, AIMer) were selected in January 2025; in its 22 April 2026 notice the KpqC Research Group reported that Korean Standard (KS) proposals had been submitted for the two KEMs while proposals for the two signatures remained under review, with no final KS publication date set. ISO/IEC adoption of NIST on-ramp winners may follow once NIST sets standardisation dates; we found no CACR / OSCCA publication date for PQC-extended SM-series specifications.',
  },
  {
    id: 'long',
    label: 'Long (post-2030)',
    body: 'Further KEM diversification — additional code-based or isogeny-based KEMs to broaden the portfolio beyond ML-KEM + HQC. Long-tail review cycles for newer hardness assumptions. Possible third NIST signature on-ramp if a major lattice attack lands.',
  },
]

const KEM_OUTCOME_TONE: Record<string, string> = {
  standardised: 'bg-status-success/15 text-status-success border-status-success/40',
  alternate: 'bg-status-info/15 text-status-info border-status-info/40',
  monitoring: 'bg-status-warning/15 text-status-warning border-status-warning/40',
  broken: 'bg-status-error/15 text-status-error border-status-error/40',
  eliminated: 'bg-muted text-muted-foreground border-border',
}

export const FutureRoundsForecaster: React.FC = () => {
  // Forecast bucketing — purely illustrative; clearly labelled as forecast
  const forecast = {
    fastTrack: CANDIDATES.filter((c) => ['sqisign', 'faest', 'mqom'].includes(c.id)),
    extended: CANDIDATES.filter((c) => ['uov', 'mayo', 'qr-uov', 'snova'].includes(c.id)),
    monitoring: CANDIDATES.filter((c) => ['sdith'].includes(c.id)),
    withdrawn: CANDIDATES.filter((c) => c.status === 'withdrawn'),
  }

  return (
    <div className="space-y-6">
      {/* Phased timeline */}
      <div className="rounded-2xl border border-border bg-card p-4 space-y-3">
        <h3 className="type-block-title flex items-center gap-2">
          <Clock size={16} className="text-primary" /> Standardisation cadence
        </h3>
        <div className="divide-y divide-border">
          {PHASES.map((p) => (
            <div key={p.id} className="py-2 first:pt-0 last:pb-0">
              <div className="text-sm font-semibold text-foreground mb-1">{p.label}</div>
              <p className="text-xs text-muted-foreground leading-relaxed">{p.body}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Per-candidate bucketing */}
      <div className="rounded-2xl border border-border bg-card p-4 space-y-3">
        <h3 className="type-block-title flex items-center gap-2">
          <Compass size={16} className="text-primary" /> Where each candidate sits
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <ForecastBucket
            label="Further along (our guess)"
            tone="border-status-success/40 bg-status-success/5 text-status-success"
            items={forecast.fastTrack}
            hint="Our guess, not a NIST ranking. NIST has set no standardisation year."
          />
          <ForecastBucket
            label="Extended track"
            tone="border-status-warning/40 bg-status-warning/5 text-status-warning"
            items={forecast.extended}
            hint="Needs another evaluation round to settle post-wedge-attack parameters."
          />
          <ForecastBucket
            label="Continued monitoring"
            tone="border-status-info/40 bg-status-info/5 text-status-info"
            items={forecast.monitoring}
            hint="Conservative foundation; analysis ongoing, no rush to standardise."
          />
        </div>
        {forecast.withdrawn.length > 0 && (
          <p className="text-xs text-muted-foreground">
            Withdrawn: {forecast.withdrawn.map((c) => c.name).join(', ')} — the submission team
            withdrew it from the process on 29 July 2026 after a new key-recovery attack (NIST).
          </p>
        )}
      </div>

      {/* KEM history rationale */}
      <div className="rounded-2xl border border-border bg-card p-4 space-y-3">
        <h3 className="type-block-title flex items-center gap-2">
          <GitBranch size={16} className="text-primary" /> The KEM track tells the future
        </h3>
        <p className="text-sm text-muted-foreground leading-relaxed">
          The KEM standardisation already shows the pattern: a primary winner (ML-KEM, lattice), an
          alternate added years later (HQC, code-based, March 2025), schemes kept in monitoring
          (Classic McEliece, FrodoKEM), and casualties of cryptanalysis (SIKE). Our expectation:
          signatures will show the same shape.
        </p>
        <div className="divide-y divide-border">
          {KEM_HISTORY.map((entry) => (
            <div
              key={entry.name}
              className="flex items-start gap-3 flex-wrap py-2 first:pt-0 last:pb-0"
            >
              <div className="flex-1 min-w-[200px]">
                <div className="text-sm font-semibold text-foreground">
                  {entry.name}{' '}
                  <span className="text-xs text-muted-foreground italic">({entry.family})</span>
                </div>
                <p className="text-xs text-muted-foreground leading-snug mt-1">{entry.summary}</p>
              </div>
              <TagChip className={`px-2 py-0.5 rounded border ${KEM_OUTCOME_TONE[entry.outcome]}`}>
                {entry.outcome}
                {entry.finalName ? ` · ${entry.finalName}` : ''}
              </TagChip>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

const ForecastBucket: React.FC<{
  label: string
  tone: string
  items: typeof CANDIDATES
  hint: string
}> = ({ label, tone, items, hint }) => (
  <div className={`rounded-lg border ${tone} p-3 space-y-2`}>
    <div className="text-sm font-bold">{label}</div>
    <p className="text-xs text-muted-foreground italic leading-snug">{hint}</p>
    <div className="space-y-1">
      {items.map((c) => (
        <div key={c.id} className="text-xs">
          <span className="font-semibold text-foreground">{c.name}</span>{' '}
          <span className="text-muted-foreground">— {FAMILIES[c.family].label}</span>
        </div>
      ))}
    </div>
  </div>
)
