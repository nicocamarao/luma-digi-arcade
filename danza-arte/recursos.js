function kiriNet(id,onPacket,onStatus){
 const WIRE=window.studioRealtime;
 const validId=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,64}$/.test(x);
 const record=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
 const validMsg=x=>record(x)&&typeof x.type==='string'&&/^[a-zA-Z0-9_.:-]{1,40}$/.test(x.type);
 if(!validId(id))throw new TypeError('Identificador inválido');
 let active=null,seq=0,state='',suspended='',listening=false;
 const status=s=>{if(s!==state){state=s;onStatus(s)}};
 const isOffline=()=>globalThis.navigator?.onLine===false;
 const isHidden=()=>globalThis.document?.hidden===true;
 const now=()=>performance.now();
 function accept(n,env){
  if(n!==active||!record(env)||env.id===id||!validId(env.id)||
     !Number.isSafeInteger(env.seq)||env.seq<1||!validMsg(env.msg))return;
  if((n.seen.get(env.id)||0)>=env.seq)return;
  // A forged peer cannot grow the replay cache indefinitely.
  if(n.seen.size>=128&&!n.seen.has(env.id))n.seen.delete(n.seen.keys().next().value);
  n.seen.delete(env.id);n.seen.set(env.id,env.seq);
  onPacket(env.id,env.msg);
 }
 function parse(raw){
  if(typeof raw!=='string'||raw.length>16500)return;
  try{return JSON.parse(raw,(k,v)=>{
   if(k==='__proto__'||k==='constructor'||k==='prototype'||typeof v==='number'&&!Number.isFinite(v))throw 0;
   return v;
  })}catch{}
 }
 function packet(n,event,payload,topic=n.topic){
  if(n.ws?.readyState!==1)return false;
  try{
   n.ws.send(JSON.stringify({topic,event,payload,ref:String(++n.ref),join_ref:topic===n.topic?'1':null}));
   return true;
  }catch{return false}
 }
 function send(msg){
  const n=active;
  if(!n||!validMsg(msg))return false;
  const data={id,seq:++seq,msg};
  let raw;try{raw=JSON.stringify(data)}catch{return false}
  if(raw.length>16000)return false;
  let ok=false;
  if(n.bc)try{n.bc.postMessage(raw);ok=true}catch{}
  if(n.ready&&n.ws?.bufferedAmount<60000){
   if(packet(n,'broadcast',{type:'broadcast',event:'kiri',payload:data}))ok=true;
   else retry(n);
  }
  n.lastType=msg.type;
  return ok;
 }
 function closeSocket(n){
  clearInterval(n.beat);clearTimeout(n.timeout);clearTimeout(n.retry);
  const ws=n.ws;
  if(n.ready)packet(n,'phx_leave',{});
  n.ws=null;n.ready=false;
  if(ws){
   ws.onopen=ws.onmessage=ws.onclose=ws.onerror=null;
   try{ws.close()}catch{}
  }
 }
 function retry(n){
  if(active!==n)return;
  closeSocket(n);
  const wait=Math.min(20000,1300*1.8**Math.min(6,n.fails++));
  if(!isHidden()&&!isOffline()&&typeof WebSocket==='function')
   n.retry=setTimeout(()=>connect(n),wait+Math.random()*370);
  status('local');
 }
 function beat(n){
  if(n!==active||!n.ws)return;
  if(now()-n.rx>47000||!packet(n,'heartbeat',{},'phoenix'))retry(n);
 }
 function connect(n){
  if(n!==active||n.ws)return;
  clearTimeout(n.retry);
  if(isOffline()||typeof WebSocket!=='function'){status('local');return}
  status('connecting');
  if(n!==active)return;
  n.ref=0;
  let ws;
  try{ws=n.ws=new WebSocket(WIRE)}catch{return retry(n)}
  const current=()=>active===n&&n.ws===ws;
  n.timeout=setTimeout(()=>{if(current()&&!n.ready)retry(n)},9500);
  ws.onopen=()=>{
   if(!current())return;
   if(!packet(n,'phx_join',{config:{broadcast:{ack:false,self:false},presence:{key:''},postgres_changes:[],private:false}}))return retry(n);
   n.rx=now();n.beat=setInterval(()=>{if(current())beat(n)},16000);
  };
  ws.onclose=ws.onerror=()=>{if(current())retry(n)};
  ws.onmessage=ev=>{
   if(!current())return;
   const m=parse(ev.data);
   if(!record(m))return;
   if(m.topic==='phoenix'&&m.event==='phx_reply'){n.rx=now();return}
   if(m.topic!==n.topic)return;
   n.rx=now();
   if(m.event==='phx_reply'&&!n.ready&&String(m.ref)==='1'){
    if(m.payload?.status!=='ok')return retry(n);
    clearTimeout(n.timeout);n.ready=true;n.fails=0;status('online');
   }else if(m.event==='phx_error'||m.event==='phx_close'||m.event==='system'&&m.payload?.status==='error')retry(n);
   else if(n.ready&&m.event==='broadcast'&&m.payload?.event==='kiri')accept(n,m.payload.payload);
  };
 }
 function stop(){
  const n=active;
  if(!n)return;
  if(n.lastType!=='bye')send({type:'bye'});
  active=null;
  closeSocket(n);
  if(n.bc){n.bc.onmessage=null;try{n.bc.close()}catch{}}
 }
 function wake(){
  const n=active;
  if(!n||isHidden())return;
  if(isOffline()){retry(n);return}
  if(n.ws&&n.ready&&now()-n.rx>47000)closeSocket(n);
  if(!n.ws)connect(n);else if(n.ready)beat(n);
 }
 function offline(){if(active)retry(active)}
 function hide(){if(active){suspended=active.room;stop();status('local')}}
 function show(){if(suspended)join(suspended)}
 function listen(add){
  if(listening===add)return;
  listening=add;
  const op=add?'addEventListener':'removeEventListener';
  globalThis[op]?.('pagehide',hide);globalThis[op]?.('pageshow',show);
  globalThis[op]?.('online',wake);globalThis[op]?.('offline',offline);
  globalThis.document?.[op]?.('visibilitychange',wake);
 }
 function join(room){
  if(typeof room!=='string'||!/^[A-Za-z0-9]{1,48}$/.test(room))return false;
  if(active?.room===room){wake();return true}
  stop();suspended='';listen(true);
  const n=active={room,topic:'realtime:danzaarte_estudio_v2:'+room,seen:new Map(),fails:0,ready:false};
  try{
   n.bc=new BroadcastChannel(n.topic);
   n.bc.onmessage=ev=>{if(n===active)accept(n,parse(ev.data))};
  }catch{}
  connect(n);
  return true;
 }
 function leave(){suspended='';stop();listen(false);status('local')}
 return {join,send,leave,id};
}

