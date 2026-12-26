// SPDX-License-Identifier: AGPL-3.0-only
/**
 * What the Playground tool frame needs to know about each of the 61 `/playground/*` routes
 * (UX grammar v2.1, sections 7.1 and 7.2): which archetype it uses, the one "How it runs" word
 * it carries, and, for a sandbox scenario, the in-browser tool that teaches the same thing.
 *
 * Facts only. Nothing here is shown as text: the labels come from the chip registry and the
 * verb dictionary, and the names and briefs come from the tool registry.
 */
import type { ChipWord, PlaygroundArchetype } from '@/components/grammar'

export type HowItRunsWord = ChipWord<'howItRuns'>

export interface PlaygroundToolMeta {
  archetype: PlaygroundArchetype
  howItRuns: HowItRunsWord
}

/** The 61 routes under `/playground/`, keyed by the path segment after it. */
export const PLAYGROUND_ROUTE_META: Record<string, PlaygroundToolMeta> = {
  // Full playgrounds (five, with OpenSSL Studio) and the Docker overview
  interactive: { archetype: 'fullPlayground', howItRuns: 'Real cryptography' },
  hsm: { archetype: 'fullPlayground', howItRuns: 'Real cryptography' },
  cacp: { archetype: 'fullPlayground', howItRuns: 'Real cryptography' },
  'tpm-playground': { archetype: 'fullPlayground', howItRuns: 'Real cryptography' },
  'openssl-studio': { archetype: 'fullPlayground', howItRuns: 'Real cryptography' },
  docker: { archetype: 'sandboxScenario', howItRuns: 'Sandbox only' },
  // Crypto labs (11)
  'cloud-kms-key-exchange': { archetype: 'cryptoLab', howItRuns: 'Real cryptography' },
  'token-migration': { archetype: 'cryptoLab', howItRuns: 'Real cryptography' },
  'slh-dsa': { archetype: 'cryptoLab', howItRuns: 'Real cryptography' },
  'lms-hss': { archetype: 'cryptoLab', howItRuns: 'Real cryptography' },
  'hybrid-sigs': { archetype: 'cryptoLab', howItRuns: 'Real cryptography' },
  'kdf-derivation': { archetype: 'cryptoLab', howItRuns: 'Real cryptography' },
  'tee-channel': { archetype: 'cryptoLab', howItRuns: 'Protocol model' },
  'mls-group-messaging': { archetype: 'cryptoLab', howItRuns: 'Protocol model' },
  'hybrid-certs': { archetype: 'cryptoLab', howItRuns: 'Real cryptography' },
  'api-security-jwt': { archetype: 'cryptoLab', howItRuns: 'Real cryptography' },
  'email-signing': { archetype: 'cryptoLab', howItRuns: 'Real cryptography' },
  // Guided flows (13)
  'envelope-encrypt': { archetype: 'guidedFlow', howItRuns: 'Real cryptography' },
  'hybrid-encrypt': { archetype: 'guidedFlow', howItRuns: 'Real cryptography' },
  'firmware-signing': { archetype: 'guidedFlow', howItRuns: 'Real cryptography' },
  'suci-flow': { archetype: 'guidedFlow', howItRuns: 'Protocol model' },
  'drbg-demo': { archetype: 'guidedFlow', howItRuns: 'Real cryptography' },
  'source-combining': { archetype: 'guidedFlow', howItRuns: 'Real cryptography' },
  'pki-workshop': { archetype: 'guidedFlow', howItRuns: 'Real cryptography' },
  'merkle-proof': { archetype: 'guidedFlow', howItRuns: 'Real cryptography' },
  'digital-id': { archetype: 'guidedFlow', howItRuns: 'Protocol model' },
  'bitcoin-flow': { archetype: 'guidedFlow', howItRuns: 'Real cryptography' },
  'hd-wallet': { archetype: 'guidedFlow', howItRuns: 'Real cryptography' },
  'solana-flow': { archetype: 'guidedFlow', howItRuns: 'Real cryptography' },
  'pki-enrollment': { archetype: 'guidedFlow', howItRuns: 'Protocol model' },
  // Protocol simulators (3)
  'tls-simulator': { archetype: 'protocolSimulator', howItRuns: 'Protocol model' },
  'vpn-sim': { archetype: 'protocolSimulator', howItRuns: 'Protocol model' },
  'pqc-ssh-sim': { archetype: 'protocolSimulator', howItRuns: 'Protocol model' },
  // Randomness analysers (3)
  'rng-demo': { archetype: 'randomnessAnalyser', howItRuns: 'Simulation' },
  'qrng-demo': { archetype: 'randomnessAnalyser', howItRuns: 'Simulation' },
  'entropy-test': { archetype: 'randomnessAnalyser', howItRuns: 'Real cryptography' },
  // Calculators (2)
  'hsm-capacity': { archetype: 'calculator', howItRuns: 'Calculator' },
  'cert-capacity': { archetype: 'calculator', howItRuns: 'Calculator' },
}

