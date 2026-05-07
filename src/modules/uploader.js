const ACCEPT = /^image\/(jpeg|png|webp)$/i

/**
 * @param {{ privacy: import('./privacyGuard.js').PrivacyGuard, onImage: (payload: { file: File; url: string; img: HTMLImageElement }) => void }} opts
 */
export function createUploader({ privacy, onImage }) {
  /** @type {string | null} */
  let currentUrl = null

  function clearCurrent() {
    if (currentUrl) {
      privacy.revoke(currentUrl)
      currentUrl = null
    }
  }

  /**
   * @param {File} file
   */
  function loadFile(file) {
    if (!ACCEPT.test(file.type)) {
      return false
    }
    clearCurrent()
    const url = URL.createObjectURL(file)
    privacy.register(url)
    currentUrl = url
    const img = new Image()
    img.decoding = 'async'
    img.onload = () => {
      onImage({ file, url, img })
    }
    img.onerror = () => {
      privacy.revoke(url)
      currentUrl = null
    }
    img.src = url
    return true
  }

  /**
   * @param {FileList | File[] | null} list
   */
  function tryLoadList(list) {
    if (!list || !list.length) return false
    const file = list[0]
    return loadFile(file)
  }

  return {
    loadFile,
    tryLoadList,
    clearCurrent,
    get currentUrl() {
      return currentUrl
    },
  }
}
