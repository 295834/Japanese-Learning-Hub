import { useMemo, useState } from 'react'
import { Volume2, CheckCircle2, XCircle, RotateCw, Trophy, GraduationCap } from 'lucide-react'
import { allKana } from '../data/kana'
import { n5Kanji } from '../data/kanji'
import { n5Vocab } from '../data/vocab'
import { n5Grammar } from '../data/grammar'
import { speakJa } from '../lib/speak'
import { useProgress } from '../hooks/useProgress'
import type { NavApi } from '../App'

type Category = 'hiragana' | 'katakana' | 'kanji' | 'vocab' | 'grammar' | 'mixed'

interface Question {
  key: string
  promptJp: string
  promptLabel: string
  speakText?: string
  options: string[]
  answer: number
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function pickDistractors<T>(pool: T[], item: T, n: number, eq: (a: T, b: T) => boolean): T[] {
  const others = shuffle(pool.filter((p) => !eq(p, item)))
  return others.slice(0, n)
}

function makeOptions(correct: string, wrongs: string[]): { options: string[]; answer: number } {
  const opts = shuffle([correct, ...wrongs])
  return { options: opts, answer: opts.indexOf(correct) }
}

function kanaQuestions(type: 'hiragana' | 'katakana', count: number): Question[] {
  const pool = allKana.filter((k) => k.type === type && k.group === 'basic')
  const picked = shuffle(pool).slice(0, count)
  return picked.map((k) => {
    const forward = Math.random() < 0.6
    if (forward) {
      const wrongs = pickDistractors(pool, k, 3, (a, b) => a.romaji === b.romaji).map((x) => x.romaji)
      const { options, answer } = makeOptions(k.romaji, wrongs)
      return { key: `kana:${k.char}`, promptJp: k.char, promptLabel: 'What is the romaji for this character?', speakText: k.char, options, answer }
    }
    const wrongs = pickDistractors(pool, k, 3, (a, b) => a.char === b.char).map((x) => x.char)
    const { options, answer } = makeOptions(k.char, wrongs)
    return { key: `kana:${k.char}`, promptJp: k.romaji, promptLabel: `Which ${type} is "${k.romaji}"?`, options, answer }
  })
}

function kanjiQuestions(count: number): Question[] {
  const picked = shuffle(n5Kanji).slice(0, count)
  return picked.map((k) => {
    const forward = Math.random() < 0.7
    if (forward) {
      const wrongs = pickDistractors(n5Kanji, k, 3, (a, b) => a.meaning === b.meaning).map((x) => x.meaning)
      const { options, answer } = makeOptions(k.meaning, wrongs)
      return { key: `kanji:${k.char}`, promptJp: k.char, promptLabel: 'What does this kanji mean?', options, answer }
    }
    const wrongs = pickDistractors(n5Kanji, k, 3, (a, b) => a.char === b.char).map((x) => x.char)
    const { options, answer } = makeOptions(k.char, wrongs)
    return { key: `kanji:${k.char}`, promptJp: k.meaning, promptLabel: `Which kanji means "${k.meaning}"?`, options, answer }
  })
}

function vocabQuestions(count: number): Question[] {
  const picked = shuffle(n5Vocab).slice(0, count)
  return picked.map((w) => {
    const forward = Math.random() < 0.6
    if (forward) {
      const wrongs = pickDistractors(n5Vocab, w, 3, (a, b) => a.meaning === b.meaning).map((x) => x.meaning)
      const { options, answer } = makeOptions(w.meaning, wrongs)
      return { key: `vocab:${w.jp}`, promptJp: w.jp, promptLabel: 'What does this word mean?', speakText: w.kana, options, answer }
    }
    const wrongs = pickDistractors(n5Vocab, w, 3, (a, b) => a.jp === b.jp).map((x) => x.jp)
    const { options, answer } = makeOptions(w.jp, wrongs)
    return { key: `vocab:${w.jp}`, promptJp: w.meaning, promptLabel: `Which word means "${w.meaning}"?`, options, answer }
  })
}

function grammarQuestions(count: number): Question[] {
  const all = n5Grammar.flatMap((g) => g.quiz.map((q) => ({ g, q })))
  return shuffle(all).slice(0, count).map(({ g, q }) => ({
    key: `grammar:${g.id}`,
    promptJp: q.question,
    promptLabel: `${g.title} — ${q.hint}`,
    options: q.options,
    answer: q.answer,
  }))
}

function generate(cat: Category, count: number): Question[] {
  switch (cat) {
    case 'hiragana': return kanaQuestions('hiragana', count)
    case 'katakana': return kanaQuestions('katakana', count)
    case 'kanji': return kanjiQuestions(count)
    case 'vocab': return vocabQuestions(count)
    case 'grammar': return grammarQuestions(Math.min(count, 20))
    case 'mixed': {
      const per = Math.ceil(count / 5)
      return shuffle([
        ...kanaQuestions('hiragana', per),
        ...kanaQuestions('katakana', per),
        ...kanjiQuestions(per),
        ...vocabQuestions(per),
        ...grammarQuestions(per),
      ]).slice(0, count)
    }
  }
}

const catLabels: { id: Category; label: string; jp: string; desc: string }[] = [
  { id: 'hiragana', label: 'Hiragana', jp: 'あ', desc: 'Romaji recognition both ways' },
  { id: 'katakana', label: 'Katakana', jp: 'ア', desc: 'Romaji recognition both ways' },
  { id: 'kanji', label: 'Kanji', jp: '漢', desc: 'Meanings of N5 kanji' },
  { id: 'vocab', label: 'Vocabulary', jp: '語', desc: 'Core N5 word meanings' },
  { id: 'grammar', label: 'Grammar', jp: '文', desc: 'Particles & patterns' },
  { id: 'mixed', label: 'Mixed', jp: '全', desc: 'A bit of everything' },
]

export default function QuizSection({ preset, nav }: { preset?: 'jlpt'; nav: NavApi }) {
  const [cat, setCat] = useState<Category>(preset ? 'mixed' : 'hiragana')
  const [count, setCount] = useState(preset ? 20 : 10)
  const [phase, setPhase] = useState<'setup' | 'run' | 'done'>('setup')
  const [questions, setQuestions] = useState<Question[]>([])
  const [qIdx, setQIdx] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const [correct, setCorrect] = useState(0)
  const { recordAnswer, recordSession, addXp } = useProgress()

  const jlpt = preset === 'jlpt'

  const start = () => {
    setQuestions(generate(cat, count))
    setQIdx(0)
    setCorrect(0)
    setPicked(null)
    setPhase('run')
  }

  const q = questions[qIdx]

  const pick = (i: number) => {
    if (picked !== null || !q) return
    setPicked(i)
    const ok = i === q.answer
    recordAnswer(q.key, ok)
    if (ok) {
      setCorrect((c) => c + 1)
      addXp(5)
    }
  }

  const next = () => {
    if (qIdx + 1 < questions.length) {
      setQIdx(qIdx + 1)
      setPicked(null)
    } else {
      const total = questions.length
      const score = correct
      recordSession(jlpt ? 'JLPT N5 Mock' : catLabels.find((c) => c.id === cat)!.label, score, total)
      if (score === total) addXp(20)
      setPhase('done')
    }
  }

  const bigPrompt = useMemo(() => q && q.promptJp.length <= 3, [q])

  // ---------- SETUP ----------
  if (phase === 'setup') {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">
            {jlpt ? (
              <>JLPT N5 Mock Test <span className="jp text-lg font-medium text-muted-foreground">もぎしけん</span></>
            ) : (
              <>Quiz <span className="jp text-lg font-medium text-muted-foreground">クイズ</span></>
            )}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {jlpt
              ? 'A 20-question mixed test across kana, kanji, vocabulary and grammar — just like the real N5 sections.'
              : 'Pick a category and length. Every answer updates your mastery map.'}
          </p>
        </div>

        {!jlpt && (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {catLabels.map((c) => (
              <button
                key={c.id}
                onClick={() => setCat(c.id)}
                className={`rounded-2xl border-2 p-4 text-left transition ${
                  cat === c.id ? 'border-primary bg-primary/5 shadow-sm' : 'border-border bg-white hover:border-primary/40'
                }`}
              >
                <span className={`jp-serif inline-flex h-9 w-9 items-center justify-center rounded-lg text-lg font-bold ${cat === c.id ? 'bg-primary text-white' : 'bg-muted'}`}>
                  {c.jp}
                </span>
                <p className="mt-2 font-bold">{c.label}</p>
                <p className="text-xs text-muted-foreground">{c.desc}</p>
              </button>
            ))}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-border/70 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2 text-sm font-medium">
            Questions:
            {(jlpt ? [20] : [10, 15, 20]).map((n) => (
              <button
                key={n}
                onClick={() => setCount(n)}
                className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${count === n ? 'bg-foreground text-background' : 'border border-border hover:bg-accent'}`}
              >
                {n}
              </button>
            ))}
          </div>
          <button
            onClick={start}
            className="ml-auto flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-bold text-white shadow-md hover:bg-primary/90"
          >
            {jlpt ? <GraduationCap className="h-4 w-4" /> : null}
            Start {jlpt ? 'mock test' : 'quiz'}
          </button>
        </div>
      </div>
    )
  }

  // ---------- DONE ----------
  if (phase === 'done') {
    const pct = Math.round((correct / questions.length) * 100)
    const verdict =
      pct >= 90 ? { text: 'Sugoi! Outstanding すごい！', cls: 'text-emerald-600' }
      : pct >= 70 ? { text: 'Great job! よくできました', cls: 'text-sky-600' }
      : pct >= 50 ? { text: 'Good effort — review and retry', cls: 'text-amber-600' }
      : { text: 'Keep practicing! がんばって', cls: 'text-rose-600' }
    return (
      <div className="mx-auto max-w-lg space-y-6 pt-8 text-center">
        <div className="animate-pop-in rounded-3xl border border-border bg-white p-8 shadow-md">
          <Trophy className={`mx-auto h-12 w-12 ${pct >= 70 ? 'text-amber-500' : 'text-muted-foreground'}`} />
          <p className="mt-4 text-5xl font-extrabold">{correct}<span className="text-2xl text-muted-foreground">/{questions.length}</span></p>
          <p className={`mt-2 font-bold ${verdict.cls}`}>{verdict.text}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {pct}% · +{correct * 5}{correct === questions.length ? ' +20 perfect bonus' : ''} XP earned
          </p>
          <div className="mt-6 grid grid-cols-2 gap-3">
            <button onClick={() => setPhase('setup')} className="rounded-xl border border-border px-4 py-2.5 text-sm font-semibold hover:bg-accent">
              Change quiz
            </button>
            <button
              onClick={start}
              className="flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary/90"
            >
              <RotateCw className="h-4 w-4" /> Retry
            </button>
          </div>
          <button onClick={() => nav.go('progress')} className="mt-3 text-xs font-semibold text-primary hover:underline">
            View your progress →
          </button>
        </div>
      </div>
    )
  }

  // ---------- RUN ----------
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center justify-between text-sm">
        <span className="font-semibold text-muted-foreground">
          {jlpt ? 'JLPT N5 Mock' : catLabels.find((c) => c.id === cat)!.label} · {qIdx + 1}/{questions.length}
        </span>
        <span className="font-semibold text-emerald-600">{correct} correct</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-muted">
        <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${((qIdx + 1) / questions.length) * 100}%` }} />
      </div>

      <div key={qIdx} className="animate-pop-in rounded-3xl border border-border bg-white p-8 text-center shadow-md">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{q.promptLabel}</p>
        <div className={`jp mt-4 font-extrabold ${bigPrompt ? 'text-7xl' : 'text-3xl'}`}>{q.promptJp}</div>
        {q.speakText && (
          <button
            onClick={() => speakJa(q.speakText!)}
            className="mt-4 rounded-full border border-border p-2.5 hover:bg-accent"
            title="Listen"
          >
            <Volume2 className="h-5 w-5 text-primary" />
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3">
        {q.options.map((opt, i) => {
          let cls = 'border-border bg-white hover:border-primary/60 hover:shadow-sm'
          if (picked !== null) {
            if (i === q.answer) cls = 'border-emerald-400 bg-emerald-50'
            else if (i === picked) cls = 'border-rose-400 bg-rose-50'
            else cls = 'border-border bg-white opacity-40'
          }
          return (
            <button
              key={i}
              onClick={() => pick(i)}
              className={`jp rounded-2xl border-2 px-4 py-4 text-lg font-bold transition ${cls}`}
            >
              {opt}
            </button>
          )
        })}
      </div>

      {picked !== null && (
        <div className="animate-pop-in flex items-center justify-between rounded-2xl border border-border bg-white px-5 py-4 shadow-sm">
          <p className={`flex items-center gap-2 font-semibold ${picked === q.answer ? 'text-emerald-600' : 'text-rose-600'}`}>
            {picked === q.answer ? <CheckCircle2 className="h-5 w-5" /> : <XCircle className="h-5 w-5" />}
            {picked === q.answer ? 'Correct! +5 XP' : `Correct answer: ${q.options[q.answer]}`}
          </p>
          <button
            onClick={next}
            className="rounded-xl bg-foreground px-6 py-2.5 text-sm font-bold text-background hover:opacity-90"
          >
            {qIdx + 1 < questions.length ? 'Next →' : 'See results'}
          </button>
        </div>
      )}
    </div>
  )
}
