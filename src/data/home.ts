export const sections = [
  { id: 'intro', label: 'Our Mission' },
  { id: 'work', label: 'Featured Work' },
  { id: 'testimonials', label: 'Testimonials', dark: true },
  { id: 'engagements', label: 'Pricing', dark: true },
  { id: 'why', label: 'Why Galvanite' },
  { id: 'faq', label: 'FAQ', dark: true },
] as const;

export type SectionId = (typeof sections)[number]['id'];

export const label = (id: SectionId) =>
  sections.find((section) => section.id === id)!.label;

export const hero = {
  eyebrow: 'Brand & Web Partner for Data/AI',
  lead: 'We make highly technical products',
  emphasis: 'feel inevitable',
  description:
    'A lean creative studio helping Seed to Series A startups make their product clear, compelling and easy to choose.',
};

export const mission = {
  statement: [
    { text: 'Brands and websites for great products that ' },
    { text: 'outgrew their story', strong: true },
    { text: '.' },
  ],
};

export const results = {
  lead: 'Recent',
  emphasis: 'Results',
  stats: [
    {
      value: '$120M+',
      label: 'Combined value of client exits,\nlast 2 years',
      href: '#',
    },
    {
      value: '60 days',
      label: 'From rebrand and launch\nto successful exit',
      href: '#',
    },
    {
      value: '3.62x',
      label: 'Boost in organic search traffic,\nwithin the first two months',
      href: '#',
    },
  ],
};

export const pricing = { heading: 'Ways to work together' };

export const testimonials = { heading: 'Testimonials' };

export const why = {
  heading: 'Built with intent',
  contact: {
    heading: 'One point\nof contact',
    text: 'I keep the studio deliberately small, so you work with me directly, from the first call to launch. No account managers, no junior hand-offs, no telephone game. Vetted specialists join when the scope needs them, but',
    emphasis: 'strategy, design direction and quality always stay with me.',
    alt: 'Alex Hartan, founder of Galvanite',
    greeting: 'Hi, I’m Alex Hartan, founder of Galvanite.',
  },
};

export const check = {
  heading: 'Assess your brand & website',
  description:
    'Select everything that rings true, and enter your company’s website to get started.',
};

export const faq = { heading: 'Common Questions' };

export const closing = {
  lead: 'It’s time to build a brand',
  emphasis: 'worthy of your product',
  description:
    'Book a 30-minute discovery call. We look at your site together, find where the value gets lost, and agree on the first steps.',
};

export const footer = {
  statement:
    'Galvanite helps fast-growing startups position themselves as market leaders through strategy, branding, and development.',
  cta: { label: 'Book a Call', href: '#contact' },
  email: 'hello@galvanite.com',
  linkedin: 'https://www.linkedin.com/company/galvanite',
  copyright: '©2026 Galvanite. All rights reserved.',
};
