import { useEffect } from 'react'

/**
 * Sets <meta name="theme-color"> (the real phone's browser / system bar colour) from a token, so the bar matches the
 * screen under it: dark on the lock screen and the A1 hero, the warm surface in the app. No hex here: the value is
 * read from the CSS variable at runtime.
 */
export function useThemeColor(token: 'theme-lock' | 'theme-app') {
  useEffect(() => {
    const value = getComputedStyle(document.documentElement).getPropertyValue(`--${token}`).trim()
    if (!value) return
    let meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
    if (!meta) {
      meta = document.createElement('meta')
      meta.name = 'theme-color'
      document.head.appendChild(meta)
    }
    meta.content = value
  }, [token])
}
