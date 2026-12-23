// SPDX-License-Identifier: AGPL-3.0-only
import { useMemo, useState } from 'react'
import { Search, CheckCircle2, XCircle } from 'lucide-react'
import { FilterDropdown } from '@/components/common/FilterDropdown'
import { Button } from '@/components/ui/button'
import { normalizeAlgorithmName } from '@/data/cyclonedxCryptoRegistry'
import { TagChip } from '@/components/grammar'

/**
 * Algorithm Name Normalizer — the "one mechanism, many names" problem made
 * hands-on: type (or pick) a real-world identifier as an HSM, certificate,
 * JWT service or scanner would report it, and resolve it to the registry's
 * canonical family, primitive type, and standardization references.
 */

const PRESETS: { input: string; source: string }[] = [
  { input: 'CKM_ECDSA_SHA256', source: 'PKCS#11 / HSM mechanism' },
  { input: 'ES256', source: 'JOSE / JWT alg value' },
  { input: 'aes_256_gcm', source: 'Library / config string' },
  { input: 'id-ml-dsa-65', source: 'OID-style PQC identifier' },
  { input: 'RSA2048', source: 'Vendor scanner (under-specified)' },
]

const SIGNING_PROFILES = {
  compatibility: { label: 'Existing JWT issuer', signingIdentifier: 'ES256' },
  pilot: { label: 'ML-DSA certificate pilot', signingIdentifier: 'id-ml-dsa-65' },
} as const

export function AlgorithmNormalizer() {
  const [query, setQuery] = useState('')
  const [profile, setProfile] = useState<keyof typeof SIGNING_PROFILES>('compatibility')

  const match = useMemo(() => (query.trim() ? normalizeAlgorithmName(query) : null), [query])
  const searched = query.trim().length > 0
  const { signingIdentifier } = SIGNING_PROFILES[profile]
  const permitted = query.trim() === signingIdentifier

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-border bg-card p-4">
        <div className="mb-1 flex items-center gap-2">
          <Search size={18} className="text-primary" />
          <h3 className="type-block-title">Resolve a messy identifier</h3>
        </div>
        <p className="text-sm text-muted-foreground">
          Paste an identifier the way a real tool would report it, or pick one below.
        </p>
        <input
          type="text"
          aria-label="Reported cryptographic identifier"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="e.g. CKM_ECDSA_SHA256"
          className="mt-3 w-full rounded-md border border-border bg-background px-3 py-2 max-md:min-h-touch text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
        />
        <div className="mt-3 flex flex-wrap gap-x-3 gap-y-2">
          {PRESETS.map((p) => (
            <div key={p.input} className="flex flex-col items-start gap-0.5">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setQuery(p.input)}
                className={query === p.input ? 'border-primary bg-primary/15 text-primary' : ''}
              >
                {p.input}
              </Button>
              <span className="type-small text-muted-foreground">{p.source}</span>
            </div>
          ))}
        </div>
      </div>

      <section
        className="rounded-2xl border border-border bg-card p-4 space-y-2"
        aria-label="Sample deployment policy"
      >
        <FilterDropdown
          label="Deployment profile"
          items={Object.entries(SIGNING_PROFILES).map(([id, entry]) => ({
            id,
            label: entry.label,
          }))}
          selectedId={profile}
          onSelect={(id) => setProfile(id === 'pilot' ? 'pilot' : 'compatibility')}
          hideDefaultOption
        />
        <p className="text-sm text-muted-foreground">
          This fictional policy permits the exact reported signing identifier{' '}
          <code>{signingIdentifier}</code>. A registry family can include multiple variants and does
          not grant deployment approval.
        </p>
        <p role="status" className="text-sm font-medium">
          {searched &&
            (permitted
              ? 'Identifier permitted for this sample profile. Verify the actual key and runtime separately.'
              : 'Identifier outside this sample profile. Check the exact identifier and deployment scope.')}
        </p>
      </section>

      {searched && (
        <div className="rounded-2xl border border-border bg-card p-4">
          {match ? (
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-status-success">
                <CheckCircle2 size={16} /> Resolved to a canonical family
              </div>
              <div className="flex items-baseline gap-2">
                <span className="type-block-title">{match.family.family}</span>
                <span className="text-xs text-muted-foreground">
                  matched via {match.matchedOn.replace('-', ' ')}
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[...new Set(match.family.variant.map((v) => v.primitive))].map((p) => (
                  <TagChip
                    key={p}
                    className="rounded bg-muted/50 px-1.5 py-0.5 text-muted-foreground"
                  >
                    {p}
                  </TagChip>
                ))}
              </div>
              {match.family.standard.length > 0 && (
                <div className="text-xs text-muted-foreground">
                  Standardized by:{' '}
                  {match.family.standard.map((s, i) => (
                    <span key={s.name}>
                      {i > 0 && ', '}
                      <a
                        href={s.url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-primary hover:underline"
                      >
                        {s.name}
                      </a>
                    </span>
                  ))}
                </div>
              )}
              {match.family.standard.some((s) => s.name === 'FIPS186-4') && (
                <p className="text-xs text-muted-foreground">
                  This registry copy still cites FIPS 186-4. NIST replaced it with FIPS 186-5 in
                  February 2023, and FIPS 186-4 was withdrawn a year later.
                </p>
              )}
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-status-error">
                <XCircle size={16} /> No canonical family found
              </div>
              <p className="text-xs text-muted-foreground">
                Some real-world identifiers are under-specified — the registry has no bare
                &ldquo;RSA&rdquo; family because it splits signature (RSASSA-PKCS1/PSS) from
                encryption (RSAES-PKCS1/OAEP) from other uses. A scanner reporting just
                &ldquo;RSA2048&rdquo; hasn&apos;t told you which one it found; that ambiguity is
                exactly what a fully-qualified name is supposed to remove. A scheme the registry
                does not list (such as FN-DSA or HQC) has no family here, and a name that combines
                separate algorithms (a hybrid or a TLS cipher suite) has no single one. This tool
                matches family names and aliases only: algorithm OIDs and TLS code points are not
                indexed here.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
