// SPDX-License-Identifier: AGPL-3.0-only
//
// The one filter row of a Hub page that has no list (Report, Command Center): the lens pills.
// The Role pill carries the role views (decision 47): preset to the reader's role, and changing it
// changes the global role the page is read through. The dimensions the page's records do not carry
// are named once, in the dashed "Not mapped" pill. Phones get the Filters sheet button instead.

import { FilterDrawer } from '@/components/common/FilterDrawer'
import { FilterDropdown } from '@/components/common/FilterDropdown'
import { FilterRow, LensBar } from '@/components/grammar'
import { PERSONAS, type PersonaId } from '@/data/learningPersonas'
import { usePersonaStore } from '@/store/usePersonaStore'
import { logPersonaSelected } from '@/utils/analytics'

interface HubLensRowProps {
  /** The role the page is shown for (a shared report shows the sender's, and cannot change it). */
  persona: PersonaId | null
  /** The role cannot be changed here (a shared or sample report). */
  locked?: boolean
  /** Phone width: the Filters sheet button takes the row's place. */
  isPhone: boolean
  /** Dimensions the page does carry besides Role (a pill each, with its own control). */
  extra?: { dimension: 'Industry' | 'Geography'; control: React.ReactNode }[]
  facetKey: string
}

export function HubLensRow({ persona, locked, isPhone, extra = [], facetKey }: HubLensRowProps) {
  const setPersona = usePersonaStore((s) => s.setPersona)
  const clearPersona = usePersonaStore((s) => s.clearPersona)
  const items = (Object.keys(PERSONAS) as PersonaId[]).map((id) => ({
    id,
    label: PERSONAS[id].label,
  }))
  const lens = (
    <LensBar
      dimensions={[
        {
          dimension: 'Role',
          available: true,
          options: [],
          value: null,
          control: (
            <FilterDropdown
              pill="Role"
              disabled={locked}
              items={items}
              selectedId={persona ?? ''}
              onSelect={(id) => {
                // "All roles" is no role, never a role called All.
                if (!(id in PERSONAS)) return clearPersona()
                setPersona(id as PersonaId)
                if (id !== persona) logPersonaSelected(id, 'switch')
              }}
              defaultLabel="All roles"
              ariaLabel="Role"
            />
          ),
        },
        ...(['Industry', 'Geography'] as const).map((dimension) => {
          const own = extra.find((e) => e.dimension === dimension)
          return {
            dimension,
            available: !!own,
            options: [],
            value: null,
            control: own?.control,
          }
        }),
        { dimension: 'NICE area' as const, available: false, options: [], value: null },
        { dimension: 'Proficiency' as const, available: false, options: [], value: null },
      ]}
      onChange={() => {}}
    />
  )
  return isPhone ? (
    <div data-filter-part className="flex items-center gap-1.5">
      <FilterDrawer filterContent={lens} activeFilterCount={0} onClearAll={() => {}} />
    </div>
  ) : (
    <FilterRow facetKey={facetKey} facets={[]} value={null} onFacetChange={() => {}} lens={lens} />
  )
}
