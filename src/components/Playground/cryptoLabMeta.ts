// SPDX-License-Identifier: AGPL-3.0-only
// Presentational metadata for the Crypto Lab Workbench (/playground).
// Pure data — descriptions, icons, role labels and the special-playground
// feature cards. Tool data itself is sourced from `workshopRegistry`.
import {
  Terminal,
  Cpu,
  Dice5,
  ShieldCheck,
  Fingerprint,
  Bitcoin,
  Network,
  Play,
  Container,
  Gauge,
  ClipboardCheck,
  ListChecks,
  KeyRound,
} from 'lucide-react'
import type React from 'react'
import type { PersonaId } from '@/data/learningPersonas'
import { PLAYGROUND_ROLE_JOURNEYS } from '@/data/playgroundRoleJourneys'
import { CATEGORIES, WORKSHOP_TOOLS, type WorkshopCategory } from './workshopRegistry'

export interface CategoryMeta {
  icon: React.ElementType
  description: string
}

/** Per-domain-category icon + one-line description for the sidebar & headers. */
export const CATEGORY_META: Record<WorkshopCategory, CategoryMeta> = {
  'OpenSSL Studio': {
    icon: Terminal,
    description:
      'OpenSSL 4.1 WebAssembly tools and educational PKI enrollment and S/MIME workflows.',
  },
  'Tokens & APIs': {
    icon: KeyRound,
    description: 'JSON Web Tokens and API security with post-quantum signatures and key handling.',
  },
  'HSM / PKCS#11': {
    icon: Cpu,
    description:
      'Real PKCS#11 v3.2 operations on SoftHSM WASM with dual C++/Rust engine cross-validation.',
  },
  'Entropy & Random': {
    icon: Dice5,
    description: 'Random generation, entropy testing and DRBG internals per NIST SP 800-90.',
  },
  'Certificates & Proofs': {
    icon: ShieldCheck,
    description: 'X.509 chains, hybrid certificate formats, Merkle proofs and transparency logs.',
  },
  'Digital Identity': {
    icon: Fingerprint,
    description: 'EUDI wallets, verifiable credentials and the digital identity lifecycle.',
  },
  'Blockchain & Digital Assets': {
    icon: Bitcoin,
    description: 'secp256k1 / Ed25519 transactions and HD wallet key derivation.',
  },
  'Protocol Simulations': {
    icon: Network,
    description:
      'Browser-local TLS, SSH, VPN, 5G and MLS models, plus TPM emulation; execution scope varies by tool.',
  },
}

/**
 * The index shows six categories, not the registry's seven (owner decision 18): the one Digital
 * Identity tool joins Blockchain & Digital Assets, which then holds four. Each tool keeps its own
 * category (its page, its address and its chip say so); only the index groups them.
 */
const INDEX_MERGES: Readonly<Record<string, WorkshopCategory>> = {
  'Digital Identity': 'Blockchain & Digital Assets',
}

/** The index category a registry category sits in (a tool's `category` is a plain string). */
export function indexCategoryOf(category: string): string {
  // eslint-disable-next-line security/detect-object-injection -- a registry category name, not user input
  return INDEX_MERGES[category] ?? category
}

/** A value from an address (`?cat=`) as an index category: an older `Digital Identity` link lands on the merged one. */
export function indexCategoryFromParam(value: string | null): WorkshopCategory | null {
  const found = CATEGORIES.find((c) => c === value)
  return found ? (indexCategoryOf(found) as WorkshopCategory) : null
}

/** The registry categories one index category holds, its own first. */
export function indexCategoryMembers(category: WorkshopCategory): WorkshopCategory[] {
  return [category, ...CATEGORIES.filter((c) => c !== category && indexCategoryOf(c) === category)]
}

/** What the index calls a category that holds more than its own tools: the card, the sidebar and the page title. */
const INDEX_CATEGORY_NAME: Readonly<Partial<Record<WorkshopCategory, string>>> = {
  'Blockchain & Digital Assets': 'Digital identity and digital assets',
}

