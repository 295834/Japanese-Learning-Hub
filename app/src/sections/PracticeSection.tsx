import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Eraser, CheckCircle2, Volume2, ChevronLeft, ChevronRight, Award } from 'lucide-react'
import { allKana } from '../data/kana'
import { n5Kanji } from '../data/kanji'
import { speakJa } from '../lib/speak'
import { useProgress } from '../hooks/useProgress'

const SIZE = 480 // internal canvas resolution
const GRID = 120 // scoring grid resolution
const TEMPLATE_FONT_PX = SIZE * 0.62
const TEMPLATE_FONT_FAMILY = '"Noto Sans JP", sans-serif'

type Tab = 'hiragana' | 'katakana' | 'kanji'

interface ScoreResult {
  score: number
  recall: number
  precision: number
}

/**
 * Make sure the webfont used to render the scoring template is actually
 * loaded before we draw with it. Without this, a fast click on "Check my
 * writing" right after page load could race the font fetch and silently
 * fall back to the browser's default sans-serif for that one canvas draw,
 * producing a template that doesn't match the character at all.
 */
async function ensureFontLoaded(char: string): Promise<void> {
  if (typeof document === 'undefined' || !('fonts' in document)) return
  try {
    await document.fonts.load(`${TEMPLATE_FONT_PX}px ${TEMPLATE_FONT_FAMILY}`, char)
  } catch {
    // If font loading fails for any reason, fall through and draw with
    // whatever is available rather than blocking the user from scoring.
  }
}

// Template masks only depend on the character (font/size/canvas setup are
// fixed), so they're safe to cache — avoids redoing the canvas render and
// 120x120 grid sampling on every single "Check my writing" click.
const templateCache = new Map<string, boolean[]>()

function templateMask(char: string): boolean[] {
  const cached = templateCache.get(char)
  if (cached) return cached
  const c = document.createElement('canvas')
  c.width = SIZE
  c.height = SIZE
  const ctx = c.getContext('2d')!
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, SIZE, SIZE)
  ctx.fillStyle = '#000'
  ctx.font = `${TEMPLATE_FONT_PX}px ${TEMPLATE_FONT_FAMILY}`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(char, SIZE / 2, SIZE / 2 + SIZE * 0.02)
  const data = ctx.getImageData(0, 0, SIZE, SIZE).data
  const mask = new Array<boolean>(GRID * GRID)
  const cell = SIZE / GRID
  for (let gy = 0; gy < GRID; gy++) {
    for (let gx = 0; gx < GRID; gx++) {
      let ink = 0
      let n = 0
      for (let y = Math.floor(gy * cell); y < (gy + 1) * cell; y += 2) {
        for (let x = Math.floor(gx * cell); x < (gx + 1) * cell; x += 2) {
          n++
          if (data[(y * SIZE + x) * 4] < 128) ink++
        }
      }
      mask[gy * GRID + gx] = ink / n > 0.25
    }
  }
  templateCache.set(char, mask)
  return mask
}

function dilate(mask: boolean[], r: number): boolean[] {
  const out = new Array<boolean>(GRID * GRID)
  for (let y = 0; y < GRID; y++) {
    for (let x = 0; x < GRID; x++) {
      if (mask[y * GRID + x]) {
        for (let dy = -r; dy <= r; dy++) {
          for (let dx = -r; dx <= r; dx++) {
            const nx = x + dx
            const ny = y + dy
            if (nx >= 0 && nx < GRID && ny >= 0 && ny < GRID) out[ny * GRID + nx] = true
          }
        }
      }
    }
  }
  return out
}

function userMask(canvas: HTMLCanvasElement): boolean[] {
  const ctx = canvas.getContext('2d')!
  const data = ctx.getImageData(0, 0, SIZE, SIZE).data
  const mask = new Array<boolean>(GRID * GRID)
  const cell = SIZE / GRID
  for (let gy = 0; gy < GRID; gy++) {
    for (let gx = 0; gx < GRID; gx++) {
      let ink = 0
      let n = 0
      for (let y = Math.floor(gy * cell); y < (gy + 1) * cell; y += 2) {
        for (let x = Math.floor(gx * cell); x < (gx + 1) * cell; x += 2) {
          n++
          if (data[(y * SIZE + x) * 4 + 3] > 60) ink++
        }
      }
      mask[gy * GRID + gx] = ink / n > 0.2
    }
  }
  return mask
}

