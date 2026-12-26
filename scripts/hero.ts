/**
 * @file The hero: the name runs under the tiled portrait, the sentence runs over it, and now and then strips of
 * the portrait slip sideways like a bad signal. Nothing but the portrait itself is ever drawn on it.
 */

import { HERO } from './content'
import { asterisk, embed, svgFile, type Theme } from './svg'
import { round, setLine, type TextStyle } from './type'

/** Height of the image in pixels. The README sets the same number. */
export const HERO_HEIGHT = 460

/** One portrait tile in pixels. */
const TILE = 14

/** The portrait's grid, as cut on the site. */
const GRID = { columns: 26, rows: 32 }

/** Space above the portrait. */
const PORTRAIT_TOP = 6

/** Type of the name row, the site's first display step. */
const NAME: TextStyle = { face: 'semibold', size: 104, tracking: -0.065 }

/** Type of the sentence row, the site's second display step. */
const SENTENCE: TextStyle = { face: 'regular', size: 56, tracking: -0.045 }

/** Baselines of the two rows. */
const BASELINES = { name: 142, sentence: 404 }

/** Seconds between two rounds of the glitch. */
const CYCLE = 8

/** A strip of portrait tiles that slips. `from` and `to` are columns, `slip` is how many tiles its picture moves. */
interface Strip {
  readonly at: number
  readonly row: number
  readonly rows: number
  readonly from: number
  readonly to: number
  readonly slip: number
}

/** The strips in two bursts, one early and one late in the cycle. */
const STRIPS: readonly Strip[] = [
  { at: 2, row: 11, rows: 2, from: 3, to: 24, slip: 2 },
  { at: 2.08, row: 5, rows: 1, from: 6, to: 21, slip: -2 },
  { at: 2.14, row: 17, rows: 1, from: 5, to: 23, slip: -1 },
  { at: 2.2, row: 22, rows: 2, from: 8, to: 24, slip: 3 },
  { at: 5.6, row: 19, rows: 2, from: 4, to: 22, slip: -2 },
  { at: 5.66, row: 8, rows: 1, from: 4, to: 24, slip: 1 },
  { at: 5.74, row: 14, rows: 1, from: 8, to: 25, slip: 3 },
  { at: 5.8, row: 26, rows: 1, from: 10, to: 22, slip: -2 },
]

/** Percent of the image over which the rows fade out at each side. */
const EDGE = 7

/** One marquee unit: its words, its asterisks and the distance after which it repeats. */
interface Unit {
  readonly words: string
  readonly stars: string
  readonly width: number
}

/**
 * Sets marquee chunks in a row, each followed by a blue asterisk.
 *
 * @param chunks - The words of each chunk.
 * @param style - Type of the row.
 * @param y - Baseline.
 * @param fill - Ink.
 * @returns One repeating unit.
 */
function marqueeUnit(chunks: readonly string[], style: TextStyle, y: number, fill: string): Unit {
  const gap = style.size * 0.4
  return chunks.reduce<Unit>(
    ({ words, stars, width }, chunk) => {
      const line = setLine(chunk, style)
      const star = width + line.width + gap
      return {
        words: words + line.paint(width, y, fill),
        stars: stars + asterisk(star, y, style.size),
        width: star + style.size * 0.36 + gap,
      }
    },
    { words: '', stars: '', width: 0 },
  )
}

/**
 * Repeats a unit so the row stays full while it moves, and fades it at the image's sides.
 *
 * @remarks Words and asterisks move in two layers in step, so the words can be blended without tinting the blue.
 * @param unit - The repeating unit.
 * @param name - Class of the row, which names its motion.
 * @param start - Where the first unit rests from the image's centre line.
 * @param wordStyle - Extra style for the layer of words.
 * @returns The row's definitions and markup.
 */
function marqueeRow({ words, stars, width }: Unit, name: string, start: number, wordStyle = '') {
  const layers = [
    { id: `${name}-words`, markup: words, style: wordStyle },
    { id: `${name}-stars`, markup: stars, style: '' },
  ]
  const body = layers.map(({ id, style }) => {
    const copies = [-1, 0, 1].map((copy) => `<use href="#${id}" x="${round(start + copy * width)}"/>`).join('')
    return `<g mask="url(#fade)" style="${style}"><svg x="50%" overflow="visible"><g class="${name}">${copies}</g></svg></g>`
  })
  return { defs: layers.map(({ id, markup }) => `<g id="${id}">${markup}</g>`).join(''), body: body.join('') }
}

