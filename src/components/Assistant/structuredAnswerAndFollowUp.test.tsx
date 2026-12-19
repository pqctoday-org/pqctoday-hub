// SPDX-License-Identifier: AGPL-3.0-only
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { DirectAnswerBlock, formatDirectAnswerForCopy } from './AssistantAnswerView'
import { setAssistantEngineLoader } from './assistantClient'
import type { AssistantAnswer, AssistantDirect } from '@/services/assistant/contract'
import { saveAnswer, setSavedAnswersPort } from '@/services/assistant/drawerSaves'
import { listSavedAnswers } from '@/services/assistant/savedAnswers'
import { useAssistantSessionStore } from '@/store/useAssistantSessionStore'
import { useMyWorkStore } from '@/store/useMyWorkStore'

const SAMPLE_COMPARISON_DIRECT: AssistantDirect = {
  value: 'ML-KEM-768 and ML-KEM-1024 differ in security level and key sizes.',
  field: 'comparison',
  tag: 'ALG:ML-KEM-768',
  goLink: '/go/ALG:ML-KEM-768',
  evidence: {
    kind: 'Algorithm',
    title: 'ML-KEM-768',
    tag: 'ALG:ML-KEM-768',
    revision: 'Source document checked',
    line: 'Evidence: Algorithm: ML-KEM-768 (ALG:ML-KEM-768). Source document checked.',
  },
  comparison: {
    columns: ['ML-KEM-768', 'ML-KEM-1024'],
    rows: [
      {
        label: 'NIST security level',
        cells: [
          { value: 'Level 3', source: 'ALG:ML-KEM-768' },
          { value: 'Level 5', source: 'ALG:ML-KEM-1024' },
        ],
      },
      {
        label: 'Public key',
        cells: [{ value: '1,184 bytes' }, { value: '1,568 bytes' }],
      },
    ],
  },
}

const SAMPLE_STEPS_DIRECT: AssistantDirect = {
  value: 'Steps recorded in the TLS Basics lesson.',
  field: 'steps',
  tag: 'LM-008',
  goLink: '/go/LM-008',
  evidence: {
    kind: 'Module',
    title: 'TLS Basics',
    tag: 'LM-008',
    revision: 'Source document checked',
    line: 'Evidence: Module: TLS Basics (LM-008). Source document checked.',
  },
  steps: {
    intro:
      'Steps from TLS Basics (educational workshop sequence, not a verified production procedure):',
    items: [
      {
        text: 'Inspect current cipher suites',
        link: '/learn/tls-basics?step=1',
        recordTag: 'LM-008/w:inspect',
        kind: 'step',
      },
      {
        text: 'Test hybrid X25519MLKEM768 handshake',
        link: '/learn/tls-basics?step=2',
        recordTag: 'LM-008/w:hybrid',
        kind: 'step',
      },
      {
        text: 'Verify certificate chain size',
        link: '/learn/tls-basics?step=3',
        recordTag: 'LM-008/w:verify',
        kind: 'check',
      },
    ],
  },
}

