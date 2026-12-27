# Pick one teaching problem

Match the learner’s misconception to one operation. Each row gives a demonstration and a check. These are techniques, not additional syllabus entries.

| Problem | Demonstration | Check |
|---|---|---|
| Definition or analogy | Remove a label from a familiar object. Restore the smallest missing fact and name its role. | Change the context while keeping the object. Does the definition still fit? |
| Item, field, record and key | Highlight one mark, follow its column, isolate its whole row, then introduce a repeated mark. | Which unique field still identifies the row? |
| Classification and ADT | Group the same objects by different criteria. Hold public calls and outputs fixed while exchanging the storage beneath. | Can the caller infer array versus links from pop alone? |
| Array or memory | Pin slot numbers. Slide values while addresses stay. For allocation, separate a pointer variable from its target and mark lifetime. | Empty, invalid index, failed allocation, freed target. Avoid dereferencing invalid memory. |
| Stack, queue or expressions | Send tagged arrivals through one entry, predict the next departure. For conversions pair input cursor, operator stack and output. | Equal priorities, full/empty, wraparound, parentheses and associativity. |
| Linked structure | Save the successor. Show the new edge before replacing the link that used to reach it. | Trace from head after insertion. Try a single node, sentinel, cycle and NULL as applicable. |
| Sorting or searching | Keep IDs even for equal values. State the invariant and show a comparison that does nothing. For binary search show the ordering premise. | Missing target, duplicate, boundary, already sorted and reverse order. |
| Recursion | Pin the caller and pending operation. Descend to a base case, then return one value along each path. | Which call resumes, and what data does it own? |
| Tree or heap | Distinguish shape, order and balance. Track a whole subtree during rotation. | Check in-order keys for a search tree or parent order for a heap, including root changes. |
| Graph | Pair each edge event with frontier or distance changes. Distinguish discovery from processing and finalization. | Disconnected component, ties, cycles and weight restrictions. Explain the actual algorithm’s tie rule. |
| Hash table or file index | Show the key calculation, bucket or page access, comparison and collision or split. | Missing key, overflow, exhausted probes, routing separator versus leaf data. |
| Complexity | Count a named operation from a trace. Hold the algorithm and input family fixed while changing n. Show bounds separately from measurements. | Would changing playback speed affect the count? |
| Revision or exam | Freeze before the decisive change. Ask for a prediction and reason. Reveal a counterexample to a tempting wrong answer. | Transfer to a different value or small structure. |

Use just the applicable boundary cases. For a short conceptual segment, concentrate on one contrast. For a full implementation follow all required cases in the project. If a source is ambiguous, isolate the ambiguity before making a content decision.
