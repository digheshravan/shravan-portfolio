import { PROJECTS, pad } from '../data/exhibits'
import { CHAPTERS, STOPS } from '../data/chapters'

// Where each project sits along the road, in units of one leg of the drive.
const ROUTE = [0, 1, 2.28, 4.16, 5.44]
const ROAD_LENGTH = 5.84

const $ = (s) => document.querySelector(s)
const clamp01 = (n) => Math.max(0, Math.min(1, n))

/**
 * The itinerary. The document's scroll position is the only source of truth:
 * `position()` turns it into `progress` (along the road) and `travel` (between
 * chapters), which the scene reads every frame. React hears only about the
 * changes it renders, through `onLocation`.
 */
export function createTour(onLocation) {
  let location = ''

  const tour = {
    renderer: null,
    state: 'home',
    progress: 0,
    travel: 0,
    dark: true,
    paused: false,
    reduce: false,
    // Which skill group is being looked at, or null.
    skillGroup: null,
    // Opens a project's page. React fills this in.
    open: null,
    station,
    showStop,
    jump,
    step,
    position,
  }

  /** Scroll offset of every stop, in the order of STOPS. */
  function targets() {
    const journey = $('#journey')
    const start = journey.offsetTop
    const step = (journey.offsetHeight - $('#map').offsetHeight) / ROAD_LENGTH
    const top = (id) => $('#' + id).offsetTop
    return [
      0,
      top('about'),
      top('skills'),
      ...ROUTE.map((d) => start + d * step),
      ...CHAPTERS.slice(4).map((c) => top(c.id)),
    ]
  }

  function jump(n, instant = tour.reduce) {
    if (tour.state === 'os') return
    tour.renderer?.resetStop()
    window.scrollTo({ top: targets()[n], behavior: instant ? 'instant' : 'smooth' })
  }

  /** Go one stop forward or back, for the arrow keys. */
  function step(by) {
    const t = targets()
    const y = window.scrollY
    const to = by > 0 ? t.findIndex((v) => v > y + 20) : t.findLastIndex((v) => v < y - 20)
    if (to >= 0) jump(to)
  }

  function position() {
    if (tour.state === 'os') return
    const t = targets()
    const y = window.scrollY

    let leg = 0
    while (leg < 4 && y >= t[4 + leg]) leg++
    const width = leg === 4 ? ((t[7] - t[6]) * 0.4) / 1.28 : t[4 + leg] - t[3 + leg]
    const limit = leg === 4 ? 0.45 : 1
    tour.progress = 1 + leg + Math.min(limit, Math.max(0, (y - t[3 + leg]) / width) * limit)

    // The project grounds hold still while the road is driven, so that chapter
    // has two edges: arriving and leaving.
    const stops = [...t.slice(0, 4), t[8] - $('#map').offsetHeight, ...t.slice(8)]
    const k = Math.max(
      0,
      stops.findLastIndex((v) => v <= y)
    )
    const resting = k === 3 || k === stops.length - 1
    tour.travel =
      k - (k > 3 ? 1 : 0) + (resting ? 0 : (y - stops[k]) / (stops[k + 1] - stops[k]))

    const chapter = CHAPTERS[Math.round(tour.travel)]
    tour.state = document.body.dataset.screen = chapter.id

    const scrollable = document.documentElement.scrollHeight - window.innerHeight
    $('#routeLine').style.transform = `scaleX(${clamp01(y / Math.max(1, scrollable))})`

    // Name the stop after the one filling the screen, never the one already on it.
    // On the road the stops are close together and the card says which is showing.
    const driving = y >= t[3] - 20 && y < t[7]
    const here = y + (driving ? 20 : window.innerHeight * 0.45)
    const next = Math.max(
      0,
      t.findIndex((v) => v > here)
    )
    const key = chapter.stop + ':' + next
    if (key !== location) {
      location = key
      onLocation({ section: chapter.stop, next })
    }

    // Without WebGL the scene can't say which exhibit the car has reached.
    if (!tour.renderer) {
      const stop = $('#stop')
      const current = Number(stop.dataset.project ?? -1)
      const reached = station(tour.progress - 2, current)
      if (reached < 0) {
        stop.hidden = true
        delete stop.dataset.project
      } else if (reached !== current) showStop(reached)
    }
    tour.renderer?.wake()
  }

  /** Between two stops, keep whichever one the visitor reached last. */
  function station(at, previous) {
    const last = PROJECTS.length - 1
    // Browsers round scroll positions, so arriving can read as a hair short.
    if (at < -0.32 || (at < -0.01 && previous < 0)) return -1
    const low = Math.max(0, Math.min(last, Math.floor(at)))
    const high = Math.max(0, Math.min(last, Math.ceil(at)))
    return Math.min(high, Math.max(low, previous))
  }

  /**
   * Swap the project card to exhibit `i`. All four copies are already in the
   * card, stacked in one grid cell, so its size (and the button under it)
   * never moves; only the `measure` class decides which one shows.
   */
  function showStop(i) {
    const stop = $('#stop')
    const copies = [...stop.querySelectorAll('.stopCopy')]
    const previous = stop.hidden ? -1 : Number(stop.dataset.project ?? -1)
    copies.forEach((copy, j) => {
      copy.getAnimations().forEach((a) => a.cancel())
      copy.classList.toggle('measure', j !== i)
      copy.setAttribute('aria-hidden', String(j !== i))
    })
    stop.hidden = false
    stop.dataset.project = i
    if (previous === i) return
    $('#stopStatus').textContent = `${PROJECTS[i].name}, project ${i + 1} of ${PROJECTS.length}`
    if (tour.reduce || previous < 0) return

    const shift = i > previous ? 12 : -12
    copies[previous].animate(
      [
        { opacity: 1, visibility: 'visible' },
        { opacity: 0, visibility: 'visible', transform: `translateY(${-shift}px)` },
      ],
      { duration: 145, easing: 'ease-in' }
    )
    copies[i].animate(
      [
        { opacity: 0, transform: `translateY(${shift}px)` },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 225, delay: 95, easing: 'ease-out', fill: 'backwards' }
    )
  }

  return tour
}

export const stopLabel = (n) => (n ? `${STOPS[n]} ↓` : 'Back to start ↑')
export const folio = (i) => `Project ${pad(i + 1)} / ${pad(PROJECTS.length)}`
