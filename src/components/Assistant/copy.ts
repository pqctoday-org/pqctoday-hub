// SPDX-License-Identifier: AGPL-3.0-only
import type { PersonaId } from '@/data/personaIds'

/**
 * The drawer's wording. Plain words: nothing here names a language model, a provider, a download
 * or a key. A notice says what happened, what is kept, and offers one action.
 */
export const COPY = {
  title: 'Assistant',
  placeholder: 'Ask a question about the Hub',
  dockAsk: 'Ask about this page',
  dockAskLabel: 'Ask the Assistant about this page',
  placeholderPhone: 'Ask your own question about this page',
  first: 'Ask anything. No sign-up or objective needed.',
  answerDefault: 'Here is what the Hub holds on this.',
  answerName: 'One Hub record matches that name.',
  noDirect: 'No direct answer: resources only.',
  /** Said in place of `noDirect` when the answer shows an "At a glance" card for the record asked about. */
  atAGlanceIntro: 'Summary and Hub resources below.',
  fromTheHub: 'From the Hub',
  directAnswer: 'Direct answer',
  loading: 'Looking in the Hub records.',
  failData: 'The Hub could not load the data for this answer.',
  failDataKept:
    'Your question is kept in the box below. Nothing was lost. Try again, or keep browsing the Hub.',
  tryAgain: 'Try again',
  notHeld: 'The Hub does not hold an answer to this question.',
  notHeldHint:
    'Try a standard, an algorithm, a date, a product or a lesson by name, or browse a page from the rail.',
  emptySend: 'Type a question first.',
  saveAnswer: 'Save answer',
  saved: 'Saved to My work',
  archiveAnswer: 'Archive',
  archiveAnswerAria: (q: string) => `Archive: ${q}`,
  archived: 'Archived to My work',
  deleteAnswer: 'Delete',
  deleteAnswerAria: (q: string) => `Delete: ${q}`,
  deleted: 'Response removed from chat',
  clearChat: 'Clear chat',
  chatCleared: 'Chat cleared',
  followingUpOn: (subject: string) => `Following up on: ${subject}`,
  askStandalone: 'Ask standalone',
  askStandaloneAria: (q: string) => `Ask standalone without prior context: ${q}`,
  saveFailed: 'Your answer was not saved. Nothing was lost. Try again.',
  saveReferenceFailed: 'This record was not saved. Nothing was lost. Try again.',
  saveReference: 'Save to My work',
  backToAnswer: 'Back to your answer',
  close: 'Close',
  moreQuestions: (n: number) => `More questions (${n})`,
  copyLink: 'Copy link',
  linkCopied: 'Link copied',
  paidReference: 'The Hub links to this standard and does not quote it.',
  noObjective: 'No objective yet',
  startObjective: 'Start an objective',
  newObjective: 'New objective',
  toolFailed: 'This tool could not open here.',
  toolFailedKept: 'The link still works.',
  suggested: 'Suggested for you',
  why: 'Why this question?',
  edit: 'Edit before asking',
  send: 'Send',
  ask: 'Ask',
  earlierAnswer: 'Earlier answer',
  earlierAnswerSummary: (n: number, names: string[]) =>
    `${n} ${n === 1 ? 'resource' : 'resources'} · ${names.slice(0, 3).join(', ')}${names.length > 3 ? ' …' : ''}`,
  noResourcesSummary: 'No resources',
  tabAria: (label: string, n: number) => `${label}, ${n} ${n === 1 ? 'resource' : 'resources'}`,
  tabTip: (label: string, n: number) => `${label} · ${n}`,
  topFive: 'Top 5',
  rankLine: (r: number) => `#${r} by relevance`,
  stepPos: (label: string, i: number, n: number) => `${label} · ${i} of ${n}`,
  prev: '‹ Prev',
  prevType: (label: string) => `‹ Prev: ${label}`,
  next: 'Next ›',
  nextType: (label: string) => `Next: ${label} ›`,
  end: 'End',
  prevAria: 'Previous resource',
  prevTypeAria: (label: string) => `Previous resource type: ${label}`,
  startAria: 'No earlier resources',
  nextAria: 'Next resource',
  nextTypeAria: (label: string) => `Next resource type: ${label}`,
  endAria: 'No more resources',
  resourceTypes: 'Resource types',
  wider: 'Wider',
  narrower: 'Narrower',
  resize: 'Resize Assistant',
  resizeDrawer: (label: string) => `Resize ${label}`,
  homeLesson: 'Lesson',
  sourceFrom: 'From',
  sourceClosest: 'Closest',
  copyLinkToSource: 'Copy link to the source',
  openSource: 'Open source',
  opensInNewTab: ' (opens in a new tab)',
  suggestedShort: 'Suggested',
  questionsAnswerable: 'Questions I can answer',
  questionsRelated: 'Related questions I can answer',
  questionsMore: (n: number) => `${n} more`,
  questionsMoreAria: (n: number) => `${n} more ${n === 1 ? 'question' : 'questions'} I can answer`,
  questionsFewer: 'Fewer',
  questionsFewerAria: 'Fewer questions',
  resourcesIntro: 'Hub resources in this answer',
  answerReady: (n: number) => `Answer ready, ${n} ${n === 1 ? 'resource' : 'resources'}`,
  bookmarksTitle: 'Bookmarks',
  workshopTitle: 'Workshop',
  faqTitle: 'FAQ',
  glossaryTitle: 'Glossary',
  guideTitle: 'Page guide',
  sourcesTitle: 'Authoritative sources',
  faqFullPage: 'Open the full FAQ page',
  atAGlance: 'At a glance',
  profileCardAria: (label: string) => `At a glance: ${label}`,
  profileGroundedIn: (n: number) =>
    n === 1 ? 'Grounded in 1 Hub record' : `Grounded in ${n} Hub records`,
} as const

