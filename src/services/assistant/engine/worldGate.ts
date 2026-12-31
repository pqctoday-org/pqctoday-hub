// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Whether a question can be about the PQC City or the World Globe. It holds no World data, so the page can ask it
 * before it loads any: the World records are fetched and handed to the Assistant only for a question that passes.
 * The reader (`worldCityReader.ts`) makes the real decision once it has the records; this gate only has to let
 * through every question the reader could answer, and a test checks that it does.
 */

export const SITE_ID_RE = /\b(WS-\d{4})\b/i
export const ROUTE_ID_RE = /\b(WR-\d{3})\b/i

export const WORLD_OR_CITY_CUE_RE =
  /\b(?:pqc\s+city|3d\s+city|world\s+city|city\s+views?|city\s+stor(?:y|ies)|city\s+buildings?|city\s+tours?|control\s+rooms?|world\s+globe|infrastructure\s+globe|on\s+the\s+globe|in\s+the\s+city|world\s+maps?|world\s+layers?|world\s+sites?|world\s+routes?|submarine\s+cables?|undersea\s+cables?|ixps?|internet\s+exchange\s+points?)\b/i

/**
 * A site's old name ("device-sony", "ai-doe-ornl-oak-ridge-tennessee-usa") starts with the id of its layer. A test checks
 * that every old name the reader matches starts with one of these.
 */
export const LEGACY_PREFIXES: readonly string[] = [
  'ai', 'banking', 'bitcoin', 'broadcaster', 'carmaker', 'certificate', 'charging', 'chip', 'cloud', 'coal',
  'commercial', 'container', 'crypto', 'cyber', 'cybersecurity', 'defense', 'device', 'dns', 'emergency', 'emv',
  'fab', 'food', 'gas', 'grid', 'hospitals', 'hsm', 'hydro', 'identity', 'insurer', 'international', 'internet',
  'llm', 'migrate', 'navigation', 'network', 'nuclear', 'payment', 'pharma', 'public', 'quantum', 'renewable',
  'space', 'stock', 'substrate', 'telecom', 'tpm', 'tsp', 'validator', 'water',
]
const LEGACY_NAME_RE = new RegExp(`(?<![\\w-])(?:${LEGACY_PREFIXES.join('|')})(?:-[a-z0-9]+)+(?![\\w-])`, 'ig')

/**
 * The names the reader matches without any cue word: story titles, room titles and room ids. Lower case. A test
 * compares this list with the City data, so a new story or room cannot be left out unnoticed.
 */
export const EXACT_NAMES: readonly string[] = [
  "a bank's address leads to the attacker",
  'a changed face asks for my signature',
  'a checkout page copies the cards typed into it',
  'a cloned voice calls the voters',
  'a fake system update locks out every repair',
  'a faked aircraft identity',
  'a false sign lands the drone',
  'a false update for a satellite',
  'a forged contract carries a genuine-looking signature',
  'a forged degree passes the check',
  'a forged trade signature',
  'a forged update reaches every car of one model',
  "a genuine signed update lets attackers into customers' networks",
  'a saved copy of the ledger gives up its private entries',
  'a secret contract on a shared ledger becomes readable',
  'an old recording shows how the plant is run',
  'harmful software passes the start-up check',
  'recorded licences unlock the films',
  'the cabs obey a false control center',
  'the real control center sends false orders',
  'a harmful update carries the genuine signature',
  'a payment service’s traffic goes to the attacker',
  "a publisher's signature installs the attacker's software everywhere",
  'a robot is talked into it',
  'ai helps raid citizen records',
  'ai helps steal personal data for ransom',
  'altered contracts and rulings look genuine',
  'an ai agent breaks in and takes the databases',
  "bedside monitors accept an attacker's firmware",
  'campus and research operations',
  'card and terminal operations',
  'cargo and customs operations',
  'cars believe forged road warnings',
  'checkout and order operations',
  'civil air traffic operations',
  'clinical and pharmaceutical operations',
  'cloned voices open bank accounts',
  'cloud operations',
  'connected fleet operations',
  'control-air-traffic',
  'control-automotive',
  'control-cloud',
  'control-digital-asset-custody',
  'control-education',
  'control-finance',
  'control-government-defense',
  'control-government-id',
  'control-healthcare-pharma',
  'control-hsm',
  'control-insurance',
  'control-iot-fleet',
  'control-logistics',
  'control-media',
  'control-notary',
  'control-nuclear',
  'control-payment-card',
  'control-pipeline',
  'control-rail',
  'control-retail',
  'control-semiconductor',
  'control-shared-security',
  'control-software-release',
  'control-space',
  'control-telecom',
  'control-utility',
  'control-water',
  'counterfeit cards pass at offline terminals',
  'counterfeit medicine reaches pharmacy shelves',
  'credential issuance and verification',
  'data-center',
  'device fleet operations',
  'digital asset custody control',
  'emeka \u00b7 research lab',
  'every sensor of one make takes false firmware',
  'fab and device assurance',
  'false commands take over substation equipment',
  'false controller software reaches the substations',
  'false firmware for the security chip',
  'false identity cards pass the checks',
  'false meters report to the grid',
  'false reports hide what the water plant is doing',
  'farid \u00b7 certification lab',
  'forged movement orders reach the locomotive cab',
  'forged passports from one issuer pass the gates',
  'government assurance operations',
  'hana \u00b7 boardroom',
  'an honest cab is voted out',
  'imani \u00b7 engineering office',
  'joko \u00b7 everyday services desk',
  'layla \u00b7 architecture studio',
  'long-secret government messages are read',
  'main server hall',
  'making and servicing key vaults',
  'markets and banking operations',
  'media distribution operations',
  'nuclear station assurance',
  'old 5g registrations reveal who was there',
  'one broken wrapping key opens a company’s cloud data',
  'one passport photo, two faces',
  "one provider, many customers' data",
  'payments the bank never meant to send',
  'persona-architect',
  'persona-cert-engineer',
  'persona-curious',
  'persona-developer',
  'persona-executive',
  'persona-grc',
  'persona-ops',
  'persona-researcher',
  'pipeline operations assurance',
  'pirate receivers pass a certificate check',
  'policy and claims operations',
  'rail traffic operations',
  'recorded drone flights are read later',
  'recorded insurance claims are opened years later',
  "rogue devices join people's homes",
  'shared security operations',
  'signing and verification operations',
  'software release operations',
  'space mission control',
  'spyware reads messages on the phone',
  'telecom network operations',
  'the company treasury signs a payment nobody approved',
  'the robots obey a false controller',
  'tomas \u00b7 risk and audit room',
  'utility operations assurance',
  'wanida \u00b7 it operations room',
  'water utility operations',
  'years of backups are opened',
  'years of bank records become readable',
  'years of encrypted email are read',
  'years of patient records are read',
  'ev charging infrastructure and ocpp',
  'recorded roaming messages are read later',
  'recorded banking sessions become readable',
  'a settlement order the bank never signed',
  'a first payment gives the account away',
  'recorded card payments are read later',
  'a new document carries an old date',
]

export function mayNeedWorldData(question: string): boolean {
  const q = String(question ?? '')
  if (!q.trim()) return false
  if (SITE_ID_RE.test(q) || ROUTE_ID_RE.test(q) || WORLD_OR_CITY_CUE_RE.test(q)) return true
  if ((q.match(LEGACY_NAME_RE) ?? []).some((m) => m.length >= 10)) return true
  const low = q.toLowerCase()
  return EXACT_NAMES.some((n) => low.includes(n))
}
