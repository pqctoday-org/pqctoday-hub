// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import '@testing-library/jest-dom'
import { EmbedProvider } from '../../../../embed/EmbedProvider'
import { SkillsTeamStructureModule } from './index'
import { TeamSizingCalculator } from './components/TeamSizingCalculator'
import { SKILL_DOMAINS } from './data/teamModel'

describe('Skills & Team Structure matches its source', () => {
  it('teaches all eight skill domains and attributes the role list to the framework', () => {
    window.history.replaceState(null, '', '/?tab=learn')
    render(
      <EmbedProvider>
        <MemoryRouter>
          <SkillsTeamStructureModule />
        </MemoryRouter>
      </EmbedProvider>
    )
    expect(SKILL_DOMAINS).toHaveLength(8)
    for (const { domain } of SKILL_DOMAINS)
      expect(
        screen.getByRole('cell', { name: (name) => name.startsWith(domain) })
      ).toBeInTheDocument()
    expect(document.body).toHaveTextContent(/FTE figures are from the Applied Quantum framework/)
    expect(document.body).not.toHaveTextContent(/this site.s own Skills & Team model/)
  })

  it('gives no framework FTE band for the executive sponsor and defines an instance', () => {
    render(
      <MemoryRouter>
        <TeamSizingCalculator />
      </MemoryRouter>
    )
    expect(screen.getByRole('group', { name: 'Executive Sponsor' })).toHaveTextContent(
      'Framework reference band: no FTE given'
    )
    expect(document.body).toHaveTextContent('One instance is one record')
  })
})
