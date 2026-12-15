// SPDX-License-Identifier: AGPL-3.0-only
import React, { useState } from 'react'
import { KeyRound, ShieldCheck, CheckCircle, XCircle } from 'lucide-react'
import { BYOK_ARCHITECTURES } from '../data/databaseConstants'
import { KatValidationPanel } from '@/components/shared/KatValidationPanel'
import type { KatTestSpec } from '@/utils/katRunner'
import { Button } from '@/components/ui/button'

const DBENC_KAT_SPECS: KatTestSpec[] = [
  {
    id: 'dbenc-tde-decrypt',
    useCase: 'TDE tablespace decryption (AES-256-GCM)',
    standard: 'SP 800-38D',
    referenceUrl: 'https://csrc.nist.gov/pubs/sp/800/38/d/final',
    kind: { type: 'aesgcm-decrypt' },
  },
  {
    id: 'dbenc-dek-wrap',
    useCase: 'Column DEK key wrapping (AES-256-KW)',
    standard: 'RFC 3394',
    referenceUrl: 'https://www.rfc-editor.org/rfc/rfc3394',
    kind: { type: 'aeskw-wrap' },
  },
  {
    id: 'dbenc-byok-kem',
    useCase: 'BYOK key transport (ML-KEM-768)',
    standard: 'FIPS 203',
    referenceUrl: 'https://csrc.nist.gov/pubs/fips/203/final',
    kind: { type: 'mlkem-encap-roundtrip', variant: 768 },
  },
]

export const BYOKKeyDesigner: React.FC = () => {
  const [selectedPatternId, setSelectedPatternId] = useState<string>('provider-managed')

  const selected =
    BYOK_ARCHITECTURES.find((a) => a.id === selectedPatternId) ?? BYOK_ARCHITECTURES[0]

  return (
    <div className="space-y-6">
      {/* Pattern selector */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {BYOK_ARCHITECTURES.map((arch) => {
          const isSelected = selectedPatternId === arch.id
          return (
            <Button
              variant="ghost"
              key={arch.id}
              onClick={() => setSelectedPatternId(arch.id)}
              className={`max-md:min-h-touch text-left rounded-lg border p-4 transition-all ${
                isSelected
                  ? 'border-primary bg-primary/10'
                  : 'border-border bg-muted/20 hover:bg-muted/40'
              }`}
            >
              <div className="flex items-center gap-2 mb-2">
                <KeyRound
                  size={16}
                  className={isSelected ? 'text-primary' : 'text-muted-foreground'}
                />
                <span
                  className={`text-sm font-bold ${isSelected ? 'text-primary' : 'text-foreground'}`}
                >
                  {arch.pattern}
                </span>
              </div>
            </Button>
          )
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Architecture diagram */}
        <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
          <div className="flex items-center gap-2">
            <KeyRound size={18} className="text-primary" />
            <h3 className="type-block-title">{selected.pattern}</h3>
          </div>
          <p className="text-sm text-muted-foreground">{selected.description}</p>

          {/* Diagram */}
          <div className="bg-muted/30 rounded-lg p-4 border border-border">
            <div className="text-xs font-bold text-foreground mb-3">Architecture Diagram</div>
            <div className="space-y-1 font-mono">
              {selected.diagram.map((line, idx) => (
                <div
                  key={idx}
                  className={`text-xs ${
                    line.startsWith(' ') || line.includes('↓')
                      ? 'text-muted-foreground pl-4'
                      : line.includes('ML-KEM') || line.includes('HSM')
                        ? 'text-primary font-bold'
                        : line.includes('Cloud')
                          ? 'text-status-warning'
                          : 'text-foreground font-medium'
                  }`}
                >
                  {line}
                </div>
              ))}
            </div>
          </div>

          {/* Key metadata */}
          <div className="space-y-2">
            {[
              { label: 'KMS Provider', value: selected.kmsProvider },
              { label: 'Key Type', value: selected.keyType },
              { label: 'Wrapping Algorithm', value: selected.wrappingAlgorithm },
              { label: 'Data Key', value: selected.dataKey },
            ].map((item) => (
              <div key={item.label} className="flex items-start gap-2 text-xs">
                <span className="text-muted-foreground shrink-0 w-32">{item.label}:</span>
                <span className="text-foreground">{item.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* PQC upgrade path + pros/cons */}
        <div className="space-y-4">
          {/* PQC upgrade path */}
          <div className="rounded-2xl border border-border bg-card p-5">
            <div className="flex items-center gap-2 mb-3">
              <ShieldCheck size={18} className="text-primary" />
              <div className="text-sm font-bold text-foreground">PQC Upgrade Path</div>
            </div>
            <p className="text-xs text-muted-foreground">{selected.pqcUpgrade}</p>
          </div>

          {/* Pros */}
          <div className="rounded-2xl border border-border bg-card p-4">
            <div className="flex items-center gap-2 mb-3">
              <CheckCircle size={16} className="text-status-success" />
              <div className="text-sm font-bold text-foreground">Advantages</div>
            </div>
            <ul className="space-y-1.5">
              {selected.pros.map((pro, idx) => (
                <li key={idx} className="flex items-start gap-2 text-xs text-muted-foreground">
                  <span className="text-status-success shrink-0 mt-0.5">+</span>
                  {pro}
                </li>
              ))}
            </ul>
          </div>

          {/* Cons */}
          <div className="rounded-2xl border border-border bg-card p-4">
            <div className="flex items-center gap-2 mb-3">
              <XCircle size={16} className="text-status-error" />
              <div className="text-sm font-bold text-foreground">Limitations</div>
            </div>
            <ul className="space-y-1.5">
              {selected.cons.map((con, idx) => (
                <li key={idx} className="flex items-start gap-2 text-xs text-muted-foreground">
                  <span className="text-status-error shrink-0 mt-0.5">−</span>
                  {con}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Comparison summary */}
      <div className="rounded-2xl border border-border bg-card p-4">
        <div className="text-xs font-bold text-foreground mb-3">Pattern Comparison</div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-2 px-2 text-muted-foreground font-medium">Pattern</th>
                <th className="text-center py-2 px-2 text-muted-foreground font-medium">
                  Key Control
                </th>
                <th className="text-center py-2 px-2 text-muted-foreground font-medium">
                  Complexity
                </th>
              </tr>
            </thead>
            <tbody>
              {[
                {
                  pattern: 'Provider-Managed',
                  control: 'None',
                  complexity: 'Low',
                },
                {
                  pattern: 'BYOK',
                  control: 'Customer generates',
                  complexity: 'Medium',
                },
                {
                  pattern: 'HYOK',
                  control: 'Full customer custody',
                  complexity: 'High',
                },
              ].map((row) => (
                <tr key={row.pattern} className="border-b border-border/50">
                  <td className="py-2 px-2 font-medium text-foreground">{row.pattern}</td>
                  <td className="py-2 px-2 text-center text-muted-foreground">{row.control}</td>
                  <td className="py-2 px-2 text-center text-muted-foreground">{row.complexity}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <KatValidationPanel
        specs={DBENC_KAT_SPECS}
        label="Database Encryption PQC Known Answer Tests"
        authorityNote="SP 800-38D · RFC 3394 · FIPS 203"
      />
    </div>
  )
}
