# Unit 3 teaching report

Use worked cost models for asymptotic theory. Reuse createSteps for the original three sorting algorithms and instrument partition and merge operations for the other two.

| Source topic | Teaching experience | Starting input |
|---|---|---|
| Growth of function | Compare how constant, linear, linearithmic and quadratic work change as n doubles. | `1 2 4 8 16` |
| -‘Big-Oh’, Theta, Omega notation | O gives an eventual upper bound, Ω a lower bound, and Θ both. For n ≥ 1, 2 ≤ 2n gives the upper bound 3n+2 ≤ 5n. | `1 2 4 8 16` |
| Complexity of algorithm | Count the body executions in a triangular nested loop. Summing the first n integers explains its quadratic growth. | `1 2 4 8 16` |
| Notation of algorithm complexity | Drop constant factors and lower-order terms when describing asymptotic growth. The same linear function also has a loose O(n²) bound. | `1 2 4 8 16` |
| Bubble sort | Swap adjacent out-of-order values. Each pass settles a large value at the end. | `7 2 5 2 1` |
| Insertion sort | Shift larger sorted elements right and insert the current key in the gap. | `7 2 5 2 1` |
| Selection sort | Find the smallest remaining value and place it at the unsorted boundary. | `7 2 5 2 1` |
| Quick sort | Partition around the final value and recursively sort the two sides. | `7 2 5 2 1` |
| Merge sort | Recursively split and merge sorted halves. Taking the left value on ties preserves order. | `7 2 5 2 1` |

## Integration

Implemented in src/unitThree.ts. Each definition supplies explanation, complexity, input rules, examples, representation choices and a real state-producing execution. Course registration, session storage, touch input, classroom and notes use src/tmcCourse.ts, src/UnitOneLesson.tsx, src/main.tsx and src/session.ts. src/algorithms.ts supplies the first three sorts. The existing lesson player supports reset, replay, forward/backward steps and speed selection. Teacher and student use the same local board.
