// SPDX-License-Identifier: AGPL-3.0-only
import { MODULE_CATALOG } from '@/components/PKILearning/moduleData'
import { BUSINESS_TOOLS } from '@/components/BusinessCenter/businessToolsRegistry'
import { patentsData } from '@/data/patentsData'
import { softwareData } from '@/data/migrateData'
import { authoritativeSources } from '@/data/authoritativeSourcesData'
import { libraryData } from '@/data/libraryData'
import { vendors } from '@/data/vendorData'
import { ALGORITHM_COUNT_ESTIMATE } from '@/data/landingCounts.generated'

/** The counts the About page states, read from the same registries and data the other pages read. */

// Excludes the synthetic 'quiz' entry — matches the count Landing already shows.
export const MODULE_COUNT = Object.keys(MODULE_CATALOG).filter((k) => k !== 'quiz').length
export const TOOL_COUNT = BUSINESS_TOOLS.length
export const CATALOG_COUNT = softwareData.length
export const PATENT_COUNT = patentsData.length

/** The four figures of the About page's "What the hub holds" tiles. */
export const SOURCE_COUNT = authoritativeSources.length
export const LIBRARY_COUNT = libraryData.length
export const ALGORITHM_COUNT = ALGORITHM_COUNT_ESTIMATE
export const VENDOR_COUNT = vendors.length
