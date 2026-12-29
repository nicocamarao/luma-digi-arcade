/* Sunset Drive — career, destination guidance and additional playable districts.
   The island's road uses (x,s). All career targets use local metres (x,z=-s). */
function makeStory(G){
'use strict'
const {T,scene,indoor,skyMap,noiseMap,renderer,camera,createCar,createActor,streetH,nearS,place,atmo,hemi,sun,lightDir,contact,draw3,m,clearKeys,effect,body,mapCtx}=G
const {abs,hypot,round,min,max,cos,sin,atan2,PI}=Math, clamp=(x,l,h)=>max(l,min(h,x)),wrap=y=>atan2(sin(y),cos(y)), $=id=>document.getElementById(id),fmt=v=>'$'+v.toLocaleString('es-UY')
const quests=[
 ['kiss','Un beso en la rambla','Acercate a la chica de rojo a pie, sin estrellas policiales. Esperá junto a ella.',1000],
 ['shoplift','De a dos','En Costa Sur pisá dos círculos. En los mercados del Centro usá E en el mostrador.',1500],
 ['escape','Fuera del radar','Perdé a la policía alejándote o pintá el auto en un garaje.',1800],
 ['fruit','Fruta de estación','Usá E junto a un puesto de fruta para llevarte una pieza.',950],
 ['punch','Puños arriba','A pie, acercate a alguien y usá F o el botón Golpe.',1200],
 ['paint','Cambio de color','Entrá con un auto al garaje y elegí otra pintura. También se repara el auto.',1600],
 ['wreck','Chatarra','Destrozá un auto con choques o llevalo a la prensa del garaje.',1900],
 ['heli','Desde el cielo','Acumulá dos estrellas. Esperá a que aterrice el helicóptero y subí con E.',3600],
 ['bridge','Del mar al Centro','Cruzá el puente de la rambla hacia la avenida 18 de Julio.',2000],
 ['jump','Por encima de la ciudad','Pasá sobre un trampolín a pie o en auto.',1700],
 ['home','Puertas abiertas','Entrá a una de las casas de Montevideo.',1800],
 ['star','Estrella escondida','Buscá una estrella dentro de una casa o un local.',2100],
 ['safe','En el fondo','Abrí la caja fuerte de una casa con E.',2400],
 ['love','En buena compañía','Al reunir $10.000, Sol se suma a tus paseos.',0],
 ['villa','Las llaves del verano','Con $20.000 la casa con piscina en la rambla es tuya.',0],
 ['visit','Como en casa','Entrá a tu mansión de la rambla.',1900],
 ['swim','Un chapuzón','Entrá al agua en la piscina de la mansión.',2300],
 ['drink','La barra','Elegí un trago y esperá a que te lo traiga el mayordomo.',1900],
 ['food','Cena con vista','Pedí algo para comer en el comedor de tu casa.',2000],
 ['dance','A la pista','Bailá en la pista de la mansión.',2300],
 ['party','Fiesta en la piscina','Con la casa desbloqueada, invitá a diez personas con E y llevalas a tu casa, juntas o en grupos.',5500],
 ['reducto','Rumbo a Reducto','Pasá por Enrique Martínez 1708 en el mapa de Kiri.',3600],
 ['jet','Alas propias','Reuní $50.000 para desbloquear el jet en Montevideo.',0],
 ['fly','Piloto privado','Subí al jet junto al puente. Acelerá para despegar.',3000],
 ['punta','Destino Punta del Este','Atravesá el aro dorado en el cielo de Montevideo con tu jet.',4000],
 ['sail','Capitán por un día','Andá al puerto de Punta del Este y tomá el timón del yate.',2500],
 ['cruise','En cubierta','Dejale el timón a Sol y recorré la cubierta mientras navegan.',2500],
 ['yacht','Noche en el yate','Invitá con E a diez personas de la costa y embarcalas en el puerto para la fiesta final.',10000]
]
const Q=Object.fromEntries(quests.map(q=>[q[0],q])),SAVE='sunset.drive.uy.3'
let pace=1,game,w,d,zone='R',area=null,room=null,back=null,city=null,coast=null,boat=null,flight=null,heli=null,autoOn=false,way=[],item=null,aim=null,alt=null,menuOpen=false,jump=0,delay=0,touchdown=0,combo=0,prevWanted=0,lastSave='',tag='',airTimer=0,alarm=0,inviteQueue=[],trail=[],upper=0,devastated=0,queued=[],coolNotice=0,smDir=0,moveTime=0
const island=()=>zone==='R',outside=()=>!room&&zone!=='D'&&!w.inside,point=()=>({x:w.x,z:-w.s}),XZ=o=>({x:o.x,z:-o.s,yaw:o.yaw||0}),dz=(a,b)=>island()&&!w.inside?nearS(b.z-a.z):b.z-a.z,dist=(a,b)=>hypot(b.x-a.x,dz(a,b))
const near=(all,filter=()=>true)=>{let p=point(),found=null,ds=Infinity;for(let x of all||[])if(filter(x)){let r=dist(p,x);if(r<ds){ds=r;found=x}}return found}
const labelFor=id=>Q[id]?.[1]||id,done=id=>!!d.done[id],blonde=()=>done('love'),toast=(msg,t=2.1)=>game.pop(msg,t)
const villa={x:-13.48,z:-54},bridge={x:35,z:-80},hangar={x:733,z:3696,yaw:0},haloPoint={x:739,z:3160,y:112}
const R={stalls:[],garages:[],pads:[],doors:[],spots:[],scene}
for(let i=0;i<8;i++){R.stalls.push({x:12.35,z:-26-i*400});R.garages.push({x:-11.97,z:-38-i*400});R.pads.push({x:4.1,z:-106-i*400});R.doors.push({x:-13.35,z:-65-i*400,name:'Casa de la rambla',shop:false})}
const targets=[['rambla','Rambla de Pocitos','Regresar a la isla'],['bridge','Centro','Puente y avenida 18 de Julio'],['reducto','Reducto','Enrique Martínez 1708'],['garage','Garaje','Pintura, reparación y prensa'],['fruit','Feria','Puesto de frutas'],['shoplift','Costa Sur','Tienda de la rambla'],['residence','Mi casa','Piscina y terraza'],['airfield','Mi jet','Pista de Montevideo'],['dock','Puerto de Punta del Este','Ir al yate']]
function save(){
 if(!d||w.race)return
 d.cash=w.cash;d.bags=w.bags
 const s=JSON.stringify(d);if(s===lastSave)return
 try{localStorage.setItem(SAVE,s);lastSave=s}catch{}
}
function award(id){
 if(done(id)||!Q[id])return
 d.done[id]=true;w.cash+=Q[id][3]
 queued.push('✓ '+labelFor(id)+(Q[id][3]?'   +'+fmt(Q[id][3]):''))
 if(d.active===id){
    d.active=quests.find(q=>!done(q[0]))?.[0]||'yacht'
    if(quests.every(q=>done(q[0])))queued.push('¡Completaste las 28 misiones!')
    if(!alt){if(autoOn&&w.car&&!flight&&!driveBoat)moveTo(point(),w.yaw,0);stop()}
 }
 effect('pickup');save()
}
function check(){
 if(w.kissTime>0)award('kiss')
 if(w.bags>=2)award('shoplift')
 if(w.landedHit)award('punch')
 if(w.wrecked)award('wreck')
 if(prevWanted&&!w.wanted&&!w.arrest&&!w.ended)award('escape')
 prevWanted=w.wanted
 if(w.cash>=10000)award('love')
 if(w.cash>=20000)award('villa')
 if(w.cash>=50000)award('jet')
 if(coolNotice<=0&&queued.length){toast(queued.shift(),2.3);coolNotice=2.4}
 save()
}
function money(n){w.cash+=n;check()}
function crime(n){game.heat(n);prevWanted=w.wanted;alarm=0}
function clearPolice(){
 if(w.wanted)award('escape')
 w.wanted=w.grabTime=w.escape=w.hotTime=w.heat=0;w.police=[];w.cops=[];heli=null;alarm=airTimer=prevWanted=0
}
function stop(){pace=1;$('sdFast').hidden=true;autoOn=false;way=[];tag='';moveTime=0;$('sdNav').classList.remove('on')}
function reset(g){
 game=g;w=g.w;stop();driveBoat=cruising=menuOpen=false;seaPhase=0;zoneStamp='';nearDoors=[];zone='R';area=R;room=back=boat=heli=flight=item=aim=alt=null
 inviteQueue=[];trail=[];jump=touchdown=upper=delay=combo=prevWanted=airTimer=alarm=coolNotice=devastated=smDir=0;queued=[];lastSave=''
 body.classList.remove('shot');$('sdSheet').hidden=true;$('sdNav').hidden=w.race
 for(const a of [city,coast])if(a){a.npcs.forEach(n=>{n.recruited=false;n.down=n.hurt=0});a.cars=a.origCars.map(v=>({...v}))}
 for(const x of Object.values(venues))x.scene?.remove(avatar)
 for(const a of [marker,...extras,heliModel,jetModel,deckModel])a.removeFromParent()
 for(const entry of Object.values(venues))entry.dispose?.()
 venues={}
 if(w.race){for(let o of art)o.obj.visible=false;arch.visible=false;return}
 arch.visible=true
 let old={};try{old=JSON.parse(localStorage.getItem(SAVE))||{}}catch{}
 d={cash:0,bags:0,active:'kiss',done:{},taken:{},party:0,yacht:0,guests:[],paint:null,...old}
 if(!Q[d.active])d.active='kiss'
 w.cash=d.cash;w.bags=d.bags;inviteQueue=d.guests
 for(const n of inviteQueue)if(n.zone==='R'){let npc=w.npcs.find(p=>p.kind==='ped'&&p.index===n.i);if(npc)npc.recruited=true}
 w.featured.color=d.paint??w.paint
 if(coast)boat={...coast.boat}
 check();refresh()
}
function open(title,cap='SUNSET DRIVE'){
 if(G.menuState()!=='drive'&&!menuOpen)return false
 if(!menuOpen)G.setPause(true)
 menuOpen=true;$('sdTitle').textContent=title;$('sdCap').textContent=cap;$('sdSheet').hidden=false
 $('sdTabs').replaceChildren();$('sdList').replaceChildren();$('sdCredits').textContent='';$('sdScroll').scrollTop=0
 return true
}
function close(){if(!menuOpen)return;menuOpen=false;$('sdSheet').hidden=true;G.setPause(false)}
function button(parent,text,func){
 const a=document.createElement('button');a.textContent=text;a.onclick=func;$(parent).append(a);return a
}
function row(i,name,small,reward,func,cls=''){
 const b=button('sdList','',func);b.className=cls
 b.innerHTML='<i></i><div><b></b><small></small></div><em></em>'
 for(const [j,v] of [['i',i],['b',name],['small',small],['em',reward]])b.querySelector(j).textContent=v
 return b
}
function choose(title,options){
 if(!open(title,'SUNSET DRIVE   /   ELEGÍ UNA OPCIÓN'))return
 options.forEach((o,i)=>{const b=row(('0'+(i+1)).slice(-2),o.label,o.hint||'','›',()=>{close();o.action();refresh()})
 if(o.color!=null)b.querySelector('i').style.color='#'+o.color.toString(16).padStart(6,'0')})
}
function panel(tab=0){
 if(!open('Misiones','SUNSET DRIVE   /   '+Object.keys(d.done).length+' DE '+quests.length))return
 ;['Historia','Destinos'].forEach((n,i)=>button('sdTabs',n,()=>panel(i)).classList.toggle('sel',tab===i))
 const f=document.createElement('span');f.textContent=fmt(w.cash);$('sdTabs').append(f)
 if(!tab){
 quests.forEach(([id,name,info,r],i)=>{
  const active=d.active===id&&!alt
  row(done(id)?'✓':String(i+1).padStart(2,'0'),name,info,done(id)?'Hecha':r?'+'+fmt(r):'◆',()=>{
    d.active=id;alt=null;stop();save();close();refresh();auto()
  },(active?'active ':'')+(done(id)?'complete':''))
 })
 let b=$('sdList').querySelector('.active');if(b)$('sdScroll').scrollTop=max(0,b.offsetTop-$('sdList').offsetTop-16)
 }else{
  const go=(id,name,info,obj)=>row('↗',name,info,'Ir',()=>{alt={id,name,obj};stop();close();refresh();auto()})
  const localPlaces=zone==='P'||zone==='D'||room?.kind==='yacht'?coast.spots:[]
  for(let a of localPlaces)go('coast',a.name,'Punta del Este',a)
  targets.forEach(t=>go(...t))
  const C=getCity()
  const all=[...C.spots,...C.doors.filter(x=>x.name&&x.shop)]
  const input=document.createElement('input');input.type='search';input.placeholder='Buscar un lugar de Montevideo';input.style.cssText='background:#fff1;border:1px solid #fff3;border-radius:9px;padding:14px;color:white;font:16px Sans;user-select:text'
  $('sdList').prepend(input)
  const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
  function showPlaces(){
   const s=norm(input.value)
   while($('sdList').children.length>targets.length+localPlaces.length+1)$('sdList').lastChild.remove()
   Array.from($('sdList').children).slice(1).forEach(b=>b.style.display=s?'none':'')
   const list=all.filter(x=>x.name&&norm(x.name).includes(s)).slice(0,80)
   for(const x of list)go('place',x.name,'Montevideo',x)
   if(!list.length){const t=document.createElement('p');t.innerText='No hay coincidencias';$('sdList').append(t)}
  }
  input.oninput=showPlaces;showPlaces()
 }
 $('sdCredits').innerHTML='Elegí un objetivo para ir en automático. Podés completarlos en cualquier orden. El avance se guarda en este navegador.<br>Mapa adaptado de Kiri · Intendencia de Montevideo, Catastro, INE y <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© colaboradores de OpenStreetMap (ODbL 1.0)</a>.'
}
$('sdFast').onclick=()=>{pace=pace===1?5:1;refresh()}
$('sdOpen').onclick=()=>panel()
$('sdClose').onclick=close
$('sdSheet').onclick=e=>{if(e.target===$('sdSheet'))close()}
$('sdGo').onclick=$('sdRoute').onclick=auto
function auto(){
 if(autoOn){stop();refresh();return}
 if(room?.cinematic()||w.arrest)return
 clearKeys();refresh()
 if(!aim){toast('Elegí otro destino en Misiones');return}
 autoOn=true;way=[];tag='';$('sdNav').classList.add('on')
}
// Scenery and characters. Only nearby stalls are drawn, including on the island.
const actor=(kind,i=0)=>{const a=createActor(kind,i,kind!=='ped')
 let b=new T.Mesh(G.shadowPad,G.shadowPerson);b.rotation.x=-PI/2;b.position.y=.016;a.add(b);return a}
function pose(a,p){
 a.visible=true;a.position.set(p.x,p.y||0,p.z);a.rotation.set(0,-(p.yaw||0),0)
 a.userData.pose({time:(w?.t||0)+(p.index||0)*.47,phase:p.phase||0,speed:p.speed||0,punch:p.punch||0,hurt:p.hurt||0,down:p.down||0,kiss:p.kiss||0})
}
function add(to,o){if(o.parent!==to)to.add(o);o.visible=true;return o}
function local(to,o,p,y=0,yaw=p.yaw||0){
 add(to,o)
 if(to===scene){place(o,-p.z,p.x,streetH(-p.z,p.x)+y);o.rotation.y-=yaw}
 else{o.position.set(p.x,y,p.z);o.rotation.set(0,-yaw,0)}
 return o
}
const actorPose=(to,a,p)=>{pose(a,p);if(to===scene)local(to,a,p,p.y||0);else add(to,a)}
const avatar=actor('player'),girl=actor('woman',6),guests=Array.from({length:10},(_,i)=>actor('ped',i+1)),crowd=Array.from({length:18},(_,i)=>actor('ped',i+4)),officers=Array.from({length:5},(_,i)=>actor('police',i))
const extraCars=Array.from({length:10},(_,i)=>{let a=createCar(0xd63824,i===0);contact(a);return a})
const basics={T,skyMap,noiseMap},heliModel=craft(basics,'heli'),jetModel=craft(basics,'jet'),deckModel=craft(basics,'yacht')
const extras=[avatar,girl,...guests,...crowd,...officers,...extraCars]
const cube=new T.BoxGeometry(), sphere=new T.SphereGeometry(1,9,7)
const mats=new Map()
function block(g,x,y,z,l,h,b,color,lit=false,shape=cube){
 let id=color+' '+lit
 if(!mats.has(id))mats.set(id,lit?new T.MeshBasicMaterial({color,toneMapped:false}):new T.MeshStandardMaterial({color,roughness:.6}))
 let o=new T.Mesh(shape,mats.get(id));o.scale.set(l,h,b);o.position.set(x,y,z);o.castShadow=o.receiveShadow=!lit;g.add(o);return o
}
function sign(g,text,x,y,z,width,height,bg='#161c35',fg='#ffdc93',rot=0){
 let c=document.createElement('canvas');c.width=768;c.height=160
 let k=c.getContext('2d');k.fillStyle=bg;k.fillRect(0,0,768,160);k.fillStyle=fg;k.fillRect(0,148,768,5);k.font='bold 82px Sans,Arial';k.textAlign='center';k.fillText(text,384,103,734)
 let tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 let a=new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({map:tex,toneMapped:false}));a.position.set(x,y,z);a.rotation.y=rot;g.add(a);return a
}
const arch=new T.Group();scene.add(arch)
function anchor(x,s,yaw=0,group=arch){let a=new T.Group();place(a,s,x,.15);a.rotation.y-=yaw;group.add(a);return a}
function shopModel(k){
 let g=new T.Group()
 const teal=0x215156,ink=0x22243c,wood=0x914527
 if(k==='fruit'){
  for(let j of [-1,1])for(let v of [-1,1])block(g,j*1.36,1.19,v*.54,.09,2.38,.09,wood)
  block(g,0,.46,0,2.86,.91,1.25,wood)
  for(let i=0;i<9;i++){let x=(i-4)*.36,c=i%2?0xff8546:0xffede2
    block(g,x,2.42,0,.36,.12,1.99,c).rotation.x=.13
    block(g,x,2.16,.93,.36,.3,.09,c)
  }
  for(let j=0;j<4;j++)block(g,(j-1.5)*.91,1,0,.07,.24,1.24,0xdb9a5b)
  let fruits=new T.InstancedMesh(sphere,new T.MeshStandardMaterial({roughness:.52}),60),o=new T.Object3D()
  for(let i=0;i<60;i++){
   let j=i%12;o.position.set((j-5.5)*.226,1.075+sin(i*3.14/5)*.036,(Math.floor(i/12)-2)*.228);o.scale.set(.12,.125,.118);o.updateMatrix();fruits.setMatrixAt(i,o.matrix);fruits.setColorAt(i,new T.Color([0xe53a35,0xffae1c,0x94c132][Math.floor(j/4)]))
  }
  fruits.castShadow=true;g.add(fruits)
  sign(g,'FRUTAS   /   3 × $ 90',0,.54,.635,2.69,.58,'#135b4a','#ffe4a6')
  let seller=actor('clerk');pose(seller,{x:0,z:-1,yaw:PI});g.add(seller)
 }else if(k==='garage'){
   for(const s of [-1,1]){
    block(g,s*2.47,1.8,0,.22,3.6,6.5,ink)
    for(let t of [-1,1])block(g,s*2.47,1.78,t*3.26,.16,3.54,.045,0x5ffbee,true)
    sign(g,'GARAGE  •  24 H',0,3.48,s*3.32,5.32,1.04,'#142637','#77fae4',s<0?PI:0)
   }
   block(g,0,3.87,0,5.41,.31,6.6,ink)
   block(g,0,.028,0,4.92,.055,6.46,teal)
   for(let j of [-1,1])block(g,j*1.22,.062,0,.065,.02,6.37,0xffc56c,true)
   for(let j of [-2,0,2])block(g,0,3.66,j,3.87,.07,.17,0xffe4bb,true)
 }else if(k==='pad'){
   let a=block(g,0,.22,0,1.37,.37,1.37,ink,false,new T.CylinderGeometry(1,1,1,28))
   block(g,0,.39,0,1.33,1.33,.7,0x38eeca,true,new T.TorusGeometry(1,.085,8,32)).rotation.x=PI/2
   for(const s of [-1,1])block(g,s*.32,.414,0,.82,.05,.14,0xffae52,true).rotation.y=-s*.6
 }
 return g
}
const art=[]
function decorate(A){
 for(let [list,k] of [[A.stalls,'fruit'],[A.garages,'garage'],[A===R?A.pads:[],'pad']])for(let p of list){
   const obj=shopModel(k);local(A.scene,obj,p,A===R?0:.02,k==='fruit'?(A===R?PI/2:(p.yaw||0)+PI/2):p.yaw||0);art.push({obj,p,A})
 }
}
decorate(R)
for(let p of R.doors){
 const a=anchor(-17.36,-p.z,-PI/2)
 block(a,0,1.3,0,1.7,2.65,.82,0x2a394d);block(a,.54,1.21,.45,.09,.33,.075,0xffd984)
 sign(a,'CASA   •   '+(-p.z),0,2.86,.43,2.43,.48)
}
const entrance=anchor(-16.6,54,-PI/2)
block(entrance,0,1.77,0,8.1,3.56,2.38,0xe2baa0)
block(entrance,0,1.4,1.22,5.9,2.81,.12,0x1a3847)
for(let i=-3;i<=3;i++)block(entrance,i,1.4,1.29,.055,2.82,.1,0x935338)
block(entrance,0,3.5,1.4,8.3,.21,2.4,0x393645)
sign(entrance,'VILLA   •   SOL',0,3.21,1.63,4.9,.73)
for(let s of [-1,1])block(entrance,s*3.56,1.57,1.23,.081,2.56,.1,0xffd077,true)
const ramp=anchor(13,80,PI/2)
block(ramp,0,.215,-39,10,.42,76,0x454251)
block(ramp,0,.204,1.59,10,.11,5.52,0x59545c).rotation.x=.076
for(const s of [-1,1]){
 block(ramp,s*4.92,.8,-39,.23,.82,76,0xd5b796)
 block(ramp,s*4.82,1.24,-39,.08,.047,76,0xffbe67,true)
 block(ramp,s*4.6,2.79,-7,.15,5.26,.15,0x2a3441)
 for(let i=0;i<9;i++)block(ramp,s*.1,.439,-4-i*9,.087,.025,4,0xffd689)
}
sign(ramp,'↑   CENTRO   /   MAGALLANES',0,5.25,-7,9.86,1.65,'#135452','#fff1d3')
const marker=new T.Group()
block(marker,0,0,0,.235,.40,.235,0xffbe59,true,new T.OctahedronGeometry(1))
block(marker,0,-.6,0,.048,.048,.048,0xffe9ba,true,sphere)
const ring=new T.Group()
block(ring,haloPoint.x,haloPoint.y,haloPoint.z,26,26,26,0xffb039,true,new T.TorusGeometry(1,.055,12,76))
block(ring,haloPoint.x,haloPoint.y,haloPoint.z,28,28,28,0xfffaec,true,new T.TorusGeometry(1,.013,8,76))
sign(ring,'PUNTA DEL ESTE  ↗',haloPoint.x,haloPoint.y+36,haloPoint.z,53,10)
function world(fn){
 const s=new T.Scene(),altSun=sun.clone(),sky=atmo.clone();sky.frustumCulled=false
 const target=new T.Object3D();altSun.target=target;s.add(altSun,target,hemi.clone(),sky)
 s.environment=scene.environment;s.fog=new T.FogExp2(0xe6b2a0,.0036)
 const a=fn({...basics,scene:s})
 for(const [i,n] of a.npcs.entries()){n.index=i;n.homeX=n.x;n.homeZ=n.z;n.yaw=i*7.511}
 a.cars=(a.cars||[]).map((p,i)=>({...p,id:2000+i,color:[0xdc6430,0x316298,0xe5d4b2,0x922e28,0x243238,0xedcb41][i%6],damage:0}))
 a.origCars=a.cars.map(v=>({...v}))
 return Object.assign(a,{scene:s,sun:altSun})
}
function getCity(){
 if(!city){city=world(buildCity);decorate(city);city.scene.add(ring)}
 return city
}
function getCoast(){
 if(!coast)coast=world(buildCoast)
 if(!boat)boat={...coast.boat}
 return coast
}
let venues={},driveBoat=false,cruising=false,seaPhase=0,zoneStamp='',nearDoors=[]
function moveTo(p,yaw=p.yaw??w.yaw,v=0){
 w.x=p.x;w.s=-p.z;w.yaw=yaw;w.v=v
 Object.assign(w.car||w.player,{x:p.x,s:-p.z,z:p.z,yaw})
 if(w.car&&zone==='R')m.place(w.x,w.s,v,yaw)
}
function sceneTo(k,p,keep=false){
 if(!keep)stop()
 zone=k;area=k==='R'?R:k==='C'?getCity():k==='P'||k==='D'?getCoast():room
 if(k==='C'||k==='P')for(const n of inviteQueue)if(n.zone===k&&area.npcs[n.i])area.npcs[n.i].recruited=true
 w.inside=false;w.target=null;w.door=false;w.view=w.car?0:(p.yaw||0);w.tilt=w.mode=w.lift=w.jumpH=jump=0
 w.cops=[];w.police=[];w.grabTime=0;heli=null;airTimer=alarm=0
 w.player.punch=w.player.hurt=w.player.speed=w.player.down=0;w.fight=w.kissTime=w.player.kiss=w.woman.kiss=0
 trail=[];way=[];tag='';zoneStamp='';nearDoors=[];delay=.35
 moveTo(p,p.yaw||0);smDir=p.yaw||0
 if(island()){game.sync();game.context()}else w.zone=k==='V'?room.title:k==='C'?area.zone(w.x,-w.s):'Punta del Este'
}
function transition(title,sub){
 const e=$('sdArrival');$('sdSub').textContent=sub;$('sdCity').textContent=title
 e.classList.remove('arrived');void e.offsetWidth;e.classList.add('arrived')
}
function cross(){
 if(w.car&&!w.car.own&&w.car.id<2000)w.car.stolen=true
 if(island()){
  const C=getCity();sceneTo('C',C.spawn,autoOn);award('bridge');toast('Montevideo  ·  Magallanes');transition('Montevideo','Magallanes   /   Centro')
 }else{
   if(w.car){w.featured=w.car;w.car.s=80;w.car.x=23;w.car.vel=w.car.cruise=0;w.car.dx=w.car.ds=w.car.twist=0}
   sceneTo('R',{x:25,z:-80,yaw:-PI/2},autoOn);award('bridge');toast('Rambla  ·  Pocitos');transition('Pocitos','Rambla   /   Montevideo')
 }
}
function park(){
 if(!w.car)return
 if(island())game.exitCar(true)
 else{
  const f=w.car;f.z=-w.s;f.x=w.x;f.yaw=w.yaw
  area.cars.push(f);w.car=null;w.v=0
  const p=area.resolve(f.x+cos(f.yaw)*2,f.z+sin(f.yaw)*2,.4)
  w.view=f.yaw;moveTo(p,f.yaw);effect('door')
 }
}
function ride(f){
 if(island()){game.enterCar(f);return}
 if(!f||f.damage>=100)return
 area.cars.splice(area.cars.indexOf(f),1);w.car=f;w.view=0;w.damage=f.damage
 if(!f.own&&!f.stolen){crime(31);f.stolen=true}
 moveTo(f,f.yaw);effect('door')
}
function nextParty(){return zone==='P'||zone==='D'||room?.kind==='yacht'?'yacht':'party'}
function count(p){return d[p]+inviteQueue.filter(n=>n.party===p).length}
function invite(n){
 const p=nextParty()
 if(count(p)>=10||n.recruited)return
 n.recruited=true
 inviteQueue.push({party:p,i:n.index||0,zone})
 d.guests=inviteQueue;save();effect('chime');toast('Invitación aceptada   '+count(p)+' / 10')
 if(count(p)===10)toast(p==='party'?'¡A la mansión!':'¡Todos al puerto!')
}
function venueKey(o){return zone+'-'+round(o.x*10)+'-'+round(o.z*10)}
function visit(kind,o,keep=false){
 if(w.car)park()
 if(kind==='villa'&&!done('villa')){toast('La casa se desbloquea con $20.000');return}
 back={zone,p:{...point(),yaw:w.yaw+PI}}
 const key=['villa','yacht'].includes(kind)?kind:venueKey(o),party=kind==='villa'?'party':kind==='yacht'?'yacht':null
 let celebrating=false
 if(party&&inviteQueue.some(n=>n.party===party)){
  d[party]=min(10,count(party));inviteQueue=inviteQueue.filter(n=>n.party!==party);d.guests=inviteQueue;save()
  if(d[party]===10&&!done(party)){award(party);celebrating=true}
  else toast('En la fiesta   '+d[party]+' / 10')
 }
 if(!venues[key]){
   const s=new T.Scene()
   const r=buildVenue({...basics,product:()=>{w.bags++;crime(24);money(460);effect('pickup')},scene:s,hero:avatar,camera,actor,pose,choose,toast,award,done,money,crime,leave,venueKey:key,guests:()=>d[party]||0,partner:blonde,cruising:()=>cruising,time:()=>w.t,taken:id=>!!d.taken[key+id],take:id=>{d.taken[key+id]=true;save()}},kind)
   venues[key]=Object.assign(r,{scene:s,key,kind,title:kind==='villa'?'Villa Sol':kind==='yacht'?'Club del yate':o.name||'Montevideo'})
 }
 room=venues[key];sceneTo('V',room.spawn,keep)
 if(kind==='villa')award('visit')
 if(kind==='home')award('home')
 if(celebrating){room.showParty();stop()}
 effect('door')
}
function leave(keep=false){
 let last=room;room=null
 if(last.kind==='yacht'&&cruising){sceneTo('D',{x:0,z:6,yaw:0},keep)}
 else sceneTo(back.zone,back.p,keep)
 if(!['villa','yacht'].includes(last.kind)){
   for(let a of extras)if(a.parent===last.scene)a.removeFromParent()
   marker.removeFromParent();last.dispose?.();delete venues[last.key]
 }
 effect('door')
}
function garage(){
 if(!w.car){toast('Traé un auto al garaje');return}
 const f=w.car
 choose('Garaje del Sol',[
  ...[['Coral',0xe53a27],['Azul eléctrico',0x2174ec],['Verde agua',0x19c7ae],['Oro',0xfba826],['Blanco perla',0xeeeada],['Violeta',0x893ce0],['Negro',0x1d2031]].filter(v=>v[1]!==f.color).map(([label,color])=>({label,color,hint:'Pintar, reparar y perder a la policía',action(){
   f.color=w.color=d.paint=color;f.damage=w.damage=0;w.impact=null;w.fx=false;clearPolice();award('paint');save();effect('chime')
  }})),
  {label:'Prensa de chatarra',hint:'Destruir este auto',action(){choose('¿Mandar a la prensa?',[{label:'Sí, destruir el auto',action(){park();f.damage=100;w.wrecked=true;w.shake=.65;w.flash=.4;effect('crash',.8);award('wreck')}},{label:'Volver',action:garage}])}}
 ])
}
function stealFruit(){
 if(delay>0)return
 delay=.45;effect('pickup');w.health=min(100,w.health+9);crime(24);money(280);award('fruit');toast('Fruta  +$280')
}
const cycle=()=>d.active
function dock(){
 if(driveBoat)moor()
 if(inviteQueue.some(v=>v.party==='yacht')){visit('yacht',coast.dock);return}
 choose('Puerto del Este',[
  {label:'Tomar el timón',hint:'Navegá con los controles del auto',action:sail},
  {label:'Recorrer la cubierta',hint:'Sol se encarga del timón',action:()=>{sail();deck()}},
  {label:'Entrar al salón',hint:'Barra, pista y piscina a bordo',action:()=>visit('yacht',coast.dock)}
 ])
}
function sail(){
 w.car={id:4001,damage:0,boat:true};w.view=0;driveBoat=true;cruising=false;moveTo(boat,boat.yaw);smDir=w.yaw;award('sail')
}
function deck(){
 Object.assign(boat,point(),{yaw:w.yaw})
 driveBoat=false;w.car=null;cruising=true;seaPhase=0
 sceneTo('D',{x:0,z:5.5,yaw:0});award('cruise');toast('Sol al timón  ·  E para entrar o volver')
}
function moor(){
 driveBoat=cruising=false;w.car=null;boat={...coast.boat};sceneTo('P',{...coast.dock,yaw:PI/2});toast('Puerto de Punta del Este')
}
function helm(){
 choose('A bordo',[
 {label:'Entrar al salón',action:()=>visit('yacht',coast.dock)},
 {label:'Tomar el timón',action(){sceneTo('P',boat);sail()}},
 {label:'Volver al puerto',action:moor}])
}
function launch(kind){
 if(w.car)park()
 let p=kind==='jet'?hangar:heli
 if(island()){sceneTo('C',getCity().spawn);p={...hangar,z:3590};transition('Montevideo','Helicóptero   /   Vuelo libre')}
 flight={kind,h:kind==='jet'?0:5,origin:zone};heli=null
 w.car={id:4000,damage:0,air:true};w.flying=true;w.view=0;moveTo(p,p.yaw||0);smDir=w.yaw;clearPolice()
 if(kind==='heli')award('heli')
 toast('Acelerá para subir  ·  Frená para bajar  ·  E aterriza',3)
}
function land(east=false){
 const k=flight.kind;w.car=null;flight=null;w.flying=false
 if(east){
   sceneTo('P',getCoast().spawn);award('punta');transition('Punta del Este','Maldonado   /   La Península');return
 }
 const p=area.resolve(w.x,-w.s,.42)
 sceneTo(zone,{...p,yaw:w.yaw})
 if(k==='heli')heli={...p,x:p.x+2.9,yaw:w.yaw,h:0,deployed:true,stolen:true}
 toast('Aterrizaje  ·  '+w.zone)
}
function nearestPeople(){
 const list=island()?w.npcs:area.npcs,p=point()
 let n=null,best=1e6
 for(const c of list){
  if(c.recruited||c.down||c.rest||island()&&c.kind!=='ped')continue
  const dd=island()?hypot(c.x-p.x,nearS(c.s-w.s)):dist(p,c)
  if(dd<best){n=c;best=dd}
 }
 return n?{...(island()?XZ(n):n),n}:null
}
function carSpot(){
 if(island())return near(w.traffic.filter(c=>c.damage<100&&(!c.cruise||abs(c.vel)<2)).map(f=>({...XZ(f),f})))
 const f=near(area.cars,c=>c.damage<100);return f?{...f,f}:null
}
function hit(){
 if(w.car||room?.cinematic())return
 stop()
 if(island()){game.attack();check();return}
 if(w.player.punch>.05)return
 w.player.punch=1;effect('swish')
 const p=near([...area.npcs,...w.cops],n=>!n.recruited&&!n.down)
 if(!p||dist(point(),p)>1.98)return
 w.yaw=w.player.yaw=atan2(p.x-w.x,-p.z-w.s);p.hurt=1;p.hits=(p.hits||0)+1
 if(p.hits%2===0)p.down=1
 effect('hit');crime(24);award('punch');w.shake=.13
}
function offer(p,r,label,fn,priority=0){
 if(!p)return
 const l=dist(point(),p)
 if(l<=r&&(!item||priority>item.priority||priority===item.priority&&l<item.l))item={label,fn,l,priority}
}
function interactions(){
 item=null
 if(w.arrest||w.ended||room?.cinematic()){w.button='';return}
 if(flight)item={label:'Aterrizar',fn:()=>land()}
 else if(driveBoat)item={label:'Dejarle el timón a Sol',fn:deck}
 else if(zone==='D')item={label:'A bordo',fn:helm}
 else if(room){
   offer(room.exit,1.74,'Salir',()=>leave())
   for(const o of room.spots)offer(o,1.72,o.label,()=>o.action(),o.id===(alt?.id||cycle())?2:1)
 }else if(!w.inside){
  const m=alt?.id||cycle(),C=zone==='C',P=zone==='P'
  if(w.car){
   offer(near(area.garages),4.45,'Garaje',garage,8)
   if(!item)item={label:'Bajar',fn:()=>{if(abs(w.v)>5)toast('Frená para bajar');else park()}}
  }else{
   if(island()){
     offer(villa,3.4,done('villa')?'Entrar a mi casa':'Villa · $20.000',()=>visit('villa',villa),3)
     if(w.door)offer(point(),1,'Entrar a Costa Sur',()=>game.use(),5)
   }
   if(P){
     offer(coast.dock,5,'Subir al yate',dock,6)
     offer(coast.jet,7,'Volar a Montevideo',()=>{sceneTo('C',{x:hangar.x+5,z:hangar.z,yaw:PI});toast('Montevideo')},5)
   }
   if(C&&done('jet'))offer(hangar,8,'Subir al jet',()=>launch('jet'),8)
   if(heli&&heli.deployed)offer(heli,5.5,heli.stolen?'Subir al helicóptero':'Robar helicóptero',()=>launch('heli'),m==='heli'?9:3)
   const p=near(island()?R.doors:nearDoors)
   if(p)offer(p,2.85,p.shop?'Entrar al local':'Entrar a casa',()=>visit(p.shop?'shop':'home',p),4)
   offer(near(area.stalls),3.6,'Robar fruta',stealFruit,5)
   if((done('villa')||P)&&count(nextParty())<10){
     const n=nearestPeople();if(n)offer(n,2.52,'Invitar  '+count(nextParty())+'/10',()=>invite(n.n),m===nextParty()?7:2)
   }
   let f=carSpot();if(f)offer(f,island()?4.95:4.25,f.f.own||f.f.stolen?'Subir':'Robar auto',()=>ride(f.f),['paint','garage','wreck','escape'].includes(m)?6:1)
  }
 }
 if(!w.inside)w.button=item?.label||''
}
function use(){
 if(menuOpen||room?.cinematic()||w.arrest||w.ended)return
 stop();interactions()
 if(item)item.fn()
 else if(island())game.use()
 else toast('Acercate a una puerta, una persona o un vehículo')
 refresh()
}
// Every task supplies the next playable waypoint, including transfers between maps.
function route(){
 const id=alt?.id||d.active,p=point(),C=zone==='C',P=zone==='P'
 const east=['sail','cruise','yacht','dock'].includes(id)
 const funds=['love','villa','jet'].includes(id)&&!done(id)||(['residence','visit','party','food','drink','swim','dance'].includes(id)&&!done('villa'))||((east||['airfield','fly','punta'].includes(id))&&!done('jet'))
 const to=(o,hint,cmd='',r=.66)=>o&&({x:o.x,z:o.z,hint,cmd,r})
 const hasPrize=t=>!t.shop&&!d.taken[venueKey(t)+(id==='star'?'star':'safe')]
 const home=()=>near(nearDoors,hasPrize)||near(area.doors,hasPrize)
 const mainland=()=>to(bridge,'Cruzá a Montevideo','cross',2)
 const islandBack=()=>to(city.exit,'Puente a la rambla','cross',3)
 const getJet=()=>to(hangar,'E · Subir al jet','',5)
 const backToMvd=()=>to(coast.jet,'E · Volver a Montevideo','',4)
 const goVilla=()=>island()?to(villa,'E · Entrar a Villa Sol'):islandBack()
 const goPier=()=>to(coast.dock,'E · Embarcar','',1.6)
 const getVehicle=()=>to(carSpot(),'E · Subir a un auto','',2.56)
 const chase=()=>to(near(area.stalls),'E · Robá fruta hasta tener ★★','',2.1)
 if(flight)return flight.kind==='jet'?to(haloPoint,'Acelerá hacia el aro dorado','air',16):to(id==='reducto'?redPoint():hangar,'E · Aterrizar sobre la ciudad','air',10)
 if(driveBoat)return to(coast.boat,'E · Sol al timón   /   Q · Puerto','port',5)
 if(zone==='D')return to({x:0,z:3},'E · Salón o puerto','',1)
 if(w.inside){
  if(id==='shoplift'&&w.bags<2&&w.items.some(t=>!t.taken)){
    const t=near(w.items.filter(t=>!t.taken).map(XZ))
    return to(t,'Recogé dos objetos  ·  '+w.bags+'/2','collect',.23)
  }
  return to({x:0,z:-1},'Volvé a la calle','exitShop',.45)
 }
 if(room){
   const o=room.spots.find(x=>x.id===(funds?'safe':id))
   if(o)return to(o,'E · '+o.label,'',.47)
   if(id==='punch'&&room.npcs.length)return to(nearestPeople(),'F · Golpear','',1.17)
   return to(room.exit,'Salí a la calle','leave',.61)
 }

 if(P&&id==='coast')return to(alt.obj,alt.name)
 if(P&&!east&&id!=='punta'&&id!=='punch')return backToMvd()
 if(id==='punch')return to(nearestPeople(),'F · Golpear','',1.08)
 if(P){
   if(id==='yacht'&&count('yacht')<10)return to(nearestPeople(),'E · Invitar en la costa  '+count('yacht')+'/10','',1.23)
   return goPier()
 }
 if(id==='place')return C?to(alt.obj,alt.name):mainland()
 if(id==='rambla')return C?islandBack():to({x:-11,z:0},'Pocitos')
 if(id==='bridge')return C&&!done('bridge')?islandBack():C?to({x:739,z:3550},'Magallanes · Centro'):mainland()
 if(id==='reducto')return C?to(redPoint(),'Enrique Martínez 1708'):mainland()
 if(id==='fruit')return to(near(area.stalls),'E · Robar fruta','',2.05)
 if(id==='heli'){
  if(heli)return to(heli,heli.deployed?'E · Robar el helicóptero':'Esperá el aterrizaje','',2.45)
  if(w.wanted<2)return chase()
  return to(p,'Buscá un espacio libre · ★★','',1)
 }
 if(id==='jump')return to(near(area.pads),'Pasá por el trampolín','',.55)
 if(['garage','paint','wreck','escape'].includes(id)){
   if(id==='escape'&&!w.wanted&&!done('escape'))return to(near(area.stalls),'E · Provocá una persecución','provoke',2.04)
   if(!w.car)return getVehicle()
   return to(near(area.garages),id==='wreck'?'E · Garaje → Prensa':'E · Pintar en el garaje','',.56)
 }
 if(id==='shoplift'){
   if(C){
     const seller=x=>x.shop&&(!d.taken[venueKey(x)+'product0']||!d.taken[venueKey(x)+'product1'])
     const o=near(nearDoors,seller)||near(city.doors,seller)
     if(o)return to(o,'E · Entrar al mercado','market',.67)
     return islandBack()
   }
   let z=-(-p.z-nearS(-p.z-12,400))
   for(let i=0;i<8;i++){const box=w.shops[((round(-z)%3200)+3200)%3200];if(!box||box.some(o=>!o.taken))break;z-=400}
   return to({x:-12.6,z},'Entrá a Costa Sur','shop',.67)
 }
 if(id==='kiss'){
   if(C)return islandBack()
   if(w.wanted)return w.car?to(near(area.garages),'E · Perdé a la policía','',.55):getVehicle()
   return to(XZ(w.woman),w.romanceDelay>0?'Esperá a la chica de rojo':'Acercate a la chica de rojo','',.8)
 }

 if(id==='star'||id==='safe'||id==='home'||funds){
   const h=home();if(!h)return C?islandBack():mainland()
   return to(h,funds?'Sumá dinero · Caja fuerte':'E · Entrar a casa',id==='star'||id==='safe'||funds?'home':'',1)
 }
 if(id==='party'&&count('party')<10)return to(nearestPeople(),'E · Invitar a la fiesta  '+count('party')+'/10','',1.3)
 if(['residence','visit','party','food','drink','swim','dance','villa'].includes(id)){
  let a=goVilla();if(island()&&['food','drink','swim','dance'].includes(id))a.cmd='villa'
  return a
 }
 if(id==='love')return to(p,'Sol te acompaña')
 return C?getJet():mainland()
}
function redPoint(){return city.spots.find(v=>/1708/.test(v.name))||city.spots.find(v=>/Mart.nez/i.test(v.name))||city.spots[0]}
function refresh(){
 if(!w||w.race)return
 if(zone==='C'&&(zoneStamp===''||hypot(w.x-zoneStamp.x,w.s-zoneStamp.s)>21)){
    nearDoors=city.nearDoors(w.x,-w.s,65)
    zoneStamp={x:w.x,s:w.s}
 }
 aim=route()
 interactions()
 const tagLine=alt?.name||(done(d.active)?'✓   ':'')+labelFor(d.active)
 $('sdCount').textContent=Object.keys(d.done).length+'/'+quests.length
 $('sdGoal').textContent=(autoOn?'◆  ':'')+tagLine
 let n=aim?round(dist(point(),aim)):0
 let range=n<3?'':n>=1000?(n/1000).toFixed(1)+' km · ':n+' m · '
 $('sdNext').textContent=range+(aim?.hint||'Elegí un destino')
 $('sdFast').hidden=!(autoOn&&!room&&!flight&&!w.inside&&zone!=='D'&&(n>80||pace>1))
 $('sdFast').textContent=pace>1?'×1':'×5'
 $('sdNav').classList.toggle('on',autoOn)
}
function makeWay(p,t){
 if(driveBoat){
  const route=[],z=p.z>=0?128:-223
  if(p.x>-101){
   if(p.z> -216&&p.z<122)route.push({x:108,z:p.z})
   route.push({x:route[0]?.x||p.x,z},{x:-108,z})
  }
  return [...route,t]
 }
 if(flight||zone==='D'||w.inside)return [t]
 if(island()){
   const list=[],rear=x=>x< -35
   if(p.x>17)list.push({x:8,z:-80})
   if(rear(p.x)!==rear(t.x)){
     let a=-p.z-nearS(-p.z-80,200)
     list.push({x:rear(p.x)?-48:-4,z:-a},{x:rear(t.x)?-48:-4,z:-a})
   }
   const lane=rear(t.x)?-48:w.car?(dz(p,t)<0?2.1:-2.1):t.x<0?-11.7:13.9
   if(abs(dz(p,t))>5){
    if(!list.length)list.push({x:lane,z:p.z})
    list.push({x:lane,z:t.z})
   }
   return [...list,t]
 }
 if(area.path&&dist(p,t)>3)return area.path(p.x,p.z,t.x,t.z)
 return [t]
}
function arrive(t){
 way=[];tag=''
 if(w.car){moveTo(point(),w.yaw,0);w.brake=true}
 if(t.cmd==='cross'){cross();return}
 if(t.cmd==='port'){moor();return}
 if(t.cmd==='air'){if(flight?.kind==='jet')land(true);else stop();return}
 if(t.cmd==='leave'){leave(true);return}
 if(t.cmd==='exitShop'){if(w.inside)game.shop(false);return}
 if(t.cmd==='collect'){if(w.bags>=2)stop();return}
 if(w.car&&!['paint','garage','wreck','escape','place','bridge','reducto','jump','rambla'].includes(alt?.id||d.active)){
   park();return
 }
 if(t.cmd==='provoke'&&w.car){park();return}
 if(t.cmd==='shop'){game.shop(true);return}
 if(t.cmd==='market'){
   const o=nearDoors.find(x=>x.shop&&dist(x,t)<.2)
   if(o){visit('shop',o,true);return}
 }
 if(t.cmd==='home'){
   const o=(island()?R.doors:nearDoors).find(o=>!o.shop&&dist(o,t)<.2)
   if(o){visit('home',o,true);return}
 }
 if(t.cmd==='villa'){visit('villa',villa,true);return}
 stop()
 if(alt){toast(alt.name+'  ·  Llegaste');alt=null}
}
function guided(dt){
 const p=point(),t=aim
 if(!t){stop();return}
 const cur=zone+'-'+w.inside+'-'+(alt?.id||d.active)+'-'+t.cmd
 if(cur!==tag||!way.length){
   way=makeWay(p,t);tag=cur;moveTime=0
 }
 moveTime+=dt
 if(way.length)way[way.length-1]=t
 while(way.length>1&&dist(p,way[0])<.36)way.shift()
 const dest=way[0]||t,len=dist(p,dest)
 if(w.car&&!driveBoat&&!flight&&way.length===1&&len<4.25&&t.cmd!=='cross'&&!['paint','garage','wreck','escape','place','bridge','reducto','jump','rambla'].includes(alt?.id||d.active)){
    moveTo(p,w.yaw,0);park();way=[];tag='';return
 }
 const speed=flight?105:driveBoat?23:w.car?min(48,11+len*.94):room||w.inside?4.7:len>140?23:8.9
 const delta=min(len,dt*speed*(room||flight||w.inside||len<7?1:pace))
 if(len>.00001){
   const head=atan2(dest.x-p.x,-dz(p,dest))
   const y=w.car?w.yaw+wrap(head-w.yaw)*min(1,dt*12):head
   const next={x:p.x+delta*sin(head),z:p.z-delta*cos(head)}
   if(!w.car){
     w.view+=wrap(head-w.view)*min(1,dt*6)
     w.player.phase+=delta*2.35;w.player.speed=min(6,delta/max(.001,dt))
   }
   if(flight)flight.h=min(112,flight.h+dt*32)
   moveTo(next,y,w.car?delta/max(.001,dt):0)
   if(driveBoat)Object.assign(boat,point(),{yaw:w.yaw})
   if(w.car)w.distance+=delta
 }
 if(way.length>1&&len<=delta+.06)way.shift()
 if(way.length===1&&dist(point(),t)<=t.r)arrive(t)
}
// City traffic, flight and ground patrols
function manual(dt,u){
 const drive=!!w.car,air=!!flight,y=point()
 if(drive){
   const boatNav=driveBoat
   const top=air?flight.kind==='jet'?135:64:boatNav?23:56-w.car.damage*.23
   w.v=clamp(w.v+dt*(u.pedal>0?u.pedal*(air?37:boatNav?6:11):u.pedal*(w.v>0?29:8)),air?0:-11,top)
   if(abs(u.pedal)<.06||u.hand)w.v*=Math.exp(-(u.hand?5.1:boatNav?.46:.71)*dt)
   w.yaw+=u.turn*dt*(air?1.08:boatNav?.84:1.77)*clamp(abs(w.v)*.28,air?.76:0,1)*(w.v<0?-1:1)
   if(air)flight.h=clamp(flight.h+dt*(w.v>13?29:u.pedal<0?-22:0),0,112)
   w.steer=u.turn*.36;w.brake=u.pedal<0;w.distance+=abs(w.v)*dt
   const n=Math.ceil(dt*max(abs(w.v),1)/.65)
   for(let i=0;i<n;i++){
    let a=w.x+sin(w.yaw)*w.v*dt/n,b=-w.s-cos(w.yaw)*w.v*dt/n
    let dest=air?{x:clamp(a,-1390,2460),z:clamp(b,-990,3900)}:boatNav?coast.resolveWater(a,b,10):area.resolve(a,b,1.5)
    if(!air&&!boatNav)for(let car of area.cars)if(hypot(car.x-a,car.z-b)<2.52){dest=point();break}
    if(!air&&!boatNav&&hypot(a-dest.x,b-dest.z)>.043&&abs(w.v)>4){
      const force=abs(w.v)
      w.v*=-.2
      if(devastated<=0){
       w.car.damage=min(100,w.car.damage+round(4+force*.88));w.damage=w.car.damage;w.shake=.64;w.flash=.43;effect('crash',min(1,force/35));crime(23);devastated=.53
      }
    }
    moveTo(dest,w.yaw,w.v)
   }
   if(boatNav)Object.assign(boat,point(),{yaw:w.yaw})
   if(!air&&!boatNav&&w.car.damage>=100){park();award('wreck')}
   return
 }
 const mag=min(1,hypot(u.turn,u.pedal)),v=mag*(u.run?6.85:3.8)
 w.player.speed=v
 if(mag<.03)return
 const yaw=atan2(u.turn,u.pedal)+w.view
 let x=y.x+sin(yaw)*v*dt,z=y.z-cos(yaw)*v*dt
 w.player.phase+=v*dt*2.7
 if(zone==='D'){x=clamp(x,-2.85,2.85);z=clamp(z,1.35,9.4)}
 else{
   for(let a of [...(area.cars||[]),...area.npcs]){
      if(a.recruited||a.down)continue
      const dx=x-a.x,dz=z-a.z,r=a.color?1.62:.53,dd=hypot(dx,dz)
      if(dd<r&&dd>.01){x+=dx*(r/dd-1);z+=dz*(r/dd-1)}
   }
   const p=area.resolve(x,z,.32);x=p.x;z=p.z
 }
 moveTo({x,z},yaw)
}
function patrol(dt){
 if(!w.wanted||flight||w.inside||room||driveBoat||zone==='D')return
 const p=point()
 if(!island()){
   alarm+=dt
   if(alarm>1.8&&w.cops.length<min(3,w.wanted)){
     const q=area.resolve(p.x+5,p.z+18+w.cops.length*3,.35)
     w.cops.push({...q,index:w.cops.length})
   }
   let closest=Infinity
   for(let c of w.cops){
     let len=dist(p,c);closest=min(closest,len)
     c.hurt=max(0,(c.hurt||0)-dt);c.down=max(0,(c.down||0)-dt*.38)
     c.yaw=atan2(p.x-c.x,c.z-p.z)
     c.speed=len>1&&!c.down&&!c.hurt?4.85:0;c.phase=w.t*11
     let q=area.resolve(c.x+sin(c.yaw)*c.speed*dt,c.z-cos(c.yaw)*c.speed*dt,.35)
     c.x=q.x;c.z=q.z
   }
   w.grabTime=clamp((w.grabTime||0)+dt*(closest<1.3&&abs(w.v)<3?1:-2),0,3)
   if(w.grabTime>2.1){w.ended='arrest';return}
   w.escape=closest>40&&alarm>5?w.escape+dt:0
   if(w.escape>6.3){clearPolice();return}
 }
 if(w.wanted<2)return
 if(!heli){
   let spot=island()?{x:w.x< -35?-47:w.x>0?3.7:-3.9,z:-w.s-5}:area.resolve(w.x+6,-w.s-5,3.75)
   heli={...spot,h:34,yaw:PI,deployed:false};toast('Helicóptero en descenso',1.7)
 }
 if(!heli.deployed){
   heli.h=max(0,heli.h-dt*12.8)
   if(!heli.h){
     heli.deployed=true
     for(let i of [-1,1]){
       if(island()){
         const a=game.person('police',i+7,-heli.z,heli.x+i*1.9)
         Object.assign(a,{inside:false,vehicle:{x:heli.x,s:-heli.z,park:true},wait:.2,delay:0})
         w.cops.push(a)
       }else w.cops.push({x:heli.x+i*1.94,z:heli.z,index:5+i})
     }
     effect('door');toast('Bajaron dos agentes  ·  E para pilotar',2.5)
   }
 }
}
function updateJump(dt){
 if(!outside()||flight||driveBoat)return
 if(jump<=0&&touchdown<=0&&area.pads?.some(t=>dist(point(),t)<1.67)){
   jump=2.72;touchdown=4.5;effect('swoop');award('jump')
 }
 if(jump>0){
   jump=max(0,jump-dt);const y=36*sin(PI*jump/2.72)
   if(w.car&&island())w.lift=y
   w.jumpH=w.car&&island()?0:y
   if(!jump){effect('land');w.shake=.22}
 }
}
function boatCourse(dt){
 if(!cruising)return
 seaPhase+=dt*.14
 const center={x:-145,z:0}
 if(seaPhase<.15){boat.from={x:boat.x,z:boat.z}}
 const t=clamp(seaPhase*.27,0,1),d=boat.from||coast.boat
 const x=d.x+(center.x+42*cos(seaPhase)-d.x)*t,z=d.z+(center.z+42*sin(seaPhase)-d.z)*t
 let q=coast.resolveWater(x,z,10)
 boat.yaw+=wrap(atan2(q.x-boat.x,boat.z-q.z)-boat.yaw)*min(1,dt*2.4)
 boat.x=q.x;boat.z=q.z
}
function terminal(){
 if(flight){
    if(flight.h>10&&flight.kind==='jet')award('fly')
    if(flight.kind==='jet'&&dist(point(),haloPoint)<21&&abs(flight.h-haloPoint.y)<24)land(true)
 }else if(zone==='C'){
    if(dist(point(),city.exit)<4&&delay===0)cross()
    else if(dist(point(),{x:739,z:3550})<8&&w.car&&!flight)award('bridge')
    else if(dist(point(),redPoint())<(autoOn?1.2:8)){
      if(autoOn&&w.car&&(alt?.id||d.active)==='reducto')moveTo(point(),w.yaw,0)
      award('reducto')
    }
 }else if(island()&&!w.inside&&w.x>36&&delay===0)cross()
}
function step(dt,u){
 delay=max(0,delay-dt);devastated=max(0,devastated-dt);coolNotice-=dt;touchdown-=dt
 if(autoOn&&(abs(u.turn)+abs(u.pedal)>.15||u.hand))stop()
 if(!w.wanted&&heli&&!heli.deployed)heli=null
 if(island()){
  const steering=autoOn?{turn:0,pedal:0,run:false,hand:false}:u
  const pre=point(),h=w.yaw
  if(autoOn&&w.car)m.place(w.x,w.s,0,w.yaw)
  game.advance(dt,steering)
  if(autoOn&&!w.arrest&&!w.ended&&!w.kissTime){
    if(!w.inside)moveTo(pre,h)
    guided(dt)
    if(island()){game.sync();game.context()}
  }
 }else{
  w.t+=dt;w.dt=dt;w.ttl=max(0,w.ttl-dt);w.shake*=Math.exp(-dt*4);w.flash=max(0,w.flash-dt*2)
  w.player.punch=max(0,w.player.punch-dt*2.4);w.player.speed=0
  if(room?.cinematic())stop()
  else if(autoOn)guided(dt)
  else manual(dt,u)
  if(!island()){
   for(const n of area.npcs){
    if(n.recruited)continue
    n.hurt=max(0,(n.hurt||0)-dt*2.3);n.down=max(0,(n.down||0)-dt*.19)
    if(room||zone==='D'||n.down||dist(n,point())>60)continue
    let r=sin(w.t*.53+n.index),x=n.homeX+r*1.14,z=n.homeZ+r*1.32,p=area.resolve(x,z,.28)
    if(abs(n.x-p.x)+abs(n.z-p.z)>.0001)n.yaw=atan2(p.x-n.x,n.z-p.z)
    n.speed=.9*abs(cos(w.t*.53+n.index));n.phase=w.t*4+n.index;n.x=p.x;n.z=p.z
   }
   if(zone==='C')w.zone=flight?(flight.kind==='jet'?'Jet privado':'Helicóptero'):city.zone(w.x,-w.s)
   if(zone==='P'||zone==='D')w.zone=driveBoat?'Yate · Puerto':zone==='D'?'Cubierta':coast.zone(w.x,-w.s)
  }
 }
 if(w.arrest||w.ended){stop();return w}
 boatCourse(dt);terminal();patrol(dt);updateJump(dt);check();refresh()
 return w
}
// Shared lighting, third-person camera and HUD.
function mini(){
 const g=mapCtx,p=point(),heading=w.view+(w.car?w.yaw:0)
 const scale=room?10:flight?.kind==='jet'?.29:w.car?1.18:zone==='D'?11:2.28
 const dot=(q,c,r)=>{if(!q)return;g.beginPath();g.fillStyle=c;g.arc(q.x,q.z,r/scale,0,2*PI);g.fill()}
 if(!island()){
  g.clearRect(0,0,288,288);g.save();g.translate(144,159);g.rotate(-heading);g.scale(scale,scale);g.translate(-p.x,-p.z)
  if(zone==='D'||room){
    g.fillStyle='#b3918a5c';if(room)g.fillRect(-7,-9,14,18);else g.fillRect(-3,1,6,9)
    if(room){for(let o of room.spots)dot(o,'#ffdf9a',6);dot(room.exit,'#57efdd',8)}
  }else{
    area.drawRoads?.(g,p.x,p.z,175/scale)
    for(let a of nearDoors)dot(a,a.shop?'#5af1e5':'#e5ccab',3)
    for(let a of area.garages)dot(a,'#57efda',9)
    for(let a of area.stalls)dot(a,'#ff8849',8)
    for(let a of area.pads)dot(a,'#b487fb',6)
    for(let n of w.cops)dot(n,'#ff697f',7)
    if(zone==='P')dot(coast.dock,'#f8ddae',9)
    if(zone==='C')dot(hangar,'#8bc1fe',8)
    if(autoOn&&way.length){
     g.strokeStyle='#ffba61';g.lineWidth=4/scale;g.beginPath();g.moveTo(p.x,p.z)
     for(let a of way)g.lineTo(a.x,a.z)
     g.stroke()
    }
  }
  g.restore();g.save();g.translate(144,159);g.rotate(w.yaw-heading);g.fillStyle='white';g.beginPath();g.moveTo(0,-19);g.lineTo(13,14);g.lineTo(0,8);g.lineTo(-13,14);g.fill();g.restore()
 }
 if(aim){
  const v=island()?(w.inside?12.7:w.car?1.97:3.08):scale
  let a=atan2(aim.x-p.x,-dz(p,aim))-(w.inside?0:heading)
  let l=min(dist(p,aim)*v,107),x=144+l*sin(a),y=(island()?(w.inside?216:167):159)-l*cos(a)
  g.save();g.translate(x,y);g.rotate(.7854);g.lineWidth=4;g.fillStyle='#ffbe54';g.strokeStyle='#331e39';g.fillRect(-9,-9,18,18);g.strokeRect(-9,-9,18,18);g.restore()
 }
}
function followers(s){
 const p=point(),inCar=!!w.car
 if(inCar||zone==='D'||room?.cinematic()){
   trail=[]
   if(inCar&&blonde()&&!driveBoat&&!flight){
    const car=island()?G.islandHero:extraCars[0]
    actorPose(car,girl,{x:.37,z:.14,y:-.48,yaw:0})
    const bones=girl.children[0].skeleton.bones
    for(const i of [5,11]){bones[i].rotation.x=1.58;bones[i+1].rotation.x=-1.02;bones[i+2].rotation.x=-.56}
    girl.children[1].visible=false
   }
   return
 }
 if(!trail.length||dist(trail[0],p)>32){
  trail=[];for(let i=0;i<130;i++)trail.push({x:p.x-sin(w.yaw)*i*.11,z:p.z+cos(w.yaw)*i*.11,yaw:w.yaw})
 }else{
   let a=trail[0],l=dist(a,p),n=Math.floor(l/.11)
   for(let i=1;i<=n;i++)trail.unshift({x:a.x+(p.x-a.x)*i/n,z:a.z+dz(a,p)*i/n,yaw:w.yaw})
   if(trail.length>132)trail.length=132
 }
 function placeFriend(a,i){
   const t=trail[11*i]||p;let q=t
   if(room||zone==='C'||zone==='P')q=area.resolve(t.x,t.z,.26)
   if(w.inside)q={x:clamp(t.x,-4.65,4.65),z:clamp(t.z,-10,-.15)}
   actorPose(s,a,{...q,yaw:t.yaw||0,y:room?.height?.(q.x,q.z)||0,phase:w.player.phase-i*.72,speed:w.player.speed})
 }
 if(blonde()&&!(room?.kind==='yacht'&&cruising)){girl.children[1].visible=true;placeFriend(girl,1)}
 if(outside())inviteQueue.filter(n=>n.party===nextParty()).forEach((n,i)=>placeFriend(guests[i],i+2))
}
function sceneDetails(s){
 const p=point()
 for(let o of art)o.obj.visible=outside()&&o.A===area&&dist(p,o.p)<142
 if(!room?.cinematic()&&!flight&&aim&&zone!=='D'&&dist(p,aim)<160){
   local(s,marker,aim,2.65+.16*sin(w.t*3.9),w.t*1.8)
 }
 if(heli&&outside()){
    local(s,heliModel,heli,heli.h);heliModel.userData.update(w.dt)
 }
 followers(s);mini()
}
function islandView(){
 const t=w.inside?indoor:scene
 if(w.x>11&&abs(nearS(w.s-80))<5.3&&!w.inside){
   let h=clamp((w.x-11)*.121,0,.44)
   if(w.car)G.islandHero.position.y+=h;else G.islandWalker.position.y+=h
 }
 sceneDetails(t)
}
function followCamera(p,y,rot){
 const v=!!w.car,cruise=driveBoat||zone==='D'
 const des=rot+(v?w.yaw:0)+w.view
 smDir+=wrap(des-smDir)*(1-Math.exp(-w.dt*8))
 let l=flight?30:driveBoat?34:v?(w.mode===1?13:8.2):w.mode===1?2.7:w.mode===2?7.7:5.1
 let h=flight?10:driveBoat?14:v?3.38:w.mode===2?4.7:2.39,lead=flight?28:driveBoat?7:v?4:1.1
 if(w.jumpH){l+=w.jumpH*.58;h+=w.jumpH*.35}
 if(zone==='D'){l=4;h=2.48}
 if(!flight&&!cruise){
   for(let i=.75;i<l;i+=.4){
    let x=p.x-sin(smDir)*i,z=p.z+cos(smDir)*i,q=area.resolve(x,z,.23)
    if(hypot(q.x-x,q.z-z)>.18){l=max(.6,i-.46);if(v)h+=2;break}
   }
 }
 camera.position.set(p.x-sin(smDir)*l,y+h,p.z+cos(smDir)*l)
 camera.lookAt(p.x+sin(smDir)*lead,y+(v?.77:1.02),p.z-cos(smDir)*lead)
 camera.fov=(flight?62:54)+(camera.aspect<1?16:0);camera.rotateX(w.tilt||0)
 camera.updateProjectionMatrix();camera.updateMatrixWorld()
}
function draw(){
 for(let a of [...extras,marker,heliModel,jetModel,deckModel])a.visible=false
 body.classList.toggle('shot',!!room?.cinematic())
 if(island()){draw3(w);return}
 const s=area.scene,p=point(),isDeck=zone==='D'
 if(!isDeck){
   let close=area.npcs.filter(n=>!n.recruited&&dist(p,n)<105).sort((a,b)=>dist(p,a)-dist(p,b))
   for(let i=0;i<min(crowd.length,close.length);i++)actorPose(s,crowd[i],{...close[i],y:.04})
   for(let i=0;i<min(w.cops.length,officers.length);i++)actorPose(s,officers[i],w.cops[i])
 }
 if(room){
   actorPose(s,avatar,{...w.player,...p,y:room.height(p.x,p.z),yaw:w.yaw})
   room.update(p.x,p.z,w.dt);room.camera(p.x,p.z,w.view)
 }else{
   const q=isDeck?boat:p
   area.update(q.x,q.z,w.dt)
   area.sun.target.position.set(q.x,0,q.z);area.sun.position.copy(lightDir).multiplyScalar(98).add(area.sun.target.position)
   s.fog.density=flight?.00104:zone==='C'?.00372:.00236
   if(zone==='C'){
     ring.visible=flight?.kind==='jet'
     if(done('jet')&&flight?.kind!=='jet')local(s,jetModel,hangar,.13)
   }else{
     local(s,jetModel,coast.jet,.12)
     local(s,deckModel,boat,.06*sin(w.t*1.32))
     deckModel.userData.update(w.dt)
     if(isDeck){
       actorPose(deckModel,avatar,{...w.player,...p,y:2.15,yaw:w.yaw})
       actorPose(deckModel,girl,{x:0,z:.4,y:2.15,yaw:0})
     }
   }
   let cars=area.cars.filter(a=>dist(p,a)<125).sort((a,b)=>dist(p,a)-dist(p,b))
   const carAt=(o,c,loc,y)=>{
     local(s,o,loc,y,c.yaw);o.userData.paint.color.setHex(c.color).multiplyScalar(1-c.damage*.006)
     o.scale.set(1,1-c.damage*.003,1-c.damage*.002)
   }
   for(let i=0;i<min(cars.length,9);i++)carAt(extraCars[i+1],cars[i],cars[i],.065)
   let y=(w.jumpH||0)+.063
   if(flight){
     let a=flight.kind==='jet'?jetModel:heliModel
     y=flight.h+.17;local(s,a,p,y,w.yaw);a.rotation.z=-w.steer*.63;a.userData.update(w.dt)
   }else if(w.car&&!driveBoat){
     const a=extraCars[0];carAt(a,w.car,p,y)
     for(const o of a.userData.wheels)o.rotation.x-=w.dt*w.v/.345
     for(const o of a.userData.steer)o.rotation.y=-w.steer
   }else if(!isDeck&&!driveBoat)actorPose(s,avatar,{...w.player,...p,yaw:w.yaw,y})
   if(isDeck){
     deckModel.updateMatrixWorld()
     const u=deckModel.localToWorld(new T.Vector3(p.x,2.15,p.z))
     followCamera(u,u.y,boat.yaw)
   }else followCamera(p,y,0)
 }
 sceneDetails(s);renderer.render(s,camera)
 if(flight||driveBoat)$('condition').textContent=flight?round(flight.h)+' m de altura':'Navegación'
}
return {reset,step,draw,islandView,hit,use,panel,auto,close}
}
