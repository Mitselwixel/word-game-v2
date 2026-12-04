// LETTERFALL's dictionary: common English words, 3 to 8 letters, that the tray
// can spell — about 940 of them. Every word here is a real, everyday word;
// the world checks submissions against this set, and the pilot builds its
// target words from it. The export below keeps only words of 3 to 8 letters,
// so a slip of the pen never admits a two-letter word.
const WORDS_3 = [
  'ace', 'act', 'add', 'age', 'ago', 'aid', 'aim', 'air', 'ale', 'all', 'and', 'ant', 'ape', 'apt', 'arc', 'arm', 'art', 'ash', 'ask', 'ate',
  'awe', 'axe', 'bad', 'bag', 'bar', 'bat', 'bay', 'bed', 'bee', 'beg', 'bet', 'bid', 'big', 'bin', 'bit', 'bow', 'box', 'boy', 'bus', 'but',
  'buy', 'cab', 'can', 'cap', 'car', 'cat', 'cod', 'cog', 'cop', 'cow', 'cry', 'cup', 'cut', 'dab', 'dad', 'dam', 'day', 'den', 'dew', 'did',
  'die', 'dig', 'dim', 'dip', 'dog', 'dot', 'dry', 'dub', 'due', 'dug', 'ear', 'eat', 'ebb', 'eel', 'egg', 'ego', 'elf', 'elm', 'end', 'era',
  'eve', 'eye', 'fan', 'far', 'fat', 'fed', 'fee', 'few', 'fig', 'fin', 'fir', 'fit', 'fix', 'flu', 'fly', 'fog', 'for', 'fun', 'fur', 'gap',
  'gas', 'gem', 'get', 'gig', 'gin', 'got', 'gum', 'gun', 'gut', 'guy', 'gym', 'ham', 'has', 'hat', 'hay', 'hen', 'her', 'hey', 'hid', 'him',
  'hip', 'his', 'hit', 'hog', 'hop', 'hot', 'how', 'hub', 'hue', 'hug', 'hut', 'ice', 'ill', 'ink', 'inn', 'ion', 'jam', 'jar', 'jaw', 'jet',
  'job', 'jog', 'joy', 'jug', 'jut', 'keg', 'ken', 'key', 'kid', 'kin', 'kit', 'lab', 'lad', 'lag', 'lap', 'law', 'lay', 'leg', 'let', 'lid',
  'lie', 'lip', 'lit', 'log', 'lot', 'low', 'mad', 'man', 'map', 'mat', 'may', 'men', 'met', 'mix', 'mom', 'mud', 'mug', 'nap', 'net', 'new',
  'nil', 'nod', 'nor', 'not', 'now', 'nut', 'oak', 'oar', 'oat', 'odd', 'off', 'oil', 'old', 'one', 'opt', 'orb', 'ore', 'our', 'out', 'owl',
  'own', 'pad', 'pal', 'pan', 'pat', 'paw', 'pay', 'pea', 'pen', 'per', 'pet', 'pie', 'pig', 'pin', 'pit', 'ply', 'pod', 'pop', 'pot', 'pry',
  'pub', 'pun', 'pup', 'put', 'rag', 'ram', 'ran', 'rap', 'rat', 'raw', 'ray', 'red', 'rib', 'rid', 'rig', 'rim', 'rip', 'rob', 'rod', 'rot',
  'row', 'rub', 'rug', 'rum', 'run', 'rut', 'sad', 'sag', 'sap', 'saw', 'say', 'sea', 'see', 'set', 'sew', 'she', 'shy', 'sin', 'sip', 'sir',
  'sit', 'six', 'ski', 'sky', 'sly', 'sob', 'son', 'sow', 'soy', 'spa', 'spy', 'sty', 'sub', 'sun', 'tab', 'tad', 'tag', 'tan', 'tap', 'tar',
  'tea', 'ten', 'the', 'tie', 'tin', 'tip', 'toe', 'ton', 'top', 'tow', 'toy', 'try', 'tub', 'tug', 'two', 'use', 'van', 'vat', 'vet', 'via',
  'vow', 'war', 'was', 'wax', 'way', 'web', 'wet', 'who', 'why', 'wig', 'win', 'wit', 'woe', 'won', 'yak', 'yam', 'yap', 'yaw', 'yen', 'yes',
  'yet', 'you', 'zap', 'zip', 'zoo',
];

