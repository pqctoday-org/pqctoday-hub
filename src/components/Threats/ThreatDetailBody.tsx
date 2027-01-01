// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The dossier of one threat: what the one record viewer shows in its type detail slot (V6) and
 * its Source & trust slot (V7). The header, the actions (Copy link, Ask Assistant, Endorse, Flag,
 * Close), the summary and NextAction are the viewer's own; this holds what is particular to a
 * threat.
 */
import React, { useEffect, useMemo, useRef, useState } from 'react'
import {
  ShieldAlert,
  Lock,
  Cpu,
  ExternalLink,
  BookOpen,
  ShieldCheck,
  ArrowRight,
  BookCheck,
  CalendarCheck,
  Landmark,
  CheckCircle2,
  CircleDashed,
  ListChecks,
  Library,
  Radar,
  Siren,
} from 'lucide-react'
import { Link } from 'react-router'
import { Chip, Heading, HeadingLevelBelow, PageTabBar, useHeadingLevel } from '@/components/grammar'
import type { ThreatItem } from '../../data/threatsData'
import {
  candidateResponseMaturityText,
  sitePriorityRationale,
} from '@/data/threatEducationalAssessment'
import { AI_ATTACK_RECORDS } from '@/data/aiAttackRecords'
import { MODULE_CATALOG } from '../PKILearning/moduleData'
import { formatDate } from '@/lib/format'
import { findStandard } from '@/data/standardsRegistry'
import { threatStandardLinks } from '@/data/threatRelatedStandards'
import {
  THREAT_RECORD_TYPE_LABELS,
  getThreatRecordType,
  isImplementationAttack,
} from '@/data/threatRecordTypes'
import { isOwnSource, threatSourceKindLine, threatSourceRecord } from '@/data/threatSourceRecord'
import { ThreatResponsePractice } from '@/components/Threats/ThreatResponsePractice'
import { getSocUseCases, getIrPlaybooks, getShorTier, SHOR_TIER_DEFS } from './threatClassification'
import {
  formatSocCite,
  SOC_CTI_SECTION,
  SOC_FRAMEWORK_REF,
  SOC_LEARN_MODULE_HREF,
} from '@/data/socQuantumPlaybook'
import { getReplacementAttackProfiles } from '@/data/implementationAttackProfiles'
import { attackProfileId } from '@/components/Algorithms/attackDeepLink'
import { NOT_YET_SPECIFIED } from '@/data/threatRowRules'
import {
  claimsCheckedText,
  formatSourceCaveat,
  getSourceCaveat,
  getThreatLineage,
  secondSourceLines,
  sourceFactLines,
  sourceIdentityText,
} from '@/data/threatClaimStatus'
import { aiAttacksHref, type ThreatDetailTab } from './threatsUrlParams'
import { sourceRecordLabel } from './sourceRecordLabel'
import { threatChangeLine } from './threatChangeLine'
import { classChipProps, severityChipProps } from './threatGrammar'
import { LandscapeLinks } from './LandscapeLinks'
import { ThreatWorldLinks } from './ThreatWorldLinks'

/** An at-risk / PQC field, or an honest "not yet specified" when blank. */
const SpecifiedOrNot = ({ value }: { value: string }) =>
  value.trim() ? (
    <p className="type-body text-foreground/80 break-words">{value}</p>
  ) : (
    <p className="type-body italic text-muted-foreground">{NOT_YET_SPECIFIED}</p>
  )

interface ThreatDetailBodyProps {
  threat: ThreatItem
  /** Controlled Detection / Response tab (the Threats page backs it with `?threattab=`). */
  detailTab?: ThreatDetailTab
  onDetailTabChange?: (tab: ThreatDetailTab) => void
  /** The pointer to the CRQC Threat Horizon: closes the viewer and scrolls to it. */
  onJumpToHorizon?: () => void
}

const DETAIL_TABS = [
  { slug: 'detection', label: 'Detection / SOC' },
  { slug: 'response', label: 'Incident Response' },
]

