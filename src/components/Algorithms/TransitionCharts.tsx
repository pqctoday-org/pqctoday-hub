// SPDX-License-Identifier: AGPL-3.0-only
import { ChartPanel } from '@/components/grammar'
import { ALGORITHM_REGISTRY } from '@/data/algorithmProperties'
import { transitionConsequence } from '@/data/algorithmConsequence'

const examples = [
  ['RSA-2048', 'Public key'],
  ['ML-KEM-768', 'Public key'],
  ['Ed25519', 'Signature'],
  ['ML-DSA-65', 'Signature'],
  ['SLH-DSA-SHA2-128s', 'Signature'],
] as const

export function TransitionCharts({ onOpen }: { onOpen: (name: string) => void }) {
  const sizes = examples.flatMap(([name, kind]) => {
    const entry = ALGORITHM_REGISTRY[name]
    if (!entry) return []
    return [
      {
        name,
        kind,
        label: name + ' · ' + kind,
        value: kind === 'Public key' ? entry.publicKeyBytes : entry.signatureOrCiphertextBytes,
      },
    ]
  })
  const levels = sizes.flatMap(({ name }) => {
    const value = ALGORITHM_REGISTRY[name]?.securityLevel
    return value == null ? [] : [{ label: name, value }]
  })
  const consequences = [
    transitionConsequence('Ed25519', 'ML-DSA-65')?.sentence,
    transitionConsequence('RSA-2048', 'ML-KEM-768')?.sentence,
  ].filter(Boolean)
  return (
    <div className="flex flex-col gap-4">
      <ChartPanel
        title="What actually changes: size"
        hideTitle={false}
        bars={sizes}
        table={{
          columns: ['Algorithm', 'Field', 'Bytes'],
          rows: sizes.map((r) => [r.name, r.kind, r.value]),
        }}
        onSelectBar={(label) => {
          const row = sizes.find((r) => r.label === label)
          if (row) onOpen(row.name)
        }}
        formatValue={(value) => value.toLocaleString('en-GB') + ' B'}
        source="Algorithm registry"
        note={consequences.join(' ')}
      />
      <ChartPanel
        title="What actually changes: security margin"
        hideTitle={false}
        bars={levels}
        table={{
          columns: ['Algorithm', 'NIST security level'],
          rows: levels.map((r) => [r.label, r.value]),
        }}
        onSelectBar={onOpen}
        source="Algorithm registry"
        note="NIST's security levels only apply to PQC candidates — a bigger signature doesn't mean a higher level."
      />
    </div>
  )
}
