import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { config } from '../config'
import { reducedMotion } from '../util'

export default function Morning() {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    if (reducedMotion()) return
    const c = gsap.context(() => {
      // Words warm into view as the sun climbs.
      gsap.fromTo('.word', { opacity: 0.12, y: 10 }, {
        opacity: 1, y: 0, stagger: 0.1, ease: 'none',
        scrollTrigger: { trigger: ref.current, start: 'top top', end: '55% bottom', scrub: 0.6 },
      })
    }, ref)
    return () => c.revert()
  }, [])

  return (
    <section ref={ref} id="morning" className="morning day" data-from="dawn" data-to="morning">
      <div className="pin">
        <p className="kicker"><span>I</span>Morning</p>
        <h2 className="quote">
          {config.morning.message.split(' ').map((w, i) => (
            <span key={i}><span className="word">{w}</span>{' '}</span>
          ))}
        </h2>
        <p className="scroll-cue">Scroll, and let the day begin</p>
      </div>
    </section>
  )
}
