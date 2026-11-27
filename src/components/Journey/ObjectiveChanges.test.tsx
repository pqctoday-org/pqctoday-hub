// SPDX-License-Identifier: AGPL-3.0-only
import { beforeEach, describe, expect, it } from 'vitest'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ObjectiveChanges, ObjectiveChangesList } from './ObjectiveChanges'
import { UpdatesMount, useUpdatesCount, MyWorkMount } from './mountPoints'
import { renderAt, resetJourneyWorld } from './journeyTestUtils'
import { useJourneyStore } from '@/store/useJourneyStore'
import { useMyWorkStore } from '@/store/useMyWorkStore'
import { useUpdatesStore, EMPTY_UPDATES } from '@/store/useUpdatesStore'
import { computeObjectiveChanges } from '@/services/journey/changes'
import { usePersonaStore } from '@/store/usePersonaStore'
import { usePanelObjectives, useRoleObjectives } from '@/hooks/useJourney'
import { buildBuiltOn, sectionsOfLesson, takeFirstTags } from '@/services/journey/curriculum'
import retroTracked from '@/data/retroTrackedSections.json'
import { lessonByTag } from '@/services/journey/lessons'
import { barSteps } from '@/services/journey/stepRules'
import type { Objective, Step } from '@/services/journey/types'

const TLS = 'LM-008'
const tls = lessonByTag(TLS)!
const sections = sectionsOfLesson(tls.id)
// Section ids that release 4.229.0 gave to headings the lesson already had are not reported as new.
const retro = new Set((retroTracked.lessons as Record<string, string[]>)[tls.id] ?? [])
const added = sections.filter((s) => !retro.has(s.id))
const withoutNewest = (ids: string[]) => ids.filter((id) => id !== added[0].id)
const prereqs = takeFirstTags(TLS)

const step = (tag: string, n: number, extra: Partial<Step> = {}): Step => ({
  id: `o-s${n}`,
  position: n,
  kind: 'module',
  resourceTag: tag,
  required: true,
  origin: { type: 'match' },
  ...extra,
})

function seed(
  tags: string[],
  tweak: (o: Objective) => void = () => {},
  state: Objective['state'] = 'active'
) {
  const steps = tags.map((t, i) => step(t, i + 1))
  steps.push({ ...step(`o/outcome`, tags.length + 1), kind: 'self-assessed' })
  const o: Objective = {
    id: 'o',
    role: 'architect',
    goal: 'Review TLS',
    state,
    steps,
    checkpoint: { path: [], stepId: null },
    createdAt: 1,
    updatedAt: 1,
    builtOn: buildBuiltOn(steps, 'created', 1),
    ...(state === 'completed' ? { completedAt: new Date(2026, 9, 2, 12).getTime() } : {}),
  }
  o.builtOn!.prerequisites[TLS] = prereqs
  tweak(o)
  useJourneyStore.setState({ objectives: { o }, order: ['o'], focus: { architect: 'o' } })
}
const current = () => useJourneyStore.getState().objectives.o

beforeEach(() => {
  resetJourneyWorld()
  useMyWorkStore.setState({ comments: [], outputs: [], answers: [], references: [] })
  useUpdatesStore.setState({ ...EMPTY_UPDATES })
  usePersonaStore.setState({ selectedPersona: 'architect', experienceLevel: 'basics' })
})

function Live({ stepId }: { stepId?: string }) {
  const objective = useJourneyStore((s) => s.objectives.o)
  return <ObjectiveChanges objective={objective} stepId={stepId} />
}
const show = (stepId?: string) => renderAt(<Live stepId={stepId} />)

