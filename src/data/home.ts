export const booking = 'https://calendly.com/alexhartan/discovery';

export const sections = [
  { id: 'intro', label: 'Our Mission' },
  { id: 'work', label: 'Featured Work' },
  { id: 'testimonials', label: 'Client Wins', dark: true },
  { id: 'engagements', label: 'Engagements', dark: true },
  { id: 'why', label: 'Why Galvanite' },
  { id: 'faq', label: 'FAQ', dark: true },
] as const;

export type SectionId = (typeof sections)[number]['id'];

export const label = (id: SectionId) =>
  sections.find((section) => section.id === id)!.label;

export const hero = {
  eyebrow: 'Brand & Web Partner for Data/AI',
  lead: 'Making highly technical products',
  emphasis: 'feel inevitable',
  description:
    'A lean creative studio helping Seed to Series A startups make their product clear, compelling and easy to choose.',
  secondary: { label: 'Featured Work', href: '#work' },
};

export const mission = {
  statement: [
    { text: 'Brands and websites for great products that ' },
    { text: 'outgrew their story', strong: true },
    { text: '.' },
  ],
};

export interface Stat {
  icon: 'value' | 'speed' | 'growth';
  value: string;
  label: string;
  href: string;
}

export const wins: { heading: string; stats: Stat[] } = {
  heading: 'Recent Client Wins',
  stats: [
    {
      icon: 'value',
      value: '$120M+',
      label: 'Combined value of client exits,\nlast 2 years',
      href: 'case-study/tobiko/',
    },
    {
      icon: 'speed',
      value: '60 days',
      label: 'From rebrand and launch\nto successful exit',
      href: 'case-study/quotient-ai/',
    },
    {
      icon: 'growth',
      value: '3.62x',
      label: 'Boost in organic search traffic,\nwithin two months',
      href: 'case-study/lumenstream/',
    },
  ],
};

export const pricing = { heading: 'Closing the Gap' };

export const why = {
  heading: 'Why it works',
  contact: {
    heading: 'One point\nof contact',
    text: 'I keep the studio deliberately small, so you work with me directly, from the first call to launch. No account managers, no junior hand-offs, no telephone game. Vetted specialists join when needed, but strategy, design direction and quality always stay with me.',
    alt: 'Alex Hartan, founder of Galvanite',
    greeting: 'Hi, I’m Alex Hartan, founder of Galvanite.',
  },
};

export const check = {
  eyebrow: 'Brand & Website assessment',
  heading: 'Let’s see where the gap is',
  intro:
    'Check everything that applies, add your website URL on the right, and get your free Brand and Website Assessment delivered to your inbox.',
  introMobile:
    'Check everything that applies, add your website URL below, and get your free Brand and Website Assessment delivered to your inbox.',
  prompt: 'Add your website URL',
  message: 'Anything else?',
  issuesError: 'Please select at least one to get your report.',
  emailError: 'Please enter a valid email, like name@company.com',
  sent: 'Thank you! Your full report will soon be delivered to your inbox.',
  failed: 'Something went wrong. Please try again, or write to',
  contact: 'alex@galvanite.io',
  accessKey: '41e73341-1e75-4ef5-937f-0bec1e0b57fa',
};

export const faq = {
  heading: 'Common Questions',
  contact: {
    heading: 'Got another burning question?',
    text: 'Reach out and I’ll answer it myself.',
    alt: 'Alex Hartan, founder of Galvanite',
    cta: 'Ask Me Anything',
    href: 'mailto:alex@galvanite.io',
  },
};

export const closing = {
  lead: 'It’s time to build a brand',
  emphasis: 'worthy of your product',
  description:
    'Book a 30-minute discovery call. We look at your site together, find where the value gets lost, and agree on the first steps.',
};

export const footer = {
  statement: [
    { text: 'It’s time to build a brand ' },
    { text: 'worthy of your product', strong: true },
    { text: '.' },
  ],
  cta: { label: 'Book a Call', href: booking },
  links: [
    { label: 'Work', href: '#work' },
    { label: 'FAQ', href: '#faq' },
    { label: 'Privacy', href: 'legal/privacy-policy/' },
    { label: 'Contact', href: 'mailto:alex@galvanite.io' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/company/galvanite' },
  ],
  copyright: 'Galvanite. All rights reserved.',
};
