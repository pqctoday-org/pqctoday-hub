// SPDX-License-Identifier: AGPL-3.0-only
import React, { useMemo, useState } from 'react'
import { Clock, ShieldAlert } from 'lucide-react'
import { Chip, Expander, Heading, PairedSlider } from '@/components/grammar'
import { FRAMEWORK_PHASES, type PhaseId } from '@/data/frameworkPhases'
import { getCrqcForecast } from '@/components/PKILearning/modules/QuantumThreats/data/quantumConstants'

/**
 * Threat-Economics header for the Threats page (PER-PAGE-CHANGES Threats #1).
 *
 * Surfaces the two quantum-threat economics — Harvest-Now-Decrypt-Later (HNDL,
 * confidentiality) vs Harvest-Now-Forge-Later (HNFL, authenticity) — alongside a
 * compact Mosca mini-calculator. The Mosca arithmetic (migration deadline =
 * CRQC − data-lifetime − migration-time) reuses the same model as the
 * PKILearning / QuantumThreats `HNDLTimeline` workshop, rendered here as a
 * lightweight inline instrument rather than the full workshop widget.
 *
 * Additive: collapsed by default; nothing else on the Threats page changes when
 * it is not expanded.
 */

/** Phase tag — Threat-economics framing is a Phase 0 (Executive Mandate) input. */
const THREAT_ECONOMICS_PHASE: PhaseId = 'p0'
// eslint-disable-next-line security/detect-object-injection
const THREAT_ECONOMICS_PHASE_DEF = FRAMEWORK_PHASES[THREAT_ECONOMICS_PHASE]

const CURRENT_YEAR = new Date().getFullYear()

// Default Z — the planning year of the one CRQC expert forecast (getCrqcForecast(),
// ruling R5): the forecast window's midpoint rounded down, the same Z the exposure
// hero's Mosca card uses. A calculator needs one year; the slider stays fully
// adjustable across the forecast and beyond.
const DEFAULT_CRQC_YEAR = getCrqcForecast().planningYear

type Urgency = 'overdue' | 'critical' | 'urgent' | 'planning'

const URGENCY_CONFIG: Record<Urgency, { label: string; color: string; bg: string }> = {
  overdue: {
    label: 'OVERDUE',
    color: 'text-status-error',
    bg: 'bg-status-error/10 border-status-error/20',
  },
  critical: {
    label: 'CRITICAL',
    color: 'text-status-error',
    bg: 'bg-status-error/10 border-status-error/20',
  },
  urgent: {
    label: 'URGENT',
    color: 'text-status-warning',
    bg: 'bg-status-warning/10 border-status-warning/20',
  },
  planning: {
    label: 'PLANNING',
    color: 'text-status-success',
    bg: 'bg-status-success/10 border-status-success/20',
  },
}

/** Mosca urgency band from a migration deadline year. */
function urgencyFor(deadline: number): Urgency {
  const rem = deadline - CURRENT_YEAR
  if (rem < 0) return 'overdue'
  if (rem <= 2) return 'critical'
  if (rem <= 5) return 'urgent'
  return 'planning'
}

/**
 * Plain-language model message. `atRiskPhrase` describes the possible exposure;
 * the arithmetic does not prove interception, compromise or organisational scope.
 */
function urgencyMessage(deadline: number, atRiskPhrase: string): string {
  const rem = deadline - CURRENT_YEAR
  if (rem < 0) {
    const abs = Math.abs(rem)
    return `With these inputs, the latest safe-start year passed ${abs} year${abs === 1 ? '' : 's'} ago. ${atRiskPhrase}`
  }
  if (rem <= 2)
    return `With these inputs, ${rem} year${rem === 1 ? '' : 's'} remain before the latest safe-start year.`
  if (rem <= 5) return `With these inputs, ${rem} years remain before the latest safe-start year.`
  return `With these inputs, ${rem} years remain before the latest safe-start year.`
}

