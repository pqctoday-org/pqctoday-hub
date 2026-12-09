// SPDX-License-Identifier: AGPL-3.0-only
// World: a local prototype of the 3D Industry Landscape, hosted inside the Hub
// shell. It shows only the inner view of the current World Descent preview
// (its own header, title and step list are hidden); the Hub-native version is
// built from the world data sources described in the plan.
import { useCallback, useEffect } from 'react'

const PREVIEW_SRC = '/navigate-3d/preview/world-descent/PQCToday-World-Descent.html'

// Same-origin preview: hide its outer chrome so only the inner scene remains.
const INNER_ONLY_CSS = `
  header.masthead, header.scene-heading, nav.scene-slider { display: none !important; }
  html, body, main { margin: 0 !important; padding: 0 !important; height: 100% !important; }
  article#scene { margin: 0 !important; padding: 0 !important; height: 100% !important;
    border: 0 !important; box-shadow: none !important; background: transparent !important; }
  div.layout, div.scene-main { margin: 0 !important; padding: 0 !important; height: 100% !important;
    display: block !important; }
  div.scene-stage { margin: 0 !important; width: 100% !important; height: 100% !important; }
`

export function WorldView() {
  useEffect(() => {
    document.title = 'World | PQC Today'
  }, [])

  const onLoad = useCallback((event: React.SyntheticEvent<HTMLIFrameElement>) => {
    const doc = event.currentTarget.contentDocument
    if (!doc || doc.getElementById('hub-inner-only')) return
    const style = doc.createElement('style')
    style.id = 'hub-inner-only'
    style.textContent = INNER_ONLY_CSS
    doc.head.appendChild(style)
  }, [])

  return (
    <div className="flex h-[calc(100dvh-4rem)] w-full flex-col">
      <iframe
        src={PREVIEW_SRC}
        title="World: discover the cryptography that protects our world"
        className="h-full w-full flex-1 border-0"
        allow="fullscreen"
        onLoad={onLoad}
      />
    </div>
  )
}
