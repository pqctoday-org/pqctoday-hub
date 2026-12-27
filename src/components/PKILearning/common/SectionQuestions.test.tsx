// SPDX-License-Identifier: AGPL-3.0-only
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { SectionQuestions, type SectionQuestion } from './SectionQuestions'

const ITEMS: SectionQuestion[] = [
  { section: 'a', id: 'one', question: 'What is one?', answer: ['One is first.', 'It is odd.'] },
  { section: 'b', id: 'two', question: 'What is two?', answer: ['Two is second.'] },
]

describe('SectionQuestions', () => {
  it('shows only the questions of its section, with the whole answer', () => {
    render(<SectionQuestions section="a" items={ITEMS} />)
    expect(screen.getByText('What is one?')).toBeInTheDocument()
    expect(screen.getByText('One is first. It is odd.')).toBeInTheDocument()
    expect(screen.queryByText('What is two?')).not.toBeInTheDocument()
  })

  it('shows nothing for a section without questions', () => {
    const { container } = render(<SectionQuestions section="c" items={ITEMS} />)
    expect(container).toBeEmptyDOMElement()
  })
})
