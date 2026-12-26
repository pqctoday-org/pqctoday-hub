// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import type { SoftwareItem } from '@/types/MigrateTypes'

const state = vi.hoisted(() => ({
  hiddenProducts: [] as string[],
  myProducts: [] as string[],
  importProductSelection: false,
  software: [] as SoftwareItem[],
}))

vi.mock('../../store/useMigrateSelectionStore', () => ({
  useMigrateSelectionStore: (sel: (s: Record<string, unknown>) => unknown) =>
    sel({ hiddenProducts: state.hiddenProducts, hideProduct: vi.fn(), restoreAll: vi.fn() }),
  useSelectedProductIds: () => state.myProducts,
}))
vi.mock('../../store/useAssessmentStore', () => ({
  useAssessmentStore: (sel: (s: Record<string, unknown>) => unknown) =>
    sel({ importProductSelection: state.importProductSelection }),
}))
vi.mock('../../data/migrateData', () => ({
  get softwareData() {
    return state.software
  },
}))
vi.mock('./sections/reportContentShared', () => ({
  SectionInfoTip: () => null,
  useSectionInfo: () => ({ tip: null, panel: null }),
}))
vi.mock('@/components/common/FipsStatusBadge', () => ({ FipsStatusBadge: () => null }))

import { MigrationToolkit } from './MigrationToolkit'
import { SectionExpandContext } from '@/contexts/sectionExpandContext'
import { RENDER_ORDER_FULL } from '@/components/Assess/redesign/assessFlowModel'

const product = (id: string, layer: string, category: string, targetIndustries: string) =>
  ({
    productId: id,
    softwareName: `Product ${id}`,
    categoryName: category,
    infrastructureLayer: layer,
    pqcSupport: 'Yes',
    pqcMigrationPriority: 'High',
    fipsValidated: '',
    targetIndustries,
  }) as unknown as SoftwareItem

const CATALOGUE = [
  product('hsm-1', 'Hardware', 'HSM', 'Finance & Banking'),
  product('hsm-2', 'Hardware', 'HSM', 'Healthcare'),
  product('cloud-1', 'Cloud', 'KMS', 'Finance & Banking'),
  product('os-1', 'Operating System', 'Linux', ''),
]

type ToolkitProps = {
  infrastructure: string[]
  industry: string
  subCategories?: Record<string, string[]>
}

const toolkit = (props: ToolkitProps) => (
  <MemoryRouter>
    <MigrationToolkit
      assessmentInfrastructure={props.infrastructure}
      assessmentSubCategories={props.subCategories ?? {}}
      assessmentIndustry={props.industry}
    />
  </MemoryRouter>
)

const renderToolkit = (props: ToolkitProps) => render(toolkit(props))

const listedProducts = () =>
  screen
    .queryAllByRole('table')
    .flatMap((table) => within(table).queryAllByText(/^Product /))
    .map((el) => el.textContent)

