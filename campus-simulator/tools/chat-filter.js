// Match whole words so campus names and words like "class" stay safe.
const terms = [
  'fuck',
  'fucks',
  'fucked',
  'fucker',
  'fuckers',
  'fucking',
  'fuckin',
  'fuckoff',
  'fuckyou',
  'motherfucker',
  'motherfucking',
  'fck',
  'wtf',
  'stfu',
  'bitch',
  'bitches',
  'bitching',
  'bitchy',
  'shit',
  'shits',
  'shitty',
  'bullshit',
  'shithead',
  'ass',
  'asshole',
  'assholes',
  'dumbass',
  'jackass',
  'bastard',
  'bastards',
  'dickhead',
  'dick',
  'cunt',
  'pussy',
  'slut',
  'whore',
  'twat',
  'prick',
  'scumbag',
  'douchebag',
  'nigger',
  'nigga',
  'niggers',
  'niggas',
  'faggot',
  'faggots',
  'retard',
  'retarded',
  'kys',
  'kill yourself',
  'go die',
  'i will kill you',
  'you are an idiot',
  'you are stupid',
]
const variants = { a: '[a4@]', e: '[e3]', i: '[i1!|]', o: '[o0]', s: '[s5$]', t: '[t7]', u: '[uv]' }
const patterns = terms.map((term) =>
  term
    .replaceAll(' ', '')
    .match(/(.)\1*/g)
    .map((run) => (variants[run[0]] || run[0]) + '{' + run.length + ',}')
    .join('[^a-z0-9]*'),
)
const blocked = new RegExp('(?:^|[^a-z0-9])(?:' + patterns.join('|') + ')(?![a-z0-9])')

export function violatesChatRule(text) {
  return blocked.test(text.normalize('NFKD').toLowerCase().replace(/\p{M}/gu, ''))
}
