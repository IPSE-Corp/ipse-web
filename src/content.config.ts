import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const posts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/posts' }),
  schema: z.object({
    title: z.string(),
    section: z.enum(['articles', 'knowledge']),
    image: z.string(),
    excerpt: z.string(),
    order: z.number(),
    full: z.boolean(),
    author: z.string().optional(),
    date: z.string().optional(),
    video: z.string().optional(),
    note: z.string().optional(),
    external: z.string().optional(),
  }),
});

const pages = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/pages' }),
  schema: z.object({ title: z.string(), lede: z.string().optional(), image: z.string().optional() }),
});

export const collections = { posts, pages };
