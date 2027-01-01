import { createElement, Fragment, type ReactNode } from 'react'

const ALLOWED_TAGS = new Set(['b', 'strong', 'span', 'code', 'sup', 'sub', 'i', 'em', 'br', 'nobr', 'small'])

const TAG_RE = /<(\/?)([a-zA-Z0-9]+)([^>]*)>/g

function decodeEntities(text: string): string {
  return text
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#160;|&nbsp;/g, '\u00a0')
}

function parseClassAttr(attrs: string): string | undefined {
  const m = attrs.match(/class\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/)
  return m ? (m[1] ?? m[2] ?? m[3]) : undefined
}

/**
 * Safely converts simple inline HTML strings from compiled lesson data
 * into React nodes without using innerHTML or dangerouslySetInnerHTML.
 */
export function renderRichText(html: string): ReactNode {
  if (!html || !html.includes('<')) return decodeEntities(html)

  const stack: { tag: string | null; className?: string; children: ReactNode[] }[] = [
    { tag: null, children: [] },
  ]
  let lastIndex = 0
  let keyCounter = 0

  for (const match of html.matchAll(TAG_RE)) {
    const index = match.index ?? 0
    if (index > lastIndex) {
      stack[stack.length - 1].children.push(decodeEntities(html.slice(lastIndex, index)))
    }
    lastIndex = index + match[0].length

    const isClose = match[1] === '/'
    const tag = match[2].toLowerCase()
    const attrs = match[3] || ''

    if (!ALLOWED_TAGS.has(tag)) continue

    if (tag === 'br') {
      stack[stack.length - 1].children.push(createElement('br', { key: `k${keyCounter++}` }))
      continue
    }

    if (isClose) {
      if (stack.length > 1 && stack[stack.length - 1].tag === tag) {
        const frame = stack.pop()!
        const elTag = frame.tag === 'nobr' ? 'span' : frame.tag!
        const className =
          frame.tag === 'nobr'
            ? [frame.className, 'nw'].filter(Boolean).join(' ')
            : frame.className
        stack[stack.length - 1].children.push(
          createElement(elTag, { key: `k${keyCounter++}`, className }, ...frame.children),
        )
      }
    } else {
      stack.push({ tag, className: parseClassAttr(attrs), children: [] })
    }
  }

  if (lastIndex < html.length) {
    stack[stack.length - 1].children.push(decodeEntities(html.slice(lastIndex)))
  }

  while (stack.length > 1) {
    const frame = stack.pop()!
    const elTag = frame.tag === 'nobr' ? 'span' : frame.tag!
    const className =
      frame.tag === 'nobr' ? [frame.className, 'nw'].filter(Boolean).join(' ') : frame.className
    stack[stack.length - 1].children.push(
      createElement(elTag, { key: `k${keyCounter++}`, className }, ...frame.children),
    )
  }

  return createElement(Fragment, null, ...stack[0].children)
}
