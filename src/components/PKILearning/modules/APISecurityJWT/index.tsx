// SPDX-License-Identifier: AGPL-3.0-only
import { SECTION_QUESTIONS } from './data/sectionQuestions'
import type { FC } from 'react'
import { Search, PenLine, Layers, Lock, BarChart3, Activity, ShieldAlert } from 'lucide-react'
import { APISecurityIntroduction } from './components/APISecurityIntroduction'
import { APISecurityExercises } from './components/APISecurityExercises'
import { JwtTokenSizeVisual } from './components/APISecurityVisuals'
import { JWTInspector } from './workshop/JWTInspector'
import { PQCJWTSigning } from './workshop/PQCJWTSigning'
import { HybridJWT } from './workshop/HybridJWT'
import { JWEEncryption } from './workshop/JWEEncryption'
import { TokenSizeAnalyzer } from './workshop/TokenSizeAnalyzer'
import { JOSEProtocolMatrixAudit } from './workshop/JOSEProtocolMatrixAudit'
import { JWTAttackLab } from './workshop/JWTAttackLab'
import { ModuleShell, type WorkshopPart } from '@/components/PKILearning/common/ModuleShell'
import { ModuleVisualTab } from '@/components/PKILearning/common/ModuleVisualTab'
import manifest from './manifest'

const PARTS: WorkshopPart[] = [
  {
    id: 'jwt-inspector',
    title: 'Step 1: JWT Inspector',
    description: 'Decode and inspect JWT structure with algorithm vulnerability analysis.',
    icon: Search,
    frame: {
      shows:
        'That a JWT is three base64url parts you can read without any key, which classical or ML-DSA algorithm its header names, and whether that algorithm is quantum-vulnerable.',
      limits:
        'Decoding checks structure only, not a signature, issuer or expiry. The optional check verifies ML-DSA sample tokens against the public IETF test key, so it says nothing about a token from your own issuer.',
      withYourTools:
        "Take a token from your own API's test environment, base64url-decode its first two segments, and note the algorithm in the header and whether the claims in the payload hold data you would not want readable.",
    },
  },
  {
    id: 'pqc-signing',
    title: 'Step 2: PQC JWT Signing',
    description: 'Sign and verify JWTs with ML-DSA algorithms.',
    icon: PenLine,
    frame: {
      shows:
        'A real ML-DSA JWT signed and verified in the browser, with the RFC 9964 algorithm names, the resulting signature sizes, and what happens when one signature byte is flipped.',
      limits:
        'Keys are fresh and held only in the page, with no identity, issuer or key distribution behind them. The JOSE names for SLH-DSA beyond the two in the draft are primitives only, and the checks do not cover token claims.',
      withYourTools:
        'Sign a test token with your own JOSE library using ML-DSA-65, then confirm a second library or service verifies it, and record the token size.',
    },
  },
  {
    id: 'hybrid-jwt',
    title: 'Step 3: Hybrid JWT',
    description:
      'Explore nested and composite JWT samples and their verifier-compatibility limits.',
    icon: Layers,
    frame: {
      shows:
        'Two ways to carry a classical and a PQC signature in one JWT, a nested ES256 inside ML-DSA-65 and a single composite ML-DSA-44-Ed25519 token, with their sizes and what a verifier must check.',
      limits:
        'Neither form works with an unmodified classical verifier. The composite form follows a working-group draft and is experimental. Keys are fresh and only held in the page.',
      withYourTools:
        'Check whether your API gateway and JOSE library can verify an ML-DSA outer token and a composite token, and what its algorithm allowlist does when a classical-only token arrives.',
    },
  },
  {
    id: 'jwe-encryption',
    title: 'Step 4: JWE Encryption',
    description: 'Encrypt JWTs using ML-KEM key agreement.',
    icon: Lock,
    frame: {
      shows:
        'A JWE sealed with HPKE using ML-KEM-768, alone (HPKE-12) or hybrid with X25519 (HPKE-9), step by step, then opened again and checked against the examples published in the draft.',
      limits:
        'Both the browser library and SoftHSM3 run real cryptography, but the draft is still a working-group document and its algorithm names may change. Keys are fresh and held only in the page, so it is not a deployable format.',
      withYourTools:
        'Encrypt one test payload to a recipient key with your JOSE or HPKE library, note the encapsulated key size, and compare the token length with the plaintext.',
    },
  },
  {
    id: 'size-analyzer',
    title: 'Step 5: Token Size Analyzer',
    description: 'Compare JWT sizes across signing algorithms interactively.',
    icon: BarChart3,
    frame: {
      shows:
        'How much larger a compact JWT becomes with each signing algorithm, from ES256 to ML-DSA, SLH-DSA and the composite forms, using browser-measured ML-DSA, SLH-DSA-SHA2-128s and ML-DSA-44-Ed25519 composite signatures and specified sizes for the rest, and the Authorization header line they create.',
      limits:
        'Sizes cover the sample claims you edit and one HTTP/1 header line only. The 4 KiB and 8 KiB markers and the line budget are illustrative references, not limits of any server, cookie or proxy.',
      withYourTools:
        'Find the maximum request header size in your API gateway, load balancer and proxy settings, and compare it with the Authorization line the largest signature would produce.',
    },
  },
  {
    id: 'matrix-audit',
    title: 'Step 6: Matrix Audit',
    description: 'Audit the JOSE row of the PQC Protocol Matrix and propose a patch.',
    icon: Activity,
    frame: {
      shows:
        'How the JOSE row of the PQC Protocol Matrix is checked against an ML-DSA-65 round trip, the latest IETF draft snapshot and library status snapshots, producing a JSON patch of the differences.',
      limits:
        'The draft and library snapshots are fixed files with their own dates, not live queries, and the patch is only a proposal that changes nothing here. The known-answer panel shows which rows use a published reference and which only run a round trip.',
      withYourTools:
        "Compare each JOSE draft and library status shown here with the current IETF datatracker page and your library's release notes before you rely on either.",
    },
  },
  {
    id: 'attack-lab',
    title: 'Step 7: Attack Lab',
    description:
      'Try alg:none, edited claims, wrong audience, expiry and token-type attacks against a strict and a naive verifier.',
    icon: ShieldAlert,
    frame: {
      shows:
        'How five attacks on an ML-DSA-65 access token (alg none, edited claims, wrong audience, expired, wrong token type) are all rejected by a strict RFC 8725 validator, while a naive verifier catches only the edited claims, so a PQC signature alone does not stop the other four.',
      limits:
        'Both verifiers are small teaching implementations over real ML-DSA-65 tokens, not a vetted JWT library. The five scenarios are a selection, not a full list of JWT attacks.',
      withYourTools:
        'Send your own API a token with the wrong audience, an expired time and an alg of none, and confirm each is rejected.',
    },
  },
]

