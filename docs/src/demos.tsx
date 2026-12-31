// The guide's live examples, by the name a page's `data-demo` slot gives. Each draws with this
// checkout's own `src/`, so the guide always shows what the library ships. The Code tab shows each
// example's function with the data and helpers it uses.
import { Graphics, BattlePlan } from './Graphics'
import { Fragment, useEffect, useMemo, useState, type ComponentType } from 'react'
import { Button, DataTable, Input, Label, SegmentedControl, Slider, type DataTableColumn } from '@kineticlogic/staresdk'
import { MapView } from '@kineticlogic/staresdk/map-view'
import type { StyleSpecification } from 'maplibre-gl'
import { TbArrowRight } from 'react-icons/tb'
import {
  BRANCHES, CATALOG, PALETTES, SOURCES, SUBUNITS, Symbol, from2525,
  type Branch, type CatalogEntry, type Category, type ColorMode, type ConvertOptions, type SymbolOptions,
} from '../../src/index'
import iconUrl from '../../assets/icon/rus-symbol-128.png'
import { log } from './lib/log'
import { MonoIcon } from './MonoIcon'
import { PLOT_EXTENT, plotStyle } from './plot'
import { Playground } from './playground'
import { useSelectSymbol } from './select'
import { Sym } from './Sym'
import { Sym2525 } from './Sym2525'
import { useSymbolStyle } from './symbolStyle'

// ---------------------------------------------------------------- Overview

/** The battle map on a stareSDK MapView. The style is rebuilt when the symbol colours change. */
function BattleMap() {
  const symbolStyle = useSymbolStyle()
  const key = JSON.stringify(symbolStyle)
  // Kept with its key: MapView reads its style once, so it must never mount on the last one's.
  const [sheet, setSheet] = useState<{ key: string; basemap: StyleSpecification } | null>(null)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    let live = true
    plotStyle(symbolStyle).then(
      (basemap) => { if (live) setSheet({ key, basemap }) },
      (err: unknown) => {
        log.error('Could not draw the battle map', err)
        if (live) setFailed(true)
      },
    )
    return () => { live = false }
  }, [key, symbolStyle])
  if (failed) return <p className="demo-status">The map could not be drawn. Reload the page to try again.</p>
  if (sheet?.key !== key) return <div className="plot-placeholder" />
  return (
    <MapView
      key={key}
      aria-label="Fictional battle map drawn with rus-symbol"
      points={[]}
      basemap={sheet.basemap}
      fitTo={{ coordinates: PLOT_EXTENT, key: 'sheet', padding: 0, maxZoom: 16 }}
      height={520}
    />
  )
}

// ---------------------------------------------------------------- Getting started

function FirstSymbol() {
  const style = useSymbolStyle()
  const symbol = useMemo(() => new Symbol('modern:ifv:company', { size: 96, direction: 60, designation: '2 мср', ...style }), [style])
  const anchor = symbol.getAnchor()
  const size = symbol.getSize()
  return (
    <div className="row row--spread">
      <div className="stage">
        <span className="stage-symbol">
          <span className="sym" dangerouslySetInnerHTML={{ __html: symbol.asSVG() }} />
          <span className="anchor" style={{ left: anchor.x, top: anchor.y }} title="getAnchor()" />
        </span>
      </div>
      <dl className="facts">
        <dt>getAnchor()</dt><dd><code>{`{ x: ${anchor.x.toFixed(1)}, y: ${anchor.y.toFixed(1)} }`}</code></dd>
        <dt>getSize()</dt><dd><code>{`{ width: ${size.width.toFixed(1)}, height: ${size.height.toFixed(1)} }`}</code></dd>
        <dt>getMetadata().name</dt><dd>{symbol.getMetadata().name}</dd>
        <dt>getMetadata().nameRu</dt><dd lang="ru">{symbol.getMetadata().nameRu}</dd>
      </dl>
    </div>
  )
}

function IconDemo() {
  return (
    <div className="row row--spread">
      <img src={iconUrl} width={96} height={96} alt="The rus-symbol icon in colour" className="icon-img" />
      <Button variant="secondary" size="sm" icon={<MonoIcon />}>Russian symbols</Button>
      <Button variant="ghost" size="xs" icon={<MonoIcon />} aria-label="Russian symbols" title="Russian symbols" />
    </div>
  )
}

// ---------------------------------------------------------------- Symbol pages

/** A symbol that opens its detail drawer, with its name and code under it and its anchor on the page. */
function SymbolButton({ entry }: { entry: CatalogEntry }) {
  const select = useSelectSymbol()
  return (
    <button type="button" className="sym-button" id={entry.code.replace(/:/g, '-')} onClick={() => select(entry.code)} aria-label={`${entry.name}: details`}>
      <span className="sym-cell"><Sym code={entry.code} size={58} /></span>
      <span className="sym-name">{entry.name}</span>
      <code>{entry.code.split(':').map((part, i) => <Fragment key={i}>{i ? <>:<wbr /></> : null}{part}</Fragment>)}</code>
    </button>
  )
}

