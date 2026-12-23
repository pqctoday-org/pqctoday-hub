// SPDX-License-Identifier: AGPL-3.0-only
import type { FC } from 'react'
import { ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Expander } from '@/components/grammar'

interface Props {
  onNavigateToWorkshop?: (step?: number) => void
}

const EXERCISES: { prompt: string; explanation: string; step: number; cta: string }[] = [
  {
    prompt:
      'A sample scanner reports "CKM_ECDSA_SHA256" and a sample JWT record reports "ES256". Use the normalizer to compare their algorithm families. What do those labels tell you, and what additional information would you need before linking the records to the same signing key? Why does "RSA2048" alone leave its signing profile unspecified?',
    explanation:
      'Matching algorithm labels or families does not establish key identity. ES256 specifies P-256 with SHA-256; CKM_ECDSA_SHA256 does not by itself select the key’s curve. Likewise, "RSA2048" gives key size and family but omits padding (PSS vs PKCS#1 v1.5) and hash algorithm. In production tools, inspect key parameters, public-key fingerprints computed over a comparable representation, and record provenance before linking keys. This normalizer resolves names; it does not verify that two records contain the same key.',
    step: 0,
    cta: 'Use the Algorithm Normalizer',
  },
  {
    prompt:
      'Your certificate inventory lists a curve as "secp256r1"; a network capture reports "P-256" for the same handshake. Are these the same curve — and what in the registry (OID and listed aliases) proves it?',
    explanation:
      'Yes — "secp256r1" (SEC 2), "P-256" (NIST FIPS 186), and "prime256v1" (ANSI X9.62) are aliases for the exact same 256-bit prime-field elliptic curve, identified by OID 1.2.840.10045.3.1.7. The registry has one entry per naming source, each with that OID and listing the other two names as aliases. Normalizing aliases to one canonical OID prevents duplicate inventory rows and missed Shor-vulnerable findings, though matching curve names alone still does not prove two captures used the same key pair.',
    step: 1,
    cta: 'Use the Curve Lookup',
  },
]

export const CryptoRegistryExercises: FC<Props> = ({ onNavigateToWorkshop }) => (
  <div className="space-y-3">
    <p className="text-sm text-muted-foreground">
      Apply each idea in the workshop. Distinguish what the tool resolves from information it does
      not receive or verify.
    </p>
    {EXERCISES.map((ex, i) => (
      <div key={i} className="glass-panel p-4 space-y-3">
        <p className="text-sm text-foreground">{ex.prompt}</p>
        <Expander title="Self-check rubric" compact>
          <p className="type-small text-muted-foreground pt-1">{ex.explanation}</p>
        </Expander>
        <div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onNavigateToWorkshop?.(ex.step)}
            className="gap-1.5 border-primary text-primary hover:bg-primary/10"
          >
            {ex.cta} <ArrowRight size={13} />
          </Button>
        </div>
      </div>
    ))}
  </div>
)
