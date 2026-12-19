// SPDX-License-Identifier: AGPL-3.0-only
import React, { useState, useMemo } from 'react'
import {
  CRQC_ESTIMATES,
  CRQC_ESTIMATE_KIND_LABELS,
  getCrqcForecast,
} from '../data/quantumConstants'
import { EstimateClaims } from '@/components/common/EstimateClaims'
import { Chip, RoleButton, type ChipTone } from '@/components/grammar'

const CURRENT_YEAR = new Date().getFullYear()

type UrgencyKey = 'overdue' | 'critical' | 'urgent' | 'planning' | 'short-lived'

export const HNFLTimeline: React.FC = () => {
  const [credentialValidity, setCredentialValidity] = useState(20)
  const [reissuanceTime, setReissuanceTime] = useState(5)
  const [crqcYear, setCrqcYear] = useState(() => getCrqcForecast().planningYear)

  // Trust-anchor / PKI infrastructure lead-time deadline before CRQC arrives
  const reissuanceDeadline = useMemo(() => crqcYear - reissuanceTime, [crqcYear, reissuanceTime])

  const yearsRemaining = useMemo(() => reissuanceDeadline - CURRENT_YEAR, [reissuanceDeadline])

  // Latest year a classical credential of this validity can be issued without overlapping crqcYear
  const leafSwitchDeadline = useMemo(
    () => crqcYear - credentialValidity,
    [crqcYear, credentialValidity]
  )
  const leafYearsRemaining = useMemo(() => leafSwitchDeadline - CURRENT_YEAR, [leafSwitchDeadline])

  // Credential issued today expires at:
  const credentialExpiryYear = useMemo(
    () => CURRENT_YEAR + credentialValidity,
    [credentialValidity]
  )

  // Is this credential still valid when CRQC arrives? If so, it's forgeable as a live credential.
  const credentialAtRisk = useMemo(
    () => credentialExpiryYear >= crqcYear,
    [credentialExpiryYear, crqcYear]
  )

  const urgencyLevel: UrgencyKey = useMemo(() => {
    if (!credentialAtRisk) return 'short-lived'
    if (yearsRemaining < 0) return 'overdue'
    if (yearsRemaining <= 2) return 'critical'
    if (yearsRemaining <= 5) return 'urgent'
    return 'planning'
  }, [credentialAtRisk, yearsRemaining])

  const urgencyConfig: Record<
    UrgencyKey,
    {
      label: string
      chipTone: ChipTone
      color: string
      bg: string
      headlineLabel: string
      headlineYear: number
      formulaText: string
      formulaCaption: string
      message: string
    }
  > = {
    overdue: {
      label: 'OVERDUE',
      chipTone: 'critical',
      color: 'text-destructive',
      bg: 'bg-destructive/10 border-destructive/20',
      headlineLabel: 'Trust-Anchor Re-issuance Deadline',
      headlineYear: reissuanceDeadline,
      formulaText: `${crqcYear} \u2212 ${reissuanceTime} = ${reissuanceDeadline}`,
      formulaCaption: 'CRQC Year \u2212 PKI Re-issuance Lead Time',
      message: `A ${credentialValidity}-year credential issued today remains valid until ${credentialExpiryYear} (past ${crqcYear}), and the ${reissuanceTime}-year PKI migration lead-time deadline passed ${Math.abs(yearsRemaining)} year${Math.abs(yearsRemaining) === 1 ? '' : 's'} ago. Start signing inventory and CA migration review; this planning result is not evidence that a CRQC exists.`,
    },
    critical: {
      label: 'CRITICAL',
      chipTone: 'critical',
      color: 'text-destructive',
      bg: 'bg-destructive/10 border-destructive/20',
      headlineLabel: 'Trust-Anchor Re-issuance Deadline',
      headlineYear: reissuanceDeadline,
      formulaText: `${crqcYear} \u2212 ${reissuanceTime} = ${reissuanceDeadline}`,
      formulaCaption: 'CRQC Year \u2212 PKI Re-issuance Lead Time',
      message: `Only ${yearsRemaining} year${yearsRemaining === 1 ? '' : 's'} remaining before the PKI re-issuance lead-time cutoff for a ${credentialValidity}-year credential valid through ${credentialExpiryYear}. PQC signing migration must begin immediately.`,
    },
    urgent: {
      label: 'URGENT',
      chipTone: 'warn',
      color: 'text-warning',
      bg: 'bg-warning/10 border-warning/20',
      headlineLabel: 'Trust-Anchor Re-issuance Deadline',
      headlineYear: reissuanceDeadline,
      formulaText: `${crqcYear} \u2212 ${reissuanceTime} = ${reissuanceDeadline}`,
      formulaCaption: 'CRQC Year \u2212 PKI Re-issuance Lead Time',
      message: `${yearsRemaining} years remaining. Because a ${credentialValidity}-year credential issued today stays valid until ${credentialExpiryYear}, PQC CA and trust-anchor re-issuance planning should be underway.`,
    },
    planning: {
      label: 'PLANNING',
      chipTone: 'ok',
      color: 'text-success',
      bg: 'bg-success/10 border-success/20',
      headlineLabel: 'Trust-Anchor Re-issuance Deadline',
      headlineYear: reissuanceDeadline,
      formulaText: `${crqcYear} \u2212 ${reissuanceTime} = ${reissuanceDeadline}`,
      formulaCaption: 'CRQC Year \u2212 PKI Re-issuance Lead Time',
      message: `${yearsRemaining} years remaining before the ${reissuanceTime}-year PKI re-issuance window. Begin PKI inventory and PQC signing algorithm selection.`,
    },
    'short-lived': {
      label: 'EXPIRES BEFORE CRQC',
      chipTone: 'ok',
      color: 'text-success',
      bg: 'bg-success/10 border-success/20',
      headlineLabel: 'Latest Classical Leaf Issuance Cutoff',
      headlineYear: leafSwitchDeadline,
      formulaText: `${crqcYear} \u2212 ${credentialValidity} = ${leafSwitchDeadline}`,
      formulaCaption: 'CRQC Year \u2212 Credential Validity',
      message: `A ${credentialValidity}-year leaf credential issued today expires in ${credentialExpiryYear} — well before ${crqcYear} — so this certificate is not live or forgeable at CRQC arrival (${leafYearsRemaining} year${leafYearsRemaining === 1 ? '' : 's'} until newly issued ${credentialValidity}-year leaves would overlap ${crqcYear}). Separate leaf rotation from CA trust-anchor lead time: your issuing CA & trust stores still need ${reissuanceTime} year${reissuanceTime === 1 ? '' : 's'} of PKI readiness work (target CA readiness start: ${reissuanceDeadline}).`,
    },
  }

  // eslint-disable-next-line security/detect-object-injection
  const urgency = urgencyConfig[urgencyLevel]

  // Timeline visualization
  const timelineStart = Math.min(CURRENT_YEAR - 3, reissuanceDeadline - 2)
  const timelineEnd = Math.max(crqcYear + 5, credentialExpiryYear + 2)
  const timelineRange = timelineEnd - timelineStart

  const getPosition = (year: number) => ((year - timelineStart) / timelineRange) * 100

  return (
    <div className="space-y-6">
      <div>
        <h3 className="type-block-title mb-2">HNFL Credential Risk Calculator</h3>
        <p className="text-sm text-muted-foreground">
          Explore a planning scenario for re-issuing signing credentials before a selected CRQC
          year. If a CRQC can recover a classical signing key, an attacker could create new
          signatures under that key. This does not change old files or signatures; preserved
          timestamps and archive evidence can help establish their history.
        </p>
      </div>

      {/* Input controls */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-border bg-card p-4">
          <label
            htmlFor="credential-validity-slider"
            className="block text-sm font-medium text-foreground mb-2"
          >
            Credential Validity Period
          </label>
          <div className="flex items-center gap-3">
            <input
              id="credential-validity-slider"
              type="range"
              min={1}
              max={30}
              value={credentialValidity}
              onChange={(e) => setCredentialValidity(Number(e.target.value))}
              className="flex-1 accent-primary max-md:min-h-touch"
            />
            <span className="type-stat text-primary w-28 text-right">{credentialValidity} yrs</span>
          </div>
          <div className="flex justify-between text-xs text-muted-foreground mt-1">
            <span>1 year</span>
            <span>30 years</span>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {[
              { label: 'TLS cert', years: 1 },
              { label: 'Code signing', years: 3 },
              { label: 'Intermediate CA', years: 10 },
              { label: 'Root CA', years: 20 },
              { label: 'Long-lived firmware', years: 25 },
            ].map((preset) => {
              const isSelected = credentialValidity === preset.years
              return (
                <RoleButton
                  key={preset.label}
                  emphasis={isSelected ? 'primary' : 'secondary'}
                  aria-pressed={isSelected}
                  dense
                  onClick={() => setCredentialValidity(preset.years)}
                  className="text-xs"
                >
                  {preset.label} ({preset.years} yr)
                </RoleButton>
              )
            })}
          </div>
          <div className="mt-3 p-2 text-xs text-muted-foreground">
            <strong className="text-foreground">Credential expiry:</strong>{' '}
            <span
              className={credentialAtRisk ? 'text-destructive font-bold' : 'text-success font-bold'}
            >
              {credentialExpiryYear}
            </span>
            {credentialAtRisk ? (
              <span className="text-destructive"> — still valid at CRQC arrival (at risk)</span>
            ) : (
              <span className="text-success"> — expires before CRQC (lower risk)</span>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-4 space-y-6">
          <div>
            <label
              htmlFor="hnfl-crqc-year-slider"
              className="block text-sm font-medium text-foreground mb-2"
            >
              CRQC Planning Year (Scenario)
            </label>
            <div className="flex items-center gap-3">
              <input
                id="hnfl-crqc-year-slider"
                type="range"
                min={2028}
                max={2045}
                value={crqcYear}
                onChange={(e) => setCrqcYear(Number(e.target.value))}
                className="flex-1 accent-secondary max-md:min-h-touch"
              />
              <span className="type-stat text-secondary w-28 text-right">{crqcYear}</span>
            </div>
            <div className="flex justify-between text-xs text-muted-foreground mt-1">
              <span>2028</span>
              <span>2045</span>
            </div>
            <div className="mt-3 space-y-1">
              {CRQC_ESTIMATES.slice(0, 3).map((estimate) => (
                <div key={estimate.source} className="flex items-center gap-2 text-xs">
                  <span className="text-muted-foreground truncate">{estimate.source}:</span>
                  <span className="shrink-0 font-semibold text-foreground/80">
                    {CRQC_ESTIMATE_KIND_LABELS[estimate.kind]}
                  </span>
                  <span className="text-foreground/80">{estimate.confidence}</span>
                </div>
              ))}
            </div>
            <EstimateClaims estimates={CRQC_ESTIMATES.slice(0, 3)} headingLevel={4} collapsible />
            <p className="type-small text-muted-foreground mt-2">
              One published Google Quantum AI and Ethereum Foundation study estimates a secp256k1
              key-recovery circuit in minutes under its stated hardware assumptions. Read the{' '}
              <a
                href="https://quantumai.google/static/site-assets/downloads/cryptocurrency-whitepaper.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-foreground"
              >
                source study
              </a>
            </p>
          </div>

          <div className="border-t border-border pt-4">
            <label
              htmlFor="reissuance-time-slider"
              className="block text-sm font-medium text-foreground mb-1"
            >
              CA &amp; Trust-Anchor Migration Lead Time
            </label>
            <p className="text-xs text-muted-foreground mb-2">
              Years needed to stand up PQC CAs, HSM signing keys, and relying-party trust stores
              (distinct from automated leaf rotation).
            </p>
            <div className="flex items-center gap-3">
              <input
                id="reissuance-time-slider"
                type="range"
                min={1}
                max={10}
                value={reissuanceTime}
                onChange={(e) => setReissuanceTime(Number(e.target.value))}
                className="flex-1 accent-warning max-md:min-h-touch"
              />
              <span className="type-stat text-warning w-28 text-right">{reissuanceTime} yrs</span>
            </div>
            <div className="flex justify-between text-xs text-muted-foreground mt-1">
              <span>1 year</span>
              <span>10 years</span>
            </div>
          </div>
        </div>
      </div>

      {/* Result */}
      <div
        data-testid="hnfl-urgency-card"
        data-urgency={urgencyLevel}
        className={`rounded-2xl border border-border bg-card p-6 border ${urgency.bg}`}
      >
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <Chip family="category" word={urgency.label} tone={urgency.chipTone} />
              <span className="text-sm text-muted-foreground">{urgency.headlineLabel}</span>
            </div>
            <div className={`type-stat ${urgency.color}`}>{urgency.headlineYear}</div>
            <p className="text-sm text-muted-foreground mt-1">{urgency.message}</p>
          </div>
          <div className="sm:text-right shrink-0">
            <div className="text-xs text-muted-foreground">HNFL Planning Formula</div>
            <div className="font-mono text-sm text-foreground">{urgency.formulaText}</div>
            <div className="text-xs text-muted-foreground mt-1">{urgency.formulaCaption}</div>
            {!credentialAtRisk && (
              <div className="text-xs text-muted-foreground mt-2 pt-2 border-t border-border/60">
                CA trust-anchor readiness target: <strong>{reissuanceDeadline}</strong> ({crqcYear}{' '}
                &minus; {reissuanceTime})
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Visual timeline */}
      <div className="rounded-2xl border border-border bg-card p-6">
        <h4 className="type-block-title mb-4">Visual Timeline</h4>
        <div className="relative h-16">
          {/* Timeline bar */}
          <div className="absolute top-1/2 left-0 right-0 h-1 bg-border -translate-y-1/2 rounded" />

          {/* Scenario window in which an unretired classical key may be recoverable */}
          {credentialAtRisk && (
            <div
              className="absolute top-1/2 h-1 bg-destructive/30 -translate-y-1/2 rounded"
              style={{
                left: `${Math.max(0, getPosition(Math.max(crqcYear, timelineStart)))}%`,
                right: '0%',
                width: `${100 - Math.max(0, getPosition(Math.max(crqcYear, timelineStart)))}%`,
              }}
            />
          )}

          {/* Re-issuance deadline marker */}
          <div
            className="absolute top-0 bottom-0 flex flex-col items-center"
            style={{ left: `${Math.max(0, Math.min(100, getPosition(reissuanceDeadline)))}%` }}
          >
            <div className="type-small font-bold text-warning whitespace-nowrap -translate-x-1/2">
              Re-issue by
            </div>
            <div className="w-0.5 flex-1 bg-warning" />
            <div className="type-small font-bold text-warning -translate-x-1/2">
              {reissuanceDeadline}
            </div>
          </div>

          {/* Current year marker */}
          <div
            className="absolute top-0 bottom-0 flex flex-col items-center"
            style={{ left: `${getPosition(CURRENT_YEAR)}%` }}
          >
            <div className="type-small font-bold text-primary whitespace-nowrap -translate-x-1/2">
              Today
            </div>
            <div className="w-0.5 flex-1 bg-primary" />
            <div className="type-small font-bold text-primary -translate-x-1/2">{CURRENT_YEAR}</div>
          </div>

          {/* Credential expiry marker */}
          {credentialExpiryYear <= timelineEnd && credentialExpiryYear >= timelineStart && (
            <div
              className="absolute top-0 bottom-0 flex flex-col items-center"
              style={{ left: `${Math.max(0, Math.min(100, getPosition(credentialExpiryYear)))}%` }}
            >
              <div
                className={`type-small font-bold whitespace-nowrap -translate-x-1/2 ${credentialAtRisk ? 'text-destructive' : 'text-success'}`}
              >
                Cred. expires
              </div>
              <div
                className={`w-0.5 flex-1 ${credentialAtRisk ? 'bg-destructive/60' : 'bg-success/60'}`}
              />
              <div
                className={`type-small font-bold -translate-x-1/2 ${credentialAtRisk ? 'text-destructive' : 'text-success'}`}
              >
                {credentialExpiryYear}
              </div>
            </div>
          )}

          {/* CRQC marker */}
          <div
            className="absolute top-0 bottom-0 flex flex-col items-center"
            style={{ left: `${getPosition(crqcYear)}%` }}
          >
            <div className="type-small font-bold text-destructive whitespace-nowrap -translate-x-1/2">
              CRQC
            </div>
            <div className="w-0.5 flex-1 bg-destructive" />
            <div className="type-small font-bold text-destructive -translate-x-1/2">{crqcYear}</div>
          </div>
        </div>
      </div>
    </div>
  )
}
