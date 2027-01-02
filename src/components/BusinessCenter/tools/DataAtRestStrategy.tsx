// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Data-at-Rest Strategy — Phase 5 Activity 5.6 Command Center gap-closer.
 *
 * Captures the per-data-store data-at-rest decision the framework's Phase 5
 * expects: for every store holding harvest-now-decrypt-later-exposed data,
 * pick one of five remediation strategies — re-encrypt with a fresh AES-256 key
 * wrapped by a PQC-derived KEK, re-wrap the existing data key under a PQC-derived
 * KEK (KEK/DEK), crypto-shred, delete, or accept & monitor. "PQC KEK" is shorthand
 * for a symmetric KEK derived from an ML-KEM shared secret (ML-KEM shared secret →
 * approved KDF as required → symmetric KEK → authenticated DEK wrap); ML-KEM itself
 * is not a KEK. Bulk data stays AES-256; PQC enters only at the key-protection
 * layer. Backups and archives
 * are called out as their own line so cold copies are not silently inherited
 * from the live store decision.
 *
 * Emits a downloadable markdown artifact (a | Data store | Strategy | Notes |
 * table) and saves it to the Command Center, recording the chosen strategy per
 * store so it can be carried into the CBOM, like the other Phase-5 tools.
 */
import React, { useMemo, useState } from 'react'
import { ToolStartBar } from '@/components/BusinessCenter/widgets/ToolStartBar'
import { DataTable, RoleButton, StatTiles, verbLabel } from '@/components/grammar'
import { useRegisterOpen } from '@/components/BusinessCenter/lib/useRegisterOpen'
import { Database } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { StandardRef } from '@/components/common/StandardRef'
import { Input } from '@/components/ui/input'
import { FilterDropdown } from '@/components/common/FilterDropdown'
import { ExportableArtifact } from '@/components/PKILearning/common/executive/ExportableArtifact'
import { decisionModelToCsv } from '@/services/export/decisionModelCsv'
import { useModuleStore } from '@/store/useModuleStore'
import { useSavedArtifactInputs } from '@/hooks/useSavedArtifactInputs'
import { formatDateStamp } from '@/lib/format'

/** The five data-at-rest remediation strategies offered per store. Bulk data
 *  stays AES-256 in every case; PQC applies at the key-wrap (KEK) layer. */
export const STRATEGY_OPTIONS = [
  'Re-encrypt with fresh AES-256 DEK (PQC-wrapped KEK)',
  'Re-wrap existing DEK under PQC KEK',
  'Crypto-shred',
  'Delete',
  'Accept & monitor',
] as const
export type Strategy = (typeof STRATEGY_OPTIONS)[number]

/** Confidentiality horizon / sensitivity — the framework drives strategy choice
 *  off how long the data must stay confidential, its volume, and exfiltration
 *  exposure. This is the coarse per-store proxy for that. */
const SENSITIVITY_OPTIONS = ['Low', 'Medium', 'High'] as const
type Sensitivity = (typeof SENSITIVITY_OPTIONS)[number]

const KEY_EXPOSURE_OPTIONS = {
  unknown: 'History unknown',
  'no-known-capture': 'No known capture',
  confirmed: 'Old wrap captured',
} as const
type KeyExposure = keyof typeof KEY_EXPOSURE_OPTIONS
const KEY_EXPOSURE_ITEMS = Object.entries(KEY_EXPOSURE_OPTIONS).map(([id, label]) => ({
  id,
  label,
}))

const BULK_CIPHER_OPTIONS = ['AES-256', 'AES-128', '3DES / Legacy'] as const
export type BulkCipher = (typeof BULK_CIPHER_OPTIONS)[number]
const BULK_CIPHER_ITEMS = BULK_CIPHER_OPTIONS.map((id) => ({ id, label: id }))

const GOVERNING_PROFILE_OPTIONS = [
  'NIST IR 8547 (Oct 2026 final)',
  'NSA CNSA 2.0 / ASD ISM (AES-256 required)',
] as const
export type GoverningProfile = (typeof GOVERNING_PROFILE_OPTIONS)[number]
const GOVERNING_PROFILE_ITEMS = GOVERNING_PROFILE_OPTIONS.map((id) => ({ id, label: id }))

