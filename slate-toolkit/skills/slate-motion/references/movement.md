# Movement patterns

Use the fewest mechanisms that make the operation unambiguous. Reuse a keyed component, parameters and local palette across related scenes. The profile is an editable authoring input. It takes effect when applied during a build. Test contrast again after changes.

| Need | Direction | Check the middle of the motion |
|---|---|---|
| Reveal context | Pin the value, grow a fine connector from it, then expose its label. | Can a learner still point to the original value? |
| Scan | Move one locator from record to record. Display the test and commit each result once. | Never pass a candidate before it was checked. |
| Direct access | Display the known index, signal the slot, then touch just its value. | No sweeping scan. Show the lookup cost separately if the index was unknown. |
| Exchange | Keep slot labels stationary. Carry two keyed chips on separated paths above and below the baseline. | Avoid overlap, clipping, and duplicate-label ambiguity. |
| Shift or partition | Reserve destination space. Move a contiguous range in the safe order and mark partition boundaries. | Do not suggest simultaneous writes when order matters. |
| Push, pop or wrap | Pin the container, mark the active end, move through that end. Draw a wrap path to slot zero. | Distinguish an empty slot from the number zero. |
| Rewire | Connect endpoints from actual node bounds. Keep a temporary reference visible until safe. Use a dashed proposed edge and solid committed edge with a legend. | No edge through a label. Preserve null, head and sentinel semantics. |
| Relayout or rotate | Carry the pivot and affected subtree along short paths. Interpolate edge endpoints from moving node coordinates. | Preserve subtree membership, key order and readable labels. |
| Traverse | Advance only along the selected edge. Update frontier chips and code at the matching event. | Keep the current node distinguishable from discovered and finished nodes. |
| Growth, allocation or split | Reserve the new region, show copies or promotion, retire old storage only when valid. | Explain logical vs physical movement and count work accurately. |
| Compare approaches | Replay the same input in aligned lanes. Show separate outputs and a shared question. | A faster animation does not prove a faster algorithm. |

## Composition and rhythm

For a complex scene first draw only anchor boxes and labels. Check that space exists for the longest state, then add shape and depth. For new material, let learners orient, see a decision, watch its effect and read the result. Shorten repeated travel, keep each decision reachable. Pause after a surprising result. Prefer continuous transformations for the same object and a clean cut for a new setting. Avoid zooming merely for excitement.

Use DOM for accessible text and controls, SVG for anchored paths and labels, Canvas for dense redraws, and the existing Three.js support only when depth improves understanding. Choose one animation owner per property. When the player can seek, derive position from its clock. Layout transitions alone cannot reconstruct a halfway pose. For screen-reader users provide the current operation and outcome as text. Avoid announcing every tick.
