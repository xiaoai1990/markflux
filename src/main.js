import './styles/tokens.css'
import './styles/base.css'
import './styles/app.css'

import { createPrivacyGuard } from './modules/privacyGuard.js'
import { createUploader } from './modules/uploader.js'
import { createWatermarkState } from './modules/watermark.js'
import { createI18n } from './i18n.js'
import { mountIntro, mountRail } from './ui/intro.js'
import { mountPreview } from './ui/preview.js'
import { mountControlPanel } from './ui/controlPanel.js'

const wm = createWatermarkState()
const privacy = createPrivacyGuard()
const i18n = createI18n('zh')

/** @type {ReturnType<typeof mountPreview> | null} */
let previewApi = null
let introApi = null
let railApi = null

const uploader = createUploader({
  privacy,
  onImage: ({ img, file }) => {
    previewApi?.setPayload({ img, file })
  },
})

const panelApi = mountControlPanel(document.getElementById('panel-root'), {
  wm,
  getPayload: () => previewApi?.getPayload() ?? null,
  redrawPreview: () => previewApi?.redraw(),
  t: i18n.t,
})

previewApi = mountPreview(document.getElementById('preview-root'), {
  getParams: () => wm.get(),
  onMeta: () => {},
  tryLoadFile: (file) => uploader.loadFile(file),
  onPayloadChange: () => panelApi.refreshDownloadState(),
  t: i18n.t,
})

wm.subscribe(() => {
  previewApi?.redraw()
})

introApi = mountIntro(document.getElementById('intro-root'), {
  t: i18n.t,
  getLang: i18n.getLang,
  onToggleLang: () => i18n.setLang(i18n.getLang() === 'zh' ? 'en' : 'zh'),
})
railApi = mountRail(document.getElementById('rail-root'))

function applyMetaByLanguage() {
  document.documentElement.lang = i18n.getLang() === 'zh' ? 'zh-CN' : 'en'
  document.title = i18n.t('title')
  const desc = document.querySelector('meta[name="description"]')
  const keywords = document.querySelector('meta[name="keywords"]')
  if (desc) desc.setAttribute('content', i18n.t('description'))
  if (keywords) keywords.setAttribute('content', i18n.t('keywords'))
}

i18n.subscribe(() => {
  introApi?.setLanguage()
  railApi?.setLanguage(i18n.t)
  previewApi?.setLanguage()
  panelApi?.setLanguage()
  applyMetaByLanguage()
})

introApi?.setLanguage()
railApi?.setLanguage(i18n.t)
previewApi?.setLanguage()
panelApi?.setLanguage()
applyMetaByLanguage()

/* Decorative HUD — 非真实内存读数 */
const hud = document.createElement('div')
hud.className = 'hud'
hud.setAttribute('aria-hidden', 'true')
document.body.appendChild(hud)

let frames = 0
let last = performance.now()
function hudTick(t) {
  frames += 1
  const dt = t - last
  if (dt >= 650) {
    const hz = (frames / dt) * 1000
    hud.textContent = `DISPLAY·${hz.toFixed(0)}Hz · DECORATIVE`
    frames = 0
    last = t
  }
  requestAnimationFrame(hudTick)
}
requestAnimationFrame(hudTick)
