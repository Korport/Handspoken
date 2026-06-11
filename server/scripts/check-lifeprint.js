const axios = require('axios');
const fs = require('fs');
const path = require('path');

const BASE = 'https://www.lifeprint.com/asl101/images-signs';

const words = [
  // Greetings & basics
  'hello','hi','goodbye','bye','yes','no','please','thankyou','sorry','welcome',
  'help','stop','go','come','wait','again','more','finish','enough','want',
  'need','like','love','hate','good','bad','happy','sad','angry','afraid',
  'excited','bored','tired','sick','hurt','pain','fine','okay',

  // People & family
  'man','woman','boy','girl','baby','child','children','person','people',
  'mother','father','mom','dad','sister','brother','aunt','uncle',
  'grandmother','grandfather','grandma','grandpa','friend','enemy',
  'husband','wife','son','daughter','family','parent','adult','teenager',

  // Pronouns & basic grammar
  'i','me','you','he','she','we','they','my','your','his','her','our',
  'what','where','when','why','how','who','which','that','this','those','these',

  // Colors
  'red','blue','green','yellow','orange','purple','pink','black','white',
  'brown','gray','grey','color','dark','light',

  // Numbers concepts
  'number','count','many','few','some','all','none','both','half',
  'first','second','third','last','next','same','different',

  // Time
  'time','day','night','morning','afternoon','evening','today','tomorrow',
  'yesterday','now','later','before','after','always','never','sometimes',
  'soon','early','late','week','month','year','hour','minute','second',
  'monday','tuesday','wednesday','thursday','friday','saturday','sunday',
  'january','february','march','april','may','june','july','august',
  'september','october','november','december','birthday','holiday',
  'summer','winter','spring','fall','season',

  // Places
  'home','house','school','work','church','hospital','store','restaurant',
  'bathroom','bedroom','kitchen','outside','inside','here','there',
  'city','town','country','world','america','street','road','park',
  'library','office','room','door','window','floor','wall','table','chair',

  // Food & drink
  'food','eat','drink','hungry','thirsty','water','milk','juice','coffee',
  'tea','beer','wine','bread','meat','chicken','fish','egg','apple','orange',
  'banana','grape','strawberry','vegetable','fruit','rice','pizza','hamburger',
  'sandwich','soup','salad','sugar','salt','butter','cheese','ice','cream',
  'chocolate','candy','cake','cookie','breakfast','lunch','dinner','snack',
  'cook','kitchen','cup','glass','plate','bowl','fork','spoon','knife',

  // Animals
  'animal','dog','cat','bird','fish','rabbit','horse','cow','pig','sheep',
  'chicken','duck','frog','snake','bear','lion','tiger','elephant','monkey',
  'deer','fox','wolf','mouse','rat','bug','butterfly','bee',

  // Body
  'body','head','hair','face','eye','ear','nose','mouth','teeth','tongue',
  'neck','shoulder','arm','hand','finger','thumb','leg','foot','toe',
  'back','stomach','heart','brain','blood','skin','bone','voice',

  // Clothing
  'clothes','shirt','pants','dress','skirt','shoes','socks','hat','coat',
  'jacket','glasses','ring','watch','bag','pocket',

  // Actions / verbs
  'walk','run','jump','sit','stand','sleep','wake','eat','drink','talk',
  'listen','look','see','hear','touch','smell','taste','read','write',
  'draw','paint','sing','dance','play','work','study','learn','teach',
  'drive','ride','fly','swim','climb','fall','push','pull','open','close',
  'give','take','put','get','make','find','lose','buy','sell','pay','cost',
  'send','receive','call','text','type','search','try','think','know',
  'remember','forget','understand','believe','feel','want','need','ask',
  'answer','tell','say','show','move','stay','leave','arrive','start',
  'finish','stop','continue','wait','meet','visit','travel','clean','wash',
  'cook','fix','cut','break','build','grow','pick','carry','throw','catch',
  'laugh','cry','smile','kiss','hug','fight','win','lose','help','share',

  // Adjectives
  'big','small','little','large','tall','short','long','wide','narrow',
  'old','new','young','hot','cold','warm','cool','fast','slow','hard','soft',
  'heavy','light','loud','quiet','beautiful','ugly','clean','dirty','full',
  'empty','open','closed','right','wrong','true','false','real','free',
  'important','easy','difficult','possible','ready','busy','lazy',
  'smart','stupid','crazy','normal','strange','funny','serious','kind',
  'mean','nice','rude','polite','honest','jealous','proud','shy','brave',

  // Common phrases (no spaces - test concatenated versions)
  'goodmorning','goodnight','goodafternoon','goodevening','goodluck',
  'thankyou','youarewelcome','excuseme','iloveyou','imsorrry',
  'howareyou','iamfine','nicetomeetyou','seeyoulater','whatsup',

  // Health & emergency
  'doctor','nurse','medicine','hospital','emergency','fire','police',
  'danger','safe','careful','accident','fall','dizzy','fever','allergy',

  // School & work
  'class','student','teacher','homework','test','grade','college',
  'job','boss','money','dollar','pay','office','computer','phone',
  'paper','pen','pencil','book','read','write','math','science',
  'english','history','art','music','sport','game','team',

  // Technology & modern
  'internet','email','video','movie','television','radio','camera',
  'picture','music','song','facebook','twitter','app',

  // Nature & weather
  'sun','moon','star','sky','cloud','rain','snow','wind','storm',
  'tree','flower','grass','water','river','ocean','mountain','earth',
  'hot','cold','weather','temperature',

  // Feelings & mental
  'love','hate','happy','sad','angry','afraid','excited','bored','tired',
  'stress','worry','hope','dream','idea','opinion','problem','reason',
  'mistake','success','fail','perfect','practice','experience',

  // Misc common
  'thing','stuff','place','way','time','life','world','story','news',
  'question','answer','example','information','message','name','word',
  'sentence','language','sign','asl','deaf','hearing','interpreter',
];

