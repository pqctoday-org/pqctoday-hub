// SPDX-License-Identifier: AGPL-3.0-only
import type { FC } from 'react'
import { ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Expander } from '@/components/grammar'

interface Props {
  onNavigateToWorkshop?: (step?: number) => void
}

const EXERCISES: { prompt: string; selfCheck: string; step: number; cta: string }[] = [
  {
    prompt:
      'Your org already runs Qualys, a CSPM, and an SBOM pipeline. Which discovery layers are still blind, and what is the minimal net-new scan?',
    selfCheck:
      'External vulnerability scans cover reachable TLS listeners, CSPM covers cloud KMS/config metadata, and SBOM lists declared package dependencies — leaving source-code cryptographic calls, statically bundled container binaries, internal east-west listeners (unless internal scanner appliances are deployed), and HSM key stores uncovered. A minimal net-new addition targets source and binary crypto discovery plus HSM/KMS key-store queries rather than duplicating existing network scans.',
    step: 0,
    cta: 'Map your coverage',
  },
  {
    prompt:
      'A team needs a CBOM but is standardized on SPDX for SBOMs. Walk the trade-off and reach a recommendation.',
    selfCheck:
      'A sound recommendation notes that CycloneDX natively models cryptographic assets (algorithms, key sizes, certificates, protocols) via its CBOM schema, whereas released SPDX 3.0.1 has no dedicated crypto-asset model. Keeping SPDX for license/SBOM compliance while emitting CycloneDX CBOMs (or adopting dual-format generation linked by purl) avoids blocking crypto inventory.',
    step: 1,
    cta: 'Use the Format Chooser',
  },
  {
    prompt:
      'Run the sample name-rule check over a mixed inventory. Explain why the legacy appliance returns "unknown" rather than "rule-accepted" — and what a production OPA/Rego policy must verify beyond algorithm names.',
    selfCheck:
      'The legacy appliance returns "unknown" because its algorithm/key metadata is missing or unmapped, so an allowlist rule cannot confirm compliance. A production policy must treat unknown/missing fields as review-required failures and check key sizes, modes, certificate validity, curve parameters, and protocol versions — not just algorithm name strings.',
    step: 2,
    cta: 'Run the policy check',
  },
  {
    prompt:
      'The same ECDSA public key appears in an HSM, two X.509 certificates (initial and renewed), and an active TLS handshake under different local labels. What shared content-derived fingerprint and normalization metadata are required to correlate them — and what does a match still leave unproven?',
    selfCheck:
      'Correlation requires recomputing a canonical public-key fingerprint (such as SHA-256 over normalized SubjectPublicKeyInfo DER bytes) from each source that exports the public key, alongside normalized algorithm/curve identifiers and source provenance. A canonical SPKI match shows the records share the same public key, while private-key copy count, hardware residency and control at a given endpoint still require attestation or a live signature challenge.',
    step: 3,
    cta: 'Correlate the key',
  },
]

export const CbomExercises: FC<Props> = ({ onNavigateToWorkshop }) => (
  <div className="space-y-3">
    <p className="text-sm text-muted-foreground">
      Apply each idea in the workshop. There&apos;s no single right answer — reason through the
      trade-off, then check it against the tool.
    </p>
    {EXERCISES.map((ex, i) => (
      <div key={i} className="glass-panel p-4 space-y-3">
        <p className="text-sm text-foreground">{ex.prompt}</p>
        <Expander title="Self-check rubric" compact>
          <p className="type-small text-muted-foreground pt-1">{ex.selfCheck}</p>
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
