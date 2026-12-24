import { gsap } from 'gsap'
import { useEffect, useRef } from 'react'
import { config } from '../config'
import { reducedMotion } from '../util'

const constellations = [
  'M10 70L60 40L105 58L150 20L190 34',
  'M20 20L44 66L96 84L120 130L96 84L150 72',
]

export default function Midnight() {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    if (reducedMotion()) return
    const c = gsap.context(() => {
      gsap.timeline({ scrollTrigger: { trigger: ref.current, start: 'top 60%', end: 'bottom bottom', scrub: 0.8 } })
        .fromTo('.constellation path', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.2, ease: 'none' }, 0)
        .fromTo('.iris', { clipPath: 'circle(0% at 50% 50%)' }, { clipPath: 'circle(75% at 50% 50%)', duration: 1, ease: 'power1.inOut' }, 0.15)
        .fromTo('.midnight-card', { scale: 0.86 }, { scale: 1, duration: 1, ease: 'power1.out' }, 0.15)
        .fromTo('.midnight-card blockquote', { opacity: 0, filter: 'blur(12px)' }, { opacity: 1, filter: 'blur(0px)', duration: 0.6 }, 0.55)
        .to({}, { duration: 0.5 }) // hold on the words
    }, ref)
    return () => c.revert()
  }, [])

  return (
    <section ref={ref} id="midnight" className="midnight" data-from="midnight" data-to="midnight">
      <div className="pin">
        {constellations.map((d, i) => (
          <svg key={i} className={`constellation c${i}`} viewBox="0 0 200 150" aria-hidden="true">
            <path d={d} pathLength={1} />
            {d.slice(1).split('L').map((p, n) => {
              const [x, y] = p.split(' ')
              return <circle key={n} cx={x} cy={y} r="1.8" />
            })}
          </svg>
        ))}
        <div className="iris">
        <figure className="glass midnight-card">
          <p className="kicker"><span>V</span>Midnight</p>
          <blockquote>{config.midnight.message}</blockquote>
        </figure>
        </div>
      </div>
    </section>
  )
}
