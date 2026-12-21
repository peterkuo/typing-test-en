// Optional reproducibility check. Normal builds use the checked-in js/words.js.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

const revision = 'b7585f32cee8e140001054ad5b0bbf373245c360';
const hashes = {
  lower: 'd1944c47c23fedeca703bc73a91738e7c101bef56d7179e1534eeff0e42e58fb',
  mixed: 'b1e530d2fb12365fe13a7eefd4d9620b725dd68130c66b8765569d5a42cdc125'
};

async function source(kind) {
  const file = 'top_english_words_' + kind + '_20000.txt';
  const response = await fetch('https://raw.githubusercontent.com/david47k/top-english-wordlists/' + revision + '/' + file);
  if (!response.ok) throw Error('Cannot retrieve ' + file);
  const bytes = Buffer.from(await response.arrayBuffer());
  if (createHash('sha256').update(bytes).digest('hex') !== hashes[kind]) throw Error('Source changed: ' + file);
  return bytes.toString().trim().split(/\s+/);
}

// Retain familiar short words without the many initials and citation fragments in books.
const short = new Set((
  'the of and to in a is for as it was on be not by i are he or at his an but you had one we all can her has if she who no so its may do new out my two him up see any me our did how now use way man own us day too men get old go law set end off few say per far yet why act put let am age low air got art due saw nor six son job red tax top run big sea pay ten led yes key oil cut ask try sir box bad lot met car sun add bed gas eye boy ago aid oh lay sat bit van hot net dry fit arm bar web ill buy ran sum map eat dog ice sit lie via won hit era bay sky row sin aim cup win joy raw gap tea ear cat fed leg bus wet guy den fun fly cry tip log bag max fee mix dad pan egg arc sad odd cap hi fur mom fox mad tie pen pot bow eve fax kid mud lit ate fix rod tin oak rid pop pin bid fan cow ore pig pit lab inn jet lip hip dam hay pet bet ton ram apt ash wit ink gel tab owe hut ban dim tag rim tap lap jaw wax kin pie beg kit dug bin tan dot dig fog mat bat dye toy shy lag pad bee fin toe lid jar gut cab bye hid dip spy lad awe ham nut bud cue yen gum ant hen ski hop tar ox'
).split(' '));
const omit = new Set((
  'intercourse sperm brutal thee thou hath unto ibid dans viii vols chap xiii tion figs eine sich nous xvii avec auch ment sont etal sind mais nach oder quod bien como sans tout nicht entre durch einer werden einem cette comme pour death deaths dead died dying dies kill killed killer killing kills murder murdered slave slaves slavery violence violent sexual sexually sexuality sexes homosexual homosexuality heterosexual abuse abused abuses assault rape vaginal genital penis breast breasts anal erotic naked prostitution pornography cocaine suicide suicidal torture cruelty weapons weapon guns bomb bombs bombing terror terrorist terrorists terrorism racism racist negro retarded retardation damn damned shit hell bloody bastard stupid idiot abortion corpse corps prisoner prisoners imprisonment prison prisons victims victim cruel drugs cancer fatal deadly lust cock butt'
).split(' '));
const [lower, mixed] = await Promise.all([source('lower'),source('mixed')]);
const lowerCaseForms = new Set(mixed);
const selected = [...new Set(lower)].filter(word =>
  /^[a-z]+$/.test(word) && !omit.has(word) &&
  (word.length <= 3 ? short.has(word) : lowerCaseForms.has(word))
).slice(0,9300);
if (selected.length !== 9300) throw Error('Insufficient vocabulary');
const file = new URL('../js/words.js', import.meta.url);
const original = readFileSync(file,'utf8').replaceAll('\r\n','\n');
const pattern = /  const ALL_WORDS = '[a-z ]+'\.split\(' '\);/;
if (!pattern.test(original)) throw Error('Review word module');
const output = original.replace(pattern, "  const ALL_WORDS = '"+selected.join(' ')+"'.split(' ');");
if (process.argv.includes('--write')) writeFileSync(file,output);
else if (output !== original) throw Error('Word list differs from pinned sources');
console.log('Verified',selected.length,'words at',revision);
