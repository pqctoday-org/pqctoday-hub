// SPDX-License-Identifier: AGPL-3.0-only
import { SectionQuestions } from '@/components/PKILearning/common/SectionQuestions'
import React from 'react'
import { Link } from 'react-router'
import { ShieldAlert, KeyRound, Tv, Play, Stamp, Layers, ArrowRight, Info } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ReadingCompleteButton } from '@/components/PKILearning/ReadingCompleteButton'
import { LearnSection, useActiveLearnPath } from '@/components/PKILearning/common/LearnSection'
import { ECP_DATE, ECP_EDITION, ECP_GROUPS, ECP_PRACTICES, ECP_STATUS_NOTE } from '../data/ecpData'
import {
  AACS_DATE,
  AACS_EDITION,
  CI_PLUS_DATE,
  CI_PLUS_EDITION,
  NIST_TRANSITION,
  RUNGS_BY_SCHEME,
  type LadderRung,
} from '../data/ladderData'
import {
  CLOUDFLARE_REPORT,
  PLAYREADY_DOC,
  RFC_10024,
  SURVEY,
  SURVEY_FINDINGS,
} from '../data/streamingData'
import {
  C2PA_ALLOWED,
  C2PA_EDITION,
  C2PA_EDITION_URL,
  C2PA_FACTS,
  C2PA_VERSIONS,
  COSE_PQ_DOCUMENTS,
} from '../data/provenanceData'
import { LINKS } from '../data/leverData'
import { MediaDrmBoundaryVisual, MediaEditionClaimLadderVisual } from './MediaDrmVisuals'

interface Props {
  onNavigateToWorkshop: (step?: number) => void
}

const RungTable: React.FC<{ scheme: LadderRung['scheme'] }> = ({ scheme }) => (
  <div className="space-y-2">
    {RUNGS_BY_SCHEME(scheme).map((r) => (
      <div key={r.id} className="p-3 rounded-lg bg-muted/50 border border-border">
        <p className="text-sm">
          <strong className="text-foreground">
            {r.order}. {r.name}
          </strong>{' '}
          <span className="text-xs text-muted-foreground">
            ({r.primitive}; {r.kind}
            {r.nistTable ? `; NIST IR 8547 ${r.nistTable}` : ''})
          </span>
        </p>
        <p className="text-sm text-muted-foreground mt-1">{r.what}</p>
        <p className="text-xs text-muted-foreground mt-1">Specification: {r.where}</p>
      </div>
    ))}
  </div>
)

