/**
 * @file Sets type as vector outlines.
 *
 * @remarks GitHub shows README images without web fonts, so every glyph is drawn as a path and placed with `<use>`.
 */

import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import * as fontkit from 'fontkit'

/** Package, file and weight of each face the site uses. */
const FACES = {
  regular: { pack: 'mona-sans', file: 'mona-sans-latin-wdth-normal', wght: 400 },
  medium: { pack: 'mona-sans', file: 'mona-sans-latin-wdth-normal', wght: 500 },
  semibold: { pack: 'mona-sans', file: 'mona-sans-latin-wdth-normal', wght: 600 },
  mono: { pack: 'geist-mono', file: 'geist-mono-latin-wght-normal', wght: 400 },
} as const

/** Name of a face. */
export type Face = keyof typeof FACES

/** Size in pixels, tracking in em. */
export interface TextStyle {
  readonly face: Face
  readonly size: number
  readonly tracking?: number
}

/** A line of set type: its width in pixels and a painter that places it with its baseline at `y`. */
export interface Line {
  readonly width: number
  readonly paint: (x: number, y: number, fill: string) => string
}

/**
 * Opens one face as a fixed instance of its variable font.
 *
 * @param face - Which face to open.
 * @returns The font at that face's weight.
 */
function openFace(face: Face) {
  const { pack, file, wght } = FACES[face]
  const path = join(import.meta.dir, '../node_modules/@fontsource-variable', pack, 'files', `${file}.woff2`)
  return (fontkit.create(readFileSync(path)) as fontkit.Font).getVariation({ wght })
}

/** Every face, opened once. */
const FONTS: Record<Face, fontkit.Font> = {
  regular: openFace('regular'),
  medium: openFace('medium'),
  semibold: openFace('semibold'),
  mono: openFace('mono'),
}

/**
 * Rounds a number for markup.
 *
 * @param value - Any number.
 * @returns The number with at most two decimals.
 */
export function round(value: number) {
  return Number(value.toFixed(2))
}

/**
 * Sets one line of type.
 *
 * @param text - The words.
 * @param style - Face, size and tracking.
 * @returns The measured line.
 */
export function setLine(text: string, { face, size, tracking = 0 }: TextStyle): Line {
  const font = FONTS[face]
  const run = font.layout(text)
  const step = tracking * font.unitsPerEm
  const scale = size / font.unitsPerEm
  const starts = run.positions.map((_, index) =>
    run.positions.slice(0, index).reduce((sum, position) => sum + position.xAdvance + step, 0),
  )
  const uses = run.glyphs
    .map((glyph, index) => (glyph.path.commands.length ? `<use href="#${face}-${glyph.id}" x="${round(starts[index])}"/>` : ''))
    .join('')
  return {
    width: (run.advanceWidth + step * run.glyphs.length) * scale,
    paint: (x, y, fill) =>
      `<g fill="${fill}" transform="translate(${round(x)} ${round(y)}) scale(${scale} ${-scale})">${uses}</g>`,
  }
}

/**
 * Breaks a paragraph into lines no wider than a measure.
 *
 * @param text - The paragraph.
 * @param style - Face, size and tracking.
 * @param measure - Longest line allowed, in pixels. A single word may exceed it.
 * @returns The lines in order.
 */
export function wrap(text: string, style: TextStyle, measure: number): string[] {
  return text.split(' ').reduce<string[]>((lines, word) => {
    const last = lines.at(-1)
    if (last === undefined) return [word]
    const longer = `${last} ${word}`
    return setLine(longer, style).width <= measure ? [...lines.slice(0, -1), longer] : [...lines, word]
  }, [])
}

/**
 * Collects the outlines a piece of markup refers to.
 *
 * @param markup - Markup made by `setLine` painters.
 * @returns One `<path>` for each glyph used, for the image's `<defs>`.
 */
export function glyphDefs(markup: string) {
  const used = new Set([...markup.matchAll(/href="#(regular|medium|semibold|mono)-(\d+)"/g)].map(([, face, id]) => `${face}-${id}`))
  return [...used]
    .map((key) => {
      const [face, id] = key.split('-')
      return `<path id="${key}" d="${FONTS[face as Face].getGlyph(Number(id)).path.toSVG()}"/>`
    })
    .join('')
}
