import { Reveal } from './Reveal'

/**
 * Consistent section masthead: headline, optional note.
 *
 * No kicker and no 01–04 index: on this site a number means a citation,
 * so the sections don't spend numbers on an order the nav already shows.
 */
export function SectionHead({ title, note, align = 'left' }) {
  return (
    <header className={`sectionHead sectionHead--${align}`}>

      <h2 className="sectionHead__title">
        <Reveal mode="word" stagger={0.05}>
          {title}
        </Reveal>
      </h2>

      {note && <p className="sectionHead__note">{note}</p>}
    </header>
  )
}
