import { useGSAP } from '@gsap/react'
import { motion } from 'framer-motion'
import { gsap } from 'gsap'
import { SplitText } from 'gsap/SplitText'
import { useRef, type ReactNode } from 'react'

gsap.registerPlugin(SplitText)

export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Shows [bracketed] config text as a clearly marked placeholder. */
export function Words({ children }: { children: string }) {
  return (
    <>
      {children.split(/(\[[^\]]*\])/).map((part, i) =>
        part.startsWith('[') ? <span key={i} className="placeholder">{part.slice(1, -1)}</span> : part,
      )}
    </>
  )
}

export function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -8% 0px' }}
      transition={{ duration: 1.1, delay, ease: [0.2, 0.7, 0.2, 1] }}
    >
      {children}
    </motion.div>
  )
}

export function ChapterHead({ numeral, time, title, note }: { numeral: string; time: string; title: string; note?: string }) {
  const heading = useRef<HTMLHeadingElement>(null)
  useGSAP(() => {
    if (reducedMotion()) return
    SplitText.create(heading.current!, {
      type: 'words,chars',
      wordsClass: 'split-word',
      mask: 'words',
      autoSplit: true,
      onSplit: (split) =>
        gsap.from(split.chars, {
          yPercent: 115, rotate: 6, duration: 1.4, ease: 'expo.out', stagger: 0.022,
          scrollTrigger: { trigger: heading.current, start: 'top 85%' },
        }),
    })
  }, [])
  return (
    <div className="head">
      <Reveal>
        <p className="kicker"><span>{numeral}</span>{time}</p>
      </Reveal>
      <h2 ref={heading}>{title}</h2>
      {note && <Reveal delay={0.4}><p className="note">{note}</p></Reveal>}
    </div>
  )
}

export function birthdayLabel(value: string) {
  const m = value.match(/(\d{2})-(\d{2})$/)
  if (!m) return ''
  return new Date(2000, Number(m[1]) - 1, Number(m[2])).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })
}
