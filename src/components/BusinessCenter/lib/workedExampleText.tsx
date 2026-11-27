// SPDX-License-Identifier: AGPL-3.0-only
import { hasWorkedExampleTokens, useResolvedWorkedExample } from '@/data/workedExamples'

function ResolvedExample({ text }: { text: string }) {
  return <>{useResolvedWorkedExample(text)}</>
}

/** The worked example as the page shows it: tokens filled from the live data (and no data read when there are none). */
export function WorkedExampleText({ text }: { text: string }) {
  return hasWorkedExampleTokens(text) ? <ResolvedExample text={text} /> : <>{text}</>
}
