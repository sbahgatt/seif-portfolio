// Pictures for the device screens: a layout wireframe, Ramses' example chat, and the projects' video loops.
import * as THREE from 'three'

export const DISPLAY = '"Funnel Display Variable", system-ui, sans-serif'
export const SANS = '"Funnel Sans Variable", system-ui, sans-serif'

function canvas2d(w: number, h: number) {
  const c = document.createElement('canvas')
  c.width = w; c.height = h
  return [c, c.getContext('2d')!] as const
}

/** The "design" state of a screen: a grey wireframe of a page, the way a layout starts. */
export function drawLayout(portrait: boolean) {
  const W = portrait ? 468 : 1280, H = portrait ? 1012 : 800
  const [c, g] = canvas2d(W, H)
  g.fillStyle = '#36383D'; g.fillRect(0, 0, W, H)
  g.lineWidth = 2.5; g.strokeStyle = 'rgba(255,255,255,.6)'
  const box = (x: number, y: number, w: number, h: number, cross = false) => {
    g.fillStyle = 'rgba(255,255,255,.06)'; g.fillRect(x, y, w, h); g.strokeRect(x, y, w, h)
    if (cross) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y + h); g.moveTo(x + w, y); g.lineTo(x, y + h); g.stroke() }
  }
  const bar = (x: number, y: number, w: number, h: number) => { g.fillStyle = 'rgba(255,255,255,.45)'; g.fillRect(x, y, w, h) }
  if (!portrait) {
    bar(60, 44, 130, 18); bar(840, 47, 70, 12); bar(940, 47, 70, 12); bar(1040, 47, 70, 12); box(1140, 34, 80, 38)
    bar(60, 190, 470, 56); bar(60, 264, 380, 56); bar(60, 356, 420, 14); bar(60, 382, 370, 14); bar(60, 408, 300, 14)
    box(60, 466, 170, 54); box(246, 466, 150, 54)
    box(620, 150, 600, 386, true)
    box(60, 592, 360, 168, true); box(460, 592, 360, 168, true); box(860, 592, 360, 168, true)
  } else {
    bar(30, 44, 120, 18); box(386, 32, 52, 40)
    box(30, 110, 408, 300, true)
    bar(30, 448, 380, 42); bar(30, 500, 290, 42); bar(30, 568, 380, 13); bar(30, 592, 330, 13); bar(30, 616, 250, 13)
    box(30, 664, 408, 58); box(30, 736, 408, 58)
    box(30, 824, 196, 160, true); box(242, 824, 196, 160, true)
  }
  return c
}

function wrap(g: CanvasRenderingContext2D, text: string, max: number) {
  const out: string[] = []
  let line = ''
  for (const word of text.split(' ')) {
    const t = line ? `${line} ${word}` : word
    if (g.measureText(t).width > max && line) { out.push(line); line = word } else line = t
  }
  if (line) out.push(line)
  return out
}

/** A chat on the phone, clearly marked as an example, never a real conversation. It plays out: each message
 *  arrives in turn, Ramses "types" first, and a reminder chip shows the agent acting, not only answering.
 *  draw(t) redraws for t seconds into the chat (Infinity: all of it) and returns true when the picture changed. */