function SymbolGrid({ category }: { category: Category }) {
  return <div className="sym-grid">{CATALOG.filter(e => e.category !== 'graphic').filter(e => e.category === category).map((e) => <SymbolButton key={e.code} entry={e} />)}</div>
}

function CommandPosts() { return <SymbolGrid category="command-post" /> }
function Infantry() { return <SymbolGrid category="infantry" /> }
function Vehicles() { return <SymbolGrid category="vehicle" /> }
function Artillery() { return <SymbolGrid category="artillery" /> }
function AirDefence() { return <SymbolGrid category="air-defence" /> }
function Aviation() { return <SymbolGrid category="aviation" /> }
function Specialists() { return <SymbolGrid category="specialist" /> }
function Fortifications() { return <SymbolGrid category="fortification" /> }

// ---------------------------------------------------------------- Codes, sides and options

interface Variant { code: string; options?: SymbolOptions; caption: string }

/** Symbols side by side, each over the code or option that made it. */
function Variants({ variants, size = 64 }: { variants: Variant[]; size?: number }) {
  return (
    <div className="row row--spread">
      {variants.map((v) => (
        <figure key={v.caption} className="variant">
          <Sym code={v.code} size={size} options={v.options} />
          <figcaption><code>{v.caption}</code></figcaption>
        </figure>
      ))}
    </div>
  )
}

function Subunits() {
  return <Variants variants={['modern:tank', ...SUBUNITS.map((s) => `modern:tank:${s}`)].map((code) => ({ code, caption: code }))} />
}

function Sides() {
  return (
    <Variants variants={[
      { code: 'modern:tank', caption: "side: 'own'" },
      { code: 'modern:gun:155', caption: "side: 'own' (printed black)" },
      { code: 'modern:tank', options: { side: 'enemy' }, caption: "side: 'enemy'" },
    ]} />
  )
}

const MODES: ColorMode[] = ['dark', 'light', 'mono']
const SWATCHES: Variant[] = [
  { code: 'modern:tank', caption: 'own' },
  { code: 'modern:sam:close', caption: 'own, supporting arms' },
  { code: 'modern:tank', options: { side: 'enemy' }, caption: 'enemy' },
]

