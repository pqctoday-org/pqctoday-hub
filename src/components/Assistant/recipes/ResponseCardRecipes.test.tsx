// SPDX-License-Identifier: AGPL-3.0-only
import { afterEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import '@testing-library/jest-dom'
import { MemoryRouter } from 'react-router'
import { ResponseCard } from '../ResponseCard'
import type { RenderableAnswer } from '../answerRules'
import { setSavedAnswersPort } from '@/services/assistant/drawerSaves'
import { conceptMlKem, directAnswerCnsa } from '@/test/fixtures/assistantAnswers'

afterEach(() => {
  setSavedAnswersPort()
  localStorage.clear()
})

function card(answer: RenderableAnswer, sheet = false) {
  return render(
    <ResponseCard
      turn={{ id: 't', question: answer.question, status: 'done', answer }}
      open
      onOpen={vi.fn()}
      nav={undefined}
      onNav={vi.fn()}
      sheet={sheet}
      onAction={vi.fn()}
    />,
    { wrapper: MemoryRouter }
  )
}

describe('the recipe header on the card', () => {
  it('is not drawn while the switch is off: the card keeps its 4.228.0 header', () => {
    card(directAnswerCnsa as RenderableAnswer)
    expect(screen.getByRole('group', { name: 'Direct answer' })).not.toHaveAttribute('data-recipe')
    expect(screen.getByRole('group', { name: 'Direct answer' })).toBeInTheDocument()
  })

  it('is drawn once the switch is on, and the card sets the budget for its width', () => {
    localStorage.setItem('pqc-feature-assistant-recipes', '1')
    const { unmount } = card(directAnswerCnsa as RenderableAnswer)
    expect(screen.getByRole('group', { name: 'Direct answer' })).toHaveAttribute(
      'data-recipe',
      'fact'
    )
    expect(
      screen
        .getByRole('article', { name: directAnswerCnsa.question })
        .style.getPropertyValue('--assistant-header-max')
    ).toBe('120px')
    unmount()
    card(conceptMlKem as RenderableAnswer, true)
    expect(screen.getByRole('group', { name: 'Definition' })).toHaveAttribute(
      'data-recipe',
      'concept'
    )
    expect(
      screen
        .getByRole('article', { name: conceptMlKem.question })
        .style.getPropertyValue('--assistant-header-max')
    ).toBe('106px')
  })
})