export function drawRamsesChat(lang: 'en' | 'fr') {
  const W = 468, H = 1012, MAG = '#F23DBE'
  const [c, g] = canvas2d(W, H)
  const en = lang === 'en'
  type Msg = { me?: boolean; text?: string; plan?: [string, string][]; chip?: string }
  const script: { at: number; typing?: boolean; msg?: Msg }[] = en
    ? [
        { at: 0.5, msg: { me: true, text: 'Plan my Tuesday around the 14:00 class.' } },
        { at: 1.3, typing: true },
        { at: 2.6, msg: { text: 'Here’s a plan:', plan: [['09:00', 'Two hours on the app'], ['14:00', 'Class'], ['18:30', 'Training'], ['21:00', 'Revise for Thursday']] } },
        { at: 4.6, msg: { me: true, text: 'Move training to 19:30.' } },
        { at: 5.3, typing: true },
        { at: 6.4, msg: { chip: 'Reminder set for 19:00' } },
        { at: 6.9, msg: { text: 'Done. I’ll remind you at 19:00.' } },
      ]
    : [
        { at: 0.5, msg: { me: true, text: 'Organise mon mardi autour du cours de 14 h.' } },
        { at: 1.3, typing: true },
        { at: 2.6, msg: { text: 'Voici un plan :', plan: [['9 h', 'Deux heures sur l’appli'], ['14 h', 'Cours'], ['18 h 30', 'Sport'], ['21 h', 'Réviser pour jeudi']] } },
        { at: 4.6, msg: { me: true, text: 'Décale le sport à 19 h 30.' } },
        { at: 5.3, typing: true },
        { at: 6.4, msg: { chip: 'Rappel prévu à 19 h' } },
        { at: 6.9, msg: { text: 'C’est fait. Je te le rappelle à 19 h.' } },
      ]
  const LOOP = 13

  const header = () => {
    g.fillStyle = '#1B1C20'; g.fillRect(0, 0, W, H)
    g.fillStyle = '#26272C'; g.fillRect(0, 0, W, 128)
    // avatar: the sun disc as a ring of nodes, as in the 3D
    const ax = 60, ay = 70
    g.beginPath(); g.arc(ax, ay, 30, 0, Math.PI * 2); g.fillStyle = '#34232F'; g.fill()
    g.fillStyle = '#E6E7EA'
    for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; g.beginPath(); g.arc(ax + Math.cos(a) * 21, ay + Math.sin(a) * 21, 2.6, 0, Math.PI * 2); g.fill() }
    g.beginPath(); g.arc(ax, ay, 8, 0, Math.PI * 2); g.fillStyle = MAG; g.fill()
    g.fillStyle = '#F3F3F1'; g.font = `600 31px ${DISPLAY}`; g.fillText('Ramses', 106, 64)
    g.fillStyle = '#9A9CA3'; g.font = `400 19px ${SANS}`; g.fillText(en ? 'AI agent' : 'Agent IA', 106, 92)
    g.font = `600 17px ${SANS}`
    const tag = en ? 'Example chat' : 'Exemple', tw = g.measureText(tag).width + 26
    g.beginPath(); g.roundRect(W - 26 - tw, 50, tw, 36, 18); g.lineWidth = 2; g.strokeStyle = MAG; g.stroke()
    g.fillStyle = MAG; g.fillText(tag, W - 26 - tw + 13, 74)
    // the message box at the bottom
    g.beginPath(); g.roundRect(24, H - 92, W - 48, 60, 30); g.fillStyle = '#2A2B30'; g.fill()
    g.fillStyle = '#7D7F86'; g.font = `400 21px ${SANS}`; g.fillText(en ? 'Message Ramses' : 'Écrire à Ramses', 50, H - 55)
    g.beginPath(); g.arc(W - 58, H - 62, 20, 0, Math.PI * 2); g.fillStyle = MAG; g.fill()
    g.strokeStyle = '#1B1C20'; g.lineWidth = 3.5; g.beginPath(); g.moveTo(W - 58, H - 52); g.lineTo(W - 58, H - 72); g.moveTo(W - 66, H - 64); g.lineTo(W - 58, H - 72); g.lineTo(W - 50, H - 64); g.stroke()
  }

  const drawMsgs = (msgs: Msg[], typing: number) => {
    let y = 160
    for (const m of msgs) {
      if (m.chip) {
        g.font = `600 18px ${SANS}`
        const w = g.measureText(m.chip).width + 64, x = 28
        g.beginPath(); g.roundRect(x, y, w, 40, 20); g.fillStyle = 'rgba(242,61,190,.14)'; g.fill()
        g.lineWidth = 1.5; g.strokeStyle = 'rgba(242,61,190,.6)'; g.stroke()
        // a small bell
        g.fillStyle = MAG; g.beginPath(); g.arc(x + 25, y + 18, 7, Math.PI, 0); g.lineTo(x + 33, y + 25); g.lineTo(x + 17, y + 25); g.closePath(); g.fill()
        g.beginPath(); g.arc(x + 25, y + 29, 2.6, 0, Math.PI * 2); g.fill()
        g.fillText(m.chip, x + 46, y + 27)
        y += 40 + 16
        continue
      }
      g.font = `400 23px ${SANS}`
      const lines = wrap(g, m.text ?? '', 300)
      const lh = 32, pad = 19
      const planH = m.plan ? m.plan.length * 42 + 10 : 0
      let bw = Math.max(...lines.map((l) => g.measureText(l).width)) + pad * 2
      if (m.plan) bw = 330
      const bh = lines.length * lh + pad * 2 - 6 + planH
      const x = m.me ? W - 26 - bw : 26
      g.beginPath(); g.roundRect(x, y, bw, bh, 22); g.fillStyle = m.me ? MAG : '#303238'; g.fill()
      g.fillStyle = m.me ? '#16171A' : '#F3F3F1'
      lines.forEach((l, i) => g.fillText(l, x + pad, y + pad + 22 + i * lh))
      if (m.plan) {
        let py = y + pad + lines.length * lh + 8
        for (const [time, what] of m.plan) {
          g.fillStyle = 'rgba(255,255,255,.07)'; g.beginPath(); g.roundRect(x + 12, py, bw - 24, 36, 10); g.fill()
          g.fillStyle = MAG; g.font = `600 19px ${SANS}`; g.fillText(time, x + 24, py + 25)
          g.fillStyle = '#E4E5E8'; g.font = `400 19px ${SANS}`; g.fillText(what, x + 108, py + 25)
          py += 42
        }
      }
      y += bh + 16
    }
    if (typing >= 0) {
      g.beginPath(); g.roundRect(26, y, 96, 50, 25); g.fillStyle = '#303238'; g.fill()
      for (let i = 0; i < 3; i++) {
        const on = typing % 3 === i
        g.beginPath(); g.arc(52 + i * 22, y + 25, on ? 6.5 : 5, 0, Math.PI * 2); g.fillStyle = on ? '#F3F3F1' : '#80838A'; g.fill()
      }
    }
  }

  let lastKey = ''
  const draw = (t: number) => {
    const lt = t === Infinity ? 99 : t < 0 ? 0 : t % LOOP
    const msgs: Msg[] = []
    let typing = -1
    for (const s of script) {
      if (lt < s.at) break
      if (s.msg) { msgs.push(s.msg); typing = -1 }
      if (s.typing) typing = Math.floor(lt * 5)
    }
    const key = `${msgs.length}:${typing}`
    if (key === lastKey) return false
    lastKey = key
    header()
    drawMsgs(msgs, typing)
    return true
  }
  draw(Infinity) // the full chat first: also the still for reduced motion
  return { canvas: c, draw }
}

