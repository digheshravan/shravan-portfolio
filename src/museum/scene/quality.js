/** From sharpest to lightest. `sharpness` scales the drawing resolution. */
const LEVELS = [
  { name: 'full', sharpness: 1, shadows: true },
  { name: 'lighter', sharpness: 0.75, shadows: true },
  { name: 'lite', sharpness: 0.62, shadows: false },
]

const SETTLE = 24 // Frames ignored after starting or changing level.
const SAMPLE = 45 // Frames measured before deciding.
const TOO_SLOW = 24 // Milliseconds a typical frame may take (about 42 a second).

/**
 * How much detail this device can draw smoothly. Weaker devices start one level
 * down, and anything that still runs slowly steps down again. It never steps
 * back up, so the picture can't flicker between levels. `?scene=lite` and
 * `?scene=full` fix the level, for testing.
 */
export function createQuality() {
  const asked = new URLSearchParams(window.location.search).get('scene')
  const { deviceMemory = 8, hardwareConcurrency = 8 } = navigator
  let level = deviceMemory <= 4 || hardwareConcurrency <= 4 ? 1 : 0
  if (asked === 'full') level = 0
  if (asked === 'lite') level = LEVELS.length - 1
  const fixed = asked === 'full' || asked === 'lite'
  let wait = SETTLE
  let frames = []

  return {
    get current() {
      return LEVELS[level]
    },
    /** Record the time since the last frame. Returns true if the level dropped. */
    measure(ms) {
      // A long gap is a hidden tab or a pause, not a slow frame.
      if (fixed || level === LEVELS.length - 1 || ms > 400) return false
      if (wait) {
        wait--
        return false
      }
      frames.push(ms)
      if (frames.length < SAMPLE) return false
      const typical = frames.sort((a, b) => a - b)[SAMPLE >> 1]
      frames = []
      if (typical <= TOO_SLOW) return false
      level++
      wait = SETTLE
      return true
    },
  }
}
