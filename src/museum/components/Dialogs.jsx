import { CHAPTERS, STOPS } from '../data/chapters'
import { PROJECTS, pad } from '../data/exhibits'
import { Icon } from './Icon'

/** True when a click landed on the dialog's backdrop rather than its panel. */
function onBackdrop(event) {
  if (event.target !== event.currentTarget) return false
  const r = event.currentTarget.getBoundingClientRect()
  const { clientX: x, clientY: y } = event
  return x < r.left || x > r.right || y < r.top || y > r.bottom
}

export function IndexDialog({ ref, section, onJump, onPreview, onClosed }) {
  const close = () => ref.current.close()
  return (
    <dialog
      id="index"
      ref={ref}
      aria-labelledby="toc"
      onClose={onClosed}
      onClick={(e) => onBackdrop(e) && close()}
    >
      <div className="top">
        <h2 id="toc">Index</h2>
        <button id="close" aria-label="Close index" onClick={close}>
          ×
        </button>
      </div>
      <div className="directory">
        <div>
          <h3>Portfolio</h3>
          <div id="chapters">
            {CHAPTERS.map(({ id, stop }, i) => (
              <button
                key={id}
                aria-current={section === stop ? 'location' : undefined}
                onClick={() => onJump(stop)}
              >
                <span>{pad(i + 1)}</span>
                {STOPS[stop]}
              </button>
            ))}
          </div>
        </div>
        <div>
          <h3>Project exhibits</h3>
          <div id="list">
            {PROJECTS.map((project, i) => (
              <button key={project.id} onClick={() => onPreview(i)}>
                <Icon path={project.icon} />
                <span>
                  <strong>{project.name}</strong>
                  <small>{project.tag}</small>
                </span>
                <b aria-hidden="true">↗</b>
              </button>
            ))}
          </div>
        </div>
      </div>
    </dialog>
  )
}

export function PreviewDialog({ ref, project: i, backLabel, onDismiss, onOpen, onClosed }) {
  const project = PROJECTS[i]
  return (
    <dialog
      id="preview"
      ref={ref}
      aria-labelledby="projectName"
      onClose={onClosed}
      onCancel={(e) => {
        e.preventDefault()
        onDismiss()
      }}
      onClick={(e) => onBackdrop(e) && onDismiss()}
    >
      <div className="top">
        <span id="meta" className="over">
          {pad(i + 1)} / {project.tag}
        </span>
        <button id="dismiss" aria-label="Close project preview" onClick={onDismiss}>
          ×
        </button>
      </div>
      <h2 id="projectName">{project.name}</h2>
      <p id="description">{project.description}</p>
      <div id="stack">{project.stack}</div>
      <div className="sample">
        <div className="over">Inside this exhibit</div>
        <p id="example">{project.inside}</p>
      </div>
      <div className="buttons">
        <button id="cancel" onClick={onDismiss}>
          {backLabel}
        </button>
        <button id="open" className="solid" onClick={onOpen}>
          Open exhibit <b aria-hidden="true">→</b>
        </button>
      </div>
    </dialog>
  )
}
