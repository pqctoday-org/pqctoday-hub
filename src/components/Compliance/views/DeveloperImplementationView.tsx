// SPDX-License-Identifier: AGPL-3.0-only
/**
 * DeveloperImplementationView — persona-specific For You body for the developer
 * persona on /compliance. Bonus item from the 2026-05-20 page-audit set: the
 * developer For You tab previously rendered the generic ApplicabilityPanel,
 * same view as ops/curious, despite developer being a high-traffic persona on
 * a page in their nav.
 *
 * Layout:
 *   - Profile summary (shared)
 *   - Algorithm coverage strip: which post-quantum algorithm families show up
 *     across the user's applicable frameworks, with deep-link to /algorithms
 *   - Implementation jump bar: openssl-studio, pki-workshop, jose/cose tools
 *   - Standards → implementation table: framework → required algorithms →
 *     test vector / KAT cross-links
 *
 * Reuses useApplicabilityWithPaths so the engine output is identical to other
 * For You views; only rendering differs.
 */
import { DEVELOPER_ROWS, applicableFrameworks } from './forYouSelection'
import { useMemo } from 'react'
import { useNavigate } from 'react-router'
import { Check, Copy } from 'lucide-react'
import { useState } from 'react'
import {
  AccordionGroup,
  BlockFrame,
  CardGrid,
  CodeSection,
  RoleButton,
  StatTiles,
  verbLabel,
} from '@/components/grammar'
import { logEvent, personaLabel } from '@/utils/analytics'
import { useComplianceRefresh } from '../services'
import { ModuleCertificationStatus } from './parts/ModuleCertificationStatus'
import { useApplicabilityWithPaths } from '../../../hooks/useApplicabilityWithPaths'
import type { ApplicabilityResult, UserProfile } from '../../../utils/applicabilityEngine'
import { ProfileEditor } from '../../applicability/parts/ProfileEditor'
import { ProfileSummary } from '../../applicability/parts/ProfileSummary'
import { AssessPromptCard } from '../../applicability/parts/AssessPromptCard'
import { LibraryList } from '../../applicability/parts/ApplicabilityList'
import { libraryData } from '../../../data/libraryData'
import type { ComplianceFramework } from '../../../data/complianceData'
import type { LibraryItem } from '../../../data/libraryData'
import type { ThreatData } from '../../../data/threatsData'
import type { TimelineEvent } from '../../../types/timeline'

interface DeveloperImplementationViewProps {
  profileOverride?: Partial<UserProfile>
  onSelectLibrary?: (item: LibraryItem) => void
  onSelectThreat?: (item: ThreatData) => void
  onSelectTimeline?: (item: TimelineEvent) => void
  onSelectFramework?: (item: ComplianceFramework) => void
}

