import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createTour } from '../scene/tour'
import { useReducedMotion } from './useReducedMotion'

/**
 * Connects React to the scroll itinerary and the 3D scene. Returns the stable
 * tour object, where the visitor is, and whether the page is running flat
 * (no WebGL). Three.js is only fetched here, after the page has rendered.
 */
export function useTour({ dark, paused }) {
  const [location, setLocation] = useState({ section: 0, next: 1 })
  const [tour] = useState(() => createTour(setLocation))
  const [flat, setFlat] = useState(false)
  const host = useRef(null)

  const reduced = useReducedMotion()

  useLayoutEffect(() => {
    document.documentElement.classList.toggle('reduced-motion', reduced)
    document.body.classList.toggle('night', dark)
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', dark ? '#0c0e14' : '#f4f2ed')
    Object.assign(tour, { dark, paused, reduce: reduced })
    tour.renderer?.wake()
  }, [tour, dark, paused, reduced])

  useEffect(() => {
    const listeners = new AbortController()
    const { signal } = listeners
    window.addEventListener('scroll', tour.position, { passive: true, signal })
    window.addEventListener('resize', tour.position, { signal })
    tour.position()

    // The scene letters its own textures, so it waits briefly for the fonts.
    const fonts = Promise.all(
      ['400 40px "Newsreader Variable"', '500 20px "Instrument Sans Variable"'].map((font) =>
        document.fonts.load(font)
      )
    ).catch(() => {})
    const patience = new Promise((resolve) => setTimeout(resolve, 1500))

    Promise.all([import('../scene/gallery'), Promise.race([fonts, patience])])
      .then(([{ gallery }]) => {
        if (signal.aborted) return
        tour.renderer = gallery(tour, host.current)
        tour.position()
      })
      .catch((error) => {
        console.error('The 3D scene could not start.', error)
        document.body.classList.add('flat')
        setFlat(true)
      })

    return () => {
      listeners.abort()
      tour.renderer?.dispose()
      tour.renderer = null
    }
  }, [tour])

  return { tour, host, flat, reduced, ...location }
}
