/**
 * Every symbol the library draws: its code, its English name as the source gives it, a Russian
 * name, its page, and its geometry. A code is `<set>:<symbol>[:<variant>][:<subunit>]`; the only
 * set so far is `modern`.
 */

import { arc, circle, dot, inked, line, poly, type Prim } from './geometry'
import { graphicEntries, type GraphicEntry } from './graphics'
import * as g from './glyphs'
import { page, type Citation } from './sources'

export const SETS = ['modern'] as const
export type SymbolSet = (typeof SETS)[number]

/** Subunit sizes shown by ticks on a line ahead of a vehicle: one, two or three. */
export const SUBUNITS = ['platoon', 'company', 'battalion'] as const
export type Subunit = (typeof SUBUNITS)[number]

export const CATEGORIES = {
  'command-post': 'Command posts',
  infantry: 'Infantry weapons',
  vehicle: 'Vehicles',
  artillery: 'Artillery and antitank',
  'air-defence': 'Air defence',
  aviation: 'Aviation',
  specialist: 'Flame, engineer and radar',
  fortification: 'Fortifications',
  graphic: 'Lines and areas',
} as const
export type Category = keyof typeof CATEGORIES

/** Branch letter on an equipment base: motorized rifle, tank, artillery, air defence, airborne (p. 393). */
export const BRANCHES = { М: 'Motorized rifle', Т: 'Tank', А: 'Artillery', З: 'Air defense', Д: 'Airborne' } as const
export type Branch = keyof typeof BRANCHES

export interface DrawOptions {
  readonly inscription?: string
  readonly branch?: Branch
}

export interface CatalogEntry {
  readonly code: string
  readonly name: string
  readonly nameRu: string
  readonly category: Exclude<Category, 'graphic'>
  /** The colour the source prints a Russian symbol in: red for combined arms, black for most supporting arms. */
  readonly ink: 'red' | 'black'
  readonly sources: readonly Citation[]
  /** Equipment the source names as examples. */
  readonly examples?: string
  /** Set where the drawing goes beyond, or corrects, what the source prints. */
  readonly convention?: string
  /** Compass heading the symbol faces as printed. Absent for symbols that do not turn. */
  readonly heading?: 270 | 0
  /** Distance from the origin to the vehicle's nose, where subunit ticks attach. */
  readonly nose?: number
  /** The flag's lettering when no `inscription` is given; present on flags that carry lettering. */
  readonly inscription?: string
  readonly draw: (o: DrawOptions) => Prim[]
}

type Extra = Partial<Pick<CatalogEntry, 'examples' | 'convention' | 'heading' | 'nose' | 'inscription'>>

/** English name, then Russian. */
type Names = readonly [string, string]

const entry = (category: CatalogEntry['category'], ink: 'red' | 'black', p: number | readonly number[], code: string, [name, nameRu]: Names, draw: (o: DrawOptions) => Prim[], extra: Extra = {}): CatalogEntry => ({
  code: `modern:${code}`, name, nameRu, category, ink, sources: (typeof p === 'number' ? [p] : p).map(page), draw, ...extra,
})

/** Room for lettering inside a flag, centred at `x`, and what the source letters there. */
interface Lettering { x: number; width: number; text?: string }

/** A command post flag. */
const post = (ink: 'red' | 'black', p: number, code: string, names: Names, shape: () => Prim[], room: Lettering): CatalogEntry =>
  entry('command-post', ink, p, `cp:${code}`, names, (o) => [...shape(), ...g.flagText(o.inscription ?? room.text ?? '', room.x, room.width)], { inscription: room.text ?? '' })

const W: Extra = { heading: 270 }
const UP: Extra = { heading: 0 }
const byCalibre = 'The source shows the general symbol and says the exact gun symbol depends on calibre; this combines it with the towed gun of that calibre.'

const spGun = (ticks: readonly number[], dashes: readonly [number, number] = [-6, 6]): Prim[] => [...g.diamond(), ...g.gun({ x0: -15, x1: ticks[ticks.length - 1] ?? 15, dashes, ticks, gap: 4.4, half: 4 })]
const spMortar = (size: 0 | 1 | 2): Prim[] => [...g.diamond(), ...g.place(g.mortar(size), 0.5, size === 0 ? 3 : -1)]
const tall = (): Prim[] => g.upright(g.diamond())

