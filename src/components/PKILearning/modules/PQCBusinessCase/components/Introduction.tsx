// SPDX-License-Identifier: AGPL-3.0-only
import React from 'react'
import {
  DollarSign,
  TrendingUp,
  ShieldAlert,
  Calculator,
  Presentation,
  ArrowRight,
  Scale,
  BarChart3,
  KeyRound,
  FileSignature,
  Layers,
  Umbrella,
} from 'lucide-react'
import { InlineTooltip } from '@/components/ui/InlineTooltip'
import { BusinessCaseRiskGate } from './BusinessCaseRiskGate'
import { LearnStepper } from '@/components/PKILearning/LearnStepper'
import { ReaderSubsection } from '@/components/PKILearning/common/ReaderSection'
import { RoleButton } from '@/components/grammar'

interface IntroductionProps {
  onNavigateToWorkshop: () => void
}

// ─── Step 1: Why + Concepts + Cost Categories ────────────────────────────────

const Step1WhyConceptsCosts: React.FC = () => (
  <div className="space-y-8 w-full">
    {/* Section 1: Why Build a Business Case? */}
    <ReaderSubsection subsectionId="roi-1">
      <section className="glass-panel p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-primary/10">
            <DollarSign size={24} className="text-primary" />
          </div>
          <h2 className="type-section-title">Why Build a PQC Business Case?</h2>
        </div>
        <div className="space-y-4 text-sm text-foreground/80">
          <p>
            <InlineTooltip term="Post-Quantum Cryptography">
              Post-quantum cryptography
            </InlineTooltip>{' '}
            migration is not just a technical initiative &mdash; it requires significant
            organizational investment. A well-constructed business case translates technical risk
            into financial language that executives and boards understand.
          </p>
          <div className="space-y-1.5">
            <p className="text-sm text-foreground/90">
              Delay tends to compound cost: more data exposed to harvest-now-decrypt-later
              collection, more legacy cryptography to unwind, and less time before published
              transition dates.
            </p>
            <p className="text-xs text-muted-foreground mt-2">
              Our summary. Sources for the dates: NIST IR 8547 (final, October 2026) deprecates RSA
              and elliptic-curve algorithms after 2030 and disallows them after 2035, and NIST said
              on 3 December 2026 that it will soon release a revised, more aggressive timeline; the
              joint CISA, NSA and NIST quantum-readiness factsheet (2023) urges organizations to
              start inventories and roadmaps now.
            </p>
          </div>
          <p>
            Without executive buy-in and adequate funding, PQC migration stalls. The business case
            bridges the gap between technical teams who understand the urgency and decision-makers
            who control budgets.
          </p>
        </div>
      </section>
    </ReaderSubsection>

    {/* Section 1b: The two time-bound risks — HNDL and TNFL */}
    <ReaderSubsection subsectionId="roi-2">
      <section className="glass-panel p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-status-error/10">
            <ShieldAlert size={24} className="text-status-error" />
          </div>
          <h2 className="type-section-title">The Two Time-Bound Quantum Risks</h2>
        </div>
        <div className="space-y-4 text-sm text-foreground/80">
          <p>
            A credible business case names <em>two</em> distinct, already-running risks — not one.
            They hit different systems, on different clocks, and they map to the two parallel
            migration tracks a program runs. Framing only the data-confidentiality risk leaves the
            signature-forgery half of the estate — and whole sectors like OT, PKI operators, and
            code-signing shops — out of the argument.
          </p>
          <BusinessCaseRiskGate />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col">
              <div className="flex items-center gap-2 mb-2">
                <div className="p-1.5 rounded bg-primary/10 text-primary">
                  <KeyRound size={16} />
                </div>
                <div className="text-sm font-bold text-foreground">
                  HNDL &mdash; Harvest Now, Decrypt Later
                </div>
              </div>
              <p className="text-xs text-muted-foreground mb-2 flex-grow">
                Adversaries capture encrypted traffic <strong>today</strong> and store it to decrypt
                once a quantum computer exists. The risk is active now for traffic captured over
                quantum-vulnerable public-key key establishment whose confidentiality must outlast
                the quantum threat horizon.
              </p>
              <div className="type-small text-muted-foreground/80 border-t border-border pt-2">
                <strong>Drives urgency on:</strong> long-lived secrets (trade secrets, M&amp;A,
                health records, attorney-client) and internet-exposed key exchange.
                <br />
                <strong>Migration Track A:</strong> key exchange &amp; confidentiality (TLS, VPN,
                data-at-rest).
              </div>
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-2 mb-2">
                <div className="p-1.5 rounded bg-status-warning/10 text-status-warning">
                  <FileSignature size={16} />
                </div>
                <div className="text-sm font-bold text-foreground">
                  TNFL &mdash; Trust Now, Forge Later
                </div>
              </div>
              <p className="text-xs text-muted-foreground mb-2 flex-grow">
                Long-lived signatures and trust anchors signed today stay trusted for years. Once a
                quantum computer can forge them, an attacker can mint trusted software updates,
                certificates, or firmware. Signature migration has the{' '}
                <strong>longest lead times</strong> (PKI, toolchains, HSMs), so it must start in
                parallel — not after HNDL.
              </p>
              <div className="type-small text-muted-foreground/80 border-t border-border pt-2">
                <strong>Drives urgency on:</strong> PKI roots (20+ yr), code- &amp; firmware-signing
                keys, OT safety certificates, long-validity document signatures.
                <br />
                <strong>Migration Track B:</strong> signatures, PKI &amp; authentication.
              </div>
            </div>
          </div>
          <div className="bg-primary/5 rounded-lg p-4 border border-primary/20">
            <p className="text-xs text-foreground/90">
              <strong>The decision point:</strong> data with a 10+ year confidentiality requirement
              in a regulated industry means <strong>HNDL alone</strong> justifies immediate action;
              where signature integrity is the primary risk (OT/ICS, PKI operators),{' '}
              <strong>TNFL drives the urgency on a different set of systems</strong>. Most
              enterprises carry both and therefore run both tracks at once.
            </p>
          </div>
        </div>
      </section>
    </ReaderSubsection>

    {/* Section 2: Key Concepts */}
    <ReaderSubsection subsectionId="roi-3">
      <section className="glass-panel p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-secondary/10">
            <BarChart3 size={24} className="text-secondary" />
          </div>
          <h2 className="type-section-title">Key Financial Concepts</h2>
        </div>
        <div className="space-y-4 text-sm text-foreground/80">
          <p>
            Building a compelling case requires fluency in two financial measures that executives
            use to evaluate technology investments, and in explaining them to a board:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <div className="text-xs font-bold text-primary mb-1">
                Total Cost of Ownership (TCO)
              </div>
              <p className="text-xs text-muted-foreground">
                The complete cost of migration including software, hardware, training, consulting,
                downtime, and ongoing operational changes over the full lifecycle.
              </p>
            </div>
            <div className="space-y-1.5">
              <div className="text-xs font-bold text-primary mb-1">Risk-Adjusted ROI</div>
              <p className="text-xs text-muted-foreground">
                Return on investment weighted by the probability and magnitude of quantum-enabled
                breaches, regulatory fines, and competitive disadvantage from inaction.
              </p>
            </div>
            <div className="space-y-1.5">
              <div className="text-xs font-bold text-primary mb-1">Board Communication</div>
              <p className="text-xs text-muted-foreground">
                Translating technical quantum risk into business language: revenue impact, market
                position, regulatory exposure, and fiduciary responsibility.
              </p>
            </div>
          </div>
        </div>
      </section>
    </ReaderSubsection>

    {/* Section 3: Cost Categories */}
    <ReaderSubsection subsectionId="roi-4">
      <section className="glass-panel p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-primary/10">
            <TrendingUp size={24} className="text-primary" />
          </div>
          <h2 className="type-section-title">PQC Migration Cost Categories</h2>
        </div>
        <div className="space-y-4 text-sm text-foreground/80">
          <p>
            The financial case has four parts: the migration costs, and three groups of benefits or
            avoided losses. Estimate each one, and do not count the same avoided loss twice:
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col">
              <div className="flex items-center gap-2 mb-2">
                <div className="p-1.5 rounded bg-primary/10 text-primary">
                  <Calculator size={16} />
                </div>
                <div className="text-sm font-bold text-foreground">Migration Costs</div>
              </div>
              <ul className="text-xs text-muted-foreground space-y-1 flex-grow">
                <li>&bull; Software upgrades and license fees</li>
                <li>&bull; Hardware replacements (HSMs, accelerators)</li>
                <li>&bull; Staff training and certification</li>
                <li>&bull; External consulting and integration</li>
                <li>&bull; Testing and validation effort</li>
              </ul>
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-2 mb-2">
                <div className="p-1.5 rounded bg-status-error/10 text-status-error">
                  <ShieldAlert size={16} />
                </div>
                <div className="text-sm font-bold text-foreground">Breach Avoidance Savings</div>
              </div>
              <ul className="text-xs text-muted-foreground space-y-1 flex-grow">
                <li>
                  &bull; <InlineTooltip term="Harvest Now, Decrypt Later">HNDL</InlineTooltip>{' '}
                  attack exposure (data already at risk)
                </li>
                <li>&bull; Per-record breach costs (industry-specific)</li>
                <li>&bull; Historical data retroactive exposure</li>
                <li>&bull; Reputational damage and customer loss</li>
              </ul>
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-2 mb-2">
                <div className="p-1.5 rounded bg-status-warning/10 text-status-warning">
                  <Scale size={16} />
                </div>
                <div className="text-sm font-bold text-foreground">
                  Compliance Penalty Avoidance
                </div>
              </div>
              <ul className="text-xs text-muted-foreground space-y-1 flex-grow">
                <li>&bull; Regulatory fines (GDPR, HIPAA, PCI DSS)</li>
                <li>&bull; Government contract eligibility (CMMC, FedRAMP)</li>
                <li>
                  &bull; Scope-bound transition dates: CNSA 2.0 (FAQ v2.2, National Security Systems
                  only), EO 14412 &amp; OMB M-26-15 (U.S. federal civilian agencies), and ANSSI
                  (mandatory in specific certification contexts). By contrast, EU PQC Roadmap v1.1
                  is advisory Member State guidance, and DORA/NIS2 impose cyber risk-management
                  duties rather than fixed PQC cutoff dates
                </li>
                <li>&bull; Audit and remediation costs</li>
              </ul>
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-2 mb-2">
                <div className="p-1.5 rounded bg-success/10 text-success">
                  <TrendingUp size={16} />
                </div>
                <div className="text-sm font-bold text-foreground">
                  Operational &amp; Competitive
                </div>
              </div>
              <ul className="text-xs text-muted-foreground space-y-1 flex-grow">
                <li>&bull; Reduced operational complexity (crypto agility)</li>
                <li>&bull; Market differentiation and trust signaling</li>
                <li>&bull; Possible insurance premium reductions</li>
                <li>&bull; Vendor and partner ecosystem alignment</li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </ReaderSubsection>

    {/* Section 3b: The eight cost-driver categories + umbrella framing */}
    <ReaderSubsection subsectionId="roi-5">
      <section className="glass-panel p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-secondary/10">
            <Layers size={24} className="text-secondary" />
          </div>
          <h2 className="type-section-title">Sizing the Spend: Eight Cost Drivers</h2>
        </div>
        <div className="space-y-4 text-sm text-foreground/80">
          <p>
            Don&apos;t wait for precise numbers — estimate each cost driver separately and refine as
            discovery matures. A multi-year PQC budget breaks into eight categories:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {[
              {
                t: 'Discovery & inventory tooling',
                d: 'Crypto-discovery platforms plus deployment, integration, and ongoing licenses.',
              },
              {
                t: 'Cryptographic engineering labor',
                d: 'PQC talent is scarce and commands premium rates.',
              },
              {
                t: 'Vendor PQC licensing & upgrades',
                d: 'Often a step change rather than a line item: price HSM firmware upgrades and any PQC feature licenses with your own vendor, per module, before assuming a number.',
              },
              {
                t: 'HSM & hardware refresh',
                d: 'Older HSMs may not support PQC key types; ask your vendor for current lead times.',
              },
              {
                t: 'PKI modernization',
                d: 'CA upgrades, automated certificate lifecycle, root-CA ceremonies — needed regardless of PQC.',
              },
              {
                t: 'Performance & capacity uplift',
                d: 'CPU, memory, bandwidth, and storage increases from larger keys and signatures.',
              },
              {
                t: 'Testing environments',
                d: 'Production-mirror environments to validate before rollout.',
              },
              {
                t: 'Program management overhead',
                d: 'Program manager, project office tools, steering committee support, training, compliance tracking, board reporting.',
              },
            ].map((c, i) => (
              <div key={i} className="space-y-1.5">
                <div className="text-xs font-bold text-foreground mb-0.5">{c.t}</div>
                <p className="type-small text-muted-foreground">{c.d}</p>
              </div>
            ))}
          </div>

          <div className="bg-primary/5 rounded-lg p-4 border border-primary/20 flex gap-3">
            <Umbrella size={20} className="text-primary shrink-0 mt-0.5" />
            <div>
              <div className="text-sm font-bold text-foreground mb-1">
                The infrastructure-modernization umbrella
              </div>
              <p className="text-xs text-foreground/90">
                Combine independently justified investments — PKI automation for short certificate
                lifetimes, FIPS 140-3 upgrades for the FIPS 140-2 sunset, HSM refresh for
                end-of-life hardware, library upgrades for CVEs — into a single &ldquo;cryptographic
                infrastructure modernization&rdquo; program. Presenting PQC as part of overdue
                security modernization can spread the cost over refresh cycles that are already
                funded, instead of asking for one large budget.
              </p>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="text-xs font-bold text-foreground mb-2">
              The one published anchor — and how to build your own
            </div>
            <ul className="type-small text-muted-foreground space-y-1">
              <li>
                &bull; The main government-published PQC migration cost figure is the U.S. federal
                civilian estimate: <strong>about $7.1B for 2025–2035</strong> in 2024 dollars, a
                rough estimate for prioritized systems (OMB, Report to Congress). It was built
                bottom-up from agency cryptographic inventories — which is why it is quotable and
                most vendor figures are not.
              </li>
              <li>
                &bull; Beware round numbers with no owner. Per-organization PQC program costs
                circulate widely (&ldquo;$2–5M for discovery&rdquo;, &ldquo;$300–500M for a global
                telco&rdquo;) and almost none of them trace to a published methodology. If you
                cannot name whose board approved a number, do not put it in front of yours.
              </li>
              <li>
                &bull; Derive your own instead: count the assets you actually have (certificates,
                HSMs, applications, third-party integrations), price one representative unit of each
                with your own vendors, and multiply. The Cost Model Explorer in Step 1 does not
                count your assets; it compares several costing methods on one scenario, so you can
                see the spread rather than a single number.
              </li>
            </ul>
            <p className="type-small text-muted-foreground mt-2">
              Present gross program cost and net <em>incremental</em> cost separately — much of the
              spend is modernization you needed anyway. And state which method produced each figure;
              a board can challenge a method, but it cannot challenge a number from nowhere.
            </p>
          </div>
        </div>
      </section>
    </ReaderSubsection>

    {/* Section 3d: Choosing a costing model + triangulation */}
    <ReaderSubsection subsectionId="roi-6">
      <section className="glass-panel p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-secondary/10">
            <Calculator size={24} className="text-secondary" />
          </div>
          <h2 className="type-section-title">Choosing a Costing Model</h2>
        </div>
        <div className="space-y-4 text-sm text-foreground/80">
          <p>
            The workshop&apos;s cost estimates are illustrative and depend on the scenario inputs,
            scope and assumptions. Estimate the same scoped program in <em>more than one way</em>,
            then examine which inputs and assumptions the methods share. Agreement between
            correlated methods is not independent validation; divergence is a prompt to investigate.
            The Cost Model Explorer (Step 1) compares five costing methods on one scenario, next to
            a cost-of-inaction reference line:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {[
              {
                t: 'Parametric / budget-anchored',
                d: 'Top-down: a share of IT or security budget, or a per-asset unit cost (per certificate, per HSM, per application). Fast sanity check on any bottom-up total.',
              },
              {
                t: 'Bottom-up activity-based',
                d: 'Sum costs per phase and per asset class. The U.S. federal civilian estimate — about $7.1B for 2025–2035, a rough figure for prioritized systems — was built this way, aggregating agency-level cryptographic inventories (OMB).',
              },
              {
                t: 'Probabilistic (Monte Carlo)',
                d: 'Choose distributions for uncertain cost drivers and simulate a range of outcomes. P10, P50 and P90 are the costs that 10%, 50% and 90% of those simulated outcomes stay at or below, conditional on the chosen model and assumptions. They do not establish the probability of the actual cost falling within the range. Test how the results change when assumptions change.',
              },
              {
                t: 'Judgmental / scenario',
                d: 'Expert-elicited optimistic / expected / conservative columns. Cheap, honest about uncertainty, and legible to a board.',
              },
              {
                t: 'Analogical / historical',
                d: 'Calibrate against prior cryptographic transitions (SHA-1→SHA-2, TLS 1.3) and other large IT programs such as Y2K, adjusting for PQC’s larger keys and longer-lived assets.',
              },
              {
                t: 'Risk / expected breach loss (ALE)',
                d: 'The risk side: annualized loss expectancy (loss per incident × expected incidents per year) plus harvest-now-decrypt-later exposure scored by data longevity, sensitivity, and current crypto strength.',
              },
            ].map((c, i) => (
              <div key={i} className="space-y-1.5">
                <div className="text-xs font-bold text-foreground mb-0.5">{c.t}</div>
                <p className="type-small text-muted-foreground">{c.d}</p>
              </div>
            ))}
          </div>

          <div className="bg-primary/5 rounded-lg p-4 border border-primary/20 flex gap-3">
            <Scale size={20} className="text-primary shrink-0 mt-0.5" />
            <div>
              <div className="text-sm font-bold text-foreground mb-1">
                Triangulate &mdash; don&apos;t trust one number
              </div>
              <p className="text-xs text-foreground/90">
                The workshop&apos;s ROI Calculator compares the per-product estimate with a second,
                assessment-derived heuristic and flags disagreement. Both can share scenario inputs
                and assumptions, so agreement does not establish reliability or independent
                evidence. Use your own scoped costs, supplier pricing and uncertainty analysis
                alongside your finance team&apos;s discounted-cash-flow model before committing
                capital.
              </p>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="text-xs font-bold text-foreground mb-2">
              Timeline &amp; urgency anchors (one published planning scenario)
            </div>
            <ul className="type-small text-muted-foreground space-y-1">
              <li>
                &bull; Full migration runs <strong>5–7 years (small)</strong>,{' '}
                <strong>8–12 (medium)</strong>, and <strong>12–15+ (large enterprises)</strong> —
                against a fault-tolerant quantum window of <strong>2028–2033</strong> (Campbell,{' '}
                <em>Computers</em> 2026, 15(1):9, peer-reviewed). This is one paper&apos;s planning
                scenario, not an official forecast — test your plan against earlier and later
                quantum dates too.
              </li>
              <li>
                &bull; <strong>Mosca&apos;s inequality (X + Y &gt; Z):</strong> if data secrecy
                shelf-life (X) plus migration time (Y) exceeds time-to-quantum (Z), you are already
                late. You do not need an exact Q-Day date: Z is an estimate, so test the sum against
                both early and late values.
              </li>
              <li>
                &bull; A major cost driver is systems that cannot accept new cryptography, because
                it is hardwired in hardware or firmware or because they lack capacity. The OMB
                report attributes a significant share of its estimate to replacing those systems.
              </li>
            </ul>
          </div>
        </div>
      </section>
    </ReaderSubsection>

    {/* Section 3c: Benefit arguments beyond the urgency drivers */}
    <ReaderSubsection subsectionId="roi-7">
      <section className="glass-panel p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-success/10">
            <TrendingUp size={24} className="text-success" />
          </div>
          <h2 className="type-section-title">Benefit Arguments That Strengthen the Case</h2>
        </div>
        <div className="space-y-3 text-sm text-foreground/80">
          <p>
            Beyond avoiding the two quantum risks, four arguments turn a defensive ask into a
            positive investment case:
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {[
              {
                t: 'Immediate classical-security value',
                d: 'A quantum-focused inventory surfaces deprecated TLS, weak keys, expired certs, and CVE-laden libraries you can fix now — which may justify the discovery spend on classical grounds alone.',
              },
              {
                t: 'Regulatory trust & approval acceleration',
                d: 'A documented cryptography bill of materials (CBOM, an inventory of the algorithms, keys and certificates your systems use), risk assessment, and roadmap signal proactive risk management to regulators and can smooth supervisory review of new products.',
              },
              {
                t: 'Competitive differentiation & market access',
                d: 'Quantum readiness is starting to become a procurement criterion: a June 2026 U.S. executive order directs a proposed rule requiring covered federal contractors to meet NIST standards, including post-quantum ones, by December 31, 2030. Demonstrable PQC infrastructure may help win bids that require it.',
              },
              {
                t: 'Talent attraction & retention',
                d: 'PQC and crypto-agility work is frontier engineering — a serious program is a recruiting and retention asset in a scarce-skills market.',
              },
            ].map((b, i) => (
              <div key={i} className="space-y-1.5">
                <div className="text-xs font-bold text-primary mb-0.5">{b.t}</div>
                <p className="type-small text-muted-foreground">{b.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </ReaderSubsection>
  </div>
)

// ─── Step 2: Workshop + Resources + CTA ──────────────────────────────────────

const Step2WorkshopAndResources: React.FC<{ onNavigateToWorkshop: () => void }> = ({
  onNavigateToWorkshop,
}) => (
  <div className="space-y-8 w-full">
    {/* Section 4: Workshop Preview */}
    <section className="glass-panel p-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 rounded-lg bg-secondary/10">
          <Presentation size={24} className="text-secondary" />
        </div>
        <h2 className="type-section-title">Workshop: Build Your Business Case</h2>
      </div>
      <div className="space-y-4 text-sm text-foreground/80">
        <p>
          The workshop guides you through five steps to create a complete, data-driven PQC
          investment case:
        </p>
        <div className="space-y-2">
          {[
            {
              n: 1,
              t: 'Cost Model Explorer',
              d: 'See how five costing models diverge on one scenario — build the instinct not to trust any single number.',
            },
            {
              n: 2,
              t: 'ROI Calculator',
              d: 'Score migration cost, breach avoidance, and compliance, then cross-check the total against your assessment.',
            },
            {
              n: 3,
              t: 'Breach Scenario Simulator',
              d: 'Model the financial impact of classical vs. quantum-enabled breaches with industry-specific cost data.',
            },
            {
              n: 4,
              t: 'Cost of Inaction',
              d: 'Compare start-now and delayed-migration scenarios over the same ten-year horizon, with assumptions and uncertainty visible.',
            },
            {
              n: 5,
              t: 'Board Pitch Builder',
              d: 'Assemble a professional board memo, populated from the previous steps’ outputs.',
            },
          ].map((step) => (
            <div key={step.n} className="flex items-start gap-3 bg-muted/50 rounded-lg p-3">
              <span className="text-sm font-bold text-primary shrink-0 w-6 text-center">
                {step.n}
              </span>
              <div>
                <div className="text-sm font-medium text-foreground">{step.t}</div>
                <p className="text-xs text-muted-foreground">{step.d}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>

    {/* CTA */}
    <div className="text-center">
      <RoleButton
        emphasis="primary"
        onClick={onNavigateToWorkshop}
        className="inline-flex items-center gap-2 px-6 py-3 font-bold rounded-lg transition-colors"
      >
        Start Workshop <ArrowRight size={18} />
      </RoleButton>
      <p className="text-xs text-muted-foreground mt-2">
        Calculate ROI, model breach scenarios, and build a board-ready investment case.
      </p>
    </div>
  </div>
)

// ─── Main Component ───────────────────────────────────────────────────────────

export const Introduction: React.FC<IntroductionProps> = ({ onNavigateToWorkshop }) => {
  const steps = [
    {
      id: 'roi',
      label: 'Investment & Costs',
      content: <Step1WhyConceptsCosts />,
      steps: 'auto' as const,
    },
    {
      id: 'board',
      label: 'Workshop & Resources',
      content: <Step2WorkshopAndResources onNavigateToWorkshop={onNavigateToWorkshop} />,
    },
  ]

  return <LearnStepper steps={steps} />
}
