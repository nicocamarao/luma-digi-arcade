// The arcade and all its games share a browser origin. Only touch declared
// records. In particular, never clear an origin, a Supabase session or a profile.
const keys = new Map(Object.entries({
  'orilla':['luma.orilla.v2','kiriLTLook'],
  'amor-rpg':['amor-rpg-alpha-1'],
  'amor-fantasia':['amor-garden-v1'],
  'goku-escaleras':['luma.goku.escaleras.v1'],
  'goku-sellos':['goku-saves-v1','goku-pid'],
  kiri: ['kiri.islas.12.v1'],
  'kiri-friends': ['kiri.multi.12.v1', 'kiri.friend.v1'],
  rally: ['pocitos','independencia','centenario','rodo','cerro','mercado','legislativo','prado'].map(place=>'rally-mvd-'+place),
  'fruit-rush': ['best0','best1','best2','style','sound','q'].map(k=>'rush4.'+k),
  'montevideo-kiri': ['kiriMVLook'],
  'magic-blanket': ['manta-pueblo-6'],
  'gem-duel': ['d02g_sound','d02g_team'],
  'danza-arte': ['danzaarte-v1-perfil','danzaarte-v1-estilo','danzaarte-v1-mute'],
  'luna-friends': ['lunaMedallas'],
  'salus-abolla': ['abolla_salus_1'],
  'mago-del-valle': ['offline-stage','offline-free','offline-camera','offline-quality','offline-snd','trials','trial-part','light','cave-won'].map(k=>'valle-'+k),
  infinity: ['sellosGI3:solo'],
  'paper-party': ['papelparty.muted'],
  'jardin-213': ['age','dress','sound','chalkColor','chalkWidth'].map(k=>'J213.4.'+k),
  valley: ['lazos.valle.v1'],
  bamboo: ['rally-bambu-best'],
  copos: ['COPOS.1.age','COPOS.1.dress','COPOS.1.sound'],
  tamers: ['dt.v1.total','dt.v1.levels','dt.v1.found','dt.v1.audio'],
  digivolution: ['aula-digi-01-02.v1','aula-digi-01-02.v1prefs'],
  sunset: ['ocaso3-record','sunset.drive.uy.3'],
  bonds: ['digimon02-lazos-v1'],
  'bar-tv': ['barTV_kiri'],
  'telecasa-ar': ['tc3.home'],
  palmon: ['palmonFarmSave'],
  studio: ['dbz-scene-director-v1'],
  cinelab: ['cinelab-progress','cinelab-xp'],
  ciberbit: ['CiberBit1','bitMusic'],
  'monster-logo': ['monster-hunt-v1'],
  'gh-fusion': ['luma-cuadricula-fusion-v1'],
  'gh-aventura': ['luma-aventura-kid','luma-aventura-best'],
  'gh-ludo': ['luma-ludo-teams'],
  'gh-salta': ['luma-salta-family','luma-salta-best'],
  'gh-lucha': ['luma-lucha'],
  'gh-tateti': ['luma-tateti'],
  'gh-memoria': ['luma-memoria-n','luma-memoria-best-6','luma-memoria-best-8','luma-memoria-best-12'],
  'gh-quien': ['luma-quien-best'],
  'gh-snake': ['luma-snake-family','luma-snake-best']
}));
for(const id of 'huntrix nb3 nb2 fiuma fiuma2 fiuma3 sumquest territorio eco tateti copica pianito subida carrera clasifica nbmemory lombriz torre neon puentes dificil memory flash atelier nbjump hallownest bloques'.split(' ')){
  keys.set(id,['luma.arcade.v1.'+id]);
}
const dynamic = new Map([
  ['echoes', /^sendero\.ecos\.s20261222\.(?:pj\.[0-9a-f]{24}|world\.(?:solo\.[0-9a-f]{24}|room\.[a-z0-9_-]{1,18}))$/],
  ['infinity', /^sellosGI3:sala:[a-z0-9_-]{1,15}$/],
  ['mago-del-valle', /^valle-coop-[a-z0-9_-]{1,32}$/],
  ['jardin-213', /^J213\.4\.(?:book|almohadones)\.[A-Z0-9]{1,24}$/],
  ['copos', /^COPOS\.1\.(?:book|almohadones)\.[A-Z0-9]{1,24}$/]
]);

