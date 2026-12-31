// SPDX-License-Identifier: AGPL-3.0-only
import { moduleHasReferences } from '../../common/ModuleReferencesTab'
import { moduleToolItems } from '../../common/ModuleMigrateTab'
import { afterAll, describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import '@testing-library/jest-dom'
import { EmbedProvider } from '../../../../embed/EmbedProvider'
import { useModuleStore } from '@/store/useModuleStore'
import { EnergyUtilitiesPqcModule } from './index'
import { content } from './content'
import rawManifest from './manifest'
import { GridProtocolMapper } from './workshop/GridProtocolMapper'
import { SubstationMtuBudget } from './workshop/SubstationMtuBudget'
import { SmartMeterLifecyclePlanner } from './workshop/SmartMeterLifecyclePlanner'
import { GridEvidenceScope } from './workshop/GridEvidenceScope'
import { EnergyUtilitiesExercises } from './components/EnergyUtilitiesExercises'
import { resolveManifest } from '@/components/PKILearning/manifest/resolve'

// The rules under test compare with the current year, read once when the module loads. A fixed
// date keeps the expectations true in any year.
vi.hoisted(() => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-31T12:00:00Z') })
})
afterAll(() => {
  vi.useRealTimers()
})

const manifest = resolveManifest(rawManifest)

