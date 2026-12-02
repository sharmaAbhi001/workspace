/**
 * Generative ambient pad and small UI chimes, synthesised with Web Audio.
 * No audio files: everything is built from oscillators, a filter and a
 * generated reverb, so it loads instantly and has no licensing concerns.
 */

const CHORDS = [
  // Dmaj9 and Bm11, voiced low and wide so it stays out of the way
  [146.83, 220.0, 329.63, 369.99, 554.37],
  [123.47, 185.0, 293.66, 329.63, 440.0],
]
const CHORD_SECONDS = 9

function impulse(ctx: AudioContext, seconds = 3.2, decay = 2.6) {
  const rate = ctx.sampleRate
  const length = Math.floor(rate * seconds)
  const buffer = ctx.createBuffer(2, length, rate)
  for (let ch = 0; ch < 2; ch++) {
    const data = buffer.getChannelData(ch)
    for (let i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay)
    }
  }
  return buffer
}

export class SoundEngine {
  private ctx: AudioContext | null = null
  private master: GainNode | null = null
  private padBus: GainNode | null = null
  private fxBus: GainNode | null = null
  private voices: { osc: OscillatorNode[]; gain: GainNode }[] = []
  private chordTimer = 0
  private chordIndex = 0
  private padOn = false

  private ensure() {
    if (this.ctx) return this.ctx
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    const ctx = new Ctor()
    const master = ctx.createGain()
    master.gain.value = 0
    master.connect(ctx.destination)

    const reverb = ctx.createConvolver()
    reverb.buffer = impulse(ctx)
    const wet = ctx.createGain()
    wet.gain.value = 0.55
    reverb.connect(wet).connect(master)

    // Pad: warm low-pass with a very slow sweep
    const filter = ctx.createBiquadFilter()
    filter.type = "lowpass"
    filter.frequency.value = 820
    filter.Q.value = 0.4
    const lfo = ctx.createOscillator()
    const lfoDepth = ctx.createGain()
    lfo.frequency.value = 0.045
    lfoDepth.gain.value = 320
    lfo.connect(lfoDepth).connect(filter.frequency)
    lfo.start()

    const padBus = ctx.createGain()
    padBus.gain.value = 0
    padBus.connect(filter)
    filter.connect(master)
    filter.connect(reverb)

    const fxBus = ctx.createGain()
    fxBus.gain.value = 0.9
    fxBus.connect(master)
    fxBus.connect(reverb)

    this.ctx = ctx
    this.master = master
    this.padBus = padBus
    this.fxBus = fxBus
    return ctx
  }

  private startVoices() {
    const ctx = this.ctx!
    const chord = CHORDS[this.chordIndex]!
    const now = ctx.currentTime
    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0, now)
    gain.gain.linearRampToValueAtTime(1, now + 3.5)
    gain.connect(this.padBus!)
    const osc: OscillatorNode[] = []
    chord.forEach((freq, i) => {
      for (const [type, detune, level] of [["sine", -4, 0.05], ["triangle", 5, 0.022]] as const) {
        const o = ctx.createOscillator()
        o.type = type
        o.frequency.value = freq
        o.detune.value = detune + (i % 2 ? 2 : -2)
        const g = ctx.createGain()
        g.gain.value = level * (i === 0 ? 1.3 : 1)
        o.connect(g).connect(gain)
        o.start(now)
        osc.push(o)
      }
    })
    const voice = { osc, gain }
    this.voices.push(voice)

    // Crossfade the previous chord out
    const previous = this.voices.slice(0, -1)
    for (const v of previous) {
      v.gain.gain.cancelScheduledValues(now)
      v.gain.gain.setValueAtTime(v.gain.gain.value, now)
      v.gain.gain.linearRampToValueAtTime(0, now + 3.5)
      v.osc.forEach((o) => o.stop(now + 3.6))
    }
    this.voices = [voice]
  }

  async startPad() {
    const ctx = this.ensure()
    if (ctx.state === "suspended") await ctx.resume()
    if (this.padOn) return
    this.padOn = true
    const now = ctx.currentTime
    this.master!.gain.cancelScheduledValues(now)
    this.master!.gain.setValueAtTime(this.master!.gain.value, now)
    this.master!.gain.linearRampToValueAtTime(0.9, now + 0.4)
    this.padBus!.gain.cancelScheduledValues(now)
    this.padBus!.gain.setValueAtTime(this.padBus!.gain.value, now)
    this.padBus!.gain.linearRampToValueAtTime(1, now + 2.5)
    this.startVoices()
    this.chordTimer = window.setInterval(() => {
      this.chordIndex = (this.chordIndex + 1) % CHORDS.length
      this.startVoices()
    }, CHORD_SECONDS * 1000)
  }

  stopPad() {
    if (!this.ctx || !this.padOn) return
    this.padOn = false
    window.clearInterval(this.chordTimer)
    const now = this.ctx.currentTime
    this.padBus!.gain.cancelScheduledValues(now)
    this.padBus!.gain.setValueAtTime(this.padBus!.gain.value, now)
    this.padBus!.gain.linearRampToValueAtTime(0, now + 0.8)
    const voices = this.voices
    this.voices = []
    voices.forEach((v) => v.osc.forEach((o) => o.stop(now + 0.9)))
    window.setTimeout(() => {
      if (!this.padOn) void this.ctx?.suspend()
    }, 1000)
  }

  /** Short sounds for actions. Only plays while sound is on. */
  chime(kind: "approve" | "select" | "reject") {
    const ctx = this.ctx
    if (!ctx || !this.padOn || ctx.state !== "running") return
    const now = ctx.currentTime
    const notes =
      kind === "approve" ? [880, 1318.5] : kind === "select" ? [1174.66] : [392]
    notes.forEach((freq, i) => {
      const t = now + i * 0.09
      const o = ctx.createOscillator()
      o.type = kind === "reject" ? "triangle" : "sine"
      o.frequency.value = freq
      const g = ctx.createGain()
      const peak = kind === "select" ? 0.035 : 0.07
      g.gain.setValueAtTime(0, t)
      g.gain.linearRampToValueAtTime(peak, t + 0.012)
      g.gain.exponentialRampToValueAtTime(0.0001, t + (kind === "approve" ? 1.4 : 0.5))
      o.connect(g).connect(this.fxBus!)
      o.start(t)
      o.stop(t + 1.5)
    })
  }

  pause() {
    if (this.ctx?.state === "running") void this.ctx.suspend()
  }

  resume() {
    if (this.padOn && this.ctx?.state === "suspended") void this.ctx.resume()
  }

  dispose() {
    window.clearInterval(this.chordTimer)
    void this.ctx?.close()
    this.ctx = null
    this.padOn = false
    this.voices = []
  }
}