// Earlier editions used the very same save names in several games. After
// reset, redirect only the selected edition's embedded copy to private keys.
// The original HTML, its standalone URL and the sibling saves stay untouched.
const runner=['goku-five-portals-v2','goku-runner-best'];
const story=[...runner,'goku-cronicas-z-3d-v2','goku-cronicas-z-v1'];
const luna=['ramblaKids1','lunaPrizes','lunaStyles2'];
const shared = new Map([
  ['namek',runner],['studio',runner],['dragon-trail',story],['tower',story],
  ['colors',luna.slice(0,1)],['parque-luna',luna.slice(0,2)],['luna-portal',luna],['luna-friends',luna],
  ['monster-ar',['monster-hunt-ar-v1']],['monster-mini',['monster-hunt-ar-v1']]
]);
const chronicles = new Set(['chronicles','chronicles-ds','chronicles-ds-2']);
const marker = id=>'luma.isolated.v1.'+id;
const privateKey = (id,key)=>('luma__'+id+'__'+key).replaceAll('-','_');
const legacyCookie = 'crondegemas3';
const isolates = id=>shared.has(id)||chronicles.has(id);
export function isIsolated(id) {
  try {return isolates(id) && localStorage.getItem(marker(id))==='1';}
  catch {return false;}
}
export function isolateHTML(id, html) {
  if(!isolates(id)) return html;
  for(const key of shared.get(id)||[legacyCookie]) {
    if(!html.includes(key)) throw new Error('This game changed. Please reload Luma.');
    html=html.replaceAll(key,privateKey(id,key));
  }
  return html;
}

// The twelve arcade modes store progress in one JSON object.
const arcadeKey='digi02.arcade.1';
const modes = new Set('platform maze gems sky orders duel memory defense tower fishing snake circuit'.split(' ').map(mode=>'digi-'+mode));
function arcadeSave(id) {
  const value=localStorage.getItem(arcadeKey);
  if(value===null) return;
  let data;
  try {data=JSON.parse(value);} catch {}
  if(!data || typeof data!=='object' || Array.isArray(data)) throw new Error('This arcade save is unreadable. No data was erased.');
  const mode=id.slice(5);
  let found=false;
  for(const list of ['won','fav']) {
    if(Array.isArray(data[list]) && data[list].includes(mode)) {
      data[list]=data[list].filter(v=>v!==mode);
      found=true;
    }
  }
  for(const map of ['plays','best']) {
    if(data[map] && Object.hasOwn(data[map],mode)) {
      delete data[map][mode];
      found=true;
    }
  }
  return found?data:null;
}

function cookieName(id) {
  if(chronicles.has(id)) return isIsolated(id)?privateKey(id,legacyCookie):legacyCookie;
  if(id==='routes') return 'rutasDelDigimundo1';
  if(id==='amor') return 'amor_hunt_v1';
  if(id==='kingjr') return 'kingjr_hunt_v1';
}
function cookieExists(name) {
  return document.cookie.split(';').some(pair=>pair.trim().startsWith(name+'='));
}
function expireCookie(id) {
  const name=cookieName(id);
  const path=id==='amor'?new URL('../../bloques/amor/',import.meta.url).pathname:id==='kingjr'?new URL('./play/kingjr/',import.meta.url).pathname:'/';
  document.cookie=name+'=; Max-Age=0; Path='+path+'; SameSite=Lax'+(location.protocol==='https:'?'; Secure':'');
  if(path==='/' && cookieExists(name)) throw new Error('Could not clear this save. Check cookie settings.');
}

function storedKeys(id, usePrivateKeys=isIsolated(id)) {
  if(modes.has(id)) return arcadeSave(id)?[arcadeKey]:[];
  const found=[...(keys.get(id)||[])];
  if(shared.has(id)) for(const key of shared.get(id)) found.push(usePrivateKeys?privateKey(id,key):key);
  const pattern=dynamic.get(id);
  if(pattern) for(let i=0;i<localStorage.length;i++) {
    const key=localStorage.key(i);
    if(key && pattern.test(key)) found.push(key);
  }
  return found.filter(key=>localStorage.getItem(key)!==null);
}
export function gameKeys(id) {
  try {return storedKeys(id);} catch {return [];}
}
export function hasSave(id) {
  // The King Jr cookie is scoped to its own folder. IndexedDB is asynchronous.
  if(id==='amor'||id==='kingjr'||id==='monster-hunt') return null;
  try {
    if(id==='goku-sellos' && (cookieExists('goku-saves-v1')||cookieExists('goku-pid'))) return true;
    const name=cookieName(id);
    return name?cookieExists(name):storedKeys(id).some(key=>{
      const keep=retainedIdentity(key);
      return !keep || localStorage.getItem(key)!==keep;
    });
  } catch {return null;}
}

