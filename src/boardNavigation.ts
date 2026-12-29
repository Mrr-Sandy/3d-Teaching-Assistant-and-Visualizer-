const interactive = [
  'button', 'a', 'input', 'select', 'textarea', 'label', 'summary', 'form', 'dialog',
  '.dv', '.dv-frame', '.class-film', '.tw-film', '.dq-video',
  'canvas', 'video', 'audio', '[contenteditable]', '[draggable=true]', '[tabindex]',
  '[role=button]', '[role=slider]', '[role=dialog]', '[role=group]', '[role=checkbox]',
  '.bt-ops-bar', '.bt-play-bar', '.bt-qbar', '.bt-code', '.bt-modal-backdrop', '[data-no-board-tap]',
].join(',')

// React 19 callback ref. Each mounted lesson owns its gesture and footer.
export function boardNavigation(board: HTMLDivElement) {
  let start: PointerEvent | undefined
  const cancel = () => { start = undefined }
  const blocked = (target: EventTarget | null) =>
    !(target instanceof Element) || !!target.closest(interactive)
  function down(e: PointerEvent) {
    start = e.isPrimary && e.button === 0 && !blocked(e.target) ? e : undefined
  }
  function move(e: PointerEvent) {
    if (start && Math.hypot(e.clientX - start.clientX, e.clientY - start.clientY) > 8) cancel()
  }
  function click(e: MouseEvent) {
    const press = start
    cancel()
    if (!press || !e.detail || e.defaultPrevented || blocked(e.target)) return
    if (e.ctrlKey || e.altKey || e.shiftKey || e.metaKey || !window.getSelection()?.isCollapsed) return
    if (Math.hypot(e.clientX - press.clientX, e.clientY - press.clientY) > 8) return
    const demo = board.closest('.bt-demo')
    if (!demo || demo.querySelector('[aria-modal=true],dialog[open],.bt-shutter-tab[aria-expanded=true]')) return
    const rect = board.getBoundingClientRect()
    const side = e.clientX < rect.left + rect.width / 2 ? 'back' : 'next'
    // Use the actual button so disabled boundaries and autoplay behavior stay identical.
    demo.querySelector<HTMLButtonElement>('.bt-foot [data-board-step=' + side + ']')?.click()
  }
  const events = new AbortController()
  const options = { signal: events.signal }
  board.addEventListener('pointerdown', down, options)
  board.addEventListener('pointermove', move, options)
  board.addEventListener('pointercancel', cancel, options)
  board.addEventListener('scroll', cancel, { ...options, capture: true })
  board.addEventListener('click', click, options)
  return () => events.abort()
}
