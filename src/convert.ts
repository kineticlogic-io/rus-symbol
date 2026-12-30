/**
 * Converter from MIL-STD-2525 symbol identification codes, so one feed can be drawn in either
 * symbology. It covers land units and land equipment that have a Russian counterpart in the
 * catalog; everything else converts to `null`.
 *
 * - MIL-STD-2525D, Joint Military Symbology, 10 June 2014: standard identity, symbol set, HQ
 *   indicator, echelon and entity of the numeric code.
 *   https://www.jcs.mil/Portals/36/Documents/Doctrine/Other_Pubs/ms_2525d.pdf
 * - MIL-STD-2525C, Common Warfighting Symbology, 17 November 2008: identity, function ID, HQ and
 *   echelon positions of the letter code.
 *   https://www.jcs.mil/Portals/36/Documents/Doctrine/Other_Pubs/ms_2525c.pdf
 */

import { parseCode, type Subunit } from './catalog'
import type { Side } from './render'

export interface ConvertOptions {
  /**
   * Whose feed it is. `western` (default): hostile tracks are the Russian side, friendly ones its
   * enemy. `russian`: the other way round.
   */
  perspective?: 'western' | 'russian'
}

export interface Converted {
  code: string
  side: Side
  /** False when the Russian symbol says less than the 2525 code did, such as a lost echelon. */
  exact: boolean
}

type Size = 'team' | 'squad' | 'section' | Subunit | Formation
type Formation = 'regiment' | 'brigade' | 'division' | 'corps' | 'army' | 'front'

const FORMATIONS: readonly string[] = ['regiment', 'brigade', 'division', 'corps', 'army', 'front']
const isSubunit = (s: Size): s is Subunit => s === 'platoon' || s === 'company' || s === 'battalion'

const NUMERIC_SIZE: Readonly<Record<string, Size>> = {
  '11': 'team', '12': 'squad', '13': 'section', '14': 'platoon', '15': 'company', '16': 'battalion',
  '17': 'regiment', '18': 'brigade', '21': 'division', '22': 'corps', '23': 'army', '24': 'front',
}
const LETTER_SIZE: Readonly<Record<string, Size>> = {
  A: 'team', B: 'squad', C: 'section', D: 'platoon', E: 'company', F: 'battalion',
  G: 'regiment', H: 'brigade', I: 'division', J: 'corps', K: 'army', L: 'front',
}

const NUMERIC_UNIT: Readonly<Record<string, string>> = {
  '120500': 'tank', '121102': 'ifv', '121105': 'ifv', '121104': 'apc', '120600': 'helicopter',
  '130100': 'sam', '130102': 'sam', '130300': 'gun', '130301': 'sp-gun', '130800': 'mortar', '130801': 'sp-mortar', '130803': 'mortar',
}
const NUMERIC_EQUIPMENT: Readonly<Record<string, string>> = {
  '110201': 'machine-gun:light', '110200': 'machine-gun:company', '110202': 'machine-gun:company',
  '110400': 'flamethrower:light', '110500': 'aa-gun', '110501': 'aa-gun:small', '110502': 'aa-gun:medium',
  '110600': 'at-gun', '110800': 'grenade-launcher:recoilless', '110900': 'gun', '111100': 'sam',
  '111200': 'atgm:portable', '111300': 'missile:tactical', '111400': 'mortar',
  '111600': 'mlrs', '111601': 'mlrs', '111602': 'mlrs:medium', '111603': 'mlrs:large', '111700': 'grenade-launcher:handheld',
  '120101': 'ifv', '120103': 'apc', '120106': 'recovery:heavy', '120200': 'tank', '120201': 'tank', '120202': 'tank', '120203': 'tank',
}

