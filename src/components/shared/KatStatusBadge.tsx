// SPDX-License-Identifier: AGPL-3.0-only
import { Verdict, type VerdictWord } from '@/components/grammar'
import type { KatStatus } from '@/utils/katRunner'

/**
 * The outcome of a katRunner result, as the grammar's verdict chip. 'skip' (not tested: the
 * engine does not advertise a mechanism the case needs) is a Warning, never shown as, or counted
 * as, a pass.
 */
const WORD: Record<KatStatus, VerdictWord> = {
  pass: 'Pass',
  fail: 'Fail',
  error: 'Fail',
  skip: 'Warning',
}

export const KatStatusBadge = ({ status }: { status: KatStatus }) => (
  <span data-testid="kat-status" data-status={status}>
    <Verdict word={WORD[status]} detail={status === 'skip' ? 'not tested' : undefined} />
  </span>
)