/** The mask that fades both rows at the image's sides. */
const FADE = [
  '<linearGradient id="edge">',
  ...[
    [0, 0],
    [EDGE, 1],
    [100 - EDGE, 1],
    [100, 0],
  ].map(([offset, opacity]) => `<stop offset="${offset}%" stop-color="#fff" stop-opacity="${opacity}"/>`),
  '</linearGradient>',
  '<mask id="fade" maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%"><rect width="100%" height="100%" fill="url(#edge)"/></mask>',
].join('')

/**
 * Draws a strip as separate tiles, each showing the piece of the portrait that slipped into its place.
 *
 * @param strip - Which tiles slip, when and how far.
 * @returns The strip's markup.
 */
function glitchStrip({ at, row, rows, from, to, slip }: Strip) {
  const size = TILE - 0.5
  const tiles = Array.from({ length: rows * (to - from) }, (_, index) => {
    const [column, line] = [from + (index % (to - from)), row + Math.floor(index / (to - from))]
    const place = `x="${column * TILE}" y="${line * TILE}" width="${size}" height="${size}"`
    return `<svg ${place} viewBox="${(column - slip) * TILE} ${line * TILE} ${size} ${size}"><use href="#portrait"/></svg>`
  })
  return `<g class="strip" style="animation-delay:${at}s">${tiles.join('')}</g>`
}

/**
 * Writes the hero's motion. Still by default, so a viewer without animation sees the plain portrait.
 *
 * @param name - Width of the name unit.
 * @param sentence - Width of the sentence unit.
 * @returns The stylesheet.
 */
function heroCss(name: number, sentence: number) {
  return `
.strip{opacity:0}
@keyframes name{to{transform:translateX(${round(-name)}px)}}
@keyframes sentence{from{transform:translateX(${round(-sentence)}px)}to{transform:none}}
@keyframes glitch{0%{opacity:1;transform:none}1.2%{opacity:1;transform:translateX(-7px)}2.2%{opacity:0}2.8%{opacity:1;transform:translateX(5px)}4.6%,100%{opacity:0}}
@media (prefers-reduced-motion:no-preference){
.name{animation:name 80s linear infinite}
.sentence{animation:sentence 70s linear infinite}
.strip{animation:glitch ${CYCLE}s step-end infinite}
}`
}

/**
 * Draws the hero.
 *
 * @remarks The light sentence is blended by difference, so it reads dark on the page and light over the dark collar.
 * Its grey is neutral because the blend would turn a cool one warm.
 * @param theme - Which theme.
 * @returns The SVG file.
 */
export function drawHero(theme: Theme) {
  const dark = theme.name === 'dark'
  const name = marqueeUnit(HERO.name, NAME, BASELINES.name, theme.ink)
  const sentence = marqueeUnit([HERO.sentence], SENTENCE, BASELINES.sentence, dark ? theme.mute : '#a8a8a8')
  const nameRow = marqueeRow(name, 'name', -setLine(HERO.name[0], NAME).width / 2)
  const sentenceRow = marqueeRow(sentence, 'sentence', -420, dark ? '' : 'mix-blend-mode:difference')
  const [width, height] = [GRID.columns * TILE, GRID.rows * TILE]
  const image = `<image id="portrait" width="${width}" height="${height}" href="${embed(`portrait-${theme.name}`)}"/>`
  const portrait = `<svg x="50%" overflow="visible"><g transform="translate(${-width / 2} ${PORTRAIT_TOP})"><use href="#portrait"/>${STRIPS.map(glitchStrip).join('')}</g></svg>`
  const ground = dark ? '' : `<rect width="100%" height="100%" fill="${theme.ground}"/>`
  return svgFile({
    height: HERO_HEIGHT,
    css: heroCss(name.width, sentence.width),
    defs: FADE + nameRow.defs + sentenceRow.defs + image,
    body: ground + nameRow.body + portrait + sentenceRow.body,
  })
}
