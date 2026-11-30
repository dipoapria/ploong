/*
 * Getar ringan.
 * - Android & browser lain: navigator.vibrate.
 * - iPhone (iOS 18+): Safari tidak punya vibrate API, tapi mengetuk <input type="checkbox" switch>
 *   memicu haptic bawaan. Di iOS 17 fungsi ini diam saja tanpa error.
 */
let enabled = true
let label: HTMLLabelElement | null = null

export const setHapticEnabled = (on: boolean) => {
  enabled = on
}

function iosTick() {
  if (!label) {
    label = document.createElement('label')
    label.setAttribute('aria-hidden', 'true')
    label.style.display = 'none'
    const input = document.createElement('input')
    input.type = 'checkbox'
    input.setAttribute('switch', '')
    label.appendChild(input)
    document.body.appendChild(label)
  }
  label.click()
}

export function haptic(kind: 'light' | 'medium' | 'heavy' = 'light') {
  if (!enabled) return
  try {
    if (typeof navigator.vibrate === 'function') {
      navigator.vibrate(kind === 'light' ? 8 : kind === 'medium' ? 16 : [20, 40, 20])
      return
    }
    iosTick()
    if (kind === 'heavy') setTimeout(iosTick, 90)
  } catch {
    /* abaikan */
  }
}
