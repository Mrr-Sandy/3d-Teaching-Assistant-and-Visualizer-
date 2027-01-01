---
name: slate-voiceover
description: Prepare Slate lesson narration, reuse the approved Basic Terminology voice, and pack or update numbered WAV or MP3 cues in Aditya-compatible Unit 1 or Unit 2 lesson JSON. Use for voiceovers, narration changes and audio imports.
---

# Slate voiceover

Run from the Slate repo root with Node 24. Any assistant or teammate can read this file and run the same commands. The CLI runs locally without AI credentials. Only new speech needs a separate provider or recording.

## Prepare the script

Confirm the live lesson and video number. Work on the requested video only. For a trusted self-contained TypeScript story with an exported array of text beats, run the following. The optional last argument selects the export. The command executes the source, so never pass external code.

    node .agents/skills/slate-voiceover/scripts/voice.mjs script 1 1 src/course/tmc203/unit-1/basic-terminology/dataStory.ts story

Find script.json under .agent-workflow/artifacts/voice/1/1/. For other formats, read the existing captions in animation order and prepare one spoken line per cue. Keep visible text unchanged. Check IDs, indices, numbers, C syntax and the word Undo by ear. Preserve question pauses.

## Use the approved sound

Read voice-profile.json beside this file. To hear the approved reference, extract its first cue locally. Reuse the printed file if already present.

    node .agents/skills/slate-voiceover/scripts/voice.mjs sample 1 1 1

The voice ID belongs to Sound VoiceCaster. When Sound is available, follow its speech skill and use the stored ID and delivery with the spoken lines. For other assistants, use authorized recordings or a configured speech tool. Compare one short sample with the reference and get user approval before switching voices. Never assume a provider accepts another provider's ID. Keep credentials, provider state and intermediate recordings outside Git.

## Package audio

Unit 1 is the default. For General Trees use --unit 2 before the command, for example `node .agents/skills/slate-voiceover/scripts/voice.mjs --unit 2 sample 1 1 1`. Video numbers follow Idea, Words, Level, Store, Time and Program. Use the same flag for pack and update. Keep the approved voice reference in Unit 1.

Use FFmpeg with MP3 encoding on PATH or set FFMPEG to the executable path. It handles WAV and MP3 conversion and measures decoded duration without a runtime dependency. Put one clean clip per step in an ignored folder, numbered from 1 with no gaps. Use the highest quality source available. Example for a new topic 1 video 2 with three cues:

    node .agents/skills/slate-voiceover/scripts/voice.mjs pack 1 2 .agent-workflow/artifacts/voice/1/2/clips 3

For a changed sentence, render only that cue and replace it in place with the last argument as its number:

    node .agents/skills/slate-voiceover/scripts/voice.mjs update 1 2 .agent-workflow/artifacts/voice/1/2/clips/3.wav 3

Serialize edits to the same topic. Pack refuses existing videos. Each public/unitN-voice/TOPIC.json holds video numbers mapping to cue numbers mapping to [seconds, base64 MP3]. Never print the entire JSON into chat. Keep the approved reference cue intact unless replacing the reference is requested.

## Connect playback

FilmBoard reads the lesson and video numbers automatically. For a story player, pass a stable module-level object with lesson and video numbers as the fourth useStoryPlayer argument. Keep the existing third argument. Follow src/useDataPlayer.ts. Do not wire unrequested videos. Follow the repository rules for verification and publication.
