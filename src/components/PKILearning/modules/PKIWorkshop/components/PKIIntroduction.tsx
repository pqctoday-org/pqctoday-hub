// SPDX-License-Identifier: AGPL-3.0-only
import { SectionQuestions } from '@/components/PKILearning/common/SectionQuestions'
import React from 'react'
import { Link } from 'react-router'
import {
  Shield,
  RefreshCw,
  FileText,
  PenTool,
  Key,
  ArrowRight,
  GitBranch,
  TreePine,
} from 'lucide-react'
import { InlineTooltip } from '@/components/ui/InlineTooltip'
import { PKICertificateLifecycleDiagram } from './PKICertificateLifecycleDiagram'
import { MtcChainByteBudgetVisual } from './MtcChainByteBudgetVisual'
import { ReadingCompleteButton } from '@/components/PKILearning/ReadingCompleteButton'
import { RecordDecisionLink } from '@/components/PKILearning/RecordDecisionLink'
import { RoleButton, roleButtonClass } from '@/components/grammar'
import { useSectionAnchors } from '@/components/PKILearning/common/LearnSection'

interface PKIIntroductionProps {
  onNavigateToWorkshop: (step?: number) => void
}

export const PKIIntroduction: React.FC<PKIIntroductionProps> = ({ onNavigateToWorkshop }) => {
  useSectionAnchors()
  return (
    <div className="space-y-6 w-full">
      {/* Section 1: What is PKI? */}
      <section className="glass-panel p-6" data-section-id="fundamentals">
        <h2 className="type-section-title flex items-center gap-2 mb-3">
          <Shield size={20} /> What is PKI?
        </h2>
        <p className="text-foreground/80 leading-relaxed">
          <InlineTooltip term="Public Key Infrastructure">Public Key Infrastructure</InlineTooltip>{' '}
          (PKI) is a framework of policies, hardware, software, and procedures for creating,
          managing, distributing, and revoking digital certificates. Defined by ITU-T{' '}
          <InlineTooltip term="X.509">X.509</InlineTooltip> and profiled for the internet in RFC
          5280, PKI enables entities to establish trust through a hierarchy of{' '}
          <InlineTooltip term="Certificate Authority">Certificate Authorities</InlineTooltip> (CAs)
          that vouch for the binding between a public key and an identity.
        </p>
        <SectionQuestions section="fundamentals" />
      </section>

      {/* Section 1b: CA hierarchies and trust models */}
      <section className="glass-panel p-6" data-section-id="ca-hierarchy">
        <h2 className="type-section-title flex items-center gap-2 mb-3">
          <GitBranch size={20} /> CA Hierarchies
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 divide-y sm:divide-y-0 sm:divide-x divide-border">
          <div className="py-3 first:pt-0 sm:py-0 sm:px-3 sm:first:pl-0">
            <div className="type-block-title text-primary mb-1">Components</div>
            <ul className="text-xs text-muted-foreground space-y-1">
              <li>Certificate Authorities (CAs)</li>
              <li>Registration Authorities (RAs)</li>
              <li>End Entities (subscribers)</li>
            </ul>
          </div>
          <div className="py-3 last:pb-0 sm:py-0 sm:px-3 sm:last:pr-0">
            <div className="type-block-title text-success mb-1">Trust Models</div>
            <ul className="text-xs text-muted-foreground space-y-1">
              <li>
                Hierarchical (a root CA signs intermediate CAs, which sign end entity certificates)
              </li>
              <li>Bridge CA (cross-certification)</li>
              <li>Web of Trust (PGP model)</li>
            </ul>
          </div>
          <div className="py-3 last:pb-0 sm:py-0 sm:px-3 sm:last:pr-0">
            <div className="type-block-title text-warning mb-1">Standards</div>
            <ul className="text-xs text-muted-foreground space-y-1">
              <li>X.509v3 certificates (RFC 5280)</li>
              <li>
                PKCS#10 <InlineTooltip term="Certificate Signing Request">CSR</InlineTooltip> format
                (RFC 2986)
              </li>
              <li>
                Certificate Management Protocol (CMP) enrollment (RFC 9810, obsoletes RFC 4210)
              </li>
            </ul>
          </div>
        </div>
        <SectionQuestions section="ca-hierarchy" />
      </section>

      {/* Section 2: Certificate Lifecycle */}
      <section className="glass-panel p-6" data-section-id="lifecycle">
        <h2 className="type-section-title flex items-center gap-2 mb-3">
          <RefreshCw size={20} /> The Certificate Lifecycle
        </h2>
        <p className="text-foreground/80 leading-relaxed mb-4">
          Every X.509 certificate follows a defined lifecycle from key generation through
          revocation. RFC 5280 Section 3 presents an architectural model, while RFC 6960 (the Online
          Certificate Status Protocol, <InlineTooltip term="OCSP">OCSP</InlineTooltip>) and RFC 5280
          Section 5 (certificate revocation lists,{' '}
          <InlineTooltip term="Certificate Revocation List">CRL</InlineTooltip>s) define the
          revocation checking mechanisms that relying parties use to verify certificate validity
          (CRLs are published periodically; OCSP answers on demand).
        </p>
        <PKICertificateLifecycleDiagram />
        <SectionQuestions section="lifecycle" />
      </section>

      {/* Section 3: X.509 Certificate Structure */}
      <section className="glass-panel p-6" data-section-id="cert-structure">
        <h2 className="type-section-title flex items-center gap-2 mb-3">
          <FileText size={20} /> X.509 Certificate Structure
        </h2>
        <p className="text-foreground/80 leading-relaxed mb-3">
          An X.509v3 certificate (RFC 5280 Section 4.1) contains three main parts: the
          TBSCertificate (to-be-signed data), the signature algorithm identifier, and the digital
          signature value. The TBSCertificate holds all the fields that get signed by the CA:
        </p>
        <div className="bg-muted/50 rounded-lg p-4 border border-border font-mono text-sm space-y-2">
          <div>
            <span className="text-primary font-bold">Version</span>
            <span className="text-muted-foreground ml-3 text-xs">
              v3 (0x2) — required for extensions
            </span>
          </div>
          <div>
            <span className="text-primary font-bold">Serial Number</span>
            <span className="text-muted-foreground ml-3 text-xs">
              Unique per CA — MUST be positive integer (RFC 5280 Section 4.1.2.2)
            </span>
          </div>
          <div>
            <span className="text-primary font-bold">Signature Algorithm</span>
            <span className="text-muted-foreground ml-3 text-xs">
              sha256WithRSAEncryption, id-ml-dsa-65, id-slh-dsa-sha2-128s, etc.
            </span>
          </div>
          <div>
            <span className="text-primary font-bold">Issuer</span>
            <span className="text-muted-foreground ml-3 text-xs">CA distinguished name (DN)</span>
          </div>
          <div>
            <span className="text-primary font-bold">Validity</span>
            <span className="text-muted-foreground ml-3 text-xs">
              Not Before / Not After — defines certificate lifetime
            </span>
          </div>
          <div>
            <span className="text-primary font-bold">Subject</span>
            <span className="text-muted-foreground ml-3 text-xs">
              DN of the certificate holder, an end entity or a CA (CN, O, C, etc.)
            </span>
          </div>
          <div>
            <span className="text-primary font-bold">Subject Public Key Info</span>
            <span className="text-muted-foreground ml-3 text-xs">
              Algorithm OID + public key bits
            </span>
          </div>
          <div>
            <span className="text-primary font-bold">Extensions</span>
            <span className="text-muted-foreground ml-3 text-xs">
              Key Usage, Basic Constraints, Subject Alternative Name (SAN), Certificate Revocation
              List (CRL) Distribution Points (RFC 5280 Section 4.2)
            </span>
          </div>
        </div>
        <SectionQuestions section="cert-structure" />
      </section>

      {/* Section 4: Digital Signatures in PKI */}
      <section data-section-id="digital-signatures-in-pki" className="glass-panel p-6 scroll-mt-20">
        <h2 className="type-section-title flex items-center gap-2 mb-3">
          <PenTool size={20} /> Digital Signatures in PKI
        </h2>
        <p className="text-foreground/80 leading-relaxed mb-3">
          Certificate issuance and verification rely on{' '}
          <InlineTooltip term="Digital Signature">digital signatures</InlineTooltip> as defined in
          RFC 5280 Section 4.1.1.3. The CA signs the TBSCertificate using its private key, and any
          relying party can verify the signature using the CA&apos;s public key, taken from the
          CA&apos;s certificate, which in turn chains to a trust anchor the relying party already
          holds.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="bg-primary/5 rounded-lg p-3 border border-primary/20">
            <div className="type-block-title text-primary mb-2">Signing (CA)</div>
            <ol className="text-xs text-muted-foreground space-y-1 list-decimal list-inside">
              <li>Construct DER-encoded TBSCertificate (subject, key, extensions)</li>
              <li>
                Classical RSA / ECDSA: pre-hash TBSCertificate externally (SHA-256, SHA-384 or
                SHA-512) and sign the digest; pure ML-DSA, SLH-DSA, and EdDSA: pass the raw
                TBSCertificate bytes directly into the primitive, which hashes internally (RFC 9881,
                RFC 9909, RFC 8410)
              </li>
              <li>Sign with the CA private key</li>
              <li>Append signature algorithm OID + BIT STRING signature value</li>
            </ol>
          </div>
          <div className="bg-success/5 rounded-lg p-3 border border-success/20">
            <div className="type-block-title text-success mb-2">Verification (Relying Party)</div>
            <ol className="text-xs text-muted-foreground space-y-1 list-decimal list-inside">
              <li>Extract signature algorithm OID and signature value</li>
              <li>
                Take the DER-encoded TBSCertificate bytes exactly as received (pre-hash externally
                only for classical digest-based OIDs; pass full TBSCertificate to pure ML-DSA /
                SLH-DSA / EdDSA verifiers)
              </li>
              <li>Verify signature against the issuer CA public key</li>
              <li>Check validity period, extensions, and revocation status</li>
            </ol>
          </div>
        </div>
        <SectionQuestions section="digital-signatures-in-pki" />
      </section>

      {/* Section 5: Classical vs PQC Algorithms */}
      <section
        data-section-id="classical-vs-pqc-algorithms"
        className="glass-panel p-6 scroll-mt-20"
      >
        <h2 className="type-section-title flex items-center gap-2 mb-3">
          <Key size={20} /> Classical vs PQC Algorithms in PKI
        </h2>
        <p className="text-foreground/80 leading-relaxed mb-3">
          Traditional PKI relies on <InlineTooltip term="RSA">RSA</InlineTooltip> and{' '}
          <InlineTooltip term="ECDSA">ECDSA</InlineTooltip> signatures, both vulnerable to{' '}
          <InlineTooltip term="Shor's Algorithm">Shor&apos;s algorithm</InlineTooltip> on a
          cryptographically relevant quantum computer. NIST has standardized post-quantum
          replacements: <InlineTooltip term="ML-DSA">ML-DSA</InlineTooltip> (FIPS 204) for{' '}
          <InlineTooltip term="Lattice-Based Cryptography">lattice-based</InlineTooltip> signatures
          and <InlineTooltip term="SLH-DSA">SLH-DSA</InlineTooltip> (FIPS 205) for stateless
          hash-based signatures.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="bg-primary/5 rounded-lg p-3 border border-primary/20">
            <div className="type-block-title text-primary mb-1">Classical (RSA / ECDSA)</div>
            <p className="text-xs text-muted-foreground">
              Proven, widely deployed. Small signatures and keys: an RSA-2048 signature is 256 B; an
              ECDSA P-256 signature is 70–72 B (ASN.1 DER in X.509 and TLS, versus 64 B raw r || s
              in JWS) with a 65 B uncompressed public key (SEC1; 64 B raw X || Y, 91 B SPKI).
              Vulnerable to quantum computers running Shor&apos;s algorithm.
            </p>
          </div>
          <div className="bg-success/5 rounded-lg p-3 border border-success/20">
            <div className="type-block-title text-success mb-1">PQC (ML-DSA / SLH-DSA)</div>
            <p className="text-xs text-muted-foreground">
              Quantum-resistant. ML-DSA-65: 3,309 B signature and 1,952 B public key (FIPS 204 Table
              2). SLH-DSA-SHA2-128s: 7,856 B signature and 32 B public key (FIPS 205 Table 2). The
              rows are not at equal security levels, so compare the signature and the public key
              together: for both algorithms that total is larger than the classical total, even
              though the SLH-DSA public key is only 32 B.
            </p>
          </div>
          <div className="bg-warning/5 rounded-lg p-3 border border-warning/20">
            <div className="type-block-title text-warning mb-1">
              Hybrid / <InlineTooltip term="Composite Certificate">Composite</InlineTooltip>
            </div>
            <p className="text-xs text-muted-foreground">
              A composite certificate puts classical + PQC keys and signatures under one composite
              OID. Only relying parties that understand that OID can validate it, so it is not
              backward compatible.
            </p>
          </div>
        </div>
        <SectionQuestions section="classical-vs-pqc-algorithms" />
      </section>

      {/* Section 6: PQC Migration for PKI */}
      <section className="glass-panel p-6" data-section-id="pqc-pki">
        <h2 className="type-section-title flex items-center gap-2 mb-3">
          <Shield size={20} /> PQC Migration for PKI
        </h2>
        <p className="text-foreground/80 leading-relaxed mb-3">
          Root CA certificates can have lifetimes of 20+ years. While data encryption is vulnerable
          to &quot;
          <InlineTooltip term="Harvest Now, Decrypt Later">
            harvest now, decrypt later
          </InlineTooltip>
          &quot; attacks, long-lived CAs are vulnerable to &quot;forge later&quot; attacks, where a
          cryptographically relevant quantum computer could forge signatures and issue rogue
          certificates. <InlineTooltip term="NIST IR 8547">NIST IR 8547</InlineTooltip> recommends
          beginning the transition to post-quantum algorithms immediately.{' '}
          <InlineTooltip term="CNSA 2.0">CNSA 2.0</InlineTooltip> (NSA) sets requirements for
          national security systems only. In NSA&apos;s FAQ (version 2.2, October 2026), CNSA 2.0
          algorithms are required in new acquisitions from 1 January 2027, equipment and services
          that cannot support them are phased out by 31 December 2030 absent an exception, and the
          algorithms are mandated by 31 December 2031 unless otherwise noted. NSA&apos;s earlier
          2022 advisory anticipated a later 2033 date for niche equipment such as large PKI systems,
          so check NSA&apos;s current text for the class of system you run.
        </p>
        <p className="text-foreground/80 leading-relaxed mb-4">
          Key migration challenges include certificate size growth (ML-DSA-87 public keys are ~2,592
          B), constrained device support, and maintaining cross-signed trust chains during the
          transition period. NIST IR 8547 says NIST will deprecate quantum-vulnerable public-key
          cryptography after 2030 and disallow it after 2035. On 3 December 2026 NIST said it will
          soon release a revised, more aggressive deprecation timeline. NIST SP 800-131A Rev 3
          (Initial Public Draft) proposes algorithm deprecation timelines.
        </p>
        <RoleButton emphasis="primary" onClick={() => onNavigateToWorkshop()}>
          Try It in the Workshop <ArrowRight size={16} />
        </RoleButton>
        <SectionQuestions section="pqc-pki" />
      </section>

      {/* Section 7: Merkle Tree Certificates */}
      <section data-section-id="merkle-tree-certificates" className="glass-panel p-6 scroll-mt-20">
        <h2 className="type-section-title flex items-center gap-2 mb-3">
          <TreePine size={20} /> Merkle Tree Certificates: Solving PQC Certificate Bloat
        </h2>
        <p className="text-foreground/80 leading-relaxed mb-3">
          Post-quantum signatures are dramatically larger than their classical counterparts:{' '}
          <InlineTooltip term="ML-DSA">ML-DSA-44</InlineTooltip> signatures are{' '}
          <strong>2,420 B</strong> compared to <strong>70–72 B</strong> (ASN.1 DER) for ECDSA P-256
          &mdash; a <strong>~34&times;</strong> increase. A TLS server using ML-DSA-44 throughout
          sends its leaf and one intermediate certificate (two public keys and two certificate
          signatures) and signs the handshake once more in CertificateVerify. That is{' '}
          <strong>9,884 B (~9.9 KB)</strong> of keys and signatures in every full handshake, which
          can break constrained clients and degrade performance. The figure grows with the algorithm
          and the chain length: the same chain needs 13,831 B with ML-DSA-65 and 19,065 B with
          ML-DSA-87.
        </p>
        <p className="text-foreground/80 leading-relaxed mb-4">
          <strong>Merkle Tree Certificates (MTCs)</strong>, specified in{' '}
          <a
            href="https://datatracker.ietf.org/doc/draft-ietf-plants-merkle-tree-certs/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary underline"
          >
            <em>draft-ietf-plants-merkle-tree-certs</em>
          </a>{' '}
          in the IETF PLANTS working group (it replaced{' '}
          <em>draft-davidben-tls-merkle-tree-certs</em>; latest version -09; still an
          Internet-Draft, not yet proposed for publication), offer an elegant solution: instead of
          signing each certificate individually, a Merkle Tree CA (MTCA) batches thousands of
          certificates as leaves in a <InlineTooltip term="Merkle Tree">Merkle tree</InlineTooltip>,
          signs only the root hash, and distributes compact <strong>inclusion proofs</strong> (short
          sequences of hashes, 384&ndash;736 B in the draft&apos;s estimates) that let any relying
          party verify a certificate belongs to the signed batch. In landmark mode, the certificate
          carries no signatures at all: an inclusion proof to a landmark subtree, which the client
          already trusts through predistributed log information, takes their place. It is an
          optional size optimization that only works with an up-to-date client.
        </p>

        <div className="mb-4">
          <MtcChainByteBudgetVisual />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
          <div className="bg-destructive/5 rounded-lg p-3 border border-destructive/20">
            <div className="type-block-title text-status-error mb-1">Traditional PQC Chain</div>
            <ul className="text-xs text-muted-foreground space-y-1">
              <li>
                3 ML-DSA-44 signatures (intermediate cert, leaf cert, CertificateVerify) — 3 × 2,420
                B = 7,260 B
              </li>
              <li>2 public keys (leaf, intermediate) — 2 × 1,312 B = 2,624 B</li>
              <li className="font-bold text-foreground">
                Total: 7,260 B + 2,624 B = 9,884 B (~9.9 KB) per handshake
              </li>
            </ul>
          </div>
          <div className="bg-success/5 rounded-lg p-3 border border-success/20">
            <div className="type-block-title text-success mb-1">MTC Approach</div>
            <ul className="text-xs text-muted-foreground space-y-1">
              <li>
                Leaf public key: <strong>1,312 B</strong>
              </li>
              <li>
                CertificateVerify signature: <strong>2,420 B</strong>
              </li>
              <li>
                Landmark inclusion proof: <strong>736 B</strong>
              </li>
              <li className="font-bold text-foreground">Total: 4,468 B (~4.5 KB) per handshake</li>
            </ul>
          </div>
        </div>

        <p className="type-small text-muted-foreground italic mb-4">
          Assumptions: ML-DSA-44 everywhere (FIPS 204: 1,312 B public key, 2,420 B signature); the
          server sends a leaf and one intermediate, not the root, whose key is already in the
          client&apos;s trust store; no Certificate Transparency SCTs; certificate names, extensions
          and other encoding overhead are not counted. A standalone MTC (no pre-synced landmark)
          also carries CA and cosigner signatures. The MTC Size Analysis tool uses the same
          handshake model (root not sent, CertificateVerify counted) and also adds SCTs and
          certificate metadata, so its totals are larger.
        </p>

        <div className="mb-4">
          <div className="flex items-start gap-2">
            <GitBranch size={16} className="text-primary mt-0.5 shrink-0" />
            <p className="text-xs text-muted-foreground">
              <strong className="text-foreground">Tradeoff:</strong> MTC clients that want smaller
              landmark-relative certificates may periodically fetch trusted-subtree updates (similar
              to CRLite). This trades per-handshake size for background data synchronization &mdash;
              a favorable tradeoff for high-traffic servers and for clients that can stay up to
              date.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <RoleButton emphasis="primary" onClick={() => onNavigateToWorkshop(5)}>
            Try MTC Comparison in Workshop <ArrowRight size={16} />
          </RoleButton>
          <Link to="/learn/merkle-tree-certs" className={roleButtonClass('secondary')}>
            <TreePine size={14} /> Full MTC Workshop Module
          </Link>
        </div>
        <SectionQuestions section="merkle-tree-certificates" />
      </section>

      <RecordDecisionLink topic="pki-design" />
      <ReadingCompleteButton />
    </div>
  )
}
