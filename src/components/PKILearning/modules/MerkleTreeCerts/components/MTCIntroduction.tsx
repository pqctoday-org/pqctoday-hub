// SPDX-License-Identifier: AGPL-3.0-only
import { SectionQuestions } from '@/components/PKILearning/common/SectionQuestions'
import { SECTION_QUESTIONS } from '../data/sectionQuestions'
import React from 'react'
import { Link } from 'react-router'
import { useSectionAnchors } from '@/components/PKILearning/common/LearnSection'
import { ReaderSection } from '@/components/PKILearning/common/ReaderSection'
import { TreePine, ArrowRight, AlertTriangle, Shield, Globe, Scale, Eye, Users } from 'lucide-react'
import { TagChip, RoleButton } from '@/components/grammar'
import { InlineTooltip } from '@/components/ui/InlineTooltip'
import { ReadingCompleteButton } from '@/components/PKILearning/ReadingCompleteButton'
import { EstimateNote } from '@/components/ui/EstimateNote'
import {
  ALGORITHM_SIZES,
  getSizeBreakdown,
  MTC_STANDALONE_PROOF_BYTES,
  MTC_LANDMARK_PROOF_BYTES,
} from '../data/mtcConstants'

interface AdoptionActor {
  actor: string
  gains: string
  builds: string
  source: { label: string; href: string }
}

/**
 * Who pushes MTC and who carries the cost. Each line restates its cited source;
 * checked 5 December 2026. Keep the wording neutral: what each party gains and
 * what it has to build, no verdict.
 */
const ADOPTION_ACTORS: AdoptionActor[] = [
  {
    actor: 'Browsers (Chrome)',
    gains:
      'Post-quantum server authentication without what Chrome calls the “massive bandwidth penalty” of ordinary X.509 chains, and issuance logging built into every certificate. Chrome says it has no immediate plan to add traditional X.509 certificates with post-quantum keys to its root store, and is building a separate root store that only supports MTCs.',
    builds:
      'A new root program (the Chrome Quantum-resistant Root Program, version 1.0.0 on 4 December 2026), landmark distribution to clients, and cosigner policy. The plan has three phases: a feasibility study with Cloudflare, bootstrapping public MTCs with existing CT log operators (Q1 2027), then onboarding further CAs (Q3 2027).',
    source: {
      label: 'Google Security Blog, Feb 2026; CQRP policy v1.0.0',
      href: 'https://security.googleblog.com/2026/02/cultivating-robust-and-efficient.html',
    },
  },
  {
    actor: 'Cloud and CDN providers (Cloudflare, Google Trust Services)',
    gains:
      'Smaller post-quantum handshakes across Cloudflare’s edge, and a new role as a CA: Cloudflare plans free MTC issuance and targets early 2027 for inclusion in Chrome’s quantum-resistant root store.',
    builds:
      'Cloudflare is building a CA, issuance logs, a mirroring cosigner in its open-source Azul log, and an ACME service forked from Let’s Encrypt’s Boulder. Google Trust Services, Google’s public CA, plans an MTC test endpoint in January 2027 with production endpoints soon after.',
    source: {
      label: 'Cloudflare Blog, 29 Sep 2026; Google Trust Services, 3 Dec 2026',
      href: 'https://blog.cloudflare.com/pq-ca-with-mtcs/',
    },
  },
  {
    actor: 'Let’s Encrypt',
    gains:
      'Post-quantum certificates for its subscribers by default, without the slower handshakes that ML-DSA-signed X.509 chains would bring. It also points out that logging becomes a property of issuance itself.',
    builds:
      'Changes throughout its stack: issuance infrastructure, the ACME protocol its subscribers use, revocation and operational tooling, and the transparency-log infrastructure that MTCs subsume. Some changes also need client-side support. On 3 December 2026 it said it is accelerating and aiming to make MTCs generally available in early February 2027, depending on coordination with root programs and browsers. It asks every ACME client to support profiles (named certificate options), ML-DSA and landmark-relative certificates.',
    source: {
      label: 'Let’s Encrypt, 3 Jun 2026 and 3 Dec 2026',
      href: 'https://letsencrypt.org/2026/12/03/crypto-algorithms',
    },
  },
  {
    actor: 'Other public CAs',
    gains: 'A route to quantum-resistant trust in Chrome once applications open.',
    builds:
      'A new way of issuing: logs, checkpoints, cosigners, and an ACME-based issuance service. At first, only organizations that ran a usable CT log before 1 February 2026 may apply. When applications open to other CAs, each must first run a trusted mirroring cosigner for a set period before its own CA cosigners are considered.',
    source: {
      label: 'Chrome Quantum-resistant Root Program Policy v1.0.0',
      href: 'https://googlechrome.github.io/chromerootprogram/cqrp/policy/',
    },
  },
  {
    actor: 'CT log operators',
    gains:
      'A first-mover role: Chrome invites operators with a usable CT log to bootstrap public MTCs, because MTC shares much of CT’s architecture.',
    builds:
      'Mirroring cosigners and high-availability logs at issuance volume. Cloudflare estimates that post-quantum signatures in ordinary X.509 certificates would grow CT log storage about 40×, which is part of why MTC moves logging into issuance.',
    source: {
      label: 'Google Security Blog, Feb 2026; Cloudflare Blog',
      href: 'https://security.googleblog.com/2026/02/cultivating-robust-and-efficient.html',
    },
  },
  {
    actor: 'Website operators',
    gains: 'Smaller handshakes once clients and their CA support MTC.',
    builds:
      'An ACME client that can request MTCs, and a standalone certificate kept alongside any landmark-relative one for clients without fresh landmarks. Cloudflare also advises domain owners who move to post-quantum authentication to watch for unexpected classical certificates, because a certificate forged with a classical CA key could still impersonate the site.',
    source: {
      label: 'Cloudflare Blog, 29 Sep 2026; draft-09 §6.4',
      href: 'https://blog.cloudflare.com/pq-ca-with-mtcs/',
    },
  },
  {
    actor: 'Enterprise and private PKI',
    gains:
      'Optional. The draft allows private logs, and a use-cases draft explores where parts of MTC could help private PKIs.',
    builds:
      'Its own logs, cosigners and landmark distribution if it adopts MTC. Chrome’s policy keeps a simpler path: for private PKIs, Chrome supports ML-DSA X.509 certificates in TLS 1.3 as of Chrome 150.',
    source: {
      label: 'CQRP policy v1.0.0; draft-ietf-plants-mtc-deploy-use-cases-01',
      href: 'https://datatracker.ietf.org/doc/draft-ietf-plants-mtc-deploy-use-cases/',
    },
  },
  {
    actor: 'Constrained and offline devices',
    gains:
      'Little from landmarks unless they can stay in sync; they can still use standalone certificates.',
    builds:
      'Possibly growing landmark storage: a device may have to keep landmarks for the certificates it validates, so storage depends on how long a period it covers and how often landmarks are published. The same draft suggests landmark rebasing to reduce this. Devices that cannot be updated (“frozen devices”) need not implement MTC; a log monitor can watch their classical certificates instead.',
    source: {
      label: 'draft-ietf-plants-mtc-deploy-use-cases-01 §3.6.4, §3.7.1–§3.7.2',
      href: 'https://datatracker.ietf.org/doc/draft-ietf-plants-mtc-deploy-use-cases/',
    },
  },
  {
    actor: 'Microsoft Edge and Firefox',
    gains:
      'The same smaller post-quantum handshakes. Mozilla says Merkle Tree Certificates are “the right path forward for post-quantum authentication on the web”; Microsoft says Edge is working towards supporting them in early 2027.',
    builds:
      'MTC verification, landmark updates and a trust policy in their own root programs: Microsoft is working with its Trusted Root Program and CAs, and Mozilla told its dev-security-policy list that it aims to support MTCs in Firefox in Q1 2027 and plans to ask for feedback on drafts of its CA onboarding plan and Post-Quantum Root Store policy. Meanwhile Firefox already supports post-quantum authentication for organizations running private certificate infrastructures.',
    source: {
      label: 'Microsoft Edge blog, 4 Dec 2026; Mozilla blog, 3 Dec 2026',
      href: 'https://blogs.windows.com/msedgedev/2026/12/04/post-quantum-certificate-changes-coming-to-microsoft-edge/',
    },
  },
  {
    actor: 'Other clients and TLS libraries',
    gains: 'Smaller post-quantum handshakes, once they implement MTC.',
    builds:
      'MTC verification, landmark updates and trust policy. Let’s Encrypt notes that the post-quantum transition needs support to land in browsers, libraries and ACME clients. An Apple engineer co-authors the MTC draft, and the Apple Root Program told the CCADB public list that it is establishing a policy for Merkle Tree Certificates, for server authentication only.',
    source: {
      label: 'Let’s Encrypt, 3 Jun 2026',
      href: 'https://letsencrypt.org/2026/06/03/pq-certs',
    },
  },
]

