import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const SANITY_QUERY_URL =
  'https://bw3vdidj.api.sanity.io/v2025-01-01/data/query/production';
const asset = z.object({
  src: z.url(),
  width: z.number(),
  height: z.number(),
});

const caseStudies = defineCollection({
  loader: async () => {
    const query = `*[_type == "caseStudy" && defined(slug.current)]{
      "id": slug.current, title, client, shortHeadline, longHeadline, summary, order, scope, stats,
      "image": image.asset->{ "src": url, "width": metadata.dimensions.width, "height": metadata.dimensions.height },
      "imageAlt": image.alt,
      "logo": logo.asset->{ "src": url, "width": metadata.dimensions.width, "height": metadata.dimensions.height }
    }`;
    const res = await fetch(
      `${SANITY_QUERY_URL}?query=${encodeURIComponent(query)}&perspective=published`,
    );
    if (!res.ok) throw new Error(`Sanity query failed: ${res.status}`);
    return (await res.json()).result;
  },
  schema: z.object({
    title: z.string(),
    client: z.string(),
    shortHeadline: z.string(),
    longHeadline: z.string(),
    summary: z.string(),
    order: z.number(),
    scope: z.array(z.string()),
    image: asset,
    imageAlt: z.string(),
    logo: asset.nullish(),
    stats: z.array(z.string()).min(1),
  }),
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
  benefits,
  engagements,
  checks,
  faqs,
  testimonials,
  clients,
};
