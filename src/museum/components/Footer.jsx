import { stopLabel } from '../scene/tour'
import { GLYPHS, Icon } from './Icon'

export function Footer({ hidden, next, paused, canRotate, onJump, onTogglePause }) {
  const label = paused ? 'Resume rotation' : 'Pause rotation'
  return (
    <footer hidden={hidden}>
      <div className="progressTrack" aria-hidden="true">
        {/* tour.js scales this directly as the page scrolls. */}
        <div id="routeLine" />
      </div>
      <button
        id="motion"
        hidden={!canRotate}
        aria-label={label}
        title={label}
        onClick={onTogglePause}
      >
        <Icon path={paused ? GLYPHS.play : GLYPHS.pause} />
      </button>
      <button id="advance" onClick={() => onJump(next)}>
        {stopLabel(next)}
      </button>
    </footer>
  )
}
