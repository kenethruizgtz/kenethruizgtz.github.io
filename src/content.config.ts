import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const work = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/work' }),
  schema: z.object({
    title: z.string(),
    short: z.string(),
    client: z.string(),
    order: z.number(),
    repo: z.string(),
    oneLiner: z.string(),
    domain: z.string(),
    stack: z.array(z.string()),
    metrics: z.array(z.object({ label: z.string(), value: z.string() })),
    iterations: z.array(z.object({ label: z.string(), passed: z.number(), total: z.number() })),
    evalNote: z.string(),
    pipeline: z.array(z.object({ step: z.string(), owner: z.enum(['model', 'code', 'human']), note: z.string() })),
    run: z.string(),
    files: z.array(z.object({ path: z.string(), line: z.number().optional(), note: z.string() })),
  }),
});

const notes = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/notes' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
  }),
});

export const collections = { work, notes };
