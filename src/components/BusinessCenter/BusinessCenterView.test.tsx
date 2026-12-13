// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { BrowserRouter, MemoryRouter, useLocation } from 'react-router'
import { BusinessCenterView } from './BusinessCenterView'
import '@testing-library/jest-dom'
import { CSWP39_ZONE_DETAILS, CSWP39_ZONE_ORDER } from '@/data/cswp39ZoneData'
import { useCommandCenterOnboardingStore } from '@/store/useCommandCenterOnboardingStore'
import { BUSINESS_TOOLS } from './businessToolsRegistry'
import { PERSONAS } from '@/data/learningPersonas'

/** The zone panels on show: one at a time, the zone the address or the role's lens names. */
const shownZones = () => CSWP39_ZONE_ORDER.filter((z) => document.getElementById(`zone-${z}`))
/** The strip's step button for a zone. */
const stripStep = (zone: (typeof CSWP39_ZONE_ORDER)[number]) =>
  within(screen.getByRole('list', { name: 'CSWP 39 zones' })).getAllByRole('button')[
    CSWP39_ZONE_ORDER.indexOf(zone)
  ]

const mockUseIsMobileShell = vi.hoisted(() => vi.fn(() => false))
vi.mock('@/hooks/useIsMobileShell', () => ({
  useIsMobileShell: mockUseIsMobileShell,
}))

// Mock framer-motion
vi.mock(
  'framer-motion',
  async () => (await import('../../test/mocks/framer-motion')).framerMotionMock
)

// Mock Recharts to avoid canvas issues in test
vi.mock('recharts', () => ({
  LineChart: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  Line: () => null,
  BarChart: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  Bar: () => null,
  XAxis: () => null,
  YAxis: () => null,
  CartesianGrid: () => null,
  Legend: () => null,
  Cell: () => null,
  ResponsiveContainer: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  Tooltip: () => null,
}))

// ── Store mocks ────────────────────────────────────────────────────────

const mockAssessmentStore = {
  assessmentStatus: 'not-started' as string,
  industry: '',
  country: '',
  currentCrypto: [],
  currentCryptoCategories: [],
  cryptoUnknown: false,
  dataSensitivity: [],
  sensitivityUnknown: false,
  complianceRequirements: [],
  complianceUnknown: false,
  migrationStatus: '' as string,
  migrationUnknown: false,
  cryptoUseCases: [],
  useCasesUnknown: false,
  dataRetention: [],
  retentionUnknown: false,
  credentialLifetime: [],
  credentialLifetimeUnknown: false,
  systemCount: '',
  teamSize: '',
  cryptoAgility: '',
  agilityUnknown: false,
  infrastructure: [] as string[],
  infrastructureUnknown: false,
  infrastructureSubCategories: {},
  vendorDependency: '',
  vendorUnknown: false,
  timelinePressure: '',
  timelineUnknown: false,
  importComplianceSelection: true,
  importProductSelection: true,
  hiddenThreats: [],
  assessmentMode: null,
  currentStep: 0,
  lastResult: null,
  lastWizardUpdate: null,
  completedAt: null as string | null,
  lastModifiedAt: null,
  previousRiskScore: null,
  assessmentHistory: [],
  getInput: vi.fn(() => null),
}

vi.mock('../../store/useAssessmentStore', () => ({
  useAssessmentStore: Object.assign(
    (selector?: (s: typeof mockAssessmentStore) => unknown) =>
      selector ? selector(mockAssessmentStore) : mockAssessmentStore,
    { getState: () => mockAssessmentStore }
  ),
}))

vi.mock('../../store/useModuleStore', () => ({
  useModuleStore: (selector?: (s: Record<string, unknown>) => unknown) => {
    const state = {
      modules: {},
      artifacts: { keys: [], certificates: [], csrs: [], executiveDocuments: [] },
      quizMastery: { correctQuestionIds: [] },
      deleteExecutiveDocument: vi.fn(),
    }
    return selector ? selector(state) : state
  },
}))

vi.mock('../../store/useComplianceSelectionStore', () => ({
  useComplianceSelectionStore: (selector?: (s: Record<string, unknown>) => unknown) => {
    const state = {
      myFrameworks: [],
      showOnlyMine: false,
      hasSeededFromCountry: false,
      addFrameworks: vi.fn(),
      markSeededFromCountry: vi.fn(),
      toggleMyFramework: vi.fn(),
      clearMyFrameworks: vi.fn(),
      setShowOnlyMine: vi.fn(),
    }
    return selector ? selector(state) : state
  },
}))