const points: readonly CatalogEntry[] = [
  post('red', 391, 'front', ['Command post of a front, fleet, branch of arms, military district, air force zone or air defense zone', 'Командный пункт фронта, флота, военного округа'], g.pennant, { x: 14, width: 22 }),
  post('red', 391, 'army', ['Command post of an army, air force and air defense army, flotilla or cosmodrome', 'Командный пункт армии, флотилии'], () => g.flag(g.RECT, ...g.armyBars()), { x: 20, width: 34 }),
  post('red', 391, 'corps', ['Command post of a corps, air defense corps, squadron or naval base', 'Командный пункт корпуса, эскадры, военно-морской базы'], () => g.flag(g.RECT, ...g.corpsBars()), { x: 20, width: 28 }),
  post('red', 391, 'division', ['Command post of a division, air force division or air defense division', 'Командный пункт дивизии'], () => g.flag(g.SWALLOWTAIL), { x: 15.5, width: 26 }),
  post('black', 391, 'site', ['Command post of an important site', 'Командный пункт важного объекта'], () => g.flag(g.SWALLOWTAIL), { x: 15.5, width: 26 }),
  post('red', 391, 'brigade', ['Command post of a brigade or fortified area', 'Командный пункт бригады, укреплённого района'], () => g.flag(g.SLANT_IN), { x: 18, width: 30 }),
  post('red', 392, 'regiment', ['Command post of a regiment, otriad (detachment), psychological operations group or kommandatura', 'Командный пункт полка, отряда, комендатура'], () => g.flag(g.RECT), { x: 20, width: 34 }),
  post('red', 392, 'battalion', ['Observation-command post of a battalion, separate squadron or radar company', 'Командно-наблюдательный пункт батальона'], () => g.flag(g.TRIANGLE), { x: 5.5, width: 8 }),
  entry('command-post', 'red', 393, 'base:division', ['Equipment and armaments base in support of a division', 'База хранения вооружения и техники (дивизия)'],
    (o) => [...g.rhombusTab(), ...g.flagText(o.inscription ?? 'БХВТ', 13.5, 23), ...g.flagText(o.branch ?? 'М', 34.5, 6.5)], { inscription: 'БХВТ' }),
  entry('command-post', 'red', 393, 'base:brigade', ['Equipment and armaments base in support of a brigade', 'База хранения вооружения и техники (бригада)'],
    (o) => [...g.triangleTab(), ...g.flagText(o.inscription ?? 'БХВТ', 14, 25), ...g.place(g.flagText(o.branch ?? 'Д', 33, 5.5), 1, 0, -2.5)], { inscription: 'БХВТ' }),
  post('black', 393, 'rocket-base', ['Command post of a rocket maintenance base', 'Командный пункт ракетной технической базы'], () => g.flag(g.SLANT_OUT), { x: 17.5, width: 31, text: 'ФРВБ' }),
  post('red', 393, 'rear-services', ['Command post of a rear services hospital, center or forward operating base for an army or front', 'Командный пункт тыловой базы армии, фронта'], () => g.flag(g.SLANT_OUT), { x: 17.5, width: 31, text: 'ФТБ' }),
  entry('command-post', 'red', 393, 'cp:operational-group', ['Command post of an operational group for a front or fleet', 'Командный пункт оперативной группы фронта, флота'], () => [circle(0, 0, 14), g.star(12.5)]),
  entry('command-post', 'red', 393, 'cp:nuclear-response', ['Command post of an operational group for nuclear munitions disaster response', 'Командный пункт оперативной группы по ликвидации аварий с ядерными боеприпасами'], () => [circle(0, 0, 14), ...inked('black', [g.star(12.5)])]),

  entry('infantry', 'red', 394, 'machine-gun:light', ['Light machine gun', 'Ручной пулемёт'], () => g.machineGun([16], 16), { ...W, examples: 'RPK, PKP' }),
  entry('infantry', 'red', 394, 'machine-gun:company', ['Company machine gun', 'Ротный пулемёт'], () => g.machineGun([10, 16], 10), { ...W, examples: 'PKM' }),
  entry('infantry', 'red', 394, 'grenade-launcher:handheld', ['Handheld antitank grenade launcher', 'Ручной противотанковый гранатомёт'], () => g.launcher([4], false), { ...W, examples: 'RPG-7V2' }),
  entry('infantry', 'red', 394, 'grenade-launcher:automatic', ['Automatic grenade launcher', 'Автоматический гранатомёт'], () => g.launcher([4], true), { ...W, examples: 'AGS-17' }),
  entry('infantry', 'black', 394, 'grenade-launcher:recoilless', ['Heavy antitank recoilless rifle', 'Станковый противотанковый гранатомёт'], () => g.launcher([-0.5, 5], false), { ...W, examples: 'SPG-9' }),
  entry('infantry', 'black', 400, 'flamethrower:light', ['Light infantry flamethrower', 'Лёгкий пехотный огнемёт'], () => g.flamethrower(false), { ...W, examples: 'RPO Shmel' }),
  entry('infantry', 'black', 400, 'flamethrower:heavy', ['Heavy infantry flamethrower', 'Тяжёлый пехотный огнемёт'], () => g.flamethrower(true), { ...W, examples: 'TPO-70' }),

  entry('vehicle', 'red', [394, 392], 'tank', ['Tank', 'Танк'], g.diamond, { ...W, nose: g.DIAMOND_NOSE, examples: 'T-72B3, T-80BV, T-90A, T-14' }),
  entry('vehicle', 'red', 394, 'tank:amphibious', ['Amphibious tank', 'Плавающий танк'], () => [...g.diamond(), g.tick(24, 7)], { ...W, nose: g.DIAMOND_NOSE, examples: 'PT-76, 2S25 Sprut-SD' }),
  entry('vehicle', 'red', 394, 'tank:mine-plow', ['Tank equipped with a mine plow', 'Танк с ножевым минным тралом'], () => [...g.diamond(), poly([[-29, -10], [-24, -10], [-24, 10], [-29, 10]], false)], W),
  entry('vehicle', 'red', [394, 392], 'ifv', ['Infantry fighting vehicle (BMP)', 'Боевая машина пехоты (БМП)'], g.ifv, { ...W, nose: g.HULL_NOSE, examples: 'BMP-2, BMP-3, T-15' }),
  entry('vehicle', 'red', [394, 392], 'apc', ['Armored personnel carrier (BTR)', 'Бронетранспортёр (БТР)'], g.hull, { ...W, nose: g.HULL_NOSE, examples: 'BTR-82, BTR-82A, Bumerang, Kurganets' }),
  entry('vehicle', 'red', 394, 'recon:brm', ['Reconnaissance vehicle (BRM)', 'Боевая разведывательная машина (БРМ)'], () => [...g.hull(), g.band(14, 21)], { ...W, nose: g.HULL_NOSE }),
  entry('vehicle', 'red', 394, 'recon:brdm', ['Combat reconnaissance patrol vehicle (BRDM)', 'Боевая разведывательно-дозорная машина (БРДМ)'], () => [...g.truck(), g.band(12.5, 19.5)], { ...W, nose: g.TRUCK_NOSE, examples: 'BRDM-2' }),
  entry('vehicle', 'red', 394, 'truck', ['Automobile or truck', 'Автомобиль'], g.truck, { ...W, nose: g.TRUCK_NOSE, examples: 'ZIL-131, KamAZ-6560' }),
  entry('vehicle', 'red', 394, 'truck:ambulance', ['Ambulance', 'Санитарный автомобиль'], () => [...g.truck(), line(-4, 0, 6, 0), line(1, -5, 1, 5)], { ...W, nose: g.TRUCK_NOSE }),
  entry('vehicle', 'red', 394, 'truck:trailer', ['Automobile or truck with trailer', 'Автомобиль с прицепом'], () => [...g.truck(), line(19.5, 0, 27, 0), poly([[27, -10], [38, -10], [38, 10], [27, 10]], true)], { ...W, nose: g.TRUCK_NOSE }),
  entry('vehicle', 'red', 394, 'recovery:heavy', ['Heavy recovery vehicle', 'Бронированная ремонтно-эвакуационная машина (на базе танка)'], () => [...g.diamond(), ...g.hook(24)], { ...W, nose: g.DIAMOND_NOSE, examples: 'BREM-1' }),
  entry('vehicle', 'red', 394, 'recovery:tracked', ['Tracked recovery vehicle', 'Бронированная ремонтно-эвакуационная машина (гусеничная)'], () => [...g.hull(), ...g.hook(21)], { ...W, nose: g.HULL_NOSE, examples: 'BREM-L' }),
  entry('vehicle', 'red', 394, 'recovery:truck', ['Automobile or truck recovery vehicle', 'Колёсный эвакуационный тягач'], () => [...g.truck(), ...g.hook(19.5)], { ...W, nose: g.TRUCK_NOSE, examples: 'KET-T' }),
  entry('vehicle', 'red', 394, 'motorcycle', ['Motorcycle', 'Мотоцикл'], () => [arc(-9, 0, 12, 105, 255), line(-21, 0, 21, 0), line(2, 0, 2, -11.5), line(-3.5, -11.5, 7.5, -11.5)], W),

  entry('artillery', 'black', 394, 'gun', ['Field gun', 'Орудие полевой артиллерии'], () => g.gun({ x0: -16, x1: 16, dashes: [-7, 8] }), W),
  entry('artillery', 'black', 394, 'gun:122', ['Field gun, calibers up to 122 mm', 'Орудие калибра до 122 мм'], () => g.gun({ x0: -16, x1: 16, dashes: [-7, 7.5], ticks: [16] }), { ...W, examples: 'D-30' }),
  entry('artillery', 'black', 394, 'gun:155', ['Field gun, calibers up to 155 mm', 'Орудие калибра до 155 мм'], () => g.gun({ x0: -16, x1: 16, dashes: [-7.5, 6.5], ticks: [11.5, 16] }), { ...W, examples: 'Msta-B' }),
  entry('artillery', 'black', 394, 'gun:over-155', ['Field gun, calibers over 155 mm', 'Орудие калибра более 155 мм'], () => g.gun({ x0: -16, x1: 16.5, dashes: [-10, 3.5], ticks: [7.5, 12, 16.5] }), W),
  entry('artillery', 'black', 394, 'gun:nuclear', ['Field gun, nuclear munitions', 'Орудие с ядерными боеприпасами'], () => g.gun({ x0: -20, x1: 20, dashes: [-13, 1.5], ticks: [11, 15.5, 20], dot: 5.5 }), W),
  entry('artillery', 'black', 394, 'sp-gun', ['Self-propelled gun', 'Самоходное орудие'], () => spGun([], [-6, 6]), { ...W, nose: g.DIAMOND_NOSE, examples: 'Msta-S' }),
  entry('artillery', 'black', 394, 'sp-gun:122', ['Self-propelled gun, calibers up to 122 mm', 'Самоходное орудие калибра до 122 мм'], () => spGun([13]), { ...W, nose: g.DIAMOND_NOSE, convention: byCalibre }),
  entry('artillery', 'black', 392, 'sp-gun:155', ['Self-propelled gun, calibers up to 155 mm', 'Самоходное орудие калибра до 155 мм'], () => spGun([9, 13], [-7, 4]), { ...W, nose: g.DIAMOND_NOSE }),
  entry('artillery', 'black', 394, 'sp-gun:over-155', ['Self-propelled gun, calibers over 155 mm', 'Самоходное орудие калибра более 155 мм'], () => spGun([5, 9, 13], [-9, 1]), { ...W, nose: g.DIAMOND_NOSE, convention: byCalibre }),
  entry('artillery', 'black', 394, 'at-gun', ['Antitank gun', 'Противотанковое орудие'], () => g.gun({ x0: -17, x1: 10.5, dashes: [-8, 6], fork: [10.5, 17] }), W),
  entry('artillery', 'black', 394, 'at-gun:85', ['Antitank gun, calibers up to 85 mm', 'Противотанковое орудие калибра до 85 мм'], () => g.gun({ x0: -17, x1: 11, dashes: [-8, 6], ticks: [10], fork: [11, 17] }), W),
  entry('artillery', 'black', 394, 'at-gun:100', ['Antitank gun, 100 mm caliber', 'Противотанковое орудие калибра 100 мм'], () => g.gun({ x0: -17, x1: 11.5, dashes: [-10, 3.5], ticks: [6.5, 10.8], fork: [11.5, 17] }), { ...W, examples: 'MT-12 Rapira' }),
  entry('artillery', 'black', 394, 'at-gun:over-100', ['Antitank gun, calibers over 100 mm', 'Противотанковое орудие калибра более 100 мм'], () => g.gun({ x0: -17, x1: 12, dashes: [-12, -0.5], ticks: [2.7, 7, 11.3], fork: [12, 17.5] }), W),
  entry('artillery', 'black', 397, 'at-gun:vehicle', ['Antitank gun on a combat vehicle', 'Самоходное противотанковое орудие'], () => [...g.hull(), ...g.gun({ x0: -12, x1: 9, dashes: [-5, 5], fork: [9, 15], gap: 4.2, half: 4 })], { ...W, nose: g.HULL_NOSE, convention: 'Taken from the antitank reserve of the on-order firing line on p. 397, where it is drawn but not named.' }),
  entry('artillery', 'black', 395, 'atgm:portable', ['Portable antitank guided missile', 'Переносной противотанковый ракетный комплекс (ПТРК)'], () => [g.box(9), line(-17, 0, -9, 0), g.missileFork(9)], { ...W, examples: '9M115 Metis' }),
  entry('artillery', 'black', 395, 'atgm:vehicle', ['Antitank guided missile on a combat vehicle', 'Самоходный противотанковый ракетный комплекс (ПТРК)'], () => [...g.hull(), g.missileFork(21)], { ...W, nose: g.HULL_NOSE, examples: '9M123 Khrizantema, 9P162 Kornet-T' }),
  entry('artillery', 'black', 395, 'mlrs', ['Multiple launch rocket system, general or small caliber', 'Реактивная система залпового огня (РСЗО)'], () => g.rocketLauncher(0), { ...W, examples: 'BM-21 Grad' }),
  entry('artillery', 'black', 395, 'mlrs:medium', ['Multiple launch rocket system, medium caliber', 'РСЗО среднего калибра'], () => g.rocketLauncher(1), { ...W, examples: 'BM-27 Uragan' }),
  entry('artillery', 'black', 395, 'mlrs:large', ['Multiple launch rocket system, large caliber', 'РСЗО крупного калибра'], () => g.rocketLauncher(2), { ...W, examples: 'BM-30 Smerch', convention: 'The source prints "BM-27 Smerch"; Smerch is the BM-30.' }),
  entry('artillery', 'black', 395, 'mortar', ['Mortar', 'Миномёт'], () => g.mortar(0), W),
  entry('artillery', 'black', 395, 'mortar:medium', ['Mortar, small caliber (up to 82 mm) and medium caliber (up to 100 mm)', 'Миномёт малого и среднего калибра (до 100 мм)'], () => g.mortar(1), { ...W, examples: '2B14 Podnos' }),
  entry('artillery', 'black', 395, 'mortar:large', ['Mortar, large caliber', 'Миномёт крупного калибра'], () => g.mortar(2), { ...W, examples: '2S12 Sani' }),
  entry('artillery', 'black', 395, 'sp-mortar', ['Self-propelled mortar', 'Самоходный миномёт'], () => spMortar(0), { ...W, nose: g.DIAMOND_NOSE, examples: '2S9 Nona' }),
  entry('artillery', 'black', 395, 'sp-mortar:large', ['Self-propelled mortar, large caliber', 'Самоходный миномёт крупного калибра'], () => spMortar(2), { ...W, nose: g.DIAMOND_NOSE, convention: 'The source shows the general symbol and says the exact mortar symbol depends on calibre; this combines it with the large-calibre mortar.' }),
  entry('artillery', 'black', 395, 'missile:tactical', ['Tactical rocket in launch position', 'Тактическая ракета на стартовой позиции'], () => g.missile([17]), { ...UP, examples: 'Scud' }),
  entry('artillery', 'black', 395, 'missile:operational', ['Tactical-operational rocket in launch position', 'Оперативно-тактическая ракета на стартовой позиции'], () => g.missile([15.5, 20.5]), { ...UP, examples: '9K720 Iskander' }),

  entry('air-defence', 'black', 395, 'aa-gun', ['Anti-aircraft artillery', 'Зенитное орудие'], () => g.flak([]), UP),
  entry('air-defence', 'black', 395, 'aa-gun:small', ['Anti-aircraft artillery, small caliber', 'Зенитное орудие малого калибра'], () => g.flak([17]), UP),
  entry('air-defence', 'black', 395, 'aa-gun:medium', ['Anti-aircraft artillery, medium caliber', 'Зенитное орудие среднего калибра'], () => g.flak([12, 17]), UP),
  entry('air-defence', 'black', 395, 'aa-gun:sp', ['Self-propelled anti-aircraft artillery system (ZSU)', 'Зенитная самоходная установка (ЗСУ)'], () => [...tall(), ...g.arrowUp(14, -16, 7), line(-5, -5, -5, 6), line(5, -5, 5, 6)], { ...UP, nose: g.DIAMOND_NOSE, examples: 'ZSU-23-4 Shilka' }),
  entry('air-defence', 'black', 395, 'sam', ['Anti-aircraft rocket system (ZRK)', 'Зенитный ракетный комплекс (ЗРК)'], () => g.sam('general'), UP),
  entry('air-defence', 'black', 395, 'sam:close', ['Anti-aircraft rocket system, close range (up to 10 km)', 'ЗРК ближнего действия (до 10 км)'], () => g.sam('close'), { ...UP, examples: 'Igla, Tunguska, Strela-10, Osa, Pantsir-S1' }),
  entry('air-defence', 'black', 395, 'sam:short', ['Anti-aircraft rocket system, short range (up to 30 km)', 'ЗРК малой дальности (до 30 км)'], () => g.sam('short'), { ...UP, examples: 'Tor' }),
  entry('air-defence', 'black', 395, 'sam:medium', ['Anti-aircraft rocket system, medium range (up to 100 km)', 'ЗРК средней дальности (до 100 км)'], () => g.sam('medium'), { ...UP, examples: 'S-300V, Buk' }),
  entry('air-defence', 'black', 395, 'sam:vehicle', ['Combat vehicle with a close range anti-aircraft missile system', 'Боевая машина ЗРК ближнего действия'], () => [...g.upright(g.hull()), ...g.place(g.sam('close'), 0.62, 0, 3)], { ...UP, nose: g.HULL_NOSE, examples: '9K35 Strela-10' }),
  entry('air-defence', 'black', 395, 'sam:gun-missile', ['Self-propelled anti-aircraft artillery and missile system', 'Зенитный пушечно-ракетный комплекс'], () => [...tall(), ...g.place(g.sam('close'), 0.56, 0, -2.5), line(-6, -5, -6, 3), line(6, -5, 6, 3)], { ...UP, nose: g.DIAMOND_NOSE, examples: '9K22 Tunguska' }),

  entry('aviation', 'red', 400, 'helicopter', ['Helicopter', 'Вертолёт'], () => g.helicopter('general')),
  entry('aviation', 'red', 400, 'helicopter:combat', ['Combat helicopter', 'Боевой вертолёт'], () => g.helicopter('combat'), { examples: 'Mi-24, Mi-28, Ka-50, Ka-52' }),
  entry('aviation', 'red', 400, 'helicopter:ew', ['Electronic warfare helicopter', 'Вертолёт радиоэлектронной борьбы'], () => g.helicopter('ew'), { examples: 'Mi-8MTPR' }),
  entry('aviation', 'red', 400, 'helicopter:asw', ['Anti-submarine warfare helicopter', 'Противолодочный вертолёт'], () => g.helicopter('asw'), { examples: 'Ka-27' }),
  entry('aviation', 'red', 400, 'helicopter:recon', ['Reconnaissance helicopter', 'Разведывательный вертолёт'], () => g.helicopter('recon')),
  entry('aviation', 'red', 400, 'helicopter:transport', ['Transport helicopter', 'Транспортный вертолёт'], () => g.helicopter('transport'), { examples: 'Mi-8, Mi-17' }),
  entry('aviation', 'red', 400, 'helicopter:medevac', ['Medevac helicopter', 'Санитарный вертолёт'], () => g.helicopter('medevac'), { convention: 'The mark in the circle is too small to read in the source; it is drawn as the cross the ambulance carries (p. 394).' }),
  entry('aviation', 'red', 400, 'helicopter:artillery-spotting', ['Artillery spotting helicopter', 'Вертолёт-корректировщик'], () => g.helicopter('artillery-spotting')),
  entry('aviation', 'red', 400, 'uav:short', ['Unmanned aerial system, short range', 'Беспилотный летательный аппарат малой дальности'], () => g.uav(false), { examples: 'Granat-1, Orlan-10, Zastava, Eleron' }),
  entry('aviation', 'red', 400, 'uav:medium', ['Unmanned aerial system, medium range', 'Беспилотный летательный аппарат средней дальности'], () => g.uav(true), { examples: 'Forpost' }),

  entry('specialist', 'black', 400, 'flame-vehicle:transport', ['Heavy combat vehicle for flamethrower operators', 'Боевая машина огнемётчиков'], () => [...g.diamond(), ...g.place(g.flamethrower(false), 0.62, -2.5)], { ...W, nose: g.DIAMOND_NOSE, examples: 'BMO-T' }),
  entry('specialist', 'black', 400, 'flame-vehicle:heavy', ['Heavy flamethrower system', 'Тяжёлая огнемётная система'], () => [...g.diamond(), ...g.place(g.flamethrower(true), 0.62, -2.5)], { ...W, nose: g.DIAMOND_NOSE, examples: 'TOS-1, TOS-1A' }),
  entry('specialist', 'black', 400, 'mine-clearing', ['Rocket-launched mine clearing system', 'Установка разминирования'], () => [line(-13, -7, 18.5, 9), ...g.place([poly([[0, 0], [9, 0.5], [5, 8]], true, true)], 1, -18.5, -10), line(-11, 9, 18.5, 9), line(-0.5, -0.6, -0.5, 9)], { examples: 'UR-83' }),
  entry('specialist', 'black', 400, 'radar:surveillance', ['Battlefield surveillance radar vehicle', 'Радиолокационная станция разведки наземных целей'], g.surveillanceRadar, { examples: 'SNAR-10M1' }),
  entry('specialist', 'black', 400, 'radar:counter-battery', ['Counter-battery radar vehicle', 'Радиолокационная станция контрбатарейной борьбы'], g.counterBatteryRadar, { examples: 'Zoopark-1M' }),
  entry('specialist', 'black', 401, 'artillery-recon', ['Artillery reconnaissance vehicle', 'Подвижный разведывательный пункт'], () => [...g.hull(), poly([[21, -10], [5, 0], [21, 10]], false), dot(15.5, 0, 2.2)], { ...W, nose: g.HULL_NOSE, examples: 'PRP-4A Argus, PRP-4MU Deuterium' }),

  entry('fortification', 'red', 401, 'position', ['Fighting position', 'Окоп'], () => g.rampart(4), W),
  entry('fortification', 'red', 401, 'position:tank', ['Tank fighting position', 'Окоп для танка'], () => [...g.rampart(-26.5), ...g.diamond()], W),
  entry('fortification', 'red', 401, 'position:apc', ['BTR fighting position', 'Окоп для БТР'], () => [...g.rampart(-23.5), ...g.ifv()], { ...W, convention: 'The source labels this "BTR" but draws the BMP symbol; the library draws what is printed.' }),
  entry('fortification', 'black', 401, 'position:mortar', ['Mortar fighting position', 'Окоп для миномёта'], () => [...g.rampart(-15), ...g.mortar(1)], W),
  entry('fortification', 'red', 401, 'shelter:vehicle', ['Vehicle shelter', 'Укрытие для машины'], () => [...g.truck(), poly([[-17, -13], [-39, 0], [-17, 13]], false)], W),
  entry('fortification', 'red', 401, 'trench:communications', ['Communications trench', 'Ход сообщения'], () => [...g.rampart(-16), poly([[-17, -4.5], [9, -4.5], [0, 4.5], [25, 4.5]], false)], W),
  entry('fortification', 'black', 401, 'trench:covered', ['Covered trench', 'Перекрытая траншея'], () => [poly([[-21, -6.5], [-5, -6.5], [5.5, 6.5], [21, 6.5]], false), poly([[-12, -1.5], [10, -1.5], [10, 1.5], [-12, 1.5]], true, true)]),
  entry('fortification', 'black', 401, 'bunker', ['Bunker', 'Блиндаж'], () => g.bunker([])),
  entry('fortification', 'black', 401, 'bunker:reinforced', ['Reinforced bunker', 'Убежище'], () => g.bunker([poly([[-18.5, -15], [18.5, -15], [18.5, 3], [-18.5, 3]], true, true)])),
  entry('fortification', 'black', 401, 'bunker:command', ['Command bunker', 'Командный пункт в блиндаже'], () => g.bunker([line(-18.5, 3, 18.5, -15)])),
  entry('fortification', 'black', 401, 'observation-post', ['Observation post', 'Наблюдательный пункт'], () => [poly([[-11, -9.5], [11, -9.5], [11, 9.5], [-11, 9.5]], true), poly([[-11, 9.5], [0, -9.5], [11, 9.5]], false)]),
]

