import { AnimatePresence, motion } from 'framer-motion'
import { Minus, Plus } from 'lucide-react'
import { useState } from 'react'
import { config } from '../config'
import Flower from '../components/Flower'
import { ChapterHead, Reveal, Words } from '../util'

export default function Afternoon() {
  const [open, setOpen] = useState<number[]>([])
  return (
    <section id="afternoon" className="chapter day" data-from="noon" data-to="noon">
      <Flower className="drift-flower f1" />
      <Flower className="drift-flower f2" />
      <ChapterHead numeral="II" time="Golden afternoon" title="Little things that make you, you." note="Touch one to read it." />
      <ul className="things">
        {config.littleThings.map((item, i) => {
          const isOpen = open.includes(i)
          return (
            <li key={item.title}>
              <Reveal delay={(i % 2) * 0.12}>
                <button
                  className={`thing ${isOpen ? 'is-open' : ''}`}
                  aria-expanded={isOpen}
                  onClick={() => setOpen(isOpen ? open.filter((x) => x !== i) : [...open, i])}
                >
                  <span className="thing-hint">{item.hint}</span>
                  <span className="thing-title">{item.title}</span>
                  {isOpen ? <Minus size={18} strokeWidth={1.2} /> : <Plus size={18} strokeWidth={1.2} />}
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.span
                        className="thing-message"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.6, ease: [0.2, 0.7, 0.2, 1] }}
                      >
                        <span><Words>{item.message}</Words></span>
                      </motion.span>
                    )}
                  </AnimatePresence>
                </button>
              </Reveal>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