function ColorModes() {
  return (
    <div className="modes">
      {MODES.map((mode) => (
        <div key={mode} className="mode" style={{ background: mode === 'light' ? 'var(--map-night)' : 'var(--map-paper)', color: PALETTES[mode].black }}>
          <code style={{ color: 'inherit' }}>{`colorMode: '${mode}'`}</code>
          <div className="row">
            {SWATCHES.map((v) => (
              <span key={v.caption} className="sym" title={v.caption}
                dangerouslySetInnerHTML={{ __html: new Symbol(v.code, { size: 42, colorMode: mode, ...v.options }).asSVG() }} />
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

const TURNING = [
  { value: 'modern:tank:battalion', label: 'Tank battalion' },
  { value: 'modern:motorcycle', label: 'Motorcycle' },
  { value: 'modern:sam:vehicle', label: 'SAM vehicle' },
]

function Heading() {
  const [direction, setDirection] = useState(60)
  const [code, setCode] = useState('modern:tank:battalion')
  return (
    <div className="row row--spread">
      <div className="leader-stage"><Sym code={code} size={96} options={{ direction }} /></div>
      <div className="stack controls">
        <Label>Symbol</Label>
        <SegmentedControl size="sm" aria-label="Symbol" value={code} onChange={setCode} options={TURNING} />
        <Label>Direction</Label>
        <Slider aria-label="Direction" min={0} max={355} step={5} value={direction} onChange={setDirection} formatValue={(v) => `${v}°`} />
      </div>
    </div>
  )
}

function Emplacements() {
  return (
    <Variants variants={[
      { code: 'modern:sp-gun', options: { emplacement: 'battery' }, caption: "emplacement: 'battery'" },
      { code: 'modern:mortar', options: { emplacement: 'platoon' }, caption: "emplacement: 'platoon'" },
      { code: 'modern:mlrs', options: { emplacement: 'target', side: 'enemy', designation: '28' }, caption: "emplacement: 'target'" },
    ]} />
  )
}

function Labels() {
  return (
    <Variants size={76} variants={[
      { code: 'modern:ifv:company', options: { designation: '2 мср' }, caption: 'designation' },
      { code: 'modern:cp:division', options: { inscription: '5 мсд', designation: '5 мсд', time: '10.00 05.07' }, caption: 'inscription, designation, time' },
    ]} />
  )
}

function BranchLetters() {
  return (
    <Variants variants={(Object.keys(BRANCHES) as Branch[]).map((branch) => (
      { code: 'modern:base:division', options: { branch }, caption: `branch: '${branch}' (${BRANCHES[branch].toLowerCase()})` }
    ))} />
  )
}

function Outline() {
  return (
    <div className="busy">
      <Variants variants={[
        { code: 'modern:tank:company', caption: 'none' },
        { code: 'modern:tank:company', options: { outlineWidth: 3 }, caption: 'outlineWidth: 3' },
      ]} />
    </div>
  )
}

// ---------------------------------------------------------------- Converter

const SIDC_EXAMPLES = ['SHGPUCA----E---', '10061000161211020000', 'SHGPUCFHE--D---', 'SFGPUCIZ---F---', 'SHGPUCI----H---', 'SHAPMF---------']
type Perspective = NonNullable<ConvertOptions['perspective']>

function From2525() {
  const [value, setValue] = useState(SIDC_EXAMPLES[0] ?? '')
  const [perspective, setPerspective] = useState<Perspective>('western')
  const sidc = value.trim().toUpperCase()
  const result = from2525(sidc, { perspective })
  return (
    <div className="stack">
      <div className="row row--top">
        <div className="field grow">
          <Label htmlFor="convert-sidc">MIL-STD-2525 symbol code</Label>
          <Input id="convert-sidc" value={value} onChange={(e) => setValue(e.target.value)} />
        </div>
        <SegmentedControl<Perspective> size="sm" aria-label="Whose feed" value={perspective} onChange={setPerspective}
          options={[{ value: 'western', label: 'Western feed' }, { value: 'russian', label: 'Russian feed' }]} />
      </div>
      <div className="convert-result" role="status">
        {sidc
          ? <>
            <div className="convert-2525"><Sym2525 sidc={sidc} /></div>
            <TbArrowRight aria-hidden="true" size={20} className="muted" />
            {result
              ? <><Sym code={result.code} size={56} options={{ side: result.side }} /><span><code>{result.code}</code><br /><span className="muted">{result.side === 'own' ? 'Russian side' : 'Enemy side'}{result.exact ? '' : ', with some detail lost'}</span></span></>
              : <span className="muted">null: no Russian counterpart for this one</span>}
          </>
          : <span className="muted">Type a code</span>}
      </div>
      <div className="row">
        {SIDC_EXAMPLES.map((i) => <Button key={i} size="sm" variant="secondary" onClick={() => setValue(i)}>{i}</Button>)}
      </div>
    </div>
  )
}

// ---------------------------------------------------------------- Sources and conventions

type Source = (typeof SOURCES)[keyof typeof SOURCES]

function Documents() {
  const columns: DataTableColumn<Source>[] = [
    { key: 'title', header: 'Document', render: (s) => <span><b>{s.title}</b><br /><span className="muted">{s.publisher}, {s.date}</span></span> },
    { key: 'note', header: 'Supplies', render: (s) => <span className="muted">{s.note}</span> },
  ]
  return <DataTable aria-label="Source documents" columns={columns} rows={Object.values(SOURCES)} rowKey={(s) => s.short} />
}

function Conventions() {
  const select = useSelectSymbol()
  const columns: DataTableColumn<CatalogEntry>[] = [
    { key: 'symbol', header: 'Symbol', width: 110, align: 'center', render: (e) => <Sym code={e.code} size={46} /> },
    { key: 'code', header: 'Code', width: 210, render: (e) => <code>{e.code}</code>, sortValue: (e) => e.code },
    { key: 'convention', header: 'Note', render: (e) => <span className="muted">{e.convention}</span> },
  ]
  return <DataTable aria-label="Symbols with notes" columns={columns} rows={CATALOG.filter(e => e.category !== 'graphic').filter(e => e.convention)} rowKey={(e) => e.code} onRowClick={(e) => select(e.code)} />
}

export const DEMOS: Record<string, ComponentType> = {
  battlemap: BattleMap,
  graphics: Graphics,
  plan: BattlePlan,
  firstsymbol: FirstSymbol,
  icon: IconDemo,
  commandposts: CommandPosts,
  infantry: Infantry,
  vehicles: Vehicles,
  artillery: Artillery,
  airdefence: AirDefence,
  aviation: Aviation,
  specialists: Specialists,
  fortifications: Fortifications,
  subunits: Subunits,
  sides: Sides,
  colormodes: ColorModes,
  heading: Heading,
  emplacements: Emplacements,
  labels: Labels,
  branches: BranchLetters,
  outline: Outline,
  from2525: From2525,
  playground: Playground,
  documents: Documents,
  conventions: Conventions,
}