export interface StartingSuggestion {
  readonly question: string
  readonly label: string
}

/** The starting questions for the empty drawer (when no persona is selected). */
export const STARTING_SUGGESTIONS: readonly StartingSuggestion[] = [
  { question: 'What is post-quantum cryptography, in two minutes?', label: 'Understand' },
  { question: 'What is harvest now, decrypt later?', label: 'The basics' },
  { question: 'Where do I start learning about PQC?', label: 'Learn' },
] as const

/** Offered first among the starting questions when the reader's profile is a bank in the EU. */
export const EU_BANK_SUGGESTION: StartingSuggestion = {
  question: 'Which deadlines apply to banks in the EU?',
  label: 'Your context',
}

/** Role-specific starting questions for all 8 personas (3 per persona, all verified answerable). */
export const PERSONA_STARTING_SUGGESTIONS: Record<PersonaId, readonly StartingSuggestion[]> = {
  curious: [
    { question: 'What is post-quantum cryptography, in two minutes?', label: 'Understand' },
    { question: 'What is harvest now, decrypt later?', label: 'The basics' },
    { question: 'Where do I start learning about PQC?', label: 'Learn' },
  ],
  executive: [
    { question: 'What is harvest now, decrypt later?', label: 'Risk' },
    { question: 'What is the CNSA 2.0 deadline?', label: 'Deadlines' },
    { question: 'Which deadlines apply to banks in the EU?', label: 'Compliance' },
  ],
  grc: [
    { question: 'What is NIST IR 8547?', label: 'Standards' },
    { question: 'What is DORA?', label: 'Regulation' },
    { question: 'What is NIS2?', label: 'Regulation' },
  ],
  developer: [
    { question: 'What is the public key size of ML-KEM-768?', label: 'Algorithms' },
    { question: 'Does OpenSSL support ML-KEM?', label: 'Tooling' },
    { question: 'What is FIPS 203?', label: 'Standards' },
  ],
  architect: [
    { question: 'What is crypto agility?', label: 'Architecture' },
    { question: 'Is RSA-2048 quantum-safe?', label: 'Risk' },
    { question: 'What is FIPS 204?', label: 'Standards' },
  ],
  ops: [
    { question: 'What is a CBOM?', label: 'Inventory' },
    { question: 'What is a cryptographic inventory?', label: 'Inventory' },
    { question: 'What is FIPS 205?', label: 'Standards' },
  ],
  researcher: [
    { question: "What is Shor's algorithm?", label: 'Foundations' },
    { question: 'Can AI break ML-KEM?', label: 'AI & PQC' },
    { question: 'Can AI find and patch cryptographic vulnerabilities?', label: 'AI & PQC' },
  ],
  'cert-engineer': [
    { question: 'What is FIPS 140-3?', label: 'Validation' },
    { question: 'What is ACVP?', label: 'Testing' },
    { question: 'What is the CMVP?', label: 'Validation' },
  ],
}

/** Plain-language starting questions for Curious Explorer learners. */
export const CURIOUS_STARTING_SUGGESTIONS = PERSONA_STARTING_SUGGESTIONS.curious
