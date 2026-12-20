export const categories = ['docs', 'cli', 'product', 'templates', 'modules', 'solutions'] as const;
export type Category = (typeof categories)[number];
export type Entry = { group: Category; href: string; title: string; desc: string; body: string };
type Doc = { slug: string; title: string; desc: string; body: string };

export function mergeIndex(docs: Doc[], sections: Entry[], prefix: string): Entry[] {
  return [
    ...docs.map(({ slug, ...doc }): Entry => ({
      ...doc,
      group: slug.startsWith('cli/') ? 'cli' : 'docs',
      href: prefix + '/docs/' + slug,
    })),
    ...sections,
  ];
}

function normalize(s: string) {
  return s
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\s_./-]+/g, ' ')
    .trim();
}

export function prepareIndex(entries: Entry[]) {
  return entries.map((entry) => ({
    entry,
    title: normalize(entry.title),
    desc: normalize(entry.desc),
    path: normalize(entry.href.replace(/^\/en\//, '/')),
    body: normalize(entry.body),
  }));
}

const shortcuts = [
  '/docs/getting-started',
  '/docs/cli',
  '/agents',
  '/templates',
  '/modules',
  '/solutions',
];

export function results(
  index: ReturnType<typeof prepareIndex>,
  input: string,
  filter: Category | 'all' = 'all',
) {
  const q = normalize(input);
  const terms = q.split(' ');
  const groups = new Map<Category | 'quick', { entry: Entry; score: number }[]>();
  for (const { entry, title, desc, path, body } of index) {
    if (filter !== 'all' && filter !== entry.group) continue;
    let score = 0;
    if (!q && filter === 'all') {
      const i = shortcuts.indexOf(entry.href.replace(/^\/en\//, '/'));
      if (i < 0) continue;
      score = shortcuts.length - i;
    } else if (q) {
      if (title === q) score = 100;
      else if (entry.group === 'cli' && title === 'klz ' + q) score = 98;
      else if (entry.group === 'cli' && q.startsWith(title + ' ')) score = 96;
      else if (title.startsWith(q)) score = 90;
      else if (title.includes(q)) score = 80;
      else if (entry.group === 'cli' && q.startsWith('klz ')) continue;
      else if (path.endsWith(' ' + q) || path === q) score = 75;
      else if (desc.includes(q)) score = 65;
      else if (path.includes(q)) score = 55;
      else if (
        terms.every(
          (term) =>
            title.includes(term) || desc.includes(term) || path.includes(term) || body.includes(term),
        )
      ) {
        score = (body.includes(q) ? 25 : 10) + terms.filter((term) => title.includes(term)).length * 3;
      } else continue;
    }
    const key = !q && filter === 'all' ? 'quick' : entry.group;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push({ entry, score });
  }
  return Array.from(groups, ([group, hits]) => {
    hits.sort((a, b) => b.score - a.score);
    return {
      group,
      count: hits.length,
      best: hits[0].score,
      items: hits.slice(0, filter === 'all' && q ? 4 : undefined).map((h) => h.entry),
    };
  }).sort((a, b) => b.best - a.best);
}