// Deduplicate
const unique = [...new Set(words)];

async function checkWord(word) {
  const slugs = [...new Set([
    word,
    word.replace(/\s+/g, '-'),
    word.replace(/\s+/g, ''),
  ])];
  for (const s of slugs) {
    try {
      const r = await axios.head(`${BASE}/${s}.gif`, {
        timeout: 5000,
        headers: { 'User-Agent': 'Mozilla/5.0' },
        validateStatus: () => true,
      });
      if (r.status === 200) return `${BASE}/${s}.gif`;
    } catch {}
  }
  return null;
}

(async () => {
  const found = {};
  const BATCH = 15;

  for (let i = 0; i < unique.length; i += BATCH) {
    const batch = unique.slice(i, i + BATCH);
    const results = await Promise.all(batch.map(w => checkWord(w).then(url => ({ w, url }))));
    for (const { w, url } of results) {
      if (url) found[w] = url;
    }
    process.stderr.write(`${Math.min(i + BATCH, unique.length)}/${unique.length} checked\r`);
  }

  process.stderr.write('\n');

  // Load existing dictionary and merge
  const dictPath = path.join(__dirname, '../src/lifeprint-dictionary.json');
  const existing = JSON.parse(fs.readFileSync(dictPath, 'utf8'));
  const merged = { ...existing, ...found };
  const sorted = Object.fromEntries(Object.entries(merged).sort(([a], [b]) => a.localeCompare(b)));

  fs.writeFileSync(dictPath, JSON.stringify(sorted, null, 2), 'utf8');
  process.stderr.write(`Existing: ${Object.keys(existing).length} | New found: ${Object.keys(found).length} | Total: ${Object.keys(sorted).length}\n`);
  process.stderr.write('New words: ' + Object.keys(found).filter(k => !existing[k]).join(', ') + '\n');
})();
