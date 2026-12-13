// SPDX-License-Identifier: AGPL-3.0-only
import { readAlgorithmLaunch } from '@/data/algorithmLaunch'
import React from 'react'
import { Link } from 'react-router'
import { ExternalLink } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button-variants'
import { JWTInspector } from './workshop/JWTInspector'
import { PQCJWTSigning } from './workshop/PQCJWTSigning'
import { HybridJWT } from './workshop/HybridJWT'
import { JWEEncryption } from './workshop/JWEEncryption'
import { TokenSizeAnalyzer } from './workshop/TokenSizeAnalyzer'
import { JOSEProtocolMatrixAudit } from './workshop/JOSEProtocolMatrixAudit'
import { JWTAttackLab } from './workshop/JWTAttackLab'
import { StepSections, type SectionSpec } from '@/components/Playground/toolFrame/StepSections'

const SECTIONS: Omit<SectionSpec, 'render'>[] = [
  {
    id: 'jwt-inspector',
    title: 'Step 1 — JWT Inspector',
    description: 'Decode and inspect JWT structure, header, payload, and algorithm choices',
  },
  {
    id: 'pqc-signing',
    title: 'Step 2 — PQC JWT Signing',
    description:
      'Sign JWTs with ML-DSA-44/65/87 and SLH-DSA via @noble/post-quantum or softhsmv3 PKCS#11; IETF KAT vectors verified in-browser',
  },
  {
    id: 'hybrid-jwt',
    title: 'Step 3 — Hybrid JWT',
    description:
      'Composite ML-DSA-65+Ed25519 JWT per draft-ietf-jose-pq-composite-sigs-06, checked against its published examples; nested-JWT migration pattern',
  },
  {
    id: 'jwe-encryption',
    title: 'Step 4 — JWE Encryption',
    description:
      'PQ JWE with HPKE Integrated Encryption — HPKE-12 (ML-KEM-768) and HPKE-9 (ML-KEM-768 + X25519) per draft-ietf-jose-hpke-pq-pqt-02, checked against its published examples',
  },
  {
    id: 'token-size',
    title: 'Step 5 — Token Size Analyzer',
    description: 'Compare JWT payload and signature sizes across classical and PQC algorithms',
  },
  {
    id: 'matrix-audit',
    title: 'Step 6 — JOSE Protocol Matrix Audit',
    description:
      'Live KAT suite validating RFC 9964 Appendix A.1 vectors and the published composite and HPKE draft examples',
  },
  {
    id: 'attack-lab',
    title: 'Step 7 — Attack Lab',
    description:
      'alg:none, edited claims, wrong audience, expiry and token-type attacks against a strict (RFC 8725) and a naive verifier, on real ML-DSA-65 tokens',
  },
]

const DEMOS: Record<string, () => React.ReactNode> = {
  'jwt-inspector': () => <JWTInspector />,
  'pqc-signing': () => <PQCJWTSigning />,
  'hybrid-jwt': () => <HybridJWT />,
  'jwe-encryption': () => <JWEEncryption />,
  'token-size': () => <TokenSizeAnalyzer />,
  'matrix-audit': () => <JOSEProtocolMatrixAudit />,
  'attack-lab': () => <JWTAttackLab />,
}

export const APISecurityJWTPlayground: React.FC<{ initialStep?: number }> = ({ initialStep }) => {
  // A link that names an algorithm (X-Wing) opens on the encryption stage; otherwise the tool
  // opens on the first stage. ?step=<n> opens any stage and is kept in the address.
  const launched = Boolean(readAlgorithmLaunch('api-security-jwt'))
  return (
    <div className="space-y-4">
      <div className="rounded-md border border-primary/30 bg-primary/5 p-3 text-sm text-foreground/80">
        Full API Security &amp; JWT workshop — real PQC signing (ML-DSA, SLH-DSA, composite) and
        HPKE-based ML-KEM JWE encryption, which can run entirely inside softhsmv3 via the PQCToday
        candidate PKCS#11 CKM_HPKE mechanism. Keys and tokens live in browser memory for learning;
        in production, verify IdP/KMS key protection, JWKS rotation, and RFC 8725 claim validation
        with your own API gateway and auth tools.{' '}
        <Link
          to="/learn/api-security-jwt?tab=workshop"
          className="text-primary underline underline-offset-2"
        >
          Open the full learn module for guided walkthroughs and quizzes.
        </Link>
      </div>

      <StepSections
        label="API security workshop steps"
        sections={SECTIONS.map((s) => ({ ...s, render: DEMOS[s.id] }))}
        defaultId={launched ? 'jwe-encryption' : 'jwt-inspector'}
        initialStep={initialStep}
      />

      <div className="pt-2 border-t border-border">
        <Link
          to="/learn/api-security-jwt?tab=workshop"
          className={buttonVariants({ variant: 'outline', className: 'gap-1' })}
        >
          Open full module <ExternalLink size={14} aria-hidden="true" />
        </Link>
      </div>
    </div>
  )
}
