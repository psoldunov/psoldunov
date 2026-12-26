/** @file Checks that the README and the drawn images agree, and that release data is vetted before it is drawn. */

import { describe, expect, test } from 'bun:test'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { CONTACT_LABEL } from './content'
import { parseRelease } from './releases'
import { drawKey } from './strips'
import { THEMES } from './svg'
import { setLine, wrap } from './type'

/** The repository's root. */
const ROOT = join(import.meta.dir, '..')

/** The profile README. */
const README = readFileSync(join(ROOT, 'README.md'), 'utf8')

/** Every picture in the README: its dark file, light file, width and height. */
const PICTURES = [
  ...README.matchAll(/<source media="\(prefers-color-scheme: dark\)" srcset="([^"]+)"><img src="([^"]+)" width="([^"]+)" height="(\d+)" alt="[^"]+">/g),
].map(([, dark, light, width, height]) => ({ dark, light, width, height }))

describe('README pictures', () => {
  test('every image has a dark twin, a size and alt text', () => {
    expect(PICTURES).toHaveLength(README.match(/<img /g)?.length ?? 0)
    for (const { dark, light } of PICTURES) expect(dark).toBe(light.replace('-light.svg', '-dark.svg'))
  })

  test('every file exists at the height the README gives it', () => {
    for (const { dark, light, width, height } of PICTURES) {
      const fluid = width.endsWith('%')
      for (const file of [dark, light]) {
        expect(existsSync(join(ROOT, file)), file).toBe(true)
        const svg = readFileSync(join(ROOT, file), 'utf8')
        expect(svg, file).toMatch(new RegExp(`^<svg [^>]*height="${fluid ? '100%' : height}"`))
        if (fluid) expect(svg, file).toContain(`viewBox="0 0 ${height} ${height}"`)
      }
    }
  })

  test('fluid images ask for a shape, never a width, which Firefox gives in device pixels', () => {
    for (const { dark, light } of PICTURES.filter(({ width }) => width.endsWith('%'))) {
      for (const file of [dark, light]) expect(readFileSync(join(ROOT, file), 'utf8'), file).not.toMatch(/(min|max)-width/)
    }
  })

  test('the contact button is as wide as its label needs', () => {
    const key = PICTURES.find(({ light }) => light.includes('key-contact'))
    expect(Number(key?.width)).toBe(drawKey(CONTACT_LABEL, THEMES[0]).width)
  })
})

describe('wrap', () => {
  const style = { face: 'regular', size: 16 } as const

  test('keeps every word in order inside the measure', () => {
    const text = 'A desktop app that runs coding agents in parallel Git worktrees'
    const lines = wrap(text, style, 160)
    expect(lines.join(' ')).toBe(text)
    for (const line of lines) expect(setLine(line, style).width).toBeLessThanOrEqual(160)
  })
})

describe('parseRelease', () => {
  test('reads a release', () => {
    expect(parseRelease('a/b', { tag_name: 'v1.2.3', published_at: '2026-12-23T23:17:40Z' })).toEqual({
      tag: 'v1.2.3',
      publishedAt: '2026-12-23T23:17:40Z',
    })
  })

  test.each([[{ tag_name: '<script>', published_at: '2026-12-23T23:17:40Z' }], [{ tag_name: 'v1.0.0' }], [null]])(
    'refuses %p',
    (body) => {
      expect(() => parseRelease('a/b', body)).toThrow('a/b')
    },
  )
})
