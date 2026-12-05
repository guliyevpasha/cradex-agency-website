/**
 * One shared scroll/resize listener that writes scroll progress into CSS
 * variables on registered elements, so the 3D scenes are pure CSS and React
 * never re-renders while scrolling.
 *
 *  scene:  --in  0 → 1 while the element enters from the bottom
 *          --out 0 → 1 while its bottom leaves through the top
 *  story:  --p   0 → 1 across a tall pinned block (top hits 0 → bottom hits the viewport bottom)
 * @author Paşa Quliyev — Cradex Agency
 */
type Kind = 'scene' | 'story'

type Item = { kind: Kind; onProgress?: (p: number) => void }
const items = new Map<HTMLElement, Item>()
let raf = 0

const clamp = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v)

function frame() {
  raf = 0
  const vh = window.innerHeight
  items.forEach(({ kind, onProgress }, el) => {
    const r = el.getBoundingClientRect()
    if (kind === 'story') {
      const span = r.height - vh
      const p = span > 0 ? clamp(-r.top / span) : 1
      el.style.setProperty('--p', p.toFixed(4))
      // four chapters, each with its own 0 → 1 (--s0 … --s3)
      for (let k = 0; k < 4; k++) el.style.setProperty(`--s${k}`, clamp(p * 4 - k).toFixed(4))
      el.dataset.stage = String(Math.min(3, Math.floor(p * 4)))
      onProgress?.(p)
      return
    }
    // skip work for scenes far away from the screen
    if (r.bottom < -vh || r.top > vh * 2) return
    const enter = clamp((vh - r.top) / (vh * 0.75))
    const leave = clamp(1 - r.bottom / (vh * 0.55))
    el.style.setProperty('--in', enter.toFixed(4))
    el.style.setProperty('--out', leave.toFixed(4))
    // a settled scene drops its transform, so fixed/sticky children behave normally
    el.toggleAttribute('data-settled', enter === 1 && leave === 0)
  })
}

const schedule = () => {
  if (!raf) raf = requestAnimationFrame(frame)
}

export function track(el: HTMLElement, kind: Kind, onProgress?: (p: number) => void) {
  if (items.size === 0) {
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
  }
  items.set(el, { kind, onProgress })
  schedule()
  return () => {
    items.delete(el)
    if (items.size === 0) {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      cancelAnimationFrame(raf)
      raf = 0
    }
  }
}
