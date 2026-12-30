// Sunset Drive · Radio Sunset. Un único reloj de audio para la radio y las voces.
function crearRadioSunset({$,enabled,state,mission,notify,wake,toggleMaster}){
 const temas=[
  ['rambla','La rambla','Synthwave'],
  ['sur','Barrio Sur','Candombe funk'],
  ['noche','Montevideo de noche','House']
 ]
 const frases={
  '¡Gracias, gente!':'graciasRolo','¡Che, pará! ¡Devolveme la lata!':'lata',
  '¡Ey, ladrón! ¡Me robó!':'ladron','¡Ey! ¿Qué te pasa?':'protesta',
  '¡Ey, me robó el celular!':'celular','Usted está arrestado.':'arresto',
  '¡Policía de Montevideo! ¡Manos en alto!':'patrulla',
  '¡Hola!':'hola','¿Una moneda?':'moneda','¿Me ayudás, mijito?':'mijito',
  '¡Qué divertido! Jugaría todo el día.':'jugar',
  'Comprá lo que quieras y, cuando termines, pagá en la caja.':'compra',
  '¡Gracias! La canasta va al comedor del barrio.':'donar','¡Gracias por tu compra! Ya podés salir.':'pago',
  '¿Cómo anda, mijito?':'juan','¡Gracias por darme una mano!':'mano',
  'Se me cayó la billetera. ¿Me ayudás a encontrarla?':'perdida','¡Esa es! Muchas gracias.':'billetera',
  'Muchas gracias, m’hijo. ¡Que tengas un lindo día!':'cruce','Vamos por la otra cebra.':'cebra',
  'Dame la patita… ¡ya te saco!':'perrito','¡No encuentro mi pelota!':'pelota',
  '¿Me ayudás? Perdí mi pelota en esta cuadra.':'cuadra',
  '¿Me ayudás a buscar mi pelota? Se fue hacia el mar.':'mar','¡Era esa! ¡Muchas gracias!':'gol'
 }
 const originals=new Set(['ladron','protesta','celular','arresto','patrulla','hola','moneda','mijito','jugar'])
 let ac,ambiente,fx,voces,musica,master
 let prefs={index:0,music:40,fx:90,voice:100,radio:true,news:true}
 const key='sunset.radio.1'
 try{
  const s=JSON.parse(localStorage.getItem(key))||{}
  for(const k in prefs)if(typeof s[k]===typeof prefs[k]&&(typeof s[k]==='boolean'||Number.isInteger(s[k])&&s[k]>=0&&s[k]<=(k==='index'?2:100)))prefs[k]=s[k]
 }catch{}
 const save=()=>{try{localStorage.setItem(key,JSON.stringify(prefs))}catch{}}
 const cache=new Map(),ready=new Map()
 let track=null,offset=0,pending=null,errors=0,retry=0,clip=null,backlog=[],hitIndex=0
 let next=24,previous=null,edition=null,sequence=0,started=false,quietUntil=0,requested=false,preparing=false
 const visible=()=>!document.hidden&&enabled()
 const playing=()=>started&&visible()&&state()==='drive'
 const ramp=(param,value,time=.04)=>param.setTargetAtTime(value,ac.currentTime,time)
 function mix(){
  if(!ac)return
  const talking=!!clip||!!edition
  ramp(master.gain,visible()?1:0,.009)
  ramp(ambiente.gain,prefs.fx*.01*(talking ? .25 : .78))
  ramp(fx.gain,prefs.fx*.01)
  ramp(voces.gain,prefs.voice*.01)
  escenario(talking)
 }
 let vivo=null,cerca=0,ultimoChoque=-10
 function choque(severity=.6){
  if(!ac||!playing()||!ready.has('calle'))return false
  if(ac.currentTime-ultimoChoque<.125)return true
  ultimoChoque=ac.currentTime
  const g=ac.createGain()
  g.gain.value=.7+Math.min(1,Math.abs(severity))*.35;g.connect(fx)
  const n=cut('choque',g,ac.currentTime,.96+Math.random()*.1)
  if(!n){g.disconnect();return false}
  n.onended=()=>{n.disconnect();g.disconnect()}
  return true
 }
 function escenario(talking){
  const level=vivo?cerca:0,base=prefs.music*.01
  ramp(musica.gain,base*(1-level)*(talking ? .19 : 1),talking ? .043 : .14)
  if(vivo){
   const live=level*(prefs.radio?1:0)
   ramp(vivo[0].g.gain,live*base*(talking ? .13 : 1),.09)
   ramp(vivo[1].g.gain,live*prefs.voice*.007*(talking||!prefs.music?0:1),.045)
  }
 }
 function esquina(distancia){
  if(!ac)return
  const level=playing()?Math.min(1,Math.max(0,(7.4-distancia)/4.5)):0
  if(level&&!vivo){
   const archivos=['rolo','pregones']
   if(archivos.every(name=>ready.has(name))){
    const when=ac.currentTime+.03
    vivo=archivos.map(name=>{
     const n=ac.createBufferSource(),g=ac.createGain()
     n.buffer=ready.get(name);n.loop=true;n.loopEnd=32;g.gain.value=0
     n.connect(g);g.connect(master);n.start(when);return {n,g}
    })
   }else{
    if(ac.currentTime>(esquina.prox||0)){archivos.forEach(load);esquina.prox=ac.currentTime+12}
    return
   }
  }
  if(!level&&vivo){
   for(const {n,g} of vivo){
    ramp(g.gain,0,.035);n.stop(ac.currentTime+.19)
    n.onended=()=>{n.disconnect();g.disconnect()}
   }
   vivo=null
  }
  if(cerca!==level){cerca=level;escenario(!!clip||!!edition)}
 }
 function load(name){
  if(!ac)return Promise.resolve(null)
  if(cache.has(name))return cache.get(name)
  const context=ac
  const url=name.startsWith('@')?name.slice(1)+'.mp3?v=6':'radio/'+name+'.mp3?v=12'
  async function obtain(){
   for(let i=0;i<2;i++){
    const c=new AbortController(),timer=setTimeout(()=>c.abort(),i?9000:4500)
    try{
     const res=await fetch(url,{signal:c.signal,cache:i?'reload':'default'})
     if(!res.ok)throw Error('HTTP '+res.status)
     const data=await res.arrayBuffer()
     return await new Promise((ok,no)=>context.decodeAudioData(data,ok,no))
    }catch{}finally{clearTimeout(timer)}
   }
   return null
  }
  const job=obtain().then(b=>{
   if(cache.get(name)===job){if(b)ready.set(name,b);else cache.delete(name)}
   return b
  })
  cache.set(name,job)
  return job
 }
 function attach(context){
  ac=context
  const limiter=ac.createDynamicsCompressor()
  limiter.threshold.value=-6;limiter.knee.value=7;limiter.ratio.value=10;limiter.attack.value=.003;limiter.release.value=.16
  master=ac.createGain();master.connect(limiter);limiter.connect(ac.destination)
  function bus(){const g=ac.createGain();g.connect(master);return g}
  ambiente=bus();fx=bus();voces=bus();musica=bus()
  mix()
  load('impactos');load('calle');load('voces');load(temas[prefs.index][0])
  return {ambiente,fx}
 }
 function cut(name,bus,when=ac.currentTime,speed=1){
  const [bank,start,length]=cortesFM[name]||[]
  const buffer=ready.get(bank)
  if(!buffer||buffer.duration<start+length-.03)return null
  const node=ac.createBufferSource()
  node.buffer=buffer;node.playbackRate.value=speed;node.connect(bus)
  node.onended=()=>node.disconnect()
  node.start(when,start,length)
  return node
 }
 function golpe(){
  if(!ac||!playing())return false
  if(!ready.has('impactos')){load('impactos');return false}
  return !!cut('golpe'+(hitIndex++%3),fx,ac.currentTime,.97+Math.random()*.07)
 }
 // El desplazamiento se conserva incluso al pausar durante el boletín.
 function stopTrack(fade=.07){
  const t=track
  if(!t)return
  const now=ac.currentTime
  track=null
  offset=Math.min(t.node.buffer.duration,Math.max(0,now+fade-t.at))
  t.g.gain.cancelScheduledValues(now)
  t.g.gain.setValueAtTime(t.g.gain.value,now)
  t.g.gain.linearRampToValueAtTime(0,now+fade+.001)
  t.node.stop(now+fade+.005)
 }
 function playTrack(){
  if(!ac||!playing()||!prefs.radio||!prefs.music||edition||track||pending||retry>ac.currentTime)return
  const name=temas[prefs.index][0]
  const b=ready.get(name)
  if(!b){
   const request=pending=load(name)
   request.then(buf=>{
    if(request!==pending)return
    pending=null
    if(buf){errors=0;playTrack()}
    else if(++errors<temas.length)select(1,false)
    else{errors=0;retry=ac.currentTime+12;render()}
   })
   return
  }
  if(offset>=b.duration-.04){select(1,false);return}
  const node=ac.createBufferSource(),g=ac.createGain(),now=ac.currentTime
  node.buffer=b;node.connect(g);g.connect(musica)
  g.gain.setValueAtTime(0,now);g.gain.linearRampToValueAtTime(1,now+.38)
  track={node,g,at:now-offset}
  node.onended=()=>{
   node.disconnect();g.disconnect()
   if(track?.node===node){track=null;select(1,false)}
  }
  node.start(now,offset);render()
 }
 function select(delta,user=true){
  stopTrack();offset=0;pending=null;retry=0
  const old=temas[prefs.index][0]
  cache.delete(old);ready.delete(old)
  prefs.index=(prefs.index+delta+temas.length)%temas.length
  if(user){
   errors=0;prefs.radio=true
   if(!prefs.music)prefs.music=40
   ensureSound()
   if($('fmPanel').hidden)notify('Radio Sunset · '+temas[prefs.index][1])
  }
  save();mix();playTrack();render()
 }
 function show(q){
  const box=$('sdTalk')
  box.hidden=false;box.dataset.radio=q.radio?'yes':'no'
  $('sdWho').textContent=q.who;$('sdWords').textContent=q.words
  $('sdLoot').textContent=q.bonus||'';$('sdLoot').hidden=!q.bonus
  quietUntil=(ac?.currentTime||0)+Math.max(2.65,q.words.length/17)
  clearTimeout(show.timer)
  if(!ac||!enabled())show.timer=setTimeout(()=>{if(!clip)box.hidden=true},3200)
 }
 function stopClip(){
  const old=clip
  clip=null
  if(old?.node){old.node.onended=null;try{old.node.stop();old.node.disconnect()}catch{}}
  if(old?.tts)try{window.speechSynthesis.cancel()}catch{}
  clearTimeout(old?.timer)
 }
 function endLine(q){
  if(q!==clip)return
  stopClip()
  quietUntil=Math.max(quietUntil,ac.currentTime+.22)
  if(q.radio&&playing())q.cue?.()
  mix();speakNext()
 }
 function fallback(q){
  // Sólo para los diálogos si no se pudo descargar ninguna grabación.
  if(q!==clip)return
  try{
   const s=window.speechSynthesis
   if(!s||!window.SpeechSynthesisUtterance)throw Error()
   const msg=new SpeechSynthesisUtterance(q.words),voices=s.getVoices()
   const voice=['es-UY','es-AR','es-419','es'].map(l=>voices.find(v=>v.lang.replace('_','-').startsWith(l))).find(Boolean)
   if(voice)msg.voice=voice
   msg.lang=voice?.lang||'es-UY';msg.volume=prefs.voice*.01
   q.tts=msg;msg.onend=msg.onerror=()=>endLine(q)
   q.timer=setTimeout(()=>endLine(q),9000);s.speak(msg)
  }catch{q.timer=setTimeout(()=>endLine(q),1900)}
 }
 async function speakNext(){
  if(edition||clip||!backlog.length||!visible()||!['drive','journal'].includes(state()))return
  const q=clip=backlog.shift()
  show(q);mix()
  if(!prefs.voice)return endLine(q)
  const bank=cortesFM[q.name]?.[0]||'voces'
  if(!ready.has(bank))await load(bank)
  if(q!==clip)return
  if(q.radio)q.cue?.()
  const at=ac.currentTime+(q.radio ? .105 : .01)
  let node=cut(q.name,voces,at)
  if(!node&&originals.has(q.name)){
   const b=await load('@'+q.name)
   if(q!==clip)return
   if(b){node=ac.createBufferSource();node.buffer=b;node.connect(voces);node.start()}
  }
  if(!node)return fallback(q)
  q.node=node
  node.onended=()=>{node.disconnect();endLine(q)}
 }
 function say(who,words,radio,bonus,cue){
  const name=frases[words],q={name,words,who,radio,bonus,cue}
  if(!ac||!visible()||prefs.voice===0){if(edition)endEdition(true);show(q);return}
  if(clip?.words===words||backlog.some(a=>a.words===words))return
  const priority={arresto:5,lata:4,ladron:4,celular:4,protesta:3,patrulla:2,hola:0,moneda:0}
  q.rank=priority[name]??1
  // Un saludo puede esperar. Un robo o una acción del jugador toman la palabra.
  if(edition&&q.rank>0)endEdition(true)
  if(q.rank===0&&clip?.rank>=3)return
  if(q.rank>=4){
   backlog=backlog.filter(a=>a.rank>=3)
   if(clip&&(clip.rank<3||name==='arresto'))stopClip()
  }
  if(name==='arresto')backlog=[]
  if(name==='pago'||name==='donar'){
   backlog=backlog.filter(a=>a.name!=='compra')
   if(clip?.name==='compra')stopClip()
  }
  backlog.push(q);backlog.sort((a,b)=>b.rank-a.rank)
  if(backlog.length>4)backlog.pop()
  speakNext()
 }
 function endEdition(interrupted=false){
  if(!edition)return
  for(const node of edition.nodes){try{node.stop();node.disconnect()}catch{}}
  edition=null;$('fmFlash').hidden=true
  if(interrupted)next=22
  mix();render()
  if(!interrupted){speakNext();playTrack()}
 }
 function bulletin(manual=false,loaded=false){
  const q=mission()
  if(!q){if(manual)notify('No hay misiones pendientes');next=25;requested=false;return}
  if(!ac||edition||preparing||!playing())return
  if(clip||backlog.length||!manual&&q.busy){
   if(manual&&!requested)notify('Boletín al terminar el diálogo')
   if(manual)requested=true
   next=manual ? .4 : 3
   return
  }
  const id='fm_'+q.id,spoken=!!cortesFM[id]
  if(!loaded&&(!ready.has('voces')||spoken&&!ready.has('boletines'))){
   const task=preparing=Promise.all([load('voces'),spoken&&load('boletines')])
   task.then(()=>{
    if(preparing!==task)return
    preparing=false
    if(playing()&&(prefs.news||manual))bulletin(manual,true)
   })
   return
  }
  requested=false
  const intro='fm'+(sequence++%3)
  $('sdTalk').hidden=true
  stopTrack(.20)
  const start=ac.currentTime+.23, nodes=[]
  let end=start
  function part(name){
   const node=cut(name,voces,end)
   if(node){nodes.push(node);end+=cortesFM[name][2]+.07}
  }
  part(intro)
  if(spoken)part(id)
  end=Math.max(end,start+4.9)
  if(!spoken)part('fm3')
  edition={nodes,end,id:q.id}
  $('fmTitle').textContent=q.title
  $('fmText').textContent=titularesFM[q.id]
  $('fmFlash').hidden=false
  next=86;mix();render()
 }
 function tick(){
  if(!ac||!playing())return
  const now=ac.currentTime,delta=previous==null?0:Math.max(0,now-previous)
  previous=now
  if(!clip&&now>quietUntil&&!$('sdTalk').hidden)$('sdTalk').hidden=true
  if(edition){
   if(mission()?.id!==edition.id)endEdition(true)
   else if(now>=edition.end)endEdition()
  }else{
   if(!clip&&backlog.length)speakNext()
   if(prefs.news||requested){
    next-=delta
    if(next<8&&!cache.has('boletines')&&cortesFM['fm_'+mission()?.id])load('boletines')
    if(next<=0&&now>=quietUntil)bulletin(requested)
   }
   playTrack()
  }
 }
 function silence(){
  backlog=[];stopClip();endEdition(true);clearTimeout(show.timer)
  quietUntil=0;$('sdTalk').hidden=true
  mix()
 }
 function hold(journal=false){
  started=false;esquina(Infinity);previous=null;requested=preparing=false;stopTrack(.025);panel(false)
  if(!journal){
   // La pausa real retoma las frases pendientes al pulsar Continuar.
   if(state()==='pause'&&enabled()){
    if(clip)backlog.unshift({...clip,node:null,tts:null,timer:null})
    stopClip();endEdition(true);mix()
   }else silence()
  }else endEdition(true)
 }
 function begin(reset=false){
  if(reset){next=24;sequence=0;previous=null}
  started=true
  if(!ac)return
  mix();playTrack();speakNext()
 }
 function render(){
  const [,name,kind]=temas[prefs.index]
  $('fmName').textContent=name
  $('fmType').textContent=!enabled()?'Juego silenciado':edition?'Boletín de misión':!prefs.radio||!prefs.music?'Música apagada':retry>(ac?.currentTime||0)?'Reconectando…':kind
  $('fmPower').textContent=prefs.radio?'Apagar música':'Prender música'
  $('fmPower').setAttribute('aria-pressed',String(prefs.radio))
  $('fmNews').checked=prefs.news
  $('fmNow').disabled=!!edition
  $('fmOpen').classList.toggle('on',enabled()&&prefs.radio&&!!prefs.music)
  for(const k of ['music','fx','voice']){
   $('fm'+k).value=prefs[k]
   $('fm'+k+'Val').textContent=prefs[k]+'%'
  }
 }
 function ensureSound(){if(!enabled())toggleMaster();else wake()}
 function panel(open){
  $('fmPanel').hidden=!open;$('fmOpen').setAttribute('aria-expanded',String(open))
  if(open)render()
 }
 function ask(){
  ensureSound();panel(false)
  if(!prefs.voice)notify('Voces en silencio · Subí el volumen en la radio')
  bulletin(true)
 }
 $('fmOpen').onclick=()=>panel($('fmPanel').hidden)
 $('fmClose').onclick=()=>{panel(false);$('fmOpen').focus()}
 $('fmPrev').onclick=()=>select(-1)
 $('fmNext').onclick=()=>select(1)
 $('fmNow').onclick=ask
 $('fmPower').onclick=()=>{
  prefs.radio=!prefs.radio
  if(prefs.radio){ensureSound();if(!prefs.music)prefs.music=40;mix();playTrack()}
  else stopTrack(.18)
  save();render()
 }
 $('fmNews').onchange=e=>{
  prefs.news=e.target.checked;next=24
  if(!prefs.news){requested=preparing=false;endEdition()}
  save();render()
 }
 for(const k of ['music','fx','voice'])$('fm'+k).oninput=e=>{
  prefs[k]=+e.target.value
  if(prefs[k])ensureSound()
  if(k==='music'){if(prefs.music){prefs.radio=true;playTrack()}else stopTrack(.05)}
  mix();save();render()
 }
 document.addEventListener('pointerdown',e=>{
  if(!$('fmPanel').hidden&&!$('fmPanel').contains(e.target)&&!$('fmOpen').contains(e.target))panel(false)
 },true)
 function keypress(e){
  if(!e.repeat&&e.code==='KeyN'){select(1);return true}
  if(!e.repeat&&e.code==='KeyB'){ask();return true}
  if(!$('fmPanel').hidden&&e.code==='Escape'){panel(false);return true}
  return !$('fmPanel').hidden&&e.target.tagName==='INPUT'&&['Space','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.code)
 }
 render()
 return {attach,say,silence,hold,begin,tick,golpe,choque,esquina,render,keypress,voiceBusy:()=>!!clip}
}
