// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import '@testing-library/jest-dom'
import { Glossary } from './Glossary'
import { usePersonaStore } from '@/store/usePersonaStore'

beforeEach(() => {
  usePersonaStore.setState({ selectedPersona: null })
})

const renderGlossary = () =>
  render(
    <MemoryRouter>
      <Glossary isOpen onClose={() => {}} />
    </MemoryRouter>
  )

const search = (value: string) =>
  fireEvent.change(screen.getByLabelText('Search glossary terms'), { target: { value } })

describe('Glossary search — match all words', () => {
  it('finds the Purdue Model term when stopwords and word order differ', async () => {
    renderGlossary()
    expect(await screen.findByText(/terms?$/)).toBeInTheDocument()
    search('the model for Purdue')
    expect(await screen.findByText('Purdue Model')).toBeInTheDocument()
    expect(screen.queryByText('No terms match your search.')).not.toBeInTheDocument()
  })

  it('still matches the exact phrase and the single word', async () => {
    renderGlossary()
    expect(await screen.findByText(/terms?$/)).toBeInTheDocument()
    search('purdue model')
    expect(await screen.findByText('Purdue Model')).toBeInTheDocument()
    search('purdue')
    expect(await screen.findByText('Purdue Model')).toBeInTheDocument()
  })

  it('still shows the empty state when a word matches nothing', async () => {
    renderGlossary()
    expect(await screen.findByText(/terms?$/)).toBeInTheDocument()
    search('purdue zzzznotaword')
    expect(await screen.findByText('No terms match your search.')).toBeInTheDocument()
  })

  it('falls back to all-but-one matches, with a notice, for "purdue model for OT"', async () => {
    renderGlossary()
    await screen.findByText(/terms?$/)
    search('purdue model for OT')
    expect(await screen.findByText('Purdue Model')).toBeInTheDocument()
    const notice = screen.getByRole('status')
    expect(notice).toHaveTextContent(/No term contains every word/)
    expect(notice).toHaveTextContent('"ot"')
    expect(notice).toHaveAttribute('aria-live', 'polite')
  })

  it('shows no notice when some term contains every word', async () => {
    renderGlossary()
    await screen.findByText(/terms?$/)
    search('the model for Purdue')
    await screen.findByText('Purdue Model')
    expect(screen.getByRole('status')).toBeEmptyDOMElement()
    search('purdue model')
    await screen.findByText('Purdue Model')
    expect(screen.getByRole('status')).toBeEmptyDOMElement()
  })

  it('does not fall back for a 2-word query with no match', async () => {
    renderGlossary()
    await screen.findByText(/terms?$/)
    search('purdue zzzznotaword')
    expect(await screen.findByText('No terms match your search.')).toBeInTheDocument()
    expect(screen.getByRole('status')).toBeEmptyDOMElement()
  })

  it('leaves empty and stopword-only queries unfiltered', async () => {
    renderGlossary()
    await screen.findByText(/terms?$/)
    const all = screen.getByText(/^\d+ terms?$/).textContent
    search('for the')
    expect(screen.getByText(/^\d+ terms?$/).textContent).toBe(all)
    expect(screen.getByRole('status')).toBeEmptyDOMElement()
  })
})

describe('Glossary ranking, CSWP.39 matching, and duplicate acronym suppression', () => {
  it('ranks CMVP and FIPS 140-3 ahead of ACVP', async () => {
    renderGlossary()
    await screen.findByText(/terms?$/)

    search('CMVP')
    const cmvpHeadings = await screen.findAllByRole('heading', { level: 3 })
    expect(cmvpHeadings[0]).toHaveTextContent('CMVP')

    search('FIPS 140-3')
    const fipsHeadings = await screen.findAllByRole('heading', { level: 3 })
    expect(fipsHeadings[0]).toHaveTextContent('FIPS 140-3')
  })

  it('finds CSWP 39 at rank #1 when searching "CSWP.39"', async () => {
    renderGlossary()
    await screen.findByText(/terms?$/)
    search('CSWP.39')
    const headings = await screen.findAllByRole('heading', { level: 3 })
    expect(headings[0]).toHaveTextContent('CSWP 39')
  })

  it('ranks Known-Answer Test at rank #1 for "KAT"', async () => {
    renderGlossary()
    await screen.findByText(/terms?$/)
    search('KAT')
    const headings = await screen.findAllByRole('heading', { level: 3 })
    expect(headings[0]).toHaveTextContent('Known-Answer Test')
  })

  it('renders CBOM without duplicate "(CBOM)" parenthetical label', async () => {
    renderGlossary()
    await screen.findByText(/terms?$/)
    search('CBOM')
    const headings = await screen.findAllByRole('heading', { level: 3 })
    expect(headings[0]).toHaveTextContent('CBOM')
    expect(screen.queryByText('(CBOM)')).not.toBeInTheDocument()
  })

  it('finds FIPS 203 at rank #1 when searching "FIPS-203"', async () => {
    renderGlossary()
    await screen.findByText(/terms?$/)
    search('FIPS-203')
    const headings = await screen.findAllByRole('heading', { level: 3 })
    expect(headings[0]).toHaveTextContent('FIPS 203')
  })

  it('sorts foundational/beginner terms first for Curious Explorer when search is empty', async () => {
    usePersonaStore.setState({ selectedPersona: 'curious' })
    renderGlossary()
    await screen.findByText(/terms?$/)
    const headings = await screen.findAllByRole('heading', { level: 3 })
    expect(headings[0]).not.toHaveTextContent('21 CFR Part 11')
    // Top visible card should be a beginner term, not an advanced compliance standard
    const firstCard = headings[0].closest('.glass-panel')
    expect(firstCard).toHaveTextContent(/beginner/i)
  })

  it('renders plain-English math intuition ahead of formal definitions for LWE, Module-LWE, and SIS', async () => {
    renderGlossary()
    await screen.findByText(/terms?$/)

    search('LWE')
    const lweHeadings = await screen.findAllByRole('heading', { level: 3 })
    expect(lweHeadings[0]).toHaveTextContent('Learning With Errors')
    expect(screen.getAllByText('In plain English:')[0]).toBeVisible()
    expect(
      screen.getByText(/secret vector is multiplied by public random numbers modulo a prime/)
    ).toBeVisible()

    search('Module-LWE')
    const mlweHeadings = await screen.findAllByRole('heading', { level: 3 })
    expect(mlweHeadings[0]).toHaveTextContent('Module-LWE')

    search('SIS')
    const sisHeadings = await screen.findAllByRole('heading', { level: 3 })
    expect(sisHeadings[0]).toHaveTextContent('Short Integer Solution')
  })
})
