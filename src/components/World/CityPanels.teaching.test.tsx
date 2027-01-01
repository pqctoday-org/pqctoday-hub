// SPDX-License-Identifier: AGPL-3.0-only
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { useCityProgressStore } from '@/store/useCityProgressStore'
import { loadIndustryLandscape } from '@/data/industryLandscapeData'
import { ALL_BUILDINGS } from './cityBuildings'
import {
  AiExplainer,
  BuildingPanel,
  QuantumExplainer,
  StoryViewer,
  UseCaseCard,
} from './CityPanels'
import { CITY_STORIES, storiesForBuilding, storiesForUseCase, type CityStory } from './cityStories'
import { buildingThreats } from './cityThreats'
import { questionForStory } from './cityStoryQuestions'
import { CityText } from './CityText'
import { EXPLAINED_PATTERN, GLOSSARY_WORDS } from './cityWords'
import { isQuantumExposed, type BreakMode } from './worldCrypto'
import { freeCityArea, readingCardArea } from './worldCardLayout'

vi.mock('@/utils/analytics', () => ({ logWorldRoomOpened: vi.fn() }))

const useCases = new Map(loadIndustryLandscape().useCases.map((u) => [u.useCaseId, u]))
const story = (id: string) => CITY_STORIES.find((s) => s.id === id)!

function openStory(s: CityStory) {
  return render(
    <MemoryRouter>
      <StoryViewer
        story={s}
        useCase={s.useCaseId ? useCases.get(s.useCaseId) : undefined}
        mode="quantum"
        onClose={() => {}}
      />
    </MemoryRouter>
  )
}
function fixLine(id: string) {
  openStory(story(id))
  fireEvent.click(screen.getByRole('button', { name: /The protection/ }))
  return document.querySelector('[data-migration-line]')
}

describe('who gains in a story', () => {
  it('is called our example in every quantum story, because no source names that person', () => {
    for (const s of CITY_STORIES.filter((x) => x.kind === 'quantum')) {
      const { unmount } = openStory(s)
      for (const n of [3, 4]) {
        fireEvent.click(screen.getByRole('button', { name: new RegExp(`^Step ${n}:`) }))
        expect(screen.getByText(/^Who gains/).textContent, `${s.id} step ${n}`).toMatch(
          /^Who gains, in our example: /
        )
      }
      unmount()
    }
  })
})

describe('the next steps after a story', () => {
  const next = (id: string) => {
    openStory(story(id))
    fireEvent.click(screen.getByRole('button', { name: /^Step 5:/ }))
    return screen.getByRole('region', { name: 'What to do next' }).textContent ?? ''
  }
  it('give no post-quantum steps where the cryptography did not fail', () => {
    const text = next('pharma_trace')
    expect(text).toContain('Full record')
    expect(text).not.toMatch(/Technical document|Try it|Products|Main source/)
  })
  it('give the full list after a quantum story', () => {
    expect(next('qualified_signature')).toMatch(/Technical document|Try it|Products/)
  })
  it.each(['qualified_signature', 'bank-ai'])(
    'stay closed below the question until they are opened: %s',
    (id) => {
      next(id)
      const block = screen.getByRole('region', { name: 'What to do next' })
      const question = document.querySelector('[data-story-check]')!
      expect(
        question.compareDocumentPosition(block) & Node.DOCUMENT_POSITION_FOLLOWING
      ).toBeTruthy()
      const toggle = within(block).getByRole('button', { name: 'What to do next' })
      expect(toggle).toHaveAttribute('aria-expanded', 'false')
      expect(within(block).queryAllByRole('link')).toHaveLength(0)
      fireEvent.click(toggle)
      expect(toggle).toHaveAttribute('aria-expanded', 'true')
      expect(within(block).getAllByRole('link').length).toBeGreaterThan(0)
    }
  )
})

