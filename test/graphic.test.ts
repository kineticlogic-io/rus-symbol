import { afterEach, describe, expect, it, vi } from 'vitest'
import { CATALOG, Graphic, PALETTES, parseCode, SUBUNITS, type Point } from '../src'

const route: Point[] = [[10, 30], [180, 10], [192, 154], [0, 120]]
const graphics = CATALOG.filter(e => e.category === 'graphic')
const paths = (svg: string) => svg.match(/<path /g)?.length ?? 0
afterEach(() => vi.unstubAllGlobals())

describe.each(graphics)('$code', e => {
  const pts = route.slice(0, e.minPoints)
  it('draws at the minimum and accepts only supported subunits', () => {
    const d = new Graphic(e.code, pts)
    expect(d.isValid()).toBe(true)
    expect(d.getMetadata()).toMatchObject({ code: e.code, minPoints: e.minPoints, sources: e.sources })
    expect(d.getColor()).toBe(PALETTES.dark[e.ink])
    expect(d.asSVG()).not.toMatch(/NaN|Infinity|undefined|>\?</)
    expect(d.getSize().width).toBeGreaterThan(1)
    expect(parseCode(e.code)).toBeNull()
    for (const suffix of SUBUNITS) {
      const code = e.code + ':' + suffix
      expect(new Graphic(code, pts).isValid()).toBe(e.ticks)
      expect(parseCode(code)).toBeNull()
    }
  })

  it('draws a placeholder for bad inputs even when enough good points remain', () => {
    const bad: Point[][] = [[], pts.slice(1), [...pts, [10, 30]], [[0, 0], [0, 0], ...pts],
      [...pts, [Infinity, 0]], [...pts, [10, NaN]], [[-Infinity, 0], ...pts]]
    if (e.minPoints === 3) bad.push([[1, 2], [2, 4], [3, 6]])
    for (const input of bad) {
      const d = new Graphic(e.code, input)
      expect(d.isValid()).toBe(false)
      expect(d.asSVG()).toContain('>?<')
      expect(d.asSVG()).not.toMatch(/NaN|Infinity/)
    }
  })

  it('keeps labels, marks and both fronts blue on flipped enemy drawings', () => {
    const d = new Graphic(e.code, pts, { designation: '<unit>&', time: '12.00' })
    const own = d.asSVG()
    expect(own).toContain('&lt;unit&gt;&amp;')
    expect(own).toContain('12.00')
    const svg = d.setOptions({ flip: true, side: 'enemy' }).asSVG()
    expect(svg).toContain(PALETTES.dark.blue)
    expect(svg).not.toContain(PALETTES.dark.red)
    expect(svg).not.toContain(PALETTES.dark.black)
    expect(decodeURIComponent(d.toDataURL())).toContain(svg)
  })

  it('paints the same shapes, text and colours on canvas and SVG', () => {
    const d = new Graphic(e.code, pts, { designation: '7 мсб', flip: true })
    const paint: string[] = []
    const labels: string[] = []
    const noop = () => undefined
    const ctx = { scale: noop, translate: noop, beginPath: noop, moveTo: noop, lineTo: noop, closePath: noop, arc: noop,
      fillStyle: '', strokeStyle: '', stroke() { paint.push(this.strokeStyle) }, fill() { paint.push(this.fillStyle) },
      fillText(s: string) { labels.push(s); paint.push(this.fillStyle) } }
    vi.stubGlobal('document', { createElement: () => ({ getContext: () => ctx }) })
    const canvas = d.asCanvas(2)
    expect(canvas.width).toBe(Math.ceil(d.getSize().width * 2))
    expect(canvas.height).toBe(Math.ceil(d.getSize().height * 2))
    const svg = d.asSVG()
    expect(paint).toEqual([...svg.matchAll(/(?:fill|stroke)="(#[0-9A-F]+)"/g)].map(m => m[1]))
    expect(labels).toEqual([...svg.matchAll(/<text [^>]*>([^<]*)/g)].map(m => m[1]))
  })
})

describe('Graphic placement', () => {
  it('anchors at the first point and holds distances in pixels when marks change size', () => {
    const d = new Graphic('modern:field-of-fire', [[10, 0], [210, 0]])
    expect(new Graphic('modern:field-of-fire', [[0, 50], [200, 50]]).asSVG()).toBe(d.asSVG())
    for (const size of [24, 48, 96]) {
      d.setOptions({ size })
      expect(d.getSize().width - d.getAnchor().x).toBeCloseTo(200 + size / 24)
    }
  })
  it('places the opposing front on the left walking east and swaps it on flip', () => {
    const d = new Graphic('modern:fronts', [[0, 0], [100, 0]])
    expect(d.asSVG()).toContain(PALETTES.dark.blue)
    expect(d.getAnchor().y).toBeGreaterThan(10)
    expect(d.setOptions({ flip: true }).getAnchor().y).toBeLessThan(3)
  })
  it('changes vehicles, labels and subunit ticks independently', () => {
    const d = new Graphic('modern:objective:subsequent', route.slice(0, 2))
    const base = paths(d.asSVG())
    SUBUNITS.forEach((s, i) => expect(paths(new Graphic(d.getMetadata().code + ':' + s, route.slice(0, 2)).asSVG())).toBe(base + i + 1))
    const vehicle = d.setOptions({ symbols: ['modern:ifv'] }).asSVG()
    expect(d.setOptions({ symbols: ['modern:tank'] }).asSVG()).not.toBe(vehicle)
    const unsafe = '"><script>&'
    const svg = new Graphic('modern:grenade-line', route, { numbers: [unsafe], color: unsafe, outlineColor: unsafe, outlineWidth: 1, fontFamily: unsafe }).asSVG()
    expect(svg).not.toContain('<script>')
    expect(svg).toContain('&lt;script')
  })
  it('breaks the general line of attack in two places', () => {
    const line: Point[] = [[0, 200], [0, 0]]
    expect(paths(new Graphic('modern:attack-line', line).asSVG())).toBe(paths(new Graphic('modern:movement:single', line).asSVG()) + 2 + SUBUNITS.length)
  })
  it('puts the general self-propelled gun in artillery positions by default', () => {
    for (const code of ['modern:firing-position:artillery', 'modern:firing-position:group']) {
      const shown = new Graphic(code, route).asSVG()
      const second = code.endsWith('group') ? ['modern:mlrs'] : []
      expect(new Graphic(code, route, { symbols: ['modern:sp-gun', ...second] }).asSVG()).toBe(shown)
      expect(new Graphic(code, route, { symbols: ['modern:sp-gun:155', ...second] }).asSVG()).not.toBe(shown)
    }
  })
  it('bounds repetition on long lines', () => {
    for (const e of graphics.filter(e => e.minPoints === 2)) {
      const svg = new Graphic(e.code, [[0, 0], [1e9, 0]]).asSVG()
      expect(paths(svg), e.code).toBeLessThan(3000)
      expect(svg).not.toMatch(/NaN|Infinity/)
    }
  })
})