/** Letter function IDs, longest prefix first; `null` blocks a prefix that would match wrongly. */
const LETTER_FUNCTION: ReadonlyArray<readonly [string, string | null]> = [
  ['UCAA', null], ['UCAT', 'tank'], ['UCIZ', 'ifv'], ['UCIM', 'apc'], ['UCVR', 'helicopter'],
  ['UCDM', 'sam'], ['UCDG', 'aa-gun'], ['UCFHE', 'sp-gun'], ['UCFH', 'gun'], ['UCFMS', 'sp-mortar'], ['UCFMT', 'mortar'], ['UCFRM', 'mlrs'],
  ['EVAT', 'tank'], ['EVAI', 'ifv'], ['EVAA', 'apc'],
  ['EWXM', 'mlrs:medium'], ['EWXH', 'mlrs:large'], ['EWX', 'mlrs'], ['EWMA', 'sam'], ['EWMT', 'atgm:portable'], ['EWMS', 'missile:tactical'],
  ['EWGR', 'grenade-launcher:recoilless'], ['EWG', 'at-gun'], ['EWT', 'grenade-launcher:handheld'], ['EWA', 'aa-gun'],
]
const LETTER_EXACT: Readonly<Record<string, string>> = { UCA: 'tank', UCD: 'sam', UCF: 'gun', UCFM: 'mortar' }

type Hostility = 'friend' | 'hostile'
const NUMERIC_IDENTITY: Readonly<Record<string, Hostility>> = { '2': 'friend', '3': 'friend', '5': 'hostile', '6': 'hostile' }
const LETTER_IDENTITY: Readonly<Record<string, Hostility>> = { A: 'friend', F: 'friend', M: 'friend', D: 'friend', S: 'hostile', H: 'hostile', J: 'hostile', K: 'hostile' }

function build(kind: string | null, id: Hostility, size: Size | null, hq: boolean, o: ConvertOptions): Converted | null {
  const russian = (o.perspective ?? 'western') === 'russian' ? 'friend' : 'hostile'
  const side: Side = id === russian ? 'own' : 'enemy'
  // A headquarters, or any formation above battalion, is shown by its command post flag.
  if (size && (FORMATIONS.includes(size) || (hq && size === 'battalion'))) return { code: `modern:cp:${size}`, side, exact: hq }
  if (!kind) return null
  const code = `modern:${kind}`
  if (size && isSubunit(size) && parseCode(`${code}:${size}`)) return { code: `${code}:${size}`, side, exact: !hq }
  return { code, side, exact: !hq && (size === null || size === 'squad') }
}

function fromNumeric(s: string, o: ConvertOptions): Converted | null {
  const id = NUMERIC_IDENTITY[s[3] ?? '']
  const set = s.slice(4, 6)
  const entity = s.slice(10, 16)
  if (!id) return null
  if (set === '15') return build(NUMERIC_EQUIPMENT[entity] ?? null, id, null, false, o)
  if (set !== '10') return null
  const hq = '2367'.includes(s[7] ?? '')
  return build(NUMERIC_UNIT[entity] ?? null, id, NUMERIC_SIZE[s.slice(8, 10)] ?? null, hq, o)
}

function fromLetter(s: string, o: ConvertOptions): Converted | null {
  const id = LETTER_IDENTITY[s[1] ?? '']
  if (s[0] !== 'S' || s[2] !== 'G' || !id) return null
  const fn = s.slice(4, 10).replace(/[-*]+$/, '')
  if (!fn.startsWith('U') && !fn.startsWith('E')) return null
  const kind = LETTER_EXACT[fn] ?? LETTER_FUNCTION.find(([p]) => fn.startsWith(p))?.[1] ?? null
  if (fn.startsWith('E')) return build(kind, id, null, false, o)
  return build(kind, id, LETTER_SIZE[s[11] ?? ''] ?? null, 'ABCD'.includes(s[10] || '-'), o)
}

/**
 * The Russian symbol for a MIL-STD-2525 code: 20 digits (2525D/E) or 10 to 15 letters (2525B/C).
 * `null` when there is no counterpart, or the identity is neither friendly nor hostile.
 */
export function from2525(sidc: string, options: ConvertOptions = {}): Converted | null {
  const s = sidc.trim().toUpperCase()
  if (/^\d{20}(\d{10})?$/.test(s)) return fromNumeric(s, options)
  if (/^[A-Z*-]{10,15}$/.test(s)) return fromLetter(s, options)
  return null
}
