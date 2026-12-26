// SPDX-License-Identifier: AGPL-3.0-only
import { industryComplianceConfigs } from '../../data/industryAssessConfig'
import { coversEverySector, sectorCodesOverlap } from '../../utils/applicabilityEngine'
import { EU_MEMBER_NAMES } from '../../data/jurisdictionsData'

/**
 * Keeps the frameworks a visitor selected that apply to their industry AND
 * country. Used by both assessment paths so they can never disagree.
 *
 * Industry and country are compared the way the applicability engine compares
 * them. The wizard's industry labels ("Finance & Banking", "Retail &
 * E-Commerce", ...) and the framework config's labels ("Finance & Insurance",
 * "Retail Trade", ...) are worded differently, so an exact string match
 * silently dropped frameworks such as PCI DSS for most industries; both sides
 * are resolved to the shared sector codes first. A framework listed for
 * "European Union" applies in every member state, which an exact match also
 * missed (DORA was dropped for a bank in Germany). A framework whose reviewed
 * all-sector answer is yes is kept for every industry and one whose answer is
 * no only for the industries it names, however many it names; until a
 * framework has been reviewed, one tagged with three or more industries is
 * treated as broadly applicable (`coversEverySector`). A framework that is not
 * in the config is never dropped.
 */
/** The selected frameworks that apply to the visitor, and the ones that were left out. */
export interface ComplianceSplit {
  kept: string[]
  /** Selected but left out because they do not apply to the visitor's industry or country. */
  omitted: string[]
}

export function splitComplianceRequirements(
  requirements: string[],
  industry: string,
  country: string | undefined,
  additionalCountries: readonly string[] = []
): ComplianceSplit {
  const jurisdictions = country ? [country, ...additionalCountries] : []
  const kept: string[] = []
  const omitted: string[] = []
  for (const fw of requirements) {
    const framework = industryComplianceConfigs.find((f) => f.label === fw)
    // don't silently drop unknowns
    if (!framework) {
      kept.push(fw)
      continue
    }

    const industryMatch =
      framework.industries.includes(industry) ||
      coversEverySector(framework) ||
      sectorCodesOverlap(framework.industries, industry)

    const countryMatch =
      !country ||
      country === 'Global' ||
      framework.countries.length === 0 ||
      framework.countries.includes('Global') ||
      jurisdictions.some(
        (c) =>
          framework.countries.includes(c) ||
          (framework.countries.includes('European Union') && EU_MEMBER_NAMES.has(c))
      )

    ;(industryMatch && countryMatch ? kept : omitted).push(fw)
  }
  return { kept, omitted }
}

export function filterComplianceRequirements(
  requirements: string[],
  industry: string,
  country: string | undefined
): string[] {
  return splitComplianceRequirements(requirements, industry, country).kept
}
