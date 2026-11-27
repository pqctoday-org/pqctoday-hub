// SPDX-License-Identifier: AGPL-3.0-only
//
// The two questions whose answer is one plain choice from a list (industry, jurisdiction) as the
// data the wizard block (UX grammar block 9) needs: its options, the chosen value and how to
// change it. Any other step brings its own control and gets null.
import { useMemo } from 'react'
import type { WizardOption } from '@/components/grammar'
import { useAssessmentStore } from '../../../store/useAssessmentStore'
import { usePersonaStore } from '../../../store/usePersonaStore'
import { AVAILABLE_INDUSTRIES } from '../../../hooks/assessmentData'
import { ALL_JURISDICTIONS, REGION_COUNTRIES_MAP } from '../../../data/jurisdictionsData'
import type { AssessStepKey } from './assessFlowModel'

export interface SingleChoiceStep {
  options: WizardOption[]
  value: string | null
  onChange: (value: string) => void
}

export function useSingleChoiceStep(key: AssessStepKey): SingleChoiceStep | null {
  const industry = useAssessmentStore((s) => s.industry)
  const setIndustry = useAssessmentStore((s) => s.setIndustry)
  const country = useAssessmentStore((s) => s.country)
  const setCountry = useAssessmentStore((s) => s.setCountry)
  const selectedRegion = usePersonaStore((s) => s.selectedRegion)

  const industryOptions = useMemo<WizardOption[]>(
    () => AVAILABLE_INDUSTRIES.map((name) => ({ value: name, label: name })),
    []
  )
  // The jurisdictions of the reader's region; every one when no region is picked.
  const countryOptions = useMemo<WizardOption[]>(() => {
    const names =
      !selectedRegion || selectedRegion === 'global'
        ? ALL_JURISDICTIONS
        : ALL_JURISDICTIONS.filter((j) => new Set(REGION_COUNTRIES_MAP[selectedRegion]).has(j.name))
    return names.map((j) => ({ value: j.name, label: j.name }))
  }, [selectedRegion])

  if (key === 'industry')
    return { options: industryOptions, value: industry || null, onChange: setIndustry }
  if (key === 'country')
    return { options: countryOptions, value: country || null, onChange: setCountry }
  return null
}
