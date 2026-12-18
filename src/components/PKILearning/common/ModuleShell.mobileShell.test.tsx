// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect, afterEach, vi } from 'vitest'
import { FlaskConical } from 'lucide-react'
import { render, screen, fireEvent, act } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { EmbedProvider } from '@/embed/EmbedProvider'
import { Button } from '@/components/ui/button'
import { ModuleShell, type ModuleSlotApi } from './ModuleShell'
import type { ResolvedModuleManifest } from '../manifest/types'
import { useModuleStore } from '@/store/useModuleStore'
import rawEntropyManifest from '../modules/Entropy/manifest'
import rawTestingManifest from '../modules/PQCTestingValidation/manifest'
import rawCcManifest from '../modules/CcEuccCertification/manifest'
import { resolveManifest } from '@/components/PKILearning/manifest/resolve'

const entropyManifest = resolveManifest(rawEntropyManifest)
const testingManifest = resolveManifest(rawTestingManifest)
const ccManifest = resolveManifest(rawCcManifest)

const mockUseIsMobileShell = vi.hoisted(() => vi.fn(() => false))
vi.mock('@/hooks/useIsMobileShell', () => ({
  useIsMobileShell: mockUseIsMobileShell,
}))

const mockNavigate = vi.hoisted(() => vi.fn())
vi.mock('react-router', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router')>()
  return { ...actual, useNavigate: () => mockNavigate }
})

afterEach(() => {
  mockUseIsMobileShell.mockReturnValue(false)
  mockNavigate.mockClear()
  useModuleStore.setState({ modules: {} })
})

// id: 'hsm-pqc' — a REAL module id, so the shell resolves its real sections and track.
const base: ResolvedModuleManifest = {
  id: 'hsm-pqc',
  title: 'Test Module',
  description: 'Catalog description',
  duration: '10 min',
  lm_id: 'LM-999',
  difficulty: 'intermediate',
  frameworkPhase: 'p0',
  whyThisMatters: 'Because it matters a lot.',
}

function renderShell(ui: React.ReactNode) {
  const view = render(
    <EmbedProvider>
      <MemoryRouter>{ui}</MemoryRouter>
    </EmbedProvider>
  )
  // The lesson's chips, minutes, Why this matters and Start here sit in the closed About this lesson section.
  const about = screen.queryByRole('button', { name: /^About this lesson/ })
  if (about) fireEvent.click(about)
  return view
}

