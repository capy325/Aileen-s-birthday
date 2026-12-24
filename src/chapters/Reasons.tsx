import { useState } from 'react'
import { config } from '../config'
import { ChapterHead, Reveal, Words } from '../util'

/** Each cover is its own small sky: a moon in a different phase and place. */
function Cover({ i }: { i: number }) {
  const x = [62, 40, 56, 34, 66, 50][i % 6]
  return (
    <svg viewBox="0 0 100 130" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <mask id={`phase${i}`}>
          <rect width="100" height="130" fill="#fff" />
          <circle cx={x + 6 + i * 4} cy={38 - i} r="15" fill="#000" />
        </mask>
      </defs>
      <circle cx={x} cy="42" r="17" fill="var(--champagne)" mask={`url(#phase${i})`} />
      {[30, 44, 60].map((r) => (
        <circle key={r} cx={x} cy="42" r={r} fill="none" stroke="var(--lavender)" strokeOpacity={0.18} strokeWidth="0.4" />
      ))}
      {Array.from({ length: 9 }, (_, n) => (
        <circle key={n} cx={(n * 37 + i * 19) % 96 + 2} cy={(n * 53 + i * 31) % 80 + 4} r={n % 3 ? 0.5 : 0.9} fill="var(--ivory)" />
      ))}
    </svg>
  )
}

export default function Reasons() {
  const [open, setOpen] = useState<number[]>([])
  return (
    <section id="reasons" className="chapter" data-from="deep" data-to="deep">
      <ChapterHead numeral="✦" time="Nightfall" title="A thousand little reasons." note="Here are the first few. Turn them over." />
      <ul className="reasons">
        {config.reasons.map((r, i) => {
          const isOpen = open.includes(i)
          return (
            <li key={r.title}>
              <Reveal delay={(i % 3) * 0.1}>
                <button
                  className={`reason ${isOpen ? 'is-open' : ''}`}
                  aria-pressed={isOpen}
                  onClick={() => setOpen(isOpen ? open.filter((x) => x !== i) : [...open, i])}
                >
                  <span className="face front" aria-hidden={isOpen}>
                    <Cover i={i} />
                    <span className="reason-title">{r.title}</span>
                  </span>
                  <span className="face back" aria-hidden={!isOpen}>
                    <span className="reason-title">{r.title}</span>
                    <span className="reason-message"><Words>{r.message}</Words></span>
                  </span>
                </button>
              </Reveal>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
