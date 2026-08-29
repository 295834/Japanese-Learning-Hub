import { useMemo } from 'react'
import { Flame, Trophy, PenLine, Layers, Trash2, ArrowRight } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { useProgress, levelFromXp, calcStreak, masteryLevel } from '../hooks/useProgress'
import { allKana } from '../data/kana'
import { n5Kanji } from '../data/kanji'
import { n5Vocab } from '../data/vocab'
import { n5Grammar } from '../data/grammar'
import type { NavApi } from '../App'

export default function ProgressSection({ nav }: { nav: NavApi }) {
  const { state, resetAll } = useProgress()
  const { level, into, span } = levelFromXp(state.xp)
  const streak = calcStreak(state.activeDays)

  const masteryStats = useMemo(() => {
    const groups: { name: string; keys: string[] }[] = [
      { name: 'Hiragana', keys: allKana.filter((k) => k.type === 'hiragana').map((k) => `kana:${k.char}`) },
      { name: 'Katakana', keys: allKana.filter((k) => k.type === 'katakana').map((k) => `kana:${k.char}`) },
      { name: 'Kanji', keys: n5Kanji.map((k) => `kanji:${k.char}`) },
      { name: 'Vocabulary', keys: n5Vocab.map((w) => `vocab:${w.jp}`) },
      { name: 'Grammar', keys: n5Grammar.map((g) => `grammar:${g.id}`) },
    ]
    return groups.map((g) => {
      const counts = [0, 0, 0, 0]
      g.keys.forEach((key) => counts[masteryLevel(state.mastery[key])]++)
      return { name: g.name, total: g.keys.length, counts }
    })
  }, [state.mastery])

  const sessionChart = useMemo(
    () =>
      state.sessions.slice(-12).map((s, i) => ({
        name: `#${i + 1}`,
        pct: Math.round((s.score / s.total) * 100),
        label: s.category,
      })),
    [state.sessions]
  )

  const writingEntries = Object.entries(state.writingScores).sort((a, b) => b[1] - a[1])
  const hasData = state.xp > 0 || state.sessions.length > 0 || writingEntries.length > 0

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">
            Your Progress <span className="jp text-lg font-medium text-muted-foreground">しんちょく</span>
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">Saved automatically in this browser.</p>
        </div>
        {hasData && (
          <button
            onClick={() => { if (confirm('Reset all progress? This cannot be undone.')) resetAll() }}
            className="flex items-center gap-1.5 rounded-lg border border-border bg-white px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50"
          >
            <Trash2 className="h-3.5 w-3.5" /> Reset
          </button>
        )}
      </div>

      {/* Top stats */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-2xl border border-border/70 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground"><Trophy className="h-4 w-4 text-amber-500" /> Level {level}</div>
          <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full bg-gradient-to-r from-primary to-amber-500 transition-all" style={{ width: `${(into / span) * 100}%` }} />
          </div>
          <p className="mt-1.5 text-xs text-muted-foreground">{into}/{span} XP to level {level + 1}</p>
        </div>
        <div className="rounded-2xl border border-border/70 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground"><Flame className="h-4 w-4 text-orange-500" /> Day streak</div>
          <p className="mt-2 text-3xl font-extrabold">{streak}</p>
          <p className="text-xs text-muted-foreground">{state.activeDays.length} active days total</p>
        </div>
        <div className="rounded-2xl border border-border/70 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground"><Layers className="h-4 w-4 text-indigo-500" /> Quizzes taken</div>
          <p className="mt-2 text-3xl font-extrabold">{state.sessions.length}</p>
          <p className="text-xs text-muted-foreground">
            {state.sessions.length > 0
              ? `avg ${Math.round((state.sessions.reduce((a, s) => a + s.score / s.total, 0) / state.sessions.length) * 100)}%`
              : 'take your first quiz!'}
          </p>
        </div>
        <div className="rounded-2xl border border-border/70 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground"><PenLine className="h-4 w-4 text-emerald-500" /> Characters written</div>
          <p className="mt-2 text-3xl font-extrabold">{writingEntries.length}</p>
          <p className="text-xs text-muted-foreground">{state.flashcardsReviewed} flashcards reviewed</p>
        </div>
      </div>

      {!hasData && (
        <div className="rounded-2xl border border-dashed border-border bg-white/60 p-10 text-center">
          <p className="jp text-4xl">🌱</p>
          <p className="mt-2 font-bold">Your journey starts here</p>
          <p className="mt-1 text-sm text-muted-foreground">Take a quiz, review flashcards or practice writing to start earning XP.</p>
          <button
            onClick={() => nav.go('quiz')}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary/90"
          >
            Take a quiz <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Mastery breakdown */}
      <div className="rounded-2xl border border-border/70 bg-white p-5 shadow-sm">
        <h2 className="font-bold">Mastery by area</h2>
        <div className="mt-4 space-y-4">
          {masteryStats.map((m) => {
            const studied = m.total - m.counts[0]
            return (
              <div key={m.name}>
                <div className="flex justify-between text-xs font-medium">
                  <span>{m.name}</span>
                  <span className="text-muted-foreground">{studied}/{m.total} studied · {m.counts[3]} mastered</span>
                </div>
                <div className="mt-1.5 flex h-3 overflow-hidden rounded-full bg-muted">
                  <div className="bg-emerald-500" style={{ width: `${(m.counts[3] / m.total) * 100}%` }} title="Mastered" />
                  <div className="bg-sky-400" style={{ width: `${(m.counts[2] / m.total) * 100}%` }} title="Familiar" />
                  <div className="bg-amber-400" style={{ width: `${(m.counts[1] / m.total) * 100}%` }} title="Seen" />
                </div>
              </div>
            )
          })}
        </div>
        <div className="mt-4 flex gap-4 text-[11px] text-muted-foreground">
          <span className="flex items-center gap-1"><i className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> Mastered</span>
          <span className="flex items-center gap-1"><i className="h-2.5 w-2.5 rounded-full bg-sky-400" /> Familiar</span>
          <span className="flex items-center gap-1"><i className="h-2.5 w-2.5 rounded-full bg-amber-400" /> Seen</span>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Quiz history */}
        <div className="rounded-2xl border border-border/70 bg-white p-5 shadow-sm">
          <h2 className="font-bold">Recent quiz scores</h2>
          {sessionChart.length > 0 ? (
            <div className="mt-4 h-52">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={sessionChart} margin={{ top: 4, right: 8, left: -24, bottom: 0 }}>
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                  <Tooltip
                    formatter={(v) => [`${v}%`, 'Score']}
                    labelFormatter={(_, payload) => payload?.[0]?.payload?.label ?? ''}
                  />
                  <Bar dataKey="pct" radius={[6, 6, 0, 0]}>
                    {sessionChart.map((s, i) => (
                      <Cell key={i} fill={s.pct >= 80 ? '#10b981' : s.pct >= 50 ? '#38bdf8' : '#f59e0b'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="mt-4 text-sm text-muted-foreground">No quizzes yet — your scores will appear here.</p>
          )}
        </div>

        {/* Writing best scores */}
        <div className="rounded-2xl border border-border/70 bg-white p-5 shadow-sm">
          <h2 className="font-bold">Writing practice</h2>
          {writingEntries.length > 0 ? (
            <div className="mt-4 grid max-h-52 grid-cols-6 gap-1.5 overflow-y-auto sm:grid-cols-8">
              {writingEntries.map(([c, s]) => (
                <button
                  key={c}
                  onClick={() => nav.practiceChar(c)}
                  className="flex flex-col items-center rounded-lg border border-border/70 bg-white py-1.5 transition hover:border-primary/50"
                  title={`${c}: best ${s}%`}
                >
                  <span className="jp text-lg font-bold leading-none">{c}</span>
                  <span className={`mt-0.5 text-[9px] font-bold ${s >= 85 ? 'text-emerald-600' : s >= 65 ? 'text-sky-600' : 'text-amber-600'}`}>{s}%</span>
                </button>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-sm text-muted-foreground">Practice writing to track your best scores per character.</p>
          )}
        </div>
      </div>
    </div>
  )
}
