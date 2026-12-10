// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The dossier of one threat: what the one record viewer shows in its type detail slot (V6). The
 * header, the actions (Copy link, Ask Assistant, Endorse, Flag, Close) and the summary are the
 * viewer's own; this holds what is particular to a threat.
 */
import React, { useMemo } from 'react'
import {
  ShieldAlert,
  Lock,
  Cpu,
  ExternalLink,
  BookOpen,
  ShieldCheck,
  ClipboardCheck,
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
  Earth,
} from 'lucide-react'
import { Link, useNavigate } from 'react-router'
import { Chip, RoleButton, verbLabel } from '@/components/grammar'
import type { ThreatItem } from '../../data/threatsData'
import {
  candidateResponseMaturityText,
  sitePriorityRationale,
} from '@/data/threatEducationalAssessment'
import { MODULE_CATALOG } from '../PKILearning/moduleData'
import { threatStandardLinks } from '@/data/threatRelatedStandards'
import { THREAT_RECORD_TYPE_LABELS, getThreatRecordType } from '@/data/threatRecordTypes'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { ThreatResponsePractice } from '@/components/Threats/ThreatResponsePractice'
import { getSocUseCases, getIrPlaybooks, getShorTier, SHOR_TIER_DEFS } from './threatClassification'
import { formatSocCite, SOC_CTI_SECTION, SOC_LEARN_MODULE_HREF } from '@/data/socQuantumPlaybook'
import { getAttackProfiles } from '@/data/implementationAttackProfiles'
import { attackProfileId } from '@/components/Algorithms/attackDeepLink'
import { NOT_YET_SPECIFIED } from '@/data/threatRowRules'
import { worldThreatHref } from '@/components/World/worldHref'
import {
  claimsCheckedText,
  formatSourceCaveat,
  getSourceCaveat,
  getThreatLineage,
  secondSourceLines,
  sourceFactLines,
  sourceIdentityText,
} from '@/data/threatClaimStatus'
import type { ThreatDetailTab } from './threatsUrlParams'
import { classChipProps, severityChipProps } from './threatGrammar'

/** An at-risk / PQC field, or an honest "not yet specified" when blank. */
const SpecifiedOrNot = ({ value }: { value: string }) =>
  value.trim() ? (
    <p className="text-sm font-mono text-foreground/80 break-words">{value}</p>
  ) : (
    <p className="text-sm italic text-muted-foreground">{NOT_YET_SPECIFIED}</p>
  )

interface ThreatDetailBodyProps {
  threat: ThreatItem
  /** Controlled Detection / Response tab (the Threats page backs it with `?threattab=`). */
  detailTab?: ThreatDetailTab
  onDetailTabChange?: (tab: ThreatDetailTab) => void
  /** The pointer to the CRQC Threat Horizon: closes the viewer and scrolls to it. */
  onJumpToHorizon?: () => void
}

