// SPDX-License-Identifier: AGPL-3.0-only
import React from 'react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { MemoryRouter, useLocation, useNavigate } from 'react-router'
import { useAssessFlow } from './useAssessFlow'
import { useAssessmentStore } from '../../../store/useAssessmentStore'

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <MemoryRouter>{children}</MemoryRouter>
)

beforeEach(() => {
  act(() => useAssessmentStore.getState().reset())
})

describe('useAssessFlow', () => {
  it('full track starts at industry, gates Continue until valid, then advances', () => {
    const onLastStep = vi.fn()
    const { result } = renderHook(() => useAssessFlow({ mode: 'comprehensive', onLastStep }), {
      wrapper,
    })

    expect(result.current.total).toBe(13)
    expect(result.current.stepIdx).toBe(0)
    expect(result.current.activeKey).toBe('industry')
    expect(result.current.canProceed).toBe(false)

    // Invalid Continue does not advance; it flags the step as attempted.
    act(() => result.current.next())
    expect(result.current.stepIdx).toBe(0)
    expect(result.current.attempted).toBe(true)

    // Answering unblocks Continue.
    act(() => useAssessmentStore.getState().setIndustry('Finance & Banking'))
    expect(result.current.canProceed).toBe(true)

    act(() => result.current.next())
    expect(result.current.stepIdx).toBe(1)
    expect(result.current.activeKey).toBe('country')
  })

  it('quick track is 6 steps and back from step 1 returns to step 0', () => {
    const { result } = renderHook(() => useAssessFlow({ mode: 'quick', onLastStep: vi.fn() }), {
      wrapper,
    })
    expect(result.current.total).toBe(6)

    act(() => useAssessmentStore.getState().setIndustry('Healthcare'))
    act(() => result.current.next())
    expect(result.current.stepIdx).toBe(1)

    act(() => result.current.back())
    expect(result.current.stepIdx).toBe(0)
    expect(result.current.activeKey).toBe('industry')
  })

  it('writes the track-relative legacy index into store.currentStep', () => {
    const { result } = renderHook(
      () => useAssessFlow({ mode: 'comprehensive', onLastStep: vi.fn() }),
      { wrapper }
    )
    // Answer industry + country, advance twice → render position 2 (crypto).
    act(() => useAssessmentStore.getState().setIndustry('Technology & Software'))
    act(() => result.current.next())
    act(() => useAssessmentStore.getState().setCountry('United States'))
    act(() => result.current.next())
    expect(result.current.activeKey).toBe('crypto')
    // crypto is legacy index 2 in comprehensive → store.currentStep === 2
    expect(useAssessmentStore.getState().currentStep).toBe(2)
  })
})

// Every required full-track answer, entered the way the wizard stores them.
const answerEverythingRequired = () => {
  const st = useAssessmentStore.getState()
  st.setIndustry('Finance & Banking')
  st.setCountry('United States')
  st.setCryptoUnknown(true)
  st.setSensitivityUnknown(true)
  st.setMigrationUnknown(true)
  st.setRetentionUnknown(true)
  st.setCredentialLifetimeUnknown(true)
  st.setScaleUnknown(true)
  st.setAgilityUnknown(true)
  st.setTimelineUnknown(true)
}

