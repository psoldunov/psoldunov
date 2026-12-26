/** @file The product card: a mosaic, the platforms and latest version, the title with its arrow, and a note. */

import type { Product } from './content'
import { arrow, arrowRoom, embed, pin, svgFile, type Theme } from './svg'
import { setLine, wrap } from './type'

/** Height of a card image in pixels. The README sets the same number. */
export const CARD_HEIGHT = 424

/** Empty space under the frame. GitHub's line gap adds the rest. */
const ROW_GAP = 6

/** Half the space between two cards. Each image keeps its half inside, so two at 50% fill GitHub's column exactly. */
const HALF_GAP = 6

/** Which half of the row a card fills. */
export type Side = 'left' | 'right'

/**
 * One text layout, shown between two image widths. SVG doesn't wrap text, so each card carries them all and media
 * queries pick one. They ask for width over height, because Firefox answers in device pixels.
 */
interface Tier {
  readonly name: string
  readonly query: string
  readonly pad: number
  readonly measure: number
  readonly label: number
  readonly title: number
  readonly note: number
  readonly top: number
  readonly shot: number
}

/** The layouts, widest first. */
const TIERS: readonly Tier[] = [
  { name: 'l', query: `(aspect-ratio >= 398/${CARD_HEIGHT})`, pad: 28, measure: 336, label: 14, title: 34, note: 16, top: 268, shot: 244 },
  { name: 'm', query: `(398/${CARD_HEIGHT} > aspect-ratio >= 230/${CARD_HEIGHT})`, pad: 20, measure: 184, label: 13, title: 28, note: 16, top: 226, shot: 200 },
  { name: 's', query: `(230/${CARD_HEIGHT} > aspect-ratio >= 168/${CARD_HEIGHT})`, pad: 13, measure: 136, label: 12, title: 22, note: 14, top: 216, shot: 190 },
  { name: 'xs', query: `(168/${CARD_HEIGHT} > aspect-ratio)`, pad: 12, measure: 110, label: 12, title: 20, note: 14, top: 196, shot: 170 },
]

/**
 * Sets a card's words for one tier.
 *
 * @param product - The card's copy.
 * @param version - Latest release tag.
 * @param tier - Which layout.
 * @param side - Which half of the row the card fills.
 * @param theme - Which theme.
 * @returns The tier's markup.
 */
function cardText({ title, platforms, note }: Product, version: string, tier: Tier, side: Side, theme: Theme) {
  const { measure, top } = tier
  const pad = tier.pad + (side === 'right' ? HALF_GAP : 0)
  const padEnd = tier.pad + (side === 'left' ? HALF_GAP : 0)
  const label = setLine(platforms, { face: 'regular', size: tier.label })
  const tag = setLine(version, { face: 'mono', size: tier.label })
  const natural = setLine(title, { face: 'medium', size: tier.title, tracking: -0.03 })
  const size = Math.min(tier.title, (tier.title * measure) / (natural.width + arrowRoom(tier.title)))
  const heading = setLine(title, { face: 'medium', size, tracking: -0.03 })
  const titleY = top + tier.title * 1.38
  const style = { face: 'regular', size: tier.note } as const
  const lines = wrap(note, style, measure).map((line, index) =>
    setLine(line, style).paint(pad, titleY + tier.note * (1.95 + index * 1.38), theme.mute),
  )
  const start = [label.paint(pad, top, theme.mute), heading.paint(pad, titleY, theme.ink), arrow(pad + heading.width, titleY, size), ...lines]
  const end = tag.paint(-padEnd - tag.width, top, theme.mute)
  return `<g class="${tier.name}">${pin('0', CARD_HEIGHT, start.join(''))}${pin('100%', CARD_HEIGHT, end)}</g>`
}

/**
 * Writes a length that scales with the image, for the boxes that stretch and so can't be pinned.
 *
 * @remarks Safari ignores `x` and `y` in CSS on an `<image>`, so the mosaic is moved by a transform.
 * @param length - The length in pixels at the height the README sets.
 * @returns The CSS length.
 */
function px(length: number) {
  return `${Number(((length * 100) / CARD_HEIGHT).toFixed(4))}vh`
}

/**
 * Draws a product card.
 *
 * @param product - The card's copy.
 * @param version - Latest release tag, such as `v1.2.0`.
 * @param side - Which half of the row the card fills.
 * @param theme - Which theme.
 * @returns The SVG file.
 */
export function drawCard(product: Product, version: string, side: Side, theme: Theme) {
  const left = side === 'right' ? HALF_GAP : 0
  const frame = CARD_HEIGHT - ROW_GAP - 1
  const queries = TIERS.map(
    ({ name, query, shot }) => `@media ${query}{.${name}{display:inline}.shot{height:${px(shot - 8)}}}`,
  ).join('')
  const boxes = [
    `.frame{x:${px(left + 0.5)};y:${px(0.5)};width:calc(100% - ${px(HALF_GAP + 1)});height:${px(frame)};rx:${px(16)};stroke-width:${px(1)}}`,
    `.shot{transform:translate(${px(left + 3)},${px(6)});width:calc(100% - ${px(HALF_GAP + 6)})}`,
  ].join('')
  return svgFile({
    height: CARD_HEIGHT,
    css: `${TIERS.map(({ name }) => `.${name}`).join()}{display:none}${boxes}${queries}`,
    body: [
      `<rect class="frame" fill="none" stroke="${theme.line}"/>`,
      `<image class="shot" href="${embed(`${product.slug}-${theme.name}`)}"/>`,
      ...TIERS.map((tier) => cardText(product, version, tier, side, theme)),
    ].join(''),
  })
}
