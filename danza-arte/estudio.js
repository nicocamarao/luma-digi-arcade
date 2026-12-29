(async function () {
'use strict';
if (!await window.studioReady) return;


const $=id=>document.getElementById(id), T=THREE, audio=window.academyAudio;
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)), angle=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
const icon=n=>'<svg aria-hidden="true"><use href="#i-'+n+'"/></svg>';
const styles=[
 {name:'Salsa',bpm:104,cue:'Paso básico y vuelta',pattern:[3,1,2,1,3,1,2,1]},
 {name:'Bachata',bpm:114,cue:'Tres pasos y toque de cadera',pattern:[2,1,1,3,2,1,1,3]},
 {name:'Flamenco',bpm:108,cue:'Marcaje y braceo',pattern:[3,1,2,3,1,2,3,1]},
 {name:'Ballet',bpm:84,cue:'Plié y port de bras',pattern:[3,1,1,2,3,1,1,2]},
 {name:'K-pop',bpm:118,cue:'Acentos de brazos y cambios de pose',pattern:[3,1,2,3,1,3,2,1]},
 {name:'Pop dance',bpm:116,cue:'Paso lateral y giro de hombros',pattern:[2,1,3,1,2,1,3,1]},
 {name:'Gymdance',bpm:128,cue:'Rodilla arriba y brazos en diagonal',pattern:[3,2,3,2,3,2,3,2]},
 {name:'Danza árabe',bpm:96,cue:'Ondulación y acentos de cadera',pattern:[3,1,3,2,1,2,3,1]},
 {name:'Salsa On2',bpm:104,cue:'Marcá el cambio de peso en el 2 y el 6',pattern:[1,3,2,1,1,3,2,1]}
];
const storage={get(k,f){try{return JSON.parse(localStorage.getItem('danzaarte-v1-'+k))??f}catch{return f}},set(k,v){try{localStorage.setItem('danzaarte-v1-'+k,JSON.stringify(v))}catch{}}};
const u=crypto.getRandomValues(new Uint32Array(2)),id='d'+u[0].toString(36)+u[1].toString(36);
const validIndex=(n,max)=>Number.isInteger(n)&&n>=0&&n<max;
const cleanName=n=>typeof n==='string'?Array.from(n.replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g,'').trim()).slice(0,20).join(''):'';
const saved=storage.get('perfil',{})||{};
let appearance={name:cleanName(saved.name)||('Bailarina '+String(u[0]%90+10)),look:validIndex(saved.look,6)?saved.look:u[0]%6,palette:validIndex(saved.palette,6)?saved.palette:u[1]%6,age:saved.age===0?0:1};
let room=storage.get('sala','ACADEMIA');if(typeof room!=='string'||!/^[A-Z0-9]{1,16}$/.test(room))room='ACADEMIA';
let muted=storage.get('mute',false)===true,choice=storage.get('estilo',0),netStatus='connecting',session=null,net=null,panels=null;
if(!validIndex(choice,9))choice=0;
let held=false,trick=0,lastTrick=0,trickStart=0;
const ownSteps=window.createDanceSteps(), danceSteps=window.createDanceSteps();
window.installDanceKeys();
const stepButtons=Array.from(document.querySelectorAll('#step-pad [data-step]'));
const arrows=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'];
const directionWords=['Arriba','Derecha','Abajo','Izquierda','1','2','3','4'];
let lastStepDisplay='';
let toastTimer=0;function toast(s){$('toast').textContent=s;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,3100)}
function updateSound(){
 const audible=!muted&&['playing','loading'].includes(audio.state);
 const command=audible?'Silenciar música':'Escuchar música';
 $('sound').innerHTML=icon(audible?'volume':'mute');
 $('sound').setAttribute('aria-label',command);$('sound').title=command;
 $('listen').hidden=audible;
 $('listen').textContent=audio.state==='blocked'?'Activar música':audio.state==='error'?'Reintentar música':'Escuchar música';
}
function listen(){
 muted=false;storage.set('mute',false);audio.mute(false);
 audio.play(session?.style??choice,session?.start??null);
 updateSound();
}

