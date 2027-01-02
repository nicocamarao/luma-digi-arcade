// Luma reads each game's own displayed counters or confirmed actions.
// No game scripts, stored saves or input handlers are modified.
const num = text => Number((text || '').match(/\d+/)?.[0] || 0);
const threshold = (goal,selector,min=1) => [goal,s=>s.number(selector)>=min];
const coin = ['Pick up a coin or a moon.',s=>s.number('#cc')>0 || s.number('#mc')>0];
const drive = threshold('Drive at 20 km/h or faster.','#speed',20);
const toy = threshold('Find one of the six lost plush toys.','#count');
const level = ['Raise your partner to level 2.',s=>Number(s.text('#stats').match(/Nv\.\s*(\d+)/)?.[1])>=2];
const floor = threshold('Reach the second floor of the tower.','#towerStatus, #floorNum',2);
const rally = threshold('Collect a gem on the course.','#gems');
const rotate = ['Drag to rotate the 3D model.',s=>s.dragged.has('model')];
const hunt = threshold('Capture your first creature.','#countPill');
const explore=['Move around the shared world.',s=>s.exists('html[data-luma-moved]')];
const matchPair=threshold('Find your first pair.','#pairs-pill');
const classicPair=threshold('Find your first pair.','#live');
const jump=threshold('Score a point on the track.','#jump-score');
const rules={
  'orilla':['Abrí la sombrilla azul de la playa.',s=>s.exists('#mission[data-sombrilla="abierta"]')],
  'goku-escaleras':threshold('Reach the first summit and recruit Krillin.','#teamCount'),
  'goku-sellos':['Run 100 meters in a trial or collect a race gem.',s=>(s.text('#distance span')==='m' && s.number('#distance')>=100)||s.number('#gemCount b')>0],
  canta:['Send a reaction in a room.',s=>s.exists('#session[data-reacted="true"]:not([hidden])')],
  'amor-rpg':threshold('Make progress on a quest.','#quest-count'),
  'amor-fantasia':threshold('Pick up a collectible.','#nav-count'),
  amor:threshold('Find your first creature.','#collectionCount'),
  nb2:threshold('Score a point.','#nb2-score'),
  nb3:threshold('Score a point.','#nb3-score'),
  huntrix:threshold('Score a point.','#nb3-score'),
  fiuma:explore,fiuma2:explore,fiuma3:explore,
  sumquest:['Move or jump on the course.',s=>['jump','left','right','ArrowUp','ArrowLeft','ArrowRight','Space','KeyW','KeyA','KeyD'].some(x=>s.actions.has(x))],
  territorio:threshold('Claim your first square.','#score-pill'),
  eco:threshold('Copy the first pattern.','#score-pill'),
  carrera:threshold('Complete a sum.','#score-pill'),
  clasifica:threshold('Sort one block correctly.','#score-pill'),
  torre:threshold('Finish a tower.','#score-pill'),
  neon:threshold('Score a point.','#score-pill'),
  puentes:threshold('Complete a bridge.','#score-pill'),
  tateti:['Finish a round with a winner.',s=>/[1-9]/.test(s.text('#score-pill'))],
  copica:threshold('Reach the second pattern.','#level-pill',2),
  pianito:['Play a piano key.',s=>/Tocando/i.test(s.text('#status-pill')) || s.exists('html[data-luma-note]')],
  subida:['Jump to a platform.',s=>s.number('#hudSuma')>=2 || s.actions.has('botonSaltar')],
  nbmemory:matchPair,dificil:matchPair,
  lombriz:threshold('Grow to two blocks.','#score-pill',2),
  memory:classicPair,flash:classicPair,
  atelier:jump,nbjump:jump,
  hallownest:['Defeat an enemy.',s=>/Kills\s*:?\s*[1-9]/i.test(s.text('#hk-stats'))],
  bloques:['Claim five tiles.',s=>s.exists('html[data-luma-claimed]')],
  0:['Make a catch or deliver an item to base.',s=>s.anyNumber('#score > span')],
  1:['Climb the stairs to the second floor.',s=>s.text('#zone').includes('Piso 2')],
  2:threshold('Score 50 points in one round.','#score',50),
  3:threshold('Collect a coin with your partner.','#progress'),
  4:drive,
  5:['Confirm the position of a TV.',s=>s.actions.has('ok') && s.exists('#labels .mark')],
  6:['Finish a full party match.',s=>s.exists('#results:not([hidden])')],
  7:threshold('Save a photo or video to the gallery.','#count'),
  8:threshold('Find your first hidden friend.','#amount'),
  9:['Unlock and select a spell beyond Fire.',s=>/^(Agua|Hielo|Brote|Viento|Explosión|Singularidad|Tornado|Luz)$/.test(s.text('#spellName'))],
  10:['Get a quiz answer right or evolve to Champion.',s=>s.exists('.dxYes') || /^(Campeón|Ultra|Mega)$/.test(s.text('#level'))],
  11:threshold('Raise your power above 5.','#power',6),
  12:['Send all four friends into the sky.',s=>s.text('#status').includes('vuelan') || s.actions.has('fly')],
  13:threshold('Visit two spaces on the tour.','#progressText',2),
  14:['Start a dance routine.',s=>s.exists('#dance[aria-pressed="true"]')],
  15:threshold('Earn a garden stamp.','#sealcount'),
  20:threshold('Earn a garden stamp.','#sealcount'),
  21:coin,22:coin,
  26:['Collect a coin or bank a Dragon Ball.',s=>s.number('#coinsT')>0 || s.number('#bankT')>0],
  27:['Win a round in this arcade game.',s=>s.win],
  28:threshold('Collect your first pickup.','#count'),
  29:level,30:level,31:level,32:level,
  33:threshold('Complete a training mission.','#advance'),
  34:['Deal damage to your rival.',s=>{
    const hp=s.text('#opp .hp > div:last-child > span');
    return /^\d+$/.test(hp) && +hp<85;
  }],
  35:threshold('Collect your first coin.','#bank'),
  36:toy,37:toy,38:toy,
  39:['Collect a piece of fruit in the valley.',s=>s.anyNumber('#bag > span')],
  40:toy,
  41:threshold('Reach the second chapter.','#cnum',2),
  42:threshold('Drive at 30 km/h or faster.','#digits',30),
  43:drive,
  44:['Spend energy on a move.',s=>parseFloat(s.find('#ki')?.style.width)<99],
  45:floor,46:floor,
  47:['Run 100 meters or reach story chapter 2.',s=>{
    const text=s.text('#distance');
    return num(text)>=(text.includes('historia')?2:100);
  }],
  48:threshold('Complete your first strategy objective.','#mission-tally'),
  50:rally,51:rally,
  52:['Complete your first story objective.',s=>s.number('#stepCount')>=2 || s.exists('#balls i.on')],
  53:['Reach the one-minute mark in the film.',s=>Number(s.find('#filmSeek')?.value)>=60],
  54:['Preview at least five seconds of your scene.',s=>Number(s.find('#d-seek')?.value)>=5],
  57:['Answer a lesson question correctly.',s=>s.text('#feedback').includes('✅')],
  59:['Answer a film quiz question correctly.',s=>s.exists('.correct') && s.text('#feedback').includes('Correcto')],
  60:rotate,62:rotate,
  63:['Explore two different activity filters.',s=>s.filters.size>=2],
  64:['Move an activity card or rotate the cube.',s=>s.dragged.has('card') || s.dragged.has('cube')],
  65:threshold('Add a second creature to your collection.','#dexCount',2),
  74:['Capture a creature in camera or practice mode.',s=>s.number('#headerCount')>0 || s.number('#practiceCount')>0],
  75:hunt,76:hunt,
  77:threshold('Discover a creature with the scanner.','#collectionCount'),
  80:threshold('Catch a piece of food.','#meat',10),
  97:['Capture a monster or preview two species.',s=>s.number('#collectionCount')>0 || s.species.size>=2],
  'gh-fusion':threshold('Merge a matching pair.','#score'),
  'gh-memoria':threshold('Find a matching pair.','#pairs'),
  'gh-tateti':['Complete a round with three in a row.',s=>s.exists('#grid .cell.win')],
  'gh-quien':threshold('Identify a silhouette correctly.','#score'),
  'gh-snake':threshold('Eat your first egg.','#score'),
  'gh-aventura':threshold('Find your first hidden partner.','#count'),
  'gh-lucha':['Finish a round with a winner.',s=>s.exists('.rounds .won')],
  'gh-ludo':threshold('Roll the die to start a turn.','#dice'),
  'gh-salta':threshold('Travel 10 meters.','#dist',10)
};
const fallback=['Use three different game controls.',s=>s.actions.size>=3];
function rule(g){return (Object.hasOwn(rules,g.id) && rules[g.id]) || rules[g.n] || fallback;}
export function objective(g){return rule(g)[0];}

