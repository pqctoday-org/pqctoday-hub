// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Worked-example numbers that come from the live calculation. A tool's worked example may carry
 * tokens where a number belongs; the number is computed when the page is drawn, with the same
 * functions the tool uses, so the example can never quote a score the page does not show.
 *
 *   {{kpi-score:<role>}}   the overall score of the KPI dashboard under that role's lens once the
 *                          sample baseline is loaded
 *   {{kpi-min-coverage}}   the share of scorable weight a combined KPI score needs, as a percentage
 */
import { buildDimensions, type KpiPersonaId } from '@/data/kpiCatalog'
import { sampleBaselineOverall } from '@/components/PKILearning/common/executive/kpiSampleBaseline'
import { OVERALL_SCORE_MIN_COVERAGE } from '@/components/PKILearning/common/executive/scorecardCoverage'
import { useExecutiveModuleData, type ExecutiveModuleData } from '@/hooks/useExecutiveModuleData'

const TOKEN = /\{\{([a-z-]+)(?::([a-z]+))?\}\}/g

/** True when the text has a token to fill. */
export const hasWorkedExampleTokens = (text: string): boolean =>
  /\{\{[a-z-]+(?::[a-z]+)?\}\}/.test(text)

/** Fills every token. A token it cannot compute stays as written, so a mistake shows. */
export function resolveWorkedExample(text: string, data: ExecutiveModuleData): string {
  return text.replace(TOKEN, (whole, name: string, arg?: string) => {
    if (name === 'kpi-min-coverage') return String(Math.round(OVERALL_SCORE_MIN_COVERAGE * 100))
    if (name === 'kpi-score' && arg) {
      const score = sampleBaselineOverall(
        buildDimensions(arg as KpiPersonaId, 'governance', data, data.country)
      )
      return score === null ? whole : String(score)
    }
    return whole
  })
}

/** The worked example with its tokens filled from the live data (the same data the tool uses). */
export function useResolvedWorkedExample(text: string): string {
  const data = useExecutiveModuleData()
  return hasWorkedExampleTokens(text) ? resolveWorkedExample(text, data) : text
}