export const APISecurityJWTModule: FC = () => (
  <ModuleShell
    manifest={manifest}
    questions={SECTION_QUESTIONS}
    title="API Security & JWT with PQC"
    description="JWT/JWS/JWE with post-quantum algorithms — ML-DSA signing, ML-KEM key agreement, and OAuth 2.0 migration."
    visual={<ModuleVisualTab moduleId={manifest.id} diagram={<JwtTokenSizeVisual />} />}
    learn={(api) => <APISecurityIntroduction onNavigateToWorkshop={api.goToWorkshop} />}
    exercises={(api) => (
      <APISecurityExercises
        onNavigateToWorkshop={api.goToWorkshop}
        onSetWorkshopConfig={(config) => api.openWorkshopStep(config.step, { ...config })}
      />
    )}
    workshopParts={PARTS}
    renderWorkshopStep={(index, configKey) => {
      switch (index) {
        case 0:
          return <JWTInspector key={`jwt-inspector-${configKey}`} />
        case 1:
          return <PQCJWTSigning key={`pqc-signing-${configKey}`} />
        case 2:
          return <HybridJWT key={`hybrid-jwt-${configKey}`} />
        case 3:
          return <JWEEncryption key={`jwe-encryption-${configKey}`} />
        case 4:
          return <TokenSizeAnalyzer key={`size-analyzer-${configKey}`} />
        case 5:
          return <JOSEProtocolMatrixAudit key={`matrix-audit-${configKey}`} />
        case 6:
          return <JWTAttackLab key={`attack-lab-${configKey}`} />
        default:
          return null
      }
    }}
  />
)
