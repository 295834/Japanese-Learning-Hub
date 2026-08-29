import { useMemo, useState } from 'react'
import { Search, Volume2, PenLine, X } from 'lucide-react'
import { n5Kanji, type Kanji } from '../data/kanji'
import { speakJa } from '../lib/speak'
import { useProgress, masteryLevel } from '../hooks/useProgress'
import type { NavApi } from '../App'

const ring = ['border-border/70', 'border-amber-300', 'border-sky-300', 'border-emerald-400']
const dot = ['bg-muted', 'bg-amber-400', 'bg-sky-400', 'bg-emerald-500']

export default function KanjiSection({ nav }: { nav: NavApi }) {
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<Kanji | null>(null)
  const { state } = useProgress()

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return n5Kanji
    return n5Kanji.filter(
      (k) =>
        k.meaning.toLowerCase().includes(q) ||
        k.char.includes(q) ||
        k.onyomi.some((r) => r.toLowerCase().includes(q)) ||
        k.kunyomi.some((r) => r.toLowerCase().includes(q)) ||
        k.examples.some((e) => e.meaning.toLowerCase().includes(q) || e.reading.includes(q))
    )
  }, [query])

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">
            N5 Kanji <span className="jp text-lg font-medium text-muted-foreground">かんじ</span>
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {n5Kanji.length} essential kanji with readings, stroke counts and example words. Tap a card to explore.
          </p>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search kanji or meaning…"
            className="w-64 rounded-xl border border-border bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-primary"
          />
        </div>
      </div>

      <div className="grid grid-cols-4 gap-2.5 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10">
        {filtered.map((k) => {
          const lvl = masteryLevel(state.mastery[`kanji:${k.char}`])
          return (
            <button
              key={k.char}
              onClick={() => setSelected(k)}
              className={`group flex aspect-square flex-col items-center justify-center rounded-xl border-2 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${ring[lvl]}`}
            >
              <span className="jp text-2xl font-bold sm:text-3xl">{k.char}</span>
              <span className="mt-0.5 line-clamp-1 px-1 text-[9px] font-medium text-muted-foreground">{k.meaning}</span>
              <span className={`mt-1 h-1 w-6 rounded-full ${dot[lvl]}`} />
            </button>
          )
        })}
      </div>
      {filtered.length === 0 && (
        <p className="py-10 text-center text-sm text-muted-foreground">No kanji match “{query}”.</p>
      )}

      {selected && (
        <div className="animate-pop-in fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setSelected(null)}>
          <div
            className="max-h-[85vh] w-full max-w-md overflow-y-auto rounded-3xl border border-border bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="jp-serif flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#fbf8f3] to-[#f0e8db] text-6xl shadow-inner jp">
                  {selected.char}
                </div>
                <div>
                  <p className="text-xl font-extrabold">{selected.meaning}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{selected.strokes} strokes</p>
                  <p className="jp mt-1 text-sm"><span className="text-muted-foreground">音:</span> {selected.onyomi.join('、') || '—'}</p>
                  <p className="jp text-sm"><span className="text-muted-foreground">訓:</span> {selected.kunyomi.join('、') || '—'}</p>
                </div>
              </div>
              <button onClick={() => setSelected(null)} className="rounded-full p-1.5 hover:bg-accent">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Example words</p>
              {selected.examples.map((ex) => (
                <div key={ex.word} className="flex items-center justify-between rounded-xl border border-border/70 bg-[#fbf9f5] px-4 py-2.5">
                  <div>
                    <span className="jp text-lg font-bold">{ex.word}</span>
                    <span className="jp ml-2 text-sm text-muted-foreground">{ex.reading}</span>
                    <p className="text-xs text-muted-foreground">{ex.meaning}</p>
                  </div>
                  <button onClick={() => speakJa(ex.reading)} className="rounded-lg p-2 hover:bg-accent">
                    <Volume2 className="h-4 w-4 text-primary" />
                  </button>
                </div>
              ))}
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
          </div>
        </div>
      )}
    </div>
  )
}
