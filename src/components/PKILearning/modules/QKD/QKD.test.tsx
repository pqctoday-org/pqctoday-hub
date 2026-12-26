// SPDX-License-Identifier: AGPL-3.0-only
/* eslint-disable security/detect-object-injection */
import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { QKDModule } from './index'

// Mock the module store
vi.mock('../../../../store/useModuleStore', () => ({
  useModuleStore: Object.assign(
    () => ({
      updateModuleProgress: vi.fn(),
      markStepComplete: vi.fn(),
      modules: {},
    }),
    {
      getState: () => ({
        modules: {},
      }),
    }
  ),
}))

// Mock crypto.subtle for PostProcessingDemo
Object.defineProperty(globalThis, 'crypto', {
  value: {
    getRandomValues: (arr: Uint8Array) => {
      for (let i = 0; i < arr.length; i++) {
        arr[i] = Math.floor(Math.random() * 256)
      }
      return arr
    },
    subtle: {
      digest: vi.fn().mockResolvedValue(new ArrayBuffer(32)),
      importKey: vi.fn().mockResolvedValue({}),
      deriveBits: vi.fn().mockResolvedValue(new ArrayBuffer(32)),
    },
  },
})

describe('QKDModule', () => {
  const renderModule = () => {
    window.history.replaceState(null, '', '/?tab=learn')
    return render(
      <MemoryRouter>
        <QKDModule />
      </MemoryRouter>
    )
  }

  it('renders the module title', () => {
    renderModule()
    expect(screen.getByText('Quantum Key Distribution')).toBeInTheDocument()
  })

  it('renders tab triggers', () => {
    renderModule()
    expect(screen.getByRole('tab', { name: 'Learn' })).toBeInTheDocument()
    expect(screen.getByText('Workshop')).toBeInTheDocument()
    expect(screen.getByText('Exercises')).toBeInTheDocument()
    expect(screen.getByText('References')).toBeInTheDocument()
  })

  it('shows Learn tab content by default', () => {
    renderModule()
    expect(screen.getAllByText(/What is Quantum Key Distribution\?/).length).toBeGreaterThan(0)
  })

  it('shows introduction sections', () => {
    renderModule()
    expect(screen.getAllByText(/The BB84 Protocol/).length).toBeGreaterThan(0)
    expect(screen.getAllByText(/State of the Art/).length).toBeGreaterThan(0)
    expect(screen.getAllByText(/Satellite QKD/).length).toBeGreaterThan(0)
    expect(screen.getAllByText(/Limitations & Agency Positions/).length).toBeGreaterThan(0)
  })

  it('switches to Workshop tab on click', () => {
    renderModule()
    fireEvent.click(screen.getByText('Workshop'))
    // Title renders in both the step heading (h2) and the stepper label,
    // so use getAllByText after Gap A9 migration wired the WorkshopStepper.
    expect(screen.getAllByText('Part 1: BB84 Protocol').length).toBeGreaterThan(0)
  })

  it('switches to Exercises tab on click', () => {
    renderModule()
    fireEvent.click(screen.getByText('Exercises'))
    expect(screen.getByText('QKD Exercises')).toBeInTheDocument()
  })
})
