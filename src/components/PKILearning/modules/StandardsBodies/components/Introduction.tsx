// SPDX-License-Identifier: AGPL-3.0-only
import React from 'react'
import { Link } from 'react-router'
import {
  Scale,
  Shield,
  Globe,
  Building2,
  Network,
  CheckCircle2,
  ArrowRight,
  AlertTriangle,
  BookOpen,
  ExternalLink,
  Layers,
  Lock,
  FileCheck,
  Map,
  Puzzle,
} from 'lucide-react'
import { InlineTooltip } from '@/components/ui/InlineTooltip'
import { LearnStepper } from '@/components/PKILearning/LearnStepper'
import { ReaderSubsection } from '@/components/PKILearning/common/ReaderSection'
import { ETSI_MEMBERS, ITU_MEMBERS, SC27_MEMBERS, THREEGPP_MEMBERSHIP } from '../data'
import { RoleButton } from '@/components/grammar'
import { LegalForceDecisionVisual } from './LegalForceDecisionVisual'

interface IntroductionProps {
  onNavigateToWorkshop: () => void
}

// ─── Step 1: The Three Roles ──────────────────────────────────────────────────

const Step1ThreeRoles: React.FC = () => (
  <div className="space-y-8 w-full">
    <section className="glass-panel p-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 rounded-lg bg-primary/10">
          <Layers size={24} className="text-primary" />
        </div>
        <h2 className="type-section-title">Three Distinct Roles in the PQC Ecosystem</h2>
      </div>
      <div className="space-y-4 text-sm text-foreground/80">
        <p>
          The PQC transition involves three fundamentally different types of organizations, each
          playing a distinct role. Confusing them is a common source of compliance mistakes.
        </p>
        <div className="p-4">
          <p className="text-sm italic text-foreground/90">
            Think of it like building construction: <strong>standardization bodies</strong> write
            the building codes (what materials are safe), <strong>certification bodies</strong> are
            the inspectors who verify that a specific building meets those codes, and{' '}
            <strong>compliance frameworks</strong> are the zoning laws that say &quot;in this
            jurisdiction, meeting code is mandatory for these buildings.&quot; All three are
            necessary; none is redundant.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
          <div className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <BookOpen size={18} className="text-primary" />
              <span className="font-bold text-foreground">Standardization Bodies</span>
            </div>
            <p className="text-xs text-muted-foreground mb-3">
              Create technical standards: algorithm specifications, security levels, protocol
              integration. Their output is a published document, not a certificate.
            </p>
            <div className="text-xs space-y-1">
              <div className="font-medium text-foreground">Examples:</div>
              <div>
                &bull; <InlineTooltip term="NIST">NIST</InlineTooltip> → FIPS 203/204/205
              </div>
              <div>
                &bull; <InlineTooltip term="IETF">IETF</InlineTooltip> → RFCs (RFC 9629)
              </div>
              <div>
                &bull; <InlineTooltip term="ETSI">ETSI</InlineTooltip> → TS 103 744
              </div>
              <div>&bull; ISO/IEC → International Standards</div>
            </div>
          </div>
          <div className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <FileCheck size={18} className="text-secondary" />
              <span className="font-bold text-foreground">Certification Bodies</span>
            </div>
            <p className="text-xs text-muted-foreground mb-3">
              Certify that products/systems correctly implement standards. Their output is a
              certificate (or certificate number) tied to a specific product version.
            </p>
            <div className="text-xs space-y-1">
              <div className="font-medium text-foreground">Examples:</div>
              <div>
                &bull; <InlineTooltip term="CMVP">CMVP</InlineTooltip> → FIPS 140-3 certs
              </div>
              <div>
                &bull; <InlineTooltip term="CAVP">CAVP</InlineTooltip> (Cryptographic Algorithm
                Validation Program) → algorithm validation, tested via ACVP (Automated Cryptographic
                Validation Protocol)
              </div>
              <div>
                &bull; <InlineTooltip term="Common Criteria">Common Criteria</InlineTooltip>{' '}
                certification bodies → CC certificates
              </div>
              <div>
                &bull; EUCC certification bodies → EU product certs (
                <InlineTooltip term="ENISA">ENISA</InlineTooltip> publishes them)
              </div>
            </div>
          </div>
          <div className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <Scale size={18} className="text-status-warning" />
              <span className="font-bold text-foreground">Compliance Frameworks</span>
            </div>
            <p className="text-xs text-muted-foreground mb-3">
              Regulations and mandates that reference standards and require certifications. Their
              output is a legal/regulatory obligation, not a technical specification.
            </p>
            <div className="text-xs space-y-1">
              <div className="font-medium text-foreground">Examples:</div>
              <div>
                &bull; <InlineTooltip term="FIPS 140-3">FIPS 140-3</InlineTooltip> (US federal
                procurement rule; it is also a standard)
              </div>
              <div>
                &bull; <InlineTooltip term="CNSA 2.0">CNSA 2.0</InlineTooltip> (NSA NSS mandate)
              </div>
              <div>
                &bull; <InlineTooltip term="NIS2">NIS2 Directive</InlineTooltip> (EU essential and
                important entities)
              </div>
              <div>
                &bull; <InlineTooltip term="eIDAS">eIDAS 2.0</InlineTooltip> (EU digital identity)
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section className="glass-panel p-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 rounded-lg bg-secondary/10">
          <Network size={24} className="text-secondary" />
        </div>
        <h2 className="type-section-title">How the Three Roles Interact</h2>
      </div>
      <div className="space-y-4 text-sm text-foreground/80">
        <p>
          The three roles form a chain: a standards body publishes an algorithm specification → a
          certification body validates that a product correctly implements it → a compliance
          framework can require regulated entities to use certified products.
        </p>
        <div className="flex flex-col sm:flex-row items-stretch gap-0">
          {[
            {
              step: '1',
              who: 'NIST',
              what: 'Publishes FIPS 203 (ML-KEM algorithm specification)',
              color: 'bg-primary/5 border-primary/30',
            },
            {
              step: '→',
              who: '',
              what: '',
              color:
                'bg-transparent border-transparent flex items-center justify-center text-muted-foreground text-2xl',
            },
            {
              step: '2',
              who: 'CAVP / CMVP',
              what: 'CAVP validates the ML-KEM implementation (algorithm certificate); CMVP validates the whole cryptographic module, here a hardware security module or HSM (FIPS 140-3 certificate)',
              color: 'bg-secondary/5 border-secondary/30',
            },
            {
              step: '→',
              who: '',
              what: '',
              color:
                'bg-transparent border-transparent flex items-center justify-center text-muted-foreground text-2xl',
            },
            {
              step: '3',
              who: 'NSA / CNSA 2.0',
              what: 'Requires National Security Systems to use ML-KEM-1024, in NIAP-validated products that use CMVP-validated modules',
              color: 'bg-status-warning/5 border-status-warning/30',
            },
          ].map((item, idx) =>
            item.who === '' ? (
              <div
                key={idx}
                className="hidden sm:flex items-center text-2xl text-muted-foreground px-1"
              >
                →
              </div>
            ) : (
              <div key={idx} className={`flex-1 rounded-lg p-3 border ${item.color}`}>
                <div className="text-xs font-bold text-muted-foreground mb-1">Step {item.step}</div>
                <div className="text-sm font-semibold text-foreground mb-1">{item.who}</div>
                <p className="text-xs text-muted-foreground">{item.what}</p>
              </div>
            )
          )}
        </div>
        <div className="p-3 mt-2">
          <p className="text-xs text-muted-foreground">
            <strong className="text-foreground">Key insight:</strong> You can <em>comply with</em> a
            framework, be <em>certified against</em> a standard, and the standard body{' '}
            <em>writes</em> the standard — three verbs, three different relationships.
          </p>
        </div>
      </div>
    </section>
  </div>
)

