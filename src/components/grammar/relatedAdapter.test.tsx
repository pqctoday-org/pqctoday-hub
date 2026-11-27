// SPDX-License-Identifier: AGPL-3.0-only
// The Related slot (V8): one adapter from the knowledge file's links, with the owner's approved
// relation sentences only, used by every viewer that brings no related list of its own.
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import '@testing-library/jest-dom'
import { KnowledgeReader } from '@/services/knowledge/knowledgeReader'
import type { KnowledgeCore, KnowledgeRecord } from '@/services/knowledge/knowledgeTypes'
import { RecordViewer, relatedFromLinks, type ViewerRecord } from './index'

const rec = (id: string, label: string, type: string, extra: Partial<KnowledgeRecord> = {}) =>
  ({
    id,
    kind: type,
    type,
    family: 'x',
    label,
    link: `/x/${id}`,
    status: 'active',
    ...extra,
  }) as KnowledgeRecord

function core(approved: boolean): KnowledgeCore {
  return {
    schema: 'knowledge-core/1',
    meta: {} as KnowledgeCore['meta'],
    aliases: { 'aero 001': [['THR:AERO-001', 'former-id']] },
    records: [
      rec('THR:AERO-001', 'Archive exposure', 'threat'),
      rec('LIB:OLD', 'Old standard', 'standard_row'),
      rec('LIB:NEW', 'New standard', 'standard_row'),
      rec('LIB:GONE', 'Retired standard', 'standard_row', { active: false }),
      rec('ALG:ML-KEM', 'ML-KEM', 'algorithm'),
    ],
    links: [
      ['LIB:OLD', 'replaced_by', 'LIB:NEW', 'declared', 'a'],
      ['LIB:OLD', 'cites', 'LIB:GONE', 'declared', 'a'],
      ['THR:AERO-001', 'mitigated_by', 'ALG:ML-KEM', 'declared', 'a'],
      ['THR:AERO-001', 'cites', 'LIB:NEW', 'declared', 'a'],
      ['THR:AERO-001', 'depends_on', 'LIB:NEW', 'declared', 'a'],
    ],
    relations: {
      replaced_by: {
        forward: '{a} was replaced by {b}',
        inverse: '{b} replaces {a}',
        approved,
      },
      mitigated_by: { forward: '{a} is mitigated by {b}', inverse: '{b} mitigates {a}' },
      cites: { forward: '{a} cites {b}', inverse: '{b} is cited by {a}' },
      depends_on: { forward: '{a} relies on {b}', inverse: '{b} is relied on by {a}' },
    },
  } as unknown as KnowledgeCore
}

describe('relatedFromLinks', () => {
  it('lists links out and in, leaves out an inactive record and shows each record once', () => {
    const r = new KnowledgeReader(core(true))
    const items = relatedFromLinks(r, 'LIB:NEW')
    expect(items.map((i) => i.tag).sort()).toEqual(['LIB:OLD', 'THR:AERO-001'])
    const threat = relatedFromLinks(r, 'THR:AERO-001')
    expect(threat.filter((i) => i.tag === 'LIB:NEW')).toHaveLength(1)
    expect(relatedFromLinks(r, 'LIB:OLD').map((i) => i.tag)).not.toContain('LIB:GONE')
  })

  it('builds a sentence only for an approved pair, in both directions, and always names the relation', () => {
    const approved = new KnowledgeReader(core(true))
    const fwd = relatedFromLinks(approved, 'LIB:OLD').find((i) => i.tag === 'LIB:NEW')
    expect(fwd).toMatchObject({
      relation: 'replaced_by',
      phrase: 'This record was replaced by New standard',
    })
    const inv = relatedFromLinks(approved, 'LIB:NEW').find((i) => i.tag === 'LIB:OLD')
    expect(inv?.phrase).toBe('this record replaces Old standard')

    const open = new KnowledgeReader(core(false))
    const none = relatedFromLinks(open, 'LIB:OLD').find((i) => i.tag === 'LIB:NEW')
    expect(none?.relation).toBe('replaced_by')
    expect(none?.phrase).toBeUndefined()
    // a relation with no flag at all gives no sentence either
    const unflagged = relatedFromLinks(open, 'THR:AERO-001').find((i) => i.tag === 'ALG:ML-KEM')
    expect(unflagged?.phrase).toBeUndefined()
  })

  it('finds a record a page holds under its own id', () => {
    const r = new KnowledgeReader(core(true))
    expect(relatedFromLinks(r, 'AERO-001').map((i) => i.tag)).toContain('ALG:ML-KEM')
  })
})

const reader = vi.hoisted(() => ({ current: null as unknown, fail: false }))
vi.mock('@/services/knowledge/knowledgeReader', async (orig) => ({
  ...(await orig<typeof import('@/services/knowledge/knowledgeReader')>()),
  loadKnowledgeReader: () =>
    reader.fail ? Promise.reject(new Error('offline')) : Promise.resolve(reader.current),
}))

const base: ViewerRecord = {
  tag: 'LIB:OLD',
  typeLabel: 'Standard',
  title: 'Old standard',
}
const handlers = {
  onClose: vi.fn(),
  onAskAssistant: vi.fn(),
  onCopyLink: vi.fn(),
  onOpenRelated: vi.fn(),
}

describe('RecordViewer Related slot (V8)', () => {
  beforeEach(() => {
    reader.fail = false
    reader.current = new KnowledgeReader(core(true))
  })

  it('fills itself from the knowledge links when the record brings no list, with the approved sentence', async () => {
    render(<RecordViewer record={base} {...handlers} />)
    const slot = document.querySelector('[data-slot="V8"]') as HTMLElement
    expect(within(slot).getByRole('status', { name: 'Loading Related' })).toBeInTheDocument()
    const row = await within(slot).findByRole('button', { name: 'New standard' })
    expect(row).toBeInTheDocument()
    expect(within(slot).getByText('This record was replaced by New standard')).toBeInTheDocument()
  })

  it('shows the chip and no sentence for a pair that is not approved', async () => {
    reader.current = new KnowledgeReader(core(false))
    render(<RecordViewer record={base} {...handlers} />)
    const slot = document.querySelector('[data-slot="V8"]') as HTMLElement
    await within(slot).findByRole('button', { name: 'New standard' })
    expect(within(slot).queryByText(/was replaced by/)).toBeNull()
  })

  it('opens a related record through onOpenRelated', async () => {
    render(<RecordViewer record={base} {...handlers} />)
    ;(await screen.findByRole('button', { name: 'New standard' })).click()
    expect(handlers.onOpenRelated).toHaveBeenCalledWith('LIB:NEW')
  })

  it('shows the empty line when the file cannot be read, never an error that breaks the record', async () => {
    reader.fail = true
    render(<RecordViewer record={base} {...handlers} />)
    expect(await screen.findByText(/No linked records yet/i)).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Old standard' })).toBeInTheDocument()
  })

  it('does not read the file when the record brings its own list', () => {
    reader.current = null
    render(
      <RecordViewer
        record={{
          ...base,
          related: [{ tag: 'LIB:NEW', title: 'Own row', type: 'standard_row' }],
        }}
        {...handlers}
      />
    )
    expect(screen.getByRole('button', { name: 'Own row' })).toBeInTheDocument()
    expect(screen.queryByRole('status', { name: 'Loading Related' })).toBeNull()
  })
})
