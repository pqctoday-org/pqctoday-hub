// SPDX-License-Identifier: AGPL-3.0-only
import React from 'react'
import { BookOpen, ArrowRight } from 'lucide-react'
import { useNavigate } from 'react-router'
import { RoleButton } from '@/components/grammar'
import { ExerciseStepButton } from '@/components/PKILearning/common/ExerciseStepButton'

export interface WorkshopConfig {
  step: number
}

interface IAMPQCExercisesProps {
  onNavigateToWorkshop: () => void
  onSetWorkshopConfig?: (config: WorkshopConfig) => void
}

interface Scenario {
  id: string
  title: string
  description: string
  badge: string
  badgeColor: string
  observe: string
  config: WorkshopConfig
}

export const IAMPQCExercises: React.FC<IAMPQCExercisesProps> = ({
  onNavigateToWorkshop,
  onSetWorkshopConfig,
}) => {
  const navigate = useNavigate()

  const scenarios: Scenario[] = [
    {
      id: 'iam-crypto-audit',
      title: '1. IAM Crypto Audit',
      description:
        'Review all 8 IAM components (SSO, MFA, JWT issuance, SAML IdP, OAuth AS, LDAP, Kerberos KDC, Certificate Auth) and their quantum risk levels. Sort by migration priority to identify your highest-urgency items. Pay attention to the 4 components marked as "Immediate" priority.',
      badge: 'Inventory',
      badgeColor: 'bg-primary/20 text-primary border-primary/50',
      observe:
        'Kerberos KDC, SAML IdP, JWT issuance, and Certificate-Based Auth all show Immediate priority. These use RSA-2048 or ECDSA in long-lived token paths: forgery targets for the signed tokens, and HNDL targets where RSA protects a key exchange (Kerberos PKINIT). Sort by "Priority" to confirm your migration order.',
      config: { step: 0 },
    },
    {
      id: 'token-signing-migration',
      title: '2. Token Signing Migration',
      description:
        'Use the Token Migration Lab to compare RS256, ES256, and the three ML-DSA variants side-by-side. Click "Sign" (or "Show signature illustration") for each algorithm and observe the signature size difference. Note how the JWT header "alg" field changes — and why relying parties need updated JWKS validation.',
      badge: 'Token Signing',
      badgeColor: 'bg-secondary/20 text-secondary border-secondary/50',
      observe:
        'ML-DSA-65 signature (3,309 B) is ~13x larger than RS256 (256 B) and ~52x larger than ES256 (64 B). Measure signing time on your own hardware; the token size increase can also affect HTTP Authorization header limits. Check your load balancer max header size.',
      config: { step: 1 },
    },
    {
      id: 'directory-services-risk',
      title: '3. Directory Services Risk',
      description:
        'Explore the quantum vulnerability analysis for Active Directory, OpenLDAP, and Azure AD / Entra ID. Review the quantum risk scores and click "Show Scenarios" to understand specific CRQC attack vectors for each directory service.',
      badge: 'Directory',
      badgeColor: 'bg-warning/20 text-warning border-warning/50',
      observe:
        "The Active Directory quantum exposure is PKINIT key delivery (Diffie-Hellman or RSA, RFC 4556): breaking a captured exchange yields that client's reply key and TGT session key, which also open the recorded traffic keyed from them after the ticket has expired. That is still not the KRBTGT key a Golden Ticket needs. AS-REP roasting, Golden Ticket key theft and NTLM credential exposure are classical weaknesses, not quantum threats. Microsoft Entra ID issues long-lived refresh tokens; unlike access-token JWTs these are opaque, encrypted artifacts (not RSA-signed), so the main quantum exposure is the TLS transport and the RSA/ECDSA-signed access tokens (JWTs) minted from them.",
      config: { step: 2 },
    },
    {
      id: 'vendor-evaluation',
      title: '4. Vendor Evaluation',
      description:
        'Review the IAM Vendor PQC Status workshop. For each vendor, inspect the Token Signing, MFA/Attestation, API Security, and Roadmap details. Identify which vendors have GA PQC token signing support today versus which have roadmap commitments only.',
      badge: 'Vendor PQC',
      badgeColor: 'bg-destructive/20 text-destructive border-destructive/50',
      observe:
        'Windows exposes ML-KEM and ML-DSA through platform cryptography APIs, and AD CS currently supports ML-DSA certificate issuance on specified updated Windows Server versions. That platform support does not establish that Microsoft Entra has deployed PQC token signing. Microsoft’s passkey FAQ gives a 2033 target for the full Entra authentication transition, and in December 2026 Microsoft moved its company-wide target for critical products and services from 2029 to the end of 2027; check vendor announcements for feature-specific availability and GA dates.',
      config: { step: 3 },
    },
    {
      id: 'zero-trust-roadmap',
      title: '5. Zero Trust Identity Roadmap',
      description:
        'Assign migration years to each of the five zero trust identity pillars (Identity Verification, Device Trust, Session Management, Authorization, Audit). Generate and export a phased migration roadmap based on your timeline selections.',
      badge: 'Zero Trust',
      badgeColor: 'bg-success/20 text-success border-success/50',
      observe:
        'Session Management is a sensible first pillar to pilot: hybrid TLS key exchange protects the confidentiality of a session against later decryption, but only where the client, the server and every TLS-terminating proxy or load balancer support and negotiate a hybrid group, so test each hop first. It does not make authentication quantum-safe: certificates and signatures stay classical until PQC certificates are deployed. Device Trust is the longest lead-time item in this sample plan because it depends on hardware replacement. The years in the exercise are sample planning assumptions, not current deadlines; use your own dates.',
      config: { step: 4 },
    },
    {
      id: 'identity-proxy-bridge',
      title: '6. Legacy App Bridging via Identity Proxy',
      description:
        'Open the Identity Proxy simulator (Step 6) and trace a PQC-signed SAML assertion from the IdP through the translation proxy to a legacy service provider. Identify which hop is protected by ML-DSA and where the quantum-safe trust boundary ends.',
      badge: 'Identity Proxy',
      badgeColor: 'bg-accent/20 text-accent border-accent/50',
      observe:
        'The Identity Proxy verifies the IdP’s ML-DSA assertion and re-signs a classical RSA assertion for the legacy app. That lets you upgrade the IdP without waiting for every legacy SP, but the proxy-to-SP leg stays quantum-vulnerable to forgery and the proxy becomes a high-value trust anchor. Isolate the proxy-to-SP leg on a tightly controlled internal network and schedule the legacy SP for native PQC upgrade or retirement.',
      config: { step: 5 },
    },
  ]

  const handleLoadAndRun = (scenario: Scenario) => {
    onSetWorkshopConfig?.(scenario.config)
    onNavigateToWorkshop()
  }

  return (
    <div className="space-y-6 w-full">
      <div className="glass-panel p-6">
        <h2 className="type-section-title mb-2">Guided Exercises</h2>
        <p className="text-muted-foreground text-sm">
          Work through these scenarios to master IAM PQC migration: audit cryptographic exposure,
          migrate token signing, analyze directory services, evaluate vendors, design a zero trust
          roadmap, and bridge legacy apps with an identity proxy. Each exercise opens the matching
          Workshop step &mdash; click &quot;Open step&quot; to begin.
        </p>
      </div>

      <div className="space-y-4">
        {scenarios.map((scenario) => (
          <div key={scenario.id} className="glass-panel p-5">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <h3 className="type-block-title">{scenario.title}</h3>
                  <span
                    className={`type-small px-2 py-0.5 rounded border font-bold ${scenario.badgeColor}`}
                  >
                    {scenario.badge}
                  </span>
                </div>
                <p className="text-sm text-foreground/80 mb-2">{scenario.description}</p>
                <p className="text-xs text-muted-foreground">
                  <strong>What to observe:</strong> {scenario.observe}
                </p>
              </div>
              <ExerciseStepButton
                stepIndex={scenario.config.step ?? 0}
                prefills={Object.keys(scenario.config).some((k) => k !== 'step' && k !== 'part')}
                onClick={() => handleLoadAndRun(scenario)}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Quiz Link */}
      <div className="glass-panel p-6 border-primary/20">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BookOpen size={24} className="text-primary" aria-hidden="true" />
            <div>
              <h3 className="type-block-title">Test Your Knowledge</h3>
              <p className="text-sm text-muted-foreground">
                Take the PQC quiz to test what you&apos;ve learned about IAM and PQC migration.
              </p>
            </div>
          </div>
          <RoleButton
            emphasis="secondary"
            onClick={() => navigate('/learn/quiz?category=iam-pqc')}
            className="flex items-center gap-2 px-4 py-2 max-md:min-h-touch"
          >
            Take Quiz <ArrowRight size={14} aria-hidden="true" />
          </RoleButton>
        </div>
      </div>
    </div>
  )
}
