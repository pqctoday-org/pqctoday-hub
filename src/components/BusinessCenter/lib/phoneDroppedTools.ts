// SPDX-License-Identifier: AGPL-3.0-only

/**
 * Business tools whose own screen does not fit a phone: the catalogue lists them with their
 * answer and no way to open them there. The live topology diagram of the Crypto Architecture
 * Diagram tool and its dense entry table need a wider screen (audit of 24 Aug 2026).
 */
export const PHONE_DROPPED_BUSINESS_TOOL_IDS: ReadonlySet<string> = new Set([
  'crypto-architecture-diagram',
])