/** The sandbox scenario routes (`sbx-*`, 23 of them) all share one archetype and one word. */
export const SANDBOX_ROUTE_META: PlaygroundToolMeta = {
  archetype: 'sandboxScenario',
  howItRuns: 'Sandbox only',
}

/**
 * The in-browser tool that teaches the same thing as a sandbox scenario, where an honest browser
 * counterpart exists, so the scenario page can offer "Try it in the browser". Scenarios with no
 * direct browser equivalent (e.g. CycloneDX/OPA CBOM, Sigstore cosign, OpenPGP Sequoia, Windows
 * Authenticode) are intentionally omitted rather than mapped to an unrelated tool.
 */
export const SANDBOX_COUNTERPART: Record<string, string> = {
  'sbx-tls': 'tls-simulator',
  'sbx-ssh': 'pqc-ssh-sim',
  'sbx-vpn': 'vpn-sim',
  'sbx-pki': 'pki-workshop',
  'sbx-cert-validation': 'pki-workshop',
  'sbx-cloud-kms': 'cloud-kms-key-exchange',
  'sbx-smime': 'email-signing',
  'sbx-hybrid-certs': 'hybrid-certs',
  'sbx-tpm-pqc-migration': 'tpm-playground',
  'sbx-pqctoday-kmip': 'cacp',
  'sbx-sops': 'hybrid-encrypt',
  'sbx-browser-tls': 'tls-simulator',
  'sbx-migration-impact': 'tls-simulator',
  'sbx-ab-handshake-bench': 'tls-simulator',
  'sbx-hsm-perf-bench': 'hsm',
  'sbx-api-security-jwt': 'api-security-jwt',
  'sbx-database-postgres': 'tls-simulator',
  'sbx-firmware-hss': 'lms-hss',
  'sbx-iot-mqtt': 'tls-simulator',
}

/** The registry knows the KMIP control plane as `cacp-kmip`; its route is `cacp`. */
export function routeKeyOfTool(toolId: string): string {
  return toolId === 'cacp-kmip' ? 'cacp' : toolId
}

/** The frame facts of one route, or null for a route the frame does not know. */
export function playgroundToolMeta(routeKey: string): PlaygroundToolMeta | null {
  const key = routeKeyOfTool(routeKey)
  if (key.startsWith('sbx-')) return SANDBOX_ROUTE_META
  // eslint-disable-next-line security/detect-object-injection -- key comes from the route table
  return PLAYGROUND_ROUTE_META[key] ?? null
}

/** The in-browser tool route key for a sandbox scenario route key, if it has one. */
export function sandboxCounterpart(routeKey: string): string | null {
  // eslint-disable-next-line security/detect-object-injection -- key comes from the route table
  return SANDBOX_COUNTERPART[routeKey] ?? null
}