describe('the words of a story', () => {
  it('explain each abbreviation of the glossary where it first stands, on every step', async () => {
    // A word is a button once the glossary, loaded on first use, is in.
    render(
      <MemoryRouter>
        <CityText>TLS</CityText>
      </MemoryRouter>
    )
    await screen.findByRole('button', { name: /TLS/ })
    let explained = 0
    for (const s of CITY_STORIES) {
      const { unmount } = openStory(s)
      for (const [n, step] of s.steps.entries()) {
        const words = (step.text.match(EXPLAINED_PATTERN) ?? []).filter((w) =>
          Object.hasOwn(GLOSSARY_WORDS, w)
        )
        if (words.length === 0) continue
        fireEvent.click(screen.getByRole('button', { name: new RegExp(`^Step ${n + 1}:`) }))
        const text = screen.getByText(
          (_, el) => el?.tagName === 'P' && el.textContent === step.text
        )
        const buttons = within(text)
          .getAllByRole('button')
          .map((b) => b.textContent)
        expect(buttons, `${s.id} step ${n + 1}`).toEqual([...new Set(words)])
        explained += words.length
      }
      unmount()
    }
    expect(explained).toBeGreaterThan(0)
  })
})

describe('the fix step', () => {
  it('names a role that works on the fix, never the general reader', () => {
    for (const s of CITY_STORIES) {
      const { unmount } = openStory(s)
      fireEvent.click(screen.getByRole('button', { name: /The protection/ }))
      expect(screen.queryByRole('link', { name: /Curious/ }), s.id).toBeNull()
      const generic = s.steps.at(-1)?.role === 'curious'
      expect(screen.queryAllByText(/Who works on it/), s.id).toHaveLength(generic ? 0 : 1)
      unmount()
    }
  })

  it('names today’s algorithms, the replacement with its standard, and the status', () => {
    expect(fixLine('medical_device')).toHaveTextContent(
      'Today: RSA, ECDSA → Proposed for this use: ML-DSA (FIPS 204), LMS (stateful hash-based signature, NIST SP 800-208) · A post-quantum standard for this use is published. We have found no use of it here yet.'
    )
  })

  it('names only the replacements on record: none stands empty beside the fix', () => {
    for (const s of CITY_STORIES) {
      const { unmount } = openStory(s)
      fireEvent.click(screen.getByRole('button', { name: /The protection/ }))
      const viewer = document.querySelector('[data-world-story]')
      expect(viewer, s.id).not.toHaveTextContent(/none recorded for this use yet/)
      if (s.kind === 'other')
        expect(viewer, s.id).not.toHaveTextContent(/for adopting post-quantum algorithms/)
      unmount()
    }
  })

  // The records of both services list key exchange and signatures.
  it('names only a signature where the attack forges one', () => {
    const line = fixLine('tpm_attest')
    expect(line).toHaveTextContent('ML-DSA')
    expect(line).not.toHaveTextContent(/Key exchange|ML-KEM/)
  })

  it('names only key exchange where the attack reads a recording', () => {
    const line = fixLine('secure_mail')
    expect(line).toHaveTextContent('ML-KEM')
    expect(line).not.toHaveTextContent(/Signatures|ML-DSA/)
  })

  it('writes the name of a standard in one piece', () => {
    expect(fixLine('passport_gate')).toHaveTextContent('FN-DSA (FIPS 206, in development)')
  })

  it('says when the replacement is only proposed', () => {
    expect(fixLine('v2x')).toHaveTextContent('Proposed for this use: ML-DSA (FIPS 204)')
  })

  it('does not say that a method has been chosen where the story says none has', () => {
    expect(fixLine('routing_origin')).not.toHaveTextContent('Replacement')
  })

  it('says nothing about post-quantum adoption where the fix is not cryptography', () => {
    openStory(story('instant_payment'))
    fireEvent.click(screen.getByRole('button', { name: /The protection/ }))
    expect(screen.queryByText(/adopting post-quantum algorithms/)).toBeNull()
  })

  it('offers no replacement line for an AI story: new algorithms do not fix it', () => {
    expect(fixLine('vehicle_update_ai')).toBeNull()
  })
})

