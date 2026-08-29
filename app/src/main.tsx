import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

// Self-hosted fonts (replaces the old Google Fonts CDN <link> tags in index.html).
// Each file declares per-glyph-range @font-face rules, so the browser still
// only ever downloads the small subset of characters actually rendered —
// same lazy-loading behavior as Google Fonts, just same-origin. We only pull
// the "latin" and "japanese" subsets (not cyrillic/greek/vietnamese/latin-ext)
// since that's all this app ever renders: Noto Sans JP and Shippori Mincho
// both need "latin" too because the .jp/.jp-serif classes are also used on
// romaji and English text (e.g. quiz answer options, grammar numbering).
import '@fontsource/inter/latin-400.css'
import '@fontsource/inter/latin-500.css'
import '@fontsource/inter/latin-600.css'
import '@fontsource/inter/latin-700.css'
import '@fontsource/inter/latin-800.css'
import '@fontsource/noto-sans-jp/latin-400.css'
import '@fontsource/noto-sans-jp/latin-500.css'
import '@fontsource/noto-sans-jp/latin-700.css'
import '@fontsource/noto-sans-jp/latin-900.css'
import '@fontsource/noto-sans-jp/japanese-400.css'
import '@fontsource/noto-sans-jp/japanese-500.css'
import '@fontsource/noto-sans-jp/japanese-700.css'
import '@fontsource/noto-sans-jp/japanese-900.css'
import '@fontsource/shippori-mincho/latin-600.css'
import '@fontsource/shippori-mincho/latin-800.css'
import '@fontsource/shippori-mincho/japanese-600.css'
import '@fontsource/shippori-mincho/japanese-800.css'

import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)