vi.mock('../../store/useMigrateSelectionStore', () => ({
  useMigrateSelectionStore: (selector?: (s: Record<string, unknown>) => unknown) => {
    const state = {
      myProducts: [],
      choice: {},
      hiddenProducts: [],
      activeLayer: 'All',
      activeSubCategory: 'All',
      viewMode: 'stack',
      workflowCollapsed: false,
    }
    return selector ? selector(state) : state
  },
  // Cross-page surfaces resolve the effective selection via these; the test
  // exercises the empty-selection path, so a passthrough of myProducts suffices.
  selectedProductIds: (myProducts: string[]) => myProducts,
  useSelectedProductIds: () => [],
}))

vi.mock('../../store/useMigrationWorkflowStore', () => ({
  WORKFLOW_PHASES: [
    { id: 'assess', label: 'Risk Assessment', description: '', route: '/assess' },
    { id: 'comply', label: 'Compliance Review', description: '', route: '/compliance' },
    { id: 'migrate', label: 'Product Selection', description: '', route: '/migrate' },
    { id: 'timeline', label: 'Timeline Review', description: '', route: '/timeline' },
  ],
  useMigrationWorkflowStore: (selector?: (s: Record<string, unknown>) => unknown) => {
    const state = {
      workflowActive: false,
      currentPhase: 'assess',
      completedPhases: [],
      startedAt: null,
      completedAt: null,
    }
    return selector ? selector(state) : state
  },
}))

const mockPersonaStore = {
  selectedPersona: 'executive' as string | null,
  selectedRegion: 'global',
  selectedIndustry: '',
  selectedIndustries: [],
  experienceLevel: 'curious' as string | null,
  hasSeenPersonaPicker: true,
  suppressSuggestion: true,
}

vi.mock('../../store/usePersonaStore', () => ({
  usePersonaStore: (selector?: (s: typeof mockPersonaStore) => unknown) =>
    selector ? selector(mockPersonaStore) : mockPersonaStore,
}))

// Mock computeAssessment
vi.mock('../../hooks/assessmentUtils', () => ({
  computeAssessment: vi.fn(() => null),
}))

// Mock data loaders
vi.mock('../../data/complianceData', () => ({
  complianceFrameworks: [],
  complianceDB: {},
}))

vi.mock('../../data/migrateData', () => ({
  softwareData: [],
}))

vi.mock('../../components/PKILearning/moduleData', () => ({
  MODULE_CATALOG: {
    'exec-quantum-impact': { title: 'Executive Quantum Impact Briefing' },
    'pqc-business-case': { title: 'PQC Business Case' },
    'pqc-governance': { title: 'PQC Governance & Policy' },
    'pqc-risk-management': { title: 'PQC Risk Management' },
    'compliance-strategy': { title: 'Compliance & Regulatory Strategy' },
    'vendor-risk': { title: 'Vendor & Supply Chain Risk' },
  },
  MODULE_STEP_COUNTS: {
    'exec-quantum-impact': 3,
    'pqc-business-case': 3,
    'pqc-governance': 3,
    'pqc-risk-management': 3,
    'compliance-strategy': 3,
    'vendor-risk': 4,
  },
}))

// Mock ROI baselines (used by ROICalculatorSection)
vi.mock('../../data/roiBaselines', () => ({
  INDUSTRY_BREACH_BASELINES: { Other: 4_000_000 },
  FRAMEWORK_PENALTY_BASELINES: {},
  DEFAULT_FRAMEWORK_PENALTY: 2_000_000,
  INFRA_LAYER_COST: {},
  DEFAULT_INFRA_LAYER_COST: 50_000,
}))

// ── Tests ──────────────────────────────────────────────────────────────

function renderView() {
  return render(
    <MemoryRouter initialEntries={['/business']}>
      <BusinessCenterView />
    </MemoryRouter>
  )
}

