/** The selected symbol, in the right-hand drawer: large, with its code, sources and how to draw it. */

import { TbCopy, TbFlask, TbX } from 'react-icons/tb'
import { Badge, Button, MDText, useToast } from '@kineticlogic/staresdk'
import { CATEGORIES, SOURCES, Symbol } from '../../src/index'
import { Sym } from './Sym'

interface DetailProps {
  code: string
  onClose: () => void
}

export function Detail({ code, onClose }: DetailProps) {
  const { toast } = useToast()
  const meta = new Symbol(code).getMetadata()
  const copy = () => {
    navigator.clipboard.writeText(meta.code)
      .then(() => toast({ variant: 'success', message: `Copied ${meta.code}` }))
      .catch(() => toast({ variant: 'error', message: 'The browser did not allow copying. Select the code and copy it instead.' }))
  }
  const usage = "```ts\nimport { Symbol } from '@kineticlogic/rus-symbol'\n\n" + `new Symbol('${meta.code}', { size: 40 }).asSVG()\n\`\`\``
  return (
    <div className="detail">
      <div className="detail-head">
        <h2>{meta.name}</h2>
        <Button variant="ghost" size="xs" icon={<TbX />} aria-label="Close" title="Close" onClick={onClose} />
      </div>
      <p className="supporting" lang="ru">{meta.nameRu}</p>
      <div className="detail-symbol"><Sym code={meta.code} size={120} /></div>
      <div className="detail-code">
        <code>{meta.code}</code>
        <Button variant="ghost" size="xs" icon={<TbCopy />} aria-label="Copy code" title="Copy code" onClick={copy} />
      </div>
      <div className="detail-badges">
        {meta.category ? <Badge size="sm" uppercase>{CATEGORIES[meta.category]}</Badge> : null}
        {meta.convention ? <Badge size="sm" color="warning">See note</Badge> : <Badge size="sm" color="success">From source</Badge>}
      </div>
      {meta.sources.length > 0 ? (
        <ul className="detail-sources">
          {meta.sources.map((c) => <li key={c.page}><b>{SOURCES[c.source].short}</b>, p. {c.page}</li>)}
        </ul>
      ) : null}
      {meta.examples ? <p className="supporting">Examples: {meta.examples}</p> : null}
      {meta.convention ? <p className="supporting">{meta.convention}</p> : null}
      <MDText markdown={usage} />
      <a className="detail-link" href={`./playground.html?code=${encodeURIComponent(meta.code)}`}><TbFlask aria-hidden /> Open in playground</a>
    </div>
  )
}
