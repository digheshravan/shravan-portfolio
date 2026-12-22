import { useEffect, useRef, useState } from 'react'
import { ABOUT, EDUCATION, EXPERIENCE, LINKS, RECOGNITION, SKILLS } from '../data/chapters'
import { ExternalLink } from './ExternalLink'

function Records({ id, over, title, entries }) {
  return (
    <section className="chapter records" id={id}>
      <div className="intro">
        <div className="over">{over}</div>
        <h2>{title}</h2>
        <dl>
          {entries.map(([term, detail]) => (
            <div key={term}>
              <dt>{term}</dt>
              <dd>{detail}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}

export function Home({ onExplore }) {
  return (
    <section id="home">
      <div className="intro">
        <div className="over">Software &amp; applied AI</div>
        <h1>
          Shravan <br />
          Dige<span>.</span>
        </h1>
        <p>
          I build software that reads complex documents and shows you where each answer came
          from.
        </p>
        <div className="actions">
          <button className="solid" onClick={onExplore}>
            Explore projects <b aria-hidden="true">→</b>
          </button>
          <ExternalLink href={LINKS.resume}>Resume</ExternalLink>
        </div>
      </div>
    </section>
  )
}

export function About() {
  return (
    <section id="about">
      <div className="intro">
        <h2>About me</h2>
        {ABOUT.map((text) => (
          <p key={text}>{text}</p>
        ))}
        <ExternalLink href={LINKS.resume}>Read my resume</ExternalLink>
      </div>
    </section>
  )
}

export const Skills = () => (
  <Records id="skills" over="Skills" title="What I build with" entries={SKILLS} />
)

export function Experience() {
  return (
    <section className="chapter" id="experience">
      <div className="intro">
        <div className="over">Experience · {EXPERIENCE.period}</div>
        <h2>{EXPERIENCE.company}</h2>
        <h3>{EXPERIENCE.role}</h3>
        {EXPERIENCE.body.map((text) => (
          <p key={text}>{text}</p>
        ))}
      </div>
    </section>
  )
}

export const Recognition = () => (
  <Records
    id="recognition"
    over="Awards & certifications"
    title="Recognition"
    entries={RECOGNITION}
  />
)

export const Education = () => (
  <Records id="education" over="Academic background" title="Education" entries={EDUCATION} />
)

/** Copies the address, or selects it when the clipboard is unavailable. */
/** Copies `text`. If the browser refuses, `onFail` helps and returns a new label. */
export function CopyButton({ id, text, idle, onFail }) {
  const [label, setLabel] = useState(idle)
  const timer = useRef(0)
  useEffect(() => () => clearTimeout(timer.current), [])

  async function copy(event) {
    const button = event.currentTarget
    try {
      await navigator.clipboard.writeText(text)
      setLabel('Copied')
    } catch {
      setLabel(onFail(button))
    }
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setLabel(idle), 2000)
  }

  return (
    <button id={id} aria-live="polite" onClick={copy}>
      {label}
    </button>
  )
}

export function CopyEmail({ id, idle = 'Copy' }) {
  function select(button) {
    window.getSelection().selectAllChildren(button.parentElement.querySelector('.email'))
    return 'Selected'
  }
  return <CopyButton id={id} text={LINKS.email} idle={idle} onFail={select} />
}

export function Contact() {
  return (
    <section id="contact">
      <div className="intro">
        <div className="over">Contact · Mumbai, India</div>
        <h2>
          Let’s talk<span>.</span>
        </h2>
        <p>
          I’m interested in software and applied AI roles. If you’re hiring or have a project in
          mind, I’d love to hear from you.
        </p>
        <div className="mail">
          <a className="email" href={`mailto:${LINKS.email}`}>
            {LINKS.email} ↗
          </a>
          <CopyEmail id="copyMail" />
        </div>
        <div className="actions">
          <ExternalLink href={LINKS.github}>GitHub</ExternalLink>
          <ExternalLink href={LINKS.linkedin}>LinkedIn</ExternalLink>
          <ExternalLink href={LINKS.resume}>Resume</ExternalLink>
        </div>
      </div>
    </section>
  )
}
