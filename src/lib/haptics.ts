/** Android-এ হালকা কম্পন (iOS Safari সাপোর্ট করে না, তাই নিঃশব্দে বাদ যায়) */
function buzz(pattern: number | number[]) {
  try {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) navigator.vibrate(pattern)
  } catch { /* ignore */ }
}

export const tick = () => buzz(4)
export const tap = () => buzz(8)
export const success = () => buzz([12, 50, 18])

/** যেকোনো বোতাম বা লিংকে ট্যাপ করলে হালকা কম্পন */
export function installTapHaptics() {
  document.addEventListener(
    'click',
    (e) => {
      const el = (e.target as Element | null)?.closest('button, a[href]')
      if (el && !(el as HTMLButtonElement).disabled) tap()
    },
    { capture: true, passive: true },
  )
}
