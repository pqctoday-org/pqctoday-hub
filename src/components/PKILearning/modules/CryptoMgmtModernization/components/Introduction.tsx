// SPDX-License-Identifier: AGPL-3.0-only
import { SectionQuestions } from '@/components/PKILearning/common/SectionQuestions'
import React from 'react'
import { useSectionAnchors } from '@/components/PKILearning/common/LearnSection'
import { Link } from 'react-router'
import {
  AlarmClock,
  Layers,
  Boxes,
  Columns3,
  Repeat,
  TrendingUp,
  ArrowRight,
  ShieldCheck,
  FileBadge,
  BookOpen,
  Network,
  AlertCircle,
  Users,
  FlaskConical,
  HardDrive,
  Package,
} from 'lucide-react'
import { InlineTooltip } from '@/components/ui/InlineTooltip'
import { DualLoopCpmMap } from './DualLoopCpmMap'
import { SourcedSectionPanel } from '@/components/PKILearning/common/SourcedSection'
import { SYSTEMS_ENGINEERING_PRACTICE_SECTION } from '../data/systemsEngineeringPracticeSection'
import { RoleButton } from '@/components/grammar'

interface IntroductionProps {
  onNavigateToWorkshop: () => void
}

const Quote: React.FC<{ cite: string; children: React.ReactNode }> = ({ cite, children }) => (
  <blockquote className="border-l-2 border-primary/40 bg-muted/30 rounded-r-lg p-4">
    <p className="type-body text-foreground/90">{children}</p>
    <footer className="type-small text-muted-foreground mt-2">&mdash; {cite}</footer>
  </blockquote>
)

const StatTile: React.FC<{ label: string; value: string; note: string }> = ({
  label,
  value,
  note,
}) => (
  <div className="rounded-lg border border-border bg-card/50 p-3">
    <div className="type-stat text-primary">{value}</div>
    <div className="type-small font-semibold text-foreground mt-1">{label}</div>
    <p className="type-small text-muted-foreground mt-1">{note}</p>
  </div>
)

