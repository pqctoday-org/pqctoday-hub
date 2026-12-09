// SPDX-License-Identifier: AGPL-3.0-only
import type { FC } from 'react'
import { Link } from 'react-router'
import { ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Expander } from '@/components/grammar'

interface Props {
  onNavigateToWorkshop?: (step?: number) => void
}

interface SbomExercise {
  id: string
  title: string
  prompt: string
  observe: string
  selfCheck: string
  step?: number
  linkTo?: string
  cta: string
}

const EXERCISES: SbomExercise[] = [
  {
    id: 'spdx-vs-vex',
    title: '1. Format Choice Under Mixed Customer Requirements',
    prompt:
      'Your org is standardised on SPDX for license compliance, but a new client demands VEX-linked vulnerability data. Does that force a format migration, or can you keep both?',
    observe:
      'Compare how CycloneDX and SPDX represent the same component in Step 1. SPDX excels at license and provenance workflows, while CycloneDX has native VEX/vulnerability linkage — and many generators emit both formats from the same build.',
    selfCheck:
      'A strong answer avoids an all-or-nothing rewrite: check whether your build pipeline can emit CycloneDX alongside SPDX (or attach OpenVEX/CSAF documents to your SPDX artifacts) and verify that both outputs carry consistent purl identifiers and hashes.',
    step: 0,
    cta: 'Compare the formats',
  },
  {
    id: 'cdx-spdx-crypto-metadata',
    title: '2. Compare CycloneDX vs SPDX Component & Cryptography Metadata',
    prompt:
      'Inspect the same sample package in both CycloneDX and SPDX in Step 1 (SBOM Format Explorer). Map the nine minimum elements (including 2026 hash and license additions) onto each format’s fields, then check whether either base SBOM entry captures cryptographic algorithm or key-length metadata.',
    observe:
      'CycloneDX uses component.supplier.name, component.purl, component.hashes[], and component.licenses[], while SPDX uses PackageSupplier, ExternalRef (purl), checksums[], and licenseDeclared. Dependency graphs live at the document level, and neither base component entry describes cryptographic algorithms or key lengths.',
    selfCheck:
      'Confirm you can locate supplier, version, purl, hash, and license in both JSON excerpts and explain why cryptographic properties require CycloneDX’s CBOM extension (covered in the CBOM module) rather than a plain SBOM.',
    step: 0,
    cta: 'Compare formats & fields',
  },
  {
    id: 'multi-layer-container-sbom',
    title: '3. Choose Generators for a Multi-Language Container',
    prompt:
      'You need an SBOM for a container image built from a Python base with a compiled Java service inside it. Which tool(s) do you run, and do they agree on a format?',
    observe:
      'In Step 2 (Generation Tool Picker), compare container-image scanners with ecosystem-native generators (Python and Maven). Image scanners inspect OS packages and installed layers, whereas build-time generators see lock files and exact build-time dependencies.',
    selfCheck:
      'Check that your plan combines a container-image generator with build-time Python/Maven SBOM output (or verifies that one tool covers all layers), standardises on one output format for downstream ingestion, and verifies supplier, version, hash, and dependency fields in your actual build.',
    step: 1,
    cta: 'Pick generation tools',
  },
  {
    id: 'sbom-cbom-bridge',
    title: '4. Bridge SBOM Dependencies to a CBOM',
    prompt:
      'Your CBOM effort is missing software dependency relationships for a crypto library. Which existing artifact could contribute that information, and what other evidence would you still need?',
    observe:
      'An SBOM supplies component versions, purls, hashes, and package dependency graphs (which application depends on which crypto library), but it does not record runtime algorithms, key sizes, TLS cipher suites, or certificate chains.',
    selfCheck:
      'A complete bridge pairs SBOM dependency graphs with CBOM cryptographic asset records (algorithms, key lengths, certificates, protocols) discovered from source, configuration, certificate stores, or network telemetry — then validates both in your own pipeline.',
    linkTo: '/learn/cbom',
    cta: 'Open CBOM module',
  },
]

export const SbomExercises: FC<Props> = ({ onNavigateToWorkshop }) => (
  <div className="space-y-3">
    <p className="text-sm text-muted-foreground">
      Apply each idea in the workshop. There&apos;s no single right answer — reason through the
      trade-off, compare it with the example, and confirm the requirements and output for your own
      tools.
    </p>
    {EXERCISES.map((ex) => (
      <div key={ex.id} className="glass-panel p-4 space-y-3">
        <h3 className="type-block-title">{ex.title}</h3>
        <p className="text-sm text-foreground">{ex.prompt}</p>
        <p className="type-small text-muted-foreground">
          <strong>What to observe:</strong> {ex.observe}
        </p>
        <Expander title="Self-check rubric" compact>
          <p className="type-small text-muted-foreground pt-1">{ex.selfCheck}</p>
        </Expander>
        <div>
          {ex.linkTo ? (
            <Link
              to={ex.linkTo}
              className="inline-flex items-center gap-1.5 rounded-md border border-primary px-3 py-1.5 text-sm font-medium text-primary hover:bg-primary/10 transition-colors"
            >
              {ex.cta} <ArrowRight size={13} />
            </Link>
          ) : (
            <Button
              variant="outline"
              size="sm"
              onClick={() => onNavigateToWorkshop?.(ex.step)}
              className="gap-1.5 border-primary text-primary hover:bg-primary/10"
            >
              {ex.cta} <ArrowRight size={13} />
            </Button>
          )}
        </div>
      </div>
    ))}
  </div>
)
