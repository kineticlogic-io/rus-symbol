import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { CATALOG } from '../src'

/** Every code in the tables of docs/CODES.md, which is the interface document for them. */
function documentedCodes(): string[] {
  const doc = readFileSync(new URL('../docs/CODES.md', import.meta.url), 'utf8')
  const codes = doc.slice(doc.indexOf('### Codes'), doc.indexOf('### Options'))
  const rows = codes.split('\n').filter((l) => l.startsWith('| ') && l.includes('`') && !l.includes('Codes after'))
  return rows.flatMap((row) => [...row.matchAll(/`([^`]+)`/g)].map(([, code]) => `modern:${code}`))
}

describe('docs/CODES.md', () => {
  it('names every code in the catalog and no others', () => {
    expect(documentedCodes().sort()).toEqual(CATALOG.filter(e => e.category !== 'graphic').map((e) => e.code).sort())
  })
})

it('documents exactly the graphic codes, names, pages, minima and suffixes', () => {
  const doc = readFileSync(new URL('../docs/CODES.md', import.meta.url), 'utf8')
  const rows = doc.split('### Graphic codes')[1]?.split('\n').filter(row => row.startsWith('| `'))
  const expected = CATALOG.filter(e => e.category === 'graphic').map(e =>
    `| \`${e.code}\` | ${e.name} | ${e.sources[0]?.page} | ${e.minPoints} | ${e.ticks ? 'yes' : 'no'} |`)
  expect(rows?.sort()).toEqual(expected.sort())
})
