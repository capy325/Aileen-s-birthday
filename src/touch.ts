import { gsap } from 'gsap'

/** Fine-pointer extras: light slides across glass, and main buttons lean toward the cursor. */
export function attachPointerCraft() {
  if (!window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return () => {}
  let pulled: HTMLElement | null = null
  const release = () => {
    if (pulled) gsap.to(pulled, { x: 0, y: 0, duration: 0.9, ease: 'elastic.out(1, 0.5)' })
    pulled = null
  }
  const move = (e: PointerEvent) => {
    const target = e.target as Element
    const glass = target.closest<HTMLElement>('.glass, .thing, .paper')
    if (glass) {
      const r = glass.getBoundingClientRect()
      glass.style.setProperty('--gx', `${e.clientX - r.left}px`)
      glass.style.setProperty('--gy', `${e.clientY - r.top}px`)
    }
    const btn = target.closest<HTMLElement>('.btn')
    if (btn !== pulled) release()
    if (!btn) return
    pulled = btn
    const r = btn.getBoundingClientRect()
    gsap.to(btn, { x: (e.clientX - r.left - r.width / 2) * 0.18, y: (e.clientY - r.top - r.height / 2) * 0.3, duration: 0.4 })
  }
  window.addEventListener('pointermove', move, { passive: true })
  return () => { window.removeEventListener('pointermove', move); release() }
}
