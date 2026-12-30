/** Playground: any code or MIL-STD-2525 SIDC, with the main options, and the code to draw it. A `?code=` in the page URL picks the starting code. */

import { useMemo, useState } from 'react'
import { TbDownload } from 'react-icons/tb'
import { Button, FieldSelect, Input, Label, MDText, useToast } from '@kineticlogic/staresdk'
import { CATALOG, SUBUNITS, Symbol, from2525, parseCode, type Emplacement, type Side, type SymbolOptions } from '../../src/index'
import { useSymbolStyle } from './symbolStyle'

interface Form {
  size: string
  direction: string
  subunit: string | null
  side: string | null
  emplacement: string | null
  designation: string
  time: string
  inscription: string
}

const EMPTY: Form = { size: '120', direction: '', subunit: null, side: null, emplacement: null, designation: '', time: '', inscription: '' }

interface Resolved { code: string | null; side?: Side; via: boolean }

/** The code an input names, with the chosen subunit where the symbol takes one. */
function resolve(raw: string, subunit: string | null): Resolved {
  const v = raw.trim()
  if (/^(\d{20}|\d{30})$/.test(v) || (/^[A-Za-z*-]{10,15}$/.test(v) && !v.includes(':'))) {
    const r = from2525(v)
    return r ? { code: r.code, side: r.side, via: true } : { code: null, via: true }
  }
  const p = parseCode(v)
  return { code: p && subunit && !p.subunit && p.entry.nose !== undefined ? `${v}:${subunit}` : v, via: false }
}

function optionsOf(f: Form, side: Side | undefined): SymbolOptions {
  const o: SymbolOptions = { size: Number(f.size) || 120 }
  if (f.direction.trim() !== '') o.direction = Number(f.direction)
  const s = f.side ?? side
  if (s === 'enemy') o.side = 'enemy'
  if (f.emplacement) o.emplacement = f.emplacement as Emplacement
  if (f.designation) o.designation = f.designation
  if (f.time) o.time = f.time
  if (f.inscription) o.inscription = f.inscription
  return o
}

function Field({ id, label, children }: { id: string; label: string; children: React.ReactNode }) {
  return <div className="field"><Label htmlFor={id}>{label}</Label>{children}</div>
}

function OptionsForm({ code, setCode, f, set }: { code: string; setCode: (c: string) => void; f: Form; set: (p: Partial<Form>) => void }) {
  const opt = (name: string) => ({ name })
  return (
    <div className="form">
      <Field id="p-code" label="Code or 2525 SIDC"><Input id="p-code" value={code} onChange={(e) => setCode(e.target.value)} list="rus-codes" /></Field>
      <datalist id="rus-codes">{CATALOG.filter(e => e.category !== 'graphic').map((e) => <option key={e.code} value={e.code}>{e.name}</option>)}</datalist>
      <div className="form-row">
        <Field id="p-size" label="Size (px)"><Input id="p-size" type="number" min={12} max={300} value={f.size} onChange={(e) => set({ size: e.target.value })} /></Field>
        <Field id="p-dir" label="Direction (°)"><Input id="p-dir" type="number" min={0} max={359} placeholder="As printed" value={f.direction} onChange={(e) => set({ direction: e.target.value })} /></Field>
      </div>
      <div className="form-row">
        <Field id="p-sub" label="Subunit"><FieldSelect ariaLabel="Subunit" fields={SUBUNITS.map(opt)} value={f.subunit} onChange={(v) => set({ subunit: v })} allowNone /></Field>
        <Field id="p-side" label="Side"><FieldSelect ariaLabel="Side" fields={['own', 'enemy'].map(opt)} value={f.side} onChange={(v) => set({ side: v })} allowNone /></Field>
        <Field id="p-emp" label="Emplacement"><FieldSelect ariaLabel="Emplacement" fields={['battery', 'platoon', 'target'].map(opt)} value={f.emplacement} onChange={(v) => set({ emplacement: v })} allowNone /></Field>
      </div>
      <div className="form-row">
        <Field id="p-des" label="Designation"><Input id="p-des" placeholder="2 мср" value={f.designation} onChange={(e) => set({ designation: e.target.value })} /></Field>
        <Field id="p-time" label="Time and date"><Input id="p-time" placeholder="10.00 05.07" value={f.time} onChange={(e) => set({ time: e.target.value })} /></Field>
        <Field id="p-ins" label="Flag lettering"><Input id="p-ins" placeholder="5 мсд" value={f.inscription} onChange={(e) => set({ inscription: e.target.value })} /></Field>
      </div>
    </div>
  )
}

function snippet(code: string, o: SymbolOptions, anchor: { x: number; y: number }): string {
  return "```ts\nimport { Symbol } from '@kineticlogic/rus-symbol'\n\n"
    + `const symbol = new Symbol('${code}', ${JSON.stringify(o, null, 2)})\nsymbol.asSVG()\nsymbol.getAnchor() // ${JSON.stringify({ x: +anchor.x.toFixed(1), y: +anchor.y.toFixed(1) })}\n\`\`\``
}

/** Saves a blob under `name` through a temporary link. */
function save(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/** Download as SVG, or as a PNG at the chosen size. */
function Downloads({ symbol, code }: { symbol: Symbol; code: string }) {
  const { toast } = useToast()
  const name = code.replace(/:/g, '-')
  const png = () => symbol.asCanvas(1).toBlob((blob) => {
    if (blob) save(blob, `${name}.png`)
    else toast({ variant: 'error', message: 'The browser could not make a PNG of this symbol.' })
  }, 'image/png')
  return (
    <div className="row">
      <Button size="sm" variant="secondary" icon={<TbDownload />} onClick={() => save(new Blob([symbol.asSVG()], { type: 'image/svg+xml' }), `${name}.svg`)}>Download SVG</Button>
      <Button size="sm" variant="secondary" icon={<TbDownload />} onClick={png}>Download PNG</Button>
    </div>
  )
}

function Preview({ raw, form }: { raw: string; form: Form }) {
  const style = useSymbolStyle()
  const { code, side, via } = resolve(raw, form.subunit)
  const options = optionsOf(form, side)
  const s = useMemo(() => (code ? new Symbol(code, { ...options, ...style }) : null), [code, options, style])
  if (!code || !s) return <p className="status">That MIL-STD-2525 code has no Russian counterpart in the library.</p>
  const meta = s.getMetadata()
  const a = s.getAnchor()
  const status = meta.valid
    ? `${via ? `Converted from MIL-STD-2525 to ${code}. ` : ''}${meta.name}`
    : 'Not a symbol code. Pick one from the list, or paste a MIL-STD-2525 SIDC.'
  return (
    <>
      <div className="stage">
        <span className="stage-symbol">
          <span className="sym" dangerouslySetInnerHTML={{ __html: s.asSVG() }} />
          <span className="anchor" style={{ left: a.x, top: a.y }} title="getAnchor()" />
        </span>
      </div>
      <p className="status" role="status">{status}</p>
      {meta.valid ? <Downloads symbol={s} code={code} /> : null}
      <MDText markdown={snippet(meta.code, options, a)} />
    </>
  )
}

const initialCode = () => new URLSearchParams(location.search).get('code') ?? 'modern:ifv:company'

export function Playground() {
  const [code, setCode] = useState(initialCode)
  const [form, setForm] = useState<Form>(EMPTY)
  const set = (p: Partial<Form>) => setForm((f) => ({ ...f, ...p }))
  return (
    <div className="workspace-row">
      <OptionsForm code={code} setCode={setCode} f={form} set={set} />
      <div><Preview raw={code} form={form} /></div>
    </div>
  )
}
