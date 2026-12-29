/* Sunset Drive — career, destination guidance and additional playable districts.
   The island's road uses (x,s). All career targets use local metres (x,z=-s). */
function makeStory(G){
'use strict'
const {T,scene,indoor,skyMap,noiseMap,renderer,camera,createCar,createActor,streetH,nearS,place,atmo,hemi,sun,lightDir,contact,draw3,m,clearKeys,effect,body,mapCtx}=G
const {abs,hypot,round,min,max,cos,sin,atan2,PI}=Math, clamp=(x,l,h)=>max(l,min(h,x)),wrap=y=>atan2(sin(y),cos(y)), $=id=>document.getElementById(id),fmt=v=>'$'+v.toLocaleString('es-UY')
const quests=[
 ['kiss','Un beso en la rambla','Acercate a la chica de rojo a pie, sin estrellas policiales. Esperá junto a ella.',1000],
 ['shoplift','De a dos','En Costa Sur pisá dos círculos. En los mercados del Centro usá E en el mostrador.',1500],
 ['escape','Fuera del radar','Perdé a la Policía de Montevideo alejándote o pintá el auto en un garaje.',1800],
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
 ['reducto','De Reducto a La Figurita','Pasá por Enrique Martínez 1708, la casa de Juan en el mapa de Kiri.',3600],
 ['salon','Corte Sur','Entrá a la peluquería junto a tu punto de partida. Probá un estilo nuevo desde $250.',0],
 ['beach','Bajada a la playa','Bajá por la pasarela de madera del lado del mar.',500],
 ['phone','Celular en la arena','Acercate a un bañista. Golpeá con F hasta que caiga para llevarte el celular.',450],
 ['cab','Viaje en taxi','Sin persecución, acercate a un taxi a pie. Tocá Llevarme y elegí un barrio.',800],
 ['derecho','Facultad de Derecho','Entrá por 18 de Julio y firmá el libro de visitas.',1400],
 ['treintaytres','Plaza de los Treinta y Tres','Visitá la plaza en Cordón, frente a la Facultad.',750],
 ['palacio','Palacio Legislativo','Sellá el pasaporte en el Salón de los Pasos Perdidos.',1800],
 ['anexo','Archivo del Anexo','Entrá al Anexo del Palacio y consultá el archivo.',1450],
 ['plaza','Plaza Primero de Mayo','Caminá por la plaza de Aguada frente al Palacio.',950],
 ['mam','Mercado Agrícola','Armá una canasta de fruta en el MAM.',1500],
 ['pioneras','Las Pioneras','Conocé el espacio público de Las Pioneras.',950],
 ['juan','Una charla con Juan','Buscá a Juan en Enrique Martínez 1708 y hablale con E.',1250],
 ['dejavu','Kiosco Déjà Vu','Pasá por el local de Marcelino Sosa y elegí un alfajor.',1100],
 ['camila','Camila’s Roti-Café','Pedí un café con medialuna en el mostrador.',1250],
 ...ayudaQuests,
 ['danza','Danza Arte · Hacé amigos','Q te lleva hasta el Salón 3, al fondo. Elegí un baile con E y después usá E para hacer amigos.',1200],
 ['donar','Una mano en el barrio','Acercate a alguien y elegí Hablar y Regalar dinero. El regalo sale de tu bolsillo.',0],
 ['favor','La billetera perdida','Ofrecé ayuda a un peatón. Buscá su billetera y devolvésela con E.',550],
 ['robar','Manos rápidas','Hablá con un peatón y elegí Robar dinero. Vas a sumar una infracción.',0],
 ['bus','¡Pará, por favor!','Parate delante de un ómnibus para que frene. Usá E para subir y volver a bajar.',800],
 ['feriaTiro','Puntería en la plaza','Derribá cinco blancos en el Parque Luna de la Plaza Primero de Mayo o en la de los Treinta y Tres.',1200],
 ['feriaFuerza','El martillo de la suerte','Tocá la campana del juego de fuerza del Parque Luna.',950],
 ['defensa','Tres contra uno','Cada tres minutos te buscan tres matones. Derrotalos con F o el botón de golpe. Defenderte no suma maldad.',1200],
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
const villa={x:-13.48,z:-54},bridge={x:-108,z:-80},hangar={x:733,z:3696,yaw:0},haloPoint={x:739,z:3160,y:112}
const R={stalls:[],garages:[],pads:[],doors:[],spots:[],scene}
for(let i=0;i<8;i++){R.stalls.push({x:12.35,z:-26-i*400});R.garages.push({x:-11.97,z:-38-i*400});R.pads.push({x:4.1,z:-106-i*400});R.doors.push({x:-13.35,z:-65-i*400,name:'Casa de la rambla',shop:false})}
const targets=[['rambla','Rambla de Pocitos','Regresar a la isla'],['beach','Playa','Pasarela y yate amarrado'],['salon','Peluquería','Corte Sur · desde $250'],['cab','Taxi','Elegí un barrio en la calle'],['bridge','Puente hacia el Centro','Conexión por tierra a Magallanes'],['reducto','La Figurita','Enrique Martínez 1708'],['garage','Garaje','Pintura, reparación y prensa'],['fruit','Feria','Puesto de frutas'],['shoplift','Costa Sur','Tienda de la rambla'],['residence','Mi casa','Piscina y terraza'],['airfield','Mi jet','Pista de Montevideo'],['dock','Puerto de Punta del Este','Ir al yate']]
function save(){
 if(!d||w.race)return
 d.cash=w.cash;d.bags=w.bags
 const s=JSON.stringify(d);if(s===lastSave)return
 try{localStorage.setItem(SAVE,s);lastSave=s}catch{}
}
function award(id){
 if(!Q[id])return
 if(id==='wreck')w.wrecked=false
 if(id==='shoplift'&&done(id)&&d.active===id&&!alt&&autoOn)stop()
 if(done(id)){
    if(ranking(id)){
      const pts=puntos(id)
      if(pts)queued.push('✓ '+labelFor(id)+pts)
      else if(id!=='punch')queued.push('✓ '+labelFor(id)+' · Sin más puntos')
      save()
    }
    return
 }
 d.done[id]=true;w.cash+=Q[id][3]
 queued.push('✓ '+labelFor(id)+(Q[id][3]?'   +'+fmt(Q[id][3]):'')+puntos(id))
 if(d.active===id){
    d.active=quests.find(q=>!done(q[0]))?.[0]||'yacht'
    if(quests.every(q=>done(q[0])))queued.push('¡Completaste las '+quests.length+' misiones!')
    if(!alt){if(autoOn&&w.car&&!flight&&!driveBoat)moveTo(point(),w.yaw,0);stop()}
 }
 effect('pickup');save()
}
function check(){
 if(w.kissTime>0)award('kiss')
 if(w.bags>=2&&(!done('shoplift')||w.bags>d.bags&&w.bags%2===0))award('shoplift')
 if(w.landedHit){w.landedHit=false;award('punch')}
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
 w.faults=w.wanted=w.grabTime=w.escape=w.hotTime=w.heat=0;w.police=[];w.cops=[];heli=null;alarm=airTimer=prevWanted=0
}
function stop(){pilot=null;drop();pace=1;$('sdFast').hidden=true;autoOn=false;way=[];tag='';moveTime=0;$('sdNav').classList.remove('on')}
function reset(g){
 if(w?.bus)w.bus.rider=false
 if(w?.boarding)finishBoard()
 resetGang(true);clearFavor();feria.cancel()
 if(trip)drop();silence();speechEnd=announce=0;arrestLine=false;phone=null;$('sdTalk').hidden=true;cell.visible=juan.visible=hello.visible=false;R.transit?.hide();city?.transit?.hide()
 game=g;w=g.w;w.laneGuard=islandTraffic;stop();driveBoat=cruising=menuOpen=false;seaPhase=0;zoneStamp='';nearDoors=[];zone='R';area=R;room=back=boat=heli=flight=item=aim=alt=null
 inviteQueue=[];trail=[];jump=touchdown=upper=delay=combo=prevWanted=airTimer=alarm=coolNotice=devastated=smDir=0;queued=[];lastSave=''
 body.classList.remove('shot');$('sdSheet').hidden=true;$('sdNav').hidden=w.race
 for(const a of [city,coast])if(a){a.npcs.forEach(n=>{n.recruited=false;n.down=n.hurt=0});a.cars=a.origCars.map(v=>({...v}))}
 for(const x of Object.values(venues))x.scene?.remove(avatar)
 for(const a of [marker,...extras,heliModel,jetModel,deckModel])a.removeFromParent()
 for(const entry of Object.values(venues))entry.dispose?.()
 venues={}
 $('sdTaxi').hidden=true; $('map').title=w.race?'Contrarreloj':'Mapa de Montevideo'
 $('sdFault').hidden=true;if(w.race)ayudas.reset();$('sdEthics').hidden=true
 if(w.race){for(let o of art)o.obj.visible=false;arch.visible=false;return}
 arch.visible=true;shore.reset(g)
 if(G.audio())for(let key of ['protesta','celular','arresto','patrulla'])cacheLine(key)
 let old={};try{old=JSON.parse(localStorage.getItem(SAVE))||{}}catch{}
 d={cash:0,bags:0,active:'kiss',done:{},taken:{},party:0,yacht:0,guests:[],paint:null,...old}
 barrioInit();ayudas.reset();applyLook()
 if(!Q[d.active]||done(d.active))d.active=quests.find(q=>!done(q[0]))?.[0]||'yacht'
 w.cash=d.cash;w.bags=d.bags;inviteQueue=d.guests
 for(const n of inviteQueue)if(n.zone==='R'){let npc=w.npcs.find(p=>p.kind==='ped'&&p.index===n.i);if(npc)npc.recruited=true}
 w.featured.color=d.paint??w.paint
 if(coast)boat={...coast.boat}
 check();refresh()
}
function open(title,cap='SUNSET DRIVE'){
 if(G.menuState()!=='drive'&&!menuOpen)return false
 if(!menuOpen){silence();G.setPause(true)}
 $('sdEthics').hidden=true
 menuOpen=true;$('sdTitle').textContent=title;$('sdCap').textContent=cap;$('sdSheet').hidden=false
 $('sdTabs').replaceChildren();$('sdList').replaceChildren();$('sdCredits').textContent='';$('sdScroll').scrollTop=0
 return true
}
function close(){if(!menuOpen)return;feria.cancel();menuOpen=false;$('sdSheet').hidden=true;G.setPause(false)}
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
 if(w.helping||w.boarding)return
 if(!open('Misiones','SUNSET DRIVE   /   '+Object.keys(d.done).length+' DE '+quests.length))return
 const filtro=tab===3?'bondad':tab===4?'maldad':null
 $('sdEthics').hidden=tab===1||tab===2
 for(const [key,name,i] of [['Good','bondad',3],['Bad','maldad',4]]){
   const a=$('sd'+key),ids=quests.map(x=>x[0]).filter(id=>ranking(id)===name)
   a.setAttribute('aria-pressed',String(tab===i));a.onclick=()=>panel(tab===i?0:i)
   $('sd'+key+'Value').textContent=d[name]
   $('sd'+key+'Count').textContent=ids.filter(done).length+'/'+ids.length+' · '+name
 }
 ;['Todas','Destinos','Mapa'].forEach((n,i)=>button('sdTabs',n,()=>panel(i)).classList.toggle('sel',tab===i))
 button('sdTabs','Amigos',sunsetPair.show)
 const f=document.createElement('span');f.textContent=fmt(w.cash);$('sdTabs').append(f)
 if(tab===2){$('sdTitle').textContent='Montevideo';mapTab()}else if(!tab||filtro){
 let num=0;quests.forEach(([id,name,info,r],i)=>{
  const mood=ranking(id)
  if(filtro&&mood!==filtro)return
  const active=d.active===id&&!alt
  const pts=mood?'+'+(bondad[id]||maldad[id])+' '+mood:''
  const extra=mood&&done(id)?'  ·  '+(d.premios[id]||0)+'/6 premios':''
  num++;row(done(id)?'✓':String(num).padStart(2,'0'),name,info+extra,done(id)?(extra&&d.premios[id]<6?'Repetir':'Hecha'):[r?'+'+fmt(r):'',pts].filter(Boolean).join('\n')||'◆',()=>{
    d.active=id;alt=null;stop();save();close();refresh();auto()
  },(active?'active ':'')+(done(id)?'complete':mood||''))
 })
 let b=$('sdList').querySelector('.active');if(b)$('sdScroll').scrollTop=max(0,b.offsetTop-$('sdList').offsetTop-16)
 }else{
  const go=(id,name,info,obj)=>row('↗',name,info,'Ir',()=>navigateTo(id,name,obj))
  const localPlaces=zone==='P'||zone==='D'||room?.kind==='yacht'?coast.spots:[]
  for(let a of localPlaces)go('coast',a.name,'Punta del Este',a)
  targets.forEach(t=>go(...t))
  const C=getCity()
  const all=[...new Map([...C.landmarks,...C.districts,...C.spots,...C.doors.filter(x=>x.name&&x.shop)].map(o=>[o.name,o])).values()]
  const input=document.createElement('input');input.type='search';input.placeholder='Buscar un lugar de Montevideo';input.style.cssText='background:#fff1;border:1px solid #fff3;border-radius:9px;padding:14px;color:white;font:16px Sans;user-select:text'
  $('sdList').prepend(input)
  const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
  function showPlaces(){
   const s=norm(input.value)
   while($('sdList').children.length>targets.length+localPlaces.length+1)$('sdList').lastChild.remove()
   Array.from($('sdList').children).slice(1).forEach(b=>b.style.display=s?'none':'')
   const list=all.filter(x=>x.name&&norm(x.name).includes(s)).slice(0,80)
   for(const x of list)go(cityGoals.has(x.id)?x.id:'place',x.name,x.street||'Montevideo',x)
   if(!list.length){const t=document.createElement('p');t.innerText='No hay coincidencias';$('sdList').append(t)}
  }
  input.oninput=showPlaces;showPlaces()
 }
 $('sdCredits').innerHTML='Elegí una misión para ir con Q. Podés repetir las actividades del barrio. La primera vez y cinco repeticiones suman puntos. Después podés seguir jugando. El avance se guarda en este navegador.<br>Mapa adaptado de Kiri · Intendencia de Montevideo, Catastro, INE y <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© colaboradores de OpenStreetMap (ODbL 1.0)</a>.'
}
$('sdFast').onclick=()=>{pace=pace===1?5:1;refresh()}
$('map').onclick=()=>{if(w&&!w.race)panel(2)}
$('map').title='Abrir mapa de Montevideo'
$('sdOpen').onclick=()=>panel()
$('sdClose').onclick=close
$('sdSheet').onclick=e=>{if(e.target===$('sdSheet'))close()}
$('sdGo').onclick=$('sdRoute').onclick=auto
function auto(){
 if(w.bus&&!busRide.alight())return
 if(w.helping)return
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
const shore=buildShore({...basics,scene,place,streetH,block,sign,anchor,road:G.road,arch,nearS})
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
// Dialogue, street interactions and traffic shared between the two maps.
const salon={id:'salon',name:'Corte Sur',x:-13.7,z:7}
// Las sucursales urbanas usan frentes libres, con un único rótulo de la cadena.
const salonsR=Array.from({length:16},(_,i)=>({...salon,z:7-200*i}))
function installSalons(C){
 const locations=C.barbers=[]
 const buckets=new Map()
 for(const p of C.doors){
   if(p.t!==-1||p.id||!p.wall)continue
   const i=Math.floor(p.x/345),j=Math.floor(p.z/345),id=i+':'+j
   const rank=hypot(p.x-(i+.5)*345,p.z-(j+.5)*345)
   if(rank<(buckets.get(id)?.rank??Infinity))buckets.set(id,{p,rank})
 }
 for(const {p} of buckets.values()){
   if(locations.some(o=>hypot(p.x-o.x,p.z-o.z)<174)||C.landmarks.some(o=>hypot(p.x-o.x,p.z-o.z)<16))continue
   const yaw=atan2(p.x-p.wall.x,p.z-p.wall.z)
   const branch={...p,id:'salon',name:'Corte Sur',shop:true,street:C.streetAt(p.x,p.z)}
   locations.push(branch);p.salon=true
   const g=new T.Group();g.position.set(p.wall.x,0,p.wall.z);g.rotation.y=yaw
   block(g,0,1.45,.16,3.8,2.9,.21,0x192a38)
   block(g,0,1.3,.3,3.5,2.5,.06,0x4b7581)
   for(let i=-1;i<=1;i++)block(g,i*.85,1.29,.36,.08,2.6,.08,0xe7b579)
   for(let i=0;i<13;i++)block(g,-1.72,.85+.134*i,.4,.23,.15,.22,[0xfff1db,0xe13d39,0xfff1db,0x3670ac][i%4],true).rotation.z=-.24
   sign(g,'CORTE SUR   /   PELUQUERÍA',0,3.02,.37,4.8,.86,'#2c1923','#fed196')
   C.scene.add(g);art.push({obj:g,p:branch,A:C})
 }
}
function salonAt(){return near(island()?salonsR:city?.barbers)||salon}

const rooms=new Set(['danza','salon','palacio','anexo','mam','derecho','camila','dejavu'])
const cityGoals=new Set(['juan','plaza','pioneras','treintaytres','danza','modular','britanico','espanol','escaramuza',...rooms])
const barberLooks=[
 ['Clásico',250,'Pelo castaño y lentes negros',{}],
 ['Arena',350,'Rubio, sin lentes, jean claro',{hair:0xeab76e,glasses:false,pants:0x798ea8}],
 ['Cobre',400,'Pelirrojo, lentes y camisa coral',{hair:0xb14924,color:0xff896e,pants:0x201f2b}],
 ['Platinado',480,'Pelo plateado y camisa celeste',{hair:0xdedada,color:0x84e8ff,pants:0x2d2a3b}],
 ['Rapado',300,'Al ras y sin lentes',{bald:true,glasses:false,color:0xffcb81}],
 ['Urbano',450,'Gorra, lentes y jean oscuro',{cap:true,color:0xceb3ff,pants:0x272734}]
]
function applyLook(){
 const look=barberLooks[d.style||0]||barberLooks[0]
 const model=createActor('player',0,true,look[3])
 for(let a of [avatar,G.islandWalker])a.children[0].geometry=model.children[0].geometry
}
function customize(){
 choose('Corte Sur  ·  '+fmt(w.cash),barberLooks.map(([name,price,info,style],i)=>({
   label:name+'   ·   '+((d.style||0)===i?'Puesto':fmt(price)),hint:info,color:style.hair||style.color||0xffd084,
   action(){
    if((d.style||0)===i)return toast('Ya llevás ese estilo')
    if(w.cash<price)return toast('Te faltan '+fmt(price-w.cash))
    d.style=i;applyLook();money(-price);award('salon');effect('chime');toast(name+'  ·  −'+fmt(price))
   }
 })))
}
let speechEnd=0,announce=0,line='',phone=null,trip=null,arrestLine=false
const cell=new T.Group()
block(cell,0,0,0,.119,.225,.025,0x25232a)
block(cell,0,0,.015,.108,.206,.006,0x6fffe3,true)
block(cell,0,.025,-.016,.099,.088,.008,0x60c6dd,true)
block(cell,0,-.064,-.016,.063,.063,.01,0xffce89,true,sphere)
const juan=createActor('ped',16,true,{glasses:true,bald:true})
juan.scale.setScalar(.96)
const hello=new T.Group()
sign(hello,'JUAN   /   E',0,0,0,1.53,.38,'#12483e','#ffedb9')
const sounds=new Map()
let speaking=null,voiceToken=0
const liveClips=new Set()
function cacheLine(key){
 const ac=G.audioContext()
 if(!ac||typeof fetch!=='function')return null
 if(!sounds.has(key))sounds.set(key,fetch(key+'.mp3?v=6').then(r=>{if(!r.ok)throw Error('audio');return r.arrayBuffer()}).then(buffer=>ac.decodeAudioData(buffer)).catch(()=>null))
 return sounds.get(key)
}
function silence(){
 voiceToken++
 for(let node of liveClips){try{node.stop()}catch{}}
 liveClips.clear();speaking=null
 try{if(line)window.speechSynthesis?.cancel()}catch{}
 line=''
}
function say(who,words,radio=false,bonus=''){
 const repeated=words===line&&speechEnd>w.t+.7
 speechEnd=w.t+(radio?3.6:2.5)
 const box=$('sdTalk')
 box.hidden=false;box.dataset.radio=radio?'yes':'no'
 $('sdWho').textContent=who;$('sdWords').textContent=words
 $('sdLoot').textContent=bonus;$('sdLoot').hidden=!bonus
 if(repeated||!G.audio())return
 const preceding=bonus&&speaking&&line.includes('Qué te pasa')?speaking:null
 if(!preceding)silence()
 line=words
 if(radio)G.radio()
 const key=radio?(w.arrest?'arresto':'patrulla'):bonus?'celular':words==='¡Ey! ¿Qué te pasa?'?'protesta':null
 const token=voiceToken
 function spoken(){
 if(token!==voiceToken||!G.audio())return
 try{
  const s=window.speechSynthesis
  if(!s||!window.SpeechSynthesisUtterance)return
  const msg=new SpeechSynthesisUtterance(words),voices=s.getVoices()
  const voice=['es-UY','es-AR','es-419','es-CL','es-MX','es'].map(l=>voices.find(v=>v.lang.replace('_','-').startsWith(l))).find(Boolean)
  if(voice)msg.voice=voice
  msg.lang=voice?.lang||'es-UY';msg.rate=radio?1.04:1.1;msg.pitch=radio?.78:who==='Juan'?.83:1.12
  if(radio)msg.onend=()=>{if(line===words&&G.audio())G.radio()}
  s.speak(msg)
 }catch{}
 }
 const clip=key&&cacheLine(key)
 if(!clip){spoken();return}
 clip.then(buffer=>{
   if(token!==voiceToken||!G.audio()||G.menuState()!=='drive')return
   if(!buffer){spoken();return}
   const ac=G.audioContext(),node=ac.createBufferSource(),volume=ac.createGain()
   node.buffer=buffer;volume.gain.value=radio?.92:.88;node.connect(volume);volume.connect(ac.destination)
   node.onended=()=>{liveClips.delete(node);node.disconnect();volume.disconnect();if(speaking===node){speaking=null;if(radio&&G.audio())G.radio()}}
   let start=preceding?max(ac.currentTime,preceding.endsAt+.035):ac.currentTime
   if(preceding)speechEnd=max(speechEnd,w.t+buffer.duration+start-ac.currentTime)
   node.endsAt=start+buffer.duration;liveClips.add(node);speaking=node;node.start(start)
 }).catch(spoken)
}
function report(){
 if(w.t>speechEnd)$('sdTalk').hidden=true
 if(w.arrest&&!arrestLine){arrestLine=true;say('Policía de Montevideo','Usted está arrestado.',true);return}
 if(!w.wanted)announce=0
 else if(!w.arrest&&w.t>=announce&&w.t>speechEnd+.25&&!room&&zone!=='D'&&!flight){
   say('Policía de Montevideo','¡Policía de Montevideo! ¡Manos en alto!',true);announce=w.t+11
 }
}
function reaction(a){
 if(!a)return
 if(a.kind==='rival')w.landedHit=false
 if(a.beach&&a.hp<=0&&!a.stolen){
   a.stolen=true;phone={a,t:w.t};money(650);tareaVecinal('phone');effect('pickup')
   say('Playa','¡Ey, me robó el celular!',false,'Celular   +$650')
 }else say(a.kind==='police'?'Policía de Montevideo':a.beach?'Playa':'Peatón','¡Ey! ¿Qué te pasa?')
}
function liftCell(){
 cell.visible=false
 if(!phone||!outside()||!island()||w.car)return
 const h=(w.t-phone.t)/1.44
 if(h>1){phone=null;return}
 const walker=G.islandWalker,b=walker.children[0].skeleton.bones
 b[1].rotation.x-=.58*sin(h*PI);b[14].rotation.x+=1.3*sin(h*PI);b[15].rotation.x+=.67*sin(h*PI)
 walker.updateMatrixWorld(true)
 const hand=b[16].getWorldPosition(new T.Vector3()),a=phone.a
 local(scene,cell,XZ(a),.27)
 cell.position.lerp(hand,min(1,h*1.62));cell.position.y+=.47*sin(PI*min(1,h*1.62))
 cell.quaternion.copy(camera.quaternion);cell.rotateZ(1.2*h)
 cell.scale.setScalar(1.1+1.07*sin(PI*h))
}
function sight(id){return city?.landmarks.find(x=>x.id===id)}
function meetJuan(){
 say('Juan','¿Cómo anda, mijito?');award('juan')
}
function enterSite(o,keep=false){
 if(o.id==='juan'){if(keep)stop();meetJuan();return}
 if(o.park){award(o.id);return}
 const kind=rooms.has(o.id)?o.id:o.shop?'shop':'home'
 visit(kind,o,keep)
 if(kind==='shop'||kind==='home'){award(o.id);if(keep)stop()}
}
function displayJuan(){
 juan.visible=hello.visible=false
 if(zone!=='C')return
 const j=sight('juan')
 if(!j||dist(point(),j)>82)return
 actorPose(city.scene,juan,{x:j.x+.61,z:j.z+.22,y:.04,yaw:atan2(w.x-j.x-.61,w.s+j.z+.22)})
 local(city.scene,hello,j,2.34);hello.quaternion.copy(camera.quaternion)
}
function navigateTo(id,name,obj){
 stop()
 if(Q[id]&&!done(id)){d.active=id;alt=null;save()}
 else alt={id,name,obj}
 close();refresh();auto()
}
function mapTab(){
 const C=getCity(),p=zone==='C'?{...point(),yaw:w.yaw}:back?.zone==='C'&&room?back.p:null
 const dest=(alt?.id==='place'?alt.obj:sight(alt?.id||d.active))||(zone==='C'?aim:null)
 drawAtlas({C,player:p,target:dest,go(o){navigateTo(cityGoals.has(o.id)?o.id:'place',o.name,o)},list:$('sdList'),row})
}
function service(){
 if(!outside()||!(island()||zone==='C'))return null
 return area.transit??=buildTransit({T,city:island()?null:city,scene:area.scene,noiseMap,createCar,place,nearS,streetH})
}
const busRide=makeBusRide({state:()=>({w,area,way,mission:alt?.id||d.active}),point,service,nearS,island,moveTo,stop,award,effect,toast,impact})
const partner=actor('player'),friendTag=new T.Group()
let friendCar,friendStyle=-1,friendPos=null
sign(friendTag,'AMIGO',0,0,0,1.16,.32,'#11233d','#80f7de')
function roomId(){return w.inside?'S':zone}
function syncMe(){
 if(!w||w.race||w.ended||!['drive','journal','pause'].includes(G.menuState()))return null
 const pos=point()
 return {...pos,yaw:w.yaw,style:d.style||0,zona:roomId(),place:room?.key||'',speed:w.car?w.v:w.player.speed||0,punch:w.player.punch||0,
    height:flight?.h||w.jumpH||0,kind:flight?.kind||(driveBoat?'yacht':trip?'taxi':w.car?'car':'foot'),color:w.car?.color||0,bus:busRide.snapshot()}
}
function meetFriend(loc){
 close()
 if(!outside()||w.wanted||w.car||w.bus||w.taxi||w.boarding||w.helping||w.arrest||flight)return toast('Buscá a tu amigo a pie y sin persecución')
 if(!['R','C','P'].includes(loc.zona)||loc.kind==='jet'||loc.kind==='heli'||loc.kind==='yacht')return toast('Coordiná un encuentro en la calle')
 if(loc.zona==='P'&&!done('punta'))return toast('Primero desbloqueá Punta del Este')
 if(loc.zona!==zone&&zone==='P')return toast('Volvé a Montevideo en el jet')
 const dest=loc.bus||loc
 if(loc.zona==='R'&&(dest.x< -114||dest.x>52)||loc.zona==='C'&&(dest.x< -1400||dest.x>2490||dest.z< -1020||dest.z>3900))return
 const area2=loc.zona==='C'?getCity():loc.zona==='P'?getCoast():R
 const side=loc.kind==='foot'&&!loc.bus?1.82:3.4
 let p={x:dest.x+cos(loc.yaw)*side,z:dest.z+sin(loc.yaw)*side}
 p=area2.resolve?area2.resolve(p.x,p.z,.39):{x:clamp(p.x,-111,50),z:nearS(p.z)}
 stop();alt=null
 if(zone!==loc.zona)sceneTo(loc.zona,{...p,yaw:loc.yaw})
 else moveTo(p,loc.yaw)
 w.view=loc.yaw
 if(loc.bus&&busRide.join(loc.bus)){refresh();return}
 toast('¡Llegaste junto a tu amigo!');refresh()
}
sunsetPair.bind(syncMe,meetFriend)
function friendDraw(s){
 const loc=sunsetPair.get(),same=loc&&loc.zona===roomId()&&(zone!=='V'||room?.key===loc.place)
 partner.visible=friendTag.visible=false;if(friendCar)friendCar.visible=false
 if(same&&friendStyle!==loc.style){
   friendStyle=loc.style
   partner.children[0].geometry=createActor('player',0,true,(barberLooks[friendStyle]||barberLooks[0])[3]).children[0].geometry
 }
 busRide.peer(same?loc.bus:null,partner)
 if(!same||loc.bus){friendPos=null;return}
 if(!friendPos||dist(friendPos,loc)>19)friendPos={...loc}
 const p=friendPos,t=1-Math.exp(-max(.005,w.dt)*14)
 p.x+=(loc.x-p.x)*t;p.z+=dz(p,loc)*t;p.yaw+=wrap(loc.yaw-p.yaw)*t
 if(dist(point(),p)>205)return
 if(loc.kind==='car'||loc.kind==='taxi'){
   if(!friendCar){friendCar=createCar(loc.color,false);contact(friendCar)}
   friendCar.userData.paint.color.setHex(loc.color)
   local(s,friendCar,p,.05,p.yaw)
   for(let a of friendCar.userData.wheels)a.rotation.x-=loc.speed*(w.dt||0)/.345
 }else{
   partner.children[1].visible=true
   actorPose(s,partner,{...p,y:loc.height+(room?.height?.(p.x,p.z)||0),phase:w.t*min(14,loc.speed*2.7),speed:loc.speed,punch:loc.punch})
 }
 local(s,friendTag,p,2.43+loc.height);friendTag.quaternion.copy(camera.quaternion)
}

function cabMenu(taxi){
 if(w.wanted||w.car)return
 const from=service(),C=getCity()
 const destinations=[...C.districts,{x:-4,z:-1,name:'Pocitos · Rambla',rambla:true}]
 function take(o){
   if(w.wanted||w.car||!from)return
   let obj=from.take(taxi)
   close()
   if(!obj)return toast('Ese taxi ya se fue')
   stop();trip={from,obj};w.flying=true;w.taxi=true;effect('door')
   moveTo(taxi,taxi.yaw);alt={id:o.rambla?'rambla':'place',name:'Taxi · '+o.name,obj:o}
   refresh();auto()
 }
 function show(tab){
   if(!open('Llevarme a…','TAXI    /    MONTEVIDEO'))return
   ;['Barrio','Calle y esquina'].forEach((label,i)=>button('sdTabs',label,()=>show(i)).classList.toggle('sel',i===tab))
   if(!tab){
     destinations.forEach((o,i)=>row(('0'+(i+1)).slice(-2),o.name,o.rambla?'Bajada a la playa y peluquería':C.streetAt(o.x,o.z),'Ir',()=>take(o)))
     $('sdCredits').textContent='Para elegir una dirección exacta, tocá Calle y esquina.'
     return
   }
   const entries=C.intersections()
   const list=$('sdList'),form=document.createElement('div')
   form.id='sdAddress';list.append(form)
   const field=(label,ph)=>{
     const l=document.createElement('label'),box=document.createElement('input')
     l.textContent=label;box.type='search';box.placeholder=ph;box.autocomplete='off';box.spellcheck=false
     l.append(box);form.append(l);return box
   }
   const first=field('Calle','Ej. 18 de Julio'),and=document.createElement('strong')
   and.textContent='y';form.append(and)
   const second=field('Esquina','Ej. Magallanes')
   const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\b(avenida|av|general|gral|bulevar|bvar|bv|dr|doctor|calle|esq|esquina|de|del|la|las|los)\b/g,' ').replace(/[^a-z0-9]+/g,' ').trim()
   const match=(v,term)=>term.split(' ').every(a=>norm(v.name).includes(a))
   let street=null,crossing=null,buttons=[]
   const reset=()=>{while(list.children.length>1)list.lastChild.remove();buttons=[]}
   const clear=()=>{street=null;crossing=null;second.disabled=true;second.value='';second.placeholder='Elegí la calle'}
   function setMain(o,focus=true){
     street=o;first.value=o.name;second.disabled=false;second.placeholder='Buscar transversal';second.value='';crossing=null
     if(focus)second.focus()
   }
   function pair(c){crossing=c;second.value=c.name;render()}
   function render(){
    reset()
    const term=norm(street?second.value:first.value)
    const all=(street?street.corners:entries).filter(o=>match(o,term)).sort((a,b)=>score(a)-score(b))
    function score(o){let n=norm(o.name);return n===term?-2:n.startsWith(term)?-1:0}
    let title
    if(crossing){
      const name=street.name+' y '+crossing.name
      title='Confirmá la esquina para iniciar el viaje.'
      buttons.push(row('↗',name,C.zone(crossing.x,crossing.z).split(' · ')[0],'Llevarme',()=>take({...crossing,name}),'active'))
      buttons.push(row('↶','Cambiar la esquina','Ver los cruces de '+street.name,'',()=>{crossing=null;second.value='';second.focus();render()}))
    }else{
      title=street?'Esquinas de '+street.name:'Elegí una calle o escribí las dos separadas por «y».'
      if(!all.length)title=street?'No encontré esa esquina sobre '+street.name+'.':'No encontré esa calle en este mapa.'
      for(let o of all)buttons.push(row(street?'＋':'↗',o.name,street?C.zone(o.x,o.z).split(' · ')[0]:o.corners.length+' '+(o.corners.length===1?'esquina':'esquinas'),'›',()=>{if(street)pair(o);else{setMain(o);render()}}))
    }
    let tip=document.createElement('small');tip.className='sdHint';tip.textContent=title;form.append(tip)
    if(form.children.length>4)form.children[3].remove()
    $('sdScroll').scrollTop=0
   }
   first.oninput=()=>{
    clear()
    const parts=first.value.split(/\s+(?:y|esq\.?|esquina)\s+|\s*[&/]\s*/i)
    if(parts.length===2){
      const a=norm(parts[0]),b=norm(parts[1])
      let matches=entries.filter(o=>match(o,a))
      const main=matches.find(m=>norm(m.name)===a)||(matches.length===1?matches[0]:null)
      if(main){
        setMain(main,false);second.value=parts[1]
        let options=main.corners.filter(o=>match(o,b))
        if(b)crossing=options.find(m=>norm(m.name)===b)||(options.length===1?options[0]:null)
        if(crossing)second.value=crossing.name
        else second.focus()
      }
    }
    render()
   }
   second.oninput=()=>{crossing=null;render()}
   first.onfocus=()=>first.select?.();second.onfocus=()=>second.select?.()
   first.onkeydown=second.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();buttons[0]?.click()}}
   clear();render()
 }
 show(0)
}
function drop(arrived=false){
 if(!trip)return
 const destination=alt?.obj?.name||alt?.name
 trip.from.release(trip.obj);trip=null;alt=null;w.flying=w.taxi=false;w.v=0
 if(!island()&&area?.resolve)moveTo(area.resolve(w.x,-w.s,.4),w.yaw)
 if(island())game.sync()
 w.view=w.yaw
 if(arrived){award('cab');toast(destination+'  ·  Llegaste');effect('door')}
}
function driveContact(p,next,ambientOnly=false){
 const vehicles=service()?.vehicles()||[],dx=next.x-p.x,z1=dz(p,next)
 const list=ambientOnly?vehicles:vehicles.concat(island()?w.traffic:area.cars||[])
 for(let v of list){
  if(!v||v===w.car||v.taken)continue
  let q=island()&&!v.kind?XZ(v):v,ox=q.x-p.x,oz=dz(p,q)
  if(abs(ox)>abs(dx)+11||abs(oz)>abs(z1)+11)continue
  const a=q.yaw||0,i=sin(a),j=cos(a)
  let r=ox*j+oz*i,s=ox*i-oz*j,vr=dx*j+z1*i,vs=dx*i-z1*j
  let x=(v.width||1.85)*.5+.86,z=(v.length||4.2)*.5+1.36
  if(abs(r)<x&&abs(s)<z&&r*vr+s*vs<=0)continue
  let lo=0,hi=1
  for(let [v,d,b] of [[r,vr,x],[s,vs,z]]){
    if(abs(d)<.00001){if(abs(v)>b)hi=-1;continue}
    const a=(v-b)/d,c=(v+b)/d;lo=max(lo,min(a,c));hi=min(hi,max(a,c))
  }
  if(lo<=hi)return v
 }
}
// After a crash en route to a garage, finish the walk and retrieve that car there.
function towing(){
 return w.tow&&w.tow.zone===zone&&w.tow.f.damage<100&&(island()?w.traffic:area.cars)?.includes(w.tow.f)?w.tow:null
}
function recoverCar(){
 const a=towing()
 if(!a||w.car)return
 Object.assign(a.f,{...a.garage,s:-a.garage.z,yaw:0,vel:0,ds:0,dx:0,cruise:0})
 ride(a.f,true);garage()
}
function impact(v,guided){
 const f=w.car;if(!f||(!guided&&w.bumpTill>w.t))return;w.bumpTill=w.t+.5
 w.shake=.36;w.flash=.19;effect('crash',.83)
 f.damage=min(100,(f.damage||0)+(guided?19:clamp(abs(w.v)*.94,3,38)))
 if(f.damage>=100){w.wrecked=true;award('wreck')}
 if(guided||f.damage>=100){
    if(guided&&f.damage<100&&['garage','paint','wreck','escape','cab','kiss'].includes(alt?.id||d.active)&&dist(aim,near(area.garages))<1)
     w.tow={zone,f,garage:near(area.garages)}
    moveTo(point(),w.yaw,0);park();way=[];tag=''
    toast(guided?'Choque · Seguís a pie':'Auto destruido')
 }else{w.v=-.27*w.v;if(island())m.place(w.x,w.s,w.v,w.yaw)}
}

