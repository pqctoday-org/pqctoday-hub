// SPDX-License-Identifier: AGPL-3.0-only
import React from 'react'
import { Play, BookOpen, ArrowRight } from 'lucide-react'
import { useNavigate } from 'react-router'
import { Button } from '@/components/ui/button'

export interface WorkshopConfig {
  step: number
}

interface APISecurityExercisesProps {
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
  productionCheck: string
  config: WorkshopConfig
}

export const APISecurityExercises: React.FC<APISecurityExercisesProps> = ({
  onNavigateToWorkshop,
  onSetWorkshopConfig,
}) => {
  const navigate = useNavigate()

  const scenarios: Scenario[] = [
    {
      id: 'decode-jwt',
      title: '1. Decode a JWT and identify the signing algorithm',
      description:
        'Paste a JWT into the inspector and examine the JOSE header. Identify the algorithm, token type, and claims. Switch between sample ES256 and ML-DSA-65 tokens to compare signature sizes.',
      badge: 'JWT Inspector',
      badgeColor: 'bg-primary/20 text-primary border-primary/50',
      observe:
        'The header is the only part that changes between algorithms. The ES256 signature is ~85 base64url characters while the ML-DSA-65 signature is ~4,412 characters (3,309 × 4 ÷ 3 = 4,412 in base64url).',
      productionCheck:
        'Decision & evidence: Inventory every token issuer and verifier allowlist; verify that production verifiers resolve keys from a configured JWKS and pin expected algorithms per key rather than trusting the header alg claim.',
      config: { step: 0 },
    },
    {
      id: 'pqc-sign',
      title: '2. Sign a JWT with ML-DSA-65 and compare with ES256',
      description:
        'Select an algorithm, generate a keypair, edit the payload claims, and sign. Compare the resulting JWT sizes between ES256 and ML-DSA-65. Note the verification status display.',
      badge: 'PQC Signing',
      badgeColor: 'bg-secondary/20 text-secondary border-secondary/50',
      observe:
        'The JWT structure is identical for both algorithms. Only the signature length differs dramatically: ~300 B total for ES256 vs ~4,700 B for ML-DSA-65.',
      productionCheck:
        'Decision & evidence: Confirm your identity provider, JOSE library, and KMS/HSM support RFC 9964 AKP JWKs and ML-DSA signing/verification, and retain interoperability test traces between issuer and resource servers.',
      config: { step: 1 },
    },
    {
      id: 'hybrid-jwt',
      title: '3. Create a hybrid JWT with dual signatures',
      description:
        'Create the nested JWT sample and inspect its ES256 inner token and ML-DSA-65 outer token. Compare with the separate composite-signature mode.',
      badge: 'Hybrid JWT',
      badgeColor: 'bg-warning/20 text-warning border-warning/50',
      observe:
        'The nested sample base64url-encodes the complete inner JWT again as the outer payload, so its size is not the simple sum of two token lengths. Inspect the actual character counts displayed by the sample. An unmodified classical-only verifier cannot validate the outer algorithm; an explicitly defined intermediary path would need to handle the nesting, and accepting only the inner classical signature does not provide PQC protection.',
      productionCheck:
        'Decision & evidence: Decide whether your transition uses dual-endpoint rollout, nested JWTs (requiring both layers verified), or draft composite signatures, and test negative cases where one signature is corrupted to prove verifiers reject partial validation.',
      config: { step: 2 },
    },
    {
      id: 'jwe-encrypt',
      title: '4. Encrypt a JWT payload with HPKE and ML-KEM',
      description:
        'Encrypt a JWT payload as an HPKE JWE (draft-ietf-jose-hpke-pq-pqt-02): generate an ML-KEM-768 recipient key, build a protected header with only "alg" and "kid", let HPKE seal the payload, and assemble the five JWE parts. Decrypt it, switch to the HPKE-9 hybrid (ML-KEM-768 + X25519) and compare the sizes, then decrypt the draft\'s own published example.',
      badge: 'JWE Encryption',
      badgeColor: 'bg-destructive/20 text-destructive border-destructive/50',
      observe:
        'JWE keeps its 5 parts (vs 3 for JWS), but in HPKE Integrated Encryption the IV and tag are empty: the Encrypted Key carries the HPKE encapsulated secret (1,088 B for ML-KEM-768, 1,120 for the hybrid) and the GCM tag sits inside the ciphertext.',
      productionCheck:
        'Decision & evidence: Track IETF publication status before locking production JWE formats; verify whether confidentiality is required at the token layer (HNDL exposure) or already covered by hybrid TLS, and keep recipient private keys non-extractable in your HSM/KMS.',
      config: { step: 3 },
    },
    {
      id: 'size-analysis',
      title: '5. Analyze token sizes across 7 algorithms',
      description:
        'Edit the JWT payload and observe how total token size changes across all the signing algorithms. Note the segmented bar chart showing header, payload, and signature proportions. Identify which algorithms would use most of a configured HTTP header limit (limits vary; the 8 KB bar in the lesson is only an example budget).',
      badge: 'Size Analyzer',
      badgeColor: 'bg-success/20 text-success border-success/50',
      observe:
        'SLH-DSA-SHA2-128s produces the largest signature (7,856 B) but the smallest public key (32 B). ML-DSA-65 sits in the middle (NIST Level 3, 3,309 B signature). Only classical algorithms fit comfortably in standard HTTP headers.',
      productionCheck:
        'Decision & evidence: Measure actual Authorization and DPoP header lines against configured per-header and aggregate limits on your API gateways, load balancers, and CDNs before choosing self-contained PQC JWTs versus reference tokens.',
      config: { step: 4 },
    },
    {
      id: 'matrix-audit',
      title: '6. Audit the JOSE Protocol Matrix and evidence scope',
      description:
        'Inspect the JOSE row of the PQC Protocol Matrix against primary IETF references (RFC 9964, RFC 9864, and active JOSE/COSE drafts). Identify which claims are backed by finalized RFCs versus working-group drafts.',
      badge: 'Matrix Audit',
      badgeColor: 'bg-accent/20 text-accent border-accent/50',
      observe:
        'ML-DSA for JOSE is finalized in RFC 9964, while SLH-DSA, composite signatures, and HPKE PQ JWE remain IETF drafts. Standardizing a format does not prove library or gateway interoperability.',
      productionCheck:
        'Decision & evidence: Separate specification maturity from vendor deployment readiness in procurement and architecture reviews; require versioned library release notes and live interop test results rather than draft citations alone.',
      config: { step: 5 },
    },
    {
      id: 'attack-lab',
      title: '7. Break a JWT verifier',
      description:
        'Issue a real ML-DSA-65 access token, then try five attacks on it: "alg": "none", edited claims under the original signature, a token minted for another API, an expired token, and an ID token presented as an access token. Compare what a strict RFC 8725 validator and a naive verifier each accept.',
      badge: 'Attack Lab',
      badgeColor: 'bg-destructive/20 text-destructive border-destructive/50',
      observe:
        'The naive verifier is fooled by four of the five attacks, including a token with no signature at all. Only edited claims fail on the signature; every other attack is stopped by a check the API must do itself: pinning the algorithm, the audience, the expiry and the token type. Changing the signature algorithm to ML-DSA fixes none of them.',
      productionCheck:
        'Decision & evidence: Add automated negative-case tests (alg:none, wrong aud, wrong typ, expired token, key confusion) to your API CI pipeline so PQC migration preserves RFC 8725 validation invariants.',
      config: { step: 6 },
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
          Work through these scenarios to understand JWT structure, PQC signing, hybrid tokens, JWE
          encryption, and size trade-offs. Each exercise opens the matching Workshop step &mdash;
          click &quot;Load &amp; Run&quot; to begin.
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
                    className={`text-xs font-semibold tracking-wide px-2 py-0.5 rounded border ${scenario.badgeColor}`}
                  >
                    {scenario.badge}
                  </span>
                </div>
                <p className="text-sm text-foreground/80 mb-2">{scenario.description}</p>
                <p className="text-xs text-muted-foreground mb-1">
                  <strong>What to observe:</strong> {scenario.observe}
                </p>
                <p className="text-xs text-muted-foreground">
                  <strong>{scenario.productionCheck.split(':')[0]}:</strong>
                  {scenario.productionCheck.slice(scenario.productionCheck.indexOf(':') + 1)}
                </p>
              </div>
              <Button
                variant="ghost"
                onClick={() => handleLoadAndRun(scenario)}
                className="max-md:min-h-touch btn inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground flex items-center gap-2 px-4 py-2 shrink-0"
              >
                <Play size={14} fill="currentColor" /> Load &amp; Run
              </Button>
            </div>
          </div>
        ))}
      </div>

      {/* Quiz Link */}
      <div className="glass-panel p-6 border-primary/20">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BookOpen size={24} className="text-primary" />
            <div>
              <h3 className="type-block-title">Test Your Knowledge</h3>
              <p className="text-sm text-muted-foreground">
                Take the PQC quiz to test what you&apos;ve learned about API security and JWT
                migration.
              </p>
            </div>
          </div>
          <Button
            variant="ghost"
            onClick={() => navigate('/learn/quiz?category=api-security-jwt')}
            className="max-md:min-h-touch btn inline-flex items-center justify-center rounded-md border border-border bg-muted px-4 py-2 text-sm font-semibold text-foreground hover:bg-muted/80 flex items-center gap-2 px-4 py-2"
          >
            Take Quiz <ArrowRight size={14} />
          </Button>
        </div>
      </div>
    </div>
  )
}
