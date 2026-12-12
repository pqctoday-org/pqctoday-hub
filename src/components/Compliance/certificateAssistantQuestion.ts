// SPDX-License-Identifier: AGPL-3.0-only
import type { ComplianceRecord } from './types'

/**
 * The certificate's "Ask Assistant" question, in the Assistant's question formats. A certificate the knowledge model holds is
 * asked by its name ("ACVP #A4270"), which opens its card; any other is asked about its vendor ("Who is <vendor>?"), the
 * record the Hub holds for it, or by its name when it has no vendor. Measured on 11 Dec 2026 over every certificate: the
 * name named the certificate for all 311 the model holds; the former question named none of them.
 */
export function certificateAssistantQuestion(
  record: Pick<ComplianceRecord, 'type' | 'id' | 'vendor'>,
  heldByModel: boolean
): string {
  const name = `${record.type} #${record.id}`
  const vendor = record.vendor?.trim()
  return heldByModel || !vendor ? name : `Who is ${vendor}?`
}
