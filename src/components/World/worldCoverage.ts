// SPDX-License-Identifier: AGPL-3.0-only
// Lightweight coverage checks for Hub → World back-links. Imports only the Industry Landscape CSV
// loader (never Three.js, CityView, or cityStories.data.ts) plus the Globe's indexed country and
// vendor sets, so pages show "See it in the World" only when a real City or Globe landing exists.
import { loadIndustryLandscape } from '@/data/industryLandscapeData'

/** Learn modules linked from World explainers/stories even when not a primary IndustryUseCase learnModuleId. */
const EXTRA_WORLD_MODULES = new Set([
  'ai-crypto-attacks',
  'ai-security-pqc',
  'quantum-threats',
  'energy-utilities-pqc',
  'network-security-pqc',
  'pci-certification',
])

/** Standalone Hub tools with direct City landings even when not listed verbatim in playgroundTools. */
const EXTRA_WORLD_TOOLS = new Set(['openssl-studio'])

/** Migrate vendor IDs with headquarters/infrastructure sites mapped on the Globe. */
export const GLOBE_VENDOR_IDS: ReadonlySet<string> = new Set([
  'VND-001',
  'VND-002',
  'VND-003',
  'VND-007',
  'VND-008',
  'VND-012',
  'VND-013',
  'VND-014',
  'VND-015',
  'VND-016',
  'VND-017',
  'VND-018',
  'VND-019',
  'VND-021',
  'VND-022',
  'VND-023',
  'VND-024',
  'VND-027',
  'VND-028',
  'VND-029',
  'VND-030',
  'VND-031',
  'VND-032',
  'VND-033',
  'VND-035',
  'VND-037',
  'VND-039',
  'VND-041',
  'VND-042',
  'VND-044',
  'VND-057',
  'VND-060',
  'VND-064',
  'VND-091',
  'VND-116',
  'VND-125',
  'VND-126',
  'VND-151',
  'VND-153',
  'VND-154',
  'VND-155',
  'VND-161',
  'VND-171',
  'VND-179',
  'VND-181',
  'VND-190',
  'VND-225',
  'VND-233',
  'VND-239',
  'VND-284',
  'VND-304',
  'VND-341',
  'VND-342',
  'VND-358',
  'VND-452',
  'VND-468',
  'VND-472',
  'VND-606',
  'VND-614',
  'VND-660',
])

/** Countries and supranational scopes with a presence drawer on the Globe (Leaders, Compliance, Timeline). */
export const GLOBE_COUNTRIES: ReadonlySet<string> = new Set([
  'Argentina',
  'Australia',
  'Austria',
  'Bahrain',
  'Belgium',
  'Brazil',
  'Bulgaria',
  'Canada',
  'Chile',
  'China',
  'Colombia',
  'Croatia',
  'Cyprus',
  'Czech Republic',
  'Denmark',
  'Egypt',
  'Estonia',
  'European Union',
  'Finland',
  'France',
  'Germany',
  'Global & International',
  'Greece',
  'Hong Kong',
  'Hungary',
  'India',
  'Indonesia',
  'Ireland',
  'Israel',
  'Italy',
  'Japan',
  'Jordan',
  'Kazakhstan',
  'Kenya',
  'Latvia',
  'Lithuania',
  'Luxembourg',
  'Malaysia',
  'Malta',
  'Mexico',
  'Netherlands',
  'New Zealand',
  'Nigeria',
  'Norway',
  'Peru',
  'Philippines',
  'Poland',
  'Portugal',
  'Qatar',
  'Romania',
  'Russia',
  'Saudi Arabia',
  'Singapore',
  'Slovakia',
  'Slovenia',
  'South Africa',
  'South Korea',
  'Spain',
  'Sweden',
  'Switzerland',
  'Taiwan',
  'Thailand',
  'Turkey',
  'United Arab Emirates',
  'United Kingdom',
  'United States',
  'Uruguay',
  'Vietnam',
])

const COUNTRY_ALIASES = new Map<string, string>([
  ['usa', 'United States'],
  ['united states of america', 'United States'],
  ['united states (cnsa)', 'United States'],
  ['uk', 'United Kingdom'],
  ['great britain', 'United Kingdom'],
  ['republic of korea', 'South Korea'],
  ['korea, republic of', 'South Korea'],
  ['czechia', 'Czech Republic'],
  ['uae', 'United Arab Emirates'],
  ['türkiye', 'Turkey'],
  ['eu', 'European Union'],
  ['european union', 'European Union'],
  ['global', 'Global & International'],
  ['international', 'Global & International'],
  ['g7', 'Global & International'],
  ['nato', 'Global & International'],
])

const GLOBE_COUNTRY_LOWER = new Map([...GLOBE_COUNTRIES].map((name) => [name.toLowerCase(), name]))

