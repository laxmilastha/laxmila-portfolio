/**
 * Every word that describes Laxmila lives here.
 * Edit this file to change the site; no component needs touching.
 */

export const profile = {
  first: 'Laxmila',
  last: 'Shrestha',
  role: 'QA Engineer',
  facets: ['Manual & API Testing', 'Fintech', 'AI-Assisted QA'],
  intro: 'I test the systems money moves through, from the first line of a requirement to the row it leaves in the database.',
}

/** Fill in the ones you want shown. Empty entries stay hidden. */
export const contact: { label: string; value: string; href: string }[] = [
  { label: 'Email', value: '', href: '' }, // e.g. value: 'you@example.com', href: 'mailto:you@example.com'
  { label: 'LinkedIn', value: '', href: '' },
  { label: 'GitHub', value: '', href: '' },
]

export const about = {
  statement:
    'In fintech, a small defect can move real money. So I read the requirement twice, try the path nobody drew, and check that the screen, the API and the database all tell the same story.',
  practice: [
    { name: 'Manual testing', level: 'Core', note: 'Functional, regression and exploratory testing, with cases that another tester can pick up and run.' },
    { name: 'API testing', level: 'Core', note: 'Requests, responses, status codes, auth and the error paths, mostly in Postman.' },
    { name: 'Fintech flows', level: 'Core', note: 'Approvals, limits, bulk uploads and transaction states, where order and permission matter.' },
    { name: 'AI-assisted QA', level: 'Growing', note: 'Using AI to draft scenarios and test data faster, then reviewing every line of it.' },
    { name: 'UI automation', level: 'Learning', note: 'Building up Playwright. I am comfortable with small suites, and still learning.' },
  ],
}

export type Stage = {
  id: 'requirement' | 'ui' | 'api' | 'database' | 'validation' | 'quality'
  name: string
  lead: string
  finding: string
}

export const journey = {
  title: 'Follow one payment',
  intro: 'A transfer of NPR 25,000 passes through six layers. I check it in each one.',
  stages: [
    { id: 'requirement', name: 'Requirement', lead: 'Before anything is built, I look for the sentence two people could read differently.', finding: 'Nothing says the approver must be someone else. I raise it before anyone builds it.' },
    { id: 'ui', name: 'UI', lead: 'Then the screen: every field at its limit, just under it and just over it.', finding: 'The form accepts a negative amount. The field needs a lower limit as well as an upper one.' },
    { id: 'api', name: 'API', lead: 'Behind the screen, I send what the form would never let me send.', finding: 'The same request sent twice creates two transfers. A repeat should return the first one.' },
    { id: 'database', name: 'Database', lead: 'A success message is a claim. The stored row is the evidence.', finding: 'The screen says 25,000.00 and the row says 2,500.00. A UI check alone would have passed this.' },
    { id: 'validation', name: 'Validation', lead: 'Expected against actual, for the rules the business cares about most.', finding: 'The maker approved their own transfer. That breaks the control the whole flow exists for.' },
    { id: 'quality', name: 'Quality', lead: 'Finally, a clear answer to the only question the team has: can this go out?', finding: 'Not yet. Each defect is logged with steps, evidence and severity, then retested after the fix.' },
  ] as Stage[],
}

export const pipeline = {
  title: 'AI drafts. I decide.',
  intro: 'Two strands run through my AI-assisted work. One is fast, one is accountable, and they cross at every step.',
  steps: [
    { name: 'Requirement analysis', ai: 'Summarises the document and lists gaps and open questions.', human: 'I keep the questions that matter and take them to the team.' },
    { name: 'Test scenario generation', ai: 'Drafts positive, negative and boundary scenarios.', human: 'I cut duplicates, fix wrong rules and add what only domain knowledge catches.' },
    { name: 'Test preparation', ai: 'Prepares test data variations and first-draft API requests.', human: 'I check the data is valid, safe to use and covers the rule.' },
    { name: 'Execution support', ai: 'Helps with repeatable checks and small scripts.', human: 'I run the exploratory passes and decide what a strange result means.' },
    { name: 'Result analysis', ai: 'Groups failures and drafts defect summaries.', human: 'I confirm the cause, set the severity and sign my name to it.' },
  ],
  demo: {
    title: 'Try the review step',
    requirement: 'A maker creates a transfer. A different user must approve it before money moves.',
    note: 'These five drafts were written for this page to show how I review. No live model is running.',
    drafts: [
      { text: 'A different user approves the pending transfer. Its status becomes Approved.', keep: true, why: 'The main path, with a result I can check.' },
      { text: 'The maker approves their own transfer. Its status becomes Approved.', keep: false, why: 'It reads well and has the rule backwards. This should be refused.' },
      { text: 'A different user rejects the transfer. No money moves.', keep: true, why: 'The rejection path needs proof too.' },
      { text: 'Verify that the approval system works correctly.', keep: false, why: 'Nobody could fail this test, so it tells us nothing.' },
      { text: 'Two approvers act at the same moment. The transfer is processed once.', keep: true, why: 'Easy to forget, and expensive to miss.' },
    ],
  },
}

/**
 * Chapters are ordered by scope. `when` and `where` are optional:
 * add real dates and employers and they appear on the timeline.
 */
