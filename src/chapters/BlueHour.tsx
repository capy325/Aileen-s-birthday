import { gsap } from 'gsap'
import { useEffect, useRef } from 'react'
import { config } from '../config'
import { ChapterHead, Reveal, Words } from '../util'
import { Picture } from './Sunset'

export default function BlueHour() {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    const c = gsap.context(() => {
      gsap.fromTo('.thread i', { scaleY: 0 }, {
        scaleY: 1, ease: 'none',
        scrollTrigger: { trigger: '.timeline', start: 'top 70%', end: 'bottom 70%', scrub: true },
      })
    }, ref)
    return () => c.revert()
  }, [])

  return (
    <section ref={ref} id="blue-hour" className="chapter" data-from="blue" data-to="blue">
      <ChapterHead numeral="IV" time="Blue hour" title="Little moments, infinite memories." />
      <div className="timeline">
        <div className="thread" aria-hidden="true"><i /></div>
        <ol>
          {config.timeline.map((m, i) => (
            <li key={i}>
              <span className="star" aria-hidden="true" />
              <Reveal>
                <article className="glass moment">
                  <p className="when"><Words>{m.when}</Words></p>
                  <h3><Words>{m.title}</Words></h3>
                  <p><Words>{m.message}</Words></p>
                  {m.photo && <div className="moment-photo"><Picture src={m.photo} alt={m.title} /></div>}
                </article>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
