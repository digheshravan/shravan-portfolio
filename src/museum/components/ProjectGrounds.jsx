import { memo } from 'react'
import { PROJECTS, pad } from '../data/exhibits'
import { folio } from '../scene/tour'

/**
 * The drive past the four exhibits. The scene and `tour.js` own this subtree's
 * visibility, opacity, pin positions and active card, so it is memoised and
 * takes only stable callbacks: a re-render must never fight those writes.
 */
export const ProjectGrounds = memo(function ProjectGrounds({ onJump, onInspect }) {
  return (
    <div id="journey">
      <section id="map" aria-label="Project grounds">
        <div id="groundsTitle">
          <h2>Project grounds</h2>
          <p>Scroll to drive or select an exhibit.</p>
        </div>
        <div id="labels">
          {PROJECTS.map((project, i) => (
            <button
              key={project.id}
              aria-label={`Visit ${project.name}`}
              onClick={() => onJump(i + 4)}
            >
              {pad(i + 1)}
            </button>
          ))}
        </div>
        <p id="stopStatus" className="sr-only" role="status" />
        <div id="stop" hidden>
          <button id="hideStop" aria-label="Close project preview">
            ×
          </button>
          <button id="inspect" onClick={onInspect}>
            <span className="copyFrame">
              {PROJECTS.map((project, i) => (
                <span key={project.id} className="stopCopy measure" aria-hidden="true">
                  <span className="folio">
                    <span>{folio(i)}</span>
                    <span className="stopYear">{project.year}</span>
                  </span>
                  <span className="stopTitle">{project.name}</span>
                  <span className="stopDesc">{project.short}</span>
                </span>
              ))}
            </span>
            <span className="detail">
              View details <span aria-hidden="true">↗</span>
            </span>
          </button>
        </div>
      </section>
    </div>
  )
})