export const MediaDrmIntroduction: React.FC<Props> = ({ onNavigateToWorkshop }) => {
  useActiveLearnPath()

  return (
    <div className="w-full space-y-6">
      <LearnSection
        sectionId="threat-model"
        title="1. Why content protection is a different problem"
        icon={<ShieldAlert size={20} className="text-primary" />}
        defaultOpen
      >
        <p className="text-muted-foreground">
          Consumer content protection has to assume that some devices will be broken into. One
          answer to &ldquo;is it quantum-safe?&rdquo; is therefore not enough. Ask it for each link
          in the chain: which secret does this link rely on, and which signature?
        </p>
        <p className="text-muted-foreground">
          This section draws on the {ECP_EDITION} ({ECP_DATE}), ECP for short. {ECP_STATUS_NOTE} ECP
          describes the problem this way: breaking protection on one device can break it on a wide
          class of devices, and the availability of release-day copies is the most challenging
          threat to prevent because it only takes a single skilled adversary with a single
          compromised platform to post a single copy to a file-sharing network.
        </p>

        {ECP_GROUPS.map((g) => (
          <div key={g} className="space-y-2">
            <h3 className="type-eyebrow">{g}</h3>
            {ECP_PRACTICES.filter((p) => p.group === g).map((p) => (
              <div key={p.id} className="p-3 rounded-lg bg-muted/50 border border-border">
                <p className="text-sm font-medium text-foreground">{p.title}</p>
                <p className="text-sm text-muted-foreground mt-1">{p.text}</p>
                <p className="text-xs text-muted-foreground mt-1">ECP: {p.where}</p>
              </div>
            ))}
          </div>
        ))}

        <p className="text-muted-foreground">
          HDCP (High-bandwidth Digital Content Protection), the output protection ECP asks for, uses
          public-key cryptography itself. In HDCP 2.3 on HDMI a receiver is authenticated with RSA:
          it has a 1024-bit RSA key, certified by a 3072-bit RSA signature of the licensor, Digital
          Content Protection LLC. The session is then protected with symmetric keys.
        </p>

        <div className="p-4 rounded-lg bg-status-info/10 border border-status-info/30 space-y-2">
          <h3 className="type-block-title flex items-center gap-2">
            <Info size={16} /> What ECP does not say
          </h3>
          <p className="text-sm text-muted-foreground">
            This edition of ECP (v1.4) does not mention quantum computing. That is a statement about
            one document. It does not say that anyone has or has not planned a migration, and it
            does not describe other editions.
          </p>
        </div>

        <p className="text-muted-foreground">
          One analysis looks at three widely deployed DRM systems. The paper ({SURVEY.authors};{' '}
          {SURVEY.when}): {SURVEY.abstract} Section 4 returns to what the paper says about licenses.
        </p>
        <SectionQuestions section="threat-model" />
      </LearnSection>

      <LearnSection
        sectionId="disc-keys"
        title="2. The AACS key ladder"
        icon={<KeyRound size={20} className="text-primary" />}
      >
        <p className="text-muted-foreground">
          This section reads one edition: the {AACS_EDITION} ({AACS_DATE}). It covers the common
          cryptographic elements; other editions and generations of AACS are not covered.
          Implementing the specification requires a license from AACS LA LLC.
        </p>
        <p className="text-muted-foreground">
          The ladder below runs from the secret keys a device is given at manufacture to the key
          exchange between a drive and a host. For each rung the lesson shows the primitive the
          specification names, and, for the public-key rungs, which NIST IR 8547 table lists that
          kind of primitive. The pairing with NIST is this lesson&rsquo;s, not the
          specification&rsquo;s.
        </p>
        <RungTable scheme="AACS" />

        <div className="p-4 rounded-lg bg-muted/50 border border-border space-y-2">
          <h3 className="type-block-title">The signatures and the curve</h3>
          <p className="text-sm text-muted-foreground">
            All digital signatures in AACS use the ECDSA digital signature scheme defined in ANSI
            X9.62 and FIPS 186-2. The Media Key Block signature and the drive and host signatures in
            the Bus Key exchange all rest on that one scheme.
          </p>
          <p className="text-sm text-muted-foreground">
            Table 2-1 of the book gives the curve. By this lesson&rsquo;s own count the prime is 160
            bits and the order of the base point is also 160 bits. NIST SP 800-57 Part 1 Revision 5,
            Table 2, places elliptic-curve keys with f = 160 to 223 at a security strength of at
            most 80 bits, while NIST IR 8547 Table 2 lists ECDSA at 112 bits of classical security
            strength or more. So the 160-bit AACS curve is already below the lowest classical
            strength in that NIST table, even before quantum computers are considered.
          </p>
        </div>

        <div className="p-4 rounded-lg bg-status-info/10 border border-status-info/30 space-y-2">
          <h3 className="type-block-title">Reading the ladder</h3>
          <p className="text-sm text-muted-foreground">
            The Device Key tree, the Processing Keys and the Media Key are built from AES-128. The
            public-key operations on the ladder are the ECDSA signatures and the Bus Key exchange.
            (Appendix B of the book also sketches an online connection that uses TLS 1.0 with
            2048-bit RSA.) Forging a Media Key Block signature would need the AACS LA signing key,
            so an attacker who could derive an ECDSA key from a public key could do that. NIST IR
            8547 Table 6 places AES-128 in Category 1, the first of NIST&rsquo;s five post-quantum
            security categories.
          </p>
          <p className="text-sm text-muted-foreground">
            The text of this edition does not mention quantum computing.
          </p>
        </div>

        <MediaDrmBoundaryVisual />

        <Button variant="outline" onClick={() => onNavigateToWorkshop()} className="text-sm">
          Walk the ladder in the Workshop <ArrowRight size={14} className="ml-1" />
        </Button>
        <SectionQuestions section="disc-keys" />
      </LearnSection>

      <LearnSection
        sectionId="broadcast-ci-plus"
        title="3. Broadcast: CI Plus"
        icon={<Tv size={20} className="text-primary" />}
      >
        <p className="text-muted-foreground">
          This lesson teaches the {CI_PLUS_EDITION} ({CI_PLUS_DATE}), the edition held in the
          Library. Newer editions exist (v1.4.4, and v2.0.2 for USB devices) and are not covered.
          The specification addresses content protection after conditional access protection has
          been removed, at the point where the content leaves the CA module (the CICAM, a plug-in
          module that decrypts pay TV) and re-enters the host (the TV or set-top box).
        </p>
        <RungTable scheme="CI Plus" />

        <div className="p-4 rounded-lg bg-muted/50 border border-border space-y-2">
          <h3 className="type-block-title">Revocation in CI Plus</h3>
          <p className="text-sm text-muted-foreground">
            The specification distinguishes three mechanisms of revocation for host devices whose
            security has been compromised: Host Service Shunning, revocation by the CA system, and
            Host Revocation. Revocation by the CA system is defined by a particular CA system and is
            out of scope for the specification.
          </p>
          <p className="text-sm text-muted-foreground">
            Host Revocation is revocation by denial of service: the CICAM stops CI Plus operation,
            withholding Content Control services from the host. Revoked hosts are listed in a
            Service Operator Certificate Revocation List (SOCRL), and a Service Operator Certificate
            White List (SOCWL) undoes a revocation. A SOCRL is created by the Root-of-Trust on
            request of a Service Operator for its own operation, so a host can be revoked for one
            operator and still work for others. The exact rules are set by the CI Plus license.
          </p>
        </div>

        <div className="p-4 rounded-lg bg-status-info/10 border border-status-info/30 space-y-2">
          <p className="text-sm text-muted-foreground">
            The text of this edition does not mention quantum computing. The authentication
            signatures and the Diffie-Hellman exchange are the rungs a NIST IR 8547 table lists; the
            scramblers and the hash functions are not signature or key-establishment schemes.
            Section 4.1.3 of the report covers them separately: Table 6 lists AES-128 in Category 1,
            and DES is in none of its tables. The next note gives NIST&rsquo;s statement about DES.
          </p>
        </div>

        <div className="p-4 rounded-lg bg-status-info/10 border border-status-info/30 space-y-2">
          <h3 className="type-block-title flex items-center gap-2">
            <Info size={16} /> Specification support is not a production recommendation
          </h3>
          <p className="text-sm text-muted-foreground">
            This edition makes DES-56 in ECB mode the mandatory scrambler (Table 5.5) and
            AES-128-CBC optional for the CICAM and mandatory for HD hosts only. That is what a 2015
            specification required of compliant devices. It is not advice to deploy DES today. NIST
            withdrew FIPS 46-3, the Data Encryption Standard, in 2005 because, in its words, DES
            &ldquo;no longer provides the security that is needed to protect Federal government
            information&rdquo;, and encouraged the use of AES (FIPS 197) instead (
            <a
              href="https://csrc.nist.gov/news/2005/withdrawal-of-fips-46-3-fips-74-and-fips-81"
              className="text-primary underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              NIST announcement, 19 May 2005
            </a>
            ). That is a statement about classical security, made for US federal systems. It sets no
            deadline for broadcast or media products, and this lesson states none.
          </p>
          <p className="text-sm text-muted-foreground">
            DES is in none of the NIST IR 8547 tables; Table 6, for block ciphers, lists AES only.
            Absence from them is not a recommendation to use DES. To judge a conditional-access or
            CI Plus product today, a learner would ask what the 2015 text cannot answer: which
            edition of the specification the product implements, whether it supports the AES-128-CBC
            scrambler, whether DES-56 can be switched off, and whether anything can push a
            connection down to DES-56. The vendor&rsquo;s and the licensor&rsquo;s current
            documentation, not this lesson, is where those answers sit.
          </p>
        </div>
        <SectionQuestions section="broadcast-ci-plus" />
      </LearnSection>

      <LearnSection
        sectionId="streaming-transport"
        title="4. Streaming: the transport, and what our sources say about licenses"
        icon={<Play size={20} className="text-primary" />}
      >
        <p className="text-muted-foreground">
          TLS 1.3 and hybrid key agreement are taught in{' '}
          <Link to="/learn/tls-basics" className="text-primary hover:underline">
            TLS Basics
          </Link>{' '}
          and{' '}
          <Link to="/learn/hybrid-crypto" className="text-primary hover:underline">
            Hybrid Cryptography
          </Link>
          ; this section does not repeat them. It adds only what the sources held for this lesson
          say about streaming.
        </p>
        <p className="text-muted-foreground">
          {RFC_10024.summary} The three mechanisms are {RFC_10024.mechanisms.join(', ')}; the RFC is
          an {RFC_10024.status} document. {CLOUDFLARE_REPORT.text}
        </p>

        <div className="space-y-2">
          <h3 className="type-block-title">What a 2023 paper says about three DRM systems</h3>
          <p className="text-sm text-muted-foreground">{SURVEY.mitigation}</p>
          {SURVEY_FINDINGS.map((f) => (
            <div key={f.system} className="p-3 rounded-lg bg-muted/50 border border-border">
              <p className="text-sm font-medium text-foreground">{f.system}</p>
              <p className="text-sm text-muted-foreground mt-1">{f.license}</p>
              <p className="text-sm text-muted-foreground mt-1">{f.quantum}</p>
            </div>
          ))}
          <p className="text-xs text-muted-foreground">
            We read the paper as the arXiv preprint. Its statements are the authors&rsquo;
            assessments.
          </p>
        </div>

        <div className="p-3 rounded-lg bg-muted/50 border border-border space-y-1">
          <h3 className="type-block-title">What Microsoft documents for PlayReady</h3>
          <p className="text-sm text-muted-foreground">
            {PLAYREADY_DOC.text} (
            <a
              href={PLAYREADY_DOC.url}
              className="text-primary underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              {PLAYREADY_DOC.title}
            </a>
            )
          </p>
        </div>

        <div className="p-4 rounded-lg bg-status-info/10 border border-status-info/30 space-y-2">
          <p className="text-sm text-muted-foreground">
            RFC 10024 protects the key agreement of the transport. The license and certificate
            layers inside a DRM system are a separate question, and the sources held for this lesson
            do not say how each system would change them. The lesson therefore makes no claim about
            how a license request, a device credential or a key delivery works inside any one DRM
            system beyond what the paper and Microsoft state above.
          </p>
        </div>
        <SectionQuestions section="streaming-transport" />
      </LearnSection>

      <LearnSection
        sectionId="provenance"
        title="5. Provenance: C2PA Content Credentials"
        icon={<Stamp size={20} className="text-primary" />}
      >
        <p className="text-muted-foreground">
          This section reads the{' '}
          <a
            href={C2PA_EDITION_URL}
            className="text-primary underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            {C2PA_EDITION}
          </a>
          . {C2PA_VERSIONS} For why provenance matters to AI-generated media, see{' '}
          <Link to="/learn/ai-security-pqc" className="text-primary hover:underline">
            AI Security &amp; PQC
          </Link>
          ; for time-stamps, revocation evidence and long-term signatures, see{' '}
          <Link to="/learn/trust-services-pqc" className="text-primary hover:underline">
            Trust Services &amp; Long-Term Signatures
          </Link>
          . Only the media-specific algorithm policy is covered here.
        </p>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-2 pr-4 text-muted-foreground font-medium">
                  Allowed for new claim signatures
                </th>
                <th className="text-left py-2 pr-4 text-muted-foreground font-medium">Family</th>
                <th className="text-left py-2 pr-4 text-muted-foreground font-medium">Note</th>
              </tr>
            </thead>
            <tbody>
              {C2PA_ALLOWED.map((a) => (
                <tr key={a.id} className="border-b border-border/50 align-top">
                  <td className="py-2 pr-4 font-medium text-foreground">{a.label}</td>
                  <td className="py-2 pr-4 text-muted-foreground">{a.family}</td>
                  <td className="py-2 pr-4 text-muted-foreground">{a.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-sm text-muted-foreground">{C2PA_FACTS.deprecatedList}</p>

        <ul className="text-sm text-muted-foreground list-disc pl-5 space-y-1">
          <li>{C2PA_FACTS.curves}</li>
          <li>{C2PA_FACTS.hash}</li>
          <li>{C2PA_FACTS.cose}</li>
          <li>{COSE_PQ_DOCUMENTS.mlDsa}</li>
          <li>{COSE_PQ_DOCUMENTS.slhDsa}</li>
          <li>{C2PA_FACTS.timestamp}</li>
          <li>{C2PA_FACTS.trust}</li>
          <li>{C2PA_FACTS.revocation}</li>
        </ul>

        <div className="p-4 rounded-lg bg-status-info/10 border border-status-info/30 space-y-2">
          <p className="text-sm text-muted-foreground">
            This edition allows ML-DSA and calls it post-quantum. SLH-DSA is not on the list. The
            edition sets no migration date. Allowing an algorithm does not move a signing chain by
            itself: the signer&rsquo;s certificate, the trust lists, the time-stamp authorities and
            the revocation data are part of the same chain.
          </p>
        </div>
        <SectionQuestions section="provenance" />
      </LearnSection>

      <LearnSection
        sectionId="migration-surface"
        title="6. What a migration would have to touch"
        icon={<Layers size={20} className="text-primary" />}
      >
        <p className="text-muted-foreground">
          {NIST_TRANSITION.document} ({NIST_TRANSITION.date}) is NIST&rsquo;s transition plan.{' '}
          {NIST_TRANSITION.summary} {NIST_TRANSITION.table2} {NIST_TRANSITION.table4}{' '}
          {NIST_TRANSITION.table3} FIPS 203 (ML-KEM), FIPS 204 (ML-DSA) and FIPS 205 (SLH-DSA) were
          published on 13 August 2024. AES, SHA-1 and SHA-256 are not in Tables 2 and 4, which list
          public-key schemes. Section 4.1.3 covers them separately: Table 6 lists AES and Table 8
          the hash functions. NIST says approved symmetric algorithms with at least 128 bits of
          classical security are believed to meet at least Category 1. It says SHA-1, which AACS and
          CI Plus both sign with, is already deprecated and will be disallowed in FIPS-validated
          modules after 2030. DES is in none of these tables.
        </p>
        <p className="text-muted-foreground">{NIST_TRANSITION.scope}</p>

        <div className="space-y-3">
          {LINKS.map((l) => (
            <div key={l.id} className="p-3 rounded-lg bg-muted/50 border border-border space-y-1">
              <p className="text-sm font-medium text-foreground">{l.link}</p>
              <p className="text-sm text-muted-foreground">Primitives: {l.primitive}</p>
              <p className="text-sm text-muted-foreground">NIST IR 8547: {l.nist}</p>
              <ul className="text-sm text-muted-foreground list-disc pl-5">
                {l.levers.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <p className="text-muted-foreground">
          The ECP, AACS and CI Plus editions this lesson reads do not mention quantum computing. The
          C2PA edition allows ML-DSA. None of the four states a migration timeline, and this lesson
          gives none for them. What it gives is the map: for each link, which primitive is in play,
          which NIST table lists that kind of primitive, and who the documents say can change or
          revoke something.
        </p>
        <MediaEditionClaimLadderVisual />

        <Button variant="outline" onClick={() => onNavigateToWorkshop(1)} className="text-sm">
          Compare the editions in the Workshop <ArrowRight size={14} className="ml-1" />
        </Button>
        <SectionQuestions section="migration-surface" />
      </LearnSection>

      <ReadingCompleteButton />
    </div>
  )
}