/** Resolve a Hub country label to the canonical Globe country name, or undefined if not on the Globe. */
export function globeCountryName(raw: string | null | undefined): string | undefined {
  if (!raw) return undefined
  const trimmed = raw.trim()
  if (!trimmed) return undefined
  const resolveSingle = (part: string): string | undefined => {
    const clean = part.trim()
    if (!clean) return undefined
    const lower = clean.toLowerCase()
    const aliased = COUNTRY_ALIASES.get(lower)
    if (aliased) return aliased
    const direct = GLOBE_COUNTRY_LOWER.get(lower)
    if (direct) return direct
    // Handle labels like "United States (NIST)" → "United States"
    const stripped = clean
      .replace(/\s*\([^)]*\)\s*$/, '')
      .trim()
      .toLowerCase()
    return COUNTRY_ALIASES.get(stripped) ?? GLOBE_COUNTRY_LOWER.get(stripped)
  }
  const single = resolveSingle(trimmed)
  if (single) return single
  // Handle dual-jurisdiction strings like "United States / Canada" or "France; Germany"
  if (/[;/]/.test(trimmed)) {
    for (const part of trimmed.split(/[;/]/)) {
      const hit = resolveSingle(part)
      if (hit) return hit
    }
  }
  return undefined
}

interface CityResourceIndex {
  modules: Set<string>
  tools: Set<string>
  products: Set<string>
  libraryRefs: Set<string>
  protocols: Set<string>
  mechanisms: Set<string>
}

let cachedIndex: CityResourceIndex | null = null

function index(): CityResourceIndex {
  if (cachedIndex) return cachedIndex
  const modules = new Set<string>(EXTRA_WORLD_MODULES)
  const tools = new Set<string>(EXTRA_WORLD_TOOLS)
  const products = new Set<string>()
  const libraryRefs = new Set<string>()
  const protocols = new Set<string>()
  const mechanisms = new Set<string>()
  for (const u of loadIndustryLandscape().useCases) {
    if (u.learnModuleId) modules.add(u.learnModuleId)
    for (const t of u.playgroundTools) tools.add(t)
    for (const p of u.migrateProductRefs) products.add(p)
    if (u.sourceLibraryRef) libraryRefs.add(u.sourceLibraryRef)
    for (const r of u.mechanismRefs) libraryRefs.add(r)
    for (const pr of u.protocolsCurrent) protocols.add(pr)
    for (const pr of u.protocolsTarget) protocols.add(pr)
    for (const m of u.classicalMechanisms) mechanisms.add(m)
    for (const m of u.pqcMechanisms) mechanisms.add(m)
  }
  cachedIndex = { modules, tools, products, libraryRefs, protocols, mechanisms }
  return cachedIndex
}

export const hasWorldModule = (moduleId: string): boolean => index().modules.has(moduleId)
export const hasWorldTool = (toolId: string): boolean => index().tools.has(toolId)
export const hasWorldProduct = (productId: string): boolean => index().products.has(productId)
export const hasWorldLibraryRef = (refId: string): boolean => index().libraryRefs.has(refId)
export const hasWorldProtocol = (protocolId: string): boolean => index().protocols.has(protocolId)
export const hasWorldMechanism = (mechanism: string): boolean => index().mechanisms.has(mechanism)
export const hasWorldVendor = (vendorId: string): boolean => GLOBE_VENDOR_IDS.has(vendorId)

/** Resolve an algorithm catalog name/family (e.g. "ML-KEM-768", "RSA-2048") to a mechanism family in the World. */
export function worldMechanismForAlgorithm(name: string, family?: string): string | undefined {
  const mechs = index().mechanisms
  if (mechs.has(name)) return name
  if (family && mechs.has(family)) return family
  const upper = name.toUpperCase()
  if (upper.startsWith('RSAES') || upper.startsWith('RSA-OAEP') || upper.startsWith('RSA-KEM')) {
    return mechs.has('RSA-kex') ? 'RSA-kex' : mechs.has('RSA-sig') ? 'RSA-sig' : undefined
  }
  if (upper.startsWith('RSA')) return mechs.has('RSA-sig') ? 'RSA-sig' : undefined
  if (upper === 'ED25519' || upper === 'ED448' || upper === 'SR25519') {
    if (mechs.has('EdDSA')) return 'EdDSA'
  }
  if (upper.startsWith('SNTRUP')) {
    const hybrid = [...mechs].find((m) => m.toUpperCase().includes('SNTRUP'))
    if (hybrid) return hybrid
  }
  // Match longest mechanism family prefix (e.g. "ML-KEM-768" -> "ML-KEM", "SLH-DSA-SHA2-128s" -> "SLH-DSA")
  let best: string | undefined
  for (const m of mechs) {
    if (upper.startsWith(m.toUpperCase()) && (!best || m.length > best.length)) {
      best = m
    }
  }
  return best
}