let world,renderer,camera,scene,avatar,shadowMat;
try{
 await $('brandimg').decode().catch(()=>{});window.academyLogo=$('brandimg');
 renderer=new T.WebGLRenderer({canvas:$('view'),antialias:true,alpha:false,powerPreference:'high-performance'});
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.65));renderer.outputColorSpace=T.SRGBColorSpace;
 scene=new T.Scene();scene.background=new T.Color(0xb6aebe);
 camera=new T.PerspectiveCamera(57,1,.065,120);
 world=window.buildAcademy(T,scene);
 if(!scene.getObjectByProperty('isLight',true)){scene.add(new T.HemisphereLight(0xfff3df,0xbca4a0,2));const sun=new T.DirectionalLight(0xffeacf,1.25);sun.position.set(-8,14,6);scene.add(sun)}
}catch(err){console.error(err);$('loading').hidden=true;$('error').hidden=false;return}
const spawn=world.spawn, player={x:spawn.x,y:0,z:spawn.z,yaw:spawn.yaw||0,walk:0};
let camYaw=player.yaw,camLift=.78,distance=3.45,elapsed=0;
let moving=false,closed=false,nextState=0,nextUi=0,lastFrame=performance.now(),frameIndex=0,steadyFrames=0;
const peers=new Map(),keys=new Set(),gesture={x:0,y:0,stick:null,drag:null,lastX:0,lastY:0};
const touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0;if(touch)document.body.classList.add('touch');
const cameraAim=new T.Vector3(),cameraPos=new T.Vector3();
function shadowTexture(){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,1,32,32,31);r.addColorStop(0,'rgba(37,21,40,.4)');r.addColorStop(.55,'rgba(40,20,35,.20)');r.addColorStop(1,'rgba(40,20,35,0)');g.fillStyle=r;g.fillRect(0,0,64,64);const m=new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});return m}
shadowMat=shadowTexture();const shadowGeo=new T.PlaneGeometry(1,1);
function figure(look,palette,age=1){const a=window.makeDancer(T,{look,palette,age});const s=new T.Mesh(shadowGeo,shadowMat);s.rotation.x=-Math.PI/2;s.position.y=.015;s.scale.set(1.04*a.shadowScale,.67*a.shadowScale,1);a.root.add(s);scene.add(a.root);return a}
function discard(a){if(!a)return;scene.remove(a.root);a.dispose?.()}
avatar=figure(appearance.look,appearance.palette,appearance.age);
const companions=window.createCompanions({world,player,figure,discard,appearance:()=>appearance});
const partners=companions.partners;
function round2(v){return Math.round(v*100)/100}
function setPosition(x,z,y=0){player.x=x;player.z=z;player.y=y;player.walk=0}
function teleport(index){
 let target;
 if(index===0)target=spawn;
 else if(index===4)target=world.hoopSpot;
 else if(index===5)target=world.counter;
 else target=world.marks.find(m=>m.studio===index);
 if(!target)return;
 setPosition(target.x,target.z,world.move(target.x,target.z,target.x,target.z).y);
 camYaw=target.yaw||0;player.yaw=session?camYaw+Math.PI:camYaw;
 camLift=index===4?.44:.78;companions.relocated(!!session);nextState=0;updateHud();
}
function makeLabel(name,height){const c=document.createElement('canvas');c.width=256;c.height=48;const g=c.getContext('2d');g.font='bold 23px sans-serif';g.textAlign='center';g.textBaseline='middle';const w=clamp(g.measureText(name).width+24,42,251);g.fillStyle='rgba(38,27,46,.88)';g.beginPath();g.roundRect?.((256-w)/2,3,w,42,13);if(g.roundRect)g.fill();else g.fillRect((256-w)/2,3,w,42);g.fillStyle='#fff7ee';g.fillText(name,128,24,226);const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;const s=new T.Sprite(new T.SpriteMaterial({map:tx,transparent:true,depthWrite:false}));s.scale.set(2.35,.441,1);s.position.y=height+.28;return s}
function dropPeer(id){const p=peers.get(id);if(!p)return;if(p.label){p.label.material.map.dispose();p.label.material.dispose()}discard(p.a);for(const b of p.partners||[])discard(b.a);peers.delete(id);refreshRack();if(session?.leader===id){session.leader=''}refreshCount()}
function refreshCount(){$('count').textContent=String(peers.size+1);$('peers').className='presence '+netStatus;$('netword').textContent=netStatus==='online'?'En línea':netStatus==='connecting'?'Conectando':'Local';$('peers').title='Sala '+room+' · '+(peers.size+1)+' en la sala';if(panels?.current()==='peers'&&document.activeElement?.tagName!=='INPUT')panels.refresh()}
function sampleState(){
 const now=performance.now();
 return {type:'pose',name:appearance.name,look:appearance.look,palette:appearance.palette,age:appearance.age,
 x:round2(player.x),y:round2(player.y),z:round2(player.z),yaw:round2(player.yaw),walk:round2(player.walk),
 style:session?session.style:-1,clock:session?Math.round(now-session.start):0,group:session?session.group:'',steps:session?danceSteps.snapshot():[],
 suit:wardrobe.get(choice),routine:session?danceSteps.routine():null,
 held:held==='hoop',prop:held,trick,trickMs:trick?Math.round(now-trickStart):0,
 bots:partners.map(p=>[round2(p.x),round2(p.y),round2(p.z),round2(p.yaw),round2(p.walk),Number(p.dancing),p.age])};
}
function receive(peerId,m){
 if(m.type==='bye'){dropPeer(peerId);return}
 if(m.type==='hello'){net?.send(sampleState());shared.publish();return}
 if(m.type==='study'){shared.merge(m);return}
 if(m.type!=='pose'||![m.x,m.z,m.y,m.yaw,m.walk].every(Number.isFinite)||Math.abs(m.x)>120||Math.abs(m.z)>160||Math.abs(m.y)>12||!validIndex(m.look,6)||!validIndex(m.palette,6)||!(m.style===-1||validIndex(m.style,9)))return;
 const name=cleanName(m.name)||'Bailarina',age=m.age===0?0:1;
 let p=peers.get(peerId);
 if(!p&&peers.size>=20)return;
 const wasNew=!p;
 if(!p){p={x:m.x,y:m.y,z:m.z,yaw:m.yaw,style:-1,partners:[],steps:window.createDanceSteps()};peers.set(peerId,p)}
 if(!p.a||p.look!==m.look||p.palette!==m.palette||p.name!==name||p.age!==age){
   if(p.label){p.label.material.map.dispose();p.label.material.dispose()}
   discard(p.a);p.a=figure(m.look,m.palette,age);p.label=makeLabel(name,p.a.height);p.a.root.add(p.label);
 }
 const before=p.style,previousGroup=p.group,previousHoop=p.held,now=performance.now();
 Object.assign(p,{name,age,look:m.look,palette:m.palette,tx:m.x,ty:m.y,tz:m.z,ta:m.yaw,walk:clamp(m.walk,0,1),last:now,
 style:m.style,clock:clamp(Number(m.clock)||0,-3000,Number.MAX_SAFE_INTEGER),group:typeof m.group==='string'?m.group.slice(0,64):'',
 suit:m.suit,held:m.prop==='ribbon'?'ribbon':m.held===true?'hoop':false,trick:validIndex(m.trick,7)?m.trick:0,trickMs:clamp(Number(m.trickMs)||0,0,2400)});
 if(previousGroup!==p.group||before!==p.style)p.steps.reset();
 p.steps.load(m.steps);p.steps.setRoutine(m.routine);
 if(previousHoop!==p.held)refreshRack();
 if(Array.isArray(m.bots)){
   for(const [i,b] of m.bots.slice(0,2).entries()){
     if(!Array.isArray(b)||(b.length<5||b.length>7)||!b.every(Number.isFinite)||Math.abs(b[0])>120||Math.abs(b[2])>160||Math.abs(b[1])>12)continue;
     const a=p.partners[i]??(p.partners[i]={x:b[0],y:b[1],z:b[2],yaw:b[3],a:null});
     [a.tx,a.ty,a.tz,a.ta,a.walk]=b;
     a.dancing=b.length>5?b[5]===1:m.style>=0;a.age=b.length>6?(b[6]===0?0:1):i;
   }
 }
 if(session?.leader===peerId){
   if(p.style<0)stopDance();
   else if(p.style!==session.style||p.group!==session.group)begin(p.style,now-p.clock,p.group,peerId);
   if(session){
     if(Math.abs((now-session.start)-p.clock)>165)session.start=now-p.clock;
     mergeSteps();
   }
 }
 if(wasNew||before!==p.style)refreshCount();
}
function roomChange(v){const s=String(v).trim().toUpperCase();if(!/^[A-Z0-9]{1,16}$/.test(s))return false;if(s===room)return true;stopDance();if(equipped>=0){shared.items[equipped]=shared.stamp('rack',0,0,0,0);shared.publish()}net.leave();for(const id of Array.from(peers.keys()))dropPeer(id);room=s;storage.set('sala',s);purchases.clear();abandoned.clear();equipped=-1;held=false;trick=0;shared.init();doorSummary();net.join(s);net.send({type:'hello'});nextState=0;refreshCount();return true}
function profile(v){const name=cleanName(v.name);if(name)appearance.name=name;if(validIndex(v.look,6))appearance.look=v.look;if(validIndex(v.palette,6))appearance.palette=v.palette;if(validIndex(v.age,2))appearance.age=v.age;discard(avatar);avatar=figure(appearance.look,appearance.palette,appearance.age);
 companions.restyle();
 storage.set('perfil',appearance);nextState=0}
