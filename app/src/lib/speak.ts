let voice: SpeechSynthesisVoice | null | undefined

function pickVoice() {
  if (voice !== undefined) return voice
  const voices = window.speechSynthesis?.getVoices() ?? []
  voice = voices.find((v) => v.lang === 'ja-JP') ?? voices.find((v) => v.lang.startsWith('ja')) ?? null
  return voice
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  window.speechSynthesis.onvoiceschanged = () => {
    voice = undefined
  }
}

/** Speak Japanese text using the browser's built-in speech synthesis. */
export function speakJa(text: string, rate = 0.85): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false
  const u = new SpeechSynthesisUtterance(text)
  u.lang = 'ja-JP'
  const v = pickVoice()
  if (v) u.voice = v
  u.rate = rate
  window.speechSynthesis.cancel()
  window.speechSynthesis.speak(u)
  return true
}
