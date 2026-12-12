// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Structured content for the WebCryptoPQC module. Owner while the lesson is built: prose.
 */
import type { ModuleContent } from '@/types/ModuleContentTypes'
import { getAlgorithm } from '@/data/algorithmProperties'

export const content: ModuleContent = {
  moduleId: 'web-crypto-pqc',
  version: '0.1.0',
  // lastReviewed is left unset: it is written together with the module's review record.
  lastEdited: '2026-12-11',

  // The cited Library rows are listed here and switched on once each row names this lesson
  // in module_ids (the backlink test needs both at once):
  //   getStandard('Modern-Algorithms-in-the-Web-Cryptography-API-WICG-draft'),
  //   getStandard('Web-Cryptography-API-W3C-Recommendation-2017'),
  //   getStandard('Web-Cryptography-Level-2-W3C-Working-Draft'),
  //   getStandard('Chrome-155-beta'),
  //   getStandard('Mozilla-standards-position-modern-algorithms-in-Web-Cryptogr'),
  //   getStandard('WebKit-standards-position-modern-algorithms-in-Web-Cryptogra'),
  //   getStandard('Apple-Support-122756-quantum-secure-encryption-in-TLS'),
  //   getStandard('Node-js-24-7-0-release-notes'),
  //   getStandard('Deno-2-9-release'),
  //   getStandard('Bun-1-4-release'),
  //   getStandard('RFC-6265-HTTP-State-Management-Mechanism'),
  //   getStandard('draft-ietf-httpbis-rfc6265bis-Cookies-HTTP-State-Management'),
  //   getStandard('FIPS 203'),
  //   getStandard('FIPS 204'),
  standards: [],

  algorithms: [getAlgorithm('ML-KEM-768'), getAlgorithm('ML-DSA-65')],

  deadlines: [],

  narratives: {
    overview: 'Being written.',
    keyConcepts: 'Being written.',
    workshopSummary:
      'Check Your Runtime: probe your browser for native post-quantum algorithms. Native or Fallback, Same Result: run ML-KEM-768 and ML-DSA-65 natively or through a fallback and check both against published test vectors. Size Check: compare post-quantum sizes with web limits.',
    relatedStandards: 'Being written.',
  },
}