describe('the four kinds of change to a lesson, in words', () => {
  it('names "New section" and "New tool", links to them and can be marked seen', async () => {
    const user = userEvent.setup()
    seed([...prereqs, TLS], (o) => {
      o.builtOn!.lessons[TLS].sections = withoutNewest(o.builtOn!.lessons[TLS].sections)
      delete o.builtOn!.lessons[TLS].tools['tls-simulator']
    })
    show()
    const cards = screen.getAllByTestId('objective-change')
    expect(cards.map((c) => c.getAttribute('data-kind')).sort()).toEqual([
      'new-section',
      'new-tool',
    ])
    const section = cards.find((c) => c.dataset.kind === 'new-section')!
    expect(within(section).getByText('New section')).toBeInTheDocument()
    expect(within(section).getByRole('link', { name: `Open ${added[0].label}` })).toHaveAttribute(
      'href',
      `/learn/${tls.id}?section=${added[0].id}`
    )
    const tool = cards.find((c) => c.dataset.kind === 'new-tool')!
    expect(within(tool).getByText('New tool')).toBeInTheDocument()
    expect(within(tool).getByRole('link', { name: /^Open KMIP|^Open TLS/ })).toHaveAttribute(
      'href',
      '/playground/tls-simulator'
    )
    // Nothing changed in the path.
    expect(barSteps(current()).map((s) => s.resourceTag)).toEqual([...prereqs, TLS, 'o/outcome'])

    await user.click(within(section).getByRole('button', { name: 'Mark seen' }))
    expect(screen.getAllByTestId('objective-change')).toHaveLength(1)
    expect(screen.getByRole('status')).toHaveTextContent('is marked seen')
  })

  it('names "Tool updated" and "Lesson revised", and says the section may not have changed', () => {
    seed([...prereqs, TLS], (o) => {
      o.builtOn!.lessons[TLS].tools['tls-simulator'] = '0.9.0'
      o.builtOn!.lessons[TLS].version = 0
    })
    useMyWorkStore.setState({
      comments: [
        {
          id: 'c1',
          tag: `${TLS}/s:${sections[0].id}`,
          body: 'note',
          contentVersion: (tls.contentVersion ?? 1) - 1,
        } as never,
      ],
    })
    show()
    expect(screen.getByText('Tool updated')).toBeInTheDocument()
    expect(screen.getByText('Lesson revised')).toBeInTheDocument()
    expect(screen.queryByText('Section updated')).toBeNull()
    expect(screen.getByText(/This section may not have changed\./)).toBeInTheDocument()
    expect(screen.getByText(/was version 0\.9\.0/)).toBeInTheDocument()
  })

  it('shows only the changes about one step when given a step', () => {
    seed([...prereqs, TLS], (o) => {
      o.builtOn!.lessons[TLS].sections = withoutNewest(o.builtOn!.lessons[TLS].sections)
    })
    show(current().steps[0].id)
    expect(screen.queryByTestId('objective-change')).toBeNull()
  })
})

describe('"Curriculum changed": a lesson now lists a lesson to take first', () => {
  it('tells what changed, changes nothing, and Keep my path leaves the objective as it is', async () => {
    const user = userEvent.setup()
    const [needed, ...rest] = prereqs
    seed([...rest, TLS], (o) => {
      o.builtOn!.prerequisites[TLS] = rest
    })
    show()
    const card = screen.getByTestId('objective-change')
    expect(within(card).getByText('Curriculum changed')).toBeInTheDocument()
    expect(within(card).getByText(/now lists .* to take first/)).toBeInTheDocument()
    expect(within(card).getByText(/Nothing has changed in your objective/)).toBeInTheDocument()
    expect(current().steps.some((s) => s.resourceTag === needed)).toBe(false)

    await user.click(within(card).getByRole('button', { name: 'Keep my path' }))
    expect(current().steps.some((s) => s.resourceTag === needed)).toBe(false)
    expect(screen.queryByTestId('objective-change')).toBeNull()
  })

  it('"Add it to my objective" adds the step before the one that needs it, by the learner’s action only', async () => {
    const user = userEvent.setup()
    const [needed, ...rest] = prereqs
    seed([...rest, TLS], (o) => {
      o.builtOn!.prerequisites[TLS] = rest
    })
    show()
    await user.click(screen.getByRole('button', { name: 'Add it to my objective' }))
    const order = barSteps(current()).map((s) => s.resourceTag)
    expect(order.indexOf(needed)).toBe(order.indexOf(TLS) - 1)
  })

  it('on a completed objective shows the completion date and reopens only on the explicit button', async () => {
    const user = userEvent.setup()
    const [needed, ...rest] = prereqs
    seed(
      [...rest, TLS],
      (o) => {
        o.builtOn!.prerequisites[TLS] = rest
      },
      'completed'
    )
    show()
    expect(screen.getByText(/You completed this objective on 2 Oct 2026/)).toBeInTheDocument()
    expect(current().state).toBe('completed')
    await user.click(screen.getByRole('button', { name: 'Add it and reopen the objective' }))
    expect(current().state).toBe('active')
    expect(current().steps.some((s) => s.resourceTag === needed)).toBe(true)
  })
})