function state(){
 return {...player,...appearance,choice,room,net:netStatus,peers:Array.from(peers,([id,p])=>({id,name:p.name,active:p.style>=0,style:p.style}))};
}
function chooseStyle(index){
 if(!validIndex(index,styles.length))return;
 const changed=choice!==index;
 choice=index;
 storage.set('estilo',index);
 if(session){if(changed)begin(index)}else if(!muted){audio.play(index,null)}
 updateHud();
}
function begin(style,start=performance.now()+60,group=id+'-'+Date.now().toString(36),leader=''){
 if(!validIndex(style,styles.length))return;

 ownSteps.reset();danceSteps.reset();lastStepDisplay='';
 const beat=60000/styles[style].bpm;
 session={style,start,beat,group,leader};
 choice=style;
 mergeSteps();
 refreshStepLabels();
 audio.play(style,start);
 player.yaw=camYaw+Math.PI;
 resetInput();
 nextState=0;updateHud();
}
function stopDance(){
 if(!session)return;
 ownSteps.reset();danceSteps.reset();lastStepDisplay='';
 session=null;audio.stop();nextState=0;updateHud();
}
function joinPeer(peerId){
 const p=peers.get(peerId);
 if(!p||p.style<0||!p.group){toast('La otra bailarina ya paró.');return}
 const q=world.move(p.x,p.z,p.x+1.3*Math.cos(p.yaw),p.z-1.3*Math.sin(p.yaw));
 setPosition(q.x,q.z,q.y);camYaw=p.yaw-Math.PI;
 begin(p.style,performance.now()-p.clock-(performance.now()-p.last),p.group,peerId);
 companions.relocated(true);
}
function mergeSteps(){
 if(!session)return;
 const lead=peers.get(session.leader);
 const inherited=lead?.group===session.group&&lead.style===session.style?lead.steps.snapshot():[];
 if(lead?.group===session.group&&lead.style===session.style) danceSteps.setRoutine(lead.steps.routine());
 danceSteps.load(inherited.concat(ownSteps.snapshot()));
}
function queueStep(dir){
 if(!session||panels?.current())return;
 const now=performance.now();
 if(!ownSteps.queue(dir,now,session.start,session.beat))return;
 mergeSteps();
 showStep(now);
 // Send the choice immediately so peers can animate it on the announced beat.
 net?.send(sampleState());nextState=0;
}
function refreshStepLabels(){
 for(const b of stepButtons){
   const dir=Number(b.dataset.step),name=window.danceStepNames[session.style][dir];
   b.title=directionWords[dir]+' · '+name;
   b.setAttribute('aria-label',b.title);
 }
}
function showStep(now,active){
 if(!session)return;
 if(active===undefined)active=danceSteps.sample(now,session.start,session.beat);
 const next=danceSteps.pending(now,session.start,session.beat);
 const routine=danceSteps.routine();
 const display=session.style+'|'+(next?.dir??'-')+'|'+(active?.dir??'-')+'|'+(routine?(active?.beat??-1)+'/'+routine.seq.length:'');
 if(display===lastStepDisplay)return;
 lastStepDisplay=display;
 const names=window.danceStepNames[session.style];
 const hint=$('step-hint');
 hint.setAttribute('aria-live',routine?'off':'polite');
 hint.textContent=routine
    ?(active?(routine.loop?'↻  ':'')+(active.beat%routine.seq.length+1)+' / '+routine.seq.length+'  ·  '+names[active.dir]:'Preparate para bailar')
    :next?'Próximo · '+names[next.dir]:active?names[active.dir]:'Elegí el próximo paso';
 for(const b of stepButtons){
   const dir=Number(b.dataset.step);
   b.classList.toggle('queued',next?.dir===dir);
   b.classList.toggle('playing',active?.dir===dir);
 }
}
// The room has four doors, four hoops, four ribbons and eight cake slices.
// Versions are per object. Concurrent edits to different objects commute, and
// simultaneous choices on a single item use the same tie breaker on every peer.
const props=window.createDanceProps(T,scene);
const wardrobe=window.createWardrobe(T,{storage,styles,state,profile,select:chooseStyle});
const kindOf=i=>i<4?'hoop':'ribbon';
const propWord=k=>k==='hoop'?'aro':'cinta';
const itemState=()=>[0,'','rack',0,0,0,0];
const validActor=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,64}$/.test(x);
const validVersion=v=>Array.isArray(v)&&Number.isSafeInteger(v[0])&&v[0]>0&&v[0]<1e14&&validActor(v[1]);
const newer=(v,old)=>v[0]>old[0]||v[0]===old[0]&&v[1]>old[1];
const shared={
  doors:[],items:[],cakes:[],nextSync:0,counter:0,
  init(){
    this.doors=world.defaults.map((value,i)=>{world.applyDoor(i,value);return [0,'',value]});
    this.items=Array.from({length:8},itemState);
    this.cakes=Array.from({length:8},()=>[0,'',0]);
    this.nextSync=0;this.counter=0;
    const cached=storage.get('cantina-'+room,[]);
    if(Array.isArray(cached))this.merge({cakes:cached.map(v=>v?.[2]>Date.now()?v:null)});
    refreshRack();updateShop();
  },
  stamp(...value){return [++this.counter,id,...value]},
  publish(){
    this.nextSync=performance.now()+3500;
    net?.send({type:'study',doors:this.doors,items:this.items,cakes:this.cakes,sentAt:Date.now()});
  },
  merge(m){
    let rackChanged=false,cakesChanged=false;
    const now=Date.now();
    // Translate the remaining wait when two devices disagree on wall time.
    const drift=Number.isSafeInteger(m.sentAt)&&Math.abs(now-m.sentAt)>5000 ? now-m.sentAt : 0;
    for(const group of ['doors','items','cakes']){
      if(!Array.isArray(m[group]))continue;
      const list=this[group];
      for(let i=0;i<list.length;i++){
        let v=m[group][i];const old=list[i];
        if(!validVersion(v))continue;
        if(group==='doors'&&!validIndex(v[2],4))continue;
        const manual=group==='doors'&&v[2]>=2,wasManual=group==='doors'&&old[2]>=2;
        // A player who joined after a refill may have a lower counter.
        // An expired sale cannot block a new one, even on an older client.
        const refilled=group==='cakes'&&old[2]<=now;
        if((wasManual&&!manual)||(!refilled&&wasManual===manual&&!newer(v,old)))continue;
        if(group==='doors'){
          if(v.length!==3||!validIndex(v[2],4))continue;
          world.applyDoor(i,v[2]);
        }else if(group==='items'){
          if(v.length!==7||!['rack','floor','hand'].includes(v[2])||!v.slice(3).every(Number.isFinite)||
             Math.abs(v[3])>10||v[4]<0||v[4]>10||Math.abs(v[5])>56||!validIndex(v[6],6))continue;
          rackChanged=true;
        }else{
          if(v.length!==3||!Number.isSafeInteger(v[2])||v[2]<0)continue;
          if(drift)v=[v[0],v[1],v[2]+drift];
          if(v[2]>now+245000||v[2]<=now)continue;
          // If two buyers raced for the same slice, refund the losing debit.
          if(old[1]===id&&v[1]!==id&&old[2]>now&&purchases.get(i)===old[0]){
            purchases.delete(i);credit(1);shopNote('Se llevaron esa porción. Recuperaste tu ficha.');
          }
          cakesChanged=true;
        }
        list[i]=v.slice();this.counter=Math.max(this.counter,v[0]);
      }
    }
    if(rackChanged)refreshRack();
    if(cakesChanged){storage.set('cantina-'+room,this.cakes);updateShop()}
  },
  tick(now){
    if(now<this.nextSync)return;
    let changed=false;
    this.items.forEach((a,i)=>{
      const missing=a[2]==='hand'&&a[1]!==id&&!peers.has(a[1]);
      if(!missing){abandoned.delete(i);return}
      if(!abandoned.has(i))abandoned.set(i,now);
      else if(now-abandoned.get(i)>15500){
        this.items[i]=this.stamp('rack',0,0,0,0);changed=true;
      }
    });
    if(changed)refreshRack();
    this.publish();
  }
};
const abandoned=new Map(),purchases=new Map();
let equipped=-1,coins=storage.get('fichas',6),lastCount=-1,earnMs=0,shopMessage='';
if(!Number.isSafeInteger(coins)||coins<0||coins>999)coins=6;
function credit(n){
  coins=clamp(coins+n,0,999);storage.set('fichas',coins);
}
function shopNote(msg){
  shopMessage=msg;
  if($('shop-note'))$('shop-note').textContent=msg;
}
function buySlice(){
  if(!world.atCounter(player.x,player.z)||panels.current()!=='canteen')return;
  const now=Date.now();
  const free=shared.cakes.map((slice,i)=>slice[2]<=now?i:-1).filter(i=>i>=0);
  if(!free.length||!coins){updateShop();return}
  const rank=[id,...peers.keys()].sort().indexOf(id);
  const i=free[rank%free.length],slice=shared.stamp(now+240000);
  shared.cakes[i]=slice;purchases.set(i,slice[0]);credit(-1);
  storage.set('cantina-'+room,shared.cakes);
  shopNote('¡Qué rica! Compraste una porción por 1 ficha.');
  updateShop();shared.publish();
  const pic=$('cake-graphic');if(pic)pic.animate?.([{transform:'translateY(0)'},{transform:'translateY(-7px) rotate(-4deg)'},{transform:'translateY(0)'}],{duration:320});
}
function updateShop(){
  const now=Date.now(),waiting=shared.cakes.map(slice=>slice[2]-now).filter(ms=>ms>0),n=8-waiting.length;
  if(lastCount!==n){lastCount=n;world.showCakes(n)}
  if(panels?.current()!=='canteen'||!$('shop-count'))return;
  $('shop-count').textContent=n+' de 8';
  $('shop-money').textContent=coins+(coins===1?' ficha':' fichas');
  const seconds=Math.ceil(Math.min(...waiting)/1000);
  $('shop-clock').textContent=n===8?'Torta completa':'Próxima porción en '+Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
  $('buy-slice').disabled=n===0||!coins;
  $('buy-slice').textContent=n===0?'Se agotó la torta':!coins?'Te faltan fichas':'Comprar porción · 1 ficha';
  $('shop-note').textContent=shopMessage;
  const bars=$('slice-meter').children;for(let i=0;i<bars.length;i++)bars[i].classList.toggle('gone',i>=n);
}
function renderShop(content,close){
  shopMessage='';
  content.innerHTML=`<div class="cake-banner">
    <svg id="cake-graphic" viewBox="0 0 198 174" aria-hidden="true">
      <ellipse cx="95" cy="140" rx="91" ry="24" fill="#201924" opacity=".16"/>
      <ellipse cx="99" cy="131" rx="92" ry="29" fill="#d2b5eb"/>
      <ellipse cx="99" cy="126" rx="92" ry="29" fill="#fffaf6"/><ellipse cx="99" cy="126" rx="76" ry="22" fill="#e5d9ed"/>
      <path d="M29 65l104 15 37-20v58q-4 11-37 24L29 124z" fill="#63363a"/>
      <path d="M29 109l104 17q28-9 37-22v-9q-12 14-37 22L29 99z" fill="#f2b368"/>
      <path d="M29 88l104 16q29-10 37-22V70l-37 21-104-16z" fill="#ef8d9d"/>
      <path d="M29 64l104 19q32-12 37-23v12q-3 7-10 10t-9 10q-7 10-10-2l-8 5L89 88q-5 18-11-1l-49-8z" fill="#f8cab3"/>
      <path d="M29 64l81-31q44 2 60 27-9 14-37 23z" fill="#fff4d6"/>
      <path d="M121 38q-7-16 8-28" fill="none" stroke="#6b9f57" stroke-width="4" stroke-linecap="round"/>
      <circle cx="119" cy="41" r="17" fill="#d8385e"/><circle cx="113" cy="35" r="4" fill="#ffacbb"/>
      <g fill="#c68574"><circle cx="84" cy="62" r="3"/><circle cx="128" cy="67" r="3"/><circle cx="144" cy="54" r="3"/></g>
    </svg>
    <div><span class="tag">Torta de la casa</span><h3>Chocolate y frutilla</h3>
    <div id="slice-meter" aria-hidden="true">${'<i></i>'.repeat(8)}</div>
    <b id="shop-count"></b> porciones <div id="shop-clock"></div></div></div>
    <div class="shop-buy"><strong id="shop-money"></strong><button id="buy-slice" class="action"></button></div>
    <div role="status" id="shop-note"></div>
    <p class="intro">La torta se comparte en la sala. Cada porción vuelve a los 4 minutos. Ganás una ficha por cada 15 segundos de baile.</p>`;
  $('buy-slice').onclick=buySlice;updateShop();
}
function refreshRack(){
  let hoops=0,ribbons=0;
  shared.items.forEach(([_,owner,place,x,y,z,palette],i)=>{
    if(place!=='rack'){if(i<4)hoops++;else ribbons++}
    if(place==='floor')props.ground(i,kindOf(i),x,y,z,palette);else props.remove(i);
  });
  world.setHoopTaken(hoops);props.rack(hoops,ribbons);
  const i=shared.items.findIndex(v=>v[2]==='hand'&&v[1]===id);
  if(i!==equipped){
    if(equipped>=0&&i<0&&shared.items[equipped][1]!==id)toast('Otra persona tomó ese accesorio.');
    trick=0;lastTrick=0;equipped=i;held=i<0?false:kindOf(i);nextState=0;
  }
  if(panels?.current()==='equipment')refreshEquipment();
}
function floorItem(){
  let best=1.16,index=-1;
  shared.items.forEach((a,i)=>{
    if(a[2]!=='floor'||Math.abs(a[4]-player.y)>.43)return;
    const d=Math.hypot(player.x-a[3],player.z-a[5]);
    if(d<best&&world.navClear(player.x,player.z,a[3],a[5],false)){best=d;index=i}
  });return index;
}
function takeItem(i){
  if(equipped>=0||i<0)return;
  const place=shared.items[i][2];
  if(place==='rack'?!world.canReachHoops(player.x,player.z):i!==floorItem())return;
  if(place==='rack'){
    // The cabinet is shallow. Frame the whole dancer through its open end.
    camYaw=Math.atan2(4.09*.737-player.x,-71.72*.594-player.z);
    camLift=.44;
    player.yaw=camYaw+Math.PI;
  }
  shared.items[i]=shared.stamp('hand',0,0,0,appearance.palette);
  refreshRack();shared.publish();updateHud();net.send(sampleState());
  toast((held==='hoop'?'Aro':'Cinta')+' en mano · Tocá Trucos para elegir una figura');
}
function leaveItem(floor){
  if(equipped<0)return;
  if(!floor&&!world.canReachHoops(player.x,player.z))return;
  let {x,y,z}=player;
  if(floor){
    // Try the front and both sides, keeping the entire hoop on navigable floor.
    const rad=held==='hoop'?.37:.20;
    for(const delta of [0,1.57,-1.57,3.14]){
      const a=player.yaw+delta,dx=x-.58*Math.sin(a),dz=z-.58*Math.cos(a);
      const spot=world.move(x,z,dx,dz);
      if(Math.hypot(dx-spot.x,dz-spot.z)>.08||Math.abs(spot.y-y)>.08)continue;
      if(![0,1.57,3.14,4.71].every(t=>world.navClear(dx,dz,dx+rad*Math.sin(t),dz+rad*Math.cos(t),false)))continue;
      x=dx;z=dz;y=spot.y;break;
    }
  }
  const k=held;
  shared.items[equipped]=shared.stamp(floor?'floor':'rack',round2(x),round2(y),round2(z),appearance.palette);
  refreshRack();shared.publish();updateHud();net.send(sampleState());
  toast(floor?'Dejaste '+(k==='hoop'?'el aro':'la cinta')+' en el piso.':(k==='hoop'?'Aro devuelto':'Cinta devuelta'));
}
function available(kind){return shared.items.map((v,i)=>kind===kindOf(i)&&v[2]==='rack'?i:-1).filter(i=>i>=0)}
function refreshEquipment(){
  for(const k of ['hoop','ribbon']){
    const b=$('equip-'+k);if(!b)continue;
    const n=available(k).length;b.disabled=!n;b.querySelector('small').textContent=n===1?'1 disponible':n+' disponibles';
  }
}
function equipmentPanel(content,close){
  content.innerHTML=`<p class="intro">Elegí un elemento para practicar. Podés dejarlo en el piso y otra persona lo puede recoger.</p>
    <div class="prop-options"><button id="equip-hoop"><svg viewBox="0 0 110 72" aria-hidden="true"><ellipse cx="55" cy="36" rx="37" ry="24" transform="rotate(-25 55 36)" stroke="#6b427f" stroke-width="6" fill="none"/><ellipse cx="55" cy="35" rx="37" ry="24" transform="rotate(-25 55 35)" stroke="#fff" stroke-dasharray="11 18" stroke-width="2.5" fill="none"/></svg><b>Tomar aro</b><small></small></button>
    <button id="equip-ribbon"><svg viewBox="0 0 110 72" aria-hidden="true" fill="none" stroke-linecap="round"><path d="M12 62L37 23" stroke="#322735" stroke-width="5"/><path d="M37 23C102 -20 13 84 55 54S109 -5 86 28Q63 59 99 53" stroke="#d64172" stroke-width="7"/></svg><b>Tomar cinta</b><small></small></button></div>`;
  for(const k of ['hoop','ribbon'])$('equip-'+k).onclick=()=>{const choices=available(k),i=choices[[id,...peers.keys()].sort().indexOf(id)%choices.length];if(i!==undefined){close();takeItem(i)}};
  refreshEquipment();
}
function tricksPanel(content,close){
  if(!held){close();return}
  const list=document.createElement('div');list.className='trick-list';content.append(list);
  props.names[held].slice(1).forEach((name,i)=>{
    const b=document.createElement('button');b.innerHTML='<small>0'+(i+1)+'</small><span>'+name+'</span>';
    b.onclick=()=>{close();doTrick(i+1)};list.append(b);
  });
  const note=document.createElement('p');note.className='intro';note.textContent='También podés usar la tecla R para ir pasando de un truco a otro.';content.append(note);
}
function currentAction(){
  const found=held?-1:floorItem();
  if(found>=0)return 'Recoger '+propWord(kindOf(found));
  if(world.canReachHoops(player.x,player.z)&&player.y<.5)return held?'Devolver '+propWord(held):'Aros y cintas';
  if(world.atCounter(player.x,player.z)&&player.y<.5)return 'Comprar torta';
  return world.near(player.x,player.z)||'';
}
function interact(){
  const action=currentAction();
  if(action==='Aros y cintas')openPanel('equipment');
  else if(action==='Comprar torta')openPanel('canteen');
  else if(action.startsWith('Recoger'))takeItem(floorItem());
  else if(action.startsWith('Devolver'))leaveItem(false);
  else if(action){const msg=world.interact(player.x,player.z);if(msg)toast(msg)}
  updateHud();
}
function doTrick(which){
  if(!held)return;
  lastTrick=which||lastTrick%6+1;trick=lastTrick;trickStart=performance.now();nextState=0;
  net?.send(sampleState());toast(props.names[held][trick]);
}
world.bindDoors((i,mode)=>{shared.doors[i]=shared.stamp(mode);shared.publish()},()=>[
  player,...partners,...Array.from(peers.values()).flatMap(p=>[p,...p.partners.filter(Boolean)])
]);
function doorSummary(){
  const grid=$('door-list');
  if(!grid||panels?.current()!=='peers')return;
  const key=shared.doors.map(d=>d[2]%2).join('');
  if(grid.dataset.states===key)return;
  grid.dataset.states=key;
  const names=['Entrada · hoja ancha','Entrada · hoja angosta','Salones 1 y 2','Salón 3'];
  grid.replaceChildren(...names.map((label,i)=>{
    const row=document.createElement('div'),badge=document.createElement('b');
    const open=key[i]==='1',plural=i===2;
    badge.classList.toggle('open',open);
    badge.textContent=(open?'Abierta':'Cerrada')+(plural?'s':'');
    row.append(plural?'Correderas · 1 y 2':label,badge);return row;
  }));
}
shared.init();

