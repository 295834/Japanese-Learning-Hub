import { useMemo, useState } from 'react'
import { Volume2, Shuffle, RotateCw, Check, X, LayoutGrid, Layers } from 'lucide-react'
import { n5Vocab, categories, type VocabWord } from '../data/vocab'
import { speakJa } from '../lib/speak'
import { useProgress } from '../hooks/useProgress'

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export default function VocabSection() {
  const [mode, setMode] = useState<'flashcards' | 'list'>('flashcards')
  const [cat, setCat] = useState<string>('All')
  const [deck, setDeck] = useState<VocabWord[]>(() => shuffle(n5Vocab))
  const [idx, setIdx] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [known, setKnown] = useState(0)
  const [round, setRound] = useState(1)
  const { recordFlashcard, recordAnswer, addXp } = useProgress()

  const filtered = useMemo(() => (cat === 'All' ? n5Vocab : n5Vocab.filter((w) => w.category === cat)), [cat])

  const startDeck = (words: VocabWord[]) => {
    setDeck(shuffle(words))
    setIdx(0)
    setFlipped(false)
    setKnown(0)
    setRound((r) => r + 1)
  }

  const card = deck[idx]

  const answer = (knew: boolean) => {
    if (!card) return
    recordFlashcard()
    recordAnswer(`vocab:${card.jp}`, knew)
    if (knew) {
      addXp(3)
      setKnown((k) => k + 1)
    }
    if (idx + 1 < deck.length) {
      setIdx(idx + 1)
      setFlipped(false)
    } else {
      setIdx(deck.length) // done state
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">
            Vocabulary <span className="jp text-lg font-medium text-muted-foreground">ごい</span>
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">{n5Vocab.length} core N5 words. Flip the card, rate yourself, build mastery.</p>
        </div>
        <div className="flex gap-1.5">
          <button
            onClick={() => setMode('flashcards')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold ${mode === 'flashcards' ? 'bg-foreground text-background' : 'border border-border bg-white hover:bg-accent'}`}
          >
            <Layers className="h-4 w-4" /> Flashcards
          </button>
          <button
            onClick={() => setMode('list')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold ${mode === 'list' ? 'bg-foreground text-background' : 'border border-border bg-white hover:bg-accent'}`}
          >
            <LayoutGrid className="h-4 w-4" /> List
          </button>
        </div>
      </div>

      {/* Category filter */}
      <div className="flex flex-wrap gap-1.5">
        {['All', ...categories].map((c) => (
          <button
            key={c}
            onClick={() => {
              setCat(c)
              startDeck(c === 'All' ? n5Vocab : n5Vocab.filter((w) => w.category === c))
            }}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
              cat === c ? 'bg-primary text-white' : 'border border-border bg-white hover:bg-accent'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {mode === 'flashcards' && (
        <div className="mx-auto max-w-xl space-y-4">
          {idx < deck.length && card ? (
            <>
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Card {idx + 1} / {deck.length} · round {round}</span>
                <span className="font-semibold text-emerald-600">{known} known</span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${(idx / deck.length) * 100}%` }} />
              </div>

              <div
                className={`flip-card cursor-pointer ${flipped ? 'flipped' : ''}`}
                onClick={() => setFlipped(!flipped)}
              >
                <div className="flip-inner relative h-64">
                  {/* front */}
                  <div className="flip-face absolute inset-0 flex flex-col items-center justify-center rounded-3xl border border-border bg-white shadow-md">
                    <p className="jp text-5xl font-extrabold">{card.jp}</p>
                    {card.jp !== card.kana && <p className="jp mt-2 text-lg text-muted-foreground">{card.kana}</p>}
                    <button
                      onClick={(e) => { e.stopPropagation(); speakJa(card.kana) }}
                      className="mt-4 rounded-full border border-border p-2.5 hover:bg-accent"
                    >
                      <Volume2 className="h-5 w-5 text-primary" />
                    </button>
                    <p className="absolute bottom-4 text-xs text-muted-foreground">Tap to flip</p>
                  </div>
                  {/* back */}
                  <div className="flip-face flip-back absolute inset-0 flex flex-col items-center justify-center rounded-3xl border border-primary/30 bg-gradient-to-br from-[#fff8f6] to-[#fdeeee] shadow-md">
                    <p className="text-2xl font-extrabold text-primary">{card.meaning}</p>
                    <p className="mt-2 text-sm font-medium text-muted-foreground">{card.romaji}</p>
                    <span className="mt-3 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">{card.category}</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => answer(false)}
                  className="flex items-center justify-center gap-2 rounded-xl border-2 border-rose-200 bg-rose-50 py-3 text-sm font-bold text-rose-700 transition hover:bg-rose-100"
                >
                  <X className="h-4 w-4" /> Still learning
                </button>
                <button
                  onClick={() => answer(true)}
                  className="flex items-center justify-center gap-2 rounded-xl border-2 border-emerald-200 bg-emerald-50 py-3 text-sm font-bold text-emerald-700 transition hover:bg-emerald-100"
                >
                  <Check className="h-4 w-4" /> I knew it
                </button>
              </div>
            </>
          ) : (
            <div className="animate-pop-in rounded-3xl border border-border bg-white p-10 text-center shadow-md">
              <p className="jp text-4xl">🎉</p>
              <h2 className="mt-3 text-xl font-extrabold">Deck complete!</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                You knew <b className="text-emerald-600">{known}</b> of {deck.length} cards.
              </p>
              <button
                onClick={() => startDeck(filtered)}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary/90"
              >
                <RotateCw className="h-4 w-4" /> Shuffle & restart
              </button>
            </div>
          )}

          {idx < deck.length && (
            <button
              onClick={() => startDeck(filtered)}
              className="mx-auto flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-muted-foreground hover:bg-accent"
            >
              <Shuffle className="h-3.5 w-3.5" /> Shuffle deck
            </button>
          )}
        </div>
      )}

      {mode === 'list' && (
        <div className="overflow-hidden rounded-2xl border border-border/70 bg-white shadow-sm">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/50 text-left text-xs uppercase tracking-wider text-muted-foreground">
                <th className="px-4 py-3">Japanese</th>
                <th className="px-4 py-3">Reading</th>
                <th className="px-4 py-3">Meaning</th>
                <th className="hidden px-4 py-3 sm:table-cell">Category</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((w) => (
                <tr key={w.jp} className="border-b border-border/50 last:border-0 hover:bg-accent/40">
                  <td className="jp px-4 py-2.5 text-base font-bold">{w.jp}</td>
                  <td className="px-4 py-2.5 text-muted-foreground">{w.romaji}</td>
                  <td className="px-4 py-2.5">{w.meaning}</td>
                  <td className="hidden px-4 py-2.5 sm:table-cell">
                    <span className="rounded-full bg-secondary px-2 py-0.5 text-xs">{w.category}</span>
                  </td>
                  <td className="px-4 py-2.5">
                    <button onClick={() => speakJa(w.kana)} className="rounded-lg p-1.5 hover:bg-accent">
                      <Volume2 className="h-4 w-4 text-primary" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