describe('a retired step', () => {
  const seedRetired = (state: Objective['state'] = 'active') =>
    seed([prereqs[0], 'LM-032'], () => {}, state)

  it('names the former step, the reason and the date, and offers the replacement', () => {
    seedRetired()
    show(current().steps[1].id)
    const card = screen.getByTestId('objective-change')
    expect(within(card).getByText('Retired step')).toBeInTheDocument()
    expect(
      within(card).getByText(/IoT & OT Security was retired on 1 Oct 2026/)
    ).toBeInTheDocument()
    expect(within(card).getByRole('button', { name: /^Swap in / })).toBeInTheDocument()
    expect(within(card).getByRole('button', { name: 'Put this step off' })).toBeInTheDocument()
  })

  it('swaps only on the learner’s press, keeping work filed under the objective', async () => {
    const user = userEvent.setup()
    seedRetired()
    useMyWorkStore.setState({
      comments: [{ id: 'c', tag: 'LM-032', body: 'my note', contentVersion: 1 } as never],
    })
    renderAt(
      <>
        <Live />
        <MyWorkMount />
      </>
    )
    expect(current().steps[1].resourceTag).toBe('LM-032')
    await user.click(screen.getByRole('button', { name: /^Swap in / }))
    expect(current().steps[1].resourceTag).toBe('LM-074')
    expect(current().steps[1].formerTags).toEqual(['LM-032'])
    expect(await screen.findByText('my note')).toBeInTheDocument()
  })

  it('"Put this step off" is the way to keep the path with no replacement taken', async () => {
    const user = userEvent.setup()
    seedRetired()
    show()
    await user.click(screen.getByRole('button', { name: 'Put this step off' }))
    expect(current().steps[1].deferred).toBe(true)
    expect(current().steps[1].resourceTag).toBe('LM-032')
  })

  it('on a completed objective offers the swap with an explicit reopen, and no silent change', async () => {
    const user = userEvent.setup()
    seedRetired('completed')
    show()
    expect(screen.queryByRole('button', { name: 'Put this step off' })).toBeNull()
    expect(current().state).toBe('completed')
    await user.click(screen.getByRole('button', { name: /^Swap in .* and reopen$/ }))
    expect(current().state).toBe('active')
    expect(current().steps[1].resourceTag).toBe('LM-074')
  })
})

