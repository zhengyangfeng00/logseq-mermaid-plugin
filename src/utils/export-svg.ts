// Browsers refuse canvases much larger than these limits.
const MAX_CANVAS_SIDE = 16384
const MAX_CANVAS_PIXELS = 64_000_000

/**
 * Intrinsic size of a Mermaid SVG. Mermaid sets `width="100%"`, so the
 * viewBox is the only reliable source of the diagram's real size.
 */
export const getSvgSize = (svg: SVGSVGElement) => {
  const { width, height } = svg.viewBox.baseVal
  if (width > 0 && height > 0) return { width, height }
  const rect = svg.getBoundingClientRect()
  return { width: rect.width, height: rect.height }
}

/**
 * Serializes a rendered SVG as a standalone file with an explicit pixel size.
 * `background` is painted so dark-theme diagrams stay readable outside Logseq.
 */
export const exportSvg = (svg: SVGSVGElement, background: string) => {
  const { width, height } = getSvgSize(svg)
  const clone = svg.cloneNode(true) as SVGSVGElement
  clone.setAttribute('width', `${width}`)
  clone.setAttribute('height', `${height}`)
  clone.style.maxWidth = ''
  clone.style.backgroundColor = background
  const xml = new XMLSerializer().serializeToString(clone)
  return { xml, width, height }
}

/** Rasterizes an exported SVG to a PNG blob at `scale` times its size. */
export const rasterizeSvg = async (
  { xml, width, height }: ReturnType<typeof exportSvg>,
  scale: number,
) => {
  if (!(width > 0 && height > 0 && Number.isFinite(width * height)))
    throw new Error('the diagram has no valid size')
  const pngWidth = Math.round(width * scale)
  const pngHeight = Math.round(height * scale)
  if (pngWidth < 1 || pngHeight < 1)
    throw new Error('the PNG would be empty; increase the scale')
  if (
    Math.max(pngWidth, pngHeight) > MAX_CANVAS_SIDE ||
    pngWidth * pngHeight > MAX_CANVAS_PIXELS
  )
    throw new Error(
      `${pngWidth}x${pngHeight} px exceeds the PNG size limit; lower the scale in the renderer macro`,
    )

  const img = new Image()
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(xml)}`
  await img.decode()

  const canvas = document.createElement('canvas')
  canvas.width = pngWidth
  canvas.height = pngHeight
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('canvas is not available')
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height)

  // toBlob throws a SecurityError when the SVG tainted the canvas.
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('empty image'))),
      'image/png',
    ),
  )
}

export const downloadBlob = (blob: Blob, fileName: string) => {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = fileName
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