export interface StoreRow {
  id: string
  name: string
  strategy: Strategy
  sensitivity: Sensitivity
  note: string
  keyExposure?: KeyExposure
  bulkCipher?: BulkCipher
  governingProfile?: GoverningProfile
}

export interface DataAtRestState {
  stores: StoreRow[]
}

const newId = (): string => `store-${Math.random().toString(36).slice(2, 9)}`

const SEED_STORES: StoreRow[] = [
  {
    id: newId(),
    name: 'Customer PII database',
    strategy: 'Re-encrypt with fresh AES-256 DEK (PQC-wrapped KEK)',
    sensitivity: 'High',
    note: '',
  },
  {
    id: newId(),
    name: 'Backups & archives',
    strategy: 'Re-wrap existing DEK under PQC KEK',
    sensitivity: 'High',
    note: '',
  },
  {
    id: newId(),
    name: 'Document store',
    strategy: 'Re-wrap existing DEK under PQC KEK',
    sensitivity: 'Medium',
    note: '',
  },
  {
    id: newId(),
    name: 'Analytics warehouse',
    strategy: 'Accept & monitor',
    sensitivity: 'Low',
    note: '',
  },
]

function isValidStoreRows(rows: unknown): rows is StoreRow[] {
  return (
    Array.isArray(rows) &&
    rows.every(
      (r) =>
        r &&
        typeof r === 'object' &&
        typeof (r as StoreRow).id === 'string' &&
        typeof (r as StoreRow).name === 'string'
    )
  )
}

function sampleDecision(row: StoreRow): string {
  const exposure = row.keyExposure ?? 'unknown'
  const cipher = row.bulkCipher ?? 'AES-256'
  const profile = row.governingProfile ?? 'NIST IR 8547 (Oct 2026 final)'
  const weakBulkCipher =
    cipher === '3DES / Legacy' ||
    (cipher === 'AES-128' && profile === 'NSA CNSA 2.0 / ASD ISM (AES-256 required)')
  switch (row.strategy) {
    case 'Re-wrap existing DEK under PQC KEK':
      if (weakBulkCipher)
        return cipher === '3DES / Legacy'
          ? 'Re-wrap is insufficient for 3DES / legacy bulk ciphers. Re-encrypt controlled copies with a fresh AES-256 DEK and retire the legacy key.'
          : 'Re-wrap keeps the existing AES-128 DEK, which does not satisfy CNSA 2.0 / ASD ISM AES-256 bulk-cipher requirements (though NIST IR 8547 retains AES-128 at Category 1). Re-encrypt under a fresh AES-256 DEK for this profile.'
      if (exposure === 'confirmed')
        return 'Re-wrap leaves the same data key in use. If the captured wrap can be opened, that key can still decrypt every copy encrypted with it. Re-encrypt controlled copies with a fresh key.'
      if (exposure === 'unknown')
        return 'Establish the old key history first. Find the retained wraps, affected ciphertext and any copies that left the store before relying on re-wrap.'
      return 'Re-wrap can improve future key protection if the same data key remains uncompromised and the old wraps are retired.'
    case 'Re-encrypt with fresh AES-256 DEK (PQC-wrapped KEK)':
      return 'Re-encrypt the controlled copies with a fresh data key. Captured copies still depend on the old key. Track their exposure and retire the old key separately.'
    case 'Crypto-shred':
      return 'Identify every recoverable copy of the data key and wrapping key before claiming cryptographic erasure. Include escrow and backup copies; note that crypto-shredding live keys cannot revoke ciphertext + wrapped-key copies already exfiltrated under HNDL.'
    case 'Delete':
      return 'Identify the live, replicated and archived copies covered by the chosen sanitization procedure. Record what was removed and what remains in scope; media sanitization cannot claw back copies already exfiltrated.'
    case 'Accept & monitor':
      return exposure === 'confirmed' || row.sensitivity === 'High' || weakBulkCipher
        ? 'The scenario leaves material exposure. Record who owns the decision and what evidence or date will trigger reconsideration.'
        : 'Record the confidentiality deadline, monitoring owner and review trigger for this store.'
  }
}