describe('useAssessFlow edit-from-report reachability', () => {
  it('a fully answered set opened at step 1 leaves every step reachable', () => {
    act(() => {
      answerEverythingRequired()
      // What /report's Edit Answers does.
      useAssessmentStore.getState().setAssessmentMode('comprehensive')
      useAssessmentStore.getState().editFromStep(0)
    })
    const { result } = renderHook(
      () => useAssessFlow({ mode: 'comprehensive', onLastStep: vi.fn() }),
      { wrapper }
    )
    expect(result.current.stepIdx).toBe(0)
    expect(result.current.maxIdx).toBe(12)

    // jumpTo is what the rail click (and the mobile review's Edit) calls.
    act(() => result.current.jumpTo(12))
    expect(result.current.activeKey).toBe('timeline')
  })

  it('counts an optional step that holds a selection as answered after jumping back', () => {
    act(() => {
      answerEverythingRequired()
      useAssessmentStore.getState().setAssessmentMode('comprehensive')
      useAssessmentStore.getState().toggleInfrastructure('hsm')
      useAssessmentStore.getState().editFromStep(0)
    })
    const { result } = renderHook(
      () => useAssessFlow({ mode: 'comprehensive', onLastStep: vi.fn() }),
      { wrapper }
    )
    // 10 required + infra selected + the two optional steps walked past.
    expect(result.current.requiredAnsweredCount).toBe(10)
    expect(result.current.answeredCount).toBe(13)
  })

  it('does not unlock steps on a blank start', () => {
    const { result } = renderHook(
      () => useAssessFlow({ mode: 'comprehensive', onLastStep: vi.fn() }),
      { wrapper }
    )
    expect(result.current.maxIdx).toBe(0)
    act(() => result.current.jumpTo(5))
    expect(result.current.stepIdx).toBe(0)
    expect(result.current.answeredCount).toBe(0)
  })

  it('unlocks the steps a fast-track answer set already holds when the track changes to full', () => {
    act(() => {
      const st = useAssessmentStore.getState()
      st.setIndustry('Finance & Banking')
      st.setCountry('United States')
      st.setCryptoUnknown(true)
      st.setSensitivityUnknown(true)
      st.setMigrationUnknown(true)
      st.setAssessmentMode('quick')
    })
    const { result, rerender } = renderHook(
      ({ mode }: { mode: 'quick' | 'comprehensive' }) =>
        useAssessFlow({ mode, onLastStep: vi.fn() }),
      { wrapper, initialProps: { mode: 'quick' as 'quick' | 'comprehensive' } }
    )
    act(() => useAssessmentStore.getState().setStep(5))
    expect(result.current.activeKey).toBe('migration')

    act(() => useAssessmentStore.getState().setAssessmentMode('comprehensive'))
    rerender({ mode: 'comprehensive' })
    // migration sits at render position 8 on the full track and is answered, so the
    // use-cases / retention / credential steps before it are reachable to fill in.
    expect(result.current.activeKey).toBe('migration')
    expect(result.current.maxIdx).toBe(8)
    act(() => result.current.jumpTo(6))
    expect(result.current.activeKey).toBe('retention')
  })
})

describe('useAssessFlow ?step deep link', () => {
  // Counts renders and fails fast: a read/write feedback loop between the URL
  // and the store would otherwise re-render until the worker runs out of memory.
  const RENDER_CAP = 40
  const counter = { renders: 0 }
  const useFlowWithUrl = () => {
    const flow = useAssessFlow({ mode: 'comprehensive', onLastStep: vi.fn() })
    const location = useLocation()
    const navigate = useNavigate()
    React.useEffect(() => {
      counter.renders += 1
      if (counter.renders > RENDER_CAP) throw new Error('?step link keeps re-rendering')
    })
    return { flow, location, navigate }
  }
  const wrapperAt = (entry: string) =>
    function Wrapper({ children }: { children: React.ReactNode }) {
      return <MemoryRouter initialEntries={[entry]}>{children}</MemoryRouter>
    }

  beforeEach(() => {
    counter.renders = 0
  })

  it('opening a link whose step differs from the stored step settles on the link step', () => {
    expect(useAssessmentStore.getState().currentStep).toBe(0)
    // The address counts from 1: ?step=6 is the question the store calls 5.
    const { result } = renderHook(useFlowWithUrl, { wrapper: wrapperAt('/assess?step=6') })
    expect(useAssessmentStore.getState().currentStep).toBe(5)
    expect(result.current.location.search).toBe('?step=6')
    expect(counter.renders).toBeLessThan(RENDER_CAP)
  })

  it('following an older link while further along moves back to the link step', () => {
    const { result } = renderHook(useFlowWithUrl, { wrapper: wrapperAt('/assess?step=6') })
    act(() => useAssessmentStore.getState().setStep(8))
    expect(result.current.location.search).toBe('?step=9')

    counter.renders = 0
    act(() => result.current.navigate('/assess?step=6'))
    expect(useAssessmentStore.getState().currentStep).toBe(5)
    expect(result.current.location.search).toBe('?step=6')
    expect(counter.renders).toBeLessThan(RENDER_CAP)
  })

  it('keeps writing the stored step to the link as the reader moves on', () => {
    const { result } = renderHook(useFlowWithUrl, { wrapper: wrapperAt('/assess') })
    expect(result.current.location.search).toBe('?step=1')
    act(() => useAssessmentStore.getState().setStep(3))
    expect(result.current.location.search).toBe('?step=4')
  })
})
