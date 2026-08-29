import { useProgress, levelFromXp, calcStreak } from '../hooks/useProgress'
import { Flame } from 'lucide-react'
import type { View } from '../App'

const items: { id: View; label: string; jp?: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'hiragana', label: 'Hiragana', jp: 'あ' },
  { id: 'katakana', label: 'Katakana', jp: 'ア' },
  { id: 'kanji', label: 'Kanji', jp: '漢' },
  { id: 'vocab', label: 'Vocabulary' },
  { id: 'grammar', label: 'Grammar' },
  { id: 'jlpt', label: 'JLPT N5' },
  { id: 'quiz', label: 'Quiz' },
  { id: 'practice', label: 'Practice', jp: '書' },
  { id: 'progress', label: 'Progress' },
]

export default function Header({ view, go }: { view: View; go: (v: View) => void }) {
  const { state } = useProgress()
  const { level } = levelFromXp(state.xp)
  const streak = calcStreak(state.activeDays)

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-[#faf7f1]/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 pt-3 sm:px-6">
        <button onClick={() => go('home')} className="flex items-center gap-2.5">
          <span className="jp-serif flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-lg font-bold text-white shadow-sm">
            あ
          </span>
          <span className="hidden flex-col leading-tight sm:flex">
            <span className="text-[15px] font-bold tracking-tight">Japanese Learning Hub</span>
            <span className="jp text-[11px] text-muted-foreground">にほんご ラーニング ハブ</span>
          </span>
        </button>
        <div className="ml-auto flex items-center gap-2">
          <span
            className="flex items-center gap-1 rounded-full bg-orange-100 px-2.5 py-1 text-xs font-semibold text-orange-700"
            title="Daily streak"
          >
            <Flame className="h-3.5 w-3.5" />
            {streak}
          </span>
          <span
            className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary"
            title="Your level"
          >
            Lv. {level}
          </span>
        </div>
      </div>
      <nav className="mx-auto max-w-6xl overflow-x-auto px-4 sm:px-6">
        <div className="flex gap-1 pb-2 pt-2">
          {items.map((it) => (
            <button
              key={it.id}
              onClick={() => go(it.id)}
              className={`whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${
                view === it.id
                  ? 'bg-primary text-white shadow-sm'
                  : 'text-foreground/70 hover:bg-accent hover:text-foreground'
              }`}
            >
              {it.jp && <span className="jp mr-1">{it.jp}</span>}
              {it.label}
            </button>
          ))}
        </div>
      </nav>
    </header>
  )
}
