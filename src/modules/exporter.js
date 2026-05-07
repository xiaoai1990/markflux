import { renderWatermarked } from './canvasEngine.js'

/** @typedef {'image/jpeg' | 'image/png' | 'image/webp'} ExportMime */

/**
 * @param {HTMLCanvasElement} canvas
 * @param {ExportMime} mime
 * @param {number} quality 0..1 for jpeg/webp
 * @returns {Promise<Blob | null>}
 */
export function canvasToBlob(canvas, mime, quality) {
  return new Promise((resolve) => {
    canvas.toBlob((b) => resolve(b), mime, quality)
  })
}

/**
 * @param {Blob} blob
 * @param {string} filename
 */
export function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.rel = 'noopener'
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 250)
}

/**
 * @param {string} name
 * @param {string} ext
 */
function stampFilename(name, ext) {
  const base = name.replace(/\.[^.]+$/, '')
  const ts = Date.now()
  return `watermarked_${base}_${ts}.${ext}`
}

/**
 * @param {{ image: CanvasImageSource; naturalW: number; naturalH: number; params: import('./watermark.js').WatermarkParams; format: 'jpg' | 'png' | 'webp'; quality: number }} opts
 */
export async function exportWatermarked(opts) {
  const { image, naturalW, naturalH, params, format, quality } = opts

  let workCanvas = renderWatermarked(image, naturalW, naturalH, naturalW, naturalH, params)

  /** @type {ExportMime} */
  let mime = 'image/png'
  let ext = 'png'
  let q = undefined

  if (format === 'jpg') {
    mime = 'image/jpeg'
    ext = 'jpg'
    q = quality
    const j = document.createElement('canvas')
    j.width = workCanvas.width
    j.height = workCanvas.height
    const jctx = j.getContext('2d')
    if (jctx) {
      jctx.fillStyle = '#000000'
      jctx.fillRect(0, 0, j.width, j.height)
      jctx.drawImage(workCanvas, 0, 0)
      workCanvas = j
    }
  } else if (format === 'webp') {
    mime = 'image/webp'
    ext = 'webp'
    q = quality
  } else {
    mime = 'image/png'
    ext = 'png'
    q = undefined
  }

  const blob = await canvasToBlob(workCanvas, mime, q ?? 0.92)
  return { blob, ext, mime }
}

/**
 * @param {File} originalFile
 * @param {string} ext
 */
export function buildExportFilename(originalFile, ext) {
  return stampFilename(originalFile.name || 'image', ext)
}
