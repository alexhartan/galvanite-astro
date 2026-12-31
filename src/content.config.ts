import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const caseStudies = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/case-studies' }),
  schema: ({ image }) =>
    z.object({
      client: z.string(),
      title: z.string(),
      longHeadline: z.string(),
      summary: z.string(),
      order: z.number(),
      scope: z.array(z.string()),
      image: image(),
      imageAlt: z.string(),
      logo: image().optional(),
      stats: z.array(z.string()).min(1),
    }),
});

const stories = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/stories' }),
  schema: ({ image }) => {
    const parts = z.array(
      z.object({ text: z.string(), strong: z.boolean().default(false) }),
    );
    const picture = z.object({
      image: image(),
      alt: z.string(),
      video: z.string().optional(),
    });
    const side = picture.extend({
      label: z.string(),
      items: z.array(z.string()),
    });
    const quote = z.object({
      parts,
      name: z.string(),
      role: z.string(),
      photo: image(),
      pretty: z.boolean().default(false),
    });
    return z.object({
      title: z.string(),
      description: z.string(),
      hero: z.object({
        eyebrow: z.string(),
        heading: z.string(),
        lead: z.string(),
        cover: picture,
        facts: z
          .array(
            z.object({
              label: z.string(),
              value: z.string(),
              strong: z.boolean().default(false),
            }),
          )
          .length(4),
      }),
      before: z.object({
        eyebrow: z.string(),
        heading: parts,
        body: z.array(z.string()),
        shots: z.array(picture.extend({ caption: z.string() })),
      }),
      challenge: z.object({
        eyebrow: z.string(),
        heading: parts,
        lead: z.string(),
        conclusion: z.string(),
        picture,
      }),
      solutions: z
        .array(
          z.object({
            eyebrow: z.string(),
            heading: parts,
            body: z.string(),
            picture,
          }),
        )
        .optional(),
      transformation: z
        .object({
          heading: z.string(),
          caption: z.string(),
          before: side,
          after: side,
        })
        .optional(),
      brand: z
        .object({
          eyebrow: z.string(),
          heading: parts,
          body: z.string(),
          pictures: z.array(picture),
        })
        .optional(),
      quote,
      closingQuote: quote,
      impact: z.object({
        heading: z.string(),
        items: z.array(
          z.object({
            title: z.string(),
            summary: z.string(),
            art: z.enum(['voice', 'updates', 'growth']),
          }),
        ),
      }),
      next: z.object({
        eyebrow: z.string(),
        heading: z.string(),
        body: z.string(),
        note: z.string(),
        href: z.string(),
        picture,
      }),
      outcome: z.object({
        heading: parts,
        body: z.string(),
        picture: picture.optional(),
        stats: z
          .array(z.object({ value: z.string(), label: z.string() }))
          .optional(),
      }),
    });
  },
});

const benefits = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/benefits' }),
  schema: z.object({
    title: z.string(),
    order: z.number(),
    summary: z.string(),
    art: z.enum([
      'strategy',
      'contact',
      'build',
      'performance',
      'process',
      'tools',
    ]),
  }),
});

const engagements = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/engagements' }),
  schema: z.object({
    name: z.string(),
    order: z.number(),
    tier: z.enum(['standard', 'featured', 'premium']),
    audience: z.string(),
    pricePrefix: z.string().optional(),
    price: z.string(),
    duration: z.string(),
    features: z.array(z.string()),
  }),
});

const checks = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/checks' }),
  schema: z.object({
    order: z.number(),
    tag: z.string(),
    statement: z.string(),
  }),
});

const faqs = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/faqs' }),
  schema: z.object({
    order: z.number(),
    question: z.string(),
  }),
});

const testimonials = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/testimonials' }),
  schema: ({ image }) =>
    z.object({
      name: z.string(),
      order: z.number(),
      role: z.string(),
      quote: z.string(),
      photo: image(),
      caseStudyHref: z.string().optional(),
      hidden: z.boolean().default(false),
    }),
});

const clients = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/clients' }),
  schema: ({ image }) =>
    z.object({
      name: z.string(),
      order: z.number(),
      logo: image(),
      hidden: z.boolean().default(false),
      highlight: z
        .object({
          text: z.string(),
          href: z.string(),
          x: z.number(),
        })
        .optional(),
    }),
});

const legal = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/legal' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    updated: z.date(),
    intro: z.string(),
  }),
});

export const collections = {
  caseStudies,
  stories,
  benefits,
  engagements,
  checks,
  faqs,
  testimonials,
  clients,
  legal,
};
