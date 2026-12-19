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
    const media = z.object({
      label: z.string(),
      image: image().optional(),
      alt: z.string().default(''),
    });
    const card = z.object({ title: z.string(), text: z.string() });
    const side = z.object({
      title: z.string(),
      media,
      items: z.array(z.string()),
    });
    return z.object({
      client: z.string(),
      title: z.string(),
      description: z.string(),
      hero: z.object({
        lead: z.string(),
        emphasis: z.string(),
        description: z.string(),
      }),
      cover: media,
      facts: z.array(
        z.object({
          label: z.string(),
          value: z.string(),
          strong: z.boolean().default(false),
        }),
      ),
      problem: z.object({
        heading: z.string(),
        body: z.array(z.string()),
        shots: z.array(media.extend({ caption: z.string() })),
      }),
      position: z.object({
        label: z.string(),
        heading: z.string(),
        lead: z.string(),
        setAside: card,
        committed: card,
      }),
      decisions: z.object({
        heading: z.string(),
        items: z.array(
          z.object({ title: z.string(), body: z.array(z.string()), media }),
        ),
      }),
      compare: z.object({ heading: z.string(), before: side, after: side }),
      beyond: z.object({
        heading: z.string(),
        body: z.string(),
        media,
        quote: z.object({
          strong: z.string(),
          text: z.string(),
          name: z.string(),
          role: z.string(),
        }),
      }),
      results: z.object({
        label: z.string(),
        heading: z.string(),
        items: z.array(z.object({ title: z.string(), summary: z.string() })),
      }),
      exit: z.object({ heading: z.string(), text: z.string(), media }),
      testimonial: z.object({
        quote: z.string(),
        name: z.string(),
        role: z.string(),
        media,
      }),
      next: z.object({
        slug: z.string(),
        heading: z.string(),
        text: z.string(),
        link: z.string(),
      }),
      closing: z.object({ description: z.string(), note: z.string() }),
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
};
