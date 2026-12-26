// SPDX-License-Identifier: AGPL-3.0-only
import { afterEach, describe, expect, it, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import '@testing-library/jest-dom'
import {
  assistantGoLink,
  type AssistantAnswer,
  type AssistantGroupName,
  type AssistantIntent,
  type AssistantRow,
} from '@/services/assistant/contract'
import {
  cnsaRow,
  conceptMlKem,
  directAnswerCnsa,
  doraRow,
  fips203Row,
  glossaryMlKem,
  makeRow,
  nameCardMlKem,
  notAFact,
  broadMatch,
  tlsModuleRow,
  tlsSimulatorRow,
} from '@/test/fixtures/assistantAnswers'
import { prepareAnswer, type RenderableAnswer } from '../answerRules'
import { RECIPE_BY_INTENT, recipeHeaderFor } from './RecipeHeader'
import { ASSISTANT_HEADER_MAX, assistantRecipesOn } from './recipeFlag'
import { dateWords, initialsOf, yearsIn } from './recipeData'

const grp = (name: AssistantGroupName, rows: AssistantRow[]) => ({ name, rows, more: [] })

/** A resources answer for an intent, from rows. */
function resourcesFor(intent: AssistantIntent, groups: ReturnType<typeof grp>[]): RenderableAnswer {
  const first = groups[0]?.rows[0]
  return {
    state: 'resources',
    question: `A question for ${intent}`,
    intent,
    intentLabel: intent,
    persona: null,
    answerText: 'Here is what the Hub holds on this.',
    note: 'Grouped: best first. No direct answer: resources only.',
    notHeld: false,
    source: first
      ? {
          label: 'Closest source',
          kind: first.kind,
          title: first.title,
          tag: first.tag,
          goLink: assistantGoLink(first.tag),
        }
      : null,
    groups,
  }
}

function draw(answer: RenderableAnswer, phone = false) {
  const onOpen = vi.fn<(row: AssistantRow) => void>()
  const node = recipeHeaderFor(answer, prepareAnswer(answer), phone, onOpen)
  const view = render(<>{node}</>)
  return { onOpen, node, view }
}

const threat = makeRow({
  kind: 'Threat',
  tag: 'THR:hndl',
  title: 'Harvest now, decrypt later',
  status: 'High',
  extract:
    'An attacker records encrypted traffic today to decrypt it once a quantum computer exists.',
  action: 'Go to page',
  group: 'Data pages',
})
const product = (n: number, status: string | null) =>
  makeRow({
    kind: 'Product',
    tag: `PRD:p${n}`,
    title: `HSM ${n}`,
    status,
    action: 'Go to page',
    group: 'Data pages',
  })
const person = makeRow({
  kind: 'Leader',
  tag: 'LDR:dm',
  title: 'Dustin Moody',
  extract: 'NIST, mathematician and PQC project lead.',
  action: 'Go to page',
  group: 'Data pages',
})
const release = makeRow({
  kind: 'Release note',
  tag: 'CHG:4.228.0',
  title: '4.228.0',
  extract: 'One card per answer, resource tabs with a stepper, a resizable drawer.',
  action: 'Go to page',
  group: 'Data pages',
})
const sitePage = makeRow({
  kind: 'Page',
  tag: 'PAGE:library',
  title: 'Library',
  extract: 'Standards and documents.',
  action: 'Go to page',
  group: 'Data pages',
})

afterEach(() => {
  localStorage.clear()
})

describe('the recipe table', () => {
  it('holds one recipe for each of the 19 intents the engine reads (18 recipes: the two tool intents share one)', () => {
    expect(Object.keys(RECIPE_BY_INTENT)).toHaveLength(19)
    expect(new Set(Object.values(RECIPE_BY_INTENT)).size).toBe(18)
  })

  it('sets the measured budgets: 120 px on a wide drawer, 106 px on the phone', () => {
    expect(ASSISTANT_HEADER_MAX).toEqual({ desktop: 120, phone: 106 })
  })
})

describe('the switch', () => {
  it('is off by default, and on only for the value 1', () => {
    expect(assistantRecipesOn()).toBe(false)
    localStorage.setItem('pqc-feature-assistant-recipes', '0')
    expect(assistantRecipesOn()).toBe(false)
    localStorage.setItem('pqc-feature-assistant-recipes', '1')
    expect(assistantRecipesOn()).toBe(true)
  })
})

describe('one header for each intent', () => {
  it('name: the kind, the tag, the title, the first words and Open', async () => {
    const { onOpen } = draw(nameCardMlKem as RenderableAnswer)
    const box = screen.getByRole('group', { name: 'ML-KEM (FIPS 203)' })
    expect(box).toHaveAttribute('data-recipe', 'name')
    expect(within(box).getByText('ALG:ML-KEM')).toBeInTheDocument()
    expect(
      within(box).getByText('A lattice-based key-encapsulation mechanism.')
    ).toBeInTheDocument()
    await userEvent.click(within(box).getByRole('button', { name: /^Open: ML-KEM/ }))
    expect(onOpen).toHaveBeenCalledWith(expect.objectContaining({ tag: 'ALG:ML-KEM' }))
  })

  it('broad: counts the resources and the types, and names the biggest tabs', () => {
    draw(broadMatch as RenderableAnswer)
    const box = screen.getByRole('group', { name: 'Broad topic' })
    expect(box).toHaveAttribute('data-recipe', 'broad')
    expect(
      within(box).getByText(/The Hub holds 1 resource on this across 1 type\./)
    ).toBeInTheDocument()
    expect(within(box).getByText('Learn 1')).toBeInTheDocument()
  })

  it("concept: the definition in the record's own words, then where it comes from", () => {
    draw(conceptMlKem as RenderableAnswer)
    const box = screen.getByRole('group', { name: 'Definition' })
    expect(box).toHaveAttribute('data-recipe', 'concept')
    expect(within(box).getByText(glossaryMlKem.extract)).toBeInTheDocument()
    expect(within(box).getByText('Hub glossary · ML-KEM')).toBeInTheDocument()
  })

  it('fact: the value, the evidence line and Open', () => {
    draw(directAnswerCnsa as RenderableAnswer)
    const box = screen.getByRole('group', { name: 'Direct answer' })
    expect(box).toHaveAttribute('data-recipe', 'fact')
    expect(within(box).getByText(/2030 for software and firmware signing/)).toBeInTheDocument()
    expect(within(box).getByText(/^Evidence: Compliance framework: CNSA 2\.0/)).toBeInTheDocument()
    expect(within(box).getByRole('button', { name: 'Open: CNSA 2.0' })).toBeInTheDocument()
  })

  it('fact: keeps showing a direct answer for an intent that has no recipe of its own for it', () => {
    draw({ ...(directAnswerCnsa as RenderableAnswer), intent: 'rules' } as RenderableAnswer)
    expect(screen.getByRole('group', { name: 'Direct answer' })).toHaveAttribute(
      'data-recipe',
      'fact'
    )
  })

  it('list: the number of records and the first three by name', () => {
    draw(
      resourcesFor('list', [grp('References', [fips203Row, glossaryMlKem, cnsaRow, tlsModuleRow])])
    )
    const box = screen.getByRole('group', { name: 'List' })
    expect(within(box).getByText('4 records')).toBeInTheDocument()
    expect(within(box).getByText('ML-KEM')).toBeInTheDocument()
    expect(within(box).getByText('+1')).toBeInTheDocument()
  })

  it('compare: a table of up to three records on a wide drawer, a one-line summary on the phone', () => {
    const answer = resourcesFor('compare', [grp('References', [fips203Row, cnsaRow, doraRow])])
    draw(answer)
    const table = screen.getByRole('table')
    expect(within(table).getAllByRole('columnheader')).toHaveLength(4)
    expect(within(table).getByText('Final Standard')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /^Open compare:/ })).toBeInTheDocument()
  })

  it('compare, phone: a summary and Open instead of the table', () => {
    draw(resourcesFor('compare', [grp('References', [fips203Row, cnsaRow])]), true)
    expect(screen.queryByRole('table')).toBeNull()
    expect(screen.getByText('Compare · 2 records')).toBeInTheDocument()
  })

  it('compare: needs two records', () => {
    expect(
      draw(resourcesFor('compare', [grp('References', [fips203Row])])).view.container
    ).toBeEmptyDOMElement()
  })

  it('currency: the status and the date the record was checked', () => {
    const answer = {
      ...(directAnswerCnsa as RenderableAnswer),
      intent: 'currency',
      direct: {
        ...directAnswerCnsa.direct,
        value: 'FIPS 203 is in force; no replacement recorded.',
        evidence: {
          ...directAnswerCnsa.direct.evidence,
          revision: 'Verified 2026-09-08, library_11242026_r6',
        },
      },
    } as RenderableAnswer
    draw(answer)
    const box = screen.getByRole('group', { name: 'Status' })
    expect(box).toHaveAttribute('data-recipe', 'currency')
    expect(within(box).getByText('Verified 8 Sep 2026')).toBeInTheDocument()
    expect(
      within(box).getByText('FIPS 203 is in force; no replacement recorded.')
    ).toBeInTheDocument()
  })

  it('currency: a record without a status and without a direct answer keeps the old header', () => {
    const bare = makeRow({
      kind: 'Library document',
      tag: 'LIB:x',
      title: 'X',
      action: 'Read here',
      group: 'References',
    })
    expect(draw(resourcesFor('currency', [grp('References', [bare])])).node).toBeNull()
  })

  it('dates: the years of the answer on a lane, and the value; no lane on the phone', () => {
    draw(directAnswerCnsa as RenderableAnswer)
    expect(directAnswerCnsa.intent).toBe('fact')
    const dated = {
      ...(directAnswerCnsa as RenderableAnswer),
      intent: 'dates',
      direct: {
        ...directAnswerCnsa.direct,
        value: '2025 prefer; 2027 new systems; 2030 equipment; 2033 all',
      },
    } as RenderableAnswer
    const wide = draw(dated)
    const box = screen.getAllByRole('group', { name: 'Dates' })[0]
    expect(box).toHaveAttribute('data-recipe', 'dates')
    expect(within(box).getAllByText(/^20\d\d$/)).toHaveLength(4)
    wide.view.unmount()
    draw(dated, true)
    expect(
      within(screen.getByRole('group', { name: 'Dates' })).queryAllByText(/^20\d\d$/)
    ).toHaveLength(0)
  })

  it("rules: the rule's status, its first words and who it applies to", () => {
    draw(resourcesFor('rules', [grp('Data pages', [cnsaRow])]))
    const box = screen.getByRole('group', { name: 'Rule' })
    expect(box).toHaveAttribute('data-recipe', 'rules')
    expect(within(box).getByText('Active')).toBeInTheDocument()
    expect(within(box).getByText('Industries: Government · Place: US')).toBeInTheDocument()
  })

  it('risk: the threat, its status and what it says', () => {
    draw(resourcesFor('risk', [grp('Data pages', [threat])]))
    const box = screen.getByRole('group', { name: 'Threat' })
    expect(box).toHaveAttribute('data-recipe', 'risk')
    expect(within(box).getByText('Harvest now, decrypt later')).toBeInTheDocument()
    expect(within(box).getByText('High')).toBeInTheDocument()
  })

  it('learning: the first lessons, the first one marked as where to start', () => {
    draw(resourcesFor('learning', [grp('Learn', [tlsModuleRow])]))
    const box = screen.getByRole('group', { name: 'Where to start' })
    expect(box).toHaveAttribute('data-recipe', 'learning')
    expect(
      within(box).getByText('1 lesson · Stage: Practitioner · Start with TLS Basics')
    ).toBeInTheDocument()
  })

  it('planning: the same strip under its own label', () => {
    draw(resourcesFor('planning', [grp('Learn', [tlsModuleRow])]))
    expect(screen.getByRole('group', { name: 'Plan' })).toHaveAttribute('data-recipe', 'planning')
  })

  it('business_tool and technical_tool: the tool, what it does, and Try it here', async () => {
    const { onOpen } = draw(resourcesFor('technical_tool', [grp('Tools', [tlsSimulatorRow])]))
    const box = screen.getByRole('group', { name: 'Tool' })
    expect(box).toHaveAttribute('data-recipe', 'tool')
    await userEvent.click(within(box).getByRole('button', { name: 'Try it here: TLS simulator' }))
    expect(onOpen).toHaveBeenCalledWith(expect.objectContaining({ tag: 'PT-033' }))
  })

  it('products: how many matches, and how many at each support level the records state', () => {
    draw(
      resourcesFor('products', [
        grp('Data pages', [
          product(1, 'Available'),
          product(2, 'Available'),
          product(3, 'Planned'),
        ]),
      ])
    )
    const box = screen.getByRole('group', { name: 'Products' })
    expect(within(box).getByText('Products · 3 matches')).toBeInTheDocument()
    expect(within(box).getByText('Available 2')).toBeInTheDocument()
    expect(within(box).getByText('Planned 1')).toBeInTheDocument()
  })

  it('products: without a stated level the first records are named instead', () => {
    draw(resourcesFor('products', [grp('Data pages', [product(1, null), product(2, null)])]))
    expect(screen.getByText('HSM 1')).toBeInTheDocument()
  })

  it('source_document: the document, who published it and its status', () => {
    draw(resourcesFor('source_document', [grp('References', [fips203Row])]))
    const box = screen.getByRole('group', { name: 'Document' })
    expect(box).toHaveAttribute('data-recipe', 'source_document')
    expect(within(box).getByText('Library document · NIST standard')).toBeInTheDocument()
    expect(within(box).getByText('Final Standard')).toBeInTheDocument()
    expect(within(box).getByRole('button', { name: /^Source:/ })).toBeInTheDocument()
  })

  it('people: initials, the name and what the record says', () => {
    draw(resourcesFor('people', [grp('Data pages', [person])]))
    const box = screen.getByRole('group', { name: 'Person' })
    expect(box).toHaveAttribute('data-recipe', 'people')
    expect(within(box).getByText('DM')).toBeInTheDocument()
    expect(within(box).getByText('NIST, mathematician and PQC project lead.')).toBeInTheDocument()
  })

  it('site: a release note is never offered, and nothing links to the changelog', () => {
    draw(resourcesFor('site', [grp('Data pages', [release])]))
    expect(screen.queryByRole('button', { name: /changelog/i })).toBeNull()
    expect(screen.queryByText(/Release note/)).toBeNull()
  })

  it('site: a page of the Hub', () => {
    draw(resourcesFor('site', [grp('Data pages', [sitePage])]))
    expect(screen.getByRole('button', { name: 'Open page: Library' })).toBeInTheDocument()
  })

  it('not_fact: the note is the answer line', () => {
    draw(notAFact as RenderableAnswer)
    const box = screen.getByRole('group', { name: 'Note' })
    expect(box).toHaveAttribute('data-recipe', 'not_fact')
    expect(within(box).getByText(/^The Hub does not state this as a fact/)).toBeInTheDocument()
  })
})

