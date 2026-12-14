import { scrollToSection } from '../hooks/useSmoothScroll'

/**
 * The site's signature, as two pieces: a citation mark beside a claim, and
 * the note it resolves to. A claim only gets a mark when there is evidence
 * to point at — a section of this page or a public source. Numbering
 * restarts in each section, like footnotes per chapter.
 */
export function Cite({ n }) {
  return (
    <sup className="cite" aria-hidden="true">
      {n}
    </sup>
  )
}

/** One note: the mark again, then a link to the evidence. `claim` is read
 *  out to screen readers in place of the visual mark. */
export function Note({ n, claim, note, href }) {
  const external = /^https?:/.test(href)

  const onClick = (e) => {
    if (external) return
    e.preventDefault()
    scrollToSection(href)
  }

  return (
    <>
      <span className="cite" aria-hidden="true">
        {n}
      </span>
      <a
        href={href}
        onClick={onClick}
        {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
      >
        {claim && <span className="sr-only">{claim}: </span>}
        {note}
        {external && <span className="sr-only"> (opens in new tab)</span>}
      </a>
    </>
  )
}

/** A list of notes, for a section that gathers its citations in one place. */
export function Notes({ items, label, className = '' }) {
  return (
    <ol className={`notes ${className}`.trim()} aria-label={label}>
      {items.map((item, i) => (
        <li key={item.note}>
          <Note n={i + 1} {...item} />
        </li>
      ))}
    </ol>
  )
}
