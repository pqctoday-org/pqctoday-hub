// SPDX-License-Identifier: AGPL-3.0-only
import { beforeEach, describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { Step5Compliance } from '../steps/Step5Compliance'
import { useAssessmentFormStore } from '@/store/useAssessmentFormStore'
import { useAssessmentResultStore } from '@/store/useAssessmentResultStore'
beforeEach(() => {
  useAssessmentFormStore.getState().reset()
  useAssessmentResultStore.getState().reset()
  useAssessmentFormStore.setState({
    industry: 'Finance & Banking',
    country: 'United States',
    assessmentMode: 'comprehensive',
    currentStep: 4,
    complianceUnknown: false,
    complianceRequirements: [],
  })
})
describe('unknown compliance answer discloses profile assumptions', () => {
  it('uses the unchanged default setter and labels its real selections as model assumptions', () => {
    render(
      <MemoryRouter initialEntries={['/assess?step=4']}>
        <Step5Compliance />
      </MemoryRouter>
    )
    expect(screen.queryByText(/framework selections above use assumptions/)).not.toBeInTheDocument()
    expect(useAssessmentFormStore.getState().complianceRequirements).toEqual([])
    fireEvent.click(screen.getByRole('button', { name: "I'm not sure — help me choose" }))
    expect(useAssessmentFormStore.getState().complianceUnknown).toBe(true)
    expect(useAssessmentFormStore.getState().complianceRequirements.length).toBeGreaterThan(0)
    expect(screen.getByText(/framework selections above use assumptions/)).toHaveTextContent(
      'can affect the modelled score and recommendations'
    )
    expect(screen.getByText(/framework selections above use assumptions/)).toHaveTextContent(
      'do not establish which obligations apply'
    )
  })
})