describe('a story’s header and source', () => {
  it('marks research, and does not say an attacker uses AI there', () => {
    const { unmount } = openStory(story('cab_fleet_control_ai'))
    expect(screen.getByText('Research demonstration')).toBeInTheDocument()
    expect(screen.queryByText(/An attacker uses AI/)).toBeNull()
    unmount()
    const view = openStory(story('vehicle_update_ai'))
    expect(screen.getByText('Forecast')).toBeInTheDocument()
    expect(screen.queryByText('Research demonstration')).toBeNull()
    expect(screen.getByText(/based on a threat assessment/)).toBeInTheDocument()
    view.unmount()
    openStory(story('bank-ai'))
    expect(screen.queryByText('Research demonstration')).toBeNull()
    expect(screen.getByText(/An attacker uses AI/)).toBeInTheDocument()
  })

  it('names and links the reported case behind an AI story, and none behind a research one', () => {
    const { unmount } = openStory(story('server-ai'))
    const line = screen.getByTestId('story-reported-case')
    expect(line).toHaveTextContent('Based on a reported case: AI agents reportedly do most')
    expect(within(line).getByRole('link')).toHaveAttribute(
      'href',
      '/threats?side=ai&open=AI-CROS-002'
    )
    expect(screen.queryByTestId('story-threats-link')).toBeNull()
    unmount()
    openStory(story('drone_link_ai'))
    expect(screen.getByText('Research demonstration')).toBeInTheDocument()
    expect(screen.queryByTestId('story-reported-case')).toBeNull()
    expect(within(screen.getByTestId('story-threats-link')).getByRole('link')).toHaveAttribute(
      'href',
      expect.stringContaining('AI-AERO-002')
    )
  })

  it('names no case of the Threats page beside a story that tells another one', () => {
    for (const id of ['government-ai', 'software-ai']) {
      const { unmount } = openStory(story(id))
      expect(screen.getByText('Reported attacks'), id).toBeInTheDocument()
      expect(screen.queryByTestId('story-reported-case'), id).toBeNull()
      expect(screen.queryByTestId('story-threats-link'), id).toBeNull()
      unmount()
    }
  })

  it('links the second source when there is one', () => {
    // No story links a publisher directly today; one that does still names both documents.
    const cited = {
      title: 'The first document',
      publisher: 'One publisher',
      url: 'https://example.org/first',
      alsoTitle: 'The second document',
      alsoPublisher: 'Another publisher',
      alsoUrl: 'https://example.org/second',
      savedOn: '2027-01-01',
    }
    const { unmount } = openStory({
      ...story('airport-q'),
      recordId: undefined,
      citedSource: cited,
    })
    expect(screen.getByRole('link', { name: cited.title })).toHaveAttribute('href', cited.url)
    expect(screen.getByRole('link', { name: cited.alsoTitle })).toHaveAttribute(
      'href',
      cited.alsoUrl
    )
    unmount()
    openStory(story('port-q'))
    expect(screen.queryByRole('link', { name: cited.alsoTitle })).toBeNull()
  })

  it('names every link on every step, the next steps included, by a title, never by a record id', () => {
    // "AUTO-003", "US-CISA-PQC-OT-2024", "arXiv-2603-28728": no space, dashes, and a digit or a second dash.
    const looksLikeAnId = /^(?=.*-)(?=.*\d|.*-.*-)[A-Za-z0-9][\w.-]*$/
    for (const id of ['AUTO-003', 'US-CISA-PQC-OT-2024', 'FBI-IC3-PSA241203-Criminals-Use'])
      expect(id).toMatch(looksLikeAnId)
    const generic =
      /primary publication|second source|technical source document|cryptographic spec|sector driver document|search the library|since withdrawn|^a threat record$/i
    let nextStepBlocks = 0
    for (const s of CITY_STORIES) {
      const { unmount } = openStory(s)
      const source = document.querySelector('[data-story-source]')
      expect(source, s.id).toHaveTextContent(/Sources?: /)
      if (s.recordId) expect(source, s.id).not.toHaveTextContent(s.recordId)
      for (const n of s.steps.keys()) {
        fireEvent.click(screen.getByRole('button', { name: new RegExp(`^Step ${n + 1}:`) }))
        const links = [...document.querySelectorAll('a')].map((a) => a.textContent?.trim() ?? '')
        expect(links.length, s.id).toBeGreaterThan(0)
        for (const text of links) {
          const where = `${s.id} step ${n + 1}`
          expect(text, where).not.toBe('')
          expect(text, where).not.toMatch(looksLikeAnId)
          expect(text, where).not.toMatch(generic)
        }
      }
      if (screen.queryByRole('region', { name: 'What to do next' })) nextStepBlocks += 1
      unmount()
    }
    // The last step of a story ends with its next steps wherever it belongs to a service.
    expect(nextStepBlocks).toBeGreaterThan(CITY_STORIES.length / 2)
  })
})