const escapeMdCell = (value: string): string => value.replace(/\|/g, '\\|').replace(/\r?\n/g, ' ')

export function buildMarkdown(s: DataAtRestState): string {
  const lines: string[] = []
  lines.push('# Data-at-Rest Strategy')
  lines.push('')
  lines.push(
    'Per-data-store remediation decision for cryptographically protected data at rest. ' +
      'For each store holding data with a long confidentiality lifetime (harvest-now, ' +
      'decrypt-later exposure), one strategy is chosen below.'
  )
  lines.push('')
  lines.push(
    '> **What changes and what does not:** bulk encryption stays AES-256. NIST IR 8547 ' +
      '(final, October 2026) places AES-256 in security category 5 and does not expect the ' +
      'symmetric standards to need replacing. The post-quantum exposure sits in how the data ' +
      'keys are protected (the key-wrapping layer) and in key history, so storage can still be ' +
      'urgent: where data must stay confidential for decades, or where wrapped keys or ' +
      'ciphertext may already have been captured, a rewrap alone is not sufficient.'
  )
  lines.push('')
  lines.push(
    '> **The envelope with ML-KEM:** ML-KEM shared secret → approved key-derivation function ' +
      '(as required) → symmetric key-encryption key (KEK) → authenticated wrap of the ' +
      'data-encryption key (DEK). The ML-KEM shared secret is not itself the KEK, and the DEK ' +
      'remains an AES-256 key that still encrypts the data. The KEM ciphertext is stored with ' +
      'the wrapped DEK.'
  )
  lines.push('')
  lines.push(
    '> **Re-wrap versus re-encrypt:** re-wrapping replaces only the wrapped DEK. The DEK and ' +
      'the stored ciphertext are unchanged, so anyone who captured the old wrapped DEK can ' +
      'still recover that DEK later and read every copy of the data encrypted under it. ' +
      'Re-encrypting under a fresh DEK limits that to copies made before the change. Neither ' +
      'affects ciphertext or wrapped keys that were already taken, and each key (old KEK, ' +
      'old DEK) needs its own retirement or destruction step.'
  )
  lines.push('')
  lines.push(
    '| Data store | Bulk cipher | Profile | Sensitivity | Old wrapped key exposure | Strategy | Sample decision | Notes |'
  )
  lines.push('|---|---|---|---|---|---|---|---|')
  for (const row of s.stores) {
    const name = escapeMdCell(row.name.trim() || '_(unnamed store)_')
    const note = escapeMdCell(row.note.trim() || '—')
    const exposure = KEY_EXPOSURE_OPTIONS[row.keyExposure ?? 'unknown']
    const cipher = row.bulkCipher ?? 'AES-256'
    const profile = row.governingProfile ?? 'NIST IR 8547 (Oct 2026 final)'
    lines.push(
      `| ${name} | ${cipher} | ${profile} | ${row.sensitivity} | ${exposure} | ${row.strategy} | ${escapeMdCell(sampleDecision(row))} | ${note} |`
    )
  }
  lines.push('')
  lines.push(
    '> **Backups, archives & long-lived integrity:** give cold copies their own line above — they are not ' +
      'automatically covered by the live-store decision and often outlive it. For signed evidentiary archives, plan ' +
      'post-quantum archive timestamp renewal (RFC 3161 / RFC 4998 Evidence Record Syntax) alongside key-wrap migration ' +
      '(see NIST SP 800-227 and CMS KEMRecipientInfo RFC 9629).'
  )
  lines.push('')
  lines.push(
    '> **Delete / Crypto-shred:** carry out per NIST SP 800-88 (*Guidelines for Media ' +
      'Sanitization*) so destruction of the key material or data is verifiable, not just a delete call.'
  )
  lines.push('')
  lines.push('---')
  lines.push('')
  lines.push(
    '*Aligned to Applied Quantum Phase 5 Activity 5.6 (Data-at-Rest Strategy). ' +
      'Educational planning worksheet — replace starter sample stores with your own inventory and ' +
      'verify key-wrapping, re-encryption, and SP 800-88 sanitization in your production environment. ' +
      'Record the chosen strategy per store in the CBOM.*'
  )
  return lines.join('\n')
}