export const ThreatEconomicsHeader: React.FC<{ defaultExpanded?: boolean }> = ({
  defaultExpanded = false,
}) => {
  const [expanded, setExpanded] = useState(defaultExpanded)

  // Mosca mini-calc inputs. Each threat model has its OWN X (the clock that
  // applies): HNDL = data secrecy lifetime, HNFL = credential validity period.
  // Migration time (Y) and CRQC year (Z) are shared across both models.
  const [dataLifetime, setDataLifetime] = useState(10) // HNDL X
  const [credentialValidity, setCredentialValidity] = useState(10) // HNFL X
  const [migrationTime, setMigrationTime] = useState(5) // Y
  const [crqcYear, setCrqcYear] = useState(DEFAULT_CRQC_YEAR) // Z

  // Until the reader changes an input, the result describes the example
  // values, not their organisation — say so on each result.
  const isExample =
    dataLifetime === 10 &&
    credentialValidity === 10 &&
    migrationTime === 5 &&
    crqcYear === DEFAULT_CRQC_YEAR

  // One deadline per model: Z − X − Y. They differ only by which X applies.
  const rows = useMemo(
    () => [
      {
        key: 'hndl',
        label: 'HNDL',
        x: dataLifetime,
        xLabel: 'data lifetime',
        deadline: crqcYear - dataLifetime - migrationTime,
        atRiskPhrase:
          'Data collected now may become readable later if its confidentiality lifetime extends beyond the assumed CRQC year.',
      },
      {
        key: 'hnfl',
        label: 'HNFL',
        x: credentialValidity,
        xLabel: 'credential validity',
        deadline: crqcYear - credentialValidity - migrationTime,
        atRiskPhrase:
          'A still-trusted classical credential could become forgeable after a capable CRQC arrives.',
        // This clock answers "when must I stop issuing NEW classical-signed
        // credentials" (Z − validity − migration-time). It is a distinct,
        // earlier-or-later question from the HNFL workshop's re-issuance clock
        // (Z − migration-time only), which answers "when must I start
        // re-issuing EXISTING outstanding credentials" and does not depend on
        // their validity period. Both are real, correct answers to different
        // sub-questions — do not conflate the two numbers across surfaces.
        note: 'New-issuance cutoff. The full workshop’s existing-credential re-issuance clock (Z − Y only) can land on a different year — see /learn Quantum Threats → HNFL workshop.',
      },
    ],
    [dataLifetime, credentialValidity, migrationTime, crqcYear]
  )

  return (
    <section
      className="glass-panel glass-panel-row p-4 mb-4"
      aria-labelledby="threat-economics-heading"
      data-testid="threat-economics-header"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 flex-1 basis-60 items-start gap-3">
          <ShieldAlert size={20} className="text-primary mt-0.5 shrink-0" aria-hidden="true" />
          <div>
            <Heading
              id="threat-economics-heading"
              className="type-section-title flex flex-wrap items-center gap-2"
            >
              Threat Economics
              <Chip
                family="category"
                word={`Phase ${THREAT_ECONOMICS_PHASE_DEF.number} · ${THREAT_ECONOMICS_PHASE_DEF.name}`}
              />
            </Heading>
            <p className="type-small text-muted-foreground mt-0.5">
              Why quantum threats have a clock: the two attacker business models and Mosca&apos;s
              migration deadline.
            </p>
          </div>
        </div>
      </div>

      {/* HNDL vs HNFL framing — always visible */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
        <div className="rounded-2xl border border-border bg-muted/30 p-3">
          <div className="type-small font-bold text-foreground">
            HNDL — Harvest Now, Decrypt Later
          </div>
          <p className="type-small text-muted-foreground mt-1">
            Attacker records encrypted traffic today and decrypts it once a CRQC exists. Threatens{' '}
            <strong className="text-foreground">confidentiality</strong>; the clock is your
            data&apos;s secrecy lifetime.
          </p>
          <a
            href="https://www.federalreserve.gov/econres/feds/harvest-now-decrypt-later-examining-post-quantum-cryptography-and-the-data-privacy-risks-for-distributed-ledger-networks.htm"
            target="_blank"
            rel="noopener noreferrer"
            className="type-small text-muted-foreground hover:text-primary hover:underline mt-1 inline-block"
          >
            Source: Federal Reserve FEDS 2025-093 (Mascelli &amp; Rodden)
          </a>
        </div>
        <div className="rounded-2xl border border-border bg-muted/30 p-3">
          <div className="type-small font-bold text-foreground">
            HNFL — Harvest/Tamper Now, Forge Later
          </div>
          <p className="type-small text-muted-foreground mt-1">
            Attacker waits for a CRQC, recovers a signing key, then forges signatures on new or old
            messages that verifiers still trusting that key will accept. Threatens{' '}
            <strong className="text-foreground">authenticity</strong>; the clock is your
            credential&apos;s validity period.
          </p>
        </div>
      </div>

      {/* Mosca mini-calc — collapsible. Two clocks (one per model) sharing Y + Z. */}
      <Expander
        compact
        open={expanded}
        onOpenChange={setExpanded}
        title={expanded ? 'Hide' : 'Mosca calculator'}
        className="mt-3"
        panelProps={{ id: 'threat-economics-body' }}
      >
        <div className="mt-3 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <PairedSlider
              id="te-data-lifetime"
              label="Data lifetime (X) · HNDL"
              min={1}
              max={75}
              value={dataLifetime}
              onChange={setDataLifetime}
              suffix="y"
            />
            <PairedSlider
              id="te-credential-validity"
              label="Credential validity (X) · HNFL"
              min={1}
              max={75}
              value={credentialValidity}
              onChange={setCredentialValidity}
              suffix="y"
            />
            <PairedSlider
              id="te-migration-time"
              label="Migration time (Y)"
              min={1}
              max={15}
              value={migrationTime}
              onChange={setMigrationTime}
              suffix="y"
            />
            <PairedSlider
              id="te-crqc-year"
              label="CRQC year (Z)"
              min={2028}
              max={2045}
              value={crqcYear}
              onChange={setCrqcYear}
            />
          </div>

          {/* One deadline row per threat model */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            {rows.map((row) => {
              const urgencyKey = urgencyFor(row.deadline)
              // eslint-disable-next-line security/detect-object-injection -- urgencyKey is the Urgency union, not user input
              const urgency = URGENCY_CONFIG[urgencyKey]
              const isOverdue = urgencyKey === 'overdue'
              return (
                <div key={row.key} className={`rounded-lg border p-3 ${urgency.bg}`}>
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <Clock size={13} className={urgency.color} aria-hidden="true" />
                    <Chip
                      family="severity"
                      word={
                        urgencyKey === 'overdue' || urgencyKey === 'critical'
                          ? 'Critical'
                          : urgencyKey === 'urgent'
                            ? 'High'
                            : 'Low'
                      }
                    />
                    <span className={`type-eyebrow font-bold ${urgency.color}`}>{urgency.label}</span>
                    <span className="type-small font-bold text-foreground">{row.label}</span>
                    <span className="type-small text-muted-foreground">
                      {isOverdue ? 'safe-start window' : 'latest safe-start year'}
                    </span>
                    {isExample && (
                      <span
                        className="ml-auto"
                        data-testid={`threat-economics-example-${row.key}`}
                      >
                        <Chip family="category" word="Example values — enter yours" />
                      </span>
                    )}
                  </div>
                  {isOverdue ? (
                    // Same "reads as a broken calculator" fix as SectorExposureHero
                    // (Grade-A Phase 2): a bare past year next to "migration deadline"
                    // looks like an upcoming date. Say explicitly it already closed,
                    // right on the headline — the computed year still renders in full.
                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                      <span className={`type-eyebrow font-bold ${urgency.color}`}>Closed in</span>
                      <span className={`type-stat ${urgency.color}`}>{row.deadline}</span>
                    </div>
                  ) : (
                    <div className={`type-stat ${urgency.color}`}>{row.deadline}</div>
                  )}
                  <p className="type-small text-muted-foreground mt-1">
                    {urgencyMessage(row.deadline, row.atRiskPhrase)}
                  </p>
                  <div className="mt-2 border-t border-border/60 pt-2">
                    <div className="type-code text-foreground">
                      {crqcYear} &minus; {row.x} &minus; {migrationTime} = {row.deadline}
                    </div>
                    <div className="type-small text-muted-foreground mt-0.5">
                      Z &minus; X &minus; Y = latest safe-start year ({row.xLabel}). If X + Y &gt;
                      (Z &minus; today), the model flags a potential exposure window; it does not
                      prove collection or compromise.
                    </div>
                    {row.note && (
                      <div className="type-small text-muted-foreground/80 mt-1 italic">
                        {row.note}
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </Expander>
    </section>
  )
}
