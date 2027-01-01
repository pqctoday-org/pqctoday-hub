// SPDX-License-Identifier: AGPL-3.0-only
/** General advice by kind of attack. Every sentence here is made up for the test. */
import { describe, expect, it } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import '@testing-library/jest-dom'
import { AI_ATTACK_ADVICE, type AiAttackAdviceByKind } from '@/data/aiAttackKinds'
import { AI_ATTACK_RECORDS, type AiAttackRecord } from '@/data/aiAttackRecords'
import { findStandard } from '@/data/standardsRegistry'
import { AiAttackViewer } from './AiAttackViewer'
import { AI_NO_DEFENCE_IN_SOURCE } from './aiDefence'

const base = AI_ATTACK_RECORDS[0]
const OTHER = AI_ATTACK_RECORDS.find((r) => r.libraryRecordId !== base.libraryRecordId)!
const ADVICE: AiAttackAdviceByKind = {
  hacking: {
    text: 'Sample sentence one.',
    source: 'Sample Office study, 2020',
    libraryRecordId: OTHER.libraryRecordId,
  },
  'stolen-ai': {
    text: 'Sample sentence two.',
    source: 'Sample Agency report, 2021',
    libraryRecordId: base.libraryRecordId,
  },
}
const show = (kinds: AiAttackRecord['kinds'], advice?: AiAttackAdviceByKind) => {
  render(
    <MemoryRouter>
      <AiAttackViewer record={{ ...base, kinds }} advice={advice} onClose={() => undefined} />
    </MemoryRouter>
  )
  return screen.queryByTestId('ai-attack-advice')
}

describe('general advice for a kind of attack', () => {
  it('shows nothing for a case without a kind, or a kind without advice', () => {
    expect(show(undefined, ADVICE)).toBeNull()
    expect(show(['misled-ai'], ADVICE)).toBeNull()
  })

  it('gives one line with its source and year, apart from the source of the case', () => {
    const box = show(['hacking'], ADVICE)!
    expect(box).toHaveTextContent(
      "General advice for this kind of attack, not from this case's source"
    )
    expect(box).toHaveTextContent('Sample sentence one.')
    expect(box).toHaveTextContent('Sample Office study, 2020:')
    expect(within(box).getAllByRole('link')).toHaveLength(1)
    expect(within(box).getByRole('link')).toHaveAttribute(
      'href',
      findStandard(OTHER.libraryRecordId)!.deepLink
    )
    // It stands under what the case itself says about a defense.
    const own = screen.getByTestId('ai-defence')
    expect(own.compareDocumentPosition(box) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('does not say "not from this source" when it is', () => {
    const box = show(['stolen-ai'], ADVICE)!
    expect(box).not.toHaveTextContent(/not from this case/)
    expect(box).toHaveTextContent('This advice is in the source of this case.')
  })

  it('never says that the source gives no advice above advice from that source', () => {
    for (const r of AI_ATTACK_RECORDS) {
      const view = render(
        <MemoryRouter>
          <AiAttackViewer record={r} onClose={() => undefined} />
        </MemoryRouter>
      )
      const tip = screen.queryByTestId('ai-attack-advice')?.textContent ?? ''
      if (tip.includes('This advice is in the source of this case.'))
        expect(screen.getByTestId('ai-defence'), r.id).not.toHaveTextContent(
          AI_NO_DEFENCE_IN_SOURCE
        )
      view.unmount()
    }
  })

  it('shows both lines for a case of two kinds, each under its kind', () => {
    const box = show(['hacking', 'stolen-ai'], ADVICE)!
    expect(box).toHaveTextContent('General advice for these kinds of attack')
    const [one, two] = within(box).getAllByRole('listitem')
    expect(one).toHaveTextContent(/AI-assisted hacking.*Sample sentence one/)
    expect(one).toHaveTextContent("This advice is not from this case's source.")
    expect(two).toHaveTextContent(/Stolen AI or AI access.*Sample sentence two/)
    expect(two).toHaveTextContent('This advice is in the source of this case.')
  })

  it('every sentence in use opens a document that we hold', () => {
    for (const a of Object.values(AI_ATTACK_ADVICE)) {
      expect(findStandard(a.libraryRecordId), a.libraryRecordId).toBeDefined()
      expect(a.source).toMatch(/, \d{4}$/)
    }
  })
})
