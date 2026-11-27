// SPDX-License-Identifier: AGPL-3.0-only
import { useState } from 'react'
import { useToolUrlParamOrLocal } from '@/components/grammar'
import { useToolStartFrame } from '@/components/BusinessCenter/lib/toolSeedContext'
import { KPI_PERSONAS, type KpiPersonaId } from '@/data/kpiCatalog'

/**
 * The "View as <role>" lens of the two KPI tools. Inside the Business tool frame the chosen role is
 * ?view=<role> in the address (a link shows the same lens); elsewhere the tool keeps it itself.
 * The address wins over the saved choice.
 */
export function useKpiPersonaView(
  saved: KpiPersonaId | null
): [KpiPersonaId | null, (persona: KpiPersonaId) => void] {
  const routed = useToolStartFrame()
  const [view, setView] = useToolUrlParamOrLocal<KpiPersonaId>('view', KPI_PERSONAS, routed)
  const [own, setOwn] = useState<KpiPersonaId | null>(saved)
  return [
    view ?? own,
    (persona) => {
      setOwn(persona)
      setView(persona)
    },
  ]
}
