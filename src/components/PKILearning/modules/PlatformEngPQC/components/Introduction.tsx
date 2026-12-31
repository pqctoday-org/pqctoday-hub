// SPDX-License-Identifier: AGPL-3.0-only
import { SectionQuestions } from '@/components/PKILearning/common/SectionQuestions'
import React from 'react'
import { useSectionAnchors } from '@/components/PKILearning/common/LearnSection'
import { ReaderSection } from '@/components/PKILearning/common/ReaderSection'
import { Link } from 'react-router'
import { ArrowRight, Brain } from 'lucide-react'
import { InlineTooltip } from '@/components/ui/InlineTooltip'
import { Button } from '@/components/ui/button'
import { RoleButton } from '@/components/grammar'
import { ReadingCompleteButton } from '@/components/PKILearning/ReadingCompleteButton'
import { SourcedSectionBody } from '@/components/PKILearning/common/SourcedSection'
import { SECURE_DELIVERY_SECTION } from '../data/secureDeliverySection'
import { INTEGRATION_DELIVERY_SECTION } from '../data/integrationDeliverySection'
import { CicdPipelineBoundaryMap, PlatformEvidenceLadderVisual } from './PlatformEngVisuals'

// ── Local CollapsibleSection ──────────────────────────────────────────────────

interface CollapsibleSectionProps {
  id: string
  title: string
  defaultOpen?: boolean
  children: React.ReactNode
}

const CollapsibleSection: React.FC<CollapsibleSectionProps> = ({ title, children }) => (
  <div className="border-b border-border pb-6">
    <h2 className="type-section-title mb-3 text-heading">{title}</h2>
    <div className="space-y-4">{children}</div>
  </div>
)

// ── Introduction Component ────────────────────────────────────────────────────

interface IntroductionProps {
  onNavigateToWorkshop: () => void
}