/** The name the index shows for a category. */
export function indexCategoryName(category: WorkshopCategory): string {
  // eslint-disable-next-line security/detect-object-injection -- a typed WorkshopCategory, not user input
  return INDEX_CATEGORY_NAME[category] ?? category
}

/** The line the index shows for a merged category, in place of its members' lines joined. */
const INDEX_CATEGORY_DESCRIPTION: Readonly<Partial<Record<WorkshopCategory, string>>> = {
  'Blockchain & Digital Assets':
    'Digital identity and EUDI wallets, secp256k1 and Ed25519 transactions, and HD wallet key derivation.',
}

/** What an index category says about itself: each member's own line, joined. */
export function indexCategoryDescription(category: WorkshopCategory): string {
  // eslint-disable-next-line security/detect-object-injection -- a typed WorkshopCategory, not user input
  const own = INDEX_CATEGORY_DESCRIPTION[category]
  if (own) return own
  return indexCategoryMembers(category)
    .map((c) => CATEGORY_META[c].description)
    .join(' ')
}

/** The categories of the index, its sidebar and its cards (six). */
export const INDEX_CATEGORIES: readonly WorkshopCategory[] = CATEGORIES.filter(
  (c) => indexCategoryOf(c) === c
)

/** Sidebar order, the same six as the cards; no "Sandbox" facet. */
export const SIDEBAR_CATEGORIES: readonly WorkshopCategory[] = INDEX_CATEGORIES

/** "Viewing as" role options — `null` = Everyone (no role). */
export interface RoleOption {
  id: PersonaId | null
  label: string
}

export const ROLE_OPTIONS: readonly RoleOption[] = [
  { id: null, label: 'Everyone' },
  { id: 'developer', label: 'Developer' },
  { id: 'architect', label: 'Security Architect' },
  { id: 'ops', label: 'IT Ops / DevOps' },
  { id: 'executive', label: 'Executive / Business Leader' },
  { id: 'grc', label: 'GRC / Risk & Compliance' },
  { id: 'researcher', label: 'Researcher' },
  { id: 'cert-engineer', label: 'Certification & Validation Engineer' },
  { id: 'curious', label: 'Curious Explorer' },
]

export function roleLabel(id: PersonaId | null): string {
  return ROLE_OPTIONS.find((r) => r.id === id)?.label ?? 'Everyone'
}

/** Short persona chip labels for the tool-detail "Recommended for" row. */
export const PERSONA_CHIP_LABEL: Record<PersonaId, string> = {
  executive: 'Executive / Business Leader',
  grc: 'GRC / Risk & Compliance',
  developer: 'Developer',
  architect: 'Security Architect',
  researcher: 'Researcher',
  'cert-engineer': 'Certification & Validation Engineer',
  ops: 'IT Ops / DevOps',
  curious: 'Curious Explorer',
}

/** Accent token used to tint a feature card. */
export type FeatureAccent = 'primary' | 'secondary' | 'success' | 'warning'

export interface FeaturePlayground {
  to: string
  icon: React.ElementType
  title: string
  description: string
  tag: string
  accent: FeatureAccent
  /** True when this playground needs a local sandbox server (VITE_SANDBOX_BASE_URL)
   * reachable before it works — shown as a badge on the card, before the click,
   * rather than a visitor only discovering the requirement on the route itself. */
  requiresLocalSandbox?: boolean
  /** Search keywords surfaced by `/playground` catalog search and the ⌘K palette. */
  keywords?: readonly string[]
}

