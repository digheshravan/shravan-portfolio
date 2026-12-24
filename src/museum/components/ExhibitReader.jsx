import { useEffect, useRef, useState } from 'react'
import { ABOUT, LINKS } from '../data/chapters'
import { EXHIBITS, PROJECTS } from '../data/exhibits'
import { CopyButton, CopyEmail } from './Chapters'
import { ExhibitLab, INITIAL_LAB } from './ExhibitLab'
import { ExternalLink } from './ExternalLink'
import { Icon } from './Icon'

function Clock() {
  const read = () =>
    new Date().toLocaleTimeString('en-GB', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
    })
  const [time, setTime] = useState(read)
  useEffect(() => {
    const timer = setInterval(() => setTime(read()), 15000)
    return () => clearInterval(timer)
  }, [])
  return <time title="Time in Mumbai">{time}</time>
}

function ProjectArticle({ index, lab, onLab, onPreview, onLeave }) {
  const project = PROJECTS[index]
  const next = PROJECTS[index + 1]
  return (
    <>
      <div className="over">{project.tag}</div>
      <h2>{project.name}</h2>
      <div className="links">
        {project.demo && (
          <ExternalLink href={project.demo} className="primary">
            Live demo
          </ExternalLink>
        )}
        {project.repo ? (
          <ExternalLink href={project.repo}>View on GitHub</ExternalLink>
        ) : (
          <span>Design in progress</span>
        )}
        <CopyButton
          key={project.id}
          text={`${window.location.origin}/#${project.id}`}
          idle="Copy link"
          onFail={() => 'Copy it from the address bar'}
        />
      </div>
      <dl className="summary">
        <div>
          <dt>The problem</dt>
          <dd>{project.problem}</dd>
        </div>
        <div>
          <dt>{project.repo ? 'What I built' : 'What I’m building'}</dt>
          <dd>{project.built}</dd>
        </div>
        <div>
          <dt>Tech</dt>
          <dd>{project.stack}</dd>
        </div>
      </dl>
      <div className="experiment">
        <div className="labtop">
          <strong>{project.labTitle}</strong>
          <small>Interactive example · Sample data</small>
        </div>
        <ExhibitLab project={project.id} lab={lab} onChange={onLab} />
      </div>
      <div className="story">
        {project.story.map(({ title, body, code }) => (
          <div key={title}>
            <h3>{title}</h3>
            <p>{body}</p>
            {code && <ExternalLink href={code}>Read the code</ExternalLink>}
          </div>
        ))}
      </div>
      <div className="end">
        <button onClick={onLeave}>Back to grounds</button>
        {next && <button onClick={() => onPreview(index + 1)}>Preview {next.name} →</button>}
      </div>
    </>
  )
}

function PersonalArticle({ page, onLeave }) {
  return (
    <>
      <div className="over">{page.tag}</div>
      <h2>{page.name}</h2>
      {page.id === 'about' ? (
        ABOUT.map((text, i) => (
          <p key={text} className={i ? 'personal' : undefined}>
            {text}
          </p>
        ))
      ) : (
        <>
          <p>{page.description}</p>
          <div className="mail">
            <a className="email" href={`mailto:${LINKS.email}`}>
              {LINKS.email} ↗
            </a>
            <CopyEmail id="copy" idle="Copy email" />
            <p>
              <ExternalLink href={LINKS.github}>GitHub</ExternalLink> &nbsp;{' '}
              <ExternalLink href={LINKS.linkedin}>LinkedIn</ExternalLink>
            </p>
          </div>
        </>
      )}
      <div className="end">
        <ExternalLink href={LINKS.resume}>Resume</ExternalLink>
        <button onClick={onLeave}>Back to grounds →</button>
      </div>
    </>
  )
}

/** The desktop-style window that opens over the tour to read one exhibit. */
export function ExhibitReader({
  index,
  minimized,
  onMinimize,
  onShow,
  onLeave,
  onPreview,
  onOpenIndex,
  onToggleTheme,
}) {
  const [maximized, setMaximized] = useState(false)
  // Kept here so an example stays where the visitor left it between exhibits.
  const [lab, setLab] = useState(INITIAL_LAB)
  const first = useRef(null)
  const open = index !== null

  useEffect(() => {
    if (open) first.current.focus({ preventScroll: true })
  }, [open])

  if (!open) return null

  const exhibit = EXHIBITS[index]
  const isProject = index < PROJECTS.length
  const step = (by) => onShow((index + by + EXHIBITS.length) % EXHIBITS.length)
  const selected = (i) => ({
    className: i === index ? 'selected' : undefined,
    'aria-current': i === index ? 'true' : undefined,
    onClick: () => onShow(i),
  })

  return (
    <div
      id="os"
      className={[minimized && 'mini', maximized && 'max'].filter(Boolean).join(' ')}
    >
      <div className="menubar">
        <button ref={first} onClick={onLeave}>
          <strong>‹ &nbsp; Grounds</strong>
        </button>
        <button onClick={onOpenIndex}>Index</button>
        <button onClick={() => onShow(PROJECTS.length)}>About</button>
        <span className="flex" />
        <button id="wall" onClick={onToggleTheme}>
          Appearance
        </button>
        <Clock />
      </div>
      <div id="window">
        <div id="finder">
          <div className="lights">
            <button aria-label="Close exhibit" onClick={onLeave} />
            <button aria-label="Minimize" id="min" onClick={onMinimize} />
            <button
              aria-label="Toggle full screen window"
              id="max"
              onClick={() => setMaximized((m) => !m)}
            />
          </div>
          <button id="back" aria-label="Previous exhibit" onClick={() => step(-1)}>
            ‹
          </button>
          <button id="forward" aria-label="Next exhibit" onClick={() => step(1)}>
            ›
          </button>
          <strong id="filename">{exhibit.name}</strong>
          <span className="flex" />
          <button className="all" onClick={onOpenIndex}>
            All files
          </button>
        </div>
        <aside>
          <small>Projects</small>
          {EXHIBITS.map((item, i) => [
            i === PROJECTS.length && <small key="personal">Personal</small>,
            <button key={item.id} {...selected(i)}>
              <Icon path={item.icon} />
              {item.name}
            </button>,
          ])}
        </aside>
        {/* Keyed so a new exhibit starts at the top of its page. */}
        <article key={exhibit.id}>
          {isProject ? (
            <ProjectArticle
              index={index}
              lab={lab}
              onLab={setLab}
              onPreview={onPreview}
              onLeave={onLeave}
            />
          ) : (
            <PersonalArticle page={exhibit} onLeave={onLeave} />
          )}
        </article>
      </div>
      <div className="dock">
        {EXHIBITS.map((item, i) => (
          <button key={item.id} aria-label={item.name} title={item.name} {...selected(i)}>
            <Icon path={item.icon} />
          </button>
        ))}
      </div>
    </div>
  )
}
