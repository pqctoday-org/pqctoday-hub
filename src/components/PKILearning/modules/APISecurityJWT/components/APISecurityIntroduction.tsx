// SPDX-License-Identifier: AGPL-3.0-only
import { SectionQuestions } from '@/components/PKILearning/common/SectionQuestions'
import React from 'react'
import { Link } from 'react-router'
import { DPoPProofSizeExample } from './DPoPProofSizeExample'
import {
  KeyRound,
  ShieldCheck,
  AlertTriangle,
  ArrowRight,
  Globe,
  FileCode2,
  Shield,
} from 'lucide-react'
import { InlineTooltip } from '@/components/ui/InlineTooltip'
import { RoleButton, TagChip } from '@/components/grammar'
import { VULNERABILITY_TABLE, JOSE_HEADER_COMPARISONS, OAUTH_MIGRATION_ITEMS } from '../constants'
import { ReadingCompleteButton } from '@/components/PKILearning/ReadingCompleteButton'
import { useSectionAnchors } from '@/components/PKILearning/common/LearnSection'
import { ReaderSection } from '@/components/PKILearning/common/ReaderSection'

interface APISecurityIntroductionProps {
  onNavigateToWorkshop: () => void
}

export const APISecurityIntroduction: React.FC<APISecurityIntroductionProps> = ({
  onNavigateToWorkshop,
}) => {
  useSectionAnchors()
  return (
    <div className="space-y-8 w-full">
      {/* Section 1: JWT/JWS/JWE Fundamentals */}
      <section className="glass-panel p-6" data-section-id="jwt">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-primary/10">
            <FileCode2 size={24} className="text-primary" />
          </div>
          <h2 className="type-section-title">JWT/JWS/JWE Fundamentals</h2>
        </div>
        <div className="space-y-4 text-sm text-foreground/80">
          <p>
            <strong>
              <InlineTooltip term="JWT">JSON Web Tokens (JWT)</InlineTooltip>
            </strong>{' '}
            are the foundation of modern API authentication. A JWT is a compact, URL-safe means of
            representing claims between two parties. The token format is defined in RFC 7519, with
            signing (<InlineTooltip term="JWS">JWS</InlineTooltip>, RFC 7515) and encryption (
            <InlineTooltip term="JWE">JWE</InlineTooltip>, RFC 7516) as separate specifications. A
            signed token has three parts separated by dots, shown below. An encrypted token has
            five: header, encrypted key, IV, ciphertext and authentication tag.
          </p>
          <div className="bg-muted/50 rounded-lg p-4 border border-primary/20">
            <div className="text-xs font-bold text-primary mb-2">
              JWT Compact Serialization (JWS)
            </div>
            <div className="font-mono text-xs space-y-1">
              <div className="flex flex-wrap gap-1 items-center">
                <span className="px-2 py-1 rounded bg-primary/10 text-primary">
                  BASE64URL(Header)
                </span>
                <span className="text-muted-foreground font-bold">.</span>
                <span className="px-2 py-1 rounded bg-success/10 text-success">
                  BASE64URL(Payload)
                </span>
                <span className="text-muted-foreground font-bold">.</span>
                <span className="px-2 py-1 rounded bg-destructive/10 text-status-error">
                  BASE64URL(Signature)
                </span>
              </div>
            </div>
            <p className="type-small text-muted-foreground mt-2">
              The header specifies the algorithm (<code className="text-foreground/70">alg</code>)
              and token type (<code className="text-foreground/70">typ</code>). The payload carries
              claims. The signature covers both header and payload.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="bg-muted/50 rounded-lg p-3 border border-border">
              <div className="text-xs font-bold text-primary mb-1">Header</div>
              <p className="text-xs text-muted-foreground">
                <InlineTooltip term="JOSE">JOSE</InlineTooltip> header with{' '}
                <code className="text-foreground/70">alg</code> (signing algorithm) and{' '}
                <code className="text-foreground/70">typ</code> (token type). Base64url-encoded
                JSON.
              </p>
            </div>
            <div className="bg-muted/50 rounded-lg p-3 border border-border">
              <div className="text-xs font-bold text-primary mb-1">Payload</div>
              <p className="text-xs text-muted-foreground">
                Claims: <code className="text-foreground/70">sub</code> (subject),{' '}
                <code className="text-foreground/70">iss</code> (issuer),{' '}
                <code className="text-foreground/70">exp</code> (expiration time),{' '}
                <code className="text-foreground/70">aud</code> (audience), plus custom claims.
                Base64url-encoded JSON.
              </p>
            </div>
            <div className="bg-muted/50 rounded-lg p-3 border border-border">
              <div className="text-xs font-bold text-primary mb-1">Signature</div>
              <p className="text-xs text-muted-foreground">
                Cryptographic signature over{' '}
                <code className="text-foreground/70">header.payload</code> using the algorithm
                specified in the header. This is the part PQC replaces — the claims and the encoding
                stay the same.
              </p>
            </div>
          </div>
        </div>
        <SectionQuestions section="jwt" />
      </section>

      {/* Section 2: Current JWT Algorithms & Quantum Vulnerability */}
      <ReaderSection sectionId="current-jwt-algorithms">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-destructive/10">
            <AlertTriangle size={24} className="text-destructive" />
          </div>
          <h2 className="type-section-title">Current JWT Algorithms &amp; Quantum Vulnerability</h2>
        </div>
        <div className="space-y-4 text-sm text-foreground/80">
          <p>
            The widely deployed asymmetric JWT signature algorithms &mdash;{' '}
            <InlineTooltip term="RSA">RS256</InlineTooltip> (RSA-PKCS1-v1_5),{' '}
            <InlineTooltip term="ECDSA">ES256</InlineTooltip> (ECDSA P-256), and{' '}
            <InlineTooltip term="EdDSA">EdDSA</InlineTooltip> (Ed25519) &mdash; rely on mathematical
            problems that{' '}
            <InlineTooltip term="Shor's Algorithm">Shor&apos;s algorithm</InlineTooltip> would solve
            efficiently on a cryptographically relevant quantum computer (CRQC). None is broken
            today; they are vulnerable to a machine that does not yet exist. Key agreement with
            ECDH-ES is exposed in the same way. HMAC-based JWTs (HS256) are different: they use a
            shared secret, and Grover&apos;s algorithm only reduces their effective strength, so a
            256-bit key remains adequate. The JOSE name EdDSA is deprecated: RFC 9864 replaces it
            with names that state the curve, such as Ed25519.
          </p>
          <div
            className="overflow-x-auto"
            // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- required by WCAG: a scrollable region with no focusable content is unreachable by keyboard; making a scrollable region focusable is axe's documented fix for `scrollable-region-focusable` (same pattern as VpnSimulationPanel.tsx).
            tabIndex={0}
            role="region"
            aria-label="JWT algorithms and quantum vulnerability"
          >
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left p-2 text-muted-foreground font-medium">Algorithm</th>
                  <th className="text-left p-2 text-muted-foreground font-medium">JOSE ID</th>
                  <th className="text-left p-2 text-muted-foreground font-medium">Type</th>
                  <th className="text-left p-2 text-muted-foreground font-medium">
                    Quantum Attack
                  </th>
                  <th className="text-left p-2 text-muted-foreground font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {VULNERABILITY_TABLE.map((row) => (
                  <tr key={row.jose} className="border-b border-border/50">
                    <td className="p-2 font-medium text-foreground">{row.algorithm}</td>
                    <td className="p-2 font-mono text-xs text-foreground">{row.jose}</td>
                    <td className="p-2 text-muted-foreground">{row.type}</td>
                    <td className="p-2 text-xs text-muted-foreground">{row.attack}</td>
                    <td className="p-2">
                      <TagChip>{row.broken ? 'Vulnerable to a CRQC' : 'Post-quantum'}</TagChip>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="bg-muted/50 rounded-lg p-3 border border-border">
              <div className="text-xs font-bold text-foreground mb-1">
                Signed JWTs (JWS): a forgery risk, not HNDL
              </div>
              <p className="text-xs text-muted-foreground">
                A signed JWT is not encrypted &mdash; anyone holding it can already read its claims,
                so there is nothing to &quot;decrypt later&quot;. The quantum risk is{' '}
                <strong>forgery</strong>: a CRQC could recover a signing key from its public key and
                mint new tokens that any verifier still trusting that key accepts. The public key is
                often published, and with ES256 it can also be calculated from a signed token. What
                matters is how long verifiers trust a key (how often the published JSON Web Key Set,
                or JWKS, is rotated; pinned keys; signatures kept as long-term evidence), not how
                long one token lives.
              </p>
            </div>
            <div className="bg-muted/50 rounded-lg p-3 border border-border">
              <div className="text-xs font-bold text-foreground mb-1">
                Encrypted JWTs (JWE) and TLS: Harvest Now, Decrypt Later
              </div>
              <p className="text-xs text-muted-foreground">
                Anything protected by ECDH today &mdash; a JWE using ECDH-ES, or the TLS connection
                that carries a bearer token &mdash; can be recorded now and decrypted once a CRQC
                exists. That is the HNDL threat, and it is why confidentiality migrates first.
              </p>
            </div>
          </div>
        </div>
        <SectionQuestions section="current-jwt-algorithms" />
      </ReaderSection>

      {/* Section 3: PQC JWT Signing with ML-DSA */}
      <section className="glass-panel p-6" data-section-id="pqc-sign">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-success/10">
            <ShieldCheck size={24} className="text-success" />
          </div>
          <h2 className="type-section-title">PQC JWT Signing with ML-DSA</h2>
        </div>
        <div className="space-y-4 text-sm text-foreground/80">
          <p>
            <Link to="/library?ref=RFC-9964" className="font-bold text-primary hover:underline">
              RFC 9964
            </Link>{' '}
            (published May 2026 by the <InlineTooltip term="IETF">IETF</InlineTooltip> COSE working
            group) registers JOSE/COSE <code className="text-foreground/70">alg</code> values for{' '}
            <InlineTooltip term="ML-DSA">ML-DSA</InlineTooltip>-44/65/87 (
            <InlineTooltip term="FIPS 204">FIPS 204</InlineTooltip>), along with a new{' '}
            <code className="text-foreground/70">kty="AKP"</code> (Algorithm Key Pair) key type that
            carries a 32 B FIPS 204 seed as the private key. ML-DSA replaces ECDSA and RSA for JWT
            signing. The rest of the JOSE PQC stack is still in draft: SLH-DSA (
            <code className="text-foreground/70">draft-ietf-cose-sphincs-plus</code>, two parameter
            sets; approved by the IESG, not yet an RFC; current revision -13, the workshop follows
            -10), PQ/T composite signatures (
            <code className="text-foreground/70">draft-ietf-jose-pq-composite-sigs-07</code>, five
            Table 4 combinations including{' '}
            <code className="text-foreground/70">ML-DSA-65-ES384</code> and{' '}
            <code className="text-foreground/70">ML-DSA-44-Ed25519</code>; revision -06 also listed
            ML-DSA-65-Ed25519 and ML-DSA-87-Ed448, which -07 removed), and ML-KEM encryption for
            JWE, which now goes through HPKE (
            <code className="text-foreground/70">draft-ietf-jose-hpke-encrypt-22</code>, in the RFC
            Editor queue, plus the PQ suites in{' '}
            <code className="text-foreground/70">draft-ietf-jose-hpke-pq-pqt-02</code>, which
            entered JOSE Working Group Last Call on 4 December 2026), which the workshop&apos;s JWE
            tab implements. An earlier draft (
            <code className="text-foreground/70">draft-ietf-jose-pqc-kem</code>) put ML-KEM straight
            into JWE; it has been replaced by{' '}
            <code className="text-foreground/70">draft-ietf-cose-pqc-kem</code>, which covers COSE
            only. Track live JOSE specification and library maturity in the{' '}
            <Link to="/algorithms?tab=protocol-support" className="text-primary hover:underline">
              PQC Protocol Support Matrix
            </Link>
            .
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="bg-muted/50 rounded-lg p-3 border border-border">
              <div className="text-xs font-bold text-primary mb-1">ML-DSA-44</div>
              <div className="text-xs text-muted-foreground space-y-1">
                <p>
                  <InlineTooltip term="NIST">NIST</InlineTooltip> Level 2
                </p>
                <p>Public key: 1,312 B</p>
                <p>Signature: 2,420 B</p>
                <p className="text-foreground/70 italic">
                  Category 2: at least as hard as a SHA-256 collision search
                </p>
              </div>
            </div>
            <div className="bg-muted/50 rounded-lg p-3 border border-border">
              <div className="text-xs font-bold text-primary mb-1">ML-DSA-65</div>
              <div className="text-xs text-muted-foreground space-y-1">
                <p>NIST Level 3</p>
                <p>Public key: 1,952 B</p>
                <p>Signature: 3,309 B</p>
                <p className="text-foreground/70 italic">
                  Category 3 (≈ AES-192); this module&apos;s default example, not a NIST
                  recommendation
                </p>
              </div>
            </div>
            <div className="bg-muted/50 rounded-lg p-3 border border-border">
              <div className="text-xs font-bold text-primary mb-1">ML-DSA-87</div>
              <div className="text-xs text-muted-foreground space-y-1">
                <p>NIST Level 5</p>
                <p>Public key: 2,592 B</p>
                <p>Signature: 4,627 B</p>
                <p className="text-foreground/70 italic">
                  Category 5 (≈ AES-256); the level CNSA 2.0 requires for US National Security
                  Systems
                </p>
              </div>
            </div>
          </div>
        </div>
        <SectionQuestions section="pqc-sign" />
      </section>

      {/* Section 4: PQC JWT Key Agreement with ML-KEM */}
      <section className="glass-panel p-6" data-section-id="jwe">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-primary/10">
            <KeyRound size={24} className="text-primary" />
          </div>
          <h2 className="type-section-title">PQC JWT Key Agreement with ML-KEM</h2>
        </div>
        <div className="space-y-4 text-sm text-foreground/80">
          <p>
            <InlineTooltip term="JWE">JWE</InlineTooltip> (JSON Web Encryption) protects token
            payloads with authenticated encryption.{' '}
            <InlineTooltip term="ML-KEM">ML-KEM</InlineTooltip> (
            <InlineTooltip term="FIPS 203">FIPS 203</InlineTooltip>) replaces ECDH-ES for key
            agreement in JWE, using a{' '}
            <InlineTooltip term="KEM">Key Encapsulation Mechanism</InlineTooltip> instead of
            Diffie-Hellman key exchange. The standards route is HPKE (Hybrid Public Key Encryption):
            ML-KEM (alone or combined with X25519) supplies the KEM, and the HPKE suite fixes the
            key derivation and the authenticated encryption (AEAD).
          </p>
          <p>
            In HPKE <strong>Integrated Encryption</strong> (
            <code className="text-foreground/70">draft-ietf-jose-hpke-encrypt</code>) the JWE header
            names a single algorithm in <code className="text-foreground/70">&quot;alg&quot;</code>,
            such as <code className="text-foreground/70">HPKE-12</code> (ML-KEM-768) or{' '}
            <code className="text-foreground/70">HPKE-9</code> (ML-KEM-768 + X25519, the X-Wing
            hybrid) from <code className="text-foreground/70">draft-ietf-jose-hpke-pq-pqt</code>.
            There is no <code className="text-foreground/70">&quot;enc&quot;</code>, because HPKE
            itself encrypts the payload. The JWE Encrypted Key holds the 1,088 B (or 1,120 B)
            encapsulated secret, and the IV and Authentication Tag segments are empty. A recipient
            must still check that <code className="text-foreground/70">&quot;alg&quot;</code> is one
            it expects for that key before decrypting.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="bg-muted/50 rounded-lg p-4 border border-border">
              <div className="text-xs font-bold text-destructive mb-2">
                Classical: ECDH-ES Key Agreement
              </div>
              <div className="space-y-2 text-center">
                <div className="p-2 rounded bg-muted text-foreground text-xs font-bold">
                  Sender generates ephemeral EC keypair
                </div>
                <div className="text-muted-foreground">&darr;</div>
                <div className="p-2 rounded bg-destructive/10 text-status-error text-xs font-bold">
                  ECDH(ephemeral_sk, recipient_pk) &rarr; shared secret
                </div>
                <div className="text-muted-foreground">&darr;</div>
                <div className="p-2 rounded bg-muted text-foreground text-xs font-bold">
                  Concat KDF &rarr; Content Encryption Key (CEK)
                </div>
              </div>
              <p className="type-small text-muted-foreground mt-2">
                ECDH falls to Shor&apos;s algorithm on a CRQC (discrete log on elliptic curves).
              </p>
            </div>
            <div className="bg-muted/50 rounded-lg p-4 border border-border">
              <div className="text-xs font-bold text-success mb-2">PQC: ML-KEM Encapsulation</div>
              <div className="space-y-2 text-center">
                <div className="p-2 rounded bg-success/10 text-success text-xs font-bold">
                  ML-KEM.Encaps(recipient_pk) &rarr; (ct, shared_secret)
                </div>
                <div className="text-muted-foreground">&darr;</div>
                <div className="p-2 rounded bg-success/10 text-success text-xs font-bold">
                  HPKE key schedule(shared_secret) &rarr; AEAD key + nonce
                  <div className="type-small font-normal">
                    the suite&apos;s KDF (SHAKE256 in the ML-KEM suites)
                  </div>
                </div>
                <div className="text-muted-foreground">&darr;</div>
                <div className="p-2 rounded bg-muted text-foreground text-xs font-bold">
                  AES-256-GCM-Encrypt(key, nonce, payload, AAD = header) &rarr; ciphertext
                </div>
              </div>
              <p className="type-small text-muted-foreground mt-2">
                ML-KEM is a lattice-based KEM with no known quantum attack at its standardized
                parameters.
              </p>
            </div>
          </div>
        </div>
        <SectionQuestions section="jwe" />
      </section>

      {/* Section 5: JOSE Header Changes */}
      <ReaderSection sectionId="jose-header-changes">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-secondary/10">
            <FileCode2 size={24} className="text-secondary" />
          </div>
          <h2 className="type-section-title">JOSE Header Changes</h2>
        </div>
        <div className="space-y-4 text-sm text-foreground/80">
          <p>
            The token format survives the migration: the{' '}
            <InlineTooltip term="JOSE">JOSE</InlineTooltip> header&apos;s{' '}
            <code className="text-foreground/70">alg</code> value changes and the compact
            serialization does not. That is the easy part. Around it, nearly everything that handles
            tokens changes too:
          </p>
          <ul className="list-disc pl-5 space-y-1 text-xs text-muted-foreground">
            <li>
              <strong>Keys:</strong> ML-DSA keys use the new <code>kty: &quot;AKP&quot;</code> JWK
              type (RFC 9964), so every JWKS publisher and consumer must understand it, and each
              public key is ~1.3&ndash;2.6 KB.
            </li>
            <li>
              <strong>Verifier policy:</strong> each verifier needs an explicit allowlist of
              algorithms per key (RFC 8725 §3.1) &mdash; never &quot;whatever the header says&quot;.
            </li>
            <li>
              <strong>Sizes and transport:</strong> header, cookie and proxy limits (below).
            </li>
            <li>
              <strong>Libraries:</strong> most JOSE libraries do not ship ML-DSA yet; check the JOSE
              layer, not just the crypto provider underneath.
            </li>
            <li>
              <strong>Rollout:</strong> a period where verifiers accept both old and new keys, and a
              plan to stop accepting the classical ones so the transition can&apos;t be used as a
              downgrade path.
            </li>
          </ul>
          <p></p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="bg-muted/50 rounded-lg p-4 border border-border">
              <div className="text-xs font-bold text-destructive mb-2">Classical Header</div>
              <pre className="text-xs font-mono text-foreground/80 bg-background rounded p-3 border border-border overflow-x-auto">
                {`{
  "alg": "ES256",
  "typ": "JWT",
  "kid": "ec-key-2024"
}`}
              </pre>
            </div>
            <div className="bg-muted/50 rounded-lg p-4 border border-border">
              <div className="text-xs font-bold text-success mb-2">PQC Header</div>
              <pre className="text-xs font-mono text-foreground/80 bg-background rounded p-3 border border-border overflow-x-auto">
                {`{
  "alg": "ML-DSA-65",
  "typ": "JWT",
  "kid": "ml-dsa-key-2025"
}`}
              </pre>
            </div>
          </div>
          <div
            className="overflow-x-auto"
            // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- required by WCAG: a scrollable region with no focusable content is unreachable by keyboard; making a scrollable region focusable is axe's documented fix for `scrollable-region-focusable` (same pattern as VpnSimulationPanel.tsx).
            tabIndex={0}
            role="region"
            aria-label="Classical vs PQC JWT header comparison"
          >
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left p-2 text-muted-foreground font-medium">Field</th>
                  <th className="text-left p-2 font-bold">
                    <span className="text-destructive">Classical</span>
                  </th>
                  <th className="text-left p-2 font-bold">
                    <span className="text-success">PQC</span>
                  </th>
                  <th className="text-left p-2 text-muted-foreground font-medium">Notes</th>
                </tr>
              </thead>
              <tbody>
                {JOSE_HEADER_COMPARISONS.map((row) => (
                  <tr key={row.field} className="border-b border-border/50">
                    <td className="p-2 font-mono text-xs text-muted-foreground font-medium">
                      {row.field}
                    </td>
                    <td className="p-2 font-mono text-xs text-foreground">{row.classical}</td>
                    <td className="p-2 font-mono text-xs text-foreground">{row.pqc}</td>
                    <td className="p-2 text-xs text-muted-foreground">{row.notes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <SectionQuestions section="jose-header-changes" />
      </ReaderSection>

      {/* Section 6: Token Size Implications */}
      <ReaderSection sectionId="token-size-implications">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-warning/10">
            <AlertTriangle size={24} className="text-warning" />
          </div>
          <h2 className="type-section-title">Token Size Implications</h2>
        </div>
        <div className="space-y-4 text-sm text-foreground/80">
          <p>
            The most significant practical impact of PQC JWTs is <strong>token size</strong>.
            ML-DSA-65 signatures are 3,309 B vs 64 B for ES256 &mdash; about 52 times as many
            signature bytes. This has cascading effects on HTTP headers, cookies, bandwidth, and
            storage.
          </p>
          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-muted-foreground">ES256 JWT (355 B)</span>
                <span className="font-mono text-foreground">355 B</span>
              </div>
              <div className="w-full bg-muted rounded-full h-3">
                <div
                  className="bg-success/60 h-3 rounded-full transition-all"
                  style={{ width: '4.3%' }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-muted-foreground">ML-DSA-65 JWT (4,687 B)</span>
                <span className="font-mono text-foreground">
                  ~4.7 KB (4,412 B for the 3,309 B signature in base64url + 275 B for the rest)
                </span>
              </div>
              <div className="w-full bg-muted rounded-full h-3">
                <div
                  className="bg-warning/60 h-3 rounded-full transition-all"
                  style={{ width: '57%' }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-muted-foreground">
                  Example header budget (varies by server)
                </span>
                <span className="font-mono text-destructive">8 KiB</span>
              </div>
              <div className="w-full bg-muted rounded-full h-3">
                <div
                  className="bg-destructive/60 h-3 rounded-full transition-all"
                  style={{ width: '100%' }}
                />
              </div>
            </div>
          </div>
          <div className="space-y-2">
            {[
              {
                t: 'HTTP Header Limits',
                d: 'Configured HTTP header limits vary. DPoP adds a separately signed proof containing an embedded public JWK as well as a signature; measure its complete serialized size separately from the access token, and budget both with the other request headers.',
              },
              {
                t: 'Cookie Storage',
                d: 'Browsers cap a cookie at about 4 KB, so a ~4.7 KB ML-DSA-65 JWT does not fit in one. Rather than moving bearer tokens into request bodies, keep the JWT server-side and give the browser an opaque session cookie (the backend-for-frontend pattern), or use reference tokens (short opaque strings that the API looks up on the server). Measure the real limits of your browsers, proxies and servers — they vary.',
              },
              {
                t: 'Bandwidth',
                d: 'Mobile APIs with high request rates will see measurable bandwidth increases. Consider token caching and reference tokens as mitigation strategies.',
              },
            ].map((item) => (
              <div key={item.t} className="flex items-start gap-3 bg-muted/50 rounded-lg p-3">
                <AlertTriangle size={14} className="text-warning shrink-0 mt-0.5" />
                <div>
                  <div className="text-sm font-medium text-foreground">{item.t}</div>
                  <p className="text-xs text-muted-foreground">{item.d}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <SectionQuestions section="token-size-implications" />
      </ReaderSection>

      {/* Section 7: OAuth 2.0 / OIDC with PQC */}
      <section className="glass-panel p-6" data-section-id="oauth">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-primary/10">
            <Globe size={24} className="text-primary" />
          </div>
          <h2 className="type-section-title">OAuth 2.0 / OIDC with PQC</h2>
        </div>
        <div className="space-y-4 text-sm text-foreground/80">
          <p>
            OAuth 2.0 and <InlineTooltip term="OIDC">OpenID Connect</InlineTooltip> use JWTs in
            several places, but not everywhere: ID tokens are always JWTs; access tokens may be JWTs
            (RFC 9068) or opaque strings; refresh tokens are usually opaque handles the
            authorization server looks up, so a quantum computer cannot forge them unless they are
            themselves signed tokens. <InlineTooltip term="DPoP">DPoP</InlineTooltip> proofs (RFC
            9449) are separately signed JWTs created by the client. Their JOSE header must contain
            the client&rsquo;s public JWK and must not include its private key. An ordinary signed
            JWT need not embed its verification key, so the illustrative token size above is not a
            DPoP proof-size estimate.
          </p>
          <p>
            Measure the complete serialized proof, access token and other HTTP headers together.
            Evaluate whether clients, gateways and servers support the chosen algorithm and key
            binding and accept representative sample requests at their configured limits. A PQC
            migration also needs a supported JOSE profile and compatible key representation. The
            worked sample below uses this module&apos;s existing RFC 9964 ML-DSA-65 public AKP
            format; it does not select a deployment profile for your servers or clients. See the{' '}
            <a
              href="https://www.rfc-editor.org/rfc/rfc9449.html#section-4.2"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              DPoP proof header requirements
            </a>
            .
          </p>
          <DPoPProofSizeExample />
          <div className="space-y-3">
            {OAUTH_MIGRATION_ITEMS.map((item) => (
              <div key={item.component} className="bg-muted/50 rounded-lg p-4 border border-border">
                <div className="flex items-center justify-between mb-1">
                  <div className="text-sm font-bold text-foreground">{item.component}</div>
                  <TagChip>{item.priority.toUpperCase()} PRIORITY</TagChip>
                </div>
                <p className="text-xs text-muted-foreground mb-1">{item.description}</p>
                <p className="text-xs text-foreground/80">{item.impact}</p>
              </div>
            ))}
          </div>
        </div>
        <SectionQuestions section="oauth" />
      </section>

      {/* Section 8: JWT validation basics PQC does not change */}
      <ReaderSection sectionId="jwt-validation-basics">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-primary/10">
            <Shield size={24} className="text-primary" />
          </div>
          <h2 className="type-section-title">JWT Validation Basics That PQC Does Not Change</h2>
        </div>
        <div className="space-y-4 text-sm text-foreground/80">
          <p>
            A post-quantum signature protects a token only if the verifier checks the right things.
            Validation mistakes are an important JWT failure class; changing the signature algorithm
            does not replace correct token validation. The rules below come from{' '}
            <a
              href="https://www.rfc-editor.org/rfc/rfc8725.html"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary underline"
            >
              RFC 8725
            </a>{' '}
            (JWT Best Current Practices),{' '}
            <a
              href="https://www.rfc-editor.org/rfc/rfc9700.html"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary underline"
            >
              RFC 9700
            </a>{' '}
            (OAuth 2.0 Security BCP) and{' '}
            <a
              href="https://www.rfc-editor.org/rfc/rfc9068.html"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary underline"
            >
              RFC 9068
            </a>{' '}
            (JWT access tokens).
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              {
                t: 'Pin the algorithm to the key',
                d: 'Decide which algorithm each key may be used with, and reject anything else — including alg "none" and an HMAC alg presented with a public key. The header is attacker-controlled (RFC 8725 §3.1–3.2).',
              },
              {
                t: 'Resolve keys safely',
                d: 'Look keys up in a JWKS you configured, by kid. Never fetch a key from a URL inside the token (jku, x5u) unless it is on an allowlist (RFC 8725 §3.10).',
              },
              {
                t: 'Validate the claims',
                d: 'Check iss and aud against what you expect, enforce exp and nbf (not before) with a small allowance for clock differences, and use jti (a unique token ID) where replay matters. A valid signature on the wrong audience is still the wrong token (RFC 8725 §3.8–3.9; exp, nbf and jti are defined in RFC 7519 §4.1).',
              },
              {
                t: 'Use explicit typing',
                d: 'Distinguish token kinds with typ — for example "at+jwt" for access tokens (RFC 9068) — so an ID token cannot be replayed as an access token (RFC 8725 §3.11–3.12).',
              },
              {
                t: 'Validate every layer',
                d: 'In a nested JWT, verify the outer and the inner signature, each with the key and algorithm you expect (RFC 8725 §3.3). The Hybrid JWT tab does exactly this.',
              },
              {
                t: 'Keep the steps separate',
                d: 'Decoding is not verifying, verifying is not validating claims, and a valid token is not authorization. Each step can fail independently; only all of them together say "accept".',
              },
            ].map((item) => (
              <div key={item.t} className="bg-muted/50 rounded-lg p-3 border border-border">
                <div className="text-xs font-bold text-foreground mb-1">{item.t}</div>
                <p className="text-xs text-muted-foreground">{item.d}</p>
              </div>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">
            One PQC-era change helps here: new JOSE registrations such as ML-DSA-65 are{' '}
            <em>fully specified</em> (
            <a
              href="https://www.rfc-editor.org/rfc/rfc9864.html"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary underline"
            >
              RFC 9864
            </a>
            ): the <code>alg</code> value alone names the exact algorithm and parameters, which
            makes a per-key allowlist straightforward to write.
          </p>
          <p className="text-xs text-muted-foreground">
            To see these checks fail on purpose, open the workshop&apos;s{' '}
            <strong>Attack Lab</strong> (Step 7): it aims{' '}
            <code>&quot;alg&quot;: &quot;none&quot;</code>, edited claims, a token for another API,
            an expired token and an ID token at a strict validator and at a naive verifier that
            trusts the header.
          </p>
        </div>
        <SectionQuestions section="jwt-validation-basics" />
      </ReaderSection>

      {/* CTA */}
      <div className="text-center">
        <RoleButton emphasis="primary" onClick={onNavigateToWorkshop}>
          Try it in the Workshop <ArrowRight size={18} />
        </RoleButton>
        <p className="text-xs text-muted-foreground mt-2">
          Decode JWTs, sign with ML-DSA, create hybrid tokens, and analyze sizes interactively.
        </p>
      </div>
      <ReadingCompleteButton />
    </div>
  )
}
