// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The one notice line in the header of a lesson that lists vendor products (UX grammar handoff v2.1,
 * sections 2.5 and 6.1 point 8). It replaces the `VendorCoverageNotice` box that 24 lessons drew
 * inside their text. The grammar's `NoticeLine` says "About this content: educational — not <what
 * it could be mistaken for>. More ›"; the words below are the ones the old box already used ("not an
 * exhaustive list" of the products shown), and "More ›" opens the same Migrate page the old box did.
 */
import type { DomainId } from '@/data/migrationAssets'
import { migrateDomainForLayer, migrateDomainHref } from '@/utils/migrateLinks'

/** What the products shown could be mistaken for, in the words the old box used. */
export const VENDOR_NOTICE_NOT_A = 'an exhaustive list of products'

interface VendorLayer {
  /** The Migrate catalog layer of the lesson's products. */
  layer: string
  /** The Migrate workbench domain to open, when it is not the layer's own. */
  domain?: DomainId
}

/** The 24 lessons that list vendor products, with the layer and domain the old box pointed at. */
export const MODULE_VENDOR_NOTICE: Readonly<Record<string, VendorLayer>> = {
  '5g-security': { layer: 'Network' },
  'aerospace-pqc': { layer: 'Hardware' },
  'automotive-pqc': { layer: 'AppServers', domain: 'network' },
  'code-signing': { layer: 'Libraries', domain: 'codesign' },
  'confidential-computing': { layer: 'Hardware', domain: 'hardware' },
  'crypto-dev-apis': { layer: 'Libraries' },
  'database-encryption-pqc': { layer: 'Database' },
  'dnssec-pqc': { layer: 'Network' },
  'emv-payment-pqc': { layer: 'AppServers' },
  'healthcare-pqc': { layer: 'AppServers' },
  'hsm-pqc': { layer: 'Hardware', domain: 'hsm' },
  'iam-pqc': { layer: 'Security Stack', domain: 'identity' },
  'iot-pqc': { layer: 'Hardware', domain: 'hardware' },
  'kms-pqc': { layer: 'Security Stack', domain: 'kms' },
  'network-security-pqc': { layer: 'Network' },
  'os-pqc': { layer: 'OS' },
  'ot-pqc': { layer: 'AppServers' },
  'platform-eng-pqc': { layer: 'Libraries' },
  qkd: { layer: 'Hardware', domain: 'foundations' },
  'secrets-management-pqc': { layer: 'Security Stack', domain: 'kms' },
  'secure-boot-pqc': { layer: 'Hardware', domain: 'codesign' },
  'ssh-pqc': { layer: 'Network', domain: 'vpn' },
  'tls-basics': { layer: 'Network', domain: 'tls' },
  'vpn-pqc': { layer: 'Network', domain: 'vpn' },
  'web-gateway-pqc': { layer: 'Network', domain: 'tls' },
}

export interface ModuleNotice {
  notA: string
  /** Where "More ›" goes: the Migrate catalog. */
  moreHref: string
}

/** The header notice of a lesson, or undefined when the lesson lists no vendor products. */
export function moduleNoticeFor(moduleId: string): ModuleNotice | undefined {
  // eslint-disable-next-line security/detect-object-injection -- keys are lesson ids
  const v = MODULE_VENDOR_NOTICE[moduleId]
  if (!v) return undefined
  return {
    notA: VENDOR_NOTICE_NOT_A,
    moreHref: migrateDomainHref(v.domain ?? migrateDomainForLayer(v.layer)),
  }
}