describe('the explainers', () => {
  it('name Shor and Grover and what each does', () => {
    render(
      <MemoryRouter>
        <QuantumExplainer onClose={() => {}} />
      </MemoryRouter>
    )
    expect(screen.getByText(/Shor’s algorithm/)).toHaveTextContent(/Grover’s algorithm/)
  })

  it('list as many ways around the cryptography as they announce', () => {
    render(
      <MemoryRouter>
        <AiExplainer onClose={() => {}} />
      </MemoryRouter>
    )
    expect(screen.getByText(/four ways/)).toBeInTheDocument()
    for (const way of ['Find a flaw', 'Steal a key', 'Impersonate a person', 'Fool a machine’s AI'])
      expect(screen.getByText(`${way}.`)).toBeInTheDocument()
  })

  it('sit beside an open building panel, never under it', () => {
    expect(readingCardArea(true)).toContain('right-[calc(min(390px,92vw)+1.5rem)]')
    expect(readingCardArea(false)).toContain('right-3')
    for (const open of [true, false]) expect(readingCardArea(open)).toContain('left-[4.75rem]')
  })

  it('leave the same free part of the City as the 3D view frames a building in', () => {
    const view = { width: 1220, height: 850 }
    expect(freeCityArea('none', view)).toEqual({ left: 76, top: 64, width: 1132, height: 774 })
    expect(freeCityArea('building', view).width).toBe(1220 - 76 - 390 - 24)
    expect(freeCityArea('story', view).width).toBe(1220 - 76 - 560 - 24)
    // A narrower view gives the story less, never under 380px.
    expect(freeCityArea('story', { width: 700, height: 850 }, 768).width).toBe(700 - 76 - 380 - 24)
  })
})

describe('the building summary', () => {
  const panel = (mode: BreakMode) => {
    const building = ALL_BUILDINGS.find((b) => b.id === 'bank')!
    const cases = building.useCaseIds.map((id) => useCases.get(id)!).filter(Boolean)
    return render(
      <MemoryRouter>
        <BuildingPanel
          building={building}
          cases={cases}
          broken={isQuantumExposed}
          threats={buildingThreats(building, cases)}
          links={[]}
          nameOf={(id) => id}
          certificateCount={0}
          totalBuildings={1}
          unlisted={false}
          mode={mode}
          storiesFor={storiesForUseCase}
          buildingStories={storiesForBuilding(building.id)}
          openUseCase={() => {}}
          openStory={() => {}}
          onClose={() => {}}
        />
      </MemoryRouter>
    )
  }

  it('shows the quantum bar in quantum mode, and counts AI stories in AI mode instead', () => {
    const { unmount } = panel('quantum')
    expect(document.querySelector('[data-service-bar]')).not.toBeNull()
    expect(document.querySelector('[data-service-counts]')).toHaveTextContent(
      /^8 services: up to 7 rely on public keys a quantum computer could break; 1 of those 7 is already testing a post-quantum replacement; 1 lists no such keys\.$/
    )
    unmount()
    panel('ai')
    expect(document.querySelector('[data-service-bar]')).toBeNull()
    expect(document.querySelector('[data-service-counts]')).toBeNull()
    expect(document.querySelector('[data-world-building]')).not.toHaveTextContent(
      /quantum computer could break/
    )
    expect(screen.getByText('1 AI story, from reported attacks.')).toBeInTheDocument()
  })

  it('records the visit and counts the questions answered there', () => {
    useCityProgressStore.setState({ answeredStoryIds: ['bank-ai'], visitedBuildingIds: [] })
    panel('normal')
    expect(screen.getByText(/^1 of \d+ questions answered$/)).toBeInTheDocument()
    expect(useCityProgressStore.getState().visitedBuildingIds).toEqual(['bank'])
  })
})

describe('a use case’s status', () => {
  const card = (mode: BreakMode) => {
    const building = ALL_BUILDINGS.find((b) => b.useCaseIds.includes('auto-v2x'))!
    const useCase = useCases.get('auto-v2x')!
    return render(
      <MemoryRouter>
        <UseCaseCard
          useCase={useCase}
          broken
          mode={mode}
          stories={[]}
          threats={buildingThreats(building, [useCase])}
          onBack={() => {}}
          openStory={() => {}}
        />
      </MemoryRouter>
    )
  }

  it('says no more than the record supports, and stays out of AI mode', () => {
    const { unmount } = card('quantum')
    expect(
      screen.getByText(/^We have no reviewed evidence yet that this service is moving/)
    ).toBeInTheDocument()
    expect(screen.getByText(/could break the public-key cryptography used here/)).toBeVisible()
    unmount()
    card('ai')
    expect(screen.queryByText(/no reviewed evidence/)).toBeNull()
    expect(screen.queryByText(/could break the public-key cryptography used here/)).toBeNull()
  })
})