export const Introduction: React.FC<IntroductionProps> = ({ onNavigateToWorkshop }) => {
  useSectionAnchors()

  return (
    <div className="space-y-6">
      {/* Section 1: Quantum Threats to Platform Cryptography */}
      <div data-section-id="quantum-threats-platform" className="scroll-mt-20">
        <CollapsibleSection
          id="pe-intro-quantum-threats-platform"
          title="1. Quantum Threats to Platform Cryptography"
          defaultOpen
        >
          <p className="text-muted-foreground">
            In this module&apos;s illustration, every layer of the software delivery pipeline embeds
            classical cryptography: ECDSA P-256 signing keys for container images, RSA-2048
            certificates for TLS sessions to Vault and the Kubernetes API server, and HMAC-SHA-256
            for webhook secrets. A cryptographically relevant quantum computer (CRQC) running{' '}
            <InlineTooltip term="Shor's Algorithm">Shor&apos;s algorithm</InlineTooltip> breaks all
            public-key schemes currently used in CI/CD infrastructure.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-status-error/10 rounded-lg p-4 border border-status-error/20">
              <div className="text-sm font-bold text-status-error mb-2">Broken by Shor&apos;s</div>
              <ul className="space-y-1 text-xs text-muted-foreground">
                <li>• ECDSA P-256 / P-384 (signing)</li>
                <li>• RSA-2048 / RSA-4096 (signing, KEX)</li>
                <li>• ECDH / ECDHE (key exchange)</li>
                <li>• Ed25519 / Ed448 (signing)</li>
                <li>• DH / DHE (key exchange)</li>
              </ul>
            </div>
            <div className="bg-status-warning/10 rounded-lg p-4 border border-status-warning/20">
              <div className="text-sm font-bold text-status-warning mb-2">
                Weakened by Grover&apos;s
              </div>
              <ul className="space-y-1 text-xs text-muted-foreground">
                <li>• AES-128 → smaller margin, still NIST security category 1</li>
                <li>• SHA-256 → 128-bit pre-image security</li>
                <li>• HMAC-SHA-256 → still safe (128-bit)</li>
                <li>• AES-256 → 128-bit effective (safe)</li>
              </ul>
            </div>
            <div className="bg-status-success/10 rounded-lg p-4 border border-status-success/20">
              <div className="text-sm font-bold text-status-success mb-2">Quantum-Safe</div>
              <ul className="space-y-1 text-xs text-muted-foreground">
                <li>
                  • <InlineTooltip term="ML-DSA">ML-DSA</InlineTooltip> (FIPS 204)
                </li>
                <li>
                  • <InlineTooltip term="ML-KEM">ML-KEM</InlineTooltip> (FIPS 203)
                </li>
                <li>
                  • <InlineTooltip term="SLH-DSA">SLH-DSA</InlineTooltip> (FIPS 205)
                </li>
                <li>• AES-256 (symmetric)</li>
                <li>• HMAC-SHA-256 / SHA-384</li>
              </ul>
            </div>
          </div>

          <div className="bg-status-error/10 rounded-lg p-4 border border-status-error/20">
            <div className="text-sm font-bold text-foreground mb-2">
              The Harvest-Now-Decrypt-Later (HNDL) Threat
            </div>
            <p className="text-sm text-muted-foreground">
              Adversaries are recording encrypted TLS sessions <em>today</em> — Vault mTLS,
              kube-apiserver traffic, registry pulls — and storing them for decryption once a CRQC
              is available. Even if your certificates expire in 90 days, the data they protected may
              remain sensitive for 10–20 years. This makes TLS key exchange (ECDHE) the most
              critical asset to migrate, ahead of signing keys.
            </p>
            <p className="text-sm text-muted-foreground mt-2">
              Check what is already negotiated. Kubernetes 1.33+ (with clients built on Go 1.24+)
              and Linkerd 2.19+ use the hybrid group X25519MLKEM768 (classical X25519 combined with
              post-quantum ML-KEM-768) by default. Istio supports it by default from version 1.32,
              and versions from 1.27 offer it through its <code>pqc</code> compliance policy.
            </p>
            <p className="text-sm text-muted-foreground mt-2">
              On 2 December 2026, ONCD, NSA and CISA said that AI companies had disclosed
              discoveries that affect some cryptography in use. They see no immediate, widespread
              threat, but ask government and industry to upgrade quickly.
            </p>
          </div>
        </CollapsibleSection>
        <SectionQuestions section="quantum-threats-platform" />
      </div>

      {/* Section 2: Crypto Asset Discovery in CI/CD Pipelines */}
      <div data-section-id="crypto-asset-discovery" className="scroll-mt-20">
        <CollapsibleSection
          id="pe-intro-crypto-asset-discovery"
          title="2. Crypto Asset Discovery in CI/CD Pipelines"
        >
          <p className="text-muted-foreground">
            Before migration, you must know <em>what</em> to migrate. CI/CD pipelines embed
            cryptographic primitives at every stage — many invisible to standard security scanners
            because they live inside tool configuration rather than source code.
          </p>

          <div className="space-y-3">
            {[
              {
                stage: 'Source Control',
                assets:
                  "Git commit signing (ECDSA P-256), SSH deploy keys (RSA/ECDSA), webhook HMAC secrets (symmetric, not broken by Shor's algorithm)",
                risk: 'medium',
              },
              {
                stage: 'CI/CD Build',
                assets:
                  'OIDC JWT tokens (RS256 for GitHub Actions), Vault mTLS sessions (ECDHE), registry auth TLS',
                risk: 'high',
              },
              {
                stage: 'Artifact Signing',
                assets: 'Container image signing keys (ECDSA), SBOM attestation, SLSA provenance',
                risk: 'high',
              },
              {
                stage: 'Container Registry',
                assets: 'Registry TLS certificate (ECDSA), OCI manifest signatures',
                risk: 'medium',
              },
              {
                stage: 'Kubernetes Deploy',
                assets:
                  'kube-apiserver TLS cert (ECDSA/RSA), admission webhook TLS, Helm GPG signing',
                risk: 'high',
              },
              {
                stage: 'Runtime / Service Mesh',
                assets: 'SPIFFE SVIDs (ECDSA), mTLS cipher suites, cert-manager issued certs',
                risk: 'high',
              },
            ].map((s) => (
              <div key={s.stage} className="flex items-start gap-3">
                <div
                  className={`type-small px-1.5 py-1 rounded border font-bold shrink-0 mt-0.5 ${
                    s.risk === 'high'
                      ? 'bg-status-error/15 text-status-error border-status-error/30'
                      : 'bg-status-warning/15 text-status-warning border-status-warning/30'
                  }`}
                >
                  {s.risk.toUpperCase()}
                </div>
                <div>
                  <div className="text-sm font-bold text-foreground">{s.stage}</div>
                  <div className="text-xs text-muted-foreground">{s.assets}</div>
                </div>
              </div>
            ))}
          </div>

          <p className="text-sm text-muted-foreground">
            Use a <InlineTooltip term="CBOM">Cryptographic Bill of Materials (CBOM)</InlineTooltip>{' '}
            to keep a machine-readable inventory. No single tool lists every algorithm in a running
            cluster: combine image scans (for example Syft, which lists the packages and libraries
            in an image, not the algorithms in use) with certificate checks and observed TLS
            handshakes.
          </p>

          <CicdPipelineBoundaryMap />
        </CollapsibleSection>
        <SectionQuestions section="crypto-asset-discovery" />
      </div>

      {/* Section 3: Container & Artifact Signing */}
      <div data-section-id="container-signing" className="scroll-mt-20">
        <CollapsibleSection
          id="pe-intro-container-signing"
          title="3. Container &amp; Artifact Signing: ECDSA → ML-DSA"
        >
          <p className="text-muted-foreground">
            Container image signatures anchor the entire supply chain trust model. If the signing
            key is broken, every image in your registry can be forged. Current tools —
            <InlineTooltip term="cosign">cosign</InlineTooltip> and{' '}
            <InlineTooltip term="Notation">Notation</InlineTooltip> — commonly use ECDSA P-256
            (Notation also supports RSA-PSS). Shor&apos;s algorithm breaks both.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="text-sm font-bold text-foreground">Classical (today)</div>
              <div className="bg-status-error/10 rounded p-3 border border-status-error/20 space-y-1 text-xs text-muted-foreground">
                <div>Signing key: ECDSA P-256</div>
                <div>
                  Signature size: <span className="font-mono text-foreground">64 B</span>
                </div>
                <div>Format: Notation uses JWS or COSE; cosign uses a Sigstore bundle</div>
                <div className="text-status-error font-medium">
                  Quantum-vulnerable — Shor&apos;s breaks P-256
                </div>
              </div>
            </div>
            <div className="space-y-2">
              <div className="text-sm font-bold text-foreground">PQC Migration</div>
              <div className="bg-status-success/10 rounded p-3 border border-status-success/20 space-y-1 text-xs text-muted-foreground">
                <div>Signing key: ML-DSA-65 (FIPS 204)</div>
                <div>
                  Signature size: <span className="font-mono text-foreground">3,309 B</span>
                </div>
                <div>Format: no ML-DSA image-signing profile is documented for either tool</div>
                <div className="text-status-success font-medium">
                  Quantum-safe — NIST standardized 2024
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-2 text-sm text-muted-foreground">
            <div className="flex items-start gap-2">
              <ArrowRight size={14} className="text-primary shrink-0 mt-0.5" />
              <span>
                <strong className="text-foreground">Notation</strong> — we found no vendor
                documentation that Notation or its AWS Signer plugin supports ML-DSA, so treat any
                ML-DSA support as unconfirmed.
              </span>
            </div>
            <div className="flex items-start gap-2">
              <ArrowRight size={14} className="text-primary shrink-0 mt-0.5" />
              <span>
                <strong className="text-foreground">cosign / Sigstore</strong> — the current
                algorithm registry still marks ML-DSA experimental and not operational, and current
                Cosign releases do not document ML-DSA signing or verification. Sigstore’s{' '}
                <a
                  href="https://blog.sigstore.dev/pqc-sigstore/"
                  target="_blank"
                  rel="noreferrer"
                  className="text-primary underline"
                >
                  October 2026 architecture proposal
                </a>{' '}
                targets a separate PQC public instance for mid-2027, initially opt-in. Treat this as
                a roadmap target, not current Cosign capability.
              </span>
            </div>
            <div className="flex items-start gap-2">
              <ArrowRight size={14} className="text-primary shrink-0 mt-0.5" />
              <span>
                <strong className="text-foreground">SLH-DSA for SBOMs</strong> — stateless
                hash-based signatures preferred for long-lived attestation documents (20+ year
                validity). SLH-DSA is not part of CNSA 2.0, so US national security systems cannot
                use it for this. See the{' '}
                <Link to="/learn/sbom" className="text-primary hover:underline">
                  SBOM module
                </Link>{' '}
                for what those attestation documents actually contain.
              </span>
            </div>
            <div className="flex items-start gap-2">
              <ArrowRight size={14} className="text-primary shrink-0 mt-0.5" />
              <span>
                <strong className="text-foreground">Docker Content Trust (DCT)</strong> — retired
                with the Notary v1 service (shutdown date: 8 December 2026; the upstream Notary v1
                codebase is no longer maintained). Docker names Sigstore/Cosign and Notation as the
                alternatives; its guidance says nothing about post-quantum signatures.
              </span>
            </div>
          </div>
        </CollapsibleSection>
        <SectionQuestions section="container-signing" />
      </div>

      {/* Section 4: IaC Crypto Configuration */}
      <div data-section-id="iac-crypto-config" className="scroll-mt-20">
        <CollapsibleSection
          id="pe-intro-iac-crypto-config"
          title="4. IaC Crypto Configuration &amp; Quantum-Vulnerable Defaults"
        >
          <p className="text-muted-foreground">
            Infrastructure-as-Code tools bake classical cryptography into defaults that persist for
            years without active change. Terraform, Helm, and cert-manager all default to classical
            keys (RSA or ECDSA) — every resource provisioned without explicit PQC configuration is a
            quantum-vulnerable asset.
          </p>

          <div className="space-y-3">
            {[
              {
                tool: 'cert-manager Certificate',
                problem:
                  'The default private key is RSA-2048, so a certificate that doesn’t set another algorithm is quantum-vulnerable.',
                fix: 'cert-manager 1.22 adds ML-DSA as an alpha feature for its SelfSigned and CA issuers (feature gate MLDSAPrivateKeys, off by default). Otherwise obtain ML-DSA certificates from an issuer that supports them, for example Vault PKI or EJBCA.',
              },
              {
                tool: 'HashiCorp Vault PKI role',
                problem: 'Default key_type=rsa, key_bits=2048. All pipeline auth certs use RSA.',
                fix: 'Vault 2.2.0+ PKI supports ML-DSA: set key_type=ml-dsa and parameter_set=ml-dsa-44 in the role, under an ML-DSA issuing CA.',
              },
              {
                tool: 'ingress-nginx Helm chart',
                problem:
                  'Default ssl-ecdh-curve is "auto": the OpenSSL build picks the groups. A build older than 3.5 offers only classical key exchange.',
                fix: 'List X25519MLKEM768 first in ssl-ecdh-curve. The community ingress-nginx controller was retired in March 2026 (no more security fixes), so plan its replacement and set the same group there.',
              },
              {
                tool: 'Terraform (AWS ACM)',
                problem:
                  'aws_acm_certificate defaults to RSA_2048. The certificate key is an authentication (forgery) risk; the ALB/CloudFront TLS key exchange is the HNDL target.',
                fix: 'On the ALB, select a post-quantum TLS policy such as ELBSecurityPolicy-TLS13-1-2-Res-PQ-2025-09. ACM certificate requests offer RSA and ECDSA keys only; ML-DSA certificates come from AWS Private CA.',
              },
              {
                tool: 'kubeconfig client certs',
                problem:
                  'CI/CD deploy certs are ECDSA P-256 (a forgery risk). The key exchange in kubectl sessions is the harvest-now-decrypt-later target; Kubernetes 1.33+ already uses the hybrid group when the client supports it.',
                fix: 'Rotate to an ML-DSA-44 client certificate from an ML-DSA-capable issuer (for example Vault PKI or EJBCA).',
              },
            ].map((item) => (
              <div key={item.tool} className="space-y-1">
                <div className="text-sm font-bold text-foreground">{item.tool}</div>
                <div className="text-xs text-status-error">{item.problem}</div>
                <div className="text-xs text-status-success">
                  <ArrowRight size={10} className="inline mr-1" />
                  {item.fix}
                </div>
              </div>
            ))}
          </div>
        </CollapsibleSection>
        <SectionQuestions section="iac-crypto-config" />
      </div>

      {/* Section 5: Policy Enforcement */}
      <div data-section-id="policy-enforcement" className="scroll-mt-20">
        <CollapsibleSection
          id="pe-intro-policy-enforcement"
          title="5. Policy Enforcement for Algorithm Agility"
        >
          <p className="text-muted-foreground">
            Policy-as-Code ensures that quantum-vulnerable algorithm choices are caught at admission
            time — before resources enter the cluster. Both{' '}
            <InlineTooltip term="OPA (Open Policy Agent)">OPA Gatekeeper</InlineTooltip> and{' '}
            <InlineTooltip term="Kyverno">Kyverno</InlineTooltip> can block RSA and ECDSA in
            cert-manager Certificate resources and check Ingress TLS annotations. Blocking classical
            image signatures is a target state, because the signing tools have to support
            post-quantum signatures first.
          </p>

          <div className="space-y-2 text-sm text-muted-foreground">
            <div className="flex items-start gap-2">
              <ArrowRight size={14} className="text-primary shrink-0 mt-0.5" />
              <span>
                <strong className="text-foreground">OPA admission policy (Rego v1)</strong> —
                evaluates cert-manager Certificate.spec.privateKey.algorithm; rejects anything other
                than the pinned MLDSA profile in Step 4 (an alpha sample: cert-manager added ML-DSA
                as an alpha feature in 1.22).
              </span>
            </div>
            <div className="flex items-start gap-2">
              <ArrowRight size={14} className="text-primary shrink-0 mt-0.5" />
              <span>
                <strong className="text-foreground">Kyverno ImageValidatingPolicy</strong> — a
                target state, not a working rule today: a policy that accepts only images with an
                ML-DSA-65 cosign signature. Kyverno 1.20 no longer runs the older ClusterPolicy
                format. No current Cosign, Notation or Kyverno release documents ML-DSA image
                signature verification.
              </span>
            </div>
            <div className="flex items-start gap-2">
              <ArrowRight size={14} className="text-primary shrink-0 mt-0.5" />
              <span>
                <strong className="text-foreground">
                  SLSA Build L3 (this module&apos;s projected PQC rule)
                </strong>{' '}
                — ML-DSA or SLH-DSA signature on build provenance; SLSA itself names no signature
                algorithm. Enforce by verifying the signed attestation itself; a Deployment
                annotation is not evidence.
              </span>
            </div>
            <div className="flex items-start gap-2">
              <ArrowRight size={14} className="text-primary shrink-0 mt-0.5" />
              <span>
                <strong className="text-foreground">Rollout strategy</strong> — deploy in Audit mode
                first (in Kyverno, validationActions: [Audit]), record violations for 2 weeks, then
                switch to Deny after the remediation window.
              </span>
            </div>
          </div>
        </CollapsibleSection>
        <SectionQuestions section="policy-enforcement" />
      </div>

      {/* Section 6: Monitoring Cryptographic Posture */}
      <div data-section-id="monitoring-posture" className="scroll-mt-20">
        <CollapsibleSection
          id="pe-intro-monitoring-posture"
          title="6. Monitoring Cryptographic Posture"
        >
          <p className="text-muted-foreground">
            Continuous monitoring can help detect algorithm drift when the required observations are
            collected. Verify source versions, field mappings and collection coverage; these
            examples do not establish complete platform coverage.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            {[
              {
                tool: 'cert-manager Prometheus Exporter',
                conceptual: true,
                signal: 'Observe readiness and expiry separately from certificate algorithms.',
                metric:
                  'Verify certificate identity, algorithm source and collection coverage. Readiness alone does not establish the algorithm; missing facts are Unknown.',
              },
              {
                tool: 'x509-certificate-exporter',
                conceptual: true,
                signal: 'Reconcile observed certificates with the intended inventory.',
                metric:
                  'Check configured sources, collection health and documented fields. An expiry metric or recording rule cannot supply an unobserved algorithm; incomplete coverage stays Unknown.',
              },
              {
                tool: 'HashiCorp Vault Audit Log',
                conceptual: true,
                signal: 'Correlate documented operation records with key metadata.',
                metric:
                  'Inspect the audit schema, key identity/version, redaction and collection gaps using sample records. Missing algorithm context is Unknown, not a proven downgrade.',
              },
              {
                tool: 'Istio / Envoy TLS Observability Requirements',
                conceptual: true,
                signal:
                  'Observe cipher suite, negotiated key-exchange group and peer authentication separately.',
                metric:
                  'Verify the exporter version, field mappings and collection coverage before evaluating a known group against policy. Missing group data is Unknown, not evidence of non-PQC negotiation.',
              },
            ].map((item) => (
              <div key={item.tool} className="space-y-1.5">
                <div className="font-bold text-foreground">{item.tool}</div>
                <div className="text-muted-foreground">{item.signal}</div>
                {item.conceptual && (
                  <p className="font-semibold text-foreground">
                    Capability requirement — not an alert rule
                  </p>
                )}
                <div
                  className={
                    item.conceptual
                      ? 'text-xs text-primary bg-muted rounded px-1.5 py-0.5 break-words'
                      : 'font-mono type-code text-primary bg-muted rounded px-1.5 py-0.5 break-all'
                  }
                >
                  {item.metric}
                </div>
              </div>
            ))}
          </div>

          <p className="text-sm text-muted-foreground">
            For SIEM integration, evaluate the input schema and representative known, missing and
            malformed sample records before designing a rule. Compare observed facts with an
            applicable policy; these capability examples are not executable queries or proof of
            production coverage.
          </p>

          <PlatformEvidenceLadderVisual />
        </CollapsibleSection>
        <SectionQuestions section="monitoring-posture" />
      </div>

      {/* Section 7: Migration Runway */}
      <div data-section-id="migration-runway" className="scroll-mt-20">
        <CollapsibleSection
          id="pe-intro-migration-runway"
          title="7. Migration Runway, Rollback &amp; Cut-Over Planning"
        >
          <p className="text-muted-foreground">
            A phased migration protects against rollback failures and ensures compatibility with
            clients that haven&apos;t yet updated. The six phases progress from inventory to
            complete cut-over, and the workshop gives a rollback strategy for each one.
          </p>

          <div className="space-y-2">
            {[
              { phase: 0, title: 'Inventory & Baseline', weeks: '2w', priority: 'medium' },
              {
                phase: 1,
                title: 'Root CA Migration (ML-DSA-65)',
                weeks: '4w',
                priority: 'critical',
              },
              {
                phase: 2,
                title: 'TLS Key Exchange (X25519MLKEM768 hybrid)',
                weeks: '3w',
                priority: 'critical',
              },
              {
                phase: 3,
                title: 'Artifact Signing (ML-DSA, once your signing tool supports it)',
                weeks: '6w',
                priority: 'high',
              },
              { phase: 4, title: 'Source Control & CI Identity', weeks: '4w', priority: 'high' },
              { phase: 5, title: 'Policy Enforcement Cut-Over', weeks: '2w', priority: 'medium' },
            ].map((p) => (
              <div key={p.phase} className="flex items-center gap-3 text-xs">
                <div className="w-6 h-6 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center text-xs font-bold text-primary shrink-0">
                  {p.phase}
                </div>
                <span className="flex-1 text-foreground font-medium">{p.title}</span>
                <span className="text-muted-foreground">{p.weeks}</span>
                <span
                  className={`px-1.5 py-0.5 rounded border type-small font-bold shrink-0 ${
                    p.priority === 'critical'
                      ? 'bg-status-error/15 text-status-error border-status-error/30'
                      : p.priority === 'high'
                        ? 'bg-status-warning/15 text-status-warning border-status-warning/30'
                        : 'bg-status-info/15 text-status-info border-status-info/30'
                  }`}
                >
                  {p.priority.toUpperCase()}
                </span>
              </div>
            ))}
          </div>

          <p className="text-sm text-muted-foreground">
            <strong className="text-foreground">Key insight:</strong> Phase 2 (TLS key exchange)
            addresses HNDL: even if a CRQC is 15 years away, traffic recorded today with classical
            key exchange will be decryptable once it arrives. Phase 1 (root CA) addresses future
            forgery. Both depend only on the inventory, so they can run side by side; start both
            early.
          </p>

          <div className="flex flex-wrap gap-2 mt-2">
            <Link to="/learn/migration-program">
              <Button variant="outline" size="sm">
                <ArrowRight size={14} className="mr-1" />
                Migration Program module
              </Button>
            </Link>
            <Link to="/learn/kms-pqc">
              <Button variant="outline" size="sm">
                <ArrowRight size={14} className="mr-1" />
                KMS & PQC module
              </Button>
            </Link>
            <Link to="/learn/ai-security-pqc">
              <Button variant="outline" size="sm">
                <Brain size={14} className="mr-1" />
                AI Security & PQC
              </Button>
            </Link>
          </div>
        </CollapsibleSection>
        <SectionQuestions section="migration-runway" />
      </div>

      {/* Section 8: Secure software delivery during the PQC transition */}
      <div data-section-id="secure-software-delivery" className="scroll-mt-20">
        <CollapsibleSection
          id="pe-intro-secure-software-delivery"
          title={`8. ${SECURE_DELIVERY_SECTION.title}`}
        >
          <SourcedSectionBody section={SECURE_DELIVERY_SECTION} />
        </CollapsibleSection>
        <SectionQuestions section="secure-software-delivery" />
      </div>

      <div data-section-id="continuous-integration-delivery" className="scroll-mt-20">
        <CollapsibleSection
          id="pe-intro-continuous-integration-delivery"
          title={`9. ${INTEGRATION_DELIVERY_SECTION.title}`}
        >
          <SourcedSectionBody section={INTEGRATION_DELIVERY_SECTION} />
        </CollapsibleSection>
        <SectionQuestions section="continuous-integration-delivery" />
      </div>

      {/* ── Workshop CTA ────────────────────────────────────────────────── */}
      <ReaderSection sectionId="end-of-module" kind="end" className="border-primary/20">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h3 className="type-block-title">Ready to audit your platform crypto?</h3>
            <p className="text-sm text-muted-foreground">
              Inventory your CI/CD pipeline crypto assets, migrate container signing to ML-DSA, and
              enforce PQC policy across your Kubernetes cluster in the interactive workshop.
            </p>
          </div>
          <RoleButton emphasis="primary" onClick={onNavigateToWorkshop} className="shrink-0">
            Open Workshop <ArrowRight size={14} className="ml-1" />
          </RoleButton>
        </div>
      </ReaderSection>

      <ReadingCompleteButton />
    </div>
  )
}