interface MTCIntroductionProps {
  onNavigateToWorkshop: () => void
}

export const MTCIntroduction: React.FC<MTCIntroductionProps> = ({ onNavigateToWorkshop }) => {
  useSectionAnchors()

  const example = getSizeBreakdown(ALGORITHM_SIZES.find((a) => a.shortName === 'ML-DSA-44')!)
  const ecdsaExample = getSizeBreakdown(ALGORITHM_SIZES.find((a) => a.shortName === 'ECDSA')!)
  const exactBytes = (bytes: number) => `${bytes.toLocaleString('en-US')} B`
  const keyAndSigBytes = (parts: { component: string; bytes: number }[]) =>
    parts
      .filter((part) => /key|signature/i.test(part.component))
      .reduce((sum, part) => sum + part.bytes, 0)
  return (
    <div className="space-y-6 w-full">
      {/* Section 1: The Certificate Bloat Problem */}
      <section data-section-id="cert-bloat" className="glass-panel p-6 scroll-mt-20">
        <h2 className="type-section-title flex items-center gap-2 mb-3">
          <AlertTriangle size={20} /> The Certificate Bloat Problem
        </h2>
        <p className="text-foreground/80 leading-relaxed mb-3">
          Post-quantum digital signatures are dramatically larger than their classical counterparts.
          This model counts an <InlineTooltip term="ECDSA">ECDSA</InlineTooltip> P-256 signature as{' '}
          <strong>64 B</strong>, while an <InlineTooltip term="ML-DSA">ML-DSA-44</InlineTooltip>{' '}
          signature is <strong>2,420 B</strong> &mdash; an increase of{' '}
          <strong>about 38&times;</strong>. In a typical TLS handshake the server sends a leaf and
          one intermediate certificate (two public keys and two certificate signatures; the root is
          already in the client&apos;s trust store), signs the handshake once more in
          CertificateVerify, and usually adds Certificate Transparency{' '}
          <InlineTooltip term="SCT">SCTs</InlineTooltip>.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-3">
          <div className="bg-muted/50 rounded-lg p-3 border border-border text-center">
            <div className="type-stat text-primary">64 B</div>
            <div className="text-xs text-muted-foreground">ECDSA P-256 raw signature</div>
          </div>
          <div className="bg-muted/50 rounded-lg p-3 border border-border text-center">
            <div className="type-stat text-warning">2,420 B</div>
            <div className="text-xs text-muted-foreground">ML-DSA-44 signature</div>
          </div>
          <div className="bg-muted/50 rounded-lg p-3 border border-border text-center">
            <div className="type-stat text-destructive">9,884 B</div>
            <div className="text-xs text-muted-foreground">
              ML-DSA-44 keys + signatures per handshake
              <span className="block type-small mt-0.5">
                (7,260 B across the three ML-DSA-44 signatures alone; 9,927 B across three ML-DSA-65
                signatures alone, before keys, SCTs and metadata)
              </span>
            </div>
          </div>
        </div>
        <p className="text-foreground/80 leading-relaxed">
          These larger authentication messages can challenge clients or networks with strict size,
          memory, or latency constraints. The effect depends on the client, chain, transport, and
          connection; the figures above are a component model, not measured connection times or a
          universal client-size limit.
        </p>
        <SectionQuestions section="cert-bloat" items={SECTION_QUESTIONS} />
      </section>

      {/* Section 2: How Merkle Tree Certificates Work */}
      <section data-section-id="how-mtc-works" className="glass-panel p-6 scroll-mt-20">
        <h2 className="type-section-title flex items-center gap-2 mb-3">
          <TreePine size={20} /> How Merkle Tree Certificates Work
        </h2>
        <p className="text-foreground/80 leading-relaxed mb-3">
          <strong>Merkle Tree Certificates (MTCs)</strong> solve certificate bloat by replacing
          individual per-certificate signatures with a batch-signing approach using{' '}
          <InlineTooltip term="Merkle Tree">Merkle trees</InlineTooltip>:
        </p>
        <div className="space-y-3 mb-4">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-primary/20 text-primary flex items-center justify-center text-sm font-bold shrink-0">
              1
            </div>
            <div>
              <div className="text-sm font-bold text-foreground">Batch Certificates</div>
              <p className="text-xs text-muted-foreground">
                The CA appends each certificate to its <strong>issuance log</strong>, an append-only
                Merkle tree. A leaf is a log entry holding the certificate&apos;s contents with a{' '}
                <em>hash</em> of the subject&apos;s public key instead of the key itself, which
                keeps large post-quantum keys out of the log. Leaves hash as{' '}
                <strong>H(0x00 || entry)</strong> and internal nodes as{' '}
                <strong>H(0x01 || left || right)</strong>, where H is the log&apos;s hash function
                (SHA-256 in the draft&apos;s examples). The prefixes keep leaf and node hashes from
                ever being confused.
              </p>
            </div>
          </div>
          <div className="border-t border-border pt-3 flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-primary/20 text-primary flex items-center justify-center text-sm font-bold shrink-0">
              2
            </div>
            <div>
              <div className="text-sm font-bold text-foreground">Sign Checkpoints and Subtrees</div>
              <p className="text-xs text-muted-foreground">
                Each time it adds entries, the CA signs a <strong>checkpoint</strong> (the whole
                log) and the two <strong>subtrees</strong> that cover the new entries &mdash; a
                handful of signatures however many certificates were added. External{' '}
                <strong>cosigners</strong> check that the log only grew and add their own
                signatures; each relying party decides which cosigners it requires. A subtree is a
                run of consecutive log entries that forms a smaller Merkle tree of its own, written
                [start, end): from entry start up to, but not including, entry end. Two subtrees are
                enough to cover any batch of new entries. For{' '}
                <strong>landmark-relative certificates</strong>, no cosignatures are needed when the
                relying party has already synchronized and trusts the relevant subtree; the TLS
                CertificateVerify signature is still sent.
              </p>
            </div>
          </div>
          <div className="border-t border-border pt-3 flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-primary/20 text-primary flex items-center justify-center text-sm font-bold shrink-0">
              3
            </div>
            <div>
              <div className="text-sm font-bold text-foreground">Distribute Inclusion Proofs</div>
              <p className="text-xs text-muted-foreground">
                Each certificate holder receives a compact <strong>inclusion proof</strong>: the
                chain of sibling hashes from their leaf up to a signed subtree. Its size depends on
                the size of that subtree and the position of the leaf, not on the signature
                algorithm: 384 B for a standalone certificate&apos;s subtree of around 3,000
                certificates (12 hashes &times; 32 B).
              </p>
            </div>
          </div>
          <div className="border-t border-border pt-3 flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-primary/20 text-primary flex items-center justify-center text-sm font-bold shrink-0">
              4
            </div>
            <div>
              <div className="text-sm font-bold text-foreground">Verify via Hash Recomputation</div>
              <p className="text-xs text-muted-foreground">
                The relying party rebuilds the log entry from the certificate, hashes it, then
                combines it with each proof sibling. If the result matches a subtree hash it trusts
                &mdash; one with enough cosignatures, or a landmark subtree it already holds &mdash;
                the certificate is authenticated without a per-certificate CA signature.
              </p>
            </div>
          </div>
        </div>

        {/* ASCII-style tree diagram */}
        <div className="bg-muted/50 rounded-lg p-4 border border-border font-mono text-xs overflow-x-auto">
          <div className="text-center text-primary font-bold mb-1">Subtree Hash (signed by CA)</div>
          <div className="text-center text-muted-foreground mb-1">
            &darr;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&darr;
          </div>
          <div className="text-center text-foreground mb-1">
            &nbsp;&nbsp;H(1,2)&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;H(3,4)
          </div>
          <div className="text-center text-muted-foreground mb-1">
            &darr;&nbsp;&darr;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&darr;&nbsp;&darr;
          </div>
          <div className="text-center text-success">
            Cert 1&nbsp;&nbsp;Cert 2&nbsp;&nbsp;&nbsp;&nbsp;Cert 3&nbsp;&nbsp;Cert 4
          </div>
          <div className="text-center text-muted-foreground mt-2 type-code">
            To prove Cert 3 belongs to the batch, provide: H(Cert 4) + H(1,2) &rarr; recompute up to
            root
          </div>
        </div>
        <SectionQuestions section="how-mtc-works" items={SECTION_QUESTIONS} />
      </section>

      {/* Section 3: MTC Architecture */}
      <section data-section-id="mtc-architecture" className="glass-panel p-6 scroll-mt-20">
        <h2 className="type-section-title flex items-center gap-2 mb-3">
          <Shield size={20} /> MTC Architecture
        </h2>
        <p className="text-foreground/80 leading-relaxed mb-3">
          The draft (<em>draft-ietf-plants-merkle-tree-certs</em> Section 2.1) names six roles,
          reworked from Certificate Transparency so that logging is part of issuing:
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <div className="bg-primary/5 rounded-lg p-3 border border-primary/20">
            <div className="text-sm font-bold text-primary mb-1">Certification Authority (CA)</div>
            <p className="text-xs text-muted-foreground">
              Maintains the issuance log, builds the Merkle tree, signs checkpoints and subtrees,
              requests cosignatures, and assembles certificates with inclusion proofs. In
              Certificate Transparency (CT) a CA signs a certificate first and then submits it to
              logs. Here the CA certifies information by <em>logging</em> it directly, rather than
              signing each certificate on its own.
            </p>
          </div>
          <div className="bg-primary/5 rounded-lg p-3 border border-primary/20">
            <div className="text-sm font-bold text-primary mb-1">Issuance Log</div>
            <p className="text-xs text-muted-foreground">
              The CA&apos;s own append-only log of everything it certifies. Unlike a CT log it has
              no public submission interface: only the CA adds entries. A certificate&apos;s serial
              number holds the log number, shifted left by 48 bits, and the entry&apos;s position in
              that log: (log_number &lt;&lt; 48) | index (§6.2).
            </p>
          </div>
          <div className="bg-success/5 rounded-lg p-3 border border-success/20">
            <div className="text-sm font-bold text-success mb-1">Cosigner</div>
            <p className="text-xs text-muted-foreground">
              Signs views of the issuance log to assert correct operation. Cosigners verify the log
              is append-only, optionally mirror its contents, and cosign checkpoints and subtrees.
              One cosigner signature covers a whole subtree, from thousands of entries for a
              standalone certificate to millions for an hourly landmark.
            </p>
          </div>
          <div className="bg-warning/5 rounded-lg p-3 border border-warning/20">
            <div className="text-sm font-bold text-warning mb-1">Authenticating Party</div>
            <p className="text-xs text-muted-foreground">
              TLS servers that get their certificate, with its inclusion proof, from the CA and
              present it during the TLS handshake. They send the Certificate and CertificateVerify
              messages.
            </p>
          </div>
          <div className="bg-accent/5 rounded-lg p-3 border border-accent/20">
            <div className="text-sm font-bold text-accent mb-1">Relying Party</div>
            <p className="text-xs text-muted-foreground">
              The client that verifies certificates. Maintains trusted subtrees, cosigner
              requirements, and revoked serial-number ranges. For landmark-relative certificates,
              relying parties pre-sync trusted subtrees in the background.
            </p>
          </div>
          <div className="bg-muted/50 rounded-lg p-3 border border-border">
            <div className="text-sm font-bold text-foreground flex items-center gap-1 mb-1">
              <Eye size={14} /> Monitor
            </div>
            <p className="text-xs text-muted-foreground">
              Watches the issuance log for certificates of interest, analogous to CT monitors, and
              checks that the CA operates it correctly. It can only do that for logs it can read: a
              public web PKI would serve its logs publicly, a private PKI may keep them internal.
            </p>
          </div>
        </div>
        <SectionQuestions section="mtc-architecture" items={SECTION_QUESTIONS} />
      </section>

      {/* Section 4: Certificate Types & Tradeoffs */}
      <section data-section-id="cert-types" className="glass-panel p-6 scroll-mt-20">
        <h2 className="type-section-title flex items-center gap-2 mb-3">
          <Scale size={20} /> Certificate Types &amp; Tradeoffs
        </h2>
        <p className="text-foreground/80 leading-relaxed mb-3">
          The draft defines two kinds of certificate. Every MTC deployment has standalone
          certificates; landmark-relative ones are an optional size optimization. A server that uses
          a landmark-relative certificate SHOULD keep the matching standalone certificate alongside
          it (§6.4), SHOULD send the landmark-relative one only when the client signals it holds
          that landmark, and SHOULD prefer it when both would work (§8.2):
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
          <div className="bg-primary/5 rounded-lg p-3 border border-primary/20">
            <div className="text-sm font-bold text-primary mb-1">Standalone Certificate</div>
            <p className="text-xs text-muted-foreground">
              Contains an inclusion proof <em>plus</em> enough subtree signatures (from the CA and
              external cosigners) to meet the relying party&apos;s requirements. The relying party
              needs the cosigners&apos; public keys but no predistributed subtrees &mdash; it
              verifies those signatures at connection time. Can be issued with minimal processing
              delay.
            </p>
          </div>
          <div className="bg-success/5 rounded-lg p-3 border border-success/20">
            <div className="text-sm font-bold text-success mb-1">Landmark-relative Certificate</div>
            <p className="text-xs text-muted-foreground">
              Contains an inclusion proof to a predistributed landmark subtree and needs{' '}
              <strong>no signatures</strong> (it may still carry some, for example GREASE
              cosignatures). Relying parties pre-sync trusted landmark subtrees in the background.
              It gives the biggest size savings, but it requires an up-to-date client and becomes
              usable only after the next landmark is allocated (the draft&apos;s example, and
              Chrome&apos;s policy for 7-day certificates, is about one landmark an hour).
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="bg-success/5 rounded-lg p-3 border border-success/20">
            <div className="text-sm font-bold text-success mb-2">Advantages (both types)</div>
            <ul className="text-xs text-muted-foreground space-y-1">
              <li>
                &bull; In this module&apos;s ML-DSA-44 authentication-component model: standalone{' '}
                {exactBytes(example.mtcTotal)} versus {exactBytes(example.traditionalTotal)} (
                {example.reductionPercent}% smaller), or {exactBytes(example.mtcLandmarkTotal)} (
                {example.landmarkReductionPercent}% smaller) with a pre-synced landmark. The server
                key and CertificateVerify remain. These are not full TLS wire bytes.
              </li>
              <li>
                &bull; A few CA signatures (a checkpoint and two subtrees) cover every certificate
                added since the last checkpoint
              </li>
              <li>&bull; Inclusion proof is pure hash computation &mdash; fast to verify</li>
              <li>
                &bull; Logging is built into issuance: a certificate exists only as an entry in the
                CA&apos;s log. Whether outsiders can audit that log depends on the PKI &mdash; the
                draft allows private logs for private PKIs.
              </li>
            </ul>
          </div>
          <div className="bg-warning/5 rounded-lg p-3 border border-warning/20">
            <div className="text-sm font-bold text-warning mb-2">Considerations</div>
            <ul className="text-xs text-muted-foreground space-y-1">
              <li>
                &bull; <strong>Landmark-relative only:</strong> clients must pre-sync trusted
                subtrees periodically; an offline or long-unupdated client must fall back to the
                standalone certificate
              </li>
              <li>
                &bull; Revocation: CRLs and OCSP apply unchanged. The MTC draft adds{' '}
                <strong>revoked ranges</strong> (Section 7.5): relying parties can reject whole
                ranges of serial numbers, useful in an incident and also used routinely to retire
                long-expired entries so logs can be pruned
              </li>
              <li>
                &bull; Trust requires meeting <strong>cosigner requirements</strong> &mdash; relying
                parties accept a subtree only after a configured set of cosigners have signed it,
                making it hard for a CA to show different logs to different parties. Misissuance is
                noticed only if someone monitors the log
              </li>
              <li>
                &bull; <strong>Standalone only:</strong> certificates carry multiple cosignatures,
                adding some bytes beyond the inclusion proof
              </li>
            </ul>
          </div>
        </div>
        <SectionQuestions section="cert-types" items={SECTION_QUESTIONS} />
      </section>

      {/* Section 4.2: Adoption tension */}
      <section data-section-id="adoption-tension" className="glass-panel p-6 scroll-mt-20">
        <h2 className="type-section-title flex items-center gap-2 mb-3">
          <Users size={20} /> Who Pushes MTC, Who Carries the Cost
        </h2>
        <p className="text-foreground/80 leading-relaxed mb-4">
          The earliest and most detailed commitments to MTC come from Google&apos;s Chrome,
          Cloudflare and Let&apos;s Encrypt, which run a major browser, a large edge network and the
          largest CA. Each must also build a lot of new infrastructure. On 3 and 4 December 2026
          Mozilla and Microsoft Edge also named MTC as their path for post-quantum web
          authentication. Other parties&apos; gains and costs differ with their role. Each card
          below says what that party stands to gain and what it would have to build, with the
          published source for it. Several parties (other CAs, website operators, Safari and other
          clients) have published little themselves, so their cards rely on the root-program policy,
          the drafts or the backers&apos; own posts.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {ADOPTION_ACTORS.map((a) => (
            <div key={a.actor} className="bg-muted/50 rounded-lg p-3 border border-border">
              <div className="text-sm font-bold text-foreground mb-2">{a.actor}</div>
              <p className="text-xs text-muted-foreground mb-1">
                <strong className="text-success">Gains:</strong> {a.gains}
              </p>
              <p className="text-xs text-muted-foreground mb-2">
                <strong className="text-warning">Must build:</strong> {a.builds}
              </p>
              <a
                className="text-xs text-primary underline"
                href={a.source.href}
                target="_blank"
                rel="noreferrer"
              >
                {a.source.label}
              </a>
            </div>
          ))}
        </div>
        <div className="border-t border-border pt-3 mt-4">
          <div className="text-sm font-bold text-foreground mb-1">Public versus private CAs</div>
          <p className="text-xs text-muted-foreground">
            A <strong>public CA</strong> is trusted by default because browsers and operating
            systems ship its root, so it must follow their root programs. For post-quantum trust in
            Chrome, that path runs through MTC: Chrome&apos;s quantum-resistant root store only
            supports MTCs. A <strong>private CA</strong> serves one organization, which installs the
            root on its own machines and sets its own rules. For private PKIs, Chrome already
            supports ordinary X.509 certificates with ML-DSA keys and signatures (Chrome 150), and
            Firefox supports post-quantum authentication for private certificate infrastructures, so
            a private CA can issue plain post-quantum certificates and treat MTC as optional.
          </p>
        </div>
        <div className="mt-4 bg-primary/5 rounded-lg p-3 border border-primary/20">
          <div className="text-sm font-bold text-primary mb-1">Open questions</div>
          <p className="text-xs text-muted-foreground mb-2">
            Cloudflare (29 September 2026) lists three questions that wider deployment will need to
            answer:
          </p>
          <ul className="text-xs text-muted-foreground space-y-1">
            <li>
              &bull; Can independent monitors consume and verify MTC issuance logs at production
              volume?
            </li>
            <li>
              &bull; Will multiple CAs and cosigners emerge, so the system has the diversity it
              needs to be resilient?
            </li>
            <li>
              &bull; How should browsers balance compact landmark-relative certificates against the
              fallback paths needed for clients without fresh landmarks?
            </li>
          </ul>
        </div>
        <SectionQuestions section="adoption-tension" items={SECTION_QUESTIONS} />
      </section>

      {/* Section 4.5: Advanced — Signatureless Certificates */}
      <section data-section-id="landmark-certs" className="glass-panel p-6 scroll-mt-20">
        <h2 className="type-section-title mb-3">Deep Dive: Landmark-relative Certificates</h2>
        <div className="space-y-4">
          <p className="text-foreground/80 leading-relaxed">
            Landmark-relative certificates need no embedded signatures. Instead of embedding
            cosignatures, relying parties periodically pre-sync &ldquo;landmark&rdquo; subtrees
            out-of-band (the spec suggests allocating landmarks at regular intervals, e.g. every
            hour), then verify inclusion proofs against their cached landmark subtree &mdash; the
            certificate needs no CA signature at all. The server still signs the handshake itself
            (CertificateVerify), so that signature and the server&apos;s public key remain in the
            handshake.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="bg-muted/50 rounded-lg p-3 border border-border">
              <div className="text-xs font-bold text-primary mb-1">1. Landmark allocation</div>
              <p className="text-xs text-muted-foreground">
                Periodically (e.g., every hour), the CA designates its latest checkpoint tree size
                as a landmark. With projected short-lived certificate issuance rates (~5.4M
                certs/hour for a large CA), each landmark subtree spans millions of entries.
              </p>
            </div>
            <div className="bg-muted/50 rounded-lg p-3 border border-border">
              <div className="text-xs font-bold text-success mb-1">2. Background pre-sync</div>
              <p className="text-xs text-muted-foreground">
                Browsers and OS clients periodically download and cache trusted landmark subtrees,
                with cosignatures checked against relying party requirements &mdash; similar to
                certificate revocation syncs today. No online step required during the TLS
                handshake.
              </p>
            </div>
            <div className="bg-muted/50 rounded-lg p-3 border border-border">
              <div className="text-xs font-bold text-warning mb-1">3. Proof-only handshake</div>
              <p className="text-xs text-muted-foreground">
                The TLS server presents its certificate (including its 1,312 B ML-DSA-44 public key)
                with a 23-hash inclusion proof (736 B), then signs the handshake (2,420 B
                CertificateVerify). The client verifies the proof against its cached landmark root.
              </p>
            </div>
          </div>

          <div className="bg-muted/50 rounded-lg p-4 border border-border overflow-x-auto">
            <h3 className="type-block-title mb-3">ML-DSA-44 Authentication Component Comparison</h3>
            <table className="w-full text-xs">
              <thead>
                <tr className="text-muted-foreground border-b border-border">
                  <th className="text-left py-2 pr-3">Mode</th>
                  <th className="text-right py-2 px-2">Sigs + Keys</th>
                  <th className="text-right py-2 px-2">Proof</th>
                  <th className="text-right py-2 px-2">Total</th>
                  <th className="text-right py-2 pl-2">Savings</th>
                </tr>
              </thead>
              <tbody>
                {[
                  {
                    mode: 'Traditional X.509',
                    parts: example.traditional,
                    proof: 0,
                    total: example.traditionalTotal,
                    saving: null,
                  },
                  {
                    mode: 'Standalone MTC',
                    parts: example.mtc,
                    proof: MTC_STANDALONE_PROOF_BYTES,
                    total: example.mtcTotal,
                    saving: example.reductionPercent,
                  },
                  {
                    mode: 'Landmark MTC (no cosignatures)',
                    parts: example.mtcLandmark,
                    proof: MTC_LANDMARK_PROOF_BYTES,
                    total: example.mtcLandmarkTotal,
                    saving: example.landmarkReductionPercent,
                  },
                ].map((row) => (
                  <tr key={row.mode} className="border-b border-border/50">
                    <td className="py-2 pr-3 font-medium text-foreground">{row.mode}</td>
                    <td className="text-right py-2 px-2 font-mono">
                      {exactBytes(keyAndSigBytes(row.parts))}
                    </td>
                    <td className="text-right py-2 px-2 font-mono">
                      {row.proof === 0 ? '0 B (not used)' : exactBytes(row.proof)}
                    </td>
                    <td className="text-right py-2 px-2 font-mono font-bold">
                      {exactBytes(row.total)}
                    </td>
                    <td className="text-right py-2 pl-2 font-bold">
                      {row.saving === null ? 'baseline' : `${row.saving}%`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="type-small text-muted-foreground mt-2">
              Same scenario in every row: a leaf-plus-intermediate chain, the root already in the
              client&apos;s trust store. Traditional: 3 sigs (7,260 B: leaf cert, intermediate cert,
              CertificateVerify) + 2 keys (2,624 B) + 2 Signed Certificate Timestamps (SCTs, 238 B,
              the logs&apos; promises to publish the certificate) + metadata (400 B). Standalone:
              server key (1,312 B) + CertificateVerify (2,420 B) + 1 CA cosignature (2,420 B, the
              minimum) + 384 B proof + 200 B metadata. Landmark: server key + CertificateVerify +
              736 B proof + 200 B metadata; no cosignature because the client has the trusted
              subtree cached. The two proofs differ because they reach different subtrees: a
              standalone proof stops at a smaller cosigned subtree (~3,000 entries, 12 hashes), a
              landmark proof at an hourly landmark subtree (~5.4M entries, 23 hashes). The number of
              cosignatures is relying party policy; each extra one adds a signature. Chrome&apos;s
              root program requires at least two on a standalone certificate (the CA&apos;s and an
              independent mirroring cosigner&apos;s), which with ML-DSA-44 makes the standalone
              total 9,156 B, about 13% below the traditional chain rather than 36%.
            </p>
            <p className="text-xs text-muted-foreground mt-2">
              These totals use the Size Comparison workshop&apos;s authored component model, not
              measured DER certificates or a complete TLS handshake: raw public-key and signature
              sizes, 200 B metadata per certificate and 2 × 119 B SCTs in the traditional chain. KEM
              shares, other handshake messages, record and transport framing, and out-of-band
              landmark synchronization are outside the denominator. The ECDSA counterexample uses a
              fixed 64 B signature input and 65 B public point:
              {exactBytes(ecdsaExample.traditionalTotal)} traditional versus{' '}
              {exactBytes(ecdsaExample.mtcTotal)} standalone ({ecdsaExample.reductionPercent}%
              smaller), but {exactBytes(ecdsaExample.mtcLandmarkTotal)} landmark (
              {-ecdsaExample.landmarkReductionPercent}% larger). TLS ECDSA signatures are DER
              encoded and can differ from that fixed input.
            </p>
            <EstimateNote
              className="mt-2"
              what="the authentication-component estimates in this table. Signature and key sizes are FIPS 204's; the proof sizes (384 B for about 3,000 entries, 736 B for about 5.4 million) come from the draft; the SCT and metadata sizes and the totals are this module's own model."
            />
          </div>

          <div className="bg-warning/5 rounded-lg p-3 border border-warning/20 text-xs text-muted-foreground">
            <strong className="text-warning">Tradeoff:</strong> Landmark-relative certificates
            require relying parties to pre-sync landmark subtrees regularly (the MTC draft&apos;s
            example allocates one landmark an hour). A client that has not synced the landmark a
            certificate needs cannot use the landmark-relative form; the server must fall back to
            its standalone certificate. That suits always-online clients (browsers, mobile) far
            better than air-gapped or intermittently connected devices.
          </div>
        </div>
        <SectionQuestions section="landmark-certs" items={SECTION_QUESTIONS} />
      </section>

      {/* Section 5: IETF Standardization */}
      <section data-section-id="ietf-status" className="glass-panel p-6 scroll-mt-20">
        <h2 className="type-section-title flex items-center gap-2 mb-3">
          <Globe size={20} /> IETF Standardization Status
        </h2>
        <p className="text-foreground/80 leading-relaxed mb-3">
          Merkle Tree Certificates originated as <em>draft-davidben-tls-merkle-tree-certs</em> and
          have since been adopted by the IETF PLANTS working group as{' '}
          <a
            className="text-primary underline"
            href="https://datatracker.ietf.org/doc/html/draft-ietf-plants-merkle-tree-certs-09"
            target="_blank"
            rel="noreferrer"
          >
            <em>draft-ietf-plants-merkle-tree-certs-09</em>
          </a>{' '}
          (2 December 2026). This active working-group Internet-Draft is intended for the Standards
          Track, but it is not a published RFC. Version 09 is a cleanup: it fixes the ASN.1 module,
          addresses IANA feedback and moves the landmark publishing format to a separate C2SP
          specification for tiled transparency logs. The draft has five authors across Google,
          Apple, Cloudflare, and Geomys. <TagChip>Draft — not yet an RFC</TagChip>{' '}
          <Link
            to="/library?ref=draft-ietf-plants-merkle-tree-certs"
            className="text-xs font-medium text-primary underline"
          >
            View in Library
          </Link>
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="bg-muted/50 rounded-lg p-3 border border-border">
            <div className="text-sm font-bold text-primary mb-1">Timeline</div>
            <ul className="text-xs text-muted-foreground space-y-1">
              <li>
                &bull; 28 October 2025: Cloudflare and Chrome start an MTC experiment, every MTC
                connection backed by an ordinary X.509 certificate
              </li>
              <li>
                &bull; 22 January 2026: <code>draft-davidben-tls-merkle-tree-certs-10</code>; 18
                February 2026: adopted by the IETF PLANTS WG as{' '}
                <code>draft-ietf-plants-merkle-tree-certs-00</code>
              </li>
              <li>
                &bull; 27 February 2026: Chrome publishes its three-phase MTC plan and an MTC-only
                quantum-resistant root store
              </li>
              <li>&bull; 3 June 2026: Let&apos;s Encrypt commits to MTCs</li>
              <li>
                &bull; August 2026: the experiment winds down. Cloudflare reports landmark MTCs 9%
                faster at median than a classical chain, mostly from leaving out the intermediate.
                The test used classical signatures, not post-quantum ones
              </li>
              <li>
                &bull; 29 September 2026: Cloudflare announces its own CA with MTC issuance,
                targeting early 2027
              </li>
              <li>
                &bull; 28 October 2026: Chrome root program policy version 0.4.0, a release
                candidate for 1.0.0
              </li>
              <li>
                &bull; 2 December 2026: <code>draft-ietf-plants-merkle-tree-certs-09</code>, the
                latest version checked
              </li>
              <li>
                &bull; 3 December 2026: Let&apos;s Encrypt says it is accelerating, aiming for
                general availability in early February 2027
              </li>
              <li>
                &bull; 3 December 2026: Mozilla says MTCs are the right path for post-quantum web
                authentication and accelerates its timeline
              </li>
              <li>
                &bull; 3 December 2026: Google Trust Services plans an MTC test endpoint for January
                2027
              </li>
              <li>
                &bull; 4 December 2026: Microsoft says Edge is working towards MTC support in early
                2027
              </li>
              <li>
                &bull; 4 December 2026: Chrome Quantum-resistant Root Program policy version 1.0.0.
                Chrome says it is accelerating MTC deployment and may phase in some requirements,
                with compensating controls meanwhile
              </li>
              <li className="text-warning font-medium pt-1">
                &bull; Status: Active IETF PLANTS working-group draft, intended Standards Track; not
                yet a published RFC. Follow implementation and deployment guidance from the relevant
                vendors and root programs.
              </li>
            </ul>
          </div>
          <div className="bg-muted/50 rounded-lg p-3 border border-border">
            <div className="text-sm font-bold text-primary mb-1">Authors &amp; Analysis</div>
            <ul className="text-xs text-muted-foreground space-y-1">
              <li>&bull; David Benjamin (Google) + Devon O&apos;Brien (Apple)</li>
              <li>&bull; Bas Westerbaan + Luke Valenta (Cloudflare)</li>
              <li>&bull; Filippo Valsorda (Geomys)</li>
              <li>
                &bull;{' '}
                <a
                  className="text-primary underline"
                  href="https://www.cs.ru.nl/masters-theses/2025/M_Pohl___Implementation_and_Analysis_of_Merkle_Tree_Certificates_for_Post-Quantum_Secure_Authentication_in_TLS.pdf"
                  target="_blank"
                  rel="noreferrer"
                >
                  M. Pohl, Radboud University master&apos;s thesis (2025)
                </a>
                : an independent implementation and analysis
              </li>
            </ul>
          </div>
        </div>
        <SectionQuestions section="ietf-status" items={SECTION_QUESTIONS} />
      </section>

      {/* CTA */}
      <ReaderSection sectionId="end-of-module" kind="end" className="border-primary/20">
        <div className="text-center">
          <h3 className="type-block-title mb-2">Ready to Build?</h3>
          <p className="text-sm text-muted-foreground mb-4">
            Head to the Workshop to build a Merkle tree, generate inclusion proofs, and verify
            certificates hands-on.
          </p>
          <RoleButton
            emphasis="primary"
            onClick={onNavigateToWorkshop}
            className="flex items-center gap-2 px-6 py-3 mx-auto max-md:min-h-touch"
          >
            <TreePine size={16} /> Start the Workshop <ArrowRight size={16} />
          </RoleButton>
          <div className="flex flex-wrap items-center justify-center gap-4 mt-4 text-xs">
            <Link to="/playground/merkle-proof" className="text-primary hover:underline">
              Open Merkle Proof Playground
            </Link>
            <Link to="/learn/tls-basics" className="text-primary hover:underline">
              Review TLS 1.3 Basics &amp; Handshake Scaling
            </Link>
          </div>
        </div>
      </ReaderSection>
      <ReadingCompleteButton />
    </div>
  )
}