const WORDS_4 = [
  'able', 'acid', 'aged', 'also', 'area', 'army', 'away', 'baby', 'back', 'bake', 'ball', 'band', 'bank', 'bare', 'bark', 'barn', 'base', 'bath', 'beam', 'bean',
  'bear', 'beat', 'beef', 'been', 'beer', 'bell', 'belt', 'bend', 'bent', 'best', 'bike', 'bill', 'bird', 'bite', 'blow', 'blue', 'boat', 'body', 'boil', 'bold',
  'bolt', 'bond', 'bone', 'book', 'boom', 'boot', 'bore', 'born', 'boss', 'both', 'bowl', 'bulk', 'bull', 'bump', 'burn', 'bush', 'busy', 'cake', 'calf', 'call',
  'calm', 'came', 'camp', 'cane', 'care', 'cart', 'case', 'cash', 'cast', 'cave', 'cell', 'chap', 'char', 'chat', 'chef', 'chew', 'chin', 'chip', 'chop', 'city',
  'clam', 'clan', 'clap', 'claw', 'clay', 'clip', 'club', 'clue', 'coal', 'coat', 'code', 'coil', 'coin', 'cold', 'colt', 'comb', 'come', 'cook', 'cool', 'cope',
  'copy', 'cord', 'core', 'cork', 'corn', 'cost', 'cozy', 'crab', 'crew', 'crib', 'crop', 'crow', 'cube', 'cure', 'curl', 'cute', 'dare', 'dark', 'dart', 'dash',
  'data', 'date', 'dawn', 'dead', 'deal', 'dear', 'debt', 'deck', 'deed', 'deep', 'deer', 'demo', 'dent', 'deny', 'desk', 'dial', 'dice', 'died', 'diet', 'dirt',
  'disc', 'dish', 'dive', 'dock', 'doll', 'dome', 'done', 'door', 'dose', 'down', 'drag', 'draw', 'drew', 'drip', 'drop', 'drum', 'duck', 'dude', 'dull', 'dumb',
  'dump', 'dust', 'duty', 'each', 'earn', 'ease', 'east', 'easy', 'echo', 'edge', 'edit', 'else', 'emit', 'envy', 'epic', 'even', 'ever', 'exam', 'exit', 'face',
  'fact', 'fail', 'fair', 'fall', 'fame', 'farm', 'fast', 'fate', 'fear', 'feat', 'feed', 'feel', 'feet', 'fell', 'felt', 'fence', 'file', 'fill', 'film', 'find',
  'fine', 'fire', 'firm', 'fish', 'five', 'flag', 'flame', 'flash', 'flat', 'flee', 'fleet', 'flesh', 'flex', 'flip', 'float', 'flood', 'floor', 'flour', 'flow',
  'foam', 'focus', 'fold', 'folk', 'food', 'fool', 'foot', 'force', 'form', 'fort', 'found', 'four', 'frame', 'free', 'fresh', 'front', 'frost', 'fruit', 'fuel',
  'full', 'fund', 'gain', 'game', 'gate', 'gave', 'gear', 'gift', 'girl', 'give', 'glad', 'glass', 'glide', 'goal', 'goat', 'gold', 'golf', 'gone', 'good', 'grab',
  'grace', 'grade', 'grain', 'grand', 'grant', 'grape', 'grasp', 'grass', 'grave', 'gray', 'great', 'green', 'greet', 'grid', 'grin', 'grip', 'group', 'grow',
];

