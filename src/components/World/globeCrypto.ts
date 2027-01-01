// SPDX-License-Identifier: AGPL-3.0-only
// The Globe's link to cryptography. Each kind of site on the Globe (a layer) is matched to the City
// building that stands for it; what protects it, and what a break would mean, are then read from the
// same records the City shows: the Industry Landscape use cases of that building and its room.
import { stageOf, type LandscapeStage } from '@/components/Algorithms/landscapeStage'
import { CRYPTO_MECHANISMS, type MechanismKind } from '@/data/cryptoMechanisms'
import type { IndustryUseCase } from '@/data/industryLandscapeData'
import type { ThreatData } from '@/data/threatsData'
import { worldLayers } from '@/data/worldSourcesData'
import { ALL_BUILDINGS } from './cityBuildings'
import { CITY_ROOMS, type RoomOutcome } from './cityRooms'
import { GLOBE_LAYER_OUTCOMES, type GlobeOutcome } from './globeLayerOutcomes'
import { buildingThreats, threatHeadline, threatsUrl } from './cityThreats'
import { isQuantumBroken, isQuantumExposed } from './worldCrypto'
import { serviceName } from './cityServiceWords'
import { landscapeHref, nextSteps } from './worldNext'

/** The place the Globe's first-visit card opens as its example: the euro area's large-value payment system. */
export const GLOBE_EXAMPLE_SITE = 'banking-payments-t2-eurosystem-frankfurt-germany'

interface LayerLink {
  building: string
  /** The building's use cases this kind of site runs, by id prefix. Without it, all of the building's. */
  pick?: string[]
  /** The room whose outcomes describe this kind of site; the building's first room otherwise; null for none that fits. */
  room?: string | null
  /** A sentence that keeps the card accurate for this kind of site. */
  note?: string
  /** Use cases held by another building that also describe this kind of site, by exact id. */
  also?: string[]
  /** No exposure ring: what a quantum computer breaks here is not what these sites do. */
  noRing?: boolean
  /** Services whose lesson is about something else than this kind of site, by exact id. */
  noLesson?: string[]
  /** The room's outcomes that are about a service this kind of site does not run. */
  noScene?: ('normal' | 'quantum' | 'ai')[]
}

