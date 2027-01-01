// SPDX-License-Identifier: AGPL-3.0-only
import { SectionQuestions } from '@/components/PKILearning/common/SectionQuestions'
import React from 'react'
import { Link } from 'react-router'
import {
  FileSignature,
  Clock,
  Archive,
  GitCompareArrows,
  BadgeCheck,
  AlertTriangle,
  ArrowRight,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ReadingCompleteButton } from '@/components/PKILearning/ReadingCompleteButton'
import { LearnSection, useActiveLearnPath } from '@/components/PKILearning/common/LearnSection'
import {
  SUPERSESSION_PAIRS,
  HYBRID_RULE,
  HYBRID_SUITES,
  TIMESTAMP_FACTS,
  LTV_STAGES,
  ARCHIVAL_WARNING,
  AGREED_MECHANISMS,
} from '../data/trustServicesData'
import {
  EtsiHybridSuiteDecisionTreeVisual,
  TrustServicesLtvTimelineVisual,
} from './TrustServicesVisuals'

interface Props {
  onNavigateToWorkshop: () => void
}

export const TrustServicesIntroduction: React.FC<Props> = ({ onNavigateToWorkshop }) => {
  useActiveLearnPath()

  return (
    <div className="w-full space-y-6">
      <LearnSection
        sectionId="qualified-signatures"
        title="1. Qualified vs Advanced Signatures"
        icon={<FileSignature size={20} className="text-primary" />}
        defaultOpen
      >
        <p className="text-muted-foreground">
          Under eIDAS, an <strong className="text-foreground">advanced</strong> electronic signature
          is uniquely linked to its signatory, can identify them, is created with data under their
          sole control, and detects later changes to the data. A{' '}
          <strong className="text-foreground">qualified</strong> signature adds two things: it is
          created with a qualified signature creation device, and it rests on a qualified
          certificate issued by a qualified trust service provider. Only the qualified form carries
          automatic legal equivalence to a handwritten signature across the Union.
        </p>
        <p className="text-muted-foreground">
          That legal equivalence is why this module exists. Once a signature has legal weight, the
          question stops being &ldquo;is this cryptographically valid today&rdquo; and becomes
          &ldquo;can a court establish that it was valid when it was made&rdquo; — potentially
          decades later.
        </p>
        <div className="p-4 rounded-lg bg-status-info/10 border border-status-info/30">
          <p className="text-sm text-muted-foreground">
            <strong className="text-foreground">Scope note.</strong> Wallet activation, person
            identification data (PID) issuance and the eIDAS 2.0 wallet flows are covered in{' '}
            <Link to="/learn/digital-id" className="text-primary hover:underline">
              Digital ID
            </Link>
            ; CMS and S/MIME signing mechanics in{' '}
            <Link to="/learn/email-signing" className="text-primary hover:underline">
              Email &amp; Document Signing
            </Link>
            ; certificate chain fundamentals in{' '}
            <Link to="/learn/pki-workshop" className="text-primary hover:underline">
              PKI
            </Link>
            . This module deliberately does not repeat them — it covers what happens to a signature
            over time, which none of them cover.
          </p>
        </div>
        <SectionQuestions section="qualified-signatures" />
      </LearnSection>

      <LearnSection
        sectionId="timestamping"
        title="2. Timestamping & Proof of Existence"
        icon={<Clock size={20} className="text-primary" />}
      >
        <p className="text-muted-foreground">{TIMESTAMP_FACTS.whyItMatters}</p>
        <dl className="space-y-2 text-sm">
          <div className="p-3 rounded-lg bg-muted/50 border border-border">
            <dt className="type-eyebrow text-muted-foreground">Protocol</dt>
            <dd className="mt-0.5 text-foreground">{TIMESTAMP_FACTS.protocol}</dd>
          </div>
          <div className="p-3 rounded-lg bg-muted/50 border border-border">
            <dt className="type-eyebrow text-muted-foreground">European profile</dt>
            <dd className="mt-0.5 text-foreground">{TIMESTAMP_FACTS.profile}</dd>
          </div>
        </dl>
        <div className="p-4 rounded-lg bg-status-success/10 border border-status-success/30">
          <p className="text-sm text-muted-foreground">
            <strong className="text-foreground">The format can already take new algorithms.</strong>{' '}
            {TIMESTAMP_FACTS.agilityPoint}
          </p>
        </div>
        <p className="text-sm text-muted-foreground">{TIMESTAMP_FACTS.updateDue}</p>
        <p className="text-sm text-muted-foreground">{AGREED_MECHANISMS}</p>
        <div className="flex flex-wrap gap-3 text-xs">
          <Link
            to="/library?ref=RFC-3161-Internet-X-509-Public-Key-Infrastructure-Time-Stamp"
            className="text-primary hover:underline"
          >
            RFC 3161
          </Link>
          <Link
            to="/library?ref=ETSI-EN-319-422-V1-1-1-Time-stamping-protocol-and-time-stamp"
            className="text-primary hover:underline"
          >
            ETSI EN 319 422
          </Link>
          <Link
            to="/library?ref=ECCG-Agreed-Cryptographic-Mechanisms-version-3"
            className="text-primary hover:underline"
          >
            ECCG Agreed Cryptographic Mechanisms 3.0
          </Link>
        </div>
        <SectionQuestions section="timestamping" />
      </LearnSection>

      <LearnSection
        sectionId="long-term-validation"
        title="3. Long-Term Validation & Archival"
        icon={<Archive size={20} className="text-primary" />}
      >
        <p className="text-muted-foreground">
          A signature does not fail all at once. It degrades in stages, and each stage has a
          different remedy that must be in place <em>before</em> the stage arrives. The year bands
          below are illustrative: they show the order in which things tend to happen, not dates from
          a standard. Keep the service boundary clear: under eIDAS, the{' '}
          <strong className="text-foreground">qualified preservation service</strong> for qualified
          signatures and seals (Articles 34 and 40) keeps them provable beyond the life of their
          certificates and algorithms. Electronic archiving of data and documents is a separate
          trust service (Article 45j). The{' '}
          <strong className="text-foreground">long-lived signed records</strong> themselves
          (notarial deeds, land registries, medical consent) are what these services protect.
        </p>
        <p className="text-muted-foreground">
          The European signature formats (called AdES) come in levels that build on each other. For
          CAdES, the CMS format, ETSI EN 319 122-1 defines four:
        </p>
        <ul className="list-disc pl-5 text-sm text-muted-foreground space-y-1">
          <li>
            <strong className="text-foreground">B-B:</strong> the basic signature.
          </li>
          <li>
            <strong className="text-foreground">B-T:</strong> adds a trusted time-stamp proving the
            signature existed by a certain date and time.
          </li>
          <li>
            <strong className="text-foreground">B-LT:</strong> adds the material needed to validate
            it later, such as certificates and revocation data.
          </li>
          <li>
            <strong className="text-foreground">B-LTA:</strong> adds time-stamps that protect that
            material, so the signature can be validated long after it was made.
          </li>
        </ul>
        <a
          href="https://www.etsi.org/deliver/etsi_en/319100_319199/31912201/01.03.01_60/en_31912201v010301p.pdf"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block text-xs text-primary hover:underline"
        >
          ETSI EN 319 122-1 V1.3.1, clause 6.1
        </a>
        <ol className="space-y-3">
          {LTV_STAGES.map((s, i) => (
            <li key={s.id} className="p-4 rounded-lg bg-muted/50 border border-border">
              <div className="flex flex-wrap items-baseline gap-3">
                <span className="w-6 h-6 rounded-full bg-primary/20 text-primary text-xs font-bold inline-flex items-center justify-center">
                  {i + 1}
                </span>
                <span className="font-semibold text-foreground">{s.label}</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-background text-muted-foreground">
                  {s.horizon}
                </span>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">
                <strong className="text-foreground">Risk:</strong> {s.risk}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                <strong className="text-foreground">Remedy:</strong> {s.action}
              </p>
            </li>
          ))}
        </ol>
        <div className="p-4 rounded-lg bg-status-warning/10 border border-status-warning/30">
          <p className="text-sm">
            <AlertTriangle size={14} className="inline mr-1.5 -mt-0.5 text-status-warning" />
            {ARCHIVAL_WARNING}
          </p>
        </div>
        <TrustServicesLtvTimelineVisual />
        <Button variant="outline" onClick={onNavigateToWorkshop} className="text-sm">
          Model a signature&rsquo;s lifetime in the Workshop{' '}
          <ArrowRight size={14} className="ml-1" />
        </Button>
        <SectionQuestions section="long-term-validation" />
      </LearnSection>

      <LearnSection
        sectionId="suites-evolving"
        title="4. Cryptographic Suites, Evolving"
        icon={<GitCompareArrows size={20} className="text-primary" />}
      >
        <p className="text-muted-foreground">
          Crypto agility is usually argued from principle. In this area it can be argued from
          documents: the same standard, by the same committee, before and after it added
          post-quantum algorithms.
        </p>
        {SUPERSESSION_PAIRS.map((p) => (
          <div key={p.family} className="p-4 rounded-lg bg-muted/50 border border-border space-y-3">
            <h4 className="type-block-title">{p.family}</h4>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="p-3">
                <p className="type-eyebrow text-muted-foreground">
                  {p.older.label} · {p.older.date}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">{p.older.algorithms}</p>
              </div>
              <div className="p-3">
                <p className="type-eyebrow text-muted-foreground">
                  {p.newer.label} · {p.newer.date}
                </p>
                <p className="mt-1 text-sm text-foreground">{p.newer.algorithms}</p>
                {p.newer.libraryRef && (
                  <Link
                    to={`/library?ref=${encodeURIComponent(p.newer.libraryRef)}`}
                    className="mt-1 inline-block text-xs text-primary hover:underline"
                  >
                    {p.newer.libraryLabel}
                  </Link>
                )}
                {p.newer.publisherUrl && (
                  <a
                    href={p.newer.publisherUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 block text-xs text-primary hover:underline"
                  >
                    Read {p.newer.label} at ETSI
                  </a>
                )}
              </div>
            </div>
            <p className="text-sm text-muted-foreground">{p.lesson}</p>
          </div>
        ))}

        <div className="p-4 rounded-lg bg-muted/50 border border-border space-y-3">
          <h4 className="type-block-title">Hybrid signatures, the European rule</h4>
          <p className="text-sm text-muted-foreground">
            Where protection against quantum computers is required, TS 119 312 V2.2.1 says RSA, DSA,
            ECDSA and EdDSA are not used alone: use them in a hybrid with a post-quantum signature,
            or replace them with a post-quantum one. The June 2026 edition gave one example for RSA:
            a signature that must stay valid beyond 2030. Separately, and without that condition,
            ML-DSA should be used in a hybrid, while SLH-DSA may be used alone.
          </p>
          <p className="text-sm text-muted-foreground">{HYBRID_RULE.requirement}</p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-2 pr-4 text-muted-foreground font-medium">
                    Classical component
                  </th>
                  <th className="text-left py-2 pr-4 text-muted-foreground font-medium">
                    PQC component
                  </th>
                  <th className="text-left py-2 text-muted-foreground font-medium">Use case</th>
                </tr>
              </thead>
              <tbody>
                {HYBRID_SUITES.map((h) => (
                  <tr key={`${h.classical}-${h.pqc}`} className="border-b border-border/50">
                    <td className="py-2 pr-4 text-muted-foreground">{h.classical}</td>
                    <td className="py-2 pr-4 font-mono text-foreground">{h.pqc}</td>
                    <td className="py-2 text-muted-foreground">{h.useCase}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-muted-foreground">
            ETSI TS 119 312 V2.2.1, Table 3.3 (recommended algorithm-level hybrid combinations).
          </p>
          <p className="text-sm text-muted-foreground">
            <strong className="text-foreground">Key sizes and hashes.</strong> Under the same
            standard, RSA keys below 3000 bits, RSA-2048 included, are not used to issue new
            certificates after 31 December 2026. Certificates already issued with them must expire
            by 31 December 2028, and the keys are not used after that date. For hybrid signatures
            and for preservation longer than 20 years, you should use a hash of at least 384 bits,
            such as SHA-384 or SHA-512.
          </p>
          <div className="p-3 rounded-lg bg-status-info/10 border border-status-info/30">
            <p className="text-sm text-muted-foreground">
              {HYBRID_RULE.contrast} See{' '}
              <Link to="/learn/government-defense-pqc" className="text-primary hover:underline">
                Government &amp; Defense PQC
              </Link>{' '}
              for the other position, and{' '}
              <Link to="/learn/hybrid-crypto" className="text-primary hover:underline">
                Hybrid Cryptography
              </Link>{' '}
              for the constructions themselves.
            </p>
          </div>
        </div>
        <EtsiHybridSuiteDecisionTreeVisual />
        <SectionQuestions section="suites-evolving" />
      </LearnSection>

      <LearnSection
        sectionId="trust-providers"
        title="5. Trust Service Providers & Conformity"
        icon={<BadgeCheck size={20} className="text-primary" />}
      >
        <p className="text-muted-foreground">
          A qualified trust service provider is not simply a CA with good intentions — it is an
          audited entity on a national trusted list, usually assessed against the ETSI EN 319 4xx
          series. That audit relationship is what makes a migration in this sector slow: a change of
          signing algorithm has to be assessed again, not only deployed.
        </p>
        <p className="text-muted-foreground">
          The hardware that holds a provider&apos;s signing keys is certified too. The EU
          implementing rules for qualified certificates (Commission Implementing Regulation (EU)
          2025/1943) and qualified time-stamps (Commission Implementing Regulation (EU) 2025/1929)
          list reference standards, and supervisory bodies should presume that a provider that
          follows them complies, although a provider may still rely on other practices. Those
          standards require the secure cryptographic device that holds the provider&apos;s
          certificate-signing (CA) key, or a time-stamping unit&apos;s key, to be certified to
          Common Criteria or the EU scheme EUCC at EAL 4 or higher &mdash; or, until 31 December
          2030, to FIPS 140-3 level 3. In the text adopted on 29 September 2025, only the Common
          Criteria and EUCC routes remain after that date. This requirement covers the
          provider&apos;s own keys, not the signer&apos;s device.
        </p>
        <div className="flex flex-wrap gap-3 text-xs">
          <Link to="/library?ref=ETSI-EN-319-411" className="text-primary hover:underline">
            ETSI EN 319 411-1 (policy requirements for TSPs that issue certificates)
          </Link>
          <Link to="/library?ref=eIDAS-2-Regulation" className="text-primary hover:underline">
            eIDAS 2.0 (EU 2024/1183)
          </Link>
          {/* ADDED 2026-08-22, then CORRECTED the same day. The first wording said
              "superseded by eIDAS 2.0", which is wrong: Regulation (EU) 2024/1183 is titled
              "amending Regulation (EU) No 910/2014" and amends it article by article. Every
              "repealing" in its text names a DIFFERENT instrument. 910/2014 is still the
              operative regulation, in its amended form — which is exactly why a reader needs
              the relationship spelled out rather than a one-word verdict either way. */}
          <Link to="/library?ref=EIDAS-REG-910-2014" className="text-primary hover:underline">
            eIDAS (EU 910/2014), consolidated text as amended by eIDAS 2.0
          </Link>
          <Link to="/library?ref=CSC-API-v2-Spec" className="text-primary hover:underline">
            Cloud Signature Consortium API v2.2
          </Link>
        </div>
        <p className="text-sm text-muted-foreground">
          The practical sequence for a TSP is therefore: the suites document gains PQC modes (done —
          first in TS 119 312 V2.1.1, now V2.2.1), the timestamp and policy standards have to follow
          (EN 319 422 dates from 2016, with a draft V1.2.0 in public enquiry since 21 December 2026,
          and defers algorithm choice to the suites document, although for qualified time-stamps
          Implementing Regulation (EU) 2025/1929 lists a version of EN 319 422 in which those
          clauses are replaced by clauses under which hash and time-stamp signature algorithms shall
          be compliant with the Agreed Cryptographic Mechanisms endorsed by the European
          Cybersecurity Certification Group), conformity assessment schemes absorb the change, and
          only then can a qualified service issue post-quantum signatures under audit. Each step
          gates the next. One update on the first step: V2.1.1 (June 2026) said it was incomplete
          for the EU Digital Identity Wallet and for certain other trust services. V2.2.1 (December
          2026) extends the suites to cover them, and leaves migration planning and deadlines
          outside its scope.
        </p>
        <SectionQuestions section="trust-providers" />
      </LearnSection>

      <ReadingCompleteButton />
    </div>
  )
}
