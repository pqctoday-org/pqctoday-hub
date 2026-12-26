// SPDX-License-Identifier: AGPL-3.0-only
import { useState } from 'react'
import { FileJson, Check } from 'lucide-react'
import { RoleButton } from '@/components/grammar'
import {
  SAMPLE_COMPONENTS,
  SBOM_DOCUMENT_META,
  type SampleComponent,
} from '../data/sampleComponents'

/**
 * SBOM Format Explorer — render a generic software component (not a
 * cryptographic asset — that comparison belongs to the CBOM module's Format
 * Chooser) as SPDX vs CycloneDX, mapping NTIA's seven 2021 minimum elements
 * plus the 2026-update elements with a natural per-component home (hash,
 * license) onto each format's actual fields. The remaining seven 2026
 * additions are document-level SBOM-generation metadata (tool name/version,
 * data format name/version, generation context, author signature) with no
 * per-component representation, so they aren't part of this comparison.
 */

function cycloneDX(c: SampleComponent) {
  return {
    'bom-ref': c.id,
    type: 'library',
    name: c.name,
    version: c.version,
    supplier: { name: c.supplier },
    purl: c.purl,
    licenses: [{ license: { id: c.license } }],
    hashes: [{ alg: 'SHA-256', content: c.hash.replace('sha256:', '') }],
  }
}

function spdx(c: SampleComponent) {
  return {
    SPDXID: `SPDXRef-${c.id}`,
    name: c.name,
    versionInfo: c.version,
    supplier: `Organization: ${c.supplier}`,
    licenseDeclared: c.license,
    externalRefs: [
      { referenceCategory: 'PACKAGE-MANAGER', referenceType: 'purl', referenceLocator: c.purl },
    ],
    checksums: [{ algorithm: 'SHA256', checksumValue: c.hash.replace('sha256:', '') }],
  }
}

const ELEMENT_MAP: { element: string; cdx: string; spdx: string; addedIn2026?: boolean }[] = [
  { element: 'Supplier Name', cdx: 'component.supplier.name', spdx: 'supplier' },
  { element: 'Component Name', cdx: 'component.name', spdx: 'name' },
  { element: 'Version of the Component', cdx: 'component.version', spdx: 'versionInfo' },
  { element: 'Other Unique Identifiers', cdx: 'component.purl', spdx: 'externalRefs[] (purl)' },
  { element: 'Dependency Relationship', cdx: 'dependencies[]', spdx: 'relationships[]' },
  { element: 'Author of SBOM Data', cdx: 'metadata.authors[]', spdx: 'creationInfo.creators' },
  { element: 'Timestamp', cdx: 'metadata.timestamp', spdx: 'creationInfo.created' },
  {
    element: 'Component Hash (algorithm + value)',
    cdx: 'component.hashes[]',
    spdx: 'checksums[]',
    addedIn2026: true,
  },
  {
    element: 'Component License',
    cdx: 'component.licenses[]',
    spdx: 'licenseDeclared',
    addedIn2026: true,
  },
]

export function SbomFormatExplorer() {
  const [pick, setPick] = useState(SAMPLE_COMPONENTS[0].id)
  const component = SAMPLE_COMPONENTS.find((c) => c.id === pick) ?? SAMPLE_COMPONENTS[0]

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-border bg-card p-4">
        <div className="mb-1 flex items-center gap-2">
          <FileJson size={18} className="text-primary" />
          <h3 className="type-block-title">SPDX vs CycloneDX for a generic component</h3>
        </div>
        <p className="text-sm text-muted-foreground">
          Same package, both formats. Neither of these two component entries describes cryptographic
          properties — that&apos;s the CBOM module&apos;s job, one layer up. These are illustrative
          excerpts: dependency relationships are represented elsewhere in a complete BOM document.
        </p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {SAMPLE_COMPONENTS.map((c) => {
            const selected = pick === c.id
            return (
              <RoleButton
                key={c.id}
                dense
                emphasis={selected ? 'primary' : 'secondary'}
                aria-pressed={selected}
                onClick={() => setPick(c.id)}
              >
                {c.name}
              </RoleButton>
            )
          })}
        </div>
      </div>

      <div className="grid gap-2 lg:grid-cols-2">
        <div className="rounded-2xl border border-border bg-card p-3">
          <div className="mb-2 text-xs font-semibold text-status-success">
            CycloneDX component entry
          </div>
          <pre className="overflow-x-auto whitespace-pre-wrap break-words type-small leading-snug text-foreground/90">
            {JSON.stringify(cycloneDX(component), null, 2)}
          </pre>
        </div>
        <div className="rounded-2xl border border-border bg-card p-3">
          <div className="mb-2 text-xs font-semibold text-status-info">SPDX 2.3 package entry</div>
          <pre className="overflow-x-auto whitespace-pre-wrap break-words type-small leading-snug text-foreground/90">
            {JSON.stringify(spdx(component), null, 2)}
          </pre>
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card p-4">
        <h3 className="type-block-title mb-2">
          Example mappings for ten minimum elements (hash algorithm and value share a row)
        </h3>
        <div className="space-y-1">
          {ELEMENT_MAP.map((m) => (
            <div
              key={m.element}
              className="flex flex-wrap items-center justify-between text-xs gap-x-2 gap-y-0.5"
            >
              <span className="text-foreground w-40 shrink-0 flex items-center gap-1.5">
                {m.element}
                {m.addedIn2026 && (
                  <span className="rounded bg-status-info/15 px-1 py-0.5 type-small font-semibold text-status-info">
                    2026
                  </span>
                )}
              </span>
              <span className="min-w-0 flex-1 break-all text-muted-foreground text-right">
                CDX <code>{m.cdx}</code>
              </span>
              <span className="min-w-0 flex-1 break-all text-muted-foreground text-right">
                SPDX <code>{m.spdx}</code>
              </span>
              <Check size={12} className="text-status-success shrink-0" />
            </div>
          ))}
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          Two elements — <strong>Author of SBOM Data</strong> and <strong>Timestamp</strong> — live
          at the document level, not per component:{' '}
          <code>
            Author: {SBOM_DOCUMENT_META.author}; Timestamp: {SBOM_DOCUMENT_META.created}
          </code>
          . The author is the organization or person that creates the SBOM data, not the tool. The
          2026 update records the tool separately, as SBOM Tool Name and SBOM Tool Version:{' '}
          <code>
            {SBOM_DOCUMENT_META.toolName}, {SBOM_DOCUMENT_META.toolVersion}
          </code>
          . The two <span className="text-status-info">2026</span>-tagged rows show fields the 2026
          update adds. Element names follow the 2021 baseline; CISA&apos;s Appendix B renames four
          of them (see the 2026 update section).
        </p>
      </div>
    </div>
  )
}