const feria=buildFeria({T,block,sign,effect,award,open,close,refresh,offer,toast,audioContext:G.audioContext,audio:G.audio})
const ayudas=crearAyudas({T,G,scene,local,block,sphere,sign,offer,award,done,effect,say,toast,point,dist,stop,save,moveTo,island,outside,service,avatar,estado:()=>({w,d,trip,flight,driveBoat,autoOn,area})})
// El saldo de cada categoría es acumulativo. Las misiones se cobran una sola vez.
const bondad={abuela:25,perro:30,pelota:15,danza:25,donar:10,favor:15,feriaTiro:12,feriaFuerza:12}
const maldad={robar:12,shoplift:15,punch:8,fruit:8,phone:18,safe:20,heli:25,wreck:10,escape:10}
const ranking=id=>bondad[id]?'bondad':maldad[id]?'maldad':null
function puntos(id,cantidad){
 const k=ranking(id)
 if(!k)return ''
 const count=d.premios[id]||0
 if(count>=6)return ''
 d.premios[id]=count+1
 const n=cantidad||bondad[id]||maldad[id]
 d[k]+=n
 return '  ·  +'+n+' '+k
}
function barrioInit(){
 for(let k of ['bondad','maldad'])if(!Number.isFinite(d[k]))d[k]=Object.keys(d.done).reduce((s,id)=>s+(done(id)&&ranking(id)===k?(bondad[id]||maldad[id]):0),0)
 d.premios??=Object.fromEntries(Object.keys(d.done).filter(k=>ranking(k)&&done(k)).map(k=>[k,1]))
 delete d.vecinos;vecinos.clear()
 w.boarding=null;w.entryGrace=0;w.helping=null
}
function tareaVecinal(id){
 award(id)
}
const billetera=new T.Group(),papel=new T.Group(),aviso=new T.Group()
block(billetera,0,0,0,.42,.24,.10,0x91412f)
block(billetera,0,.01,.055,.39,.18,.019,0x341d38)
block(billetera,.05,.06,.073,.29,.13,.02,0x65eaaa,true)
block(billetera,0,0,.09,.42,.04,.02,0xf3b454,true)
block(papel,0,0,0,.31,.16,.022,0x38c494,true)
block(papel,0,0,0,.14,.14,.03,0xffedab,true,sphere)
sign(aviso,'BILLETERA  /  E',0,0,0,1.66,.36,'#0e3436','#8affd5')
let encargo=null,transferencia=null,lastCitizen=null
function clearFavor(){
 if(encargo)encargo.n.waitingHelp=false
 encargo=null;transferencia=null;lastCitizen=null
 for(const o of [billetera,papel,aviso])o.visible=false
 $('sdPeople').hidden=true
}
function personAt(n){return island()?XZ(n):{x:n.x,z:n.z}}
const vecinos=new Map()
function personID(n){return [zone,room?.key||'',n.index??area.npcs?.indexOf(n),n.beach?'playa':''].join('/')}
function canMeet(n,id){
 return !n.recruited&&!n.rest&&!n.down&&(!island()||n.kind==='ped')&&(!id||!(vecinos.get(personID(n)+'/'+id)>w.t))
}
function nearestCitizen(id,range=Infinity){
 let best=null,len=range
 for(const n of island()?w.npcs:area.npcs||[]){
   if(abs(n.x-w.x)>len||!canMeet(n,id))continue
   let o=personAt(n),l=dist(point(),o)
   if(l<len){len=l;best={...o,n}}
 }
 return best
}
function socialRoute(id,to){
 if(encargo)return to(encargo.taken?personAt(encargo.n):encargo.obj,encargo.taken?'E · Devolvé la billetera':'E · Recogé la billetera','',1.1)
 const q=nearestCitizen(id)
 return q?to(q,'E · '+({donar:'Regalar dinero',favor:'Ofrecer ayuda',robar:'Robar dinero'})[id],'',1.36):to(point(),'Buscá otro peatón')
}
function giveOrTake(n,id,amount){
 if(!canMeet(n,id))return toast('Esperá un poco para repetir con esta persona')
 if(id==='donar'&&w.cash<amount)return toast('Necesitás '+fmt(amount))
 vecinos.set(personID(n)+'/'+id,w.t+12)
 const rob=id==='robar',p=point(),q=personAt(n)
 transferencia={from:rob?q:p,to:rob?p:q,t:w.t}
 if(rob){
   n.flee=6;n.disturbed=4;crime(24);say('Vecino','¡Ey, me robaste la plata!')
 }else say('Vecino','¡Gracias por darme una mano!')
 money(rob?amount:-amount);tareaVecinal(id);effect('pickup')
 toast((rob?'+':'−')+fmt(amount)+' · '+(rob?'Dinero robado':'Regalo entregado'))
}
function favorStart(n){
 if(encargo||!canMeet(n,'favor'))return
 const p=personAt(n)
 let obj={x:p.x,z:p.z-5.6}
 if(!island()){
   let best=0
   for(let i=0;i<12;i++){
     let t=i*PI/6,b=area.resolve(p.x+sin(t)*5.9,p.z+cos(t)*5.9,.32)
     if(dist(p,b)>best){obj=b;best=dist(p,b)}
   }
 }
 n.waitingHelp=true;n.speed=0;encargo={n,obj,taken:false}
 alt=null;d.active='favor';save()
 say('Vecino','Se me cayó la billetera. ¿Me ayudás a encontrarla?')
}
function favorOffer(){
 const f=encargo
 if(!f)return
 if(!f.taken)offer(f.obj,2.22,'Recoger billetera',()=>{f.taken=true;effect('pickup');toast('Volvé con su dueño')},18)
 else offer(personAt(f.n),2.55,'Devolver billetera',()=>{
   vecinos.set(personID(f.n)+'/favor',w.t+12)
   clearFavor();tareaVecinal('favor');say('Vecino','¡Esa es! Muchas gracias.')
 },18)
}
function talk(n){
 if(!canMeet(n)||dist(point(),personAt(n))>3.1||w.car||trip||w.bus)return
 stop()
 if(!open('En la calle','VECINDARIO    /    '+fmt(w.cash)))return
 function option(id,name,info,amount,fn){
   const used=id&&!canMeet(n,id)
   if(id&&d.premios[id]>=6)amount='Sin puntos'
   let b=row(used?'✓':id==='robar'?'−':'+',name,used?'Esperá un poco para repetir con esta persona':info,used?'Hecha':amount,()=>{
     if(used)return
     close();fn();refresh()
   },used?'complete':ranking(id)||'')
   b.disabled=!!used
 }
 if(!encargo)option('favor','Ayudar','Buscá y devolvé su billetera.','+15 bondad',()=>favorStart(n))
 const price=w.cash>=100?100:w.cash>=50?50:Math.max(1,w.cash)
 option('donar','Regalar '+fmt(price),w.cash?'Sale de tu bolsillo.':'Primero conseguí dinero.','+10 bondad',()=>giveOrTake(n,'donar',price))
 option('robar','Robar dinero','Te llevás $250. A la segunda falta te busca la Policía de Montevideo.','+12 maldad',()=>giveOrTake(n,'robar',250))
 if((done('villa')||zone==='P')&&count(nextParty())<10&&n!==encargo?.n)option(null,'Invitar a mi fiesta','Te va a seguir hasta la fiesta.',count(nextParty())+'/10',()=>invite(n))
}
$('sdPeople').onclick=()=>{if(lastCitizen&&!menuOpen&&!w.boarding&&!w.helping&&!w.arrest)talk(lastCitizen)}
function socialOffer(m){
 favorOffer()
 const mission=['robar','donar','favor'].includes(m)
 const c=nearestCitizen(mission&&!encargo?m:null,2.54)||nearestCitizen(null,2.54)
 lastCitizen=c?.n
 if(!c)return
 if(encargo?.n===c.n&&encargo.taken)return
 offer(c,2.54,'Hablar',()=>talk(c.n),mission?13:.8)
 $('sdPeople').hidden=item?.label==='Hablar'||autoOn
}
function socialDraw(s){
 for(let g of [papel,aviso,billetera])g.visible=false
 if(!outside()||w.bus)return
 if(encargo&&!encargo.taken){
   const q=encargo.obj
   local(s,billetera,q,.42+.08*sin(w.t*3),w.t*1.8)
   local(s,aviso,q,1.26);aviso.quaternion.copy(camera.quaternion)
 }
 if(transferencia){
   const {from,to,t}=transferencia,a=clamp((w.t-t)*1.15,0,1)
   if(a>=1){transferencia=null;return}
   local(s,papel,{x:from.x+(to.x-from.x)*a,z:from.z+dz(from,to)*a},1.15+sin(a*PI)*.81)
   papel.quaternion.copy(camera.quaternion);papel.rotateZ(a*PI)
 }
}
// El reloj de la emboscada avanza una vez por cuadro, incluso con la ruta ×5.
const toughs=[0,1,2].map(i=>actor('rival',i+6))
let gang=[],nextGang=180,hitGrace=0,evaded=0
function resetGang(resetTimer=false){
 gang=[];hitGrace=evaded=0
 for(const a of toughs)a.visible=false
 $('sdDanger').hidden=true
 if(resetTimer)nextGang=180
}
function gangStep(dt){
 if(w.ended||w.arrest)return
 nextGang=max(0,nextGang-dt)
 if(!outside()||w.kissTime>0||w.helping||w.boarding||trip||w.bus||w.flying||flight||driveBoat||w.jumpH)return
 const p=point()
 if(!nextGang&&!w.car){
   resetGang();nextGang=180
   for(let i=0;i<3;i++){
     const a=w.yaw+(i-1)*.45
     let q={x:p.x+sin(a)*8,z:p.z-cos(a)*8}
     if(island()){
       const side=p.x>18?1:p.x< -34?-1:0
       q.x=side===1?clamp(q.x,21,44):side===-1?clamp(q.x,-58,-40):clamp(q.x,-13,16)
     }else q=area.resolve(q.x,q.z,.32)
     gang.push({...q,index:i,hp:2,cool:.85+i*.49,phase:0,speed:0,hurt:0,punch:0,wind:0,down:0,yaw:a+PI})
   }
   toast('¡Tres matones! Defendete con F o alejate.',2.6);effect('alarm')
 }
 if(!gang.length)return
 const living=gang.filter(a=>a.hp)
 if(!living.length||living.every(a=>dist(p,a)>34)){
   evaded+=dt
   if(evaded>1.2){
     const won=!living.length;resetGang()
     if(won){if(done('defensa'))money(300);award('defensa');toast('¡Te defendiste de los tres!')}
     else toast('Perdiste a los matones')
     return
   }
 }else evaded=0
 $('sdDanger').hidden=!living.length
 $('sdDanger').textContent='MATONES  '+living.length+'/3   ·   '+(w.car?'Alejate':'F  Golpear')
 hitGrace=max(0,hitGrace-dt)
 const traffic=service()?.vehicles()||[]
 for(let a of gang){
   a.hurt=max(0,a.hurt-dt*2.5)
   if(!a.hp){a.down=min(1,a.down+dt*3);a.speed=0;continue}
   const l=dist(p,a)
   a.cool-=dt;a.wind=max(0,a.wind-dt);a.punch=sin(PI*a.wind/.42)
   a.yaw=atan2(p.x-a.x,-dz(a,p))
   if(w.car){a.speed=0;continue}
   a.speed=a.hurt>.18||a.wind>.1||l<1.15?0:4.43
   const ds=min(a.speed*dt,max(0,l-1.09))
   a.phase+=ds*2.7
   let x=a.x+ds*sin(a.yaw),z=a.z-ds*cos(a.yaw)
   for(let b of gang){
     if(b===a||!b.hp)continue
     let dx=x-b.x,s=dz(b,{z}),r=hypot(dx,s)
     if(r<.79&&r>.005){x+=dx*(.79-r)/r;z+=s*(.79-r)/r}
   }
   if(island()){
     if((a.x>18.5)!==(x>18.5)&&abs(nearS(-z-6,200))>3.2)x=a.x
   }else {const q=area.resolve(x,z,.28);x=q.x;z=q.z}
   if(!traffic.some(v=>abs(x-v.x)<7&&hypot(x-v.x,dz(v,{z}))<7&&SunsetDriver.gap(SunsetDriver.box(x,z,0,.64,.64),SunsetDriver.box(v.x,v.z,v.yaw,v.width,v.length))<0)){
     a.x=x;a.z=z
   }
   if(l<1.54&&a.cool<=0&&!a.hurt&&!w.entryGrace){
     a.cool=2.45;a.wind=.42
     if(hitGrace<=0){
       hitGrace=.74;w.health=max(0,w.health-7);w.player.hurt=.95;w.shake=.18;w.flash=.28;w.fight=3;effect('hit')
       if(!w.health)w.ended='down'
     }
   }
 }
}
function defend(){
 const a=near(gang,v=>v.hp>0)
 if(!a||!outside()||dist(point(),a)>2.12)return false
 if(w.player.cool>0||w.player.punch>.09)return true
 w.yaw=w.player.yaw=atan2(a.x-w.x,-dz(point(),a))
 w.player.swing=.38;w.player.cool=.36;w.player.punch=1
 a.hp--;a.hurt=1;a.wind=0;a.cool=1.33
 w.shake=.12;effect('hit');say('Matón','¡Ey! ¿Qué te pasa?')
 return true
}
function gangDraw(s){
 for(let i=0;i<3;i++){
   const a=gang[i];toughs[i].visible=false
   if(a&&outside()&&dist(point(),a)<95)actorPose(s,toughs[i],a)
 }
}
function companions(){
 const list=[]
 if(blonde())list.push(girl)
 if(done('perro'))list.push(ayudas.dog)
 inviteQueue.filter(n=>n.party===nextParty()).forEach((n,i)=>list.push(guests[i]))
 return list
}
// Se reserva el vehículo mientras el grupo cruza las puertas, antes de conducir.
function boardScene(enter,car,walker){
 if(!outside()||!car||driveBoat||flight||w.arrest||w.ended)return
 const team=companions(),p={x:car.x,z:island()?-car.s:car.z},yaw=car.yaw||0
 const ref=enter?walker:point()
 w.boarding={enter,p,yaw,from:ref,team,t:0,length:.51+min(10,team.length)*.031}
 if(enter){w.grabTime=0;w.entryGrace=.55}
 w.button=enter?'Subiendo…':'Bajando…';$('sdPeople').hidden=$('sdTaxi').hidden=true
}
function finishBoard(){
 w.boarding=null
 for(let a of [avatar,G.islandWalker,girl,...guests,ayudas.dog]){
   a.scale.setScalar(1)
   a.visible=false
 }
 trail=[]
}
function drawBoard(s,b){
 // The nearest door is on the driver's side for the player, passengers
 // spread out along the two rear doors and disappear inside in sequence.
 const {enter,p,yaw,team,t,length}=b,c=cos(yaw),h=sin(yaw)
 if(island())G.islandWalker.visible=false
 girl.children[1].visible=true
 const order=[avatar,...team]
 for(let i=0;i<order.length;i++){
   const a=order[i],delay=(length-.51)*i/max(1,team.length)
   let u=clamp((t-delay)/.51,0,1)
   if(!enter)u=1-u
   if(u>=1){a.visible=false;continue}
   let pos=i?(enter?a.userData.foot:null):b.from
   const side=i?i%2?1:-1:((b.from.x-p.x)*c+dz(p,b.from)*h>0?1:-1)
   const doors=i===0 ? .5 : i===1 ? .32 : -.68
   const at=(dx,df)=>({x:p.x+c*dx+h*df,z:p.z+h*dx-c*df})
   if(!pos||dist(p,pos)>14)pos=at(side*(1.84+(i%2)*.52),.6-i*.89)
   const door=at(side*1.32,doors),seat=at(side*.46,doors)
   const f=clamp(u/.73,0,1),g=clamp((u-.73)/.27,0,1)
   const x=pos.x+(door.x-pos.x)*f+(seat.x-door.x)*g
   const z=pos.z+dz(pos,door)*f+dz(door,seat)*g
   const heading=atan2(door.x-pos.x,-dz(pos,door))
   actorPose(s,a,{x,z,y:.13*sin(g*PI),yaw:(f<1?heading:yaw-side*PI/2)+(enter?0:PI),phase:u*11+i,speed:4})
   a.scale.setScalar(1-g*.63)
 }
}

