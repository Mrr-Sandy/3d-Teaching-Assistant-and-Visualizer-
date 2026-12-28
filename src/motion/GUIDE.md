# Slate motion components

Use `node src/motion/recipes.mjs time ring` for circular storage. `ringTravel(from, to, count, progress, lift)` returns x in slot units and y as a signed offset. Scale x by the pitch and add the origin. A positive lift raises a wrap above a row. A negative lift lowers it. This helper supports a stationary marker or one adjacent move, including the boundary. With two slots either direction is adjacent and moves directly. Handle empty indices separately and settle arbitrary seeks from saved states. The D-queue example uses fixed slots and a separate logical row.

Import from the nearest relative path to src/motion. The runtime needs React only. To reuse elsewhere copy this folder into a React TypeScript project. The preview needs React DOM and Vite. No global CSS or independent playback engine is required.

Run `node src/motion/recipes.mjs manual row` for the shortest working pattern. Replace manual with time for a video. Replace row with network, edge, focus or quiz as needed. These are fragments for a host component. The full demos live in preview/main.tsx. In a Vite dev server open /src/motion/preview/ for a gallery. The course requires no gallery route.

| Component                 | Use                                                    | Inputs                                                                                                                                                                                               |
| ------------------------- | ------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| MemoryRow                 | Indexed values, swaps, insertion, deletion             | Two Item arrays and p. Supply renderItem for a custom SVG object centered on the origin. Keep it within 98 × 72 units. Allow approximately 90 CSS pixels per slot for legibility.                    |
| NetworkMotion             | Node entry, link replacement, rotation, edge traversal | Two NetworkFrame snapshots. Use trace for a visited edge, focus for a node, directed for arrowheads and viewBox for layout. Keep labels short, leave room for the radius, and use one edge per pair. |
| Connector, Pointer, Token | SVG arrows, pointer labels, cells                      | Use board coordinates for all endpoints. Pass p to draw a connector and opacity to reveal a token.                                                                                                   |
| Camera                    | Pan or zoom a nested SVG group                         | from and to are translation x, y in SVG units and positive zoom. Move the group inside the board's own camera.                                                                                       |
| Stroke, InkRing, Pulse    | Hand-drawn emphasis, annotations, changed values       | Stroke accepts an SVG path. InkRing includes its own SVG. Pulse wraps HTML content.                                                                                                                  |
| ChoiceCheck               | Interactive prediction and feedback                    | Controlled choices and selected ID. Buttons and live feedback inherit the host style.                                                                                                                |

## State and timing

Use stable IDs and immutable snapshots. The library draws operations. Compute search, update and traversal in the existing algorithm. Keep captions, counts and code tied to the same operation. Use an accessible label that explains the operation. Supply equivalent controls for any gesture and scope custom styles to the host.

Progress p is absolute from 0 to 1. Use phase(elapsedMs, delayMs, durationMs) in timed scenes. For manual actions use useMotion(target, durationMs). Set a direct slider to a normalized number. For a mixed surface let only one source drive p at a time. useReducedMotion returns the current system preference for custom clocks. useMotion already honors it. Geometry functions have no side effects. unit clamps progress, mix interpolates numbers and travel interpolates points with optional signed vertical lift.

Keep paired snapshots stable while animating. Split compound permutations into real individual operations. For arbitrary graphs provide positions with adequate separation. These utilities do not compute collision-free layouts. Self-loops need a custom Stroke. Use a valid frame on each side of a change. An ID can repeat across frames, never within one frame. Set --motion-path on the host to recolor a traced edge.

## Verify

Sample p at 0, .5 and 1. Reverse mid-motion, seek from the end and switch examples. Verify unchanged slots, duplicate identities, edge attachment, readable labels, touch, keyboard, reduced motion and cleanup. For integration examples see src/SlideExplainerVideo.tsx and src/RecordExercise.tsx in Slate. No app imports are needed by the portable library.
