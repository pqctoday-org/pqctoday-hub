// SPDX-License-Identifier: AGPL-3.0-only
import { useMemo, useState } from 'react'
import { Fingerprint, Link2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { SAMPLE_INVENTORY, type InventoryAsset, type ToolId } from '@/data/cryptoEstate'

/**
 * Key Correlator — asymmetric public keys observed across tools that actually
 * export public-key material (HSM query, certificate lifecycle manager, active
 * TLS certificate scan, Cloud KMS GetPublicKey). Each system assigns its own
 * local handle (or certificate identifier), so raw rows do not line up; a
 * canonical SHA-256 over DER SubjectPublicKeyInfo collapses observations of the
 * same public key — including certificate renewals reusing an HSM key — into
 * one logical key while retaining local handles for remediation.
 */

const KEY_OBSERVING_TOOLS = new Set<ToolId>(['hsm-query', 'clm', 'vuln-scanner', 'cspm'])

function localObservation(
  asset: InventoryAsset,
  tool: ToolId
): { system: string; id: string } | null {
  if (!KEY_OBSERVING_TOOLS.has(tool)) return null
  const suffix = asset.spki ? asset.spki.slice(7, 11) : '0000'
  switch (tool) {
    case 'hsm-query':
      return {
        system: 'HSM (PKCS#11)',
        id: `CKA_ID 0x${suffix} (${asset.name.includes('YubiHSM') ? 'YubiHSM slot 0' : 'HSM partition'})`,
      }
    case 'clm':
      return {
        system: 'Certificate manager (X.509)',
        id: `cert serial 04:${suffix.slice(0, 2)}:${suffix.slice(2, 4)}… (cert ID, not key ID)`,
      }
    case 'vuln-scanner':
      return {
        system: 'Active TLS scan',
        id:
          asset.id === 'cert-intermediate-ca'
            ? `chain intermediate SPKI on :443`
            : `leaf server certificate SPKI on :443`,
      }
    case 'cspm':
      return {
        system: 'Cloud KMS API',
        id: `keyId kms-wrap-${suffix} (RSA-3072 wrapping public key)`,
      }
    default:
      return null
  }
}

interface Finding {
  assetId: string
  name: string
  algo: string
  spki: string
  management: string
  owner: string
  system: string
  id: string
}

export function KeyCorrelator() {
  const [correlated, setCorrelated] = useState(false)

  const findings = useMemo<Finding[]>(() => {
    const out: Finding[] = []
    for (const a of SAMPLE_INVENTORY) {
      if (!a.spki) continue // symmetric / source-only / unparsed — no exported public key
      for (const tool of a.discoverableBy) {
        const obs = localObservation(a, tool)
        if (!obs) continue
        out.push({
          assetId: a.id,
          name: a.name,
          algo: a.currentAlgorithm,
          spki: a.spki,
          management: a.management,
          owner: a.owner,
          system: obs.system,
          id: obs.id,
        })
      }
      // Realistic key-reuse across two distinct certificate records: prod-api TLS
      // also has a staging/renewed certificate and an HSM backing key handle.
      if (a.id === 'cert-prod-api') {
        out.push(
          {
            assetId: `${a.id}-hsm`,
            name: `${a.name} backing HSM object`,
            algo: a.currentAlgorithm,
            spki: a.spki,
            management: a.management,
            owner: a.owner,
            system: 'HSM (PKCS#11)',
            id: 'CKA_ID 0x7d41 (TLS signing slot)',
          },
          {
            assetId: `${a.id}-renewed`,
            name: `${a.name} (prior renewed cert reusing key)`,
            algo: a.currentAlgorithm,
            spki: a.spki,
            management: a.management,
            owner: a.owner,
            system: 'Certificate manager (X.509)',
            id: 'cert serial 03:91:cc… (renewed cert, same key)',
          }
        )
      }
    }
    return out
  }, [])

  const keys = useMemo(() => {
    const byFp = new Map<string, Finding[]>()
    for (const f of findings) {
      const arr = byFp.get(f.spki) ?? []
      arr.push(f)
      byFp.set(f.spki, arr)
    }
    return [...byFp.entries()]
  }, [findings])

  return (
    <div className="space-y-4">
      <div className="rounded-[6px] border border-border bg-card p-4">
        <h3 className="type-block-title mb-1">
          Collapse public-key observations into logical keys
        </h3>
        <p className="text-sm text-muted-foreground">
          {findings.length} public-key observations from tools that export key material — each
          system uses its own local handle or certificate serial. Recomputing a canonical SPKI
          SHA-256 joins observations of the same public key.
        </p>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setCorrelated((v) => !v)}
          className="mt-3 gap-1.5 border-primary bg-primary/15 text-primary hover:bg-primary/25"
        >
          <Link2 size={14} />{' '}
          {correlated ? 'Show raw observations' : 'Correlate by SPKI fingerprint'}
        </Button>
      </div>

      {!correlated ? (
        <div className="space-y-1.5">
          {findings.map((f, i) => (
            <div
              key={i}
              className="flex items-center justify-between gap-3 border-b border-border py-2.5"
            >
              <div className="min-w-0">
                <span className="text-sm text-foreground">{f.system}</span>
                <span className="ml-2 font-mono text-xs text-muted-foreground">{f.id}</span>
              </div>
              <span className="shrink-0 font-mono text-xs text-muted-foreground">{f.algo}</span>
            </div>
          ))}
          <p className="text-xs text-muted-foreground">
            {findings.length} rows across HSMs, certificates, active TLS scans and Cloud KMS —
            without a shared public-key digest, these look like {findings.length} separate items.
            Source-code and SBOM scans do not appear here because code calls rarely contain live
            production public keys.
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          <div className="rounded-[6px] border border-primary/30 bg-card p-3 text-sm text-foreground">
            <Fingerprint size={15} className="mr-1 inline text-primary" />
            {findings.length} observations → <strong>{keys.length} logical public keys</strong>{' '}
            (grouped by canonical SPKI SHA-256).
          </div>
          {keys.map(([fp, group]) => (
            <div key={fp} className="rounded-[6px] border border-border bg-card p-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-primary">{fp}</span>
                <span className="text-xs text-muted-foreground">
                  {group[0].algo.split(' / ')[0]} · {group[0].management} · {group[0].owner}
                </span>
              </div>
              <div className="mt-1 flex flex-wrap gap-1">
                {group.map((g, i) => (
                  <span
                    key={i}
                    className="rounded bg-muted/50 px-1.5 py-0.5 type-small text-muted-foreground"
                  >
                    {g.system}: {g.id.split(' (')[0]}
                  </span>
                ))}
              </div>
            </div>
          ))}
          <p className="text-xs text-muted-foreground">
            Record both — each system&apos;s local handle (to rotate or revoke it) and a canonical
            SPKI SHA-256 fingerprint (normalized DER encoding). Matching canonical SPKI hashes show
            the same public key, while private-key copy count, hardware residency and control at a
            location still require attestation or a signature check. Symmetric keys (such as the
            AES-256 key that an RSA key wraps) have no public half; a 3 B KCV has 24-bit collision
            risk and is only a sanity check.
          </p>
        </div>
      )}
    </div>
  )
}
