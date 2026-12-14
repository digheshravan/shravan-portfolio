import { useLayoutEffect, useRef } from 'react'
import { gsap } from '../lib/gsap'
import { prefersReducedMotion } from '../lib/motionState'
import { SKILLS } from '../data/content'
import { SectionHead } from '../components/SectionHead'
import { Cite, Note } from '../components/Cite'

export function Capabilities() {
  const root = useRef(null)

  useLayoutEffect(() => {
    const el = root.current
    if (!el) return
    if (prefersReducedMotion()) return

    const ctx = gsap.context(() => {
      // Each row is triggered on its own rather than as one batch, so the list
      // unrolls at the reader's pace: a short fade and rise, nothing more.
      gsap.utils.toArray('.skillRow').forEach((row) => {
        gsap.fromTo(
          row,
          { y: 16, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.7,
            ease: 'out-expo',
            scrollTrigger: { trigger: row, start: 'top 88%', once: true },
          }
        )
      })
    }, el)

    return () => ctx.revert()
  }, [])

  return (
    <section className="section skills" id="skills" ref={root} data-panel>
      <SectionHead
        title="What I build with"
        note="Grouped by what I can be handed, not by what I have read about"
      />

      {/* No hover state in React: the dimming of unhovered rows is done in CSS
          with :has(), which keeps the whole list a pure render. */}
      <div className="skills__list">
        {SKILLS.map((group, g) => (
          <article className="skillRow" key={group.id}>
            <div className="skillRow__head">
              <h3 className="skillRow__title">
                {group.group}
                {group.shown && <Cite n={g + 1} />}
              </h3>
            </div>

            <div className="skillRow__meta">
              <p className="skillRow__blurb">{group.blurb}</p>

              <ul className="skillRow__items">
                {group.items.map((item, i) => (
                  // --i drives the stagger delay purely in CSS.
                  <li key={item} style={{ '--i': i }}>
                    {item}
                  </li>
                ))}
              </ul>

              {group.shown && (
                <p className="notes skillRow__shown">
                  <Note n={g + 1} claim={group.group} {...group.shown} />
                </p>
              )}
            </div>

            <span className="skillRow__rule" aria-hidden="true">
              <i />
            </span>
          </article>
        ))}
      </div>
    </section>
  )
}
