import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';
import type { APIContext } from 'astro';

export async function GET(context: APIContext) {
  const notes = (await getCollection('notes')).sort((a, b) => +b.data.date - +a.data.date);
  return rss({
    title: 'Keneth Ruiz — Notes',
    description: 'Building LLM agents that hold up in production.',
    site: context.site!,
    items: notes.map((n) => ({
      title: n.data.title,
      description: n.data.description,
      pubDate: n.data.date,
      link: `/notes/${n.id}/`,
    })),
  });
}