function getCity(){
 if(!city){city=world(buildCity);decorate(city);installSalons(city);feria.mount(city);city.scene.add(ring)}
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
 clearFavor();resetGang();if(w.boarding)finishBoard()
 if(!keep)stop()
 pilot=null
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
  const C=getCity();sceneTo('C',motorGuide()?{x:743.1,z:3787,yaw:0}:C.spawn,autoOn);award('bridge');toast('Montevideo  ·  Magallanes');transition('Montevideo','Magallanes   /   Centro • Cordón')
 }else{
   if(w.car){w.featured=w.car;w.car.s=80;w.car.x=-96;w.car.vel=w.car.cruise=0;w.car.dx=w.car.ds=w.car.twist=0}
   sceneTo('R',{x:-96,z:motorGuide()?-77.68:-80,yaw:PI/2},autoOn);award('bridge');toast('Rambla  ·  Pocitos');transition('Pocitos','Rambla   /   Montevideo')
 }
}
function park(){
 if(!w.car)return
 const left={...point(),yaw:w.yaw,s:w.s},animate=outside()&&!flight&&!driveBoat&&w.car.damage<100
 if(island())game.exitCar(true)
 else{
  const f=w.car;f.z=-w.s;f.x=w.x;f.yaw=w.yaw
  area.cars.push(f);w.car=null;w.v=0
  const p=area.resolve(f.x+cos(f.yaw)*2,f.z+sin(f.yaw)*2,.4)
  w.view=f.yaw;moveTo(p,f.yaw);effect('door')
 }
 if(animate)boardScene(false,left)
}
function ride(f,fast=false){
 const foot=point(),stolen=f&&!f.stolen&&!f.own
 w.tow=null
 if(island()){game.enterCar(f);if(w.car&&stolen){if((d.premios.auto||0)<6){d.maldad+=10;d.premios.auto=(d.premios.auto||0)+1}save()}if(w.car&&!fast)boardScene(true,f,foot);return}
 if(!f||f.damage>=100)return
 area.cars.splice(area.cars.indexOf(f),1);w.car=f;w.view=0;w.damage=f.damage
 if(!f.own&&!f.stolen){crime(31);f.stolen=true}
 moveTo(f,f.yaw);effect('door');if(stolen){if((d.premios.auto||0)<6){d.maldad+=10;d.premios.auto=(d.premios.auto||0)+1}save()}if(!fast)boardScene(true,f,foot)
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
 const key=['villa','yacht'].includes(kind)?kind:venueKey(o)+(rooms.has(kind)?'-'+kind:''),party=kind==='villa'?'party':kind==='yacht'?'yacht':null
 let celebrating=false
 if(party&&inviteQueue.some(n=>n.party===party)){
  d[party]=min(10,count(party));inviteQueue=inviteQueue.filter(n=>n.party!==party);d.guests=inviteQueue;save()
  if(d[party]===10&&!done(party)){award(party);celebrating=true}
  else toast('En la fiesta   '+d[party]+' / 10')
 }
 if(!venues[key]){
   const s=new T.Scene()
   const r=buildVenue({...basics,renderer,girl,customize,product:()=>{w.bags++;crime(24);money(460);effect('pickup')},scene:s,hero:avatar,camera,actor,pose,choose,toast,award,done,money,crime,leave,venueKey:key,guests:()=>d[party]||0,partner:blonde,cruising:()=>cruising,time:()=>w.t,taken:id=>!!d.taken[key+id],take:id=>{d.taken[key+id]=true;save()}},kind)
   venues[key]=Object.assign(r,{scene:s,key,kind,title:kind==='villa'?'Villa Sol':kind==='yacht'?'Club del yate':o.name||'Montevideo'})
 }
 room=venues[key];sceneTo('V',room.spawn,keep)
 if(kind==='villa')award('visit')
 if(kind==='home')award('home')
 if(celebrating){room.showParty();stop()}
 effect('door')
}
function leave(keep=false){
 let last=room;room=null;ayudas.dog.removeFromParent()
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
  ...[['Coral',0xe53a27],['Azul eléctrico',0x2174ec],['Verde agua',0x19c7ae],['Oro',0xfba826],['Blanco perla',0xeeeada],['Violeta',0x893ce0],['Negro',0x1d2031]].filter(v=>v[1]!==f.color).map(([label,color])=>({label,color,hint:'Pintar, reparar y perder a la Policía de Montevideo',action(){
   f.color=w.color=d.paint=color;f.damage=w.damage=0;w.impact=null;w.fx=false;clearPolice();award('paint');save();effect('chime')
  }})),
  {label:'Prensa de chatarra',hint:'Destruir este auto',action(){choose('¿Mandar a la prensa?',[{label:'Sí, destruir el auto',action(){park();f.damage=100
    // The crusher consumes the vehicle. Keep the garage entrance free.
    const cars=island()?w.traffic:area.cars,i=cars.indexOf(f)
    if(i!==-1)cars.splice(i,1)
    w.wrecked=true;w.shake=.65;w.flash=.4;effect('crash',.8);award('wreck')}},{label:'Volver',action:garage}])}}
 ])
}
function stealFruit(){
 if(delay>0)return
 delay=.45;effect('pickup');w.health=min(100,w.health+9);crime(24);money(280);tareaVecinal('fruit');toast('Fruta  +$280')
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
  if(c.recruited||c.waitingHelp||c.down||c.rest||island()&&c.kind!=='ped')continue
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
 if(w.bus)return
 if(w.car||trip||room?.cinematic()||w.arrest||w.helping||w.boarding)return
 stop()
 if(defend())return
 if(island()){w.lastHit=null;game.attack();reaction(w.lastHit);check();return}
 if(w.player.punch>.05)return
 w.player.punch=1;effect('swish')
 const cop=near(w.cops,n=>!n.down)
 const p=cop&&dist(point(),cop)<1.98?cop:near(area.npcs,n=>!n.recruited&&!n.down)
 if(!p||dist(point(),p)>1.98)return
 w.yaw=w.player.yaw=atan2(p.x-w.x,-p.z-w.s);p.hurt=1;p.hits=(p.hits||0)+1
 if(p.hits%2===0)p.down=1
 if(p===cop)w.grabTime=0
 reaction(p);effect('hit');crime(p===cop?32:24);award('punch');w.shake=.13
}
function offer(p,r,label,fn,priority=0){
 if(!p)return
 const l=dist(point(),p)
 if(l<=r&&(!item||priority>item.priority||priority===item.priority&&l<item.l))item={label,fn,l,priority}
}
function interactions(){
 item=null
 $('sdPeople').hidden=true;lastCitizen=null
 if(w.helping||w.boarding){$('sdTaxi').hidden=true;w.button='';return}
 $('sdTaxi').hidden=true
 const fault=$('sdFault');fault.hidden=w.faults!==1||!!w.wanted
 if(w.arrest||w.ended||room?.cinematic()){w.button='';return}
 if(w.bus){w.button='Bajar del '+w.bus.line[0];return}
 if(trip){w.button='Bajar del taxi';return}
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
   if(island()||C){
     ayudas.offer()
     const branch=salonAt();offer(branch,3.4,'Peluquería',()=>visit('salon',branch),m==='salon'?16:6)
   }
   if(island()){
     offer(villa,3.4,done('villa')?'Entrar a mi casa':'Villa · $20.000',()=>visit('villa',villa),3)
     if(w.door)offer(point(),1,'Entrar a Costa Sur',()=>game.use(),5)
   }
   if(P){
     offer(coast.dock,5,'Subir al yate',dock,6)
     offer(coast.jet,7,'Volar a Montevideo',()=>{sceneTo('C',{x:hangar.x+5,z:hangar.z,yaw:PI});toast('Montevideo')},5)
   }
   if(C){
     feria.offers(m)
     const o=near(city.landmarks,x=>!x.park)
     if(o)offer(o,3.18,o.id==='juan'?'Hablar con Juan':'Entrar · '+o.name,()=>enterSite(o),m===o.id?10:6)
   }
   const fr=sunsetPair.get()
   if(fr?.bus&&fr.zona===zone)offer(fr.bus,14,'Subir con mi amigo',()=>busRide.join(fr.bus),19)
   const bus=busRide.ready()
   if(bus)offer(bus,9.5,'Subir al '+bus.line[0],()=>busRide.board(bus),15)
   if(towing())offer(w.tow.garage,4.45,'Garaje · Remolcar',recoverCar,9)
   const cab=!w.wanted&&service()?.hail(w.x,-w.s)
   if(cab){
     offer(cab,10,'Llevarme',()=>cabMenu(cab),m==='cab'?11:0)
     $('sdTaxi').onclick=()=>{if(!trip&&outside()&&!w.wanted&&!w.car){stop();cabMenu(cab)}}
   }
   if(C&&done('jet'))offer(hangar,8,'Subir al jet',()=>launch('jet'),8)
   if(heli&&heli.deployed)offer(heli,5.5,heli.stolen?'Subir al helicóptero':'Robar helicóptero',()=>launch('heli'),m==='heli'?9:3)
   const p=near(island()?R.doors:nearDoors)
   if(p&&!p.salon)offer(p,2.85,p.shop?'Entrar al local':'Entrar a casa',()=>p.id==='danza'?enterSite(p):visit(p.shop?'shop':'home',p),4)
   offer(near(area.stalls),3.6,'Robar fruta',stealFruit,5)
   if((done('villa')||P)&&count(nextParty())<10){
     const n=nearestPeople();if(n&&n.n!==encargo?.n)offer(n,2.52,'Invitar  '+count(nextParty())+'/10',()=>invite(n.n),m===nextParty()?17:2)
   }
   let f=carSpot();if(f)offer(f,island()?4.95:4.25,f.f.own||f.f.stolen?'Subir':'Robar auto',()=>ride(f.f),['paint','garage','wreck','escape'].includes(m)?6:1)
   socialOffer(m)
   if(cab&&item?.label!=='Llevarme'&&!autoOn)$('sdTaxi').hidden=false
  }
 }
 if(!w.inside)w.button=item?.label||''
}
function use(){
 if(w.helping||w.boarding)return
 if(menuOpen||room?.cinematic()||w.arrest||w.ended)return
 if(w.bus){busRide.alight();refresh();return}
 if(trip){stop();refresh();return}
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
 const hasPrize=t=>!t.id&&!t.salon&&!t.shop&&!d.taken[venueKey(t)+(id==='star'?'star':'safe')]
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
  if(id==='shoplift'&&w.items.some(t=>!t.taken)){
    const t=near(w.items.filter(t=>!t.taken).map(XZ))
    return to(t,'Recogé dos objetos  ·  '+(w.bags%2)+'/2','collect',.23)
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
 if(['favor','donar','robar'].includes(id))return socialRoute(id,to)
 if(id==='defensa'){
   const target=near(gang,a=>a.hp)
   return target?to(target,'F · Defendete','',1.21):to(point(),'Próximo grupo en '+Math.ceil(nextGang)+' s · Salí a pie')
 }
 if(P&&!east&&id!=='punta'&&id!=='punch')return backToMvd()
 if(id==='punch')return to(nearestPeople(),'F · Golpear','',1.08)
 if(P){
   if(id==='yacht'&&count('yacht')<10)return to(nearestPeople(),'E · Invitar en la costa  '+count('yacht')+'/10','',1.23)
   return goPier()
 }
 if(!w.car&&towing()&&(['garage','paint','wreck','escape'].includes(id)||w.wanted&&['cab','kiss'].includes(id)))
   return to(w.tow.garage,'E · Traé el auto con la grúa','',.9)
 if(id==='bus'&&!trip)return busRide.goal(p,autoOn,to)
 if(id==='cab'){
   if(w.wanted)return w.car?to(near(area.garages),'E · Pintá el auto para perderlos','pullin'):getVehicle()
   let taxi=near(service()?.vehicles(),v=>v.kind==='taxi')
   if(!taxi&&w.car)return to(p,'Bajá para tomar un taxi','',.9)
   return taxi?to(taxi,'E · Llevarme','',4.8):to(p,'Esperá un taxi en la vereda','',1)
 }
 if(id==='salon')return to(salonAt(),'E · Entrá a Corte Sur','special',.92)
 if(['beach','phone'].includes(id)){
   if(C)return islandBack()
   if(w.car)return to({x:7,z:-(w.s-beachGap(w.s))},'Bajá del auto para ir a la playa','',.55)
   if(id==='phone'){
    const n=near(w.npcs.filter(n=>n.beach&&!n.stolen&&!n.recruited&&!n.rest).map(XZ))
    if(n)return to(n,'F · Golpeá dos veces','',.88)
   }
   return to({x:27,z:-(w.s-beachGap(w.s))},'Cruzá la pasarela de madera')
 }
 if(cityGoals.has(id)){
   if(!C)return mainland()
   const j=sight(id)
   if(j)return to(j,j.park?j.name:id==='juan'?'E · Hablar con Juan':'E · Entrar a '+j.name,j.park||id==='juan'?'':'special',j.park?2.5:id==='juan'?1.25:.83)
 }
 if(['abuela','perro','pelota'].includes(id))return ayudas.route(id,to,islandBack,mainland)
 if(id==='feriaTiro'||id==='feriaFuerza')return C?to(feria.target(id),'E · Jugar en la feria'):mainland()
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
     const seller=x=>!x.id&&x.shop&&(!d.taken[venueKey(x)+'product0']||!d.taken[venueKey(x)+'product1'])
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
   if(w.wanted)return w.car?to(near(area.garages),'E · Perdé a la Policía de Montevideo','',.55):getVehicle()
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
function redPoint(){return sight('juan')||city.spots.find(v=>/1708/.test(v.name))||city.spots.find(v=>/Mart.nez/i.test(v.name))||city.spots[0]}
function refresh(){
 if(!w||w.race)return
 if(zone==='C'&&(zoneStamp===''||hypot(w.x-zoneStamp.x,w.s-zoneStamp.s)>21)){
    nearDoors=city.nearDoors(w.x,-w.s,65)
    zoneStamp={x:w.x,s:w.s}
 }
 aim=route()
 interactions()
 const tagLine=w.bus?busRide.label(w.bus):trip?'Taxi · '+(island()?'Rambla':w.zone.split(' · ')[0]):alt?.name||(done(d.active)?'✓   ':'')+labelFor(d.active)
 $('sdCount').textContent=Object.keys(d.done).length+'/'+quests.length
 $('sdGoal').textContent=(autoOn?'◆  ':'')+tagLine
 let n=aim?round(dist(point(),aim)):0
 let range=n<3?'':n>=1000?(n/1000).toFixed(1)+' km · ':n+' m · '
 $('sdNext').textContent=w.bus?'E · Bajar   /   '+round(w.bus.speed*3.6)+' km/h':(pilot?.held>.55?'Esperando paso · ':range)+(trip?alt.obj.name:aim?.hint||'Elegí un destino')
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
   if(dist(p,t)<3||p.x>18.3&&t.x>18.3)return [t]
   let a=p,b=t,exit=[]
   if(a.x>18.3){
     const z=a.z+beachGap(-a.z);a={x:13.4,z}
     list.push({x:24,z},{x:17,z},a)
   }
   if(b.x>18.3){
     let z=b.z+beachGap(-b.z);b={x:13.4,z};exit=[{x:17,z},{x:25,z}]
   }
   if(a.x< -60){a={x:-48,z:-80};list.push(a)}
   let lane=b.x<0?-11.7:13.9
   if(b.x< -60){
     if(!rear(a.x))list.push({x:lane,z:a.z},{x:lane,z:-80})
     list.push({x:-48,z:-80})
   }else{
     if(rear(a.x)!==rear(b.x)){
       let z=a.z+nearS(-a.z-80,200)
       list.push({x:rear(a.x)?-48:lane,z},{x:rear(b.x)?-48:lane,z})
     }
     if(rear(b.x))lane=-48
     if(abs(dz(list[list.length-1]||a,b))>5){
       if(!list.length||a.x>13)list.push({x:lane,z:a.z})
       list.push({x:lane,z:b.z})
     }
   }
   return [...list,...exit,t]
 }
 if(area.path&&dist(p,t)>3)return area.path(p.x,p.z,t.x,t.z)
 return [t]
}
function arrive(t){
 way=[];tag=''
 if(w.car){moveTo(point(),w.yaw,0);w.brake=true}
 if(t.cmd==='cross'){cross();return}
 if(trip){drop(true);stop();return}
 if(t.cmd==='port'){moor();return}
 if(t.cmd==='air'){if(flight?.kind==='jet')land(true);else stop();return}
 if(t.cmd==='leave'){leave(true);return}
 if(t.cmd==='exitShop'){if(w.inside)game.shop(false);return}
 if(t.cmd==='collect')return
 if(w.car&&t.cmd!=='pullin'&&!['paint','garage','wreck','escape','place','bridge','reducto','jump','rambla'].includes(alt?.id||d.active)){
   park();return
 }
 if(t.cmd==='provoke'&&w.car){park();return}
 if(t.cmd==='special'){
   const o=(alt?.id||d.active)==='salon'?salonAt():sight(alt?.id||d.active)
   if(o){enterSite(o,true);return}
 }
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
// Q and hired taxis use exactly the same follower, yielding and overtaking rules.
let pilot=null
const motorGuide=()=>autoOn&&!!(trip||w.car)&&!driveBoat&&!flight&&outside()
function islandTraffic(list,dt){
 const pilotCar=SunsetDriver.box(w.x,-w.s,w.yaw),others=R.transit?.vehicles()||[]
 for(let v of list){
   if(!v.cruise)continue
   const dir=Math.sign(v.cruise)
   let distance=Infinity,cap=Infinity
   // Follow the queue at its speed. The final cap is independent of the
   // acceleration integrator and protects when the player stops suddenly.
   function follow(x,s,half,velocity){
     let gap=nearS(s-v.s)*dir
     if(gap<=0||gap>36||abs(x-v.x)>2.06)return
     let left=max(0,gap-2.48-half)
     cap=min(cap,left/max(dt,.001))
     if(left<distance){distance=left;if(left<1.08+max(0,(v.vel*v.vel-velocity*velocity)/42))v.stop=max(v.stop,.18)}
   }
   for(let c of list)if(c!==v)follow(c.x,c.s,2.35,abs(c.vel||0))
   for(let c of others)follow(c.x,-c.z,c.length*.5,c.speed)
   if((w.car||trip)&&abs(v.x-w.x)<5&&abs(nearS(v.s-w.s))<35){
     const forward=nearS(w.s-v.s)*dir
     const lateral=abs(pilotCar.i)*pilotCar.l+abs(pilotCar.j)*pilotCar.w
     const length=abs(pilotCar.i)*pilotCar.w+abs(pilotCar.j)*pilotCar.l
     if(abs(v.x-w.x)<1.12+lateral&&forward>0){
       const room=max(0,forward-2.5-length)
       cap=min(cap,room/max(.001,dt))
       const speed=max(0,(pilot?.speed||0)*cos(w.yaw)*dir)
       if(room<1+max(0,(v.vel*v.vel-speed*speed)/42))v.stop=max(v.stop,.18)
     }
   }
   v.speedLimit=cap
 }
}
function motorRoute(p,t,blocked=[]){
 const start={...p,yaw:w.yaw},id=alt?.id||d.active
 const needGarage=t.cmd==='pullin'||['paint','garage','wreck','escape','kiss'].includes(id)&&near(area.garages)&&dist(t,near(area.garages))<1.5
 let points
 if(island())points=SunsetDriver.islandPath(start,t,needGarage||id==='jump')
 else if(area.drivePath){
   points=area.drivePath(p.x,p.z,t.x,t.z,blocked)
   // A detour can start on the other side of the street. Turn through a
   // semicircle instead of steering straight sideways across the first lane.
   const next=points[0],after=points[1]
   if(next&&after){
     const dir=atan2(after.x-next.x,next.z-after.z)
     const dx=next.x-p.x,dz=next.z-p.z,side=dx*cos(w.yaw)+dz*sin(w.yaw)
     if(cos(dir-w.yaw)<-.88&&abs(side)>2.15&&abs(side)<10&&abs(dx*sin(w.yaw)-dz*cos(w.yaw))<1.5){
       const r=side*.5,bend=[]
       for(let i=1;i<16;i++){
         const a=PI*i/16,l=r*(1-cos(a)),f=abs(r)*sin(a)
         bend.push({turnBack:true,x:p.x+l*cos(w.yaw)+f*sin(w.yaw),z:p.z+l*sin(w.yaw)-f*cos(w.yaw)})
       }
       next.turnBack=true;points.unshift(...bend)
     }
   }
   if(needGarage||id==='jump')points.push({...t})
 }else points=area.path(p.x,p.z,t.x,t.z)
 const plan=SunsetDriver.plan(start,points,trip?38:36)
 return Object.assign(plan,{id,needGarage,goal:t,blockedSites:blocked,shown:0,vehicle:w.car||trip})
}
function driveGuided(dt,cur,p,t){
 if(!pilot||tag!==cur||pilot.vehicle!==(w.car||trip)){
    pilot=motorRoute(p,t);tag=cur;moveTime=0
 }
 const a=pilot
 const others=SunsetDriver.nearby(p,island(),[island()?w.traffic:area.cars,service()?.vehicles(),island()?w.police:[]],w.car)
 let q=a.advance(dt,others)
 if(a.index!==a.shown){
   a.shown=a.index;way=a.road.path.slice(a.index)
 }
 moveTime+=dt
 w.brake=q.speed<(trip?36:34)
 if(trip)w.view=q.yaw
 moveTo(q,q.yaw,q.speed)
 w.distance+=q.meters
 if(q.end){
   pilot=null;way=[];tag=''
   if(t.cmd==='cross'){cross();return}
   if(trip){drop(true);stop();return}
   moveTo(point(),w.yaw,0)
   if(a.needGarage||['place','bridge','rambla','jump'].includes(a.id)){
      arrive(t);return
   }
   park();return
 }
 if(w.car&&a.blocked&&island()&&w.police.includes(a.blocked.vehicle)){
   const gap=SunsetDriver.gap(SunsetDriver.box(q.x,q.z,q.yaw),a.blocked)
   if(gap<.08){impact(a.blocked.vehicle,true);pilot=null;return}
 }
 if(a.held>1.15&&a.blocked){
   const remain=a.road.total-a.s,ob=a.blocked
   if(remain<8&&!a.needGarage&&t.cmd!=='cross'){
     if(trip){drop(true);stop()}
     else {moveTo(point(),w.yaw,0);park();pilot=null;tag='';way=[]}
     return
   }
   const ahead=(ob.x-q.x)*sin(q.yaw)-(ob.z-q.z)*cos(q.yaw)
   if(!island()&&ahead>2&&ob.speed<.8&&a.held>2.8&&a.blockedSites.length<4){
     const other=motorRoute(point(),t,[...a.blockedSites,{x:ob.x,z:ob.z}])
     if(other.road.total>1)pilot=other
   }
 }
}

function guided(dt){
 const p=point(),t=aim
 if(!t){stop();return}
 const cur=zone+'-'+w.inside+'-'+(alt?.id||d.active)+'-'+t.cmd
 if(motorGuide()){driveGuided(dt,cur,p,t);return}
 if(cur!==tag||!way.length){
   way=makeWay(p,t);tag=cur;moveTime=0
 }
 moveTime+=dt
 if(way.length)way[way.length-1]=t
 while(way.length>1&&dist(p,way[0])<.36)way.shift()
 const dest=way[0]||t,len=dist(p,dest)
 const speed=flight?105:driveBoat?23:room||w.inside?4.7:len>140?23:8.9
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
 if(!w.wanted||w.boarding||w.entryGrace>0||flight||w.inside||room||driveBoat||zone==='D')return
 const p=point()
 if(!island()){
   alarm+=dt
   if(alarm>1.8&&w.cops.length<min(3,w.wanted)){
     const q=area.resolve(p.x+5,p.z+18+w.cops.length*3,.35)
     w.cops.push({...q,index:w.cops.length,kind:'police'})
   }
   let closest=Infinity
   for(let c of w.cops){
     let len=dist(p,c);if(!c.down&&!c.hurt)closest=min(closest,len)
     c.hurt=max(0,(c.hurt||0)-dt);c.down=max(0,(c.down||0)-dt*.38)
     c.yaw=atan2(p.x-c.x,c.z-p.z)
     c.speed=len>1&&!c.down&&!c.hurt?4.85:0;c.phase=w.t*11
     let q=area.resolve(c.x+sin(c.yaw)*c.speed*dt,c.z-cos(c.yaw)*c.speed*dt,.35)
     c.x=q.x;c.z=q.z
   }
   w.grabTime=clamp((w.grabTime||0)+dt*(closest<1.3&&abs(w.v)<3?1:-2),0,3)
   if(w.grabTime>2.1){if(w.car)park();w.arrest=.01;effect('arrest');return}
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
       }else w.cops.push({x:heli.x+i*1.94,z:heli.z,index:5+i,kind:'police'})
     }
     effect('door');toast('Bajaron dos agentes  ·  E para pilotar',2.5)
   }
 }
}
function updateJump(dt){
 if(w.bus)return
 if(!outside()||flight||driveBoat||trip)return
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
 if(w.bus)return
 if(flight){
    if(flight.h>10&&flight.kind==='jet')award('fly')
    if(flight.kind==='jet'&&dist(point(),haloPoint)<21&&abs(flight.h-haloPoint.y)<24)land(true)
 }else if(zone==='C'){
    for(let o of city.landmarks)if(o.park&&dist(point(),o)<7)award(o.id)
    if(dist(point(),city.exit)<4&&delay===0)cross()
    else if(dist(point(),{x:739,z:3550})<8&&w.car&&!flight)award('bridge')
    else if(dist(point(),redPoint())<(autoOn?1.2:8)){
      if(autoOn&&w.car&&(alt?.id||d.active)==='reducto')moveTo(point(),w.yaw,0)
      award('reducto')
    }
 }else if(island()&&!w.inside){
   if(w.x< -106&&abs(nearS(w.s-80))<5.8&&delay===0)cross()
   else if(w.x>24){
    w.zone='Playa · '+w.zone;award('beach')
    if(w.x>42&&abs(nearS(w.s-36))<17&&!w.sawYacht){w.sawYacht=true;toast('Yate amarrado · Embarcá en Punta del Este',4)}
   }else if(w.x< -60)w.zone='Puente al Centro'
 }
}
function step(dt,u){
 if(w.boarding){
   const b=w.boarding
   w.dt=dt;w.grabTime=0;b.t+=dt
   if(b.t>=b.length){finishBoard();refresh()}
   return w
 }
 w.entryGrace=max(0,(w.entryGrace||0)-dt)
 gangStep(dt)
 if(w.ended)return w
 if(autoOn&&(abs(u.turn)+abs(u.pedal)>.15||u.hand))stop()
 if(!motorGuide())return stepWorld(dt,u)
 // Speed-up accelerates surrounding traffic by the same factor. Limit
 // relative motion per traffic tick, even after a dropped video frame.
 const elapsed=dt*pace,n=max(1,Math.ceil(elapsed/.029))
 for(let i=0;i<n;i++){
   stepWorld(elapsed/n,u)
   if(!motorGuide()||w.ended||w.arrest||w.boarding)break
 }
 w.dt=dt
 return w
}
function stepWorld(dt,u){
 if(w.arrest&&!island()){w.t+=dt;w.arrest+=dt;if(w.arrest>2.45)w.ended='arrest';report();return w}
 const origin=point(),before=zone
 w.autoDrive=motorGuide()
 const busYaw=w.yaw,busCar=w.car
 const controlled=w.autoDrive||w.car&&!flight&&!driveBoat?{x:w.x,z:-w.s,yaw:w.yaw,width:2,length:4.7,speed:pilot?.speed||abs(w.v)}:null
 service()?.update(w.x,-w.s,dt,w.t,w.wanted,!w.car&&!trip&&!w.bus,island()?w.traffic:null,controlled)
 delay=max(0,delay-dt);devastated=max(0,devastated-dt);coolNotice-=dt;touchdown-=dt
 if(autoOn&&(abs(u.turn)+abs(u.pedal)>.15||u.hand))stop()
 if(!w.wanted&&heli&&!heli.deployed)heli=null
 if(island()){
  const steering=autoOn||w.bus||w.helping?{turn:0,pedal:0,run:false,hand:false}:u
  const pre=point(),h=w.yaw
  if(autoOn&&w.car&&!w.autoDrive)m.place(w.x,w.s,0,w.yaw)
  game.advance(dt,steering)
  if(autoOn&&!w.arrest&&!w.ended&&!w.kissTime){
    if(!w.inside&&!w.autoDrive)moveTo(pre,h)
    guided(dt)
    if(island()){game.sync();if(trip&&pilot)w.v=pilot.speed;game.context()}
  }
 }else{
  w.t+=dt;w.dt=dt;w.ttl=max(0,w.ttl-dt);w.shake*=Math.exp(-dt*4);w.flash=max(0,w.flash-dt*2)
  w.player.cool=max(0,(w.player.cool||0)-dt);w.player.hurt=max(0,(w.player.hurt||0)-dt*2.5);w.player.punch=max(0,w.player.punch-dt*2.4);w.player.speed=0
  if(room?.cinematic())stop()
  else if(autoOn)guided(dt)
  else if(!w.bus&&!w.helping)manual(dt,u)
  if(!island()){
   for(const n of area.npcs){
    if(n.recruited)continue
    n.hurt=max(0,(n.hurt||0)-dt*2.3);n.down=max(0,(n.down||0)-dt*.19)
    if(room||n.waitingHelp||zone==='D'||n.down||dist(n,point())>60)continue
    let r=sin(w.t*.53+n.index),x=n.homeX+r*1.14,z=n.homeZ+r*1.32,p=area.resolve(x,z,.28)
    if(abs(n.x-p.x)+abs(n.z-p.z)>.0001)n.yaw=atan2(p.x-n.x,n.z-p.z)
    n.speed=.9*abs(cos(w.t*.53+n.index));n.phase=w.t*4+n.index;n.x=p.x;n.z=p.z
   }
   if(room?.zoneName)w.zone=room.zoneName(w.x,-w.s)
   if(zone==='C')w.zone=flight?(flight.kind==='jet'?'Jet privado':'Helicóptero'):city.zone(w.x,-w.s)
   if(zone==='P'||zone==='D')w.zone=driveBoat?'Yate · Puerto':zone==='D'?'Cubierta':coast.zone(w.x,-w.s)
  }
 }
 if(w.bus)busRide.follow(dt)
 else if(!w.autoDrive&&before===zone&&outside()&&!driveBoat&&!flight&&!jump&&!trip)busRide.clip(origin,busYaw,busCar,autoOn)
 if(!w.autoDrive&&!autoOn&&before===zone&&w.car&&!driveBoat&&!flight&&!jump&&abs(w.v)>1.4){
   const v=driveContact(origin,point(),true);if(v){moveTo(origin,w.yaw,w.v);impact(v,false)}
 }
 if(w.arrest||w.ended){stop();report();return w}
 boatCourse(dt);terminal();patrol(dt);updateJump(dt);ayudas.step(dt);check();report();refresh()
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
    g.fillStyle='#b3918a5c';if(room?.drawMap)room.drawMap(g);else if(room)g.fillRect(-7,-9,14,18);else g.fillRect(-3,1,6,9)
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
 if(outside()&&zone!=='D'){
   const k=island()?(w.car?1.97:3.08):scale
   g.save();g.translate(144,island()?167:159);g.rotate(-heading)
   for(const a of gang)if(a.hp){g.fillStyle='#ff495f';g.beginPath();g.arc((a.x-p.x)*k,dz(p,a)*k,4,0,PI*2);g.fill()}
   for(const v of service()?.vehicles()||[]){
    const x=(v.x-p.x)*k,z=dz(p,v)*k
    g.save();g.translate(x,z);g.rotate(v.yaw);g.fillStyle=v.kind==='taxi'?'#ffd13b':'#73f8fb';g.strokeStyle='#13272d';g.lineWidth=2
    const h=v.kind==='taxi'?12:22;g.fillRect(-5,-h*.5,10,h);g.strokeRect(-5,-h*.5,10,h);g.restore()
   }
   const fr=sunsetPair.get()
   if(fr&&fr.zona===zone){
     const a=(fr.x-p.x)*k,b=dz(p,fr)*k,f=min(1,117/max(1,hypot(a,b)))
     g.fillStyle='#80ffca';g.beginPath();g.arc(f*a,f*b,7,0,PI*2);g.fill();g.strokeStyle='#264944';g.stroke()
   }
   if(zone==='C')for(let o of city.landmarks){const x=(o.x-p.x)*k,z=(o.z-p.z)*k;g.fillStyle='#ffe496';g.fillRect(x-5,z-5,10,10)}
   g.restore()
   if(zone==='C'){
     g.save();g.translate(144+118*sin(-heading),144-118*cos(heading));g.fillStyle='#fff';g.font='bold 24px Sans';g.textAlign='center';g.fillText('N',0,7);g.restore()
   }
 }
 if(aim){
  const v=island()?(w.inside?12.7:w.car?1.97:3.08):scale
  let a=atan2(aim.x-p.x,-dz(p,aim))-(w.inside?0:heading)
  let l=min(dist(p,aim)*v,107),x=144+l*sin(a),y=(island()?(w.inside?216:167):159)-l*cos(a)
  g.save();g.translate(x,y);g.rotate(.7854);g.lineWidth=4;g.fillStyle='#ffbe54';g.strokeStyle='#331e39';g.fillRect(-9,-9,18,18);g.strokeRect(-9,-9,18,18);g.restore()
 }
}
function followers(s){
 if(w.bus)return
 if(w.boarding){drawBoard(s,w.boarding);return}
 if(trip)return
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
  trail=[];for(let i=0;i<156;i++)trail.push({x:p.x-sin(w.yaw)*i*.11,z:p.z+cos(w.yaw)*i*.11,yaw:w.yaw})
 }else{
   let a=trail[0],l=dist(a,p),n=Math.floor(l/.11)
   for(let i=1;i<=n;i++)trail.unshift({x:a.x+(p.x-a.x)*i/n,z:a.z+dz(a,p)*i/n,yaw:w.yaw})
   if(trail.length>156)trail.length=156
 }
 function placeFriend(a,i){
   const t=trail[11*i]||p;let q=t
   if(room||zone==='C'||zone==='P')q=area.resolve(t.x,t.z,.26)
   if(w.inside)q={x:clamp(t.x,-4.65,4.65),z:clamp(t.z,-10,-.15)}
   a.userData.foot={...q};actorPose(s,a,{...q,yaw:t.yaw||0,y:room?.height?.(q.x,q.z)||0,phase:w.player.phase-i*.72,speed:w.player.speed})
 }
 if(blonde()&&!room?.handlesPartner?.()&&!(room?.kind==='yacht'&&cruising)){girl.children[1].visible=true;placeFriend(girl,1);room?.onPartner?.(girl)}
 if(done('perro'))placeFriend(ayudas.dog,blonde()?2:1)
 if(outside())inviteQueue.filter(n=>n.party===nextParty()).forEach((n,i)=>placeFriend(guests[i],i+(done('perro')?3:2)))
}
function sceneDetails(s){
 const p=point()
 for(let o of art)o.obj.visible=outside()&&o.A===area&&dist(p,o.p)<142
 if(!w.bus&&!w.helping&&!w.boarding&&!room?.cinematic()&&!flight&&aim&&zone!=='D'&&dist(p,aim)<160){
   local(s,marker,aim,2.65+.16*sin(w.t*3.9),w.t*1.8)
 }
 if(heli&&outside()){
    local(s,heliModel,heli,heli.h);heliModel.userData.update(w.dt)
 }
 if(trip)local(s,trip.obj,p,.035,w.yaw)
 displayJuan();socialDraw(s);gangDraw(s);ayudas.draw();followers(s);friendDraw(s);mini()
 busRide.frame({s,T,camera,actor,avatar,girl,blonde:blonde(),pose})

}
function islandView(){
 const t=w.inside?indoor:scene
 if(!w.inside)shore.draw(w)
 liftCell()
 sceneDetails(t)
}
function followCamera(p,y,rot){
 const v=!!(w.car||trip||w.bus),cruise=driveBoat||zone==='D'
 const des=rot+(w.car?w.yaw:0)+w.view
 smDir+=wrap(des-smDir)*(1-Math.exp(-w.dt*8))
 let l=flight?30:driveBoat?34:v?(w.mode===1?13:8.2):w.mode===1?2.7:w.mode===2?7.7:5.1
 let h=flight?10:driveBoat?14:v?3.38:w.mode===2?4.7:2.39,lead=flight?28:driveBoat?7:v?4:1.1
 if(w.bus){l=13.8;h=7.9;lead=4.5}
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
     feria.draw(q,w.t);ring.visible=flight?.kind==='jet'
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
   }else if(!trip&&!w.bus&&!isDeck&&!driveBoat)actorPose(s,avatar,{...w.player,...p,yaw:w.yaw,y})
   if(isDeck){
     deckModel.updateMatrixWorld()
     const u=deckModel.localToWorld(new T.Vector3(p.x,2.15,p.z))
     followCamera(u,u.y,boat.yaw)
   }else followCamera(p,y,0)
 }
 sceneDetails(s);renderer.render(s,camera)
 if(flight||driveBoat)$('condition').textContent=flight?round(flight.h)+' m de altura':'Navegación'
}
return {reset,step,draw,islandView,hit,use,panel,auto,close,silence}
}
