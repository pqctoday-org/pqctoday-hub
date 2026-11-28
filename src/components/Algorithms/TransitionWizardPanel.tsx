// SPDX-License-Identifier: AGPL-3.0-only
/**
 * "What are you replacing?" on a phone: the guided picker of the Transition Guide, as the content of
 * a closed section (the list itself stays the main block). Choosing "Show full table" goes to the list.
 */
import { useEffect, useState } from 'react'
import type { AlgorithmTransition } from '../../data/algorithmsData'
import { loadPQCAlgorithmsData, type AlgorithmDetail } from '../../data/pqcAlgorithmsData'
import { MobileTransitionWizard } from './MobileTransitionWizard'

export function TransitionWizardPanel({ data }: { data: AlgorithmTransition[] }) {
  const [details, setDetails] = useState<Map<string, AlgorithmDetail>>(new Map())
  useEffect(() => {
    let live = true
    loadPQCAlgorithmsData()
      .then((rows) => {
        if (!live) return
        const map = new Map<string, AlgorithmDetail>()
        rows.forEach((d) => map.set(d.name.toLowerCase(), d))
        setDetails(map)
      })
      .catch((error) => console.error('Failed to load PQC details:', error))
    return () => {
      live = false
    }
  }, [])
  return (
    <MobileTransitionWizard
      data={data}
      pqcDetailMap={details}
      onShowFullTable={() =>
        document
          .querySelector('[data-workshop-target="section-algorithm-transition-table"]')
          ?.scrollIntoView?.({ block: 'start' })
      }
    />
  )
}
