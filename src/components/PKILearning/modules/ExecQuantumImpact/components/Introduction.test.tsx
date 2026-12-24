// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import '@testing-library/jest-dom'
import { EmbedProvider } from '../../../../../embed/EmbedProvider'
import { LESSON_GRAMMAR_COPY } from '@/data/lessonGrammarCopy'
import { EXEC_GUIDE_DATA, EXEC_SERVICE_CHECKLISTS } from '../data'
import { Introduction } from './Introduction'

function renderIntro() {
  return render(
    <EmbedProvider>
      <MemoryRouter initialEntries={['/learn/exec-quantum-impact']}>
        <Introduction onNavigateToWorkshop={() => {}} />
      </MemoryRouter>
    </EmbedProvider>
  )
}

function bullets(): string[] {
  renderIntro()
  return Array.from(document.querySelectorAll('li')).map((li) => li.textContent ?? '')
}

describe('Executive introduction: federal deadline bullets', () => {
  it('keeps the agency key-establishment and signature dates apart from the contractor direction', () => {
    const items = bullets()
    const keyEstablishment = items.find((t) => /2030 \(federal agencies\)/.test(t))
    const signatures = items.find((t) => /2031 \(federal agencies\)/.test(t))
    expect(keyEstablishment).toBeDefined()
    expect(signatures).toBeDefined()
    // the agency milestones are about agency systems, not contractors
    expect(keyEstablishment).not.toMatch(/contractor/i)
    expect(keyEstablishment).toMatch(/National Security\s+Systems excluded/)
    expect(signatures).toMatch(/agency systems/)
  })

  it('presents the contractor date as a direction to propose a rule, not as a binding duty', () => {
    const items = bullets()
    const farBullet = items.find((t) => /FAR\s+Council/.test(t))
    expect(farBullet).toBeDefined()
    expect(farBullet).toMatch(/proposed/i)
    expect(farBullet).toMatch(/binds no contractor until it\s+is finalized/)
    // the contractor direction is about NIST FIPS compliance, not a signature-specific 2031 date
    expect(farBullet).not.toMatch(/2031/)
  })

  it('does not say the order itself governs contractors', () => {
    const items = bullets()
    expect(items.join(' ')).not.toMatch(/High Value Assets[^.]*and covered contractors/i)
    expect(document.body.textContent).not.toMatch(/and the contractors that serve them/)
  })
})

describe('Executive introduction: business services vs. protected assets & educational checklists', () => {
  it('distinguishes operated business services from protected assets in lessonGrammarCopy and Introduction', () => {
    const ownTools = LESSON_GRAMMAR_COPY['exec-quantum-impact'].nextAction.ownToolsStep
    expect(ownTools).toContain('records archiving and retrieval')
    expect(ownTools).not.toContain('long-lived archives')

    renderIntro()
    expect(
      screen.getByRole('heading', { name: /Distinguish Business Services from Protected Assets/i })
    ).toBeInTheDocument()
    expect(screen.getByText(/the records themselves are not a service/i)).toBeInTheDocument()
  })

  it('renders all three educational checklists with fictional badges, limits, and own-tools verification', () => {
    expect(EXEC_SERVICE_CHECKLISTS).toHaveLength(3)
    renderIntro()

    expect(screen.getByTestId('exec-checklist-public-portal-connections')).toBeInTheDocument()
    expect(screen.getByTestId('exec-checklist-records-archiving-service')).toBeInTheDocument()
    expect(screen.getByTestId('exec-checklist-software-signing')).toBeInTheDocument()

    expect(screen.getAllByText('Fictional educational sample')).toHaveLength(3)
    expect(screen.getAllByText(/Northbridge Regional Bank/)).toHaveLength(3)
    expect(
      screen.getByText(
        /keep Hub playground or sample-test runs outside organizational evidence checklists/i
      )
    ).toBeInTheDocument()

    const hrefs = screen.getAllByRole('link').map((a) => a.getAttribute('href'))
    for (const href of [
      '/business/tools/program-charter',
      '/business/tools/roi-calculator',
      '/business/tools/board-pitch',
      '/business/tools/stakeholder-comms',
      '/business/tools/audit-checklist',
      '/compliance',
    ]) {
      expect(hrefs, `expected link to ${href}`).toContain(href)
    }
  })
})

describe('Executive lesson: claims stay within their sources', () => {
  it('states Mosca’s inequality and that the arrival date is unknown', () => {
    renderIntro()
    expect(document.body.textContent).toMatch(/X \+ Y is more than Z/)
    expect(document.body.textContent).toMatch(/Nobody knows Z/)
  })

  it('includes every system group of the OMB key-establishment phase', () => {
    const bullet = bullets().find((t) => /2030 \(federal agencies\)/.test(t))
    expect(bullet).toMatch(/highly\s+sensitive data/)
    expect(bullet).toMatch(/particularly vulnerable/)
  })

  it('does not put a date on a quantum computer or promise an inventory in days', () => {
    const hndl = EXEC_GUIDE_DATA.threatImpacts.find((t) => t.id === 'hndl-strategic')
    expect(hndl?.exampleScenario).toMatch(/If a capable quantum computer/)
    expect(hndl?.exampleScenario).not.toMatch(/In 5-10 years/)
    const inventory = EXEC_GUIDE_DATA.quickWins.find((w) => w.id === 'qw-inventory')
    expect(inventory?.description).not.toMatch(/in days/)
  })
})