// Algorithm family → /algorithms deep-link highlight token. Reuses the same
// highlight schema as the executive "View Top 5" button in AlgorithmsView.
export const CI_GATE_YAML = `# .github/workflows/pqc-inventory-review.yml
# Educational family-review example, not a compliance/security verdict.
# Run from this Hub repository checkout; commit cbom.json at its root.
# Reuses package-lock.json (Ajv 8.20.0, ajv-formats 3.0.1) and the vendored
# CycloneDX 1.7 schemas at src/services/cbom/schema/. No inventory scanning.
name: Sample inventory review
on:
  pull_request:
  push:
    branches: [main]
jobs:
  review:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '22.23.1'
          cache: npm
      - name: Install the existing locked validation dependencies
        run: npm ci --ignore-scripts
      - name: Validate and inspect a CycloneDX 1.7 sample
        shell: bash
        run: |
          set -eu
          if ! command -v jq >/dev/null 2>&1; then
            echo "::error::Evaluation failed: jq is unavailable"
            exit 2
          fi
          if ! node <<'NODE'
          const fs = require('node:fs');
          const path = require('node:path');
          try {
            if (require('ajv/package.json').version !== '8.20.0' ||
                require('ajv-formats/package.json').version !== '3.0.1') {
              throw new Error('Expected locked Ajv 8.20.0 and ajv-formats 3.0.1');
            }
            const Ajv = require('ajv');
            const addFormats = require('ajv-formats');
            const schemaDir = path.resolve('src/services/cbom/schema');
            const readSchema = (name) => JSON.parse(fs.readFileSync(path.join(schemaDir, name), 'utf8'));
            // Draft-07 section 7.2 permits format annotations without assertions.
            // These two formats are not implemented by locked ajv-formats 3.0.1.
            const ajv = new Ajv({
              strict: false, allErrors: true,
              formats: { 'iri-reference': true, 'idn-email': true },
            });
            addFormats(ajv);
            const schemas = ['spdx.schema.json', 'jsf-0.82.schema.json', 'cryptography-defs.schema.json', 'bom-1.7.schema.json'].map(readSchema);
            const checkFormats = (schema) => {
              if (!schema || typeof schema !== 'object') return;
              if (typeof schema.format === 'string' && !Object.hasOwn(ajv.formats, schema.format)) {
                throw new Error('Unconfigured schema format: ' + schema.format);
              }
              Object.values(schema).forEach(checkFormats);
            };
            schemas.forEach(checkFormats);
            schemas.slice(0, -1).forEach((schema) => ajv.addSchema(schema));
            const validate = ajv.compile(schemas.at(-1));
            const bom = JSON.parse(fs.readFileSync('cbom.json', 'utf8'));
            if (!validate(bom)) {
              console.error('::error::Evidence incomplete: CycloneDX 1.7 schema invalid');
              console.error(ajv.errorsText(validate.errors));
              process.exitCode = 2;
            } else {
              console.log('CycloneDX 1.7 structural schema passed; iri-reference and idn-email syntax are annotations only, not validated');
            }
          } catch (error) {
            console.error('::error::Evaluation failed: schema setup, input access or JSON parsing failed');
            console.error(error instanceof Error ? error.message : String(error));
            process.exitCode = 2;
          }
          NODE
          then
            exit 2
          fi
          if ! report=$(jq -sc '
            def incomplete($reason): {outcome:"incomplete", reason:$reason};
            if length != 1 then incomplete("Expected exactly one JSON document")
            elif (.[0] | type) != "object" then incomplete("Expected a BOM object")
            else .[0] as $bom |
              if $bom.bomFormat != "CycloneDX" or $bom.specVersion != "1.7"
              then incomplete("This example inspects CycloneDX 1.7 only")
              elif ($bom.components | type) != "array"
              then incomplete("Missing component inventory")
              elif any($bom.components[]; type != "object")
              then incomplete("Unsupported component shape")
              elif any($bom.components[]; has("components") and .components != [])
                or ($bom.metadata.component.components? != null and $bom.metadata.component.components != [])
              then incomplete("Nested component inventory is outside this example")
              else
                # These are sample review targets, NOT an approved/security list.
                ["RSAES-OAEP","RSAES-PKCS1","RSASSA-PKCS1","RSASSA-PSS","ECDSA","ECDH"] as $targets |
                ["ML-KEM","ML-DSA","SLH-DSA","AES"] as $other_examples |
                [$bom.components[] |
                  select(.type == "cryptographic-asset" and .cryptoProperties.assetType == "algorithm") |
                  {ref: .["bom-ref"], name: .name,
                   family: .cryptoProperties.algorithmProperties.algorithmFamily}] as $records |
                [$records[] | select((.family | type) == "string") | select(.family as $f | $targets | index($f))] as $findings |
                [$records[] | select((.family | type) != "string" or (.family as $f | ($targets + $other_examples) | index($f) | not))] as $unknown |
                if ($records | length) == 0 then incomplete("No algorithm-asset evidence")
                elif ($unknown | length) > 0 then
                  {outcome:"incomplete", reason:"Missing or out-of-example algorithm identity", findings:$findings, unassessed:$unknown}
                elif ($findings | length) > 0 then
                  {outcome:"review", findings:$findings, inspected:($records | length)}
                else {outcome:"none", inspected:($records | length)} end
              end
            end' cbom.json); then
            echo "::error::Evaluation failed: JSON parsing, file access or jq evaluation failed; inspect stderr"
            exit 2
          fi
          printf '%s\\n' "$report"
          if ! outcome=$(printf '%s\\n' "$report" | jq -r '.outcome'); then
            echo "::error::Evaluation failed: could not read the review result"
            exit 2
          fi
          case "$outcome" in
            review) echo "::error::Recorded algorithm-family review items; inspect their context"; exit 1 ;;
            incomplete) echo "::error::Evidence incomplete; no clean result established"; exit 2 ;;
            none) echo "No targeted findings in the inspected sample scope; not a compliance or security verdict" ;;
            *) echo "::error::Evaluation failed: unrecognised review outcome"; exit 2 ;;
          esac
`

function DevModuleCertSummary() {
  const { data } = useComplianceRefresh()
  return (
    <ModuleCertificationStatus
      records={data ?? []}
      closingNote="These catalogue records are not your dependency inventory. The CI example reviews only the structured algorithm-family evidence supplied in its sample input."
    />
  )
}

