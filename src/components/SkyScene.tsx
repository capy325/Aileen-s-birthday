import { useGSAP } from '@gsap/react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useEffect, useRef } from 'react'
import { live, mix, skies, type Sky, type SkyName } from '../sky'
import { reducedMotion } from '../util'

/**
 * The single continuous backdrop. One GSAP timeline, scrubbed by the whole page,
 * carries the sky through every chapter: each <section data-from data-to> holds a
 * time of day, and the gaps between sections are the transitions.
 */
export default function SkyScene({ entered }: { entered: boolean }) {
  const root = useRef<HTMLDivElement>(null)
  const stars = useRef<HTMLDivElement>(null)
  const dawn = useRef({ t: 0 })
  const state = useRef<Sky>({ ...skies.night })
  const paint = useRef(() => {})

  useGSAP(() => {
    const el = root.current!
    let tl: gsap.core.Timeline | undefined
    let height = 0

    paint.current = () => {
      const k = mix(skies.night, state.current, dawn.current.t)
      const set = (n: string, v: string | number) => el.style.setProperty(n, String(v))
      set('--top', k.top); set('--mid', k.mid); set('--low', k.low)
      set('--sun', k.sun); set('--sun-y', k.sunY); set('--sun-o', k.sunO)
      set('--moon-y', k.moonY); set('--moon-o', k.moonO); set('--moon-glow', k.moonGlow)
      set('--cloud', k.cloud); set('--cloud-o', k.cloudO)
      set('--hill-far', k.hillFar); set('--hill-near', k.hillNear)
      set('--p', reducedMotion() ? 0 : tl?.scrollTrigger?.progress ?? 0)
      live.stars = k.stars
      live.motes = k.motes
    }

    const build = () => {
      height = document.body.scrollHeight
      tl?.scrollTrigger?.kill()
      tl?.kill()
      const vh = window.innerHeight
      const max = Math.max(1, document.documentElement.scrollHeight - vh)
      const marks: { y: number; sky: Sky }[] = []
      document.querySelectorAll<HTMLElement>('[data-from]').forEach((sec) => {
        const top = sec.getBoundingClientRect().top + window.scrollY
        const end = Math.min(max, Math.max(top + 1, top + sec.offsetHeight - vh * 0.8))
        marks.push(
          { y: Math.min(top, max), sky: skies[sec.dataset.from as SkyName] },
          { y: end, sky: skies[sec.dataset.to as SkyName] },
        )
      })
      if (!marks.length) return
      state.current = { ...marks[0].sky }
      tl = gsap.timeline({
        defaults: { ease: 'sine.inOut', immediateRender: false },
        onUpdate: () => paint.current(),
        scrollTrigger: { start: 0, end: max, scrub: reducedMotion() ? true : 0.6 },
      })
      marks.slice(1).forEach((mark, i) => {
        const from = marks[i]
        tl!.fromTo(state.current, { ...from.sky }, { ...mark.sky, duration: Math.max(1, mark.y - from.y) }, from.y)
      })
      paint.current()
    }

    build()
    // Rebuild only when the page's height really changes (cards opening, rotation).
    let timer = 0
    const ro = new ResizeObserver(() => {
      window.clearTimeout(timer)
      timer = window.setTimeout(() => {
        if (Math.abs(document.body.scrollHeight - height) < 2) return
        ScrollTrigger.refresh()
        build()
      }, 250)
    })
    ro.observe(document.body)
    return () => { window.clearTimeout(timer); ro.disconnect() }
  }, [])

  // Three.js is loaded after the first paint so the opening appears at once.
  useEffect(() => {
    let dispose: (() => void) | undefined
    let gone = false
    import('./Celestial').then((m) => {
      if (!gone) dispose = m.createCelestial(stars.current!, reducedMotion())
    })
    return () => { gone = true; dispose?.() }
  }, [])

  // After entering, night brightens slowly into dawn.
  useGSAP(() => {
    if (!entered) return
    gsap.to(dawn.current, {
      t: 1,
      duration: reducedMotion() ? 0.01 : 4.5,
      ease: 'power1.inOut',
      onUpdate: () => paint.current(),
    })
  }, [entered])

  useEffect(() => {
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || reducedMotion()) return
      root.current!.style.setProperty('--mx', `${e.clientX}px`)
      root.current!.style.setProperty('--my', `${e.clientY}px`)
    }
    window.addEventListener('pointermove', onPointer, { passive: true })
    return () => window.removeEventListener('pointermove', onPointer)
  }, [])

  return (
    <div ref={root} className="sky" aria-hidden="true">
      <div className="sun" />
      <div className="moon"><i /><i /><i /></div>
      <div ref={stars} className="celestial" />
      <div className="clouds clouds-a"><b /><b /><b /></div>
      <div className="clouds clouds-b"><b /><b /></div>
      <svg className="hills hills-far" viewBox="0 0 1440 240" preserveAspectRatio="none">
        <path d="M0 160C180 90 330 120 480 150C660 188 820 60 1010 80C1180 98 1300 150 1440 110V240H0Z" />
      </svg>
      <svg className="hills hills-near" viewBox="0 0 1440 240" preserveAspectRatio="none">
        <path d="M0 190C220 140 380 215 620 190C860 165 960 120 1180 160C1300 182 1380 176 1440 168V240H0Z" />
      </svg>
      <div className="cursor-light" />
      <div className="grain" />
    </div>
  )
}
