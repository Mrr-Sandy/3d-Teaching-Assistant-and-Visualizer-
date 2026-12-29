import { useEffect } from 'react'

const editing = 'input, textarea, select, dialog, [contenteditable]:not([contenteditable=false]), [role=slider], [role=listbox], [role=menu], audio, video'
const overlays = '[aria-modal=true], dialog[open], .bs-dlg-backdrop'

function ownsArrows(target: Element | null) {
  // A closed breadcrumb can still be Chrome's focused element after changing topics.
  if (target?.matches?.('header .selector select')) {
    return CSS.supports('selector(select:open)') && target.matches(':open')
  }
  return !!target?.closest?.(editing)
}

export function BoardArrows() {
  useEffect(() => {
    const board = document.querySelector('main')
    if (!board) return
    const book = board.querySelector<HTMLIFrameElement>('iframe[data-board-book]')
    const blocked = () => !!board.querySelector(overlays)
    let held = ''
    let repeat = 0

    function stop() {
      held = ''
      clearTimeout(repeat)
    }
    const down = (e: KeyboardEvent) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') {
        if (held) stop()
        return
      }
      const target = e.target as Element | null
      if (e.defaultPrevented || e.isComposing || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey ||
          ownsArrows(target) || blocked()) return
      const forward = e.key === 'ArrowRight'
      // Keep cue navigation inside the player until it reaches a boundary.
      const player = target?.closest?.('.dv, .dq-video, .tw-film, .u2-play')
      const cueButton = player?.querySelector<HTMLButtonElement>(
        forward ? '[aria-label="Next cue"]' : '[aria-label="Previous cue"]',
      )
      if (cueButton && !cueButton.disabled) {
        e.preventDefault()
        e.stopPropagation()
        cueButton.click()
        return
      }
      if (player && !cueButton) return
      const page = book?.contentDocument
      const button = book
        ? page?.querySelector<HTMLButtonElement>(page.querySelector('#sim:not([hidden])')
          ? (forward ? '[data-sa=nx]' : '[data-sa=bk]')
          : (forward ? '#next' : '#prev'))
        : board.querySelector<HTMLButtonElement>(
          (board.classList.contains('has-bs-demo') ? ':not(.upper *)' : '') +
          (forward ? '[data-board-step="next"]' : '[data-board-step="back"]'),
        )
      if (!button) return
      // Handle a board command once, before focused widgets or browser scrolling.
      e.stopPropagation()
      e.preventDefault()
      if (e.repeat) return
      stop()
      board.querySelector<HTMLButtonElement>('.bt-shutter-tab[aria-expanded=true]')?.click()
      if (target?.matches?.('header .selector select')) (target as HTMLElement).blur()
      if (button.disabled) return
      held = e.key
      button.click()

      function advance() {
        if (!button?.isConnected || button.disabled || blocked() ||
            ownsArrows(button.ownerDocument.activeElement) || button.title === 'Next topic' ||
            button.textContent?.trim() === 'Next topic') {
          stop()
          return
        }
        button.click()
        repeat = window.setTimeout(advance, 145)
      }
      repeat = window.setTimeout(advance, 400)
    }
    function up(e: KeyboardEvent) {
      if (held === e.key) stop()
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
    window.addEventListener('keydown', down, { ...options, capture: true })
    window.addEventListener('keyup', up, { ...options, capture: true })
    window.addEventListener('blur', stop, options)
    window.addEventListener('pointerdown', stop, options)
    document.addEventListener('visibilitychange', stop, options)
    return () => {
      controller.abort()
      clearTimeout(repeat)
    }
  }, [])

  return null
}