export const CATALOG: readonly (CatalogEntry | GraphicEntry)[] = [...points, ...graphicEntries]

const BY_CODE = new Map(points.map((e) => [e.code, e]))

/** A catalog entry with the subunit its code names, if any. */
export interface Parsed<T> {
  readonly entry: T
  readonly subunit: Subunit | null
}
export type ParsedCode = Parsed<CatalogEntry>

const isSubunit = (s: string): s is Subunit => (SUBUNITS as readonly string[]).includes(s)

/** Reads a code against a catalog: an exact entry, or an entry that takes a subunit, followed by one. */
export function readCode<T>(code: string, byCode: ReadonlyMap<string, T>, takesSubunit: (entry: T) => boolean): Parsed<T> | null {
  const c = code.trim().toLowerCase()
  const exact = byCode.get(c)
  if (exact) return { entry: exact, subunit: null }
  const cut = c.lastIndexOf(':')
  const last = c.slice(cut + 1)
  const base = byCode.get(c.slice(0, Math.max(0, cut)))
  return base && takesSubunit(base) && isSubunit(last) ? { entry: base, subunit: last } : null
}

/** Reads a symbol code; `null` when it names nothing the library draws. Case is ignored. */
export const parseCode = (code: string): ParsedCode | null => readCode(code, BY_CODE, (e) => e.nose !== undefined)

/** The catalog entry a code draws, ignoring its subunit. */
export const findEntry = (code: string): CatalogEntry | undefined => parseCode(code)?.entry

const SUBUNIT_RU: Readonly<Record<Subunit, string>> = { platoon: 'взвод', company: 'рота', battalion: 'батальон' }

/** The code and names of an entry, with its subunit. */
export function named(entry: Pick<CatalogEntry, 'code' | 'name' | 'nameRu'>, unit: Subunit | null): { code: string; name: string; nameRu: string } {
  if (!unit) return { code: entry.code, name: entry.name, nameRu: entry.nameRu }
  return { code: `${entry.code}:${unit}`, name: `${entry.name}, ${unit}`, nameRu: `${entry.nameRu}, ${SUBUNIT_RU[unit]}` }
}
