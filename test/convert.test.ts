import { describe, expect, it } from 'vitest'
import { from2525, parseCode } from '../src'

// version 10, context 0, identity, symbol set, status 0, HQ, echelon, entity, modifiers
const unit = (id: string, hq: string, size: string, entity: string): string => `100${id}100${hq}${size}${entity}0000`
const gear = (id: string, entity: string): string => `100${id}15000${'0'}${entity}0000`

describe('from2525, numeric', () => {
  it('reads subunits', () => {
    expect(from2525(unit('6', '0', '15', '120500'))).toEqual({ code: 'modern:tank:company', side: 'own', exact: true })
    expect(from2525(unit('6', '0', '16', '121102'))).toEqual({ code: 'modern:ifv:battalion', side: 'own', exact: true })
  })
  it('makes friendly tracks the enemy, unless the feed is Russian', () => {
    const f = unit('3', '0', '14', '120500')
    expect(from2525(f)?.side).toBe('enemy')
    expect(from2525(f, { perspective: 'russian' })?.side).toBe('own')
  })
  it('shows headquarters and formations by their flag', () => {
    expect(from2525(unit('6', '2', '16', '120500'))).toEqual({ code: 'modern:cp:battalion', side: 'own', exact: true })
    expect(from2525(unit('6', '0', '18', '121102'))).toEqual({ code: 'modern:cp:brigade', side: 'own', exact: false })
  })
  it('says when the echelon is lost', () => {
    expect(from2525(unit('6', '0', '15', '130300'))).toEqual({ code: 'modern:gun', side: 'own', exact: false })
  })
  it('reads equipment', () => {
    expect(from2525(gear('6', '120200'))).toEqual({ code: 'modern:tank', side: 'own', exact: true })
    expect(from2525(gear('6', '111603'))?.code).toBe('modern:mlrs:large')
  })
  it.each([unit('4', '0', '15', '120500'), unit('1', '0', '15', '120500'), unit('6', '0', '15', '999999'), '10033000001201000000', '', 'xyz', '123'])('has no counterpart for %j', (s) => {
    expect(from2525(s)).toBeNull()
  })
})

describe('from2525, letters', () => {
  it.each([
    ['SHGPUCA----E---', 'modern:tank:company'],
    ['SHGPUCIZ---F---', 'modern:ifv:battalion'],
    ['SHGPUCFHE--D---', 'modern:sp-gun:platoon'],
    ['SHGPUCI---AH---', 'modern:cp:brigade'],
    ['SHGPEVAT-------', 'modern:tank'],
    ['shgpewxh--', 'modern:mlrs:large'],
  ])('%s is %s', (sidc, code) => {
    expect(from2525(sidc)).toMatchObject({ code, side: 'own', exact: true })
    expect(parseCode(code)).not.toBeNull()
  })
  it.each(['SHGPUCAA---E---', 'SHGPUCVF---E---', 'SHAPMF---------', 'SUGPUCA----E---', 'GHGPUCA--------'])('has no counterpart for %s', (s) => {
    expect(from2525(s)).toBeNull()
  })
})
