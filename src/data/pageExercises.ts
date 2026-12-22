// SPDX-License-Identifier: AGPL-3.0-only
/**
 * "Try it" questions for routed reference pages, rendered under the page by
 * RoutePageExercise (desktop: the shared ToolExercise with family 'page';
 * phone: MobilePageExercise). Keyed by route.
 *
 * Rule (2026-09-19, after the round-9 wave-2 set was cut from 19 to 5): a page
 * question tests a DOMAIN concept the page presents — a threat class, a FIPS
 * tier, an algorithm, a governance role — and `concept` names it. A question
 * about the page's own controls ("which chip", "what does the export button
 * download", "which tab hides the filter") is not an understanding check and
 * is not allowed; pages with no concept of their own (home, report, explore,
 * revisions, leaders, the playground hubs …) carry no question rather than a
 * trivia one. Every prompt and `why` is written from the page's own visible
 * text (file + line in the evidence record beside the priv tracker), so it is
 * answerable from the page. pageExercises.test.ts pins shape and the rule.
 */
import type { StepExercise } from '@/data/stepExercises'

export interface PageExercise extends StepExercise {
  /** The domain concept the question tests — never a page control. */
  concept: string
}

export const PAGE_EXERCISES: Record<string, PageExercise[]> = {
  '/openssl': [
    {
      concept: 'Generating an ML-DSA (FIPS 204) key with OpenSSL genpkey',
      prompt:
        'Which OpenSSL command generates an ML-DSA-65 private key — a post-quantum signature key?',
      options: [
        'openssl genpkey -algorithm ml-dsa-65 -out ml_dsa.key',
        'openssl genpkey -algorithm ed25519 -out ed25519.key',
        'openssl version',
      ],
      answer: 0,
      why: 'genpkey with -algorithm ml-dsa-65 asks the library for a FIPS 204 (ML-DSA) signature key at security category 3. The ed25519 variant is the classical comparison — an elliptic-curve key that a CRQC breaks — and openssl version only prints the build.',
    },
  ],
  '/compliance': [
    {
      concept: 'A FIPS certificate can cover classical algorithms only',
      prompt:
        'On the Compliance page, a product you run holds a FIPS 140-3 certificate. What else does the Products view tell you about that certificate, beyond the fact that it exists?',
      options: [
        'Under which scheme it was issued, and whether it covers post-quantum algorithms or only classical ones',
        'How much the product costs per seat',
        'Whether the vendor has signed the PQC pledge',
        'How many other customers run the same version',
      ],
      answer: 0,
      why: 'A FIPS 140-3 certificate validates a specific module and a specific algorithm list. Most certificates in circulation cover only classical algorithms, so "has a certificate" does not mean "PQC-ready" — the scheme and the algorithm scope are what tell you whether the validation covers ML-KEM, ML-DSA or SLH-DSA.',
    },
  ],
}

export const PAGE_EXERCISE_ROUTES: ReadonlySet<string> = new Set(Object.keys(PAGE_EXERCISES))

export function pageExercisesFor(route: string): PageExercise[] | undefined {
  // eslint-disable-next-line security/detect-object-injection -- route is the router's pathname, matched against our own keys
  return PAGE_EXERCISES[route]
}
