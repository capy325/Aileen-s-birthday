import { config } from './config'

let ctx: AudioContext | null = null
let master: GainNode
let file: HTMLAudioElement | null = null
let bells = 0
let fade = 0
let on = false

/** A warm, slow chord with occasional soft bells, synthesised so nothing is downloaded. */
function build() {
  ctx = new AudioContext()
  master = ctx.createGain()
  master.gain.value = 0
  master.connect(ctx.destination)
  const low = ctx.createBiquadFilter()
  low.type = 'lowpass'
  low.frequency.value = 750
  low.connect(master)
  ;[130.81, 196, 246.94, 329.63, 392].forEach((f, i) => {
    const osc = ctx!.createOscillator()
    const gain = ctx!.createGain()
    const lfo = ctx!.createOscillator()
    const depth = ctx!.createGain()
    osc.type = i < 2 ? 'sine' : 'triangle'
    osc.frequency.value = f
    osc.detune.value = i * 2 - 4
    gain.gain.value = 0.035
    lfo.frequency.value = 0.05 + i * 0.023
    depth.gain.value = 0.022
    lfo.connect(depth).connect(gain.gain)
    osc.connect(gain).connect(low)
    osc.start()
    lfo.start()
  })
}

function bell() {
  if (!ctx) return
  const notes = [523.25, 659.25, 783.99, 987.77, 1174.66]
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  const now = ctx.currentTime
  osc.frequency.value = notes[Math.floor(Math.random() * notes.length)]
  gain.gain.setValueAtTime(0, now)
  gain.gain.linearRampToValueAtTime(0.045, now + 0.05)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 3.5)
  osc.connect(gain).connect(master)
  osc.start(now)
  osc.stop(now + 3.6)
}

/** Only ever called from a tap or click. */
export async function setSound(next: boolean) {
  on = next
  window.clearInterval(bells)
  window.clearInterval(fade)
  if (config.music) {
    file ??= Object.assign(new Audio(config.music), { loop: true })
    if (next) {
      file.volume = 0.5
      await file.play()
    } else file.pause()
    return
  }
  if (!ctx) {
    if (!next) return
    build()
  }
  await ctx!.resume()
  if (on !== next) return
  master.gain.cancelScheduledValues(ctx!.currentTime)
  master.gain.setTargetAtTime(next ? 0.8 : 0, ctx!.currentTime, next ? 1.2 : 0.2)
  if (next) bells = window.setInterval(bell, 4200)
}