describe('BusinessCenterView', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockAssessmentStore.assessmentStatus = 'not-started'
    mockAssessmentStore.industry = ''
    mockAssessmentStore.country = ''
    mockAssessmentStore.completedAt = null
    mockAssessmentStore.complianceRequirements = []
    mockAssessmentStore.vendorDependency = ''
    mockAssessmentStore.vendorUnknown = false
    mockAssessmentStore.infrastructure = []
    mockAssessmentStore.cryptoAgility = ''
    mockAssessmentStore.migrationStatus = ''
    mockAssessmentStore.assessmentHistory = []
    mockAssessmentStore.previousRiskScore = null
    mockAssessmentStore.getInput.mockReturnValue(null)
    mockPersonaStore.selectedPersona = 'executive'
    mockPersonaStore.experienceLevel = 'curious'
  })

  it('renders persona-aware page header for executive', () => {
    renderView()
    // Mock persona is 'executive', so the header reflects the persona-aware
    // headline + tagline from `personaConfig.ts` rather than the generic copy.
    // The title stays Command Center (decision 82); the role's headline is the eyebrow above it.
    expect(screen.getByRole('heading', { level: 1, name: 'Command Center' })).toBeInTheDocument()
    expect(screen.getByText('Crypto Risk — Board View')).toBeInTheDocument()
    expect(screen.getAllByText(/Quantum-readiness scorecard/)[0]).toBeInTheDocument()
  })

  it('shows welcome state when fully empty', () => {
    renderView()
    expect(screen.getByText('Welcome to your PQC Command Center')).toBeInTheDocument()
    // First-visit primer: the four board-level questions + foregrounded top tools
    // + the secondary explore CTAs.
    expect(screen.getByText("What's at risk?")).toBeInTheDocument()
    expect(screen.getByText('What will it cost?')).toBeInTheDocument()
    expect(screen.getByText('Start with these tools')).toBeInTheDocument()
    expect(screen.getByText('Explore Compliance')).toBeInTheDocument()
    expect(screen.getByText('Start Executive Learning')).toBeInTheDocument()
  })

  it('the welcome state links to the full planning tools list', () => {
    renderView()
    const link = screen.getByRole('link', {
      name: `Browse all ${BUSINESS_TOOLS.length} planning tools →`,
    })
    expect(link).toHaveAttribute('href', '/business/tools')
  })

  it('shows a developer the engineering questions and tools, not board questions', () => {
    mockPersonaStore.selectedPersona = 'developer'
    renderView()
    expect(screen.getByText('Where is the vulnerable crypto?')).toBeInTheDocument()
    expect(screen.getByText('Does the handshake still work?')).toBeInTheDocument()
    expect(screen.queryByText('What will it cost?')).not.toBeInTheDocument()
    expect(screen.queryByText('Who owns it?')).not.toBeInTheDocument()
    expect(screen.queryByText('Start Executive Learning')).not.toBeInTheDocument()
    expect(screen.queryByText(/Watch the guided overview/)).not.toBeInTheDocument()
    expect(screen.getByText('Learn the crypto APIs')).toBeInTheDocument()
  })

  it('shows a researcher the four research questions mapped to existing pages, not board questions', () => {
    mockPersonaStore.selectedPersona = 'researcher'
    renderView()
    const expected: [string, string][] = [
      ['What changed in the standards?', '/library?qv=new&sort=newest'],
      ['Can I reproduce it?', '/playground/drbg-demo'],
      ['How sure is the threat timeline?', '/threats'],
      ['Who holds the patents?', '/patents'],
    ]
    for (const [q, href] of expected) {
      // Each question is a card; its one action (named by the question) goes to the page.
      expect(
        screen.getByRole('link', { name: new RegExp(`: ${q.replace('?', '\\?')}`) })
      ).toHaveAttribute('href', href)
    }
    expect(screen.queryByText('What will it cost?')).not.toBeInTheDocument()
    expect(screen.queryByText('Who owns it?')).not.toBeInTheDocument()
    expect(screen.queryByText('Start Executive Learning')).not.toBeInTheDocument()
    expect(screen.queryByText(/Watch the guided overview/)).not.toBeInTheDocument()
    expect(screen.getByText('Read the revision log')).toBeInTheDocument()
    // The tool row is the researcher's own sequence, not the ROI-first generic one.
    expect(screen.getByText('CRQC Scenario Planner')).toBeInTheDocument()
    expect(screen.queryByText('ROI Calculator')).not.toBeInTheDocument()
    // The evidence bundle is offered even with nothing saved (in its closed section).
    fireEvent.click(screen.getByRole('button', { name: /Evidence bundle and research workspace/ }))
    expect(screen.getByTestId('evidence-bundle-download')).toHaveTextContent(
      'Download evidence bundle'
    )
    // The research workspace sits under it.
    expect(screen.getByTestId('research-workspace')).toBeInTheDocument()
  })

  it('offers the evidence bundle only to the researcher', () => {
    mockPersonaStore.selectedPersona = 'developer'
    renderView()
    expect(screen.queryByTestId('evidence-bundle')).not.toBeInTheDocument()
    expect(screen.queryByTestId('research-workspace')).not.toBeInTheDocument()
  })

  it('shows the 6 CSWP.39 Fig 3 zones in fixed order when assessment is in progress', () => {
    mockAssessmentStore.assessmentStatus = 'in-progress'
    mockAssessmentStore.industry = 'Technology'

    renderView()

    // Should NOT show welcome state
    expect(screen.queryByText('Welcome to your PQC Command Center')).not.toBeInTheDocument()

    // The strip lists all 6 zones in fixed Fig 3 order, one step each; one panel is on show.
    const steps = within(screen.getByRole('list', { name: 'CSWP 39 zones' })).getAllByRole('button')
    expect(steps).toHaveLength(6)
    CSWP39_ZONE_ORDER.forEach((zone, i) =>
      // eslint-disable-next-line security/detect-object-injection -- zone is a ZoneId, a closed union
      expect(steps[i]).toHaveTextContent(CSWP39_ZONE_DETAILS[zone].title)
    )
    expect(shownZones()).toHaveLength(1)

    // Cross-cuts: action items strip + learning bar
    expect(screen.getByText('Executive Learning Path')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Next steps' })).toBeInTheDocument()
  })

  it('shows the four counts of the page above the zone strip', () => {
    mockAssessmentStore.assessmentStatus = 'in-progress'

    renderView()

    expect(screen.getByRole('heading', { name: 'At a glance' })).toBeInTheDocument()
    for (const label of ['Artifacts created', 'Zones started', 'Next steps', 'Risk score'])
      expect(screen.getAllByText(label).length).toBeGreaterThan(0)
  })

  it('shows context banner when industry and country are set', () => {
    mockAssessmentStore.assessmentStatus = 'complete'
    mockAssessmentStore.industry = 'Finance & Banking'
    mockAssessmentStore.country = 'United States'
    mockAssessmentStore.completedAt = '2026-03-01T00:00:00.000Z'

    renderView()

    // Industry + country render in two places: the top context banner AND the
    // GovernanceWire's Business Requirements chips. Both should be present.
    expect(screen.getAllByText('Finance & Banking').length).toBeGreaterThanOrEqual(1)
    expect(screen.getAllByText('United States').length).toBeGreaterThanOrEqual(1)
  })

  it('shows action items for in-progress assessment', () => {
    mockAssessmentStore.assessmentStatus = 'in-progress'

    renderView()

    expect(screen.getByText('Finish your risk assessment')).toBeInTheDocument()
  })

  it('a GRC reader sees the GRC learning path in the bar, not the Executive path', () => {
    mockAssessmentStore.assessmentStatus = 'in-progress'
    mockPersonaStore.selectedPersona = 'grc'

    renderView()

    expect(screen.getByText('GRC Learning Path')).toBeInTheDocument()
    expect(screen.queryByText(/Executive Learning Path/)).not.toBeInTheDocument()
  })

  it('an operations reader gets the operations learning button on the welcome state', () => {
    mockPersonaStore.selectedPersona = 'ops'

    renderView()

    expect(screen.getByRole('link', { name: 'Start operations learning' })).toBeInTheDocument()
    expect(screen.queryByText('Start Executive Learning')).not.toBeInTheDocument()
  })

  it('a certification engineer gets the certification learning button on the welcome state', () => {
    mockPersonaStore.selectedPersona = 'cert-engineer'

    renderView()

    expect(screen.getByRole('link', { name: 'Start certification learning' })).toBeInTheDocument()
    expect(screen.getByText('Which scheme applies?')).toBeInTheDocument()
  })

  it('shows compact learning bar when assessment is in-progress', () => {
    mockAssessmentStore.assessmentStatus = 'in-progress'

    renderView()

    // The learning bar is a closed section after the plan: open it.
    const execEssentialsCount = PERSONAS.executive.essentials.filter((id) => id !== 'quiz').length
    const opener = screen.getByRole('button', { name: /Executive Learning Path/ })
    expect(within(opener).getByText(`0/${execEssentialsCount} modules`)).toBeVisible()
    fireEvent.click(opener)
    const panel = document.getElementById(opener.getAttribute('aria-controls')!)!
    expect(within(panel).getByText(`0/${execEssentialsCount} modules`)).toBeVisible()
  })

  it('renders a §-reference on the zone panel on show', () => {
    mockAssessmentStore.assessmentStatus = 'in-progress'
    // §-ref chips are only shown at intermediate/advanced density.
    // Use developer persona with no experienceLevel override to get advanced density.
    mockPersonaStore.selectedPersona = 'developer'
    mockPersonaStore.experienceLevel = null

    renderView()

    // The zone panel on show has its "NIST CSWP.39 §..." or "NIST CSWP.39 Fig.3 ..." reference
    // from CSWP39_ZONE_DETAILS[zone].cswpRef. (Assets cites Fig.3 per audit M3 — paper has no
    // §5.2 anchor for the Assets element.)
    const refs = screen.getAllByText(/^NIST CSWP\.39 /)
    expect(refs.length).toBeGreaterThanOrEqual(1)
  })

  it('shows welcome state instead of step stack when fully empty', () => {
    mockAssessmentStore.assessmentStatus = 'not-started'

    renderView()

    // When fully empty, welcome state shows (not the §3-§6 section stack).
    expect(screen.getByText('Welcome to your PQC Command Center')).toBeInTheDocument()
  })

  // The phone shows this same Command Center (one composition at every width).
  describe('phone shell', () => {
    afterEach(() => {
      mockUseIsMobileShell.mockReturnValue(false)
    })

    it('renders the same dashboard when the phone shell is on', () => {
      mockUseIsMobileShell.mockReturnValue(true)
      renderView()
      expect(screen.getByTestId('bc-dashboard-ready')).toBeInTheDocument()
    })
  })
})