export function track(frame,g,award){
  let doc,win;
  try {doc=frame.contentDocument;win=frame.contentWindow;}
  catch {return ()=>{};}
  if(!doc || !win) return ()=>{};
  const controller=new AbortController(), earned=new Set(), moves=new Map(), held=new Set();
  const listen=(el,name,fn)=>el.addEventListener(name,fn,{capture:true,passive:true,signal:controller.signal});
  const test=rule(g)[1];
  const find=selector=>doc.querySelector(selector);
  const text=selector=>(find(selector)?.textContent || '').trim();
  const status={
    find,text,exists:selector=>!!find(selector),number:selector=>num(text(selector)),
    anyNumber:selector=>Array.from(doc.querySelectorAll(selector)).some(el=>num(el.textContent)>0),
    actions:new Set(),dragged:new Set(),filters:new Set(),species:new Set(),win:false
  };
  let started=false, onscreen=true, elapsed=0, last=performance.now(), active=0, disposed=false;
  function unlock(key){
    if(disposed || earned.has(key)) return;
    earned.add(key);
    try {Promise.resolve(award(key)).catch(()=>earned.delete(key));}
    catch {earned.delete(key);}
  }
  const interactive=()=>!document.hidden && !doc.hidden && (onscreen || document.fullscreenElement);
  function input(e){
    if(!e.isTrusted || !interactive() || e.altKey || e.ctrlKey || e.metaKey) return;
    if(e.type==='keydown' && /^(Tab|Shift|Escape|Control|Alt|Meta|CapsLock|F\d+)$/.test(e.key)) return;
    const target=e.target;
    if(target?.closest?.('a[href], input[type="text"], textarea, [contenteditable=true], #help, #sound, #mute, #pause, #full, #back, #exit, #close')) return;
    if(e.type==='keydown') held.add(e.code);
    if(e.type==='pointerdown') {
      const drag=target?.closest?.('model-viewer')?'model':target?.closest?.('.movable-card')?'card':target?.closest?.('#valuesCube')?'cube':'';
      moves.set(e.pointerId,{x:e.clientX,y:e.clientY,drag});
    }
    const filter=target?.closest?.('[data-filter]');
    if(filter) status.filters.add(filter.dataset.filter);
    const action=target?.closest?.('button,[role="button"]')?.id || target?.closest?.('[data-action]')?.dataset.action || e.code;
    if(action) status.actions.add(action);
    active=performance.now();
    if(!started) {started=true;last=active;unlock('first');}
  }
  function clearHeld(){held.clear();moves.clear();}
  listen(win,'pointerdown',input);
  listen(win,'keydown',input);
  listen(win,'click',input);
  listen(win,'keyup',e=>held.delete(e.code));
  listen(win,'pointermove',e=>{
    const p=moves.get(e.pointerId);
    if(!p || !e.isTrusted) return;
    active=performance.now();
    if(p.drag && Math.hypot(e.clientX-p.x,e.clientY-p.y)>18) status.dragged.add(p.drag);
  });
  for(const event of ['pointercancel','pointerup']) listen(win,event,e=>moves.delete(e.pointerId));
  listen(win,'blur',clearHeld);
  listen(document,'visibilitychange',()=>{clearHeld();last=performance.now();if(document.hidden) active=-Infinity;});
  if(Number(g.n)===27) listen(window,'message',e=>{
    if(e.source===win && e.origin===location.origin && e.data?.type==='luma:win' && (!g.sub || e.data.id===g.sub)) {
      status.win=true;if(started) unlock('task');
    }
  });
  let observer;
  if(typeof IntersectionObserver!=='undefined'){
    observer=new IntersectionObserver(entries=>{onscreen=!!entries[0]?.isIntersecting;});
    observer.observe(frame);
  }
  function stop(){
    disposed=true;controller.abort();observer?.disconnect();clearInterval(timer);
  }
  const timer=setInterval(()=>{
    if(!frame.isConnected || frame.contentDocument!==doc || earned.size===3) {stop();return;}
    const now=performance.now(), step=Math.min(1400,now-last); last=now;
    if(!started || !interactive()) return;
    if(!earned.has('task')){
      if(Number(g.n)===97 && text('#monsterName')) status.species.add(text('#monsterName'));
      if(test(status)) unlock('task');
    }
    // Foreground gameplay only. A held control counts, parking on a menu does not.
    const focused=document.activeElement===frame || document.fullscreenElement===frame;
    if(focused && (now-active<=45000 || held.size || moves.size)){
      elapsed+=step;
      if(elapsed>=180000) unlock('three');
    }
  },300);
  return stop;
}
