import { AnimatePresence, motion } from 'framer-motion'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useEffect, useMemo, useRef, useState } from 'react'
import { config } from '../config'
import Flower from '../components/Flower'
import { live } from '../sky'
import { Words, birthdayLabel, reducedMotion } from '../util'

const flowers = [
  [2, 8, 110, 'var(--blush)'], [11, 0, 74, 'var(--lavender)'], [20, 3, 52, 'var(--champagne)'], [29, -3, 66, 'var(--blush)'],
  [66, -3, 60, 'var(--lavender)'], [74, 4, 50, 'var(--blush)'], [82, -1, 82, 'var(--champagne)'], [91, 7, 112, 'var(--lavender)'],
] as const

/** Samples the letter shape of her initial into stars. */
function useInitialStars(initial: string) {
  return useMemo(() => {
    const size = 120
    const c = document.createElement('canvas')
    c.width = c.height = size
    const g = c.getContext('2d', { willReadFrequently: true })!
    g.font = `italic 112px Georgia, serif`
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillText(initial, size / 2, size / 2 + 6)
    const data = g.getImageData(0, 0, size, size).data
    const filled: [number, number][] = []
    for (let y = 0; y < size; y += 3)
      for (let x = 0; x < size; x += 3) if (data[(y * size + x) * 4 + 3] > 128) filled.push([x, y])
    // Farthest-point sampling spreads the stars evenly along the strokes.
    const picked = filled.slice(0, 1)
    const dist = (a: [number, number], b: [number, number]) => Math.hypot(a[0] - b[0], a[1] - b[1])
    while (picked.length < Math.min(24, filled.length)) {
      let best = filled[0], far = -1
      for (const p of filled) {
        const d = Math.min(...picked.map((q) => dist(p, q)))
        if (d > far) { far = d; best = p }
      }
      picked.push(best)
    }
    const lines = picked.flatMap((a, i) =>
      picked.slice(i + 1).filter((b) => dist(a, b) < far(picked)).map((b) => [a, b] as const),
    )
    function far(all: [number, number][]) {
      const nearest = all.map((a) => Math.min(...all.filter((b) => b !== a).map((b) => dist(a, b))))
      return Math.max(...nearest) * 1.15
    }
    return { picked, lines }
  }, [initial])
}

export default function Finale() {
  const ref = useRef<HTMLElement>(null)
  const [wished, setWished] = useState(false)
  const { picked, lines } = useInitialStars(config.name.charAt(0).toUpperCase())
  const date = birthdayLabel(config.birthday)

  useEffect(() => {
    const trigger = ScrollTrigger.create({
      trigger: ref.current,
      start: 'top 55%',
      end: 'bottom top',
      onToggle: (self) => { live.finale = self.isActive ? 1 : 0 },
    })
    const c = reducedMotion() ? null : gsap.context(() => {
      gsap.fromTo('.bloom', { scale: 0, rotate: -80, opacity: 0 }, {
        scale: 1, rotate: 0, opacity: 1, duration: 2.6, stagger: 0.22, ease: 'power3.out',
        scrollTrigger: { trigger: '.garden', start: 'top 98%' },
      })
      gsap.fromTo('.headline .word', { opacity: 0, yPercent: 40, filter: 'blur(10px)' }, {
        opacity: 1, yPercent: 0, filter: 'blur(0px)', duration: 1.8, stagger: 0.2, ease: 'power2.out',
        scrollTrigger: { trigger: '.headline', start: 'top 80%' },
      })
    }, ref)
    return () => { trigger.kill(); c?.revert(); live.finale = 0 }
  }, [])

  return (
    <section ref={ref} id="birthday" className="finale" data-from="birthday" data-to="birthday">
      <div className="finale-title">
        <p className="kicker">{date ? `${date}, ` : ''}{config.name}</p>
        <h2 className="headline">
          {config.finale.headline.split(' ').map((w, i) => <span key={i}><span className="word">{w}</span>{' '}</span>)}
        </h2>
        <p className="sub">{config.finale.subheading}</p>
      </div>

      <div className="stage">
        <div className="wish-sky">
          <AnimatePresence>
            {wished && (
              <motion.svg viewBox="-4 -4 128 128" className="initial" role="img" aria-label={`A constellation shaped like the letter ${config.name.charAt(0)}`} exit={{ opacity: 0 }}>
                {lines.map(([a, b], i) => (
                  <motion.line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]}
                    initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 0.5 }}
                    transition={{ delay: 1.6 + i * 0.07, duration: 0.8 }} />
                ))}
                {picked.map(([x, y], i) => (
                  <motion.circle key={i} cx={x} cy={y} r={i % 4 ? 1.3 : 2.2}
                    initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.8 + i * 0.09, duration: 0.9 }} />
                ))}
              </motion.svg>
            )}
          </AnimatePresence>
        </div>

        <div className={`cake ${wished ? 'out' : ''}`} aria-hidden="true">
          <div className="candles">
            {[34, 46, 40, 50, 36].map((h, i) => (
              <span key={i} className="candle" style={{ height: h, ['--d' as string]: `${i * 0.28}s` }}><i className="flame" /><i className="smoke" /></span>
            ))}
          </div>
          <div className="tier top" />
          <div className="tier bottom" />
          <div className="plate" />
        </div>

        <div className="wish" aria-live="polite">
          {wished ? (
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 2.4, duration: 1.6 }}>
              <p className="hand wish-message"><Words>{config.finale.wishMessage}</Words></p>
              <button className="btn quiet" onClick={() => setWished(false)}>Light the candles again</button>
            </motion.div>
          ) : (
            <button className="btn" onClick={() => setWished(true)}>Make a wish</button>
          )}
        </div>
      </div>

      <div className="garden" aria-hidden="true">
        {flowers.map(([x, y, s, color], i) => (
          <div key={i} style={{ left: `${x}%`, bottom: y, width: `clamp(${s * 0.55}px, ${s / 11}vw, ${s}px)` }}>
            <Flower className="bloom" color={color} />
          </div>
        ))}
      </div>
    </section>
  )
}