describe('a story’s check question', () => {
  beforeEach(() =>
    useCityProgressStore.setState({ answeredStoryIds: [], visitedBuildingIds: [], answers: {} })
  )
  const lastStep = () => {
    const steps = within(screen.getByRole('group', { name: 'Story phases' })).getAllByRole('button')
    fireEvent.click(steps[steps.length - 1])
  }

  it('comes on the last step, and counts once its answer is checked', () => {
    openStory(story('power'))
    expect(screen.queryByRole('region', { name: 'Check yourself' })).toBeNull()
    lastStep()
    expect(screen.getByRole('region', { name: 'Check yourself' })).not.toHaveTextContent(
      /Question 1 of 1/
    )
    const [first] = screen.getAllByRole('radio')
    fireEvent.click(first)
    // Arrow keys choose an answer here; they must not turn the story's page.
    fireEvent.keyDown(first, { key: 'ArrowLeft' })
    expect(first).toBeInTheDocument()
    expect(useCityProgressStore.getState().answeredStoryIds).toEqual([])
    fireEvent.click(screen.getByRole('button', { name: 'Check answer' }))
    expect(screen.getByRole('status')).toHaveTextContent(/^(Correct|Not quite)\./)
    expect(useCityProgressStore.getState().answeredStoryIds).toEqual(['power'])
  })

  it('is announced on the last step of every story, and Done waits for the answer or a skip', () => {
    for (const s of CITY_STORIES) {
      const { unmount } = openStory(s)
      expect(screen.queryByRole('button', { name: 'Answer one question' }), s.id).toBeNull()
      lastStep()
      expect(screen.getByRole('button', { name: 'Answer one question' }), s.id).toBeVisible()
      expect(screen.queryByRole('button', { name: 'Done' }), s.id).toBeNull()
      expect(screen.getByRole('button', { name: 'Skip the question' }), s.id).toBeVisible()
      unmount()
    }
    openStory(story('power'))
    lastStep()
    fireEvent.click(screen.getByRole('button', { name: 'Answer one question' }))
    expect(screen.getByTestId('check-question-header')).toHaveFocus()
    const [first] = screen.getAllByRole('radio')
    fireEvent.click(first)
    expect(screen.queryByRole('button', { name: 'Done' })).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Check answer' }))
    expect(screen.getByRole('button', { name: 'Done' })).toBeVisible()
    expect(screen.queryByRole('button', { name: /Answer one|Skip the/ })).toBeNull()
  })

  it('says what is wrong with a wrong choice, keeps the right one back, and lets the reader retry', () => {
    for (const s of CITY_STORIES) {
      const q = questionForStory(s.id)!
      const wrong = q.options.find((o) => o.id !== q.correctId)!
      const right = q.options.find((o) => o.id === q.correctId)!
      const { unmount } = openStory(s)
      lastStep()
      fireEvent.click(screen.getByRole('radio', { name: wrong.label }))
      fireEvent.click(screen.getByRole('button', { name: 'Check answer' }))
      expect(screen.getByRole('status'), s.id).toHaveTextContent(`Not quite. ${wrong.why}`)
      expect(document.querySelector('[data-answer-mark="correct"]'), s.id).toBeNull()
      fireEvent.click(screen.getByRole('button', { name: 'Try again' }))
      expect(screen.getByRole('radio', { name: wrong.label }), s.id).not.toBeChecked()
      fireEvent.click(screen.getByRole('radio', { name: right.label }))
      fireEvent.click(screen.getByRole('button', { name: 'Check answer' }))
      expect(screen.getByRole('status'), s.id).toHaveTextContent(`Correct. ${q.explanation}`)
      expect(screen.queryByRole('button', { name: 'Try again' }), s.id).toBeNull()
      unmount()
    }
  })

  it('is left out for a story without one, which then ends with Done', () => {
    openStory({ ...story('cloud_backup'), id: 'no-such-story' })
    lastStep()
    expect(screen.queryByRole('region', { name: 'Check yourself' })).toBeNull()
    expect(screen.getByRole('button', { name: 'Done' })).toBeVisible()
  })
})
