import { useEffect, useState } from 'react'
import { FastForward, Rewind } from 'lucide-react'

const editing = 'input, textarea, select, dialog, [contenteditable], [role=slider], [role=listbox], [role=menu], audio, video'
const overlays = '[aria-modal=true], dialog[open], .bs-dlg-backdrop, .bt-shutter-tab[aria-expanded=true]'

export function BoardArrows() {
  const [cue, setCue] = useState<{ forward: boolean; fast: boolean }>()
  useEffect(() => {
    const book = document.querySelector<HTMLIFrameElement>('iframe[data-board-book]')
    let held = ''
    let repeat = 0
    let hide = 0

    function stop() {
      held = ''
      clearTimeout(repeat)
      clearTimeout(hide)
      setCue(undefined)
    }
    function down(e: KeyboardEvent) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') {
        if (held) stop()
        return
      }
      if (e.defaultPrevented || e.isComposing || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey ||
          (e.target as Element)?.closest?.(editing) || document.querySelector(overlays)) return

      const forward = e.key === 'ArrowRight'
      const page = book?.contentDocument
      const button = book
        ? page?.querySelector<HTMLButtonElement>(page.querySelector('#sim:not([hidden])')
          ? (forward ? '[data-sa=nx]' : '[data-sa=bk]')
          : (forward ? '#next' : '#prev'))
        : document.querySelector<HTMLButtonElement>(
          forward ? 'main [data-board-step="next"]' : 'main [data-board-step="back"]',
        )
      if (!button || getComputedStyle(button).visibility === 'hidden' || !button.getClientRects().length) return
      // The embedded book also has a standalone arrow handler.
      if (book && e.currentTarget !== window) e.stopPropagation()
      e.preventDefault()
      if (e.repeat) return
      stop()
      if (button.disabled) return
      held = e.key
      setCue({ forward, fast: false })
      button.click()

      function advance() {
        if (!button?.isConnected || button.disabled || document.querySelector(overlays) ||
            button.ownerDocument.activeElement?.closest(editing) || button.title === 'Next topic' ||
            button.textContent?.trim() === 'Next topic') {
          stop()
          return
        }
        setCue({ forward, fast: true })
        button.click()
        repeat = window.setTimeout(advance, 145)
      }
      repeat = window.setTimeout(advance, 400)
    }
    function up(e: KeyboardEvent) {
      if (held !== e.key) return
      held = ''
      clearTimeout(repeat)
      hide = window.setTimeout(() => setCue(undefined), 240)
    }
    const controller = new AbortController()
    const options = { signal: controller.signal }
    function bindBook() {
      const frame = book?.contentWindow
      frame?.addEventListener('keydown', down, { ...options, capture: true })
      frame?.addEventListener('keyup', up, options)
      frame?.addEventListener('blur', stop, options)
      frame?.addEventListener('pointerdown', stop, options)
    }
    book?.addEventListener('load', bindBook, options)
    if (book?.contentDocument?.readyState === 'complete') bindBook()
    window.addEventListener('keydown', down, options)
    window.addEventListener('keyup', up, options)
    window.addEventListener('blur', stop, options)
    window.addEventListener('pointerdown', stop, options)
    document.addEventListener('visibilitychange', stop, options)
    return () => {
      controller.abort()
      clearTimeout(repeat)
      clearTimeout(hide)
    }
  }, [])

  if (!cue) return null
  return (
    <div className={'board-arrow-cue ' + (cue.forward ? 'forward' : 'backward')} aria-hidden="true">
      {cue.forward ? <FastForward /> : <Rewind />}
      {cue.fast ? (cue.forward ? 'Fast forward' : 'Rewind') : (cue.forward ? 'Next' : 'Back')}
    </div>
  )
}
