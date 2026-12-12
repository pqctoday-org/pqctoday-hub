// SPDX-License-Identifier: AGPL-3.0-only

/**
 * The questions behind the "Ask Assistant" buttons. Each follows the shape of one of the Assistant's intent
 * examples, and each is a pure function so its test can ask the real engine (see `services/assistant/askFromPage`).
 */

/** Learn module cards and rows: learning material. */
export const moduleQuestion = (title: string): string => `Where can I learn ${title}?`

/** A product. The word "product" keeps a name shared with a vendor or glossary term on the product. */
export const productQuestion = (name: string): string => `${name} product`

/** A vendor. */
export const vendorQuestion = (name: string): string => `What products does ${name} have?`

/** A migration service; services are not records, so this asks about the company. */
export const serviceQuestion = (company: string): string => `Who is ${company}?`

/** A compliance framework or regulator programme: rules. */
export const frameworkQuestion = (label: string): string => `What does ${label} require?`

/** A dated milestone: a fact. */
export const deadlineQuestion = (title: string): string =>
  `When is the ${title.replace(/\s+deadline$/i, '')} deadline?`

/** A threat record: its id is its name. */
export const threatQuestion = (threatId: string): string => threatId

/** A vulnerability shown under a product: the Hub holds the product, not the vulnerability. */
export const cveQuestion = (product: string, cveId: string): string =>
  `${product} product, ${cveId}`

/** The landing page's general button. */
export const LANDING_QUESTION = 'What is post-quantum cryptography?'