function updateHud(){
 const label=session?'Sacar ritmo':'Bailar';
 $('dance-label').textContent=label;
 $('dance').setAttribute('aria-pressed',String(!!session));
 $('genre').textContent=styles[choice].name;
 $('mood').textContent=session?'Bailando':'Estilo elegido';
 document.body.classList.toggle('performing',!!session);
 $('prop-tools').hidden=!held;
 if(held)$('trick').textContent='Trucos con '+propWord(held);
 updateShop();doorSummary();
 $('step-pad').hidden=!session;
 $('camera-keys').textContent=session?'Elegir paso':'Girar cámara';
 const action=currentAction();
 const labelDoor=world.doorLabel(player.x,player.z);
 if(labelDoor&&world.near(player.x,player.z)===action)$('context').dataset.door=labelDoor;
 else delete $('context').dataset.door;
 $('context').hidden=!action;$('context').textContent=action+(action&&!touch?'  [E]':'');
}
function resetInput(){keys.clear();gesture.x=gesture.y=0;gesture.drag=gesture.stick=null;$('knob').style.transform=''}
function openChoreo(){openPanel('choreo')}
function editChoreo(content,close){
 window.showChoreoEditor(content,close,styles,choice,(style,score)=>{
   storage.set('estilo',style);
   begin(style,performance.now()+260);
   danceSteps.setRoutine(score);
   showStep(performance.now());
   net?.send(sampleState());nextState=0;
 });
}
panels=window.installPanels({styles,state,world,editChoreo,wardrobe,doorSummary,renderShop,equipmentPanel,tricksPanel,select:chooseStyle,joinPeer,changeRoom:roomChange,profile,teleport,removedModal:()=>{resetInput();$('view').focus({preventScroll:true})}});
function openPanel(k){resetInput();panels.open(k)}
for(const button of document.querySelectorAll('[data-tab]'))button.onclick=()=>button.dataset.tab==='explore'?panels.close():openPanel(button.dataset.tab);
for(const [el,k] of [['help','help'],['peers','peers'],['profile','profile'],['styles-button','classes']])$(el).onclick=()=>openPanel(k);
$('context').onclick=interact;$('choreo').onclick=openChoreo;$('trick').onclick=()=>openPanel('tricks');$('drop-prop').onclick=()=>leaveItem(true);$('dance').onclick=()=>session?stopDance():begin(choice);
$('listen').onclick=listen;
$('sound').onclick=()=>{
 if(muted||!['playing','loading'].includes(audio.state)){listen();return}
 muted=true;storage.set('mute',true);audio.mute(true);updateSound();
};
audio.mute(muted);audio.onState(updateSound);
for(const b of stepButtons){
 const dir=Number(b.dataset.step);
 b.addEventListener('pointerdown',e=>{if(e.button===0){e.preventDefault();queueStep(dir)}});
 b.addEventListener('click',e=>{if(e.detail===0)queueStep(dir)});
}