const notes=new Map([
  ['goku-sellos','This removes every character slot in Eleven Seals on this browser.'],
  ['amor','This removes your collection and reward code. Save the code first.'],
  ['canta','Restarting leaves the room. Your nickname, picture and the shared rooms are kept.'],
  ['kingjr','This also removes the King Jr collection and its reward QR code. Save your code first.'],
  ['monster-hunt','This removes the creature captures and their photos in this game. Export the album first if you want to keep it.'],
  ['studio','This removes your saved scene edits. Export your project first if you want to keep it.'],
  ['telecasa-ar','This removes the rooms and TV placements saved in this app.'],
  ['montevideo-kiri','Your photos and nickname will stay on this device.'],
  ['jardin-213','Your drawings and nickname will stay on this device.'],
  ['tamers','Your custom pictures will stay on this device.'],
  ['fruit-rush','Your custom rooms and nickname will stay on this device.'],
  ['echoes','This removes all character slots and local world saves for this game.'],
  ['valley','This removes all local save slots for this game.']
]);
export function resetNote(id) {
  if(modes.has(id)) return 'The other arcade games will keep their records.';
  const note=notes.get(id)||'';
  return isolates(id)?(note+' This game will use a separate save inside Luma. Other editions keep their progress.').trim():note;
}

// Open the existing capture store and clear it in a transaction. Do not queue
// a deleteDatabase call that could erase a new save later if a tab blocks it.
function clearCaptures() {
  return new Promise((resolve,reject)=>{
    const req=indexedDB.open('monster-hunt-local');
    let empty=false,blocked=false;
    req.onupgradeneeded=()=>{empty=true;req.transaction.abort();};
    req.onblocked=()=>{blocked=true;reject(new Error('Close other Monster Hunt tabs and try again.'));};
    req.onerror=()=>empty?resolve():reject(req.error);
    req.onsuccess=()=>{
      const db=req.result;
      try {
        if(blocked || !db.objectStoreNames.contains('captures')) return resolve();
        const tx=db.transaction('captures','readwrite');
        tx.oncomplete=()=>resolve();
        tx.onabort=()=>reject(tx.error||new Error('Could not clear the album.'));
        tx.objectStore('captures').clear();
      } catch(e) {reject(e);}
      finally {db.close();}
    };
  });
}

function retainedIdentity(key) {
  // Preserve online nicknames and room choice when they share an avatar save.
  if(key==='kiri.friend.v1'||key==='danzaarte-v1-perfil'||key==='kiriMVLook') {
    let data;
    try {data=JSON.parse(localStorage.getItem(key));} catch {}
    if(typeof data?.name==='string') {
      const next={name:data.name};
      if(key==='kiri.friend.v1' && typeof data.room==='string') next.room=data.room;
      if(key==='kiriMVLook') Object.assign(next,{fur:'#f47b32',shirt:'#205070',accent:'#ce4033',hat:'goggles'});
      return JSON.stringify(next);
    }
  }
}
function resetRecord(key) {
  const keep=retainedIdentity(key);
  if(keep) localStorage.setItem(key,keep);
  else localStorage.removeItem(key);
}

// The caller closes the current iframe before resetting so that its unload
// handler cannot restore stale progress. No data lives in sessionStorage.
export async function resetGame(id) {
  if(id==='monster-hunt') return clearCaptures();
  if(modes.has(id)) {
    const next=arcadeSave(id);
    if(next) localStorage.setItem(arcadeKey,JSON.stringify(next));
    return;
  }
  if(isolates(id)) {
    localStorage.setItem(marker(id),'1');
    if(!isIsolated(id)) throw new Error('This game needs local storage to keep a private save.');
  }
  if(id==='goku-sellos') for(const name of keys.get(id)){
    document.cookie=name+'=; Max-Age=0; Path=/; SameSite=Lax'+(location.protocol==='https:'?'; Secure':'');
    if(cookieExists(name)) throw new Error('Could not clear this save. Check cookie settings.');
  }
  if(cookieName(id)) return expireCookie(id);
  for(const key of storedKeys(id,true)) resetRecord(key);
}
