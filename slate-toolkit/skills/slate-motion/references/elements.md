# Interaction without a timeline

Start from the existing component. Identify the user action, state change, visible evidence, cancellation path and keyboard equivalent. Keep the site's colors and interaction model. A storyboard, speech, chapter bar and new player add no value for a single state change.

| Request | Implementation choice | Test |
|---|---|---|
| Hover or tap for a label | Use the same disclosure on focus and press. Keep aria-expanded and the controlled panel in sync. Let Escape dismiss. | Touch without hover, tab away, press twice. |
| Follow a pointer | Use stable node IDs and compute connection endpoints in board coordinates. Move the indicator and redraw the line as the target moves. | Pan, zoom, resize, remove the target, switch midway. |
| Drag a block | Preview displacement under pointer capture. On drop validate the destination and commit once via the existing handler. Restore on pointercancel. Provide a keyboard reorder action. | Invalid destination, repeated values, pointer release outside, undo, pen mode. |
| Reorder a list | Measure old and new rectangles keyed by item ID. Animate the inverse offset back to zero. Retarget from the current visible position during rapid changes. | Preserve focus and identity, interrupt twice, check final order. |
| Explain a button or operation | Give immediate pressed feedback, show success only when the handler succeeds and describe rejection next to the affected element. | Double activation, rejected input, offline and reduced motion. |
| Change layout or expand a panel | Keep a stable anchor visible and move focus only if the current element becomes hidden. Recalculate paths after the layout settles. | Narrow container, long labels, opening and closing during animation. |

Use native CSS for simple visual feedback, the Web Animations API when cancellation is useful, and shared coordinates for linked geometry. Avoid animating an element's camera transform if another controller owns it. Use a nested presentation element instead. The model remains authoritative even when animation is skipped. Cancel work on unmount and show an instantaneous state change with reduced motion.

For a teacher-led board, let each tap advance exactly one requested action. Do not silently start an automatic timeline. Test that drawing, selection, focus and board history still work.
