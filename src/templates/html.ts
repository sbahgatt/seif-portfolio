// A tiny HTML template tag: values are escaped unless wrapped in raw() or produced by html``.
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'

export type Html = { readonly __html: string }

const ESC: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ESC[c])
export const raw = (s: string): Html => ({ __html: s })

function render(v: unknown): string {
  if (v == null || v === false || v === true) return ''
  if (Array.isArray(v)) return v.map(render).join('')
  if (typeof v === 'object' && '__html' in (v as object)) return (v as Html).__html
  return esc(String(v))
}

export function html(strings: TemplateStringsArray, ...values: unknown[]): Html {
  let out = strings[0]
  values.forEach((v, i) => { out += render(v) + strings[i + 1] })
  return { __html: out }
}

const PUBLIC = resolve(import.meta.dirname, '../../public')
/** True when a file exists in public/ (client media is optional until it's recorded and approved). */
export const hasPublic = (path: string) => existsSync(resolve(PUBLIC, '.' + path))
