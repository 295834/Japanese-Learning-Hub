import { lazy, Suspense, useState } from 'react'
import { ProgressProvider } from './hooks/useProgress'
import Header from './components/Header'

// Lazy-loaded: the app only ever renders one section at a time, so there's
// no reason to ship every section (recharts for Progress, the canvas scoring
// logic for Practice, etc.) in the initial bundle. This was flagged by Vite's
// build output as a >500kB single-chunk warning.
const HomeSection = lazy(() => import('./sections/HomeSection'))
const KanaSection = lazy(() => import('./sections/KanaSection'))
const KanjiSection = lazy(() => import('./sections/KanjiSection'))
const VocabSection = lazy(() => import('./sections/VocabSection'))
const GrammarSection = lazy(() => import('./sections/GrammarSection'))
const QuizSection = lazy(() => import('./sections/QuizSection'))
const PracticeSection = lazy(() => import('./sections/PracticeSection'))
const ProgressSection = lazy(() => import('./sections/ProgressSection'))

export type View =
  | 'home'
  | 'hiragana'
  | 'katakana'
  | 'kanji'
  | 'vocab'
  | 'grammar'
  | 'jlpt'
  | 'quiz'
  | 'practice'
  | 'progress'

export interface NavApi {
  go: (view: View) => void
  practiceChar: (char: string) => void
}

function SectionFallback() {
  return (
    <div className="flex min-h-[40vh] items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary/30 border-t-primary" />
    </div>
  )
}

export default function App() {
  const [view, setView] = useState<View>('home')
  const [writingChar, setWritingChar] = useState<string>('あ')

  const nav: NavApi = {
    go: (v) => {
      setView(v)
      window.scrollTo({ top: 0 })
    },
    practiceChar: (char) => {
      setWritingChar(char)
      setView('practice')
      window.scrollTo({ top: 0 })
    },
  }

  return (
    <ProgressProvider>
      <div className="washi min-h-screen">
        <Header view={view} go={nav.go} />
        <main className="mx-auto max-w-6xl px-4 pb-20 pt-6 sm:px-6">
          <Suspense fallback={<SectionFallback />}>
            {view === 'home' && <HomeSection nav={nav} />}
            {(view === 'hiragana' || view === 'katakana') && (
              <KanaSection initial={view} nav={nav} />
            )}
            {view === 'kanji' && <KanjiSection nav={nav} />}
            {view === 'vocab' && <VocabSection />}
            {view === 'grammar' && <GrammarSection nav={nav} />}
            {view === 'jlpt' && <QuizSection preset="jlpt" nav={nav} />}
            {view === 'quiz' && <QuizSection nav={nav} />}
            {view === 'practice' && (
              <PracticeSection char={writingChar} onPickChar={setWritingChar} />
            )}
            {view === 'progress' && <ProgressSection nav={nav} />}
          </Suspense>
        </main>
        <footer className="border-t border-border/60 py-8 text-center text-xs text-muted-foreground">
          <p className="jp text-sm">がんばって！ — Keep going, you're doing great.</p>
          <p className="mt-1">Japanese Learning Hub · JLPT N5 track · progress is saved in this browser</p>
        </footer>
      </div>
    </ProgressProvider>
  )
}