describe('EnergyUtilitiesPqc module (LM-082)', () => {
  beforeEach(() => {
    useModuleStore.getState().resetProgress()
  })

  it('manifest and content metadata resolve all standards/algorithms without setting lastReviewed', () => {
    expect(manifest.id).toBe('energy-utilities-pqc')
    expect(manifest.lm_id).toBe('LM-082')
    expect(manifest.track).toBe('Industries')
    expect(manifest.trackOrder).toBe(10)
    expect(content.moduleId).toBe('energy-utilities-pqc')
    expect(content.lastReviewed).toBeUndefined()
    expect(content.lastEdited).toBe('2026-12-29')
    expect(content.standards.length).toBeGreaterThanOrEqual(20)
    expect(content.algorithms.length).toBe(7)
  })

  it('renders the gradient header, description, all 6 tabs, and all 4 Learn sections', () => {
    window.history.replaceState(null, '', '/?tab=learn')
    render(
      <EmbedProvider>
        <MemoryRouter initialEntries={['/learn/energy-utilities-pqc']}>
          <EnergyUtilitiesPqcModule />
        </MemoryRouter>
      </EmbedProvider>
    )

    expect(
      screen.getByRole('heading', { name: 'Energy, Utilities & Grid PQC' })
    ).toBeInTheDocument()
    expect(document.querySelector('[data-page-part="decision"]')).toHaveTextContent(/\w{4}/)

    for (const name of [
      'Learn',
      'Visual',
      'Workshop',
      'Exercises',
      ...(moduleHasReferences('energy-utilities-pqc', undefined) ? ['References'] : []),
      ...(moduleToolItems('energy-utilities-pqc').length > 0 ? ['Tools & Products'] : []),
    ]) {
      expect(screen.getByRole('tab', { name })).toBeInTheDocument()
    }

    for (const heading of [
      /Grid Threat Model & Assets/,
      /Substation & SCADA Protocols/,
      /AMI & Field Lifecycles/,
      /Regulation & Evidence Scope/,
    ]) {
      expect(screen.getByRole('heading', { name: heading })).toBeInTheDocument()
    }
  })

  it('Step 1 (GridProtocolMapper) filters by HNDL risk and distinguishes operational services from protected assets', () => {
    render(<GridProtocolMapper />)

    expect(screen.getByText(/Operational Service vs\. Protected Asset/i)).toBeInTheDocument()
    expect(
      screen.getByText(/Substation Protection, Relaying & Firmware-Update Service/i)
    ).toBeInTheDocument()

    const highFilterBtn = screen.getByRole('button', { name: 'High HNDL Risk' })
    fireEvent.click(highFilterBtn)
    expect(highFilterBtn).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByText(/Showing 2 of 4 utility zones/i)).toBeInTheDocument()
    expect(screen.getByText('SCADA / EMS Control Center & WAN Gateways')).toBeInTheDocument()
  })

  it('Step 2 (SubstationMtuBudget) fails ML-DSA-44 on L2 GOOSE and passes HMAC-SHA-256 with exact FIPS byte sizes', () => {
    render(<SubstationMtuBudget />)

    // Default: GOOSE L2 (1,500 B MTU, 3 ms) + ML-DSA-44 (2,420 B signature) -> FAIL
    expect(
      screen.getByText(/FAIL — Exceeds Hard Real-Time \/ Layer 2 Constraint/i)
    ).toBeInTheDocument()
    expect(screen.getAllByText(/2,420 B/i).length).toBeGreaterThan(0)

    // Switch to HMAC-SHA-256 (32 B) -> PASS
    const hmacBtn = screen.getByRole('button', { name: /HMAC-SHA-256/i })
    fireEvent.click(hmacBtn)
    expect(hmacBtn).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByText(/PASS — Quantum-Safe & Within Link Budget/i)).toBeInTheDocument()
  })

  it('Step 2 words each verdict after what the numbers show', () => {
    render(<SubstationMtuBudget />)
    const pick = (name: RegExp) => fireEvent.click(screen.getByRole('button', { name }))
    const verdict = () => screen.getByRole('status').textContent ?? ''

    // GOOSE trip limit is 3 ms: RSA-2048 fits the frame but misses the time limit
    pick(/RSA-2048/)
    expect(verdict()).toMatch(/exceeds the 3 ms budget/)
    expect(verdict()).not.toMatch(/cannot fragment/)

    // Meter mesh: a 284 B ECDSA message does not fit a 127 B frame
    pick(/AMI Smart-Meter RF-Mesh/)
    pick(/ECDSA P-256/)
    expect(verdict()).toMatch(/needs 3 frames/)
    expect(verdict()).not.toMatch(/fits within/)

    // Meter mesh: per-message symmetric MACs are not advised against
    pick(/HMAC-SHA-256/)
    expect(verdict()).toMatch(/smallest option/)
    expect(verdict()).not.toMatch(/avoid per-message use/)
  })

  it('Step 3 does not say a unit outliving the horizon falls within it', () => {
    render(<SmartMeterLifecyclePlanner />)
    fireEvent.click(screen.getByRole('button', { name: /DER Inverter/ }))
    const verdict = screen.getByRole('status')
    expect(verdict).toHaveTextContent(/Mitigations Required/)
    expect(verdict).toHaveTextContent(/still in service in 2035 or later/)
    expect(verdict).not.toHaveTextContent(/falls within/)
  })

  it('Step 3 (SmartMeterLifecyclePlanner) switches field asset profiles and evaluates Mosca gap', () => {
    render(<SmartMeterLifecyclePlanner />)

    expect(
      screen.getByText(/Interim Gateway \/ Symmetric-Key Mitigations Required/i)
    ).toBeInTheDocument()

    const iedBtn = screen.getByRole('button', { name: /Substation Protection Relay \(IED\)/i })
    fireEvent.click(iedBtn)
    expect(iedBtn).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByText(/stays energized until/i)).toBeInTheDocument()
    expect(screen.getAllByText(/2044/).length).toBeGreaterThanOrEqual(1)
  })

  it('Step 4 (GridEvidenceScope) enforces Unknown-never-means-low-exposure invariant and marks step complete', () => {
    const spy = vi.spyOn(useModuleStore.getState(), 'markStepComplete')
    render(<GridEvidenceScope />)

    // Default: all 6 items Unknown -> Unverified / Evidence Gap
    expect(
      screen.getByText(/Unverified \/ Evidence Gap — Unknown Never Means Low Exposure/i)
    ).toBeInTheDocument()
    expect(screen.getByText(/Yes: 0 · No: 0 · Unknown: 6/i)).toBeInTheDocument()

    // Mark 5 Yes, leave 1 Unknown -> STILL Unverified / Evidence Gap
    const yesButtons = screen.getAllByRole('button', { name: 'Yes' })
    for (const btn of yesButtons.slice(0, 5)) {
      fireEvent.click(btn)
    }
    expect(
      screen.getByText(/Unverified \/ Evidence Gap — Unknown Never Means Low Exposure/i)
    ).toBeInTheDocument()
    expect(screen.getByText(/Yes: 5 · No: 0 · Unknown: 1/i)).toBeInTheDocument()

    // Mark final item Yes -> Sample Utility Evidence Scope Complete
    fireEvent.click(yesButtons[5])
    expect(screen.getByText(/Sample Utility Evidence Scope Complete/i)).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /Complete Grid Evidence Review/i }))
    expect(
      screen.getByText(/Step 4 marked complete in your learning progress/i)
    ).toBeInTheDocument()
    expect(spy).toHaveBeenCalledWith('energy-utilities-pqc', 'grid-evidence-scope', 3)
    spy.mockRestore()
  })

  it('Exercises render 4 utility scenarios with expandable Decision & Production Evidence Checklists and workshop jumps', () => {
    let jumpedStep: number | null = null
    render(
      <EnergyUtilitiesExercises
        onNavigateToWorkshop={() => {}}
        onSetWorkshopConfig={(cfg) => {
          jumpedStep = cfg.step
        }}
      />
    )

    expect(
      screen.getByText(/1\. Separate Real-Time Substation Loops from PQC Key Distribution/i)
    ).toBeInTheDocument()
    expect(
      screen.getByText(/4\. Scope Utility Regulatory Duties & OEM Evidence Without Overclaiming/i)
    ).toBeInTheDocument()

    const rubricButtons = screen.getAllByRole('button', {
      name: /Decision & Production Evidence Checklist/i,
    })
    expect(rubricButtons).toHaveLength(4)
    fireEvent.click(rubricButtons[0])
    expect(rubricButtons[0]).toHaveAttribute('aria-expanded', 'true')
    expect(
      screen.getByText(/2,420 B ML-DSA-44 signature exceeds a 1,500 B Layer 2 Ethernet MTU/i)
    ).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Open step 3' }))
    expect(jumpedStep).toBe(2)
  })
})
