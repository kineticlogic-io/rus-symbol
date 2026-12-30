const e={battlemap:{code:`import { useEffect, useState } from 'react'
import { useTheme } from '@kineticlogic/staresdk'
import { MapView } from '@kineticlogic/staresdk/map-view'
import { type StyleSpecification } from 'maplibre-gl'
import { useSymbolStyle } from './army'
import { PLOT_EXTENT, plotStyle, type PlotColours } from './plot'

const SHEET: Record<'dark' | 'light', PlotColours> = {
  dark: { paper: '#1A2014', grid: '#2A3320', wood: '#26351D', water: '#31586B', road: '#5C5138', contour: '#4A4128', ink: '#A8A68C' },
  light: { paper: '#F8F5E8', grid: '#E2DEC8', wood: '#CFE0B4', water: '#8FBFD6', road: '#D9A866', contour: '#D8BE94', ink: '#3A3A30' },
}

function BattleMap() {
  const symbolStyle = useSymbolStyle()
  const { theme } = useTheme()
  const key = \`\${theme}-\${JSON.stringify(symbolStyle)}\`
  // Kept with its key: MapView reads its style once, so it must never mount on the last theme's.
  const [sheet, setSheet] = useState<{ key: string; basemap: StyleSpecification } | null>(null)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    let live = true
    plotStyle(symbolStyle, SHEET[theme]).then(
      (basemap) => { if (live) setSheet({ key, basemap }) },
      (err: unknown) => {
        console.error('Could not draw the battle map', err)
        if (live) setFailed(true)
      },
    )
    return () => { live = false }
  }, [key, symbolStyle, theme])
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
`,file:"docs/src/demos.tsx",lines:[28,58]},firstsymbol:{code:`import { useMemo } from 'react'
import { Symbol } from '@kineticlogic/rus-symbol'
import { useSymbolStyle } from './army'

function FirstSymbol() {
  const style = useSymbolStyle()
  const symbol = useMemo(() => new Symbol('modern:ifv:company', { size: 96, direction: 60, designation: '2 мср', ...style }), [style])
  const anchor = symbol.getAnchor()
  const size = symbol.getSize()
  return (
    <div className="row row--spread">
      <span className="stage-symbol">
        <span className="sym" dangerouslySetInnerHTML={{ __html: symbol.asSVG() }} />
        <span className="anchor" style={{ left: anchor.x, top: anchor.y }} title="getAnchor()" />
      </span>
      <dl className="facts">
        <dt>getAnchor()</dt><dd><code>{\`{ x: \${anchor.x.toFixed(1)}, y: \${anchor.y.toFixed(1)} }\`}</code></dd>
        <dt>getSize()</dt><dd><code>{\`{ width: \${size.width.toFixed(1)}, height: \${size.height.toFixed(1)} }\`}</code></dd>
        <dt>getMetadata().name</dt><dd>{symbol.getMetadata().name}</dd>
        <dt>getMetadata().nameRu</dt><dd lang="ru">{symbol.getMetadata().nameRu}</dd>
      </dl>
    </div>
  )
}
`,file:"docs/src/demos.tsx",lines:[62,81]},icon:{code:`import { Button } from '@kineticlogic/staresdk'
import iconUrl from '../../assets/icon/rus-symbol-128.png'
import { MonoIcon } from './MonoIcon'

function IconDemo() {
  return (
    <div className="row row--spread">
      <img src={iconUrl} width={96} height={96} alt="The rus-symbol icon in colour" className="icon-img" />
      <Button variant="secondary" size="sm" icon={<MonoIcon />}>Russian symbols</Button>
      <Button variant="ghost" size="xs" icon={<MonoIcon />} aria-label="Russian symbols" title="Russian symbols" />
    </div>
  )
}
`,file:"docs/src/demos.tsx",lines:[83,91]},commandposts:{code:`import { Fragment } from 'react'
import { CATALOG, type CatalogEntry, type Category } from '@kineticlogic/rus-symbol'
import { useSelectSymbol } from './select'
import { Sym } from './Sym'

function SymbolButton({ entry }: { entry: CatalogEntry }) {
  const select = useSelectSymbol()
  return (
    <button type="button" className="sym-button" id={entry.code.replace(/:/g, '-')} onClick={() => select(entry.code)} aria-label={\`\${entry.name}: details\`}>
      <span className="sym-cell"><Sym code={entry.code} size={58} /></span>
      <span className="sym-name">{entry.name}</span>
      <code>{entry.code.split(':').map((part, i) => <Fragment key={i}>{i ? <>:<wbr /></> : null}{part}</Fragment>)}</code>
    </button>
  )
}

function SymbolGrid({ category }: { category: Category }) {
  return <div className="sym-grid">{CATALOG.filter((e) => e.category === category).map((e) => <SymbolButton key={e.code} entry={e} />)}</div>
}

function CommandPosts() { return <SymbolGrid category="command-post" /> }
`,file:"docs/src/demos.tsx",lines:[111,111]},infantry:{code:`import { Fragment } from 'react'
import { CATALOG, type CatalogEntry, type Category } from '@kineticlogic/rus-symbol'
import { useSelectSymbol } from './select'
import { Sym } from './Sym'

function SymbolButton({ entry }: { entry: CatalogEntry }) {
  const select = useSelectSymbol()
  return (
    <button type="button" className="sym-button" id={entry.code.replace(/:/g, '-')} onClick={() => select(entry.code)} aria-label={\`\${entry.name}: details\`}>
      <span className="sym-cell"><Sym code={entry.code} size={58} /></span>
      <span className="sym-name">{entry.name}</span>
      <code>{entry.code.split(':').map((part, i) => <Fragment key={i}>{i ? <>:<wbr /></> : null}{part}</Fragment>)}</code>
    </button>
  )
}

function SymbolGrid({ category }: { category: Category }) {
  return <div className="sym-grid">{CATALOG.filter((e) => e.category === category).map((e) => <SymbolButton key={e.code} entry={e} />)}</div>
}

function Infantry() { return <SymbolGrid category="infantry" /> }
`,file:"docs/src/demos.tsx",lines:[112,112]},vehicles:{code:`import { Fragment } from 'react'
import { CATALOG, type CatalogEntry, type Category } from '@kineticlogic/rus-symbol'
import { useSelectSymbol } from './select'
import { Sym } from './Sym'

function SymbolButton({ entry }: { entry: CatalogEntry }) {
  const select = useSelectSymbol()
  return (
    <button type="button" className="sym-button" id={entry.code.replace(/:/g, '-')} onClick={() => select(entry.code)} aria-label={\`\${entry.name}: details\`}>
      <span className="sym-cell"><Sym code={entry.code} size={58} /></span>
      <span className="sym-name">{entry.name}</span>
      <code>{entry.code.split(':').map((part, i) => <Fragment key={i}>{i ? <>:<wbr /></> : null}{part}</Fragment>)}</code>
    </button>
  )
}

function SymbolGrid({ category }: { category: Category }) {
  return <div className="sym-grid">{CATALOG.filter((e) => e.category === category).map((e) => <SymbolButton key={e.code} entry={e} />)}</div>
}

function Vehicles() { return <SymbolGrid category="vehicle" /> }
`,file:"docs/src/demos.tsx",lines:[113,113]},artillery:{code:`import { Fragment } from 'react'
import { CATALOG, type CatalogEntry, type Category } from '@kineticlogic/rus-symbol'
import { useSelectSymbol } from './select'
import { Sym } from './Sym'

function SymbolButton({ entry }: { entry: CatalogEntry }) {
  const select = useSelectSymbol()
  return (
    <button type="button" className="sym-button" id={entry.code.replace(/:/g, '-')} onClick={() => select(entry.code)} aria-label={\`\${entry.name}: details\`}>
      <span className="sym-cell"><Sym code={entry.code} size={58} /></span>
      <span className="sym-name">{entry.name}</span>
      <code>{entry.code.split(':').map((part, i) => <Fragment key={i}>{i ? <>:<wbr /></> : null}{part}</Fragment>)}</code>
    </button>
  )
}

function SymbolGrid({ category }: { category: Category }) {
  return <div className="sym-grid">{CATALOG.filter((e) => e.category === category).map((e) => <SymbolButton key={e.code} entry={e} />)}</div>
}

function Artillery() { return <SymbolGrid category="artillery" /> }
`,file:"docs/src/demos.tsx",lines:[114,114]},airdefence:{code:`import { Fragment } from 'react'
import { CATALOG, type CatalogEntry, type Category } from '@kineticlogic/rus-symbol'
import { useSelectSymbol } from './select'
import { Sym } from './Sym'

function SymbolButton({ entry }: { entry: CatalogEntry }) {
  const select = useSelectSymbol()
  return (
    <button type="button" className="sym-button" id={entry.code.replace(/:/g, '-')} onClick={() => select(entry.code)} aria-label={\`\${entry.name}: details\`}>
      <span className="sym-cell"><Sym code={entry.code} size={58} /></span>
      <span className="sym-name">{entry.name}</span>
      <code>{entry.code.split(':').map((part, i) => <Fragment key={i}>{i ? <>:<wbr /></> : null}{part}</Fragment>)}</code>
    </button>
  )
}

function SymbolGrid({ category }: { category: Category }) {
  return <div className="sym-grid">{CATALOG.filter((e) => e.category === category).map((e) => <SymbolButton key={e.code} entry={e} />)}</div>
}

function AirDefence() { return <SymbolGrid category="air-defence" /> }
`,file:"docs/src/demos.tsx",lines:[115,115]},aviation:{code:`import { Fragment } from 'react'
import { CATALOG, type CatalogEntry, type Category } from '@kineticlogic/rus-symbol'
import { useSelectSymbol } from './select'
import { Sym } from './Sym'

function SymbolButton({ entry }: { entry: CatalogEntry }) {
  const select = useSelectSymbol()
  return (
    <button type="button" className="sym-button" id={entry.code.replace(/:/g, '-')} onClick={() => select(entry.code)} aria-label={\`\${entry.name}: details\`}>
      <span className="sym-cell"><Sym code={entry.code} size={58} /></span>
      <span className="sym-name">{entry.name}</span>
      <code>{entry.code.split(':').map((part, i) => <Fragment key={i}>{i ? <>:<wbr /></> : null}{part}</Fragment>)}</code>
    </button>
  )
}

function SymbolGrid({ category }: { category: Category }) {
  return <div className="sym-grid">{CATALOG.filter((e) => e.category === category).map((e) => <SymbolButton key={e.code} entry={e} />)}</div>
}

function Aviation() { return <SymbolGrid category="aviation" /> }
`,file:"docs/src/demos.tsx",lines:[116,116]},specialists:{code:`import { Fragment } from 'react'
import { CATALOG, type CatalogEntry, type Category } from '@kineticlogic/rus-symbol'
import { useSelectSymbol } from './select'
import { Sym } from './Sym'

function SymbolButton({ entry }: { entry: CatalogEntry }) {
  const select = useSelectSymbol()
  return (
    <button type="button" className="sym-button" id={entry.code.replace(/:/g, '-')} onClick={() => select(entry.code)} aria-label={\`\${entry.name}: details\`}>
      <span className="sym-cell"><Sym code={entry.code} size={58} /></span>
      <span className="sym-name">{entry.name}</span>
      <code>{entry.code.split(':').map((part, i) => <Fragment key={i}>{i ? <>:<wbr /></> : null}{part}</Fragment>)}</code>
    </button>
  )
}

function SymbolGrid({ category }: { category: Category }) {
  return <div className="sym-grid">{CATALOG.filter((e) => e.category === category).map((e) => <SymbolButton key={e.code} entry={e} />)}</div>
}

function Specialists() { return <SymbolGrid category="specialist" /> }
`,file:"docs/src/demos.tsx",lines:[117,117]},fortifications:{code:`import { Fragment } from 'react'
import { CATALOG, type CatalogEntry, type Category } from '@kineticlogic/rus-symbol'
import { useSelectSymbol } from './select'
import { Sym } from './Sym'

function SymbolButton({ entry }: { entry: CatalogEntry }) {
  const select = useSelectSymbol()
  return (
    <button type="button" className="sym-button" id={entry.code.replace(/:/g, '-')} onClick={() => select(entry.code)} aria-label={\`\${entry.name}: details\`}>
      <span className="sym-cell"><Sym code={entry.code} size={58} /></span>
      <span className="sym-name">{entry.name}</span>
      <code>{entry.code.split(':').map((part, i) => <Fragment key={i}>{i ? <>:<wbr /></> : null}{part}</Fragment>)}</code>
    </button>
  )
}

function SymbolGrid({ category }: { category: Category }) {
  return <div className="sym-grid">{CATALOG.filter((e) => e.category === category).map((e) => <SymbolButton key={e.code} entry={e} />)}</div>
}

function Fortifications() { return <SymbolGrid category="fortification" /> }
`,file:"docs/src/demos.tsx",lines:[118,118]},subunits:{code:`import { SUBUNITS, type SymbolOptions } from '@kineticlogic/rus-symbol'
import { Sym } from './Sym'

interface Variant { code: string; options?: SymbolOptions; caption: string }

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
  return <Variants variants={['modern:tank', ...SUBUNITS.map((s) => \`modern:tank:\${s}\`)].map((code) => ({ code, caption: code }))} />
}
`,file:"docs/src/demos.tsx",lines:[138,140]},sides:{code:`import { type SymbolOptions } from '@kineticlogic/rus-symbol'
import { Sym } from './Sym'

interface Variant { code: string; options?: SymbolOptions; caption: string }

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

function Sides() {
  return (
    <Variants variants={[
      { code: 'modern:tank', caption: "side: 'own'" },
      { code: 'modern:gun:155', caption: "side: 'own' (printed black)" },
      { code: 'modern:tank', options: { side: 'enemy' }, caption: "side: 'enemy'" },
    ]} />
  )
}
`,file:"docs/src/demos.tsx",lines:[142,150]},colormodes:{code:`import { PALETTES, Symbol, type ColorMode, type SymbolOptions } from '@kineticlogic/rus-symbol'
import { type PlotColours } from './plot'

const SHEET: Record<'dark' | 'light', PlotColours> = {
  dark: { paper: '#1A2014', grid: '#2A3320', wood: '#26351D', water: '#31586B', road: '#5C5138', contour: '#4A4128', ink: '#A8A68C' },
  light: { paper: '#F8F5E8', grid: '#E2DEC8', wood: '#CFE0B4', water: '#8FBFD6', road: '#D9A866', contour: '#D8BE94', ink: '#3A3A30' },
}

interface Variant { code: string; options?: SymbolOptions; caption: string }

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
        <div key={mode} className="mode" style={{ background: SHEET[mode === 'light' ? 'dark' : 'light'].paper, color: PALETTES[mode].black }}>
          <code style={{ color: 'inherit' }}>{\`colorMode: '\${mode}'\`}</code>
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
`,file:"docs/src/demos.tsx",lines:[159,175]},heading:{code:`import { useState } from 'react'
import { Label, SegmentedControl, Slider } from '@kineticlogic/staresdk'
import { Sym } from './Sym'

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
        <Slider aria-label="Direction" min={0} max={355} step={5} value={direction} onChange={setDirection} formatValue={(v) => \`\${v}°\`} />
      </div>
    </div>
  )
}
`,file:"docs/src/demos.tsx",lines:[183,197]},emplacements:{code:`import { type SymbolOptions } from '@kineticlogic/rus-symbol'
import { Sym } from './Sym'

interface Variant { code: string; options?: SymbolOptions; caption: string }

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

function Emplacements() {
  return (
    <Variants variants={[
      { code: 'modern:sp-gun', options: { emplacement: 'battery' }, caption: "emplacement: 'battery'" },
      { code: 'modern:mortar', options: { emplacement: 'platoon' }, caption: "emplacement: 'platoon'" },
      { code: 'modern:mlrs', options: { emplacement: 'target', side: 'enemy', designation: '28' }, caption: "emplacement: 'target'" },
    ]} />
  )
}
`,file:"docs/src/demos.tsx",lines:[199,207]},labels:{code:`import { type SymbolOptions } from '@kineticlogic/rus-symbol'
import { Sym } from './Sym'

interface Variant { code: string; options?: SymbolOptions; caption: string }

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

function Labels() {
  return (
    <Variants size={76} variants={[
      { code: 'modern:ifv:company', options: { designation: '2 мср' }, caption: 'designation' },
      { code: 'modern:cp:division', options: { inscription: '5 мсд', designation: '5 мсд', time: '10.00 05.07' }, caption: 'inscription, designation, time' },
    ]} />
  )
}
`,file:"docs/src/demos.tsx",lines:[209,216]},branches:{code:`import { BRANCHES, type Branch, type SymbolOptions } from '@kineticlogic/rus-symbol'
import { Sym } from './Sym'

interface Variant { code: string; options?: SymbolOptions; caption: string }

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

function BranchLetters() {
  return (
    <Variants variants={(Object.keys(BRANCHES) as Branch[]).map((branch) => (
      { code: 'modern:base:division', options: { branch }, caption: \`branch: '\${branch}' (\${BRANCHES[branch].toLowerCase()})\` }
    ))} />
  )
}
`,file:"docs/src/demos.tsx",lines:[218,224]},outline:{code:`import { type SymbolOptions } from '@kineticlogic/rus-symbol'
import { Sym } from './Sym'

interface Variant { code: string; options?: SymbolOptions; caption: string }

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

function Outline() {
  return (
    <div className="busy">
      <Variants variants={[
        { code: 'modern:tank:company', caption: 'none' },
        { code: 'modern:tank:company', options: { outlineWidth: 3, outlineColor: '#F8F5E8' }, caption: 'outlineWidth: 3' },
      ]} />
    </div>
  )
}
`,file:"docs/src/demos.tsx",lines:[226,235]},from2525:{code:`import { useState } from 'react'
import { Button, Input, Label, SegmentedControl } from '@kineticlogic/staresdk'
import { from2525, type ConvertOptions } from '@kineticlogic/rus-symbol'
import { Sym } from './Sym'

const SIDC_EXAMPLES = ['SHGPUCA----E---', '10061000161211020000', 'SHGPUCFHE--D---', 'SFGPUCIZ---F---', 'SHGPUCI----H---', 'SHAPMF---------']

type Perspective = NonNullable<ConvertOptions['perspective']>

function From2525() {
  const [value, setValue] = useState(SIDC_EXAMPLES[0] ?? '')
  const [perspective, setPerspective] = useState<Perspective>('western')
  const result = from2525(value, { perspective })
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
        {result
          ? <><Sym code={result.code} size={56} options={{ side: result.side }} /><span><code>{result.code}</code><br /><span className="muted">{result.side === 'own' ? 'Russian side' : 'Enemy side'}{result.exact ? '' : ', with some detail lost'}</span></span></>
          : <span className="muted">{value.trim() ? 'null: no Russian counterpart for this one' : 'Type a code'}</span>}
      </div>
      <div className="row">
        {SIDC_EXAMPLES.map((i) => <Button key={i} size="sm" variant="secondary" onClick={() => setValue(i)}>{i}</Button>)}
      </div>
    </div>
  )
}
`,file:"docs/src/demos.tsx",lines:[242,266]},documents:{code:`import { DataTable, type DataTableColumn } from '@kineticlogic/staresdk'
import { SOURCES } from '@kineticlogic/rus-symbol'

type Source = (typeof SOURCES)[keyof typeof SOURCES]

function Documents() {
  const columns: DataTableColumn<Source>[] = [
    { key: 'title', header: 'Document', render: (s) => <span><b>{s.title}</b><br /><span className="muted">{s.publisher}, {s.date}</span></span> },
    { key: 'note', header: 'Supplies', render: (s) => <span className="muted">{s.note}</span> },
  ]
  return <DataTable aria-label="Source documents" columns={columns} rows={Object.values(SOURCES)} rowKey={(s) => s.short} />
}
`,file:"docs/src/demos.tsx",lines:[272,278]},conventions:{code:`import { DataTable, type DataTableColumn } from '@kineticlogic/staresdk'
import { CATALOG, type CatalogEntry } from '@kineticlogic/rus-symbol'
import { useSelectSymbol } from './select'
import { Sym } from './Sym'

function Conventions() {
  const select = useSelectSymbol()
  const columns: DataTableColumn<CatalogEntry>[] = [
    { key: 'symbol', header: 'Symbol', width: 110, align: 'center', render: (e) => <Sym code={e.code} size={46} /> },
    { key: 'code', header: 'Code', width: 210, render: (e) => <code>{e.code}</code>, sortValue: (e) => e.code },
    { key: 'convention', header: 'Note', render: (e) => <span className="muted">{e.convention}</span> },
  ]
  return <DataTable aria-label="Symbols with notes" columns={columns} rows={CATALOG.filter((e) => e.convention)} rowKey={(e) => e.code} onRowClick={(e) => select(e.code)} />
}
`,file:"docs/src/demos.tsx",lines:[280,288]}};export{e as default};
