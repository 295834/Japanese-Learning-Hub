import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

export interface MasteryRecord {
  correct: number
  total: number
}

export interface QuizSession {
  date: string // ISO date
  category: string
  score: number
  total: number
}

export interface ProgressState {
  xp: number
  mastery: Record<string, MasteryRecord>
  sessions: QuizSession[]
  writingScores: Record<string, number> // char -> best score 0-100
  activeDays: string[] // ISO dates with activity
  flashcardsReviewed: number
}

const STORAGE_KEY = 'jlh-progress-v1'

const empty: ProgressState = {
  xp: 0,
  mastery: {},
  sessions: [],
  writingScores: {},
  activeDays: [],
  flashcardsReviewed: 0,
}

function load(): ProgressState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return empty
    const parsed = JSON.parse(raw) as Partial<ProgressState>
    return { ...empty, ...parsed }
  } catch {
    return empty
  }
}

export function masteryLevel(rec?: MasteryRecord): number {
  // 0 = new, 1 = seen, 2 = familiar, 3 = mastered
  if (!rec || rec.total === 0) return 0
  const acc = rec.correct / rec.total
  if (rec.correct >= 4 && acc >= 0.8) return 3
  if (rec.correct >= 2 && acc >= 0.6) return 2
  return 1
}

export function levelFromXp(xp: number): { level: number; into: number; span: number } {
  // 100 xp per level
  const level = Math.floor(xp / 100) + 1
  return { level, into: xp % 100, span: 100 }
}

export function calcStreak(days: string[]): number {
  if (days.length === 0) return 0
  const set = new Set(days)
  const d = new Date()
  const today = isoDay(d)
  const yesterday = isoDay(new Date(d.getTime() - 86400000))
  let streak = 0
  let cursor: string
  if (set.has(today)) cursor = today
  else if (set.has(yesterday)) cursor = yesterday
  else return 0
  while (set.has(cursor)) {
    streak++
    const [y, m, dd] = cursor.split('-').map(Number)
    const prev = new Date(y, m - 1, dd)
    prev.setDate(prev.getDate() - 1)
    cursor = isoDay(prev)
  }
  return streak
}

function isoDay(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

interface ProgressApi {
  state: ProgressState
  addXp: (n: number) => void
  recordAnswer: (key: string, correct: boolean) => void
  recordSession: (category: string, score: number, total: number) => void
  recordWriting: (char: string, score: number) => void
  recordFlashcard: () => void
  resetAll: () => void
}

const Ctx = createContext<ProgressApi | null>(null)

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ProgressState>(load)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // ignore storage errors
    }
  }, [state])

  const api = useMemo<ProgressApi>(() => {
    const touch = (s: ProgressState): ProgressState => {
      const today = isoDay(new Date())
      return s.activeDays.includes(today) ? s : { ...s, activeDays: [...s.activeDays, today] }
    }
    return {
      state,
      addXp: (n) => setState((s) => touch({ ...s, xp: s.xp + n })),
      recordAnswer: (key, correct) =>
        setState((s) => {
          const prev = s.mastery[key] ?? { correct: 0, total: 0 }
          const mastery = {
            ...s.mastery,
            [key]: { correct: prev.correct + (correct ? 1 : 0), total: prev.total + 1 },
          }
          return touch({ ...s, mastery })
        }),
      recordSession: (category, score, total) =>
        setState((s) =>
          touch({ ...s, sessions: [...s.sessions.slice(-49), { date: new Date().toISOString(), category, score, total }] })
        ),
      recordWriting: (char, score) =>
        setState((s) => {
          const best = s.writingScores[char] ?? 0
          if (score <= best) return touch(s)
          return touch({ ...s, writingScores: { ...s.writingScores, [char]: score } })
        }),
      recordFlashcard: () => setState((s) => touch({ ...s, flashcardsReviewed: s.flashcardsReviewed + 1 })),
      resetAll: () => setState(empty),
    }
  }, [state])

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>
}

export function useProgress(): ProgressApi {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useProgress must be used within ProgressProvider')
  return ctx
}
