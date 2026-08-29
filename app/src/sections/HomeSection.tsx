import { BookOpen, Languages, PenLine, Brain, GraduationCap, Flame, Sparkles, ArrowRight, Volume2 } from 'lucide-react'
import { useProgress, levelFromXp, calcStreak } from '../hooks/useProgress'
import { n5Vocab } from '../data/vocab'
import { n5Kanji } from '../data/kanji'
import { allKana } from '../data/kana'
import { speakJa } from '../lib/speak'
import type { NavApi } from '../App'

function dayOfYear() {
  const now = new Date()
  return Math.floor((now.getTime() - new Date(now.getFullYear(), 0, 0).getTime()) / 86400000)
}

export default function HomeSection({ nav }: { nav: NavApi }) {
  const { state } = useProgress()
  const { level, into, span } = levelFromXp(state.xp)
  const streak = calcStreak(state.activeDays)
  const word = n5Vocab[dayOfYear() % n5Vocab.length]

  const cards = [
    { icon: Languages, title: 'Kana Charts', jp: 'ひらがな・カタカナ', desc: 'Interactive Hiragana & Katakana charts with audio pronunciation.', go: () => nav.go('hiragana'), color: 'bg-rose-100 text-rose-700' },
    { icon: PenLine, title: 'Writing Practice', jp: 'かきれんしゅう', desc: 'Trace characters on a real writing sheet and get an accuracy score.', go: () => nav.go('practice'), color: 'bg-indigo-100 text-indigo-700' },
    { icon: BookOpen, title: 'Kanji & Vocabulary', jp: 'かんじ・ごい', desc: `${n5Kanji.length} essential N5 kanji and ${n5Vocab.length}+ core words as flashcards.`, go: () => nav.go('kanji'), color: 'bg-amber-100 text-amber-700' },
    { icon: Brain, title: 'Quizzes', jp: 'クイズ', desc: 'Adaptive quizzes that track your mastery of every character.', go: () => nav.go('quiz'), color: 'bg-emerald-100 text-emerald-700' },
    { icon: GraduationCap, title: 'JLPT N5 Mock', jp: '模擬試験', desc: 'A 20-question mock test mixing kana, kanji, vocabulary and grammar.', go: () => nav.go('jlpt'), color: 'bg-violet-100 text-violet-700' },
  ]

  return (
    <div className="space-y-10">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-border/70 bg-gradient-to-br from-[#fffdfb] to-[#f6efe6] p-8 shadow-sm sm:p-12">
        <div className="jp-serif pointer-events-none absolute -right-6 top-1/2 hidden -translate-y-1/2 select-none text-[13rem] font-bold leading-none text-primary/[0.06] lg:block">
          日本語
        </div>
        <div className="relative max-w-2xl">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
            <Sparkles className="h-3.5 w-3.5" /> JLPT N5 Learning Track
          </div>
          <h1 className="text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
            Learn Japanese,
            <br />
            <span className="jp-serif bg-gradient-to-r from-primary to-indigo-700 bg-clip-text text-transparent">
              一文字ずつ
            </span>{' '}
            one character at a time.
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground">
            Master all {allKana.filter((k) => k.type === 'hiragana').length} hiragana and{' '}
            {allKana.filter((k) => k.type === 'katakana').length} katakana, {n5Kanji.length} kanji,{' '}
            {n5Vocab.length} words and 12 grammar points — with interactive writing sheets, audio,
            flashcards and quizzes that remember what you know.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              onClick={() => nav.go('hiragana')}
              className="flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-primary/90"
            >
              Start with Hiragana <ArrowRight className="h-4 w-4" />
            </button>
            <button
              onClick={() => nav.go('practice')}
              className="flex items-center gap-2 rounded-xl border border-border bg-white px-5 py-3 text-sm font-semibold shadow-sm transition hover:bg-accent"
            >
              <PenLine className="h-4 w-4 text-indigo-600" /> Try writing practice
            </button>
          </div>
        </div>
      </section>

      {/* Stats strip */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-border/70 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
            <Flame className="h-4 w-4 text-orange-500" /> Day streak
          </div>
          <p className="mt-1 text-2xl font-extrabold">{streak}</p>
        </div>
        <div className="rounded-2xl border border-border/70 bg-white p-4 shadow-sm">
          <div className="text-xs font-medium text-muted-foreground">Level</div>
          <p className="mt-1 text-2xl font-extrabold">{level}</p>
          <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${(into / span) * 100}%` }} />
          </div>
        </div>
        <div className="rounded-2xl border border-border/70 bg-white p-4 shadow-sm">
          <div className="text-xs font-medium text-muted-foreground">Total XP</div>
          <p className="mt-1 text-2xl font-extrabold">{state.xp}</p>
        </div>
        <div className="rounded-2xl border border-border/70 bg-white p-4 shadow-sm">
          <div className="text-xs font-medium text-muted-foreground">Characters studied</div>
          <p className="mt-1 text-2xl font-extrabold">{Object.keys(state.mastery).length}</p>
        </div>
      </section>

      {/* Word of the day */}
      <section className="flex flex-col items-start gap-4 rounded-2xl border border-border/70 bg-white p-6 shadow-sm sm:flex-row sm:items-center">
        <div className="jp-serif animate-float-slow flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-rose-800 text-3xl text-white shadow-md jp">
          {word.jp.length > 3 ? word.kana.slice(0, 2) : word.jp}
        </div>
        <div className="flex-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">Word of the day</p>
          <p className="mt-1 text-xl font-bold jp">
            {word.jp} <span className="ml-1 text-base font-medium text-muted-foreground">{word.kana !== word.jp ? word.kana : ''}</span>
          </p>
          <p className="text-sm text-muted-foreground">
            {word.romaji} — {word.meaning}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => speakJa(word.kana)}
            className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-sm font-medium hover:bg-accent"
          >
            <Volume2 className="h-4 w-4" /> Listen
          </button>
          <button
            onClick={() => nav.go('vocab')}
            className="rounded-lg bg-secondary px-3 py-2 text-sm font-medium hover:bg-accent"
          >
            More words
          </button>
        </div>
      </section>

      {/* Feature cards */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => (
          <button
            key={c.title}
            onClick={c.go}
            className="group rounded-2xl border border-border/70 bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className={`inline-flex rounded-xl p-2.5 ${c.color}`}>
              <c.icon className="h-5 w-5" />
            </div>
            <h3 className="mt-3 font-bold">
              {c.title} <span className="jp ml-1 text-xs font-medium text-muted-foreground">{c.jp}</span>
            </h3>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{c.desc}</p>
            <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-primary opacity-0 transition group-hover:opacity-100">
              Open <ArrowRight className="h-3 w-3" />
            </span>
          </button>
        ))}
      </section>
    </div>
  )
}
