// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import '@testing-library/jest-dom'
import { MemoryRouter, Route, Routes } from 'react-router'
import { BUSINESS_TOOLS } from '../businessToolsRegistry'
import { BusinessToolRoute } from '../BusinessToolRoute'
import { RecommendedResourcesPanel } from '../widgets/RecommendedResourcesPanel'
import { Cswp39SectionBadge } from '../widgets/Cswp39SectionBadge'
import { CryptoVulnerabilityWatch } from '../tools/CryptoVulnerabilityWatch'
import { toolsForRole } from '@/data/roleTools'
import { claimedPersonasFor } from '@/data/claimedPersonas'
import { PERSONA_BLOCKS } from '@/data/personaBlocks'
import { resolveModuleBusinessTools, BUSINESS_TOOL_TITLE_BY_ID } from '@/data/moduleToolLinks'
import { OPERATIONS_PACK_SECTIONS } from '@/services/operationsPack'
import { ARCHITECTURE_PACK_SECTIONS } from '@/services/architecturePack'
import { usePersonaStore } from '@/store/usePersonaStore'
import { useAssessmentStore } from '@/store/useAssessmentStore'
import { AI_ATTACK_RECORDS } from '@/data/aiAttackRecords'

vi.mock('@/utils/analytics', async (orig) => ({
  ...(await orig<typeof import('@/utils/analytics')>()),
  logBusinessToolOpen: vi.fn(),
}))

describe('Wave 4 CSV, CSWP.39, Role Packs, Learn Back-Links & AI Attack Integration', () => {
  it('aligns CSWP 39-upd1 section citations and resolves §2.3 in Cswp39SectionBadge', () => {
    const byId = new Map(BUSINESS_TOOLS.map((t) => [t.id, t]))
    expect(byId.get('breach-simulator')?.cswp39SectionRef).toBe('§5')
    expect(byId.get('risk-register')?.cswp39SectionRef).toBe('§5')
    expect(byId.get('risk-treatment-plan')?.cswp39SectionRef).toBe('§5')
    expect(byId.get('stakeholder-comms')?.cswp39ZoneSubElement).toBe('Stakeholders')
    expect(byId.get('crypto-cbom-builder')?.cswp39SubSection).not.toMatch(/CBOM/i)
    expect(byId.get('crypto-vulnerability-watch')?.cswp39SectionRef).toBe('§5')
    expect(byId.get('skills-team-plan')?.cswp39SectionRef).toBe('§5')
    expect(byId.get('infra-modernization-planner')?.cswp39SectionRef).toBe('§6.1')
    expect(byId.get('refresh-cycle-alignment')?.cswp39SectionRef).toBe('§5')
    expect(byId.get('accelerated-execution-profile')?.cswp39SectionRef).toBe('§5')

    render(<Cswp39SectionBadge sectionRef="§2.3" subSection="Constant Needs of Transition" />)
    fireEvent.click(screen.getByRole('button', { name: /NIST CSWP\.39 §2\.3/i }))
    expect(screen.getByRole('tooltip')).toHaveTextContent('Historic Transitions and Challenges')
  })

  it('unifies effective audience across BusinessToolRoute, roleTools, claimedPersonas and PersonaBlocks, and shows CheckYourself for Executive', () => {
    expect(claimedPersonasFor('/business/tools/crypto-architecture-diagram')).toEqual([
      'executive',
      'grc',
      'architect',
    ])
    expect(claimedPersonasFor('/business/tools/infra-modernization-planner')).toEqual([
      'executive',
      'grc',
      'ops',
    ])
    expect(PERSONA_BLOCKS['/business/tools/crypto-architecture-diagram']?.architect).toBeTruthy()
    expect(PERSONA_BLOCKS['/business/tools/infra-modernization-planner']?.ops).toBeTruthy()

    const archTools = toolsForRole('architect').businessNamingRole.map((t) => t.id)
    expect(archTools).toEqual(
      expect.arrayContaining([
        'crypto-architecture-diagram',
        'data-at-rest-strategy',
        'crypto-cbom-builder',
        'management-tools-audit',
        'accelerated-execution-profile',
      ])
    )
    const opsTools = toolsForRole('ops').businessNamingRole.map((t) => t.id)
    expect(opsTools).toEqual(
      expect.arrayContaining([
        'deployment-playbook',
        'crypto-vulnerability-watch',
        'infra-modernization-planner',
        'refresh-cycle-alignment',
        'migration-verification',
      ])
    )

    usePersonaStore.setState({ selectedPersona: 'executive' })
    try {
      render(
        <MemoryRouter initialEntries={['/business/tools/infra-modernization-planner']}>
          <Routes>
            <Route path="/business/tools/:toolId" element={<BusinessToolRoute />} />
          </Routes>
        </MemoryRouter>
      )
      expect(screen.getByText('IT Ops / DevOps')).toBeInTheDocument()
      expect(screen.getByRole('region', { name: 'Check yourself' })).toBeInTheDocument()
    } finally {
      usePersonaStore.setState({ selectedPersona: null })
    }
  })

  it('includes #29 in Operations Pack and #35/#36 in Architecture Pack, and resolves Learn module back-links', () => {
    expect(OPERATIONS_PACK_SECTIONS.map((s) => s.type)).toContain('crypto-vulnerability-watch')
    expect(ARCHITECTURE_PACK_SECTIONS.map((s) => s.type)).toEqual(
      expect.arrayContaining(['data-at-rest-strategy', 'accelerated-execution-profile'])
    )

    expect(resolveModuleBusinessTools('pqc-business-case')).toEqual([
      'roi-calculator',
      'board-pitch',
      'breach-simulator',
      'cost-of-inaction',
      'cost-model-explorer',
    ])
    expect(resolveModuleBusinessTools('skills-team-structure')).toEqual(['skills-team-plan'])
    expect(BUSINESS_TOOL_TITLE_BY_ID.get('skills-team-plan')).toBe('Skills & Team Plan')
  })

  it('ranks Tier-1 Government and Standards Body authorities ahead of vendor rows in RecommendedResourcesPanel', () => {
    render(
      <MemoryRouter>
        <RecommendedResourcesPanel stepId="identify-gaps" bare />
      </MemoryRouter>
    )
    expect(screen.queryByText(/01 Quantum/i)).not.toBeInTheDocument()
  })

  it('surfaces v4.262.0 AI_ATTACK_RECORDS context and Threats AI deep-link inside CryptoVulnerabilityWatch', () => {
    useAssessmentStore.setState({ industry: 'Aerospace' })
    try {
      render(
        <MemoryRouter>
          <CryptoVulnerabilityWatch />
        </MemoryRouter>
      )
      expect(
        screen.getByRole('link', {
          name: new RegExp(`AI-enabled & AI-target cases \\(${AI_ATTACK_RECORDS.length}\\)`),
        })
      ).toHaveAttribute('href', '/threats?side=ai')
      const expander = screen.getByRole('button', {
        name: /AI-enabled & AI-target cases in Aerospace/i,
      })
      fireEvent.click(expander)
      expect(
        screen.getByText(/do not claim that AI breaks the mathematics of cryptography/i)
      ).toBeInTheDocument()
    } finally {
      useAssessmentStore.setState({ industry: '' })
    }
  })
})
