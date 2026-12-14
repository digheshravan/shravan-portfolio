import { useLayoutEffect, useRef, useState } from 'react'
import { gsap } from '../lib/gsap'
import { prefersReducedMotion } from '../lib/motionState'
import { PROFILE } from '../data/content'
import { Reveal } from '../components/Reveal'

const LINKS = [
  { label: 'Email', value: PROFILE.email, href: `mailto:${PROFILE.email}`, copy: true },
  { label: 'Phone', value: PROFILE.phone, href: `tel:${PROFILE.phoneHref}` },
  { label: 'LinkedIn', value: '/in/shravan-dige', href: PROFILE.linkedin, external: true },
  { label: 'GitHub', value: '@digheshravan', href: PROFILE.github, external: true },
  // It opens in a new tab, so it says "Open", not "Download".
  { label: 'Résumé', value: 'Open PDF', href: PROFILE.resume, external: true },
]

export function Contact() {
  const root = useRef(null)
  // 'idle' | 'copied' | 'failed' — announced through the live region below,
  // since a screen reader won't reliably read a button relabelling itself.
  const [copyState, setCopyState] = useState('idle')

  useLayoutEffect(() => {
    const el = root.current
    if (!el) return
    if (prefersReducedMotion()) return

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.contact__row',
        { y: 16, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          stagger: 0.08,
          ease: 'out-expo',
          scrollTrigger: { trigger: '.contact__links', start: 'top 86%', once: true },
        }
      )


      gsap.fromTo(
        '.footer__col',
        { y: 16, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1,
          stagger: 0.08,
          ease: 'out-expo',
          scrollTrigger: { trigger: '.footer', start: 'top 92%', once: true },
        }
      )
    }, el)

    return () => ctx.revert()
  }, [])

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email)
      setCopyState('copied')
    } catch {
      // Clipboard can be blocked; say so rather than failing silently — the
      // address is right beside the button to copy by hand.
      setCopyState('failed')
    }
    setTimeout(() => setCopyState('idle'), 2500)
  }

  return (
    <section className="section contact" id="contact" ref={root} data-panel>
      <div className="contact__inner">
        <p className="contact__kicker mono">
          <i className="dot" /> Available for internships and freelance work in 2026
        </p>

        <h2 className="contact__title">
          <Reveal mode="word" stagger={0.06}>
            Have a role or a project in mind? Write to me
          </Reveal>
        </h2>

        <div className="contact__cta">
            <a
              className="contact__mail"
              href={`mailto:${PROFILE.email}`}
              data-cursor-label="Email"
            >
              <span>
                {PROFILE.email}
                <i className="contact__mailLine" />
              </span>
            </a>

          <button className="contact__copy" onClick={copyEmail} data-cursor>
            {copyState === 'copied' ? 'Copied' : copyState === 'failed' ? 'Copy blocked' : 'Copy address'}
          </button>
          <span className="sr-only" role="status">
            {copyState === 'copied'
              ? 'Email address copied'
              : copyState === 'failed'
                ? 'Copy was blocked by the browser — select the address to copy it'
                : ''}
          </span>
        </div>

        <div className="contact__links">
          {LINKS.map((l) => (
            <a
              className="contact__row"
              key={l.label}
              href={l.href}
              target={l.external ? '_blank' : undefined}
              rel={l.external ? 'noreferrer' : undefined}
              data-cursor
            >
              <span className="contact__rowLabel mono">{l.label}</span>
              <span className="contact__rowValue">
                {l.value}
                {l.external && <span className="sr-only"> (opens in new tab)</span>}
              </span>
              <span className="contact__rowArrow" aria-hidden="true">
                <svg viewBox="0 0 16 16" width="16" height="16">
                  <path
                    d="M3 13L13 3M13 3H5M13 3v8"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </a>
          ))}
        </div>
      </div>

      <footer className="footer">
        <div className="footer__col">
          <span className="mono">Based in</span>
          <p>{PROFILE.location}</p>
        </div>
        <div className="footer__col">
          <span className="mono">Studying</span>
          <p>
            {PROFILE.degree}
            <br />
            {PROFILE.school} · {PROFILE.cohort}
          </p>
        </div>
        <div className="footer__col">
          <span className="mono">Built with</span>
          <p>React · Three.js · GSAP · Lenis</p>
        </div>
        <div className="footer__col footer__col--end">
          <span className="mono">© {new Date().getFullYear()}</span>
          <p>
            {PROFILE.first} {PROFILE.last}
          </p>
        </div>
      </footer>
    </section>
  )
}
