import { motion } from 'framer-motion'
import { useState } from 'react'
import { config } from '../config'

const fade = (delay: number) => ({
  initial: { opacity: 0, y: 14, filter: 'blur(6px)' },
  animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
  transition: { delay, duration: 2, ease: 'easeOut' as const },
})

export default function Gate({ onEnter }: { onEnter: (withSound: boolean) => void }) {
  const [withSound, setWithSound] = useState(false)
  return (
    <motion.div className="gate" exit={{ opacity: 0, scale: 1.04 }} transition={{ duration: 1.8, ease: 'easeInOut' }}>
      <motion.p className="gate-for" {...fade(0.6)}>For {config.name}</motion.p>
      <h1>
        <motion.span {...fade(1.6)}>{config.opening.first}</motion.span>
        <motion.span className="second" {...fade(4.2)}>{config.opening.second}</motion.span>
      </h1>
      <motion.div className="gate-actions" {...fade(6)}>
        <button className="btn" onClick={() => onEnter(withSound)}>{config.opening.button}</button>
        <label className="sound-check">
          <input type="checkbox" checked={withSound} onChange={(e) => setWithSound(e.target.checked)} />
          with a little music
        </label>
      </motion.div>
    </motion.div>
  )
}