export const DataAtRestStrategy: React.FC<{ hideHeader?: boolean }> = ({ hideHeader = false }) => {
  const addExecutiveDocument = useModuleStore((s) => s.addExecutiveDocument)
  const savedInputs = useSavedArtifactInputs<DataAtRestState>('data-at-rest-strategy')
  // Restore the user's last-saved strategy so it round-trips across visits.
  const [state, setState] = useState<DataAtRestState>(() => {
    if (isValidStoreRows(savedInputs?.stores)) {
      return { stores: savedInputs.stores }
    }
    return { stores: SEED_STORES.map((row) => ({ ...row })) }
  })

  // The rows are the Hub's starter stores until the reader adds, removes or renames one.
  const isStarterSample =
    state.stores.length === SEED_STORES.length &&
    state.stores.every((row, i) => row.name === SEED_STORES[i]?.name)

  const loadSample = () => setState({ stores: SEED_STORES.map((row) => ({ ...row })) })

  const setStore = (id: string, patch: Partial<StoreRow>) =>
    setState((prev) => ({
      ...prev,
      stores: prev.stores.map((row) => (row.id === id ? { ...row, ...patch } : row)),
    }))

  // The open row is ?open=<store id>: the table lists the stores, and opening one moves to its editor.
  const { open, setOpen } = useRegisterOpen(state.stores.map((row) => row.id))

  const addStore = () => {
    const id = newId()
    setState((prev) => ({
      ...prev,
      stores: [
        ...prev.stores,
        { id, name: '', strategy: 'Accept & monitor', sensitivity: 'Medium', note: '' },
      ],
    }))
    setOpen(id)
  }

  const removeStore = (id: string) =>
    setState((prev) => ({
      ...prev,
      stores: prev.stores.filter((row) => row.id !== id),
    }))

  const exportMarkdown = useMemo(() => buildMarkdown(state), [state])

  const storeCount = state.stores.length

  return (
    <div className="space-y-4">
      <ToolStartBar loadSample={loadSample} />
      <StatTiles
        title="Data stores"
        tiles={[
          {
            id: 'stores',
            label: 'Data stores',
            value: String(state.stores.length),
            origin: { word: isStarterSample ? 'Sample' : 'Yours' },
          },
          {
            id: 'strategies',
            label: 'Re-wrap or re-encrypt',
            value: String(
              state.stores.filter(
                (r) =>
                  r.strategy === 'Re-wrap existing DEK under PQC KEK' ||
                  r.strategy === 'Re-encrypt with fresh AES-256 DEK (PQC-wrapped KEK)'
              ).length
            ),
            origin: { word: isStarterSample ? 'Sample' : 'Yours' },
          },
          {
            id: 'exposure',
            label: 'Key exposure assessed',
            value: String(
              state.stores.filter((r) => Boolean(r.keyExposure && r.keyExposure !== 'unknown'))
                .length
            ),
            origin: { word: isStarterSample ? 'Sample' : 'Yours' },
          },
          {
            id: 'notes',
            label: 'With a note',
            value: String(state.stores.filter((r) => r.note.trim()).length),
            origin: { word: isStarterSample ? 'Sample' : 'Yours' },
          },
        ]}
      />

      <header className="flex items-start gap-3">
        <Database size={24} className={hideHeader ? 'hidden' : 'text-primary shrink-0 mt-0.5'} />
        <div>
          <h2 className={hideHeader ? 'sr-only' : 'type-section-title'}>Data-at-Rest Strategy</h2>
          <p className="text-sm text-muted-foreground">
            Phase 5 — Activity 5.6. Decide a per-data-store strategy: re-wrap the existing AES-256
            data key (DEK) under a new wrapping key, re-encrypt with a fresh AES-256 DEK,
            crypto-shred, delete, or accept &amp; monitor. With ML-KEM the wrapping key is derived:
            ML-KEM shared secret → approved KDF as required → symmetric KEK → authenticated DEK
            wrap. Bulk data stays AES-256, which <StandardRef cite="NIST IR 8547" /> (final October
            2026) places in security category 5; PQC changes how the key is protected, not the data
            cipher.
          </p>
        </div>
      </header>

      <section className="rounded-2xl border border-border bg-card p-4 space-y-3">
        <h3 className="type-block-title">
          Data stores · {storeCount} store{storeCount === 1 ? '' : 's'}
        </h3>
        <p className="text-xs text-muted-foreground">
          Starter rows are fictional sample stores — replace them with your own inventory. Recording
          a strategy here does not verify key-wrapping, re-encryption, or SP 800-88 sanitization in
          production. Give backups &amp; archives their own line — cold copies are not covered by
          the live-store decision and often outlive it.
        </p>
        <p className="text-xs text-muted-foreground">
          Re-wrap replaces only the wrapped DEK; the DEK and the stored ciphertext stay the same, so
          anyone who captured the old wrapped DEK can still recover it later. Re-encrypt writes the
          data again under a fresh DEK. Neither changes copies that were already taken, so follow
          either with retirement of the old keys.
        </p>

        {state.stores.length > 0 && (
          <DataTable
            title="Data store list"
            hideTitle
            caption="Data store list"
            rows={state.stores}
            getTag={(row) => row.id}
            onOpen={(id) => setOpen(id)}
            openTag={open}
            columns={[
              {
                key: 'name',
                header: 'Data store',
                phone: 'title',
                render: (row) => row.name || 'New data store',
              },
              { key: 'strategy', header: 'Strategy', phone: 'meta', render: (row) => row.strategy },
              {
                key: 'sensitivity',
                header: 'Sensitivity',
                phone: 'meta',
                render: (row) => row.sensitivity,
              },
              {
                key: 'keyExposure',
                header: 'Key exposure',
                phone: 'status',
                render: (row) => (row.keyExposure ? KEY_EXPOSURE_OPTIONS[row.keyExposure] : ''),
              },
            ]}
          />
        )}

        <div className="space-y-4">
          {state.stores.map((row) => (
            <div
              key={row.id}
              role="group"
              aria-label={row.name || 'New data store'}
              data-register-row={row.id}
              aria-current={open === row.id ? 'true' : undefined}
              className={`rounded-lg border border-border bg-card/50 p-3 space-y-3 ${open === row.id ? 'ring-2 ring-highlight-border' : ''}`}
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="block">
                  <label
                    htmlFor={`store-name-${row.id}`}
                    className="text-xs font-medium text-muted-foreground"
                  >
                    Data store
                  </label>
                  <Input
                    id={`store-name-${row.id}`}
                    className="mt-1"
                    value={row.name}
                    onChange={(e) => setStore(row.id, { name: e.target.value })}
                    placeholder="e.g. Customer PII database"
                  />
                </div>
                <div className="block">
                  <label
                    htmlFor={`store-note-${row.id}`}
                    className="text-xs font-medium text-muted-foreground"
                  >
                    Note (optional)
                  </label>
                  <Input
                    id={`store-note-${row.id}`}
                    className="mt-1"
                    value={row.note}
                    onChange={(e) => setStore(row.id, { note: e.target.value })}
                    placeholder="e.g. 7-yr retention, regulated"
                  />
                </div>
              </div>

              <div
                className="block"
                role="group"
                aria-label="Confidentiality horizon / sensitivity"
              >
                <span className="text-xs font-medium text-muted-foreground">
                  Confidentiality horizon / sensitivity
                </span>
                <p className="type-small text-muted-foreground">
                  Strategy choice should track how long this data must stay confidential, its
                  volume, and its exfiltration exposure — not just what&apos;s convenient.
                </p>
                <div className="mt-1 flex flex-wrap gap-2">
                  {SENSITIVITY_OPTIONS.map((opt) => {
                    const on = row.sensitivity === opt
                    return (
                      <Button
                        key={opt}
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setStore(row.id, { sensitivity: opt })}
                        aria-pressed={on}
                        className={`h-7 max-md:min-h-touch px-3 rounded-full border type-small font-semibold transition-all ${
                          on
                            ? 'border-primary/40 bg-primary/10 text-primary'
                            : 'border-border text-muted-foreground hover:bg-muted/50'
                        }`}
                      >
                        {opt}
                      </Button>
                    )
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <FilterDropdown
                  items={BULK_CIPHER_ITEMS}
                  label="Current bulk cipher"
                  selectedId={row.bulkCipher ?? 'AES-256'}
                  onSelect={(bulkCipher) =>
                    setStore(row.id, { bulkCipher: bulkCipher as BulkCipher })
                  }
                  noContainer
                  hideDefaultOption
                />
                <FilterDropdown
                  items={GOVERNING_PROFILE_ITEMS}
                  label="Governing profile"
                  selectedId={row.governingProfile ?? 'NIST IR 8547 (Oct 2026 final)'}
                  onSelect={(governingProfile) =>
                    setStore(row.id, { governingProfile: governingProfile as GoverningProfile })
                  }
                  noContainer
                  hideDefaultOption
                />
                <FilterDropdown
                  items={KEY_EXPOSURE_ITEMS}
                  label="Old wrapped key exposure"
                  selectedId={row.keyExposure ?? 'unknown'}
                  onSelect={(keyExposure) =>
                    setStore(row.id, { keyExposure: keyExposure as KeyExposure })
                  }
                  noContainer
                  hideDefaultOption
                />
              </div>

              <div className="block" role="group" aria-label="Data-at-rest strategy">
                <span className="text-xs font-medium text-muted-foreground">Strategy</span>
                <div className="mt-1 flex flex-wrap gap-2">
                  {STRATEGY_OPTIONS.map((opt) => {
                    const on = row.strategy === opt
                    return (
                      <Button
                        key={opt}
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setStore(row.id, { strategy: opt })}
                        aria-pressed={on}
                        className={`h-7 max-md:min-h-touch px-3 rounded-full border type-small font-semibold transition-all ${
                          on
                            ? 'border-primary/40 bg-primary/10 text-primary'
                            : 'border-border text-muted-foreground hover:bg-muted/50'
                        }`}
                      >
                        {opt}
                      </Button>
                    )
                  })}
                </div>
                <p className="type-small text-muted-foreground mt-1">
                  Delete and Crypto-shred should be carried out per{' '}
                  <StandardRef cite="NIST SP 800-88" /> (<em>Guidelines for Media Sanitization</em>)
                  so destruction is verifiable.
                </p>
              </div>

              <p
                role="status"
                className="rounded-2xl border border-border p-3 text-sm text-foreground"
              >
                {sampleDecision(row)}
              </p>

              <div className="flex justify-end">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => removeStore(row.id)}
                  className="h-7 max-md:min-h-touch px-3 rounded-full border border-border type-small font-semibold text-muted-foreground hover:bg-muted/50"
                >
                  Remove
                </Button>
              </div>
            </div>
          ))}
        </div>

        <RoleButton onClick={addStore}>{verbLabel('add', 'data store')}</RoleButton>
      </section>

      <ExportableArtifact
        title="Data-at-Rest Strategy — Export"
        exportData={exportMarkdown}
        filename="data-at-rest-strategy"
        formats={['markdown', 'pdf', 'docx', 'csv']}
        wideTable
        csvData={decisionModelToCsv({
          inputs: state,
          result: { storeCount },
          decisionBrief: exportMarkdown,
        })}
        onExport={() => {
          addExecutiveDocument({
            id: `data-at-rest-strategy-${Date.now()}`,
            moduleId: 'database-encryption-pqc',
            type: 'data-at-rest-strategy',
            title: `Data-at-Rest Strategy — ${formatDateStamp(new Date())}`,
            data: exportMarkdown,
            inputs: {
              ...state,
              storeCount,
            },
            createdAt: Date.now(),
          })
        }}
      >
        <p className="text-sm text-muted-foreground">
          Save this strategy to your Command Center, or export as Markdown, PDF, Word or CSV. Record
          the chosen strategy per store in the CBOM (Applied Quantum Phase 5 Activity 5.6).
        </p>
      </ExportableArtifact>
    </div>
  )
}

export default DataAtRestStrategy
