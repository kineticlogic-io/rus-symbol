// The guide's pages, in reading order. Each `file` is a page source in `docs/src/` and is built to
// the same name in `docs/`. The side menu, the previous/next links and the search index follow
// this order.
export interface GuidePage {
  file: string
  /** Name in the side menu and the previous/next links. */
  title: string
  /** The side menu's label above this page and the ones after it in the same group. */
  group?: string
}

export const PAGES: GuidePage[] = [
  { file: 'index.html', title: 'Overview' },
  { file: 'getting-started.html', title: 'Getting started' },
  { file: 'reading-the-symbols.html', title: 'Reading the symbols' },
  { file: 'command-posts.html', title: 'Command posts', group: 'Symbols' },
  { file: 'infantry-and-vehicles.html', title: 'Infantry and vehicles', group: 'Symbols' },
  { file: 'artillery-and-air-defence.html', title: 'Artillery and air defence', group: 'Symbols' },
  { file: 'aviation-and-specialists.html', title: 'Aviation and specialists', group: 'Symbols' },
  { file: 'fortifications.html', title: 'Fortifications', group: 'Symbols' },
  { file: 'graphics.html', title: 'Lines and areas', group: 'Symbols' },
  { file: 'battle-plan.html', title: 'Alder Ford', group: 'Symbols' },
  { file: 'headings-and-labels.html', title: 'Headings and labels', group: 'Using symbols' },
  { file: 'converter.html', title: 'Converter', group: 'Using symbols' },
  { file: 'playground.html', title: 'Playground', group: 'Using symbols' },
  { file: 'sources-and-conventions.html', title: 'Sources and conventions' },
  { file: 'api-reference.html', title: 'API reference' },
]