/** Globe layer id → the City building that shows how its cryptography works. */
export const GLOBE_LAYER_LINKS: Record<string, LayerLink> = {
  cloud: { building: 'data-centre', pick: ['cloud-'], room: 'control-cloud' },
  ai: { building: 'data-centre', pick: ['cloud-'], room: 'data-center' },
  hsm: { building: 'data-centre', pick: ['hsm-'], room: 'control-hsm' },
  // Wafer and raw-material suppliers are left out: the chip factory's services are security chips they do not make.
  fab: { building: 'chip-factory', room: 'control-semiconductor' },
  tpm: {
    building: 'chip-factory',
    pick: ['semis-tpm', 'semi-silicon-rot', 'hsm-security-controller-pqc'],
    room: 'control-semiconductor',
  },
  'device-factories': {
    building: 'chip-factory',
    pick: ['semis-payment-card-chip', 'semis-euicc'],
    room: 'control-semiconductor',
  },
  'network-vendor': {
    building: 'telecom-mast-exchange',
    pick: ['telco-transport', 'telco-routing'],
  },
  'telecom-centers': { building: 'telecom-mast-exchange' },
  // Cables and land networks carry internet traffic: the mobile network's own links, its scenes and
  // its 5G lesson are left out.
  subsea: {
    building: 'telecom-mast-exchange',
    pick: ['telco-routing'],
    room: null,
    noLesson: ['telco-routing'],
  },
  terrestrial: {
    building: 'telecom-mast-exchange',
    pick: ['telco-routing'],
    room: null,
    noLesson: ['telco-routing'],
  },
  'bitcoin-mining': {
    building: 'digital-asset-exchange-custody-vault',
    pick: ['crypto-bitcoin', 'crypto-bip324', 'crypto-tx-signing'],
    // No scenario: the custody vault's wallet theft is not what happens at a mining site.
    room: null,
    note: 'Mining itself uses SHA-256 hashing, which a quantum computer does not break. The exposure is in the signatures that move coins, not at the mining sites, so they carry no ring.',
    noRing: true,
  },
  'validator-hosting': {
    building: 'digital-asset-exchange-custody-vault',
    pick: ['crypto-consensus', 'crypto-cardano-consensus'],
    room: null,
  },
  'public-client-footprint': {
    building: 'digital-asset-exchange-custody-vault',
    pick: ['crypto-consensus', 'crypto-tx-signing'],
  },
  'banking-payments': { building: 'bank', pick: ['fin-interbank', 'fin-instant-payments'] },
  'stock-exchanges': {
    building: 'bank',
    pick: ['fin-interbank', 'fin-hsm', 'fin-archives'],
  },
  'emv-payments': {
    building: 'shop-till-card',
    pick: ['pci-emv', 'pci-terminals'],
    room: 'control-payment-card',
  },
  'payment-acquirers': {
    building: 'shop-till-card',
    pick: ['pci-terminals', 'retail-pin-keys'],
    room: 'control-payment-card',
  },
  'payment-processing': {
    building: 'shop-till-card',
    pick: ['pci-tokenization', 'pci-ecommerce'],
    room: 'control-payment-card',
  },
  'space-launch': { building: 'launch-site' },
  'navigation-satellites': {
    building: 'launch-site',
    pick: ['aero-galileo-osnma'],
    room: null,
    note: 'The service record below is Europe’s Galileo OSNMA civilian signal authentication; GPS (United States), QZSS (Japan) and NavIC (India) do not use OSNMA.',
  },
  'migrate-hq': { building: 'software-company' },
  'cybersecurity-hq': { building: 'software-company' },
  'commercial-security-llms': {
    building: 'software-company',
    pick: ['it-supplychain', 'it-libraries'],
  },
  'open-security-llms': { building: 'software-company', pick: ['it-supplychain', 'it-libraries'] },
  'crypto-research': {
    building: 'university-campus',
    pick: ['edu-research-data', 'edu-network-backbone', 'edu-federation'],
  },
  'cyber-education': { building: 'university-campus' },
  'ai-education': { building: 'university-campus' },
  // Airline flights: no drone commands.
  'civil-air': {
    building: 'airport',
    pick: ['aero-avionics-pki', 'aero-atc-datalink', 'aero-cpdlc'],
  },
  'international-airports': { building: 'airport' },
  // The line, not the station gate: no travel cards.
  'passenger-rail': { building: 'train-station-railway', pick: ['rail-'] },
  // The voyage, not the port's border checks: no customs declarations, and no scene about them.
  'commercial-shipping': {
    building: 'container-port',
    pick: ['supply-maritime', 'supply-ebl'],
    noScene: ['quantum'],
  },
  'commercial-ports': { building: 'container-port' },
  'car-makers-charging': {
    building: 'street-car',
    pick: ['auto-secure-boot', 'auto-ev-charging', 'auto-telematics', 'auto-digital-key'],
  },
  'device-makers': {
    building: 'smart-home-factory-floor',
    pick: ['iot-firmware', 'iot-provisioning', 'iot-matter-attestation'],
  },
  'broadcasters-studios': { building: 'cinema-broadcaster' },
  'identity-issuers': {
    building: 'passport-office-border-gate',
    pick: ['id-emrtd-passport', 'id-national-eid', 'id-mobile-driving-licence'],
  },
  insurers: { building: 'insurance-office' },
  'trust-service-providers': { building: 'notary-law-office' },
  'food-supply': {
    building: 'container-port',
    pick: ['supply-ebl', 'supply-customs'],
    room: 'control-logistics',
  },
  'defense-naval': { building: 'government-defence-building', pick: ['gov-nss', 'gov-classified'] },
  'defense-air': { building: 'government-defence-building', pick: ['gov-nss', 'gov-classified'] },
  'defense-ground': {
    building: 'government-defence-building',
    pick: ['gov-nss', 'gov-classified'],
  },
  // The government building's room is about defence assurance, which does not describe emergency services.
  'emergency-services': {
    building: 'government-defence-building',
    pick: ['gov-federal-civilian', 'gov-fpki', 'gov-piv-credentials'],
    room: null,
    note: 'The services below are the United States federal examples the site records; emergency agencies in other countries run comparable identity, signing and secure-network services under their own rules.',
  },
  'gas-pipelines': {
    building: 'power-plant-substation',
    pick: ['energy-pipeline'],
    room: 'control-pipeline',
  },
  'oil-pipelines': {
    building: 'power-plant-substation',
    pick: ['energy-pipeline'],
    room: 'control-pipeline',
  },
  'nuclear-generation': {
    building: 'power-plant-substation',
    pick: ['energy-nuclear', 'energy-scada'],
    room: 'control-nuclear',
  },
  'coal-generation': {
    building: 'power-plant-substation',
    pick: ['energy-scada'],
    room: 'control-utility',
  },
  'gas-generation': {
    building: 'power-plant-substation',
    pick: ['energy-scada'],
    room: 'control-utility',
  },
  'hydro-generation': {
    building: 'water-treatment-plant-dam',
    pick: ['water-dams'],
    room: null,
  },
  'renewable-generation': {
    building: 'power-plant-substation',
    pick: ['energy-der', 'energy-scada'],
    room: 'control-utility',
  },
  'grid-operators': {
    building: 'power-plant-substation',
    pick: ['energy-scada', 'energy-ami', 'energy-der'],
    room: null,
  },
  'grid-interconnectors': {
    building: 'power-plant-substation',
    pick: ['energy-scada'],
    room: null,
  },
  'water-treatment': { building: 'water-treatment-plant-dam' },
  hospitals: { building: 'hospital-pharmacy' },
  'pharma-manufacturing': { building: 'hospital-pharmacy', pick: ['hlth-supply'], room: null },
  'dns-root': { building: 'office-tower-every-organisation', pick: ['cross-dnssec'], room: null },
  'internet-exchanges': {
    building: 'telecom-mast-exchange',
    pick: ['telco-routing', 'telco-transport'],
    room: null,
  },
  'certificate-authorities': {
    building: 'office-tower-every-organisation',
    also: ['it-webpki'],
    pick: ['cross-pki', 'cross-web-tls'],
  },
}