window.installStudioAudio=function(catalog){
  'use strict';

  const media=document.getElementById('studio-audio')||document.createElement('audio');
  if(!media.isConnected){media.id='studio-audio';document.body.append(media);}
  media.loop=true;
  media.preload='auto';
  media.setAttribute('playsinline','');
  const callbacks=new Set();
  let state='idle',track=null,formats=[],formatIndex=0,sourceUrl='',epoch=null,syncTimer=0;
  let generation=0,playAttempt=0,pending=false;
  function report(next){
    if(next===state)return;
    state=next;
    for(const cb of [...callbacks]){try{cb(next,track?.index??null);}catch(e){console.error('Audio del estudio',e);}}
  }
  function usableFormats(t){
    const choices=[['mp3','audio/mpeg'],['ogg','audio/ogg; codecs="vorbis"']];
    return choices.filter(([key])=>typeof t[key]==='string'&&t[key].length)
      .sort((a,b)=>Number(!!media.canPlayType(b[1]))-Number(!!media.canPlayType(a[1])));
  }
  function asUrl(data,mime){
    const bytes=atob(data),out=new Uint8Array(bytes.length);
    for(let i=0;i<out.length;i++)out[i]=bytes.charCodeAt(i);
    return URL.createObjectURL(new Blob([out],{type:mime.split(';')[0]}));
  }
  function currentSource(){
    return !!sourceUrl&&(!media.currentSrc||media.currentSrc===sourceUrl);
  }
  function clearSource(){
    ++playAttempt;pending=false;
    if(syncTimer){clearInterval(syncTimer);syncTimer=0;}
    const old=sourceUrl;
    sourceUrl='';
    media.pause();
    media.playbackRate=1;
    media.removeAttribute('src');
    media.load();
    if(old)URL.revokeObjectURL(old);
  }
  function align(initial=false){
    if(epoch===null||!track||!currentSource()||media.readyState<1||media.seeking)return;
    const measured=media.duration,ideal=track.beats*60/track.bpm;
    if(!Number.isFinite(measured)||measured<=0||!(ideal>0))return;
    const elapsed=Math.max(0,(performance.now()-epoch)/1000);
    // The rhythm engine counts musical measures; compressed audio can carry a few milliseconds of padding.
    const target=(elapsed%ideal)*measured/ideal;
    let delta=target-media.currentTime;
    if(delta>measured/2)delta-=measured;
    else if(delta< -measured/2)delta+=measured;
    const drift=Math.abs(delta);
    if(drift>(initial?.14:.65)){
      try{media.currentTime=Math.min(target,Math.max(0,measured-.015));}catch{}
      media.playbackRate=1;
    }else if(drift>.11){
      // Correct small drift over several beats without audible jumps.
      media.playbackRate=1+Math.max(-.018,Math.min(.018,delta/9));
    }else if(media.playbackRate!==1)media.playbackRate=1;
  }
  function retryFormat(stamp){
    if(stamp!==generation||!track)return;
    if(formatIndex+1<formats.length){formatIndex++;loadFormat();return;}
    ++generation;clearSource();report('error');
  }
  function tryPlay(){
    if(!track||!sourceUrl)return;
    const stamp=generation,seq=++playAttempt;
    pending=true;
    function failed(error){
      if(stamp!==generation||seq!==playAttempt||!track)return;
      pending=false;
      if(error?.name==='NotAllowedError'||error?.name==='SecurityError'){
        report('blocked');return;
      }
      if(error?.name==='AbortError'){
        if(media.paused)report('blocked');
        return;
      }
      retryFormat(stamp);
    }
    try{
      // Called in the original tap/click stack, even when the file has not finished decoding.
      const result=media.play();
      if(result?.then)result.then(()=>{
        if(stamp===generation&&seq===playAttempt){pending=false;if(!media.paused)report('playing');}
      },failed);
      else pending=false;
    }catch(e){failed(e);}
  }
  function loadFormat(){
    const stamp=++generation;
    clearSource();report('loading');
    if(!formats[formatIndex]){report('error');return;}
    const [key,mime]=formats[formatIndex];
    try{
      sourceUrl=asUrl(track[key],mime);media.src=sourceUrl;
      // Setting src starts selection; play() starts immediately under user activation.
      tryPlay();
    }catch{retryFormat(stamp);}
  }
  function play(index,anchor=null){
    const next=catalog.find(entry=>entry.index===index);
    if(!next){stop();report('error');return;}
    const time=Number.isFinite(anchor)?anchor:null;
    if(next===track&&sourceUrl&&state!=='error'){
      if(time!==null&&(epoch===null||Math.abs(time-epoch)>70)){epoch=time;align(false);}
      if(state==='blocked'||(!pending&&media.paused)){report('loading');tryPlay();}
      return;
    }
    track=next;epoch=time;formats=usableFormats(next);formatIndex=0;loadFormat();
  }
  function stop(){
    track=null;epoch=null;formats=[];++generation;
    if(sourceUrl||state!=='idle')clearSource();
    report('idle');
  }
  function mute(value){
    media.muted=Boolean(value);
    if(!value&&state==='blocked'&&sourceUrl){report('loading');tryPlay();}
  }
  media.addEventListener('loadedmetadata',()=>{if(track&&currentSource())align(true);});
  media.addEventListener('playing',()=>{
    if(!track||!currentSource()||media.paused)return;
    report('playing');align(false);
    if(!syncTimer)syncTimer=setInterval(()=>{if(state==='playing'&&!media.paused)align(false);},4000);
  });
  media.addEventListener('waiting',()=>{if(track&&currentSource()&&!media.paused&&state==='playing')report('loading');});
  media.addEventListener('pause',()=>{
    if(track&&currentSource()&&media.paused&&!pending&&state==='playing')report('blocked');
  });
  media.addEventListener('error',()=>{if(track&&sourceUrl&&currentSource()&&media.error)retryFormat(generation);});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&state==='playing')align(true);});
  window.academyAudio={
    play,stop,mute,
    onState(fn){if(typeof fn!=='function')return ()=>{};callbacks.add(fn);fn(state,track?.index??null);return ()=>callbacks.delete(fn);},
    get state(){return state;},
    get tracks(){return catalog;}
  };
};

