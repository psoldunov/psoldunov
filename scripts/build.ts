/**
 * @file Draws every image the README shows, in both themes, into `assets/`.
 *
 * @remarks `scripts/source` holds the site's own mosaics, saved from the canvases soldunov.dev draws, with a light set
 * made from them. The refresh workflow runs this file daily so the versions stay current.
 */

import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'
import { drawCard } from './card'
import { CLIENT_ROWS, CONTACT_LABEL, HEADINGS, PRODUCTS } from './content'
import { drawHero } from './hero'
import { latestRelease, type Release } from './releases'
import { drawHeading, drawKey, drawReadout, drawRow } from './strips'
import { THEMES, type Theme } from './svg'

/** Where the images go. */
const ASSETS = join(import.meta.dir, '../assets')

/**
 * Draws one theme's images.
 *
 * @param theme - Which theme.
 * @param releases - Latest release of each product, in the order of `PRODUCTS`.
 * @returns File names without theme or extension, each with its SVG.
 */
function drawTheme(theme: Theme, releases: readonly Release[]): Array<readonly [string, string]> {
  const newest = releases.reduce((best, { publishedAt }, index) => (publishedAt > releases[best].publishedAt ? index : best), 0)
  return [
    ['hero', drawHero(theme)],
    ['readout-base', drawReadout('Based in Cyprus', '35.1°N 33.4°E', false, theme)],
    ['readout-release', drawReadout('Latest release', `${PRODUCTS[newest].title} ${releases[newest].tag}`, false, theme)],
    ['readout-status', drawReadout('Status', 'Ready to talk projects', true, theme)],
    ...Object.entries(HEADINGS).map(([name, lines]) => [`heading-${name}`, drawHeading(lines, theme)] as const),
    ...PRODUCTS.map((product, index) => [`card-${product.slug}`, drawCard(product, releases[index].tag, index % 2 ? 'right' : 'left', theme)] as const),
    ...CLIENT_ROWS.map((row, index) => [`row-${row.slug}`, drawRow(row, index === CLIENT_ROWS.length - 1, theme)] as const),
    ['key-contact', drawKey(CONTACT_LABEL, theme).file],
  ]
}

const releases = await Promise.all(PRODUCTS.map(({ repo }) => latestRelease(repo)))
await mkdir(ASSETS, { recursive: true })
await Promise.all(
  THEMES.flatMap((theme) =>
    drawTheme(theme, releases).map(([name, file]) => Bun.write(join(ASSETS, `${name}-${theme.name}.svg`), file)),
  ),
)
