// SPDX-License-Identifier: AGPL-3.0-only
import { SectionQuestions } from '@/components/PKILearning/common/SectionQuestions'
import React from 'react'
import { LearnSection, useSectionAnchors } from '@/components/PKILearning/common/LearnSection'
import { Link } from 'react-router'
import { InlineTooltip } from '@/components/ui/InlineTooltip'
import {
  Database,
  Layers,
  Clock,
  Globe,
  BarChart3,
  FlaskConical,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ReadingCompleteButton } from '@/components/PKILearning/ReadingCompleteButton'
import {
  SENSITIVITY_TIERS,
  RETENTION_CONFIGS,
  ESTIMATED_CRQC_YEAR,
  CURRENT_YEAR,
  computeHndlRiskYear,
} from '../data/sensitivityConstants'
import { SourcedSectionBody } from '@/components/PKILearning/common/SourcedSection'
import { STORED_DATA_SECTION } from '../data/storedDataSection'
import { CIA_PRINCIPLES_SECTION } from '../data/ciaPrinciplesSection'
import { CYBER_RESILIENCY_SECTION } from '../data/cyberResiliencySection'
import { TagChip } from '@/components/grammar'
import { HndlConfidentialityWindowVisual } from './HndlConfidentialityWindowVisual'

interface DataAssetIntroductionProps {
  onNavigateToWorkshop: () => void
}

