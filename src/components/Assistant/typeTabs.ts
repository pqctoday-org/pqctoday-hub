// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The tab of each kind of knowledge record, by the record's type (UX handoff 2.10, I2). The Assistant reads the type of a row
 * instead of the prefix of its tag, so a guidance or framework record that carries a library tag still opens under
 * Compliance, and an algorithm record under Algorithms.
 *
 * This is the Assistant's own table. When the single record-type table (`recordTypes.ts`) joins this branch, this table
 * becomes its `tab` field and this file imports it. The test in `typeTabs.test.ts` keeps it complete: every type in the
 * knowledge file must have a tab, and only the types the owner listed may sit in "More".
 */
import type { ResourceTabKey } from './resourceTabs'

export const TAB_BY_TYPE: Readonly<Record<string, ResourceTabKey>> = {
  // Learn
  module: 'learn',
  section: 'learn',
  step: 'learn',
  question: 'learn',
  quizcategory: 'learn',
  path: 'learn',
  stage: 'learn',
  track: 'learn',
  // Timeline
  event: 'timeline',
  country: 'timeline',
  // Threats
  threat: 'threats',
  // Algorithms
  algorithm: 'algorithms',
  algorithmfamily: 'algorithms',
  transition: 'algorithms',
  implattack: 'algorithms',
  protocol: 'algorithms',
  // Products
  product: 'products',
  vendor: 'products',
  // Compliance
  guidance: 'compliance',
  framework: 'compliance',
  // Certifications
  certification: 'certifications',
  // Tools
  tool: 'tools',
  toolitem: 'tools',
  playground: 'tools',
  lesson: 'tools',
  assessment: 'tools',
  checklistitem: 'tools',
  // Library
  document: 'library',
  standard: 'library',
  industrystandard: 'library',
  // Community, patents, site pages, release notes, glossary
  person: 'leaders',
  patent: 'patents',
  page: 'pages',
  release: 'releases',
  term: 'glossary',
  // More: the types the owner chose to keep there
  source: 'more',
  kat: 'more',
  usecase: 'more',
  mission: 'more',
  roleboard: 'more',
  industry: 'more',
  sector: 'more',
  workrole: 'more',
  nicearea: 'more',
  persona: 'more',
  requirement: 'more',
}

/** The types that are meant to stay in "More" (owner allow-list, handoff 2.10). */
export const MORE_TYPES: readonly string[] = Object.entries(TAB_BY_TYPE)
  .filter(([, tab]) => tab === 'more')
  .map(([type]) => type)

/** The tab of a record type, or `undefined` when the type is not in the table. */
export function tabOfType(type: string | null | undefined): ResourceTabKey | undefined {
  return type && Object.prototype.hasOwnProperty.call(TAB_BY_TYPE, type)
    ? TAB_BY_TYPE[type]
    : undefined
}
