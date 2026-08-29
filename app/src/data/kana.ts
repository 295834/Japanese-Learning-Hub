export interface Kana {
  char: string
  romaji: string
  type: 'hiragana' | 'katakana'
  row: string // vowel/k/s/t/n/h/m/y/r/w
  group: 'basic' | 'dakuten' | 'yoon'
}

interface RowDef {
  row: string
  hira: [string, string][] // [char, romaji]
  kata: [string, string][]
}

const basicRows: RowDef[] = [
  { row: 'vowels', hira: [['あ','a'],['い','i'],['う','u'],['え','e'],['お','o']], kata: [['ア','a'],['イ','i'],['ウ','u'],['エ','e'],['オ','o']] },
  { row: 'k', hira: [['か','ka'],['き','ki'],['く','ku'],['け','ke'],['こ','ko']], kata: [['カ','ka'],['キ','ki'],['ク','ku'],['ケ','ke'],['コ','ko']] },
  { row: 's', hira: [['さ','sa'],['し','shi'],['す','su'],['せ','se'],['そ','so']], kata: [['サ','sa'],['シ','shi'],['ス','su'],['セ','se'],['ソ','so']] },
  { row: 't', hira: [['た','ta'],['ち','chi'],['つ','tsu'],['て','te'],['と','to']], kata: [['タ','ta'],['チ','chi'],['ツ','tsu'],['テ','te'],['ト','to']] },
  { row: 'n', hira: [['な','na'],['に','ni'],['ぬ','nu'],['ね','ne'],['の','no']], kata: [['ナ','na'],['ニ','ni'],['ヌ','nu'],['ネ','ne'],['ノ','no']] },
  { row: 'h', hira: [['は','ha'],['ひ','hi'],['ふ','fu'],['へ','he'],['ほ','ho']], kata: [['ハ','ha'],['ヒ','hi'],['フ','fu'],['ヘ','he'],['ホ','ho']] },
  { row: 'm', hira: [['ま','ma'],['み','mi'],['む','mu'],['め','me'],['も','mo']], kata: [['マ','ma'],['ミ','mi'],['ム','mu'],['メ','me'],['モ','mo']] },
  { row: 'y', hira: [['や','ya'],['',''],['ゆ','yu'],['',''],['よ','yo']], kata: [['ヤ','ya'],['',''],['ユ','yu'],['',''],['ヨ','yo']] },
  { row: 'r', hira: [['ら','ra'],['り','ri'],['る','ru'],['れ','re'],['ろ','ro']], kata: [['ラ','ra'],['リ','ri'],['ル','ru'],['レ','re'],['ロ','ro']] },
  { row: 'w', hira: [['わ','wa'],['',''],['',''],['',''],['を','wo']], kata: [['ワ','wa'],['',''],['',''],['',''],['ヲ','wo']] },
  { row: 'n-final', hira: [['ん','n'],['',''],['',''],['',''],['','']], kata: [['ン','n'],['',''],['',''],['',''],['','']] },
]

const dakutenRows: RowDef[] = [
  { row: 'g', hira: [['が','ga'],['ぎ','gi'],['ぐ','gu'],['げ','ge'],['ご','go']], kata: [['ガ','ga'],['ギ','gi'],['グ','gu'],['ゲ','ge'],['ゴ','go']] },
  { row: 'z', hira: [['ざ','za'],['じ','ji'],['ず','zu'],['ぜ','ze'],['ぞ','zo']], kata: [['ザ','za'],['ジ','ji'],['ズ','zu'],['ゼ','ze'],['ゾ','zo']] },
  { row: 'd', hira: [['だ','da'],['ぢ','ji'],['づ','zu'],['で','de'],['ど','do']], kata: [['ダ','da'],['ヂ','ji'],['ヅ','zu'],['デ','de'],['ド','do']] },
  { row: 'b', hira: [['ば','ba'],['び','bi'],['ぶ','bu'],['べ','be'],['ぼ','bo']], kata: [['バ','ba'],['ビ','bi'],['ブ','bu'],['ベ','be'],['ボ','bo']] },
  { row: 'p', hira: [['ぱ','pa'],['ぴ','pi'],['ぷ','pu'],['ぺ','pe'],['ぽ','po']], kata: [['パ','pa'],['ピ','pi'],['プ','pu'],['ペ','pe'],['ポ','po']] },
]

const yoonHira: [string, string][] = [
  ['きゃ','kya'],['きゅ','kyu'],['きょ','kyo'],
  ['しゃ','sha'],['しゅ','shu'],['しょ','sho'],
  ['ちゃ','cha'],['ちゅ','chu'],['ちょ','cho'],
  ['にゃ','nya'],['にゅ','nyu'],['にょ','nyo'],
  ['ひゃ','hya'],['ひゅ','hyu'],['ひょ','hyo'],
  ['みゃ','mya'],['みゅ','myu'],['みょ','myo'],
  ['りゃ','rya'],['りゅ','ryu'],['りょ','ryo'],
  ['ぎゃ','gya'],['ぎゅ','gyu'],['ぎょ','gyo'],
  ['じゃ','ja'],['じゅ','ju'],['じょ','jo'],
  ['びゃ','bya'],['びゅ','byu'],['びょ','byo'],
  ['ぴゃ','pya'],['ぴゅ','pyu'],['ぴょ','pyo'],
]

const yoonKata: [string, string][] = [
  ['キャ','kya'],['キュ','kyu'],['キョ','kyo'],
  ['シャ','sha'],['シュ','shu'],['ショ','sho'],
  ['チャ','cha'],['チュ','chu'],['チョ','cho'],
  ['ニャ','nya'],['ニュ','nyu'],['ニョ','nyo'],
  ['ヒャ','hya'],['ヒュ','hyu'],['ヒョ','hyo'],
  ['ミャ','mya'],['ミュ','myu'],['ミョ','myo'],
  ['リャ','rya'],['リュ','ryu'],['リョ','ryo'],
  ['ギャ','gya'],['ギュ','gyu'],['ギョ','gyo'],
  ['ジャ','ja'],['ジュ','ju'],['ジョ','jo'],
  ['ビャ','bya'],['ビュ','byu'],['ビョ','byo'],
  ['ピャ','pya'],['ピュ','pyu'],['ピョ','pyo'],
]

function rowsToKana(rows: RowDef[], group: Kana['group']): Kana[] {
  const out: Kana[] = []
  for (const r of rows) {
    r.hira.forEach(([char, romaji]) => {
      if (char) out.push({ char, romaji, type: 'hiragana', row: r.row, group })
    })
    r.kata.forEach(([char, romaji]) => {
      if (char) out.push({ char, romaji, type: 'katakana', row: r.row, group })
    })
  }
  return out
}

export const allKana: Kana[] = [
  ...rowsToKana(basicRows, 'basic'),
  ...rowsToKana(dakutenRows, 'dakuten'),
  ...yoonHira.map(([char, romaji]): Kana => ({ char, romaji, type: 'hiragana', row: 'yoon', group: 'yoon' })),
  ...yoonKata.map(([char, romaji]): Kana => ({ char, romaji, type: 'katakana', row: 'yoon', group: 'yoon' })),
]

export const kanaGrid = {
  basic: basicRows,
  dakuten: dakutenRows,
}

export const yoonPairs = { hira: yoonHira, kata: yoonKata }

export function kanaByChar(char: string): Kana | undefined {
  return allKana.find((k) => k.char === char)
}
