const axios = require('axios');
const BASE = 'https://www.lifeprint.com/asl101/images-signs';

const words = [
  'able','afraid','again','age','all','also','always','angry','animal','answer',
  'apple','aunt','baby','bad','ball','bathroom','bed','big','bird','black',
  'blue','book','boy','bread','brother','brown','bus','but','buy','can',
  'car','cat','chair','chicken','child','city','class','clean','clock','close',
  'clothes','cold','color','come','computer','cook','cool','corn','cost','count',
  'cry','cup','dance','daughter','day','dead','dog','door','down','drink',
  'drive','each','ear','early','eat','egg','enough','eye','face','fall',
  'family','far','fast','fat','father','feel','find','finish','fish','flower',
  'fly','food','forget','friend','frog','fruit','fun','give','glasses','go',
  'god','good','grandfather','grandmother','green','group','grow','hair','hand',
  'happy','hard','hate','have','head','hear','heart','help','here','home',
  'hot','house','how','hungry','hurt','idea','important','jump','keep','know',
  'large','last','late','laugh','learn','left','light','like','listen','little',
  'live','long','look','lose','love','man','many','maybe','meat','meet',
  'milk','money','more','mother','move','name','need','new','next','night',
  'now','number','often','old','open','or','other','outside','own','pain',
  'paper','pay','pen','people','phone','picture','play','please','pretty',
  'problem','put','question','quiet','rain','read','red','remember','right',
  'run','same','school','see','share','shirt','shoes','shop','show','sick',
  'sister','sit','sleep','slow','small','smile','snow','son','soon','sorry',
  'speak','stand','stay','stop','strong','study','summer','sure','sweet',
  'table','tall','teach','thank','thankyou','think','time','tired','today',
  'together','tomorrow','town','travel','tree','try','uncle','under','up',
  'use','very','wait','walk','want','warm','wash','watch','water','weather',
  'week','welcome','white','winter','woman','work','write','wrong','year',
  'yellow','young','your',
  // common phrases
  'goodmorning','goodnight','goodafternoon','howareyou','nicetomeetyou',
  'iloveyou','excuseme','goodluck','seeyoulater',
];

async function checkWord(word) {
  const slugs = [word, word.replace(/\s+/g, '-'), word.replace(/\s+/g, '')];
  for (const s of [...new Set(slugs)]) {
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
  const BATCH = 12;
  for (let i = 0; i < words.length; i += BATCH) {
    const batch = words.slice(i, i + BATCH);
    const results = await Promise.all(batch.map(w => checkWord(w).then(url => ({ w, url }))));
    for (const { w, url } of results) {
      if (url) found[w] = url;
    }
    process.stderr.write(`${Math.min(i + BATCH, words.length)}/${words.length}\r`);
  }
  process.stderr.write('\n');
  console.log(JSON.stringify(found, null, 2));
  process.stderr.write(`Found: ${Object.keys(found).length}/${words.length}\n`);
})();
