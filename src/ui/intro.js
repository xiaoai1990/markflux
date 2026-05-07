/**
 * @param {HTMLElement} root
 * @param {{
 *  t: (key: import('../i18n.js').I18nKey) => string
 *  getLang: () => 'zh'|'en'
 *  onToggleLang: () => void
 * }} api
 */
export function mountIntro(root, api) {
  root.innerHTML = `
    <div class="intro stagger-1">
      <div>
        <h1 class="intro__title" id="brand-title"></h1>
        <p class="intro__subtitle" id="brand-subtitle"></p>
      </div>
      <button type="button" class="lang-switch" id="lang-switch"></button>
    </div>
  `

  const title = /** @type {HTMLElement} */ (root.querySelector('#brand-title'))
  const subtitle = /** @type {HTMLElement} */ (root.querySelector('#brand-subtitle'))
  const langBtn = /** @type {HTMLButtonElement} */ (root.querySelector('#lang-switch'))

  function setLanguage() {
    title.textContent = api.t('brandName')
    subtitle.textContent = api.t('introSubtitle')
    langBtn.textContent = api.t('langToggle')
    langBtn.setAttribute('aria-label', api.getLang() === 'zh' ? '切换到英文' : 'Switch to Chinese')
  }

  langBtn.addEventListener('click', api.onToggleLang)
  setLanguage()
  return { setLanguage }
}

/**
 * @param {HTMLElement} rail
 */
export function mountRail(rail) {
  rail.innerHTML = `
    <div class="rail__mark" aria-hidden="true">MF</div>
    <p class="rail__vert" id="rail-text">MARK · FLUX</p>
  `

  const railText = /** @type {HTMLElement} */ (rail.querySelector('#rail-text'))
  return {
    /** @param {(key: import('../i18n.js').I18nKey) => string} t */
    setLanguage(t) {
      railText.textContent = t('railText')
    },
  }
}