/** The "Full playgrounds" gradient cards on the Overview. */
export const FEATURE_PLAYGROUNDS: readonly FeaturePlayground[] = [
  {
    to: '/playground/interactive',
    icon: Play,
    title: 'Interactive Playground',
    description:
      'Sample keygen, KEM, signing and hashing; the workbench shows its selected execution mode.',
    tag: 'ML-KEM · ML-DSA · AES',
    accent: 'primary',
    keywords: [
      'interactive',
      'keygen',
      'kem',
      'ml-kem',
      'ml-dsa',
      'slh-dsa',
      'aes',
      'sign',
      'verify',
      'hash',
      'openssl',
      'wasm',
    ],
  },
  {
    to: '/playground/hsm',
    icon: Cpu,
    title: 'PKCS#11 HSM',
    description: 'Real PKCS#11 v3.2 on SoftHSM WASM, dual-engine cross-validation.',
    tag: 'SoftHSM · ACVP',
    accent: 'secondary',
    keywords: [
      'PKCS#11 HSM Playground',
      'PKCS#11',
      'PKCS11',
      'HSM',
      'SoftHSM',
      'KAT',
      'known-answer',
      'ACVP',
      'ACVTS',
      'validation',
      'Wycheproof',
      'OpenSSL',
      'conformance',
      'FIPS',
    ],
  },
  {
    to: '/playground/cacp',
    icon: Network,
    title: 'KMIP Control Plane',
    description: 'Flip a crypto-agility policy, watch ops switch to PQC.',
    tag: 'KMIP 3.0 · WASM',
    accent: 'success',
    keywords: ['KMIP', 'KMIP 3.0', 'crypto-agility', 'control plane', 'policy', 'PKCS#11', 'HSM'],
  },
  {
    to: '/playground/docker',
    icon: Container,
    title: 'Developer Sandbox',
    description:
      'Docker-backed protocol scenarios and a PKCS#11 dev catalog — compare the same op in 5 languages.',
    tag: 'Docker · 5 languages',
    accent: 'warning',
    requiresLocalSandbox: true,
    keywords: ['Docker', 'sandbox', 'PKCS#11', 'OpenSSL', 'KMIP', 'protocol', '5 languages'],
  },
  {
    // B+ remediation 4.6 (2026-08-10): "promote the HSM capacity calculator to
    // a top-level ops card". It was one tile among ~34 in the tool grid, which
    // is the wrong prominence for the single surface that turns post-quantum
    // signature sizes into a purchase decision — the thing an operator is
    // actually asked for by a change advisory board.
    to: '/playground/hsm-capacity',
    icon: Gauge,
    title: 'HSM Capacity Calculator',
    description:
      'Turn ML-DSA signature volume into throughput, storage and how many HSMs you actually need.',
    tag: 'Sizing · ops',
    accent: 'secondary',
  },
]

/**
 * Round 9, wave 1.5 (2026-09-19) — the marquee per persona. Five cards for
 * everyone left ten tools with no scarce signal at all (WS17: a tool with no
 * pool, marquee or board card tops out in the 40s), and every repoint needed
 * a named loser. Per persona nobody loses: the four full playgrounds stay,
 * and each role gets its own featured tools after them. Every id must be in
 * that tool's `recommendedPersonas` and the tool may not be WIP
 * (cryptoLabMeta.test.ts), so a card is a claim the registry already makes. The allocation favours tools that had no
 * Start-here pool slot; the no-persona set keeps the 2026-08-10 HSM capacity
 * promotion.
 */
export const PERSONA_FEATURED_TOOL_IDS: Record<PersonaId | 'none', readonly string[]> = {
  none: ['hsm-capacity', 'cert-capacity', 'pki-workshop'],
  executive: PLAYGROUND_ROLE_JOURNEYS.executive.toolIds,
  grc: PLAYGROUND_ROLE_JOURNEYS.grc.toolIds,
  developer: PLAYGROUND_ROLE_JOURNEYS.developer.toolIds,
  architect: PLAYGROUND_ROLE_JOURNEYS.architect.toolIds,
  researcher: PLAYGROUND_ROLE_JOURNEYS.researcher.toolIds,
  'cert-engineer': PLAYGROUND_ROLE_JOURNEYS['cert-engineer'].toolIds,
  ops: PLAYGROUND_ROLE_JOURNEYS.ops.toolIds,
  curious: PLAYGROUND_ROLE_JOURNEYS.curious.toolIds,
}