/** How a few family ids are spelt for a reader; every other id is already its name. */
const FAMILY_SPELLING: Record<string, string> = {
  'RSA-sig': 'RSA',
  'RSA-kex': 'RSA',
  FFDH: 'Diffie-Hellman',
  '3DES': 'Triple DES',
  SNOW3G: 'SNOW 3G',
  'Classic-McEliece': 'Classic McEliece',
  'NTRU-Prime': 'NTRU Prime',
}

/** What a family does, from the site's own vocabulary (its first declared kind). */
const KIND_WORDS: Record<MechanismKind, string> = {
  signature: 'signatures',
  kem: 'key exchange',
  'key-exchange': 'key exchange',
  encryption: 'encryption',
  hash: 'hashing',
  commitment: 'commitments',
}
const FAMILY_KIND = new Map(CRYPTO_MECHANISMS.map((m) => [m.family, m.kinds[0]]))

/** A mechanism id from the data, in words a visitor reads: its name, then what it does. */
export function mechanism(m: string): string {
  const kind = FAMILY_KIND.get(m)
  const name = FAMILY_SPELLING[m] ?? m
  return kind ? `${name} ${KIND_WORDS[kind]}` : name
}

const NOTHING_TO_REPLACE = 'no public-key cryptography a quantum computer breaks'

const MIGRATION: Record<LandscapeStage, string> = {
  production: 'already post-quantum',
  pilot: 'post-quantum being tested',
  published: 'post-quantum standard published, no use found yet',
  'in-draft': 'post-quantum standards being drafted',
  none: 'no post-quantum migration yet',
}

export interface GlobeUse {
  id: string
  label: string
  /** Its Industry Landscape record. */
  href: string
  /** The lesson its record names, when the site has it. */
  learn?: { label: string; href: string }
  /** Hands-on Playground / Sandbox tools linked to this use case. */
  tools?: { label: string; href: string }[]
  /** Authoritative source document in the Hub Library. */
  source?: { label: string; href: string }
  today: string[]
  fix: string[]
  status: string
  exposed: boolean
}