// ─── Step 2: Governmental vs Non-Governmental ─────────────────────────────────

const Step2GovVsNonGov: React.FC = () => (
  <div className="space-y-8 w-full">
    <section className="glass-panel p-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 rounded-lg bg-primary/10">
          <Building2 size={24} className="text-primary" />
        </div>
        <h2 className="type-section-title">Governmental vs Non-Governmental</h2>
      </div>
      <div className="space-y-4 text-sm text-foreground/80">
        <p>
          Whether a document is legally binding is not decided by who issued it. Ask four separate
          questions: <strong>who is the issuer</strong>, <strong>what type of document</strong> is
          it, <strong>which binding instrument</strong> (if any) gives it legal force, and{' '}
          <strong>whose systems fall inside its perimeter</strong>. Governmental and
          non-governmental issuers can each publish advice, and each can publish something that
          binds, once an instrument makes it so.
        </p>
        <LegalForceDecisionVisual />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="p-4">
            <div className="text-xs font-bold text-foreground mb-1">
              A government guideline that is voluntary
            </div>
            <p className="text-xs text-muted-foreground">
              BSI TR-02102-1 is issued by a government agency, yet BSI presents its content as
              recommendations; it notes that other BSI documents are binding for certain
              applications. Same issuer, different documents, different force. NSA says the same of
              CNSA 2.0 outside its perimeter: adoption is encouraged, but it is not an NSA
              requirement beyond national security systems.
            </p>
          </div>
          <div className="p-4">
            <div className="text-xs font-bold text-foreground mb-1">
              A private standard that an instrument incorporates
            </div>
            <p className="text-xs text-muted-foreground">
              ISO/IEC 19790 is an international standard. FIPS 140-3 lists it, with ISO/IEC 24759,
              as the technical requirements and test basis, and FIPS 140-3 applies to federal
              agencies that use cryptography to protect sensitive information. The standard gains
              force for that group through the FIPS; private and commercial organizations may adopt
              it voluntarily.
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <Shield size={16} className="text-primary" />
              <span className="font-semibold text-foreground">Governmental Bodies</span>
            </div>
            <p className="text-xs text-muted-foreground mb-3">
              Government agencies. Some of what they issue is binding on defined parties (for
              example FIPS for federal agencies, or CNSA 2.0 for national security systems); much is
              guidance (for example BSI TR-02102-1 recommendations). The force comes from the
              instrument and its stated perimeter, not from the issuer being a government.
            </p>
            <div className="divide-y divide-border text-xs">
              {[
                { body: 'NIST', role: 'US: PQC algorithm standardization (FIPS)', region: '🇺🇸' },
                { body: 'NSA', role: 'US: CNSA 2.0 mandate for NSS', region: '🇺🇸' },
                { body: 'CISA', role: 'US: Federal procurement guidance', region: '🇺🇸' },
                { body: 'BSI', role: 'Germany: TR-02102 series', region: '🇩🇪' },
                {
                  body: 'ANSSI',
                  role: 'France: phased PQC guidance; hybridization (combining a classical algorithm with a post-quantum one) mandatory inside the regulated perimeter',
                  region: '🇫🇷',
                },
                {
                  body: 'NCSC',
                  role: 'UK: PQC migration targets for 2028, 2031 and 2035',
                  region: '🇬🇧',
                },
                { body: 'ENISA', role: 'EU: supports the EUCC certification scheme', region: '🇪🇺' },
                {
                  body: 'NIS / NSR',
                  role: 'Korea: set up the KpqC research group behind the KpqC competition',
                  region: '🇰🇷',
                },
                { body: 'OSCCA', role: 'China: SM algorithm mandate', region: '🇨🇳' },
              ].map((item) => (
                <div key={item.body} className="flex items-start gap-2 py-3">
                  <span className="shrink-0">{item.region}</span>
                  <div>
                    <span className="font-medium text-foreground">{item.body}</span>
                    <span className="text-muted-foreground"> — {item.role}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <Network size={16} className="text-secondary" />
              <span className="font-semibold text-foreground">
                Non-Governmental SDOs (Standards Development Organizations)
              </span>
            </div>
            <p className="text-xs text-muted-foreground mb-3">
              Industry consortia and open membership bodies. Their standards are voluntary by
              default and gain authority through broad adoption, contracts, or a law or regulation
              that incorporates them (for example FIPS 140-3 incorporating ISO/IEC 19790). Anyone
              can contribute; consensus drives output.
            </p>
            <div className="divide-y divide-border text-xs">
              {[
                {
                  body: 'ISO/IEC JTC 1/SC 27',
                  role: `International standards (${SC27_MEMBERS.participating} participating national bodies, ${SC27_MEMBERS.source}, read ${SC27_MEMBERS.readOn})`,
                },
                { body: 'IETF', role: 'Internet protocols (open membership, rough consensus)' },
                {
                  body: 'ETSI',
                  role: `European telecom standards (${ETSI_MEMBERS.summary}, ${ETSI_MEMBERS.source}, read ${ETSI_MEMBERS.readOn})`,
                },
                {
                  body: '3GPP SA3',
                  role: '5G security standards; TR 33.938 is its cryptographic inventory for 5G',
                },
                { body: 'OASIS', role: 'PKCS#11 v3.2 (HSM PQC support)' },
                { body: 'W3C', role: 'Web standards (relevant for EUDI Wallet formats)' },
              ].map((item) => (
                <div key={item.body} className="py-3">
                  <span className="font-medium text-foreground">{item.body}</span>
                  <span className="text-muted-foreground"> — {item.role}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>

    <section className="glass-panel p-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 rounded-lg bg-status-warning/10">
          <AlertTriangle size={24} className="text-status-warning" />
        </div>
        <h2 className="type-section-title">National Algorithm Divergence</h2>
      </div>
      <div className="space-y-4 text-sm text-foreground/80">
        <p>
          Governments can mandate nationally-specific algorithms that differ from NIST standards.
          This creates interoperability challenges for multinational organizations.
        </p>
        <div className="divide-y divide-border">
          <div className="py-3">
            <div className="text-sm font-bold text-foreground mb-1">
              🇨🇳 China — OSCCA: SM Algorithms
            </div>
            <p className="text-xs text-muted-foreground">
              China&apos;s Office of State Commercial Cryptography Administration (OSCCA) mandates
              SM2 (asymmetric), SM3 (hash), and SM4 (symmetric) algorithms for regulated sectors.
              These are classical algorithms, not post-quantum ones.
            </p>
          </div>
          <div className="py-3">
            <div className="text-sm font-bold text-foreground mb-1">
              🇰🇷 Korea — NIS / NSR: KpqC Algorithms
            </div>
            <p className="text-xs text-muted-foreground">
              Korea&apos;s KpqC competition (2022–2025), run by the research group that the National
              Security Research Institute (NSR) and the National Intelligence Service (NIS) set up
              in 2021, selected HAETAE and AIMer (signatures), SMAUG-T and NTRU+ (KEMs) as Korean
              national algorithms — distinct from NIST&apos;s selections. As of April 2026, Korean
              Standard proposals for the two KEMs have been submitted and the two signature
              algorithms are under review; no standardization date is published. The July 2023
              national master plan (NIS and the Ministry of Science and ICT) targets 2035 for
              spreading PQC. Press reports of November 2026 say a draft NIS guidebook moves the date
              for critical systems up to 2031.
            </p>
          </div>
          <div className="py-3">
            <div className="text-sm font-bold text-foreground mb-1">
              🌍 Practical Impact for Multinationals
            </div>
            <p className="text-xs text-muted-foreground">
              Crypto-agile architectures (abstraction layers, pluggable algorithm providers) are
              essential for organizations operating across jurisdictions with divergent algorithm
              mandates. Design your key management and protocol stacks to support algorithm
              negotiation, not hard-coded algorithm choices.
            </p>
          </div>
        </div>
      </div>
    </section>
  </div>
)

// ─── Step 3: Global vs Regional Coverage ──────────────────────────────────────

const Step3GlobalRegional: React.FC = () => (
  <div className="space-y-8 w-full">
    <section className="glass-panel p-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 rounded-lg bg-primary/10">
          <Globe size={24} className="text-primary" />
        </div>
        <h2 className="type-section-title">Global Tier — Universal Authority</h2>
      </div>
      <div className="space-y-4 text-sm text-foreground/80">
        <p>
          Global bodies gain authority through broad adoption and multi-country consensus, not
          government mandate. Their standards are recognized worldwide but not legally binding in
          themselves; they bind only where a law, regulation, or contract incorporates them.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[
            {
              name: 'ISO/IEC JTC 1/SC 27',
              role: 'Information security standards',
              pqc: 'ISO/IEC 14888-4 (stateful hash-based sigs), ISO/IEC 18033-2 Amd 2 (Classic McEliece, FrodoKEM, ML-KEM)',
              members: `${SC27_MEMBERS.participating} participating and ${SC27_MEMBERS.observing} observing national bodies (${SC27_MEMBERS.source}, read ${SC27_MEMBERS.readOn})`,
            },
            {
              name: 'IETF',
              role: 'Internet protocol standards',
              pqc: 'PQUIP WG (now concluded), LAMPS WG (RFC 9629, RFC 9881), TLS WG',
              members: 'Open — any individual',
            },
            {
              name: 'ITU-T SG17',
              role: 'Telecom security, X.509 co-author',
              pqc: 'X.1811 (quantum-safe for telecom)',
              members: `${ITU_MEMBERS.summary} (${ITU_MEMBERS.source}, read ${ITU_MEMBERS.readOn})`,
            },
            {
              name: '3GPP SA3',
              role: '5G and mobile security',
              pqc: 'TR 33.938 (3GPP Cryptographic Inventory, 5G System), an input to PQC planning, and TR 33.703 (Release 20 study on transitioning to PQC in 3GPP)',
              members: `${THREEGPP_MEMBERSHIP.summary} (${THREEGPP_MEMBERSHIP.source}, read ${THREEGPP_MEMBERSHIP.readOn})`,
            },
          ].map((item) => (
            <div key={item.name} className="p-3">
              <div className="font-semibold text-sm text-foreground mb-1">{item.name}</div>
              <div className="text-xs text-muted-foreground space-y-1">
                <div>
                  <span className="text-foreground/70">Role:</span> {item.role}
                </div>
                <div>
                  <span className="text-foreground/70">PQC:</span> {item.pqc}
                </div>
                <div>
                  <span className="text-foreground/70">Members:</span> {item.members}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>

    <section className="glass-panel p-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 rounded-lg bg-secondary/10">
          <Map size={24} className="text-secondary" />
        </div>
        <h2 className="type-section-title">Regional Landscape</h2>
      </div>
      <div className="divide-y divide-border text-sm text-foreground/80">
        {[
          {
            flag: '🇺🇸',
            region: 'United States',
            bodies: [
              "NIST — FIPS 203/204/205 algorithm standards (referenced by BSI TR-02102-1 and the ECCG Agreed Cryptographic Mechanisms; NSA's CNSA 2.0 names FIPS 203 and 204)",
              'NSA — CNSA 2.0 mandate for National Security Systems',
              'CISA — federal procurement guidance',
              'CMVP/CAVP — module & algorithm validation',
            ],
          },
          {
            flag: '🇪🇺',
            region: 'European Union',
            bodies: [
              'ETSI TC CYBER — TS 103 744 (quantum-safe hybrid key establishment)',
              'ENISA — supports the EUCC scheme and the European Cybersecurity Certification Group (ECCG), which agrees the list of Agreed Cryptographic Mechanisms (ACM)',
              'EU legislators (Parliament and Council) — NIS2 Directive, eIDAS 2.0, DORA; the Commission proposes and adopts implementing acts',
            ],
          },
          {
            flag: '🇩🇪🇫🇷',
            region: 'Germany & France',
            bodies: [
              'BSI — TR-02102 series (technical guidelines: recommendations on cryptographic mechanisms)',
              'ANSSI — PQC position papers and FAQ; hybridization is mandatory inside the French regulated perimeter (classified and Restricted Distribution data, vital information systems, ANSSI-certified or qualified products) and recommended elsewhere',
            ],
          },
          {
            flag: '🇬🇧',
            region: 'United Kingdom',
            bodies: [
              'NCSC — PQC migration targets: discovery and a first plan by 2028, highest-priority migrations by 2031, full migration by 2035; CAPS assurance of High Grade products (the NCSC no longer runs CPA)',
              'BSI UK — post-Brexit standards alignment',
            ],
          },
          {
            flag: '🌏',
            region: 'Asia-Pacific',
            bodies: [
              'NIS / NSR (Korea) — KpqC competition, HAETAE/AIMer/SMAUG-T/NTRU+',
              'Digital Agency, MIC and METI (Japan) — CRYPTREC cipher list, PQC guidance',
              'OSCCA (China) — SM2/SM3/SM4 mandate',
              'ICCS (China) — NGCC program, which has run a call for next-generation algorithms',
              'MAS (Singapore) — Technology Risk Management (TRM) guidelines and a 2024 advisory on quantum cybersecurity risks',
            ],
          },
        ].map((item) => (
          <div key={item.region} className="py-3">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-lg">{item.flag}</span>
              <span className="font-bold text-foreground">{item.region}</span>
            </div>
            <ul className="text-xs text-muted-foreground space-y-1">
              {item.bodies.map((b) => (
                <li key={b}>&bull; {b}</li>
              ))}
            </ul>
          </div>
        ))}
        <div className="py-3">
          <p className="text-xs text-muted-foreground">
            <strong className="text-foreground">Practical guidance:</strong> For most products,
            start with <strong>NIST FIPS 203/204/205</strong> (US procurement), add{' '}
            <strong>ETSI TS 103 744</strong> (hybrid key establishment, which BSI recommends and
            ANSSI requires inside its regulated perimeter), then layer national guidance (BSI
            TR-02102 for Germany, ANSSI hybrid for France). Check CMVP for US federal sales and EUCC
            for EU government sales.
          </p>
        </div>
      </div>
    </section>
  </div>
)

// ─── Step 4: Reading the App — Compliance & Migrate Pages ─────────────────────

const Step4AppPagesGuide: React.FC = () => (
  <div className="space-y-8 w-full">
    <ReaderSubsection subsectionId="app-pages-1">
      <section className="glass-panel p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-primary/10">
            <Scale size={24} className="text-primary" />
          </div>
          <h2 className="type-section-title">Reading the App: The Compliance Page</h2>
        </div>
        <div className="space-y-4 text-sm text-foreground/80">
          <p>
            The app&apos;s{' '}
            <Link to="/compliance" className="text-primary hover:underline font-medium">
              /compliance page
            </Link>{' '}
            tracks more than 190 active frameworks. Many of them map to a body covered in this
            module, for example:
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-2 px-3 font-bold text-muted-foreground">Framework</th>
                  <th className="text-left py-2 px-3 font-bold text-muted-foreground">
                    Enforcement Body
                  </th>
                  <th className="text-left py-2 px-3 font-bold text-muted-foreground">Body Type</th>
                  <th className="text-left py-2 px-3 font-bold text-muted-foreground">Scope</th>
                </tr>
              </thead>
              <tbody className="text-muted-foreground">
                {[
                  {
                    fw: 'FIPS 140-3',
                    body: 'NIST / CMVP',
                    type: 'Standards + Certification',
                    scope: 'US',
                  },
                  { fw: 'CNSA 2.0', body: 'NSA', type: 'Government Agency', scope: 'US (NSS)' },
                  {
                    fw: 'NIS2 Directive',
                    body: 'EU Member States (national authorities)',
                    type: 'Regulatory',
                    scope: 'EU',
                  },
                  {
                    fw: 'eIDAS 2.0',
                    body: 'Member State supervisory bodies',
                    type: 'Regulatory',
                    scope: 'EU',
                  },
                  { fw: 'ANSSI PQC', body: 'ANSSI', type: 'Government Agency', scope: 'France' },
                  { fw: 'BSI TR-02102', body: 'BSI', type: 'Government Agency', scope: 'Germany' },
                  {
                    fw: 'ETSI TS 103 744',
                    body: 'ETSI TC CYBER',
                    type: 'Standards Body',
                    scope: 'EU/Global',
                  },
                  {
                    fw: 'EUCC',
                    body: 'Accredited certification bodies',
                    type: 'Certification Body',
                    scope: 'EU',
                  },
                ].map((row) => (
                  <tr key={row.fw} className="border-b border-border/50">
                    <td className="py-2 px-3 font-medium text-foreground">{row.fw}</td>
                    <td className="py-2 px-3">{row.body}</td>
                    <td className="py-2 px-3">{row.type}</td>
                    <td className="py-2 px-3">{row.scope}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-muted-foreground">
            The Compliance page uses shorter labels for two of these: it shows ECCG/ENISA for EUCC
            and European Commission for eIDAS 2.0.
          </p>
          <Link
            to="/compliance"
            className="inline-flex items-center gap-2 text-sm text-primary hover:underline"
          >
            <ExternalLink size={14} />
            Explore all the frameworks in the Compliance Tracker
          </Link>
        </div>
      </section>
    </ReaderSubsection>

    <ReaderSubsection subsectionId="app-pages-2">
      <section className="glass-panel p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-secondary/10">
            <CheckCircle2 size={24} className="text-secondary" />
          </div>
          <h2 className="type-section-title">Reading the App: The Migrate Page</h2>
        </div>
        <div className="space-y-4 text-sm text-foreground/80">
          <p>
            The{' '}
            <Link to="/migrate" className="text-primary hover:underline font-medium">
              /migrate page
            </Link>{' '}
            shows PQC readiness for products across nine infrastructure layers. A FIPS badge appears
            only where a certification record backs it.
          </p>
          <div className="space-y-3">
            <div className="bg-status-success/5 rounded-lg p-3 border border-status-success/20">
              <div className="flex items-center gap-2 mb-1">
                <CheckCircle2 size={14} className="text-status-success" />
                <span className="font-semibold text-sm text-foreground">FIPS 140-3</span>
              </div>
              <p className="text-xs text-muted-foreground">
                The product holds a FIPS 140-3 module certificate from the CMVP. Open the product to
                see whether that certificate covers the PQC algorithms or classical ones only, and
                check its status on the official NIST CMVP database.
              </p>
            </div>
            <div className="bg-status-warning/5 rounded-lg p-3 border border-status-warning/20">
              <div className="flex items-center gap-2 mb-1">
                <AlertTriangle size={14} className="text-status-warning" />
                <span className="font-semibold text-sm text-foreground">FIPS 140-3 in process</span>
              </div>
              <p className="text-xs text-muted-foreground">
                NIST lists the module as in process. No certificate has been issued yet.
              </p>
            </div>
            <div className="bg-status-info/5 rounded-lg p-3 border border-status-info/20">
              <div className="flex items-center gap-2 mb-1">
                <FileCheck size={14} className="text-status-info" />
                <span className="font-semibold text-sm text-foreground">CAVP only</span>
              </div>
              <p className="text-xs text-muted-foreground">
                The algorithms hold CAVP certificates. That is a prerequisite for a module
                certificate, not a module certificate.
              </p>
            </div>
            <div className="bg-muted/50 rounded-lg p-3 border border-border">
              <div className="flex items-center gap-2 mb-1">
                <Lock size={14} className="text-muted-foreground" />
                <span className="font-semibold text-sm text-foreground">No badge</span>
              </div>
              <p className="text-xs text-muted-foreground">
                No FIPS 140-3 record is linked to the product. That is not proof that none exists.
              </p>
            </div>
          </div>
          <div className="p-3">
            <p className="text-xs text-muted-foreground">
              <strong className="text-foreground">Also shown:</strong> where the product has them,
              its Common Criteria certificates and its CAVP algorithm certificates (algorithm-level,
              below module-level).
            </p>
          </div>
          <Link
            to="/migrate"
            className="inline-flex items-center gap-2 text-sm text-primary hover:underline"
          >
            <ExternalLink size={14} />
            Explore the PQC Migration Workbench
          </Link>
        </div>
      </section>
    </ReaderSubsection>

    <ReaderSubsection subsectionId="app-pages-3">
      <section className="glass-panel p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-primary/10">
            <Network size={24} className="text-primary" />
          </div>
          <h2 className="type-section-title">
            The Full Standards → Certification → Compliance Pipeline
          </h2>
        </div>
        <div className="space-y-3 text-sm text-foreground/80">
          <p>
            Here is how FIPS 203, CMVP, and CNSA 2.0 work together in a single procurement scenario:
          </p>
          <div className="divide-y divide-border">
            {[
              {
                n: 1,
                title: 'NIST publishes FIPS 203',
                body: 'Standards body',
                desc: 'Defines the ML-KEM algorithm specification, parameter sets (ML-KEM-512/768/1024), and security categories.',
              },
              {
                n: 2,
                title: 'CAVP algorithm validation (via ACVP)',
                body: 'NIST CAVP (algorithm testing)',
                desc: 'An accredited lab tests the ML-KEM implementation through NIST’s automated test system (ACVTS): it sends FIPS 203 test inputs using the ACVP protocol, the implementation returns its answers, and NIST issues a CAVP algorithm certificate once they are accepted.',
              },
              {
                n: 3,
                title: 'CMVP lab validates module',
                body: 'Certification body',
                desc: "An NVLAP-accredited lab tests the hardware security module (HSM) against FIPS 140-3; CMVP, run jointly by NIST and Canada's Communications Security Establishment (CSE), reviews the report and issues the certificate. The time this takes varies; the CMVP Modules in Process list shows where a submission is.",
              },
              {
                n: 4,
                title: 'CNSA 2.0 mandate activates',
                body: 'Regulatory agency (NSA)',
                desc: "NSA CNSA 2.0 requires National Security Systems to use ML-KEM-1024 (from FIPS 203) for key establishment. NSA's CNSA 2.0 FAQ (v2.2, October 2026) quotes CNSSP 15 as requiring CNSA 2.0 algorithms in all new NSS acquisitions by 1 January 2027, says that by 31 December 2030 NSS equipment and services that cannot support CNSA 2.0 must be phased out unless otherwise granted an exception, and that by 31 December 2031 CNSA 2.0 algorithms are mandated for use, unless otherwise noted.",
              },
              {
                n: 5,
                title: 'Agency procurement requires CMVP certificate',
                body: 'Procurement',
                desc: 'Federal agency buyers verify the product uses a module with an active CMVP certificate whose approved-algorithm list includes ML-KEM (with the parameter set they need, e.g. ML-KEM-1024 for CNSA 2.0), used in its validated configuration. For National Security Systems a commercial product also needs validation by the National Information Assurance Partnership (NIAP), or an NSA risk determination. The certificate states one overall security level for the module; it does not assign a level to each algorithm.',
              },
            ].map((step) => (
              <div key={step.n} className="flex gap-3 py-3">
                <div className="w-7 h-7 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                  {step.n}
                </div>
                <div>
                  <div className="text-sm font-semibold text-foreground">{step.title}</div>
                  <div className="text-xs text-primary mb-1">{step.body}</div>
                  <p className="text-xs text-muted-foreground">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="bg-status-warning/5 rounded-lg p-3 border border-status-warning/20">
            <p className="text-xs text-muted-foreground">
              <AlertTriangle size={12} className="inline text-status-warning mr-1" />
              <strong className="text-foreground">CMVP backlog warning:</strong> FIPS 140-3
              validation can take a long time, and a place in the Modules in Process queue is not
              evidence of the outcome. Plan procurement timelines around this certification lag.
            </p>
          </div>
        </div>
      </section>
    </ReaderSubsection>
  </div>
)

// ─── Step 5: IETF Working Groups + RFC Process + CTA ─────────────────────────

const Step5IETFProcess: React.FC<{ onNavigateToWorkshop: () => void }> = ({
  onNavigateToWorkshop,
}) => (
  <div className="space-y-8 w-full">
    <ReaderSubsection subsectionId="ietf-1">
      <section className="glass-panel p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-primary/10">
            <Network size={24} className="text-primary" />
          </div>
          <h2 className="type-section-title">IETF Working Groups &amp; the RFC Process</h2>
        </div>
        <div className="space-y-4 text-sm text-foreground/80">
          <p>
            The <InlineTooltip term="IETF">IETF</InlineTooltip> integrates NIST PQC algorithms into
            Internet protocols. Unlike NIST (which defines the algorithm), IETF defines how the
            algorithm is used in specific protocols. Both are standards bodies, but with different
            domains of authority.
          </p>
          <div className="divide-y divide-border">
            {[
              {
                wg: 'PQUIP (Post-Quantum Use in Protocols)',
                role: 'PQC transition guidance WG (concluded)',
                output:
                  'RFC 9958 (formerly draft-ietf-pquip-pqc-engineers), an Informational document on PQC for engineers. The WG did not specify new protocols; its output is meant to inform protocol work and guidance developed by other WGs.',
              },
              {
                wg: 'LAMPS (Limited Additional Mechanisms for PKIX and SMIME)',
                role: 'CMS / PKIX PQC',
                output:
                  'RFC 9629 (KEM in CMS, the Cryptographic Message Syntax for signed and encrypted messages), RFC 9882 (ML-DSA in CMS), RFC 9814 (SLH-DSA in CMS), RFC 10073 (composite ML-DSA for X.509/PKIX), and RFC 10082 (composite ML-DSA for CMS).',
              },
              {
                wg: 'TLS Working Group',
                role: 'TLS 1.3 PQC integration',
                output:
                  'RFC 9846 (TLS 1.3 base specification, July 2026, obsoleting RFC 8446), RFC 9954 (hybrid design), and RFC 10024 (TLS 1.3 hybrid key agreement); implementation support depends on the TLS product and version.',
              },
              {
                wg: 'COSE (CBOR Object Signing and Encryption)',
                role: 'IoT / CBOR-based PQC',
                output:
                  'RFC 9964 (ML-DSA for JOSE and COSE); SLH-DSA for JOSE and COSE is still an Internet-Draft.',
              },
              {
                wg: 'SSHM (Secure Shell Maintenance) WG',
                role: 'SSH key exchange PQC',
                output:
                  'RFC 10042 (August 2026, Informational): hybrid key exchange for SSH that combines ML-KEM with elliptic-curve Diffie-Hellman, including ML-KEM with X25519.',
              },
            ].map((item) => (
              <div key={item.wg} className="py-3">
                <div className="font-semibold text-sm text-foreground">{item.wg}</div>
                <div className="text-xs text-primary mb-1">{item.role}</div>
                <p className="text-xs text-muted-foreground">{item.output}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </ReaderSubsection>

    <ReaderSubsection subsectionId="ietf-2">
      <section className="glass-panel p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-secondary/10">
            <BookOpen size={24} className="text-secondary" />
          </div>
          <h2 className="type-section-title">Reading the Standards Landscape</h2>
        </div>
        <div className="space-y-3 text-sm text-foreground/80">
          <p>A quick reference for interpreting standard citations:</p>
          <div className="divide-y divide-border">
            {[
              {
                when: 'You see "FIPS 203"',
                meaning:
                  'NIST published it (US standards body); CMVP certifies implementations; CNSA 2.0 mandates ML-KEM-1024 from it for NSS.',
              },
              {
                when: 'You see "RFC 9629"',
                meaning:
                  'IETF LAMPS WG published it (global SDO); defines how a KEM algorithm, including a quantum-secure one, is used to encrypt and decrypt CMS content.',
              },
              {
                when: 'You see "ETSI TS 103 744"',
                meaning:
                  'ETSI TC CYBER published it (EU SDO); a normative specification for hybrid key establishment that combines a traditional exchange such as ECDH with ML-KEM (FIPS 203). It covers key establishment only.',
              },
              {
                when: 'You see "BSI TR-02102-1"',
                meaning:
                  'BSI published it (German governmental); a technical guideline of recommendations, not a binding requirement. Reviewed annually.',
              },
              {
                when: 'You see "CNSA 2.0"',
                meaning:
                  'NSA published it (US governmental); binding mandate for National Security Systems. It names ML-KEM (FIPS 203), ML-DSA (FIPS 204) and, for uses such as firmware and software signing, the stateful hash-based schemes LMS and XMSS; SLH-DSA (FIPS 205) is not part of CNSA and is not approved for any use in NSS.',
              },
              {
                when: 'You see "EUCC"',
                meaning:
                  'The EU Common Criteria-based certification scheme, set up by Commission Implementing Regulation (EU) 2024/482; certificates are issued by accredited certification bodies, supervised by national cybersecurity certification authorities; ENISA supports the scheme and publishes the certificates and supporting documents; the Regulation applies in all EU Member States.',
              },
            ].map((item) => (
              <div key={item.when} className="py-3">
                <div className="font-semibold text-xs text-primary mb-1">{item.when}</div>
                <p className="text-xs text-muted-foreground">{item.meaning}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </ReaderSubsection>

    {/* Workshop CTA */}
    <ReaderSubsection subsectionId="ietf-3">
      <section className="glass-panel p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-primary/10">
            <Puzzle size={24} className="text-primary" />
          </div>
          <h2 className="type-section-title">Workshop Overview</h2>
        </div>
        <div className="space-y-4 text-sm text-foreground/80">
          <p>Apply what you learned in 5 interactive workshop steps:</p>
          <div className="divide-y divide-border">
            {[
              {
                n: 1,
                icon: '🧩',
                t: 'Body Classifier',
                d: 'Classify 12 bodies, frameworks and rules by type, scope, and authority. Color-coded feedback per attribute.',
              },
              {
                n: 2,
                icon: '🔍',
                t: 'Organization Explorer',
                d: 'Deep-dive into 12 bodies — founding, decision-making, PQC outputs, and library references.',
              },
              {
                n: 3,
                icon: '🔗',
                t: 'Standards → Certification → Compliance Chain',
                d: 'Match the links of 4 real-world chains to their jobs: algorithm standard, certification, or mandate.',
              },
              {
                n: 4,
                icon: '🗺️',
                t: 'Regional Coverage Grid',
                d: 'Interactive 5-region × 6-type matrix. Click cells to see which bodies operate there.',
              },
              {
                n: 5,
                icon: '💡',
                t: 'Scenario Challenge',
                d: '5 scored workplace scenarios with detailed explanations after each submission.',
              },
            ].map((step) => (
              <div key={step.n} className="flex items-start gap-3 py-3">
                <span className="text-xl shrink-0">{step.icon}</span>
                <div>
                  <div className="text-sm font-medium text-foreground">
                    Step {step.n}: {step.t}
                  </div>
                  <p className="text-xs text-muted-foreground">{step.d}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </ReaderSubsection>

    <div className="text-center">
      <RoleButton emphasis="primary" onClick={onNavigateToWorkshop}>
        Start Workshop <ArrowRight size={18} />
      </RoleButton>
      <p className="text-xs text-muted-foreground mt-2">
        Classify bodies, explore organizations, trace compliance chains, and tackle real scenarios.
      </p>
    </div>
  </div>
)

// ─── Main Export ──────────────────────────────────────────────────────────────

export const Introduction: React.FC<IntroductionProps> = ({ onNavigateToWorkshop }) => {
  const steps = [
    {
      id: 'three-roles',
      label: 'Three Roles',
      content: <Step1ThreeRoles />,
    },
    {
      id: 'gov-vs-nongov',
      label: 'Gov vs Non-Gov',
      content: <Step2GovVsNonGov />,
    },
    {
      id: 'global-regional',
      label: 'Global & Regional',
      content: <Step3GlobalRegional />,
    },
    {
      id: 'app-pages-guide',
      label: 'App Pages Guide',
      content: <Step4AppPagesGuide />,
      steps: 'auto' as const,
    },
    {
      id: 'ietf-process',
      label: 'IETF & RFC Process',
      content: <Step5IETFProcess onNavigateToWorkshop={onNavigateToWorkshop} />,
      steps: 'auto' as const,
    },
  ]

  return <LearnStepper steps={steps} />
}