export const Introduction: React.FC<IntroductionProps> = ({ onNavigateToWorkshop }) => {
  useSectionAnchors()
  return (
    <div className="space-y-8 w-full">
      {/* Section 1: Why Modernize Crypto Management Now */}
      <section id="why-now" className="glass-panel p-6">
        <div data-section-id="why-now" className="flex items-center gap-3 mb-4 scroll-mt-20">
          <div className="p-2 rounded-lg bg-primary/10">
            <AlarmClock size={24} className="text-primary" />
          </div>
          <h2 className="type-section-title">Why Modernize Crypto Management Now</h2>
        </div>
        <div className="space-y-4 text-sm text-foreground/80">
          <p>
            Quantum-safe migration gets the headlines, but four compounding pressures &mdash; one
            per crypto asset class &mdash; do not wait for a quantum computer. Each binds the
            organizations in its scope, whether a{' '}
            <InlineTooltip term="CRQC">cryptographically relevant quantum computer</InlineTooltip>{' '}
            arrives in 2030 or never. Certificates, libraries, application software, and key
            material each have their own deadline; managing one without the others leaves the chain
            weakest at the unmanaged class.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
            <StatTile
              label="Certificates & PKI — 47-day public TLS by 2029"
              value="47 d"
              note="CA/B Forum SC-081v3 (April 2025), ratified into TLS BR §6.3.2: 398d until 2026-03-15, then 200d, then 100d from 2027-03-15, then 47d from 2029-03-15. It applies to publicly trusted TLS server certificates only; private PKI, device, code-signing and document-signing certificates follow their own policies. From 2029-03-15, validation of a domain name or IP address can be reused for only 10 days (TLS BR §4.2.1), so validation has to be automated too. Renewing certificates by hand is not realistic at this pace."
            />
            <StatTile
              label="Crypto Libraries — FIPS 140-3 CMVP queue"
              value="No ETA"
              note="The NIST CMVP Modules-in-Process list (checked 24 Sep 2026) lists, for each submission, the status and the date it went into that state, not an expected completion date. Plan around an issued certificate. OpenSSL 1.1.1 reached end of life on 11 September 2023."
            />
            <StatTile
              label="Application Software — OMB M-23-02 inventory"
              value="Annual"
              note="US federal agencies must submit a prioritized cryptographic inventory, excluding national security systems, annually until 2035 or as directed by superseding guidance (M-23-02 §II.A, Nov 2022). OMB M-26-15 (June 2026) adds a required PQC migration plan and the objective of mitigating as much quantum risk as feasible by 31 December 2030."
            />
            <StatTile
              label="Key Material — CNSA 2.0 deadlines"
              value="2030 / 2031"
              note="CNSSP 15, the US cryptographic policy for National Security Systems (NSS), requires new NSS acquisitions to be CNSA 2.0-compliant from 1 Jan 2027, phases out equipment and services that cannot support CNSA 2.0 by 31 Dec 2030 unless excepted, and mandates CNSA 2.0 algorithms by 31 Dec 2031 unless otherwise noted (NSA CNSA 2.0 FAQ Ver. 2.2, October 2026). Earlier category dates remain historical context; use the current FAQ for planning."
            />
          </div>
          <Quote cite="NIST CSWP.39 (upd1) §5, Considerations for Achieving Crypto Agility (December 2025, updated June 2026)">
            Inventory the use of cryptography for data protection across the organization by
            adopting an assets-centric approach &hellip; to identify the organization&rsquo;s use
            cases and most valuable assets,{' '}
            <strong>such as application codes, libraries, software, hardware, firmware</strong>,
            user-generated content, communication protocols, enterprise services, and systems.
          </Quote>
          <p>
            A weakness in one class undoes the work in the others. A pristine certificate inventory
            does not save you when the underlying library is stuck in the CMVP queue; an upgraded
            library does not help if the application still calls a deprecated API; a clean codebase
            still fails audit if the keys it consumes live in an HSM that cannot rotate fast enough.
            Each driver below already has a published rule or deadline.
          </p>
          <ul className="list-disc list-outside pl-5 space-y-2 text-sm">
            <li>
              <strong>Certificates &amp; PKI</strong> &mdash; Organizations manage an average of
              114,591 internal certificates (Ponemon Institute, Trends in PKI Security: A Global
              Study, sponsored by CyberArk, February 2026).
            </li>
            <li>
              <strong>Crypto Libraries</strong> &mdash; a module on the NIST CMVP Modules-in-Process
              list has a status, not a completion date, and the FIPS 140-3 Implementation Guidance
              added self-test requirements for FIPS 203/204/205 in August 2024 and, in September
              2025, let their key-generation tests check against the private key only. You cannot
              &ldquo;audit once&rdquo; and walk away.
            </li>
            <li>
              <strong>Application Software</strong> &mdash; OMB Memorandum M-23-02 mandates{' '}
              <strong>annual</strong> cryptographic-inventory submissions for US federal agencies
              through 2035, while EU DORA (Art. 9, financial entities) and NIS2 (Art. 21, essential
              and important entities) require the organizations they cover to have cryptography
              measures such as policies on the use of cryptography &mdash; not just at the TLS edge.
            </li>
            <li>
              <strong>Key Material</strong> &mdash; CNSA 2.0 forces HSM and KMS roadmaps now (new
              NSS acquisitions from 1 January 2027, unsupported equipment phased out by 31 December
              2030); NIST SP 800-57 Pt 1 Rev 5 key-validity periods drive rekey cadence (Rev 6 is an
              initial public draft, not yet final); and orphaned keys, secrets-in-repo, and
              unrotated service credentials are further risks to manage.
            </li>
          </ul>
        </div>
        <SectionQuestions section="why-now" />
      </section>

      {/* Section 1b: CSWP.39 Crypto Agility Strategic Plan */}
      <section id="cswp39-plan" className="glass-panel p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-status-info/10">
            <Repeat size={24} className="text-status-info" />
          </div>
          <h2 className="type-section-title">NIST CSWP.39 — The Crypto Agility Strategic Plan</h2>
        </div>
        <div className="space-y-4 text-sm text-foreground/80">
          <p>
            NIST CSWP.39 (December 2025, updated June 2026,{' '}
            <em>Considerations for Achieving Crypto Agility</em>) proposes a{' '}
            <strong>Crypto Agility Strategic Plan</strong> as a continuously repeated five-step
            process. CPM is the organizational discipline that executes this loop.
          </p>
          <ol className="space-y-2 list-decimal list-inside">
            <li>
              <strong>Govern</strong> — embed crypto policy into standards, mandates, technology
              supply chains, threats, processes, business requirements, partner ecosystem,
              stakeholders, crypto policies, and crypto architecture.
            </li>
            <li>
              <strong>Inventory</strong> — build an asset-centric CBOM across Code, Libraries,
              Applications, Files, Protocols, and Systems.
            </li>
            <li>
              <strong>Identify Gaps</strong> — audit Management Tools for discovery, assessment,
              configuration, and enforcement coverage.
            </li>
            <li>
              <strong>Prioritize</strong> — run a Risk Analysis Prioritization Engine informed by
              crypto policy to produce a ranked asset list and KPIs.
            </li>
            <li>
              <strong>Implement</strong> — execute <em>Mitigation</em> (compensating controls /
              crypto gateway) or <em>Migration</em> (algorithm replacement) based on each
              asset&apos;s agility level.
            </li>
          </ol>
          <div className="bg-status-info/10 rounded-lg p-4 border border-status-info/30">
            <div className="flex items-start gap-2">
              <ArrowRight size={16} className="text-status-info mt-0.5 shrink-0" />
              <p className="text-xs text-muted-foreground">
                See the <strong>Visual tab</strong> for an interactive diagram of the full CSWP.39
                Fig. 3 framework — click any zone to see what belongs there, which CPM pillar it
                maps to, and the relevant CSWP.39 section.
              </p>
            </div>
          </div>
          <p className="text-xs text-muted-foreground text-right">
            Source: NIST CSWP.39, December 2025 (updated June 2026)
          </p>
        </div>
      </section>

      {/* Section 1c: Management Tools Layer */}
      <section id="management-tools" className="glass-panel p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-secondary/10">
            <Network size={24} className="text-secondary" />
          </div>
          <h2 className="type-section-title">The Management Tools Layer</h2>
        </div>
        <div className="space-y-4 text-sm text-foreground/80">
          <p>
            CSWP.39 places a <strong>Management Tools</strong> layer between the asset inventory and
            the Risk Analysis Engine. Without automation at this layer, the Information Repository
            is populated manually and the risk engine operates on incomplete, stale data.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {[
              {
                name: 'Crypto scanners',
                detail: 'Detect algorithms, key lengths, cert details across code and traffic.',
                pillar: 'Inventory + Observability',
              },
              {
                name: 'Vulnerability management',
                detail: 'CVE feeds, crypto library EoL tracking, CMVP historical-cert alerts.',
                pillar: 'Assurance',
              },
              {
                name: 'Asset management (CMDB/SBOM)',
                detail: 'SBOM → CBOM pipelines feed the Information Repository automatically.',
                pillar: 'Inventory',
              },
              {
                name: 'Log management (SIEM)',
                detail: 'Detect crypto-drift events and cipher-suite anomalies in real time.',
                pillar: 'Observability',
              },
              {
                name: 'Zero-Trust enforcement',
                detail: 'Policy engines that block disallowed cipher suites at the network layer.',
                pillar: 'Governance',
              },
              {
                name: 'Data classification scanners',
                detail: 'Classify data assets by sensitivity; drive inventory prioritization.',
                pillar: 'Inventory',
              },
              {
                name: 'Configuration management (policy-as-code / CLM)',
                detail:
                  'Push approved algorithms and certificate renewals to systems automatically.',
                pillar: 'Lifecycle',
              },
            ].map(({ name, detail, pillar }) => (
              <div key={name} className="p-3">
                <div className="text-xs font-bold text-foreground mb-1">{name}</div>
                <p className="type-small text-muted-foreground">{detail}</p>
                <div className="mt-1 type-small text-primary font-medium">CPM pillar: {pillar}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 1d: CSWP.39 Maturity Tiers */}
      <section id="cswp39-maturity" className="glass-panel p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-accent/10">
            <TrendingUp size={24} className="text-accent" />
          </div>
          <h2 className="type-section-title">CSWP.39 Crypto Agility Maturity Tiers</h2>
        </div>
        <div className="space-y-4 text-sm text-foreground/80">
          <p>
            CSWP.39 §6.5 suggests a 4-tier maturity model derived from the NIST Cybersecurity
            Framework (CSF). The Workshop&apos;s Maturity Self-Assessment maps your CPM score to the
            corresponding CSWP.39 tier automatically.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-xs border border-border">
              <thead>
                <tr className="bg-muted/60">
                  <th className="text-left p-2 border-b border-border">CSWP.39 Tier</th>
                  <th className="text-left p-2 border-b border-border">CPM Tier</th>
                  <th className="text-left p-2 border-b border-border">Characteristics</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="p-2 border-b border-border font-bold">Tier 1 — Partial</td>
                  <td className="p-2 border-b border-border text-muted-foreground">L1 · Partial</td>
                  <td className="p-2 border-b border-border text-muted-foreground">
                    Crypto practices unstructured; teams pick their own algorithms; no formal
                    policy; supply-chain crypto risks unknown.
                  </td>
                </tr>
                <tr className="bg-muted/20">
                  <td className="p-2 border-b border-border font-bold">Tier 2 — Risk-Informed</td>
                  <td className="p-2 border-b border-border text-muted-foreground">
                    L2 · Risk-Informed
                  </td>
                  <td className="p-2 border-b border-border text-muted-foreground">
                    Management-approved crypto policy exists but not organization-wide; crypto
                    architecture being developed; risk assessments drive prioritization.
                  </td>
                </tr>
                <tr>
                  <td className="p-2 border-b border-border font-bold">Tier 3 — Repeatable</td>
                  <td className="p-2 border-b border-border text-muted-foreground">
                    L3 · Repeatable
                  </td>
                  <td className="p-2 border-b border-border text-muted-foreground">
                    Crypto agility formally integrated into risk management; roles defined;
                    automated discovery and remediation tools deployed; agility practices tested.
                  </td>
                </tr>
                <tr className="bg-muted/20">
                  <td className="p-2 font-bold">Tier 4 — Adaptive</td>
                  <td className="p-2 text-muted-foreground">L4 · Adaptive</td>
                  <td className="p-2 text-muted-foreground">
                    Crypto agility measured and reported to executives; linked to financial and
                    mission objectives; policies updated in near-real-time as standards and threats
                    evolve.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Section 2: CPM vs Crypto-Agility vs CryptoCOE */}
      <section id="cpm-defined" className="glass-panel p-6">
        <div data-section-id="cpm-defined" className="flex items-center gap-3 mb-4 scroll-mt-20">
          <div className="p-2 rounded-lg bg-secondary/10">
            <Layers size={24} className="text-secondary" />
          </div>
          <h2 className="type-section-title">CPM vs Crypto-Agility vs CryptoCOE</h2>
        </div>
        <div className="space-y-4 text-sm text-foreground/80">
          <p>
            Vendors and analysts routinely conflate three distinct layers. The module carves them
            out up front so your next conversation with a product, a consultant, or your board is
            unambiguous.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-xs border border-border">
              <thead>
                <tr className="bg-muted/60">
                  <th className="text-left p-2 border-b border-border">Layer</th>
                  <th className="text-left p-2 border-b border-border">Scope</th>
                  <th className="text-left p-2 border-b border-border">Question it answers</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="p-2 border-b border-border">
                    <strong>Crypto-Agility</strong>
                    <div className="type-small text-muted-foreground">
                      (
                      <Link to="/learn/crypto-agility" className="underline">
                        LM-007
                      </Link>
                      )
                    </div>
                  </td>
                  <td className="p-2 border-b border-border">
                    Technical capability: abstraction layers, protocol/provider swapping
                  </td>
                  <td className="p-2 border-b border-border">&ldquo;Can we change?&rdquo;</td>
                </tr>
                <tr className="bg-primary/5">
                  <td className="p-2 border-b border-border">
                    <strong>Cryptographic Posture Management (CPM)</strong>
                    <div className="type-small text-muted-foreground">(this module)</div>
                  </td>
                  <td className="p-2 border-b border-border">
                    Program: inventory · governance · lifecycle · observability · assurance
                  </td>
                  <td className="p-2 border-b border-border">
                    &ldquo;Do we know what we have, is it healthy, can we prove it?&rdquo;
                  </td>
                </tr>
                <tr>
                  <td className="p-2">
                    <strong>Cryptographic Center of Excellence (CryptoCOE)</strong>
                    <div className="type-small text-muted-foreground">
                      (touched in{' '}
                      <Link to="/learn/pqc-governance" className="underline">
                        LM-037
                      </Link>
                      )
                    </div>
                  </td>
                  <td className="p-2">
                    Operating model &mdash; RACI (who is responsible, accountable, consulted and
                    informed), ownership, skills
                  </td>
                  <td className="p-2">&ldquo;Who owns it?&rdquo;</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-sm text-foreground/80 mt-4">
            This module&apos;s view: an organization that stands up a Cryptographic Center of
            Excellence and a formal posture management program is in a better position to run PQC
            migration as a managed program than one that treats it as a one-off project. Step 4 of
            the Workshop lets you model the saving with assumed figures, which you should replace
            with your own.
          </p>
        </div>
        <SectionQuestions section="cpm-defined" />
      </section>

      {/* Section 3: Four Asset Classes */}
      <section id="asset-classes" className="glass-panel p-6">
        <div data-section-id="asset-classes" className="flex items-center gap-3 mb-4 scroll-mt-20">
          <div className="p-2 rounded-lg bg-accent/10">
            <Boxes size={24} className="text-accent" />
          </div>
          <h2 className="type-section-title">Four Asset Classes, One Inventory</h2>
        </div>
        <div className="space-y-4 text-sm text-foreground/80">
          <p>
            A CPM program treats cryptography as four tightly-linked asset classes, each with its
            own discovery technique but rolled up under a single{' '}
            <InlineTooltip term="CBOM">CBOM</InlineTooltip>.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="p-4">
              <div className="font-bold text-primary mb-1">Certificates &amp; PKI</div>
              <p className="text-xs text-muted-foreground">
                Discovery via public Certificate Transparency (CT) logs, inventories from enrollment
                protocols (ACME, EST, CMP), lists from internal certificate authorities (CAs), and
                passive TLS scanning. Lives mostly in the Lifecycle pillar, certificate lifecycle
                management (CLM).
              </p>
            </div>
            <div className="p-4">
              <div className="font-bold text-secondary mb-1">Cryptographic Libraries</div>
              <p className="text-xs text-muted-foreground">
                OpenSSL, BoringSSL, liboqs, WolfSSL, Bouncy Castle, Mbed TLS. Discovery via SBOM
                ingestion (SPDX/CycloneDX), package-manager scanning, runtime attestation. Tracked
                against CMVP validation status, PQC support, and CVE feeds.
              </p>
            </div>
            <div className="p-4">
              <div className="font-bold text-accent mb-1">Application Software</div>
              <p className="text-xs text-muted-foreground">
                Source-code crypto usage patterns (regex/AST signatures for RSA, ECDSA, MD5, SHA-1,
                weak RNGs) and runtime protocol inventory. Complements library tracking by catching
                rolled-your-own crypto.
              </p>
            </div>
            <div className="p-4">
              <div className="font-bold text-status-warning mb-1">Key Material</div>
              <p className="text-xs text-muted-foreground">
                Keys, secrets, and HSM/KMS entries. Discovery via HSM and KMS key listings and scans
                that locate credentials in code and files. CPM tracks inventory and policy
                enforcement; technical depth (hierarchies, KMIP, envelope encryption) stays in{' '}
                <Link to="/learn/kms-pqc" className="underline">
                  LM-024 KMS &amp; PQC
                </Link>
                .
              </p>
            </div>
          </div>
        </div>
        <SectionQuestions section="asset-classes" />
      </section>

      {/* Section 4: Five Pillars */}
      <section id="five-pillars" className="glass-panel p-6">
        <div data-section-id="five-pillars" className="flex items-center gap-3 mb-4 scroll-mt-20">
          <div className="p-2 rounded-lg bg-tertiary/10">
            <Columns3 size={24} className="text-tertiary" />
          </div>
          <h2 className="type-section-title">The Five Pillars of CPM</h2>
        </div>
        <div className="space-y-3 text-sm text-foreground/80">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
            <div className="p-3">
              <div className="text-xs font-bold text-primary mb-1">1. Inventory</div>
              <p className="type-small text-muted-foreground">
                Unified CBOM across the four asset classes. Continuously refreshed, not
                point-in-time.
              </p>
            </div>
            <div className="p-3">
              <div className="text-xs font-bold text-secondary mb-1">2. Governance</div>
              <p className="type-small text-muted-foreground">
                Policy, standards, exception handling, ownership. Detailed in{' '}
                <Link to="/learn/pqc-governance" className="underline">
                  LM-037
                </Link>
                .
              </p>
            </div>
            <div className="p-3">
              <div className="text-xs font-bold text-accent mb-1">3. Lifecycle (CLM)</div>
              <p className="type-small text-muted-foreground">
                Provisioning → rotation → retirement. 47-day public TLS cert automation
                (ACME/EST/CMP), shadow-cert discovery, root rotation, revocation propagation.
              </p>
            </div>
            <div className="p-3">
              <div className="text-xs font-bold text-status-info mb-1">4. Observability</div>
              <p className="type-small text-muted-foreground">
                Posture metrics, SIEM drift alerts, coverage trends. Feeds both loops of the
                iterative process.
              </p>
            </div>
            <div className="p-3">
              <div className="text-xs font-bold text-status-warning mb-1">5. Assurance (FIPS)</div>
              <p className="type-small text-muted-foreground">
                Audit, attestation, CMVP validation tracking for libraries &amp; HSMs, CAVP
                algorithm re-validation, and tracking changes to the FIPS Implementation Guidance
                (IG).
              </p>
            </div>
          </div>
          <div className="bg-status-warning/10 rounded-lg p-4 border border-status-warning/30 mt-2">
            <div className="flex items-start gap-2">
              <FileBadge size={18} className="text-status-warning mt-0.5" />
              <div>
                <div className="font-bold text-foreground text-sm mb-1">
                  FIPS 140-3 validation tracking is a continuous program, not a one-time audit
                </div>
                <p className="text-xs text-muted-foreground">
                  When a validated module is revalidated, the CMVP Management Manual (section
                  7.1.15) marks, route by route, whether the submission must meet all the latest
                  guidance or only the requirements of the original validation (apart from
                  exceptions its table lists). The Assurance pillar subscribes to CMVP change
                  notices and flags drift within the same loop as CVE triage.
                </p>
              </div>
            </div>
          </div>
          <div className="bg-status-info/10 rounded-lg p-4 border border-status-info/30 mt-2">
            <div className="flex items-start gap-2">
              <ShieldCheck size={18} className="text-status-info mt-0.5" />
              <div>
                <div className="font-bold text-foreground text-sm mb-1">
                  Three separate records: algorithm validation, module certificate and entropy
                  validation
                </div>
                <p className="text-xs text-muted-foreground">
                  An algorithm validation (CAVP, certificate numbers such as A3548) tests one
                  algorithm implementation; NIST describes it as a prerequisite of module
                  validation, not a substitute. A FIPS 140-3 module certificate (CMVP, for example
                  #4985) covers one named module with its status, level, approved algorithms and
                  caveats. An SP 800-90B Entropy Source Validation certificate (ESV, numbers such as
                  E321) covers one entropy source and lists the operating environments it was tested
                  on. None of the three stands in for another, so the CBOM should carry a status
                  field for each.
                </p>
                <p className="text-xs text-muted-foreground mt-2">
                  Since 7 November 2020 CMVP has required module submissions to include
                  documentation of SP 800-90B conformance where it applies, but a module certificate
                  can still say little about key strength: certificate #4985 (OpenSSL FIPS Provider)
                  carries the caveat &ldquo;No assurance of the minimum strength of generated SSPs
                  (e.g., keys).&rdquo; SSPs are sensitive security parameters, such as keys. Read
                  the caveat and the Security Policy to see which entropy source the module uses and
                  whether that source holds an ESV certificate; do not infer entropy quality from
                  the module certificate alone.
                </p>
                <p className="text-xs text-muted-foreground mt-2">
                  How much randomness an operation needs is set per algorithm, not by a general rule
                  that PQC needs better randomness. FIPS 203 requires fresh bytes from an approved
                  RBG whose security strength is at least 128, 192 or 256 bits for ML-KEM-512, -768
                  and -1024 (key generation draws two 32 B strings, encapsulation one). FIPS 204
                  draws a 32 B seed for ML-DSA key generation from an RBG of at least 192 bits for
                  ML-DSA-65 and 256 bits for ML-DSA-87. For ML-DSA-44 the minimum is 128 bits and
                  192 bits is advised; with less than 192 bits the claimed strength drops from
                  Category 2 to Category 1. The random value used in hedged signing should ideally
                  come from an approved RBG, but FIPS 204 allows other methods because its purpose
                  is to harden against side-channel and fault attacks.
                </p>
                <p className="text-xs text-muted-foreground mt-2">
                  An ESV certificate names the operating environments it was tested on (certificate
                  E321, for example, lists specific Linux images on specific processors). When the
                  environment changes, such as a different processor, hypervisor or container image,
                  check the certificate&apos;s operating environments and the module&apos;s Security
                  Policy to see whether the claim still covers the new platform. This lesson does
                  not assume that every migration triggers a new entropy assessment; the certificate
                  and Security Policy decide.
                </p>
                <p className="text-xs text-muted-foreground mt-2">
                  The same CMVP change-notice subscription that tracks FIPS 140-3 Implementation
                  Guidance updates should also track SP 800-90A/B/C revisions. When one is issued,
                  the CBOM workflow should list which entropy sources and modules cite the
                  superseded revision, whether the revision changes what must be re-tested, and
                  which vendor roadmaps commit to updated ESV submissions.
                </p>
                <p className="text-xs text-muted-foreground mt-2">
                  {' '}
                  <Link to="/learn/entropy-randomness" className="underline">
                    Entropy &amp; Randomness (LM-009)
                  </Link>{' '}
                  covers the technical depth; the CPM process obligation is to track and close the
                  status gap.
                </p>
              </div>
            </div>
          </div>
          <div className="bg-status-warning/10 rounded-lg p-4 border border-status-warning/30 mt-2">
            <div className="flex items-start gap-2">
              <Network size={18} className="text-status-warning mt-0.5" />
              <div>
                <div className="font-bold text-foreground text-sm mb-1">
                  Protocol standards and cipher deprecation — a continuous tracking obligation
                </div>
                <p className="text-xs text-muted-foreground">
                  The cryptographic posture of an organization is not defined by libraries and
                  certificates alone. Every protocol version and cipher suite negotiated on the wire
                  is a posture element: TLS 1.0/1.1 deprecated by{' '}
                  <span className="text-xs text-muted-foreground">(IETF)</span> RFC 8996, 3DES
                  sunset by <span className="text-xs text-muted-foreground">(NIST)</span> SP
                  800-131A Rev 2, SHA-1 code-signing banned by CA/B Forum, RSA-1024 below NIST
                  minimum-security thresholds, RC4 prohibited by{' '}
                  <span className="text-xs text-muted-foreground">(IETF)</span> RFC 7465. Each of
                  these was a standards-body decision published on a specific date with a specific
                  effective date — and organizations that had no process to track standards-body
                  publications discovered the gap only when auditors or scanners flagged live
                  endpoints still negotiating deprecated suites.
                </p>
                <p className="text-xs text-muted-foreground mt-2">
                  The CPM Assurance pillar must maintain a{' '}
                  <strong>standards-watch subscription</strong> across the relevant bodies: IETF RFC
                  Obsoletes/Updates, NIST SP 800-131A revision cycle, NSA CNSA suite announcements,
                  CA/B Forum ballot outcomes, ETSI TS 119 312, BSI TR-02102, and ANSSI RGS. When a
                  deprecation notice is published, the CBOM classification rules must be updated to
                  flag the newly prohibited primitive, and the operational loop must trigger a
                  discovery scan for affected endpoints, libraries, and application cipher-suite
                  configurations. Remediation is not limited to patching a library version — it
                  includes reconfiguring cipher-suite preference lists in TLS termination points,
                  SSH server policies, IKEv2 proposals, and code-signing pipeline configurations,
                  each of which may have separate ownership and change-management tracks.
                </p>
                <p className="text-xs text-muted-foreground mt-2">
                  The Observability pillar closes the loop: continuous protocol-version and
                  cipher-suite scanning (passive TLS inspection, SSH banner collection, IKE proposal
                  enumeration) ensures that deprecated primitives do not re-appear after routine
                  infrastructure refreshes. A deprecation remediation that is not covered by ongoing
                  detection is not a remediation — it is a point-in-time fix waiting to regress.
                </p>
              </div>
            </div>
          </div>
          <div className="bg-status-error/10 rounded-lg p-4 border border-status-error/30 mt-2">
            <div className="flex items-start gap-2">
              <AlertCircle size={18} className="text-status-error mt-0.5" />
              <div>
                <div className="font-bold text-foreground text-sm mb-1">
                  CVE management for crypto resources — three compounding constraints
                </div>
                <p className="text-xs text-muted-foreground">
                  Crypto library CVEs introduce a constraint that generic vulnerability management
                  does not encounter: <strong>patch, or stay validated?</strong> Patching the
                  library can leave the validated FIPS provider unchanged: provider versions 3.5.9
                  (#5586) and 3.1.2 (#4985) are on Active FIPS 140-3 certificates, while the
                  certificate for 3.0.8 and 3.0.9 (#4282, FIPS 140-2) is Historical. The OpenSSL
                  project says other releases &ldquo;MAY use the validated FIPS provider&rdquo;.
                  Which provider build is in use, and whether it is on the validated list, therefore
                  has to be tracked separately from the library version. The remediation workflow
                  must treat the CVE fix and the validation status as two separate work items with
                  separate timelines, and the CBOM must carry a &ldquo;patch applied, revalidation
                  in progress&rdquo; state that is distinct from both &ldquo;vulnerable&rdquo; and
                  &ldquo;validated.&rdquo;
                </p>
                <p className="text-xs text-muted-foreground mt-2">
                  For HSM firmware CVEs, the constraint is even harder: the validated firmware
                  revision is chosen by the vendor, not the customer. There is no published timeline
                  from CVE disclosure to a re-validated firmware release appearing on the CMVP
                  active list: the Modules-in-Process list shows a resubmission&apos;s status and
                  status date, not when it will finish{' '}
                  <span className="text-xs text-muted-foreground">
                    (NIST CMVP Modules-in-Process list, checked 24 Sep 2026)
                  </span>
                  . During that window, the organization&apos;s options are limited to residual-risk
                  acceptance, compensating controls, or emergency procurement of an alternate
                  validated module. This window must be tracked explicitly in the Assurance pillar,
                  not assumed away because the vendor has acknowledged the CVE.
                </p>
                <p className="text-xs text-muted-foreground mt-2">
                  The third constraint is detection prerequisite: you cannot triage a crypto CVE
                  against components you have not enumerated. An OpenSSL 3.1.x CVE published on a
                  Thursday morning requires knowing, within hours, which services in production are
                  running a 3.1.x build. If CBOM completeness is below, say, 80% (an example
                  threshold of this module), a significant fraction of the affected surface is
                  invisible until discovered manually. The more complete the CBOM, the sooner you
                  find what a new CVE affects, so completeness is a security metric, not just a
                  compliance metric.
                </p>
              </div>
            </div>
          </div>
        </div>
        <SectionQuestions section="five-pillars" />
      </section>

      {/* Section 5: Dual-Loop Iterative Process */}
      <section id="dual-loop" className="glass-panel p-6">
        <div data-section-id="dual-loop" className="flex items-center gap-3 mb-4 scroll-mt-20">
          <div className="p-2 rounded-lg bg-status-info/15">
            <Repeat size={24} className="text-status-info" />
          </div>
          <h2 className="type-section-title">The Dual-Loop Iterative Process</h2>
        </div>
        <div className="space-y-4 text-sm text-foreground/80">
          <p>CPM is never &ldquo;done.&rdquo; It runs two nested loops at different cadences.</p>
          <DualLoopCpmMap />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-muted/50 rounded-lg p-4 border border-primary/30">
              <div className="font-bold text-primary mb-2">Strategic annual loop — PDCA</div>
              <ul className="text-xs space-y-1 text-muted-foreground list-disc list-inside">
                <li>
                  <strong>Plan:</strong> set maturity target, refresh policy, approve budget
                </li>
                <li>
                  <strong>Do:</strong> execute initiatives (library upgrades, CA rotation, HSM
                  firmware)
                </li>
                <li>
                  <strong>Check:</strong> re-run the maturity self-assessment, review KPI trends
                </li>
                <li>
                  <strong>Act:</strong> board attestation, adjust policy and budget for next cycle
                </li>
              </ul>
            </div>
            <div className="bg-muted/50 rounded-lg p-4 border border-accent/30">
              <div className="font-bold text-accent mb-2">
                Operational continuous loop — 6 stages
              </div>
              <ul className="text-xs space-y-1 text-muted-foreground list-disc list-inside">
                <li>
                  <strong>Discover</strong> &mdash; scanners, CT logs, SBOMs, runtime agents
                </li>
                <li>
                  <strong>Classify</strong> &mdash; HNDL sensitivity, FIPS/CNSA scope, compliance
                  tags
                </li>
                <li>
                  <strong>Score</strong> &mdash; risk weighting, policy-drift flags
                </li>
                <li>
                  <strong>Remediate</strong> &mdash; tickets, automated rotation, migration PRs
                </li>
                <li>
                  <strong>Attest</strong> &mdash; CMVP cert check, ACME renewal proof, audit
                  evidence
                </li>
                <li>
                  <strong>Reassess</strong> &mdash; re-discover, measure MTTR reduction, feed next
                  iteration
                </li>
              </ul>
            </div>
          </div>
          <Quote cite="CISA, Strategy for Migrating to Automated PQC Discovery and Inventory Tools (15 August 2024), on the nine data items M-23-02 asks for">
            Most of the nine data items cannot be detected or collected using currently available
            automated tools, and therefore, are manually collected.
          </Quote>
          <div className="bg-accent/5 rounded-lg p-3 border border-accent/20">
            <div className="text-xs font-bold text-accent mb-1">Canonical worked examples</div>
            <p className="text-xs text-muted-foreground">
              <strong>CLM quarterly review:</strong> trend in the number of shadow certificates
              (certificates missing from the inventory), % certs auto-renewed, root-CA rotation
              readiness, 47-day-cadence simulation. <br />
              <strong>FIPS monthly monitor:</strong> CMVP validation status diff, CAVP re-validation
              backlog, IG-update applicability check, MIP-queue tracking.
            </p>
          </div>
        </div>
        <SectionQuestions section="dual-loop" />
      </section>

      {/* Section 6: No-Regret ROI */}
      <section id="no-regret-roi" className="glass-panel p-6">
        <div data-section-id="no-regret-roi" className="flex items-center gap-3 mb-4 scroll-mt-20">
          <div className="p-2 rounded-lg bg-status-success/15">
            <TrendingUp size={24} className="text-status-success" />
          </div>
          <h2 className="type-section-title">The No-Regret ROI</h2>
        </div>
        <div className="space-y-4 text-sm text-foreground/80">
          <p>
            Five potential operational benefit streams do not depend on when a cryptographically
            relevant quantum computer (CRQC) arrives. Whether they outweigh program costs depends on
            the selected scope and assumptions.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-2">
            <div className="p-3">
              <div className="text-sm font-bold text-status-success">Outage avoidance</div>
              <p className="type-small text-muted-foreground mt-1">
                an illustrative assumption of ~$11M per cert-expiry event &times; 86% annual
                incidence (this module&apos;s assumption, not a sourced figure).
              </p>
            </div>
            <div className="p-3">
              <div className="text-sm font-bold text-status-success">CLM automation</div>
              <p className="type-small text-muted-foreground mt-1">
                A DigiCert-commissioned Forrester composite model reported 312% ROI and $10.1M NPV
                over three years; these are modeled total-program results, not measured CLM labour
                savings.
              </p>
            </div>
            <div className="p-3">
              <div className="text-sm font-bold text-status-success">FIPS assurance</div>
              <p className="type-small text-muted-foreground mt-1">
                Avoided re-validation cost, preserved eligibility for federal/regulated contracts.
              </p>
            </div>
            <div className="p-3">
              <div className="text-sm font-bold text-status-success">Library CVE response</div>
              <p className="type-small text-muted-foreground mt-1">
                Faster detect → patch → attest cycles reduce exposure windows.
              </p>
            </div>
            <div className="p-3">
              <div className="text-sm font-bold text-status-success">Time-to-market / M&amp;A</div>
              <p className="type-small text-muted-foreground mt-1">
                Unified crypto policy accelerates product launches and acquisition integration.
              </p>
            </div>
          </div>
          <div className="space-y-2 border-t border-border pt-4">
            <p className="font-semibold">Study summary — Hub paraphrase</p>
            <p>
              The July 2025 DigiCert-commissioned Forrester TEI models one composite organization,
              with $13.3M in three-year risk-adjusted benefit present value. This total combines
              several benefit types; it is not annual labour savings or an established upper bound
              for another organization. The workshop uses the study’s Year 1 renewal-labour amount
              as an editable benchmark and exposes its own projection assumptions.
            </p>
            <a
              href="https://tei.forrester.com/go/DigiCert/DigiCertONE/index.html"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary underline"
            >
              Read the commissioned study and its assumptions
            </a>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <RoleButton
              emphasis="primary"
              onClick={onNavigateToWorkshop}
              className="px-6 py-3 min-h-touch font-bold rounded-lg transition-colors"
            >
              Start the Workshop <ArrowRight size={16} className="inline ml-1" />
            </RoleButton>
            <Link
              to="/learn/pqc-business-case"
              className="px-6 py-3 min-h-touch font-bold rounded-lg border border-border hover:bg-muted transition-colors inline-flex items-center gap-2 text-foreground"
            >
              <BookOpen size={16} />
              Pair with the Business Case module (LM-036)
            </Link>
          </div>
        </div>
        <SectionQuestions section="no-regret-roi" />
      </section>

      {/* Section 7: Program Office Model */}
      <section id="program-office" className="glass-panel p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-secondary/10">
            <Users size={24} className="text-secondary" />
          </div>
          <h2 className="type-section-title">Program Office Model — Who Runs CPM</h2>
        </div>
        <div className="space-y-4 text-sm text-foreground/80">
          <p>
            A CPM program stalls when it is owned by nobody or owned by everyone. The five roles
            below map to pillar ownership; headcount scales with organizational complexity. The FTE
            figures are this module&apos;s own estimate, not a published benchmark.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-xs border border-border">
              <thead>
                <tr className="bg-muted/60">
                  <th className="text-left p-2 border-b border-border">Role</th>
                  <th className="text-left p-2 border-b border-border">Pillar ownership</th>
                  <th className="text-left p-2 border-b border-border">
                    FTE — small / mid / large
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-border">
                  <td className="p-2 font-bold">Crypto Program Manager</td>
                  <td className="p-2">All pillars (program owner)</td>
                  <td className="p-2">0.5 / 1 / 2</td>
                </tr>
                <tr className="border-b border-border bg-muted/20">
                  <td className="p-2 font-bold">FIPS / CMVP Engineer</td>
                  <td className="p-2">Assurance</td>
                  <td className="p-2">0.5 / 1 / 2–3</td>
                </tr>
                <tr className="border-b border-border">
                  <td className="p-2 font-bold">CLM Architect</td>
                  <td className="p-2">Lifecycle</td>
                  <td className="p-2">0.5 / 1 / 2</td>
                </tr>
                <tr className="border-b border-border bg-muted/20">
                  <td className="p-2 font-bold">Crypto Developer Champion</td>
                  <td className="p-2">Inventory + Governance</td>
                  <td className="p-2">0 / 1 per BU / 1 per BU</td>
                </tr>
                <tr>
                  <td className="p-2 font-bold">Supplier Crypto Risk Analyst</td>
                  <td className="p-2">Governance + Observability</td>
                  <td className="p-2">0.25 / 0.5 / 1</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="overflow-x-auto">
            <div className="text-xs font-bold text-foreground mb-2">RACI — Pillars × Roles</div>
            <table className="w-full text-xs border border-border">
              <thead>
                <tr className="bg-muted/60">
                  <th className="text-left p-2 border-b border-border">Pillar</th>
                  <th className="p-2 border-b border-border text-center">Crypto PM</th>
                  <th className="p-2 border-b border-border text-center">FIPS Eng.</th>
                  <th className="p-2 border-b border-border text-center">CLM Arch.</th>
                  <th className="p-2 border-b border-border text-center">Dev Champion</th>
                  <th className="p-2 border-b border-border text-center">Supplier Analyst</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ['Inventory', 'A', 'C', 'C', 'R', 'I'],
                  ['Governance', 'R/A', 'C', 'C', 'C', 'R'],
                  ['Lifecycle (CLM)', 'A', 'C', 'R', 'C', 'I'],
                  ['Observability', 'A', 'C', 'R', 'I', 'R'],
                  ['Assurance (FIPS)', 'A', 'R', 'C', 'I', 'C'],
                ].map(([pillar, ...cells]) => (
                  <tr key={pillar} className="border-b border-border last:border-0">
                    <td className="p-2 font-bold">{pillar}</td>
                    {cells.map((c, i) => (
                      <td key={i} className="p-2 text-center text-muted-foreground">
                        {c}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="type-small text-muted-foreground mt-1">
              R = Responsible · A = Accountable · C = Consulted · I = Informed
            </p>
          </div>

          <div className="bg-primary/5 rounded-lg p-4 border border-primary/20">
            <div className="text-xs font-bold text-foreground mb-2">
              Skills gap — 6 competency domains
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {[
                [
                  'FIPS / CMVP process',
                  'Understanding CMVP submission, IG updates, MIP queue management',
                ],
                [
                  'CLM tooling',
                  'ACME/EST/CMP protocols, CA integration, EJBCA / Keyfactor / Venafi API depth',
                ],
                [
                  'CBOM tooling',
                  'SBOM generation (Syft, cdxgen), CycloneDX enrichment, inventory pipeline',
                ],
                [
                  'PQC algorithms',
                  'ML-KEM, ML-DSA, SLH-DSA parameter sets, hybrid construction tradeoffs',
                ],
                [
                  'Vendor negotiation — HSM firmware',
                  'Reading CMVP cert scope, firmware upgrade impact analysis, re-validation timelines',
                ],
                [
                  'Regulatory mapping',
                  'OMB M-23-02, CNSA 2.0, DORA Art. 9, NIS2 — mapping requirements to CPM pillar actions',
                ],
              ].map(([domain, detail]) => (
                <div key={domain} className="text-xs">
                  <div className="font-bold text-foreground">{domain}</div>
                  <p className="type-small text-muted-foreground">{detail}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <SourcedSectionPanel section={SYSTEMS_ENGINEERING_PRACTICE_SECTION} />

      {/* Section 8: Pre-Deployment Lab Blueprint */}
      <section id="lab-blueprint" className="glass-panel p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-accent/10">
            <FlaskConical size={24} className="text-accent" />
          </div>
          <h2 className="type-section-title">Pre-Deployment Lab Blueprint</h2>
        </div>
        <div className="space-y-4 text-sm text-foreground/80">
          <p>
            Crypto changes — library upgrades, HSM firmware, CA rotation, cipher-suite
            reconfiguration — must be validated in an isolated environment before touching
            production. The lab below is the minimum viable configuration; scale it to your risk
            profile.
          </p>

          <div className="bg-status-warning/10 rounded-lg p-4 border border-status-warning/30">
            <div className="flex items-start gap-2">
              <HardDrive size={18} className="text-status-warning mt-0.5" />
              <div>
                <div className="font-bold text-foreground text-sm mb-2">Hardware requirements</div>
                <ul className="text-xs space-y-1.5 text-muted-foreground list-disc list-inside">
                  <li>
                    <strong>1× network-attached HSM with a named FIPS 140-3 certificate</strong> —
                    choose a unit whose CMVP certificate names the exact module, firmware version,
                    level and approved algorithms you plan to test, and read its status (Active,
                    Historical or Revoked) and Security Policy. For PQC lab work, check whether the
                    certificate lists the PQC algorithm you intend to use; if it does not, treat
                    those operations as non-validated lab use, not as covered by the certificate.
                    Used for key generation, signing, and firmware-upgrade testing under lab
                    conditions; the HSM view of this module&apos;s Library CBOM Builder step shows
                    how certificate scope is recorded.
                  </li>
                  <li>
                    <strong>1× TLS termination appliance or isolated VM</strong> (nginx / HAProxy) —
                    for cipher-suite configuration testing and protocol-version enforcement
                    validation.
                  </li>
                  <li>
                    <strong>1× network tap / span port</strong> — passive capture shows what the
                    clients and servers in the captured handshakes offer and choose. In TLS 1.3 the
                    ClientHello lists the groups and signature algorithms a client offers and the
                    ServerHello shows what was selected, but later handshake messages, including the
                    certificate, are encrypted (RFC 9846). Passive capture does not enumerate every
                    suite a server supports and cannot show configured policy. Use active
                    enumeration against the lab stack (nmap ssl-enum-ciphers, sslyze, testssl.sh
                    connect to the server and test what it accepts; check that your version reports
                    the key-exchange groups you need, including any hybrid group), then compare all
                    three views (capture, scan, configuration files).
                  </li>
                  <li>
                    <strong>Optional:</strong> a smart card or USB token and a representative
                    IoT/embedded device sample for constrained-environment library validation. For
                    any token, record the certificate number, level and mode from its CMVP entry
                    rather than assuming a level.
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div className="bg-status-info/10 rounded-lg p-4 border border-status-info/30">
            <div className="flex items-start gap-2">
              <Package size={18} className="text-status-info mt-0.5" />
              <div>
                <div className="font-bold text-foreground text-sm mb-2">Software stack</div>
                <ul className="text-xs space-y-1.5 text-muted-foreground list-disc list-inside">
                  <li>
                    <strong>FIPS-validated library build</strong> — a validated OpenSSL FIPS
                    provider or wolfCrypt FIPS, compiled and installed in a clean isolated test
                    environment (separate from the OS package manager&apos;s OpenSSL).
                  </li>
                  <li>
                    <strong>ACVP client + NIST ACVTS Demo</strong> — with Demo access from NIST, run
                    the library&apos;s ACVP client against the ACVTS Demo sandbox before and after
                    any library or HSM firmware change. Demo results are test evidence for the
                    Assurance pillar, not a CAVP validation: only ACVTS Prod, used by accredited
                    labs, creates algorithm certificates.
                  </li>
                  <li>
                    <strong>Certificate scanner</strong> — Keyfactor Discovery, Venafi TLC scanner,
                    or open-source tooling (crt.sh lookups + custom scripts) for shadow-cert
                    discovery in the lab network.
                  </li>
                  <li>
                    <strong>SBOM generator → CBOM enrichment pipeline</strong> — Syft or cdxgen
                    generates CycloneDX SBOM; enrichment maps crypto components to CMVP status and
                    PQC readiness.
                  </li>
                  <li>
                    <strong>Separate test CA hierarchy</strong> — never share roots with production.
                    Document expiry of all test CA certs; include them in the lab CBOM.
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div className="border-t border-border pt-4">
            <div className="font-bold text-foreground text-sm mb-2">Lab isolation requirements</div>
            <ul className="text-xs space-y-1 text-muted-foreground list-disc list-inside">
              <li>
                VLAN-segregated from production; no direct internet routing (proxy only for
                NIST/CMVP lookups).
              </li>
              <li>
                HSM partition separate from any production HSM tenant; use dedicated lab slots.
              </li>
              <li>
                Lab credentials must not be usable in production; separate PKI roots enforces this
                structurally.
              </li>
            </ul>
          </div>

          <div className="bg-accent/5 rounded-lg p-4 border border-accent/20">
            <div className="font-bold text-foreground text-sm mb-2">
              Lab-to-prod promotion workflow — required evidence per change type
            </div>
            <ol className="text-xs space-y-2 text-muted-foreground list-decimal list-inside">
              <li>
                <strong>Cipher-suite / protocol-version change:</strong> cipher-suite scan clean
                (all endpoints negotiate approved suites), testssl.sh report attached, no deprecated
                protocol negotiated.
              </li>
              <li>
                <strong>Library upgrade:</strong> CMVP cert number verified active on csrc.nist.gov
                for the new version; ACVP run results attached; CVE scan clean on the new version.
              </li>
              <li>
                <strong>HSM firmware upgrade:</strong> new firmware hash verified against vendor
                security advisory; CMVP cert number for the upgraded firmware confirmed active (not
                historical); HSM self-test passed; ACVP evidence re-run if algorithm set changed.
              </li>
              <li>
                <strong>CA rotation (intermediate or root):</strong> test CA hierarchy created, all
                relying-party systems updated and re-tested, CRL/OCSP propagation verified, expiry
                of new certs entered in CLM system.
              </li>
              <li>
                <strong>Protocol deprecation rollout:</strong> all endpoints in scope confirmed
                non-negotiating of deprecated protocol by passive scan; rollback procedure
                documented and tested; SIEM drift-alert rule updated for the new policy baseline.
              </li>
            </ol>
          </div>
        </div>
      </section>

      {/* Section: Maturity Model Cross-Walk */}
      <section id="maturity-comparison" className="glass-panel p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-secondary/10">
            <Columns3 size={24} className="text-secondary" />
          </div>
          <h2 className="type-section-title">PQC Maturity Models — Cross-Walk</h2>
        </div>
        <div className="space-y-4 text-sm text-foreground/80">
          <p>
            Three models describe a similar progression — from unstructured, ad-hoc crypto practices
            to continuous, executive-reported readiness. The table is this module&apos;s own
            alignment of them by readiness band so you can map your organization across models used
            by different stakeholders and regulators.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-xs border border-border">
              <thead>
                <tr className="bg-muted/60">
                  <th className="text-left p-2 border-b border-border">Band</th>
                  <th className="text-left p-2 border-b border-border text-primary">
                    CSWP.39 (4 tiers)
                  </th>
                  <th className="text-left p-2 border-b border-border text-accent">
                    Meta PQC Levels (5)
                  </th>
                  <th className="text-left p-2 border-b border-border">CMMI (5 levels)</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="p-2 border-b border-border font-medium text-muted-foreground">
                    No awareness
                  </td>
                  <td className="p-2 border-b border-border font-bold">Tier 1 · Partial</td>
                  <td className="p-2 border-b border-border">PQ-Unaware</td>
                  <td className="p-2 border-b border-border text-muted-foreground">
                    Level 1 · Initial
                  </td>
                </tr>
                <tr className="bg-muted/20">
                  <td className="p-2 border-b border-border font-medium text-muted-foreground">
                    Threat recognized
                  </td>
                  <td className="p-2 border-b border-border font-bold">Tier 1 · Partial</td>
                  <td className="p-2 border-b border-border">PQ-Aware</td>
                  <td className="p-2 border-b border-border text-muted-foreground">
                    Level 2 · Managed
                  </td>
                </tr>
                <tr>
                  <td className="p-2 border-b border-border font-medium text-muted-foreground">
                    Policy &amp; design
                  </td>
                  <td className="p-2 border-b border-border font-bold">Tier 2 · Risk-Informed</td>
                  <td className="p-2 border-b border-border">PQ-Ready</td>
                  <td className="p-2 border-b border-border text-muted-foreground">
                    Level 3 · Defined
                  </td>
                </tr>
                <tr className="bg-muted/20">
                  <td className="p-2 border-b border-border font-medium text-muted-foreground">
                    Tools deployed
                  </td>
                  <td className="p-2 border-b border-border font-bold">Tier 3 · Repeatable</td>
                  <td className="p-2 border-b border-border">PQ-Hardened</td>
                  <td className="p-2 border-b border-border text-muted-foreground">
                    Level 4 · Quantitatively Managed
                  </td>
                </tr>
                <tr>
                  <td className="p-2 font-medium text-muted-foreground">Continuous</td>
                  <td className="p-2 font-bold">Tier 4 · Adaptive</td>
                  <td className="p-2">PQ-Enabled</td>
                  <td className="p-2 text-muted-foreground">Level 5 · Optimizing</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3">
              <div className="font-bold text-foreground mb-1">Scale difference</div>
              <p className="text-muted-foreground">
                CSWP.39 uses 4 tiers — this module&apos;s native scale. Meta and CMMI use 5 levels.
                This module places both Meta levels PQ-Unaware and PQ-Aware under CSWP.39 Tier 1;
                CSWP.39 itself does not map to Meta or CMMI.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Section: Further Reading */}
      <section id="further-reading" className="glass-panel p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-primary/10">
            <BookOpen size={24} className="text-primary" />
          </div>
          <h2 className="type-section-title">Further Reading &amp; Case Studies</h2>
        </div>
        <div className="space-y-3">
          <a
            href="https://engineering.fb.com/2026/04/16/security/post-quantum-cryptography-migration-at-meta-framework-lessons-and-takeaways/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-start gap-3 bg-muted/40 rounded-lg p-4 border border-border hover:border-primary/40 transition-colors group"
          >
            <div className="p-2 rounded-lg bg-accent/10 shrink-0">
              <Network size={18} className="text-accent" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-bold text-sm text-foreground group-hover:text-primary transition-colors">
                Post-Quantum Cryptography Migration at Meta: Framework, Lessons, and Takeaways
              </div>
              <div className="text-xs text-muted-foreground mt-0.5">
                Rafael Misoczki, Isaac Elbaz, Forrest Mertens &mdash; Meta Engineering &middot;
                April 2026
              </div>
              <p className="text-xs text-foreground/70 mt-1">
                Hyperscale deployment case study: five-tier PQC maturity model (PQ-Unaware →
                PQ-Enabled), ML-KEM-768 / ML-DSA-65 algorithm rationale, hybrid deployment strategy,
                and organizational lessons from migrating WhatsApp, Facebook/Messenger, and
                infrastructure teams.
              </p>
            </div>
            <ArrowRight
              size={16}
              className="text-muted-foreground shrink-0 mt-1 group-hover:text-primary transition-colors"
            />
          </a>
        </div>
      </section>

      {/* Footer cross-links */}
      <section
        data-section-id="end-of-module"
        data-reader-kind="end"
        className="glass-panel p-6 scroll-mt-20"
      >
        <div className="flex items-center gap-3 mb-3">
          <div className="p-2 rounded-lg bg-primary/10">
            <ShieldCheck size={20} className="text-primary" />
          </div>
          <h2 className="type-section-title">Where this module sits</h2>
        </div>
        <p className="text-xs text-muted-foreground">
          Pair CPM with{' '}
          <Link to="/learn/crypto-agility" className="underline">
            Crypto Agility (LM-007)
          </Link>{' '}
          for the technical swap-ability side,{' '}
          <Link to="/learn/pqc-governance" className="underline">
            PQC Governance (LM-037)
          </Link>{' '}
          for the operating model,{' '}
          <Link to="/learn/kms-pqc" className="underline">
            KMS &amp; PQC (LM-024)
          </Link>{' '}
          for key technical depth, and{' '}
          <Link to="/learn/pqc-business-case" className="underline">
            Business Case (LM-036)
          </Link>{' '}
          for quantum-dependent ROI modeling.
        </p>
      </section>
    </div>
  )
}