export const ThreatDetailBody: React.FC<ThreatDetailBodyProps> = ({
  threat,
  detailTab,
  onDetailTabChange,
  onJumpToHorizon,
}) => {
  // Implementation-attack surface of the recommended PQC replacement(s) — cross-linked
  // from the single-source attack-profile data (no duplication of the Algorithms tab).
  const replacementAttackProfiles = useMemo(
    () => getAttackProfiles(threat.pqcReplacement),
    [threat.pqcReplacement]
  )

  const sourceCaveat = useMemo(
    () => getSourceCaveat(threat.threatId, threat.secondarySources),
    [threat.threatId, threat.secondarySources]
  )
  const secondSources = useMemo(
    () => secondSourceLines(threat.secondarySources),
    [threat.secondarySources]
  )
  const lineage = useMemo(() => getThreatLineage(threat.threatId), [threat.threatId])
  const claimsLine = claimsCheckedText(lineage)
  const sourceFacts = sourceFactLines(threat)
  const navigate = useNavigate()

  return (
    <div className="space-y-6" data-testid="threat-detail-body">
      <p className="text-xs leading-relaxed text-muted-foreground">
        <span className="font-semibold text-foreground/80">Why this site priority: </span>
        {sitePriorityRationale(threat)}
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-muted/30 p-4 rounded-lg border border-border/50">
          <h3 className="type-eyebrow text-status-error flex items-center gap-2 mb-2">
            <Lock size={14} /> At-Risk Cryptography
          </h3>
          <SpecifiedOrNot value={threat.cryptoAtRisk} />
        </div>

        <div className="bg-primary/10 p-4 rounded-lg border border-primary/20">
          <h3 className="type-eyebrow flex items-center gap-2 font-display text-heading mb-2">
            <Cpu size={14} /> Candidate response
          </h3>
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
          <h3 className="type-eyebrow text-status-warning flex items-center gap-2 mb-2">
            <ShieldAlert size={14} /> Implementation pitfalls of the PQC replacement
          </h3>
          <p className="text-xs text-muted-foreground mb-3">
            Migrating the algorithm isn&apos;t enough — these PQC algorithms have documented
            implementation-level attack surfaces (side-channel, fault injection, RNG). Harden
            against them during rollout.
          </p>
          <div className="space-y-1.5">
            {replacementAttackProfiles.map((p) => {
              const evidence = p.attacks.filter((a) => a.status === 'yes').length
              return (
                <div key={p.algorithm} className="flex items-center justify-between gap-2 text-xs">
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
            className="mt-3 inline-flex items-center gap-1 text-xs text-primary hover:underline"
          >
            Full attack profiles &amp; countermeasures <ArrowRight size={12} />
          </Link>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4">
        <div>
          <h3 className="type-eyebrow text-muted-foreground mb-2">Site teaching priority</h3>
          <div className="flex flex-wrap items-center gap-2">
            <Chip family="category" word={THREAT_RECORD_TYPE_LABELS[getThreatRecordType(threat)]} />
            <Chip {...severityChipProps(threat.criticality)} />
            {/* Derived dimensions — Threats #2 (class) / #4 (Shor tier) */}
            <Chip {...classChipProps(threat)} />
            <Chip family="category" word={SHOR_TIER_DEFS[getShorTier(threat)].short} />
          </div>
          {/* Shor-resource tier explanation — Threats #4 */}
          <p className="text-xs text-muted-foreground mt-2">
            {SHOR_TIER_DEFS[getShorTier(threat)].blurb}
          </p>
          <p className="mt-1 type-small leading-relaxed text-muted-foreground">
            The priority label is an editorial aid based on consequence, exposure horizon and
            migration difficulty. It is not a likelihood score or an assessment of your estate.
          </p>
        </div>
      </div>

      {/* Evidence — lineage, not scores (ruling R2 / UX-4). What the
        reader can check: is the cited document the one this row names,
        how many of the row's claims it was found to state, which
        approved second sources state the rest, and when the row was
        last verified. No extraction-confidence or "accuracy"
        percentages: those were scores about the extraction, not
        evidence about the claim. data_quality_notes is NOT rendered —
        it is the maintenance log, written for maintainers. */}
      <div className="pt-4 border-t border-border">
        <h3 className="type-eyebrow text-muted-foreground flex items-center gap-2 mb-2">
          <ShieldCheck size={14} className="text-primary" /> Evidence
        </h3>
        {threat.sourceUrl ? (
          <a
            href={threat.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-start gap-2 text-primary hover:underline text-sm break-words"
          >
            <ExternalLink size={14} className="mt-0.5 shrink-0" />
            <span>
              {threat.mainSource || 'View Source'}
              {threat.sourceMirrorOf && (
                <span className="text-muted-foreground"> (mirror of {threat.sourceMirrorOf})</span>
              )}
            </span>
          </a>
        ) : (
          threat.mainSource && <p className="text-sm text-foreground">{threat.mainSource}</p>
        )}
        <ul className="mt-2 space-y-1 text-xs text-muted-foreground leading-relaxed">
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
            <span>{sourceIdentityText(lineage)}</span>
          </li>
          {claimsLine && (
            <li className="flex items-start gap-1.5">
              <ListChecks size={12} className="mt-0.5 shrink-0" aria-hidden="true" />
              <span>{claimsLine}</span>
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
              <span>Last verified {threat.lastVerified}</span>
            </li>
          )}
        </ul>
        {/* Reader caveat from the claim ledger: the cited document
            does not itself state this entry's quantum-specific
            points. Never "the source disagrees" — see
            threatClaimStatus.ts. */}
        {sourceCaveat && (
          <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
            {formatSourceCaveat(sourceCaveat)}
          </p>
        )}
        {/* Approved second sources: an independent document checked
            word for word to state these claims (review queue). */}
        {secondSources.map((s) => (
          <p key={s.ref} className="mt-2 text-xs text-muted-foreground leading-relaxed">
            <Link
              to={`/library?ref=${encodeURIComponent(s.ref)}`}
              className="text-primary hover:underline"
            >
              {s.text}
            </Link>
          </p>
        ))}
      </div>

      {/* Detection / SOC + Incident-Response — Threats #3 / #6 */}
      <div className="pt-4 border-t border-border mt-4">
        <h3 className="type-eyebrow text-muted-foreground flex items-center gap-2 mb-2">
          <Radar size={14} className="text-primary" /> Educational Detection &amp; Response Examples
        </h3>
        <Tabs
          defaultValue="detection"
          value={detailTab}
          onValueChange={(v) => onDetailTabChange?.(v as ThreatDetailTab)}
        >
          <TabsList>
            <TabsTrigger value="detection" className="gap-1.5">
              <Radar size={13} aria-hidden="true" /> Detection / SOC
            </TabsTrigger>
            <TabsTrigger value="response" className="gap-1.5">
              <Siren size={13} aria-hidden="true" /> Incident Response
            </TabsTrigger>
          </TabsList>

          <TabsContent value="detection">
            <p className="text-xs text-muted-foreground mb-3">
              Site-mapped examples for this threat class, drawn from the self-published Applied
              Quantum PQC Migration Framework v3.0. Treat them as teaching prompts to adapt and
              validate, not authoritative control requirements.
            </p>
            <ul className="space-y-2.5">
              {getSocUseCases(threat).map((uc) => (
                <li key={uc.id} className="bg-muted/30 rounded-lg border border-border/50 p-3">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="type-small font-bold px-1.5 py-0.5 rounded bg-primary/10 text-primary border border-primary/20">
                      {uc.code}
                    </span>
                    <span className="text-xs font-semibold text-foreground">{uc.title}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">{uc.summary}</p>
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
          </TabsContent>

          <TabsContent value="response">
            <p className="text-xs text-muted-foreground mb-3">
              Site-mapped incident-response examples from the same self-published source. Validate
              triggers, evidence and escalation paths against your own procedures.
            </p>
            <ul className="space-y-2.5">
              {getIrPlaybooks(threat).map((pb) => (
                <li key={pb.id} className="bg-muted/30 rounded-lg border border-border/50 p-3">
                  <div className="flex items-center gap-2 mb-1">
                    <Siren size={14} className="text-status-error shrink-0" />
                    <span className="text-sm font-semibold text-foreground">
                      Playbook {pb.number}: {pb.title}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mb-1">
                    <span className="font-semibold text-foreground/80">Trigger:</span> {pb.trigger}
                  </p>
                  <p className="text-xs text-muted-foreground">{pb.summary}</p>
                  <p className="type-small text-muted-foreground mt-1">
                    Source: {formatSocCite(pb.source)}
                  </p>
                </li>
              ))}
            </ul>
            <Link
              to={SOC_LEARN_MODULE_HREF}
              className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-primary/10 text-primary border border-primary/20 rounded-lg hover:bg-primary/20 transition-colors"
            >
              Learn: SOC Implementation for PQC
              <ArrowRight size={12} />
            </Link>
          </TabsContent>
        </Tabs>
      </div>

      <ThreatResponsePractice threatId={threat.threatId} />
      {threatStandardLinks(threat).length > 0 && (
        <div className="pt-4 border-t border-border mt-4">
          <h3 className="type-eyebrow text-muted-foreground flex items-center gap-2 mb-2">
            <Library size={14} /> Related standards
          </h3>
          <div className="flex flex-wrap gap-2">
            {threatStandardLinks(threat).map((std) => (
              <Link
                key={std.id}
                to={std.deepLink}
                title={std.title}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs transition-colors bg-chip text-chip-foreground font-bold border-2 border-ink hover:bg-highlight hover:text-heading"
              >
                <Library size={11} />
                {std.id}
              </Link>
            ))}
          </div>
        </div>
      )}
      {threat.relatedModules && threat.relatedModules.length > 0 && (
        <div className="pt-4 border-t border-border mt-4">
          <h3 className="type-eyebrow text-muted-foreground flex items-center gap-2 mb-2">
            <BookOpen size={14} /> Learn More
          </h3>
          <div className="flex flex-wrap gap-2">
            {threat.relatedModules.map((slug) => {
              // eslint-disable-next-line security/detect-object-injection
              const mod = MODULE_CATALOG[slug]
              if (!mod) return null
              return (
                <Link
                  key={slug}
                  to={`/learn/${slug}`}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary border border-primary/20 hover:bg-primary/20 transition-colors"
                >
                  <BookOpen size={11} />
                  {mod.title}
                </Link>
              )
            })}
          </div>
        </div>
      )}
      <div className="pt-4 border-t border-border mt-4">
        <Link
          to={worldThreatHref(threat.threatId)}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
          data-testid="threat-world-link"
        >
          <Earth size={14} aria-hidden />
          See it in the World
        </Link>
        <p className="text-xs text-muted-foreground mt-1">
          Opens the City building that lists this record.
        </p>
      </div>
      {/* Run Assessment CTA — part of the scrolling content now (UX-19).
        It used to sit outside the scroll pane, pinned above the footer,
        permanently covering ~90px of the dialog on every threat. */}
      <div className="pt-4 border-t border-border mt-4">
        <div className="p-4 rounded-lg border border-primary/20 bg-primary/5 flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-foreground flex items-center gap-1.5">
              <ClipboardCheck size={14} className="text-primary shrink-0" />
              Does this threat apply to your organization?
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">
              Run the PQC Risk Assessment to see your exposure score and migration priorities.
            </p>
          </div>
          <RoleButton emphasis="primary" dense onClick={() => navigate('/assess')}>
            {verbLabel('tryIt')}
          </RoleButton>
        </div>
      </div>
    </div>
  )
}