document.addEventListener('keydown',e=>{
 if(e.code==='Escape'){if(panels.current())panels.close();else if(session)stopDance();return}
 if(e.target?.matches('input,textarea,select')||panels.current())return;
 const codes=['Space','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyW','KeyA','KeyS','KeyD','KeyB','KeyM','KeyE','KeyR','KeyG','ShiftLeft','ShiftRight','KeyC'];
 if(session&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&/^(Digit|Numpad)[1-4]$/.test(e.code)){
   e.preventDefault();if(!e.repeat)queueStep(Number(e.code.slice(-1))+3);return;
 }
 if(!codes.includes(e.code))return;
 if(e.code==='Space'&&e.target?.matches('button'))return;
 if(session&&arrows.includes(e.code)){
   e.preventDefault();if(!e.repeat)queueStep(arrows.indexOf(e.code));return;
 }
 e.preventDefault();keys.add(e.code);if(e.repeat)return;
 if(e.code==='KeyB'||e.code==='Space'){if(session)stopDance();else begin(choice)}
 else if(e.code==='KeyM')openPanel('travel');
 else if(e.code==='KeyE')interact();
 else if(e.code==='KeyR')doTrick();
 else if(e.code==='KeyG')leaveItem(true);
 else if(e.code==='KeyC')camYaw=player.yaw;
});
document.addEventListener('keyup',e=>keys.delete(e.code));window.addEventListener('blur',resetInput);
const canvas=$('view'),stick=$('stick');function stickMove(e){const r=stick.getBoundingClientRect(),x=(e.clientX-r.x-r.width/2)/(r.width*.42),y=(e.clientY-r.y-r.height/2)/(r.height*.42),l=Math.max(1,Math.hypot(x,y));gesture.x=x/l;gesture.y=-y/l;$('knob').style.transform='translate('+gesture.x*r.width*.28+'px,'+-gesture.y*r.height*.28+'px)'}
stick.onpointerdown=e=>{if(gesture.stick!==null)return;gesture.stick=e.pointerId;stick.setPointerCapture(e.pointerId);stickMove(e)};stick.onpointermove=e=>{if(gesture.stick===e.pointerId)stickMove(e)};stick.onpointerup=stick.onpointercancel=()=>{gesture.stick=null;gesture.x=gesture.y=0;$('knob').style.transform=''};
canvas.onpointerdown=e=>{if(gesture.drag!==null)return;canvas.focus({preventScroll:true});gesture.drag=e.pointerId;gesture.lastX=e.clientX;gesture.lastY=e.clientY;canvas.setPointerCapture(e.pointerId)};
canvas.onpointermove=e=>{if(gesture.drag!==e.pointerId)return;camYaw-=(e.clientX-gesture.lastX)*.006;camLift=clamp(camLift+(e.clientY-gesture.lastY)*.006,-.12,1.9);gesture.lastX=e.clientX;gesture.lastY=e.clientY};
canvas.onpointerup=canvas.onpointercancel=()=>gesture.drag=null;canvas.addEventListener('wheel',e=>{distance=clamp(distance+e.deltaY*.0025,1.35,5);e.preventDefault()},{passive:false});
net=kiriNet(id,receive,s=>{netStatus=s;refreshCount();if(s==='online'){net?.send({type:'hello'});shared.publish();nextState=0}});net.join(room);net.send({type:'hello'});refreshCount();
function resize(){const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.fov=w/h<.85?65:55;camera.updateProjectionMatrix();renderer.setSize(w,h,false)}
new ResizeObserver(resize).observe($('game'));resize();
function walk(dt){const open=!!panels.current();if(!open&&!session){camYaw+=(Number(keys.has('ArrowLeft'))-Number(keys.has('ArrowRight')))*dt*2;camLift=clamp(camLift+(Number(keys.has('ArrowUp'))-Number(keys.has('ArrowDown')))*dt*1.4,-.12,1.9)}
 let side=0,forward=0;if(!open){side=Number(keys.has('KeyD'))-Number(keys.has('KeyA'))+gesture.x;forward=Number(keys.has('KeyW'))-Number(keys.has('KeyS'))+gesture.y}const l=Math.max(1,Math.hypot(side,forward));side/=l;forward/=l;
 const speed=session?1.8:(keys.has('ShiftLeft')||keys.has('ShiftRight')?5.6:3.65),dx=(side*Math.cos(camYaw)-forward*Math.sin(camYaw))*dt*speed,dz=(-side*Math.sin(camYaw)-forward*Math.cos(camYaw))*dt*speed;
 const q=world.move(player.x,player.z,player.x+dx,player.z+dz);const step=Math.hypot(q.x-player.x,q.z-player.z);moving=step>dt*.12;if(moving&&!session)player.yaw+=angle(player.yaw,Math.atan2(-dx,-dz))*Math.min(1,dt*15);player.walk+=(clamp(step/(dt*2.8||1),0,1)-player.walk)*Math.min(1,dt*11);player.x=q.x;player.z=q.z;player.y=q.y??0;
}
function animateDancer(a,x,y,z,yaw,walk,style,t,step){
 a.root.position.set(x,y,z);a.root.rotation.y=yaw;
 const phase=style>=0?((t*styles[style].bpm/60)%8+8)%8:0;
 a.pose({style,phase,walk,time:elapsed,power:1});
 if(step)a.step(style,step.dir,step.phase);
}
function renderGroup(now,dt){
 if(session && danceSteps.finished(now,session.start,session.beat)){
   stopDance();toast('¡Terminaste la coreo!');
 }
 if(trick&&now-trickStart>=2400){trick=0;nextState=0}
 const style=session?session.style:-1;
 const time=session?Math.max(0,now-session.start)/1000:0;
 const step=session?danceSteps.sample(now,session.start,session.beat):null;
 if(session){
   ownSteps.sample(now,session.start,session.beat);
   showStep(now,step);
 }
 animateDancer(avatar,player.x,player.y,player.z,player.yaw,player.walk,style,time,step);
 wardrobe.dress(avatar,wardrobe.get(choice));
 props.dance(avatar,held,trick,trick?(now-trickStart)/1000:elapsed,appearance.palette);
 companions.update(dt,!!session,session?.group||'');
 for(const p of partners){
   wardrobe.dress(p.a,p.dancing?wardrobe.get(choice):null);
   animateDancer(p.a,p.x,p.y,p.z,p.yaw,p.walk,p.dancing?style:-1,time,p.dancing?step:null);
 }
}
function renderPeers(now,dt){
 const lerp=Math.min(1,dt*13);
 for(const [id,p] of peers){
   if(now-p.last>14500){dropPeer(id);continue}
   p.x+=(p.tx-p.x)*lerp;p.y+=(p.ty-p.y)*lerp;p.z+=(p.tz-p.z)*lerp;p.yaw+=angle(p.yaw,p.ta)*lerp;
   const dx=p.x-player.x,dz=p.z-player.z,near=dx*dx+dz*dz<24*24;
   p.a.root.visible=near;
   const ms=p.clock+now-p.last,style=p.style;
   const step=style>=0?p.steps.sample(ms,0,60000/styles[style].bpm):null;
   if(near){

      animateDancer(p.a,p.x,p.y,p.z,p.yaw,p.walk,style,ms/1000,step);
      const trickMs=p.trickMs+now-p.last;
      wardrobe.dress(p.a,p.suit);
      props.dance(p.a,p.held,trickMs<2400?p.trick:0,trickMs<2400&&p.trick?trickMs/1000:elapsed,p.palette);
   }
   p.partners.forEach((b,i)=>{
      b.x+=(b.tx-b.x)*lerp;b.y+=(b.ty-b.y)*lerp;b.z+=(b.tz-b.z)*lerp;b.yaw+=angle(b.yaw,b.ta)*lerp;
      const visible=Math.hypot(b.x-player.x,b.z-player.z)<24;
      if(!visible){if(b.a)b.a.root.visible=false;return}
      const look=(p.look+2+i*2)%6,palette=(p.palette+2+i*3)%6,key=look+'-'+palette+'-'+b.age;
      if(!b.a||b.figureKey!==key){discard(b.a);b.a=figure(look,palette,b.age);b.figureKey=key;}
      b.a.root.visible=true;wardrobe.dress(b.a,b.dancing?p.suit:null);
      animateDancer(b.a,b.x,b.y,b.z,b.yaw,clamp(b.walk,0,1),b.dancing?style:-1,ms/1000,b.dancing?step:null);
   });
 }
}
function render(now){
 if(closed)return;requestAnimationFrame(render);
 const raw=(now-lastFrame)/1000,dt=clamp(raw,.001,.085);lastFrame=now;elapsed+=dt;
 shared.tick(now);
 if(session&&!document.hidden){
   earnMs+=Math.min(1000,raw*1000);
   if(earnMs>=15000){earnMs-=15000;if(coins<999){credit(1);toast('+1 ficha de baile · Tenés '+coins)}}
 }
 walk(dt);world.update(dt,elapsed,player.x,player.z);
 renderGroup(now,dt);renderPeers(now,dt);
 const sx=Math.sin(camYaw),sz=Math.cos(camYaw),r=world.cameraDistance?world.cameraDistance(player.x,player.z,sx,sz,distance):distance;
 const dist=clamp(r,.08,distance);cameraAim.set(player.x-sx*.36,player.y+1.22,player.z-sz*.36);
 cameraPos.set(player.x+sx*dist,player.y+1.4+camLift*Math.min(1,dist/1.8),player.z+sz*dist);camera.position.copy(cameraPos);camera.lookAt(cameraAim);camera.updateMatrixWorld();avatar.root.visible=dist>.45;
 if(frameIndex++%(touch?3:2)===0)world.renderMirrors?.(renderer,camera,player.x,player.z);renderer.render(scene,camera);
 if(now>=nextState){net.send(sampleState());nextState=now+(moving||session||trick||partners.some(p=>p.walk>.1)?135:1150)}
 if(now>=nextUi){updateHud();nextUi=now+160}
 if(frameIndex>45&&raw>.08)steadyFrames++;else steadyFrames=Math.max(0,steadyFrames-1);if(steadyFrames>=25&&renderer.getPixelRatio()>.8){renderer.setPixelRatio(Math.max(.8,renderer.getPixelRatio()-.25));resize();steadyFrames=0}
}
updateHud(true);$('loading').hidden=true;requestAnimationFrame(render);
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();closed=true;$('error').hidden=false;});canvas.addEventListener('webglcontextrestored',()=>location.reload());
})();