export const experience: { name: string; text: string; tools?: string; when?: string; where?: string; next?: boolean }[] = [
  { name: 'Manual testing', text: 'Reading requirements, writing test cases and exploring by hand. Everything else is built on this.', tools: 'Test design, regression, defect reports' },
  { name: 'API testing', text: 'Moving below the screen to test the contract itself, including the requests a user could never send.', tools: 'Postman, JSON, auth and error paths' },
  { name: 'Fintech depth', text: 'Approvals, limits, bulk uploads and integrations, where a correct screen can still hide a wrong transaction.', tools: 'Approval flows, transaction states' },
  { name: 'Load and timing', text: 'First steps into what happens when two people click at once, or when many do.', tools: 'JMeter' },
  { name: 'AI-assisted QA', text: 'Bringing AI into analysis and scenario writing, with a review step I never skip.', tools: 'Prompted drafts, human review' },
  { name: 'Intelligent QA', text: 'Where I am heading: QA systems that learn from past defects and tell a tester where to look next.', next: true },
]

export type Plate = { petals: number; depth: number; harmonic: number; strands: number; paper: string; ink: string; ink2: string }

export type Project = {
  slug: string
  title: string
  kind: string
  summary: string
  challenge: string
  approach: string[]
  checks: { check: string; reason: string }[]
  takeaway: string
  plate: Plate
}

export const projects: Project[] = [
  {
    slug: 'maker-checker',
    title: 'Two people, one transfer',
    kind: 'Corporate banking approvals',
    summary: 'Testing maker and checker flows, where one user raises a change and another must approve it.',
    challenge: 'Approval flows look simple on a diagram. The risk sits in the combinations: who raised it, who can approve it, what the limit is, and what happens when someone changes their mind halfway.',
    approach: [
      'Mapped roles against actions, so that every permission had a case where it is allowed and one where it is refused.',
      'Followed each request through pending, approved, rejected and cancelled, on screen and through the API.',
      'Used JMeter to send approvals at the same moment and look for double processing.',
    ],
    checks: [
      { check: 'Maker tries to approve their own request', reason: 'Separation of duties' },
      { check: 'Two approvals arrive together', reason: 'Must process once' },
      { check: 'Amount sits exactly on the limit', reason: 'Boundary of authority' },
      { check: 'Request is cancelled while under review', reason: 'State must stay consistent' },
    ],
    takeaway: 'Testing roles in pairs finds more than testing screens one at a time.',
    plate: { petals: 8, depth: 0.42, harmonic: 3, strands: 30, paper: '#0D3A40', ink: '#DDE8E0', ink2: '#F0476B' },
  },
  {
    slug: 'payment-apis',
    title: 'One request, then a thousand',
    kind: 'Single and bulk payment APIs',
    summary: 'Checking transaction upload endpoints, from one clean request to a file full of awkward rows.',
    challenge: 'A single upload either works or fails. A bulk upload can do both at once, and the response has to say exactly which row did what.',
    approach: [
      'Built Postman collections that cover valid, invalid, missing and duplicated input.',
      'Prepared files with mixed rows, so good and bad records had to be handled side by side.',
      'Compared the response with the stored result, not only with the documentation.',
    ],
    checks: [
      { check: 'Same reference is submitted twice', reason: 'No duplicate payment' },
      { check: 'One bad row in a good file', reason: 'Clear, row-level errors' },
      { check: 'File is at the batch limit, then one over', reason: 'Boundary handling' },
      { check: 'Token has expired or is missing', reason: 'Access is refused cleanly' },
    ],
    takeaway: 'A good error message is a feature, and it deserves its own test cases.',
    plate: { petals: 13, depth: 0.3, harmonic: 5, strands: 26, paper: '#B0183F', ink: '#F8D5D6', ink2: '#DDE8E0' },
  },
  {
    slug: 'lending-integration',
    title: 'Where two systems meet',
    kind: 'Business lending integration',
    summary: 'Planning API and end-to-end scenarios for a lending product that connects two platforms.',
    challenge: 'In an integration, each side can be right on its own and still be wrong together. The work starts with agreeing on what each status means.',
    approach: [
      'Broke the API documentation into flows and logged open questions before testing began.',
      'Wrote scenarios for the handovers: what is sent, what comes back and who holds the truth.',
      'Covered timeouts, retries and late responses alongside the happy path.',
    ],
    checks: [
      { check: 'Response arrives after a timeout', reason: 'No lost or doubled loan' },
      { check: 'Status differs between systems', reason: 'One source of truth' },
      { check: 'Steps are called out of order', reason: 'Flow cannot be skipped' },
      { check: 'Required field is null, not missing', reason: 'Contract is precise' },
    ],
    takeaway: 'The best defect in an integration is the one found in the document.',
    plate: { petals: 5, depth: 0.45, harmonic: 2, strands: 34, paper: '#E3B65B', ink: '#08262A', ink2: '#B0183F' },
  },
  {
    slug: 'assisted-test-design',
    title: 'A first draft in minutes',
    kind: 'AI-assisted test design',
    summary: 'Exploring tools that turn a requirement into draft test cases, ready for a human to review.',
    challenge: 'Writing the obvious cases takes time away from finding the unusual ones. AI can write the obvious ones, as long as nobody mistakes a draft for coverage.',
    approach: [
      'Gave the tool past test cases as examples, so drafts follow a familiar structure.',
      'Asked for positive, negative and boundary cases separately to make gaps easier to see.',
      'Reviewed each draft against the requirement before it joined a suite.',
    ],
    checks: [
      { check: 'Expected result can be verified', reason: 'No vague cases' },
      { check: 'Rule matches the requirement', reason: 'AI can invert logic' },
      { check: 'Case is not a reworded copy', reason: 'Volume is not coverage' },
      { check: 'Test data holds no real customer details', reason: 'Privacy first' },
    ],
    takeaway: 'AI gives me a faster start. The judgement still has to be mine.',
    plate: { petals: 21, depth: 0.22, harmonic: 7, strands: 24, paper: '#C9DAD2', ink: '#0D3A40', ink2: '#B0183F' },
  },
]
