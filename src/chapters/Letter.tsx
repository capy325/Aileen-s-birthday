import { gsap } from 'gsap'
import { RotateCcw } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { config } from '../config'
import { ChapterHead, Words, reducedMotion } from '../util'

export default function Letter() {
  const ref = useRef<HTMLElement>(null)
  const replay = useRef<gsap.core.Tween | null>(null)
  const { letter } = config

  useEffect(() => {
    if (reducedMotion()) return
    const c = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.ink').forEach((el) => {
        gsap.fromTo(el, { '--ink': '0%' }, {
          '--ink': '130%', ease: 'none',
          scrollTrigger: { trigger: el, start: 'top 90%', end: 'bottom 62%', scrub: 0.4 },
        })
      })
    }, ref)
    return () => { replay.current?.kill(); c.revert() }
  }, [])

  const readAgain = () => {
    const paper = ref.current!.querySelector<HTMLElement>('.paper')!
    window.dispatchEvent(new CustomEvent('scroll-to', { detail: paper }))
    if (reducedMotion()) return
    replay.current?.progress(1).kill()
    const lines = paper.querySelectorAll('.ink')
    replay.current = gsap.fromTo(lines, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 1.6, stagger: 0.9, delay: 0.8 })
  }

  return (
    <section ref={ref} id="letter" className="chapter letter" data-from="lamp" data-to="lamp">
      <ChapterHead numeral="✦" time="By lamplight" title="Something I’ve wanted to tell you..." />
      <article className="paper">
        <p className="ink hand greeting">{letter.greeting}</p>
        {letter.paragraphs.map((p, i) => <p key={i} className="ink"><Words>{p}</Words></p>)}
        <p className="ink hand sign">{letter.signOff}<br /><Words>{letter.signature}</Words></p>
      </article>
      <button className="btn quiet" onClick={readAgain}><RotateCcw size={15} strokeWidth={1.4} />Read it again</button>
    </section>
  )
}