const WORDS_LONG = [
  'planet', 'rocket', 'garden', 'silver', 'bridge', 'summer', 'castle', 'dragon', 'travel', 'forest', 'harbor', 'candle', 'pocket', 'monkey', 'sunset', 'meadow', 'valley', 'island', 'jungle', 'desert',
  'thunder', 'puzzle', 'letter', 'music', 'about', 'above', 'actor', 'acute', 'adapt', 'admit', 'adopt', 'adult', 'after', 'again', 'agent', 'agree', 'ahead', 'alarm', 'album', 'alert',
  'alike', 'alive', 'allow', 'alone', 'along', 'aloud', 'alpha', 'altar', 'alter', 'amber', 'amend', 'among', 'ample', 'angel', 'anger', 'angle', 'angry', 'animal', 'ankle', 'apart',
  'apple', 'apply', 'apron', 'arise', 'armed', 'armor', 'arose', 'array', 'arrow', 'aside', 'asset', 'atlas', 'atoll', 'attic', 'audio', 'audit', 'avoid', 'awake', 'award', 'aware',
  'awful', 'bacon', 'badge', 'bagel', 'baker', 'balmy', 'banjo', 'barge', 'basic', 'basil', 'basin', 'basis', 'batch', 'baton', 'beach', 'beard', 'beast', 'beech', 'beefy', 'began',
  'begin', 'begun', 'being', 'belly', 'below', 'bench', 'berry', 'birth', 'bison', 'black', 'blade', 'blame', 'blank', 'blast', 'bleak', 'blend', 'bless', 'blind', 'blink', 'bliss',
  'blitz', 'block', 'blood', 'bloom', 'blown', 'bluff', 'blunt', 'blurb', 'blush', 'board', 'boast', 'bonus', 'boost', 'booth', 'bound', 'bowel', 'boxer', 'brace', 'brain', 'branch',
  'brand', 'brave', 'bread', 'break', 'breath', 'breeze', 'brick', 'bride', 'brief', 'bright', 'bring', 'brisk', 'broad', 'broke', 'brook', 'broom', 'brown', 'brush', 'bubble', 'buddy',
  'budget', 'buggy', 'build', 'built', 'bulb', 'bulky', 'bunch', 'bunny', 'burden', 'burst', 'bury', 'butter', 'buyer', 'cabin', 'cable', 'cache', 'cactus', 'camel', 'cameo', 'canal',
  'candy', 'canoe', 'canvas', 'capable', 'caper', 'capital', 'captain', 'carbon', 'cargo', 'carol', 'carry', 'carve', 'casual', 'catch', 'cattle', 'cause', 'cease', 'cedar', 'ceiling', 'center',
  'chain', 'chair', 'chalk', 'champ', 'chance', 'change', 'chaos', 'chapel', 'charge', 'charm', 'chart', 'chase', 'cheap', 'check', 'cheek', 'cheer', 'cheese', 'cherry', 'chess', 'chest',
  'chief', 'child', 'chill', 'chive', 'choice', 'choose', 'chord', 'chore', 'chose', 'chosen', 'chrome', 'chunk', 'church', 'churn', 'chute', 'cider', 'cinema', 'circle', 'citizen', 'civil',
  'claim', 'clamp', 'clash', 'class', 'clause', 'clean', 'clear', 'clerk', 'clever', 'click', 'cliff', 'climb', 'cling', 'clinic', 'cloak', 'clock', 'clone', 'close', 'cloth', 'cloud',
  'clown', 'clump', 'clutch', 'coach', 'coast', 'coffee', 'collar', 'collect', 'college', 'color', 'column', 'comet', 'comfort', 'comic', 'comma', 'common', 'compact', 'company', 'compare', 'compass',
  'compete', 'complex', 'compose', 'compound', 'computer', 'concept', 'concern', 'concert', 'conduct', 'confirm', 'conflict', 'confuse', 'congress', 'connect', 'consent', 'consider', 'consist', 'constant',
  'consult', 'contact', 'contain', 'content', 'contest', 'context', 'control', 'convert', 'copper', 'corner', 'correct', 'costly', 'cotton', 'couch', 'cough', 'count', 'county', 'couple', 'course',
  'court', 'cousin', 'cover', 'crack',
];

/** The rotating bonus words: longer, juicier targets worth +150 when spelled. */
export const BONUS_WORDS = [
  'planet', 'rocket', 'garden', 'silver', 'bridge', 'summer', 'castle', 'dragon',
  'travel', 'forest', 'harbor', 'candle', 'pocket', 'monkey', 'sunset', 'meadow',
  'valley', 'island', 'jungle', 'desert', 'thunder', 'puzzle', 'letter', 'music',
];

/** The playable dictionary: unique words of 3 to 8 letters, bonus words included. */
export const WORDS = [...new Set([...WORDS_3, ...WORDS_4, ...WORDS_LONG, ...BONUS_WORDS])].filter((word) => /^[a-z]{3,8}$/.test(word));

/** Fast lookup for submissions: a word counts only if it is in this set. */
export const WORD_SET = new Set(WORDS);

/** Words of exactly `length` letters, for the pilot's target picking. */
export function wordsOfLength(length) {
  return WORDS.filter((word) => word.length === length);
}
