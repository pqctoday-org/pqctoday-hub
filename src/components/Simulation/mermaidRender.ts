// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Mermaid loading + rasterisation helpers shared by MermaidDiagram (inline
 * SVG preview) and any caller that needs a PNG (e.g. embedding a live diagram
 * in a jsPDF export, which has no native SVG support). Split out of
 * MermaidDiagram.tsx so that file can stay component-only for Fast Refresh.
 */

let mermaidPromise: Promise<typeof import('mermaid').default> | null = null

/** Lazily import + initialise mermaid once, cached for the module's lifetime. */
export async function getMermaid() {
  if (!mermaidPromise) {
    mermaidPromise = import('mermaid').then((m) => {
      m.default.initialize({
        startOnLoad: false,
        suppressErrorRendering: true,
        theme: 'neutral',
        // 'strict' sanitises labels (via DOMPurify) rather than trusting
        // them — some callers (e.g. CryptoArchitectureDiagram) build labels
        // from user-typed component names, so this is real defense, not a
        // formality.
        // Note: Do NOT set `htmlLabels: false` in Mermaid 11.17+ — Mermaid 11's
        // flowchart-v2 renderer computes `translate(undefined, NaN)` on labeled
        // edges and subgraph titles when `htmlLabels: false` is enabled.
        securityLevel: 'strict',
      })
      return m.default
    })
  }
  return mermaidPromise
}

/** Extract the diagram's logical size from its rendered SVG — prefer the
 *  `viewBox` (mermaid always sets one) over `width`/`height`, which are often
 *  `"100%"` and unusable for sizing. Falls back to a reasonable default so a
 *  malformed SVG still produces *something* rather than throwing. */
function svgLogicalSize(svg: string): { width: number; height: number } {
  const viewBox = svg.match(/viewBox="[\d.-]+\s+[\d.-]+\s+([\d.]+)\s+([\d.]+)"/)
  if (viewBox) return { width: parseFloat(viewBox[1]), height: parseFloat(viewBox[2]) }
  // No viewBox — fall back to explicit width/height attributes, ignoring
  // whatever unit suffix follows the number (px, %, ...).
  const w = svg.match(/\swidth="(\d+\.?\d*)/)
  const h = svg.match(/\sheight="(\d+\.?\d*)/)
  return { width: w ? parseFloat(w[1]) : 800, height: h ? parseFloat(h[1]) : 400 }
}

/**
 * Render Mermaid source to a PNG data URL, for embedding in a PDF (jsPDF has
 * no native SVG support). Reuses the same lazily-loaded `mermaid` module as
 * the live preview, so this costs nothing extra once a preview has been shown
 * once on the page.
 *
 * `width`/`height` in the result are the diagram's logical (viewBox) size in
 * CSS pixels — use these for page-fit layout math. The PNG itself is
 * rasterised at `scale`x that size for print sharpness.
 */
export async function renderMermaidToPngDataUrl(
  source: string,
  { scale = 2, background = 'white' }: { scale?: number; background?: string } = {}
): Promise<{ dataUrl: string; width: number; height: number }> {
  const mermaid = await getMermaid()
  const { svg } = await mermaid.render(
    `mmd-export-${Math.random().toString(36).slice(2, 9)}`,
    source
  )
  const { width, height } = svgLogicalSize(svg)

  const svgDataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image()
    el.crossOrigin = 'anonymous'
    el.onload = () => resolve(el)
    el.onerror = () => reject(new Error('Failed to load diagram SVG for PNG export'))
    el.src = svgDataUrl
  })
  const canvas = document.createElement('canvas')
  canvas.width = width * scale
  canvas.height = height * scale
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas 2D context unavailable')
  ctx.fillStyle = background
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
  return { dataUrl: canvas.toDataURL('image/png'), width, height }
}
