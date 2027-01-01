export type VoiceClip = [number, string]
export type VoiceVideoMap = Record<string, VoiceClip>
export type VoiceLessonMap = Record<string, VoiceVideoMap>

const voiceCache = new Map<number, Promise<VoiceLessonMap | null>>()

export function loadLessonVoice(lessonNo: number): Promise<VoiceLessonMap | null> {
  const cached = voiceCache.get(lessonNo)
  if (cached) return cached
  const p = fetch(`/unit1-voice/${lessonNo}.json`)
    .then((res) => (res.ok ? (res.json() as Promise<VoiceLessonMap>) : null))
    .catch(() => null)
  voiceCache.set(lessonNo, p)
  return p
}
