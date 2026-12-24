// The four public project exhibits. Every surface that shows a project (card,
// index, preview, reader) reads from here. Add `demo: 'https://…'` to a project
// to show a Live demo button at the top of its page.
export const PROJECTS = [
  {
    id: 'docmind',
    name: 'DocMind',
    tag: 'Document intelligence · 2026',
    year: '2026',
    short: 'Compare contract clauses or investigate competing findings across research papers.',
    description:
      'DocMind helps readers check what changed between two contracts and where research papers disagree. I built separate workflows because a contract review needs precise wording, while a literature review needs evidence from several sources.',
    problem:
      'It takes careful reading to see what changed between two contracts, or where research papers disagree.',
    built:
      'Two workflows. One puts matching clauses side by side. The other reviews up to 15 papers and checks them for conflicting findings.',
    stack: 'React, FastAPI, SQLAlchemy, ChromaDB, MiniLM, Llama 3.3',
    repo: 'https://github.com/digheshravan/DocMind',
    icon: 'M6 3h8l4 4v14H6ZM14 3v5h4M9 12h6M9 16h4',
    labTitle: 'Compare clauses',
    inside: 'Switch between contract clauses and compare the wording in two drafts.',
    story: [
      {
        title: 'Matching two contracts',
        body: 'The legal workflow classifies clauses and records their risk levels. For each clause in the first draft, it finds the first unused clause of the same type in the second. The model then compares the original wording. A change from 30 to 60 days’ notice is easier to check with both passages beside each other.',
        code: 'https://github.com/digheshravan/DocMind/blob/main/backend/app/services/comparison_service.py',
      },
      {
        title: 'A limit of matching by type',
        body: 'Two termination clauses can cover different situations. Pairing by category keeps the comparison focused, but a reviewer still needs to check the pairing. The service runs up to five comparisons at once to limit simultaneous model requests.',
      },
      {
        title: 'Reviewing up to 15 papers',
        body: 'The research workflow splits PDFs into overlapping passages and keeps the filename and passage number with each one. MiniLM turns the text into vectors locally, and ChromaDB retrieves passages relevant to the research topic. The pipeline drafts a review, checks pairs of papers for conflicting findings and suggests gaps for further reading.',
        code: 'https://github.com/digheshravan/DocMind/blob/main/backend/app/services/research_pipeline.py',
      },
    ],
  },
  {
    id: 'ipo-risk-decoder',
    name: 'IPO Risk Decoder',
    tag: 'In development · 2026',
    year: '2026',
    short: 'A planned tool for comparing how IPO filings describe risk.',
    description:
      'I’m designing a way to read the risk factors in a draft red herring prospectus, the document a company files ahead of an IPO. The aim is to help readers find the figures behind broad claims and decide which passages deserve a closer look.',
    problem:
      'An IPO filing can make a broad claim about risk while the figures that matter sit elsewhere in the text.',
    built:
      'Still in design: a tool that pulls out risk statements with their original passages and compares them across filings.',
    stack: 'Planned tools · Python and language models',
    repo: null,
    icon: 'M4 4v16h16M8 16v-4m5 4V6m5 10V9',
    labTitle: 'Read a sample disclosure',
    inside:
      'Read a sample disclosure, then reveal the concentration risk hidden in the numbers.',
    story: [
      {
        title: 'What the example shows',
        body: 'In the fictional disclosure above, the company describes strong customer relationships. The more useful detail is that three buyers account for 71% of revenue. The next question is how much of that total comes from the largest buyer. The excerpt doesn’t say.',
      },
      {
        title: 'Planned workflow',
        body: 'I plan to extract risk statements with their original passages, group them by topic and compare similar disclosures across filings. A reader should be able to inspect the wording and figures behind each flag.',
      },
      {
        title: 'How I’d check a flag',
        body: 'A meaningful comparison needs companies in similar businesses, the same reporting period and a consistent definition of concentration. I’d test the extraction against manually reviewed examples before relying on any severity score. This exhibit illustrates the design with sample text.',
      },
    ],
  },
  {
    id: 'medislot',
    name: 'MediSlot',
    tag: 'Clinic scheduling · 2025',
    year: '2025',
    short: 'Book a clinic appointment and follow the patient from check-in to consultation.',
    description:
      'I built MediSlot around the distinction between booking time at a clinic and waiting to see a doctor. A patient chooses a slot, a clinic assistant manages arrivals and the doctor can follow the queue for the day.',
    problem:
      'Booking time at a clinic and waiting to see the doctor are separate things, and both need tracking.',
    built:
      'An app where patients book a slot, assistants check them in and doctors follow the day’s queue.',
    stack: 'Flutter, Dart, Supabase, PostgreSQL',
    repo: 'https://github.com/digheshravan/doctor-apppointment-application',
    icon: 'M9 4h6v5h5v6h-5v5H9v-5H4V9h5Z',
    labTitle: 'Follow a clinic visit',
    inside: 'Request a slot, check in as the assistant and advance the queue as the doctor.',
    story: [
      {
        title: 'Booking a place',
        body: 'Patients can find a doctor on a map and see open slots. Each slot has a booking limit. When a patient submits a request, the app creates a pending appointment, increases the booking count and closes the slot once it reaches capacity.',
        code: 'https://github.com/digheshravan/doctor-apppointment-application/blob/main/lib/screens/patient/book_appointment.dart',
      },
      {
        title: 'Checking in',
        body: 'A queue token gives the clinic a separate way to track who is waiting. Staff can move a token from waiting to active to completed, or mark a missed turn. The queue service streams updates for the selected doctor, so the team can follow the order as it changes.',
        code: 'https://github.com/digheshravan/doctor-apppointment-application/blob/main/lib/services/queue_service.dart',
      },
      {
        title: 'After the consultation',
        body: 'The app also includes prescription and billing screens. A bill is linked to an appointment. Staff can confirm a cash payment, while the online payment flow is simulated.',
      },
    ],
  },
  {
    id: 'car-rental',
    name: 'Car rental',
    tag: 'Full-stack booking system · 2025',
    year: '2025',
    short: 'Request a car for a date range and follow the owner’s decision.',
    description:
      'I built an Angular and Spring Boot application where customers search for a car, choose rental dates and submit a request. The owner can manage listings and review requests. The two views share a booking record in MySQL.',
    problem:
      'Asking for a rental car doesn’t confirm it. The owner still has to agree to the dates.',
    built:
      'A booking system where customers request a car and the owner approves or rejects it, both working from one record.',
    stack: 'Angular, Spring Boot, Spring Data JPA, MySQL',
    repo: 'https://github.com/digheshravan/Car_Rental_System',
    icon: 'M4 17v-6l3-5h10l3 5v6ZM4 11h16M7 14h1m8 0h1M6 17v2m12-2v2',
    labTitle: 'Follow a rental request',
    inside: 'Request a three-day rental, then approve or reject it as the owner.',
    story: [
      {
        title: 'From search to price',
        body: 'Customers can filter by brand, fuel type, transmission and colour. When a request arrives, the server looks up the car’s daily rate and multiplies it by the days between the start and return dates. In this example, Monday to Thursday counts as three rental days.',
        code: 'https://github.com/digheshravan/Car_Rental_System/blob/main/src/main/java/com/project/Car_Rental_System/services/customer/CustomerServiceImpl.java',
      },
      {
        title: 'Who confirms the booking',
        body: 'A new request starts as pending. The owner reviews it and can approve or reject it. The customer’s booking history reads the updated status, so a submitted request and a confirmed rental are distinct steps.',
        code: 'https://github.com/digheshravan/Car_Rental_System/blob/main/src/main/java/com/project/Car_Rental_System/services/owner/OwnerServiceImpl.java',
      },
      {
        title: 'Keeping payment records together',
        body: 'The payment service associates an amount, method, timestamp and transaction reference with a booking and customer. That makes it possible to trace a recorded payment back to the rental it belongs to.',
      },
    ],
  },
]

// Personal pages the exhibit reader shows after the projects.
export const PERSONAL = [
  {
    id: 'about',
    name: 'About me',
    tag: 'Software developer',
    icon: 'M12 3a4 4 0 1 0 .01 8A4 4 0 0 0 12 3ZM4 21q0-7 8-7t8 7Z',
  },
  {
    id: 'contact',
    name: 'Contact',
    tag: 'Mumbai, India',
    description: 'Tell me what you’re building and where you think I could help.',
    icon: 'M3 5h18v14H3ZM3 6l9 7 9-7',
  },
]

export const EXHIBITS = [...PROJECTS, ...PERSONAL]
export const pad = (n) => String(n).padStart(2, '0')
