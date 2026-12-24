// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Render test for the Talking About PQC Accurately module — asserts the header,
 * the in-page description and the standard six-tab set render, and that the
 * Claim Checker reveals its explanation after a choice.
 */
import { moduleHasReferences } from '../../common/ModuleReferencesTab'
import { moduleToolItems } from '../../common/ModuleMigrateTab'
import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import '@testing-library/jest-dom'
import { EmbedProvider } from '../../../../embed/EmbedProvider'
import { TalkingAboutPQCModule } from './index'
import { Introduction } from './components/Introduction'
import { ChoiceDrill } from './workshop/ChoiceDrill'
import { CLAIMS, QUESTIONS } from './data'

describe('Talking About PQC Accurately module render', () => {
  it('renders the header, the in-page description, and all six tabs', () => {
    render(
      <EmbedProvider>
        <MemoryRouter>
          <TalkingAboutPQCModule />
        </MemoryRouter>
      </EmbedProvider>
    )
    expect(
      screen.getByRole('heading', { name: 'Talking About PQC Accurately' })
    ).toBeInTheDocument()
    expect(document.querySelector('[data-page-part="decision"]')).toHaveTextContent(/\w{4}/)
    for (const name of [
      'Learn',
      'Visual',
      'Workshop',
      'Exercises',
      ...(moduleHasReferences('talking-about-pqc', undefined) ? ['References'] : []),
      ...(moduleToolItems('talking-about-pqc').length > 0 ? ['Tools & Products'] : []),
    ]) {
      expect(screen.getByRole('tab', { name })).toBeInTheDocument()
    }
  })
})

describe('drill data', () => {
  it('gives every item exactly one accurate option and an explanation', () => {
    for (const item of [...CLAIMS, ...QUESTIONS]) {
      expect(item.options.filter((o) => o.correct)).toHaveLength(1)
      expect(item.why.length).toBeGreaterThan(0)
    }
  })

  it('reveals the explanation once an option is picked', () => {
    const [first] = CLAIMS
    render(<ChoiceDrill heading="Claim Checker" intro="intro" items={[first]} />)
    expect(screen.queryByText(first.why)).not.toBeInTheDocument()
    const btn = screen.getByRole('button', { name: first.options[0].text })
    expect(btn).toHaveAttribute('aria-pressed', 'false')
    fireEvent.click(btn)
    expect(btn).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByText(first.why)).toBeInTheDocument()
  })

  it('separates federal agency EO 14412 / OMB M-26-15 mandates from the proposed FAR contractor rule', () => {
    render(
      <EmbedProvider>
        <MemoryRouter>
          <Introduction />
        </MemoryRouter>
      </EmbedProvider>
    )
    const rows = screen.getAllByRole('row').map((r) => r.textContent ?? '')
    const agencyRow = rows.find((t) => /federal civilian agency/i.test(t))
    const contractorRow = rows.find((t) => /Covered US federal contractors/i.test(t))
    expect(agencyRow).toBeDefined()
    expect(agencyRow).toMatch(/In force for federal agencies/)
    expect(agencyRow).not.toMatch(/and their contractors/i)

    expect(contractorRow).toBeDefined()
    expect(contractorRow).toMatch(/not binding on contractors until finalized in the FAR/i)
    expect(contractorRow).toMatch(/digital-signatures date applies to federal agencies/i)

    const usDeadline = CLAIMS.find((c) => c.id === 'us-deadline')
    const accurate = usDeadline?.options.find((o) => o.correct)
    expect(accurate?.text).toMatch(/tells the FAR Council to propose a rule/i)
    expect(accurate?.text).toMatch(/finalized in the FAR and incorporated into contracts/i)
    expect(accurate?.text).not.toMatch(/and the contractors serving them must use/i)
  })

  it('warns against citing retired FIPS 140-2 certificates and links to Business Center & Compliance tools', () => {
    render(
      <EmbedProvider>
        <MemoryRouter>
          <Introduction />
        </MemoryRouter>
      </EmbedProvider>
    )
    expect(
      screen.getByText(/Do not cite retired FIPS 140-2 certificates as active PQC validations/i)
    ).toBeInTheDocument()
    expect(screen.getByText(/21\/22 September 2026/)).toBeInTheDocument()

    const hrefs = screen.getAllByRole('link').map((a) => a.getAttribute('href'))
    for (const href of [
      '/compliance',
      '/library?ref=OMB-M-26-15',
      '/library?ref=RFC-10024',
      '/business/tools/stakeholder-comms',
      '/business/tools/board-pitch',
      '/business/tools/contract-clause',
      '/business/tools/vendor-scorecard',
    ]) {
      expect(hrefs, `expected link to ${href}`).toContain(href)
    }
  })

  it('limits certificate and hybrid claims to what each one covers', () => {
    const all = [...CLAIMS, ...QUESTIONS]
    const item = (id: string) => all.find((i) => i.id === id)
    const answer = (id: string) => item(id)?.options.find((o) => o.correct)?.text

    expect(item('nist-approved')?.why).toMatch(/the algorithms it lists/)
    expect(answer('fips-for-pqc')).toMatch(/post-quantum algorithm as approved/)
    expect(answer('what-is-hybrid')).toMatch(/shared key stays secret/)
    expect(item('replace-now')?.why).not.toMatch(/longest/)
    expect(item('quantum-proof')?.why).not.toMatch(/standards bodies/)
  })
})
