import { Graphic, type GraphicEntry, type GraphicOptions, type Point } from '../../src/index'

const upright: Point[] = [[0, 96], [-3, 70], [1, 48], [-3, 23], [0, 0]]
const vertical: Point[] = [[0, 96], [0, 0]]
const outline: Point[] = [[0, 33], [26, 3], [98, 4], [132, 25], [120, 58], [45, 64]]
const triangle: Point[] = [[0, 0], [94, 10], [37, 74]]

function sample(e: GraphicEntry): Point[] {
  const [, family, variant] = e.code.split(':')
  switch (family) {
    case 'boundary': return [[0, 0], [126, 0]]
    case 'firing-position': return variant === 'group' ? [[0, 0], [70, 0], [77, 111], [9, 119]] : triangle
    case 'range': return [[10, 96], [0, 48], [10, 0]]
    case 'field-of-fire': case 'direction': return [[128, 0], [0, 0]]
    case 'concentrated':
      if (variant === 'artillery') return [[0, 54], [18, 0], [73, 0], [109, 48], [90, 70], [24, 71]]
      return [[0, 0], [variant === 'unit' ? 76 : variant === 'tube' ? 38 : 25, 0]]
    case 'grenade-line': return [[0, 0], [78, 0]]
    case 'successive': return [[0, 0], [0, 116]]
    case 'barrage': return variant ? [[0, 0], [60, 0]] : [[0, 64], [0, 0]]
    case 'starting-line': case 'firing-line': case 'deployment': return vertical
    case 'breakout': return [[10, 60], [0, 0]]
    default: return e.minPoints === 3 ? outline : upright
  }
}

const labels: Record<string, GraphicOptions> = {
  occupied: { symbols: ['modern:ifv'] },
  'occupied:future': { designation: '5 мсд', time: '10.00 05.07' },
  'occupied:air-defense': { designation: '12 зрдн' },
  'firing-position:air-defense': { designation: '12 зрдн' },
  'firing-position:artillery': { designation: '1 садн' },
  'firing-position:group': { designation: 'БрАГ', time: '10.00 01.12' },
  landing: { designation: 'ТакВД', time: '2 мсб' },
  'landing:planned': { designation: '2 мсб', time: '06.00 10.11' },
  'firing-line': { designation: 'N 2', time: 'мср' },
  'firing-line:reserve': { designation: 'N 1', time: 'птадн' },
  'firing-line:antitank': { designation: 'N 2', time: 'птв' },
  'concentrated:unit': { designation: 'СО-1', time: 'мср' },
  'grenade-line': { designation: '№ 1', time: 'гв' },
  successive: { designation: '„Лиса“' },
  barrage: { designation: '„Акация“' },
  'barrage:deep': { designation: '„Берёза“' },
  'barrage:moving': { designation: '„Лев“' },
  'concentrated:artillery': { designation: '„Юпитер“' },
  'movement:single': { time: '8.00' },
  'movement:double': { time: '10.00' },
  'movement:dots': { time: '12.00' },
  'movement:crosses': { time: '19.00' },
}

export function plate(e: GraphicEntry, style: GraphicOptions = {}) {
  return new Graphic(e.code, sample(e), { ...labels[e.code.slice(7)], ...style })
}
