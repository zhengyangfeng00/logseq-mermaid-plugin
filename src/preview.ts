import { getSvgSize, namespaceSvgIds } from './utils'

const MIN_SCALE = 0.05
const MAX_SCALE = 40
const STEP = 1.25
const PADDING = 32

let closeCurrent: (() => void) | undefined

export const closePreview = () => closeCurrent?.()

/**
 * Opens a full-screen overlay in the host document with the diagram.
 * Wheel zooms around the cursor, dragging pans, Esc closes.
 */
export const openPreview = (doc: Document, source: SVGSVGElement) => {
  closeCurrent?.()

  const { width, height } = getSvgSize(source)
  const overlay = doc.createElement('div')
  overlay.className = 'mermaid-plugin__preview'
  overlay.innerHTML = `
<div class="mermaid-plugin__preview-stage"></div>
<div class="mermaid-plugin__preview-controls">
  <span class="mermaid-plugin__preview-zoom"></span>
  <button data-action="out" title="Zoom out">&minus;</button>
  <button data-action="in" title="Zoom in">+</button>
  <button data-action="fit" title="Fit to screen">Fit</button>
  <button data-action="reset" title="Actual size">1:1</button>
  <button data-action="close" title="Close (Esc)">&times;</button>
</div>`
  // Host-document nodes fail `instanceof` checks against this frame's classes.
  const stage = overlay.querySelector<HTMLElement>(
    '.mermaid-plugin__preview-stage',
  )
  const zoomLabel = overlay.querySelector('.mermaid-plugin__preview-zoom')
  if (!stage || !zoomLabel) return

  const svg = source.cloneNode(true) as SVGSVGElement
  svg.setAttribute('width', `${width}`)
  svg.setAttribute('height', `${height}`)
  svg.style.maxWidth = 'none'
  // Keep the clone's ids distinct from the inline diagram's.
  namespaceSvgIds(svg, 'mermaid-preview')
  stage.appendChild(svg)

  let scale = 1
  let x = 0
  let y = 0

  const apply = () => {
    stage.style.transform = `translate(${x}px, ${y}px) scale(${scale})`
    zoomLabel.textContent = `${Math.round(scale * 100)}%`
  }

  const center = (nextScale: number) => {
    scale = Math.min(Math.max(nextScale, MIN_SCALE), MAX_SCALE)
    x = (overlay.clientWidth - width * scale) / 2
    y = (overlay.clientHeight - height * scale) / 2
    apply()
  }

  const fit = () =>
    center(
      Math.min(
        (overlay.clientWidth - PADDING * 2) / width,
        (overlay.clientHeight - PADDING * 2) / height,
      ),
    )

  // Keep the point under (px, py) fixed while zooming.
  const zoomAt = (factor: number, px: number, py: number) => {
    const next = Math.min(Math.max(scale * factor, MIN_SCALE), MAX_SCALE)
    x = px - ((px - x) * next) / scale
    y = py - ((py - y) * next) / scale
    scale = next
    apply()
  }

  const zoomAtCenter = (factor: number) =>
    zoomAt(factor, overlay.clientWidth / 2, overlay.clientHeight / 2)

  const actions: Record<string, () => void> = {
    in: () => zoomAtCenter(STEP),
    out: () => zoomAtCenter(1 / STEP),
    fit,
    reset: () => center(1),
    close: () => close(),
  }

  const onClick = (e: MouseEvent) => {
    const button = (e.target as Element).closest('button')
    const action = button?.dataset.action
    if (action) actions[action]?.()
  }

  const onWheel = (e: WheelEvent) => {
    e.preventDefault()
    // Pinch gestures report ctrlKey with small deltas.
    const factor = Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.002))
    zoomAt(factor, e.clientX, e.clientY)
  }

  let drag: { id: number; x: number; y: number } | undefined
  const onPointerDown = (e: PointerEvent) => {
    if ((e.target as Element).closest('.mermaid-plugin__preview-controls'))
      return
    drag = { id: e.pointerId, x: e.clientX - x, y: e.clientY - y }
    overlay.setPointerCapture(e.pointerId)
    overlay.classList.add('is-panning')
  }
  const onPointerMove = (e: PointerEvent) => {
    if (drag?.id !== e.pointerId) return
    x = e.clientX - drag.x
    y = e.clientY - drag.y
    apply()
  }
  const onPointerUp = (e: PointerEvent) => {
    if (drag?.id !== e.pointerId) return
    drag = undefined
    overlay.classList.remove('is-panning')
  }

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== 'Escape') return
    // Keep Logseq from also handling Esc (e.g. clearing the selection).
    e.stopPropagation()
    e.preventDefault()
    close()
  }

  const close = () => {
    doc.removeEventListener('keydown', onKeyDown, true)
    overlay.remove()
    closeCurrent = undefined
  }

  overlay.addEventListener('click', onClick)
  overlay.addEventListener('wheel', onWheel, { passive: false })
  overlay.addEventListener('pointerdown', onPointerDown)
  overlay.addEventListener('pointermove', onPointerMove)
  overlay.addEventListener('pointerup', onPointerUp)
  overlay.addEventListener('pointercancel', onPointerUp)
  doc.addEventListener('keydown', onKeyDown, true)

  doc.body.appendChild(overlay)
  closeCurrent = close
  fit()
}