/** A plain card with the project's name, used while (or if) its recording isn't available. */
export function drawPlaceholder(name: string, portrait: boolean) {
  const W = portrait ? 468 : 1280, H = portrait ? 1012 : 800
  const [c, g] = canvas2d(W, H)
  g.fillStyle = '#26272B'; g.fillRect(0, 0, W, H)
  g.fillStyle = '#F3F3F1'; g.font = `640 ${portrait ? 64 : 120}px ${DISPLAY}`
  g.textAlign = 'center'; g.textBaseline = 'middle'
  g.fillText(name, W / 2, H / 2)
  return c
}

export function canvasTexture(c: HTMLCanvasElement, renderer: THREE.WebGLRenderer) {
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = renderer.capabilities.getMaxAnisotropy()
  return t
}

/** A looping, muted video as a texture. Resolves with the poster image if the video can't play. */
export type ScreenMedia = { texture: THREE.Texture; play(): void; pause(): void }

const canWebm = () => document.createElement('video').canPlayType('video/webm; codecs="vp9"') !== ''

export function videoScreen(base: string, has: { webm: boolean; mp4: boolean; poster: string }, fallback: HTMLCanvasElement, renderer: THREE.WebGLRenderer): ScreenMedia {
  const fb = canvasTexture(fallback, renderer)
  const media: ScreenMedia = { texture: fb, play() {}, pause() {} }
  // Start with the poster, switch to the video once it has a frame.
  if (has.poster) {
    const img = new Image()
    img.decoding = 'async'
    img.onload = () => {
      if (media.texture !== fb) return
      const t = new THREE.Texture(img); t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true
      media.texture = t
    }
    img.src = has.poster
  }
  const ext = has.webm && canWebm() ? 'webm' : has.mp4 ? 'mp4' : ''
  if (!ext) return media
  const v = document.createElement('video')
  v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'auto'
  v.setAttribute('muted', ''); v.setAttribute('playsinline', '')
  let wanted = false
  const vt = new THREE.VideoTexture(v)
  vt.colorSpace = THREE.SRGBColorSpace
  let started = false
  const start = () => {
    if (started) return
    started = true
    v.src = `${base}.${ext}`
    v.addEventListener('loadeddata', () => { media.texture = vt }, { once: true })
  }
  media.play = () => { wanted = true; start(); v.play().catch(() => {}) }
  media.pause = () => { wanted = false; v.pause() }
  v.addEventListener('canplay', () => { if (wanted) v.play().catch(() => {}) })
  return media
}