describe('a header that cannot be filled', () => {
  it('returns nothing for an answer the Hub does not hold, and for named choices', () => {
    const held = {
      state: 'not-held',
      question: 'q',
      intent: 'fact',
      persona: null,
      answerText: '',
      note: '',
      groups: [],
    } as unknown as RenderableAnswer
    expect(draw(held).node).toBeNull()
    expect(
      draw({
        ...(nameCardMlKem as RenderableAnswer),
        state: 'choices',
        choices: [],
        nameCard: undefined,
      } as unknown as RenderableAnswer).node
    ).toBeNull()
  })

  it("keeps the old header when the answer carries a module's own text box", () => {
    const withPassage = {
      ...(conceptMlKem as AssistantAnswer),
      passage: { heading: 'From the lesson', text: 'Some text.' },
    } as unknown as RenderableAnswer
    expect(draw(withPassage).node).toBeNull()
  })

  it("leaves out a paid standard's text: it is never quoted", () => {
    const paid = { ...fips203Row, paidReferenceOnly: true, extract: '' }
    expect(draw(resourcesFor('concept', [grp('References', [paid])])).node).toBeNull()
  })
})

describe('helpers', () => {
  it('reads years, dates and initials', () => {
    expect(yearsIn('2033 all; 2025 prefer; 2025 again; 2030')).toEqual([2025, 2030, 2033])
    expect(dateWords('2026-09-08')).toBe('8 Sep 2026')
    expect(initialsOf('Dustin Moody')).toBe('DM')
    expect(initialsOf('NIST')).toBe('N')
  })
})
