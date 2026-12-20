// SPDX-License-Identifier: AGPL-3.0-only
import React, { Suspense } from 'react'
import type { SshPreset } from '@/components/Playground/hsm/ssh/cnsaProfile'

// Lazy-loaded for the same reason as the VPN lesson's simulator: the Playground panel brings the
// WASM engines, which must stay out of the lesson's static chunk.
const SshSimulationPanel = React.lazy(() =>
  import('@/components/Playground/hsm/SshSimulationPanel').then((m) => ({
    default: m.SshSimulationPanel,
  }))
)
const PlaygroundProvider = React.lazy(() =>
  import('@/components/Playground/PlaygroundProvider').then((m) => ({
    default: m.PlaygroundProvider,
  }))
)

interface OpenSshHandshakeSimulatorProps {
  initialPreset?: SshPreset
}

export const OpenSshHandshakeSimulator: React.FC<OpenSshHandshakeSimulatorProps> = ({
  initialPreset,
}) => (
  <Suspense fallback={<div className="text-muted-foreground text-sm p-4">Loading simulator…</div>}>
    <PlaygroundProvider>
      <SshSimulationPanel initialPreset={initialPreset} />
    </PlaygroundProvider>
  </Suspense>
)