describe('MigrationToolkit selection basis', () => {
  beforeEach(() => {
    state.hiddenProducts = []
    state.myProducts = []
    state.importProductSelection = false
    state.software = CATALOGUE
  })

  it('lists only products in the assessed infrastructure layers', () => {
    renderToolkit({ infrastructure: ['Hardware'], industry: 'Finance & Banking' })
    expect(listedProducts()).toEqual(['Product hsm-1', 'Product hsm-2'])
  })

  it('lists the same products for two different industries, and says industry does not change it', () => {
    const { rerender } = renderToolkit({
      infrastructure: ['Hardware'],
      industry: 'Finance & Banking',
    })
    const forFinance = listedProducts()
    expect(screen.getByText(/Your industry does not change this list/)).toBeInTheDocument()
    rerender(toolkit({ infrastructure: ['Hardware'], industry: 'Healthcare' }))
    expect(listedProducts()).toEqual(forFinance)
    expect(screen.getByText(/Your industry does not change this list/)).toBeInTheDocument()
  })

  it('names infrastructure layers and sub-categories as the actual basis', () => {
    renderToolkit({ infrastructure: ['Hardware'], industry: 'Healthcare' })
    expect(
      screen.getByText(/in the infrastructure layers and sub-categories you selected/i)
    ).toBeInTheDocument()
  })

  it('narrows within a layer by the chosen sub-category', () => {
    state.software = [
      product('hsm-1', 'Hardware', 'HSM', ''),
      product('tpm-1', 'Hardware', 'TPM', ''),
    ]
    renderToolkit({
      infrastructure: ['Hardware'],
      industry: 'Healthcare',
      subCategories: { Hardware: ['TPM'] },
    })
    expect(listedProducts()).toEqual(['Product tpm-1'])
  })

  it('lists no products and points to the infrastructure step when no layer was selected', () => {
    renderToolkit({ infrastructure: [], industry: 'Finance & Banking' })
    // Nothing tailors the list, so the catalogue is not dumped.
    expect(listedProducts()).toEqual([])
    expect(screen.getByText(/Select your infrastructure layers in Step 12/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Go to Assessment' })).toHaveAttribute(
      'href',
      '/assess'
    )
    expect(screen.getByRole('link', { name: 'Browse the Migrate catalog' })).toHaveAttribute(
      'href',
      '/migrate'
    )
    expect(screen.queryByText(/whole Migrate catalog/i)).not.toBeInTheDocument()
  })

  it('names the infrastructure step by its position in the full assessment', () => {
    renderToolkit({ infrastructure: [], industry: 'Healthcare' })
    expect(RENDER_ORDER_FULL.indexOf('infra') + 1).toBe(12)
    expect(screen.getByText(/Step 12 of the full assessment/)).toBeInTheDocument()
    expect(screen.queryByText(/Step 11/)).not.toBeInTheDocument()
  })

  it('uses the same step number in the product-selection note', () => {
    state.importProductSelection = true
    state.myProducts = ['cloud-1']
    renderToolkit({ infrastructure: [], industry: 'Healthcare' })
    expect(screen.getByText(/in Step 12 of the assessment/)).toBeInTheDocument()
  })

  it('still lists bookmarked products when no layer was selected', () => {
    state.importProductSelection = true
    state.myProducts = ['cloud-1']
    renderToolkit({ infrastructure: [], industry: 'Finance & Banking' })
    expect(listedProducts()).toEqual(['Product cloud-1'])
  })

  it('"Expand all" / "Collapse" from the contents list open and close it', () => {
    const withTokens = (expandToken: number, collapseToken: number) => (
      <SectionExpandContext.Provider value={{ expandToken, collapseToken }}>
        <MemoryRouter>
          <MigrationToolkit
            assessmentInfrastructure={['Hardware']}
            assessmentSubCategories={{}}
            assessmentIndustry="Healthcare"
            defaultOpen={false}
          />
        </MemoryRouter>
      </SectionExpandContext.Provider>
    )
    const { rerender } = render(withTokens(0, 0))
    const expanded = () =>
      screen.getByRole('button', { name: /Your Migration Toolkit/ }).getAttribute('aria-expanded')
    expect(expanded()).toBe('false')
    rerender(withTokens(1, 0))
    expect(expanded()).toBe('true')
    rerender(withTokens(1, 1))
    expect(expanded()).toBe('false')
  })

  it('does not describe a bookmarked-product list as a filtered recommendation', () => {
    state.importProductSelection = true
    state.myProducts = ['cloud-1']
    renderToolkit({ infrastructure: ['Hardware'], industry: 'Finance & Banking' })
    expect(listedProducts()).toEqual(['Product cloud-1'])
    expect(screen.getByText(/Your bookmarked products/)).toBeInTheDocument()
    expect(screen.queryByText(/nothing narrows this list/i)).not.toBeInTheDocument()
  })
})

describe('MigrationToolkit support label', () => {
  beforeEach(() => {
    state.hiddenProducts = []
    state.myProducts = []
    state.importProductSelection = false
  })

  const withSupport = (id: string, pqcSupport: string) => ({
    ...product(id, 'Hardware', 'HSM', ''),
    pqcSupport,
  })

  it('labels a pre-shared-key-only product "PSK" in its own colour, not as a PQC tier', () => {
    state.software = [
      withSupport('psk-1', 'PSK (pre-shared key mixed in; ML-KEM planned)'),
      withSupport('partial-1', 'Partial (ML-KEM planned)'),
      withSupport('yes-1', 'Yes (ML-KEM)'),
    ]
    renderToolkit({ infrastructure: ['Hardware'], industry: '' })
    const table = within(screen.getByRole('table'))
    const label = table.getByText('PSK')
    expect(label).toHaveClass('text-info-legible')
    expect(label).not.toHaveClass('text-warning')
    expect(label).toHaveAttribute('aria-label', expect.stringMatching(/pre-shared key/))
    // The other tiers keep their colours and labels.
    expect(table.getByText('Partial')).toHaveClass('text-warning')
    expect(table.getByText('Yes')).toHaveClass('text-success-legible')
  })

  it('shows the label "PSK" even when the support text carries more after the prefix', () => {
    state.software = [withSupport('psk-2', 'PSK only - no post-quantum algorithm')]
    renderToolkit({ infrastructure: ['Hardware'], industry: '' })
    const table = within(screen.getByRole('table'))
    expect(table.getByText('PSK')).toHaveClass('text-info-legible')
    expect(screen.queryByText(/no post-quantum algorithm/)).not.toBeInTheDocument()
  })
})