describe('after a swap, the replacement’s own take-first lessons', () => {
  const need = takeFirstTags('LM-074')

  it('are listed in one line with an Add button each, and no Curriculum changed card appears', async () => {
    const user = userEvent.setup()
    seed(['LM-032'])
    show()
    await user.click(screen.getByRole('button', { name: /^Swap in / }))
    expect(current().steps[0].resourceTag).toBe('LM-074')
    // One line, naming each lesson; nothing was added by the swap.
    const line = screen.getByTestId('swap-take-first')
    expect(within(line).getAllByText(/^Suggested to take first: /)).toHaveLength(1)
    for (const tag of need) {
      const title = lessonByTag(tag)!.title
      expect(line).toHaveTextContent(title)
      expect(within(line).getByRole('button', { name: `Add ${title}` })).toBeInTheDocument()
    }
    expect(barSteps(current()).map((x) => x.resourceTag)).toEqual(['LM-074', 'o/outcome'])
    // No extra cards, in the objective or in Updates.
    expect(screen.queryAllByTestId('objective-change')).toHaveLength(0)
    expect(computeObjectiveChanges(current())).toEqual([])
  })

  it('are added one by one, before the swapped-in step, only when the learner presses Add', async () => {
    const user = userEvent.setup()
    seed(['LM-032'])
    show()
    await user.click(screen.getByRole('button', { name: /^Swap in / }))
    const first = lessonByTag(need[0])!.title
    await user.click(screen.getByRole('button', { name: `Add ${first}` }))
    expect(barSteps(current()).map((x) => x.resourceTag)).toEqual([need[0], 'LM-074', 'o/outcome'])
    expect(screen.getByRole('status')).toHaveTextContent(
      `${first} was added before ${lessonByTag('LM-074')!.title}.`
    )
    expect(screen.queryByRole('button', { name: `Add ${first}` })).toBeNull()
    for (const tag of need.slice(1)) {
      expect(
        screen.getByRole('button', { name: `Add ${lessonByTag(tag)!.title}` })
      ).toBeInTheDocument()
    }
    expect(computeObjectiveChanges(current())).toEqual([])
    // The last one added clears the line.
    for (const tag of need.slice(1)) {
      await user.click(screen.getByRole('button', { name: `Add ${lessonByTag(tag)!.title}` }))
    }
    expect(screen.queryByTestId('swap-take-first')).toBeNull()
    expect(barSteps(current()).map((x) => x.resourceTag)).toEqual([...need, 'LM-074', 'o/outcome'])
  })

  it('lists only the lessons the objective does not already hold, and no line when it holds them all', async () => {
    const user = userEvent.setup()
    seed([need[0], 'LM-032'])
    show()
    await user.click(screen.getByRole('button', { name: /^Swap in / }))
    expect(screen.queryByRole('button', { name: `Add ${lessonByTag(need[0])!.title}` })).toBeNull()
    expect(screen.getAllByRole('button', { name: /^Add / })).toHaveLength(need.length - 1)

    resetJourneyWorld()
    seed([...need, 'LM-032'])
    // The earlier render is still mounted; show the fresh objective in a new tree.
    document.body.innerHTML = ''
    show()
    await user.click(screen.getByRole('button', { name: /^Swap in / }))
    expect(screen.queryByTestId('swap-take-first')).toBeNull()
  })

  it('shows the same line in Updates after a swap there', async () => {
    const user = userEvent.setup()
    seed(['LM-032'])
    renderAt(<ObjectiveChangesList />)
    await user.click(screen.getByRole('button', { name: /^Swap in / }))
    expect(within(screen.getByTestId('swap-take-first')).getAllByRole('button')).toHaveLength(
      need.length
    )
    expect(screen.queryAllByTestId('objective-change')).toHaveLength(0)
  })
})

describe('a lesson revised in an objective: the card is the only notice', () => {
  const version = tls.contentVersion ?? 1
  function Count() {
    return <p data-testid="count">{useUpdatesCount()}</p>
  }
  const engage = (v: number) =>
    useUpdatesStore.setState({
      engaged: {
        [TLS]: { version: v, moduleId: tls.id, title: tls.title, takeFirst: prereqs },
      },
      releaseSeenAt: '2026-01-01T00:00:00.000Z',
    })

  it('"Lesson revised" counts once on the Updates tab, with no "revised" release notice beside it', async () => {
    const user = userEvent.setup()
    seed([...prereqs, TLS], (o) => {
      o.builtOn!.lessons[TLS].version = 0
    })
    engage(version - 1)
    useMyWorkStore.setState({
      comments: [
        {
          id: 'c1',
          tag: `${TLS}/s:${sections[0].id}`,
          body: 'note',
          contentVersion: version - 1,
        } as never,
      ],
    })
    renderAt(
      <>
        <Count />
        <UpdatesMount />
      </>
    )
    const list = screen.getByTestId('objective-changes-list')
    expect(within(list).getByText('Lesson revised')).toBeInTheDocument()
    expect(Number(screen.getByTestId('count').textContent)).toBe(1)
    expect(screen.queryByTestId('update-notice')).toBeNull()
    // Answering the card does not bring the release notice back.
    await user.click(within(list).getByRole('button', { name: 'Mark seen' }))
    expect(Number(screen.getByTestId('count').textContent)).toBe(0)
    expect(screen.queryByTestId('update-notice')).toBeNull()
  })

  it('"Curriculum changed" counts once, and adding the step does not bring the release notice back', async () => {
    const user = userEvent.setup()
    const [first, ...others] = prereqs
    seed([...others, TLS], (o) => {
      o.builtOn!.prerequisites[TLS] = others
      o.builtOn!.lessons[TLS].version = 0
    })
    engage(version - 1)
    renderAt(
      <>
        <Count />
        <UpdatesMount />
      </>
    )
    expect(Number(screen.getByTestId('count').textContent)).toBe(1)
    expect(screen.queryByTestId('update-notice')).toBeNull()
    await user.click(screen.getByRole('button', { name: 'Add it to my objective' }))
    expect(current().steps.some((x) => x.resourceTag === first)).toBe(true)
    expect(Number(screen.getByTestId('count').textContent)).toBe(0)
  })

  it('a revision no card tells about is still told by the release notice, once', () => {
    seed([...prereqs, TLS], (o) => {
      o.builtOn!.lessons[TLS].version = 0
    })
    engage(version - 1)
    renderAt(
      <>
        <Count />
        <UpdatesMount />
      </>
    )
    expect(Number(screen.getByTestId('count').textContent)).toBe(1)
  })
})