export const DataAssetIntroduction: React.FC<DataAssetIntroductionProps> = ({
  onNavigateToWorkshop,
}) => {
  useSectionAnchors()

  return (
    <div className="space-y-8 w-full">
      {/* Section 1: Why Data Classification Matters for PQC */}
      <LearnSection
        sectionId="why-data-classification"
        icon={<Database size={24} className="text-primary" />}
        title="Why Data Classification Matters for PQC"
        defaultOpen
        bodyClassName="text-sm text-foreground/80"
      >
        <p>
          The{' '}
          <strong>
            <InlineTooltip term="HNDL">Harvest Now, Decrypt Later (HNDL)</InlineTooltip>
          </strong>{' '}
          threat means adversaries are collecting encrypted data <em>today</em> — storing it until a{' '}
          <InlineTooltip term="CRQC">
            Cryptographically Relevant Quantum Computer (CRQC)
          </InlineTooltip>{' '}
          arrives to break it. The critical question is:{' '}
          <strong>which of your data is worth harvesting?</strong>
        </p>
        <p>
          The answer depends on how sensitive the data is and how long it needs to remain
          confidential. You cannot prioritize your{' '}
          <InlineTooltip term="Post-Quantum Cryptography">PQC</InlineTooltip> migration without
          first knowing what data assets you hold, how sensitive they are, and what compliance
          frameworks govern their protection.
        </p>
        <div className="bg-muted/50 rounded-lg p-4 border border-primary/20">
          <p className="text-sm text-foreground/90">
            <a
              href="https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-37r2.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary underline"
            >
              NIST SP 800-37 Rev. 2, §§3.1–3.2
            </a>{' '}
            describes Prepare and Categorize activities for establishing risk-management context and
            categorizing information systems by potential impact.
          </p>
          <p className="text-sm text-foreground/90 mt-2">
            <strong>Hub teaching guidance:</strong> Record asset and data types, business use, and
            the potential consequences of losing confidentiality, integrity or availability before
            prioritizing migration work.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            {
              title: 'Know What You Have',
              desc: 'Catalog every data asset, key, credential, and communication channel that uses public-key cryptography.',
            },
            {
              title: 'Know How Long It Stays',
              desc: 'A captured copy that must stay confidential for 10+ years may be exposed if a CRQC arrives in the early 2030s.',
            },
            {
              title: 'Know Who Wants It',
              desc: 'Data that stays sensitive for a long time, such as defense, financial and health records, is worth storing until it can be read.',
            },
          ].map(({ title, desc }) => (
            <div key={title} className="bg-muted/30 rounded-lg p-4 border border-border">
              <h3 className="type-block-title mb-1">{title}</h3>
              <p className="text-xs text-muted-foreground">{desc}</p>
            </div>
          ))}
        </div>
        <SectionQuestions section="why-data-classification" />
      </LearnSection>

      {/* Section 2: The Four-Tier Classification Model */}
      <LearnSection
        sectionId="classification"
        icon={<Layers size={24} className="text-primary" />}
        title="The Four-Tier Data Classification Model"
        bodyClassName="text-sm text-foreground/80"
      >
        <p>
          The Hub uses four sensitivity tiers as an educational example. They are not the security
          categories defined by{' '}
          <a
            href="https://csrc.nist.gov/files/pubs/fips/199/final/docs/fips-pub-199-final.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary underline"
          >
            NIST FIPS 199
          </a>
          , which assesses low, moderate or high potential impact for confidentiality, integrity and
          availability. A sensitivity label alone does not establish HNDL exposure, migration
          priority or which compliance requirements apply. Investigate the service, data and trust
          lifetimes, cryptographic dependencies, exposure and applicable obligations. The questions
          below are examples to consider across all tiers.
        </p>

        <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="border-b border-border text-muted-foreground">
                <th className="text-left py-2 pr-4 font-medium">Tier</th>
                <th className="text-left py-2 pr-4 font-medium">Examples</th>
                <th className="text-left py-2 font-medium">Questions to investigate</th>
              </tr>
            </thead>
            <tbody>
              {SENSITIVITY_TIERS.map((tier) => (
                <tr key={tier.id} className="border-b border-border/50">
                  <td className="py-2 pr-4">
                    <span className={`font-bold ${tier.colorClass}`}>{tier.label}</span>
                  </td>
                  <td className="py-2 pr-4 text-muted-foreground">
                    {tier.examples.slice(0, 2).join(', ')}
                  </td>
                  <td className="py-2 text-muted-foreground">
                    {tier.id === 'critical'
                      ? 'Who depends on it, and what would loss of confidentiality, integrity or availability affect?'
                      : tier.id === 'high'
                        ? 'How long must confidentiality or authenticity last, and which keys and suppliers support it?'
                        : tier.id === 'medium'
                          ? 'Which service, owner and cryptographic dependencies need discovery?'
                          : 'Could public data still require trusted signatures or availability?'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="bg-muted/30 rounded-lg p-4 border border-border">
          <p className="text-xs text-muted-foreground">
            <strong className="text-foreground">
              Distinguish business services from protected assets:
            </strong>{' '}
            A business service (for example, a records archiving and retrieval service) protects
            long-lived records; the records themselves are protected data assets, not a service.
            Assess key material and signing credentials as assets in their own right as well:
            consider what a compromise would expose or allow an attacker to impersonate, which
            services rely on that trust, and how keys can be replaced. Classification requires this
            context rather than an automatic tier based only on asset type.
          </p>
        </div>
        <SectionQuestions section="classification" />
      </LearnSection>

      {/* Section 3: HNDL Implications for Data Governance */}
      <LearnSection
        sectionId="hndl-implications"
        icon={<Clock size={24} className="text-primary" />}
        title="HNDL Implications for Data Governance"
        bodyClassName="text-sm text-foreground/80"
      >
        <p>
          The{' '}
          <strong>
            <InlineTooltip term="HNDL">HNDL exposure year</InlineTooltip>
          </strong>{' '}
          uses how long the data needs confidentiality.
        </p>

        <div className="bg-muted/50 rounded-lg p-4 border border-primary/20 font-mono text-sm text-center">
          HNDL_risk_year = CRQC_arrival ({ESTIMATED_CRQC_YEAR}) − confidentiality_years
        </div>

        <HndlConfidentialityWindowVisual />

        <p>
          The record-retention period describes how long the organization keeps a copy. The
          confidentiality period can last longer, including after deletion. See the{' '}
          <a
            href="https://csrc.nist.gov/glossary/term/security_life_of_data"
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary underline"
          >
            NIST definition of security life of data
          </a>
          .
        </p>

        <p>
          If an adversary harvests a copy protected by quantum-vulnerable cryptography today and a{' '}
          <InlineTooltip term="CRQC">CRQC</InlineTooltip> arrives in {ESTIMATED_CRQC_YEAR}, any data
          that must remain confidential beyond {ESTIMATED_CRQC_YEAR} is{' '}
          <strong>already at risk</strong>. Use the table below as a quick reference.
        </p>

        <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="border-b border-border text-muted-foreground">
                <th className="text-left py-2 pr-4 font-medium">Confidentiality period</th>
                <th className="text-left py-2 pr-4 font-medium">Typical Years</th>
                <th className="text-left py-2 pr-4 font-medium">HNDL Risk Year</th>
                <th className="text-left py-2 font-medium">
                  Status (if CRQC arrives {ESTIMATED_CRQC_YEAR})
                </th>
              </tr>
            </thead>
            <tbody>
              {RETENTION_CONFIGS.map((r) => {
                const hndlYear = computeHndlRiskYear(r.id)
                const atRisk = hndlYear === null || hndlYear <= CURRENT_YEAR
                return (
                  <tr key={r.id} className="border-b border-border/50">
                    <td className="py-2 pr-4 font-medium text-foreground">{r.label}</td>
                    <td className="py-2 pr-4 text-muted-foreground">
                      {hndlYear === null
                        ? 'No end date'
                        : r.years < 1
                          ? '< 1 yr'
                          : `~${r.years} yr`}
                    </td>
                    <td className="py-2 pr-4 font-mono">
                      <span className={atRisk ? 'text-status-error font-bold' : 'text-foreground'}>
                        {hndlYear ?? 'None (always exposed)'}
                      </span>
                    </td>
                    <td className="py-2">
                      <TagChip
                        className={`px-2 py-0.5 rounded border ${atRisk ? 'text-status-error bg-status-error/10 border-status-error/30' : 'text-status-success bg-status-success/10 border-status-success/30'}`}
                      >
                        {atRisk ? 'At risk now' : 'Window open'}
                      </TagChip>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        <p>
          The status uses the typical number of years, not the whole range. Check your own figure:
          data that must stay confidential for {ESTIMATED_CRQC_YEAR - CURRENT_YEAR} years or more is
          already at risk, even when its row says the window is open.
        </p>

        <p>
          Migration takes time too. Michele Mosca&apos;s rule of thumb: if the years the data must
          stay confidential (X) plus the years your migration will take (Y) are more than the years
          until a CRQC (Z), you already have a problem. The workshop score does not include
          migration time, so weigh it separately.
        </p>

        <div className="bg-muted/30 rounded-lg p-3 border border-border text-xs text-muted-foreground">
          <strong className="text-foreground">Cross-reference:</strong> The{' '}
          <Link to="/learn/pqc-risk-management" className="text-primary hover:underline">
            PQC Risk Management
          </Link>{' '}
          module has a CRQC Scenario Planner where you can adjust the CRQC arrival year and model
          your organizational risk profile in detail.
        </div>
        <SectionQuestions section="hndl-implications" />
      </LearnSection>

      {/* Section 4: Global Data Protection Laws */}
      <LearnSection
        sectionId="compliance"
        icon={<Globe size={24} className="text-primary" />}
        title="Global Data Protection Laws"
        bodyClassName="text-sm text-foreground/80"
      >
        <p>
          These ten laws, standards and algorithm suites bear on protecting data. Several call for
          security measures such as cryptography where appropriate, which the move to{' '}
          <InlineTooltip term="Post-Quantum Cryptography">PQC</InlineTooltip> affects. The table
          below summarizes each one&apos;s PQC relevance and current mandate status.
        </p>

        <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="border-b border-border text-muted-foreground">
                <th className="text-left py-2 pr-3 font-medium">Law or standard</th>
                <th className="text-left py-2 pr-3 font-medium">Region</th>
                <th className="text-left py-2 pr-3 font-medium">Data Scope</th>
                <th className="text-left py-2 pr-3 font-medium">PQC Requirement</th>
                <th className="text-left py-2 font-medium">Deadline</th>
              </tr>
            </thead>
            <tbody>
              {[
                {
                  name: 'GDPR',
                  region: 'EU',
                  scope:
                    'Personal data where GDPR Art. 3 applies (for example offering goods or services to, or monitoring the behavior of, people in the EU)',
                  req: 'Art. 32: appropriate technical measures, with encryption as an example; names no PQC algorithm',
                  deadline: null,
                },
                {
                  name: 'HIPAA',
                  region: 'US',
                  scope: 'Electronic protected health information (ePHI)',
                  req: '45 CFR §164.312: encryption is an addressable specification, which does not mean optional: implement it if reasonable and appropriate, or document why not and use an equivalent measure if reasonable and appropriate; no PQC algorithm named',
                  deadline: null,
                },
                {
                  name: 'PCI DSS v4.0.1',
                  region: 'Global',
                  scope: 'Cardholder data',
                  req: 'Public PCI SSC pages state no PQC algorithm, parameter set or deadline',
                  deadline: '2025',
                },
                {
                  name: 'CCPA/CPRA',
                  region: 'California',
                  scope: 'CA resident personal info',
                  req: "Reasonable security procedures and practices; the California Attorney General's CCPA page names no PQC algorithm",
                  deadline: null,
                },
                {
                  name: 'PIPL',
                  region: 'China',
                  scope: 'Personal info of natural persons in China',
                  req: 'Art. 51: security measures such as encryption and de-identification; names no algorithm',
                  deadline: null,
                },
                {
                  name: 'LGPD',
                  region: 'Brazil',
                  scope: 'Brazilian resident personal data',
                  req: 'Technical and organizational measures',
                  deadline: null,
                },
                {
                  name: 'PDPA',
                  region: 'Singapore',
                  scope: 'Personal data',
                  req: 'Separately from the PDPA, the Monetary Authority of Singapore (MAS) advised financial institutions on quantum risk in February 2024',
                  deadline: null,
                },
                {
                  name: 'NIS2',
                  region: 'EU',
                  scope: 'Essential and important entities',
                  req: 'Cyber risk-management duty: Art. 21(2)(h) requires cryptography policies; EU PQC Roadmap v1.1 coordinates Member State timelines',
                  deadline: null,
                },
                {
                  name: 'DORA',
                  region: 'EU',
                  scope: 'EU financial entities',
                  req: 'Cyber risk-management duty: Art. 9 requires ICT cryptographic controls (enforced Jan 2025); no fixed PQC algorithm mandate',
                  deadline: '2025',
                },
                {
                  name: 'CNSA 2.0',
                  region: 'US NSS',
                  scope: 'National Security Systems only',
                  req: 'FAQ v2.2: new NSS acquisitions Jan 2027, phase-out Dec 2030, mandated Dec 2031; NSM-10 targets 2035. Federal civilian HVAs/high-impact systems follow EO 14412 & OMB M-26-15 (2030/2031) + directed FAR contractor rule; NIST IR 8547 (final Oct 2026) deprecates classical PKC after 2030 and disallows after 2035; NIST said on 3 December 2026 that a revised, more aggressive timeline is coming soon',
                  deadline: '2031',
                },
              ].map(({ name, region, scope, req, deadline }) => (
                <tr key={name} className="border-b border-border/50">
                  <td className="py-2 pr-3 font-bold text-foreground">{name}</td>
                  <td className="py-2 pr-3 text-muted-foreground">{region}</td>
                  <td className="py-2 pr-3 text-muted-foreground">{scope}</td>
                  <td className="py-2 pr-3 text-muted-foreground type-small">{req}</td>
                  <td className="py-2">
                    {deadline && Number(deadline) > 2025 ? (
                      <TagChip
                        className={`px-2 py-0.5 rounded border ${Number(deadline) <= 2025 ? 'text-status-error bg-status-error/10 border-status-error/30' : 'text-status-warning bg-status-warning/10 border-status-warning/30'}`}
                      >
                        {deadline}
                      </TagChip>
                    ) : (
                      <span className="text-xs text-muted-foreground italic">Ongoing</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="text-xs text-muted-foreground">
          <strong className="text-foreground">Conflicting requirements:</strong>{' '}
          <InlineTooltip term="PIPL">PIPL</InlineTooltip> names no encryption algorithm, so it does
          not by itself conflict with NIST&apos;s PQC standards. Organizations operating in both
          China and the EU or US should seek legal advice on whether other Chinese rules set
          cryptography requirements for their systems.
        </p>
        <SectionQuestions section="compliance" />
      </LearnSection>

      {/* Section 5: Risk Management Methodology Overview */}
      <LearnSection
        sectionId="methodology"
        icon={<BarChart3 size={24} className="text-primary" />}
        title="Risk Management Methodology Overview"
        bodyClassName="text-sm text-foreground/80"
      >
        <p>
          Three risk methodologies, plus the risk duties in two EU laws, can guide an assessment of
          your data assets from a PQC perspective. The scores shown for NIST RMF and DORA/NIS2 are
          the Hub&apos;s own teaching scores; those documents do not define them. This section gives
          you the conceptual foundation; the <strong>PQC Risk Management</strong> module applies all
          of them hands-on.
        </p>

        <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="border-b border-border text-muted-foreground">
                <th className="text-left py-2 pr-4 font-medium">Methodology</th>
                <th className="text-left py-2 pr-4 font-medium">Origin</th>
                <th className="text-left py-2 pr-4 font-medium">Output Type</th>
                <th className="text-left py-2 pr-4 font-medium">Primary Audience</th>
                <th className="text-left py-2 font-medium">PQC Applicability</th>
              </tr>
            </thead>
            <tbody>
              {[
                {
                  name: 'NIST RMF',
                  detail: 'SP 800-37',
                  origin: 'NIST / US Federal',
                  output:
                    'FIPS 199 impact level + SP 800-53 control gaps + Hub teaching score (1–25)',
                  audience: 'US federal agencies, government contractors, DoD',
                  pqc: 'Maps FIPS 199 impact and SP 800-53 SC-12/SC-13 controls to NIST IR 8547 and EO 14412 / OMB M-26-15 migration targets',
                },
                {
                  name: 'ISO 27005',
                  detail: 'ISO/IEC 27005',
                  origin: 'ISO/IEC',
                  output:
                    'Risk level (Low–Critical) + risk treatment (Accept/Mitigate/Transfer/Avoid)',
                  audience: 'ISO 27001 certified orgs, international enterprises',
                  pqc: 'Evaluates HNDL threat scenarios against ISO 27001 Annex A.8.24 cryptographic controls and documents risk treatment',
                },
                {
                  name: 'FAIR',
                  detail: 'Factor Analysis of Information Risk',
                  origin: 'The Open Group (Open FAIR) / FAIR Institute',
                  output: 'Annualized Loss Expectancy ($) — quantitative financial model',
                  audience: 'Finance, insurance, board-level reporting',
                  pqc: 'Quantifies breach cost of delayed PQC migration for ROI analysis',
                },
                {
                  name: 'DORA/NIS2',
                  detail: 'EU legal duties, not a risk method',
                  origin: 'European Parliament and Council',
                  output: 'Hub teaching score: ICT resilience gap (0–10) + articles affected',
                  audience: 'EU financial entities, essential and important entities',
                  pqc: 'Cyber risk-management duties (DORA Art. 9, NIS2 Art. 21(2)(h)) require documented crypto policies; EU PQC Roadmap v1.1 guides timelines',
                },
              ].map(({ name, detail, origin, output, audience, pqc }) => (
                <tr key={name} className="border-b border-border/50">
                  <td className="py-2 pr-4">
                    <p className="font-bold text-foreground">{name}</p>
                    <p className="text-muted-foreground">{detail}</p>
                  </td>
                  <td className="py-2 pr-4 text-muted-foreground">{origin}</td>
                  <td className="py-2 pr-4 text-muted-foreground">{output}</td>
                  <td className="py-2 pr-4 text-muted-foreground">{audience}</td>
                  <td className="py-2 text-muted-foreground">{pqc}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="text-xs text-muted-foreground">
          <strong className="text-foreground">Which to use?</strong> Most organizations use NIST RMF
          if they are US federal contractors, ISO 27005 if they hold ISO 27001 certification, FAIR
          if they need board-level financial justification, and DORA/NIS2 if they are in scope for
          EU regulation. For a hands-on deep dive applying all of these to your assets, see the{' '}
          <strong>PQC Risk Management</strong> module.
        </p>
        <SectionQuestions section="methodology" />
      </LearnSection>

      {/* Section 6: Stored data, backups and key recovery */}
      <LearnSection
        sectionId="stored-data-key-recovery"
        icon={<Database size={24} className="text-primary" />}
        title={STORED_DATA_SECTION.title}
        bodyClassName="text-sm text-foreground/80"
      >
        <SourcedSectionBody section={STORED_DATA_SECTION} />
        <SectionQuestions section="stored-data-key-recovery" />
      </LearnSection>

      <LearnSection
        sectionId="cia-quantum-threat"
        icon={<Database size={24} className="text-primary" />}
        title={CIA_PRINCIPLES_SECTION.title}
        bodyClassName="text-sm text-foreground/80"
      >
        <SourcedSectionBody section={CIA_PRINCIPLES_SECTION} />
        <SectionQuestions section="cia-quantum-threat" />
      </LearnSection>

      <LearnSection
        sectionId="cyber-resiliency-goals"
        icon={<ShieldCheck size={24} className="text-primary" />}
        title={CYBER_RESILIENCY_SECTION.title}
        bodyClassName="text-sm text-foreground/80"
      >
        <SourcedSectionBody section={CYBER_RESILIENCY_SECTION} />
        <SectionQuestions section="cyber-resiliency-goals" />
      </LearnSection>

      {/* Section 7: Workshop Overview */}
      <LearnSection
        sectionId="workshop-overview"
        icon={<FlaskConical size={24} className="text-primary" />}
        title="Workshop Overview — What You Will Build"
        bodyClassName="text-sm text-foreground/80"
        kind="end"
      >
        <p>
          The 5-step workshop takes you through a complete data governance workflow — from
          cataloging your assets to generating a prioritized PQC migration list. By the end,
          you&apos;ll have a structured output you can take to your security team.
        </p>

        <div className="space-y-2">
          {[
            {
              step: 1,
              title: 'Asset Inventory',
              desc: 'Catalog data assets with type, sensitivity tier, retention period, and current encryption. Four pre-populated examples show you the pattern.',
            },
            {
              step: 2,
              title: 'Classification Challenge',
              desc: 'Classify 10 real-world data scenarios (EHR records, signing keys, biometrics, JWTs…) using the four-tier model. Get immediate feedback with HNDL windows and applicable frameworks.',
            },
            {
              step: 3,
              title: 'Conflict Resolver',
              desc: 'Resolve multi-framework sensitivity conflicts. When requirements from GDPR, HIPAA, CNSA 2.0, and FIPS 140-3 point to different tiers, apply the four resolution rules to determine the governing classification.',
            },
            {
              step: 4,
              title: 'Sensitivity Scoring Engine',
              desc: 'Compute a teaching score of PQC urgency (0–100 scale) per asset from four weighted dimensions. Adjust weights to reflect your priorities.',
            },
            {
              step: 5,
              title: 'PQC Migration Priority Map',
              desc: 'Ranked output by urgency with recommended PQC algorithms, compliance deadlines, migration effort, and exportable Markdown.',
            },
          ].map(({ step, title, desc }) => (
            <div key={step} className="flex gap-3 p-3 rounded-lg bg-muted/20 border border-border">
              <div className="w-8 h-8 rounded-full bg-primary/20 text-primary text-xs font-bold flex items-center justify-center shrink-0">
                {step}
              </div>
              <div>
                <p className="text-sm font-bold text-foreground">{title}</p>
                <p className="text-xs text-muted-foreground">{desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-3">
          <Button
            variant="ghost"
            onClick={onNavigateToWorkshop}
            className="max-md:min-h-touch flex items-center gap-2"
          >
            Start Workshop <ArrowRight size={16} />
          </Button>
          <div className="flex flex-wrap gap-2 text-xs text-muted-foreground items-center">
            <span>Or explore related:</span>
            <Link to="/learn/pqc-risk-management" className="text-primary hover:underline">
              PQC Risk Management
            </Link>
            <span>·</span>
            <Link to="/learn/compliance-strategy" className="text-primary hover:underline">
              Compliance Strategy
            </Link>
            <span>·</span>
            <Link to="/assess" className="text-primary hover:underline">
              Assessment Wizard
            </Link>
          </div>
        </div>
        <SectionQuestions section="workshop-overview" />
      </LearnSection>
      <ReadingCompleteButton />
    </div>
  )
}
