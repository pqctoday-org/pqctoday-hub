// SPDX-License-Identifier: AGPL-3.0-only
// World: a local prototype of the 3D Industry Landscape, hosted inside the Hub
// shell. It shows only the inner view of the current World Descent preview
// (its own header and title are hidden; the step list floats over the scene); the Hub-native version is
// built from the world data sources described in the plan.
import { useCallback, useEffect, useRef } from 'react'

const PREVIEW_SRC = '/navigate-3d/preview/world-descent/PQCToday-World-Descent.html'

// Same-origin preview: hide its outer chrome so only the inner scene remains.
const INNER_ONLY_CSS = `
  header.masthead, header.scene-heading { display: none !important; }
  nav.scene-slider { position: fixed !important; left: 16px !important; top: 50% !important;
    transform: translateY(-50%) !important; z-index: 50 !important; margin: 0 !important;
    padding: 10px 12px !important; border-radius: 12px !important;
    background: rgba(255, 255, 255, 0.82) !important; backdrop-filter: blur(6px);
    box-shadow: 0 2px 10px rgba(15, 40, 60, 0.12) !important; }
  html, body, main { margin: 0 !important; padding: 0 !important; height: 100% !important; }
  article#scene { margin: 0 !important; padding: 0 !important; height: 100% !important;
    border: 0 !important; box-shadow: none !important; background: transparent !important; }
  div.layout, div.scene-main { margin: 0 !important; padding: 0 !important; height: 100% !important;
    display: block !important; }
  div.scene-stage { margin: 0 !important; width: 100% !important; height: 100% !important; }
  body[data-hub-panel-open] nav.scene-slider { display: none !important; }
`

// The globe step runs in its own frame inside the preview, so its Layers and
// Map records panels cannot be stacked above the slider: hide the slider while
// either panel is open.
const OPEN_PANEL_SELECTOR =
  '#toggle-layers[aria-expanded="true"], #toggle-records[aria-expanded="true"]'

function syncSliderWithGlobePanels(doc: Document) {
  const globe = doc.querySelector<HTMLIFrameElement>('#poster-stage iframe')
  let open = false
  try {
    open = !!globe?.contentDocument?.querySelector(OPEN_PANEL_SELECTOR)
  } catch {
    open = false
  }
  doc.body.toggleAttribute('data-hub-panel-open', open)
}

export function WorldView() {
  useEffect(() => {
    document.title = 'World | PQC Today'
  }, [])

  const panelTimer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearInterval(panelTimer.current), [])

  const onLoad = useCallback((event: React.SyntheticEvent<HTMLIFrameElement>) => {
    const doc = event.currentTarget.contentDocument
    if (!doc) return
    if (!doc.getElementById('hub-inner-only')) {
      const style = doc.createElement('style')
      style.id = 'hub-inner-only'
      style.textContent = INNER_ONLY_CSS
      doc.head.appendChild(style)
    }
    window.clearInterval(panelTimer.current)
    panelTimer.current = window.setInterval(() => syncSliderWithGlobePanels(doc), 250)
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