// The December 23 build already carries the studio's licensed music and artwork.
// Read only its static data, without starting a second instance of the game.
window.studioReady = (async () => {
  const response = await fetch('estudio-20261223.html', {mode:'same-origin'});
  if (!response.ok) throw new Error('No se pudo leer el archivo del estudio');
  const text = await response.text();
  const fonts = text.match(/data:font\/woff;base64,[A-Za-z0-9+/=]+/g);
  const image = text.match(/data:image\/png;base64,[A-Za-z0-9+/=]+/);
  const media = text.match(/^  const catalog=(.*);$/m);
  const network = text.match(/const WIRE="(wss:\/\/[a-z0-9]+\.supabase\.co\/realtime\/v1\/websocket[^"]+)"/);
  if (!media || !network || !image || !fonts || fonts.length !== 2) throw new Error('Faltan recursos del estudio');
  const tracks = JSON.parse(media[1]);
  if (!Array.isArray(tracks) || tracks.length !== 9) throw new Error('Estilos incompletos');
  for (const [i, family] of ['Cond','Body'].entries()) {
    const font = new FontFace(family, 'url(' + fonts[i] + ')');
    document.fonts.add(font);
    font.load().catch(()=>{});
  }
  for (const logo of document.querySelectorAll('#brandimg,#loading img')) {
    logo.src = image[0];
    logo.hidden = false;
  }
  window.studioRealtime = network[1];
  window.installStudioAudio(tracks);
  return true;
})().catch(error => {
  console.error(error);
  document.getElementById('loading').hidden = true;
  const panel = document.getElementById('error');
  panel.hidden = false;
  panel.querySelector('p').textContent = 'No se pudo cargar el estudio. Revisá tu conexión y volvé a intentar.';
  return false;
});