describe('ModuleShell — mobile UX layer wiring', () => {
  it('flag off: renders the desktop shell — its tab bar', () => {
    mockUseIsMobileShell.mockReturnValue(false)
    renderShell(<ModuleShell manifest={base} learn={<div>LEARN BODY</div>} />)
    expect(screen.getByRole('tab', { name: 'Learn' })).toBeInTheDocument()
  })

  it('flag on: the same page on a phone — real chips (no internal module code), all tabs, same real Learn content', () => {
    mockUseIsMobileShell.mockReturnValue(true)
    renderShell(<ModuleShell manifest={base} learn={<div>LEARN BODY</div>} />)
    expect(screen.getByRole('heading', { name: 'Test Module' })).toBeInTheDocument()
    expect(screen.queryByText('LM-999')).not.toBeInTheDocument()
    expect(screen.getByText('Intermediate')).toBeInTheDocument()
    expect(screen.getByText('Because it matters a lot.')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('tab', { name: 'Learn' }))
    expect(screen.getByText('LEARN BODY')).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Learn' })).toBeInTheDocument()
  })

  it('flag on: no progress box on the phone lesson page', () => {
    mockUseIsMobileShell.mockReturnValue(true)
    renderShell(<ModuleShell manifest={base} learn={<div>L</div>} />)
    expect(screen.queryByText(/sections read/)).not.toBeInTheDocument()
    expect(screen.queryByRole('progressbar', { name: /sections read/ })).not.toBeInTheDocument()
  })

  // Wave C2 (2026-08-29) — RelatedModulesPanel (module↔module relations,
  // WS22 Stage 3) used to be desktop-only. hsm-pqc has real computed
  // relations (same track/frameworkPhase peers), so this exercises the
  // actual mount, not just "doesn't crash".
  it('flag on: shows Related modules (WS22, previously desktop-only)', () => {
    mockUseIsMobileShell.mockReturnValue(true)
    renderShell(<ModuleShell manifest={base} learn={<div>LEARN BODY</div>} />)
    fireEvent.click(screen.getByRole('button', { name: /^Related modules/ }))
    expect(screen.getByRole('heading', { name: 'Related modules' })).toBeInTheDocument()
  })

  it('flag on: honors learnRaw over learn, matching desktop precedence', () => {
    mockUseIsMobileShell.mockReturnValue(true)
    renderShell(
      <ModuleShell manifest={base} learn={<div>WRONG</div>} learnRaw={<div>RAW BODY</div>} />
    )
    fireEvent.click(screen.getByRole('tab', { name: 'Learn' }))
    expect(screen.getByText('RAW BODY')).toBeInTheDocument()
    expect(screen.queryByText('WRONG')).not.toBeInTheDocument()
  })

  // Wave B1 (2026-08-29) — the in-prose "Start Workshop" CTA (api.goToWorkshop,
  // wired by every module's index.tsx as onNavigateToWorkshop) used to be a
  // dead click on mobile: it called navigateToTab('workshop'), a tab
  // MobileModuleShell never mounts. It must now route to a real destination.
  describe('flag on: api.goToWorkshop (the in-prose CTA) never dead-clicks', () => {
    it('navigates straight to the playground twin when the module has one (B2 shortlist)', () => {
      mockUseIsMobileShell.mockReturnValue(true)
      renderShell(
        <ModuleShell
          manifest={{ ...base, id: 'tls-basics' }}
          learn={(api) => <Button onClick={() => api.goToWorkshop()}>Start Workshop</Button>}
        />
      )
      fireEvent.click(screen.getByRole('tab', { name: 'Learn' }))
      fireEvent.click(screen.getByRole('button', { name: 'Start Workshop' }))
      expect(mockNavigate).toHaveBeenCalledWith('/playground/tls-simulator')
    })

    it('says the workshop runs on a computer, and opens the Workshop tab, when the module has no twin', () => {
      mockUseIsMobileShell.mockReturnValue(true)
      let slotApi: ModuleSlotApi | undefined
      renderShell(
        <ModuleShell
          // Most lessons are on MOBILE_WORKSHOP_READY now, so the "no twin, not ready" case uses
          // a fixture id that is on no phone list; the "twin" case above uses tls-basics.
          manifest={{
            ...base,
            id: 'zz-fixture-no-phone-workshop',
            workshopSteps: [{ id: 'a', label: 'A' }],
          }}
          workshopParts={[{ id: 'a', title: 'A', description: 'd', icon: FlaskConical }]}
          renderWorkshopStep={() => <div>STEP BODY</div>}
          learn={(api) => {
            slotApi = api
            return <Button onClick={() => api.goToWorkshop()}>Start Workshop</Button>
          }}
        />
      )
      // 2026-10-23 (owner decision D6): the button itself is relabelled "on a computer".
      expect(screen.queryByRole('button', { name: 'Start Workshop' })).not.toBeInTheDocument()
      expect(screen.getAllByText('Workshop: on a computer').length).toBeGreaterThanOrEqual(1)
      act(() => slotApi?.goToWorkshop())
      expect(mockNavigate).not.toHaveBeenCalled()
      expect(screen.getByTestId('workshop-on-computer')).toHaveTextContent(
        'Workshop: on a computer'
      )
      expect(screen.queryByText('STEP BODY')).not.toBeInTheDocument()
    })
  })
})