export default function PracticeSection({
  char,
  onPickChar,
}: {
  char: string
  onPickChar: (c: string) => void
}) {
  const [tab, setTab] = useState<Tab>(() => {
    const kana = allKana.find((k) => k.char === char)
    if (kana) return kana.type
    return 'kanji'
  })
  const [guideOpacity, setGuideOpacity] = useState(0.22)
  const [result, setResult] = useState<ScoreResult | null>(null)
  const [tooLittle, setTooLittle] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const drawing = useRef(false)
  const { recordWriting, addXp, state } = useProgress()

  const charList = useMemo(() => {
    if (tab === 'kanji') return n5Kanji.map((k) => k.char)
    // Include every kana group (basic, dakuten, and yōon combos like きゃ) —
    // yōon characters are reachable via "Write it" from the Kana Chart, so
    // excluding them here left prev/next navigation jumping to the wrong
    // character and the picker grid unable to highlight the current one.
    return allKana.filter((k) => k.type === tab).map((k) => k.char)
  }, [tab])

  const kanjiInfo = n5Kanji.find((k) => k.char === char)
  const kanaInfo = allKana.find((k) => k.char === char)

  const clearCanvas = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    canvas.getContext('2d')!.clearRect(0, 0, SIZE, SIZE)
    setResult(null)
    setTooLittle(false)
  }, [])

  useEffect(() => {
    clearCanvas()
    // Warm the webfont up as soon as a character is opened for practice, so
    // it's already cached by the time the user finishes drawing and taps
    // "Check my writing" (see ensureFontLoaded in checkScore).
    void ensureFontLoaded(char)
  }, [char, clearCanvas])

  const pos = (e: React.PointerEvent) => {
    const canvas = canvasRef.current!
    const rect = canvas.getBoundingClientRect()
    return {
      x: ((e.clientX - rect.left) / rect.width) * SIZE,
      y: ((e.clientY - rect.top) / rect.height) * SIZE,
    }
  }

  const startDraw = (e: React.PointerEvent) => {
    e.preventDefault()
    const canvas = canvasRef.current!
    canvas.setPointerCapture(e.pointerId)
    drawing.current = true
    const ctx = canvas.getContext('2d')!
    const p = pos(e)
    ctx.strokeStyle = '#232347'
    ctx.lineWidth = 26
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.beginPath()
    ctx.moveTo(p.x, p.y)
    ctx.lineTo(p.x + 0.1, p.y + 0.1)
    ctx.stroke()
    setResult(null)
  }

  const moveDraw = (e: React.PointerEvent) => {
    if (!drawing.current) return
    e.preventDefault()
    const ctx = canvasRef.current!.getContext('2d')!
    const p = pos(e)
    ctx.lineTo(p.x, p.y)
    ctx.stroke()
  }

  const endDraw = () => {
    drawing.current = false
  }

  const checkScore = async () => {
    const canvas = canvasRef.current
    if (!canvas) return
    await ensureFontLoaded(char)
    const t = templateMask(char)
    const u = userMask(canvas)
    const tCount = t.filter(Boolean).length
    const uCount = u.filter(Boolean).length
    if (tCount === 0 || uCount < tCount * 0.15) {
      setTooLittle(true)
      setResult(null)
      return
    }
    setTooLittle(false)
    const uDilated = dilate(u, 3)
    const tDilated = dilate(t, 3)
    let covered = 0
    for (let i = 0; i < t.length; i++) if (t[i] && uDilated[i]) covered++
    let inside = 0
    for (let i = 0; i < u.length; i++) if (u[i] && tDilated[i]) inside++
    const recall = covered / tCount
    const precision = inside / uCount
    const f1 = (2 * recall * precision) / Math.max(recall + precision, 1e-6)
    const score = Math.round(f1 * 100)
    const res = { score, recall: Math.round(recall * 100), precision: Math.round(precision * 100) }
    setResult(res)
    recordWriting(char, score)
    addXp(score >= 85 ? 10 : score >= 65 ? 6 : 3)
  }

  const idx = charList.indexOf(char)
  const step = (d: number) => {
    const next = charList[(idx + d + charList.length) % charList.length]
    if (next) onPickChar(next)
  }

  const grade =
    result === null ? null : result.score >= 85 ? { text: 'Excellent! 上手ですね', cls: 'text-emerald-600' }
    : result.score >= 65 ? { text: 'Good! Keep it up いいね', cls: 'text-sky-600' }
    : { text: 'Keep practicing がんばって', cls: 'text-amber-600' }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">
          Writing Practice <span className="jp text-lg font-medium text-muted-foreground">かきれんしゅう</span>
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Trace the character with your mouse or finger, then press <b>Check</b> to get an accuracy score.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        {/* Writing sheet */}
        <div className="space-y-3">
          <div className="relative mx-auto aspect-square w-full max-w-[520px] select-none overflow-hidden rounded-2xl border-2 border-border bg-white shadow-sm">
            <div className="practice-grid absolute inset-0" />
            <div
              className="jp pointer-events-none absolute inset-0 flex items-center justify-center text-[16rem] font-medium text-[#232347]"
              style={{ opacity: guideOpacity }}
            >
              {char}
            </div>
            <canvas
              ref={canvasRef}
              width={SIZE}
              height={SIZE}
              className="absolute inset-0 h-full w-full touch-none cursor-crosshair"
              onPointerDown={startDraw}
              onPointerMove={moveDraw}
              onPointerUp={endDraw}
              onPointerLeave={endDraw}
            />
          </div>

          <div className="mx-auto flex max-w-[520px] flex-wrap items-center gap-2">
            <button
              onClick={checkScore}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-primary/90"
            >
              <CheckCircle2 className="h-4 w-4" /> Check my writing
            </button>
            <button
              onClick={clearCanvas}
              className="flex items-center gap-2 rounded-xl border border-border bg-white px-4 py-2.5 text-sm font-semibold hover:bg-accent"
            >
              <Eraser className="h-4 w-4" /> Clear
            </button>
            <button
              onClick={() => speakJa(char)}
              className="flex items-center gap-2 rounded-xl border border-border bg-white px-4 py-2.5 text-sm font-semibold hover:bg-accent"
            >
              <Volume2 className="h-4 w-4" />
            </button>
            <button onClick={() => step(-1)} className="rounded-xl border border-border bg-white px-3 py-2.5 hover:bg-accent">
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button onClick={() => step(1)} className="rounded-xl border border-border bg-white px-3 py-2.5 hover:bg-accent">
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mx-auto flex max-w-[520px] items-center gap-3 text-xs text-muted-foreground">
            <span>Guide</span>
            <input
              type="range"
              min={0}
              max={60}
              value={guideOpacity * 100}
              onChange={(e) => setGuideOpacity(Number(e.target.value) / 100)}
              className="h-1.5 flex-1 cursor-pointer accent-[#b43a37]"
            />
            <span>{Math.round(guideOpacity * 100)}%</span>
          </div>

          {tooLittle && (
            <p className="mx-auto max-w-[520px] rounded-xl bg-amber-50 px-4 py-2.5 text-center text-sm font-medium text-amber-700">
              Draw more of the character before checking!
            </p>
          )}
          {result && grade && (
            <div className="animate-pop-in mx-auto max-w-[520px] rounded-2xl border border-border bg-white p-4 text-center shadow-sm">
              <p className="flex items-center justify-center gap-2 text-3xl font-extrabold">
                <Award className="h-6 w-6 text-amber-500" /> {result.score}%
              </p>
              <p className={`mt-1 text-sm font-semibold ${grade.cls}`}>{grade.text}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Coverage {result.recall}% · Neatness {result.precision}%
                {state.writingScores[char] !== undefined && ` · Best: ${state.writingScores[char]}%`}
              </p>
            </div>
          )}
        </div>

        {/* Character picker */}
        <div className="space-y-3">
          <div className="flex gap-1.5">
            {(['hiragana', 'katakana', 'kanji'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`flex-1 rounded-lg px-2 py-1.5 text-xs font-semibold capitalize transition ${
                  tab === t ? 'bg-foreground text-background' : 'border border-border bg-white hover:bg-accent'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
          <div className="grid max-h-[430px] grid-cols-6 gap-1.5 overflow-y-auto rounded-xl border border-border/70 bg-white/60 p-2 lg:grid-cols-5">
            {charList.map((c) => {
              const best = state.writingScores[c]
              return (
                <button
                  key={c}
                  onClick={() => onPickChar(c)}
                  className={`jp relative flex aspect-square items-center justify-center rounded-lg border text-lg font-bold transition hover:scale-105 ${
                    c === char ? 'border-primary bg-primary/10 text-primary' : 'border-border/70 bg-white hover:border-primary/40'
                  }`}
                >
                  {c}
                  {best !== undefined && (
                    <span
                      className={`absolute bottom-0.5 right-0.5 h-1.5 w-1.5 rounded-full ${
                        best >= 85 ? 'bg-emerald-500' : best >= 65 ? 'bg-sky-400' : 'bg-amber-400'
                      }`}
                      title={`Best score ${best}%`}
                    />
                  )}
                </button>
              )
            })}
          </div>
          {(kanjiInfo || kanaInfo) && (
            <div className="rounded-xl border border-border/70 bg-white p-4 text-sm shadow-sm">
              {kanjiInfo && (
                <>
                  <p className="font-bold">{kanjiInfo.meaning} · {kanjiInfo.strokes} strokes</p>
                  {kanjiInfo.onyomi.length > 0 && <p className="mt-1 text-muted-foreground">On: <span className="jp">{kanjiInfo.onyomi.join('、')}</span></p>}
                  {kanjiInfo.kunyomi.length > 0 && <p className="text-muted-foreground">Kun: <span className="jp">{kanjiInfo.kunyomi.join('、')}</span></p>}
                </>
              )}
              {kanaInfo && <p className="font-bold">{kanaInfo.romaji} · {kanaInfo.type}</p>}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
