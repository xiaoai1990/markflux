import { buildExportFilename, exportWatermarked, triggerDownload } from '../modules/exporter.js'

/**
 * @param {HTMLElement} root
 * @param {{
 *   wm: import('../modules/watermark.js').WatermarkState
 *   getPayload: () => { file: File; img: HTMLImageElement } | null
 *   redrawPreview: () => void
 *   t: (key: import('../i18n.js').I18nKey) => string
 * }} ctx
 */
export function mountControlPanel(root, ctx) {
  root.innerHTML = `
    <div class="panel stagger-3">
      <div>
        <h2 class="panel__section-title" id="sec-watermark"></h2>
        <div class="field">
          <label class="field__label" id="label-text" for="wm-text"></label>
          <input type="text" id="wm-text" maxlength="64" autocomplete="off" />
        </div>
        <div class="field">
          <span class="field__label" id="label-color"></span>
          <div class="field-row">
            <input type="color" id="wm-color" aria-label="" />
            <input type="text" id="wm-color-hex" maxlength="7" aria-label="" style="flex:1" />
          </div>
        </div>
      </div>

      <div>
        <h2 class="panel__section-title" id="sec-geometry"></h2>
        <div class="field">
          <div class="field__label">
            <label id="label-opacity" for="wm-opacity"></label>
            <span class="field__value" id="val-opacity"></span>
          </div>
          <input type="range" id="wm-opacity" min="0" max="100" step="1" aria-valuemin="0" aria-valuemax="100" />
        </div>
        <div class="field">
          <div class="field__label">
            <label id="label-size" for="wm-size"></label>
            <span class="field__value" id="val-size"></span>
          </div>
          <input type="range" id="wm-size" min="12" max="120" step="1" />
        </div>
        <div class="field">
          <div class="field__label">
            <label id="label-angle" for="wm-angle"></label>
            <span class="field__value" id="val-angle"></span>
          </div>
          <input type="range" id="wm-angle" min="-180" max="180" step="1" />
        </div>
        <div class="field">
          <div class="field__label">
            <label id="label-density" for="wm-density"></label>
            <span class="field__value" id="val-density"></span>
          </div>
          <input type="range" id="wm-density" min="0" max="100" step="1" />
        </div>
      </div>

      <div>
        <h2 class="panel__section-title" id="sec-export"></h2>
        <div class="field">
          <label class="field__label" id="label-format" for="exp-format"></label>
          <select id="exp-format">
            <option value="png">PNG</option>
            <option value="jpg">JPG</option>
            <option value="webp">WebP</option>
          </select>
        </div>
        <div class="field" id="quality-wrap">
          <div class="field__label">
            <label id="label-quality" for="exp-quality"></label>
            <span class="field__value" id="val-quality"></span>
          </div>
          <input type="range" id="exp-quality" min="60" max="100" step="1" />
        </div>
        <button type="button" class="btn-primary" id="btn-download"></button>
      </div>

      <p class="panel__link">
        <span id="contact-prefix"></span>
        <a href="mailto:chavezhayott@gmail.com">chavezhayott@gmail.com</a>
      </p>
    </div>
  `

  const $ = /** @param {string} id */ (id) => /** @type {HTMLElement} */ (root.querySelector(`#${id}`))

  const text = /** @type {HTMLInputElement} */ ($('wm-text'))
  const color = /** @type {HTMLInputElement} */ ($('wm-color'))
  const colorHex = /** @type {HTMLInputElement} */ ($('wm-color-hex'))
  const opacity = /** @type {HTMLInputElement} */ ($('wm-opacity'))
  const size = /** @type {HTMLInputElement} */ ($('wm-size'))
  const angle = /** @type {HTMLInputElement} */ ($('wm-angle'))
  const density = /** @type {HTMLInputElement} */ ($('wm-density'))
  const format = /** @type {HTMLSelectElement} */ ($('exp-format'))
  const quality = /** @type {HTMLInputElement} */ ($('exp-quality'))
  const qualityWrap = /** @type {HTMLElement} */ ($('quality-wrap'))
  const btn = /** @type {HTMLButtonElement} */ ($('btn-download'))
  const secWatermark = /** @type {HTMLElement} */ ($('sec-watermark'))
  const secGeometry = /** @type {HTMLElement} */ ($('sec-geometry'))
  const secExport = /** @type {HTMLElement} */ ($('sec-export'))
  const labelText = /** @type {HTMLElement} */ ($('label-text'))
  const labelColor = /** @type {HTMLElement} */ ($('label-color'))
  const labelOpacity = /** @type {HTMLElement} */ ($('label-opacity'))
  const labelSize = /** @type {HTMLElement} */ ($('label-size'))
  const labelAngle = /** @type {HTMLElement} */ ($('label-angle'))
  const labelDensity = /** @type {HTMLElement} */ ($('label-density'))
  const labelFormat = /** @type {HTMLElement} */ ($('label-format'))
  const labelQuality = /** @type {HTMLElement} */ ($('label-quality'))
  const contactPrefix = /** @type {HTMLElement} */ ($('contact-prefix'))
  const valOpacity = /** @type {HTMLElement} */ ($('val-opacity'))
  const valSize = /** @type {HTMLElement} */ ($('val-size'))
  const valAngle = /** @type {HTMLElement} */ ($('val-angle'))
  const valDensity = /** @type {HTMLElement} */ ($('val-density'))
  const valQuality = /** @type {HTMLElement} */ ($('val-quality'))

  function padPct(n) {
    return `${String(Math.min(100, Math.max(0, Math.round(n)))).padStart(3, '0')}%`
  }

  function padDeg(n) {
    const v = Math.round(n)
    const s = `${v >= 0 ? '+' : ''}${v}°`
    return s.padStart(5, ' ')
  }

  function padDensity(n) {
    return `${String(Math.min(100, Math.max(0, Math.round(n * 100)))).padStart(3, '0')}%`
  }

  /**
   * @param {HTMLInputElement} el
   * @param {string} valuetext
   */
  function syncRangeAria(el, valuetext) {
    el.setAttribute('aria-valuenow', el.value)
    el.setAttribute('aria-valuemin', el.min)
    el.setAttribute('aria-valuemax', el.max)
    el.setAttribute('aria-valuetext', valuetext)
  }

  function syncFromState() {
    const s = ctx.wm.get()
    text.value = s.text
    color.value = normalizeHex(s.color)
    colorHex.value = normalizeHex(s.color).toUpperCase()
    opacity.value = String(Math.round(s.opacity * 100))
    size.value = String(Math.round(s.fontSize))
    angle.value = String(Math.round(s.angle))
    density.value = String(Math.round(s.density * 100))
    quality.value = '92'

    valOpacity.textContent = padPct(Number(opacity.value))
    valSize.textContent = `${String(size.value).padStart(3, '0')}px`
    valAngle.textContent = padDeg(Number(angle.value))
    valDensity.textContent = padDensity(Number(density.value) / 100)
    valQuality.textContent = padPct(Number(quality.value))

    syncRangeAria(opacity, valOpacity.textContent)
    syncRangeAria(size, valSize.textContent)
    syncRangeAria(angle, valAngle.textContent.trim())
    syncRangeAria(density, valDensity.textContent)
    syncRangeAria(quality, valQuality.textContent)

    updateQualityVisibility()
  }

  function normalizeHex(c) {
    if (!/^#?[0-9a-fA-F]{6}$/.test(c)) return '#d1d1d1'
    return c.startsWith('#') ? c : `#${c}`
  }

  function updateQualityVisibility() {
    const f = format.value
    const show = f === 'jpg' || f === 'webp'
    qualityWrap.style.display = show ? '' : 'none'
  }

  function setLanguage() {
    secWatermark.textContent = ctx.t('secWatermark')
    secGeometry.textContent = ctx.t('secGeometry')
    secExport.textContent = ctx.t('secExport')
    labelText.textContent = ctx.t('textLabel')
    labelColor.textContent = ctx.t('colorLabel')
    color.setAttribute('aria-label', ctx.t('colorAria'))
    colorHex.setAttribute('aria-label', ctx.t('colorHexAria'))
    labelOpacity.textContent = ctx.t('opacityLabel')
    labelSize.textContent = ctx.t('sizeLabel')
    labelAngle.textContent = ctx.t('angleLabel')
    labelDensity.textContent = ctx.t('densityLabel')
    labelFormat.textContent = ctx.t('formatLabel')
    labelQuality.textContent = ctx.t('qualityLabel')
    contactPrefix.textContent = ctx.t('contactPrefix')
    btn.textContent = ctx.t('downloadReady')
  }

  function pushPartial(/** @type {Record<string, unknown>} */ partial) {
    ctx.wm.set(partial)
    ctx.redrawPreview()
  }

  text.addEventListener('input', () => {
    pushPartial({ text: text.value || ' ' })
  })

  color.addEventListener('input', () => {
    colorHex.value = color.value.toUpperCase()
    pushPartial({ color: color.value })
  })

  colorHex.addEventListener('change', () => {
    let v = colorHex.value.trim()
    if (!v.startsWith('#')) v = `#${v}`
    if (/^#[0-9a-fA-F]{6}$/.test(v)) {
      color.value = v
      pushPartial({ color: v })
    }
  })

  opacity.addEventListener('input', () => {
    valOpacity.textContent = padPct(Number(opacity.value))
    syncRangeAria(opacity, valOpacity.textContent)
    pushPartial({ opacity: Number(opacity.value) / 100 })
  })

  size.addEventListener('input', () => {
    valSize.textContent = `${String(size.value).padStart(3, '0')}px`
    syncRangeAria(size, valSize.textContent)
    pushPartial({ fontSize: Number(size.value) })
  })

  angle.addEventListener('input', () => {
    valAngle.textContent = padDeg(Number(angle.value))
    syncRangeAria(angle, valAngle.textContent.trim())
    pushPartial({ angle: Number(angle.value) })
  })

  density.addEventListener('input', () => {
    valDensity.textContent = padDensity(Number(density.value) / 100)
    syncRangeAria(density, valDensity.textContent)
    pushPartial({ density: Number(density.value) / 100 })
  })

  format.addEventListener('change', () => {
    updateQualityVisibility()
  })

  quality.addEventListener('input', () => {
    valQuality.textContent = padPct(Number(quality.value))
    syncRangeAria(quality, valQuality.textContent)
  })

  btn.addEventListener('click', async () => {
    const payload = ctx.getPayload()
    if (!payload) return

    btn.disabled = true
    btn.classList.add('btn-primary--busy')
    const orig = ctx.t('downloadReady')
    btn.textContent = ctx.t('downloadBusy')

    const params = ctx.wm.get()
    const fmt = /** @type {'jpg' | 'png' | 'webp'} */ (format.value)
    const q = Number(quality.value) / 100

    try {
      const { blob, ext } = await exportWatermarked({
        image: payload.img,
        naturalW: payload.img.naturalWidth,
        naturalH: payload.img.naturalHeight,
        params,
        format: fmt,
        quality: q,
      })
      if (blob) {
        const name = buildExportFilename(payload.file, ext)
        triggerDownload(blob, name)
      } else {
        window.alert(ctx.t('exportFail'))
      }
    } finally {
      btn.textContent = orig
      btn.classList.remove('btn-primary--busy')
      refreshDownloadState()
    }
  })

  syncFromState()
  setLanguage()

  function refreshDownloadState() {
    btn.disabled = !ctx.getPayload()
  }

  refreshDownloadState()

  return { refreshDownloadState, setLanguage }
}
