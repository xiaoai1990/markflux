import { fitPreviewSize, renderWatermarked } from '../modules/canvasEngine.js'

/**
 * @param {HTMLElement} root
 * @param {{
 *   getParams: () => import('../modules/watermark.js').WatermarkParams
 *   onMeta: (meta: { name: string; w: number; h: number } | null) => void
 *   tryLoadFile: (file: File) => boolean
 *   onPayloadChange?: (hasImage: boolean) => void
 *   t: (key: import('../i18n.js').I18nKey) => string
 * }} api
 */
export function mountPreview(root, api) {
  root.innerHTML = `
    <div class="preview stagger-2">
      <div class="preview__canvas-wrap" id="dropzone" tabindex="0" role="region" aria-label="">
        <canvas id="preview-canvas" aria-label=""></canvas>
        <div class="preview__hint" id="preview-hint">
          <strong id="preview-hint-title"></strong>
          <span id="preview-hint-desc"></span>
        </div>
      </div>
      <div class="preview__meta" id="preview-meta" aria-live="polite"></div>
      <label class="sr-only" id="file-label" for="file-input"></label>
      <input type="file" id="file-input" accept="image/jpeg,image/png,image/webp" hidden />
    </div>
  `

  const dropzone = /** @type {HTMLElement} */ (root.querySelector('#dropzone'))
  const canvas = /** @type {HTMLCanvasElement} */ (root.querySelector('#preview-canvas'))
  const hint = /** @type {HTMLElement} */ (root.querySelector('#preview-hint'))
  const hintTitle = /** @type {HTMLElement} */ (root.querySelector('#preview-hint-title'))
  const hintDesc = /** @type {HTMLElement} */ (root.querySelector('#preview-hint-desc'))
  const fileLabel = /** @type {HTMLElement} */ (root.querySelector('#file-label'))
  const meta = /** @type {HTMLElement} */ (root.querySelector('#preview-meta'))
  const fileInput = /** @type {HTMLInputElement} */ (root.querySelector('#file-input'))

  /** @type {{ file: File; img: HTMLImageElement } | null} */
  let payload = null

  /**
   * 按当前预览容器尺寸进行二次缩放，尽量一屏内完整可见。
   * @param {number} srcW
   * @param {number} srcH
   */
  function fitToViewportBox(srcW, srcH) {
    const rect = dropzone.getBoundingClientRect()
    const boxW = Math.max(220, Math.floor(rect.width - 12))
    const boxH = Math.max(220, Math.floor(rect.height - 12))
    const scale = Math.min(boxW / srcW, boxH / srcH, 1)
    return {
      width: Math.max(1, Math.round(srcW * scale)),
      height: Math.max(1, Math.round(srcH * scale)),
    }
  }

  function setMeta() {
    if (!payload) {
      meta.textContent = ''
      api.onMeta(null)
      return
    }
    const { file, img } = payload
    const line = `${file.name} · ${img.naturalWidth}×${img.naturalHeight}px`
    meta.textContent = line
    api.onMeta({ name: file.name, w: img.naturalWidth, h: img.naturalHeight })
  }

  function redraw() {
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    if (!payload) {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      hint.hidden = false
      dropzone.classList.remove('preview__canvas-wrap--active')
      return
    }

    hint.hidden = true
    dropzone.classList.add('preview__canvas-wrap--active')

    const { img, file } = payload
    const nw = img.naturalWidth
    const nh = img.naturalHeight
    const { width: roughW, height: roughH } = fitPreviewSize(nw, nh)
    const { width, height } = fitToViewportBox(roughW, roughH)
    canvas.width = width
    canvas.height = height

    const temp = renderWatermarked(img, nw, nh, width, height, api.getParams())
    ctx.clearRect(0, 0, width, height)
    ctx.drawImage(temp, 0, 0)
  }

  window.addEventListener('resize', redraw)

  function openPicker() {
    fileInput.click()
  }

  dropzone.addEventListener('click', () => {
    openPicker()
  })

  dropzone.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      openPicker()
    }
  })

  fileInput.addEventListener('change', () => {
    const list = fileInput.files
    if (list && list[0]) api.tryLoadFile(list[0])
    fileInput.value = ''
  })

  ;['dragenter', 'dragover'].forEach((ev) => {
    dropzone.addEventListener(ev, (e) => {
      e.preventDefault()
      e.stopPropagation()
      dropzone.classList.add('preview__canvas-wrap--drag')
    })
  })

  ;['dragleave', 'drop'].forEach((ev) => {
    dropzone.addEventListener(ev, (e) => {
      e.preventDefault()
      e.stopPropagation()
      dropzone.classList.remove('preview__canvas-wrap--drag')
    })
  })

  dropzone.addEventListener('drop', (e) => {
    const dt = e.dataTransfer
    if (dt?.files?.length) {
      api.tryLoadFile(dt.files[0])
    }
  })

  window.addEventListener('paste', (e) => {
    const t = e.target
    if (
      t instanceof HTMLInputElement ||
      t instanceof HTMLTextAreaElement ||
      t instanceof HTMLSelectElement
    ) {
      return
    }
    const items = e.clipboardData?.items
    if (!items) return
    for (const it of items) {
      if (it.kind === 'file') {
        const f = it.getAsFile()
        if (f && api.tryLoadFile(f)) {
          e.preventDefault()
          break
        }
      }
    }
  })

  function setLanguage() {
    dropzone.setAttribute('aria-label', api.t('dropzoneAria'))
    canvas.setAttribute('aria-label', api.t('previewAria'))
    hintTitle.textContent = api.t('hintTitle')
    hintDesc.textContent = api.t('hintDesc')
    fileLabel.textContent = api.t('pickerLabel')
  }

  setLanguage()

  return {
    /** @param {{ file: File; img: HTMLImageElement }} p */
    setPayload(p) {
      payload = p
      setMeta()
      redraw()
      api.onPayloadChange?.(true)
    },
    clear() {
      payload = null
      setMeta()
      redraw()
      api.onPayloadChange?.(false)
    },
    redraw,
    getPayload() {
      return payload
    },
    setLanguage,
  }
}
