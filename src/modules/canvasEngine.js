/**
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} width
 * @param {number} height
 * @param {import('./watermark.js').WatermarkParams} params
 */
function drawWatermarkLayer(ctx, width, height, params) {
  const { text, color, opacity, fontSize, angle, density, fontFamily } = params

  ctx.save()
  ctx.globalAlpha = opacity
  ctx.fillStyle = color
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = `600 ${fontSize}px ${fontFamily}`

  if (density <= 0.001) {
    ctx.translate(width / 2, height / 2)
    ctx.rotate((angle * Math.PI) / 180)
    ctx.fillText(text, 0, 0)
    ctx.restore()
    return
  }

  const base = Math.min(width, height)
  const step = Math.max(32, base * (1.4 - density))

  for (let y = -height; y < height * 2; y += step) {
    for (let x = -width; x < width * 2; x += step) {
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate((angle * Math.PI) / 180)
      ctx.fillText(text, 0, 0)
      ctx.restore()
    }
  }

  ctx.restore()
}

/**
 * @param {CanvasImageSource} image
 * @param {number} naturalW
 * @param {number} naturalH
 * @param {number} destW
 * @param {number} destH
 * @param {import('./watermark.js').WatermarkParams} params
 */
export function renderWatermarked(image, naturalW, naturalH, destW, destH, params) {
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(destW))
  canvas.height = Math.max(1, Math.round(destH))
  const ctx = canvas.getContext('2d')
  if (!ctx) return canvas

  const scale = destW / naturalW
  const scaledFont = Math.max(8, params.fontSize * scale)

  ctx.drawImage(image, 0, 0, canvas.width, canvas.height)
  drawWatermarkLayer(ctx, canvas.width, canvas.height, {
    ...params,
    fontSize: scaledFont,
  })

  return canvas
}

/**
 * Fit dimensions so longest side <= maxSide, preserve aspect.
 * @param {number} w
 * @param {number} h
 * @param {number} maxSide
 */
export function fitPreviewSize(w, h, maxSide = 1200) {
  const m = Math.max(w, h)
  if (m <= maxSide) {
    return { width: w, height: h, scale: 1 }
  }
  const scale = maxSide / m
  return {
    width: Math.round(w * scale),
    height: Math.round(h * scale),
    scale,
  }
}
