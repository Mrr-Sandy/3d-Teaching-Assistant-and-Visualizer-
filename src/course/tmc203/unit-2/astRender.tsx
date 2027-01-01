import { createElement, type CSSProperties, type ReactNode } from 'react'

export type AstValue = string | AstNode
export type AstNode = [string, Record<string, unknown>, ...AstValue[]]

const ALLOWED_TAGS = new Set([
  'div',
  'h2',
  'h3',
  'h4',
  'p',
  'b',
  'i',
  'em',
  'u',
  'strong',
  'span',
  'small',
  'br',
  'hr',
  'sub',
  'sup',
  'svg',
  'g',
  'path',
  'text',
  'tspan',
  'circle',
  'rect',
  'line',
  'polyline',
  'polygon',
  'ellipse',
  'table',
  'thead',
  'tbody',
  'tr',
  'th',
  'td',
  'ul',
  'ol',
  'li',
  'pre',
  'code',
  'button',
])

const ALLOWED_ATTRS = new Set([
  'class',
  'className',
  'data-s',
  'data-id',
  'data-x',
  'data-y',
  'data-pk',
  'data-now',
  'data-copy',
  'viewBox',
  'viewbox',
  'preserveAspectRatio',
  'preserveaspectratio',
  'aria-hidden',
  'aria-label',
  'transform',
  'd',
  'x',
  'y',
  'x1',
  'x2',
  'y1',
  'y2',
  'cx',
  'cy',
  'r',
  'rx',
  'ry',
  'width',
  'height',
  'font-size',
  'fontSize',
  'text-anchor',
  'textAnchor',
  'stroke-dasharray',
  'strokeDasharray',
  'stroke',
  'fill',
  'stroke-width',
  'strokeWidth',
  'points',
  'opacity',
  'font-weight',
  'fontWeight',
])

const ATTR_RENAME: Record<string, string> = {
  class: 'className',
  viewbox: 'viewBox',
  preserveaspectratio: 'preserveAspectRatio',
  'font-size': 'fontSize',
  'text-anchor': 'textAnchor',
  'stroke-dasharray': 'strokeDasharray',
  'stroke-width': 'strokeWidth',
  'font-weight': 'fontWeight',
}

export type AstHandlers = {
  step?: number
  onCopy?: () => void
  onPick?: (value: string) => void
  copied?: boolean
}

export function renderAst(
  value: AstValue,
  paths: string[],
  key: string | number,
  handlers?: AstHandlers,
): ReactNode {
  if (typeof value === 'string') return value
  const [tag, rawAttrs, ...children] = value
  if (!ALLOWED_TAGS.has(tag)) return null

  const props: Record<string, unknown> = { key }
  for (const [k, v] of Object.entries(rawAttrs ?? {})) {
    if (k === 'style' && v && typeof v === 'object') {
      props.style = v as CSSProperties
    } else if (k === 'd' && typeof v === 'number') {
      props.d = paths[v] ?? ''
    } else if (ALLOWED_ATTRS.has(k)) {
      props[ATTR_RENAME[k] || k] = v
    }
  }

  if (handlers?.step !== undefined && 'data-s' in rawAttrs) {
    const reveal = Number(rawAttrs['data-s'])
    const extra = reveal > handlers.step ? 'waiting' : reveal === handlers.step ? 'written' : ''
    props.className = [props.className, extra].filter(Boolean).join(' ')
  }

  if (tag === 'button') {
    props.type = 'button'
    if ('data-copy' in rawAttrs && handlers?.onCopy) {
      props.onClick = handlers.onCopy
    }
  }

  if ('data-pk' in rawAttrs && handlers?.onPick) {
    const pickValue = String(rawAttrs['data-pk'])
    props.onClick = (e: React.MouseEvent) => {
      e.stopPropagation()
      handlers.onPick?.(pickValue)
    }
    if (tag !== 'button') {
      props.role = 'button'
      props.tabIndex = 0
      props.onKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          handlers.onPick?.(pickValue)
        }
      }
    }
  }

  if (tag === 'button' && 'data-copy' in rawAttrs && handlers?.copied) {
    return createElement(tag, props, 'Copied')
  }

  if (tag === 'br' || tag === 'hr') {
    return createElement(tag, props)
  }

  return createElement(
    tag,
    props,
    ...children.map((child, idx) => renderAst(child, paths, `${key}-${idx}`, handlers)),
  )
}

function parseInlineStyle(raw: string): Record<string, string> | undefined {
  const out: Record<string, string> = {}
  for (const part of raw.split(';')) {
    const colon = part.indexOf(':')
    if (colon < 0) continue
    const k = part.slice(0, colon).trim()
    const v = part.slice(colon + 1).trim()
    if (!v) continue
    if (k === '--w' || k === '--l' || k === '--lh' || k === '--cw') out[k] = v
    else if (k === 'font-size') out.fontSize = v
    else if (k === 'margin-top') out.marginTop = v
    else if (k === 'margin-left') out.marginLeft = v
    else if (k === 'width') out.width = v
    else if (k === 'visibility') out.visibility = v
    else if (k === 'animation-delay') out.animationDelay = v
    else if (k === 'fill') out.fill = v
    else if (k === 'height') out.height = v
    else if (k === 'display') out.display = v
  }
  return Object.keys(out).length ? out : undefined
}

function domNodeToReact(node: ChildNode, key: string): ReactNode {
  if (node.nodeType === 3) return node.textContent
  if (node.nodeType !== 1) return null
  const el = node as Element
  const tag = el.localName
  if (!ALLOWED_TAGS.has(tag)) return null

  const props: Record<string, unknown> = { key }
  for (const attr of Array.from(el.attributes)) {
    if (attr.name === 'style') {
      const style = parseInlineStyle(attr.value)
      if (style) props.style = style
    } else if (ALLOWED_ATTRS.has(attr.name)) {
      props[ATTR_RENAME[attr.name] || attr.name] = attr.value
    }
  }
  if (tag === 'br' || tag === 'hr') return createElement(tag, props)
  return createElement(
    tag,
    props,
    ...Array.from(el.childNodes, (child, i) => domNodeToReact(child, `${key}-${i}`)),
  )
}

export function renderSafeHtml(markup: string, keyPrefix: string): ReactNode {
  if (!markup) return null
  if (typeof DOMParser === 'undefined') return markup
  const doc = new DOMParser().parseFromString(`<div>${markup}</div>`, 'text/html')
  const root = doc.body.firstElementChild
  if (!root) return null
  return Array.from(root.childNodes, (child, i) => domNodeToReact(child, `${keyPrefix}-${i}`))
}