// Phone header on a learning path (certification re-review 6-6, 8-11, 9-6): the header minutes and
// the "Start here" box follow the path the learner is on, as the desktop header already does.
describe('ModuleShell — phone header follows the active learning path', () => {
  const chosePath = (moduleId: string, pathId: string) =>
    useModuleStore.getState().setActiveLearnPath(moduleId, pathId)
  const pathMinutes = (m: ResolvedModuleManifest, pathId: string) =>
    m.learnPaths?.find((p) => p.id === pathId)?.duration

  it('Entropy on the certification path shows that path minutes and hides the step it skips', () => {
    mockUseIsMobileShell.mockReturnValue(true)
    chosePath('entropy-randomness', 'certification-engineer')
    renderShell(<ModuleShell manifest={entropyManifest} learn={<div>L</div>} />)
    expect(pathMinutes(entropyManifest, 'certification-engineer')).toBe('95 min')
    expect(screen.getByText('95 min')).toBeInTheDocument()
    expect(screen.queryByText(entropyManifest.duration as string)).not.toBeInTheDocument()
    expect(screen.queryByText(/^Start here:/)).not.toBeInTheDocument()
    expect(screen.queryByText(entropyManifest.startHere?.text as string)).not.toBeInTheDocument()
  })

  it('Entropy on the general path keeps the Start here box, with that path minutes', () => {
    mockUseIsMobileShell.mockReturnValue(true)
    chosePath('entropy-randomness', 'general-practitioner')
    renderShell(<ModuleShell manifest={entropyManifest} learn={<div>L</div>} />)
    expect(screen.getByText('45 min')).toBeInTheDocument()
    expect(screen.getByText(/^Start here:/)).toBeInTheDocument()
    expect(screen.getByText(entropyManifest.startHere?.text as string)).toBeInTheDocument()
  })

  it('Entropy with no path chosen keeps the module total and the Start here box', () => {
    mockUseIsMobileShell.mockReturnValue(true)
    renderShell(<ModuleShell manifest={entropyManifest} learn={<div>L</div>} />)
    expect(screen.getByText(entropyManifest.duration as string)).toBeInTheDocument()
    expect(screen.getByText(/^Start here:/)).toBeInTheDocument()
  })

  it('Testing & Validation on the certification route shows 40 min, not the 120 min total', () => {
    mockUseIsMobileShell.mockReturnValue(true)
    chosePath('pqc-testing-validation', 'certification-engineer')
    renderShell(<ModuleShell manifest={testingManifest} learn={<div>L</div>} />)
    expect(pathMinutes(testingManifest, 'certification-engineer')).toBe('40 min')
    expect(screen.getByText('40 min')).toBeInTheDocument()
    expect(screen.queryByText('120 min')).not.toBeInTheDocument()
    // The Start here step belongs to the network practitioner route only.
    expect(screen.queryByText(/^Start here:/)).not.toBeInTheDocument()
  })

  it('Common Criteria shows the range with no path, and the path minutes with one', () => {
    mockUseIsMobileShell.mockReturnValue(true)
    const { unmount } = renderShell(<ModuleShell manifest={ccManifest} learn={<div>L</div>} />)
    expect(screen.getByText('35–76 min, depending on your path')).toBeInTheDocument()
    expect(screen.queryByText('66 min')).not.toBeInTheDocument()
    unmount()
    chosePath('cc-eucc-certification', 'cc')
    renderShell(<ModuleShell manifest={ccManifest} learn={<div>L</div>} />)
    expect(screen.getByText(pathMinutes(ccManifest, 'cc') as string)).toBeInTheDocument()
    expect(screen.queryByText('66 min')).not.toBeInTheDocument()
  })

  it('Common Criteria hides the Start here box on the eIDAS route, whose step is not on it', () => {
    mockUseIsMobileShell.mockReturnValue(true)
    chosePath('cc-eucc-certification', 'eucc-eidas')
    renderShell(<ModuleShell manifest={ccManifest} learn={<div>L</div>} />)
    expect(screen.queryByText(/^Start here:/)).not.toBeInTheDocument()
  })

  it('the phone and the desktop header show the same minutes for the same path', () => {
    chosePath('pqc-testing-validation', 'certification-engineer')
    mockUseIsMobileShell.mockReturnValue(false)
    const view = renderShell(<ModuleShell manifest={testingManifest} learn={<div>L</div>} />)
    expect(screen.getByText('40 min')).toBeInTheDocument()
    view.unmount()
    mockUseIsMobileShell.mockReturnValue(true)
    renderShell(<ModuleShell manifest={testingManifest} learn={<div>L</div>} />)
    expect(screen.getByText('40 min')).toBeInTheDocument()
  })
})
