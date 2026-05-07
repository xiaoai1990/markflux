/**
 * Tracks blob: URLs so they are revoked on teardown / navigation.
 * No network calls — local-only pipeline.
 */
export function createPrivacyGuard() {
  /** @type {Set<string>} */
  const urls = new Set()

  function revokeAll() {
    urls.forEach((u) => {
      try {
        URL.revokeObjectURL(u)
      } catch {
        /* ignore */
      }
    })
    urls.clear()
  }

  /** @param {string} url */
  function register(url) {
    urls.add(url)
  }

  /** @param {string} url */
  function revoke(url) {
    if (!urls.has(url)) return
    urls.delete(url)
    try {
      URL.revokeObjectURL(url)
    } catch {
      /* ignore */
    }
  }

  window.addEventListener('beforeunload', revokeAll)

  return { register, revoke, revokeAll }
}

/** @typedef {ReturnType<typeof createPrivacyGuard>} PrivacyGuard */