function CIGateSnippet() {
  const [copied, setCopied] = useState(false)
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(CI_GATE_YAML)
      setCopied(true)
      logEvent('Compliance', 'CI Gate Copied', personaLabel('developer'))
      setTimeout(() => setCopied(false), 1500)
    } catch {
      /* clipboard unavailable */
    }
  }

  return (
    <BlockFrame
      title="Inspect inventory evidence in CI"
      description="Schema validation and scoped family review; supply a CycloneDX 1.7 input"
      dataAttrs={{ 'data-section-id': 'developer-ci-gate' }}
      className="scroll-mt-20"
    >
      <div>
        <RoleButton dense onClick={handleCopy} aria-label="Copy CI gate YAML">
          {copied ? <Check size={12} aria-hidden="true" /> : <Copy size={12} aria-hidden="true" />}
          {copied ? 'Copied' : 'Copy YAML'}
        </RoleButton>
      </div>
      <CodeSection code={CI_GATE_YAML} language="yaml" />
      <p className="type-small text-muted-foreground">
        Run this workflow in this Hub repository with cbom.json at the repository root. It uses Node
        22.23.1, the existing lockfile’s Ajv 8.20.0 / ajv-formats 3.0.1 and all four vendored
        schemas in src/services/cbom/schema/. All vendored Draft-07 structural schema constraints
        run before the unchanged top-level family-review rule. Invalid schema, missing identities,
        unsupported nested inventories and evaluation errors exit 2; recorded review items exit 1;
        no targeted finding exits 0. The optional iri-reference and idn-email formats are
        annotations only: their string types are checked, but their IRI/email syntax is not.
        Supported formats such as date-time remain checked; an unconfigured format makes evaluation
        fail. Structural schema validity establishes document structure, not truthful inventory,
        correct cryptography, hybrid binding or deployed security. With your production tools,
        generate and review the inventory, retain the validator versions and results, and assess
        each item’s component, protocol context and migration plan. No targeted finding is not an
        approval.
      </p>
    </BlockFrame>
  )
}

// Family chip → /algorithms target. A family with one representative
// parameter set opens it directly via `?algo=<algorithm_id>` (ids verified
// against pqc_complete_algorithm_reference_09292026.csv); families whose
// chip stands for several sets keep the `highlight` family filter.
const ALG_LINK: Record<string, { algo: string } | { highlight: string }> = {
  'ML-KEM': { algo: 'ml-kem-768' },
  'ML-DSA': { algo: 'ml-dsa-65' },
  'SLH-DSA': { algo: 'slh-dsa-sha2-128s' },
  Falcon: { algo: 'fn-dsa-512' },
  XMSS: { highlight: 'XMSS' },
  'LMS/HSS': { highlight: 'LMS' },
  HQC: { highlight: 'HQC' },
}

const IMPLEMENTATION_LINKS = [
  {
    label: 'OpenSSL Studio',
    desc: 'Live OpenSSL 3.6 CLI with PQC providers loaded',
    to: '/openssl',
  },
  {
    label: 'PKI Workshop',
    desc: 'Build a CA hierarchy with ML-DSA / hybrid certs',
    to: '/playground/pki-workshop',
  },
  {
    label: 'JOSE / JWT Workshop',
    desc: 'RFC 9964 ML-DSA signatures (JOSE/COSE); PQ KEM encryption still an IETF draft',
    to: '/learn/api-security-jwt',
  },
]

function pickAlgFamilies(items: LibraryItem[]): Map<string, LibraryItem[]> {
  const m = new Map<string, LibraryItem[]>()
  for (const item of items) {
    const families = (item.algorithmFamily || '')
      .split(/[;,]/)
      .map((s) => s.trim())
      .filter(Boolean)
    for (const family of families) {
      const bucket = m.get(family) ?? []
      bucket.push(item)
      m.set(family, bucket)
    }
  }
  return m
}

