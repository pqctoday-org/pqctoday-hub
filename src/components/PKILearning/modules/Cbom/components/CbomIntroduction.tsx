// SPDX-License-Identifier: AGPL-3.0-only
import { SectionQuestions } from '@/components/PKILearning/common/SectionQuestions'
import type { FC } from 'react'
import { useSectionAnchors } from '@/components/PKILearning/common/LearnSection'
import { Link } from 'react-router'
import {
  BookOpen,
  FileText,
  Search,
  Fingerprint,
  Languages,
  ShieldCheck,
  Database,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { GhostCryptoDiscoveryMap } from './GhostCryptoDiscoveryMap'

interface Props {
  onNavigateToWorkshop?: (step?: number) => void
}

/** ● = grounded in a primary standard · ◆ = practitioner / framework view */
const Badge: FC<{ kind: 'std' | 'view' }> = ({ kind }) => (
  <span
    className={`inline-block type-small font-semibold px-1.5 py-0.5 rounded mr-1 align-middle ${
      kind === 'std'
        ? 'bg-status-success/15 text-status-success'
        : 'bg-status-info/15 text-status-info'
    }`}
  >
    {kind === 'std' ? '● standard' : '◆ practitioner'}
  </span>
)

const Section: FC<{
  id: string
  icon: typeof BookOpen
  title: string
  children: React.ReactNode
}> = ({ id, icon: Icon, title, children }) => (
  <section id={id} className="glass-panel p-5 scroll-mt-24">
    <div className="flex items-center gap-2 mb-3">
      <Icon size={18} className="text-primary" />
      <h2 className="type-section-title">{title}</h2>
    </div>
    <div className="space-y-3 text-sm text-foreground/90 leading-relaxed">{children}</div>
    <SectionQuestions section={id} />
  </section>
)

const SECTIONS = [
  { id: 'cbom-why', label: 'Why a CBOM' },
  { id: 'cbom-formats', label: 'Formats' },
  { id: 'cbom-discovery', label: 'Discovery' },
  { id: 'cbom-estate', label: 'Estate fields' },
  { id: 'cbom-context', label: 'Key identity' },
  { id: 'cbom-codify', label: 'Codification' },
  { id: 'cbom-verify', label: 'Verify' },
]

export const CbomIntroduction: FC<Props> = ({ onNavigateToWorkshop }) => {
  useSectionAnchors()
  return (
    <div className="space-y-5">
      <div className="glass-panel p-4 flex flex-wrap gap-2">
        <span className="text-xs text-muted-foreground self-center mr-1">In this module:</span>
        {SECTIONS.map((s) => (
          <a
            key={s.id}
            href={`#${s.id}`}
            className="text-xs px-2 py-1 rounded border border-border text-muted-foreground hover:border-primary/50 hover:text-primary transition-colors"
          >
            {s.label}
          </a>
        ))}
      </div>

      <Section id="cbom-why" icon={BookOpen} title="Why a CBOM, and where Phase 2 sits">
        <p>
          <Badge kind="std" />A <strong>Cryptography Bill of Materials (CBOM)</strong> is a
          machine-readable inventory of every cryptographic asset — algorithms, keys, certificates,
          protocols and their configurations — and how they relate to software components. It{' '}
          <em>extends the Software Bill of Materials (SBOM)</em>: the SBOM lists your software, the
          CBOM lists the cryptography inside it.
        </p>
        <p>
          In the migration lifecycle it is <strong>Phase 2</strong>: discovery (Phase 1) feeds the
          CBOM, and risk scoring (Phase 3) consumes it. A bare list of algorithms isn&apos;t enough
          — the value is a CBOM you can query and rank.
        </p>
        <p>
          <Badge kind="view" />
          Start with our <strong>six-field starter record</strong> — six fields per instance so
          teams can locate and rank exposure without stalling on a complete catalogue:{' '}
          <strong>where it is used</strong> (System / Asset ID),{' '}
          <strong>fully qualified algorithm and key size</strong>,{' '}
          <strong>what data and confidentiality lifetime it protects</strong> (needed to rank
          harvest-now-decrypt-later urgency), <strong>accountable owner</strong>,{' '}
          <strong>endpoint control posture</strong> (whether you control both endpoints, one, or
          neither), and <strong>vendor dependency</strong>. Regulators are converging on the same
          expectation: the EU&apos;s NIS Cooperation Group roadmap (v1.1, 11 Jun 2025) sets an
          end-2026 milestone for Member States whose first steps include mature cryptographic asset
          management, saying they &ldquo;should promote and support that useful cryptographic
          inventories are being created and maintained&rdquo; and naming CBOM as a recommended
          format. It is guidance to Member States rather than a direct obligation on you. In the US,{' '}
          <strong>Executive Order 14412</strong> (22 Jun 2026) directs CISA, with NIST, to publish
          guidance on the <strong>minimum elements of a CBOM</strong> within 270 days, by 19 March
          2027, and <strong>OMB M-26-15</strong> (24 Jun 2026) says federal civilian agencies&apos;
          inventory data should populate a central CBOM. The order&apos;s own migration deadlines
          for high-value and high-impact federal systems are 31 December 2030 for key establishment
          and 31 December 2031 for digital signatures.
        </p>
      </Section>

      <Section id="cbom-formats" icon={FileText} title="Formats & governance: CycloneDX vs SPDX">
        <p>
          <Badge kind="std" />
          Two widely used BOM specifications have different stewards and CBOM coverage:{' '}
          <strong>CycloneDX</strong> (OWASP; <strong>ECMA-424</strong>, 2nd edition, current spec
          v1.7) and <strong>SPDX</strong> (Linux Foundation; <strong>ISO/IEC 5962:2026</strong> for
          v3.0, which replaced ISO/IEC 5962:2021 for v2.2.1; released v3.0.1).
        </p>
        <p>
          For a native, interoperable CBOM today, CycloneDX is the more complete released
          specification: version 1.7 defines cryptographic assets and a{' '}
          <strong>Cryptography Registry</strong> for consistent algorithm identifiers. Released SPDX
          3.0.1 has no comparable dedicated cryptographic-asset model. SPDX 3.1 work is still a
          release candidate, and the SPDX Cryptographic Algorithms List is a separate community list
          rather than a released CBOM schema. Treat SPDX cryptographic inventory support as
          evolving; check the target specification and tool support before choosing it.
        </p>
        <p>
          <Badge kind="std" />
          The <strong>PKI Consortium CBOM-Profiles Working Group</strong> (launched 8 Jun 2026) is
          building a neutral methodology so a CBOM profile maps onto <em>both</em> formats.
        </p>
      </Section>

      <Section id="cbom-discovery" icon={Search} title="Find all the crypto: layered discovery">
        <p>
          <Badge kind="view" />
          <strong>&ldquo;Ghost&rdquo; crypto</strong> is every cryptographic use that isn&apos;t in
          any inventory — shadow-IT services, forgotten-but-live certs, hardcoded algorithms,
          embedded/OT crypto, default library crypto. A CBOM built only from <em>known</em> systems
          is falsely reassuring. <strong>You can&apos;t migrate what you can&apos;t find.</strong>
        </p>
        <p>
          <Badge kind="view" />
          <strong>Reuse before you deploy.</strong> A new agent rollout is usually the real blocker.
          Pull from tools you already run as discovery <em>sources</em> — Qualys / Tenable / Rapid7
          and on-host agents (which surface TLS endpoints, ciphers and certs), Next-Gen Trust
          Security (formerly Venafi, then CyberArk Certificate Manager) / Keyfactor / DigiCert for
          certificates — and scan net-new only where you are blind.
        </p>
        <p>
          <Badge kind="std" />
          No single method finds it all — layer five: <strong>source code</strong>{' '}
          (sonar-cryptography / CBOMkit, IBM Quantum Safe Explorer),{' '}
          <strong>binary / container</strong> (CBOMkit-theia finds certificates, keys, secrets and
          TLS settings in files and container images; a statically linked or vendored library that
          an SBOM misses needs a separate binary-analysis tool), <strong>network / traffic</strong>{' '}
          (passive handshake capture + active scanning — note that in TLS 1.3 the server certificate
          and CertificateVerify are encrypted, so passive capture reveals key-exchange groups such
          as X25519MLKEM768 while certificates require active handshakes or certificate-manager
          data), <strong>infrastructure / runtime</strong> (HSM/KMS, certificate lifecycle
          management (CLM) tools, Certificate Transparency (CT) logs for public domains), and{' '}
          <strong>cloud</strong> (KMS/cert APIs + cloud security posture management (CSPM) — no host
          to scan, provider-managed crypto, shared responsibility). Coverage = the union.
        </p>
        <div className="pt-2">
          <GhostCryptoDiscoveryMap />
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => onNavigateToWorkshop?.(0)}
          className="border-primary text-primary hover:bg-primary/10"
        >
          Try the Source Coverage Mapper →
        </Button>
      </Section>

      <Section
        id="cbom-estate"
        icon={Database}
        title="Estate mapping — what to record per instance"
      >
        <p>
          <Badge kind="view" />
          Applied Quantum PQC Migration Framework v3.0 (Activity 1.3) lists{' '}
          <strong>13 fields</strong> to record for each cryptographic instance. Recording them
          consistently is what turns a raw discovery export into a queryable, risk-rankable backlog
          that Phase 3 can score and Phase 4 can sequence.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {[
            {
              f: 'System / Asset ID',
              d: 'Linked to your CMDB — the anchor that ties the crypto instance to an owned, managed asset.',
            },
            {
              f: 'Cryptographic Function',
              d: 'Key exchange, signing, encryption at rest, MAC, hashing — what the crypto is doing.',
            },
            {
              f: 'Algorithm',
              d: 'Fully qualified: RSA-2048, ECDHE-P256, AES-256-GCM. Avoid shorthand (e.g. "RSA") — the key size determines vulnerability.',
            },
            {
              f: 'Key Size (bits)',
              d: 'Critical for quantum-vulnerability classification; a 1024-bit RSA key is more urgent than a 4096-bit one, but both are Shor-vulnerable.',
            },
            {
              f: 'Protocol',
              d: 'TLS 1.2 / 1.3, SSH 2.0, IPsec IKEv2, S/MIME — the transport context.',
            },
            {
              f: 'Library / Implementation',
              d: 'OpenSSL 3.5, BoringSSL, Java 21 JCA — the version determines upgrade path and CVE exposure.',
            },
            {
              f: 'Certificate Details',
              d: 'Issuer, validity period, chain depth. Long-lived roots (20-year) are a trust-now-forge-later (TNFL) risk; expiry gaps are a classical risk.',
            },
            {
              f: 'Key Lifetime',
              d: 'Ephemeral (per-session), short (1 year), long-lived (20-year root). Drives both harvest-now-decrypt-later (HNDL) and TNFL risk scoring.',
            },
            {
              f: 'Data Sensitivity',
              d: 'Confidential / Restricted / Public — feeds the HNDL urgency calculation in Phase 3.',
            },
            {
              f: 'Quantum Vulnerability',
              d: 'Shor-vulnerable (RSA, ECC, DH), Grover-weakened (symmetric, hashes), or neither. Write “unknown” when you can’t tell yet. Set by algorithm + key size.',
            },
            {
              f: 'Owner',
              d: 'The team or person accountable for migrating this instance. No owner = no migration action.',
            },
            {
              f: 'Vendor Dependency',
              d: 'Whether migration requires a vendor to ship a PQC-capable version. Flags Phase 7 vendor-orchestration work.',
            },
            {
              f: 'Control Posture',
              d: 'Full (control both endpoints), Partial (one endpoint only), or None (third-party managed). Determines migration feasibility.',
            },
          ].map((row, i) => (
            <div key={i} className="bg-muted/50 rounded-lg p-2.5 border border-border">
              <div className="type-small font-bold text-primary mb-0.5">{row.f}</div>
              <p className="type-small text-muted-foreground leading-relaxed">{row.d}</p>
            </div>
          ))}
        </div>
        <p className="text-xs text-muted-foreground">
          <strong>Our six-field starter record:</strong> if full 13-field capture is too slow, start
          with System / Asset ID + Algorithm and Key Size + Data Sensitivity and Key Lifetime +
          Owner + Control Posture + Vendor Dependency. Those six fields locate the system, support
          both classical and harvest-now-decrypt-later ranking, and identify who can execute the
          migration.
        </p>
        <p className="text-xs text-muted-foreground">
          To start your own inventory from a list of software, libraries and HSMs, use the{' '}
          <Link to="/business/tools/crypto-cbom-builder" className="text-primary hover:underline">
            Crypto BOM (CBOM) Builder
          </Link>{' '}
          tool in the Business Center. It does not have fields for owner, data lifetime or control
          posture, so keep those beside it.{' '}
        </p>{' '}
      </Section>

      <Section
        id="cbom-context"
        icon={Fingerprint}
        title="Key identity, provenance & where it's managed"
      >
        <p>
          <Badge kind="view" />
          Discovery finds <em>artifacts</em>; risk needs <em>context</em>. Attach to each key what
          it protects (+ confidentiality horizon, meaning how long the data must stay secret = the
          harvest-now-decrypt-later (HNDL) input), its purpose (what the key is used for, and how
          sensitive the data is), location, owner, vendor-dependency, and active-vs-dormant. That
          enrichment turns an inventory into a risk-rankable backlog.
        </p>
        <p>
          <Badge kind="std" />
          <strong>Two kinds of identifier.</strong> <em>Assigned</em> ids are local and don&apos;t
          correlate (PKCS#11 <code>CKA_ID</code>, KMIP Unique Identifier, KMS key-id, JWK{' '}
          <code>kid</code>). <em>Content-derived</em> ids can correlate, but only when the scheme,
          hash and input encoding match. An X.509 SKI is commonly a SHA-1 hash of the
          subjectPublicKey bit string (or a four-bit type field followed by the least significant 60
          bits of that hash), but RFC 5280 also allows other methods. A JWK Thumbprint (RFC 7638)
          hashes a canonical JSON form of the key&apos;s required members with a hash function the
          user chooses, so it is not a hash of the SubjectPublicKeyInfo (SPKI) structure. A KMIP
          Digest is computed over the key material in a stated key format type, not necessarily over
          the DER SubjectPublicKeyInfo. A KCV (PKCS#11 <code>CKA_CHECK_VALUE</code>) is a 3 B check
          value for a symmetric key, and PKCS#11 states that two different keys can have the same
          value: with only 24 bits, about 4,800 random keys already give a 50% chance of at least
          one collision.
        </p>
        <p>
          <Badge kind="view" />
          <strong>Similar names can carry different amounts of information.</strong>{' '}
          <code>CKM_ECDSA_SHA256</code> in PKCS#11 and the certificate signature OID{' '}
          <code>1.2.840.10045.4.3.2</code> (ecdsa-with-SHA256) identify ECDSA with SHA-256; neither
          identifier alone specifies the curve. Read the signing key&apos;s curve parameters
          separately: for example, PKCS#11 <code>CKA_EC_PARAMS</code> or the signing public
          key&apos;s named-curve parameters in SubjectPublicKeyInfo. For a certificate signature,
          this is the issuer&apos;s signing key, not necessarily the subject&apos;s key.
        </p>
        <p>
          In contrast, JOSE <code>ES256</code> specifies P-256 with SHA-256, and in TLS 1.3{' '}
          <code>0x0403</code> names <code>ecdsa_secp256r1_sha256</code>. Record the
          identifier&apos;s namespace and protocol version, algorithm, curve, hash and signature
          encoding before matching records. If the curve is missing, keep it unknown rather than
          assuming P-256. Matching algorithm parameters does not establish that two records refer to
          the same key.
        </p>
        <p className="text-xs text-muted-foreground">
          Sources:{' '}
          <a
            href="https://docs.oasis-open.org/pkcs11/pkcs11-spec/v3.1/os/pkcs11-spec-v3.1-os.html"
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            PKCS#11 mechanisms and key attributes
          </a>
          ,{' '}
          <a
            href="https://www.rfc-editor.org/rfc/rfc5758.html#section-3.2"
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            RFC 5758 signature OIDs
          </a>
          ,{' '}
          <a
            href="https://www.rfc-editor.org/rfc/rfc5480.html#section-2.1.1"
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            RFC 5480 public-key parameters
          </a>
          ,{' '}
          <a
            href="https://www.rfc-editor.org/rfc/rfc7518.html#section-3.4"
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            RFC 7518 ES256
          </a>
          , and{' '}
          <a
            href="https://www.rfc-editor.org/rfc/rfc9846.html"
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            RFC 9846 TLS signature schemes
          </a>
          .
        </p>
        <p>
          <Badge kind="view" />
          To correlate &ldquo;same key across HSM / cert / active TLS / KMS&rdquo;, recompute one
          agreed fingerprint (for example SHA-256 of the canonical DER SubjectPublicKeyInfo) from
          normalized, comparable public-key material (re-encoding compressed vs uncompressed EC
          points or scheme-specific RSA OIDs so equivalent keys do not produce false negatives). A
          canonical SHA-256 match identifies the same public key, while remaining strong evidence
          rather than proof of a unique key instance until key material or a signature check
          confirms private-key possession at that location (since exported backups or cloned keys
          share the same public fingerprint). The sample grouping in this module shows the idea; a
          production tool also needs, for each record, the identifier scheme, the hash algorithm,
          the exact input encoding and the source, plus the normalization step that turns each
          source&apos;s form into the comparable one.
        </p>
        <p>
          <Badge kind="std" />
          <strong>Attestation</strong> is evidence about a key, and what it proves depends on what
          you verify: that the chain validates to a trust anchor you accept and nothing in it is
          revoked; that the evidence is bound to the specific public key in front of you; what it
          says about origin (generated on the device or imported) and the enforcement level (for
          Android key attestation, the attestationSecurityLevel must be TrustedEnvironment or
          StrongBox, and only the key-description extension nearest the root of the chain can be
          trusted); and, where the format has one, that a fresh challenge ties it to your request.
          Hardware residency is not the same as non-exportability: export and backup behavior is
          configuration (in PKCS#11, <code>CKA_EXTRACTABLE</code>,{' '}
          <code>CKA_NEVER_EXTRACTABLE</code> and <code>CKA_LOCAL</code> for keys generated on the
          token), so read what the attestation claims about export and backup instead of assuming
          it. For PQC, attesting generation in a FIPS 140-3-validated module is a claim about the
          module, so check that the certificate covers the exact module and mode. For any sample you
          are given, ask which of origin, hardware residency, non-exportability, key binding and
          freshness it actually proves, and which it leaves unproven. And record{' '}
          <strong>where the key is managed</strong> &mdash; software (exportable, sprawl-prone), HSM
          (hardware-resident; whether it is non-exportable depends on its configuration), or cloud
          KMS (API-mediated, envelope encryption) &mdash; it drives risk and migration feasibility.
        </p>
      </Section>

      <Section id="cbom-codify" icon={Languages} title="Codifying & normalizing crypto">
        <p>
          <Badge kind="view" />
          One mechanism has <strong>many names</strong>. ECDSA with SHA-256 is{' '}
          <code>CKM_ECDSA_SHA256</code> to an HSM and OID <code>1.2.840.10045.4.3.2</code> in a
          certificate, with the curve taken from the key&apos;s parameters; <code>ES256</code> to a
          JWT and <code>0x0403</code> to TLS 1.3 also name P-256 — and the curve alone is P-256 =
          secp256r1 = prime256v1. Names come from six places (the specification, OIDs, protocol code
          points, key-management enums, library strings and the CBOM), and no common identifier
          links them.
        </p>
        <p>
          <Badge kind="std" />
          <strong>PQC makes it worse.</strong> Each parameter set is its own algorithm: ML-DSA chose{' '}
          <em>one OID per parameter set, parameters absent</em> (<code>id-ml-dsa-44/65/87</code>,
          RFC 9881), so OIDs proliferate. Hybrid KEMs (X25519MLKEM768) and composite signatures each
          get their own identifier, so every new combination adds another name.
        </p>
        <p>
          <Badge kind="std" />
          The answer is to map every source onto a canonical model (the CycloneDX Cryptography
          Registry) while <strong>never over-collapsing</strong> security-relevant parameters (mode,
          padding, curve, hash). CycloneDX maintains the registry itself; the PKI Consortium
          CBOM-Profiles Working Group is developing a neutral way to define CBOM profiles.
        </p>
        <p className="text-xs text-muted-foreground">
          For the full family/curve reference and a hands-on normalizer, see the dedicated{' '}
          <Link to="/learn/crypto-registry" className="text-primary hover:underline">
            CycloneDX Cryptography Registry
          </Link>{' '}
          module.
        </p>
      </Section>

      <Section id="cbom-verify" icon={ShieldCheck} title="Make it machine-verifiable & protect it">
        <p>
          <Badge kind="std" />
          <strong>Machine-verifiable</strong> in practice = policy-as-code: rules written as code
          that software can check automatically. CBOMkit 2.x classifies each asset quantum-safe /
          quantum-vulnerable / na (not applicable) / unknown with a built-in quantum-safe check, or
          with OPA/Rego policies if you connect OPA (Open Policy Agent), and the results are
          queryable over a REST API. Normalized names (above) are what make the rules match
          reliably.
        </p>
        <p>
          <Badge kind="view" />
          <strong>Secure and govern the CBOM.</strong> A complete CBOM plus its risk backlog lists
          your weakest cryptographic keys, where they run, and who owns them. Protect it with strict
          access control and cryptographic integrity (such as CycloneDX embedded signatures), share
          minimized views with external parties rather than your full internal backlog, and require
          supplier CBOMs in procurement contracts so vendor-dependent rows are visible.
        </p>
        <div className="flex gap-2 flex-wrap">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onNavigateToWorkshop?.(2)}
            className="border-primary text-primary hover:bg-primary/10"
          >
            Run the policy-as-code check →
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onNavigateToWorkshop?.(3)}
            className="border-primary text-primary hover:bg-primary/10"
          >
            Correlate a key across systems →
          </Button>
        </div>
      </Section>
    </div>
  )
}
