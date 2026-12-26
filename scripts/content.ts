/** @file Copy and links drawn into the profile's images. The wording follows soldunov.dev. */

/** An own product, shown as a card. `repo` is where its latest release is read from. */
export interface Product {
  readonly slug: string
  readonly title: string
  readonly platforms: string
  readonly note: string
  readonly repo: string
}

/** A client project, shown as a ruled row. `external` marks a link that leaves soldunov.dev. */
export interface ClientRow {
  readonly slug: string
  readonly title: string
  readonly note: string
  readonly external?: boolean
}

/** The hero's two marquee rows: the name row's chunks, and the sentence under it. */
export const HERO = {
  name: ['Philipp Soldunov', 'full-stack product engineer'],
  sentence: 'From sites and web apps to the MCP tools that connect your agents',
} as const

/** Section headings, each in two voices: ink, then mute. */
export const HEADINGS = {
  products: ['Own products', 'and open source'],
  clients: ['Client', 'work'],
  contact: ['Got something', 'to build?'],
} as const

/** Own products in reading order. */
export const PRODUCTS: readonly Product[] = [
  {
    slug: 'ensemblr',
    title: 'Ensemblr',
    platforms: 'macOS, Linux',
    note: 'A desktop app that runs coding agents in parallel Git worktrees and lets me review every diff.',
    repo: 'ensemblr-hq/ensemblr',
  },
  {
    slug: 'wye',
    title: 'Wye',
    platforms: 'Linux',
    note: 'A Linux app that opens each link in the browser or profile you choose, with rules for links you open often.',
    repo: 'psoldunov/wye',
  },
  {
    slug: 'skrepka',
    title: 'Skrepka',
    platforms: 'macOS, Linux',
    note: 'A clipboard manager that syncs copy history between Macs and Linux machines on the same network.',
    repo: 'psoldunov/skrepka',
  },
  {
    slug: 'token-station',
    title: 'Token Station',
    platforms: 'macOS, Linux',
    note: 'A menu bar and panel app that shows how much Claude Code and Codex usage you have left.',
    repo: 'psoldunov/token-station',
  },
]

/** Client rows in reading order. The last one leads to the full list. */
export const CLIENT_ROWS: readonly ClientRow[] = [
  { slug: 'yeco-connect', title: 'Yeco Connect', note: 'A partner platform with MCP tools for agents' },
  { slug: 'long-lane', title: 'Long Lane', note: 'A club and hotel site on Next.js and Sanity' },
  { slug: 'haartz', title: 'Haartz', note: 'A product finder for the Haartz catalog', external: true },
  { slug: 'all-work', title: 'All work', note: '' },
]

/** The label on the contact button. */
export const CONTACT_LABEL = 'Get in touch'