export function DeveloperImplementationView({
  profileOverride,
  onSelectLibrary,
  onSelectFramework,
}: DeveloperImplementationViewProps) {
  const navigate = useNavigate()
  const { profile, isEmpty, frameworks } = useApplicabilityWithPaths(profileOverride)
  const applicable: ComplianceFramework[] = useMemo(
    () => applicableFrameworks(frameworks),
    [frameworks]
  )

  // Collect library refs that appear across applicable frameworks → resolve
  // to LibraryItem records → group by algorithm family.
  const relevantRefIds = useMemo(() => {
    const ids = new Set<string>()
    for (const fw of applicable) {
      for (const r of fw.libraryRefs ?? []) ids.add(r)
    }
    return ids
  }, [applicable])

  const relevantLibrary = useMemo(
    () => libraryData.filter((it) => relevantRefIds.has(it.referenceId)),
    [relevantRefIds]
  )

  const byFamily = useMemo(() => pickAlgFamilies(relevantLibrary), [relevantLibrary])
  const familyEntries = useMemo(
    () =>
      Array.from(byFamily.entries())
        .map(([family, items]) => ({ family, items }))
        .sort((a, b) => b.items.length - a.items.length),
    [byFamily]
  )

  if (isEmpty) {
    return (
      <div className="space-y-3">
        <ProfileEditor
          profile={profile}
          message="Set your stack first — pick an industry and country so we can match required algorithms to library implementations and test vectors."
        />
        <AssessPromptCard
          title="Want algorithm-level recommendations? Take the full assessment."
          body="Capturing your crypto stack and toolchain choices sharpens the library and KAT suggestions on this view."
        />
      </div>
    )
  }

  // One accordion item per framework: its library documents open in the record viewer.
  const asResult = (item: LibraryItem): ApplicabilityResult<LibraryItem> => ({
    item,
    tier: 'informational',
    reason: '',
  })
  const standardsItems = applicable.slice(0, DEVELOPER_ROWS).map((fw) => {
    const docs = libraryData.filter((it) => (fw.libraryRefs ?? []).includes(it.referenceId))
    return {
      id: fw.id,
      title: `${fw.label} — ${fw.deadline || 'no deadline'}`,
      content: (
        <div className="flex flex-col gap-2">
          {onSelectFramework && (
            <div>
              <RoleButton
                dense
                onClick={() => onSelectFramework(fw)}
                aria-label={`${verbLabel('open')} ${fw.label}`}
              >
                {verbLabel('open')}
              </RoleButton>
            </div>
          )}
          <LibraryList
            title={`Library documents for ${fw.label}`}
            hideTitle
            results={docs.slice(0, 6).map(asResult)}
            emptyThing="library cross-references"
            description={docs.length > 6 ? `+${docs.length - 6} more` : undefined}
            onSelect={onSelectLibrary}
          />
        </div>
      ),
    }
  })

  return (
    <div className="space-y-4">
      <div data-section-id="profile-summary" className="scroll-mt-20">
        <ProfileSummary profile={profile} editable />
      </div>

      {/* ── Algorithm coverage strip ─────────────────────────────── */}
      <StatTiles
        title="Algorithm coverage"
        hideTitle={false}
        description={
          familyEntries.length === 0
            ? 'No algorithm-tagged library docs matched your applicable frameworks yet. Add an industry and country to your profile and we will rebuild this list.'
            : 'Post-quantum families that show up across your applicable standards'
        }
        dataAttrs={{ 'data-section-id': 'developer-algorithm-coverage' }}
        className="scroll-mt-20"
        status={familyEntries.length === 0 ? 'empty' : 'ready'}
        emptyThing="algorithm families"
        emptyReason="does-not-apply"
        tiles={familyEntries.slice(0, 12).map(({ family, items }) => {
          const target = ALG_LINK[family] // eslint-disable-line security/detect-object-injection
          const href = !target
            ? '/algorithms'
            : 'algo' in target
              ? `/algorithms?algo=${encodeURIComponent(target.algo)}`
              : `/algorithms?tab=detailed&highlight=${encodeURIComponent(target.highlight)}`
          return {
            id: family,
            label: family,
            value: String(items.length),
            hint: `document${items.length === 1 ? '' : 's'}`,
            title: `${items.length} document${items.length === 1 ? '' : 's'} reference ${family}`,
            onSelect: () => navigate(href),
          }
        })}
      />

      {/* ── Implementation jump bar ─────────────────────────────── */}
      <CardGrid
        title="Implementation jump bar"
        description="Open the tools you actually use"
        dataAttrs={{ 'data-section-id': 'developer-implementation-jump' }}
        className="scroll-mt-20"
        cards={IMPLEMENTATION_LINKS.map(({ label, desc, to }) => ({
          id: to,
          title: label,
          body: <p className="type-small text-muted-foreground">{desc}</p>,
          action: {
            label: verbLabel('open'),
            ariaLabel: `${verbLabel('open')} ${label}`,
            href: to,
          },
        }))}
      />

      {/* ── Module-level certification status (P11-P1-05) ────────── */}
      <DevModuleCertSummary />

      {/* ── CI gate wire-up CTA (P11-P1-06) ──────────────────────── */}
      <CIGateSnippet />

      {/* ── Standards → library cross-links ─────────────────────── */}
      <AccordionGroup
        title="Standards → implementation docs"
        description="Each row's library entries link to the canonical RFC / spec"
        dataAttrs={{ 'data-section-id': 'developer-standards-impl' }}
        className="scroll-mt-20"
        emptyThing="applicable frameworks"
        emptyReason="does-not-apply"
        items={standardsItems}
      />
    </div>
  )
}
