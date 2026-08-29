export interface GrammarPoint {
  id: string
  title: string
  structure: string
  explanation: string
  examples: { jp: string; kana: string; en: string }[]
  quiz: { question: string; options: string[]; answer: number; hint: string }[]
}

export const n5Grammar: GrammarPoint[] = [
  {
    id: 'desu',
    title: '〜です / 〜ます (Polite form)',
    structure: 'Noun + です / Verb (ます-stem) + ます',
    explanation: 'です is the polite copula ("is/am/are") attached to nouns and adjectives. ます is the polite ending for verbs in non-past tense. Both are essential for polite everyday speech.',
    examples: [
      { jp: '私は学生です。', kana: 'わたしはがくせいです。', en: 'I am a student.' },
      { jp: '毎朝、七時に起きます。', kana: 'まいあさ、しちじにおきます。', en: 'I wake up at 7 every morning.' },
    ],
    quiz: [
      { question: '私は先生＿＿＿。', options: ['です', 'ます', 'だよ', 'ました'], answer: 0, hint: 'Noun + polite copula' },
      { question: '毎日、本を読み＿＿＿。', options: ['です', 'ます', 'ません', 'でした'], answer: 1, hint: 'Polite non-past verb ending' },
    ],
  },
  {
    id: 'wa',
    title: 'Particle は — Topic marker',
    structure: 'Noun + は',
    explanation: 'は (read "wa") marks the topic of the sentence — what you are talking about. It often translates as "as for…".',
    examples: [
      { jp: '私は日本人です。', kana: 'わたしはにほんじんです。', en: 'I am Japanese.' },
      { jp: '東京は大きいです。', kana: 'とうきょうはおおきいです。', en: 'Tokyo is big.' },
    ],
    quiz: [
      { question: '私＿＿＿学生です。', options: ['は', 'を', 'に', 'で'], answer: 0, hint: 'Marking the topic "I"' },
      { question: 'これ＿＿＿本です。', options: ['が', 'は', 'を', 'へ'], answer: 1, hint: 'Topic: "as for this…"' },
    ],
  },
  {
    id: 'ga',
    title: 'Particle が — Subject marker',
    structure: 'Noun + が',
    explanation: 'が marks the grammatical subject, especially for new information, questions, and with words like 好き (like), わかる (understand), ある/いる (exist).',
    examples: [
      { jp: '雨が降っています。', kana: 'あめがふっています。', en: 'It is raining.' },
      { jp: '私は寿司が好きです。', kana: 'わたしはすしがすきです。', en: 'I like sushi.' },
    ],
    quiz: [
      { question: '猫＿＿＿います。', options: ['が', 'を', 'で', 'へ'], answer: 0, hint: 'Existence uses が' },
      { question: '日本語＿＿＿わかります。', options: ['を', 'が', 'に', 'は'], answer: 1, hint: 'わかる pairs with が' },
    ],
  },
  {
    id: 'wo',
    title: 'Particle を — Object marker',
    structure: 'Noun + を + Verb',
    explanation: 'を (read "o") marks the direct object of a verb — the thing that the action is done to.',
    examples: [
      { jp: 'パンを食べます。', kana: 'パンをたべます。', en: 'I eat bread.' },
      { jp: '水を飲みます。', kana: 'みずをのみます。', en: 'I drink water.' },
    ],
    quiz: [
      { question: '本＿＿＿読みます。', options: ['を', 'が', 'に', 'は'], answer: 0, hint: 'Direct object of "read"' },
      { question: '毎朝、コーヒー＿＿＿飲みます。', options: ['で', 'を', 'へ', 'も'], answer: 1, hint: 'What is drunk? Object particle' },
    ],
  },
  {
    id: 'ni',
    title: 'Particle に — Time & destination',
    structure: 'Time + に / Place + に + movement verb',
    explanation: 'に marks a specific point in time ("at 7 o\'clock", "on Monday") and the destination or target of movement ("to school").',
    examples: [
      { jp: '七時に起きます。', kana: 'しちじにおきます。', en: 'I wake up at 7 o\'clock.' },
      { jp: '学校に行きます。', kana: 'がっこうにいきます。', en: 'I go to school.' },
    ],
    quiz: [
      { question: '日曜日＿＿＿休みます。', options: ['に', 'を', 'が', 'と'], answer: 0, hint: 'Specific day → に' },
      { question: '駅＿＿＿行きます。', options: ['で', 'を', 'に', 'は'], answer: 2, hint: 'Destination of movement' },
    ],
  },
  {
    id: 'de',
    title: 'Particle で — Location of action & means',
    structure: 'Place + で + action verb / Tool + で',
    explanation: 'で marks where an action takes place ("study at the library") and the means or tool used ("go by train", "write with a pen").',
    examples: [
      { jp: '図書館で勉強します。', kana: 'としょかんでべんきょうします。', en: 'I study at the library.' },
      { jp: '電車で行きます。', kana: 'でんしゃでいきます。', en: 'I go by train.' },
    ],
    quiz: [
      { question: 'レストラン＿＿＿食べます。', options: ['で', 'を', 'に', 'へ'], answer: 0, hint: 'Place where the action happens' },
      { question: 'バス＿＿＿会社に行きます。', options: ['を', 'に', 'で', 'が'], answer: 2, hint: 'Means of transport' },
    ],
  },
  {
    id: 'tai',
    title: '〜たい — Want to do',
    structure: 'Verb (ます-stem) + たいです',
    explanation: 'Attach たい to the ます-stem of a verb to say you want to do something. It conjugates like an い-adjective: たくない (don\'t want), たかった (wanted).',
    examples: [
      { jp: '日本に行きたいです。', kana: 'にほんにいきたいです。', en: 'I want to go to Japan.' },
      { jp: '寿司が食べたいです。', kana: 'すしがたべたいです。', en: 'I want to eat sushi.' },
    ],
    quiz: [
      { question: '京都に行き＿＿＿です。', options: ['たい', 'ます', 'ません', 'ました'], answer: 0, hint: '"Want to go"' },
      { question: '水が飲み＿＿＿です。', options: ['ます', 'たい', 'ている', 'ない'], answer: 1, hint: '"Want to drink"' },
    ],
  },
  {
    id: 'te-kudasai',
    title: '〜てください — Please do',
    structure: 'Verb (て-form) + ください',
    explanation: 'The て-form plus ください makes a polite request: "please do ~". Very useful in daily life, e.g. 見てください (please look), 待ってください (please wait).',
    examples: [
      { jp: '聞いてください。', kana: 'きいてください。', en: 'Please listen.' },
      { jp: 'ここに名前を書いてください。', kana: 'ここになまえをかいてください。', en: 'Please write your name here.' },
    ],
    quiz: [
      { question: 'もう一度言っ＿＿＿ください。', options: ['て', 'に', 'を', 'で'], answer: 0, hint: 'て-form + ください' },
      { question: 'ゆっくり話し＿＿＿ください。', options: ['の', 'て', 'が', 'を'], answer: 1, hint: 'Request form' },
    ],
  },
  {
    id: 'mashou',
    title: '〜ましょう / 〜ませんか — Invitations',
    structure: 'Verb (ます-stem) + ましょう / ませんか',
    explanation: 'ましょう means "let\'s ~" or "shall we ~". ませんか is a softer way to invite someone: "won\'t you ~?" / "how about ~?"',
    examples: [
      { jp: '一緒に昼ご飯を食べましょう。', kana: 'いっしょにひるごはんをたべましょう。', en: 'Let\'s eat lunch together.' },
      { jp: '映画を見ませんか。', kana: 'えいがをみませんか。', en: 'How about watching a movie?' },
    ],
    quiz: [
      { question: '一緒に帰り＿＿＿。 (Let\'s go home together)', options: ['ましょう', 'たい', 'ない', 'て'], answer: 0, hint: '"Let\'s"' },
      { question: 'お茶を飲み＿＿＿か。 (Won\'t you have tea?)', options: ['ます', 'ません', 'ました', 'ましょう'], answer: 1, hint: 'Invitation: negative question' },
    ],
  },
  {
    id: 'past',
    title: 'Past tense — 〜ました / 〜でした',
    structure: 'Verb + ました / Noun + でした',
    explanation: 'Replace ます with ました for polite past tense of verbs. For nouns and な-adjectives, です becomes でした. Negatives: ませんでした / ではありませんでした.',
    examples: [
      { jp: '昨日、映画を見ました。', kana: 'きのう、えいがをみました。', en: 'I watched a movie yesterday.' },
      { jp: '学生でした。', kana: 'がくせいでした。', en: 'I was a student.' },
    ],
    quiz: [
      { question: '昨日、本を読み＿＿＿。', options: ['ます', 'ました', 'ません', 'たい'], answer: 1, hint: 'Past tense verb' },
      { question: '十年前、ここは公園＿＿＿。', options: ['です', 'ます', 'でした', 'ました'], answer: 2, hint: 'Past tense of です' },
    ],
  },
  {
    id: 'adjectives',
    title: 'い-adjectives & な-adjectives',
    structure: 'い-adj + です / な-adj + な + Noun',
    explanation: 'い-adjectives end in い and conjugate themselves (高い → 高くない, 高かった). な-adjectives need な before a noun (静かな町) and use です/でした like nouns.',
    examples: [
      { jp: 'この本は高いです。', kana: 'このほんはたかいです。', en: 'This book is expensive.' },
      { jp: '京都は静かな町です。', kana: 'きょうとはしずかなまちです。', en: 'Kyoto is a quiet town.' },
    ],
    quiz: [
      { question: 'この店は高く＿＿＿です。 (not expensive)', options: ['ない', 'い', 'な', 'あります'], answer: 0, hint: 'Negative of い-adjective' },
      { question: '有名＿＿＿人です。 (a famous person)', options: ['い', 'な', 'の', 'く'], answer: 1, hint: 'な-adjective before a noun' },
    ],
  },
  {
    id: 'aru-iru',
    title: 'ある / いる — Existence',
    structure: 'Noun が あります / います',
    explanation: 'あります expresses existence of things and events; います is for people and animals. Location is marked with に: 公園に子供がいます.',
    examples: [
      { jp: '机の上に本があります。', kana: 'つくえのうえにほんがあります。', en: 'There is a book on the desk.' },
      { jp: '公園に犬がいます。', kana: 'こうえんにいぬがいます。', en: 'There is a dog in the park.' },
    ],
    quiz: [
      { question: 'あそこに猫が＿＿＿。', options: ['います', 'あります', 'です', 'します'], answer: 0, hint: 'Cats are animate' },
      { question: 'かばんの中に本が＿＿＿。', options: ['います', 'あります', 'いました', 'ません'], answer: 1, hint: 'Books are inanimate' },
    ],
  },
]
