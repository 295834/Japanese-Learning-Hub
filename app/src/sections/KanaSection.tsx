import { useState } from 'react'
import { Volume2, PenLine, X } from 'lucide-react'
import { kanaGrid, yoonPairs, kanaByChar, type Kana } from '../data/kana'
import { speakJa } from '../lib/speak'
import { useProgress, masteryLevel } from '../hooks/useProgress'
import type { NavApi } from '../App'

type Group = 'basic' | 'dakuten' | 'yoon'

const masteryStyles = [
  'border-border/80 bg-white hover:border-primary/50', // new
  'border-amber-300 bg-amber-50 hover:border-amber-400', // seen
  'border-sky-300 bg-sky-50 hover:border-sky-400', // familiar
  'border-emerald-400 bg-emerald-50 hover:border-emerald-500', // mastered
]

export default function KanaSection({ initial, nav }: { initial: 'hiragana' | 'katakana'; nav: NavApi }) {
  const [tab, setTab] = useState<'hiragana' | 'katakana'>(initial)
  const [group, setGroup] = useState<Group>('basic')
  const [selected, setSelected] = useState<Kana | null>(null)
  const { state } = useProgress()

  const rows = group === 'yoon' ? null : kanaGrid[group]
  const pairs = group === 'yoon' ? yoonPairs[tab === 'hiragana' ? 'hira' : 'kata'] : null

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">
            Kana Chart <span className="jp text-lg font-medium text-muted-foreground">ごじゅうおん</span>
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Tap any character to hear it, see its romaji, and practice writing it. Colored borders show your quiz mastery.
          </p>
        </div>
        <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
          <span className="flex items-center gap-1"><i className="h-2.5 w-2.5 rounded-full border border-border bg-white" /> New</span>
          <span className="flex items-center gap-1"><i className="h-2.5 w-2.5 rounded-full bg-amber-300" /> Seen</span>
          <span className="flex items-center gap-1"><i className="h-2.5 w-2.5 rounded-full bg-sky-400" /> Familiar</span>
          <span className="flex items-center gap-1"><i className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> Mastered</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {(['hiragana', 'katakana'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`rounded-xl px-4 py-2 text-sm font-semibold capitalize transition ${
              tab === t ? 'bg-primary text-white shadow-sm' : 'border border-border bg-white hover:bg-accent'
            }`}
          >
            <span className="jp mr-1.5">{t === 'hiragana' ? 'あ' : 'ア'}</span>
            {t}
          </button>
        ))}
        <div className="mx-1 w-px self-stretch bg-border" />
        {(['basic', 'dakuten', 'yoon'] as const).map((g) => (
          <button
            key={g}
            onClick={() => setGroup(g)}
            className={`rounded-xl px-4 py-2 text-sm font-medium capitalize transition ${
              group === g ? 'bg-foreground text-background' : 'border border-border bg-white hover:bg-accent'
            }`}
          >
            {g === 'basic' ? 'Basic 46' : g === 'dakuten' ? 'Dakuten' : 'Yōon combos'}
          </button>
        ))}
      </div>

      {/* Grid */}
      {rows && (
        <div className="overflow-x-auto rounded-2xl border border-border/70 bg-white/60 p-3 shadow-sm">
          <table className="w-full min-w-[540px] border-separate border-spacing-1.5">
            <tbody>
              {rows.map((row) => (
                <tr key={row.row}>
                  <td className="w-10 text-center text-xs font-bold uppercase text-muted-foreground">{row.row === 'vowels' ? '–' : row.row === 'n-final' ? 'ん' : row.row}</td>
                  {(tab === 'hiragana' ? row.hira : row.kata).map(([char, romaji], i) => {
                    if (!char) return <td key={i} />
                    const lvl = masteryLevel(state.mastery[`kana:${char}`])
                    return (
                      <td key={i}>
                        <button
                          onClick={() => setSelected(kanaByChar(char) ?? null)}
                          className={`group flex aspect-square w-full flex-col items-center justify-center rounded-xl border-2 transition hover:scale-105 hover:shadow-md ${masteryStyles[lvl]}`}
                        >
                          <span className="jp text-2xl font-bold leading-none sm:text-3xl">{char}</span>
                          <span className="mt-1 text-[10px] font-medium text-muted-foreground">{romaji}</span>
                        </button>
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Yoon combos */}
      {pairs && (
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6 lg:grid-cols-9">
          {pairs.map(([char, romaji]) => {
            const lvl = masteryLevel(state.mastery[`kana:${char}`])
            return (
              <button
                key={char}
                onClick={() => setSelected(kanaByChar(char) ?? null)}
                className={`flex flex-col items-center rounded-xl border-2 px-2 py-3 transition hover:scale-105 hover:shadow-md ${masteryStyles[lvl]}`}
              >
                <span className="jp text-xl font-bold">{char}</span>
                <span className="mt-0.5 text-[10px] font-medium text-muted-foreground">{romaji}</span>
              </button>
            )
          })}
        </div>
      )}

      {/* Detail panel */}
      {selected && (
        <div className="animate-pop-in fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setSelected(null)}>
          <div
            className="w-full max-w-sm rounded-3xl border border-border bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div className="jp-serif flex h-28 w-28 items-center justify-center rounded-2xl bg-gradient-to-br from-[#fbf8f3] to-[#f0e8db] text-6xl shadow-inner jp">
                {selected.char}
              </div>
              <button onClick={() => setSelected(null)} className="rounded-full p-1.5 hover:bg-accent">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4">
              <p className="text-2xl font-extrabold">{selected.romaji}</p>
              <p className="mt-0.5 text-sm capitalize text-muted-foreground">
                {selected.type} · {selected.group === 'basic' ? 'gojūon (basic)' : selected.group === 'dakuten' ? 'dakuten (voiced)' : 'yōon (combination)'}
              </p>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-2">
              <button
                onClick={() => speakJa(selected.char)}
                className="flex items-center justify-center gap-2 rounded-xl border border-border px-4 py-2.5 text-sm font-semibold hover:bg-accent"
              >
                <Volume2 className="h-4 w-4" /> Listen
              </button>
              <button
                onClick={() => nav.practiceChar(selected.char)}
                className="flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary/90"
              >
                <PenLine className="h-4 w-4" /> Write it
              </button>
            </div>
            {state.writingScores[selected.char] !== undefined && (
              <p className="mt-3 text-center text-xs text-muted-foreground">
                Best writing score: <b className="text-foreground">{state.writingScores[selected.char]}%</b>
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
