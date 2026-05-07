/**
 * @typedef {object} WatermarkParams
 * @property {string} text
 * @property {string} color
 * @property {number} opacity
 * @property {number} fontSize
 * @property {number} angle
 * @property {number} density
 * @property {string} fontFamily
 */

const defaultParams = () => ({
  text: '水印网站',
  color: '#D1D1D1',
  opacity: 0.35,
  fontSize: 32,
  angle: -30,
  density: 0.5,
  fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, monospace',
})

export function createWatermarkState() {
  /** @type {WatermarkParams} */
  let state = defaultParams()
  /** @type {Set<(s: WatermarkParams) => void>} */
  const listeners = new Set()

  return {
    /** @returns {WatermarkParams} */
    get() {
      return { ...state }
    },
    /** @param {Partial<WatermarkParams>} partial */
    set(partial) {
      state = { ...state, ...partial }
      const snap = { ...state }
      listeners.forEach((fn) => fn(snap))
    },
    reset() {
      state = defaultParams()
      const snap = { ...state }
      listeners.forEach((fn) => fn(snap))
    },
    /** @param {(s: WatermarkParams) => void} fn */
    subscribe(fn) {
      listeners.add(fn)
      return () => listeners.delete(fn)
    },
  }
}

/** @typedef {ReturnType<typeof createWatermarkState>} WatermarkState */

