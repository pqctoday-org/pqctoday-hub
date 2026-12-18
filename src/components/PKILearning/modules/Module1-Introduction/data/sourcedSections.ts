// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The two sections of PQC 101 that report what named documents say: "Why the pace changed in 2026"
 * and "Where to start". The wording lives in lessonText.ts; this file pairs each sentence with the
 * Library document, edition and place it rests on.
 */
import type {
  SourcedSectionData,
  SourcedSentence,
} from '@/components/PKILearning/common/SourcedSection'
import { LESSON_TEXT } from './lessonText'

type Place = Pick<SourcedSentence, 'sourceId' | 'edition' | 'locator'>

const EO_14412 = {
  sourceId: 'EO-2026-06-22-Securing-the-Nation',
  edition:
    'Executive Order 14412, Securing the Nation Against Advanced Cryptographic Attacks, 2026-06',
}
const OMB_M_26_15 = {
  sourceId: 'OMB-M-26-15',
  edition:
    'OMB Memorandum M-26-15 — Execution of the Migration to Post-Quantum Cryptography, 2026-06',
}
const IR_8547 = {
  sourceId: 'NIST IR 8547',
  edition: 'Transition to Post-Quantum Cryptography Standards, 2026-10',
}
const NSA_RELEASE = {
  sourceId: 'NSA-Announces-Post-Quantum-Cryptography-Measures-to-Safeguar',
  edition:
    'NSA Announces Post-Quantum Cryptography Measures to Safeguard National Security Systems Against Quantum Computing Threats, 2026-10',
}
const JOINT_STATEMENT = {
  sourceId: 'Joint-Statement-on-Recent-Advances-in-Cryptographic-and-Cybe',
  edition:
    'Joint Statement on Recent Advances in Cryptographic and Cybersecurity Capabilities, 2026-12',
}
const NSA_ADVISORY = {
  sourceId: 'Immediate-Actions-to-Push-Toward-Post-Quantum',
  edition: 'Immediate Actions to Push Toward Post-Quantum, PP-26-4956, Ver 1.0, 2026-12',
}

const PLACES: Record<string, Place> = {
  'WN-01': {
    ...EO_14412,
    locator: 'Paragraph directing OMB guidance to agencies, items (ii) and (iii)',
  },
  'WN-12': {
    ...OMB_M_26_15,
    locator: 'Section 4 Phased Migration Schedule and Deadlines, PDF pp. 5–7',
  },
  'WN-02': { ...IR_8547, locator: 'Section 4 PQC Standards Transition Timeline, PDF p. 20' },
  'WN-03': {
    ...NSA_RELEASE,
    locator: 'Paragraph beginning "As mandated by the Committee on National Security Systems"',
  },
  'WN-04': { ...NSA_RELEASE, locator: 'Paragraph beginning "Adversaries are already employing"' },
  'WN-05': { ...NSA_RELEASE, locator: 'Paragraph beginning "Adversaries are already employing"' },
  'WN-06': {
    ...JOINT_STATEMENT,
    locator: 'Section "Cryptographic Capabilities of SI Frontier Models", page 1',
  },
  'WN-07': {
    ...JOINT_STATEMENT,
    locator:
      'Section "Government-Industry Collaboration on Emerging Technologies and Cybersecurity", page 1',
  },
  'WN-08': {
    ...JOINT_STATEMENT,
    locator:
      'Section "Government-Industry Collaboration on Emerging Technologies and Cybersecurity", page 1',
  },
  'WN-09': {
    ...JOINT_STATEMENT,
    locator:
      'Section "Increased Coordination and Commitment to Cybersecurity Across Industry and the Government", page 2',
  },
  'WN-11': {
    ...JOINT_STATEMENT,
    locator:
      'Section "Increased Coordination and Commitment to Cybersecurity Across Industry and the Government", page 2',
  },
  'WN-10': { ...NSA_ADVISORY, locator: 'Introduction, page 1' },
  'FA-00': { ...NSA_ADVISORY, locator: 'Introduction, page 1' },
  'FA-01': { ...NSA_ADVISORY, locator: 'Action 1, page 1' },
  'FA-02': { ...NSA_ADVISORY, locator: 'Action 2, page 2' },
  'FA-03': { ...NSA_ADVISORY, locator: 'Action 3, page 2' },
  'FA-04': { ...NSA_ADVISORY, locator: 'Action 4, page 3' },
  'FA-05': { ...NSA_ADVISORY, locator: 'Action 5, pages 3-4' },
  'FA-06': { ...NSA_ADVISORY, locator: 'Action 6, page 4' },
  'FA-07': { ...NSA_ADVISORY, locator: 'Action 1, page 1' },
  'FA-08': { ...NSA_ADVISORY, locator: 'Action 2, page 2, and Action 6, page 4' },
  'FA-09': { ...NSA_ADVISORY, locator: 'Appendix, Table II, page 7' },
}

const placed = (id: string, text: string): SourcedSentence => {
  // eslint-disable-next-line security/detect-object-injection -- ids are this file's own fixed keys
  const place = PLACES[id]
  if (!place) throw new Error(`PQC 101: no source place for sentence ${id}`)
  return { id, text, ...place }
}

export const WHY_NOW_SECTION: SourcedSectionData = {
  id: 'why-now',
  title: LESSON_TEXT.whyNow.title,
  lead: LESSON_TEXT.whyNow.lead,
  blocks: LESSON_TEXT.whyNow.blocks.map((block) => ({
    heading: block.heading,
    bridge: block.bridge || undefined,
    sentences: block.sentences.map((s) => placed(s.id, s.text)),
  })),
}

export const FIRST_ACTIONS_SECTION: SourcedSectionData = {
  id: 'first-actions',
  title: LESSON_TEXT.firstActions.title,
  lead: LESSON_TEXT.firstActions.lead,
  blocks: [
    {
      heading: 'What the advisory is',
      sentences: [placed(LESSON_TEXT.firstActions.scope.id, LESSON_TEXT.firstActions.scope.text)],
    },
    {
      heading: 'The six actions, in the order NSA gives them',
      sentences: LESSON_TEXT.firstActions.actions.map((action, index) =>
        placed(action.id, `${index + 1}. ${action.label}. ${action.text}`)
      ),
    },
    {
      heading: LESSON_TEXT.firstActions.interim.heading,
      bridge: LESSON_TEXT.firstActions.interim.bridge,
      sentences: LESSON_TEXT.firstActions.interim.sentences.map((s) => placed(s.id, s.text)),
    },
  ],
}