// Shows the router's current search string so a test can check the URL.
function LocationProbe() {
  const location = useLocation()
  return <div data-testid="location-search">{location.search}</div>
}

describe('BusinessCenterView ?zone= deep link', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    // jsdom has no layout engine; the deep link scrolls the zone into view.
    Element.prototype.scrollIntoView = vi.fn()
    mockAssessmentStore.assessmentStatus = 'in-progress'
    mockAssessmentStore.industry = 'Technology'
    mockPersonaStore.selectedPersona = 'executive'
    mockPersonaStore.experienceLevel = 'curious'
  })

  function renderAt(url: string) {
    return render(
      <MemoryRouter initialEntries={[url]}>
        <BusinessCenterView />
        <LocationProbe />
      </MemoryRouter>
    )
  }

  it('shows the deep-linked zone, then lets the user switch to another zone', () => {
    renderAt('/business?zone=mitigation')

    // The linked zone is on show, and the address keeps naming it.
    expect(shownZones()).toEqual(['mitigation'])
    expect(screen.getByTestId('location-search')).toHaveTextContent('zone=mitigation')

    // Choosing another step moves the zone on show and the address with it (replace, not push).
    fireEvent.click(stripStep('governance'))
    expect(shownZones()).toEqual(['governance'])
    expect(screen.getByTestId('location-search')).toHaveTextContent('zone=governance')
  })

  it('always has one zone on show: there is no collapse', () => {
    renderAt('/business?zone=governance')

    expect(screen.queryByRole('button', { name: /^Collapse / })).not.toBeInTheDocument()
    expect(shownZones()).toEqual(['governance'])
  })

  it('keeps zone in the URL beside the other query params', () => {
    renderAt('/business?foo=bar&zone=assets')

    expect(screen.getByTestId('location-search')).toHaveTextContent('zone=assets')
    expect(screen.getByTestId('location-search')).toHaveTextContent('foo=bar')
    expect(shownZones()).toEqual(['assets'])
  })
})

