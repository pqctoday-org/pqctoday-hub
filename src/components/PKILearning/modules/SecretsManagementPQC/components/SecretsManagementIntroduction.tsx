// SPDX-License-Identifier: AGPL-3.0-only
import { SectionQuestions } from '@/components/PKILearning/common/SectionQuestions'
import React from 'react'
import { InlineTooltip } from '@/components/ui/InlineTooltip'
import { Key, Shield, RefreshCw, Cloud, Terminal, ArrowRight, Lock } from 'lucide-react'
import { ReadingCompleteButton } from '@/components/PKILearning/ReadingCompleteButton'
import { LearnSection } from '@/components/PKILearning/common/LearnSection'
import { TagChip, RoleButton } from '@/components/grammar'

// Local CollapsibleSection replaced by the shared anchored LearnSection (2026-07-30).

interface SecretsManagementIntroductionProps {
  onNavigateToWorkshop: () => void
}

export const SecretsManagementIntroduction: React.FC<SecretsManagementIntroductionProps> = ({
  onNavigateToWorkshop,
}) => {
  return (
    <div className="space-y-8 w-full">
      {/* Section 1 */}
      <LearnSection
        sectionId="secrets-vs-keys"
        icon={<Key size={24} className="text-primary" />}
        title="Secrets vs Keys: What Needs PQC Protection"
        defaultOpen
      >
        <p>
          Organizations manage two distinct categories of sensitive material:{' '}
          <strong>secrets</strong> (API keys, credentials, tokens, seed phrases) and{' '}
          <strong>cryptographic keys</strong> (KEKs, signing keys, DEKs). Understanding the
          distinction matters for PQC migration because they have different protection mechanisms
          and different risk profiles.
        </p>

        <p>
          Secrets themselves are often not directly encrypted with asymmetric cryptography — they
          are stored in vaults that use <em>envelope encryption</em>. In envelope encryption, a Data
          Encryption Key (DEK) encrypts the secret, and a Key Encryption Key (KEK) protects the DEK.
          Which step is quantum-vulnerable depends on how the DEK is protected, so evaluate each
          boundary separately instead of replacing every KEK with{' '}
          <InlineTooltip term="ML-KEM">ML-KEM</InlineTooltip>:
        </p>

        <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-2 px-2 text-muted-foreground font-medium">Boundary</th>
                <th className="text-left py-2 px-2 text-muted-foreground font-medium">Example</th>
                <th className="text-left py-2 px-2 text-muted-foreground font-medium">
                  Quantum exposure
                </th>
                <th className="text-left py-2 px-2 text-muted-foreground font-medium">
                  Migration step
                </th>
              </tr>
            </thead>
            <tbody>
              {[
                {
                  boundary: 'Symmetric KEK',
                  example:
                    'An AES key in a KMS wraps the DEK. AWS Secrets Manager supports only symmetric encryption KMS keys; Google documents AES-256 or AES-128 KEKs.',
                  exposure:
                    "Shor's algorithm does not apply; only generic Grover search of the key.",
                  step: 'No ML-KEM needed. Keep key length and access policy in view.',
                },
                {
                  boundary: 'Asymmetric key transport',
                  example:
                    'A DEK encrypted to a public key with RSA-OAEP, or protected by a key agreed with ECDH-ES.',
                  exposure: 'Quantum-vulnerable: a recorded wrapped DEK can be attacked later.',
                  step: 'Replace this step with a post-quantum or hybrid KEM, where your product supports one.',
                },
                {
                  boundary: 'KEM-derived wrapping key',
                  example:
                    'A shared secret from ML-KEM encapsulation, turned into a wrapping key with a KDF.',
                  exposure: 'Post-quantum for this step, if implemented and reviewed correctly.',
                  step: 'Only where the provider, plugin or product exposes it; it does not touch the secrets themselves.',
                },
                {
                  boundary: 'Transport to the key service',
                  example: 'The TLS connection that carries KMS or vault API calls.',
                  exposure: 'The TLS key exchange has its own harvest-now-decrypt-later exposure.',
                  step: 'Hybrid post-quantum TLS where the service offers it.',
                },
              ].map((row) => (
                <tr key={row.boundary} className="border-b border-border/50 align-top">
                  <td className="py-2 px-2 font-medium text-foreground">{row.boundary}</td>
                  <td className="py-2 px-2 text-muted-foreground">{row.example}</td>
                  <td className="py-2 px-2 text-muted-foreground">{row.exposure}</td>
                  <td className="py-2 px-2 text-muted-foreground">{row.step}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-2 px-2 text-muted-foreground font-medium">
                  Secret Type
                </th>
                <th className="text-left py-2 px-2 text-muted-foreground font-medium">
                  Classical Protection
                </th>
                <th className="text-left py-2 px-2 text-muted-foreground font-medium">
                  PQC Protection
                </th>
                <th className="text-left py-2 px-2 text-muted-foreground font-medium">Priority</th>
              </tr>
            </thead>
            <tbody>
              {[
                {
                  type: 'API Keys / Tokens',
                  classical: 'AES-256 DEK wrapped with RSA-OAEP (asymmetric transport)',
                  pqc: 'ML-KEM-derived wrapping key (where supported); an AES-256 KEK stays as is',
                  priority: 'Critical',
                  priorityCls: 'text-status-error',
                },
                {
                  type: 'DB Credentials',
                  classical:
                    'Vault root key protected by its unseal key (Shamir shares or auto-unseal)',
                  pqc: 'Dynamic secrets TTL 8h; a post-quantum seal only if the platform documents one',
                  priority: 'Critical',
                  priorityCls: 'text-status-error',
                },
                {
                  type: 'TLS Private Keys',
                  classical: 'RSA or ECDSA key pair, often kept in an encrypted PKCS#12 file',
                  pqc: 'ML-DSA key pair + HSM storage',
                  priority: 'Critical',
                  priorityCls: 'text-status-error',
                },
                {
                  type: 'Signing Keys',
                  classical: 'RSA-2048 / ECDSA P-256',
                  pqc: 'ML-DSA-65 or ML-DSA-87',
                  priority: 'Critical',
                  priorityCls: 'text-status-error',
                },
                {
                  type: 'OAuth JWT Signing',
                  classical: 'RS256 (RSA-2048)',
                  pqc: 'ML-DSA-65 JWK (RFC 9964)',
                  priority: 'High',
                  priorityCls: 'text-status-warning',
                },
                {
                  type: 'AES-256-GCM DEKs (the cipher, not its wrapping)',
                  classical: 'AES-256-GCM (direct)',
                  pqc: 'AES-256-GCM (unchanged, already safe)',
                  priority: 'Low',
                  priorityCls: 'text-status-success',
                },
              ].map((row) => (
                <tr key={row.type} className="border-b border-border/50">
                  <td className="py-2 px-2 font-medium text-foreground">{row.type}</td>
                  <td className="py-2 px-2 text-muted-foreground font-mono type-code">
                    {row.classical}
                  </td>
                  <td className="py-2 px-2 text-primary font-mono type-code">{row.pqc}</td>
                  <td className={`py-2 px-2 font-bold type-small ${row.priorityCls}`}>
                    {row.priority}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="bg-muted/50 rounded-lg p-4 border border-primary/20">
          <p className="text-xs text-foreground/90">
            <strong>Key insight:</strong> The{' '}
            <InlineTooltip term="Secret Zero">&quot;Secret Zero&quot;</InlineTooltip> problem — how
            do you securely introduce an application to the vault without hardcoding a first
            credential? — is addressed by <strong>SPIFFE/SPIRE</strong> injecting verified workload
            identity. For the vault itself, the seal protects the root key; moving the seal to a
            post-quantum mechanism depends on the platform documenting one (the provider list below
            records that Vault documents no ML-KEM seal).
          </p>
        </div>
        <SectionQuestions section="secrets-vs-keys" />
      </LearnSection>

      {/* Section 2 */}
      <LearnSection
        sectionId="hndl-risk"
        icon={<Shield size={24} className="text-primary" />}
        title="HNDL Risk for Secrets in Transit and at Rest"
      >
        <p>
          <InlineTooltip term="HNDL">Harvest Now, Decrypt Later (HNDL)</InlineTooltip> applies
          differently to secrets than to general encrypted data. The risk depends on the
          secret&apos;s lifetime and the sensitivity of what it protects.
        </p>

        <p>
          A long-lived API key harvested from a TLS session today remains valid for months or years.
          When a{' '}
          <InlineTooltip term="CRQC">
            Cryptographically Relevant Quantum Computer (CRQC)
          </InlineTooltip>{' '}
          arrives, the attacker can decrypt the harvested TLS session, extract the API key, and use
          it to access your systems if the key still works. A short-lived OAuth token limits later
          reuse of that token. Other confidential data in the same captured session can still be
          sensitive when it is decrypted.
        </p>

        <p>
          Evaluate confidentiality and authentication separately. A recorded TLS session is
          decrypted by breaking its <strong>key exchange</strong>: static RSA key transport, where
          the client encrypts the premaster secret to the server certificate&apos;s public key (TLS
          1.2 and earlier, RFC 5246), or the (EC)DH values of an ephemeral exchange. TLS 1.3 removed
          static RSA key transport (RFC 9846). The certificate&apos;s ECDSA or RSA signing key
          instead <strong>authenticates</strong> the handshake: recovering it later lets an attacker
          impersonate the server while the certificate is still accepted, but it does not recover
          past session keys. Replace or rotate signing keys to address authentication risk, and use
          hybrid post-quantum key exchange to address harvested traffic; neither substitutes for the
          other.
        </p>

        <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-2 px-2 text-muted-foreground font-medium">
                  Secret Type
                </th>
                <th className="text-left py-2 px-2 text-muted-foreground font-medium">
                  Typical Lifetime
                </th>
                <th className="text-left py-2 px-2 text-muted-foreground font-medium">
                  HNDL Exposure
                </th>
                <th className="text-left py-2 px-2 text-muted-foreground font-medium">
                  Risk Level
                </th>
              </tr>
            </thead>
            <tbody>
              {[
                {
                  type: 'Seed Phrases',
                  lifetime: 'Permanent',
                  exposure: 'Immediate — direct use',
                  risk: 'Critical',
                  riskCls: 'text-status-error',
                },
                {
                  type: 'Code Signing Keys',
                  lifetime: '1–2 years',
                  exposure:
                    'None — the risk is forged signatures once a CRQC can recover the signing key',
                  risk: 'Critical',
                  riskCls: 'text-status-error',
                },
                {
                  type: 'TLS Certificates',
                  lifetime: '90 days',
                  exposure:
                    'None: recovering the signing key does not decrypt recorded sessions; the risk is impersonation once a CRQC exists',
                  risk: 'Critical',
                  riskCls: 'text-status-error',
                },
                {
                  type: 'API Keys',
                  lifetime: '90–365 days',
                  exposure: 'Delayed: only if the key still works when a CRQC arrives',
                  risk: 'Critical',
                  riskCls: 'text-status-error',
                },
                {
                  type: 'Service Accounts',
                  lifetime: '1–2 years (static)',
                  exposure: 'Delayed — broad access scope',
                  risk: 'High',
                  riskCls: 'text-status-warning',
                },
                {
                  type: 'Database Creds (dynamic)',
                  lifetime: '1–8 hours',
                  exposure: 'Minimal — expired before CRQC',
                  risk: 'Low',
                  riskCls: 'text-status-success',
                },
                {
                  type: 'OAuth Access Tokens',
                  lifetime: '1 hour',
                  exposure: 'Minimal — expires within the hour',
                  risk: 'Low',
                  riskCls: 'text-status-success',
                },
              ].map((row) => (
                <tr key={row.type} className="border-b border-border/50">
                  <td className="py-2 px-2 font-medium text-foreground">{row.type}</td>
                  <td className="py-2 px-2 text-muted-foreground">{row.lifetime}</td>
                  <td className="py-2 px-2 text-muted-foreground">{row.exposure}</td>
                  <td className={`py-2 px-2 font-bold type-small ${row.riskCls}`}>{row.risk}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="bg-muted/50 rounded-lg p-4 border border-border">
          <p className="text-xs text-muted-foreground">
            <strong className="text-foreground">Strategic insight:</strong> Switching static DB
            credentials to dynamic secrets (Vault DB engine, 8h TTL) removes the later-reuse risk of
            each credential — no algorithm migration needed. The data sent in a recorded database
            session still needs hybrid post-quantum TLS. This &quot;quick win&quot; should be the
            first operational step before any cryptographic algorithm change.
          </p>
        </div>
        <SectionQuestions section="hndl-risk" />
      </LearnSection>

      {/* Section 3 */}
      <LearnSection
        sectionId="automated-rotation"
        icon={<RefreshCw size={24} className="text-primary" />}
        title="Automated Rotation with PQC Keys"
      >
        <p>
          <InlineTooltip term="Dynamic Secrets">Dynamic secrets</InlineTooltip> are credentials
          generated on-demand with a Time-To-Live (TTL) and automatically revoked on expiry or lease
          revocation. HashiCorp Vault&apos;s database secrets engine is the canonical example: Vault
          creates a unique DB user for each requester, with a configurable TTL (for example 1h to
          24h), then drops the user automatically.
        </p>

        <p>
          The PQC consideration for dynamic secrets is not the secrets themselves (they expire too
          quickly to matter for HNDL) but the{' '}
          <strong>mechanisms that generate and deliver them</strong>. The TLS channel from Vault to
          the database backend should use hybrid <InlineTooltip term="ML-KEM">ML-KEM</InlineTooltip>{' '}
          key exchange where the database and your Vault build support it.
        </p>

        {/* Rotation flow */}
        <div className="bg-muted/50 rounded-lg p-4 border border-border">
          <div className="text-sm font-bold text-foreground mb-3">Dynamic Secret Flow (Vault)</div>
          <div className="space-y-2 text-center">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <div className="p-2 rounded bg-primary/10 text-primary type-small font-bold">
                Application Pod (K8s)
              </div>
              <div className="p-2 rounded bg-primary/10 text-primary type-small font-bold">
                Vault Agent Sidecar
              </div>
              <div className="p-2 rounded bg-secondary/10 text-secondary type-small font-bold">
                HashiCorp Vault Server
              </div>
            </div>
            <div className="text-muted-foreground text-xs">
              &darr; Vault Agent authenticates via K8s SA JWT &darr;
            </div>
            <div className="p-2 rounded bg-muted text-foreground type-small font-bold">
              Vault Issues Scoped Token (TTL = 24h) — Auth via an RS256 or ES256 K8s JWT (Kubernetes
              1.38 adds ML-DSA signing behind a feature gate)
            </div>
            <div className="text-muted-foreground text-xs">
              &darr; Token presented to DB secrets engine &darr;
            </div>
            <div className="p-2 rounded bg-status-success/10 text-status-success type-small font-bold border border-status-success/20">
              Dynamic DB Credentials Generated (TTL = 8h, unique per lease)
            </div>
            <div className="text-muted-foreground text-xs">
              &darr; Credentials written to /vault/secrets/ tmpfs &darr;
            </div>
            <div className="p-2 rounded bg-primary/10 text-primary type-small font-bold">
              Application Reads Credentials from tmpfs (never stored in env vars)
            </div>
            <div className="text-muted-foreground text-xs">
              &darr; On expiry (or at shutdown if agent-revoke-on-shutdown is set) &darr;
            </div>
            <div className="p-2 rounded bg-status-error/10 text-status-error type-small font-bold border border-status-error/20">
              Vault Revokes Lease → DB User Dropped Automatically
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="bg-muted/50 rounded-lg p-4 border border-border">
            <div className="text-xs font-bold text-foreground mb-2">
              <InlineTooltip term="Transit Encryption Engine">Transit Engine</InlineTooltip> PQC
              Upgrade Path
            </div>
            <p className="text-xs text-muted-foreground">
              Vault Transit Engine performs crypto operations server-side. An RSA <em>signing</em>{' '}
              key can move to{' '}
              <code className="bg-muted px-1 rounded border border-border">type=ml-dsa</code> with{' '}
              <code className="bg-muted px-1 rounded border border-border">parameter_set=65</code>{' '}
              (an Enterprise-only transit key type); verifiers must accept the new, larger
              signatures. Vault Enterprise 2.2.0 and later can also change a signing key&apos;s
              algorithm when it creates a new key version, if both key types have the same key
              usages (for example ecdsa-p256 to ml-dsa). RSA keys also allow encryption, so they
              need a new ml-dsa key instead. There is no transit replacement for RSA encryption:
              Vault documents no ML-KEM key type.
            </p>
          </div>
          <div className="bg-muted/50 rounded-lg p-4 border border-border">
            <div className="text-xs font-bold text-foreground mb-2">
              <InlineTooltip term="Lease/Renewal">Dynamic TTL vs Key Rotation</InlineTooltip>
            </div>
            <p className="text-xs text-muted-foreground">
              Dynamic credential TTLs (e.g., 1-8 hour bounds) remove the later-reuse risk of the
              credential itself, as it expires long before a CRQC appears, so the secret value needs
              no PQC migration of its own. Data sent in a recorded session still needs hybrid
              post-quantum TLS. Contrast this with rotation of static KEKs (30-90 days), where
              existing data keys have to be re-wrapped before the old KEK can be retired.
            </p>
          </div>
        </div>
        <SectionQuestions section="automated-rotation" />
      </LearnSection>

      {/* Section 4 */}
      <LearnSection
        sectionId="provider-roadmaps"
        icon={<Cloud size={24} className="text-primary" />}
        title="AWS / Azure / GCP / HashiCorp Vault PQC Roadmaps"
      >
        <p>
          Cloud secrets managers vary significantly in their PQC readiness. Understanding each
          provider&apos;s roadmap is essential for multi-cloud strategies and migration timeline
          planning.
        </p>

        <div className="space-y-4">
          {[
            {
              provider: 'HashiCorp Vault (Enterprise)',
              status: 'Enterprise (documented key types)',
              statusCls: 'text-status-warning bg-status-warning/10 border-status-warning/30',
              details: [
                'Transit ml-dsa, slh-dsa and hybrid sign/verify key types — Enterprise only, per the Vault transit documentation',
                'ML-KEM transit key types and PQC seal/unseal — not documented yet; in 2024 HashiCorp announced plans to add all three NIST algorithms to transit',
                'Vault 2.2.0 (15 October 2026) added ML-DSA keys to the PKI secrets engine',
                'Hybrid TLS (X25519MLKEM768) for the Vault API: the Vault 1.19.4 and 1.20.0 changelogs list X25519MLKEM768 key agreement in the Go TLS stack, so check your build and listener; TLS hybrid key-exchange groups are defined in RFC 10024 and RFC 9954, not by HPKE (RFC 9180)',
              ],
              note: 'On-premises deployment gives full control over upgrade timing. Dynamic secrets are available now and remove the later-reuse risk of the credentials they issue, without waiting for PQC algorithms.',
            },
            {
              provider: 'AWS Secrets Manager',
              status: 'Via KMS (docs read 5 Nov 2026)',
              statusCls: 'text-status-info bg-status-info/10 border-status-info/30',
              details: [
                'No secrets-manager-native PQC: Secrets Manager encrypts each secret value with an AES-256 data key that AWS KMS generates and encrypts under a symmetric encryption KMS key, and it supports only symmetric encryption KMS keys, so it cannot use an ML-KEM or ML-DSA KMS key',
                'AWS KMS itself has ML-DSA-44/65/87 signing key specs (documented June 2025) and ML-KEM key specs ML_KEM_512/768/1024 with Encapsulate and Decapsulate operations',
                'AWS added ML-KEM keys to AWS KMS on 26 October 2026; they are not available in the China Regions. The launch announcement also excluded Middle East (UAE) and Middle East (Bahrain), which the current AWS guide no longer lists, so check your Region.',
                'AWS KMS imports key material under an RSA wrapping key (RSA_2048, RSA_3072 or RSA_4096), or an SM2 wrapping key in the China Regions, and cannot import key material into ML-DSA or ML-KEM KMS keys.',
                'AWS SDK for Java 2.x can enable hybrid post-quantum key agreement by calling .postQuantumTlsEnabled(true) when building the AWS Common Runtime HTTP client',
                'No native dynamic secrets — use managed rotation, Lambda rotation or Vault AWS auth',
              ],
              note: 'Keep the distinction explicit: AWS KMS now offers ML-KEM keys for key establishment, but Secrets Manager at-rest encryption still uses AES-256 data keys under symmetric KMS keys, so a secret is not ML-KEM-encrypted at rest. Use hybrid post-quantum TLS for the KMS / Secrets Manager API calls and an ML-KEM KMS key only where your own design needs key establishment. Re-check the AWS KMS documentation and region scope before relying on this.',
            },
            {
              provider:
                'Azure Key Vault (vaults for secrets, keys and certificates; Managed HSM for keys only)',
              status: 'No PQC key type documented (checked 23 Dec 2026)',
              statusCls: 'text-status-info bg-status-info/10 border-status-info/30',
              details: [
                'Secrets are stored in Key Vault vaults; Managed HSM holds keys only',
                'Neither documents an ML-KEM or ML-DSA key type: the listed key types are RSA, EC and AES',
                'Microsoft’s SymCrypt library supports ML-KEM and ML-DSA; Key Vault does not offer them as key types',
              ],
              note: 'Use Azure Key Vault with "Key Vault references" in App Service/Container Apps to avoid storing secrets in app config.',
            },
            {
              provider: 'GCP Secret Manager',
              status: 'Via Cloud KMS',
              statusCls: 'text-status-info bg-status-info/10 border-status-info/30',
              details: [
                'No direct PQC — relies on Cloud KMS customer-managed encryption keys (CMEK) for secret encryption',
                'Cloud KMS PQC: ML-DSA, SLH-DSA and ML-KEM generally available (Google’s 29 July 2026 announcement)',
                'CMEK uses a symmetric AES-256 Cloud KMS key, which is already quantum-resistant; PQC keys cannot be used as CMEK',
                'No FIPS mode setting of its own: Google says its cloud services rely on underlying FIPS 140–validated cryptographic modules',
              ],
              note: 'Secret Manager has no PQC setting of its own. Data at rest is protected with AES-256 (optionally your own CMEK); the quantum-relevant exposure is the TLS connection to the API.',
            },
          ].map((item) => (
            <div key={item.provider} className="bg-muted/50 rounded-lg p-4 border border-border">
              <div className="flex items-center gap-2 mb-3 flex-wrap">
                <span className="text-sm font-bold text-foreground">{item.provider}</span>
                <TagChip className={`px-2 py-0.5 rounded border ${item.statusCls}`}>
                  {item.status}
                </TagChip>
              </div>
              <ul className="space-y-1 mb-3">
                {item.details.map((d) => (
                  <li key={d} className="text-xs text-muted-foreground flex items-start gap-1">
                    <span className="text-primary shrink-0 mt-0.5">&#8227;</span>
                    {d}
                  </li>
                ))}
              </ul>
              <div className="p-3 type-small text-foreground/80">
                <strong>Recommended action:</strong> {item.note}
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="bg-muted/50 rounded-lg p-4 border border-border">
            <div className="text-xs font-bold text-foreground mb-2">
              <InlineTooltip term="Envelope Encryption">Envelope Encryption</InlineTooltip> Pattern
            </div>
            <p className="text-xs text-muted-foreground">
              AWS Secrets Manager and Google&apos;s default encryption both use envelope encryption:
              a DEK encrypts the data and a KEK protects the DEK. In both documented designs the KEK
              is symmetric (AWS Secrets Manager supports only symmetric encryption KMS keys; Google
              wraps DEKs with AES-256 or AES-128 KEKs), and Shor&apos;s algorithm does not break a
              symmetric KEK. Migrate the boundary that is actually asymmetric, and use a provider
              KEM option only where its service accepts it.
            </p>
          </div>
          <div className="bg-muted/50 rounded-lg p-4 border border-border">
            <div className="text-xs font-bold text-foreground mb-2">
              <InlineTooltip term="BYOK">BYOK</InlineTooltip> (Bring Your Own Key)
            </div>
            <p className="text-xs text-muted-foreground">
              BYOK lets you generate key material in your own HSM or Vault instance and import it
              into the provider&apos;s key service. Whether that gives you control of a post-quantum
              upgrade depends on the key types the provider accepts for import: AWS KMS imports
              symmetric encryption, HMAC and asymmetric keys except ML-DSA and ML-KEM keys, so an
              ML-KEM KMS key has to be generated inside AWS KMS. Check each provider&apos;s import
              documentation.
            </p>
          </div>
        </div>
        <SectionQuestions section="provider-roadmaps" />
      </LearnSection>

      {/* Section 5 */}
      <LearnSection
        sectionId="kubernetes-cicd"
        icon={<Terminal size={24} className="text-primary" />}
        title="Kubernetes, CI/CD, and Zero-Trust Secrets"
      >
        <p>
          Kubernetes Secrets are base64-encoded, not encrypted — they are stored in etcd as
          plaintext unless encryption-at-rest is explicitly enabled. The CIS Kubernetes Benchmark
          (items 1.2.27 and 1.2.28 in v1.9; the latest version is 2.1.0) recommends{' '}
          <InlineTooltip term="Secrets Manager">secrets encryption</InlineTooltip> in the API server
          configuration. Without it,{' '}
          <InlineTooltip term="Secret Sprawl">secret sprawl</InlineTooltip> into etcd creates a
          massive HNDL attack surface.
        </p>

        <div className="space-y-3">
          {[
            {
              title: 'Kubernetes Encryption at Rest',
              content:
                "By default the API server stores Secrets unencrypted in etcd. Configure --encryption-provider-config on kube-apiserver with a KMS provider and use KMS v2 (KMS v1 is deprecated since Kubernetes 1.28 and disabled by default since 1.29). The provider uses envelope encryption, so an attacker needs both etcd and the KMS. The key type is set by the KMS plugin: AWS KMS ML-KEM keys use Encapsulate and Decapsulate, while the Encrypt operation needs an ENCRYPT_DECRYPT key, so whether a given plugin can use an ML-KEM key is not verified here; check the plugin's documentation before claiming ML-KEM protection for etcd.",
            },
            {
              title: 'External Secrets Operator (ESO)',
              content:
                "ESO's controller fetches secrets from an external store (Vault, AWS Secrets Manager, Azure Key Vault and others) and creates Kubernetes Secret objects that it keeps in sync. Those Secrets are stored in etcd like any other Secret, so etcd encryption at rest and RBAC on Secrets still apply. This sync pattern differs from direct delivery: Vault Agent Injector renders secrets to a shared memory volume mounted in the pod, and the Secrets Store CSI Driver mounts them as a volume (it can optionally also sync them as Kubernetes Secrets). GitOps repos need not contain secret values with either pattern. Protection of the stored value in the external store is that store's own design.",
            },
            {
              title: 'SPIFFE/SPIRE Workload Identity',
              content:
                'SPIFFE (Secure Production Identity Framework for Everyone) is a set of standards that gives workloads short-lived certificates called X.509-SVIDs (SPIFFE Verifiable Identity Documents). SPIRE (SPIFFE Runtime Environment) is the reference implementation that issues them. ECDSA is its default; SPIRE 1.16.1 (December 2026) added ML-DSA keys. Migrating SVID signing from ECDSA to ML-DSA addresses the risk of certificates forged with a quantum computer.',
            },
            {
              title: 'CI/CD OIDC Token Federation',
              content:
                'Modern CI/CD (GitHub Actions, GitLab CI, CircleCI) supports OIDC JWT tokens issued per job. These tokens authenticate to Vault or cloud IAM without static credentials. The OIDC JWT is currently RS256-signed (RSA). Migration to ML-DSA-signed OIDC tokens is pending provider roadmap. Each token is short-lived and tied to one job, so a recorded token has little later use; the signing key still needs to move to stop future forgery.',
            },
          ].map((item) => (
            <div key={item.title} className="bg-muted/50 rounded-lg p-4 border border-border">
              <div className="text-xs font-bold text-foreground mb-2">{item.title}</div>
              <p className="text-xs text-muted-foreground">{item.content}</p>
            </div>
          ))}
        </div>

        <div className="bg-muted/50 rounded-lg p-4 border border-primary/20">
          <div className="text-xs font-bold text-primary mb-2">
            Zero-Trust Architecture for Secrets
          </div>
          <div className="space-y-2 text-xs text-muted-foreground">
            <p>
              Zero-trust secrets management eliminates static credentials entirely. Every workload
              authenticates via short-lived, dynamically issued credentials:
            </p>
            <ul className="space-y-1">
              {[
                'No static API keys in environment variables or config files',
                'No downloaded service account key files (JSON credentials)',
                'All identities attested via SPIFFE/SPIRE or cloud-native workload identity',
                'All secret access via audited vault with per-request leases',
                'Few or no secret copies in Kubernetes etcd: volume or agent delivery avoids them, an ESO sync creates them, so encrypt etcd at rest either way',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <Lock size={10} className="text-primary shrink-0 mt-0.5" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <SectionQuestions section="kubernetes-cicd" />
      </LearnSection>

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
          Classify secrets by risk, compare Vault transit operations, design rotation policies, and
          compare cloud providers.
        </p>
      </div>
      <ReadingCompleteButton />
    </div>
  )
}