export interface GlobeLayerCrypto {
  building: { id: string; name: string }
  /** Up to four of the use cases. */
  uses: GlobeUse[]
  note?: string
  total: number
  /** Use cases that rely on public-key cryptography a quantum computer breaks. */
  exposed: number
  /** Use cases already post-quantum in production. */
  migrated: number
  /** Exposed use cases with no post-quantum migration in pilot or production (none, or standards still drafted). */
  unstarted: number
  /** The ring: exposed with no migration started for most, some or few services (filled); exposed
   *  but every exposed service has a migration started (outline); or nothing exposed (none). */
  level: 'high' | 'medium' | 'low' | 'exposed' | 'none'
  /** Published records on the Threats page for the industries of the linked building, attacks first. */
  threats: { id: string; title: string; criticality: string; attack: boolean; href: string }[]
  /** All of that building's records on the Threats page. */
  threatsTotal: number
  threatsHref?: string
  /** The City room's outcomes, or the Globe's own scene for this kind of site (with its sources). */
  normal?: RoomOutcome | GlobeOutcome
  quantum?: RoomOutcome | GlobeOutcome
  ai?: RoomOutcome
}

const BUILDING = new Map(ALL_BUILDINGS.map((b) => [b.id, b]))

export function exposureLevel(
  exposed: number,
  unstarted: number,
  total: number
): GlobeLayerCrypto['level'] {
  if (!total || !exposed) return 'none'
  if (!unstarted) return 'exposed'
  const share = unstarted / total
  return share >= 2 / 3 ? 'high' : share >= 1 / 3 ? 'medium' : 'low'
}

const LAYER_LABEL = new Map(worldLayers.map((l) => [l.layerId, l.label]))

/** What this kind of site is, and why it matters for the move to post-quantum cryptography. */
function whyItMatters(layer: string, exposed: number, total: number, noRing?: boolean): string {
  const kind = `Kind of site: ${LAYER_LABEL.get(layer) ?? layer}.`
  if (noRing) return kind
  if (!exposed)
    return `${kind} ${total === 1 ? 'The service' : `None of the ${total} services`} recorded for it ${total === 1 ? 'does not rely' : 'relies'} on public-key cryptography that a quantum computer could break.`
  const rely =
    total === 1
      ? 'The service recorded for it relies'
      : `${exposed < total ? `${exposed} of the ${total}` : total === 2 ? 'Both' : `All ${total}`} services recorded for it ${exposed === 1 ? 'relies' : 'rely'}`
  return `${kind} Why it matters: ${rely.charAt(0).toLowerCase()}${rely.slice(1)} on public-key cryptography that a large quantum computer could break, and ${exposed === 1 ? 'needs' : 'need'} a post-quantum replacement.`
}

/** The use cases a kind of site runs: the ones its link names, or all of its building's. */
export function layerUseCases(
  layer: string,
  byId: ReadonlyMap<string, IndustryUseCase>
): IndustryUseCase[] {
  // eslint-disable-next-line security/detect-object-injection
  const link = GLOBE_LAYER_LINKS[layer]
  const b = link && BUILDING.get(link.building)
  if (!b) return []
  const found = (ids: readonly string[]) =>
    ids.map((id) => byId.get(id)).filter((u): u is IndustryUseCase => !!u)
  const all = found(b.useCaseIds)
  const fits = (u: IndustryUseCase) => !!link.pick?.some((p) => u.useCaseId.startsWith(p))
  // A record named exactly comes before ones that only start the same way, in the order listed,
  // so a card's first four services are the ones the link names.
  const rank = (u: IndustryUseCase) => {
    const exact = link.pick?.indexOf(u.useCaseId) ?? -1
    return exact >= 0 ? exact : 100 + (link.pick?.findIndex((p) => u.useCaseId.startsWith(p)) ?? 0)
  }
  const picked = link.pick ? all.filter(fits).sort((x, y) => rank(x) - rank(y)) : all
  return [...found(link.also ?? []), ...picked]
}

/** The Threats page records of a kind of site's building, attacks first, and its main industry. */
export function layerThreatRecords(
  layer: string,
  byId: ReadonlyMap<string, IndustryUseCase>
): { records: ThreatData[]; attacks: ReadonlySet<ThreatData>; industry?: string } {
  // eslint-disable-next-line security/detect-object-injection
  const link = GLOBE_LAYER_LINKS[layer]
  const b = link && BUILDING.get(link.building)
  if (!b) return { records: [], attacks: new Set() }
  const all = b.useCaseIds.map((id) => byId.get(id)).filter((u): u is IndustryUseCase => !!u)
  const bt = buildingThreats(b, all)
  return {
    records: [...bt.attacks, ...bt.other],
    attacks: new Set(bt.attacks),
    industry: bt.industries.find((i) => !i.minor)?.industry,
  }
}

