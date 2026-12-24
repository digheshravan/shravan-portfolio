import { useCallback, useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { useTour } from './hooks/useTour'
import { Header } from './components/Header'
import { Footer } from './components/Footer'
import {
  About,
  Contact,
  Education,
  Experience,
  Home,
  Recognition,
  Skills,
} from './components/Chapters'
import { ProjectGrounds } from './components/ProjectGrounds'
import { IndexDialog, PreviewDialog } from './components/Dialogs'
import { ExhibitReader } from './components/ExhibitReader'
import { PROJECTS } from './data/exhibits'

/** The page's address with a project's link on the end, or without one. */
const address = (i) =>
  window.location.pathname + window.location.search + (PROJECTS[i] ? `#${PROJECTS[i].id}` : '')
const linked = () => PROJECTS.findIndex(({ id }) => `#${id}` === window.location.hash)

export function Museum() {
  const [dark, setDark] = useState(true)
  const [paused, setPaused] = useState(false)
  // Which exhibit the reader shows, or null while touring.
  const [reading, setReading] = useState(null)
  const [minimized, setMinimized] = useState(false)
  const [preview, setPreview] = useState({ project: 0, backLabel: 'Cancel' })

  const { tour, host, flat, reduced, section, next } = useTour({ dark, paused })
  const index = useRef(null)
  const previewDialog = useRef(null)
  // What to restore when the reader or the preview closes.
  const beforeReader = useRef(null)
  const beforePreview = useRef({ focus: null, fromIndex: false })

  const show = useCallback(
    (i) => {
      const opening = tour.state !== 'os'
      if (linked() !== (PROJECTS[i] ? i : -1)) {
        // Opening adds a step to the history, so Back closes the reader. The
        // tour keeps its own scroll position.
        if (opening) {
          window.history.scrollRestoration = 'manual'
          window.history.pushState({ reader: true }, '', address(i))
        } else window.history.replaceState(window.history.state, '', address(i))
      }
      if (opening) {
        beforeReader.current = document.activeElement
        tour.state = document.body.dataset.screen = 'os'
        document.body.classList.add('reading')
      }
      setMinimized(false)
      setReading(i)
    },
    [tour]
  )

  const leave = useCallback(() => {
    if (tour.state !== 'os') return
    // <main> has to stop being inert before focus can go back into it.
    flushSync(() => setReading(null))
    document.body.classList.remove('reading')
    tour.state = 'home'
    tour.position()
    if (window.history.state?.reader) window.history.back()
    else if (linked() >= 0) window.history.replaceState(null, '', address())
    const { current: opener } = beforeReader
    if (opener && opener !== document.body) opener.focus({ preventScroll: true })
    // Someone who arrived by link never pressed anything: go to the project's card.
    else
      requestAnimationFrame(() =>
        document.querySelector('#inspect').focus({ preventScroll: true })
      )
  }, [tour])

  // A link such as /#docmind opens that project, with the car already parked there.
  useEffect(() => {
    function follow() {
      const i = linked()
      if (i < 0) {
        leave()
        window.history.scrollRestoration = 'auto'
        return
      }
      document.querySelectorAll('dialog[open]').forEach((dialog) => dialog.close())
      tour.jump(i + 4, true)
      show(i)
    }
    if (linked() >= 0) follow()
    window.addEventListener('popstate', follow)
    return () => window.removeEventListener('popstate', follow)
  }, [tour, show, leave])

  useEffect(() => {
    const { title } = document
    if (PROJECTS[reading]) document.title = `${PROJECTS[reading].name} · Shravan Dige`
    return () => {
      document.title = title
    }
  }, [reading])

  const jump = useCallback(
    (stop) => {
      index.current.close()
      leave()
      tour.jump(stop)
    },
    [tour, leave]
  )

  const inspect = useCallback(() => {
    const card = document.querySelector('#stop')
    if (!card.hidden) show(Number(card.dataset.project))
  }, [show])

  // The laptop in the scene opens DocMind when it's clicked.
  useEffect(() => {
    tour.open = show
  }, [tour, show])

  const showGroup = useCallback(
    (group) => {
      tour.skillGroup = group
      tour.renderer?.wake()
    },
    [tour]
  )

  function openIndex() {
    index.current.showModal()
    index.current.scrollTop = 0
  }

  function openPreview(project) {
    const fromIndex = index.current.open
    beforePreview.current = { focus: document.activeElement, fromIndex }
    if (fromIndex) index.current.close()
    flushSync(() => setPreview({ project, backLabel: fromIndex ? 'Back to index' : 'Cancel' }))
    previewDialog.current.showModal()
    previewDialog.current.scrollTop = 0
  }

  function dismissPreview() {
    const { focus, fromIndex } = beforePreview.current
    previewDialog.current.close()
    if (fromIndex) index.current.showModal()
    if (focus?.isConnected) focus.focus({ preventScroll: true })
  }

  function openFromPreview() {
    previewDialog.current.close()
    show(preview.project)
  }

  useEffect(() => {
    function onKeyDown(event) {
      if (document.querySelector('dialog[open]')) return
      const plain = !(event.metaKey || event.ctrlKey || event.altKey || event.shiftKey)
      if (plain && tour.state !== 'os' && /^Arrow(Left|Right)$/.test(event.key)) {
        event.preventDefault()
        tour.step(event.key === 'ArrowRight' ? 1 : -1)
        return
      }
      if (event.key !== 'Escape') return
      const card = document.querySelector('#stop')
      if (tour.state === 'map' && !card.hidden) document.querySelector('#hideStop').click()
      else if (minimized) setMinimized(false)
      else leave()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [tour, leave, minimized])

  const wake = () => tour.renderer?.wake()
  const toggleTheme = () => setDark((d) => !d)
  const isReading = reading !== null

  return (
    <>
      <div ref={host} />
      <Header
        hidden={isReading}
        section={section}
        dark={dark}
        onJump={jump}
        onToggleTheme={toggleTheme}
        onOpenIndex={openIndex}
      />
      <main inert={isReading}>
        <Home onExplore={() => jump(3)} />
        <About onOpen={show} />
        <Skills onGroup={showGroup} onJump={jump} onOpen={show} />
        <ProjectGrounds onJump={jump} onInspect={inspect} />
        <Experience />
        <Recognition />
        <Education />
        <Contact />
      </main>
      <Footer
        hidden={isReading}
        next={next}
        paused={paused}
        canRotate={!reduced && !flat}
        onJump={jump}
        onTogglePause={() => setPaused((p) => !p)}
      />
      <ExhibitReader
        index={reading}
        minimized={minimized}
        onMinimize={() => setMinimized(true)}
        onShow={show}
        onLeave={leave}
        onPreview={openPreview}
        onOpenIndex={openIndex}
        onToggleTheme={toggleTheme}
      />
      <IndexDialog
        ref={index}
        section={section}
        onJump={jump}
        onPreview={openPreview}
        onClosed={wake}
      />
      <PreviewDialog
        ref={previewDialog}
        {...preview}
        onDismiss={dismissPreview}
        onOpen={openFromPreview}
        onClosed={wake}
      />
    </>
  )
}
