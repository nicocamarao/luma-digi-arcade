'use strict';
const paths={
 jump:'M12 1 23 11 19 15 12 8 5 15 1 11ZM12 11 22 20 18 23 12 18 6 23 2 20Z',
 bolt:'M13 1H21L14 9H21L6 24 9 14H3Z',
 team:'M9 3a4 4 0 1 0 0 8 4 4 0 1 0 0-8M1 20V18C1 10 17 10 17 18V21H1ZM15 3C22 1 23 12 15 11Q18 7 15 3M17 13Q24 13 23 21H19Q20 16 17 13',
 stairs:'M1 22V16H7V10H13V4H23V22Z',
 pause:'M5 3H10V21H5ZM14 3H19V21H14Z',left:'M21 9H11L11 3 1 12 11 21V15H21Z',right:'M3 9H13V3L23 12 13 21V15H3Z',
 shield:'M12 1 22 5V10Q22 19 12 23Q2 19 2 10V5ZM12 5V19Q18 16 18 10V8Z',
 fire:'M12 1Q22 8 21 15C20 24 5 26 3 16Q2 12 7 7L8 12Q13 8 12 1M12 12Q5 21 12 21Q18 20 12 12Z',
 sound:'M2 9H6L12 4V20L6 15H2ZM15 7Q21 12 15 17L14 15Q17 12 14 9ZM18 4Q27 12 18 20L16.5 18Q24 12 16.5 6Z',
 mute:'M2 9H6L12 4V20L6 15H2ZM14 9 16 7 19 10 22 7 24 9 21 12 24 15 22 17 19 14 16 17 14 15 17 12Z',
 map:'M1 5 8 2 16 5 23 2V19L16 22 8 19 1 22ZM7 5 4 6.5V18L7 16.8ZM10 5.5V17L15 18.6V7ZM17 7V19L20.5 17V5.5Z',
 close:'M5 2 12 9 19 2 22 5 15 12 22 19 19 22 12 15 5 22 2 19 9 12 2 5Z',
 flag:'M3 2H6V3C11 0 17 7 22 3V15C16 19 12 12 6 15V23H3Z',
 hand:'M8 14V3A2 2 0 0 1 12 3V10Q14 8 16 10Q18 9 19 11Q23 10 22 15L20 22H9L2 14Q2 11 5 12Z',
 lock:'M5 10V8C5 -1 19 -1 19 8V10H21V22H3V10ZM8 10H16V8C16 3 8 3 8 8Z',
 check:'M1 13 5 9 10 14 20 3 24 7 10 22Z',play:'M5 2 22 12 5 22Z'
};
const icon=name=>'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="'+paths[name]+'"/></svg>';
document.querySelectorAll('[data-icon]').forEach(e=>e.innerHTML=icon(e.dataset.icon));
function soundBtn(){
 $('sound').innerHTML='<i>'+icon(s.sound?'sound':'mute')+'</i>';
 $('sound').setAttribute('aria-label',s.sound?'Silenciar':'Activar sonido');
}
function hint(){
 let ico='flag',msg='Llegá a la bandera';
 const b=world[s.step+1];
 if(!b&&s.done===10){ico='check';msg='¡Las diez cimas son tuyas!'}
 else if(!b)msg='Saltá para seguir tu aventura';
 else if(s.power<req[s.stage]){
  ico='hand';msg='Tocá el paisaje · Salto <b>'+s.power+' / '+req[s.stage]+'</b>';
 }else if(b.enemy&&b.tough){ico='shield';msg=s.shield?'¡Saltá! Te cubre el escudo':'Activá el escudo antes de saltar'}
 else if(b.enemy){ico='fire';msg='Saltá y lanzá fuego en el aire'}
 else if(quest()==='fruit'&&s.stage===2){msg='Juntá manzanas · <b>'+s.apples.length+' / 3</b>'}
 else if(quest()==='again'&&s.stage===4)msg='Volvé a conquistar la cima';
 else if(s.stage!==goal()&&s.done<10){ico='map';msg=quest()==='sum'?'Abrí el mapa para resolver la suma':'Misión en escalera '+goal()+' · Abrí el mapa'}
 else if(s.stage===10){ico='shield';msg=s.shield?'Escudo · '+s.shield+' de 2 escalones':'Guardias violetas · Usá el escudo'}
 else if(s.stage===1&&!s.done){msg=s.step?'Llegá a la bandera · '+s.step+' de 6':'Saltá hasta la bandera'}
 else if(s.stage===2&&!s.step)msg='¡Salto listo! Llegá a la cima';
 else if(s.stage===3&&s.step<2){ico='fire';msg='Usá el fuego mientras saltás'}
 else if(s.done===10){ico='check';msg='¡Las diez cimas son tuyas!'}
 else msg='Llegá a la cima · '+s.step+' de '+counts[s.stage];
 $('hint').innerHTML='<i>'+icon(ico)+'</i><span>'+msg+'</span>';
}
let faceShown=-1,stageShown=0;
function hud(){
 if(faceShown!==s.form||stageShown!==s.stage){headshot();fit();faceShown=s.form;stageShown=s.stage}
 $('stageNum').textContent=s.stage;$('stageName').textContent=worldNames[s.stage-1];$('jumpNum').textContent=s.power;
 $('form').textContent=s.form?forms[s.form]:'Gokú';
 $('velocity').textContent=Number(speed().toFixed(2))+'×';$('teamCount').textContent=s.done;
 $('track').innerHTML=Array.from({length:counts[s.stage]},(_,i)=>'<b class="'+(i<s.step?'on':'')+'"></b>').join('');
 $('level').setAttribute('aria-label','Escalera '+s.stage+' de 10. Escalón '+s.step+' de '+counts[s.stage]+'. Ver mapa');
 $('fire').hidden=s.done<2;$('shield').hidden=s.done<9;$('durability').textContent=s.shield||'';
 $('durability').hidden=!s.shield;$('shield').classList.toggle('active',s.shield>0);
 $('hud').classList.toggle('late',s.done>=9);soundBtn();hint();
}
const btn=(code,title,hot=false,mark='')=>'<button class="btn '+(hot?'main':'')+'" data-go="'+code+'">'+(mark?'<i>'+icon(mark)+'</i>':'')+title+'</button>';
function panel(mode,tag,title,html,closable=true){
 idleInput();modal=mode;$('hud').inert=true;$('veil').hidden=false;
 $('sheet').innerHTML=(closable?'<button class="mini close" data-go="close" aria-label="Cerrar"><i>'+icon('close')+'</i></button>':'')+'<small>'+tag+'</small><h1 id="title">'+title+'</h1>'+html;
 $('sheet').scrollTop=0;
}
function closePanel(){
 modal='';$('veil').hidden=true;$('hud').inert=false;$('sheet').innerHTML='';idleInput();$('shout').hidden=true;
}
function missionButton(){
 return btn('next',quest()==='sum'?'Resolver el desafío':quest()==='fruit'?'Buscar manzanas en la 2':quest()==='again'?'Volver a subir la 4':s.done===10?'Volver a la escalera 10':'Ir a la escalera '+goal(),true,'right');
}
function questText(){
 if(quest()==='sum')return s.done===3?'Resolvé la suma para abrir la escalera 4.':'Resolvé dos sumas para abrir la escalera 9.';
 if(quest()==='fruit')return 'Volvé a la escalera 2 y juntá <b>tres manzanas</b> para abrir la 6.';
 if(quest()==='again')return 'Subí otra vez la <b>escalera 4</b> para abrir la 8.';
 if(s.done===9)return 'Los guardias violetas resisten el fuego. Activá el <b>escudo con V</b> o su botón. Dura dos escalones y podés volver a activarlo.';
 return 'La escalera '+goal()+' requiere <b>'+req[goal()]+' de salto</b>.';
}
function follow(){
 if(quest()==='sum')mathPanel();else enter(goal());
}
function badge(id,ally=-1){
 const g=$(id).getContext('2d');g.imageSmoothingQuality='high';if(ally>=0)friend(g,ally,80,156,152,0);
 else model(g,80,156,152,0,s.form);
}
const disc=id=>'<canvas width="160" height="160" id="'+id+'"></canvas>';
function reward(){
 const n=s.done;
 if(n===10){
  panel('victory','10 de 10 · Victoria','¡Ganaste!', '<div class="ribbon">'+disc('heroPrize')+'Gigamax Arcoíris</div><p><b>Jeice</b> se une al equipo. Ahora te siguen los diez. Explorá las islas con tu forma más grande.</p>'+roster()+btn('close','Ver al equipo',true,'team')+btn('map','Mapa de escaleras',false,'map'),false);
  badge('heroPrize');rosterPics();return;
 }
 let txt=n===1?'Desbloqueaste el <b>entrenamiento</b>. Cada toque en el paisaje suma 1 de salto. Tocá 10 veces para pasar de 10 a 20.':n===2?'Desbloqueaste <b>fuego con C</b>. Saltá y dispará en el aire. En celular, tocá la llama.':n===9?'<b>¡Escudo desbloqueado!</b> ':'';
 if([3,5,7,9].includes(n))txt+=' Velocidad <b>×'+Number(speed().toFixed(2))+'</b>.';
 panel('reward','Escalera '+n+' superada','¡'+forms[levelForm[n]]+'!','<div class="ribbon">'+disc('ally')+friends[n-1]+' se suma al equipo</div><p>'+txt+'</p><p>'+questText()+'</p>'+missionButton()+btn('map','Ver mapa',false,'map'),false);
 badge('ally',n-1);
}
function sideComplete(title,desc){
 panel('side','Misión de las islas',title,'<p>'+desc+'</p>'+(s.done<10?missionButton():'')+btn('map','Ver mapa',false,'map'));
}
let sumAnswer=0;
function mathPanel(){
 const a=Math.floor(Math.random()*(s.math?22:8))+(s.math?12:3),b=Math.floor(Math.random()*(s.math?16:7))+3;
 sumAnswer=a+b;
 const vals=[sumAnswer,sumAnswer-(s.math===2?10:2),sumAnswer+1+Math.floor(Math.random()*3)];
 for(let i=2;i>0;i--){let j=Math.floor(Math.random()*(i+1));[vals[i],vals[j]]=[vals[j],vals[i]]}
 panel('math','Desafío de Bulma'+(s.math?' · '+s.math+' / 2':''),'Abrí el camino','<div class="ribbon">'+disc('mathAlly')+'<span class="question">'+a+' + '+b+'</span></div><p id="feedback">Elegí el resultado para seguir.</p><div class="answers">'+vals.map(v=>btn('answer-'+v,v,true)).join('')+'</div>'+btn('map','Volver al mapa',false,'map'),false);badge('mathAlly',3);
}
function answer(value){
 if(value!==sumAnswer){fx('hit');$('feedback').textContent='¡Casi! Probá con otro resultado.';return}
 s.math++;save();fx('clear');
 if(quest()==='sum')mathPanel();
 else sideComplete('¡Correcto!','Se abrió la escalera '+goal()+'. Necesitás <b>'+req[goal()]+' de salto</b>.');
}
function mapPanel(){
 let h='';
 for(let i=1;i<=10;i++){
  const locked=i>maxStage();
  h+='<button class="choice '+(i===s.stage?'current':'')+'" data-go="go-'+i+'" '+(locked?'disabled':'')+'><span class="num">'+(locked?'<i>'+icon('lock')+'</i>':i)+'</span><span>'+(locked?i+' · ':'')+worldNames[i-1]+'<small>'+(i<=s.done?'✓ ':'')+'Salto '+req[i]+'</small></span></button>';
 }
 const here=goal()===s.stage&&!world[s.step].end&&quest()!=='sum';
 panel('map','Las diez escaleras','Mapa de las islas',(s.done?'<button id="trainMap" data-go="train" class="choice trainMap"><i>'+icon('jump')+'</i> Entrenar salto · '+s.power+' (+1)</button>':'')+'<div class="grid">'+h+'</div><p class="note">'+(s.done===10?'Completaste las diez escaleras.':questText())+'</p>'+(here?btn('close','Continuar',true,'play'):missionButton())+'<p class="note">Al elegir una isla volvés a su base. Conservás tu entrenamiento y tu equipo.</p>');
}
function roster(){return '<div class="team">'+friends.slice(0,s.done).map((n,i)=>'<div>'+disc('pal'+i)+n+'</div>').join('')+'</div>'}
function rosterPics(){for(let i=0;i<s.done;i++)badge('pal'+i,i)}
function teamPanel(){
 let h=forms.map((f,i)=>'<button class="choice '+(i===s.form?'current':'')+'" data-go="form-'+i+'" '+(i>s.best?'disabled':'')+'><i style="background:'+(rainbow(i)?'linear-gradient(45deg,#ff4283,#fff546,#27e2ff)':tones[i])+'"></i>'+f+'</button>').join('');
 panel('team',s.orbs+' esferas · '+s.done+' amigos','Transformaciones','<div class="grid forms">'+h+'</div>'+roster()+'<p class="note">Salto '+s.power+' · Velocidad ×'+Number(speed().toFixed(2))+'</p>'+btn('close','Volver al juego',true));
 rosterPics();
}
function pausePanel(){
 panel('pause','Gokú · Las diez escaleras','Pausa','<p><b>Espacio / ↑</b> salta al siguiente escalón. Movete con A y D o las flechas. Mantené izquierda al saltar para volver.</p><p>Tocá o mantené pulsado el paisaje para entrenar después de la primera cima. Usá <b>C</b> para el fuego y <b>V</b> para el escudo cuando los ganes.</p>'+btn('close','Continuar',true,'play')+'<div class="tools">'+btn('map','Mapa',false,'map')+btn('team','Equipo',false,'team')+'</div><div class="tools">'+btn('audio',s.sound?'Silenciar':'Activar audio',false,s.sound?'sound':'mute')+btn('full','Pantalla completa')+'</div>'+btn('restart','Reiniciar esta escalera')+'<p class="note">'+(canSave?'Progreso guardado en este navegador':'El navegador bloqueó el guardado. No cierres esta pestaña.')+'</p>'+btn('reset','Nueva partida')+btn('exit','Volver a Luma'));
}
function toggleSound(){s.sound=!s.sound;audioOn();fx('pop');soundBtn();save()}
$('sheet').addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return;audioOn();
 const [code,num]=b.dataset.go.split('-');const n=Number(num);
 switch(code){
 case 'close':closePanel();break;
 case 'next':follow();break;
 case 'train':s.power++;fx('train');$('trainMap').innerHTML='<i>'+icon('jump')+'</i> Entrenar salto · '+s.power+' (+1)';hud();save();break;
 case 'answer':answer(n);break;
 case 'go':enter(n);break;
 case 'map':mapPanel();break;
 case 'team':teamPanel();break;
 case 'audio':toggleSound();pausePanel();break;
 case 'full':closePanel();try{(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>showToast('Usá la pantalla completa de Luma'))}catch{showToast('Usá la pantalla completa de Luma')}break;
 case 'restart':enter(s.stage);break;
 case 'reset':panel('reset','Nueva partida','¿Empezar de cero?','<p>Se borrará el progreso de Las diez escaleras en este navegador.</p>'+btn('close','Conservar mi partida',true)+btn('confirm','Borrar y empezar'));break;
 case 'confirm':s=blank();enter(1);break;
 case 'form':if(n<=s.best){s.form=n;save();closePanel();hud();flash=.36;fx('upgrade')}break;
 case 'exit':if(parent!==window)parent.postMessage('luma-back',location.origin);else location.assign('../luma/');break;
 }
});
const showMap=()=>{if(!modal)mapPanel()};
$('sound').onclick=toggleSound;$('pause').onclick=pausePanel;$('map').onclick=$('level').onclick=showMap;$('player').onclick=teamPanel;
function press(action){
 audioOn();
 if(action==='jump'){holdTimer=.145;if(!hero.jump&&!freeze)startJump();else queue=.23}
 if(action==='fire')fire();
 if(action==='shield')activate();
}
for(let action of ['left','right','jump','fire','shield']){
 const el=$(action);
 el.addEventListener('pointerdown',e=>{
  if(modal||e.button>0)return;
  e.preventDefault();el.setPointerCapture(e.pointerId);pointKeys.set(e.pointerId,action);el.classList.add('down');press(action);
 });
 el.addEventListener('click',e=>{if(e.detail===0&&!modal)press(action)});
}
canvas.addEventListener('pointerdown',e=>{
 if(modal||e.button>0)return;
 audioOn();canvas.setPointerCapture(e.pointerId);
 const x=e.clientX/unit-originX,y=e.clientY/unit-originY;
 training={x,y,wait:.42,id:e.pointerId};train(x,y);
});
function release(e){
 if(training?.id===e.pointerId)training=null;
 const a=pointKeys.get(e.pointerId);pointKeys.delete(e.pointerId);
 if(a&&!isOn(a))$(a).classList.remove('down');
}
['pointerup','pointercancel','lostpointercapture'].forEach(k=>addEventListener(k,release));
const bindings={KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',ArrowUp:'jump',KeyW:'jump',Space:'jump',KeyC:'fire',KeyV:'shield'};
addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey)return;
 const c=e.code;
 if(c==='Escape'||c==='KeyP'||c==='KeyM'){
  e.preventDefault();if(e.repeat)return;
  if(!modal){if(c==='KeyM')mapPanel();else pausePanel()}else if(['pause','map','team','reset'].includes(modal))closePanel();
  return;
 }
 if(modal)return;
 const a=bindings[c];if(!a)return;
 e.preventDefault();if(e.repeat||keys.has(a))return;keys.add(a);$(a).classList.add('down');press(a);
});
addEventListener('keyup',e=>{const a=bindings[e.code];if(a){keys.delete(a);if(!isOn(a))$(a).classList.remove('down')}});
addEventListener('blur',idleInput);addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('visibilitychange',()=>{if(document.hidden){idleInput();if(started)save()}});
let prevTime=0;
function frame(now){
 let dt=Math.min(.085,(now-prevTime)/1000);prevTime=now;
 if(!modal){
  while(dt>.00001){let step=Math.min(1/90,dt);tick(step);dt-=step}
  paint();
 }
 requestAnimationFrame(frame);
}
readImages.then(()=>{
 enter(s.stage,true);fit();paint();started=true;$('boot').hidden=true;
 if(world[s.step].end&&s.stage===s.done)reward();
 if(parent!==window)window.focus();
 requestAnimationFrame(frame);
}).catch(e=>{console.error(e);$('boot').innerHTML='<span>Falta cargar una isla</span><button class="btn" style="max-width:200px" onclick="location.reload()">Volver a intentar</button>'});
