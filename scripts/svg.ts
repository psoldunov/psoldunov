/** @file The shared drawing kit: both themes, the file wrapper and the site's glyphs. */

import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { glyphDefs, round } from './type'

/** Electric blue, the only accent, for details. */
export const ACCENT = '#3d8bff'

/** Colour roles for one GitHub theme. `ground` matches GitHub's own page colour. */
export interface Theme {
  readonly name: 'dark' | 'light'
  readonly ground: string
  readonly ink: string
  readonly mute: string
  readonly line: string
  readonly lineStrong: string
}

/** Night and day, from soldunov.dev's tokens on GitHub's grounds. */
export const THEMES: readonly Theme[] = [
  {
    name: 'dark',
    ground: '#0d1117',
    ink: '#ededf0',
    mute: '#a2a2ad',
    line: 'rgb(255 255 255 / 0.12)',
    lineStrong: 'rgb(255 255 255 / 0.24)',
  },
  {
    name: 'light',
    ground: '#ffffff',
    ink: '#0e0f13',
    mute: '#56575b',
    line: 'rgb(14 15 19 / 0.14)',
    lineStrong: 'rgb(14 15 19 / 0.24)',
  },
]

/** What goes into one image file. A fluid image leaves `width` out, crops to the space GitHub gives it and pins its body with `pin`. */
export interface Sheet {
  readonly height: number
  readonly width?: number
  readonly defs?: string
  readonly css?: string
  readonly body: string
}

/**
 * Wraps a drawing as a standalone SVG file.
 *
 * @remarks A fluid file is 100% high as well as wide. Firefox lays it out in device pixels, so a fixed height would
 * squash it sideways on every screen denser than 1x.
 * @param sheet - Size, styles and markup.
 * @returns The file's text.
 */
export function svgFile({ height, width, defs = '', css = '', body }: Sheet) {
  const style = css && `<style>${css}</style>`
  const size = width ? `width="${width}" height="${height}"` : 'width="100%" height="100%"'
  return `<svg xmlns="http://www.w3.org/2000/svg" ${size}>${style}<defs>${glyphDefs(defs + body)}${defs}</defs>${body}</svg>\n`
}

/**
 * Pins markup to a point across a fluid image and scales it so that `height` units fill the image.
 *
 * @remarks The box is one unit wide and slices, so only the image's height sets the scale. The markup spills out of it.
 * @param x - Where the markup's zero sits across the image, such as `50%`.
 * @param height - Height of the image as the README sets it.
 * @param markup - The markup, in pixels.
 * @returns The pinned markup.
 */
export function pin(x: string, height: number, markup: string) {
  return `<svg x="${x}" width="1" height="100%" viewBox="0 0 ${height} ${height}" preserveAspectRatio="xMinYMin slice" overflow="visible">${markup}</svg>`
}

/**
 * Reads a source image as a data URI, the only way an image can sit inside an SVG on GitHub.
 *
 * @param name - File name in `scripts/source`, without the extension.
 * @returns The data URI.
 */
export function embed(name: string) {
  return `data:image/webp;base64,${readFileSync(join(import.meta.dir, 'source', `${name}.webp`)).toString('base64')}`
}

/** Where an arrow points: `right` stays on soldunov.dev, `up-right` leaves it. */
export type ArrowDirection = 'right' | 'up-right'

/** Path of each arrow in a 100 unit box, as on the site. */
const ARROWS: Record<ArrowDirection, string> = {
  right: 'M0 50H90M45 5 90 50 45 95',
  'up-right': 'M4 96 90 10M28 10H90V72',
}

/** An arrow's height as a share of the type size beside it. */
const ARROW_SIZE = 0.7

/** The gap between a label and its arrow, in em. */
const ARROW_GAP = 0.3

/**
 * Measures the room an arrow takes after a label.
 *
 * @param size - Type size of the label in pixels.
 * @returns Gap and arrow together, in pixels.
 */
export function arrowRoom(size: number) {
  return size * (ARROW_GAP + ARROW_SIZE)
}

/**
 * Draws the blue arrow that follows a label.
 *
 * @param x - Where the label ends.
 * @param y - The label's baseline.
 * @param size - The label's type size.
 * @param direction - Which arrow.
 * @returns The arrow's markup.
 */
export function arrow(x: number, y: number, size: number, direction: ArrowDirection = 'right') {
  const scale = (size * ARROW_SIZE) / 100
  return `<path d="${ARROWS[direction]}" fill="none" stroke="${ACCENT}" stroke-width="14" transform="translate(${round(x + size * ARROW_GAP)} ${round(y - size * ARROW_SIZE)}) scale(${round(scale * 100) / 100})"/>`
}

/**
 * Draws the six-spoke asterisk that separates marquee chunks.
 *
 * @param x - Left edge.
 * @param y - Baseline of the row.
 * @param size - Type size of the row.
 * @returns The asterisk's markup.
 */
export function asterisk(x: number, y: number, size: number) {
  const box = size * 0.36
  const spokes = [0, 60, -60].map((turn) => `<path d="M50 0V100" transform="rotate(${turn} 50 50)"/>`).join('')
  return `<g stroke="${ACCENT}" stroke-width="12" transform="translate(${round(x)} ${round(y - size * 0.53)}) scale(${round(box) / 100})">${spokes}</g>`
}

/** Degrees between the points a squircle corner is drawn through. */
const SQUIRCLE_STEP = 6

/**
 * Traces a rounded rectangle with squircle corners, the site's control shape.
 *
 * @param width - Outer width.
 * @param height - Outer height.
 * @param radius - Corner size.
 * @returns Path data, inset by half a pixel for a crisp hairline.
 */
export function squircle(width: number, height: number, radius: number) {
  const corners = [
    { cx: width - radius, cy: radius, from: -90 },
    { cx: width - radius, cy: height - radius, from: 0 },
    { cx: radius, cy: height - radius, from: 90 },
    { cx: radius, cy: radius, from: 180 },
  ]
  const reach = radius - 0.5
  const points = corners.flatMap(({ cx, cy, from }) =>
    Array.from({ length: 90 / SQUIRCLE_STEP + 1 }, (_, index) => {
      const angle = ((from + index * SQUIRCLE_STEP) * Math.PI) / 180
      const [cos, sin] = [Math.cos(angle), Math.sin(angle)]
      return `${round(cx + Math.sign(cos) * Math.sqrt(Math.abs(cos)) * reach)} ${round(cy + Math.sign(sin) * Math.sqrt(Math.abs(sin)) * reach)}`
    }),
  )
  return `M${points.join('L')}Z`
}
