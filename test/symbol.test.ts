import { describe, expect, it } from 'vitest'
import { PALETTES, Symbol } from '../src'

const lines = (svg: string): number => (svg.match(/<path/g) ?? []).length

describe('Symbol', () => {
  it('adds one, two or three ticks for platoon, company and battalion', () => {
    const base = lines(new Symbol('modern:tank').asSVG())
    // The march line itself is one more path.
    expect(['platoon', 'company', 'battalion'].map((s) => lines(new Symbol(`modern:tank:${s}`).asSVG()) - base)).toEqual([2, 3, 4])
  })

  it('takes the colour the source prints, blue for the enemy, and one colour on request', () => {
    expect(new Symbol('modern:tank').getColor()).toBe(PALETTES.dark.red)
    expect(new Symbol('modern:gun').getColor()).toBe(PALETTES.dark.black)
    expect(new Symbol('modern:gun', { side: 'enemy' }).getColor()).toBe(PALETTES.dark.blue)
    expect(new Symbol('modern:tank', { colorMode: 'mono' }).getColor()).toBe(PALETTES.mono.red)
    expect(new Symbol('modern:tank', { side: 'enemy', color: 'teal' }).getColor()).toBe('teal')
  })

  it('keeps the black star of the nuclear response group inside its red ring', () => {
    const svg = new Symbol('modern:cp:nuclear-response').asSVG()
    expect(svg).toContain(`stroke="${PALETTES.dark.red}"`)
    expect(svg).toContain(`fill="${PALETTES.dark.black}"`)
  })

  it('scales with size', () => {
    const a = new Symbol('modern:tank', { size: 40 }).getSize()
    const b = new Symbol('modern:tank', { size: 80 }).getSize()
    expect(b.width).toBeCloseTo(a.width * 2)
    expect(a.width).toBeCloseTo((48 + 4) * (40 / 48))
  })

  it('anchors a flag at the foot of its staff', () => {
    const s = new Symbol('modern:cp:division', { size: 48 })
    const { height } = s.getSize()
    expect(s.getAnchor()).toEqual({ x: 2, y: height - 2 })
  })

  it('keeps the anchor on the body when ticks, rings and labels are added', () => {
    const at = (code: string, o = {}): { x: number; right: number } => {
      const s = new Symbol(code, { size: 48, ...o })
      return { x: s.getAnchor().x, right: s.getSize().width - s.getAnchor().x }
    }
    expect(at('modern:tank').right).toBeCloseTo(26)
    expect(at('modern:tank:battalion').right).toBeCloseTo(26)
    expect(at('modern:tank', { designation: '1 тр' }).x).toBeCloseTo(26)
  })

  it('faces left as printed, and turns to a heading', () => {
    const plain = new Symbol('modern:ifv')
    expect(new Symbol('modern:ifv', { direction: 270 }).asSVG()).toBe(plain.asSVG())
    const east = new Symbol('modern:tank:battalion', { direction: 90, size: 48 })
    expect(east.getAnchor().x).toBeCloseTo(26)
    const north = new Symbol('modern:tank', { direction: 0 }).getSize()
    expect(north.height).toBeGreaterThan(north.width)
  })

  it('treats headings a full turn apart alike', () => {
    const svg = (direction: number): string => new Symbol('modern:motorcycle', { direction }).asSVG()
    expect(svg(-270)).toBe(svg(90))
    expect(svg(450)).toBe(svg(90))
  })

  it('keeps a motorcycle upright heading east', () => {
    const [w, e] = [270, 90].map((direction) => new Symbol('modern:motorcycle', { direction, size: 48 }))
    expect(e?.getAnchor().y).toBeCloseTo(w?.getAnchor().y ?? NaN)
    expect(e?.asSVG()).toContain('M -2 0 L -2 -11.5')
  })

  it('does not turn symbols that have no heading', () => {
    for (const code of ['modern:cp:army', 'modern:helicopter', 'modern:bunker']) {
      expect(new Symbol(code, { direction: 45 }).asSVG()).toBe(new Symbol(code).asSVG())
    }
  })

  it('writes the designation over the time', () => {
    const svg = new Symbol('modern:cp:division', { inscription: '5 мсд', designation: '5 мсд', time: '10.00 05.07' }).asSVG()
    expect(svg.match(/5 мсд/g)).toHaveLength(2)
    expect(svg).toContain('10.00 05.07')
  })

  it('letters equipment bases, and lets the branch and lettering change', () => {
    expect(new Symbol('modern:base:division').asSVG()).toContain('БХВТ')
    const svg = new Symbol('modern:base:division', { branch: 'Т', inscription: '' }).asSVG()
    expect(svg).toContain('>Т<')
    expect(svg).not.toContain('БХВТ')
  })

  it('escapes text and colours', () => {
    const svg = new Symbol('modern:tank', { designation: '<script>&"', color: '"><script>', fontFamily: '"><x' }).asSVG()
    expect(svg).not.toContain('<script>')
    expect(svg).not.toContain('<x')
  })

  it('falls back to defaults for numbers that are not usable', () => {
    const ok = new Symbol('modern:tank').asSVG()
    for (const bad of [NaN, Infinity, -5]) expect(new Symbol('modern:tank', { size: bad, strokeWidth: bad }).asSVG()).toBe(ok)
    expect(new Symbol('modern:tank', { direction: NaN }).asSVG()).toBe(ok)
  })

  it('draws a question mark for an unknown code', () => {
    const s = new Symbol('modern:battleship')
    expect(s.isValid()).toBe(false)
    expect(s.asSVG()).toContain('>?<')
    expect(s.getMetadata()).toMatchObject({ valid: false, code: 'modern:battleship', category: null })
  })

  it('reports names in both languages with the subunit', () => {
    expect(new Symbol('modern:tank:company').getMetadata()).toMatchObject({ code: 'modern:tank:company', name: 'Tank, company', nameRu: 'Танк, рота', subunit: 'company' })
  })

  it('redraws after setOptions', () => {
    const s = new Symbol('modern:tank')
    const before = s.asSVG()
    expect(s.setOptions({ emplacement: 'battery' }).asSVG()).not.toBe(before)
  })

  it('makes a data URL that decodes to the SVG', () => {
    const s = new Symbol('modern:tank', { designation: '2 тр' })
    expect(decodeURIComponent(s.toDataURL().split(',').slice(1).join(','))).toBe(s.asSVG())
  })
})
