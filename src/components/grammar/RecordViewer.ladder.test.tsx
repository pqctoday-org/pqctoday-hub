// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { StickerCard } from '@/components/storybook'
import { RecordViewer, type ViewerRecord } from './RecordViewer'

describe('RecordViewer 7-level ladder order (R-Order / V6-4)', () => {
  it('renders title -> summary -> nextAction -> facts -> sourceAndTrust -> related -> metadata last', () => {
    const record: ViewerRecord = {
      tag: 'LIB:NIST-IR-8547',
      typeLabel: 'Guidance',
      status: { family: 'lifecycle', word: 'Draft' },
      title: 'Transition to Post-Quantum Cryptography Standards',
      issuedBy: 'NIST',
      date: '2024',
      summary: 'Sets target deprecation dates for RSA and ECC across federal systems.',
      nextAction: {
        hubStep: { label: 'Check affected algorithms', onClick: vi.fn() },
        ownToolsStep: 'Inventory RSA-2048 and ECDSA keys in your production KMS.',
      },
      facts: [{ key: 'OrgName', value: 'NIST' }],
      sourceAndTrust: <p>Primary NIST publication.</p>,
      related: [],
    }
    render(
      <RecordViewer
        record={record}
        onClose={vi.fn()}
        onAskAssistant={vi.fn()}
        onCopyLink={vi.fn()}
        onOpenRelated={vi.fn()}
      />
    )
    const slots = [...document.querySelectorAll('[data-slot]')].map((el) =>
      el.getAttribute('data-slot')
    )
    const idx = (slot: string) => slots.indexOf(slot)
    expect(idx('V2')).toBeGreaterThan(-1)
    expect(idx('V4')).toBeGreaterThan(idx('V2'))
    expect(idx('V-next')).toBeGreaterThan(idx('V4'))
    expect(idx('V5')).toBeGreaterThan(idx('V-next'))
    expect(idx('V7')).toBeGreaterThan(idx('V5'))
    expect(idx('V8')).toBeGreaterThan(idx('V7'))
    // Metadata block (V3: type, ID, issuer, date) must come LAST before pinned actions (V9).
    expect(idx('V3')).toBeGreaterThan(idx('V8'))
    expect(idx('V9')).toBeGreaterThan(idx('V3'))
  })
})

describe('StickerCard density variant (R-Density / V6-6)', () => {
  it('supports variant="plain" for dense tables and compare blocks', () => {
    render(
      <>
        <StickerCard variant="sticker">Top card</StickerCard>
        <StickerCard variant="plain">Plain row</StickerCard>
      </>
    )
    expect(screen.getByText('Top card')).toHaveAttribute('data-card', 'sticker')
    expect(screen.getByText('Plain row')).toHaveAttribute('data-card', 'plain')
  })
})
