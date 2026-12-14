import { useLayoutEffect, useRef } from 'react'
import { gsap } from '../lib/gsap'
import { prefersReducedMotion } from '../lib/motionState'
import { PROFILE, HERO_CLAIMS } from '../data/content'
import { scrollToSection } from '../hooks/useSmoothScroll'
import { Cite, Notes } from '../components/Cite'

export function Hero({ ready }) {
  const root = useRef(null)

  useLayoutEffect(() => {
    if (!ready) return
    const el = root.current
    if (!el) return

    const reduced = prefersReducedMotion()

    const ctx = gsap.context(() => {
      const targets = '.hero__eyebrow, .hero__glyph, .hero__rule, .hero__subtitle, .hero__aside > *, .hero__cue'

      if (reduced) {
        gsap.set(targets, { clearProps: 'all' })
        return
      }

      // One entrance, about a second: the name rises out of its masks, the
      // rest fades up a few pixels. Explicit set() + to() rather than from():
      // a from() records the current state as its destination, and a
      // ScrollTrigger.refresh landing mid-tween can freeze the type off-screen.
      gsap.set('.hero__glyph', { yPercent: 110 })
      gsap.set('.hero__rule', { scaleX: 0, transformOrigin: 'left center' })
      gsap.set('.hero__eyebrow, .hero__subtitle, .hero__aside > *, .hero__cue', { y: 12, opacity: 0 })

      gsap
        .timeline({ defaults: { ease: 'out-expo' } })
        .to('.hero__eyebrow', { y: 0, opacity: 1, duration: 0.6 }, 0)
        .to('.hero__glyph', { yPercent: 0, duration: 0.9, stagger: { each: 0.02, from: 'start' } }, 0.05)
        .to('.hero__aside > *', { y: 0, opacity: 1, duration: 0.6, stagger: 0.06 }, 0.15)
        .to('.hero__rule', { scaleX: 1, duration: 0.8 }, 0.2)
        .to('.hero__subtitle, .hero__cue', { y: 0, opacity: 1, duration: 0.6 }, 0.3)
    }, el)

    return () => ctx.revert()
  }, [ready])

  const go = (e, href) => {
    e.preventDefault()
    scrollToSection(href)
  }

  return (
    <section className="hero" id="hero" ref={root}>
      <div className="hero__inner">
        <p className="hero__eyebrow mono">
          <span>{PROFILE.location}</span>
          <span>{PROFILE.cohort}</span>
        </p>

        <h1 className="hero__title">
          <span className="sr-only">
            {PROFILE.first} {PROFILE.last} — {PROFILE.role}
          </span>

          <span className="hero__line hero__line--a" aria-hidden="true">
            {Array.from(PROFILE.first.toUpperCase()).map((c, i) => (
              <span className="hero__glyphMask" key={`f-${i}`}>
                <span className="hero__glyph">{c}</span>
              </span>
            ))}
          </span>

          <span className="hero__line hero__line--b" aria-hidden="true">
            {Array.from(PROFILE.last.toUpperCase()).map((c, i) => (
              <span className="hero__glyphMask" key={`l-${i}`}>
                <span className="hero__glyph">{c}</span>
              </span>
            ))}
          </span>
        </h1>

        <div className="hero__rule" />

        <p className="hero__subtitle mono">Computer Engineering × Management</p>

        <div className="hero__foot">
          <div className="hero__aside">
            {/* Each claim carries a citation mark that points at the note
                below, and each note points at the work that backs it. */}
            <p className="hero__lede">
              {PROFILE.tagline}:{' '}
              {HERO_CLAIMS.map((c, i) => (
                <span key={c.text}>
                  <span className="hero__claim">{c.text}</span>
                  <Cite n={i + 1} />
                  {i < HERO_CLAIMS.length - 2 ? ', ' : i === HERO_CLAIMS.length - 2 ? ' and ' : ''}
                </span>
              ))}
              , from the data layer up to the interface. Currently reading {PROFILE.degree} at{' '}
              {PROFILE.school}, where I pair engineering with product thinking.
            </p>

            <Notes
              className="hero__notes"
              label="Where each claim is shown"
              items={HERO_CLAIMS.map((c) => ({ claim: c.text, note: c.note, href: c.href }))}
            />

            <div className="hero__actions">
              <a className="btn btn--primary" href="#work" onClick={(e) => go(e, '#work')}>
                <span>
                  View work
                  <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
                    <path
                      d="M8 3v10M3 8l5 5 5-5"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      fill="none"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
              </a>

              <a className="btn btn--ghost" href={PROFILE.resume} target="_blank" rel="noreferrer">
                <span>
                  Résumé
                  <span className="sr-only"> (opens in new tab)</span>
                </span>
              </a>
            </div>
          </div>

          <a className="hero__cue" href="#about" onClick={(e) => go(e, '#about')} aria-label="Scroll to about">
            <span className="mono">Scroll</span>
            <span className="hero__cueLine">
              <i />
            </span>
          </a>
        </div>
      </div>
    </section>
  )
}
