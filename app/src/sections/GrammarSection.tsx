import { useState } from 'react'
import { ChevronDown, Volume2, CheckCircle2, XCircle, Brain } from 'lucide-react'
import { n5Grammar, type GrammarPoint } from '../data/grammar'
import { speakJa } from '../lib/speak'
import { useProgress } from '../hooks/useProgress'
import type { NavApi } from '../App'

function MiniQuiz({ point }: { point: GrammarPoint }) {
  const [qIdx, setQIdx] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const [done, setDone] = useState(false)
  const { recordAnswer, addXp } = useProgress()
  const q = point.quiz[qIdx]

  const pick = (i: number) => {
    if (picked !== null) return
    setPicked(i)
    const correct = i === q.answer
    recordAnswer(`grammar:${point.id}`, correct)
    if (correct) addXp(4)
  }

  const next = () => {
    if (qIdx + 1 < point.quiz.length) {
      setQIdx(qIdx + 1)
      setPicked(null)
    } else {
      setDone(true)
    }
  }

  if (done) {
    return (
      <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-center text-sm font-semibold text-emerald-700">
        Mini-quiz complete! よくできました
      </div>
    )
  }

  return (
    <div className="space-y-3 rounded-xl border border-border bg-[#fbf9f5] p-4">
      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        Quick check {qIdx + 1}/{point.quiz.length} — {q.hint}
      </p>
      <p className="jp text-lg font-bold">{q.question}</p>
      <div className="grid grid-cols-2 gap-2">
        {q.options.map((opt, i) => {
          let cls = 'border-border bg-white hover:border-primary/50'
          if (picked !== null) {
            if (i === q.answer) cls = 'border-emerald-400 bg-emerald-50'
            else if (i === picked) cls = 'border-rose-400 bg-rose-50'
            else cls = 'border-border bg-white opacity-50'
          }
          return (
            <button
              key={i}
              onClick={() => pick(i)}
              className={`jp rounded-lg border-2 px-3 py-2.5 text-base font-bold transition ${cls}`}
            >
              {opt}
            </button>
          )
        })}
      </div>
      {picked !== null && (
        <div className="flex items-center justify-between">
          <p className={`flex items-center gap-1.5 text-sm font-semibold ${picked === q.answer ? 'text-emerald-600' : 'text-rose-600'}`}>
            {picked === q.answer ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
            {picked === q.answer ? 'Correct! +4 XP' : `Answer: ${q.options[q.answer]}`}
          </p>
          <button onClick={next} className="rounded-lg bg-foreground px-4 py-1.5 text-xs font-semibold text-background">
            {qIdx + 1 < point.quiz.length ? 'Next' : 'Finish'}
          </button>
        </div>
      )}
    </div>
  )
}

export default function GrammarSection({ nav }: { nav: NavApi }) {
  const [openId, setOpenId] = useState<string | null>(n5Grammar[0].id)

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">
            N5 Grammar <span className="jp text-lg font-medium text-muted-foreground">ぶんぽう</span>
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            12 core patterns with examples and instant quick-check questions.
          </p>
        </div>
        <button
          onClick={() => nav.go('quiz')}
          className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-primary/90"
        >
          <Brain className="h-4 w-4" /> Full grammar quiz
        </button>
      </div>

      <div className="space-y-3">
        {n5Grammar.map((g, gi) => {
          const open = openId === g.id
          return (
            <div key={g.id} className="overflow-hidden rounded-2xl border border-border/70 bg-white shadow-sm">
              <button
                onClick={() => setOpenId(open ? null : g.id)}
                className="flex w-full items-center gap-4 px-5 py-4 text-left hover:bg-accent/40"
              >
                <span className="jp-serif flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-sm font-bold text-primary">
                  {gi + 1}
                </span>
                <div className="flex-1">
                  <p className="font-bold">{g.title}</p>
                  <p className="jp text-xs text-muted-foreground">{g.structure}</p>
                </div>
                <ChevronDown className={`h-5 w-5 text-muted-foreground transition-transform ${open ? 'rotate-180' : ''}`} />
              </button>
              {open && (
                <div className="space-y-4 border-t border-border/60 px-5 py-4">
                  <p className="text-sm leading-relaxed text-foreground/80">{g.explanation}</p>
                  <div className="space-y-2">
                    {g.examples.map((ex) => (
                      <div key={ex.jp} className="flex items-center justify-between gap-3 rounded-xl bg-muted/60 px-4 py-3">
                        <div>
                          <p className="jp text-base font-bold">{ex.jp}</p>
                          <p className="jp text-xs text-muted-foreground">{ex.kana}</p>
                          <p className="mt-0.5 text-sm text-muted-foreground">{ex.en}</p>
                        </div>
                        <button onClick={() => speakJa(ex.jp)} className="shrink-0 rounded-lg p-2 hover:bg-accent">
                          <Volume2 className="h-4 w-4 text-primary" />
                        </button>
                      </div>
                    ))}
                  </div>
                  <MiniQuiz point={g} key={`${g.id}-${openId}`} />
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