describe('BusinessCenterView ?zone= stays in the address bar', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    Element.prototype.scrollIntoView = vi.fn()
    mockAssessmentStore.assessmentStatus = 'in-progress'
    mockAssessmentStore.industry = 'Technology'
    mockPersonaStore.selectedPersona = 'executive'
    mockPersonaStore.experienceLevel = 'curious'
  })
  afterEach(() => {
    window.history.replaceState(null, '', '/')
  })

  // BrowserRouter, not MemoryRouter: the real address bar is what a reload and a shared link read.
  it('keeps ?zone=<zone id> in the URL', () => {
    window.history.replaceState(null, '', '/business?zone=mitigation')
    render(
      <BrowserRouter>
        <BusinessCenterView />
      </BrowserRouter>
    )
    expect(window.location.search).toContain('zone=mitigation')
    expect(window.location.hash).toBe('')
  })
})

// An empty profile (nothing saved, not started) that arrives on a zone link, or
// that opens the zone map on purpose, sees the zone map rather than only the
// welcome screen.
describe('BusinessCenterView empty profile with zone links', () => {
  const WELCOME = 'Welcome to your PQC Command Center'

  function renderEmptyAt(url: string) {
    return render(
      <MemoryRouter initialEntries={[url]}>
        <BusinessCenterView />
        <LocationProbe />
      </MemoryRouter>
    )
  }

  beforeEach(() => {
    vi.clearAllMocks()
    Element.prototype.scrollIntoView = vi.fn()
    mockAssessmentStore.assessmentStatus = 'not-started'
    mockAssessmentStore.industry = ''
    mockAssessmentStore.country = ''
    mockAssessmentStore.completedAt = null
    mockPersonaStore.selectedPersona = 'executive'
    mockPersonaStore.experienceLevel = 'curious'
    useCommandCenterOnboardingStore.setState({ hasSeenExecWalkthrough: true })
    window.history.replaceState(null, '', '/')
  })

  afterEach(() => {
    window.history.replaceState(null, '', '/')
  })

  it('shows the zone map with the linked zone open for ?zone= on an empty profile', () => {
    renderEmptyAt('/business?zone=mitigation')

    expect(screen.queryByText(WELCOME)).not.toBeInTheDocument()
    expect(shownZones()).toEqual(['mitigation'])
  })

  it('keeps the zone map and ?zone= in the URL', () => {
    renderEmptyAt('/business?zone=mitigation')

    expect(screen.getByTestId('location-search')).toHaveTextContent('zone=mitigation')
    expect(screen.queryByText(WELCOME)).not.toBeInTheDocument()
    expect(shownZones()).toEqual(['mitigation'])
  })

  it('shows the zone map with the linked zone open for a #zone- hash on an empty profile', () => {
    window.history.replaceState(null, '', '/business#zone-mitigation')
    renderEmptyAt('/business#zone-mitigation')

    // The old address becomes ?zone=<zone id>.
    expect(screen.queryByText(WELCOME)).not.toBeInTheDocument()
    expect(shownZones()).toEqual(['mitigation'])
    expect(screen.getByTestId('location-search')).toHaveTextContent('zone=mitigation')
    expect(Element.prototype.scrollIntoView).toHaveBeenCalled()
  })

  it('maps a legacy #step- hash to its zone on an empty profile', () => {
    window.history.replaceState(null, '', '/business#step-implement')
    renderEmptyAt('/business#step-implement')

    expect(screen.queryByText(WELCOME)).not.toBeInTheDocument()
    expect(shownZones()).toEqual(['migration'])
  })

  it('keeps the welcome screen for a zone link that names no real zone', () => {
    window.history.replaceState(null, '', '/business#zone-nonsense')
    renderEmptyAt('/business?zone=bogus')

    expect(screen.getByText(WELCOME)).toBeInTheDocument()
  })

  it('shows the welcome screen with no link, and "Explore the six zones" shows the six zones', () => {
    renderEmptyAt('/business')

    expect(screen.getByText(WELCOME)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Explore the six zones' }))

    expect(screen.queryByText(WELCOME)).not.toBeInTheDocument()
    expect(
      within(screen.getByRole('list', { name: 'CSWP 39 zones' })).getAllByRole('button')
    ).toHaveLength(CSWP39_ZONE_ORDER.length)
  })

  it('still switches zones after the map has been opened from the welcome screen', () => {
    renderEmptyAt('/business')
    fireEvent.click(screen.getByRole('button', { name: 'Explore the six zones' }))

    // An executive's lens opens Governance by default; a click moves the zone on show.
    expect(shownZones()).toEqual(['governance'])
    fireEvent.click(stripStep('assets'))
    expect(shownZones()).toEqual(['assets'])
  })

  it('still switches zones after a ?zone= link opened the map', () => {
    renderEmptyAt('/business?zone=mitigation')

    fireEvent.click(stripStep('governance'))
    expect(shownZones()).toEqual(['governance'])
  })

  it('the walkthrough jump link reveals the zone map on an empty profile', () => {
    useCommandCenterOnboardingStore.setState({ hasSeenExecWalkthrough: false })
    renderEmptyAt('/business')

    // The walkthrough is a closed section ("Board pack in 3 steps"): open it, then jump.
    fireEvent.click(screen.getByRole('button', { name: /Board pack in 3 steps/ }))
    fireEvent.click(screen.getByRole('button', { name: 'jump straight to the full zone map' }))

    expect(screen.queryByText(WELCOME)).not.toBeInTheDocument()
    // The executive's lens zone (Governance) is the one on show.
    expect(shownZones()).toEqual(['governance'])
  })
})

// Which zone opens on arrival follows the role's own lens (lib/lensZone.ts),
// at any density. Curious, or no role, opens Assets. A switch of role moves the
// open zone, and the footer names the zone that opens.
describe('BusinessCenterView open zone by role', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    Element.prototype.scrollIntoView = vi.fn()
    mockAssessmentStore.assessmentStatus = 'in-progress'
    mockAssessmentStore.industry = 'Technology'
    mockPersonaStore.selectedPersona = 'executive'
    mockPersonaStore.experienceLevel = null
  })

  function renderAt(url = '/business') {
    return render(
      <MemoryRouter initialEntries={[url]}>
        <BusinessCenterView />
        <LocationProbe />
      </MemoryRouter>
    )
  }

  const openTitles = () => shownZones().map((z) => CSWP39_ZONE_DETAILS[z].title)

  it('an executive opens Governance at basic density', () => {
    mockPersonaStore.experienceLevel = 'curious'
    renderAt()
    expect(openTitles()).toEqual(['Governance'])
  })

  it('an executive still opens Governance at advanced density', () => {
    mockPersonaStore.experienceLevel = 'expert'
    renderAt()
    expect(openTitles()).toEqual(['Governance'])
  })

  it('a developer opens Migration, the zone of their lens', () => {
    mockPersonaStore.selectedPersona = 'developer'
    mockPersonaStore.experienceLevel = null
    renderAt()
    expect(openTitles()).toEqual(['Migration'])
  })

  it('curious opens Assets', () => {
    mockPersonaStore.selectedPersona = 'curious'
    mockPersonaStore.experienceLevel = 'curious'
    renderAt()
    expect(openTitles()).toEqual(['Assets'])
  })

  it('no role picked opens Assets', () => {
    mockPersonaStore.selectedPersona = null
    mockPersonaStore.experienceLevel = null
    renderAt()
    expect(openTitles()).toEqual(['Assets'])
  })

  it('switching role moves the open zone to the new role default', () => {
    mockPersonaStore.selectedPersona = 'executive'
    mockPersonaStore.experienceLevel = null
    const { rerender } = renderAt()
    expect(openTitles()).toEqual(['Governance'])

    mockPersonaStore.selectedPersona = 'ops'
    rerender(
      <MemoryRouter initialEntries={['/business']}>
        <BusinessCenterView />
        <LocationProbe />
      </MemoryRouter>
    )
    expect(openTitles()).toEqual(['Migration'])
  })

  it('the footer names the zone that opens for the role', () => {
    mockPersonaStore.selectedPersona = 'executive'
    renderAt()
    expect(screen.getByText(/Your executive lens/).closest('div')).toHaveTextContent(
      `opens the ${CSWP39_ZONE_DETAILS.governance.title} zone`
    )
    expect(openTitles()).toEqual([CSWP39_ZONE_DETAILS.governance.title])
  })

  it('a zone deep link still opens its zone on arrival, over the role default', () => {
    mockPersonaStore.selectedPersona = 'executive'
    renderAt('/business?zone=mitigation')
    expect(openTitles()).toEqual(['Mitigation'])
  })
})
