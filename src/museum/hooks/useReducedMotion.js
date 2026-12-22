import { useEffect, useState } from 'react'

const QUERY = '(prefers-reduced-motion: reduce)'

/**
 * One answer to "should this move?". Honours the OS setting, but `?motion=full`
 * opts back in and `?motion=reduced` previews the calm version (ADR-0003).
 */
function read() {
  const override = new URLSearchParams(window.location.search).get('motion')
  if (override === 'full') return false
  if (override === 'reduced') return true
  return window.matchMedia(QUERY).matches
}

export function useReducedMotion() {
  const [reduced, setReduced] = useState(read)
  useEffect(() => {
    const media = window.matchMedia(QUERY)
    const onChange = () => setReduced(read())
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [])
  return reduced
}
