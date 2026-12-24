import { motion } from 'framer-motion'
import { gsap } from 'gsap'
import { ChevronLeft, ChevronRight, ImagePlus, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { config } from '../config'
import { ChapterHead, Reveal, Words, reducedMotion } from '../util'

export function Picture({ src, alt }: { src: string; alt: string }) {
  return src ? (
    <img src={src} alt={alt.replace(/[[\]]/g, '')} loading="lazy" decoding="async" />
  ) : (
    <span className="empty-photo"><ImagePlus size={22} strokeWidth={1} />Your photograph here</span>
  )
}

export default function Sunset() {
  const ref = useRef<HTMLElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const [active, setActive] = useState(0)
  const photos = config.photos
  const step = (d: number) => setActive((a) => (a + d + photos.length) % photos.length)

  useEffect(() => {
    if (reducedMotion()) return
    const c = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.frame-photo').forEach((el) => {
        gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 95%', end: 'top 45%', scrub: 0.8 } })
          .fromTo(el, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none' }, 0)
          .fromTo(el.firstElementChild, { scale: 1.35 }, { scale: 1, ease: 'none' }, 0)
      })
      gsap.utils.toArray<HTMLElement>('.frame-wrap').forEach((el, i) => {
        const d = [30, 70, 45][i % 3]
        gsap.fromTo(el, { y: d }, { y: -d, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } })
      })
    }, ref)
    return () => c.revert()
  }, [])

  const open = (i: number) => {
    setActive(i)
    dialog.current?.showModal()
    window.dispatchEvent(new CustomEvent('scroll-lock', { detail: true }))
  }

  return (
    <section ref={ref} id="sunset" className="chapter evening" data-from="sunset" data-to="dusk">
      <ChapterHead numeral="III" time="Sunset" title="The ones worth keeping." note="Open a photograph to look closer." />
      <ul className="gallery">
        {photos.map((p, i) => (
          <li key={i} className="frame-wrap">
            <Reveal>
              <motion.button className="frame" whileHover={{ rotate: 0, y: -8, scale: 1.02 }} onClick={() => open(i)} aria-label={`Open photograph ${i + 1}`}>
                <span className="frame-photo"><Picture src={p.photo} alt={p.caption} /></span>
                <span className="frame-caption"><Words>{p.caption}</Words></span>
                {p.date && <span className="frame-date">{p.date}</span>}
              </motion.button>
            </Reveal>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialog}
        className="lightbox"
        data-lenis-prevent
        aria-label="Photograph"
        onClose={() => window.dispatchEvent(new CustomEvent('scroll-lock', { detail: false }))}
        onClick={(e) => e.target === dialog.current && dialog.current.close()}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') step(1)
          if (e.key === 'ArrowLeft') step(-1)
        }}
      >
        <motion.figure key={active} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5 }}>
          <div className="lightbox-photo"><Picture src={photos[active].photo} alt={photos[active].caption} /></div>
          <figcaption><Words>{photos[active].caption}</Words>{photos[active].date && <small>{photos[active].date}</small>}</figcaption>
        </motion.figure>
        <div className="lightbox-nav">
          <button className="icon-btn" onClick={() => step(-1)} aria-label="Previous photograph"><ChevronLeft strokeWidth={1.2} /></button>
          <button className="icon-btn" onClick={() => dialog.current?.close()} aria-label="Close"><X strokeWidth={1.2} /></button>
          <button className="icon-btn" onClick={() => step(1)} aria-label="Next photograph"><ChevronRight strokeWidth={1.2} /></button>
        </div>
      </dialog>
    </section>
  )
}
