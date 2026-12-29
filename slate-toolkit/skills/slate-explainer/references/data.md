# Data · Basic Terminology · Unit 1

The current lesson is #/data-structure/unit-1/topic-1. Start with src/main.tsx and src/course/tmc203/unit-1/basic-terminology/BasicTerminologyDemo.tsx. The following notes describe the earlier design. The entire five-scene loop uses a Canvas 2D stage, simulated depth, browser English/Hindi speech and drawn captions. Scene names below identify the original. The proposed direction is adjustable.

| Scene | What the demo does | A stronger version |
|---|---|---|
| Raw Data | 72, 91, 64 fade onto ruled paper. Amber card already states the term. | Ask “Who scored 91?” first. Leave time to notice the missing context. The marks are data even after labeling. |
| Information | Initials and names connect to marks. A green card states the meaning. | Keep marks pinned. Attach names and a Marks heading. Ask the same question again. Let the learner point to Asha before the answer appears. |
| 5000 Papers | A red magnifier hops across a symbolic pile. The timer generates a count ending near 3,401. | Inspect a few actual records for Asha, rejecting each mismatch. Count only inspected records. Explain that an unsorted collection of 5,000 may require up to 5,000 checks, including a missing key. |
| Memory Order | Cards spread from one pile. Asha is now first, then Ravi changes from 72 to 75. | Keep the original order and IDs. Scan by unique ID, remember the resulting index, then use that known index for a correction. Mention that reordering may invalidate it. An array alone gives no instant lookup by name. Remove addresses unless teaching a specified layout. |
| Different Works | Queue, stack and tree are three finished pictures. | Let the same arrivals leave in two different orders. Trace a parent-child edge for hierarchy. Ask which structure suits the next job and let a learner check the answer. |

The original uses an 880 × 430 design space, four seconds per visual scene plus any speech wait, then loops. The first three panels juxtapose an object with a conclusion. Later panels use the full stage. The small-screen crop, overlapping entering cards, language tied to voice, and empty start after a paused jump are issues to test. The right-side Example field can show different values from the scripted notebook. Label a fixed example or derive visuals and narration together from validated input.

The strengthened lesson can use a shorter path when the goal is narrower. A key test is whether a student can explain why knowing Asha’s name differs from knowing her array index. For a runnable independent study see the package’s examples/data.html. It illustrates one interpretation and does not depend on the Slate app.
