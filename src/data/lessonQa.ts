// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The questions people ask about a lesson's subject, each with a short answer and the section that explains it. Read by the
 * lesson's Q&A tab and by the Assistant. A lesson shows the tab when its manifest names it (`tabs`, value `qa`).
 */
import { loadLatestCSV } from './csvUtils'

/** What someone wants to get out of asking. The Q&A tab shows the questions under these headings, in this order. */
export const QA_INTENTS = [
  { id: 'understand', label: 'Understand it' },
  { id: 'why', label: 'Why it matters' },
  { id: 'choose', label: 'Compare and choose' },
  { id: 'do', label: 'Do it' },
  { id: 'products', label: 'Products and support' },
  { id: 'rules', label: 'Rules and dates' },
] as const
export type QaIntent = (typeof QA_INTENTS)[number]['id']
const isIntent = (v: string): v is QaIntent => QA_INTENTS.some((i) => i.id === v)

export interface LessonQa {
  /** `LM-009/q:is-vpn-traffic-at-risk` */
  id: string
  /** The lesson's id in its address (`vpn-pqc`). */
  moduleId: string
  /** The Learn section that explains the answer. */
  sectionId: string
  /** The lesson the section stands in, when it is another one. */
  sectionModuleId: string
  question: string
  intent: QaIntent
  /** Other ways to ask it. */
  wordings: string[]
  answer: string
  /** Library references the answer rests on. */
  libraryRefs: string[]
  /** Roles the question matters to most; empty for everyone. */
  roles: string[]
  lastChecked: string
}
interface RawLessonQa {
  qa_id: string
  module_id: string
  section_module_id: string
  section_id: string
  question: string
  intent: string
  wordings: string
  answer: string
  library_refs: string
  roles: string
  status: string
  last_checked: string
}

const files = import.meta.glob('./lesson_qa_*.csv', {
  query: '?raw',
  import: 'default',
  eager: true,
})
const list = (v: string | undefined) =>
  (v ?? '')
    .split('|')
    .map((s) => s.trim())
    .filter(Boolean)

const { data } = loadLatestCSV<RawLessonQa, LessonQa>(
  files,
  /lesson_qa_(\d{2})(\d{2})(\d{4})(?:_r(\d+))?\.csv$/,
  (r) =>
    r.status === 'active'
      ? {
          id: r.qa_id,
          moduleId: r.module_id,
          sectionId: r.section_id,
          sectionModuleId: r.section_module_id || r.module_id,
          question: r.question,
          intent: isIntent(r.intent) ? r.intent : 'understand',
          wordings: list(r.wordings),
          answer: r.answer,
          libraryRefs: list(r.library_refs),
          roles: list(r.roles),
          lastChecked: r.last_checked,
        }
      : null
)

export const lessonQa: LessonQa[] = data
export const lessonQaFor = (moduleId: string): LessonQa[] =>
  data.filter((q) => q.moduleId === moduleId)
/** The part of the id that names the question in an address (`#q-is-vpn-traffic-at-risk`). */
export const lessonQaAnchor = (id: string): string => `q-${id.split('/q:')[1] ?? id}`
