// SPDX-License-Identifier: AGPL-3.0-only
import { Fragment, useState, type ReactNode } from 'react'
import { useToolStart } from '../lib/toolSeedContext'
import { PreFilledBanner } from './PreFilledBanner'

/** Keep fictional product selections in their own worksheet instance. */
export function ToolSampleSession({ children }: { children: (sample: boolean) => ReactNode }) {
  const [sample, setSample] = useState(false)
  useToolStart({ loadSample: sample ? undefined : () => setSample(true) })
  return (
    <>
      {sample && <PreFilledBanner summary="Sample data" onClear={() => setSample(false)} />}
      <Fragment key={sample ? 'sample' : 'own'}>{children(sample)}</Fragment>
    </>
  )
}
