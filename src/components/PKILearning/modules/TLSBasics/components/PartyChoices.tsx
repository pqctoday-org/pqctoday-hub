// SPDX-License-Identifier: AGPL-3.0-only
/**
 * What a TLS party offers or accepts, drawn with the grammar's picker rule: several choices are a
 * row of check chips, one choice among few a segmented control. One copy for the client and the
 * server panel. The lens (Form or Config) of a party panel is the same segmented control.
 */
import { PickerField } from '@/components/grammar'
import type { SampleChainDepth } from '../utils/sampleTrust'
import {
  applyChoice,
  CIPHER_SUITES,
  CLASSICAL_GROUPS,
  GROUP_LABELS,
  GROUP_SIZE,
  HYBRID_GROUPS,
  NIST_LEVEL,
  PQC_GROUPS,
  SIG_ALGS,
} from '../utils/tlsChoices'
import { TLS_SIGNATURE_SIZES } from '../utils/tlsSignatureSizes'

export type PartyLensValue = 'ui' | 'raw'

/** The Form / Config lens of a party panel. */
export function PartyLens({
  side,
  value,
  onChange,
  disabled,
}: {
  side: 'client' | 'server'
  value: PartyLensValue
  onChange: (v: PartyLensValue) => void
  disabled?: boolean
}) {
  return (
    <PickerField
      id={`${side}-lens`}
      label="View"
      value={value}
      disabled={disabled}
      onChange={(v) => onChange(v === 'raw' ? 'raw' : 'ui')}
      options={[
        { value: 'ui', label: 'Form' },
        { value: 'raw', label: 'Config' },
      ]}
    />
  )
}

/** Text or hex for the messages a party received. */
export function MessageView({
  side,
  value,
  onChange,
}: {
  side: 'client' | 'server'
  value: 'text' | 'hex'
  onChange: (v: 'text' | 'hex') => void
}) {
  return (
    <PickerField
      id={`${side}-message-view`}
      label="Show as"
      value={value}
      onChange={(v) => onChange(v === 'hex' ? 'hex' : 'text')}
      options={[
        { value: 'text', label: 'Text' },
        { value: 'hex', label: 'Hex' },
      ]}
    />
  )
}

/** 3-tier (Root -> Intermediate -> Leaf) or 2-tier (Root -> Leaf) sample chain depth. */
export function ChainDepthChoice({
  side,
  value,
  onChange,
  disabled,
}: {
  side: 'client' | 'server'
  value: SampleChainDepth
  onChange: (v: SampleChainDepth) => void
  disabled?: boolean
}) {
  return (
    <PickerField
      id={`${side}-chain-depth`}
      label="Chain depth"
      value={value}
      disabled={disabled}
      onChange={(v) => onChange(v === '2-tier' ? '2-tier' : '3-tier')}
      options={[
        { value: '3-tier', label: '3-tier (Root → Int → Leaf)' },
        { value: '2-tier', label: '2-tier (Root → Leaf)' },
      ]}
    />
  )
}

const withLevel = (name: string, label?: string) =>
  `${label ?? name}${NIST_LEVEL[name] ? ` (${NIST_LEVEL[name]})` : ''}`

interface ChoiceProps {
  side: 'client' | 'server'
  value: string[]
  onChange: (next: string[]) => void
  disabled?: boolean
}

/** The cipher suites a party offers or accepts. */
export function CipherChoices({ side, value, onChange, disabled }: ChoiceProps) {
  return (
    <div data-party-choices="ciphers">
      <PickerField
        multi
        id={`${side}-ciphers`}
        label="Cipher suites (TLS 1.3)"
        disabled={disabled}
        value={value}
        onChange={(chosen) => onChange(applyChoice(value, CIPHER_SUITES, chosen))}
        options={CIPHER_SUITES.map((c) => ({ value: c, label: c }))}
      />
    </div>
  )
}

/** The key exchange groups, in three families; each keeps the party's preference order. */
export function GroupChoices({ side, value, onChange, disabled }: ChoiceProps) {
  const family = (key: string, label: string, names: string[]) => (
    <PickerField
      multi
      id={`${side}-groups-${key}`}
      label={label}
      disabled={disabled}
      value={value.filter((g) => names.includes(g))}
      onChange={(chosen) => onChange(applyChoice(value, names, chosen))}
      options={names.map((g) => ({
        value: g,
        label: withLevel(g, GROUP_LABELS[g]),
        title: GROUP_SIZE[g],
      }))}
    />
  )
  return (
    <div data-party-choices="groups" className="flex flex-col gap-3">
      {family('classical', 'Classical (ECDH)', CLASSICAL_GROUPS)}
      {family('pqc', 'PQC (ML-KEM)', PQC_GROUPS)}
      {family('hybrid', 'Hybrid (classical + PQC)', HYBRID_GROUPS)}
    </div>
  )
}

/** The signature algorithms a party offers or accepts. */
export function SignatureChoices({ side, value, onChange, disabled }: ChoiceProps) {
  return (
    <div data-party-choices="signatures">
      <PickerField
        multi
        id={`${side}-signatures`}
        label="Signature algorithms"
        disabled={disabled}
        value={value}
        onChange={(chosen) => onChange(applyChoice(value, SIG_ALGS, chosen))}
        options={SIG_ALGS.map((a) => ({
          value: a,
          label: withLevel(a),
          title: TLS_SIGNATURE_SIZES.get(a)?.signature,
        }))}
      />
    </div>
  )
}
