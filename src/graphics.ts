/**
 * Every line and area the library draws: its code, names, page and drawing, in the order of the
 * source. `catalog.ts` adds them to `CATALOG`.
 */

import type { CatalogEntry } from './catalog'
import * as m from './marks'
import { page } from './sources'

export interface GraphicEntry extends Omit<CatalogEntry, 'category' | 'draw'> {
  readonly category: 'graphic'
  /** Fewest points it draws from: 2 for a line, 3 for an area. */
  readonly minPoints: 2 | 3
  /** Whether the code takes a `:platoon`, `:company` or `:battalion` suffix. */
  readonly ticks: boolean
  /** Whether the drawing places its own label. Otherwise the label goes to its right. */
  readonly inside: boolean
  readonly draw: (p: m.Plot) => ReturnType<CatalogEntry['draw']>
}

interface Settings {
  area?: boolean
  black?: boolean
  inside?: boolean
  ticks?: boolean
  note?: string
}

function entry(n: number, code: string, name: string, nameRu: string, draw: GraphicEntry['draw'], s: Settings = {}): GraphicEntry {
  return {
    code: 'modern:' + code, category: 'graphic', name, nameRu, sources: [page(n)], draw,
    ink: s.black ? 'black' : 'red', minPoints: s.area ? 3 : 2, ticks: !!s.ticks, inside: !!s.inside,
    convention: s.note ?? 'The curve, spacing and proportions are library choices measured from the plate.',
  }
}

const area = { area: true, inside: true, note: 'The symbol and label are centred together. A command flag sits above its caption.' }
const ends = { note: 'The two symbols are placed 18% in from the ends. The line breaks around each.' }
const landing = { ...area, note: 'The helicopter and caption are centred together. The lower line can be a unit name or time.' }
const boundary = { note: 'The two terminal points are the joins between the line and the half-circles.' }
const battery = { ...area, black: true, note: 'Points locate the rings. Tangents join the outer rings and the label sits at the hull centroid. The missile and gun variants are visual matches.' }
const black = { black: true }
const objective = { ticks: true, note: 'An unsuffixed objective has the plain arrow. A subunit adds ticks and symbols add two vehicles.' }
const time = { inside: true, note: 'Variant names describe the strokes only. The faint marks at 12.00 are read as dots. Time goes at the first point.' }
const occupied = 'Area occupied by a given unit'

