export type VoiceClip = [number, string]
export type VoiceVideoMap = Record<string, VoiceClip>
export type VoiceLessonMap = Record<string, VoiceVideoMap>

const voiceCache = new Map<string, Promise<VoiceLessonMap | null>>()

export function loadLessonVoice(lessonNo: number, unit = 1): Promise<VoiceLessonMap | null> {
  const url = `/unit${unit}-voice/${lessonNo}.json`
  const cached = voiceCache.get(url)
  if (cached) return cached
  const p = fetch(url)
    .then((res) => (res.ok ? (res.json() as Promise<VoiceLessonMap>) : null))
    .catch(() => null)
  voiceCache.set(url, p)
  return p
}
