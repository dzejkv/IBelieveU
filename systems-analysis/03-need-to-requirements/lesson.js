// Week 3 of "Systems Analysis & Design". Written part rendered by assets/written-lesson.js; the animated part
// (segments, playground, predict) comes from ../visuals.js and runs on assets/sad-engine.js.
// Every number below comes from the engine (tests/sad-engine.test.mjs checks them).
import { PREREQS } from '../prereqs.js';
import { visuals } from '../visuals.js';

export default {
  id: 'sad-03', course: 'systems-analysis', notes: 'notes.md', title: 'From Business Need to Requirements',
  ...visuals['sad-03'],
  objective: 'Write a **system request**, judge **technical, economic and organizational feasibility** (with ROI, break-even and NPV worked out by hand), and choose an analysis approach and a gathering technique to find the requirements.',
  question: 'The Pawtrail app costs more than it brings in during its first year. Is it still worth building, and how would you prove it?',
  explanation: `A project starts with a **business need**, not with technology: a pain (the coordinator spends all day on the phone), a new initiative, a new technology, or an idea from apps people already use. Someone in the business, the **project sponsor**, writes a **system request** with five parts: sponsor, business need, business requirements, business value, and special issues or constraints. Value is **tangible** when it can be measured (6 hours a week saved) and **intangible** when it cannot (owners trust the walkers more). Give a number whenever one exists.

The approval committee then asks three feasibility questions. **Technical**: can we build it? (risk grows with an unfamiliar business area, unfamiliar technology, a large project and many links to old systems). **Economic**: should we build it? (a cost-benefit analysis: cash flow, return on investment, break-even point and net present value). **Organizational**: if we build it, will they use it? (does it fit the strategy; do the champion, the managers and the users support it?). The study is revised after analysis and again after design.

Once approved, **requirements determination** begins, and it is hard: every stakeholder sees one part of the problem, and users describe symptoms, not causes. An analysis **approach** decides what to ask: problem analysis, root cause analysis, duration analysis, activity-based costing, informal benchmarking, outcome analysis, technology analysis or activity elimination. A gathering **technique** collects the answers: interviews, questionnaires, observation and document analysis. The result is a numbered, prioritized **requirements definition** that fixes the scope.`,
  terms: [
    { term: 'System request', def: 'Sponsor, business need, business requirements, business value, special issues. It says why and what, never how.' },
    { term: 'ROI', def: 'Return on investment: (total benefits − total costs) ÷ total costs.' },
    { term: 'Break-even point', def: 'The moment the cumulative cash flow turns positive: full years before it, plus the share of the next year still needed.' },
    { term: 'NPV', def: 'Net present value: each year\'s net cash flow divided by (1 + rate) to the power of the year, then added up. Money later is worth less than money now.' },
    { term: 'Project champion', def: 'A senior person outside IT who promotes the project and gives it time and resources.' },
    { term: 'As-is and to-be', def: 'The system the organization has today, and the one it wants. Analysis moves from one to the other.' },
    { term: 'Scope creep', def: 'Requirements keep being added until the system is never finished. Real but out-of-scope needs go on a list for a later release.' },
  ],
  diagrams: [{
    title: 'From business need to design',
    steps: [
      { label: 'Business need', sub: 'pain, initiative, technology, ideas from everyday apps' },
      { label: 'System request', sub: 'five parts, written by the sponsor' },
      { label: 'Feasibility', sub: 'technical · economic · organizational' },
      { label: 'Requirements', sub: 'approaches + techniques → requirements definition' },
      { label: 'System proposal', sub: 'to the committee again', kind: 'ok' },
    ],
  }],
  walkthroughIntro: 'Use the playground above. Each row says what to set and what the animation shows.',
  walkthrough: [
    { actor: 'You', screen: 'playground · Cost-benefit', action: 'Keep the rate at `10` and press **Run the cost-benefit analysis**.', expected: 'Net −22, 24, 24; running total −22, 2, 26. ROI **61.9%**, break-even after **1.92 years**, NPV **17.9**.' },
    { actor: 'You', screen: 'playground · Cost-benefit', action: 'Set the rate to `0` and run again.', expected: 'NPV **26.0**, exactly the plain total, because no future money is discounted. ROI and break-even do not change.' },
    { actor: 'You', screen: 'playground · Cost-benefit', action: 'Set the rate to `20` and run again.', expected: 'NPV drops to **12.2**. A higher rate shrinks the value of the later, positive years.' },
    { actor: 'You', screen: 'playground · Walker onboarding', action: 'Press **Duration analysis**, then **With parallel steps**.', expected: '150 minutes of work against 4800 minutes elapsed: **32 times** longer. In parallel, the longest chain is **125** minutes; the work is still 150.' },
    { actor: 'You', screen: 'playground · Business value', action: 'Press **Sort the statements**.', expected: '3 tangible (hours, missed walks, euros) and 2 intangible (trust, looking professional).' },
  ],
  behind: {
    title: 'Reference tables',
    tables: [
      { caption: 'The Pawtrail system request', head: ['Part', 'Content'], rows: [
        ['Sponsor', 'the owner of Pawtrail'],
        ['Business need', 'bookings arrive by phone and chat; the coordinator spends most of the day matching walkers by hand, and walks get missed'],
        ['Business requirements', 'owners book and cancel walks online; walkers accept walks and send a walk report; the coordinator sees every booking; card payment after each walk'],
        ['Business value', 'tangible: 6 hours a week saved, missed walks down from 9 to 2 a month, €1,500 a year less on paper; intangible: more trust, a more professional image'],
        ['Constraints', 'ready before the spring season; walkers use their own phones']] },
      { caption: 'Technical risk, factor by factor', head: ['Factor', 'Pawtrail', 'Risk'], rows: [
        ['Familiarity with the business', 'the team walks dogs itself', 'low'], ['Familiarity with the technology', 'first app with live maps', 'medium'],
        ['Project size', 'two developers, four months', 'low'], ['Compatibility', 'card payment service and a map service', 'medium']] },
      { caption: 'Choosing a gathering technique', head: ['', 'Interviews', 'Questionnaires', 'Observation', 'Document analysis'], rows: [
        ['Depth', 'high', 'medium', 'high', 'low'], ['Breadth', 'low', 'high', 'low', 'high'],
        ['User involvement', 'high', 'low', 'low', 'low'], ['Cost', 'medium', 'low', 'low (but slow)', 'low'], ['Good for', 'reasons and opinions', 'many people, many places', 'what really happens', 'the formal rules, quickly']] },
      { caption: 'Eight analysis approaches, one question each', head: ['Approach', 'Asks'], rows: [
        ['Problem analysis', 'what is wrong, and how would users fix it?'], ['Root cause analysis', 'what really causes it?'], ['Duration analysis', 'where does the time go?'],
        ['Activity-based costing', 'where does the money go?'], ['Informal benchmarking', 'how do others do it?'], ['Outcome analysis', 'what does the customer really want?'],
        ['Technology analysis', 'how could a new technology help?'], ['Activity elimination', 'what if we dropped this step?']] },
    ],
  },
  lab: {
    prerequisites: PREREQS,
    start: { head: ['Pawtrail idea', 'Year 1', 'Year 2', 'Year 3'], rows: [['GPS collars: benefits (€ thousands)', '10', '20', '20'], ['Development', '25', '0', '0'], ['Operations', '3', '3', '3']] },
    steps: [
      { actor: 'You', do: 'Fill in the net and the cumulative cash flow for each year.' },
      { actor: 'You', do: 'Work out ROI, the break-even point and the NPV at 10%. Round to one decimal (break-even to two).', predict: 'Before you calculate: will it break even inside year 2 or only in year 3?' },
      { actor: 'You', do: 'Pawtrail wants 90 answers to a questionnaire for owners. How many must it send on paper or by e-mail (30–50% come back), and how many on the web (5–30%)?' },
      { actor: 'You', do: 'Write one closed, one open and one probing question for an interview with a walker about the collars.' },
    ],
    expected: [
      { head: ['Year', 'Net', 'Cumulative'], rows: [['1', '−18', '−18'], ['2', '17', '−1'], ['3', '17', '16']] },
      { head: ['Result', 'Value', 'How'], rows: [['ROI', '47.1%', '(50 − 34) ÷ 34'], ['Break-even', '2.06 years', '2 + 1 ÷ 17: just inside year 3'], ['NPV at 10%', '10.5', '−16.4 + 14.0 + 12.8'], ['Questionnaires on paper', '180 to 300', '90 ÷ 0.5 and 90 ÷ 0.3'], ['Questionnaires on the web', '300 to 1800', '90 ÷ 0.3 and 90 ÷ 0.05']] },
    ],
    explain: 'After year 2 the running total is still −1, so break-even falls in year 3. Example interview questions: closed, "How many dogs do you walk on a busy day?"; open, "How do you keep track of where the dogs are now?"; probing, "Can you tell me about a time you lost sight of a dog?"',
  },
  checks: [
    { predict: true, q: 'Benefits stay the same, but the discount rate rises from 10% to 20%. What happens to the NPV?', options: ['It rises', 'It falls', 'It stays the same'], answer: 1, why: 'A higher rate divides the later, positive years by more. Observed in the playground: 17.9 at 10%, 12.2 at 20%.' },
    { q: 'Which feasibility question is "If we build it, will they use it?"', options: ['Technical', 'Economic', 'Organizational'], answer: 2, why: 'Organizational feasibility looks at strategic fit and at the champion, the managers and the users.' },
    { q: 'You need many opinions from owners all over town, cheaply. Which technique?', options: ['Interviews', 'Questionnaires', 'Observation'], answer: 1, why: 'Questionnaires have high breadth and low cost, at the price of less depth than interviews.' },
  ],
  misconception: {
    myth: 'A project that loses money in year 1 is not worth building.',
    truth: 'Development costs land early and benefits arrive later. Look at the whole period: ROI, break-even and NPV over three to five years, plus the intangible benefits that have no number.',
  },
};
