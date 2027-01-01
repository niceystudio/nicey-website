/** The homepage FAQ ("Before you book a call"). Faq.astro shows it and HomeA.astro puts the same text in FAQPage JSON-LD. */
export const homeFaqs = [
  {
    q: 'What does the free audit need from us?',
    a: 'Your Figma file. Repo access is optional. With it, we also check your tokens against the code.',
  },
  {
    q: 'How much does it cost?',
    a: 'The audit is free. Projects have a fixed price, and Embedded partner has one price a month. Both are on the packages page.',
  },
  {
    q: 'We have a live product with legacy code. Can you still help?',
    a: 'That is most of our work. We migrate in slices, so your team keeps shipping.',
  },
  {
    q: 'How does this work with our coding agents?',
    a: 'Every token and component gets one line in Figma and its contract in code. One rules file tells your agents how to use them. Their screens pass the same review as your team’s.',
  },
  {
    q: 'Who maintains the system after you leave?',
    a: 'Your team, with the docs and routine we set up. Or we stay on as your embedded partner, monthly.',
  },
];