/** One use case, as the cards of a kind of site list it: without a lesson that is not about it. */
export function describeUse(u: IndustryUseCase, layer: string): GlobeUse {
  const steps = nextSteps(u, 2)
  return {
    id: u.useCaseId,
    label: serviceName(u),
    href: landscapeHref(u.useCaseId),
    // eslint-disable-next-line security/detect-object-injection
    learn: GLOBE_LAYER_LINKS[layer]?.noLesson?.includes(u.useCaseId) ? undefined : steps.learn,
    tools: steps.tools.length ? steps.tools : undefined,
    source: steps.source,
    today: u.classicalMechanisms.map(mechanism),
    fix: u.pqcMechanisms.map(mechanism),
    status: isQuantumBroken(u) ? MIGRATION[stageOf(u)] : NOTHING_TO_REPLACE,
    exposed: isQuantumExposed(u),
  }
}

/** Standards still being drafted is not a migration started: only a pilot or production counts. */
export const notStarted = (u: IndustryUseCase): boolean =>
  u.migrationStatus === 'none' || u.migrationStatus === 'draft'

/** One threat record, as the Globe's cards list it. */
export function describeThreat(
  r: ThreatData,
  attack: boolean,
  industry?: string
): GlobeLayerCrypto['threats'][number] {
  return {
    id: r.threatId,
    title: threatHeadline(r),
    criticality: r.criticality,
    attack,
    href: threatsUrl(industry ?? r.industry, r.threatId),
  }
}

/** What protects each kind of Globe site, from the Industry Landscape and the City's rooms. */
export function globeCrypto(useCases: IndustryUseCase[]): Record<string, GlobeLayerCrypto> {
  const byId = new Map(useCases.map((u) => [u.useCaseId, u]))
  const out: Record<string, GlobeLayerCrypto> = {}
  for (const [layer, link] of Object.entries(GLOBE_LAYER_LINKS)) {
    const b = BUILDING.get(link.building)
    if (!b) continue
    const cases = layerUseCases(layer, byId)
    const { records, attacks, industry: mainIndustry } = layerThreatRecords(layer, byId)
    const exposed = cases.filter(isQuantumExposed)
    const unstarted = exposed.filter(notStarted).length
    const room = link.room === null ? undefined : CITY_ROOMS[link.room ?? b.rooms[0]]
    const scene = (mode: 'normal' | 'quantum' | 'ai') =>
      // eslint-disable-next-line security/detect-object-injection
      link.noScene?.includes(mode) ? undefined : room?.[mode]
    // eslint-disable-next-line security/detect-object-injection
    const own = GLOBE_LAYER_OUTCOMES[layer]
    // eslint-disable-next-line security/detect-object-injection
    out[layer] = {
      building: { id: b.id, name: b.name },
      uses: cases.slice(0, 4).map((u) => describeUse(u, layer)),
      note: [whyItMatters(layer, exposed.length, cases.length, link.noRing), link.note]
        .filter(Boolean)
        .join(' '),
      total: cases.length,
      exposed: exposed.length,
      migrated: cases.filter((u) => u.migrationStatus === 'production').length,
      unstarted,
      level: link.noRing ? 'none' : exposureLevel(exposed.length, unstarted, cases.length),
      threats: records.slice(0, 4).map((r) => describeThreat(r, attacks.has(r), mainIndustry)),
      threatsTotal: records.length,
      threatsHref: mainIndustry ? threatsUrl(mainIndustry) : undefined,
      normal: own?.normal ?? scene('normal'),
      quantum: own?.quantum ?? scene('quantum'),
      ai: scene('ai'),
    }
  }
  return out
}

/** The Globe layers that show a City building's real-world sites. */
export function globeLayersOf(buildingId: string): string[] {
  return Object.entries(GLOBE_LAYER_LINKS)
    .filter(([, link]) => link.building === buildingId)
    .map(([layer]) => layer)
}