describe('a retired step always has a way out, and no button does nothing silently', () => {
  const seedRetired = (state: Objective['state'] = 'active', withReplacement = false) =>
    seed([prereqs[0], 'LM-032', ...(withReplacement ? ['LM-074'] : [])], () => {}, state)

  it('on a completed objective the card can be marked seen, without reopening it, and the count drops', async () => {
    const user = userEvent.setup()
    seedRetired('completed')
    function Count() {
      return <p data-testid="count">{useUpdatesCount()}</p>
    }
    renderAt(
      <>
        <Count />
        <Live />
      </>
    )
    expect(screen.getByTestId('count')).toHaveTextContent('1')
    await user.click(screen.getByRole('button', { name: 'Mark seen' }))
    expect(screen.queryByTestId('objective-change')).toBeNull()
    expect(screen.getByTestId('count')).toHaveTextContent('0')
    expect(current().state).toBe('completed')
    expect(current().steps[1].resourceTag).toBe('LM-032')
  })

  it('when the objective already holds the replacement there is no swap button: it says why, and the card can be answered', async () => {
    const user = userEvent.setup()
    seedRetired('completed', true)
    show()
    const card = screen.getByTestId('objective-change')
    expect(within(card).queryByRole('button', { name: /^Swap in/ })).toBeNull()
    expect(card).toHaveTextContent(
      /is already a step of this objective, so there is nothing to swap in/
    )
    await user.click(within(card).getByRole('button', { name: 'Mark seen' }))
    expect(screen.queryByTestId('objective-change')).toBeNull()
  })

  it('on an open objective with the replacement already held, Put this step off and Mark seen are both there', () => {
    seedRetired('active', true)
    show()
    expect(screen.getByRole('button', { name: 'Put this step off' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Mark seen' })).toBeInTheDocument()
  })

  it('says so, and changes nothing, when the store cannot make the swap', async () => {
    const user = userEvent.setup()
    seedRetired()
    useJourneyStore.setState({ swapRetiredStep: () => false })
    show()
    await user.click(screen.getByRole('button', { name: /^Swap in / }))
    expect(screen.getByRole('status')).toHaveTextContent(/Nothing was changed/)
    expect(current().steps[1].resourceTag).toBe('LM-032')
  })

  it('says so, and clears the card, when "Add it" cannot add the step', async () => {
    const user = userEvent.setup()
    const [, ...rest] = prereqs
    seed([...rest, TLS], (o) => {
      o.builtOn!.prerequisites[TLS] = rest
    })
    useJourneyStore.setState({ addRequiredStep: () => false })
    show()
    await user.click(screen.getByRole('button', { name: 'Add it to my objective' }))
    expect(screen.getByRole('status')).toHaveTextContent(/Nothing was added/)
    expect(screen.queryByTestId('objective-change')).toBeNull()
  })
})

describe('focus after a card is answered', () => {
  it('goes to the message on an objective page', async () => {
    const user = userEvent.setup()
    seed([...prereqs, TLS], (o) => {
      o.builtOn!.lessons[TLS].sections = withoutNewest(o.builtOn!.lessons[TLS].sections)
    })
    show()
    await user.click(screen.getByRole('button', { name: 'Mark seen' }))
    await waitFor(() => expect(screen.getByRole('status')).toHaveFocus())
    expect(screen.getByRole('status')).toHaveTextContent('is marked seen')
  })

  it('goes to the message in Updates too, instead of dropping to the top of the page', async () => {
    const user = userEvent.setup()
    seed([...prereqs, TLS], (o) => {
      o.builtOn!.lessons[TLS].sections = withoutNewest(o.builtOn!.lessons[TLS].sections)
    })
    renderAt(<ObjectiveChangesList />)
    await user.click(screen.getByRole('button', { name: 'Mark seen' }))
    await waitFor(() =>
      expect(within(screen.getByTestId('objective-changes-list')).getByRole('status')).toHaveFocus()
    )
  })
})

describe('the same change in two objectives', () => {
  it('is one card and one count in Updates, and Mark seen answers it for both', async () => {
    const user = userEvent.setup()
    seed([...prereqs, TLS], (o) => {
      o.builtOn!.lessons[TLS].sections = withoutNewest(o.builtOn!.lessons[TLS].sections)
    })
    const first = current()
    const second: Objective = { ...structuredClone(first), id: 'o2' }
    useJourneyStore.setState({
      objectives: { o: first, o2: second },
      order: ['o', 'o2'],
      focus: { architect: 'o' },
    })
    function Count() {
      return <p data-testid="count">{useUpdatesCount()}</p>
    }
    renderAt(
      <>
        <Count />
        <ObjectiveChangesList />
      </>
    )
    expect(screen.getAllByTestId('objective-change')).toHaveLength(1)
    expect(screen.getByTestId('count')).toHaveTextContent('1')
    await user.click(screen.getByRole('button', { name: 'Mark seen' }))
    expect(screen.queryByTestId('objective-change')).toBeNull()
    expect(screen.getByTestId('count')).toHaveTextContent('0')
    expect(useJourneyStore.getState().objectives.o.acknowledged?.length).toBe(1)
    expect(useJourneyStore.getState().objectives.o2.acknowledged?.length).toBe(1)
  })
})

describe('a step whose tag the Hub does not list keeps its wording', () => {
  it('shows no notice', () => {
    seed([prereqs[0], 'LM-999'])
    show()
    expect(screen.queryByTestId('objective-change')).toBeNull()
  })
})

describe('an objective made before the Hub recorded what it was built on', () => {
  it('is recorded as it stands when the Hub first looks at it, with no changes told', () => {
    seed([...prereqs, TLS], (o) => {
      delete o.builtOn
    })
    function Probe() {
      useRoleObjectives()
      return null
    }
    renderAt(<Probe />)
    expect(current().builtOn?.origin).toBe('first-seen')
    expect(current().steps.map((s) => s.resourceTag)).toEqual([...prereqs, TLS, 'o/outcome'])
    show()
    expect(screen.queryByTestId('objective-change')).toBeNull()
  })
})

describe('in Updates', () => {
  it('lists the same cards across objectives and counts them on the tab', () => {
    seed([...prereqs, TLS], (o) => {
      o.builtOn!.lessons[TLS].sections = withoutNewest(o.builtOn!.lessons[TLS].sections)
    })
    function Count() {
      return <p data-testid="count">{useUpdatesCount()}</p>
    }
    renderAt(
      <>
        <Count />
        <UpdatesMount />
      </>
    )
    const list = screen.getByTestId('objective-changes-list')
    expect(within(list).getByText('New section')).toBeInTheDocument()
    expect(within(list).getByText(/\(1 new\)/)).toBeInTheDocument()
    expect(Number(screen.getByTestId('count').textContent)).toBeGreaterThanOrEqual(1)
  })

  it('shows nothing when there is nothing to tell', () => {
    seed([...prereqs, TLS])
    renderAt(<ObjectiveChangesList />)
    expect(screen.queryByTestId('objective-changes-list')).toBeNull()
  })
})

describe('work filed under a swapped step', () => {
  it('the panels read the former tag as part of the step', () => {
    seed([prereqs[0], 'LM-074'], (o) => {
      o.steps[1].formerTags = ['LM-032']
    })
    function Probe() {
      return (
        <p data-testid="tags">
          {usePanelObjectives()
            .work[0].steps.map((s) => s.tag)
            .join(',')}
        </p>
      )
    }
    renderAt(<Probe />)
    const tags = screen.getByTestId('tags').textContent
    expect(tags).toContain('LM-032')
    expect(tags).toContain('LM-074')
  })
})
