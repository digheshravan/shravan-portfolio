export const GLYPHS = {
  sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5M19 19l-1.5-1.5M5 19l1.5-1.5M19 5l-1.5 1.5',
  moon: 'M20 15A9 9 0 0 1 9 4a8.8 8.8 0 1 0 11 11Z',
  play: 'M7 4l12 8-12 8Z',
  pause: 'M8 5v14M16 5v14',
}

export function Icon({ path }) {
  return (
    <svg
      width="22"
      height="22"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={path} />
    </svg>
  )
}