export const graphicEntries: readonly GraphicEntry[] = [
  entry(396, 'boundary:brigade', 'The boundary line between Brigades', 'Разграничительная линия между бригадами', p => m.boundary(p, []), boundary),
  entry(396, 'boundary:regiment', 'The boundary line between Regiments', 'Разграничительная линия между полками', p => m.boundary(p, [12, 9, 1, 9]), boundary),
  entry(396, 'boundary:battalion', 'The boundary line between Battalions', 'Разграничительная линия между батальонами', p => m.boundary(p, [12, 9]), boundary),
  entry(396, 'occupied', occupied, 'Район расположения части', p => m.occupied(p, []), area),
  entry(396, 'occupied:future', occupied + ' (dotted line indicating future location)', 'Будущий район расположения', p => m.occupied(p, [0.5, 6]), { ...area, note: 'The caption calls for dots but the example is solid. Short round strokes represent dots.' }),
  entry(396, 'occupied:air-defense', occupied + ' (anti-aircraft missile battalion)', 'Район зенитного ракетного дивизиона', p => m.occupied(p, []), { ...area, ...black }),
  entry(396, 'firing-position:air-defense', 'Air Defense Artillery in firing position', 'Зенитный ракетный дивизион на огневой позиции', p => m.batteries(p, 'sam:close'), battery),
  entry(396, 'firing-position:artillery', 'Artillery in firing position (artillery battalion)', 'Артиллерийский дивизион на огневой позиции', p => m.batteries(p, 'sp-gun'), battery),
  entry(396, 'firing-position:group', 'Artillery in firing position (Brigade Artillery Group)', 'Бригадная артиллерийская группа на огневой позиции', m.group, { ...area, ...black, note: 'The two weapons are stacked around a central label. The broken interior curve is approximate.' }),
  entry(397, 'landing', 'Landing area for an air assault', 'Район высадки десанта', p => m.occupied(p, [], true), landing),
  entry(397, 'landing:planned', 'Planned landing area for an air assault', 'Планируемый район высадки десанта', p => m.occupied(p, [9, 7], true), landing),
  entry(397, 'defense', 'Subunits in the defense', 'Подразделения в обороне', p => m.front(p, 'defense'), { note: 'Two gaps divide the front into thirds. Rear depth follows the length of the front.' }),
  entry(397, 'defense:tanks', 'Subunits in the defense (tanks)', 'Танки в обороне', p => m.front(p, 'tanks'), { note: 'Tanks sit near both ends. Rear depth follows the length of the front.' }),
  entry(397, 'firing-line', 'On Order Firing lines (lines of counterattack)', 'Огневой рубеж по приказу', p => m.front(p, 'order'), ends),
  entry(397, 'firing-line:reserve', 'On Order Firing lines (antitank reserve of a brigade)', 'Рубеж противотанкового резерва бригады', p => m.front(p, 'reserve'), { ...black, ...ends }),
  entry(397, 'firing-line:antitank', 'On Order Firing lines (antitank platoon)', 'Рубеж противотанкового взвода', p => m.front(p, 'antitank'), { ...black, ...ends }),
  entry(397, 'repelled', 'Repelled attack', 'Отражённая атака', p => m.loop(p, false), { note: 'The loop is fitted at the midpoint of the line.' }),
  entry(397, 'withdrawal', 'Withdrawal', 'Отход', p => m.loop(p, true), { note: 'The crossing loop is fitted at the midpoint of the line.' }),
  entry(397, 'fronts', 'Opposing fronts', 'Противостоящие фронты', m.fronts, { note: 'The blue front is a parallel offset to the enemy side.' }),
  entry(397, 'field-of-fire', 'Boundary of a field of fire', 'Граница сектора обстрела', p => m.field(p, false)),
  entry(397, 'field-of-fire:additional', 'Additional boundary of a field of fire', 'Дополнительная граница сектора обстрела', p => m.field(p, true)),
  entry(398, 'range:antitank', 'Ranges of Fire (antitank weapons)', 'Дальность огня противотанковых средств', p => m.range(p, 'at')),
  entry(398, 'range:tanks', 'Ranges of Fire (tanks)', 'Дальность огня танков', p => m.range(p, 'tank')),
  entry(398, 'range:bmp', 'Ranges of Fire (BMPs)', 'Дальность огня БМП', p => m.range(p, 'bmp')),
  entry(398, 'range:small-arms', 'Ranges of Fire (small arms)', 'Дальность огня стрелкового оружия', p => m.range(p, 'small'), { note: 'The small mark is read as a bar with a short rear crosspiece.' }),
  entry(398, 'concentrated:unit', 'Concentrated Area of Fire (non artillery unit)', 'Участок сосредоточенного огня подразделения', p => m.row(p, false)),
  entry(398, 'grenade-line', 'Firing Lines for a Grenade Subunit', 'Огневой рубеж гранатомётного подразделения', p => m.row(p, true)),
  entry(398, 'concentrated:tube', 'Concentrated Fire Area (tube artillery)', 'Участок сосредоточенного огня ствольной артиллерии', p => m.concentration(p, false), { ...black, note: 'The centreline sets the length of a 2:1 rectangle.' }),
  entry(398, 'concentrated:mlrs', 'Concentrated Fire Area (MLRS artillery)', 'Участок сосредоточенного огня РСЗО', p => m.concentration(p, true), { ...black, note: 'The centreline sets the side of a square.' }),
  entry(398, 'successive', 'Successive Concentrations of Fire', 'Последовательное сосредоточение огня', m.successive, { ...black, inside: true, note: 'Three boxes follow the line in point order. Default numbering starts at 101.' }),
  entry(398, 'barrage', 'Standing Barrage Fire', 'Неподвижный заградительный огонь', p => m.starting(p, true), black),
  entry(398, 'barrage:deep', 'Deep Standing Barrage', 'Глубокий неподвижный заградительный огонь', p => m.barrage(p, false), black),
  entry(398, 'barrage:moving', 'Double Moving Barrage', 'Двойной подвижный заградительный огонь', p => m.barrage(p, true), black),
  entry(398, 'concentrated:artillery', 'Concentrated fire area (artillery unit)', 'Участок сосредоточенного огня артиллерии', m.targets, { area: true, ...black, note: 'Five boxes use a fixed layout around the centroid. Allow room for them in the outline.' }),
  entry(399, 'attack-line', 'Lines of Attack (general)', 'Рубеж атаки', p => m.task(p, 'attack', 3), { ticks: true, note: 'The default is the printed battalion. Other tick counts follow the column examples. Two gaps divide the line into thirds.' }),
  entry(399, 'attack-line:tank', 'Lines of Attack (tank battalion)', 'Рубеж атаки танкового батальона', p => m.task(p, 'tank', 3), ends),
  entry(399, 'objective:immediate', 'Immediate Objective', 'Ближайшая задача', p => m.task(p, 'immediate'), objective),
  entry(399, 'objective:subsequent', 'Subsequent Objective', 'Дальнейшая задача', p => m.task(p, 'subsequent'), objective),
  entry(399, 'direction:further', 'Direction of Further Attack', 'Направление дальнейшего наступления', m.further),
  entry(399, 'direction:attack', 'Direction of Attack or Counterattack of a Unit or Subunit', 'Направление атаки или контратаки', p => m.arrow(p.route, [9, 8])),
  entry(399, 'breakout', 'Area of a Breakout', 'Участок прорыва', m.breakout, { note: 'Points trace the blue front. Red flanks spread from its middle half. The short hachures are approximate.' }),
  entry(399, 'starting-line', 'The Starting Line, Starting Line for an Assault, Line of Regulation', 'Исходный рубеж, рубеж регулирования', m.starting),
  entry(399, 'deployment:platoon', 'Lines of Deployment (platoon columns)', 'Рубеж развёртывания во взводные колонны', p => m.task(p, 'columns', 1)),
  entry(399, 'deployment:company', 'Lines of Deployment (company columns)', 'Рубеж развёртывания в ротные колонны', p => m.task(p, 'columns', 2)),
  entry(399, 'deployment:battalion', 'Lines of Deployment (battalion columns)', 'Рубеж развёртывания в батальонные колонны', p => m.task(p, 'columns', 3)),
  entry(399, 'deployment:dismounted', 'Lines of Deployment (dismounted motorized rifle troops)', 'Рубеж спешивания мотострелков', p => m.front(p, 'dismounted')),
  entry(399, 'deployment:riders', 'Lines of Deployment (troops dismounted from tanks)', 'Рубеж спешивания танкового десанта', p => m.front(p, 'riders'), ends),
  entry(400, 'movement:single', 'Description of Movement and Time (8.00)', 'Положение к указанному времени (одинарная линия)', p => m.movement(p, 'single'), time),
  entry(400, 'movement:double', 'Description of Movement and Time (10.00)', 'Положение к указанному времени (двойная линия)', p => m.movement(p, 'double'), time),
  entry(400, 'movement:dots', 'Description of Movement and Time (12.00)', 'Положение к указанному времени (точки)', p => m.movement(p, 'dots'), time),
  entry(400, 'movement:crosses', 'Description of Movement and Time (19.00)', 'Положение к указанному времени (крестики)', p => m.movement(p, 'crosses'), time),
]