export const ThreatDetailBody: React.FC<ThreatDetailBodyProps> = ({
  threat,
  detailTab,
  onDetailTabChange,
  onJumpToHorizon,
}) => {
  // Support both controlled (?threattab=) and uncontrolled usage (e.g. Compliance For You).
  const [internalTab, setInternalTab] = useState<ThreatDetailTab>('detection')
  const controlled = detailTab !== undefined && onDetailTabChange !== undefined
  const activeTab: ThreatDetailTab = controlled ? detailTab : internalTab
  const handleTabChange = (slug: string) => {
    const next = slug as ThreatDetailTab
    if (controlled) onDetailTabChange(next)
    else setInternalTab(next)
  }

  // Implementation-attack surface of the recommended PQC replacement(s) — cross-linked
  // from the single-source attack-profile data (no duplication of the Algorithms tab).
  const replacementAttackProfiles = useMemo(
    () => getReplacementAttackProfiles(threat.pqcReplacement),
    [threat.pqcReplacement]
  )

  const changeLine = threatChangeLine(threat)

  // A record opens at its top. The tab bar below brings its chosen tab into view when it appears,
  // which scrolls the viewer past the description; this effect runs after the tab bar's own.
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const scroller = root.current?.closest('[data-slot="V6"]')?.parentElement
    if (scroller) scroller.scrollTop = 0
  }, [threat.threatId])

  return (
    <div ref={root} className="space-y-6" data-testid="threat-detail-body">
      {changeLine && (
        <p className="type-small text-foreground" data-testid="threat-change">
          {changeLine}
        </p>
      )}
      <p className="type-small leading-relaxed text-muted-foreground">
        <span className="font-semibold text-foreground/80">Why this site priority: </span>
        {sitePriorityRationale(threat)}
      </p>

      <LandscapeLinks industry={threat.industry} />
      <ThreatWorldLinks threat={threat} />
      {AI_ATTACK_RECORDS.some((r) => r.industry === threat.industry) && (
        <Link
          to={`${aiAttacksHref()}&industry=${encodeURIComponent(threat.industry)}`}
          className="inline-flex items-center gap-1.5 type-body font-medium text-primary hover:underline max-md:min-h-touch"
        >
          <ArrowRight size={14} className="shrink-0" aria-hidden="true" />
          <span>AI cases in this sector: {threat.industry}</span>
        </Link>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-muted/30 p-4 rounded-lg border border-border/50">
          <Heading className="type-eyebrow text-status-error flex items-center gap-2 mb-2">
            <Lock size={14} aria-hidden="true" /> At-Risk Cryptography
          </Heading>
          <SpecifiedOrNot value={threat.cryptoAtRisk} />
        </div>

        <div className="bg-primary/10 p-4 rounded-lg border border-primary/20">
          <Heading className="type-eyebrow flex items-center gap-2 font-display text-heading mb-2">
            <Cpu size={14} aria-hidden="true" /> Candidate response
          </Heading>
          <SpecifiedOrNot value={threat.pqcReplacement} />
          {threat.pqcReplacement.trim() && (
            <p className="mt-1 type-small text-muted-foreground">
              {candidateResponseMaturityText(threat)} Validate applicability against the linked
              authority and your system context.
            </p>
          )}
        </div>
      </div>

      {replacementAttackProfiles.length > 0 && (
        <div className="bg-status-warning/10 p-4 rounded-lg border border-status-warning/20">
          <Heading className="type-eyebrow text-status-warning flex items-center gap-2 mb-2">
            <ShieldAlert size={14} aria-hidden="true" /> Implementation pitfalls of the PQC
            replacement
          </Heading>
          <p className="type-small text-muted-foreground mb-3">
            Migrating the algorithm isn&apos;t enough — these PQC algorithms have documented
            implementation-level attack surfaces (side-channel, fault injection, RNG). Harden
            against them during rollout.
          </p>
          <div className="space-y-1.5">
            {replacementAttackProfiles.map((p) => {
              const evidence = p.attacks.filter((a) => a.status === 'yes').length
              return (
                <div
                  key={p.algorithm}
                  className="flex items-center justify-between gap-2 type-small"
                >
                  <span className="font-medium text-foreground">{p.algorithm}</span>
                  <span className="text-muted-foreground">
                    {evidence} attack {evidence === 1 ? 'category' : 'categories'} with evidence
                  </span>
                </div>
              )
            })}
          </div>
          <Link
            to={
              // One replacement → open its profile directly (?attack= takes the
              // profile id); several → the attacks section unfiltered.
              replacementAttackProfiles.length === 1
                ? `/algorithms?tab=validation&section=attacks&attack=${encodeURIComponent(attackProfileId(replacementAttackProfiles[0]))}`
                : '/algorithms?tab=validation&section=attacks'
            }
            className="mt-3 inline-flex items-center gap-1 type-small text-primary hover:underline max-md:min-h-touch"
          >
            Full attack profiles &amp; countermeasures <ArrowRight size={12} aria-hidden="true" />
          </Link>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4">
        <div>
          <Heading className="type-eyebrow text-muted-foreground mb-2">
            Site teaching priority
          </Heading>
          <div className="flex flex-wrap items-center gap-2">
            <Chip family="category" word={THREAT_RECORD_TYPE_LABELS[getThreatRecordType(threat)]} />
            <Chip {...severityChipProps(threat.criticality)} />
            {/* Derived dimensions — Threats #2 (class) / #4 (Shor tier) */}
            {!isImplementationAttack(threat) && <Chip {...classChipProps(threat)} />}
            <Chip family="category" word={SHOR_TIER_DEFS[getShorTier(threat)].short} />
          </div>
          {isImplementationAttack(threat) && (
            <p className="type-small text-foreground mt-2">
              This is an attack on how the algorithm is implemented. It does not need a quantum
              computer.
            </p>
          )}
          {/* Shor-resource tier explanation — Threats #4 */}
          <p className="type-small text-muted-foreground mt-2">
            {SHOR_TIER_DEFS[getShorTier(threat)].blurb}
          </p>
          <p className="mt-1 type-small leading-relaxed text-muted-foreground">
            The priority label is an editorial aid based on consequence, exposure horizon and
            migration difficulty. It is not a likelihood score or an assessment of your estate.
          </p>
        </div>
      </div>

      {/* Detection / SOC + Incident-Response — Threats #3 / #6 */}
      <div className="pt-4 border-t border-border mt-4">
        <Heading className="type-eyebrow text-muted-foreground flex items-center gap-2 mb-2">
          <Radar size={14} className="text-primary" aria-hidden="true" /> Educational Detection
          &amp; Response Examples
        </Heading>
        <PageTabBar
          tabs={DETAIL_TABS}
          value={activeTab}
          onChange={handleTabChange}
          label="Detection and incident response examples"
          tabId={(slug) => `threat-detail-tab-${slug}`}
          panelId={(slug) => `threat-detail-panel-${slug}`}
          className="mb-3"
        />

        {activeTab === 'detection' ? (
          <div
            role="tabpanel"
            id="threat-detail-panel-detection"
            aria-labelledby="threat-detail-tab-detection"
            tabIndex={0}
          >
            <p className="type-small text-muted-foreground mb-3">
              Examples we matched to this kind of threat, from the self-published{' '}
              <Link
                to={findStandard(SOC_FRAMEWORK_REF)?.deepLink ?? '/library'}
                className="text-primary hover:underline"
              >
                Applied Quantum PQC Migration Framework v3.0
              </Link>
              . Treat them as teaching prompts to adapt and validate, not authoritative control
              requirements.
            </p>
            <ul className="space-y-2.5">
              {getSocUseCases(threat).map((uc) => (
                <li key={uc.id} className="bg-muted/30 rounded-lg border border-border/50 p-3">
                  <p className="type-small font-semibold text-foreground mb-1">{uc.title}</p>
                  <p className="type-small text-muted-foreground">{uc.summary}</p>
                  <p className="type-small text-muted-foreground mt-1">
                    Source: {formatSocCite(uc.source)}
                    {uc.sourceHeading !== uc.title && (
                      <> (titled &ldquo;{uc.sourceHeading}&rdquo; in v3.0)</>
                    )}
                  </p>
                </li>
              ))}
            </ul>
            <p className="type-small text-muted-foreground mt-3">
              Tracking progress toward a CRQC is threat intelligence, not a detection use case (
              {SOC_CTI_SECTION.title}, {formatSocCite(SOC_CTI_SECTION.source)}) — see the{' '}
              <a
                href="#crqc-threat-horizon"
                onClick={(e) => {
                  e.preventDefault()
                  onJumpToHorizon?.()
                }}
                className="text-primary hover:underline"
              >
                CRQC Threat Horizon
              </a>{' '}
              on this page.
            </p>
          </div>
        ) : (
          <div
            role="tabpanel"
            id="threat-detail-panel-response"
            aria-labelledby="threat-detail-tab-response"
            tabIndex={0}
          >
            <p className="type-small text-muted-foreground mb-3">
              Incident-response examples we matched to this kind of threat, from the self-published{' '}
              <Link
                to={findStandard(SOC_FRAMEWORK_REF)?.deepLink ?? '/library'}
                className="text-primary hover:underline"
              >
                Applied Quantum PQC Migration Framework v3.0
              </Link>
              . Validate triggers, evidence and escalation paths against your own procedures.
            </p>
            <ul className="space-y-2.5">
              {getIrPlaybooks(threat).map((pb) => (
                <li key={pb.id} className="bg-muted/30 rounded-lg border border-border/50 p-3">
                  <div className="flex items-center gap-2 mb-1">
                    <Siren size={14} className="text-status-error shrink-0" aria-hidden="true" />
                    <span className="type-body font-semibold text-foreground">
                      Playbook {pb.number}: {pb.title}
                    </span>
                  </div>
                  <p className="type-small text-muted-foreground mb-1">
                    <span className="font-semibold text-foreground/80">Trigger:</span> {pb.trigger}
                  </p>
                  <p className="type-small text-muted-foreground">{pb.summary}</p>
                  <p className="type-small text-muted-foreground mt-1">
                    Source: {formatSocCite(pb.source)}
                  </p>
                </li>
              ))}
            </ul>
            <Link
              to={SOC_LEARN_MODULE_HREF}
              className="mt-3 inline-flex items-center gap-1.5 type-small font-semibold text-primary hover:underline max-md:min-h-touch"
            >
              Learn: SOC Implementation for PQC
              <ArrowRight size={12} aria-hidden="true" />
            </Link>
          </div>
        )}
      </div>

      <ThreatResponsePractice threatId={threat.threatId} />
    </div>
  )
}

/**
 * V7 Source & trust slot for a threat: lineage evidence, source caveat, approved second sources,
 * and quiet inline reading links (standards and lessons) — keeping evidence,
 * limits, and further reading in ladder order after the technical dossier.
 */
export const ThreatSourceAndTrust: React.FC<{ threat: ThreatItem }> = ({ threat }) => {
  const headingLevel = useHeadingLevel()
  const sourceCaveat = useMemo(
    () => getSourceCaveat(threat.threatId, threat.secondarySources),
    [threat.threatId, threat.secondarySources]
  )
  const secondSources = useMemo(
    // The cited source is named above: listing it again as another document would repeat it.
    () => secondSourceLines(threat.secondarySources?.filter((s) => !isOwnSource(threat, s.ref))),
    [threat]
  )
  const lineage = useMemo(
    () =>
      getThreatLineage(
        threat.threatId,
        threat.secondarySources?.filter((s) => isOwnSource(threat, s.ref)).flatMap((s) => s.claims)
      ),
    [threat]
  )
  const claimsLine = claimsCheckedText(lineage, secondSources.length > 0)
  const sourceFacts = sourceFactLines(threat)
  const sourceKind = threatSourceKindLine(threat)
  const sourceRecord = threatSourceRecord(threat)
  const standards = useMemo(() => threatStandardLinks(threat), [threat])
  const modules = useMemo(
    () =>
      (threat.relatedModules ?? [])
        .map((slug) => {
          // eslint-disable-next-line security/detect-object-injection
          const mod = MODULE_CATALOG[slug]
          return mod ? { slug, title: mod.title } : null
        })
        .filter((m): m is { slug: string; title: string } => m !== null),
    [threat.relatedModules]
  )

  return (
    <HeadingLevelBelow level={headingLevel}>
      <div className="mt-2 space-y-4">
        {/* Evidence — lineage, not scores (ruling R2 / UX-4). */}
        <div>
          <Heading className="type-eyebrow text-muted-foreground flex items-center gap-2 mb-2">
            <ShieldCheck size={14} className="text-primary" aria-hidden="true" /> Evidence
          </Heading>
          {threat.sourceUrl ? (
            <a
              href={threat.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-start gap-2 text-primary hover:underline type-body break-words"
            >
              <ExternalLink size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
              <span>
                {threat.mainSource || 'View Source'}
                {threat.sourceMirrorOf && (
                  <span className="text-muted-foreground">
                    {' '}
                    (mirror of {threat.sourceMirrorOf})
                  </span>
                )}
              </span>
            </a>
          ) : (
            threat.mainSource && <p className="type-body text-foreground">{threat.mainSource}</p>
          )}
          {sourceRecord && (
            <p className="mt-1 type-small" data-testid="threat-source-record">
              <Link
                to={sourceRecord.record.deepLink}
                className="inline-flex items-start gap-2 font-semibold text-primary hover:underline max-md:min-h-touch"
              >
                <Library size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
                <span>{sourceRecordLabel(sourceRecord.record.id, sourceRecord.record.title)}</span>
              </Link>
              {sourceRecord.matchedBy === 'title' && (
                <span className="block text-muted-foreground">
                  The same title, saved from another address.
                </span>
              )}
              {sourceRecord.matchedBy === 'newer' && (
                <span className="block text-muted-foreground">
                  A newer version of the document this record cites.
                </span>
              )}
            </p>
          )}
          {!sourceRecord && threat.sourceUrl && (
            <p className="mt-1 type-small text-muted-foreground" data-testid="threat-source-direct">
              This document is not in our Library. The link above opens it on its publisher&apos;s
              website, {new URL(threat.sourceUrl).hostname.replace(/^www\./, '')}.
            </p>
          )}
          <ul className="mt-2 space-y-1 type-small text-muted-foreground leading-relaxed">
            <li className="flex items-start gap-1.5">
              {lineage.sourceConfirmed ? (
                <CheckCircle2
                  size={12}
                  className="mt-0.5 shrink-0 text-status-success"
                  aria-hidden="true"
                />
              ) : (
                <CircleDashed size={12} className="mt-0.5 shrink-0" aria-hidden="true" />
              )}
              <span>{sourceIdentityText(lineage, threat)}</span>
            </li>
            <li className="flex items-start gap-1.5">
              <ListChecks size={12} className="mt-0.5 shrink-0" aria-hidden="true" />
              <span>{claimsLine}</span>
            </li>
            {sourceKind && (
              <li className="flex items-start gap-1.5">
                <Landmark size={12} className="mt-0.5 shrink-0" aria-hidden="true" />
                <span>{sourceKind}</span>
              </li>
            )}
            {sourceFacts.map((f) => (
              <li key={f.key} className="flex items-start gap-1.5">
                {f.key === 'peer' ? (
                  <BookCheck size={12} className="mt-0.5 shrink-0" aria-hidden="true" />
                ) : (
                  <Landmark size={12} className="mt-0.5 shrink-0" aria-hidden="true" />
                )}
                <span>{f.text}</span>
              </li>
            ))}
            {threat.lastVerified && (
              <li className="flex items-start gap-1.5">
                <CalendarCheck size={12} className="mt-0.5 shrink-0" aria-hidden="true" />
                <span>
                  Record last checked on{' '}
                  {formatDate(threat.lastVerified, 'day', { relative: false })}
                </span>
              </li>
            )}
          </ul>
          {sourceCaveat && (
            <p className="mt-2 type-small text-muted-foreground leading-relaxed">
              {formatSourceCaveat(sourceCaveat)}
            </p>
          )}
          {secondSources.map((s) => (
            <p
              key={`${s.ref}|${s.only}`}
              className="mt-2 type-small text-muted-foreground leading-relaxed"
              data-testid="second-source"
            >
              {s.only
                ? `${s.claims.charAt(0).toUpperCase()}${s.claims.slice(1)}: ${
                    s.claims.includes(' and ') ? 'these parts come' : 'this part comes'
                  } from`
                : 'Stated in'}{' '}
              <Link
                to={`/library?ref=${encodeURIComponent(s.ref)}`}
                className="text-primary hover:underline"
              >
                {findStandard(s.ref)?.title || 'another document in our Library'}
              </Link>
              {s.only ? ', not from the source named above.' : `: ${s.claims}.`}
            </p>
          ))}
        </div>

        {standards.length > 0 && (
          <div className="pt-3 border-t border-border">
            <Heading className="type-eyebrow text-muted-foreground flex items-center gap-2 mb-1.5">
              <Library size={14} aria-hidden="true" /> Related standards
            </Heading>
            <ul className="space-y-1">
              {standards.map((std) => (
                <li key={std.id} className="type-small">
                  <Link
                    to={std.deepLink}
                    className="inline-flex items-center gap-1.5 font-semibold text-primary hover:underline max-md:min-h-touch"
                  >
                    <Library size={12} className="shrink-0" aria-hidden="true" />
                    <span>{std.id}</span>
                  </Link>
                  {std.title && std.title !== std.id && (
                    <span className="text-muted-foreground"> — {std.title}</span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}

        {modules.length > 0 && (
          <div className="pt-3 border-t border-border">
            <Heading className="type-eyebrow text-muted-foreground flex items-center gap-2 mb-1.5">
              <BookOpen size={14} aria-hidden="true" /> Learn More
            </Heading>
            <ul className="flex flex-wrap gap-x-4 gap-y-1">
              {modules.map((mod) => (
                <li key={mod.slug} className="type-small">
                  <Link
                    to={`/learn/${mod.slug}`}
                    className="inline-flex items-center gap-1.5 font-medium text-primary hover:underline max-md:min-h-touch"
                  >
                    <BookOpen size={12} className="shrink-0" aria-hidden="true" />
                    <span>{mod.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </HeadingLevelBelow>
  )
}
