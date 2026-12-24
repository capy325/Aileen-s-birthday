import { AnimatePresence, MotionConfig } from 'framer-motion'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { Volume2, VolumeX } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { setSound } from './audio'
import Gate from './components/Gate'
import SkyScene from './components/SkyScene'
import Afternoon from './chapters/Afternoon'
import BlueHour from './chapters/BlueHour'
import Finale from './chapters/Finale'
import Letter from './chapters/Letter'
import Midnight from './chapters/Midnight'
import Morning from './chapters/Morning'
import Reasons from './chapters/Reasons'
import Sunset from './chapters/Sunset'
import { attachPointerCraft } from './touch'
import { reducedMotion } from './util'

gsap.registerPlugin(ScrollTrigger)

const nav = [
  ['morning', 'Morning'], ['afternoon', 'Afternoon'], ['sunset', 'Sunset'], ['blue-hour', 'Blue hour'],
  ['reasons', 'Reasons'], ['midnight', 'Midnight'], ['letter', 'Letter'], ['birthday', 'Birthday'],
]

export default function App() {
  const [entered, setEntered] = useState(false)
  const [sound, setSoundState] = useState(false)
  const [current, setCurrent] = useState('morning')
  const lenis = useRef<Lenis | null>(null)
  const main = useRef<HTMLElement>(null)

  const toggle = (next: boolean) => {
    setSoundState(next)
    setSound(next).catch(() => setSoundState(false))
  }

  const goTo = (target: HTMLElement) => {
    if (lenis.current) lenis.current.scrollTo(target, { duration: 2, offset: target.tagName === 'SECTION' ? 0 : -90 })
    else target.scrollIntoView()
  }

  useEffect(attachPointerCraft, [])

  useEffect(() => {
    history.scrollRestoration = 'manual'
    window.scrollTo(0, 0)
    let tick: ((t: number) => void) | undefined
    if (!reducedMotion()) {
      const l = new Lenis({ lerp: 0.09 })
      lenis.current = l
      l.on('scroll', ScrollTrigger.update)
      tick = (t) => l.raf(t * 1000)
      gsap.ticker.add(tick)
      gsap.ticker.lagSmoothing(0)
    }
    const lock = (e: Event) => {
      const locked = (e as CustomEvent<boolean>).detail
      document.documentElement.classList.toggle('locked', locked)
      if (locked) lenis.current?.stop()
      else lenis.current?.start()
    }
    const scrollTo = (e: Event) => goTo((e as CustomEvent<HTMLElement>).detail)
    window.addEventListener('scroll-lock', lock)
    window.addEventListener('scroll-to', scrollTo)

    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setCurrent(e.target.id)),
      { rootMargin: '-50% 0px -50% 0px' },
    )
    main.current!.querySelectorAll('section').forEach((s) => io.observe(s))

    return () => {
      io.disconnect()
      window.removeEventListener('scroll-lock', lock)
      window.removeEventListener('scroll-to', scrollTo)
      if (tick) gsap.ticker.remove(tick)
      lenis.current?.destroy()
      lenis.current = null
    }
  }, [])

  useEffect(() => {
    window.dispatchEvent(new CustomEvent('scroll-lock', { detail: !entered }))
    if (entered) main.current?.focus({ preventScroll: true })
  }, [entered])

  return (
    <MotionConfig reducedMotion="user">
      <SkyScene entered={entered} />
      <AnimatePresence>
        {!entered && (
          <Gate onEnter={(withSound) => { if (withSound) toggle(true); setEntered(true) }} />
        )}
      </AnimatePresence>

      <button className="icon-btn sound" aria-pressed={sound} aria-label={sound ? 'Turn sound off' : 'Turn sound on'} onClick={() => toggle(!sound)}>
        {sound ? <Volume2 size={18} strokeWidth={1.4} /> : <VolumeX size={18} strokeWidth={1.4} />}
      </button>

      {entered && (
        <nav className="rail" aria-label="Chapters">
          {nav.map(([id, label]) => (
            <a key={id} href={`#${id}`} aria-current={current === id ? 'true' : undefined}
              onClick={(e) => { e.preventDefault(); goTo(document.getElementById(id)!) }}>
              <span>{label}</span>
            </a>
          ))}
        </nav>
      )}

      <main ref={main} tabIndex={-1} inert={!entered} className={entered ? 'entered' : ''}>
        <Morning />
        <Afternoon />
        <Sunset />
        <BlueHour />
        <Reasons />
        <Midnight />
        <Letter />
        <Finale />
      </main>
    </MotionConfig>
  )
}
