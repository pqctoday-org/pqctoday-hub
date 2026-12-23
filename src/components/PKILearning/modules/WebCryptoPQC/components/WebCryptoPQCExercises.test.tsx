// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router'
import { QUIZ_CATEGORIES } from '@/data/quizData'
import { WebCryptoPQCExercises } from './WebCryptoPQCExercises'

const Where = () => <output data-testid="where">{useLocation().search}</output>

describe('Web Crypto & PQC exercises', () => {
  it('Take Quiz opens a quiz category that exists', () => {
    render(
      <MemoryRouter>
        <WebCryptoPQCExercises onNavigateToWorkshop={() => {}} />
        <Where />
      </MemoryRouter>
    )
    fireEvent.click(screen.getByRole('button', { name: /take quiz/i }))
    const category = new URLSearchParams(screen.getByTestId('where').textContent!).get('category')
    expect(QUIZ_CATEGORIES.map((c) => c.id)).toContain(category)
    expect(category).toBe('crypto-dev-apis')
  })
})