/**
 * Role-specific featured pages that are not registry tools. The validation
 * workbench and the conformance runner are sub-tabs of the PKCS#11 HSM
 * playground (Build › Validation, Build › Conformance), so a tool id cannot
 * name them; for a certification and validation engineer they are the core
 * tools, so each gets a card of its own, ahead of the role's tool picks.
 */
export const PERSONA_FEATURED_PAGES: Partial<Record<PersonaId, readonly FeaturePlayground[]>> = {
  'cert-engineer': [
    {
      to: '/playground/hsm?tab=build&dtab=acvp',
      icon: ClipboardCheck,
      title: 'Validation Workbench',
      description:
        'Selected NIST ACVP-Server reference samples, standard known-answer tests and oracle comparisons, replayed against the PKCS#11 engines.',
      tag: 'ACVP samples · evidence only',
      accent: 'primary',
    },
    {
      to: '/playground/hsm?tab=build&dtab=conformance',
      icon: ListChecks,
      title: 'Conformance Runner',
      description:
        'The OASIS-published PKCS#11 v3.2 Profiles test cases and generated probes, each case on a freshly initialised token.',
      tag: 'OASIS · PKCS#11 v3.2',
      accent: 'secondary',
    },
  ],
}

const FEATURED_ACCENTS: readonly FeatureAccent[] = ['secondary', 'success', 'primary', 'warning']

/**
 * The four standalone full playgrounds (Interactive, PKCS#11 HSM, KMIP Control
 * Plane, Developer Sandbox) — excluding registry tools like `hsm-capacity` that
 * also appear in the main tool grid.
 */
export const FULL_PLAYGROUNDS: readonly FeaturePlayground[] = FEATURE_PLAYGROUNDS.filter(
  (f) => f.to !== '/playground/hsm-capacity'
)

/**
 * The four full playgrounds plus the persona's featured tools, as marquee cards.
 * A role with its own featured pages (PERSONA_FEATURED_PAGES) sees those and its
 * tool picks first, with the full playgrounds after them.
 */
export function featurePlaygroundsFor(persona: PersonaId | null): FeaturePlayground[] {
  const base = FULL_PLAYGROUNDS
  const ids = PERSONA_FEATURED_TOOL_IDS[persona ?? 'none']
  const cards = ids.flatMap((id, i) => {
    const t = WORKSHOP_TOOLS.find((x) => x.id === id)
    if (!t) return []
    return [
      {
        to: `/playground/${t.id}`,
        icon: t.icon,
        title: t.name,
        description: t.description,
        tag: t.algorithms.slice(0, 3).join(' · '),
        accent: FEATURED_ACCENTS[i % FEATURED_ACCENTS.length],
      } satisfies FeaturePlayground,
    ]
  })
  // eslint-disable-next-line security/detect-object-injection -- persona is the typed PersonaId union
  const pages = persona ? (PERSONA_FEATURED_PAGES[persona] ?? []) : []
  return pages.length > 0 ? [...pages, ...cards, ...base] : [...base, ...cards]
}

/** Route target for the featured KMIP banner (the crypto-agile KMIP playground). */
export const KMIP_PLAYGROUND_ROUTE = '/playground/cacp'

/**
 * Sandbox container access request — a trackable GitHub issue instead of a personal
 * inbox (playground.md item 6). Referenced by DockerPlaygroundView, PlaygroundWorkshop
 * and SandboxStatusToggle so every "request access" surface points to the same place.
 */
export const SANDBOX_ACCESS_URL =
  'https://github.com/pqctoday-org/pqctoday-hub/issues/new?template=sandbox_access.yml'
