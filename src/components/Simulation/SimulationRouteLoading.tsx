// SPDX-License-Identifier: AGPL-3.0-only
import { BlockFrame, BlockSkeleton } from '@/components/grammar/BlockFrame'
import { ErrorBoundary } from '@/components/ErrorBoundary'
import { SimulationStartBar } from './SimulationStartBar'
import { PageHeader } from '@/components/grammar/parts'

export function SimulationRouteLoading() {
  return (
    <>
      <SimulationStartBar />
      <main className="space-y-4 p-4">
        <PageHeader eyebrow="Simulation" title="Mission Control" titleClassName="page-title" />
        <BlockFrame
          title="Decide"
          status="loading"
          skeleton={<BlockSkeleton rows={1} height={128} />}
        />
        <BlockFrame title="Phase journey" status="loading" skeleton={<BlockSkeleton rows={1} />} />
      </main>
    </>
  )
}

// Preserve the Hub's offline, stale-build and retry handling while keeping the
// full-screen route's exit available when the console cannot mount.
export class SimulationRouteBoundary extends ErrorBoundary {
  public render() {
    const content = super.render()
    if (!this.state.hasError) return content
    return (
      <>
        <SimulationStartBar />
        <main>{content}</main>
      </>
    )
  }
}
