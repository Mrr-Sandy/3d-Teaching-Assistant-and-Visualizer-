# Slate · explainer toolkit

For work in the Slate repository, read [DESIGN.md](../DESIGN.md) before changing the interface or lesson visuals.

Open each topic directly in Classroom at #/data-structure/unit-N/topic-N. Link the topic title once. Accept old /playground bookmarks and replace the URL without adding a history entry. Omit the separate reading page and 3D board switch. Default to plain paper. Dotted paper is a secondary option that carries through writing, playback and full screen. Keep imported sessions and annotations intact.

Use supplied HTML for each part. If the originals are unavailable, use the compiled lesson content for existing material and flag any gaps. Keep the first introduction under Idea and put Video second. Never play on entry. Use one centered scene with the same paper, handwriting, colors, step geometry and active C statements as the lesson. Ask for a prediction before revealing feedback. Retain the editable example, complete code and output where supplied. Finish with a changed input and an exit question. Run and report checks only when explicitly requested.


For classroom use see [Unit 1 teaching guide](UNIT-1-TEACHING-GUIDE.md). It includes one short teaching sequence, pause points and alternative commands for Topics 9–13.

For a complete course topic, use [the topic prompt](TOPIC-PROMPT.md). Change the two numbers in its opening request. It covers prior lessons, student questions, a worked trace, an interactive video, validation and handover. The general [master prompt](MASTER-PROMPT.md) also supports reviews and standalone designs.

## Shared animation library

The portable ZIP includes src/motion. The Slate checkout keeps the same code in its own src/motion folder. Open examples/motion.html in the package to explore seven interactive examples. For a new project copy the supplied src/motion folder into its source tree after checking for an existing version. The installed skills use the project's copy. Installing the skills alone does not install the React source.

Use `node src/motion/recipes.mjs manual row` for an interactive example or `node src/motion/recipes.mjs time network` for a video. More choices are edge, focus and quiz. See src/motion/GUIDE.md for the library contract. The examples require no paid services.

Open examples/data.html in a browser for a working design study. It is separate from your website. For a detailed review of the original see [Data study](skills/slate-explainer/references/data.md).

Keep the three folders under skills together. For Codex copy the three folders into your user skills directory, usually ~/.codex/skills, or the project's .agents/skills. Avoid overwriting existing customizations. Start a new session to discover them. For another coding assistant attach this folder and use [the portable prompt](MASTER-PROMPT.md). The prompt also works on its own. Supply the project source for integration. No original ZIP is needed.

| What you need | Example request |
|---|---|
| Analyze a reference | $slate-explainer Review this animation end to end. Separate useful teaching choices from visual habits. Suggest a better explanation. |
| Plan a lesson | $slate-explainer Storyboard Basic Terminology, Words. Use two equal marks to explain why a student key matters. Include English and Hindi cues. |
| Complete build | $slate-explainer Implement the approved Data storyboard in my existing playground. Preserve current controls and test the result. |
| Design only | $slate-motion Make the current scan easier to follow. Keep the data and behavior unchanged. |
| Interactive elements | $slate-motion Animate the existing pointer when I select a new node. Use the current board, support touch and keyboard and keep the lesson paused. |
| Debug and verify | $slate-playback Fix the empty frame when jumping while paused. Test direct jumps against sequential playback and check Hindi captions on mobile. |

Use ordinary words to override the defaults, for example “teacher-led, no voice, one worked example, keep the light board, pause before the answer”. For lasting preferences edit [profile.json](skills/slate-motion/assets/profile.json) in the copy the assistant reads. It guides future authoring. It does not live-update the website or the example.

For a short task open just one skill. For a full lesson start with slate-explainer and follow its links. A different example, layout, rhythm or language is welcome when it clarifies the idea. The included checker uses Node to verify the optional bilingual linear cue format. It does not grade teaching or replace browser tests.

The integrated Data player uses English text and English narration only. The original standalone study is a separate bilingual, silent example. Follow the requested language for the actual target.

## How the original HyperFrames ideas map to Slate

These are purpose-written adaptations. The original skills, preset library, runtime and installation commands are outside this package.

| Source idea | Adapted in Slate |
|---|---|
| hyperframes | slate-explainer selects the scope and related references |
| hyperframes-core | slate-playback covers timing, structure and validation |
| hyperframes-creative | slate-motion covers art direction and the editable profile |
| hyperframes-animation | slate-motion covers object paths, anchors and motion patterns |
| hyperframes-keyframes | slate-motion defines poses and slate-playback reconstructs them on seek |
| faceless-explainer | slate-explainer turns an example into a sequence of teaching decisions |
| motion-graphics | slate-motion plans emphasis, rhythm and transitions |
| slideshow | slate-explainer plans reveals and slate-playback handles chapter and teacher controls |

## Video Authoring & Visual Variety Rules

- **Unique Visual Metaphor Per Chapter**: Never reuse the same box/register template across chapters or videos. Design distinct, concept-matched visuals for each beat (e.g., 3D RAM PCB with gold pins + `"Address"` arrow, divided 3D struct capsules, grounded stop vs erratic paths vs fading freed slot vs interactive 3-way hub vs two-hop relay).
- **No Unnecessary Code Boxes**: On conceptual slides (like Idea, Structure vs Pointer, Kinds of Pointers), teach purely with clear visual metaphors and minimal labels—omit code boxes unless the slide is specifically a C dry-run (like Numerical or Swap).
- **Consistent Classroom Shell**: Follow the standards in [slate-explainer SKILL.md](skills/slate-explainer/SKILL.md) — clean outer header, `.bt-foot` part switches, `DemoControlsShutter` next to `Blank board`, `.dv.dv-pointer-stage` controls just above `Blank board`, `'Caveat', UnitKalam, cursive` headings, `ui-monospace` addresses/values, and green/red `ChoiceCheck` quiz feedback.
