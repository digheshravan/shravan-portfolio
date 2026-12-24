import * as T from 'three'

/**
 * What the laptop shows: a desktop with the owner's name, then DocMind opening
 * and marking what changed between two sample clauses. Drawn on a canvas in a
 * 1024 by 662 space. The text is large because the laptop is small on the page.
 */
const W = 1024
const H = 662
const SHARP = 1.5
const STEPS = 48
const SANS = '"Instrument Sans Variable", Helvetica, sans-serif'
const SERIF = '"Newsreader Variable", Georgia, serif'

const span = (n, from, to) => {
  const t = Math.max(0, Math.min(1, (n - from) / (to - from)))
  return 1 - (1 - t) ** 3
}

const DRAFTS = [
  {
    title: 'Earlier draft',
    lines: ['Either party may', 'terminate with', '30 days', 'of notice.'],
  },
  {
    title: 'Revised draft',
    lines: ['Either party may', 'terminate with', '60 days', 'of notice.'],
  },
]

function canvas() {
  const el = document.createElement('canvas')
  el.width = W * SHARP
  el.height = H * SHARP
  const g = el.getContext('2d')
  g.scale(SHARP, SHARP)
  return { el, g }
}

function box(g, color, x, y, w, h, r) {
  g.fillStyle = color
  g.beginPath()
  g.roundRect(x, y, w, h, r)
  g.fill()
}

function text(g, value, x, y, font, color, align = 'left') {
  g.font = font
  g.fillStyle = color
  g.textAlign = align
  g.fillText(value, x, y)
}

function desktop() {
  const { el, g } = canvas()
  const base = g.createLinearGradient(0, 0, W, H)
  base.addColorStop(0, '#0d205a')
  base.addColorStop(1, '#5654f4')
  g.fillStyle = base
  g.fillRect(0, 0, W, H)
  for (let i = 0; i < 9; i++) {
    const y = i * 92
    const wave = g.createLinearGradient(0, y - 166, 0, y + 300)
    wave.addColorStop(0, i % 2 ? '#7d8cff' : '#6ec6ff')
    wave.addColorStop(0.48, '#243fca')
    wave.addColorStop(1, '#0a1046')
    g.fillStyle = wave
    g.beginPath()
    g.moveTo(0, 160 + y)
    g.bezierCurveTo(402, y + 300, 611, y - 372, W, y - 150)
    g.lineTo(W, H)
    g.lineTo(0, H)
    g.fill()
  }
  text(g, 'Shravan Dige', W / 2, 330, `400 96px ${SERIF}`, '#ffffff', 'center')
  text(g, 'Software and applied AI', W / 2, 384, `500 28px ${SANS}`, '#e6ecff', 'center')
  g.fillStyle = '#060a2466'
  g.fillRect(0, 0, W, 34)
  text(g, 'DocMind', 34, 25, `600 19px ${SANS}`, '#ffffff')
  text(g, 'File    Edit    View', 126, 25, `500 19px ${SANS}`, '#ffffffd0')
  return el
}

function drawWindow(g, progress, hover) {
  const open = span(progress, 0, 0.26)
  if (!open) return
  g.save()
  g.globalAlpha = open
  const scale = 0.9 + 0.1 * open
  g.translate(W / 2, H / 2 + 40)
  g.scale(scale, scale)
  g.translate(-W / 2, -H / 2 - 40)

  g.shadowColor = '#02061c99'
  g.shadowBlur = 50
  g.shadowOffsetY = 18
  box(g, '#f7f8fb', 42, 52, 940, 584, 18)
  g.shadowColor = 'transparent'
  g.save()
  g.beginPath()
  g.roundRect(42, 52, 940, 584, 18)
  g.clip()
  g.fillStyle = '#e6e9f1'
  g.fillRect(42, 52, 940, 54)
  g.restore()
  for (const [i, color] of ['#ff6059', '#ffbe34', '#28c841'].entries())
    box(g, color, 64 + i * 27, 71, 16, 16, 8)
  text(g, 'DocMind', W / 2, 88, `600 24px ${SANS}`, '#2a3047', 'center')

  text(g, 'Notice period', 76, 168, `400 50px ${SERIF}`, '#12172a')
  box(g, hover ? '#12172a' : '#213fc5', 770, 126, 180, 52, 26)
  text(g, 'Open  ↗', 860, 161, `600 25px ${SANS}`, '#ffffff', 'center')

  DRAFTS.forEach(({ title, lines }, i) => {
    const x = 76 + i * 443
    box(g, '#ffffff', x, 204, 430, 286, 14)
    g.strokeStyle = '#ccd2e2'
    g.lineWidth = 1.5
    g.stroke()
    text(g, title, x + 28, 246, `500 24px ${SANS}`, '#59617a')
    lines.forEach((line, j) => {
      const y = 300 + j * 50
      if (j === 2) {
        g.font = `600 40px ${SANS}`
        const mark = span(progress, 0.34 + i * 0.16, 0.56 + i * 0.16)
        const width = (g.measureText(line).width + 20) * mark
        if (width > 1) box(g, i ? '#a9c2ff' : '#ffd97a', x + 18, y - 37, width, 50, 8)
      }
      text(g, line, x + 28, y, `${j === 2 ? 600 : 400} 40px ${SANS}`, '#171c2e')
    })
  })

  const result = span(progress, 0.76, 1)
  g.globalAlpha = open * result
  g.translate(0, (1 - result) * 16)
  box(g, '#dfe7ff', 76, 514, 873, 90, 14)
  text(g, '30 more days of notice', 104, 571, `600 38px ${SANS}`, '#1a35ab')
  text(g, 'Sample text', 922, 569, `500 24px ${SANS}`, '#46527c', 'right')
  g.restore()
}

export function createScreen() {
  const { el, g } = canvas()
  const wallpaper = desktop()
  const texture = new T.CanvasTexture(el)
  texture.colorSpace = T.SRGBColorSpace
  texture.anisotropy = 8
  let shown = ''

  /** Draw the demo at `progress` 0 to 1. Repeat calls that change nothing are free. */
  function show(progress, hover = false) {
    const step = Math.round(progress * STEPS)
    if (shown === step + ':' + hover) return
    shown = step + ':' + hover
    g.drawImage(wallpaper, 0, 0, W, H)
    drawWindow(g, step / STEPS, hover)
    // The camera housing, its lens, and the display's rounded top corners.
    box(g, '#050608', 446, -12, 132, 44, 9)
    box(g, '#1d2a4d', 507, 8, 11, 11, 6)
    g.fillStyle = '#050608'
    g.beginPath()
    g.rect(0, 0, W, H)
    g.roundRect(0, 0, W, H + 40, 22)
    g.fill('evenodd')
    texture.needsUpdate = true
  }
  show(0)
  return { texture, show }
}
