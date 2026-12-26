/** @file The small pieces between the cards: section headings, client rows, readouts and the contact button. */

import type { ClientRow } from './content'
import { ACCENT, arrow, arrowRoom, pin, squircle, svgFile, type Theme } from './svg'
import { setLine } from './type'

/** Image heights in pixels. The README sets the same numbers. */
export const HEIGHTS = { heading: 164, row: 76, readout: 64, key: 57 } as const

/** Width of one readout. Three sit side by side in GitHub's column and wrap on a phone. */
export const READOUT_WIDTH = 278

/** Below this width headings and rows use their phone layout. */
const NARROW = 520

/** Width of a line that runs out of any image. The image crops it. */
const ENDLESS = 9999

/**
 * Swaps the wide and the phone layout.
 *
 * @remarks Asks for the image's shape, not its width, because Firefox answers in device pixels.
 * @param height - Height of the image.
 * @returns The stylesheet.
 */
function swapCss(height: number) {
  return `.narrow{display:none}@media (max-aspect-ratio:${NARROW}/${height}){.wide{display:none}.narrow{display:inline}}`
}

/**
 * Draws a section heading in two voices, ink then mute.
 *
 * @param lines - The two lines.
 * @param theme - Which theme.
 * @returns The SVG file.
 */
export function drawHeading(lines: readonly [string, string], theme: Theme) {
  const layouts = [
    { name: 'wide', size: 60 },
    { name: 'narrow', size: 42 },
  ].map(({ name, size }) => {
    const base = HEIGHTS.heading - 30
    const [lead, tail] = lines.map((line) => setLine(line, { face: 'medium', size, tracking: -0.04 }))
    return `<g class="${name}">${lead.paint(-size * 0.04, base - size * 0.98, theme.ink)}${tail.paint(-size * 0.04, base, theme.mute)}</g>`
  })
  return svgFile({ height: HEIGHTS.heading, css: swapCss(HEIGHTS.heading), body: pin('0', HEIGHTS.heading, layouts.join('')) })
}

/**
 * Draws a client row between hairlines.
 *
 * @param row - Title, note and where it leads.
 * @param last - Whether to close the list with a second hairline.
 * @param theme - Which theme.
 * @returns The SVG file.
 */
export function drawRow({ title, note, external }: ClientRow, last: boolean, theme: Theme) {
  const direction = external ? 'up-right' : 'right'
  const layouts = [
    { name: 'wide', size: 28, y: 48, noteSize: 16, noteY: 46, column: '50%' },
    { name: 'narrow', size: 22, y: note ? 33 : 46, noteSize: 14, noteY: 57, column: '0' },
  ].map(({ name, size, y, noteSize, noteY, column }) => {
    const heading = setLine(title, { face: 'medium', size, tracking: -0.03 })
    const aside = setLine(note, { face: 'regular', size: noteSize })
    const lead = heading.paint(0, y, theme.ink) + arrow(heading.width, y, size, direction)
    return `<g class="${name}">${pin('0', HEIGHTS.row, lead)}${pin(column, HEIGHTS.row, aside.paint(0, noteY, theme.mute))}</g>`
  })
  const lines = [0, ...(last ? [HEIGHTS.row - 1] : [])].map((y) => `<rect y="${y}" width="${ENDLESS}" height="1" fill="${theme.line}"/>`)
  return svgFile({ height: HEIGHTS.row, css: swapCss(HEIGHTS.row), body: [pin('0', HEIGHTS.row, lines.join('')), ...layouts].join('') })
}

/**
 * Draws one unboxed reading behind a hairline: a quiet label over a figure in mono.
 *
 * @param label - What the figure is.
 * @param value - The figure.
 * @param marked - Whether the blue status square leads the figure.
 * @param theme - Which theme.
 * @returns The SVG file.
 */
export function drawReadout(label: string, value: string, marked: boolean, theme: Theme) {
  const [left, top] = [13, 12]
  const square = marked ? `<rect x="${left}" y="${top + 33}" width="7" height="7" fill="${ACCENT}"/>` : ''
  return svgFile({
    width: READOUT_WIDTH,
    height: HEIGHTS.readout,
    body: [
      `<rect y="${top}" width="1" height="46" fill="${theme.lineStrong}"/>`,
      setLine(label, { face: 'regular', size: 14 }).paint(left, top + 14, theme.mute),
      square,
      setLine(value, { face: 'mono', size: 14 }).paint(left + (marked ? 14 : 0), top + 41, theme.ink),
    ].join(''),
  })
}

/**
 * Measures and draws the contact button: an outlined squircle, a label and a blue arrow.
 *
 * @param label - The button's words.
 * @param theme - Which theme.
 * @returns The SVG file and the width the README must give it.
 */
export function drawKey(label: string, theme: Theme) {
  const [size, pad] = [18, 24]
  const line = setLine(label, { face: 'medium', size })
  const gap = 14
  const width = Math.ceil(pad * 2 + line.width + gap + arrowRoom(size))
  const file = svgFile({
    width,
    height: HEIGHTS.key,
    body: [
      `<path d="${squircle(width, HEIGHTS.key, 20)}" fill="none" stroke="${theme.lineStrong}"/>`,
      line.paint(pad, 35, theme.ink),
      arrow(pad + line.width + gap, 35, size),
    ].join(''),
  })
  return { file, width }
}
