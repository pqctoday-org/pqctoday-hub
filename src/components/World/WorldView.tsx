// SPDX-License-Identifier: AGPL-3.0-only
// World: a local prototype of the 3D Industry Landscape, hosted inside the Hub
// shell. It shows the current World Descent preview; the Hub-native version is
// built from the world data sources described in the plan.
import { useEffect } from 'react'

const PREVIEW_SRC = '/navigate-3d/preview/world-descent/PQCToday-World-Descent.html'

export function WorldView() {
  useEffect(() => {
    document.title = 'World | PQC Today'
  }, [])
  return (
    <div className="flex h-[calc(100dvh-4rem)] w-full flex-col">
      <iframe
        src={PREVIEW_SRC}
        title="World: discover the cryptography that protects our world"
        className="h-full w-full flex-1 border-0"
        allow="fullscreen"
      />
    </div>
  )
}
