// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The kinds of attack an AI case can be of, and one line of general advice for each kind.
 *
 * The advice is about the kind, not about the case. It comes from a document that we hold, and says
 * no more than that document. A kind without advice shows none, and a case without a kind shows
 * nothing: no empty filter and no empty block.
 */
export const AI_ATTACK_KINDS = [
  'copied-person',
  'identity-check',
  'false-evidence',
  'hacking',
  'poisoned-software',
  'misled-ai',
  'stolen-ai',
] as const
export type AiAttackKind = (typeof AI_ATTACK_KINDS)[number]

export const AI_ATTACK_KIND_LABEL: Record<AiAttackKind, string> = {
  'copied-person': 'Copied voice or face',
  'identity-check': 'Tricked identity check',
  'false-evidence': 'False picture, recording or record',
  hacking: 'AI-assisted hacking',
  'poisoned-software': 'Poisoned software',
  'misled-ai': 'Misled AI system',
  'stolen-ai': 'Stolen AI or AI access',
}

export interface AiAttackAdvice {
  /** One sentence that says what to do. */
  text: string
  /** Who gives the advice and in which year, in plain words. */
  source: string
  /** The Library (or AI library) record of the document that gives the advice. */
  libraryRecordId: string
}

export type AiAttackAdviceByKind = Partial<Record<AiAttackKind, AiAttackAdvice>>

export const AI_ATTACK_ADVICE: AiAttackAdviceByKind = {
  'copied-person': {
    text: 'Hang up, look up the number of the person or organization yourself, and call them on it. With family, agree a secret word in advance.',
    source: 'FBI public warning, 2024',
    libraryRecordId: 'FBI-IC3-PSA241203-Criminals-Use-Generative-Artificial-Intell',
  },
  'identity-check': {
    text: "If you check people's identity: check it against a second source as well. Where a photo is needed, having a trusted service take it can lower the risk of a blended picture.",
    source: 'US Department of Homeland Security study, 2023',
    libraryRecordId: 'AI-0065',
  },
  'false-evidence': {
    text: 'Train staff not to trust a picture, a recording or a document by itself: check it against more than one source.',
    source: 'US Department of Homeland Security study, 2023',
    libraryRecordId: 'AI-0065',
  },
  hacking: {
    text: 'Use sign-in methods that resist phishing, install updates quickly, set systems up securely, keep tested backups and logs, and prepare your staff: these still sharply limit what an attacker can do.',
    source: 'Canadian Centre for Cyber Security assessment, 2026',
    libraryRecordId: 'AI-0035',
  },
  'poisoned-software': {
    text: 'Check the digital signature of open-source software you download, scan it for known weaknesses, and keep a list of the parts it contains.',
    source: 'NIST SP 800-204D, 2024',
    libraryRecordId: 'NIST-SP-800-204D',
  },
  'misled-ai': {
    text: 'Have a friendly team attack your own AI system regularly, and use the results to improve its defenses.',
    source: 'US Department of Homeland Security study, 2023',
    libraryRecordId: 'AI-0065',
  },
  'stolen-ai': {
    text: 'Give people and accounts only the access they need, and regularly check for and remove access that goes beyond that.',
    source: 'Google Cloud Threat Horizons report, 2026',
    libraryRecordId: 'Cloud-Threat-Horizons-Report-H1-2026',
  },
}
