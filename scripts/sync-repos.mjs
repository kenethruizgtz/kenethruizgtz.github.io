// Pulls the public repos of the account into src/data/repos.json so the site can list them.
// Runs before every deploy. If GitHub can't be reached, the last committed file is kept.
import { writeFile } from 'node:fs/promises';

const user = 'kenethruizgtz';
const headers = { 'User-Agent': 'portfolio-build', Accept: 'application/vnd.github+json' };
if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

try {
  const res = await fetch(`https://api.github.com/users/${user}/repos?per_page=100&sort=pushed`, { headers });
  if (!res.ok) throw new Error(`GitHub answered ${res.status}`);
  const repos = (await res.json())
    .filter((r) => !r.fork && !r.private && !r.archived)
    .map((r) => ({
      name: r.name,
      description: r.description ?? '',
      language: r.language ?? '',
      pushedAt: r.pushed_at,
      url: r.html_url,
      homepage: r.homepage ?? '',
      stars: r.stargazers_count,
    }));
  await writeFile(new URL('../src/data/repos.json', import.meta.url), JSON.stringify(repos, null, 2) + '\n');
  console.log(`repos.json: ${repos.length} repos`);
} catch (e) {
  console.warn(`sync-repos skipped: ${e.message}`);
}