describe('Track 4: structured comparison & steps rendering, copy, and persistence', () => {
  beforeEach(() => {
    setSavedAnswersPort()
    localStorage.clear()
    useMyWorkStore.getState().rehydrate()
  })

  it('renders comparison table on desktop and stacked layout on phone sheet without sideways scroll', () => {
    const { rerender } = render(
      <MemoryRouter>
        <DirectAnswerBlock direct={SAMPLE_COMPARISON_DIRECT} />
      </MemoryRouter>
    )
    expect(screen.getByTestId('assistant-comparison')).toBeTruthy()
    expect(screen.getByRole('table')).toBeTruthy()
    expect(screen.getByTestId('assistant-comparison-stacked')).toBeTruthy()

    rerender(
      <MemoryRouter>
        <DirectAnswerBlock direct={SAMPLE_COMPARISON_DIRECT} sheet />
      </MemoryRouter>
    )
    expect(screen.queryByRole('table')).toBeNull()
    expect(screen.getByTestId('assistant-comparison-stacked')).toBeTruthy()
  })

  it('names the first column of a list table by its own heading, and copies it the same way', () => {
    const list: AssistantDirect = {
      ...SAMPLE_COMPARISON_DIRECT,
      comparison: {
        labelHeader: 'Product',
        columns: ['PQC support, as recorded'],
        rows: [{ label: 'Example product', cells: [{ value: 'Yes (ML-KEM)' }] }],
      },
    }
    render(
      <MemoryRouter>
        <DirectAnswerBlock direct={list} />
      </MemoryRouter>
    )
    expect(screen.getByRole('columnheader', { name: 'Product' })).toBeTruthy()
    expect(screen.queryByRole('columnheader', { name: 'Attribute' })).toBeNull()
    expect(formatDirectAnswerForCopy(list)).toContain('| Product | PQC support, as recorded |')
  })

  it('renders numbered steps and separate checks with Hub links and formats both for copy', () => {
    render(
      <MemoryRouter>
        <DirectAnswerBlock direct={SAMPLE_STEPS_DIRECT} />
      </MemoryRouter>
    )
    const stepsEl = screen.getByTestId('assistant-steps')
    expect(stepsEl.querySelector('ol')?.querySelectorAll('li')).toHaveLength(2)
    expect(stepsEl.querySelector('ul')?.querySelectorAll('li')).toHaveLength(1)

    const copiedTable = formatDirectAnswerForCopy(SAMPLE_COMPARISON_DIRECT)
    expect(copiedTable).toContain('| Attribute | ML-KEM-768 | ML-KEM-1024 |')
    expect(copiedTable).toContain('| Public key | 1,184 bytes | 1,568 bytes |')

    const copiedSteps = formatDirectAnswerForCopy(SAMPLE_STEPS_DIRECT)
    expect(copiedSteps).toContain('1. Inspect current cipher suites')
    expect(copiedSteps).toContain('Checks:')
    expect(copiedSteps).toContain('- Verify certificate chain size')
  })

  it('persists comparison and steps in saved answers while keeping legacy answers without them valid', () => {
    const legacy = saveAnswer({
      question: 'What is ML-KEM?',
      answerText: 'Legacy plain answer',
      note: 'From the Hub',
      rowTags: ['ALG:ML-KEM-768'],
    })
    expect(legacy.ok).toBe(true)

    const structured = saveAnswer({
      question: 'Compare ML-KEM-768 and ML-KEM-1024',
      answerText: SAMPLE_COMPARISON_DIRECT.value,
      note: 'From the Hub',
      sourceTag: 'ALG:ML-KEM-768',
      rowTags: ['ALG:ML-KEM-768', 'ALG:ML-KEM-1024'],
      comparison: SAMPLE_COMPARISON_DIRECT.comparison,
      steps: SAMPLE_STEPS_DIRECT.steps,
    })
    expect(structured.ok).toBe(true)

    const saved = listSavedAnswers().find(
      (a) => a.question === 'Compare ML-KEM-768 and ML-KEM-1024'
    )
    const payload = saved?.payload as Record<string, unknown>
    expect(payload?.comparison).toEqual(SAMPLE_COMPARISON_DIRECT.comparison)
    expect(payload?.steps).toEqual(SAMPLE_STEPS_DIRECT.steps)
  })
})

describe('Track 4: session-store entityList and pair follow-up resolution', () => {
  beforeEach(() => {
    useAssistantSessionStore.getState().reset()
  })

  it('populates entityList from a comparison turn and resolves Compare them, Compare those two, Which one/Which is bigger, and ambiguous its key size', async () => {
    const asked: string[] = []
    const mockAsk = vi.fn(async (q: string): Promise<AssistantAnswer> => {
      asked.push(q)
      return {
        state: 'direct',
        question: q,
        intent: 'compare',
        intentLabel: 'Comparison',
        persona: null,
        answerText: SAMPLE_COMPARISON_DIRECT.value,
        note: 'From the Hub.',
        groups: [],
        direct: SAMPLE_COMPARISON_DIRECT,
        source: {
          label: 'Answer drawn from',
          kind: 'Algorithm',
          title: 'ML-KEM-768',
          tag: 'ALG:ML-KEM-768',
          goLink: '/go/ALG:ML-KEM-768',
        },
      }
    })
    setAssistantEngineLoader(async () => ({ answer: mockAsk }))

    try {
      const store = useAssistantSessionStore.getState()
      await store.ask('Compare ML-KEM-768 and ML-KEM-1024', {})

      await useAssistantSessionStore.getState().ask('Compare them', {})
      expect(asked[1]).toBe('Compare ML-KEM-768 and ML-KEM-1024')

      await useAssistantSessionStore.getState().ask('Compare those two', {})
      expect(asked[2]).toBe('Compare ML-KEM-768 and ML-KEM-1024')

      await useAssistantSessionStore.getState().ask('Which one is faster?', {})
      expect(asked[3]).toBe('Which is faster, ML-KEM-768 or ML-KEM-1024?')

      await useAssistantSessionStore.getState().ask('Which is bigger?', {})
      expect(asked[4]).toBe('Which is bigger, ML-KEM-768 or ML-KEM-1024?')

      await useAssistantSessionStore.getState().ask('What about its key size?', {})
      expect(asked[5]).toBe('What is the key size of ML-KEM-768 and ML-KEM-1024?')
      expect(asked[5]).not.toContain('its key size')
    } finally {
      setAssistantEngineLoader()
    }
  })
})
