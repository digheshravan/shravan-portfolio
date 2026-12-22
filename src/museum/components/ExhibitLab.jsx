import { useEffect, useRef } from 'react'

// Small worked examples with sample data, one per project.
export const INITIAL_LAB = {
  clause: 0,
  flag: false,
  role: 0,
  time: -1,
  car: 0,
  status: 0,
  admin: false,
  queue: 0,
}

function Choice({ options, value, onChange }) {
  return (
    <div className="choice">
      {options.map((label, i) => (
        <button key={label} aria-pressed={value === i} onClick={() => onChange(i)}>
          {label}
        </button>
      ))}
    </div>
  )
}

const Action = ({ onClick, children }) => (
  <button className="toggle" onClick={onClick}>
    {children}
  </button>
)

const Row = ({ label, children }) => (
  <div className="row">
    <span>{label}</span>
    <strong>{children}</strong>
  </div>
)

const CLAUSES = [
  {
    name: 'Notice period',
    before: 'Either party may terminate with ',
    drafts: ['30 days', '60 days'],
    after: ' of notice.',
    change: '30 more days of notice',
  },
  {
    name: 'Renewal',
    before: 'This agreement renews for ',
    drafts: ['one year', 'two years'],
    after: '.',
    change: 'Term doubled',
  },
  {
    name: 'Payment',
    before: 'Invoices are due within ',
    drafts: ['45 days', '15 days'],
    after: ' of receipt.',
    change: '30 fewer days to pay',
  },
]

function ClauseLab({ lab, set }) {
  const clause = CLAUSES[lab.clause]
  return (
    <>
      <Choice
        options={CLAUSES.map((c) => c.name)}
        value={lab.clause}
        onChange={(clause) => set({ clause })}
      />
      <div className="pair">
        {['Earlier draft', 'Revised draft'].map((title, i) => (
          <div key={title}>
            <small>{title}</small>
            <p>
              {clause.before}
              <mark>{clause.drafts[i]}</mark>
              {clause.after}
            </p>
          </div>
        ))}
      </div>
      <Row label="Change">{clause.change}</Row>
    </>
  )
}

function DisclosureLab({ lab, set }) {
  const figure = 'Three buyers account for 71% of revenue.'
  return (
    <>
      <blockquote>
        “We maintain strong relationships with select customers.{' '}
        {lab.flag ? <mark>{figure}</mark> : figure}”
      </blockquote>
      <Action onClick={() => set({ flag: !lab.flag })}>
        {lab.flag ? 'Hide annotation' : 'Reveal the risk'}
      </Action>
      {lab.flag && (
        <Row label="Customer concentration">How would losing one buyer affect revenue?</Row>
      )}
    </>
  )
}

const TIMES = ['09:30', '10:00', '11:30']
// Each stage of the visit, with who moves it on (0 patient, 1 assistant, 2 doctor).
const VISIT = [
  { stage: 'Choose a time', hint: 'Start in Patient and choose a slot.' },
  {
    stage: 'Request pending',
    hint: 'Switch to Assistant to check the patient in.',
    role: 1,
    action: 'Check in',
  },
  {
    stage: 'Waiting · Token 07',
    hint: 'Switch to Doctor to call the next patient.',
    role: 2,
    action: 'Call patient',
  },
  {
    stage: 'In consultation',
    hint: 'The doctor can now finish the visit.',
    role: 2,
    action: 'Finish visit',
  },
  { stage: 'Completed', hint: 'This visit is complete.' },
]

function QueueLab({ lab, set }) {
  const { queue, role, time } = lab
  const visit = VISIT[queue]
  return (
    <>
      <Choice
        options={['Patient', 'Assistant', 'Doctor']}
        value={role}
        onChange={(role) => set({ role })}
      />
      <Row label="Clinic A · Tuesday">{visit.stage}</Row>
      {queue > 0 && <Row label="Appointment">{TIMES[time]}</Row>}
      {queue === 0 && role === 0 && (
        <>
          <Choice options={TIMES} value={time} onChange={(time) => set({ time })} />
          {time >= 0 && <Action onClick={() => set({ queue: 1 })}>Request slot</Action>}
        </>
      )}
      {visit.action && visit.role === role && (
        <Action onClick={() => set({ queue: queue + 1 })}>{visit.action}</Action>
      )}
      <p>
        <small>{visit.hint}</small>
      </p>
      {queue > 0 && <Action onClick={() => set({ queue: 0 })}>Reset example</Action>}
    </>
  )
}

const CARS = [
  { name: 'City hatchback', rate: 1800 },
  { name: 'Touring coupe', rate: 3200 },
]
const PENDING = 1
const REQUEST = ['', 'Pending', 'Approved', 'Rejected']
const rupees = (n) => '₹' + n.toLocaleString('en-IN')

function RentalLab({ lab, set }) {
  const { admin, status } = lab
  const car = CARS[lab.car]
  return (
    <>
      <Action onClick={() => set({ admin: !admin })}>
        {admin ? 'View as customer' : 'View as owner'}
      </Action>
      {admin && !status ? (
        <p>No requests yet. Submit one from the customer view.</p>
      ) : (
        <>
          {status ? (
            <Row label="Vehicle">{car.name}</Row>
          ) : (
            <Choice
              options={CARS.map((c) => c.name)}
              value={lab.car}
              onChange={(car) => set({ car })}
            />
          )}
          <Row label="Monday to Thursday">{rupees(car.rate)} × 3 days</Row>
          <Row label="Rental total">{rupees(car.rate * 3)}</Row>
          {status > 0 && <Row label="Request">{REQUEST[status]}</Row>}
          {status === PENDING && admin && (
            <div className="choice">
              <button onClick={() => set({ status: 2 })}>Approve</button>
              <button onClick={() => set({ status: 3 })}>Reject</button>
            </div>
          )}
          {status === 0 && (
            <Action onClick={() => set({ status: PENDING })}>Send request</Action>
          )}
          {status === PENDING && !admin && (
            <small>Review this request in the owner view.</small>
          )}
          {status > PENDING && (
            <Action onClick={() => set({ status: 0 })}>Reset example</Action>
          )}
        </>
      )}
    </>
  )
}

const LABS = {
  docmind: ClauseLab,
  'ipo-risk-decoder': DisclosureLab,
  medislot: QueueLab,
  'car-rental': RentalLab,
}

export function ExhibitLab({ project, lab, onChange }) {
  const root = useRef(null)
  const used = useRef(false)
  const Lab = LABS[project]

  // A step can remove the button that triggered it. Keep keyboard focus here.
  useEffect(() => {
    if (used.current && document.activeElement === document.body) {
      root.current.querySelector('.toggle, button')?.focus({ preventScroll: true })
    }
  }, [lab])

  const set = (patch) => {
    used.current = true
    onChange((current) => ({ ...current, ...patch }))
  }

  return (
    <div className="lab" ref={root} aria-live="polite">
      <Lab lab={lab} set={set} />
    </div>
  )
}
