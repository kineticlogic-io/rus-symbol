import { CATALOG, Graphic, Symbol, type Point } from '../../src/index'
import { plate } from './plates'
import { useSymbolStyle } from './symbolStyle'

export function Graphics() {
  const style = useSymbolStyle()
  const graphics = CATALOG.filter(e => e.category === 'graphic')
  return <>{[396, 397, 398, 399, 400].map(page => <section key={page}>
    <h3>Page {page}</h3>
    <div className="graphic-grid">{graphics.filter(e => e.sources[0]?.page === page).map(e =>
      <figure key={e.code} id={e.code.replace(/:/g, '-')}>
        <div className="graphic-paper"><img src={plate(e, style).toDataURL()} alt={e.name} /></div>
        <figcaption><strong>{e.name}</strong><br /><span lang="ru">{e.nameRu}</span><br /><code>{e.code}</code></figcaption>
      </figure>)}</div>
  </section>)}</>
}

function plotted(drawing: Graphic | Symbol, [x, y]: Point) {
  const a = drawing.getAnchor()
  const { width, height } = drawing.getSize()
  return <image x={x - a.x} y={y - a.y} width={width} height={height} href={drawing.toDataURL()} />
}

/** Fictional screen coordinates. The map layer supplies the origin for each image. */
export function BattlePlan() {
  const style = useSymbolStyle()
  const layer = (code: string, points: [Point, ...Point[]], designation = '') =>
    plotted(new Graphic('modern:' + code, points, { ...style, designation }), points[0])
  return <svg className="battle-plan" viewBox="0 0 700 370" role="img" aria-label="Fictional battle plan at Alder Ford. A unit area east of the ford, opposing fronts to the west.">
    <path className="plan-wood" d="M0 0H175L155 40 78 87 0 72ZM700 370H390L470 316 540 335 700 285Z" />
    <path className="plan-river" d="M209 0Q284 69 214 164T232 370" />
    <path className="plan-road" d="M0 225L200 184 415 221 700 130M415 221L508 370" />
    <text x="206" y="211">Alder Ford</text><text x="512" y="355">East Wood</text>
    {layer('boundary:brigade', [[50, 52], [332, 40], [650, 63]])}
    {layer('fronts', [[88, 320], [78, 240], [95, 151], [84, 85]])}
    {layer('defense:tanks', [[134, 158], [132, 91]])}
    {layer('landing:planned', [[263, 115], [296, 79], [387, 97], [372, 152], [287, 148]], '2 мсб')}
    {layer('direction:attack', [[408, 176], [300, 175], [243, 181]])}
    {layer('deployment:company', [[444, 190], [444, 86]])}
    {layer('occupied', [[506, 95], [615, 87], [645, 136], [548, 154]], '1 мсб')}
    {plotted(new Symbol('modern:cp:brigade', { ...style, inscription: '7' }), [501, 238])}
    {layer('firing-position:artillery', [[563, 215], [663, 225], [610, 293]], '1 садн')}
    {layer('objective:immediate:battalion', [[325, 321], [318, 267], [322, 242]])}
    {layer('movement:double', [[403, 308], [400, 266], [404, 241]], '10.00')}
    {layer('movement:single', [[480, 308], [476, 266], [483, 241]], '8.00')}
  </svg>
}
