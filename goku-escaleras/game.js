'use strict';
const $=id=>document.getElementById(id);
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),lerp=(x,y,k)=>x+(y-x)*k;
const SAVE='luma.goku.escaleras.v1';
const worldNames=['Cumbres de Jade','Sol de Ámbar','Valle de los Cerezos','Bosque Lunar','Volcán Carmesí','Agujas de Hielo','Aurora Esmeralda','Cielo Amatista','Luna de Plata','Arcoíris Cósmico'];
const forms=['Base','SSJ','SSJ2','SSJ3','Dios Rojo','Dios Azul','Ultra Instinto Gris','Violeta','Verde','Naranja','Rosa','Arcoíris','Gigante Violeta','Gigante Verde','Gigante Naranja','Gigante Rosa','Gigante Arcoíris','Gigamax Arcoíris'];
const tones=['#3ae1ff','#ffda34','#ffed69','#ffb428','#ff4335','#1cdcff','#e6f5ff','#be63ff','#4cff80','#ff8923','#ff58ad','#68fafa','#bd54ff','#26ff72','#ff8729','#ff66b7','#64efff','#ffffff'];
const friends=['Krilin','Gohan','Piccolo','Bulma','Vegeta','Roshi','Raditz','Nappa','Ginyu','Jeice'], partyRow=[0,1,2,-1,4,3,5,6,7,9];
const req=[0,10,20,33,48,65,84,105,128,153,180],counts=[0,6,7,8,8,9,9,10,11,12,13],heights=[0,66,80,94,110,127,144,162,180,200,223];
const guards=[[],[],[],[3,6],[2,5,7],[3,5,8],[2,4,6,8],[2,4,7,9],[2,5,6,9],[2,4,6,9,11],[2,4,5,7,9,10,12]];
const immune=[4,5,9,10,12],levelForm=[0,1,2,3,4,5,6,8,11,14,17];
const midForm={7:{5:7},8:{3:9,7:10},9:{3:12,7:13},10:{3:15,7:16}};
const blank=()=>({v:1,stage:1,step:0,done:0,power:10,form:0,best:0,apples:[],replay:false,math:0,sound:true,defeated:[],shield:0,earned:[],orbs:0});
let s=blank(),canSave=true;
try{
 const r=JSON.parse(localStorage.getItem(SAVE));
 if(r?.v===1&&Number.isInteger(r.stage)&&r.stage>0&&r.stage<=10&&r.step>=0&&r.step<=counts[r.stage]&&Number.isInteger(r.done)&&r.done>=0&&r.done<=10&&forms[r.form])s={...s,...r};
}catch{}
function save(){try{localStorage.setItem(SAVE,JSON.stringify(s))}catch{canSave=false}}
function quest(){
 if(s.done===3&&!s.math||s.done===8&&s.math<3)return 'sum';
 if(s.done===5&&s.apples.length<3)return 'fruit';
 if(s.done===7&&!s.replay)return 'again';
 return null;
}
function goal(){return quest()==='fruit'?2:quest()==='again'?4:quest()==='sum'?s.done:Math.min(10,s.done+1)}
function maxStage(){return quest()?s.done:Math.min(10,s.done+1)}
function speed(){return 1+[3,5,7,9].filter(n=>s.done>=n).length*.15}
function rainbow(f){return f===11||f>=16}
function size(f){return f===17?184:f>=16?153:f>=12?132:98}
function color(f,t=clock){return rainbow(f)?'hsl('+((t*145)%360)+' 96% 67%)':tones[f]}
let ac;
function audioOn(){
 if(!s.sound)return;
 try{ac??=new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume()}catch{}
}
function fx(type){
 if(!ac||!s.sound)return;
 const [a,b,d,l,w]=({jump:[240,830,.21,.055,'triangle'],land:[160,52,.095,.055,'sine'],hit:[230,38,.28,.055,'sawtooth'],train:[580+s.power%10*24,1300,.082,.034,'sine'],clear:[480,1580,.43,.08,'triangle'],fire:[410,47,.22,.04,'sawtooth'],guard:[1250,390,.35,.05,'sine'],pop:[720,1140,.12,.039,'sine'],upgrade:[145,1270,.63,.075,'triangle']})[type];
 const now=ac.currentTime,o=ac.createOscillator(),v=ac.createGain();
 o.type=w;o.frequency.setValueAtTime(a,now);o.frequency.exponentialRampToValueAtTime(b,now+d);
 v.gain.setValueAtTime(.0001,now);v.gain.linearRampToValueAtTime(l,now+.008);v.gain.exponentialRampToValueAtTime(.0001,now+d);
 o.connect(v);v.connect(ac.destination);o.start(now);o.stop(now+d+.02);
}
let partySettle=1,clock=0,world=[],hero={},cam={x:0,y:0},particles=[],labels=[],shots=[],trail=[],queue=0,freeze=0,flash=0,shake=0,cast=0,training=null,toastT=0,modal='',strike=0,started=false,holdTimer=0;
const keys=new Set(),pointKeys=new Map(),isOn=k=>keys.has(k)||[...pointKeys.values()].includes(k);
function idleInput(){keys.clear();pointKeys.clear();queue=holdTimer=0;training=null;document.querySelectorAll('.down').forEach(b=>b.classList.remove('down'))}
function scaffold(){
 world=[];let x=0;
 for(let i=0;i<=counts[s.stage];i++){
  const end=i===counts[s.stage],width=i===0?340:end?265:164;
  const enemy=guards[s.stage].includes(i),tough=s.stage===10&&immune.includes(i);
  world.push({x,y:-i*heights[s.stage],mid:x+(i===0?217:end?118:width/2),width,i,end,kind:!i?'base':end?'summit':'step',enemy:enemy&&!s.defeated.includes(i),tough,foe:tough?3:(s.stage+i)%3});
  x+=width+24;
 }
}
function enter(n,resume=false){
 if(!resume&&(!Number.isInteger(n)||n<1||n>maxStage()))return;
 closePanel();
 if(!resume){s.stage=n;s.step=0;s.shield=0;s.defeated=[]}
 scaffold();const b=world[s.step];
 hero={x:b.mid,y:b.y,face:1,jump:null,walking:false};
 particles=[];shots=[];labels=[];trail=[];freeze=shake=cast=strike=0;toastT=0;$('shout').hidden=true;
 partySettle=1;cam.x=hero.x;cam.y=hero.y;
 save();hud();
 if(!resume)flash=.25;
}
function showToast(msg,d=1.6){$('shout').textContent=msg;$('shout').hidden=false;toastT=d}
function pop(x,y,col,n=15,force=1){
 for(let i=0;i<n;i++){
  const ang=Math.random()*6.283,v=force*(70+Math.random()*190);
  particles.push({x,y,vx:Math.cos(ang)*v,vy:Math.sin(ang)*v-70,age:0,life:.25+Math.random()*.45,col:col==='rainbow'?'hsl('+Math.random()*360+' 100% 65%)':col,r:1.4+Math.random()*3.8});
 }
}
function transform(f,announce=true){
 if(f===undefined||f<=s.best)return;
 s.form=s.best=f;flash=.55;shake=6;fx('upgrade');
 pop(hero.x,hero.y-48,rainbow(f)?'rainbow':tones[f],68,1.8);
 if(announce)showToast('¡'+forms[f]+'!',1.35);
}
function train(x,y){
 if(!s.done){showToast('Llegá a la primera cima para entrenar.',1.3);return}
 s.power++;fx('train');
 labels.push({x,y,age:0,text:'+1',col:'#ffe252'});pop(x,y,'#ffde56',5,.37);
 if(s.power===req[s.stage]){fx('upgrade');showToast('¡Salto listo!  '+s.power,1.1)}
 hud();save();
}
function activate(){
 if(s.done<9||modal)return;
 if(s.shield){showToast('Escudo activo · '+s.shield+' de 2',.9);return}
 s.shield=2;fx('guard');pop(hero.x,hero.y-size(s.form)*.48,'#7cffff',28);hud();save();
}
function fire(){
 if(s.done<2||modal||cast>0||freeze>0)return;
 const j=hero.jump;
 if(!j){strike=.38;if(!isOn('jump'))showToast('Saltá y dispará en el aire',.85);return}
 if(j.miss||j.to<=s.step)return;
 const b=world[j.to];cast=.23;strike=0;fx('fire');
 const aim=b.enemy&&!j.burn;
 shots.push({x:hero.x+22,y:hero.y-size(s.form)*.44,tx:aim?b.mid:hero.x+410,ty:aim?b.y-41:hero.y-72,age:0,d:aim?Math.min(.165,Math.max(.035,j.d-j.t-.02)):.35,target:aim?b:null});
 if(aim&&!b.tough)j.burn=true;
 if(aim&&b.tough)showToast('¡Es inmune! Usá el escudo.',1.2);
}
function defeat(b){
 if(!b.enemy)return;
 b.enemy=false;s.defeated.push(b.i);pop(b.mid,b.y-42,'#ffca32',23);pop(b.mid,b.y-42,'#ff4c17',18);shake=4;fx('hit');
}
function startJump(){
 if(hero.jump||freeze>0||modal)return;
 const back=isOn('left')&&!isOn('right');
 if(!back&&world[s.step].end){summit();return}
 const to=clamp(s.step+(back?-1:1),0,world.length-1),b=world[to];
 const weak=!back&&s.power<req[s.stage];
 // A guided horizontal arc keeps single-thumb jumps possible even on a narrow screen.
 const a=world[s.step],bonus=Math.max(0,s.power-req[s.stage]);
 const lift=weak?heights[s.stage]*s.power/req[s.stage]*.90:Math.max(0,a.y-b.y)+55+32*Math.log1p(bonus/24);
 const d=(.665+Math.abs(a.y-b.y)*.00061+Math.min(.09,bonus*.001)) / (1+(speed()-1)*.53);
 hero.jump={x:hero.x,y:a.y,tx:weak?hero.x:b.mid,ty:weak?a.y:b.y,to,miss:weak,t:0,d,lift};
 hero.walking=false;hero.face=back?-1:1;queue=0;fx('jump');pop(hero.x,hero.y,'#fffbea',11,.53);
 if(weak)showToast('Faltan '+(req[s.stage]-s.power)+' de salto. Tocá el paisaje.',1.1);
}
function land(j){
 const b=world[j.to];hero.jump=null;
 if(j.miss){hero.x=j.x;hero.y=j.y;fx('land');return}
 if(j.burn)defeat(b);
 if(b.enemy&&!(b.tough&&s.shield)){
  hero.x=j.x;hero.y=j.y;shake=9;freeze=.34;cast=0;queue=0;fx('hit');pop(b.mid,b.y-40,'#ff7373',19);
  showToast(b.tough?'Activá el escudo antes de saltar':'Dispará fuego mientras saltás',1.35);return;
 }
 const up=j.to>s.step;
 if(b.enemy&&b.tough){fx('guard');pop(b.mid,b.y-45,'#82fcff',27);b.enemy=false;s.defeated.push(b.i)}
 if(up&&s.shield>0)s.shield--;
 s.step=j.to;hero.x=b.mid;hero.y=b.y;fx('land');pop(hero.x,hero.y,'#ffffe0',10,.54);
 if(isApple(b)){
  s.apples.push(b.i);pop(b.mid,b.y-35,'#ff5441',21);fx('pop');showToast('Manzanas  '+s.apples.length+' / 3',.8);
  if(s.apples.length===3){save();hud();sideComplete('¡Las tres manzanas!','Ya podés viajar a las Agujas de Hielo.');return}
 }else if(hasOrb(b)){s.earned.push(s.stage*100+b.i);s.orbs++;fx('pop');pop(b.mid,b.y-30,'#ffcc22',14)}
 if(up&&s.stage===s.done+1)transform(midForm[s.stage]?.[s.step]);
 hud();save();if(b.end)summit();
}
function hasOrb(b){return b.i&&!b.end&&!b.enemy&&!guards[s.stage].includes(b.i)&&!s.earned.includes(s.stage*100+b.i)}
function isApple(b){return quest()==='fruit'&&s.stage===2&&[2,4,6].includes(b.i)&&!s.apples.includes(b.i)}
function summit(){
 if(s.stage===s.done+1){
  s.done++;transform(levelForm[s.done],false);fx('clear');save();hud();reward();
 }else if(quest()==='again'&&s.stage===4){s.replay=true;fx('clear');save();hud();sideComplete('¡Segunda vuelta!','Superaste de nuevo el Bosque Lunar. Te espera la escalera 8.')}
 else if(s.stage===10&&s.done===10)reward();
 else if(s.stage===s.done&&s.done<10)reward();
 else{sideComplete('¡Llegaste a la cima!',s.done===10?'Las diez escaleras están completas.':'Podés seguir explorando o volver a tu misión.')}
}
function direction(){return Number(isOn('right'))-Number(isOn('left'))}
function tick(dt){
 if(modal)return;
 clock+=dt;cast=Math.max(0,cast-dt);freeze=Math.max(0,freeze-dt);shake=Math.max(0,shake-31*dt);flash=Math.max(0,flash-1.45*dt);strike=Math.max(0,strike-dt);
 if(toastT>0&&(toastT-=dt)<=0)$('shout').hidden=true;
 if(training&&s.done&&(training.wait-=dt)<=0){train(training.x,training.y);training.wait+=.083}
 if(queue>0){queue-=dt;if(!hero.jump&&freeze<=0)startJump()}
 if(modal)return;
 if(isOn('jump')&&!hero.jump&&freeze<=0&&(holdTimer-=dt)<=0){startJump();holdTimer=.145}
 if(modal)return;
 if(hero.jump){
  const j=hero.jump;j.t+=dt;const u=Math.min(1,j.t/j.d);
  const top=Math.sqrt(j.lift),fall=Math.sqrt(Math.max(0,j.lift+j.ty-j.y));
  hero.x=lerp(j.x,j.tx,u*u*(3-2*u));hero.y=j.y-j.lift+((top+fall)*u-top)**2;
  if((isOn('fire')||strike>0)&&cast<=0&&u<.99&&!j.burn)fire();
  if(u>=1)land(j);
 }else if(freeze<=0){
  const dir=direction(),b=world[s.step];hero.walking=!!dir;
  if(dir){hero.face=dir;hero.x=clamp(hero.x+dir*dt*218*speed(),b.x+17,b.x+b.width-17)}
 }
 if(modal)return;
 for(const p of shots){
  p.age+=dt;if(p.age>=p.d&&p.target){if(!p.target.tough)defeat(p.target);else pop(p.tx,p.ty,'#ac80ff',14);p.target=null}
 }
 shots=shots.filter(p=>p.age<p.d);
 for(const p of particles){p.age+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=dt*530}
 particles=particles.filter(p=>p.age<p.life);
 labels=labels.filter(b=>(b.age+=dt)<.67);
 partySettle=clamp(partySettle+dt*(hero.jump||hero.walking?-4.4:2.05),0,1);
 const last=trail.at(-1);
 if(!last||Math.hypot(last.x-hero.x,(last.y-hero.y)*.55)>3){
  trail.push({x:hero.x,y:hero.y,dist:(last?.dist||0)+(last?Math.hypot(last.x-hero.x,(last.y-hero.y)*.55):0)});
  if(trail.length>240)trail.shift();
 }
 const j=hero.jump,targetY=j?lerp(j.y,j.ty,Math.min(1,j.t/j.d))+(hero.y-lerp(j.y,j.ty,Math.min(1,j.t/j.d)))*.16:hero.y;
 cam.x=lerp(cam.x,hero.x,1-Math.exp(-dt*8.8));cam.y=lerp(cam.y,targetY,1-Math.exp(-dt*7.5));
}
