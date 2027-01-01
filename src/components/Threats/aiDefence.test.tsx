// SPDX-License-Identifier: AGPL-3.0-only
/** What an AI case says defends against it. Every text here is made up for the test. */
import { afterEach, describe, it, expect, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import '@testing-library/jest-dom'
import {
  AI_ATTACK_RECORDS,
  aiAttackProblems,
  type AiAttackDefence,
  type AiAttackRecord,
} from '@/data/aiAttackRecords'
import { AiAttackViewer } from './AiAttackViewer'
import {
  AI_ADVICE_NOTE,
  AI_DEFENCE_NOT_WRITTEN,
  AI_NO_DEFENCE_IN_SOURCE,
  aiDefence,
} from './aiDefence'

let phone = false
vi.mock('@/hooks/useIsMobileShell', () => ({ useIsMobileShell: () => phone }))
afterEach(() => {
  phone = false
})

const plain = AI_ATTACK_RECORDS.find((r) => r.storyIds.length === 0)!
const retold = AI_ATTACK_RECORDS.find((r) => aiDefence(r))!
const sample = (over: Partial<AiAttackDefence> = {}): AiAttackDefence => ({
  kind: 'advice',
  text: 'Sample text about a made-up measure.',
  sourceUrl: 'https://www.example.org/sample',
  ...over,
})
const show = (base: AiAttackRecord, defence?: AiAttackDefence | null) => {
  render(
    <MemoryRouter>
      <AiAttackViewer record={{ ...base, defence }} onClose={() => undefined} />
    </MemoryRouter>
  )
  return screen.getByTestId('ai-defence')
}

describe.each([
  ['desktop', false],
  ['phone', true],
])('the defense of an AI case (%s)', (_name, isPhone) => {
  it('advice is called advice, and never reads as something that happened', () => {
    phone = isPhone
    const box = show(plain, sample())
    expect(within(box).getByText('Advice')).toBeInTheDocument()
    expect(box).toHaveTextContent('What the source recommends')
    expect(box).toHaveTextContent(AI_ADVICE_NOTE)
    expect(box).not.toHaveTextContent(/What was done|Done/)
    expect(within(box).getByRole('link', { name: 'Source: example.org' })).toHaveAttribute(
      'href',
      'https://www.example.org/sample'
    )
  })

  it.each([
    ['done', 'Done', 'What was done in this case'],
    ['caught', 'Caught', 'How this case was noticed'],
  ] as const)('%s speaks of the case itself, without the advice note', (kind, word, heading) => {
    phone = isPhone
    const box = show(plain, sample({ kind }))
    expect(within(box).getByText(word)).toBeInTheDocument()
    expect(box).toHaveTextContent(heading)
    expect(box).toHaveTextContent('Sample text about a made-up measure.')
    expect(box).not.toHaveTextContent(/advice|recommends/i)
  })

  it('a source that gives none is told apart from a text not written yet', () => {
    phone = isPhone
    const box = show(plain, null)
    expect(box).toHaveTextContent(AI_NO_DEFENCE_IN_SOURCE)
    expect(box).not.toHaveTextContent(AI_DEFENCE_NOT_WRITTEN)
    expect(within(box).getAllByRole('link', { name: /^Lesson: / }).length).toBeGreaterThan(0)
  })

  it('a record with no value says nothing about its source', () => {
    phone = isPhone
    const box = show(plain)
    expect(box).toHaveTextContent(AI_DEFENCE_NOT_WRITTEN)
    expect(box).not.toHaveTextContent(AI_NO_DEFENCE_IN_SOURCE)
  })

  it('the City story still gives its defense, also when the source gives none', () => {
    phone = isPhone
    const box = show(retold, null)
    expect(box).toHaveTextContent(aiDefence(retold)!.text)
    expect(box).toHaveTextContent(/From our City story/)
    expect(box).not.toHaveTextContent(AI_NO_DEFENCE_IN_SOURCE)
  })

  it("shows the record's own first, then the story, and never the same point twice", () => {
    phone = isPhone
    const story = aiDefence(retold)!.text
    const box = show(retold, sample({ kind: 'done' }))
    const text = box.textContent ?? ''
    expect(text.indexOf('Sample text')).toBeGreaterThan(-1)
    expect(text.indexOf('Sample text')).toBeLessThan(text.indexOf(story))
  })

  it('leaves the story out when it only repeats the record', () => {
    phone = isPhone
    const box = show(retold, sample({ kind: 'done', text: aiDefence(retold)!.text.toUpperCase() }))
    expect(within(box).getByTestId('ai-defence-own')).toBeInTheDocument()
    expect(within(box).queryByTestId('ai-defence-story')).not.toBeInTheDocument()
  })
})

describe('the field in the data', () => {
  it('is checked: a known kind, a text and an https source', () => {
    const problems = (d: AiAttackDefence | null) => aiAttackProblems([{ ...plain, defence: d }])
    expect(problems(null)).toEqual([])
    expect(problems(sample())).toEqual([])
    expect(problems(sample({ kind: 'rumor' as AiAttackDefence['kind'] }))).toHaveLength(1)
    expect(problems(sample({ text: ' ' }))).toHaveLength(1)
    expect(problems(sample({ sourceUrl: 'http://example.org' }))).toHaveLength(1)
  })
})
