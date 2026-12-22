import { NAV } from '../data/chapters'
import { GLYPHS, Icon } from './Icon'

export function Header({ hidden, section, dark, onJump, onToggleTheme, onOpenIndex }) {
  return (
    <header hidden={hidden}>
      <button className="wordmark" onClick={() => onJump(0)} aria-label="Shravan Dige home">
        <span className="mark" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        Shravan Dige
      </button>
      <nav aria-label="Main">
        {NAV.map(({ label, stop }) => (
          <button
            key={stop}
            onClick={() => onJump(stop)}
            aria-current={section === stop ? 'location' : undefined}
          >
            {label}
          </button>
        ))}
      </nav>
      <div className="utilities">
        <button id="night" aria-label="Dark theme" aria-pressed={dark} onClick={onToggleTheme}>
          <Icon path={dark ? GLYPHS.sun : GLYPHS.moon} />
        </button>
        <button
          className="indexKey"
          aria-haspopup="dialog"
          aria-controls="index"
          onClick={onOpenIndex}
        >
          <span aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </span>
          Index
        </button>
      </div>
    </header>
  )
}
