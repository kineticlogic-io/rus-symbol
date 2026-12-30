import { describe, expect, it } from 'vitest'
import { CATALOG, CATEGORIES, findEntry, parseCode, SOURCES, SUBUNITS, Symbol } from '../src'

describe('catalog', () => {
  it('has unique, well-formed codes', () => {
    const codes = CATALOG.map((e) => e.code)
    expect(new Set(codes).size).toBe(codes.length)
    for (const c of codes) expect(c).toMatch(/^modern:[a-z0-9-]+(:[a-z0-9-]+)?$/)
  })

  it('gives every symbol both names, a category and a page of the appendix', () => {
    for (const e of CATALOG) {
      expect(e.name, e.code).toMatch(/^[A-Z]/)
      expect(e.nameRu, e.code).toMatch(/[а-яё]/i)
      expect(CATEGORIES[e.category], e.code).toBeTruthy()
      expect(e.sources.length, e.code).toBeGreaterThan(0)
      for (const s of e.sources) {
        expect(SOURCES[s.source]).toBeTruthy()
        expect(s.page).toBeGreaterThanOrEqual(391)
        expect(s.page).toBeLessThanOrEqual(401)
      }
    }
  })

  it('draws every symbol, with every subunit it allows, in finite numbers', () => {
    for (const e of CATALOG) {
      if (e.category === 'graphic') continue
      for (const code of [e.code, ...(e.nose === undefined ? [] : SUBUNITS.map((s) => `${e.code}:${s}`))]) {
        const s = new Symbol(code)
        expect(s.isValid(), code).toBe(true)
        expect(s.asSVG(), code).not.toMatch(/NaN|Infinity|undefined/)
        expect(s.getSize().width, code).toBeGreaterThan(5)
      }
    }
  })

  it('draws no two symbols alike', () => {
    const seen = new Map<string, string>()
    for (const e of CATALOG) {
      if (e.category === 'graphic') continue
      const svg = new Symbol(e.code).asSVG()
      expect(seen.get(svg), e.code).toBeUndefined()
      seen.set(svg, e.code)
    }
  })
})

describe('parseCode', () => {
  it('reads a subunit after a vehicle', () => {
    expect(parseCode('modern:tank:company')).toMatchObject({ entry: { code: 'modern:tank' }, subunit: 'company' })
    expect(parseCode('modern:sp-gun:155:platoon')).toMatchObject({ entry: { code: 'modern:sp-gun:155' }, subunit: 'platoon' })
  })
  it('reads cp:battalion as the battalion command post, not a subunit', () => {
    expect(parseCode('modern:cp:battalion')).toMatchObject({ entry: { code: 'modern:cp:battalion' }, subunit: null })
  })
  it('ignores case and surrounding space', () => {
    expect(findEntry('  Modern:TANK ')?.code).toBe('modern:tank')
  })
  it.each(['', 'tank', 'modern', 'modern:', 'modern:tank:regiment', 'modern:helicopter:company', 'modern:bunker:platoon', '1942:tank', 'constructor'])('rejects %j', (c) => {
    expect(parseCode(c)).toBeNull()
  })
})
