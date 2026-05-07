const messages = {
  zh: {
    brandName: 'MarkFlux',
    introSubtitle: '本地图片水印 · 浏览器内即时渲染，刷新即销毁。',
    langToggle: 'EN',
    railText: 'MARK · FLUX',
    dropzoneAria: '将图片拖放到此处或使用下方按钮',
    previewAria: '水印预览',
    pickerLabel: '选择图片',
    hintTitle: '拖放 / 点击 / 粘贴',
    hintDesc: '支持 JPG · PNG · WebP · 全局粘贴（输入框内除外）',
    secWatermark: 'Watermark',
    secGeometry: 'Geometry',
    secExport: 'Export',
    textLabel: '文字',
    colorLabel: '颜色',
    colorAria: '水印颜色',
    colorHexAria: '颜色十六进制',
    opacityLabel: '透明度',
    sizeLabel: '字号',
    angleLabel: '角度',
    densityLabel: '覆盖密度',
    formatLabel: '导出格式',
    qualityLabel: '压缩质量',
    contactPrefix: '联系我们：',
    downloadReady: 'READY — 下载',
    downloadBusy: 'ENCODING… [||||······]',
    exportFail: '导出失败：浏览器无法生成文件（常见原因：图片过大或内存不足）。请尝试缩小图片或换用其它格式。',
    title: 'MarkFlux 免费图片水印工具 | 本地处理不上传',
    description:
      'MarkFlux 免费图片加水印工具：浏览器本地处理，不上传服务器。支持文字水印、透明度、颜色、覆盖密度，导出 JPG / PNG / WebP。',
    keywords: 'MarkFlux,免费水印,免费图片水印,本地处理,隐私水印,PNG,JPG,WebP,在线水印工具',
  },
  en: {
    brandName: 'MarkFlux',
    introSubtitle: 'Local watermarking in browser. Instant render, cleared after refresh.',
    langToggle: '中',
    railText: 'MARK · FLUX',
    dropzoneAria: 'Drop image here or use picker',
    previewAria: 'Watermark preview',
    pickerLabel: 'Choose image',
    hintTitle: 'Drag / Click / Paste',
    hintDesc: 'Supports JPG · PNG · WebP · Global paste (except input fields)',
    secWatermark: 'Watermark',
    secGeometry: 'Geometry',
    secExport: 'Export',
    textLabel: 'Text',
    colorLabel: 'Color',
    colorAria: 'Watermark color',
    colorHexAria: 'Color hex',
    opacityLabel: 'Opacity',
    sizeLabel: 'Font size',
    angleLabel: 'Angle',
    densityLabel: 'Coverage',
    formatLabel: 'Output format',
    qualityLabel: 'Quality',
    contactPrefix: 'Contact:',
    downloadReady: 'READY — Download',
    downloadBusy: 'ENCODING… [||||······]',
    exportFail:
      'Export failed: browser could not generate the file. Try a smaller image or another format.',
    title: 'MarkFlux Free Image Watermark Tool | Local & Private',
    description:
      'MarkFlux is a free image watermark tool. Everything runs locally in your browser with no upload. Add text watermark, opacity, color and coverage, then export JPG / PNG / WebP.',
    keywords:
      'MarkFlux,free watermark,image watermark,local processing,privacy,PNG,JPG,WebP,online watermark tool',
  },
}

/** @typedef {keyof typeof messages.zh} I18nKey */

export function createI18n(defaultLang = 'zh') {
  let lang = defaultLang
  /** @type {Set<(lang: 'zh'|'en') => void>} */
  const listeners = new Set()

  return {
    /** @returns {'zh'|'en'} */
    getLang() {
      return lang
    },
    /** @param {'zh'|'en'} next */
    setLang(next) {
      if (next === lang) return
      lang = next
      listeners.forEach((fn) => fn(lang))
    },
    /** @param {keyof typeof messages.zh} key */
    t(key) {
      return messages[lang][key]
    },
    subscribe(fn) {
      listeners.add(fn)
      return () => listeners.delete(fn)
    },
  }
}
