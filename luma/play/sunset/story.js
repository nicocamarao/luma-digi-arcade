/* Sunset Drive — career, destination guidance and additional playable districts.
   The island's road uses (x,s). All career targets use local metres (x,z=-s). */
function makeStory(G){
'use strict'
const {T,scene,indoor,skyMap,noiseMap,renderer,camera,createCar,createActor,streetH,nearS,place,atmo,hemi,sun,lightDir,contact,draw3,m,clearKeys,effect,body,mapCtx}=G
const {abs,hypot,round,min,max,cos,sin,atan2,PI}=Math, clamp=(x,l,h)=>max(l,min(h,x)),wrap=y=>atan2(sin(y),cos(y)), $=id=>document.getElementById(id),fmt=v=>'$'+v.toLocaleString('es-UY')
const quests=[
 ['kiss','Un beso en la rambla','Acercate a la chica de rojo a pie, sin estrellas policiales. Esperá junto a ella.',1000],
 ['shoplift','De a dos','En Costa Sur o en cualquier súper, tomá dos productos con E y salí sin pagar.',1500],
 ['escape','Fuera del radar','Perdé a la Policía de Montevideo alejándote o pintá el auto en un garaje.',1800],
 ['fruit','Fruta de estación','Usá E junto a un puesto de fruta para llevarte una pieza.',950],
 ['punch','Puños arriba','A pie, acercate a alguien y usá F o el botón Golpe.',1200],
 ['confeti','Bomba de confeti en el Palacio','Entrá al Palacio Legislativo. Con E colocá la bomba de confeti y mirá la lluvia de papelitos de carnaval.',1700],
 ['paint','Cambio de color','Entrá con un auto al garaje y elegí otra pintura. También se repara el auto.',1600],
 ['wreck','Chatarra','Destrozá un auto con choques o llevalo a la prensa del garaje.',1900],
 ['heli','Desde el cielo','Acumulá seis infracciones sin perder a la Policía. Esperá el aterrizaje y subí con E.',3600],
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
 ['compra','La compra del día','Entrá a un súper, tomá un producto con E y pagá en caja. Q te indica el camino.',0],
 ['canasta','Una canasta para el barrio','En la caja del súper elegí Pagar y donar al comedor para compartir tus compras.',0],
 ['bus','¡Pará, por favor!','Parate delante de un ómnibus para que frene. Usá E para subir y volver a bajar.',800],
 ['feriaTiro','Puntería en la plaza','Derribá cinco blancos en el Parque Luna de la Plaza Primero de Mayo o en la de los Treinta y Tres.',1200],
 ['feriaFuerza','El martillo de la suerte','Tocá la campana del juego de fuerza del Parque Luna.',950],
 ['defensa','Tres contra uno','Cada tres minutos te buscan tres matones. Derrotalos con F o el botón de golpe. Defenderte no suma maldad.',1200],
 ['salvo','Palacio Salvo · El mirador','Subí con E al mirador del Salvo para ver la Plaza Independencia y 18 de Julio.',1800],
 ['misiones','Penal en Plaza de las Misiones','En la cancha de Goes, usá E para jugar y pateá cuando la flecha apunte al arco.',1200],
 ['pecera','Jardín 213 · La hora de los peces','Buscá el tarrito en el aula lateral. Usá Q para volver a la pecera y E para alimentar a los peces.',1200],
 ['sillas','Jardín 213 · Sillas del techo','En el salón del vitral, bajá con E las tres sillas de colores para la clase. Q te guía a cada una.',1050],
 ['vitral','Jardín 213 · Los colores del vitral','Recogé las tres teselas de la galería con E. Seguí Q hasta el salón y restaurá el vitral.',1300],
 ['juegosPlaza','Recreo en la plaza','Jugá en la hamaca, el tobogán y el subibaja. Q te lleva al siguiente juego que te falta.',900],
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
 if(id==='safe')denuncia('Vecino')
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
 calle13.reset();cuadra13.reset();mercados10.reset()
 movilidad.reset();murales.reset()
 riders.clear()
 mar9.clear()
 sitios8.close()
 body.classList.remove('enJardin')
 portalStart={x:g.w.x,z:-g.w.s,yaw:g.w.yaw};portalHide()
 if(w?.bus)w.bus.rider=false
 if(w?.boarding)finishBoard()
 resetGang(true);moneda8.reset(true);carnaval8.reset();clearFavor();feria.cancel()
 if(trip)drop();silence();speechEnd=announce=0;arrestLine=false;phone=null;$('sdTalk').hidden=true;cell.visible=juan.visible=hello.visible=false;R.transit?.hide();city?.transit?.hide()
 game=g;w=g.w;$('sdFlyCar').hidden=true
 if(!w.race)w.traffic.filter(c=>c.parked&&!c.own).forEach((c,i)=>{if(i%11===4)c.wings=true})
 w.laneGuard=islandTraffic;w.startStunt=matrixCrash;clearMatrix();stop();driveBoat=cruising=menuOpen=false;seaPhase=0;zoneStamp='';nearDoors=[];zone='R';area=R;room=back=boat=heli=flight=item=aim=alt=null
 inviteQueue=[];trail=[];jump=touchdown=upper=delay=combo=prevWanted=airTimer=alarm=coolNotice=devastated=smDir=0;queued=[];lastSave=''
 body.classList.remove('shot');$('sdSheet').hidden=true;$('sdNav').hidden=w.race
 for(const a of [city,coast])if(a){a.npcs.forEach(n=>{n.recruited=false;n.down=n.hurt=0});a.cars=a.origCars.map(v=>({...v}))}
 for(const x of Object.values(venues))x.scene?.remove(avatar)
 for(const a of [marker,...extras,heliModel,jetModel,deckModel])a.removeFromParent()
 for(const entry of Object.values(venues))entry.dispose?.()
 venues={}
 $('sdTaxi').hidden=true; $('map').title=w.race?'Contrarreloj':'Mapa de Montevideo'
 $('sdFault').hidden=true;if(w.race)ayudas.reset();$('sdEthics').hidden=true
 if(w.race){items13.reset();for(let o of art)o.obj.visible=false;arch.visible=false;return}
 arch.visible=true;shore.reset(g)
 let old={};try{old=JSON.parse(localStorage.getItem(SAVE))||{}}catch{}
 d={cash:0,bags:0,active:'kiss',done:{},taken:{},party:0,yacht:0,guests:[],paint:null,...old}
 barrioInit();ayudas.reset();plazas8.reset();applyLook()
 if(!Q[d.active]||done(d.active))d.active=quests.find(q=>!done(q[0]))?.[0]||'yacht'
 w.cash=d.cash;w.lastBags=w.bags=d.bags;inviteQueue=d.guests;items13.reset()
 for(const n of inviteQueue)if(n.zone==='R'){let npc=w.npcs.find(p=>p.kind==='ped'&&p.index===n.i);if(npc)npc.recruited=true}
 w.featured.color=d.paint??w.paint
 if(coast)boat={...coast.boat}
 check();refresh()
}
function open(title,cap='SUNSET DRIVE'){
 if(G.menuState()!=='drive'&&!menuOpen)return false
 portalHide()
 if(!menuOpen)G.setPause(true)
 $('sdEthics').hidden=true
 menuOpen=true;$('sdTitle').textContent=title;$('sdCap').textContent=cap;$('sdSheet').hidden=false
 $('sdTabs').replaceChildren();$('sdList').replaceChildren();$('sdCredits').textContent='';$('sdScroll').scrollTop=0
 return true
}
function close(){if(!menuOpen)return;portalHide();feria.cancel();menuOpen=false;$('sdSheet').hidden=true;G.setPause(false)}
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
 if(sitios8.active())return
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
  const all=[...new Map([...C.landmarks,...C.districts,...C.spots,...C.garages,...C.doors.filter(x=>x.name&&(x.shop||x.numbers))].map(o=>[o.market?o.name+'@'+o.x+'/'+o.z:o.name,o])).values()]
  const input=document.createElement('input');input.type='search';input.placeholder='Lugar, calle y número o garaje';input.style.cssText='background:#fff1;border:1px solid #fff3;border-radius:9px;padding:14px;color:white;font:16px Sans;user-select:text'
  $('sdList').prepend(input)
  const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/garage/g,'garaje').replace(/[.,·|/]+/g,' ').replace(/\s+/g,' ').trim()
  const indexed=all.map(p=>[p,norm([p.name,p.street,p.numbers,p.parking?'estacionamiento':'',p.market?'supermercado':''].join(' '))])
  function showPlaces(){
   const s=norm(input.value)
   while($('sdList').children.length>targets.length+localPlaces.length+1)$('sdList').lastChild.remove()
   Array.from($('sdList').children).slice(1).forEach(b=>b.style.display=s?'none':'')
   const words=s.split(' ')
   const list=indexed.filter(([p,t])=>words.every(q=>t.includes(q))).sort((a,b)=>Number(b[1].includes(s))-Number(a[1].includes(s))).slice(0,80).map(([p])=>p)
   for(const x of list)go(cityGoals.has(x.id)?x.id:'place',x.name,x.street||'Montevideo',x)
   if(!list.length){const t=document.createElement('p');t.innerText='No hay coincidencias';$('sdList').append(t)}
  }
  input.oninput=showPlaces;showPlaces()
 }
 $('sdCredits').innerHTML='Con I abrís tus ítems y con T usás turbo en auto. En la caja del súper comprás vehículos, bananas y más cargas. En la rambla, acercate a la lata del músico. N cambia el tema de radio y B pide un boletín.<br>Elegí una misión para ir con Q. Podés repetir las actividades del barrio. La primera vez y cinco repeticiones suman puntos. Después podés seguir jugando. El avance se guarda en este navegador.<br>Acercate a una pared sin puertas en Montevideo y tocá Graffiti o pulsá G. La Policía sale a la segunda falta y el helicóptero a la sexta.<br>Las parcelas, el arbolado y las puertas disponibles provienen del mapa de Kiri. Los interiores y las ubicaciones exactas de los accesos a garajes son recreaciones. Las fachadas, las alturas en metros y la extensión hacia el Salvo son recreaciones. Fuentes de Kiri · Intendencia de Montevideo, Catastro, INE y <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© colaboradores de OpenStreetMap (ODbL 1.0)</a>.'
}
$('sdFast').onclick=()=>{pace=pace===1?5:1;refresh()}
$('map').onclick=()=>{if(w&&!w.race)panel(2)}
$('map').title='Abrir mapa de Montevideo'
$('sdOpen').onclick=()=>panel()
$('sdClose').onclick=close
$('sdSheet').onclick=e=>{if(e.target===$('sdSheet'))close()}
$('sdGo').onclick=$('sdRoute').onclick=auto
function auto(){
 if(w.knock13)return
 if(riders.busy()&&!riders.canGuide())return toast('Esperá tu turno o salí del viaje para activar la ruta')
 if(w.swimming)return mar9.board()
 if(w.airMove||w.salto13){toast('Aterrizá para activar la ruta',1.1);return}
 if(w.airGrace)clearMatrix()
 if(sitios8.active())return sitios8.close()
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
  let seller=actor('clerk');pose(seller,{x:0,z:-1,yaw:PI});g.add(seller);g.userData.vendedor=seller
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
   const obj=shopModel(k);if(obj.userData.vendedor)p.vendedor=obj.userData.vendedor;local(A.scene,obj,p,A===R?0:.02,k==='fruit'?(A===R?PI/2:(p.yaw||0)+PI/2):p.yaw||0);art.push({obj,p,A})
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
 a.cars=(a.cars||[]).map((p,i)=>({...p,id:2000+i,wings:i%8===2,color:[0xdc6430,0x316298,0xe5d4b2,0x922e28,0x243238,0xedcb41][i%6],damage:0}))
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
   if(p.t!==-1||p.market||p.id||p.vivienda||p.parking||!p.wall)continue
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

const rooms=new Set(['jardin','danza','salon','palacio','anexo','mam','derecho','camila','dejavu'])
const cityGoals=new Set(['misiones','salvo','juan','plaza','pioneras','treintaytres','danza','modular','britanico','espanol','escaramuza',...rooms])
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
let speechEnd=0,announce=0,phone=null,trip=null,arrestLine=false
const cell=new T.Group()
block(cell,0,0,0,.119,.225,.025,0x25232a)
block(cell,0,0,.015,.108,.206,.006,0x6fffe3,true)
block(cell,0,.025,-.016,.099,.088,.008,0x60c6dd,true)
block(cell,0,-.064,-.016,.063,.063,.01,0xffce89,true,sphere)
const juan=createActor('ped',16,true,{glasses:true,bald:true})
juan.scale.setScalar(.96)
const hello=new T.Group()
sign(hello,'JUAN   /   E',0,0,0,1.53,.38,'#12483e','#ffedb9')
function silence(){G.mezcla.silence()}
function say(who,words,radio=false,bonus=''){
 speechEnd=w.t+(radio?3.6:2.65)
 G.mezcla.say(who,words,radio,bonus,G.radio)
}
function proximaMision(){
 if(!d||!w||w.race||w.ended)return null
 const id=Q[d.active]&&!done(d.active)?d.active:quests.find(q=>!done(q[0]))?.[0]
 return id?{id,title:labelFor(id),busy:!!(w.arrest||w.wanted||w.fight||w.boarding||w.airMove||w.helping||menuOpen)}:null
}
function denuncia(who='Peatón'){
 say(who,'¡Ey, ladrón! ¡Me robó!')
}
function report(){
 if(island()&&!w.inside&&!w.wanted&&!w.bus&&!w.car&&!trip&&!w.arrest&&!w.fight){
   if(w.romanceDelay>0)w.greeted=false
   else if(!w.greeted&&w.x>-15.5&&w.x< -8.3&&dist(point(),XZ(w.woman))<4.7){
     w.greeted=true;say('Chica de la rambla','¡Hola!')
   }
 }
 if((w.lastBags??w.bags)<w.bags)denuncia('Vendedor')
 w.lastBags=w.bags
 if(w.arrest&&!arrestLine){arrestLine=true;say('Policía de Montevideo','Usted está arrestado.',true);return}
 if(!w.wanted)announce=0
 else if(!w.arrest&&w.t>=announce&&w.t>speechEnd+.25&&!G.mezcla.voiceBusy()&&!room&&zone!=='D'&&!flight){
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
 if(o.id==='salvo'||o.id==='misiones'){if(keep)stop();else sitios8.play(o.id);return}
 if(o.id==='juan'){
   if(keep){stop();meetJuan();return}
   choose('Enrique Martínez 1708',[{label:'Hablar con Juan',action:meetJuan},{label:'Entrar a la casa',hint:'Recorrer las viviendas',action:()=>visit('home',o)}])
   return
 }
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
const movilidad=crearMovilidad({G,actorPose,local,denuncia,T,actor,avatar,pose,point,moveTo,offer,crime,stop,toast,effect,service,state:()=>({w,zone,area,autoOn,room,trip,flight,blocked:riders.busy()||sitios8.active()||w?.knock13})})
const murales=crearMurales({T,point,open,close,crime,stop,toast,effect,state:()=>({w,zone,city,menuOpen,autoOn,room,trip,flight,blocked:riders.busy()||sitios8.active()})})
const partner=actor('player'),friendTag=new T.Group()
let friendCar,friendStyle=-1,friendPos=null
sign(friendTag,'AMIGO',0,0,0,1.16,.32,'#11233d','#80f7de')
function roomId(){return w.inside?'S':zone}
// The inviter keeps one physics simulation. The two players trade the controls,
// never their inventory, police record, progress, or local vehicle ownership.
const riders=(()=>{
 const box=$('sdDuo'),title=$('sdTurn'),btn=$('sdShare'),bar=$('sdTime')
 const flyBtn=$('sdCoFly')
 flyBtn.onclick=()=>toggleWings()
 const idle={turn:0,pedal:0,hand:false,run:false,view:0}
 let link=null,controls=idle,prev=null,shadow=null,twin=null,models=null,banned='',lastText='',lastButton=''
 const busy=()=>!!link, active=()=>link?.role==='follow'||link?.role==='lead'
 const lead=()=>link?.role==='lead', myTurn=()=>active()&&(lead()===(link.elapsed%40<20))
 function ready(){return outside()&&!w.inside&&!w.race&&!w.ended&&!w.arrest&&!w.bus&&!w.inRide&&!trip&&(!flight&&!w.flying||link?.car&&flight?.kind==='wing')&&!w.swimming&&!driveBoat&&!w.helping&&!w.kissTime}
 function seat(){return !link&&ready()&&!!w.car&&!w.boarding&&!w.airMove&&!w.jumpH&&abs(w.v)<3.8}
 function near(loc){
   return !link&&loc&&loc.zona===zone&&ready()&&!w.cycleKind&&!w.car&&!w.wanted&&!w.boarding&&!loc.bus&&
    (loc.seat||loc.kind==='foot'&&(!loc.duo||loc.duo.role==='offer'&&loc.duo.key!==banned))&&dist(point(),loc)<(loc.seat?5.6:3.6)
 }
 function make(role,key,car){return {role,key,car,elapsed:0,delay:0,seen:false,pause:false}}
 function ask(loc){
   if(!near(loc))return false
   stop();clearKeys()
   if(loc.seat)link=make('enter',sunsetPair.newRide(),true)
   else if(loc.duo?.role==='offer')link=make('follow',loc.duo.key,false)
   else link=make('offer',sunsetPair.newRide(),false)
   controls=idle;update(loc);return true
 }
 function traffic(){
   const p=point(),a=[]
   function add(v,k,q){
     const r=dist(p,q)
     if(r<94&&Number.isInteger(v.id))a.push({r,v:[k,v.id,round(q.x*100)/100,round(q.z*100)/100,round(v.yaw*1000)/1000,round((v.speed||v.vel||0)*10)/10]})
   }
   if(island())for(let v of w.traffic)add(v,0,XZ(v))
   for(let v of service()?.vehicles()||[])add(v,v.line?2:1,v)
   return a.sort((a,b)=>a.r-b.r).slice(0,16).map(a=>a.v)
 }
 function send(){
   if(!link)return null
   const {role,key,car,elapsed}=link,pause=G.menuState()!=='drive'||!!w.boarding||!!document.hidden
   const base={role,key,car,elapsed,pause,fly:link.fly||0}
   if(lead())return {...base,steer:w.steer,brake:w.brake,damage:w.car?.damage,carId:w.car?.id,wings:!!w.car?.wings,
     pitch:w.pitch,roll:w.roll,spin:w.spin,road:traffic()}
   return role==='follow'?{...base,...(myTurn()&&!pause?controls:idle)}:base
 }
 function status(text,action,live=false){
   box.hidden=false;btn.hidden=false;box.dataset.live=live?'1':'0'
   if(text!==lastText){title.textContent=text;lastText=text}
   if(action!==lastButton){btn.textContent=action;lastButton=action}
   bar.hidden=!live
   if(live)bar.style.transform='scaleX('+(1-link.elapsed%20/20)+')'
 }
 function label(){return flight?myTurn()?'Aterrizar':'En vuelo':!active()?'Cancelar':link.car?'Bajar del auto':'Separarse'}
 function wingRequest(){
   if(!active()||!myTurn()||link.pause){toast('Le toca a tu amigo');return false}
   if(lead())return true
   link.fly=(abs(link.fly||0)+1)*(flight?-1:1)
   return false
 }
 function update(loc){
   flyBtn.hidden=!(myTurn()&&link.car&&w.car?.wings&&!w.airMove&&!w.jumpH&&!w.boarding)
   if(!flyBtn.hidden)flyBtn.textContent=flight?'Aterrizar':'Volar'
   if(active()){
     const mine=myTurn(),remaining=Math.ceil(20-link.elapsed%20)
     const who=flight?mine?'Pilotás vos':'Pilota tu amigo':link.car?mine?'Manejás vos':'Maneja tu amigo':mine?'Llevás a tu amigo':'Te lleva tu amigo'
     status((link.pause?'En pausa':who)+'  ·  '+remaining+' s',flight?'En vuelo':link.car?'Bajar':'Separarse',true)
     btn.hidden=!!flight
   }else if(link)status(link.car?'Subiendo al auto…':'Esperando a tu amigo…','Cancelar')
   else if(near(loc))loc.seat?status('Auto de tu amigo','Subir juntos'):loc.duo?status('¿Te lleva a caballito?','Aceptar'):status('Tu amigo','Llevar a caballito')
   else box.hidden=true
 }
 function clear(){
   if(w)w.sharedCar=false
   if(models)for(const o of models)o.removeFromParent()
   if(shadow&&w?.car===shadow){w.car=null;w.featured=prev}
   if(twin&&!twin.list.includes(twin.f))twin.list.push(twin.f)
   link=prev=shadow=twin=null;controls=idle;box.hidden=true
 }
 function leave(message='Fin del paseo'){
   if(!link)return
   const guest=link.role==='follow',riding=!!shadow,joined=link.seen
   if(guest&&riding&&flight?.kind==='wing')land()
   banned=link.key;clear()
   if(joined&&guest){
     const p=point(),off=riding?2.24:1.24
     p.x+=off*cos(w.yaw);p.z+=off*sin(w.yaw)
     const pt=area.resolve?area.resolve(p.x,p.z,.4):{x:clamp(p.x,-111,50),z:p.z}
     w.v=w.lift=w.jumpH=w.roll=w.pitch=w.spin=w.player.speed=0
     w.view=w.yaw;w.steer=0;w.brake=false
     moveTo(pt,w.yaw)
     if(island()){game.sync();game.context()}
     if(riding)effect('door')
   }
   if(!w.ended)toast(message,1.7)
 }
 function act(){
   if(!link)return false
   if(active()&&flight?.kind==='wing'){toggleWings();return true}
   if(active()&&link.car&&(abs(w.v)>4||w.airMove||w.jumpH>.1||w.lift>.1)){toast('Frenen antes de bajar');return true}
   const parkHere=lead()&&link.car
   leave()
   if(parkHere&&w.car)park()
   refresh();return true
 }
 btn.onclick=()=>{if(G.menuState()==='drive'&&!menuOpen&&!w.boarding){if(!act())ask(sunsetPair.get());refresh()}}
 function attach(loc,D){
   prev=w.featured
   const list=island()?w.traffic:area.cars
   const f=list.find(c=>c.id===D.carId&&dist(island()?XZ(c):c,loc)<4)
   if(f){twin={list,f};list.splice(list.indexOf(f),1)}
   shadow={id:D.carId,color:loc.color,damage:D.damage,yaw:loc.yaw,wings:D.wings,own:false,parked:false,vel:0,dx:0,ds:0,twist:0,cruise:0}
   w.car=w.featured=shadow;w.view=w.tilt=w.mode=0;w.impact=null
   effect('door')
 }
 // Send a filtered pose to the second renderer. Only one player simulates
 // collisions and traffic. Interpolation follows the shortest yaw and road arc.
 function mirror(dt,loc,D){
   if(!['R','C','P'].includes(loc.zona)||loc.zona==='P'&&zone!=='P'||zone==='P'&&loc.zona!=='P'||
       loc.zona==='C'&&(loc.x< -1500||loc.x>2550||loc.z< -1090||loc.z>3960)||loc.zona==='R'&&(loc.x< -125||loc.x>60)){
     leave('Terminó el recorrido');return w
   }
   if(loc.zona!==zone)sceneTo(loc.zona,loc)
   if(D.car&&!shadow)attach(loc,D)
   if(shadow){
     const air=loc.kind==='wing'&&D.wings
     flight=air?{kind:'wing',h:loc.height,origin:zone}:null
     w.flying=air;shadow.altitude=air?loc.height:0
   }
   const p=point(),catchup=dist(p,loc)>10?1:1-Math.exp(-dt*14)
   const yaw=w.yaw+wrap(loc.yaw-w.yaw)*catchup
   moveTo({x:p.x+(loc.x-p.x)*catchup,z:p.z+dz(p,loc)*catchup},yaw,shadow?loc.speed:0)
   w.t+=dt;w.dt=dt;w.ttl=max(0,w.ttl-dt);w.shake=0;w.flash=0
   if(shadow){
     shadow.color=loc.color;shadow.damage=D.damage;shadow.wings=D.wings
     w.color=loc.color;w.damage=D.damage;w.steer=D.steer;w.brake=D.brake
     w.lift=loc.height;w.roll=D.roll;w.spin=D.spin;w.pitch=D.pitch
   }else{w.player.speed=loc.speed;w.player.phase+=dt*loc.speed*3}
   w.jumpH=flight||shadow&&island()?0:loc.height
   if(island()){
     game.sync()
     const map=new Map(D.road.filter(a=>!a[0]).map(a=>[a[1],a]))
     for(let f of w.traffic){
       const a=map.get(f.id)
       if(!a){if(f.vel)f.s+=dt*f.vel;continue}
       const dif=nearS(-a[3]-f.s),k=abs(dif)>7||abs(a[2]-f.x)>3?1:catchup
       f.x+=(a[2]-f.x)*k;f.s+=dif*k;f.yaw+=wrap(a[4]-f.yaw)*k
     }
   }else if(zone==='C')w.zone=city.zone(w.x,-w.s)
   const t=service()
   t?.update(w.x,-w.s,dt,w.t,false,false,island()?w.traffic:null,{x:w.x,z:-w.s,yaw,width:2,length:4.7,speed:abs(w.v)})
   t?.mirrorTraffic(D.road,w.x,-w.s)
   refresh()
   return w
 }
 function step(dt,u){
   const loc=sunsetPair.get(),D=loc?.duo
   if(!link&&D?.role==='enter'&&D.key!==banned&&seat()&&zone===loc.zona&&dist(point(),loc)<8){
     stop();link=make('lead',D.key,true);w.sharedCar=true
   }
   if(!link){
     const result=soloStep(dt,u)
     if(loc||!box.hidden)update(loc)
     return result
   }
   const end=msg=>{leave(msg);return soloStep(dt,idle)}
   if(!loc||!ready()||sunsetPair.age()>3500)return end('Se interrumpió el paseo')
   w.romanceDelay=max(w.romanceDelay||0,1.75)
   link.delay+=dt
   if(link.role==='offer'&&D?.role==='offer'&&D.key<link.key){
     link=make('follow',D.key,false)
   }
   if(link.role==='offer'||link.role==='enter'){
     if(loc.zona!==zone||dist(point(),loc)>8||link.delay>10)return end('Volvé a acercarte a tu amigo')
     if(D?.key===link.key&&D.role===(link.car?'lead':'follow')){
       link.role=link.car?'follow':'lead';link.delay=0
     }else{update(loc);return soloStep(dt,idle)}
   }
   if(!D||D.key!==link.key||D.role!==(lead()?'follow':'lead')){
     if(link.seen||link.delay>4)return end('Tu amigo terminó el paseo')
     update(loc);return soloStep(dt,idle)
   }
   if(!link.seen){effect('chime');link.seen=true}
   const hadTurn=myTurn()
   link.pause=D.pause||sunsetPair.age()>720
   if(lead()){
     if(link.car!==!!w.car)return end('Fin del paseo')
     if(!link.pause&&!w.boarding)link.elapsed+=dt
   }else{
     if(link.car!==D.car||D.car!==(loc.kind==='car'||loc.kind==='wing'))return end('Fin del paseo')
     link.elapsed=D.elapsed
   }
   w.sharedCar=!!link.car
   if(hadTurn!==myTurn()){
     if(autoOn)stop()
     effect('chime')
   }
   update(loc)
   if(!lead()){
     controls={turn:u.turn,pedal:u.pedal,hand:!!u.hand,run:!!u.run,view:wrap(w.view)}
     return mirror(dt,loc,D)
   }
   if(D.fly&&D.fly!==link.lastFly){
     link.lastFly=D.fly
     if(!myTurn()&&!link.pause&&w.car?.wings&&!!flight!==(D.fly>0))toggleWings(riders)
   }
   let command=u
   if(link.pause){if(autoOn)stop();command=idle}
   else if(!myTurn()){
     const a=D.view-w.view
     command=link.car?{turn:D.turn,pedal:D.pedal,hand:D.hand,run:false}:
       {turn:D.turn*cos(a)+D.pedal*sin(a),pedal:D.pedal*cos(a)-D.turn*sin(a),run:D.run,hand:false}
   }
   const result=soloStep(dt,command)
   if(link&&(!ready()||link.car!==!!w.car))leave('Fin del paseo')
   return result
 }
 function draw(s,loc){
   if(models)for(const o of models)o.visible=false
   if(!active()||!link.seen||!loc||loc.zona!==zone)return false
   if(!models)models=[actor('player'),actor('player')]
   const [mine,other]=models
   mine.children[0].geometry=avatar.children[0].geometry
   other.children[0].geometry=partner.children[0].geometry
   const [driver,passenger]=myTurn()?[mine,other]:[other,mine]
   const p=point(),yaw=w.yaw
   if(w.car){
     const car=island()?G.islandHero:extraCars[0]
     for(const o of models){
       o.scale.setScalar(.795)
       actorPose(car,o,{x:o===driver?-.365:.365,y:-.276,z:.07,yaw:0})
       o.children[1].visible=false
       const b=o.children[0].skeleton.bones
       for(let j of [5,11]){
         b[j].rotation.x=1.35;b[j+1].rotation.x=-.8
         b[j+3].rotation.x=o===driver?1.02:.28;b[j+4].rotation.x=.48
       }
     }
   }else{
     avatar.visible=G.islandWalker.visible=false
     driver.scale.setScalar(1);passenger.scale.setScalar(1);driver.children[1].visible=true;passenger.children[1].visible=false
     actorPose(s,driver,{...p,yaw,y:w.jumpH||0,phase:w.player.phase,speed:w.player.speed})
     const q={x:p.x-.338*sin(yaw),z:p.z+.338*cos(yaw)}
     actorPose(s,passenger,{...q,yaw,y:(w.jumpH||0)+.334+.019*sin(w.player.phase*2)})
     for(let j of [5,11]){
       const b=passenger.children[0].skeleton.bones
       b[j].rotation.x=1.32;b[j].rotation.z=j===5?-.395:.395;b[j+1].rotation.x=-1.45;b[j+2].rotation.x=.085
       b[j+3].rotation.x=.25;b[j+4].rotation.x=1.23
     }
     const base=driver.children[0].skeleton.bones
     base[1].rotation.x-=.14
     for(let j of [8,14]){base[j].rotation.x=-.22;base[j+1].rotation.x=1.89}
   }
   return true
 }
 return {wingRequest,near,seat,send,busy,ask,act,label,clear,step,draw,canGuide:()=>lead()&&myTurn(),info:()=>link}
})()

function syncMe(){
 if(!w||w.race||w.ended||!['drive','journal','pause'].includes(G.menuState()))return null
 const pos=point()
 return {...pos,duo:riders.send(),seat:riders.seat(),swim:['return','swim'].includes(w.swimming?.mode),wings:!!w.car?.wings,yaw:w.yaw,style:d.style||0,zona:roomId(),place:room?.key||'',speed:w.car?w.v:w.player.speed||0,punch:w.player.punch||0,
    height:w.swimming?.y??(flight?.h||w.car?.altitude||w.jumpH||w.lift||0),kind:flight?.kind||(driveBoat?'yacht':trip?'taxi':w.car?'car':'foot'),color:w.car?.color||0,bus:busRide.snapshot()}
}
function meetFriend(loc){
 close()
 if(riders.busy())return toast('Ya están juntos')
 if(loc.kind==='car'&&!loc.seat)return toast('Pedile que frene para poder subir')
 if(!outside()||w.wanted||w.inRide||w.car||w.bus||w.taxi||w.boarding||w.helping||w.arrest||flight)return toast('Buscá a tu amigo a pie y sin persecución')
 if(!['R','C','P'].includes(loc.zona)||loc.kind==='jet'||loc.kind==='wing'||loc.kind==='heli'||loc.kind==='yacht')return toast('Coordiná un encuentro en la calle')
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
 if(loc.seat&&riders.ask(loc)){refresh();return}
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
 if(riders.draw(s,loc)||!same||loc.bus){friendPos=null;return}
 if(zone==='D')s=deckModel
 if(!friendPos||dist(friendPos,loc)>19)friendPos={...loc}
 const p=friendPos,t=1-Math.exp(-max(.005,w.dt)*14)
 p.x+=(loc.x-p.x)*t;p.z+=dz(p,loc)*t;p.yaw+=wrap(loc.yaw-p.yaw)*t
 if(dist(point(),p)>205)return
 if(loc.kind==='car'||loc.kind==='wing'||loc.kind==='taxi'){
   if(!friendCar){friendCar=createCar(loc.color,false);contact(friendCar)}
   friendCar.userData.paint.color.setHex(loc.color)
   local(s,friendCar,p,.05+loc.height,p.yaw);show9(friendCar,!!loc.wings,false,loc.kind==='wing')
   for(let a of friendCar.userData.wheels)a.rotation.x-=loc.speed*(w.dt||0)/.345
 }else{
   partner.children[1].visible=true
   actorPose(s,partner,{...p,y:loc.height+(zone==='D'&&!loc.swim&&loc.height===0?2.15:room?.height?.(p.x,p.z)||0),phase:w.t*min(14,loc.speed*2.7),speed:loc.speed,punch:loc.punch})
 }
 if(loc.swim&&typeof mar9!=='undefined')mar9.stroke(partner,w.t*4)
 local(s,friendTag,p,2.43+loc.height+(zone==='D'&&!loc.swim&&loc.height===0?2.15:0));friendTag.quaternion.copy(camera.quaternion)
}


// El límite es independiente de la partida y se renueva por fecha civil en Uruguay.
const portalKey='sunset.drive.uy.portal',portalMax=5
const portalClock=new Intl.DateTimeFormat('es-UY',{timeZone:'America/Montevideo',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'})
let portalStart=null,portalTimer,portalPage=null,portalNext=0,portalCount='',portalBusy=false
function portalBalance(now=Date.now()){
 const values=Object.fromEntries(portalClock.formatToParts(now).map(o=>[o.type,o.value]))
 const day=values.year+'-'+values.month+'-'+values.day,time=values.hour+':'+values.minute
 try{
   const raw=localStorage.getItem(portalKey),prior=JSON.parse(raw||'null')
   const used=prior?.day===day&&Number.isInteger(prior.used)?clamp(prior.used,0,portalMax):0
   return {day,time,used,raw,left:portalMax-used}
 }catch{return {day,time,left:0,error:true}}
}
function portalLock(){
 if(room?.unpaid?.())return 'Pagá o devolvé tu compra antes de viajar'
 if(riders.busy())return 'Terminá el turno compartido antes de viajar'
 if(w?.swimming)return 'Volvé al yate para viajar' 
 if(!w||w.ended||w.race||w.arrest)return 'Teletransporte no disponible'
 if(w.inRide)return 'Terminá el paseo antes de viajar'
 if(w.wanted)return 'Perdé a la Policía de Montevideo para usar el teletransporte'
 if(flight)return 'Aterrizá para usar el teletransporte'
 if(w.helping||w.boarding||w.airMove||w.kissTime>0||room?.cinematic()||w.jumpH>.04||sitios8.active()||transferencia)return 'Terminá esta acción para viajar'
 return ''
}
function portalHide(){
 clearTimeout(portalTimer);portalPage=null
 $('sdSheet').classList.remove('portal');$('sdPortalInfo').hidden=true
}
function portalUpdate(balance){
 const btn=$('sdPortal'),lock=portalLock(),now=Date.now()
 if(balance||now>=portalNext||portalNext-now>60000){
    const q=balance||portalBalance(now)
    portalNext=now+60000-now%60000
    portalCount=q.error?'—':q.left+'/'+portalMax
    $('sdPortalCount').textContent=portalCount
    if(portalPage){
      $('sdCap').textContent='Montevideo · '+q.time+' · Uruguay'
      $('sdPortalLeft').textContent=q.error?'Sin acceso al contador':q.left+' de 5 disponibles'
      clearTimeout(portalTimer)
      portalTimer=setTimeout(()=>portalChanged(),portalNext-now+80)
    }
 }
 const label=lock||'Teletransporte · '+portalCount+' viajes disponibles'
 if(btn.title!==label){btn.title=label;btn.setAttribute('aria-label',label)}
 if(btn.disabled!==!!lock)btn.disabled=!!lock
}
function portalChanged(){
 if(!w||w.race)return
 const q=portalBalance()
 if(portalPage&&portalPage.empty!==(q.left===0))portalOpen(portalPage.tab)
 else portalUpdate(q)
}
window.addEventListener('storage',ev=>{if(!ev.key||ev.key===portalKey)portalChanged()})
window.addEventListener('focus',portalChanged)
$('sdPortal').onclick=()=>{if(!menuOpen&&!portalLock())portalOpen()}
function portalSites(C){
 const names={dejavu:'Déjà Vu',camila:'Camila Roti Café',plaza:'Plaza Primero de Mayo',juan:'Casa de Juan',treintaytres:'Plaza de los Treinta y Tres',pioneras:'Plaza Las Pioneras',mam:'Mercado Agrícola · MAM',anexo:'Anexo del Palacio Legislativo'}
 const main=['palacio','dejavu','camila','danza','jardin','plaza','mam','derecho','juan','treintaytres','pioneras','escaramuza','anexo','britanico','espanol','modular','salvo','misiones'].map(sight).filter(Boolean)
 main.push(...C.homes.filter(p=>p.id!=='juan'))
 main.push(...C.marketStops)
 if(C.antel)main.push({...C.antel,id:'antel',name:'Torre de Antel',street:'Aguada · Mirador del piso 26'})
 const places=main.map(o=>({...o,name:names[o.id]||o.name,description:o.street||C.zone(o.x,o.z),yaw:o.wall?atan2(o.wall.x-o.x,o.z-o.wall.z):0}))
 places.splice(3,0,{...portalStart,name:'Rambla de Pocitos',description:'Punto de partida',rambla:true,exact:true},
    {x:27,z:beachGap(0),yaw:PI/2,name:'Playa de Pocitos',description:'Pasarela de madera · Arena junto al mar',rambla:true})
 if(done('villa'))places.push({...villa,yaw:-PI/2,name:'Mi mansión',description:'Entrada de Villa Sol',rambla:true})
 return places
}
function portalNote(message){
 const note=document.createElement('p');note.className='sdNote';note.textContent=message;$('sdList').append(note)
}
function portalOpen(tab=0,selection=null,error=''){
 if(portalBusy||!open('Teletransporte'))return
 const q=portalBalance(),page=portalPage={tab,empty:q.left===0}
 $('sdSheet').classList.add('portal');$('sdPortalInfo').hidden=false;portalUpdate(q)
 if(page.empty||error){
   portalNote(error||(q.error?'Activá el almacenamiento local para guardar tus viajes.':'Ya usaste los 5 viajes de hoy. A medianoche en Montevideo volvés a tener 5.'))
   if(error)row('↶','Elegir otro destino','','›',()=>portalOpen(tab))
   row('×','Volver al juego','','',close)
   return
 }
 if(selection){
   const o=selection
   const leaveNote=w.bus?'Bajás del ómnibus. ':trip?'El viaje en taxi termina acá. ':driveBoat||cruising?'El yate vuelve al puerto. ':w.car?'El auto queda estacionado acá. ':room||w.inside?'Salís del edificio. ':''
   portalNote(leaveNote+'Llegás a pie con tus acompañantes. Confirmar consume 1 viaje.')
   row('↗',o.name,o.description||'Montevideo','Confirmar',()=>{if(portalPage===page)portalGo(o,tab)},'sdJump active')
   row('↶','Elegir otro destino','','',()=>portalOpen(tab))
   row('×','Cancelar','Volver al juego sin usar un viaje','',close)
   return
 }
 const C=getCity()
 ;['Lugares','Barrios','Calle y esquina'].forEach((label,i)=>button('sdTabs',label,()=>portalOpen(i)).classList.toggle('sel',i===tab))
 const select=o=>{if(portalPage===page)portalOpen(tab,o)}
 if(tab===2){
   selectCorner(C,o=>select({...o,description:C.zone(o.x,o.z).split(' · ')[0]}),'Elegir')
   return
 }
 const sites=portalSites(C)
 const districts=C.districts.map(o=>({...o,description:C.streetAt(o.x,o.z)}))
 districts.push({...sites.find(o=>o.exact),name:'Pocitos',description:'Rambla · Punto de partida'})
 ;['Buceo','Malvín','Carrasco'].forEach((name,i)=>districts.push({...portalStart,z:-800*(i+1),name,description:'Rambla · Costa de Montevideo',rambla:true}))
 for(const o of tab?districts:sites)row('↗',o.name,o.description,'›',()=>select(o),'sdJump')
 $('sdCredits').textContent='Los 5 viajes diarios se comparten entre todos los destinos de este navegador.'
}
function portalSpot(o){
 const sea=!!o.rambla,A=sea?R:getCity(),D=SunsetDriver
 const vehicles=D.nearby(o,sea,[sea?w.traffic:A.cars,A.transit?.vehicles(),area===A&&w.car?[w.car]:[]],null,23)
 const people=sea?w.npcs:A.npcs
 for(const r of o.exact?[0]:o.id?[0,.87,1.52,2.03]:[0,1.4,2.6,3.85,5.6]){
   for(let i=0;i<(r?16:1);i++){
     const a=PI*i/8,x=o.x+r*sin(a),z=o.z+r*cos(a)
     if(!Number.isFinite(x+z))return
     if(sea&&(o.x<0?(x< -13.6||x> -9.5):x<24.9))continue
     const p=sea?{x,z}:A.resolve(x,z,.57)
     if(!Number.isFinite(p.x+p.z)||hypot(p.x-x,p.z-z)>.12)continue
     const box=D.box(x,z,0,1.04,1.04)
     if(vehicles.some(b=>D.gap(box,b)<.24||D.gap(box,b,.34)<.22))continue
     if(!o.exact&&people.some(n=>!n.recruited&&!n.down&&hypot(n.x-x,sea?nearS(-n.s-z):n.z-z)<.81))continue
     return {x,z,yaw:o.wall&&!o.park?atan2(o.wall.x-x,z-o.wall.z):o.yaw||0}
   }
 }
}
function portalGo(o,tab){
 if(portalBusy||!portalPage)return
 const q=portalBalance(),warn=portalLock()
 if(warn)return portalOpen(tab,null,warn)
 if(!q.left)return portalOpen(tab)
 const target=o.rambla?'R':'C'
 const p=portalSpot(o)
 if(!p)return portalOpen(tab,null,'El destino está ocupado. Probá de nuevo en unos segundos. No gastaste un viaje.')
 if(outside()&&zone===target&&dist(point(),p)<(o.exact ? .005:.45))return portalOpen(tab,null,'Ya estás en ese lugar. No gastaste un viaje.')
 // Reserva reversible. Si no se puede guardar, no se mueve al jugador.
 let moved=false,reserved=false,err='No se pudo guardar el contador en este navegador.'
 portalBusy=true
 try{
   localStorage.setItem(portalKey,JSON.stringify({day:q.day,used:q.used+1}))
   reserved=true;err='No se pudo completar el viaje.'
   if(w.bus&&!busRide.alight())err='La puerta del ómnibus está bloqueada. Probá en unos metros.'
   else{
     area.transit?.clearCall()
     stop();alt=null
     if(room)leave()
     if(w.inside)game.shop(false)
     if(cruising||driveBoat||zone==='D')moor()
     if(w.car)park()
     back=null;w.autoDrive=w.taxi=w.flying=false;w.tow=null;w.entryGrace=0
     clearKeys();sceneTo(target,p)
     moved=zone===target&&!room&&!w.car&&!w.bus&&!w.inside&&dist(point(),p)<.1
   }
 }catch(e){console.warn('Teletransporte',e)}
 finally{
   if(reserved&&!moved){
     try{if(q.raw==null)localStorage.removeItem(portalKey);else localStorage.setItem(portalKey,q.raw)}catch{}
   }
   portalBusy=false
 }
 if(!moved)return portalOpen(tab,null,err+' No gastaste un viaje.')
 close();save();portalUpdate(portalBalance());refresh()
 const left=q.left-1
 transition(o.name,'Teletransporte · '+left+(left===1?' viaje disponible':' viajes disponibles'))
 $('sdArrival').classList.add('teleArrival')
 effect('chime')
}

function selectCorner(C,take,action='Llevarme'){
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
      buttons.push(row('↗',name,C.zone(crossing.x,crossing.z).split(' · ')[0],action,()=>take({...crossing,name}),'active'))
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
   selectCorner(C,take)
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
 if(w.airMove){moveTo(point(),w.yaw,0);return}
 const f=w.car;if(!f||(!guided&&w.bumpTill>w.t))return;w.bumpTill=w.t+.5
 w.shake=.36;w.flash=.19;effect('crash',.83)
 f.damage=min(100,(f.damage||0)+(guided?19:clamp(abs(w.v)*.94,3,38)))
 if(f.damage>=100){w.wrecked=true;award('wreck')}
 if(guided||f.damage>=100){
    if(guided&&f.damage<100&&['garage','paint','wreck','escape','cab','kiss'].includes(alt?.id||d.active)&&dist(aim,near(area.garages))<1)
     w.tow={zone,f,garage:near(area.garages)}
    moveTo(point(),w.yaw,0);park();way=[];tag=''
    toast(guided?'Choque · Seguís a pie':'Auto destruido')
 }else{
   matrixCrash(abs(w.v),Math.sign(sin((v?.yaw||0)-w.yaw)))
   w.v=-.27*w.v;if(island())m.place(w.x,w.s,w.v,w.yaw)
 }
}

const feria=buildFeria({T,block,sign,say,effect,award,open,close,refresh,offer,toast,audioContext:G.audioContext,audio:G.audio,output:G.output})
const ayudas=crearAyudas({T,G,scene,local,block,sphere,sign,offer,award,done,effect,say,toast,point,dist,stop,save,moveTo,island,outside,service,avatar,estado:()=>({w,d,trip,flight,driveBoat,autoOn,area})})
// El saldo de cada categoría es acumulativo. Las misiones se cobran una sola vez.
// Espacios públicos, juegos y mirador. El mismo modelo acompaña la plaza cercana.
const plazas8=(()=>{
 const clip=t=>clamp(t,0,1),ease=t=>clip(t)**2*(3-2*clip(t)),mix=(a,b,t)=>a+(b-a)*t
 const v=(x,y,z)=>new T.Vector3(x,y,z),turn=PI/2
 const names=['Hamaca','Tobogán','Subibaja']
 const seats=[[-3.56,1.16],[2.67,-3.18],[.18,2.85]]
 const at=(p,x,z)=>({x:p.x+x*cos(p.a)+z*sin(p.a),z:p.z+z*cos(p.a)-x*sin(p.a)})
 const count=t=>(t&1)+((t>>1)&1)+((t>>2)&1)
 const state=()=>d.plaza8&7
 const next=()=>[0,1,2].find(i=>!(state()&1<<i))??0
 let selected,play,park
 function closest(){
   const p=point()
   let best=Infinity,site=null
   for(const k of area.plazas8){let t=dist(k,p);if(t<best){best=t;site=k}}
   return site
 }
 function destino(){
   if(!selected||!autoOn&&!play)selected=closest()
   return at(selected,...seats[next()])
 }
 function pista(){return 'E · '+names[next()]+'  '+count(state())+'/3'}
 function reset(){
   if(w?.helping==='plaza')w.helping=null
   if(play&&avatar.children[1])avatar.children[1].visible=true
   play=null;selected=null
   if(park){park.g.visible=park.buddy.visible=false}
 }
 function start(site,i){
   if(w.wanted){toast('Primero perdé a la Policía de Montevideo.');return}
   if(w.helping||w.boarding||flight||trip||w.bus||w.car||w.jumpH>.1)return
   stop();clearKeys()
   selected=site;w.helping='plaza';w.player.speed=0;w.v=0
   play={site,i,t:0,span:[6.3,5.6,5.8,7.7][i],angle:0,velocity:0,origin:point(),yaw:w.yaw}
   if(i===3)toast('Torre de Antel · Mirador del piso 26 · 104 m',3)
   else say('Vos','¡Qué divertido! Jugaría todo el día.')
 }
 function ofrecer(){
   offer(area.antel,3.3,'Subir al mirador',()=>start(null,3),19)
   const p=closest();if(!p||dist(point(),p)>9.7)return
   for(let i=0;i<3;i++){
     const site=at(p,...seats[i]),doneHere=state()&1<<i
     offer(site,i===1?2.55:2.18,names[i]+(doneHere?' ✓':''),()=>start(p,i),i===next()?16:14)
   }
 }
 function paso(dt){
   if(!play)return
   if(zone!=='C'||w.ended||w.arrest||w.car||trip||w.bus){reset();return}
   w.locked=.15
   const {site:p,i,span}=play,t=play.t+=dt
   if(i===0){
     // Péndulo de longitud 2,24 m. Amortiguar sin cambiar de fase al bajar.
     const n=Math.ceil(dt/.018),h=dt/n
     for(let j=0;j<n;j++){
       const acc=-9.81/2.24*sin(play.angle)+2.02*cos(2.03*(t-.55))*ease((t-.35)/.42)*clip((3.45-t)/1.53)
       play.velocity+=(acc-(.38+ease((t-3.5)/1.67)*2.7)*play.velocity)*h
       play.angle+=play.velocity*h
     }
   }
   if(t<span)return
   if(i!==3){
     const goal=at(p,...(i===1?[2.67,3.34]:seats[i]))
     moveTo(goal,-p.a+PI);w.view=-p.a+PI
     d.plaza8=state()|1<<i
     if(d.plaza8===7){d.plaza8=0;award('juegosPlaza')}
     else toast(names[i]+' · '+count(d.plaza8)+'/3 juegos · '+names[next()]+' con Q',2.2)
     save()
   }
   reset()
 }
 // Reutilizar el polvo de la rambla y sus semillas. Un pase sin luces por mapa.
 const flecks=scene.children.find(o=>o.isPoints&&o.geometry.attributes.grain)
 const layer=new WeakMap()
 if(flecks){
   const m=flecks.material
   m.vertexShader=m.vertexShader.replace('15.*px','7.5*px').replace('8.*px','2.1*px')
   m.uniforms.px.value=min(1.6,m.uniforms.px.value)
   m.needsUpdate=true
   flecks.geometry.setDrawRange(0,Math.min(3900,flecks.geometry.attributes.grain.count))
   layer.set(scene,flecks)
 }
 function aire(s){
   if(!flecks||room||w.inside||zone==='D')return
   if(!layer.has(s)){
     const o=new T.Points(flecks.geometry,flecks.material.clone())
     o.frustumCulled=false;o.renderOrder=905;s.add(o);layer.set(s,o)
   }
   if(s!==scene){
     const o=layer.get(s);o.visible=!flight
     o.material.uniforms.clock.value=w.t
   }
 }
 // Sombras de contacto para los puestos y garajes. Se agrupan por mundo.
 const shading=new WeakSet()
 function sombras(s){
   if(shading.has(s)||room||w.inside||zone==='D')return
   const props=art.filter(o=>o.A===area)
   if(!props.length)return
   shading.add(s)
   const shade=new T.MeshBasicMaterial({map:G.shadowPerson.map,transparent:true,opacity:.35,depthWrite:false})
   const mesh=new T.InstancedMesh(new T.PlaneGeometry().rotateX(-turn),shade,props.length)
   let o=new T.Object3D()
   for(const [i,l] of props.entries()){
     const fruit=area.stalls.includes(l.p),pad=area.pads.includes(l.p)
     o.position.copy(l.obj.position);o.position.y+=.021
     o.rotation.y=l.obj.rotation.y;o.scale.set(pad?4:fruit?4.8:8,1,pad?4:fruit?3.4:9)
     o.updateMatrix();mesh.setMatrixAt(i,o.matrix)
   }
   mesh.name='Sombras de los puestos';s.add(mesh)
 }
 function rig(){
   // Material de goma, acero pintado y madera. Cuatro piezas rígidas.
   const green=0x008e86,cream=0xffedd0,blue=0x16639b,coral=0xe8503d,metal=0x526071,gold=0xffb72f,navy=0x153451
   const group=(parent,x=0,y=0,z=0)=>{const o=new T.Group();parent.add(o);o.position.set(x,y,z);return o}
   const g=group(area.scene),steel=new T.CylinderGeometry(1,1,1,10),round=new T.CylinderGeometry(1,1,1,40),top=new T.ConeGeometry(1,1,4)
   const solid=new T.MeshStandardMaterial({vertexColors:true,roughness:.59})
   function bake(q){
     const vert=[],norm=[],color=[],indices=[],tmp=new T.Vector3()
     for(const o of [...q.children]){
       if(!o.isMesh||!o.geometry.index||o.material.isMeshBasicMaterial)continue
       o.updateMatrix()
       const geo=o.geometry,n=vert.length/3,c=o.material.color,m=new T.Matrix3().getNormalMatrix(o.matrix)
       for(let j=0;j<geo.attributes.position.count;j++){
         tmp.fromBufferAttribute(geo.attributes.position,j).applyMatrix4(o.matrix);vert.push(tmp.x,tmp.y,tmp.z)
         tmp.fromBufferAttribute(geo.attributes.normal,j).applyNormalMatrix(m);norm.push(tmp.x,tmp.y,tmp.z)
         color.push(c.r,c.g,c.b)
       }
       for(const i of geo.index.array)indices.push(n+i)
       q.remove(o)
     }
     const geo=new T.BufferGeometry()
     for(const [name,a] of [['position',vert],['normal',norm],['color',color]])geo.setAttribute(name,new T.Float32BufferAttribute(a,3))
     geo.setIndex(indices)
     const mesh=new T.Mesh(geo,solid);mesh.receiveShadow=mesh.castShadow=true;q.add(mesh)
   }
   const box=(x,y,z,w,h,l,c,parent=g,shape=cube)=>block(parent,x,y,z,w,h,l,c,false,shape)
   const rod=(x,y,z,X,Y,Z,r,c,parent=g)=>{
     const a=v(x,y,z),b=v(X,Y,Z),dir=b.clone().sub(a)
     let o=box((x+X)*.5,(y+Y)*.5,(z+Z)*.5,r,dir.length(),r,c,parent,steel)
     o.quaternion.setFromUnitVectors(v(0,1,0),dir.normalize())
   }
   const disc=(x,y,z,r,h,c)=>box(x,y,z,r,h,r,c,g,round)
   const dot=(x,y,z,r,c,parent=g)=>box(x,y,z,r,r,r,c,parent,sphere)
   // Baldosas de caucho bicolor y lunares de dos tamaños.
   box(0,.003,0,11.95,.058,8.46,0x25495a)
   for(let i=0;i<12;i++)for(let j=0;j<9;j++)box(i-5.5,.034,(j-4)*.94,.986,.017,.923,(i+j)%2?0x548983:0x4e817f)
   for(const [x,z,r,c] of [[-2.56,-1.14,2.98,blue],[2.67,-.91,2.67,coral],[.18,2.11,1.99,gold]]){
     disc(x,.047,z,r,.016,c)
     disc(x,.055,z,r-.13,.017,0x32526a)
   }
   for(let j=0;j<12;j++)disc(-5.4+j*.19,.054,3.32+.13*sin(j),j%2?.08:.062,.02,j%3?cream:gold)
   for(let s of [-1,1]){
     rod(s*2.39,0,-5.16,s*2.39,1.46,-5.16,.073,green)
     for(let t of [-1,1]){
       let X=4.53*s+t*.83
       box(X,.27,-4.54,.12,.51,.62,metal)
       box(X,.73,-4.84,.1,.85,.1,metal)
     }
     for(let j=-1;j<=1;j++)box(4.53*s,.52,-4.53+j*.202,2.31,.078,.186,0xb86b3d)
     for(let j=0;j<2;j++)box(4.53*s,.78+j*.21,-4.8,2.3,.172,.067,0xc37b44)
   }
   // Dos asientos independientes con un pórtico arriostrado.
   const swings=[]
   for(let X of [-4.61,-.81]){
     for(let side of [-1,1]){
       const z=-.88+side*1.17
       rod(X,.11,z,X,2.98,-.88,.09,green)
       rod(X,.08,z,X,.47,z-side*.153,.109,coral)
     }
     rod(X,.83,-1.78,X,.83,.02,.055,green)
     dot(X,2.98,-.88,.138,gold)
   }
   rod(-4.81,2.98,-.88,-.61,2.98,-.88,.095,coral)
   for(let x of [-3.56,-1.86]){
     const q=group(g,x,2.98,-.88)
     swings.push(q)
     for(let t of [-1,1]){
       const u=t*.31
       dot(u,0,0,.097,metal,q)
       rod(u,-.03,0,u,-2.22,0,.024,cream,q)
       rod(u,-1.56,0,u,-2.22,.13,.02,cream,q)
       rod(u,-1.56,0,u,-2.22,-.13,.02,cream,q)
       for(let j=0;j<7;j++)dot(u,-1.69+j*.068,0,.038,gold,q)
     }
     box(0,-2.24,0,.72,.11,.4,blue,q)
     box(0,-2.175,0,.69,.042,.38,gold,q)
     bake(q)
   }
   // Torre y rampa de tobogán con la misma curva que sigue el cuerpo.
   const x=2.67
   for(let side of [-1,1]){
     const X=x+side*.563
     for(let z of [-2.3,-1.17]){
       rod(X,.06,z,X,3.53,z,.068,green)
       rod(X,.05,z,X,.4,z,.091,blue)
       dot(X,3.53,z,.116,gold)
     }
     for(let j=0;j<4;j++)rod(X,1.79,-2.34+j*.38,X,2.54,-2.34+j*.38,.03,coral)
     rod(X,2.54,-2.38,X,2.54,-1.15,.058,gold)
     rod(X,.07,-3.09,X,1.82,-2.27,.064,blue)
     rod(X*.999,1.28,-1.05,X,2.46,-1.05,.056,green)
     rod(X*.999,.061,1.52,X,.625,1.52,.052,green)
   }
   box(x,1.78,-1.68,1.25,.17,1.29,gold)
   for(let j=1;j<=6;j++)box(x,.256*j+.055,-3.09+.117*j,1.18,.085,.207,j%2?green:blue)
   box(x,3.99,-1.74,1.41,.94,1.41,coral,g,top).rotation.y=PI/4
   box(x,3.52,-1.74,2.04,.119,2.04,gold)
   rod(x,4.31,-1.74,x,4.92,-1.74,.025,navy);dot(x,4.95,-1.74,.067,gold)
   box(x+.221,4.74,-1.74,.445,.25,.032,green)
   for(let j=0;j<20;j++){
     let t=j/20,u=(j+1)/20,h=slide(t),H=slide(u),z=-1.06+t*3.75,Z=z+.1875
     let tile=box(x,(h+H)*.5-.044,(z+Z)*.5,1.15,.095,hypot(H-h,Z-z)+.014,0xffce52)
     tile.rotation.x=atan2(h-H,Z-z)
     for(let side of [-1,1]){
       const X=x+.534*side
       rod(X,h+.079,z,X,H+.079,Z,.094,coral)
       dot(X,H+.079,Z,.094,coral)
     }
   }
   // Subibaja. Cada asiento y sus apoyos giran alrededor del eje central.
   const beam=group(g,.18,.793,2.85)
   for(let j of [-1,1]){
     box(.18,.4,2.85+j*.236,.42,.72,.124,green)
     rod(.18,.793,2.85,.18,.793,2.85+j*.44,.14,navy)
     dot(.18,.793,2.85+j*.47,.111,coral)
     box(j*1.65,.151,0,.56,.108,.53,coral,beam)
     box(j*1.65,.221,0,.51,.04,.48,gold,beam)
     box(j*1.65,-.171,0,.287,.215,.312,metal,beam)
     rod(j*1.27,0,0,j*1.27,.6,0,.043,metal,beam)
     rod(j*1.27,.6,-.28,j*1.27,.6,.28,.047,coral,beam)
     for(let t of [-1,1])dot(j*1.27,.6,.3*t,.064,gold,beam)
   }
   box(0,0,0,3.94,.211,.275,blue,beam);bake(beam);bake(g)
   const buddy=actor('ped',7);area.scene.add(buddy);buddy.children[1].visible=false
   const shadeMat=new T.MeshBasicMaterial({map:G.shadowPerson.map,transparent:true,opacity:.36,depthWrite:false})
   const shade=new T.InstancedMesh(new T.PlaneGeometry().rotateX(-turn),shadeMat,9)
   for(const [i,[x,z,w,d]] of [[-3.6,-.89,1.29,.92],[-1.86,-.89,1.29,.92],[2.67,-1.9,2.9,3.9],[2.67,.94,2.3,5.8],[.18,2.85,5.3,1.17],[-4.6,-.88,.7,3.72],[-.81,-.88,.7,3.72],[4.55,-4.54,3.76,1.4],[-4.55,-4.54,3.76,1.4]].entries()){
     shade.setMatrixAt(i,new T.Matrix4().makeScale(w,1,d).setPosition(x,.076,z))
   }
   g.add(shade)
   return {g,swings,beam,buddy}
 }
 function slide(t){return 1.86-1.56*ease(t)}
 function sit(a,p,x,y,z,yaw,thigh,knee,arm,bend,alpha=1,lean=0){
   let q=at(p,x,z),b=a.children[0].skeleton.bones
   actorPose(area.scene,a,{...q,y:y+.139-.93,yaw:yaw-p.a})
   a.children[1].visible=false
   b[1].rotation.x=lean
   for(let i of [5,11]){
     b[i].rotation.x=thigh*alpha;b[i+1].rotation.x=knee*alpha
     b[i+2].rotation.x=-thigh*alpha-knee*alpha
     b[i+3].rotation.x=arm*alpha;b[i+4].rotation.x=bend*alpha
   }
 }
 function shot(p,x,y,z,u,h,l,amount){
   const scale=camera.aspect<1?1.45:1
   const target=at(p,x,z),eye=at(p,x+(u-x)*scale,z+(l-z)*scale)
   const previous=camera.position.clone(),turn=camera.quaternion.clone()
   camera.position.set(eye.x,h,eye.z);camera.lookAt(target.x,y,target.z)
   camera.position.lerp(previous,1-amount);camera.quaternion.slerp(turn,1-amount)
   camera.fov=mix(camera.fov,46+(camera.aspect<1?15:0),amount)
   camera.updateProjectionMatrix();camera.updateMatrixWorld()
 }
 function mirador(){
   const t=play.t
   // La cámara queda por fuera de la fachada sudeste, sobre la bahía.
   const rise=ease(t/.95)*ease((play.span-t)/.95)
   if(rise<.005)return
   const angle=1.49-.96*ease(t/play.span),p={x:-710,z:1664,a:0}
   const x=sin(angle)*137,z=cos(angle)*137
   shot(p,x,54,z,0,104,0,rise)
   area.scene.fog.density=mix(.00372,.00174,rise)
 }
 function dibujo(s){
   aire(s);sombras(s)
   if(zone!=='C')return
   const p=play?.site||closest(),visible=p&&dist(point(),p)<149
   if(!visible&&park){park.g.visible=park.buddy.visible=false}
   if(play?.i===3){mirador();return}
   if(!visible)return
   if(!park)park=rig()
   const {g,swings,beam,buddy}=park
   g.visible=true;g.position.set(p.x,.054,p.z);g.rotation.y=p.a
   swings[0].rotation.x=.028*sin(w.t*1.9);swings[1].rotation.x=.047*sin(w.t*2.06)
   beam.rotation.z=.035*sin(w.t*2.13);buddy.visible=false
   if(!play)return
   let {i,t,span}=play,a=ease(t/.48)*ease((span-t)/.5),r=ease(t/.45)*ease((span-t)/.44)
   const prev=avatar.position.clone(),prevQ=avatar.quaternion.clone()
   if(i===0){
     const rot=play.angle*ease((span-t)/.85),swing=swings[0]
     swing.rotation.x=rot
     sit(avatar,p,-3.56,3.034-2.155*cos(rot),-.88-2.155*sin(rot),PI,1.52,-1.07-.4*cos(2*t),1.14,1.77,a,.16-rot*.66)
     shot(p,-3.56,1.44,-.88,-.36,2.22,2.65,a)
   }else if(i===1){
     // Peldaños, sentarse, deslizamiento y salida a pie.
     const climb=ease((t-.31)/1.92),sitDown=ease((t-2.12)/.65),run=clip((t-2.95)/1.48),stop=ease((t-4.35)/.71)
     const progress=run**1.64,phase=climb*PI*7
     const z=-3.35+1.36*climb+.9*sitDown+progress*3.75+stop*.68
     let y=.84+1.865*climb-.766*sitDown+slide(progress)-1.86+.47*stop
     sit(avatar,p,2.67,y,z,PI,1.47,-.1-.47*stop,.65+progress*1.5,.35,sitDown*(1-stop),.11+.24*sin(progress*PI))
     if(t<2.25){
       const b=avatar.children[0].skeleton.bones
       for(let j of [5,11]){
         const phaseShift=j===5?phase:phase+PI,weight=sin(climb*PI)
         b[j].rotation.x=weight*(.75+.54*sin(phaseShift));b[j+1].rotation.x=-weight*(.81+.52*sin(phaseShift))
         b[j+3].rotation.x=weight*(1.35-.41*sin(phaseShift))
       }
     }
     shot(p,2.67,y+.46,z,6.64,2.97,z+1.62,a)
   }else{
     const theta=beam.rotation.z=.289*a*sin((t-.59)*3.61)
     for(let side of [-1,1]){
       const x=.18+side*1.65*cos(theta)-.24*sin(theta)
       const h=.847+side*1.65*sin(theta)+.24*cos(theta)
       sit(side===1?avatar:buddy,p,x,h,2.85,-side*turn,1.4-.2*side*sin(theta),-1.23,1.31,.92,side===1?a:1,-.16)
     }
     shot(p,.16,1.23,2.85,1.41,2.2,7.78,a)
   }
   avatar.position.lerp(prev,1-r);avatar.quaternion.slerp(prevQ,1-r)
   if(i===1&&t>4.46){
     const to=at(p,2.67,3.34)
     avatar.position.lerp(v(to.x,.102,to.z),ease((t-4.46)/.61))
   }
 }
 return {destino,pista,ofrecer,paso,dibujo,reset}
})()

const bondad={compra:5,canasta:15,misiones:15,juegosPlaza:20,pecera:20,sillas:20,vitral:25,abuela:25,perro:30,pelota:15,danza:25,donar:10,favor:15,feriaTiro:12,feriaFuerza:12}
const maldad={confeti:18,robar:12,shoplift:15,punch:8,fruit:8,phone:18,safe:20,heli:25,wreck:10,escape:10}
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
   n.flee=6;n.disturbed=4;crime(24);denuncia('Vecino')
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
// Una interacción puntual en la cuadra siguiente al inicio de Pocitos.
const moneda8=(()=>{
 const man=actor('ped',2),tag=new T.Group(),ui=$('sdCoin'),pay=$('sdCoinGive'),skip=$('sdCoinNo')
 const disc=new T.Group()
 sign(tag,'¿UNA MONEDA?',0,0,0,1.62,.34,'#332037','#ffda84')
 block(disc,0,0,0,.16,.16,.038,0xffba3e,true,sphere)
 let passed=false,n=null
 function reset(restart=false){
   if(restart)passed=false
   n=null;man.visible=tag.visible=disc.visible=false;ui.hidden=true
 }
 const available=()=>island()&&outside()&&!w.car&&!w.bus&&!trip&&!flight&&!w.arrest&&!w.boarding&&!w.helping&&!w.ended&&!w.jumpH&&!w.kissTime
 function answer(give){
   if(!n||n.state!=='ask'||!available()||menuOpen)return
   ui.hidden=true
   const yes=give&&w.cash>=1
   if(yes){
     money(-1);effect('pickup');n.state='thanks';n.age=0
     toast('Le diste una moneda  ·  −$1')
   }else{
     n.state='fight';n.age=0;n.cool=.68
     toast('¡Se enojó! F para defenderte o alejate.')
   }
 }
 pay.onclick=()=>answer(true);skip.onclick=()=>answer(false)
 function step(dt){
   if(!available()){if(n)reset();return}
   const p=point()
   if(!n){
     if(passed||autoOn||w.wanted||gang.length||w.fight>0)return
     const z=nearS(p.z)
     if(!((z< -86&&z> -210)||(z>126&&z<240))||p.x< -15||p.x>17.8)return
     passed=true
     n={state:'walk',x:p.x>0?13.9:-12.2,z:p.z+(z<0?-5:5),phase:0,speed:0,hp:2,yaw:0,age:0,punch:0,hurt:0,down:0}
   }
   const a=n,len=dist(p,a)
   if(len>23||autoOn||a.state==='fight'&&len>10){reset();return}
   a.age+=dt;a.yaw=atan2(p.x-a.x,-dz(a,p))
   a.hurt=max(0,a.hurt-dt*2.8);a.punch=max(0,a.punch-dt*2.6)
   a.speed=0
   if(a.state==='thanks'||!a.hp){
     if(!a.hp)a.down=min(1,a.age*2.5)
     if(a.age>1.65)reset()
     return
   }
   const angry=a.state==='fight',reach=angry?1.16:1.68
   if(len>reach&&a.hurt<.1){
     a.speed=angry?4.1:3.5
     const v=min(len-reach,dt*a.speed),x=a.x+v*sin(a.yaw),z=a.z-v*cos(a.yaw)
     const safe=!SunsetDriver.nearby({x,z},true,[service()?.vehicles()||[],w.traffic],null,10).some(b=>SunsetDriver.gap(SunsetDriver.box(x,z,0,.61,.61),b)<0)
     if(safe){a.x=x;a.z=z;a.phase+=v*2.7}else a.speed=0
   }
   if(a.state==='walk'&&len<2.4){
     a.state='ask';a.age=0;say('Señor de la rambla','¿Una moneda?')
     ui.hidden=false;pay.disabled=w.cash<1;pay.textContent=w.cash>=1?'E  ·  Dar $1':'Sin dinero'
   }else if(a.state==='ask'){
     if(a.age>7||len>5.8)answer(false)
   }else if(angry){
     a.cool-=dt
     if(a.cool<=0&&len<1.58&&!a.hurt&&!w.entryGrace){
       a.cool=1.91;a.punch=1;w.health=max(0,w.health-6);w.player.hurt=1;w.flash=.34;w.shake=.13;effect('hit')
       if(!w.health)w.ended='down'
     }
     if(a.age>24)reset()
   }
 }
 function defend(){
   if(!n||!available()||!n.hp||dist(n,point())>2.32||!['fight','ask'].includes(n.state))return false
   if(w.player.cool>0||w.player.punch>.09)return true
   if(n.state==='ask')answer(false)
   w.yaw=w.player.yaw=atan2(n.x-w.x,-dz(point(),n));w.player.swing=.38;w.player.cool=.38;w.player.punch=1
   n.hp--;n.hurt=1;n.cool=1.37;n.age=0;effect('hit')
   say('Señor de la rambla','¡Ey! ¿Qué te pasa?')
   return true
 }
 function draw(s){
   man.visible=tag.visible=disc.visible=false
   if(!n||!available())return
   actorPose(s,man,n)
   if(n.state==='walk'||n.state==='ask'){local(s,tag,n,2.38);tag.quaternion.copy(camera.quaternion)}
   if(n.state==='thanks'){
     const t=min(1,n.age*1.9),p=point()
     local(s,disc,{x:p.x+(n.x-p.x)*t,z:p.z+dz(p,n)*t},1.12+.39*sin(PI*t),n.age*6)
   }
 }
 return {reset,draw,step,defend,offer(){if(n?.state==='ask'&&w.cash>=1)offer(n,3.2,'Dar $1',()=>answer(true),16)}}
})()

// Una broma de carnaval. El efecto se mantiene entero en el salón ficticio.
const carnaval8=(()=>{
 const root=new T.Group(),ball=new T.Group(),pin=new T.Group()
 const add=(g,shape,color,x,y,z)=>{
   const o=new T.Mesh(shape,new T.MeshStandardMaterial({color,roughness:.38,metalness:.26}))
   o.position.set(x,y,z);g.add(o);return o
 }
 const point8={x:1.63,z:-2.45}
 const colors=[0xff5460,0xfee388,0x00ded6,0xff9344,0xdf81fc,0x85b2ff]
 root.position.set(point8.x,0,point8.z)
 const h=add(root,new T.RingGeometry(.66,.71,48),0xff9961,0,.07,0);h.rotation.x=-PI/2
 root.add(ball,pin)
 add(ball,new T.SphereGeometry(.31,28,16),0x77234a,0,.34,0)
 add(ball,new T.CylinderGeometry(.324,.324,.095,24),0xffc759,0,.34,0)
 add(ball,new T.CylinderGeometry(.105,.105,.115,24),0x241931,0,.65,0)
 add(ball,new T.SphereGeometry(.064,12,8),0xffcc75,0,.75,0)
 sign(pin,'BOMBA DE CONFETI   /   E',0,0,0,2.3,.42,'#4f1635','#ffe880')
 const bits=new T.InstancedMesh(new T.BoxGeometry(.093,.014,.057),new T.MeshBasicMaterial({color:0xffffff}),184)
 bits.frustumCulled=false;root.add(bits)
 const o=new T.Object3D()
 for(let i=0;i<bits.count;i++)bits.setColorAt(i,new T.Color(colors[i%6]))
 let t=-1,prev=4
 const timer=$('sdFiesta')
 function reset(){t=-1;timer.hidden=true;root.removeFromParent()}
 function start(){
   if(t>=0||room?.kind!=='palacio')return
   w.helping='carnaval';w.player.speed=0;w.view=0;w.yaw=0
   stop();t=0;prev=4;effect('door');crime(33)
 }
 function install(r){
   r.spots.push({id:'confeti',label:'Poner bomba de confeti',x:point8.x,z:point8.z+1.18,action:start})
 }
 function step(dt){
   if(t<0)return
   if(room?.kind!=='palacio'){w.helping=null;reset();return}
   t+=dt
   const count=max(0,Math.ceil(3-t))
   if(count!==prev){
     timer.hidden=false;timer.textContent=count?'CONFETI   ·   '+count:'¡CARNAVAL!'
     if(!count){effect('chime');effect('swoop');w.shake=.16;award('confeti')}
     else effect('pickup')
     prev=count
   }
   if(t>=5.72){w.helping=null;reset()}
 }
 function draw(s){
   if(room?.kind!=='palacio')return
   addToScene(s)
   const age=t-3
   pin.position.y=1.52+sin(w.t*2)*.065;pin.quaternion.copy(camera.quaternion)
   pin.visible=t<0&&(!done('confeti')||d.active==='confeti')
   h.visible=pin.visible;ball.visible=t>=0&&age<0;bits.visible=age>=0
   ball.scale.setScalar(.96+.06*sin(t*16))
   if(age<0)return
   for(let i=0;i<bits.count;i++){
     const a=i*2.39996,k=.48+(i%13)*.17,life=.74+(i%29)/90,u=age*life
     const y=.32+u*(6+i%19*.29)-5.4*u*u
     o.position.set(cos(a)*k*(1-Math.exp(-u*2.5))*2+sin(u*5+i)*u*.13,max(.065,y),sin(a)*k*(1-Math.exp(-u*2.5))*2)
     o.rotation.set(y>0?8*u+a:0,a+4*u,y>0?6*u:0);o.scale.setScalar(min(1,max(0,(2.74-age)*2.4)))
     o.updateMatrix();bits.setMatrixAt(i,o.matrix)
   }
   bits.instanceMatrix.needsUpdate=true
 }
 function addToScene(s){if(root.parent!==s)s.add(root)}
 return {install,step,draw,reset}
})()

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


// Catastro en Kiri, padrón 10965, General José María Luna 1270.
// Ubicar la puerta en el frente simplificado de la misma manzana.
function montarJardin(C){
 const near=C.nearDoors(-365,612,32).filter(o=>!o.id&&!o.salon)
 const weight=o=>/1270/.test(o.street||o.name)&&/Luna/i.test((o.street||'')+o.name)?-1:hypot(o.x+365,o.z-612)
 const door=near.sort((a,b)=>weight(a)-weight(b))[0]||{x:-364.65,z:611.8,a:-2.66,wall:{x:-364,z:613}}
 Object.assign(door,{id:'jardin',name:'Jardín 213 · Enriqueta Compte y Riqué',street:'Gral. José María Luna 1270',shop:true,special:true})
 C.landmarks.push(door);C.spots.push(door)
 const g=new T.Group(),a=door.a
 g.position.set(door.wall.x,.06,door.wall.z);g.rotation.y=a;C.scene.add(g)
 const stone=0xf5d5ab,green=0x217473
 block(g,0,2.17,.09,7.2,4.4,.18,0xd79878)
 for(let k of [-1,1]){
   block(g,1.01*k,1.42,.21,1.96,2.8,.16,green)
   block(g,1.04*k,1.85,.31,1.62,1.32,.08,0x225061)
   block(g,.29*k,1.12,.43,.064,.57,.05,0xf9c576)
   block(g,2.95*k,1.74,.28,.61,3.55,.44,stone)
   for(let y of [.2,3.38])block(g,2.95*k,y,.28,.87,.34,.67,stone)
   for(let j of [.55,1.04,1.53])block(g,j*k,1.84,.39,.033,1.34,.06,green)
 }
 block(g,0,4.37,.25,7.66,.2,.79,stone)
 sign(g,'JARDÍN  213',0,3.85,.43,5.28,.74,'#145651','#fff4c5')
 sign(g,'ENRIQUETA COMPTE Y RIQUÉ',0,3.12,.43,5.28,.58,'#f9dda6','#413021')
}
// Geometría original de jardin-213/index.html · nicocamarao/luma-digi-arcade 6bcfba9.
// Los materiales, texturas procedurales, peces, vitrales y patios se construyen localmente.
function jardin213(A){
 const {T:THREE,camera:cam,scene,hero}=A
function buildPatios(ctx) {
  const T = THREE, scene = ctx.scene, PI = Math.PI, TAU = PI * 2;
  let seed = 213;
  const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  const range = (a,b) => a + (b-a)*random();
  const pick = array => array[Math.floor(random()*array.length)];
  const clamp = (v,a,b) => Math.min(b,Math.max(a,v));
  const cache = new Map(), batches = new Map();
  const geometry = (key,make) => { if (!cache.has(key)) cache.set(key,make()); return cache.get(key); };
  const cube = new T.BoxGeometry(1,1,1), plane = new T.PlaneGeometry(1,1);
  const ellipsoid = new T.SphereGeometry(1,10,7);
  const obj = new T.Object3D(), normalMatrix = new T.Matrix3(), v = new T.Vector3(), n = new T.Vector3();
  let frame = new T.Matrix4();
  const tmp = new T.Matrix4(), color = new T.Color();
  const paint = new T.MeshLambertMaterial({vertexColors:true});
  function material(texture,opts={}) {
    return new T.MeshLambertMaterial({map:texture,vertexColors:true,...opts});
  }
  function canvasTexture(width,height,draw,repeat=false) {
    const canvas = document.createElement('canvas');
    canvas.width=width; canvas.height=height;
    draw(canvas.getContext('2d',{willReadFrequently:true}),width,height);
    const t = new T.CanvasTexture(canvas);
    if ('colorSpace' in t) t.colorSpace = T.SRGBColorSpace;
    else if (T.sRGBEncoding) t.encoding = T.sRGBEncoding;
    if (repeat) t.wrapS = t.wrapT = T.RepeatWrapping;
    t.anisotropy = 4;
    return t;
  }
  function group(x,y,z,yaw,draw) {
    const previous=frame;
    const m = new T.Matrix4().makeRotationY(yaw);
    m.setPosition(x,y,z); frame = previous.clone().multiply(m);
    draw();frame=previous;
  }
  function emit(g,x,y,z,sx,sy,sz,col=0xffffff,rx=0,ry=0,rz=0,mat=paint,shadow=true,tiling=0) {
    obj.position.set(x,y,z);
    if (rx && rx.isQuaternion) obj.quaternion.copy(rx); else obj.rotation.set(rx,ry,rz,'YXZ');
    obj.scale.set(sx,sy,sz);obj.updateMatrix();tmp.multiplyMatrices(frame,obj.matrix);
    normalMatrix.getNormalMatrix(tmp); const p=g.attributes.position, norm=g.attributes.normal, uv=g.attributes.uv;
    const key=mat.uuid+'-'+Number(shadow)+'-'+Math.floor(tmp.elements[12]/18)+'-'+Math.floor(tmp.elements[14]/18);
    let batch=batches.get(key);
    if (!batch) { batch={p:[],n:[],c:[],uv:[],ix:[],mat,shadow};batches.set(key,batch); }
    const base=batch.p.length/3;color.set(col);
    for(let j=0;j<p.count;j++){
      v.fromBufferAttribute(p,j).applyMatrix4(tmp);
      n.fromBufferAttribute(norm,j).applyNormalMatrix(normalMatrix);
      batch.p.push(v.x,v.y,v.z);batch.n.push(n.x,n.y,n.z);batch.c.push(color.r,color.g,color.b);
      if(tiling){
        if(Math.abs(n.y)>.78) batch.uv.push(v.x/tiling,-v.z/tiling);
        else batch.uv.push((Math.abs(n.z)>.7 ? v.x : v.z)/tiling,v.y/tiling);
      }else batch.uv.push(uv?uv.getX(j):0,uv?uv.getY(j):0);
    }
    if(g.index)for(let j=0;j<g.index.count;j++) batch.ix.push(base+g.index.getX(j));
    else for(let j=0;j<p.count;j++)batch.ix.push(base+j);
  }
  function box(x,y,z,w,h,d,c,rx=0,ry=0,rz=0,m=paint,tiling=0) {
    emit(cube,x,y,z,w,h,d,c,rx,ry,rz,m,true,tiling);
  }
  function ball(x,y,z,a,b,c,col) {emit(ellipsoid,x,y,z,a,b,c,col);}
  function rod(x,y,z,X,Y,Z,r,R,c,sides=8){
    const dir=new T.Vector3(X-x,Y-y,Z-z),length=dir.length(); if(length<.0001)return;
    const ratio=Math.round(R/r*100)/100;
    const g=geometry('rod'+sides+'/'+ratio,()=>new T.CylinderGeometry(ratio,1,1,sides));
    const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize());
    emit(g,(x+X)/2,(y+Y)/2,(z+Z)/2,r,length,r,c,q);
  }
  function torus(x,y,z,r,t,col,rx=0,ry=0,rz=0,arc=TAU) {
    const g=geometry('torus'+[t/r,arc],()=>new T.TorusGeometry(1,t/r,8,arc===TAU?28:20,arc));
    emit(g,x,y,z,r,r,r,col,rx,ry,rz);
  }
  function noise(g,w,h,power) {
    const im=g.getImageData(0,0,w,h), a=im.data;
    for(let i=0;i<a.length;i+=4){const q=(random()-.5)*power; a[i]+=q;a[i+1]+=q;a[i+2]+=q;}
    g.putImageData(im,0,0);
  }
  const brickTex=canvasTexture(384,384,(g,w,h)=>{
    g.fillStyle='#bfa99a';g.fillRect(0,0,w,h);
    for(let row=0;row<16;row++) for(let col=-1;col<7;col++){
      const x=col*64+(row%2)*32,y=row*24,t=range(-12,13);
      g.fillStyle='rgb('+[164+t,103+t,82+t].map(Math.round)+')';
      g.fillRect(x+1,y+1,62,22);
      g.fillStyle='rgba(73,48,35,.17)';g.fillRect(x+1,y+21,62,2);
      g.fillStyle='rgba(255,215,165,.18)';g.fillRect(x+2,y+1,61,2);
    }
    noise(g,w,h,19);
  },true);
  const stoneTex=canvasTexture(384,384,(g,w,h)=>{
    g.fillStyle='#9b826d';g.fillRect(0,0,w,h);
    for(let row=0;row<10;row++){
      let x=-64*(row%2);
      for(let k=0;x<w;k++){
        const bw=pick([48,64,72,82]),y=row*h/10,t=range(-13,15);
        g.fillStyle='rgb('+[142+t,115+t,96+t].map(Math.round)+')';
        g.fillRect(x+1,y+1,bw-2,h/10-2);
        g.fillStyle='rgba(255,220,179,.2)';g.fillRect(x+1,y+1,bw-2,2);x+=bw;
      }
    }
    noise(g,w,h,32);
  },true);
  const plasterTex=canvasTexture(192,192,(g,w,h)=>{
    g.fillStyle='#fcf7ed';g.fillRect(0,0,w,h);
    for(let i=0;i<450;i++){
      g.fillStyle='rgba(131,102,70,'+range(.012,.055)+')';g.beginPath();
      g.ellipse(random()*w,random()*h,range(1,10),range(1,3),0,0,TAU);g.fill();
    }
    noise(g,w,h,12);
  },true);
  const roofTex=canvasTexture(128,128,(g,w,h)=>{
    g.fillStyle='#b5b4a4';g.fillRect(0,0,w,h);
    for(let i=0;i<w;i+=12){g.fillStyle='#a1a599';g.fillRect(i,0,2,h);g.fillStyle='#ced0bf';g.fillRect(i+2,0,2,h);}
    noise(g,w,h,13);
  },true);
  const brick=material(brickTex),stone=material(stoneTex),plaster=material(plasterTex),roof=material(roofTex);
  const glassMats=Array.from({length:4},(_,variation)=>material(canvasTexture(112,224,(g,w,h)=>{
    const grad=g.createLinearGradient(0,0,w*.35,h);
    grad.addColorStop(0,variation%2?'#87a59d':'#8cabae');grad.addColorStop(.55,'#738783');grad.addColorStop(1,'#444b44');
    g.fillStyle=grad;g.fillRect(0,0,w,h);
    for(let i=0;i<110;i++){
      const x=random()*w,dy=range(-14,35);
      g.fillStyle=pick(['rgba(67,89,70,.32)','rgba(37,61,51,.25)','rgba(196,208,175,.16)']);
      g.beginPath();g.ellipse(x,18+25*Math.cos(x/32+variation)+dy,range(3,12),range(3,11),range(-.8,.8),0,TAU);g.fill();
    }
    g.fillStyle='rgba(242,229,192,.22)';g.beginPath();
    g.moveTo(w*(.18+variation*.1),0);g.lineTo(w*.92,0);g.lineTo(w*.56,h);g.lineTo(w*.45,h);g.fill();
    g.fillStyle='rgba(30,35,31,.17)';g.fillRect(0,h*.48,w,h*.027);
    noise(g,w,h,10);
  })));
  // A glazed opening has real projecting trim, reveals and separate muntins.
  function windowBay(x,idx,h=4.43){
    const width=1.78,y=1.18,mid=y+h/2;
    box(x,mid,.21,width+.32,h+.24,.13,0xb3a18a);
    box(x,mid,.30,width+.18,h+.13,.12,0xeee0bd);
    box(x,mid,.37,width,h,.08,0x4c5148);
    emit(plane,x,mid,.424,width-.14,h-.14,1,0xffffff,0,0,0,glassMats[idx%4],false);
    const frameCol=0xf0e7ca;
    for(const dx of [-width/2,0,width/2]) box(x+dx,mid,.462,.085,h+.10,.11,frameCol);
    for(const t of [.015,.53,.80,.997])box(x,y+h*t,.466,width+.08,.077,.11,frameCol);
    box(x,y-.06,.419,width+.45,.13,.40,0xe7dac0);
    box(x,y+h+.095,.386,width+.30,.12,.23,0xf2e7ca);
    box(x,y+h+.20,.342,width+.46,.12,.25,0xdccca8);
  }
  function facade(cx,cz,len,yaw,opts={}) {
    const {high=6.25,plain=false,style=0}=opts;
    group(cx,0,cz,yaw,()=>{
      box(0,high/2,-.12,len,high,.64,plain?0xbdb6a0:0xeadcb7,0,0,0,plaster,2.8);
      box(0,.53,.18,len,1.06,.24,plain?0xb4a186:0xdfc4a9,0,0,0,stone,2.75);
      box(0,1.075,.23,len,.13,.29,0xc9b39a);
      if(!plain){
        for(const [yb,height] of [[2.27,1.25],[4.57,.79]])box(0,yb,.215,len,height,.12,0xf4d7c4,0,0,0,brick,2.2);
        const bays=Math.max(1,Math.round((len-.6)/3.65)), spacing=(len-.36)/bays;
        for(let i=0;i<bays;i++){
          const xx=(i+.5)*spacing-len/2+.18;
          if(spacing>2.35)windowBay(xx,i+style,high-1.87);
          const px=xx-spacing/2+.04;
          box(px,high*.57,.265,.24,high*.81,.27,0xe4d4b1);
          box(px,.93,.28,.32,.28,.34,0xd2bf9e);
          box(px,high-.53,.28,.36,.18,.37,0xf1e1bb);
        }
        box(len/2-.10,high*.56,.27,.24,high*.85,.29,0xe6d9b8);
        if(len>8){
          const px=-len/2+.32;
          rod(px,.1,.47,px,high-.60,.47,.062,.062,0xadab98);
          rod(px,high-.60,.47,px,high-.29,.75,.065,.065,0xb8baab);
          for(let y=1.4;y<high;y+=2.3)box(px,y,.485,.17,.074,.13,0x897f6e);
        }
        for(let x=-len/2+.5;x<len/2-.1;x+=1.15){
          box(x,high-.09,.53,.13,.18,.91,0xe6d8bb);
          rod(x,high-.49,.25,x,high-.09,.9,.063,.063,0xcabda3,5);
        }
        box(0,high+.05,.50,len+.10,.17,1.14,0xf3e6c9);
        box(0,high+.19,.97,len+.15,.12,.15,0xb0afa1);
        box(0,high+.49,-1.30,len+.2,.13,4.65,0xf8f5de,.132,0,0,roof,2.2);
      }else{
        box(0,high+.02,.015,len+.12,.19,.79,0x9a998a);
        for(let x=-len/2+.65;x<len/2;x+=4.6){
          box(x,high+.26,-.22,.048,.42,.05,0x76766a);
        }
      }
    });
    const cross=Math.abs(Math.sin(yaw))>.5;
    ctx.solid(cx,cz,cross?.55:len,cross?len:.55);
  }
  function makeFloor(isTree) {
    return material(canvasTexture(1280,896,(g,w,h)=>{
      const X=x=>x*w/34, Z=z=>z*h/23;
      g.fillStyle=isTree?'#c5b9a1':'#c0b7a5';g.fillRect(0,0,w,h);
      for(let row=0;row<15;row++)for(let col=-1;col<13;col++){
        const xx=col*3.2+(row%2)*1.60,yy=row*1.7;
        const t=range(-6,6),a=isTree?[184,183,171]:[174,179,178];
        g.fillStyle='rgb('+a.map(v=>Math.round(v+t))+')';g.fillRect(X(xx),Z(yy),X(3.2),Z(1.7));
        g.strokeStyle='rgba(76,69,58,.24)';g.lineWidth=1.05;
        g.strokeRect(X(xx)+.6,Z(yy)+.6,X(3.2),Z(1.7));
      }
      function earthPath(){
        g.beginPath();
        if(!isTree){g.moveTo(X(34),Z(3.7));g.bezierCurveTo(X(25),Z(5),X(21),Z(7),X(18),Z(13));g.bezierCurveTo(X(16),Z(17),X(17.6),Z(20),X(11),Z(23));g.lineTo(w,h);g.lineTo(w,0);}
        else {g.moveTo(X(34),Z(3));g.bezierCurveTo(X(26),Z(3.6),X(25),Z(3.4),X(19),Z(5));g.bezierCurveTo(X(17),Z(7),X(19),Z(11),X(16.1),Z(14));g.lineTo(X(34),Z(16.3));}
        g.closePath();
      }
      g.save();earthPath();g.fillStyle=isTree?'#9b9572':'#917d69';g.fill();
      g.lineWidth=2;g.strokeStyle='rgba(94,73,53,.35)';g.stroke();g.clip();
      for(let i=0;i<54000;i++){
        g.fillStyle=pick(['rgba(88,67,47,.21)','rgba(223,202,154,.36)','rgba(136,137,83,.42)','rgba(110,91,69,.24)']);
        g.fillRect(random()*w,random()*h,range(.8,4.3),range(.7,2.5));
      }
      for(let i=0;i<430;i++){
        const x=random()*w,y=random()*h;
        g.fillStyle=pick(['rgba(133,99,42,.52)','rgba(120,130,70,.54)','rgba(203,152,65,.48)']);
        g.beginPath();g.ellipse(x,y,range(1.2,3.8),range(.75,1.7),random()*PI,0,TAU);g.fill();
      }
      g.restore();
      // Faded aggregate, hairline joints and damp marks remain visible close to the ground.
      for(let i=0;i<55;i++){
        let x=random()*w,y=random()*h;g.strokeStyle='rgba(91,79,65,'+range(.065,.18)+')';g.lineWidth=range(.5,1.0);g.beginPath();g.moveTo(x,y);
        for(let k=0;k<5;k++){x+=range(-10,14);y+=range(-4,11);g.lineTo(x,y);}g.stroke();
      }
      const treeX=isTree?25:32,treeZ=isTree?8.2:19;
      for(let i=0;i<2300;i++){
        const angle=random()*TAU,rad=Math.sqrt(random()),x=treeX-2+Math.cos(angle)*rad*6.3,z=treeZ+1.7+Math.sin(angle)*rad*4.95;
        g.fillStyle='rgba(45,56,40,'+range(.014,.058)+')';g.beginPath();g.ellipse(X(x),Z(z),range(3,11),range(2,7),random()*PI,0,TAU);g.fill();
      }
      noise(g,w,h,14);
    }));
  }
  emit(plane,-21,-.018,.5,34.3,23.25,1,0xffffff,-PI/2,0,0,makeFloor(false),false);
  emit(plane,21,-.018,.5,34.3,23.25,1,0xffffff,-PI/2,0,0,makeFloor(true),false);
  facade(-21,-11,34,0);
  facade(-38,.5,23,-0+PI/2);
  facade(21,-11,34,0,{plain:true,high:6.1});
  facade(38,.5,23,-PI/2);
  for(const s of [-1,1]) {
    const x=s*4,angle=s>0?PI/2:-PI/2;
    facade(x,-4,14,angle,{style:1});
    facade(x,9.15,5.7,angle,{style:2});
    // A low foreground parapet keeps the camera's view into the yard unobstructed.
    group(s*21,0,12.15,0,()=>{
      box(0,.39,0,34,.78,.54,0xc9b5a0,0,0,0,stone,2.8);
      box(0,.79,0,34,.10,.61,0xe4d5b6); 
    });
    ctx.solid(s*21,12.19,34,.45);
  }
  const drainFrame=0x756e61,iron=0x55574f;
  function drain(x,z){
    box(x,.009,z,.90,.025,.64,drainFrame);box(x,.029,z,.79,.024,.53,iron);
    for(let i=-3;i<=3;i++)box(x+i*.1,.047,z,.035,.02,.48,0x878477);
    box(x,.048,z,.75,.024,.02,0x8b8678);
  }
  drain(-28,7.1);drain(-26.3,7.1);drain(12.1,6.6);
  const softShadow=material(canvasTexture(96,96,(g,w,h)=>{
    let r=g.createRadialGradient(w/2,h/2,w*.05,w/2,h/2,w/2);
    r.addColorStop(0,'rgba(71,52,35,.47)');r.addColorStop(.6,'rgba(72,62,47,.28)');r.addColorStop(1,'rgba(82,68,48,0)');
    g.fillStyle=r;g.fillRect(0,0,w,h);
  }),{transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
  function shadow(x,z,w,d){emit(plane,x,.021,z,w,d,1,0xffffff,-PI/2,0,0,softShadow,false);}
  function labelTexture(text,bg,fg,size=56){
    const tex=canvasTexture(256,104,(g,w,h)=>{
      g.fillStyle=bg;g.fillRect(0,0,w,h);g.strokeStyle=fg;g.lineWidth=3;g.strokeRect(6,6,w-12,h-12);
      g.fillStyle=fg;g.font='bold '+size+'px Georgia,serif';g.textAlign='center';g.textBaseline='middle';g.fillText(text,w/2,h*.54,w-20);
      noise(g,w,h,9);
    });
    return material(tex);
  }
  const badge213=labelTexture('213','#245a51','#f8e8a8');
  const woodTex=canvasTexture(128,128,(g,w,h)=>{
    g.fillStyle='#ead5ad';g.fillRect(0,0,w,h);
    for(let i=0;i<120;i++){
      const x=random()*w,y=random()*h;g.strokeStyle='rgba(119,77,40,'+range(.04,.22)+')';g.lineWidth=range(.3,1.6);
      g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+range(-1,1),y+12,x-1,y+22,x+range(-2,2),y+range(20,63));g.stroke();
    }
    noise(g,w,h,10);
  },true);
  const wood=material(woodTex);
  function plank(x,y,z,w,h,d,c,rx=0,ry=0,rz=0){box(x,y,z,w,h,d,c,rx,ry,rz,wood,1.5);}
  function train(){
    const mint=0x67a696, cyan=0x76b8b1, cream=0xeee6bd, yellow=0xe0bb67, lavender=0xb695b0,
      blue=0x688f9b,red=0xc57260,dark=0x454b45;
    const x=-32.4;
    for(const [i,z] of [4,.7,-2.6].entries()){
      shadow(x,z,3.45,3.75);
      group(x,0,z,0,()=>{
        box(0,.24,0,2.10,.18,3.03,0x4b4b42);
        for(const side of [-1,1])for(const zz of [-.94,.91]){
          const xx=side*.94;
          rod(xx-.1,.365,zz,xx+.1,.365,zz,.323,.323,0x333936,18);
          torus(xx+side*.103,.365,zz,.215,.085,0x454b45,0,PI/2);
          rod(xx,.365,zz,xx+side*.125,.365,zz,.142,.142,i===0?yellow:mint,16);
          rod(xx,.365,zz,xx+side*.144,.365,zz,.057,.057,cream,12);
        }
        plank(0,.57,0,2.04,.13,2.81,cream);
        for(const side of [-1,1]){
          plank(side*.94,.76,0,.13,.30,2.75,[cyan,cream,mint][i]);
          for(const zz of [-1.14,1.06]) {
            plank(side*.91,1.32,zz,.105,1.46,.105,pick([mint,blue,yellow]));
            box(side*.91,1.98,zz,.18,.12,.18,cream);
          }
          plank(side*.95,1.34,-.27,.082,.082,1.62,[mint,yellow,cyan][i]);
        }
        for(const zz of [-.63,.62]){
          plank(0,.84,zz,1.66,.14,.42,[yellow,lavender,cyan][i]);
          plank(0,1.03,zz-.19,1.67,.32,.1,[lavender,cyan,yellow][i]);
        }
        box(0,2.04,0,2.22,.11,2.78,[mint,red,mint][i]);
        // Painted strips on the passenger cars are visible from above and through the openings.
        for(let b=0;b<8;b++){
          plank(0,2.105,-1.18+b*.333,2.2,.05,.324,i===0?mint:[cream,mint,lavender,cyan,yellow,cream,red,mint][(b+i)%8]);
        }
        if(i===0){
          box(0,.98,1.09,1.88,.70,.49,lavender);
          box(0,1.36,1.08,1.88,.077,.52,cream);
          box(0,.65,1.71,2.06,.14,.96,mint);
          rod(0,1.04,1.33,0,1.04,2.02,.365,.365,blue,18);
          rod(0,1.04,2.007,0,1.04,2.045,.31,.31,0x47564f,18);
          rod(0,1.36,1.8,0,1.69,1.8,.1,.13,dark);
          rod(0,1.66,1.8,0,1.74,1.8,.157,.16,dark);
          rod(0,1.18,2.04,0,1.18,2.085,.108,.108,0xe9ca81,12);
          for(const xx of [-.76,-.38,0,.38,.76])rod(xx,.49,2.06,xx*.75,.26,2.27,.045,.045,dark,6);
          for(const side of [-1,1])emit(plane,side*.952,1.04,1.05,.38,.19,1,0xffffff,0,side*PI/2,0,badge213,false);
        }else{
          box(0,.88,-1.21,1.90,.51,.11,[cyan,cream,lavender][i]);
          for(let j=0;j<7;j++)plank(-.77+j*.255,.83,-1.282,.23,.36,.05,[cyan,cream,yellow,lavender,mint,red,cyan][j]);
        }
        if(i<2)box(0,.36,-1.64,.36,.12,.46,0x63594a);
      });
      ctx.ground(x,z,2.00,2.70,()=>.60);
    }
    ctx.spot({id:'tren',x:-31.04,z:3.65,label:'Subir al tren',radius:3.15});
  }
  train();
  function playTower(x,z,green){
    const post=green?0x786446:0xb08962, darkWood=0x866446, top=1.57;
    group(x,0,z,0,()=>{
      shadow(0,.8,3.54,5.6);
      for(const xx of [-.91,.91])for(const zz of [-.78,.78]){
        plank(xx,1.57,zz,.135,3.14,.135,post);
        box(xx,.12,zz,.17,.22,.17,0x756c57);
      }
      for(let j=0;j<11;j++)plank(-.84+j*.168,top-.071,0,.162,.144,1.75,0xd1ab77);
      for(const zz of [-.79,.79])plank(0,top-.20,zz,1.99,.24,.14,darkWood);
      for(const xx of [-.91,.91]){
        plank(xx,2.38,0,.095,.1,1.65,post);
        plank(xx,1.92,0,.09,.11,1.65,post);
        for(let j=-3;j<=3;j++)plank(xx,2.11,j*.21,.07,.46,.11,green?0xb18c63:0xc8a270);
      }
      for(let j=0;j<7;j++)plank(-.75+j*.25,2.06,-.81,.22,.95,.095,green?0x7c9a74:0xbd946b);
      plank(0,2.58,-.81,1.90,.10,.13,post);
      // Slatted gable, individually corrugated roof boards, ridge and fascia.
      const roofY=3.12;
      for(const side of [-1,1]){
        const angle=side*.46;
        const col=green?0x527f62:0x976c4d;
        box(side*.59,roofY+.18,0,1.36,.13,2.37,col,0,0,-angle);
        for(let j=0;j<12;j++){
          box(side*.59,roofY+.256,-1.09+j*.197,1.36,.034,.037,green?0x6b9776:0xb98a5e,0,0,-angle);
        }
        for(const zz of [-1.16,1.16])plank(side*.59,roofY+.11,zz,1.36,.15,.092,green?0x51765d:0xa67c56,0,0,-angle);
      }
      rod(0,roofY+.51,-1.23,0,roofY+.51,1.23,.076,.076,green?0x638568:0x8a664b,7);
      for(let j=-3;j<=3;j++)plank(j*.207,3.1+(1-Math.abs(j)/4)*.115,-1.103,.198,.16+(1-Math.abs(j)/4)*.29,.059,post);
      // Ladder attached to the side. The front opening feeds the slide.
      for(const zz of [-.50,.50])rod(1.57,.07,zz,.92,1.76,zz,.061,.061,post);
      for(let j=1;j<=6;j++){
        const t=j/6.9;
        rod(1.57-.65*t,.07+1.69*t,-.5,1.57-.65*t,.07+1.69*t,.50,.050,.050,green?0xa6855b:0xc3a278);
      }
      // Gentle run-out at the bottom and a raised rim on each side.
      const pts=[[.77,1.57],[1.08,1.53],[1.36,1.42],[2.8,.43],[3.45,.16],[3.80,.115],[4.08,.115]];
      for(let k=1;k<pts.length;k++){
        const [za,ya]=pts[k-1],[zb,yb]=pts[k],len=Math.hypot(zb-za,yb-ya),theta=Math.atan2(ya-yb,zb-za);
        box(0,(ya+yb)/2-.032,(za+zb)/2,1.13,.066,len+.01,green?0x9ba994:0xb7b6a5,theta);
        for(const xx of [-.58,.58])rod(xx,ya+.097,za,xx,yb+.097,zb,.066,.066,green?0x758d78:0x9f8e75,10);
      }
      for(const xx of [-.59,.59]){
        rod(xx,1.62,.78,xx,1.94,.78,.046,.046,post);
        rod(xx,1.94,.78,xx,1.63,1.33,.047,.047,post);
      }
    });
    for(const dx of [-.91,.91])for(const dz of [-.78,.78])ctx.solid(x+dx,z+dz,.17,.17);
    ctx.ground(x,z,1.9,1.7,()=>top);
    ctx.ground(x+1.22,z,.8,1.15,(px)=>clamp((1.63-(px-x))/.74,0,1)*top);
    ctx.ground(x,z+2.42,1.18,3.4,(_px,pz)=>{
      const a=pz-z;
      if(a<1.1)return 1.57-(a-.78)*.14;
      if(a<2.80)return Math.max(.43,1.53-(a-1.08)*.64);
      if(a<3.45)return .43-(a-2.80)*.416;
      return .115;
    });
  }
  playTower(-18.6,-7.22,false);playTower(11.5,-6.1,true);
  ctx.spot({id:'tobogan',x:-18.6,z:-5.75,label:'Tirarse por el tobogán',radius:3.2});
  ctx.spot({id:'casita',x:11.5,z:-4.75,label:'Jugar en la casita',radius:3.15});
  function tyres(){
    for(const [idx,z] of [4.8,3.68,2.56].entries()){
      const x=-12.5, r=.58,t=.16,c=[0xbb5645,0x66845c,0xb75649][idx];
      shadow(x,z,1.86,.72);
      torus(x,.015,z,r,t,0x45463c,0,0,0,PI);
      for(let j=0;j<=15;j++){
        const a=PI*j/16,mid=a+PI/32;
        rod(x+r*Math.cos(a),.015+r*Math.sin(a),z,x+r*Math.cos(a+PI/16),.015+r*Math.sin(a+PI/16),z,.165,.165,(j<4||j>12)?0x5a5042:c,10);
        if(j%2===0)rod(x+(r+.157)*Math.cos(mid),.015+(r+.157)*Math.sin(mid),z-.075,x+(r+.155)*Math.cos(mid),.015+(r+.155)*Math.sin(mid),z+.075,.014,.014,0x746456,5);
      }
      ctx.ground(x,z,1.44,.32,(px)=>Math.sqrt(Math.max(0,.74**2-(px-x)**2)));
    }
    ctx.spot({id:'ruedas',x:-12.5,z:3.7,label:'Saltar los neumáticos',radius:2.55});
  }
  tyres();
  function ramp(){
    const x=25.5,z=5.3, red=0xa64d46;
    const tones=[0xc5936f,0x8e9e76,0xccae74,0xa88172,0x85a090,0xc68d7d,0xb6a988];
    group(x,0,z,0,()=>{
      shadow(0,0,8.4,3.2);
      for(const zz of [-1.0,1.0]){
        rod(-3.48,.075,zz,3.48,.075,zz,.055,.055,red);
        for(const dx of [-3.47,3.47]){
          rod(dx,.09,zz,0,.94,zz,.064,.064,red);
          rod(dx*.48,.09,zz,dx*.48,.54,zz,.04,.04,red);
        }
        rod(0,.09,zz,0,.93,zz,.048,.048,red);
      }
      for(const dx of [-3.48,0,3.48])rod(dx,.08,-1.04,dx,.08,1.04,.056,.056,red);
      for(let i=0;i<30;i++){
        const xx=-3.37+i*.232,yy=.10+.825*(1-Math.abs(xx)/3.48);
        plank(xx,yy,0,.235,.085,1.94,tones[(i+Math.floor(i/7))%tones.length],0,0,xx<0?.232:-.232);
      }
      for(const zz of [-.987,.987])for(const side of [-1,1])rod(0,.951,zz,side*3.49,.108,zz,.044,.044,0xc26152);
    });
    ctx.ground(x,z,7.03,2.05,(px)=>.14+.825*(1-Math.abs(px-x)/3.52));
    ctx.spot({id:'rampa',x,z,label:'Cruzar la rampa',radius:3.9});
  }
  ramp();
  // The low metal crawl frame and tunnel are distinct from the timber slide behind it.
  group(15.45,0,-2.35,.09,()=>{
    shadow(0,0,2,4.2);const lilac=0x987a88;
    for(const zz of [-1.25,-.4,.4,1.25]){
      rod(-.51,.13,zz,-.51,.76,zz,.034,.034,lilac);
      rod(.51,.13,zz,.51,.76,zz,.034,.034,lilac);
      rod(-.51,.13,zz,.51,.13,zz,.035,.035,lilac);
      torus(0,.76,zz,.51,.035,lilac,0,0,0,PI);
    }
    for(const xx of [-.51,.51])for(const yy of [.13,.75])rod(xx,yy,-1.25,xx,yy,1.25,.045,.045,lilac);
  });
  group(13.1,0,-3.53,0,()=>{
    const tan=0xaa9085;
    for(const zz of [-.51,-.29,-.08,.13,.34,.54]){
      torus(0,.66,zz,.56,.021,0x8e7969);
    }
    // An open cylindrical tunnel with a gravel floor through it.
    const pipe=geometry('playPipe',()=>new T.CylinderGeometry(.56,.56,1.40,24,1,true));
    const inner=material(plasterTex,{side:T.DoubleSide});
    emit(pipe,0,.66,0,1,1,1,tan,PI/2,0,0,inner);
    for(const zz of [-.71,.71])torus(0,.66,zz,.55,.054,0x9a7a71);
    for(const xx of [-.40,.40])plank(xx,.18,0,.17,.32,1.5,0x967969);
  });
  const leavesMaterial=[];
  for(let species=0;species<3;species++){
    const t=canvasTexture(256,256,(g,w,h)=>{
      g.lineCap='round';
      const tones=species===1?['#637545','#778755','#879450','#556d47','#99a35e','#738d53']:
        species===2?['#77815c','#9ba079','#858f66','#647a59','#7b8f76']:
          ['#69823b','#81964b','#9aa955','#5b763b','#799342','#93a850','#576f32'];
      function leaf(x,y,len,angle){
        g.save();g.translate(x,y);g.rotate(angle);const a=len*.25;
        g.fillStyle=pick(tones);g.beginPath();g.moveTo(0,0);
        g.quadraticCurveTo(-a,-len*.46,0,-len);g.quadraticCurveTo(a*1.5,-len*.42,0,0);g.fill();
        if(random()<.54){g.strokeStyle='rgba(218,214,127,.29)';g.lineWidth=.65;g.beginPath();g.moveTo(0,0);g.lineTo(0,-len*.82);g.stroke();}
        g.restore();
      }
      function spray(x,y,len,angle,level){
        const X=x+Math.sin(angle)*len,Y=y-Math.cos(angle)*len;
        g.strokeStyle=level>1?'#6b7051':'#787b4e';g.lineWidth=level*1.15+.45;
        g.beginPath();g.moveTo(x,y);g.quadraticCurveTo((x+X)*.5+4,(y+Y)*.5,X,Y);g.stroke();
        if(level===0){
          for(let j=1;j<=5;j++)for(const sign of [-1,1]){
            const k=.1+j*.15;leaf(x+(X-x)*k,y+(Y-y)*k,range(5,12),angle+sign*range(.52,1.03));
          }
          leaf(X,Y,range(7,12),angle);
        }else{
          for(let j=0;j<4;j++){
            const k=.31+j*.19;
            for(const sign of [-1,1])spray(x+(X-x)*k,y+(Y-y)*k,len*range(.32,.57),angle+sign*range(.45,1.10),level-1);
          }
        }
      }
      spray(125,224,124,-.13,2);spray(135,204,100,.48,2);
    });
    const m=material(t,{side:T.DoubleSide,alphaTest:.28});
    leavesMaterial.push(m);
  }
  function leafTuft(x,y,z,size,kind=0,shade=0xffffff) {
    const yaw=random()*PI;
    for(let j=0;j<3;j++){
      const a=yaw+PI*j/3;
      emit(plane,x+range(-.08,.08)*size,y,z+range(-.08,.08)*size,size*1.22,size,1,shade,range(-.35,.35),a,range(-.65,.65),leavesMaterial[kind],true);
    }
  }
  function tree(x,z,s=1,kind=0,solid=true){
    const bark=kind===2?[0x81816b,0x8e8972,0x7b7963]:[0x726755,0x8b7760,0x81745f,0x9a886d];
    group(x,0,z,0,()=>{
      shadow(0,0,3.8*s,3.1*s);
      for(let i=0;i<8;i++){
        const a=TAU*i/8;rod(0,.51*s,0,Math.sin(a)*.93*s,.038,Math.cos(a)*.84*s,.23*s,.047*s,pick(bark));
      }
      rod(0,.06,0,.1*s,1.65*s,-.09*s,.40*s,.31*s,pick(bark),12);
      rod(.1*s,1.65*s,-.09*s,.43*s,3.30*s,.05*s,.31*s,.21*s,pick(bark),10);
      for(let j=0;j<20;j++){
        const a=random()*TAU,yy=range(.13,1.42)*s,rr=(.40-yy/s*.052)*s;
        const xx=Math.sin(a)*rr+.10*yy/1.65,zz=Math.cos(a)*rr-.09*yy/1.65;
        rod(xx,yy,zz,xx+.022*s,yy+range(.1,.32)*s,zz+.015*s,.014*s,.006*s,pick(bark),4);
      }
      for(let i=0;i<8;i++){
        const a=TAU*i/8+range(-.2,.2),h=range(1.65,3.0)*s,dx=Math.sin(a),dz=Math.cos(a);
        const ex=dx*range(1.25,1.95)*s,ez=dz*range(1.21,1.95)*s,ey=range(3.6,4.48)*s;
        rod(.16*s,h,-.04*s,ex,ey,ez,.20*s,.096*s,pick(bark),9);
        for(let j=0;j<3;j++){
          const aj=a+(j-1)*.65+range(-.2,.2), tx=ex+Math.sin(aj)*range(.8,1.64)*s,tz=ez+Math.cos(aj)*range(.8,1.64)*s,ty=ey+range(.52,1.35)*s;
          rod(ex,ey,ez,tx,ty,tz,.09*s,.032*s,pick(bark),7);
          for(let k=0;k<3;k++){
            const fx=tx+range(-.67,.67)*s,fz=tz+range(-.67,.67)*s,fy=ty+range(.2,.78)*s;
            rod(tx,ty,tz,fx,fy,fz,.032*s,.013*s,pick(bark),5);
            leafTuft(fx,fy+.25*s,fz,range(1.84,2.67)*s,kind,pick([0xf0f0cf,0xfaf4cc,0xcad6af,0xe3e5bb,0xd3dfb7]));
          }
        }
      }
      // A second, lower skirt follows the weeping tips of outer branches.
      for(let k=0;k<17;k++){
        const a=k*2.39996,dx=Math.sin(a),dz=Math.cos(a),rad=range(2.38,3.48)*s;
        const bx=dx*rad,bz=dz*rad,ey=range(3.12,4.10)*s,tx=bx+dx*.26*s,tz=bz+dz*.27*s;
        rod(bx*.75,4.62*s,bz*.75,tx,ey,tz,.056*s,.014*s,pick(bark),6);
        for(let j=0;j<3;j++){
          const size=range(1.17,1.74)*s;
          emit(plane,tx+range(-.23,.23)*s,ey+.07*s,tz+range(-.23,.23)*s,size*1.17,size,1,pick([0xd2d9b2,0xe7e6bc,0xc7d5a8]),range(-.32,.32),a+j*PI/3,PI+range(-.45,.45),leavesMaterial[kind]);
        }
      }
      for(let k=0;k<36;k++){
        const a=random()*TAU,rad=Math.sqrt(random())*2.6*s;
        leafTuft(Math.sin(a)*rad,range(5.05,6.06)*s+(.25*s)*(1-rad/(2.6*s)),Math.cos(a)*rad,range(1.91,2.70)*s,kind,pick([0xf6eeb9,0xe4e5b4,0xf9efc8,0xd2dfa9]));
      }
    });
    if(solid)ctx.solid(x,z,.75*s,.75*s);
  }
  function bush(x,z,s=1,kind=0){
    group(x,0,z,0,()=>{
      shadow(0,0,1.45*s,1.10*s);
      for(let i=0;i<12;i++){
        const a=i*2.4,rad=Math.sqrt(random())*.46*s,dx=Math.sin(a)*rad,dz=Math.cos(a)*rad;
        rod(0,.06,0,dx,.38*s,dz,.032*s,.013*s,0x84745d,5);
        leafTuft(dx,range(.36,.65)*s,dz,range(.65,1.16)*s,kind,0xdfdfa8);
      }
    });
  }
  function yucca(x,z,h){
    const blades=[0x849156,0x98a05e,0x76865a,0xa9a668,0x889456];
    group(x,0,z,0,()=>{
      shadow(0,0,1.21,1.1);
      rod(0,0,0,.04,h,0,.104,.073,0x967a5d);
      for(let j=0;j<13;j++)torus(.04*j/13,h*j/13,0,.098-j*.002,.013,0xb09670,PI/2);
      for(let j=0;j<48;j++){
        const a=j*2.39996,r=range(.45,1.05),hi=range(-.34,.94);
        const xx=Math.sin(a),zz=Math.cos(a),d=range(.032,.052);
        const points=[0,h,0,xx*r*.48+zz*d,h+hi*.61+.19,zz*r*.48-xx*d,xx*r,h+hi,zz*r,0,h,0,xx*r,h+hi,zz*r,xx*r*.48-zz*d,h+hi*.61+.19,zz*r*.48+xx*d];
        const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.computeVertexNormals();
        emit(g,0,0,0,1,1,1,pick(blades),0,0,0,yuccaMat);
      }
    });
  }
  const yuccaMat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  tree(29,-2.8,1.17,0);
  tree(-7.92,8.72,1.26,1);
  tree(9.08,-8.43,.59,2);
  for(const a of [[34,-8.8,1.0],[32.6,-9,.75],[34.6,-4.6,.78],[18.2,-9.4,.92],[-9.3,-8.83,.94],[-7.7,-9.06,.72],[-35.9,-8.9,.71]])bush(...a);
  yucca(25.6,-.9,1.34);yucca(27.1,-4.22,1.12);
  ctx.spot({id:'arbol',x:28.7,z:-1.65,label:'Bajo el árbol',radius:3.10});
  // Planters, a low bench and a few loose leaves complete the edges of the photographs.
  function flowerBox(x,z,k=1){
    group(x,0,z,0,()=>{
      box(0,.19,0,1.27*k,.36,.57*k,0xbb8971,0,0,0,stone,1.2);
      box(0,.39,0,1.32*k,.091,.62*k,0xce9f7c);
      box(0,.438,0,1.17*k,.022,.5*k,0x705e4c);
      for(let i=0;i<10;i++){
        const xx=range(-.51,.51)*k,zz=range(-.17,.17)*k,hh=range(.49,.82);
        rod(xx,.44,zz,xx,hh,zz,.013,.009,0x6e8053,5);leafTuft(xx,hh,zz,.32,1,0xd5d791);
        if(i%3===0)for(let a=0;a<4;a++)ball(xx+Math.cos(a*1.57)*.043,hh+.10,zz+Math.sin(a*1.57)*.043,.048,.028,.046,0xe2b582);
      }
    });ctx.solid(x,z,1.28*k,.57*k);
  }
  flowerBox(-7.5,-8.90);flowerBox(35.6,-5.8,.9);
  group(34.40,-.002,5.75,-PI/2,()=>{
    for(const xx of [-.85,.85]){box(xx,.25,0,.18,.5,.75,0x978a75);}
    for(let j=0;j<4;j++)plank(0,.53,-.24+j*.155,2.42,.105,.135,0xb18c66);
  });
  // The far side is only a low, out-of-bounds backdrop seen across the reverse view.
  for(const s of [-1,1]){
    group(s*27,-.3,18.5,PI,()=>{
      box(0,2.7,-.5,22,5.4,.64,0xccbea1,0,0,0,plaster,3.1);
      box(0,4.77,-.11,22,.45,.15,0xd1b09a,0,0,0,brick,2.2);
      for(let j=0;j<6;j++)windowBay(-9.25+j*3.70,j,3.2);
      box(0,5.52,0,22,.20,1.11,0xe2d9c2);
      box(0,5.85,-1.1,22.2,.17,3.3,0xe0dfd1,.16,0,0,roof,2.6);
    });
  }
  // Bake static props into local material batches. Collision and interaction volumes stay separate.
  for(const b of batches.values()){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(b.p,3));
    g.setAttribute('normal',new T.Float32BufferAttribute(b.n,3));
    g.setAttribute('color',new T.Float32BufferAttribute(b.c,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2));
    g.setIndex(b.ix);g.computeBoundingSphere();
    const m=new T.Mesh(g,b.mat);m.castShadow=b.shadow;m.receiveShadow=true;
    m.name='Patios · Jardín 213';scene.add(m);
  }
  batches.clear();
}

function buildInterior(ctx) {
  const T = THREE, halfPi = Math.PI / 2, tau = Math.PI * 2;
  const scene = new T.Group();
  scene.name = 'Galería, aula y salón de vitrales';
  ctx.scene.add(scene);
  const paint = new T.MeshLambertMaterial({color:0xffffff});
  const unit = {box:new T.BoxGeometry(1,1,1), egg:new T.SphereGeometry(1,12,8), tube:new T.CylinderGeometry(1,1,1,12), pot:new T.CylinderGeometry(1,.74,1,14)};
  const banks = new Map(), matrix = new T.Object3D();
  // Position the familiar classroom beside the rear corridor.
  let inClass = false;
  const classTransform = new T.Matrix4().makeRotationY(-halfPi).setPosition(8,0,20);
  let seed = 213071;
  function rand() { seed = (Math.imul(seed,1664525) + 1013904223) >>> 0; return seed / 4294967296; }
  function add(type,x,y,z,sx,sy,sz,c,rx=0,ry=0,rz=0,q=null) {
    if (!banks.has(type)) banks.set(type,[]);
    matrix.position.set(x,y,z); matrix.scale.set(sx,sy,sz);
    if (q) matrix.quaternion.copy(q); else matrix.rotation.set(rx,ry,rz);
    matrix.updateMatrix(); const pose=matrix.matrix.clone();if(inClass)pose.premultiply(classTransform);banks.get(type).push([pose,new T.Color(c)]);
  }
  function box(x,y,z,w,h,d,c,rx=0,ry=0,rz=0){add('box',x,y,z,w,h,d,c,rx,ry,rz);}
  function egg(x,y,z,w,h,d,c,rx=0,ry=0,rz=0){add('egg',x,y,z,w,h,d,c,rx,ry,rz);}
  function cyl(x,y,z,r,h,c){add('tube',x,y,z,r,h,r,c);}
  function rod(x,y,z,a,b,d,r,c) {
    const dir = new T.Vector3(a-x,b-y,d-z), len = dir.length(); if (len === 0) return;
    const rot = new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize());
    add('tube',(x+a)/2,(y+b)/2,(z+d)/2,r,len,r,c,0,0,0,rot);
  }
  function solid(x,z,w,d){if(inClass)ctx.solid(8-z,20+x,d,w);else ctx.solid(x,z,w,d);}
  function tex(w,h,fn,repeatX=1,repeatY=1){
    const c=document.createElement('canvas'); c.width=w;c.height=h;fn(c.getContext('2d'),w,h);
    const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
    map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(repeatX,repeatY);map.anisotropy=4;return map;
  }
  const artMaterials = new Map();
  function panel(x,y,z,w,h,map,facing='front',options={}) {
    const key = map.uuid+JSON.stringify(options);
    if (!artMaterials.has(key)) {
      const settings = {map,side:options.two?T.DoubleSide:T.FrontSide,transparent:!!options.alpha,depthWrite:!options.alpha,opacity:options.opacity??1};
      artMaterials.set(key, options.glow? new T.MeshBasicMaterial(settings):new T.MeshLambertMaterial(settings));
    }
    const p = new T.Mesh(new T.PlaneGeometry(w,h),artMaterials.get(key));p.position.set(x,y,z);
    if(facing==='west')p.rotation.y=halfPi;else if(facing==='east')p.rotation.y=-halfPi;else if(facing==='rear')p.rotation.y=Math.PI;
    else if(facing==='floor')p.rotation.x=-halfPi;else if(facing==='ceiling')p.rotation.x=halfPi;
    if(inClass)p.applyMatrix4(classTransform);p.receiveShadow=!options.glow; scene.add(p);return p;
  }
  function mineral(g,n,w,h,alpha){
    for(let i=0;i<n;i++){ const v=rand();g.fillStyle=v>.55?`rgba(251,240,212,${alpha*rand()})`:`rgba(25,27,25,${alpha*rand()})`;g.fillRect(rand()*w,rand()*h,1+2*rand(),1+2*rand()); }
  }
  function floorArt(repsX,repsZ,terrazzo=false) {
    return tex(256,256,(g,W,H)=>{
      g.fillStyle=terrazzo?'#737876':'#c4bca7';g.fillRect(0,0,W,H);
      if(terrazzo){mineral(g,6100,W,H,.55);g.strokeStyle='#59605e';g.lineWidth=2;g.strokeRect(1,1,254,254);return;}
      for(let i=0;i<2;i++)for(let j=0;j<2;j++){
        g.save();g.translate(64+i*128,64+j*128);g.fillStyle='#b5b3a0';g.fillRect(-63,-63,126,126);
        // Four curved leaves enclose a small hydraulic-tile rosette.
        for(let k=0;k<4;k++){
          g.save();g.rotate(k*halfPi);g.lineWidth=4;g.strokeStyle='#8c8d7d';g.beginPath();g.moveTo(2,-53);g.bezierCurveTo(28,-50,34,-18,12,-10);g.bezierCurveTo(16,-25,7,-32,2,-30);g.stroke();
          g.fillStyle='#8c9181';g.beginPath();g.moveTo(6,-46);g.bezierCurveTo(19,-40,25,-25,16,-18);g.bezierCurveTo(20,-31,13,-39,6,-46);g.fill();
          g.strokeStyle='#e2dbc5';g.lineWidth=3;g.beginPath();g.moveTo(-58,-52);g.quadraticCurveTo(-42,-35,-49,-20);g.quadraticCurveTo(-30,-31,-22,-48);g.quadraticCurveTo(-39,-38,-58,-52);g.stroke();g.restore();
        }
        g.rotate(Math.PI/4);g.fillStyle='#888d7f';g.fillRect(-7,-7,14,14);g.fillStyle='#dcd3b7';g.fillRect(-3,-3,6,6);g.restore();
        g.strokeStyle='rgba(108,104,92,.43)';g.lineWidth=1.5;g.strokeRect(i*128+.75,j*128+.75,126.5,126.5);
      }
      mineral(g,4200,W,H,.19);
    },repsX,repsZ);
  }
  function artPaper(index) {
    return tex(224,156,(g,w,h)=>{
      const papers=['#ece6cd','#c1ddcb','#e8d4c3','#b8d7d8','#efe1ad','#e6d9df'];
      g.fillStyle=papers[index%papers.length];g.fillRect(0,0,w,h);
      const colors=['#e4574a','#da9f31','#7b9c59','#5b96b3','#846498','#ce7186'];
      const ink=(i)=>colors[(i+index)%colors.length];
      g.lineCap='round';g.lineJoin='round';
      function line(points,c,thick=3) {g.strokeStyle=c;g.lineWidth=thick;g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();}
      if(index%3===0){
        for(let j=0;j<7;j++){ const x=15+j*32+rand()*9,y=70+rand()*43;line([[x,y],[x+4,139]],'#689060');for(let k=0;k<6;k++){const a=k*tau/6;g.fillStyle=ink(j);g.beginPath();g.ellipse(x+Math.cos(a)*9,y+Math.sin(a)*9,6,8,a,0,tau);g.fill();}g.fillStyle='#d7ad43';g.beginPath();g.arc(x,y,4,0,tau);g.fill();}
      }else if(index%3===1){
        for(let j=0;j<3;j++){const x=23+66*j,y=74+rand()*14;g.fillStyle=ink(j);g.fillRect(x,y,45,47);line([[x-3,y],[x+24,y-23],[x+47,y]],ink(2+j),5);g.fillStyle='#6b856b';g.fillRect(x+9,y+13,10,11);g.fillRect(x+28,y+22,9,24);}line([[2,130],[55,126],[112,132],[168,129],[220,126]],'#6d9062');
      }else{for(let j=0;j<4;j++){const x=23+j*55,y=54+14*rand();g.strokeStyle=ink(j);g.lineWidth=3;g.beginPath();g.arc(x,y,12,0,tau);g.stroke();line([[x,y+13],[x+1,y+47],[x-12,y+67]],ink(j));line([[x+1,y+47],[x+13,y+65]],ink(j));line([[x-18,y+30],[x,y+23],[x+19,y+31]],ink(j));}}
      mineral(g,1000,w,h,.18);
    });
  }
  const papers=Array.from({length:6},(_,i)=>artPaper(i));
  function labelMap(title,sub,fg='#425d51',bg='#e6dfc8') {return tex(480,150,(g,w,h)=>{
    g.fillStyle=bg;g.fillRect(0,0,w,h);g.strokeStyle=fg;g.lineWidth=2;g.strokeRect(8,8,w-16,h-16);
    g.textAlign='center';g.textBaseline='middle';g.fillStyle=fg;g.font='600 45px Georgia, serif';g.fillText(title,w/2,sub?58:76,w-24);
    if(sub){g.font='500 17px sans-serif';g.fillText(sub,w/2,105,w-30);}
  });}
  const wall=0xf0e9d6,trim=0xf7efdc,wood=0x9a7854,dark=0x4c4036,base=0x403b34,cream=0xd0bd9c;
  function wallX(x,z,d,h=4.8,c=wall){box(x,h/2,z,.23,h,d,c);box(x,.11,z,.27,.22,d,base);solid(x,z,.23,d);}
  function wallZ(x,z,w,h=4.8,c=wall){box(x,h/2,z,w,h,.23,c);box(x,.11,z,w,.22,.27,base);solid(x,z,w,.23);}
  function xWindow(x,z,w,dir,classroom=false) {
    const sill=classroom?1.08:.98,top=3.98,f=x+dir*.15;
    box(x,sill/2,z,.23,sill,w,classroom?0x796650:wall);box(x,(top+4.8)/2,z,.23,4.8-top,w,wall);
    box(x,.09,z,.27,.18,w,base);solid(x,z,.23,w);
    box(f,(sill+top)/2,z-w/2,.14,top-sill+.23,.14,cream);box(f,(sill+top)/2,z+w/2,.14,top-sill+.23,.14,cream);
    box(f,top,z,.14,.15,w+.16,trim);box(f,sill,z,.26,.115,w+.25,trim);
    for(const s of [-1,0,1]) box(f,(top+sill)/2,z+s*(w/2-.12),.07,top-sill,.067,trim);
    for(const yf of [sill+.10,top-.66,top-.12])box(f,yf,z,.07,.063,w,trim);
    if(classroom)box(f,2.08,z,.07,.042,w,trim);
  }
  const windowWash = tex(64,128,(g,w,h)=>{const grd=g.createLinearGradient(0,0,w,h);grd.addColorStop(0,'rgba(252,244,206,.22)');grd.addColorStop(.52,'rgba(185,217,215,.055)');grd.addColorStop(1,'rgba(176,207,207,.16)');g.fillStyle=grd;g.fillRect(0,0,w,h);});
  function gallerySide(x,dir){
    // Courtyard doors on each side share an open threshold.
    wallX(x,-10.41,.95);wallX(x,-5.28,.62);wallX(x,.22,.65);wallX(x,2.85,.30);wallX(x,6.16,.32);wallX(x,11.33,1.36);
    for(const [z,w] of [[-7.72,4.45],[-2.56,4.83],[1.61,2.15],[8.51,4.32]]){
      xWindow(x,z,w,dir);panel(x,2.49,z,w-.1,2.86,windowWash,dir>0?'west':'east',{alpha:true,two:true,glow:true});
    }
    box(x,4.30,4.5,.28,1.0,3.0,wall);box(x,3.81,4.5,.34,.10,3.10,trim);
    for(const z of [3.03,5.97]){box(x,1.9,z,.36,3.8,.12,trim);box(x,.13,z,.45,.26,.22,cream);}
  }
  panel(0,.021,.50,8,23,floorArt(9,25),'floor');panel(0,.024,-17.5,16,13,floorArt(18,14),'floor');
  gallerySide(-4,1);gallerySide(4,-1);
  for(const z of [-10.82,-4.85,2.65,10.62]){
    for(const x of [-3.73,3.73]){box(x,2.15,z,.43,4.30,.46,wall);box(x,.19,z,.51,.38,.54,base);box(x,4.14,z,.55,.22,.58,cream);}
    box(0,4.53,z,7.85,.5,.52,wall);box(0,4.27,z,7.55,.09,.54,trim);
  }
  // Ceiling planes are single-sided so an overhead camera can still see the room.
  const flatCeiling=tex(96,96,(g,w,h)=>{g.fillStyle='#e4dfd1';g.fillRect(0,0,w,h);mineral(g,1100,w,h,.026);});
  panel(0,4.82,.5,8,23,flatCeiling,'ceiling');
  for(const side of [-1,1])for(const [n,z] of [-7.6,-6.0,-2.7,-1.2,7.42,9.10].entries()){
    const f=side>0?'east':'west';const x=side*3.81;
    box(x,.62,z,.04,.64,1.36,0xad9170);panel(x-side*.025,.62,z,1.31,.59,papers[(n+(side>0?3:0))%6],f);
  }
  function pot(x,z,size){
    add('pot',x,size*.37,z,size*.45,size*.73,size*.45,0x936b4d);cyl(x,size*.71,z,size*.47,size*.10,0xac815b);cyl(x,size*.76,z,size*.40,size*.04,0x463b30);
    for(let i=0;i<11;i++){const a=i*tau/11, len=.42+.52*rand(), bend=.26+.18*rand(), yy=size*(.95+len*.32),xx=x+size*bend*Math.cos(a),zz=z+size*bend*Math.sin(a);
      rod(x,size*.74,z,xx,yy,zz,size*.02,0x57764d);egg(xx,yy,zz,size*.095,size*len*.48,size*.12,i%2===0?0x537850:0x708e4f,Math.sin(a)*.75,0,-Math.cos(a)*.75);}
    solid(x,z,size*.72,size*.72);
  }
  pot(-3.25,-9.9,.85);pot(3.18,-5.15,.78);pot(-3.17,10.38,.73);
  function swirl(x,y,z,dir){
    const pts=[[x,y,z],[x+dir*.47,y,z],[x+dir*.82,y-.08,z],[x+dir*1.07,y-.48,z]];
    const cx=x+dir*.87,cy=y-.51;
    for(let i=0;i<=10;i++){const a=Math.PI*.12-i*Math.PI*.15, r=.23-i*.013;pts.push([cx+dir*Math.cos(a)*r,cy+Math.sin(a)*r,z]);}
    for(let i=1;i<pts.length;i++)rod(...pts[i-1],...pts[i],.021,0x575346);
  }
  swirl(-3.84,3.37,-3.9,1);swirl(3.84,3.37,-3.9,-1);
  panel(2.69,3.57,-3.9,1.68,.67,labelMap('La galería','Dibujos del jardín','#4b615a','#d9d8b7'),'front',{two:true});
  function opening(z,span,height){
    const gap=4.4;for(const side of [-1,1]){const w=(span-gap)/2;wallZ(side*(gap/2+w/2),z,w,height);box(side*gap/2,1.98,z,.12,3.96,.26,trim);}
    box(0,(3.92+height)/2,z,gap,height-3.92,.23,wall);box(0,3.91,z,gap+.22,.11,.28,trim);
  }
  opening(-11,16,5.26);opening(12,8,4.80);// A second door, directly behind the upside-down chairs, opens into the music room.
  for(const [left,right] of [[-8,-7.72],[-5.43,-2.2],[2.2,8]])wallZ((left+right)/2,-24,right-left,5.26);
  for(const [left,right,height] of [[-7.72,-5.43,3.05],[-2.2,2.2,3.92]]){
    const w=right-left,x=(left+right)/2;box(x,(height+5.26)/2,-24,w,5.26-height,.23,wall);
    box(x,height,-24,w+.12,.12,.28,trim);
    for(const at of [left,right])box(at,height/2,-24,.10,height,.26,trim);
  }
  wallX(-8,-17.5,13,5.26);wallX(8,-17.5,13,5.26);
  function column(x,z){
    box(x,.23,z,.91,.46,.91,0xc9bcaa);box(x,.53,z,.83,.15,.83,trim);cyl(x,.64,z,.42,.09,cream);cyl(x,2.64,z,.33,3.95,wall);
    cyl(x,4.59,z,.39,.13,trim);cyl(x,4.74,z,.46,.18,cream);box(x,4.90,z,1.0,.16,.94,trim);solid(x,z,.8,.8);
  }
  for(const x of [-3.1,3.1])column(x,-23.44);
  for(const x of [-7.76,7.76]){
    box(x,4.80,-17.5,.48,.12,12.9,cream);box(x,4.98,-17.5,.54,.14,13,trim);
    for(let i=0;i<20;i++)box(x,4.67,-23.5+i*.63,.45,.16,.22,cream);
  }
  for(const z of [-23.73,-11.27]){
    box(0,4.98,z,15.77,.14,.48,trim);box(0,4.79,z,15.53,.11,.43,cream);
    for(let i=0;i<23;i++)box(-7.26+i*.66,4.68,z,.25,.14,.40,cream);
  }
  const stained = tex(768,536,(g,w,h)=>{
    g.fillStyle='#b3cbd1';g.fillRect(0,0,w,h);
    const cells=20,rows=14,dx=w/cells,dy=h/rows;
    const inner=['#b4cbd0','#b4cfd1','#a7c4c7','#bfd3ce','#b2c6cd','#c2cfc7'];
    const edge=['#719b8b','#689082','#8b9a81','#637f89','#b6a478','#827e83'];
    for(let j=0;j<rows;j++)for(let i=0;i<cells;i++){
      const x=i*dx,y=j*dy,depth=Math.min(i,cells-1-i,j,rows-1-j);
      g.fillStyle=depth===0?'#798b81':depth===1?edge[(i+j)%edge.length]:inner[Math.floor(rand()*inner.length)];g.fillRect(x,y,dx,dy);g.strokeStyle=depth<2?'#514f47':'rgba(85,91,83,.70)';g.lineWidth=depth<2?2:1.2;g.strokeRect(x+.5,y+.5,dx-1,dy-1);
      if(depth===1){g.fillStyle=(i+j)%4===0?'#817b91':'#b4b791';g.strokeStyle='#686b5f';g.beginPath();g.moveTo(x+dx*.5,y+3);g.lineTo(x+dx-4,y+dy/2);g.lineTo(x+dx*.5,y+dy-3);g.lineTo(x+4,y+dy/2);g.closePath();g.fill();g.stroke();}
    }mineral(g,21000,w,h,.27);
  });
  panel(0,5.30,-17.5,16,13,flatCeiling,'ceiling');panel(0,5.16,-17.5,12.80,8.72,stained,'ceiling',{glow:true});
  for(const z of [-21.90,-13.1]){box(0,5.13,z,13.14,.18,.18,trim);box(0,5.04,z,13.33,.08,.28,cream);}
  for(const x of [-6.5,6.5]){box(x,5.13,-17.5,.17,.18,8.95,trim);box(x,5.04,-17.5,.29,.08,9.17,cream);}
  for(const x of [-3.2,0,3.2])box(x,5.12,-17.5,.035,.055,8.73,0x89877b);
  for(const z of [-20.4,-17.5,-14.6])box(0,5.12,z,12.80,.055,.035,0x89877b);
  // Open timber leaves frame the passage between the vestibule and the chair hall.
  for(const sign of [-1,1]){
    box(2.03*sign,1.75,-23.00,.12,3.48,1.65,wood);box(1.952*sign,2.15,-23.00,.04,1.91,1.26,0xaac1b7);
    box(1.927*sign,2.13,-23.0,.032,.068,1.28,cream);box(1.927*sign,2.13,-23.0,.032,1.93,.052,cream);
    box(1.909*sign,1.32,-22.37,.075,.21,.05,0xc7a367);
  }
  function globe(x,z){rod(x,2.87,z-.21,x,2.87,z+.14,.071,0x775f3d);cyl(x,2.94,z+.13,.17,.15,0x9d8257);egg(x,3.18,z+.13,.28,.28,.28,0xffeac4);}
  globe(-4.05,-23.6);globe(4.05,-23.6);
  function framed(x,y,z,w,h,map,face='front'){
    const front=face==='front'||face==='rear',s=(face==='front'||face==='west')?1:-1;
    box(x,y,z,front?w:.09,h,front?.09:w,0x785e48);
    panel(x+(front?0:s*.052),y,z+(front?s*.052:0),w-.12,h-.12,map,face);
  }
  framed(-4.42,2.12,-23.75,1.37,1.12,papers[1]);framed(4.54,2.13,-23.75,1.67,.91,papers[5]);
  function bench(x,z,len){box(x,.55,z,.64,.14,len,0x986e51);box(x-.22,.79,z,.12,.40,len,0x8c684a);for(const dz of [-len*.40,len*.40])box(x,.26,z+dz,.58,.52,.23,0x987152);solid(x,z,.74,len);}
  bench(-6.02,-17.65,7.51);bench(6.55,-17.90,6.85);
  function chair(x,z,y,c,stacked=false){
    const dir=stacked?-1:1;
    box(x,y+.36*dir,z,.47,.07,.48,c);box(x,y+.57*dir,z+.20,.46,.32,.072,c,-dir*.10);
    for(const s of [-1,1]){
      for(const q of [-1,1])rod(x+s*.18,y+.35*dir,z+q*.17,x+s*.215,y+.01*dir,z+q*.205,.025,c);
      rod(x+s*.16,y+.38*dir,z+.18,x+s*.16,y+.66*dir,z+.22,.022,c);
    }
  }
  // Chairs are turned over on the two long tables as in the hall photograph.
  for(const [i,x] of [-4.87,-3.73].entries()){
    box(x,.78,-17.65,.94,.11,7.5,0xb39582);for(const dz of [-3.15,0,3.15])box(x,.38,-17.65+dz,.64,.75,.17,0x96694c);
    solid(x,-17.65,.98,7.5);for(let j=0;j<9;j++)chair(x,-20.75+j*.78,1.5,i===0?0x588c50:0x497398,true);
  }
  for(const x of [-7.78,7.78])for(const z of [-18.80,-14.52]){
    const inward=x<0?1:-1;box(x,2.13,z,.10,3.24,2.1,cream);box(x+inward*.061,2.14,z,.035,2.87,1.82,0x89908a);
    for(const y of [1.42,2.84])box(x+inward*.09,y,z,.06,.10,1.91,wood);
    box(x+inward*.09,2.10,z,.06,2.84,.085,wood);
  }
  function lamp(x,z,y){rod(x,4.76,z,x,y+.19,z,.017,0x716a59);cyl(x,y+.13,z,.17,.10,0xb6b39d);egg(x,y,z,.22,.19,.22,0xf4e2b4);}
  lamp(0,-6.25,4.10);lamp(0,6.40,4.10);
  inClass=true;
  opening(12,14,4.80);panel(0,.023,17.5,14,11,floorArt(21,16,true),'floor');
  // Classroom. Warm dado, tall timber windows, small white work tables and chair stacks.
  wallX(7,17.5,11);wallZ(0,23,14);wallX(-7,12.48,.96);wallX(-7,16.95,.64);wallX(-7,22.29,1.42);
  box(6.855,1.00,17.5,.05,1.73,10.93,0x79634e);box(0,1.00,22.855,13.85,1.73,.05,0x79634e);
  for(const [z,w] of [[14.8,3.68],[19.42,4.34]]){
    xWindow(-7,z,w,1,true);
    const outlook=tex(256,256,(g,W,H)=>{
      const sky=g.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#d3e5e2');sky.addColorStop(.64,'#e0e5cc');sky.addColorStop(1,'#b1c09a');g.fillStyle=sky;g.fillRect(0,0,W,H);
      for(let i=0;i<165;i++){const x=rand()*W,y=H*.54+rand()*H*.55;g.fillStyle=['rgba(106,141,107,.37)','rgba(132,154,111,.34)','rgba(174,183,132,.53)'][i%3];g.beginPath();g.arc(x,y,4+12*rand(),0,tau);g.fill();}mineral(g,1300,W,H,.19);
    });
    panel(-7.06,2.47,z,w-.10,2.83,outlook,'west',{glow:true,two:true});
    rod(-6.67,4.13,z-w/2-.17,-6.67,4.13,z+w/2+.17,.033,0x7f674c);
    for(const dir of [-1,1])for(let f=0;f<4;f++){
      const zz=z+dir*(w/2-.04-f*.083);box(-6.66-.055*(f%2),2.61+f*.025,zz,.11,2.97-f*.05,.12,[0xb28a59,0xc09a64,0xa77b4f,0xc39963][f],dir*.008,0,0);
    }
  }
  for(const x of [-4.65,4.65])box(x,1.0,12.15,4.6,1.73,.05,0x79634e);
  panel(0,4.82,17.5,14,11,flatCeiling,'ceiling');
  for(const x of [-2.9,2.9]){box(x,4.64,18.0,2.05,.12,.30,0x949787);box(x,4.56,18,1.84,.05,.19,0xf4e9bf);}
  function table(x,z,w,d,i=0){
    box(x,.82,z,w,.077,d,0xf8f4e8);box(x,.755,z,w-.10,.06,d-.10,0xc6aa83);
    for(const s of [-1,1])for(const q of [-1,1]){const xx=x+s*(w/2-.095),zz=z+q*(d/2-.095);cyl(xx,.383,zz,.039,.76,[0xb6774a,0x91845b,0x64777a,0x996b4b][(i+(s+q+2)/2)%4]);cyl(xx,.045,zz,.045,.073,0x55584e);}
    solid(x,z,w,d);
  }
  table(-1.06,17.62,1.55,2.52,0);table(3.84,16.78,1.56,2.34,1);table(2.84,20.20,2.55,1.05,0);table(-4.44,20.34,2.36,1.13,2);
  for(const [i,c] of [0x568551,0xba8e3a,0xc06e4a,0xb8768b,0x608099,0x786d9c].entries())chair(6.19,18.12,.06+i*.18,c);
  for(const [i,c] of [0xa17f9a,0x5c8653,0xba9449,0xb76550].entries())chair(6.20,18.9,i*.18,c);
  solid(6.15,18.52,.64,1.43);
  box(4.82,.87,22.35,1.93,1.73,.60,0xb5a184);for(const s of [-1,1]){const x=4.82+s*.46;box(x,.89,22.02,.87,1.50,.07,0xc44e3b);box(x,.89,21.975,.72,1.32,.035,0xe7dfc6);box(x-s*.25,.87,21.943,.06,.16,.08,0x99664a);}solid(4.82,22.35,1.93,.60);
  for(const [i,z] of [15.28,19.6,21.20].entries())framed(6.82,2.31,z,1.28,.88,papers[i+2],'east');
  for(const z of [19.6]){
    box(-6.08,.10,z,1.04,.14,2.75,0x967352);box(-6.08,.65,z,1.04,.13,2.75,0xa5815b);for(const q of [-1,1])box(-6.08,.36,z+q*1.29,1.04,.64,.085,0x8d6b4a);solid(-6.08,z,1.04,2.75);
    for(let j=0;j<6;j++){const c=[0x9e6550,0x688992,0xd1a963,0x809259][j%4];box(-6.02,.265,z-1.09+j*.19,.53,.27,.13,c,rand()*.12,0,0);}
  }
  inClass=false;
  // Aquarium. The autumn gold fish and the speckled companion have separate moving tails.
  const ax=-3.15,az=-31.4,aw=2.83,ad=1.20,ay=.97,ah=1.22;
  box(ax,.45,az,aw-.07,.85,ad-.08,0x845f45);box(ax,.10,az,aw+.06,.15,ad+.04,0x665441);
  for(const s of [-1,1]){box(ax+s*.676,.46,az+.574,1.26,.61,.05,0x9b7b56);box(ax+s*.14,.49,az+.614,.055,.12,.06,0xb7a382);}
  box(ax,.92,az,aw+.12,.10,ad+.09,0x655949);box(ax,1.026,az,aw-.04,.10,ad-.04,0x83745e);solid(ax,az,aw,ad);
  const tankMaterial= new T.MeshPhongMaterial({color:0xc6f4ee,transparent:true,opacity:.095,shininess:60,specular:0x96c8c3,side:T.DoubleSide,depthWrite:false});
  for(const side of [-1,1]){
    const pane=new T.Mesh(new T.BoxGeometry(aw,ah,.018),tankMaterial);pane.position.set(ax,ay+ah/2,az+side*ad/2);pane.renderOrder=7;scene.add(pane);
    const end=new T.Mesh(new T.BoxGeometry(.018,ah,ad),tankMaterial);end.position.set(ax+side*aw/2,ay+ah/2,az);end.renderOrder=7;scene.add(end);
    box(ax,ay+ah,az+side*ad/2,aw+.04,.043,.036,0x8eaaa0);box(ax+side*aw/2,ay+ah,az,.037,.043,ad,0x8eaaa0);
    for(const q of [-1,1])box(ax+side*aw/2,ay+ah/2,az+q*ad/2,.024,ah,.024,0x9eb6a9);
  }
  const tankBack=tex(256,128,(g,w,h)=>{
    const l=g.createLinearGradient(0,0,0,h);l.addColorStop(0,'#d7e5d9');l.addColorStop(.32,'#b4d0c1');l.addColorStop(1,'#749985');g.fillStyle=l;g.fillRect(0,0,w,h);
    for(let i=0;i<150;i++){g.strokeStyle='rgba(227,239,206,.10)';g.lineWidth=1+rand()*3;g.beginPath();let x=rand()*w,y=rand()*h;g.moveTo(x,y);g.bezierCurveTo(x+12,y-7,x+15,y+7,x+27,y+3);g.stroke();}
  });
  panel(ax,ay+ah*.51,az+ad/2-.013,aw-.06,ah-.05,tankBack,'rear',{glow:true});
  for(let i=0;i<170;i++){
    const x=ax+(rand()-.5)*(aw-.13),z=az+(rand()-.5)*(ad-.12),r=.025+rand()*.036;
    egg(x,1.076+.026*rand(),z,r,.021+rand()*.025,r*.83,[0xb3946c,0x645948,0xc5aa7c,0x8d7a5e,0x504e44,0xb9aa93][i%6]);
  }
  for(const [x,z,r] of [[-.93,.16,.23],[.47,.2,.27],[.96,-.28,.21],[-.49,-.28,.17]])egg(ax+x,1.10+r*.35,az+z,r,r*.67,r*.72,0x555b51,.12,.2,.04);
  const algaePos=[],algaeColor=[];
  for(const [xx,zz,n] of [[-1.10,-.14,15],[.95,-.1,13],[.14,-.32,11],[-.49,-.32,8]]){
    for(let i=0;i<n;i++){
      const x=ax+xx+(rand()-.5)*.22,z=az+zz+(rand()-.5)*.20,h=.23+rand()*.65,dx=(rand()-.5)*.27,dz=(rand()-.5)*.24,span=.029+rand()*.022;
      const a=rand()*tau,color=new T.Color([0x547b4d,0x779a53,0x829f58,0x63884b][i%4]);let last;
      for(let j=0;j<=6;j++){
        const f=j/6,rad=span*(Math.sin(Math.PI*f)*.85+.16),px=x+dx*f*f+.043*Math.sin(f*5+a)*f,pz=z+dz*f*f;
        const pair=[[px-rad,1.08+f*h,pz-rad*.32],[px+rad,1.08+f*h,pz+rad*.32]];
        if(last)for(const p of [last[0],last[1],pair[1],last[0],pair[1],pair[0]]){algaePos.push(...p);algaeColor.push(color.r,color.g,color.b);}last=pair;
      }
    }
  }
  const seaweed=new T.BufferGeometry();seaweed.setAttribute('position',new T.Float32BufferAttribute(algaePos,3));seaweed.setAttribute('color',new T.Float32BufferAttribute(algaeColor,3));seaweed.computeVertexNormals();scene.add(new T.Mesh(seaweed,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})));
  function fish(sc,spotted){
    const f=new T.Group(),tailJoint=new T.Group();f.scale.setScalar(sc);scene.add(f);f.add(tailJoint);tailJoint.position.x=-.31;
    const side=spotted?'#79694c':'#c39c59',back=spotted?'#695e49':'#a17d51';
    const skin=tex(128,96,(g,w,h)=>{
      const grad=g.createLinearGradient(0,0,0,h);grad.addColorStop(0,back);grad.addColorStop(.45,side);grad.addColorStop(.82,spotted?'#c6bda1':'#d7c6a0');grad.addColorStop(1,'#e7dbc1');g.fillStyle=grad;g.fillRect(0,0,w,h);
      for(let i=0;i<90;i++){g.strokeStyle='rgba(236,221,176,.25)';g.lineWidth=.7;const x=rand()*w,y=rand()*h;g.beginPath();g.arc(x,y,2+3*rand(),0,2.5);g.stroke();}
      if(spotted)for(let i=0;i<25;i++){g.fillStyle='rgba(61,58,45,.45)';g.beginPath();g.ellipse(rand()*w,rand()*h,1.6+rand()*3,1.7+rand()*4,rand(),0,tau);g.fill();}
    });
    const bodyMat=new T.MeshLambertMaterial({map:skin}),eyeMat=new T.MeshLambertMaterial({color:0xe4cc8a}),pupil=new T.MeshBasicMaterial({color:0x272723});
    const finMat=new T.MeshLambertMaterial({color:spotted?0xb3a582:0xe0cca1,side:T.DoubleSide,transparent:true,opacity:.88,depthWrite:false});
    function blob(group,mat,x,y,z,wx,wy,wz){const o=new T.Mesh(unit.egg,mat);o.position.set(x,y,z);o.scale.set(wx,wy,wz);group.add(o);return o;}
    blob(f,bodyMat,0,0,0,.35,.20,.145);for(const s of [-1,1]){blob(f,eyeMat,.247,.045,s*.095,.050,.055,.036);blob(f,pupil,.260,.049,s*.118,.033,.038,.019);}
    function fin(group,x,y,z,path,rot=0) {const shape=new T.Shape();shape.moveTo(path[0][0],path[0][1]);for(const curve of path.slice(1))shape.bezierCurveTo(...curve);shape.closePath();const o=new T.Mesh(new T.ShapeGeometry(shape,5),finMat);o.position.set(x,y,z);o.rotation.y=rot;group.add(o);return o;}
    fin(tailJoint,0,0,0,[[0,.07],[-.13,.16,-.23,.20,-.31,.21],[-.24,.08,-.21,.02,-.22,-.02],[-.26,-.11,-.31,-.17,-.31,-.22],[-.15,-.16,-.06,-.1,0,-.065]]);
    fin(f,-.19,.105,0,[[0,0],[-.02,.08,-.02,.16,.02,.23],[.10,.19,.19,.09,.28,.025],[.19,0,.10,-.01,0,0]]);
    for(const s of [-1,1])fin(f,.035,-.014,s*.115,[[0,0],[-.06,-.025,-.12,-.07,-.13,-.17],[-.06,-.15,0,-.08,.015,-.035]],s*.32);
    return {f,tailJoint};
  }
  const fishList=[fish(.94,false),fish(.61,true)];
  const bubbles=new T.InstancedMesh(unit.egg,new T.MeshBasicMaterial({color:0xd5e8df,transparent:true,opacity:.55,depthWrite:false}),15);
  bubbles.frustumCulled=false;scene.add(bubbles);
  // Classroom mural. Each stamp appears when a member of the group finishes its activity.
  const muralCanvas=document.createElement('canvas');muralCanvas.width=832;muralCanvas.height=404;
  const muralMap=new T.CanvasTexture(muralCanvas);muralMap.colorSpace=T.SRGBColorSpace;muralMap.anisotropy=4;
  inClass=true;framed(0,2.14,22.72,4.02,1.95,muralMap,'rear');inClass=false;
  const stamps=[['roble','Roble','#698353'],['pez','Peces','#509495'],['vidrio','Vitral','#728da7'],['flor','Flores','#ba786e']];
  function drawMural(obtained){
    const g=muralCanvas.getContext('2d'),w=muralCanvas.width,h=muralCanvas.height;g.clearRect(0,0,w,h);g.fillStyle='#efe5d1';g.fillRect(0,0,w,h);
    g.strokeStyle='#af9f7e';g.lineWidth=3;g.strokeRect(14,14,w-28,h-28);g.textAlign='center';g.fillStyle='#405b4a';g.font='italic 37px Georgia,serif';g.fillText('Nuestro jardín',w/2,79);
    g.fillStyle='#796f58';g.font='500 16px sans-serif';g.fillText('ÁLBUM DE LA CLASE',w/2,109);g.strokeStyle='#acac8d';g.lineWidth=2;g.beginPath();g.moveTo(78,224);g.bezierCurveTo(185,170,410,264,554,209);g.quadraticCurveTo(646,176,750,216);g.stroke();
    stamps.forEach(([id,name,color],i)=>{
      const x=139+i*185,y=216,active=obtained.has(id);g.save();g.translate(x,y);g.beginPath();g.arc(0,0,54,0,tau);g.fillStyle=active?color:'#e7dfcb';g.fill();g.setLineDash(active?[]:[5,6]);g.strokeStyle=active?color:'#a59c83';g.lineWidth=2;g.stroke();g.setLineDash([]);g.fillStyle=active?'#fff5db':'#b6ad96';g.strokeStyle=g.fillStyle;g.lineWidth=3;
      if(id==='roble'){g.beginPath();g.moveTo(0,29);g.lineTo(0,-4);g.stroke();for(const [a,b,r] of [[-13,-5,14],[12,-8,14],[2,-19,15]]){g.beginPath();g.arc(a,b,r,0,tau);g.fill();}}
      if(id==='pez'){g.beginPath();g.ellipse(4,-1,21,14,0,0,tau);g.fill();g.beginPath();g.moveTo(-10,-1);g.lineTo(-29,-14);g.lineTo(-29,13);g.fill();g.fillStyle=active?color:'#e7dfcb';g.beginPath();g.arc(15,-4,2.4,0,tau);g.fill();}
      if(id==='vidrio'){g.beginPath();g.moveTo(0,-27);g.lineTo(23,0);g.lineTo(0,27);g.lineTo(-23,0);g.closePath();g.stroke();g.beginPath();g.moveTo(-22,0);g.lineTo(22,0);g.moveTo(0,-25);g.lineTo(0,25);g.stroke();}
      if(id==='flor'){for(let j=0;j<5;j++){const a=-Math.PI/2+j*tau/5;g.beginPath();g.ellipse(13*Math.cos(a),13*Math.sin(a),9,8,a,0,tau);g.fill();}g.beginPath();g.arc(0,0,6,0,tau);g.fill();}
      g.fillStyle='#665f4f';g.font='23px Georgia,serif';g.fillText(name,0,94);g.restore();
    });muralMap.needsUpdate=true;
  }
  drawMural(new Set());let activeKey='';
  function daylight(room){
    return tex(384,384,(g,w,h)=>{
      const edge=g.createLinearGradient(0,0,w,0);edge.addColorStop(0,'rgba(49,44,41,.32)');edge.addColorStop(.13,'rgba(51,45,39,.09)');edge.addColorStop(.43,'rgba(55,48,39,.01)');edge.addColorStop(.80,'rgba(55,48,39,.03)');edge.addColorStop(1,'rgba(49,44,41,.22)');g.fillStyle=edge;g.fillRect(0,0,w,h);
      const end=g.createLinearGradient(0,0,0,h);end.addColorStop(0,'rgba(50,43,37,.17)');end.addColorStop(.16,'rgba(50,43,37,0)');end.addColorStop(.89,'rgba(50,43,37,0)');end.addColorStop(1,'rgba(50,43,37,.16)');g.fillStyle=end;g.fillRect(0,0,w,h);
      const panes=room==='gallery'?4:2; if(room==='hall')return;
      g.save();g.shadowBlur=6;g.shadowColor='rgba(246,229,177,.35)';
      for(let j=0;j<panes;j++){
        const stripe=h/(panes+.3);const y=13+j*stripe,xx=room==='gallery'?w*.56:w*.46;
        const rays=g.createLinearGradient(0,0,xx,0);rays.addColorStop(0,'rgba(237,223,181,.13)');rays.addColorStop(.30,'rgba(253,240,197,.36)');rays.addColorStop(1,'rgba(249,234,190,.07)');g.fillStyle=rays;
        for(let p=0;p<3;p++){const a=y+p*stripe*.19;g.beginPath();g.moveTo(0,a);g.lineTo(xx,a+stripe*.40);g.lineTo(xx,a+stripe*.56);g.lineTo(0,a+stripe*.16);g.closePath();g.fill();}
      }g.restore();
    });
  }
  panel(0,.033,.5,8,23,daylight('gallery'),'floor',{alpha:true,glow:true});
  panel(0,.033,-17.5,16,13,daylight('hall'),'floor',{alpha:true,glow:true});
  inClass=true;panel(0,.033,17.5,14,11,daylight('class'),'floor',{alpha:true,glow:true});inClass=false;
  // Freestanding framed easel and narrow display table flank the back doors of the hall.
  box(-4.05,.68,-22.73,.73,1.27,.11,0x715443,-.10);box(-4.05,.70,-22.64,.62,1.02,.04,0xa7a69d,-.10);
  rod(-4.05,.03,-23.1,-4.05,1.15,-22.80,.043,0x87684f);solid(-4.05,-22.80,.78,.43);
  box(5.60,.72,-22.79,2.76,.095,.68,0x85674a);for(const x of [4.46,6.74])box(x,.35,-22.79,.19,.70,.51,0x816345);
  for(const x of [4.99,6.15]){box(x,1.01,-22.79,.55,.51,.47,0x494843);box(x,1.02,-22.54,.38,.29,.03,0x50534a);}solid(5.6,-22.79,2.76,.68);
  for(const x of [-6.30,6.30]){box(x,3.70,-23.71,.31,.50,.21,0x474741);box(x,3.70,-23.59,.26,.43,.035,0x55564e);}
  inClass=true;
  // Pencil jars and sheets make the child-sized work tables legible from above.
  cyl(2.45,.96,20.22,.097,.18,0xa49b7a);for(const [k,c] of [0xb97050,0x7b925e,0x718fac,0xbda259].entries()){
    const a=k*2.1;rod(2.45,.99,20.22,2.45+.055*Math.cos(a),1.19+.045*Math.sin(a),20.22+.055*Math.sin(a),.012,c);}
  box(3.05,.865,20.19,.48,.009,.33,0xf4eed8,0,-.13);box(3.03,.872,20.18,.41,.009,.29,0xd0d4ad,0,-.08);
  inClass=false;
  const shadow = tex(64,64,(g,w,h)=>{const grad=g.createRadialGradient(32,32,2,32,32,31);grad.addColorStop(0,'rgba(50,46,43,.30)');grad.addColorStop(.65,'rgba(50,46,43,.13)');grad.addColorStop(1,'rgba(50,46,43,0)');g.fillStyle=grad;g.fillRect(0,0,w,h);});
  for(const [x,z,w,d] of [[ax,az,3.8,1.85],[-1.06,17.62,2.65,3.25],[3.84,16.78,2.4,3.05],[2.84,20.20,3.2,1.90],[-4.44,20.34,3.2,1.85],[-4.80,-17.65,4.20,8.60],[6.51,-17.90,1.80,7.8]]){inClass=z>12;panel(x,.041,z,w,d,shadow,'floor',{alpha:true,glow:true});}inClass=false;
  for(const [type,items] of banks){
    const o=new T.InstancedMesh(unit[type],paint,items.length);items.forEach(([matrix,col],i)=>{o.setMatrixAt(i,matrix);o.setColorAt(i,col);});o.instanceMatrix.needsUpdate=true;o.instanceColor.needsUpdate=true;o.receiveShadow=true;o.computeBoundingSphere();scene.add(o);
  }
  ctx.spot({id:'pecera',x:ax,z:az-1.20,radius:2.05,label:'La pecera'});
  ctx.spot({id:'vitral',x:0,z:-18.1,radius:2.8,label:'El salón del vitral'});
  ctx.spot({id:'aula',x:-13.40,z:20,radius:2.5,label:'El mural de la clase'});
  ctx.spot({id:'galeria',x:-2.68,z:-3.13,radius:2.03,label:'Los dibujos de la galería'});
  let nextMural=0;
  ctx.tick((t,dt)=>{
    fishList.forEach(({f,tailJoint},i)=>{
      const a=t*(i ? .48 : .36)+i*1.3,dx=Math.cos(a)*(i ? .45 : .66),dz=-Math.sin(a)*(i ? .18 : .16);
      f.position.set(ax+Math.sin(a)*(i ? .45 : .66)+(i ? .59 : -.34),1.56+i*.22+.064*Math.cos(a*1.69),az+Math.cos(a)*(i ? .18 : .16));
      f.rotation.y=Math.atan2(-dz,dx);f.rotation.z=.045*Math.sin(t*1.67+i);tailJoint.rotation.y=.35*Math.sin(t*5.6+i*1.9);
    });
    for(let i=0;i<15;i++){
      const phase=(t*(.14+(i%4)*.018)+i*.245)%1,r=.010+.014*phase;
      matrix.position.set(ax+.98+(i%3)*.05+.025*Math.sin(phase*7+i),1.1+phase*.99,az-.30+(i%4)*.035);matrix.rotation.set(0,0,0);matrix.scale.set(r,r,r);matrix.updateMatrix();bubbles.setMatrixAt(i,matrix.matrix);
    }
    bubbles.instanceMatrix.needsUpdate=true;
    if(t>=nextMural){nextMural=t+.25;const state=ctx.progress?ctx.progress():[];const keys=Array.from(state||[]).filter(x=>stamps.some(s=>s[0]===x)).sort();const k=keys.join(',');if(k!==activeKey){activeKey=k;drawMural(new Set(keys));}}
  });
}

function buildFachada(ctx) {
  const T = THREE, pi = Math.PI, half = pi / 2, tau = 2 * pi;
  const root = new T.Group(); root.name = 'Fachada y recibidor'; ctx.scene.add(root);
  const banks = new Map(), dummy = new T.Object3D(), up = new T.Vector3(0, 1, 0);
  const g = {box:new T.BoxGeometry(1,1,1), post:new T.CylinderGeometry(1,1,1,12), urn:new T.CylinderGeometry(1,.68,1,14), ell:new T.SphereGeometry(1,12,8)};
  const paint = new T.MeshLambertMaterial({color:0xffffff});
  const rgba = c => new T.Color(c);
  let state = 72813;
  const rng = () => ((state = (Math.imul(1664525,state)+1013904223)>>>0)/4294967296);
  function put(k,x,y,z,sw,sh,sd,color,rx=0,ry=0,rz=0){
    if(!banks.has(k))banks.set(k,[]);
    dummy.position.set(x,y,z);dummy.scale.set(sw,sh,sd);
    if(rx?.isQuaternion)dummy.quaternion.copy(rx);else dummy.rotation.set(rx,ry,rz);
    dummy.updateMatrix();banks.get(k).push([dummy.matrix.clone(),rgba(color)]);
  }
  const box=(x,y,z,w,h,d,c,rx=0,ry=0,rz=0)=>put('box',x,y,z,w,h,d,c,rx,ry,rz);
  const ellipse=(x,y,z,w,h,d,c,rx=0,ry=0,rz=0)=>put('ell',x,y,z,w,h,d,c,rx,ry,rz);
  function rod(x,y,z,x2,y2,z2,r,c){
    const dir = new T.Vector3(x2-x,y2-y,z2-z),len=dir.length();if(!len)return;
    const q = new T.Quaternion().setFromUnitVectors(up,dir.normalize());
    put('post',(x+x2)/2,(y+y2)/2,(z+z2)/2,r,len,r,c,q);
  }
  function texture(w,h,draw,repeatX=1,repeatY=1){
    const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
    draw(canvas.getContext('2d'),w,h);
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(repeatX,repeatY);map.anisotropy=4;
    return map;
  }
  const matCache=new Map(),planes=new Map();
  function plane(x,y,z,w,h,map,yaw=0,tilt=0,glow=false){
    const key=map.uuid+glow;let mat=matCache.get(key);
    if(!mat){const opts={map,side:T.DoubleSide};mat=glow?new T.MeshBasicMaterial(opts):new T.MeshLambertMaterial(opts);matCache.set(key,mat)}
    if(!planes.has(key))planes.set(key,{mat,items:[]});
    dummy.position.set(x,y,z);dummy.rotation.set(tilt,yaw,0,'YXZ');dummy.scale.set(w,h,1);dummy.updateMatrix();
    planes.get(key).items.push(dummy.matrix.clone());
  }
  function grain(c,n,w,h,alpha=.08){
    for(let i=0;i<n;i++){c.fillStyle=rng()<.53?'rgba(69,55,44,'+alpha*rng()+')':'rgba(255,249,226,'+alpha*rng()+')';c.fillRect(rng()*w,rng()*h,.4+2.5*rng(),.5+1.5*rng())}
  }
  const plaster=texture(192,192,(c,w,h)=>{c.fillStyle='#e8e4da';c.fillRect(0,0,w,h);grain(c,2400,w,h,.37)});
  const brick=texture(256,128,(c,w,h)=>{c.fillStyle='#c3a897';c.fillRect(0,0,w,h);
    for(let j=0;j<8;j++)for(let i=-1;i<7;i++){const x=i*48+((j%2)*24),s=rng()*16-8;c.fillStyle='rgb('+[173+s,120+s,111+s].map(Math.round)+')';c.fillRect(x+.6,j*16+.6,46.5,14.5)}
    grain(c,2500,w,h,.25)});
  const wood=texture(256,384,(c,w,h)=>{c.fillStyle='#563c33';c.fillRect(0,0,w,h);
    for(let i=0;i<290;i++){const x=rng()*w;c.strokeStyle=i%3?'rgba(36,25,24,.12)':'rgba(171,118,82,.22)';c.lineWidth=.3+rng()*1.7;c.beginPath();c.moveTo(x,0);c.bezierCurveTo(x+3-rng()*7,100,x+rng()*7,260,x+1,384);c.stroke()}
    for(let i=0;i<6;i++){c.strokeStyle='#442f28';c.lineWidth=1.7;c.beginPath();c.moveTo(i*w/5,0);c.lineTo(i*w/5,h);c.stroke()}});
  const glass=texture(128,192,(c,w,h)=>{const grad=c.createLinearGradient(0,0,w,h);grad.addColorStop(0,'#9bb7be');grad.addColorStop(.45,'#637d80');grad.addColorStop(1,'#435558');c.fillStyle=grad;c.fillRect(0,0,w,h);
    for(let j=0;j<75;j++){const x=rng()*w,y=h*(.35+rng()*.58);c.fillStyle=['rgba(47,66,55,.15)','rgba(185,191,156,.17)','rgba(76,86,76,.19)'][j%3];c.beginPath();c.ellipse(x,y,3+rng()*9,2+rng()*8,0,0,tau);c.fill()}
    c.fillStyle='rgba(229,235,215,.2)';c.beginPath();c.moveTo(w*.38,0);c.lineTo(w*.56,0);c.lineTo(w*.10,h);c.lineTo(0,h);c.fill()});
  function inscription(text,kind='stone'){
    const isStone=kind==='stone',isPlaque=kind==='plaque';
    return texture(768,128,(c,w,h)=>{c.fillStyle=isStone?'#e7e0cf':isPlaque?'#433f34':'#e9e3ce';c.fillRect(0,0,w,h);grain(c,1700,w,h,.15);
      c.textAlign='center';c.textBaseline='middle';c.font=(isStone?'500 65px Georgia,serif':'500 46px Georgia,serif');
      if(isStone){c.fillStyle='#fff5db';c.fillText(text,w*.5,h*.55+2,w-36);c.fillStyle='#8c8878';c.fillText(text,w*.5-.5,h*.55-1,w-36)}
      else{c.strokeStyle=isPlaque?'#b6a075':'#87917a';c.lineWidth=2;c.strokeRect(10,10,w-20,h-20);c.fillStyle=isPlaque?'#e3d7b8':'#4a6050';c.fillText(text,w*.5,h*.51,w-40)}});
  }
  const rosette=texture(192,192,(c,w,h)=>{c.fillStyle='#e7e2d4';c.fillRect(0,0,w,h);const x=w/2,y=h/2;
    for(let i=0;i<8;i++){c.save();c.translate(x,y);c.rotate(tau*i/8);c.fillStyle='#c1b9a5';c.beginPath();c.ellipse(0,-36,12,26,0,0,tau);c.fill();c.strokeStyle='#fbf1d9';c.lineWidth=3;c.stroke();c.restore()}
    c.fillStyle='#b8b29d';c.beginPath();c.arc(x,y,14,0,tau);c.fill();grain(c,900,w,h,.12)});
  const crest=texture(256,256,(c,w,h)=>{c.fillStyle='#d8d9bf';c.fillRect(0,0,w,h);c.translate(128,128);c.fillStyle='#536c63';c.beginPath();c.arc(0,0,123,0,tau);c.fill();c.lineWidth=5;c.strokeStyle='#c4b98e';c.beginPath();c.arc(0,0,116,0,tau);c.stroke();c.fillStyle='#cad5c2';c.beginPath();c.arc(0,-2,85,0,tau);c.fill();c.fillStyle='#76a8bd';c.fillRect(-58,-27,116,57);c.fillStyle='#efe8ca';for(let r=0;r<3;r++)c.fillRect(-58,-25+r*17,116,8);
    c.fillStyle='#d5ae57';c.beginPath();c.arc(0,-45,17,0,tau);c.fill();c.fillStyle='#364e44';c.font='bold 41px Georgia';c.textAlign='center';c.fillText('213',0,65);});
  function flagMap(i){return texture(192,128,(c,w,h)=>{
    c.fillStyle=i===0?'#325582':'#f3f1e6';c.fillRect(0,0,w,h);
    if(i===1){for(let j=1;j<9;j+=2){c.fillStyle='#5c8ab5';c.fillRect(0,j*h/9,w,h/9)}c.fillStyle='#f2efdf';c.fillRect(0,0,w*.42,h*5/9);
      c.fillStyle='#d8ae43';const x=w*.208,y=h*.27;for(let j=0;j<16;j++){const a=j*tau/16;c.beginPath();c.moveTo(x+8*Math.cos(a-.19),y+8*Math.sin(a-.19));c.lineTo(x+16*Math.cos(a),y+16*Math.sin(a));c.lineTo(x+8*Math.cos(a+.19),y+8*Math.sin(a+.19));c.fill()}c.beginPath();c.arc(x,y,7.7,0,tau);c.fill()}
    if(i===0){c.fillStyle='#f2ede4';c.fillRect(0,h/3,w,h/3);c.fillStyle='#b84142';c.beginPath();c.moveTo(0,0);c.lineTo(w*.24,0);c.lineTo(w,h*.77);c.lineTo(w,h);c.lineTo(w*.80,h);c.lineTo(0,h*.21);c.fill()}
    if(i===2){c.fillStyle='#456b97';c.fillRect(0,0,w,h/3);c.fillStyle='#b94742';c.fillRect(0,2*h/3,w,h/3);c.fillStyle='#343b33';c.textAlign='center';c.font='600 14px serif';c.fillText('LIBERTAD O MUERTE',w/2,h*.54,w*.92)}
  })}
  root.position.set(0,0,-36);root.rotation.y=pi;
  // Coordinates are local to the doorway, with the visitor facing forward at local -Z.
  function solid(x,z,w,d,minY,maxY){ctx.solid(-x,-36-z,w,d,minY,maxY)}
  function wallX(x,z,d,h=4.82,col=0xe8e4d6){box(x,h/2,z,.22,h,d,col);solid(x,z,.22,d)}
  function wallZ(x,z,w,h=4.82,col=0xe8e4d6){box(x,h/2,z,w,h,.22,col);solid(x,z,w,.22)}
  const limestone=0xe3e0d4,fade=0xc6c5b7,ivory=0xefebdd,ash=0xb1b1a5,darkWood=0x49362d,oak=0x75563f;
  const floorTiles=texture(256,256,(c,w,h)=>{
    c.fillStyle='#bbb5a4';c.fillRect(0,0,w,h);
    for(let j=0;j<2;j++)for(let i=0;i<2;i++){
      c.save();c.translate(64+i*128,64+j*128);c.fillStyle='#cbc4ad';c.fillRect(-62,-62,124,124);
      for(let k=0;k<4;k++){c.rotate(half);c.strokeStyle='#989784';c.lineWidth=3.5;c.beginPath();c.moveTo(-61,-29);c.quadraticCurveTo(-30,-30,-29,-61);c.moveTo(-58,-51);c.quadraticCurveTo(-45,-43,-43,-58);c.stroke();
        c.fillStyle='#a5a591';c.beginPath();c.moveTo(2,-4);c.bezierCurveTo(2,-22,11,-33,18,-32);c.bezierCurveTo(23,-23,12,-10,2,-4);c.fill();}
      c.rotate(.25*pi);c.fillStyle='#8c8c79';c.fillRect(-6,-6,12,12);c.restore();
    }grain(c,2200,w,h,.21);
  },10,12);
  const sidewalk=texture(384,384,(c,w,h)=>{c.fillStyle='#b9bcaf';c.fillRect(0,0,w,h);for(let i=0;i<3;i++)for(let j=0;j<3;j++){c.fillStyle=['#c8c6ba','#ccc8be','#c4c4b7'][(i+2*j)%3];c.fillRect(i*128+1,j*128+1,125.5,125.5)}grain(c,5400,w,h,.25)},11,4);
  const sideFloor=texture(256,256,(c,w,h)=>{c.fillStyle='#aa9a80';c.fillRect(0,0,w,h);for(let j=0;j<6;j++)for(let i=-1;i<4;i++){const v=(rng()-.5)*14;c.fillStyle='rgb('+[178+v,159+v,131+v].map(Math.round)+')';c.fillRect(i*96+j%2*48,j*43+1,94,41);c.fillStyle='rgba(97,76,55,.12)';c.fillRect(i*96+j%2*48+4,j*43+11,70,1)}grain(c,2300,w,h,.25)},5,7);
  plane(0,.015,4.55,26,9.1,sidewalk,0,-half);
  plane(0,.023,-6,10,12,floorTiles,0,-half);for(const x of [-8.5,8.5])plane(x,.023,-6,7,12,sideFloor,0,-half);
  for(const side of [-1,1]){
    // Layered bands extend across the whole body of the old school.
    const a=2.05,b=12.72,w=b-a,mid=side*(a+w/2);
    box(mid,2.63,0,w,5.26,.45,limestone);solid(mid,.0,w,.45);
    plane(mid,2.63,.2265,w,5.26,plaster);
    for(const [y,h] of [[1.25,.24],[2.8,.72]])plane(mid,y,.231,w,h,brick);
    box(mid,.42,.062,w,.83,.39,0xd4d3c7);
    box(mid,.84,.17,w,.1,.34,fade);box(mid,1.62,.18,w,.07,.29,ivory);
    box(mid,4.53,.18,w,.12,.40,fade);
    for(let k=0;k<7;k++){
      const xx=side*(2.18+k*1.64);
      box(xx,.43,.269,.014,.74,.006,0xb7b7ab);
    }
  }
  box(0,4.72,0,4.12,1.10,.44,limestone);
  // Front upper pavilion, flanking pilasters, cornice and a shallow arched crown.
  box(0,5.98,-.05,25.45,1.66,.40,limestone);
  for(let i=0;i<4;i++){
    box(0,5.14+i*.09,.18+i*.026,25.6+i*.05,.095,.32+i*.045,[ash,limestone,fade,ivory][i]);
  }
  for(const side of [-1,1]){
    const cx=side*9.17;
    for(const [y,w,h,d,col] of [[6.72,7.0,.16,.50,fade],[6.89,7.25,.16,.64,ivory],[7.03,7.35,.13,.72,ash],[7.13,7.24,.12,.61,limestone]])box(cx,y,0,w,h,d,col);
    for(let k=0;k<18;k++)box(side*(5.80+k*.37),6.63,.21,.15,.16,.19,ivory);
    for(const px of [5.06,11.92]){
      const x=side*px;
      box(x,3.56,.13,.55,6.73,.38,ivory);
      box(x,.39,.23,.78,.78,.46,fade);box(x,.88,.23,.75,.18,.42,ivory);
      box(x,4.59,.26,.73,.16,.42,fade);box(x,5.01,.27,.84,.24,.44,limestone);
      for(let j=-1;j<=1;j++)box(x+j*.13,3.16,.340,.018,2.48,.012,0xc4c1b1);
      for(let i=0;i<4;i++)box(x,5.59+i*.25,.18,.62,.16,.29,fade);
      box(x,6.65,.21,.77,.24,.43,ivory);
    }
  }
  box(0,6.86,-.075,10.1,.58,.39,limestone);
  const roofCurve = x => 7.20+.50*Math.sqrt(Math.max(0,1-(x/5.12)**2));
  // A rising and falling entablature above the central bay.
  for(let i=0;i<28;i++){
    const x1=-5.1+i*10.2/28,x2=x1+10.2/28,y1=roofCurve(x1),y2=roofCurve(x2);
    box((x1+x2)/2,(6.95+(y1+y2)/2)/2,-.10,(x2-x1)+.012,(y1+y2)/2-6.95,.37,limestone);
    for(const [yoff,thick,width,col] of [[0,.14,.65,ivory],[-.13,.082,.51,fade],[-.23,.075,.45,ivory]]){
      const len=Math.hypot(x2-x1,y2-y1);
      box((x1+x2)/2,(y1+y2)/2+yoff,.095,len+.018,thick,width,col,0,0,Math.atan2(y2-y1,x2-x1));
    }
  }
  function windowBay(x,y,w,h,upper=false){
    const f=.28;
    box(x,y,f,w+.36,h+.35,.22,fade);box(x,y,f+.10,w+.22,h+.23,.14,ivory);box(x,y,f+.18,w,h,.14,darkWood);
    plane(x,y,f+.259,w-.13,h-.17,glass);
    for(const dx of [-w/2+.04,w/2-.04])box(x+dx,y,f+.27,.086,h+.03,.11,oak);
    box(x,y+h*.28,f+.28,w,.11,.12,oak);box(x,y-h*.46,f+.27,w,.09,.12,oak);
    if(upper){box(x,y,f+.27,.061,h,.10,limestone);
      for(const dy of [-.20,.12])box(x,y+h*dy,f+.286,w,.045,.09,limestone);
    }else{
      box(x,y-.27*h,f+.281,w-.13,h*.43,.04,0xd3d9cd);
      for(let n=0;n<7;n++){const xx=x-w*.44+n*w*.145;
        box(xx,y-h*.27,f+.314,.022,h*.41,.014,n%2?0xdbdfd4:0xbac4b8);
      }
    }
    box(x,y-h*.5-.075,f+.12,w+.47,.14,.53,limestone);box(x,y+h*.5+.12,f+.07,w+.46,.18,.38,ivory);
  }
  for(const sign of [-1,1]){
    windowBay(sign*3.83,2.62,1.25,2.85);
    windowBay(sign*7.07,2.58,1.48,2.73);
    windowBay(sign*10.1,2.58,1.48,2.73);
    for(const xx of [6.82,8.52,10.25])windowBay(sign*xx,5.99,.99,1.11,true);
    windowBay(sign*3.35,6.33,1.12,1.50,true);
  }
  windowBay(0,6.31,1.49,1.47,true);
  const title=inscription('JARDÍN DE INFANTES');
  plane(0,4.78,.279,4.79,.56,title);
  for(const x of [-3.18,3.18]){box(x,4.80,.235,.92,.43,.17,fade);plane(x,4.80,.327,.77,.40,rosette)}
  // The open timber leaves keep the vestibule and the next room visible through the threshold.
  const frame=0x594637;
  for(const side of [-1,1]){
    box(side*2.08,2.12,.19,.23,4.24,.55,fade);box(side*2.02,2.11,.18,.16,4.21,.52,ivory);box(side*1.97,2.08,-.01,.15,4.15,.35,frame);
  }
  box(0,4.18,.14,4.36,.26,.58,ivory);box(0,4.11,.165,4.10,.13,.47,frame);box(0,.046,.04,4.33,.09,.82,ash);
  function openDoor(side,yaw){
    const hinge=side*1.96,tw=1.73,z0=-.085;
    const angle=side<0?yaw:-yaw,co=Math.cos(angle),si=Math.sin(angle);
    function point(u,v,depth=0){return [hinge-side*u*co+depth*si,v,z0+side*u*si+depth*co]}
    function leafBox(u,y,d,w,h,thick,col){box(...point(u,y,d),w,h,thick,col,0,angle)}
    function line(u,y,v,h,d,r,c){rod(...point(u,y,d),...point(v,h,d),r,c)}
    const center=point(tw*.5,2.055,.075);
    leafBox(tw/2,2.055,0,tw,4.02,.16,darkWood);plane(...center,tw-.07,3.92,wood,angle);
    for(const u of [.11,tw-.11])leafBox(u,2.03,.10,.14,3.93,.07,oak);
    for(const y of [.26,1.16,3.83])leafBox(tw*.5,y,.11,tw-.24,.115,.065,frame);
    leafBox(tw*.5,.68,.10,tw-.50,.64,.058,0x3e322b);leafBox(tw*.5,.68,.137,tw-.68,.48,.042,0x674a37);
    const cx=tw*.50,cy=2.53,rx=.55,ry=1.10;
    const cg=point(cx,cy,.109);ellipse(...cg,rx,ry,.022,0x8fa6a2,0,angle);
    for(let i=0;i<36;i++){const a=tau*i/36,b=tau*(i+1)/36;line(cx+rx*Math.cos(a),cy+ry*Math.sin(a),cx+rx*Math.cos(b),cy+ry*Math.sin(b),.153,.026,0xd2d9c9)}
    for(const xx of [-.26,0,.26]){
      const yspan=ry*Math.sqrt(1-(xx/rx)**2);
      line(cx+xx,cy-yspan,cx+xx,cy+yspan,.155,.016,0xc2cebf);
    }
    for(const yy of [-.50,.16]){
      const span=rx*Math.sqrt(1-(yy/ry)**2);line(cx-span,cy+yy,cx+span,cy+yy,.158,.020,0xcbd2c4);
    }
    for(const q of [-1,1]){let prev=[cx+q*.14,cy+.15];
      for(let i=1;i<=8;i++){const a=i*pi/8,now=[cx+q*(.14+Math.sin(a)*.27),cy+.15+i*.081];line(...prev,...now,.159,.013,0xcdd5ce);prev=now}}
    const ph=point(tw-.17,1.46,.18);ellipse(...ph,.053,.11,.04,0xb39d70,0,angle);
    const a=point(tw-.15,1.4,.22),b=point(tw-.34,1.4,.22);rod(...a,...b,.026,0xc1ad81);
    // Narrow AABBs approximate an open leaf without closing the passage.
    for(let i=0;i<4;i++){const pt=point((i+.5)*tw/4,1.0);solid(pt[0],pt[2],Math.abs(co)*tw/4+.13,Math.abs(si)*tw/4+.12,0,4.0)}
  }
  openDoor(-1,1.04);openDoor(1,1.34);
  // Recognition details alongside the real entrance in the supplied photograph.
  plane(2.79,2.11,.245,1.37,.53,inscription('Enriqueta Compte y Riqué','plaque'));box(2.78,3.66,.26,.92,.96,.12,0xc8c3ac);
  plane(2.78,3.67,.332,.80,.82,crest);
  for(const x of [-2.73,2.69]){box(x,2.77,.263,.29,.23,.056,0x758477);for(const dx of [-.10,.10])ellipse(x+dx,2.84,.297,.015,.015,.008,0xb2ba9c)}
  // Ground pavers, handrail and two planters frame the forecourt.
  for(const x of [-2.64,2.64]){
    for(const z of [.47,2.85,4.87]){rod(x,.08,z,x,.86,z,.04,0x8f9992);put('post',x,.078,z,.10,.07,.10,0x8b9086)}
    rod(x,.86,.47,x,.86,4.45,.051,0xa3aaa3);rod(x,.86,4.45,x,.70,4.87,.051,0xa3aaa3);rod(x,.49,.54,x,.49,4.78,.027,0xa3aaa3);
    solid(x,2.65,.09,4.48,0,.87);
  }
  function plant(x,z,s,indoor=false){
    const col=indoor?0x9d7656:0x64766d;
    put('urn',x,.32*s,z,.40*s,.61*s,.40*s,col);
    put('post',x,.62*s,z,.43*s,.09*s,.43*s,indoor?0xaf8562:0x819087);
    put('post',x,.68*s,z,.37*s,.02*s,.37*s,0x514535);
    for(let i=0;i<13;i++){const a=i*2.39996,l=.25+.52*rng(),r=(.18+.24*rng())*s;
      const xx=x+r*Math.cos(a),zz=z+r*Math.sin(a),yy=s*(.78+l*.64);
      rod(x,s*.68,z,xx,yy,zz,.018*s,0x647650);
      ellipse(xx,yy+.06*s,zz,s*.095,l*s*.38,s*.135,[0x627b53,0x7b8f56,0x4e6a49,0x909951][i%4],Math.sin(a)*.60,0,-Math.cos(a)*.60);
    }solid(x,z,s*.81,s*.81,0,s*.68);
  }
  plant(-4.76,1.22,.9);plant(4.78,1.22,.96);plant(-10.65,2.3,1.28);plant(10.65,2.30,1.28);
  // Each flag hangs from an inclined wall-mounted staff and ripples independently.
  const flags=[];
  for(let i=0;i<3;i++){
    const x=(i-1)*2.02,y=5.12,z=.42,tipX=x+(i-1)*.28,tipY=6.61,tipZ=1.56;
    rod(x,y,z,tipX,tipY,tipZ,.033,0x7f8176);ellipse(tipX,tipY,tipZ,.069,.069,.069,0xb09e65);
    const map=flagMap(i),cols=11,rows=7,verts=[],uv=[],indices=[],rest=[];
    for(let j=0;j<=rows;j++)for(let k=0;k<=cols;k++){
      const u=k/cols,v=j/rows;
      const X=tipX-u*(.72+.11*i)-v*.14, Y=tipY-v*.79-u*(.18+.24*u), Z=tipZ+u*.73-v*.43;
      verts.push(X,Y,Z);rest.push({x:X,y:Y,z:Z,u,v});uv.push(u,1-v);
      if(k<cols&&j<rows){const a=j*(cols+1)+k;indices.push(a,a+1,a+cols+1,a+1,a+cols+2,a+cols+1)}
    }
    const flagsGeo=new T.BufferGeometry();flagsGeo.setAttribute('position',new T.Float32BufferAttribute(verts,3).setUsage(T.DynamicDrawUsage));flagsGeo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));flagsGeo.setIndex(indices);flagsGeo.computeVertexNormals();flagsGeo.computeBoundingSphere();
    const mat=new T.MeshLambertMaterial({map,side:T.DoubleSide});root.add(new T.Mesh(flagsGeo,mat));flags.push({g:flagsGeo,rest});
  }
  let flagTick=-1;
  ctx.tick(t=>{if(t<flagTick+.065 && t>=flagTick)return;flagTick=t;
    flags.forEach(({g,rest},i)=>{const pos=g.attributes.position;
      for(let n=0;n<rest.length;n++){const o=rest[n],a=o.u*.16*Math.sin(t*2.55+o.u*6.2-o.v*1.4+i);
        pos.setXYZ(n,o.x+a*.76,o.y+a*.29,o.z+a+o.u*.07*Math.sin(t*3.3-o.v*3+o.u*7))}
      pos.needsUpdate=true;g.computeVertexNormals();
    });
  });
  // The shared floor runs from the front doors to the vitral. Openings on either
  // side lead to small activity rooms, keeping the view down the hall unobstructed.
  const INT=0xece6d7,INTTRIM=0xd5c4a8,low=0x939987;
  for(const side of [-1,1]){
    const x=5*side, d=.23;
    for(const [start,end] of [[-12,-9.30],[-6.45,0]]){
      const len=end-start,mid=(end+start)/2;
      wallX(x,mid,len,4.82,INT);box(x,.64,mid,d+.08,1.27,len,low);box(x,.13,mid,d+.1,.24,len,0x6a6c61);box(x,1.31,mid,d+.11,.089,len,INTTRIM);
    }
    box(x,4.16,-7.875,d,1.31,2.85,INT);box(x,3.52,-7.875,.35,.11,3.06,INTTRIM);
    for(const zz of [-9.30,-6.45]){box(x,1.78,zz,.32,3.55,.16,oak);box(x,.12,zz,.4,.24,.24,0x746653)}
    // Rear walls of the side rooms meet the existing hall at its nearest end.
    if(side<0)wallZ(side*8.5,-11.88,7,4.82,INT);
    else{for(const [lo,hi] of [[5,5.43],[7.72,12]])wallZ((lo+hi)/2,-11.88,hi-lo,4.82,INT);
    box(6.575,3.935,-11.88,2.29,1.77,.22,INT);}wallX(side*12,-6.0,12,4.82,INT);
    box(side*11.88,.59,-6,.16,1.18,11.81,0xb6a385);if(side<0)box(side*8.52,.58,-11.75,6.80,1.16,.07,0xab987b);
    else for(const [lo,hi] of [[5.13,5.43],[7.72,11.91]])box((lo+hi)/2,.58,-11.75,hi-lo,1.16,.07,0xab987b);
    for(const xx of [6.3,8.45,10.6]){
      const winx=side*xx;
      box(winx,2.55,-.315,1.54,2.60,.13,0x987d5c);plane(winx,2.55,-.395,1.37,2.41,glass,pi);
      for(const oy of [-1.12,.22,.92])box(winx,2.55+oy,-.397,1.45,.062,.05,INTTRIM);
      box(winx,2.55,-.397,.061,2.42,.05,INTTRIM);box(winx,1.23,-.41,1.76,.11,.38,INTTRIM);
    }
    box(side*8.46,4.76,-6,7.1,.12,12.0,0xe3dece);
    // Shallow classroom shelving along the outer wall.
    const wall=side*11.53;
    for(const yy of [.23,.74,1.25])box(wall,yy,-7.62,.69,.075,3.35,0xb39871);
    for(const zz of [-9.24,-7.62,-6.0])box(wall,.72,zz,.72,1.13,.085,0x9a805e);
    for(let j=0;j<10;j++){const zz=-9+j*.27;box(wall,.49,zz,.43,.41,.13,[0x8c9c84,0xb77b61,0xbfa66d,0x879ba4,0x9c8190][j%5],rng()*.08,0,0)}
    solid(wall,-7.62,.74,3.38,0,1.28);
  }
  // Continuous ceiling, shallow plaster cornice and old globe lamps.
  box(0,4.88,-6,10,.13,12,0xe2dece);
  for(const x of [-4.80,4.80]){box(x,4.51,-6,.31,.18,11.97,INTTRIM);box(x,4.68,-6,.43,.12,11.97,ivory);}
  for(const z of [-2.05,-9.42]){
    put('post',0,4.72,z,.19,.13,.19,0x9a8b72);rod(0,4.77,z,0,4.31,z,.023,0x786e59);put('post',0,4.32,z,.15,.14,.15,0x9c896c);ellipse(0,4.10,z,.225,.23,.225,0xf4e4c0);
  }
  // The aquarium is installed by the original interior module at local (3.15,-4.6).
  function pictureMap(which){return texture(320,210,(c,w,h)=>{
    const colors=['#839e85','#ca9479','#d1b36f','#879fa9','#ae8b9f'];c.fillStyle=['#dfd7ba','#dfcfc0','#e2d9b8','#d3dcca'][which%4];c.fillRect(0,0,w,h);c.lineCap='round';c.lineWidth=4;
    for(let j=0;j<4;j++){const x=24+j*74,y=120+(j%2)*13;const col=colors[(j+which)%5];
      if(which%2===0){c.fillStyle=col;c.fillRect(x,y-44,51,48);c.beginPath();c.moveTo(x-6,y-43);c.lineTo(x+24,y-78-j*2);c.lineTo(x+57,y-43);c.fill();c.fillStyle='#f5eac9';c.fillRect(x+7,y-31,12,14);c.fillRect(x+30,y-24,13,27)}
      else{c.strokeStyle='#748765';c.beginPath();c.moveTo(x+17,y+23);c.quadraticCurveTo(x+28,y-4,x+17,y-41);c.stroke();c.fillStyle=col;for(let k=0;k<6;k++){const a=k*tau/6;c.beginPath();c.ellipse(x+17+12*Math.cos(a),y-41+12*Math.sin(a),8,9,a,0,tau);c.fill()}c.fillStyle='#c7a449';c.beginPath();c.arc(x+17,y-41,7,0,tau);c.fill()}
    }grain(c,1200,w,h,.22);
  })}
  for(const side of [-1,1]){
    const x=side*4.83, rotation=side<0?half:-half;
    const ys=[1.79,1.93],zzs= side>0?[-2.0,-10.64]:[-3.22,-5.04];
    for(let i=0;i<2;i++){const zz=zzs[i];box(x,ys[i],zz,.07,1.07,1.44,0x917757);plane(x-side*.05,ys[i],zz,1.32,.95,pictureMap(i+(side>0?2:0)),rotation)}
    plane(side*4.81,3.81,-7.875,2.02,.34,inscription(side>0?'Sala de música':'Rincón de cuentos','sign'),rotation);
    const winWall=side*11.83;
    for(const [i,z] of [-2.85,-4.61].entries()){box(winWall,2.02,z,.08,1.08,1.53,0x9c8769);plane(winWall-side*.052,2.02,z,1.4,.96,pictureMap((side>0?1:2)+i),rotation)}
  }
  function table(x,z,w,d){
    box(x,.80,z,w,.10,d,0xd6c5a0);box(x,.72,z,w-.15,.11,d-.15,0xbc9870);
    for(const xx of [-1,1])for(const zz of [-1,1])put('post',x+xx*(w/2-.11),.36,z+zz*(d/2-.11),.045,.72,.045,0x92704e);
    solid(x,z,w,d,0,.86);
  }
  function chair(x,z,dir,col){
    box(x,.42,z,.45,.09,.45,col);box(x,.66,z+dir*.211,.44,.42,.07,col,dir*.07);
    for(const xx of [-.17,.17])for(const zz of [-.17,.17]){rod(x+xx,.38,z+zz,x+xx*1.16,.032,z+zz*1.16,.025,0x817e69);}
    solid(x,z,.45,.45,0,.88);
  }
  table(8.43,-5.48,2.17,1.16);table(8.67,-9.27,1.65,1.06);
  for(const p of [[7.8,-4.61,1,0x95a590],[9.12,-4.61,1,0xab8967],[7.87,-6.35,-1,0xa99770],[9.06,-6.35,-1,0x94a8ad],[8.70,-10.1,-1,0x839b89]])chair(...p);
  for(let j=0;j<4;j++){box(7.82+j*.28,.867,-5.41,.24,.018,.30,[0xc9d8c6,0xd7beaa,0xcdc4d8,0xb4cbd0][j],0,j*.26,0)}
  // Reading area with a low bench and fabric floor cushions.
  table(-8.72,-5.34,1.63,.97);
  for(let j=0;j<3;j++)box(-9.13+j*.31,.876,-5.35,.27,.028,.34,[0xad7f65,0x8a9d91,0xc5a46e][j],0,j*.20,0);
  for(const xx of [-9.42,-7.73])chair(xx,-4.58,1,0xa18d71);
  box(-8.5,.42,-10.92,3.4,.17,.69,0xb1926c);box(-8.5,.78,-11.22,3.43,.58,.12,0xb1997b);
  for(const xx of [-9.78,-7.22])box(xx,.21,-10.94,.13,.42,.53,0x8b745d);solid(-8.50,-10.94,3.44,.75,0,1.09);
  for(const [i,xx] of [-9.28,-8.37,-7.46].entries())ellipse(xx,.145,-8.50,.49,.125,.45,[0xaa8d99,0x8b9d8a,0xbdaa7d][i]);
  plant(-4.25,-10.74,.82,true);
  // Sidewalk limits belong to the small playable forecourt.
  solid(0,9.13,26.40,.32);
  for(const [k,items] of banks){
    const mesh=new T.InstancedMesh(g[k],paint,items.length);
    items.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)});mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true;mesh.castShadow=true;mesh.receiveShadow=true;mesh.computeBoundingSphere();root.add(mesh);
  }
  const face=new T.PlaneGeometry(1,1);
  for(const {mat,items} of planes.values()){
    const mesh=new T.InstancedMesh(face,mat,items.length);items.forEach((m,i)=>mesh.setMatrixAt(i,m));mesh.instanceMatrix.needsUpdate=true;mesh.receiveShadow=true;mesh.computeBoundingSphere();root.add(mesh);
  }
}

function buildRearGallery(ctx){
  const T=THREE, scene=ctx.scene, geom=new T.BoxGeometry(1,1,1), mats=new Map(), parts=new Map(), tool=new T.Object3D();
  function box(x,y,z,w,h,d,c){
    if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));
    tool.position.set(x,y,z);tool.scale.set(w,h,d);tool.updateMatrix();
    if(!parts.has(c))parts.set(c,[]);parts.get(c).push(tool.matrix.clone());
  }
  function wall(x,z,w,d){box(x,2.18,z,w,4.36,d,0xece2c9);box(x,.43,z,w+.035,.82,d+.035,0xc6bb9b);box(x,.1,z,w+.07,.16,d+.07,0x69624e);ctx.solid(x,z,w,d)}
  function sign(text,x,y,z,side=0){
    const c=document.createElement('canvas');c.width=512;c.height=128;const g=c.getContext('2d');
    g.fillStyle='#eae2cb';g.fillRect(0,0,512,128);g.strokeStyle='#55694d';g.lineWidth=4;g.strokeRect(8,8,496,112);g.fillStyle='#375041';g.textAlign='center';g.textBaseline='middle';g.font='40px Georgia';g.fillText(text,256,66,465);
    const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;const mesh=new T.Mesh(new T.PlaneGeometry(2.12,.53),new T.MeshBasicMaterial({map,side:T.DoubleSide}));mesh.position.set(x,y,z);mesh.rotation.y=side;scene.add(mesh);
  }
  // Continuation of the gallery with lateral art rooms and a central opening to the gym.
  box(0,-.045,19.5,8,.1,15,0xb9b8a1);
  for(let i=0;i<16;i++)box(0,.010,12+i,8,.007,.026,0xa2a28d);
  for(let x=-3;x<4;x++)box(x,.010,19.5,.024,.007,15,0xa2a28d);
  box(0,4.42,19.5,8.2,.15,15,0xeae5d3);
  wall(-4,12.46,.20,.92);wall(-4,26.57,.20,.86);
  for(const [z,d] of [[14.875,5.75],[24.70,4.6]])wall(4,z,.20,d);
  box(4,4.04,20.075,.24,.67,4.65,0xe7dcc4);
  for(const x of [-3.81,3.81]){for(const z of [13.1,17.59,22.43,26.65]){box(x,2.1,z,.34,4.20,.34,0xe5d9bb);box(x,4.1,z,.48,.21,.46,0xc9bca0)}}
  for(const z of [14.6,23.6]){box(0,4.27,z,7.8,.17,.24,0xd4c6a7);box(0,4.12,z,1.2,.07,.25,0xf8edcf)}
  sign('Salón multiuso',0,3.64,26.83,Math.PI);
  sign('Aula',-3.83,2.40,16.7,Math.PI/2);sign('Taller',3.83,2.40,16.7,-Math.PI/2);
  // The second lateral classroom is an art workshop with low worktables and a drying shelf.
  box(8,-.035,20,8,.08,14,0xa5a69a);box(8,4.36,20,8,.14,14,0xe9dfc6);
  wall(8,13,8,.22);wall(8,27,8,.22);wall(12,20,.22,14);
  for(const z of [15.6,21.6,24.6]){
    box(11.87,2.5,z,.07,2.6,2.2,0x9e8661);box(11.81,2.49,z,.05,2.36,1.99,0xb6d5d0);box(11.77,2.48,z,.04,.055,2.04,0xf0e7ce);box(11.77,2.48,z,.04,2.39,.065,0xf0e7ce);
  }
  for(const [x,z] of [[7.7,16.0],[8.0,23.8]]){
    box(x,.73,z,2.1,.11,1.2,0xc49a72);ctx.solid(x,z,2.1,1.2);
    for(const ax of [-.86,.86])for(const az of [-.43,.43])box(x+ax,.35,z+az,.09,.70,.09,0x81674e);
    for(const [i,c] of [0xc07458,0xe1c265,0x7aa4a1].entries())box(x-.59+i*.48,.802,z-.12,.4,.015,.46,c);
  }
  for(const [col,c] of [0xd89d82,0x95bfc0,0xe9ca86,0xa7bd83,0xc7a4ba].entries()){
    const z=15.7+col*2.05;box(11.83,1.11,z,.07,.55,1.1,c);
  }
  for(const [c,arr] of parts){const m=new T.InstancedMesh(geom,mats.get(c),arr.length);arr.forEach((a,i)=>m.setMatrixAt(i,a));m.receiveShadow=true;m.computeBoundingSphere();scene.add(m)}
}

// Playroom scene. Local horizontal +x is the right side seen from its entrance.
function buildMultiuso(ctx) {
  const T = THREE, pi = Math.PI, half = pi / 2, tau = pi * 2;
  const room = new T.Group();
  room.name = 'Salón multiuso · bóvedas de ladrillo y parquet';
  ctx.scene.add(room);
  const roomX = 0, entryZ = 27, forwardZ = 1, width = 20, depth = 16, door = 4.4;
  const handed = -forwardZ;
  room.position.set(roomX, 0, entryZ);
  room.rotation.y = forwardZ === -1 ? 0 : pi;
  const wx=x=>roomX+handed*x, wz=z=>entryZ+handed*z;
  const colors={plaster:0xe2d9bd,ivory:0xf3efdf,cream:0xe6d69d,dado:0x724737,rail:0x77503a,dark:0x4a382e,trimming:0xc1b7a2,iron:0x514942};
  const spring=3.42, rise=1.79, rad=width/4;
  const boxGeo=new T.BoxGeometry(1,1,1), cylGeo=new T.CylinderGeometry(1,1,1,9);
  const paint=new T.MeshLambertMaterial({color:0xffffff}), batches=new Map(), transform=new T.Object3D();
  let rng=0x21333;
  const random=()=>((rng=(1664525*rng+1013904223)>>>0)/4294967296);
  function instance(geometry,x,y,z,a,b,c,color,rx=0,ry=0,rz=0){
    let items=batches.get(geometry);if(!items){items=[];batches.set(geometry,items)}
    transform.position.set(x,y,z);transform.rotation.set(rx,ry,rz);transform.scale.set(a,b,c);transform.updateMatrix();
    items.push([transform.matrix.clone(),new T.Color(color)]);
  }
  function box(x,y,z,w,h,d,c,rx=0,ry=0,rz=0){instance(boxGeo,x,y,z,w,h,d,c,rx,ry,rz)}
  function cylinder(x,y,z,r,h,c,rx=0,ry=0,rz=0){instance(cylGeo,x,y,z,r,h,r,c,rx,ry,rz)}
  function block(x,z,w,d,h=5.4){ctx.solid(wx(x),wz(z),w,d,-.05,h)}
  function walk(x,z,w,d,h){ctx.ground(wx(x),wz(z),w,d,()=>h)}
  function texturedCanvas(w,h,draw,rx=1,ry=1) {
    const cv=document.createElement('canvas');cv.width=w;cv.height=h;draw(cv.getContext('2d'),w,h);
    const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(rx,ry);tex.anisotropy=4;return tex;
  }
  function plane(x,y,z,w,h,material,rx=0,ry=0) {
    const mesh=new T.Mesh(new T.PlaneGeometry(w,h),material);
    mesh.position.set(x,y,z);mesh.rotation.set(rx,ry,0,'YXZ');mesh.receiveShadow=true;room.add(mesh);return mesh;
  }
  // Basket-weave parquet. Each square is assembled from individual strips
  // with a grain direction, a dark seam and a glint along its varnished edge.
  const parquet=texturedCanvas(512,512,(g,w,h)=>{
    g.fillStyle='#70543e';g.fillRect(0,0,w,h);
    const n=4, k=w/n,palette=['#c09362','#c89a67','#bb8a5d','#b88b5c','#cba071','#ac7c52','#ba9368','#c29a6e','#b18560'];
    for(let yi=0;yi<n;yi++)for(let xi=0;xi<n;xi++){
      g.save();g.translate((xi+.5)*k,(yi+.5)*k);if((yi+xi)%2)g.rotate(half);
      g.translate(-k/2,-k/2);const slat=k/5;
      for(let j=0;j<5;j++){
        const y=slat*j;g.fillStyle=palette[Math.floor(random()*palette.length)];g.fillRect(.4,y+.7,k-.9,slat-.85);
        const grad=g.createLinearGradient(0,y,k,y+slat);grad.addColorStop(0,'rgba(245,224,172,.18)');grad.addColorStop(1,'rgba(62,35,18,.10)');
        g.fillStyle=grad;g.fillRect(.5,y+1,k-1,slat-1.7);
        for(let t=0;t<28;t++){
          const off=y+2+random()*(slat-4),u=random()*k,v=u+random()*(k-u);
          g.strokeStyle=t%3?'rgba(83,55,35,.19)':'rgba(246,219,171,.31)';g.lineWidth=.35+random()*.55;g.beginPath();g.moveTo(u,off);g.quadraticCurveTo((u+v)/2,off+(random()-.5)*2.6,v,off);g.stroke();
        }
      }
      g.restore();
    }
  },width/2.8,depth/2.8);
  const floorMat=new T.MeshPhongMaterial({map:parquet,shininess:18,specular:0x55422b});
  plane(0,.025,-depth/2,width,depth,floorMat,-half);
  // Two shallow, parallel barrel vaults. Brick courses follow the curve.
  const bricks=texturedCanvas(384,256,(g,w,h)=>{
    g.fillStyle='#a28a77';g.fillRect(0,0,w,h);
    const hues=['#985d4c','#aa7160','#a46b57','#9f6352','#ad7664','#9b6656','#a66c5d','#a27460','#955f50'];
    const bw=64,bh=22;
    for(let row=-1;row<13;row++)for(let col=-1;col<7;col++){
      const x=col*bw+(row%2?bw/2:0),y=row*bh;g.fillStyle=hues[Math.floor(random()*hues.length)];g.fillRect(x+1.2,y+1.1,bw-2.5,bh-2.25);
      g.fillStyle='rgba(248,213,184,.17)';g.fillRect(x+1.5,y+1.4,bw-3,1);
      for(let i=0;i<39;i++){g.fillStyle=i%3?'rgba(71,49,41,.13)':'rgba(230,198,163,.20)';g.fillRect(x+2+random()*(bw-5),y+2+random()*(bh-4),1+random()*2,.6+random()*1.2);}
    }
  });
  const roofMat=new T.MeshLambertMaterial({map:bricks,side:T.DoubleSide,color:0xf1dbcd});
  function vault(cx,endPaint){
    const vertex=[],uv=[],index=[],n=48,arch=new T.Shape();
    arch.moveTo(cx-rad,spring);
    for(let i=0;i<=n;i++){
      const t=pi*i/n, x=cx-rad*Math.cos(t),y=spring+rise*Math.sin(t);
      vertex.push(x,y,0,x,y,-depth);
      uv.push(i/n*rad*.99,0,i/n*rad*.99,depth*.62);if(i<n)index.push(2*i,2*i+3,2*i+1,2*i,2*i+2,2*i+3);
      arch.lineTo(x,y);
    }
    arch.closePath();
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vertex,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(index);geo.computeVertexNormals();
    room.add(new T.Mesh(geo,roofMat));
    const endGeo=new T.ShapeGeometry(arch),mat=new T.MeshLambertMaterial({color:endPaint,side:T.DoubleSide});
    for(const z of [-depth+.11,-.10]){const cap=new T.Mesh(endGeo,mat);cap.position.z=z;room.add(cap)}
  }
  vault(-rad,0xd5ce9d);vault(rad,0xe9e6db);
  // The entrance stays clear. A dark wooden dado wraps the three solid walls.
  const wallHalf=(width-door)/2;
  for(const side of [-1,1]){
    const x=side*(door/2+wallHalf/2);box(x,spring/2,0,wallHalf,spring,.22,colors.plaster);block(x,0,wallHalf,.22);
    box(x,.62,-.13,wallHalf,1.24,.085,colors.dado);box(x,1.27,-.14,wallHalf,.075,.10,colors.dark);
  }
  box(0,3.13,0,door, .58,.23,colors.plaster);
  box(0,spring/2,-depth,width,spring,.24,colors.plaster);block(0,-depth,width,.24);
  box(width/2,spring/2,-depth/2,.23,spring,depth,colors.plaster);block(width/2,-depth/2,.23,depth);
  box(0,.68,-depth+.146,width,1.36,.085,colors.dado);box(width/2-.145,.68,-depth/2,.085,1.36,depth,colors.dado);
  for(const y of [.12,1.38,3.35]){
    const c=y<1?colors.dark:y<2?colors.rail:colors.trimming;
    box(0,y,-depth+.18,width,.10,.095,c);box(width/2-.18,y,-depth/2,.095,.10,depth,c);
  }
  for(let x=-width/2+.35;x<width/2;x+=.54)box(x,.69,-depth+.194,.015,1.2,.019,0x614232);
  for(let z=-.4;z> -depth;z-=.54)box(width/2-.195,.69,z,.019,1.2,.015,0x614232);
  // Broad, small-paned industrial windows wash the left side with daylight.
  const west=-width/2, winBottom=.22,winTop=3.13,winHeight=winTop-winBottom;
  const glass=texturedCanvas(512,256,(g,w,h)=>{
    const grad=g.createLinearGradient(0,0,w*.3,h);grad.addColorStop(0,'#dbe5e3');grad.addColorStop(.57,'#d9e6d8');grad.addColorStop(1,'#a5bb9f');g.fillStyle=grad;g.fillRect(0,0,w,h);
    for(let i=0;i<270;i++){const x=random()*w,y=h*.62+random()*h*.42;
      g.fillStyle=['rgba(118,147,108,.17)','rgba(177,189,136,.20)','rgba(91,127,114,.12)'][i%3];g.beginPath();g.arc(x,y,2+random()*13,0,tau);g.fill();}
    for(let i=0;i<45;i++){const x=random()*w;g.fillStyle='rgba(255,255,249,.13)';g.fillRect(x,0,1+2*random(),h);}
  });
  const glassMat=new T.MeshBasicMaterial({map:glass,side:T.DoubleSide});
  block(west,-depth/2,.24,depth);
  box(west,winBottom/2,-depth/2,.24,winBottom,depth,colors.dado);
  box(west,(winTop+spring)/2,-depth/2,.24,spring-winTop,depth,colors.plaster);
  const count=3,bayLen=depth/count;
  for(let b=0;b<count;b++){
    const z=-(b+.5)*bayLen,span=bayLen-.34;
    plane(west+.035,winBottom+winHeight/2,z,span,winHeight,glassMat,0,half);
    for(let j=0;j<=4;j++)box(west+.08,winBottom+winHeight/2,z-span/2+span*j/4,.077,winHeight,.045,colors.iron);
    for(let j=0;j<=3;j++)box(west+.09,winBottom+winHeight*j/3,z,.085,.05,span,colors.iron);
    for(const side of [-1,1])box(west+.02,spring/2,z+side*bayLen/2,.28,spring,.31,colors.plaster);
    box(west+.14,winBottom,z,.33,.12,span+.1,0xbba581);
    // Gathered linen curtains hang between the window bays.
    cylinder(west+.26,3.25,z,.032,span+.20,0x695b4a,half);
    if(b!==1)for(let k=0;k<7;k++){
      const zz=z+span*.47-k*.087;
      box(west+.20+Math.sin(k*1.91)*.067,1.77+.025*(k%3),zz,.105,2.83-.03*(k%3),.111,[0xc6c98f,0xe0dba1,0xc1c28a,0xcbd091][k%4],.009*(k-3));
    }
  }
  const wash=texturedCanvas(192,192,(g,w,h)=>{
    const grad=g.createLinearGradient(0,0,w,h);grad.addColorStop(0,'rgba(255,248,208,0)');grad.addColorStop(.3,'rgba(254,246,203,.27)');grad.addColorStop(.65,'rgba(255,249,221,.32)');grad.addColorStop(1,'rgba(255,244,203,0)');
    g.fillStyle=grad;g.fillRect(0,0,w,h);g.globalCompositeOperation='destination-out';
    g.fillStyle='rgba(0,0,0,.75)';for(let i=1;i<4;i++)g.fillRect(w*i/4-1,0,2,h);for(let j=1;j<3;j++)g.fillRect(0,h*j/3-1,w,2);
  });
  const washMat=new T.MeshBasicMaterial({map:wash,transparent:true,depthWrite:false});
  for(let j=0;j<3;j++)plane(west+2.4,.033,-(j+.55)*bayLen,4.64,bayLen*.86,washMat,-half,-.10);
  // Swedish wall bars. The rungs clear the backing on little spacer blocks.
  const backZ=-depth+.30;
  function ladder(x0,w){
    for(const s of [-1,1]){
      const xx=x0+s*w*.5;box(xx,1.49,backZ+.08,.088,2.78,.135,0x805537);
      for(const y of [.32,1.6,2.72])box(xx,y,backZ-.02,.126,.14,.17,0x74503c);
    }
    for(let i=0;i<10;i++)cylinder(x0,.31+i*.255,backZ+.145,.038,w+.085,0x9c714b,0,0,half);
  }
  const laddersStart=-width*.045,laddersEnd=width/2-.55,nBars=5,barW=(laddersEnd-laddersStart)/nBars;
  for(let i=0;i<nBars;i++)ladder(laddersStart+barW*(i+.5),barW-.13);
  // Shallow exercise mats with a stitched edge; the user can walk over them.
  const foamGeo=new T.BoxGeometry(1,1,1,12,4,12);
  const foamPos=foamGeo.attributes.position, foamNormals=foamGeo.attributes.normal;
  for(let j=0;j<foamPos.count;j++){
    const x=foamPos.getX(j),y=foamPos.getY(j),z=foamPos.getZ(j);
    const clamp=v=>Math.max(-.44,Math.min(.44,v));
    const dx=x-clamp(x),dy=y-clamp(y),dz=z-clamp(z),len=Math.hypot(dx,dy,dz);
    foamPos.setXYZ(j,clamp(x)+.06*dx/len,clamp(y)+.06*dy/len,clamp(z)+.06*dz/len);
    foamNormals.setXYZ(j,dx/len,dy/len,dz/len);
  }
  const matColors={green:0x279b65,red:0xc84c50,blue:0x3184a5,navy:0x285b8b,aqua:0x49a9bd,yellow:0xd9ac45};
  function mat(x,z,w,d,h,c){
    instance(foamGeo,x,h*.48,z,w,h*.91,d,c);const edge=new T.Color(c).multiplyScalar(.77);
    for(const xx of [-1,1])box(x+xx*(w/2-.026),h*.97,z,.031,.026,d-.04,edge);
    for(const zz of [-1,1])box(x,h*.97,z+zz*(d/2-.026),w-.025,.026,.031,edge);
    for(const side of [-1,1])box(x+side*w*.5,h*.48,z,.021,.045,Math.min(d*.24,.34),edge);
    walk(x,z,w,d,h);
  }
  mat(-width*.078,-depth+1.31,2.18,1.33,.17,matColors.green);
  mat(width*.065,-depth+1.52,2.24,1.33,.19,matColors.red);
  mat(width*.184,-depth+1.27,2.01,1.35,.22,matColors.aqua);
  mat(width*.356,-depth+1.31,2.68,1.32,.21,matColors.navy);
  mat(width*.145,-depth+2.89,1.70,2.14,.20,matColors.blue);
  mat(width*.34,-depth+3.00,1.96,2.25,.21,matColors.aqua);
  // Four wooden steps on the mat, just as in the reference.
  const sx=width*.265,sz=-depth+3.86;
  for(let i=0;i<4;i++){
    const z=sz-i*.38,h=.23*(i+1);box(sx,h/2,z,1.03,h,.39,0xb18045);
    box(sx,h,z,1.12,.057,.45,0xd2a068);box(sx,h-.046,z+.213,1.07,.039,.054,0xb78c58);
    walk(sx,z,1.1,.4,h+.032);
  }

  // Slim open wooden ledge and back of the cushion rack. The individual
  // soft cubes and the collection point are supplied by the throwing game.
  const nth={x:-4.76,z:-15.48,w:5.34};
  box(nth.x,2.29,nth.z,nth.w,.10,.68,0x9a784d);
  box(nth.x,2.36,nth.z+.30,nth.w,.09,.065,0xb18a57);
  for(const xx of [nth.x-nth.w/2+.11,nth.x,nth.x+nth.w/2-.11]){
    box(xx,2.01,nth.z-.18,.12,.43,.11,0x6b5541);
    box(xx,2.11,nth.z+.04,.075,.075,.37,0x8a6750,-.55);
  }
  block(nth.x,nth.z,nth.w,.60,2.43);
  for(const [i,col] of [0x39796b,0xd3a74c,0xc1564f].entries())
    instance(foamGeo,nth.x-1.5+i*1.36,2.51+(i===1?.04:0),nth.z+.02,1.24,.29,.53,col,0,.07*(i-1),.035*(i-1));
  // Folded exercise mats by the last window match the stack to the left
  // of the cushion cupboard. Offset the layers so their padded joins show.
  const stackX=-8.25,stackZ=-14.24;
  for(const [i,col] of [matColors.navy,matColors.green,matColors.red].entries()){
    const xx=stackX+(.5-(i%2))*.13,zz=stackZ+i*.05;
    instance(foamGeo,xx,.12+i*.22,zz,1.72,.24,.89,col,0,.036*(i-1));
    box(xx,.12+i*.22,zz+.448,.29,.032,.033,0x594a43);
  }
  block(stackX,stackZ,1.84,1.08,.67);walk(stackX,stackZ,1.8,.95,.67);
  // Soft contact shadows help ground the mats, the cupboard and the stairs.
  const shade=texturedCanvas(96,96,(g,w,h)=>{
    const gradient=g.createRadialGradient(w/2,h/2,6,w/2,h/2,w/2);
    gradient.addColorStop(0,'rgba(65,43,29,.27)');gradient.addColorStop(.58,'rgba(65,43,29,.16)');gradient.addColorStop(1,'rgba(65,43,29,0)');g.fillStyle=gradient;g.fillRect(0,0,w,h);
  });
  const shadowMat=new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false});
  for(const [xx,zz,w,d] of [[stackX,stackZ,2.49,1.6],[sx,sz-.5,2.1,3.1],[nth.x,-depth+1.0,6.2,2.2],[width*.15,-depth+1.5,8.8,2.84]])plane(xx,.037,zz,w,d,shadowMat,-half);
  // Ceiling light battens hang from the brick vault only by a short fitting.
  for(const x of [-rad,rad])for(const z of [-depth*.28,-depth*.72]){
    box(x,spring+rise-.06,z,.21,.09,1.82,0xb5b1a6);
    box(x,spring+rise-.113,z,.155,.042,1.69,0xf5eed9);
  }
  // The graphic prints on the actual parquet. Its center stays clear so the
  // arriving blocks and the base of the shared tower remain easy to see.
  const targetX=4.4, targetZ=-9;
  const targetTex=texturedCanvas(384,384,(g,w,h)=>{
    const c=w/2;g.translate(c,c);g.strokeStyle='rgba(251,233,164,.95)';g.lineWidth=6;
    g.beginPath();g.arc(0,0,166,0,tau);g.stroke();
    g.setLineDash([8,8]);g.lineWidth=2;g.beginPath();g.arc(0,0,151,0,tau);g.stroke();g.setLineDash([]);
    const tint=['#6ba48e','#dfa84b','#cf6b63','#699fb5'];
    for(let i=0;i<4;i++){
      g.save();g.rotate(i*half);g.fillStyle=tint[i];g.strokeStyle='#f4e8c5';g.lineWidth=2;
      g.beginPath();g.roundRect(-12,-178,24,22,4);g.fill();g.stroke();g.restore();
    }
    g.font='700 24px sans-serif';g.textAlign='center';g.textBaseline='middle';
    g.lineWidth=5;g.strokeStyle='rgba(100,75,48,.66)';g.strokeText('TORRE DE 10',0,105);g.fillStyle='#fff3bf';g.fillText('TORRE DE 10',0,105);
  });
  const ringMaterial=new T.MeshBasicMaterial({map:targetTex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
  plane(targetX,.042,targetZ,3.3,3.3,ringMaterial,-half);
  for(const [geometry,items] of batches){
    const mesh=new T.InstancedMesh(geometry,paint,items.length);
    for(let i=0;i<items.length;i++){mesh.setMatrixAt(i,items[i][0]);mesh.setColorAt(i,items[i][1])}
    mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true;mesh.computeBoundingSphere();mesh.receiveShadow=true;room.add(mesh);
  }
  return room;
}
function buildGardenActions(ctx){
  const T=THREE, chairs=[];
  const chairColors=[0x648560,0x607d94,0xc08753,0x648560];
  const chairGeom=new T.BoxGeometry(1,1,1),inst=[],tmp=new T.Object3D(),tint=new T.Color();
  // Pairs of floor chairs beside the inverted rows leave a continuous passage in the centre of the hall.
  for(const [i,z] of [-14.87,-16.34,-19.12,-20.70].entries()){
    const x=-2.75,yaw=Math.PI/2, seatY=.433;
    const forward={x:Math.sin(yaw),z:Math.cos(yaw)};
    const id='chair-'+i,seat={id,x,z,seatY,yaw,exitX:x+forward.x*.96,exitZ:z+forward.z*.96};
    chairs.push(seat);ctx.solid(x,z,.48,.52,0,.76);
    ctx.spot({id,x:x+.27,z,radius:1.54,label:'Sentarse en la silla'});
    const textureColor=chairColors[i];
    function part(lx,y,lz,w,h,d,c,tilt=0){
      tmp.position.set(x+lx*Math.cos(yaw)+lz*Math.sin(yaw),y,z-lx*Math.sin(yaw)+lz*Math.cos(yaw));
      tmp.quaternion.setFromEuler(new T.Euler(tilt,yaw,0,'YXZ'));tmp.scale.set(w,h,d);tmp.updateMatrix();inst.push([tmp.matrix.clone(),c]);
    }
    part(0,.405,0,.48,.056,.45,textureColor);
    for(const side of [-1,1]){
      part(side*.183,.20,.17,.042,.39,.046,0x765d47);
      part(side*.183,.363,-.174,.043,.715,.044,0x795f48,-.04);
      part(side*.18,.219,-.015,.03,.038,.38,0x897053);
    }
    part(0,.65,-.185,.475,.208,.045,textureColor,-.06);part(0,.735,-.19,.48,.042,.053,textureColor);
    part(0,.245,-.16,.386,.04,.03,0x8d7053);
  }
  const ensemble=new T.InstancedMesh(chairGeom,new T.MeshLambertMaterial(),inst.length);ensemble.name='Sillas del salón del vitral';
  inst.forEach(([mat,c],i)=>{ensemble.setMatrixAt(i,mat);ensemble.setColorAt(i,tint.setHex(c))});
  ensemble.receiveShadow=true;ensemble.castShadow=true;ensemble.computeBoundingSphere();ctx.scene.add(ensemble);
return chairs
}

 const T=THREE,solids=[],floors=[],ticks=[],marks=[]
 const ctx={scene,solid:(x,z,w,d,lo=0,hi=5)=>{if(lo<1.58&&hi>.23)solids.push({x,z,w:w/2,d:d/2})},
   ground:(x,z,w,d,h)=>floors.push({x,z,w,d,h:typeof h==='function'?h:()=>h}),
   tick:fn=>ticks.push(fn),spot:o=>marks.push(o),progress:()=>[A.done('pecera')?'pez':'',A.done('vitral')?'vidrio':'']}
 scene.background=new T.Color(0xd6e0d2);scene.fog=new T.Fog(0xd6e0d2,60,110)
 scene.add(new T.HemisphereLight(0xf8f7ed,0xc7bba2,1.62))
 const lamp=new T.DirectionalLight(0xffedd1,1.85);lamp.position.set(-30,46,21);scene.add(lamp)
 buildInterior(ctx);buildFachada(ctx);buildRearGallery(ctx);buildMultiuso(ctx);buildPatios(ctx);buildGardenActions(ctx)
 const spawn={x:0,z:-40,yaw:PI},exit={x:0,z:-43.5}
 const chairZ=[-20.7,-17.9,-14.9],inks=[0xe76351,0x52bcb0,0xffc245]
 const chairs=chairZ.map((z,i)=>{
   const g=new T.Group(),wood=0xaf7650
   scene.add(g);g.position.set(3.05,4.64,z)
   block(g,0,.43,0,.61,.07,.57,inks[i])
   block(g,.27,.76,0,.08,.29,.58,inks[i])
   for(let k of [-1,1]){
     block(g,.244,.451,k*.22,.047,.884,.047,wood)
     block(g,-.244,.22,k*.22,.047,.42,.047,wood)
     block(g,0,.21,k*.22,.51,.039,.042,wood)
   }
   solids.push({x:3.05,z,w:.35,d:.34})
   return g
 })
 const corners=[[-1.98,-7.4],[1.79,-1.72],[-2.16,6.82]]
 const tiles=corners.map(([x,z],i)=>{
   const gem=new T.Mesh(new T.OctahedronGeometry(.245),new T.MeshBasicMaterial({color:inks[i]}))
   gem.position.set(x,1.02,z);scene.add(gem);return gem
 })
 const jar=new T.Group();scene.add(jar)
 const tube=new T.CylinderGeometry(.5,.5,1,18)
 block(jar,0,0,0,.33,.39,.33,0x37adbc,false,tube)
 block(jar,0,.076,0,.338,.123,.338,0xffe29b,false,tube)
 block(jar,0,.2,0,.35,.077,.35,0xf37d57,false,tube)
 const feed=Array.from({length:14},(_,i)=>block(scene,0,0,0,.032,.032,.032,i%2?0xffbc65:0xa36132))
 const progress=d.jardin213||{}
 let film=null,time=0,chair=progress.chair||0,glass=progress.glass||0,carrying=!!progress.carrying
 let ready=chair===0&&A.done('sillas')
 function keep(){d.jardin213={chair,glass,carrying};save()}
 const spots=['pecera','sillas','vitral'].map(id=>{
   const ring=new T.Mesh(new T.RingGeometry(.55,.62,32),new T.MeshBasicMaterial({color:0xffdc78,side:T.DoubleSide,transparent:true,depthWrite:false,toneMapped:false}))
   ring.rotation.x=-PI/2;scene.add(ring)
   return {id,ring,action(){start(id)}}
 })
 function locate(){
   const p=(i,x,z,label)=>Object.assign(spots[i],{x,z,label})
   if(carrying)p(0,-3.15,-33.04,'Alimentar a los peces')
   else p(0,-6,20.7,'Recoger alimento para peces')
   p(1,1.77,chairZ[chair],'Bajar silla · '+(chair+1)+'/3')
   if(glass===3)p(2,.05,-18.1,'Restaurar el vitral')
   else p(2,...corners[glass],'Recoger tesela · '+(glass+1)+'/3')
   for(const o of spots)o.ring.position.set(o.x,.052,o.z)
 }
 locate()
 function start(id){
   if(film)return
   effect('chime')
   if(id==='sillas')ready=false
   if(id==='pecera'&&!carrying){carrying=true;locate();keep();A.toast('Llevá el alimento a la pecera · Q para volver al vestíbulo',3);return}
   if(id==='vitral'&&glass<3){
     glass++;locate();keep()
     A.toast(glass<3?'Teselas · '+glass+' de 3. Q para seguir por la galería.':'¡Tres teselas! Q para volver al vitral.',2.3)
     return
   }
   film={id,age:0,length:id==='sillas'?(chair===2?3.2:1.8):3.5}
 }
 function finish(id){
   film=null
   if(id==='sillas'&&++chair<3){locate();keep();A.toast('Sillas preparadas · '+chair+'/3 · Q para la siguiente');return}
   if(id==='pecera')carrying=false
   if(id==='vitral')glass=0
   if(id==='sillas'){chair=0;ready=true}
   locate();keep();A.award(id);A.toast({pecera:'¡Los peces ya comieron!',sillas:'¡Listas las sillas para la clase!',vitral:'¡El vitral recuperó sus colores!'}[id])
 }
 function height(x,z){
   let y=.026
   for(let f of floors)if(abs(x-f.x)<=f.w*.5&&abs(z-f.z)<=f.d*.5)y=max(y,f.h(x,z))
   return y
 }
 // El eje norte-sur atraviesa la entrada, el vitral, la galería y los salones.
 function free(x,z,r=.33){
   if(z< -44.7||z>42.5)return false
   const bounds=z< -36?12.42:z< -24?11.9:z< -11?7.93:z<12?37.83:z<13?3.93:z<27?(x<0?14.92:11.86):9.86
   if(abs(x)>bounds-r)return false
   for(const q of solids)if(abs(q.x-x)<q.w+r&&abs(q.z-z)<q.d+r)return false
   return true
 }
 let px=spawn.x,pz=spawn.z
 function resolve(x,z,r=.32){
   if(free(x,z,r))return {x,z}
   if(free(px,z,r))return {x:px,z}
   if(free(x,pz,r))return {x,z:pz}
   return {x:px,z:pz}
 }
 const line=(p,q,r=.36)=>{
   const n=Math.ceil(hypot(p.x-q.x,p.z-q.z)/.19)||1
   for(let i=1;i<=n;i++)if(!free(p.x+(q.x-p.x)*i/n,p.z+(q.z-p.z)*i/n,r))return false
   return true
 }
 // Rejilla de medio metro con compactación por visibilidad. Permite iniciar Q
 // desde un aula o desde los dos patios, rodeando mesas, juguetes y paredes.
 const grid=new Uint8Array(154*182)
 function path(x,z,tx,tz){
   const a={x,z},b={x:tx,z:tz}
   if(line(a,b))return [b]
   const cell=(x,z)=>Math.round(x*2)+77+154*(Math.round(z*2)+90)
   const at=n=>({x:(n%154-77)*.5,z:(Math.floor(n/154)-90)*.5})
   function ok(i){
     if(!grid[i]){const p=at(i);grid[i]=free(p.x,p.z,.4)?1:2}
     return grid[i]===1
   }
   const queue=[],prev=new Int32Array(grid.length)
   let best=-1
   for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
     const n=cell(x,z)+i+j*154
     if(ok(n)&&line(a,at(n),.32)){queue.push(n);prev[n]=-1}
   }
   for(let k=0;k<queue.length;k++){
     const i=queue[k],p=at(i)
     if(hypot(p.x-tx,p.z-tz)<1.45&&line(p,b)){best=i;break}
     for(let j of [i-1,i+1,i+154,i-154])if(!prev[j]&&ok(j)){prev[j]=i;queue.push(j)}
   }
   const steps=[b]
   for(let i=best;i>0;i=prev[i])steps.unshift(at(i))
   const out=[]
   for(let p=a,i=0;i<steps.length;){
     let j=i
     while(j+1<steps.length&&line(p,steps[j+1],.57))j++
     p=steps[j];out.push(p);i=j+1
   }
   return out
 }
 function update(x,z,dt){
   time+=dt;px=x;pz=z
   for(let f of ticks)f(time,dt)
   if(film)film.age+=dt
   const u=film?min(1,film.age/film.length):0,id=film?.id
   for(const o of spots){o.ring.visible=!film;o.ring.material.opacity=.62+.26*cos(4*time)}
   chairs.forEach((o,i)=>{
     const f=ready||i<chair?1:i===chair&&id==='sillas'?min(1,u*(i===2?1.9:1.13)):0
     const t=f*f*(3-2*f)
     o.position.y=4.70*(1-t)+.03+.06*sin(3*time+i)*(1-t)
     o.rotation.z=PI*(1-t)
   })
   tiles.forEach((o,i)=>{
     o.visible=i>=glass||id==='vitral';o.rotation.y=time*2+i
     o.position.y=1.12+.08*sin(time*3+i)
     if(id==='vitral'){
       const t=min(1,u*1.33)
       o.position.set(.05+(i-1)*1.7*t,.9+4.17*t, -18.1+.87*sin(PI*2*t+i)*t)
       o.scale.setScalar(1+t)
     }else{
       const pos=corners[i]
       o.position.x=pos[0];o.position.z=pos[1];o.scale.setScalar(1)
     }
   })
   jar.rotation.y=time;jar.rotation.z=0
   if(id==='pecera'){jar.position.set(-3.13,2.55,-31.69);jar.rotation.z=-min(1,4*u)*2.43}
   else if(carrying)jar.position.set(x+.38*cos(w.yaw),.99,z+.38*sin(w.yaw))
   else jar.position.set(-6,1+.09*sin(time*3),20.7)
   feed.forEach((o,i)=>{
     const p=(u*2.14+i/14)%1
     o.visible=id==='pecera';o.position.set(-3.15+.66*sin(8*i)*p,2.43-1.33*p,-31.49+.18*cos(8*i))
   })
   if(id==='sillas'&&chair===2&&u>.54){
     const t=sin((u-.54)/.46*PI)
     A.pose(hero,{x:x+(3.05-x)*t,z:z+(chairZ[chair]-z)*t,yaw:-PI/2,y:-.35*t})
     const b=hero.children[0].skeleton.bones
     for(let leg of [5,11]){b[leg].rotation.x=1.56*t;b[leg+1].rotation.x=-1.56*t}
   }
   for(let teacher of teachers){
     const {npc,p}=teacher,dist=hypot(x-p.x,z-p.z)
     npc.visible=dist<22
     if(!npc.visible)continue
     A.pose(npc,{...p,y:.025,yaw:dist<7?atan2(x-p.x,p.z-z):p.yaw})
     if(dist<6){
       const bones=npc.children[0].skeleton.bones
       bones[14].rotation.z=1.81
       bones[15].rotation.z=.58+.55*sin(time*6)
     }
   }
   if(film&&u===1)finish(id)
 }
 function camera(x,z,yaw){
   if(film){
     const t=film.age/film.length
     if(film.id==='pecera'){
       cam.position.set(-3.15+.86*sin(PI*t*2),1.62+.5*t,-34.16);cam.lookAt(-3.15,1.74,-31.4)
     }else if(film.id==='sillas'){
       cam.position.set(-.96,1.85,chairZ[chair]-1.8);cam.lookAt(2.7,2.72-1.74*t,chairZ[chair])
     }else{
       cam.position.set(.84*sin(t*4),1.29,-21.3);cam.lookAt(.07,1.8+3.32*min(1,t*1.56),-17.4)
     }
     cam.fov=cam.aspect<1?86:62
   }else{
     const dx=-sin(yaw),dz=cos(yaw),h=height(x,z)
     let l=.07
     while(l<3.64&&free(x+dx*(l+.16),z+dz*(l+.16),.11))l+=.11
     cam.position.set(x+dx*l,h+1.8+.47*min(1,l/2.1),z+dz*l)
     cam.lookAt(x-dx*1.6,h+1.29,z-dz*1.6);cam.fov=cam.aspect<1?81:66
   }
   cam.updateProjectionMatrix();cam.updateMatrixWorld()
 }
 function drawMap(g){
   g.fillStyle='#865b56'
   for(let rect of [[-12,-44,24,20],[-8,-24,16,13],[-4,-11,8,24],[-15,13,27,14],[-10,27,20,16]])g.fillRect(...rect)
   g.fillStyle='#3f8063'
   g.fillRect(-38,-11,34,23);g.fillRect(4,-11,34,23)
 }
 const zoneName=(x,z)=>'Jardín 213 · '+(z< -36?'Entrada':z< -24?'Vestíbulo':z< -11?'Salón del vitral':z<12?(abs(x)>4?'Patio':'Galería'):z<27?(x< -4?'Aula lateral':x>4?'Taller':'Galería'):'Salón multiuso')
 const roots=scene.children.slice()
 const teachers=[{x:2.53,z:-30.7,yaw:-PI/2},{x:-7.62,z:18.64,yaw:PI/2}].map((p,i)=>{
   const npc=A.actor('woman',i+1);scene.add(npc)
   solids.push({x:p.x,z:p.z,w:.27,d:.27})
   return {npc,p}
 })
 function dispose(){
   for(let {npc} of teachers)npc.traverse(o=>o.skeleton?.dispose())
   const geo=new Set(),materials=new Set(),maps=new Set()
   for(let root of roots)root.traverse(o=>{
     if(o.isInstancedMesh)o.dispose()
     if(o.geometry&&o.geometry!==cube)geo.add(o.geometry)
     if(o.material&&!Array.isArray(o.material)&&!Array.from(mats.values()).includes(o.material))materials.add(o.material)
   })
   for(let m of materials){if(m.map)maps.add(m.map);m.dispose()}
   for(let m of maps)m.dispose()
   for(let g of geo)g.dispose()
 }
 return {spawn,exit,spots,npcs:[],drawMap,update,camera,path,height,resolve,dispose,zoneName,cinematic:()=>!!film}
}

// Cuatro sitios de Montevideo. Escala local en metros; geometría agrupada por
// material y figura para no añadir una llamada de dibujo por ventana.
const sitios8=(()=>{
 const zinc=0x283438,bronze=0xb4894e,glass=0x3f525c,white=0xffefd5,stone=0xdec49e,sand=0xc0a27f,green=0x456559
 const box=new T.BoxGeometry(),roundPost=new T.CylinderGeometry(1,1,1,14)
 const globe=new T.SphereGeometry(1,12,8),lantern=new T.CylinderGeometry(.42,1,1,14)
 const iron=new T.MeshStandardMaterial({roughness:.73,metalness:.11}),glow=new T.MeshBasicMaterial({toneMapped:false})
 const point8=(g,x,z)=>({x:g.position.x+cos(g.rotation.y)*x+sin(g.rotation.y)*z,z:g.position.z-sin(g.rotation.y)*x+cos(g.rotation.y)*z})
 let game8=null,ball,arrow,pitch,lookout,savedFog,nearby8=[]
 function model(C,name,x,z,a,range){
   const g=new T.Group(),pieces=new Map(),tmp=new T.Object3D()
   g.name=name;g.position.set(x,0,z);g.rotation.y=a;C.scene.add(g);nearby8.push([g,range])
   function add(geom,col,x,y,z,w,h,d,ry=0,rz=0,rx=0,lit=false){
     const key=lit?glow:geom
     if(!pieces.has(key))pieces.set(key,[])
     tmp.position.set(x,y,z);tmp.rotation.set(rx,ry,rz,'YXZ');tmp.scale.set(w,h,d);tmp.updateMatrix()
     pieces.get(key).push([tmp.matrix.clone(),col])
   }
   const b=(...v)=>add(box,...v)
   const pillar=(col,x,y,z,r,h)=>add(roundPost,col,x,y,z,r,h,r)
   const leaf=(col,x,y,z,w,h,d,a=0)=>add(globe,col,x,y,z,w,h,d,a)
   function finish(){
    for(const [key,list] of pieces){
     const mesh=new T.InstancedMesh(key===glow?box:key,key===glow?glow:iron,list.length)
     for(const [j,[m,c]] of list.entries()){mesh.setMatrixAt(j,m);mesh.setColorAt(j,new T.Color(c))}
     mesh.castShadow=mesh.receiveShadow=key!==glow;mesh.name=name;g.add(mesh)
    }
   }
   function bench(x,z,a=0){
    for(let d of [-1,1])b(zinc,x+d*cos(a),.33,z-d*sin(a),.12,.6,.56,a)
    for(let j=-1;j<=1;j++)b(0xb46b41,x+j*.22*sin(a),.64,z+j*.22*cos(a),2.65,.09,.205,a)
    b(0x9e6036,x-.28*sin(a),.94,z-.28*cos(a),2.66,.43,.12,a)
   }
   function lamp(x,z){
    pillar(zinc,x,1.96,z,.08,3.9);pillar(zinc,x,.42,z,.19,.8)
    b(0xffdc9e,x,3.93,z,.41,.59,.41,0,0,0,true);b(zinc,x,4.28,z,.57,.11,.57)
   }
   function planter(x,z){
    b(0xb27854,x,.37,z,2.2,.7,1.03);b(stone,x,.7,z,2.4,.16,1.15)
    for(let j=-2;j<=2;j++){
     leaf(j%2?0x527842:0x799849,x+j*.41,.91,z,.39,.32,.44)
     leaf(j%2?0xcc6179:0xffba56,x+j*.41,1.18,z+.17,.15,.14,.16)
    }
   }
   return {g,b,add,pillar,leaf,finish,bench,lamp,planter}
 }
 function salvo(C){
   const {g,b,add,pillar,leaf,finish,bench,lamp}=model(C,'Palacio Salvo · Plaza Independencia',-1161,3278,.077,715)
   lookout=g
   // Cuerpo bajo, pasaje porticado y ventanas en las cuatro caras.
   b(stone,16.75,19,13,33.5,27,52)
   b(0x56473a,16.75,2.95,13,28.9,5.9,47.5)
   for(const [a,x,z,n] of [[PI,16.75,-13,8],[-PI/2,0,13,13],[PI/2,33.5,13,13],[0,16.75,39,8]]){
    const wall=(c,u,h,d,w,y,l,r=0)=>b(c,x+u*cos(a)+d*sin(a),h,z-u*sin(a)+d*cos(a),w,y,l,a,r)
    const len=n===8?33.5:52,span=len/n
    for(let j=0;j<=n;j++){
      const u=-len/2+j*span
      wall(sand,u,2.8,0,.75,5.6,.98);wall(stone,u,.63,0,.96,1.2,1.22)
      wall(white,u,4.12,.12,1,.44,1.28)
      wall(0xe6ccaa,u,18.45,.17,.41,25.4,.36)
      if(j===n)continue
      const m=u+span/2
      for(let i=0;i<9;i++){
       const t=(i+.5)*PI/9
       wall(white,m+cos(t)*(span-.45)/2,4+1.44*sin(t),.36,.78,.28,.35,t-PI/2)
      }
      wall(glass,m,2.65,-2.22,span-.45,5.13,.22)
      wall(bronze,m,2.6,-2.07,.1,5.08,.12)
      for(let i=0;i<7;i++){
       let v=7.56+3.51*i
       wall((i*7+j*3)%13===4?0xc99968:glass,m,v,.056,1.89,2.24,.13)
       wall(bronze,m,v,.14,.095,2.26,.1);wall(white,m,v+1.2,.21,2.26,.19,.45)
       wall(sand,m,v-1.18,.22,2.26,.23,.45)
       if(i===1||i===5){wall(stone,m,v-.93,.57,3,.38,.98);wall(zinc,m,v-.33,1.02,2.94,.1,.09)
        for(const y of [-1.3,-.8,-.35,.35,.8,1.3])wall(zinc,m+y,v-.57,1.02,.075,.63,.08)}
      }
    }
   }
   for(let [h,k,c] of [[5.84,.83,white],[6.23,.19,sand],[14.3,.36,white],[28.7,.63,sand],[29.3,.24,white],[31.28,.91,stone],[32.55,.55,white]])
    b(c,16.75,h,13,34.5+k,k,53+k)
   // Torre esquinera, cuerpos escalonados, pináculos y linterna. La cara de
   // la plaza mira al oeste y la más corta da a la avenida 18 de Julio.
   const X=10,Z=-2
   for(let [y,w,h,n] of [[32.7,23.5,8.2,2],[40.9,20.1,7.6,2],[48.5,16.4,24,7],[72.5,14.3,7.3,2],[79.8,10.6,5,1]]){
     b(stone,X,y+h/2,Z,w,h,w)
     for(let j=0;j<4;j++){
      const a=j*PI/2
      for(let i=-2;i<=2;i++){
       const l=i*w*.178,r=w*.505,u=X+l*cos(a)+r*sin(a),v=Z-l*sin(a)+r*cos(a)
       for(let m=0;m<n;m++)b(glass,u,y+h*(m+.5)/n,v,w*.114,h/n*.66,.2,a)
       b(white,u+r*.134*cos(a),y+h*.5,v-r*.134*sin(a),.31,h,.39,a)
      }
     }
     for(let i of [-1,1])for(let j of [-1,1]){
       const u=X+i*w*.46,v=Z+j*w*.46,r=w*.107
       pillar(sand,u,y+h/2,v,r,h);pillar(white,u,y+h,v,r+.24,.66)
       add(lantern,0x9b7150,u,y+h+1.4,v,r+.31,2.7,r+.31)
       leaf(bronze,u,y+h+3,v,.51,.72,.51)
     }
     b(white,X,y+h,Z,w+.92,.69,w+.92)
   }
   for(let j=0;j<4;j++)pillar(j%2?sand:white,X,85.1+.56*j,Z,6-j*.59,.65)
   pillar(glass,X,89.08,Z,3.94,4.5)
   for(let i=0;i<16;i++)pillar(stone,X+4*cos(i*PI/8),89.25,Z+4*sin(i*PI/8),.22,4.95)
   pillar(white,X,91.59,Z,4.69,.59);leaf(0x927556,X,92,Z,4.32,3.78,4.32)
   pillar(0x604938,X,98.6,Z,.16,7.6);leaf(bronze,X,102.4,Z,.31,.44,.31)
   for(let i=0;i<14;i++)b(0xffd89c,X+2.67*cos(i*PI/7),103.3,Z+2.67*sin(i*PI/7),.85,.31,.33,-i*PI/7,0,0,true)
   sign(g,'P A L A C I O   S A L V O',-.76,6.32,13,13,1.44,'#393332','#f2d397',-PI/2)
   sign(g,'MIRADOR    ↑',-.65,3.32,11,3.35,.75,'#334541','#f4dfb8',-PI/2)
   // La explanada y su alineación de palmeras.
   b(0xc7b39f,-87,.063,-15,114,.08,148)
   for(let j=-3;j<=3;j++)for(let side of [-1,1]){
      let u=-88+side*41,v=j*20-15
      b(0x6a8f4f,u,.135,v,18,.12,16.5);pillar(0x856645,u,5.37,v,.36,10.72)
      for(let k=0;k<10;k++)leaf(k%2?0x4e7245:0x638249,u+2.1*cos(k*PI/5),10.92,v+2.1*sin(k*PI/5),3.01,.52,.78,-k*PI/5)
      bench(u-side*12,v,side*PI/2);lamp(u-side*12,v+7)
   }
   for(let j=0;j<6;j++)b(0x8b7763,-87,.4+j*.56,-15,17-j,.69,12-j)
   b(sand,-87,5.5,-15,10,5.62,5.2)
   const patina=0x344c42
   leaf(patina,-87,10.5,-15,3.12,1.08,1.08);leaf(patina,-84.06,11.8,-15,1.11,1.21,.65)
   for(let i of [-1,1])for(let j of [-1,1])b(patina,-87+i*1.88,9.13,-15+j*.62,.46,2.8,.43,0,i*.22)
   leaf(patina,-87,12.15,-15,.91,1.55,.83);leaf(patina,-87,13.87,-15,.46,.64,.53)
   finish()
   return {...point8(g,-2.4,11),wall:point8(g,0,11),id:'salvo',name:'Palacio Salvo',street:'Plaza Independencia 848 · 18 de Julio',a:.077-PI/2}
 }
 function mam(C){
   // Conservar las naves, arcos y relojes importados de kiri.txt.
   const m=sight('mam'),{g,b,pillar,leaf,bench,lamp,planter,finish}=model(C,'Mercado Agrícola · Acceso José L. Terra',m.wall.x,m.wall.z,m.a,235)
   for(let s of [-1,1]){
    for(let j=0;j<6;j++){
     const u=s*(6.4+j*4.95)
     b(green,u,3.69,.57,.135,7.3,.29);b(bronze,u,3.62,.7,.34,.22,.34)
     if(j===3||j===1)planter(u,.96)
    }
    for(let j=0;j<10;j++){
     const x=s*(1.03+j*.44)
     b(j%2?0xd8af64:green,x,4.88,1.34,.44,.135,3.31,0,0,.12)
     b(green,x,4.55,2.98,.44,.35,.18)
    }
    pillar(green,s*4.76,2.35,2.71,.11,4.68);pillar(bronze,s*4.76,.48,2.71,.22,.92)
    b(green,s*4.31,4.06,2.7,1.37,.115,.12,0,s*.8)
    for(let j=0;j<5;j++)leaf(0xffdaa0,s*(.45+j*.85),4.36,2.74,.11,.17,.11)
    bench(s*14,.8);lamp(s*20,1.17)
    for(let j=0;j<3;j++)b(s>0?0x8a473b:0x2c6654,s*(22+j*.51),4.93,.37,.49,2.76,.12)
    sign(g,s>0?'GOES':'MAM',s*22.52,5,.45,1.42,.86,'#734238','#fff0cb')
   }
   b(green,0,4.73,1.3,1.72,.18,3.14)
   sign(g,'MERCADO AGRÍCOLA',0,4.36,3.09,8.29,.84,'#15453f','#f8d986')
   finish()
 }
 function pioneras(C){
   const m=sight('pioneras'),{g,b,add,pillar,leaf,bench,lamp,planter,finish}=model(C,'Las Pioneras · Estación Agraciada',m.x,m.z,.502,218)
   b(0xb8b3a7,0,.073,0,32,.063,53)
   for(let i=-7;i<=7;i++)b(0x98968b,i*2,.111,0,.027,.015,51)
   for(let j=0;j<6;j++){
     const z=2+4.65*j
     b(zinc,0,6.8,z,28.9,.22,.21)
     for(let side of [-1,1]){
      b(zinc,side*14.2,3.47,z,.18,6.87,.18);b(zinc,side*14.2,.5,z,.38,1,.38)
      b(zinc,side*7.11,8.53,z,14.75,.21,.22,0,-side*.237)
      b(zinc,side*13.24,5.83,z,3,.18,.15,0,-side*.77)
      for(let i=1;i<=7;i++){
       const h=3.48-i*.466
       b(zinc,side*(2*i-1),6.8+h*.5,z,.09,h,.11)
       b(zinc,side*(2*i-1),6.8+h*.5,z,.09,hypot(2,h),.11,0,-side*atan2(2,h)*(i%2?1:-1))
      }
     }
   }
   for(let u of [-14.2,-8,0,8,14.2])b(zinc,u,10.22-abs(u)*.238,13.65,.15,.21,23.9)
   for(let s of [-1,1]){
    for(let j=0;j<5;j++){bench(s*11,4.9+4.64*j,s*PI/2);planter(s*12.94,4.9+4.64*j)}
    lamp(s*12.45,-12)
    b(0x753766,s*10,1.23,-8,.22,2.41,5.8)
    sign(g,'LAS PIONERAS',s*9.8,1.47,-8,5.14,1.13,'#753766','#ffdaaa',-s*PI/2)
   }
   sign(g,'ESTACIÓN AGRACIADA',0,7.83,25.55,10.28,1.27,'#20292e','#ffe3bc')
   finish()
 }
 function misiones(C){
   const {g,b,add,pillar,leaf,lamp,bench,planter,finish}=model(C,'Goes · Plaza de las Misiones',841,179,-.42,201)
   pitch=g
   const line=0xf5e9c8
   for(let j=0;j<10;j++)b(j%2?0x578b52:0x5e9357,-22,.105,-20+4.5*j,26,.108,4.5)
   for(let s of [-1,1]){
    b(line,-22+12*s,.175,0,.119,.028,42);b(line,-22,.175,21*s,24,.028,.12)
    b(line,-22,.175,12*s,16,.028,.12)
    for(let n of [-1,1]){
      b(line,-22+8*n,.175,16.5*s,.11,.028,9)
      pillar(line,-22+3.1*n,1.42,21*s,.089,2.84)
      pillar(0x46544c,-22+3.1*n,1.35,22.6*s,.046,2.67)
    }
    b(line,-22,2.78,21*s,6.34,.15,.14)
    for(let i=-12;i<=12;i++)b(0xe5d8b9,-22+i*.253,1.41,22.62*s,.023,2.64,.025)
    for(let i=0;i<11;i++){
      b(line,-22,.3+i*.24,22.63*s,6.23,.021,.02)
      for(let n of [-1,1])b(line,-22+3.1*n,.3+i*.24,21.81*s,.019,.019,1.61)
    }
    for(let j=0;j<4;j++){bench(-6,7*s+4*j*s,-PI/2);bench(16,7*s+4*j*s,PI/2)}
    for(let x of [-36,-7,17,32])lamp(x,s*22.84)
    b(0xd6b481,1,.087,32*s,74,.062,3.7)
    for(let j=-3;j<=3;j++){
      pillar(0x755038,j*9,1.78,36*s,.19,3.6)
      leaf(j%2?0x5d733b:0x779045,j*9,4.67,36*s,2.71,2.92,2.4)
    }
   }
   b(line,-22,.175,0,24,.028,.13)
   for(let i=0;i<32;i++){
     let a=i*PI/16
     b(line,-22+4*cos(a),.176,4*sin(a),.113,.03,.81,-a)
   }
   b(0xd5bd95,24,.097,0,3,.08,62)
   b(0x762e33,-22,2.32,-26,12.6,4.35,.19)
   sign(g,'GOES   •   PLAZA DE LAS MISIONES',-22,3.22,-25.86,12.4,1.65,'#762e33','#ffe7b6')
   for(const j of [-1,1])planter(-22+j*4.5,-25.16)
   finish()
   ball=new T.Group()
   block(ball,0,0,0,.22,.22,.22,white,false,globe)
   for(let j=0;j<6;j++){
     const a=j*PI/3
     block(ball,.196*cos(a),.196*sin(a),0,.067,.067,.067,0x172733,false,sphere)
   }
   for(let j of [-1,1])block(ball,0,0,j*.195,.074,.074,.07,0x172733,false,sphere)
   g.add(ball);ball.position.set(-22,.39,-10)
   arrow=new T.Group();g.add(arrow);arrow.position.set(-22,.237,-10)
   block(arrow,0,0,-1.8,.168,.058,2.47,0xffc75f,true)
   for(let i of [-1,1])block(arrow,i*.29,0,-2.83,.16,.059,.93,0xffd672,true).rotation.y=i*.79
   arrow.visible=false
   return {...point8(g,-22,-8.98),wall:point8(g,-22,-21),id:'misiones',name:'Plaza de las Misiones',street:'Ramón del Valle Inclán y Colorado · Goes',a:-.42}
 }
 function mount(C){
    mam(C);pioneras(C)
    for(const p of [misiones(C),salvo(C)]){
       p.special=true;p.shop=false;C.landmarks.push(p);C.spots.push(p)
    }
    const update=C.update
    C.update=(x,z,dt)=>{
       update(x,z,dt)
       for(const [g,r] of nearby8)g.visible=hypot(x-g.position.x,z-g.position.z)<r
    }
 }
 function offers(){
   for(let id of ['misiones','salvo']){
     const p=sight(id)
     offer(p,3.32,id==='salvo'?'Subir al mirador':'Jugar un penal',()=>play(id),23)
   }
 }
 function close(){
   if(!game8)return
   if(game8.id==='misiones'){arrow.visible=false;ball.position.set(-22,.39,-10)}
   else city.scene.fog.density=savedFog
   w.inRide=false;game8=null;w.button='';refresh()
 }
 function play(id){
    if(w.car||w.inRide||w.arrest||w.ended||game8)return
    clearKeys();stop();item=null;w.inRide=true;w.player.speed=0
    game8={id,time:0,angle:0,flight:0}
    savedFog=city.scene.fog.density
    if(id==='salvo'){
       effect('door');w.button='Bajar del mirador';toast('Palacio Salvo   ·   Mirador',2.7)
    }else{
       moveTo(sight(id),.42);say('Vos','¡Qué divertido! Jugaría todo el día.');arrow.visible=true;arrow.rotation.y=0
       w.button='Patear';toast('Pateá al centro del arco  ·  Q para salir',3.2)
    }
 }
 function act(){
   const a=game8
   if(a.id==='salvo'){
     if(a.time>=1.8)award('salvo')
     close();return
   }
   if(a.flight)return
   a.flight=.001;a.x=11*Math.tan(a.angle);arrow.visible=false;effect('hit')
   w.button=''
 }
 function step(dt, u){
   const a=game8
   w.t+=dt;w.dt=dt;w.ttl=max(0,w.ttl-dt);a.time+=dt
   if(w.ended||w.arrest||zone!=='C'){close();return w}
   if(a.id==='salvo'){
      if(a.time>=3&&!done('salvo'))award('salvo')
      if(a.time>=8)close()
   }else if(!a.flight){
      a.angle=.545*sin(a.time*2.48);arrow.rotation.y=-a.angle
   }else{
      a.flight+=dt
      const k=min(1,a.flight/.69),r=min(1,a.flight/.78)
      ball.position.set(-22+a.x*r,.39+sin(k*PI)*1.51+.4*sin(r*PI),-10-12.13*r)
      ball.rotation.x=-20*r
      if(a.flight>1.05){
        if(abs(a.x)<2.91){award('misiones');close();toast('¡Gol en el barrio Goes!')}
        else{
          a.flight=0;a.time=0;w.button='Patear'
          ball.position.set(-22,.39,-10);arrow.visible=true;arrow.rotation.y=0
          toast('Afuera  ·  Probá de nuevo',1.4)
        }
      }
   }
   return w
 }
 function draw(){
   const a=game8;if(!a)return
   marker.visible=false
   const view=(g,u,y,v,x,h,z,fov)=>{
     const eye=point8(g,u,v),p=point8(g,x,z)
     camera.position.set(eye.x,y,eye.z);camera.lookAt(p.x,h,p.z)
     camera.fov=fov+(camera.aspect<1?17:0);camera.updateProjectionMatrix();camera.updateMatrixWorld()
   }
   if(a.id==='misiones'){
     const r=min(1,a.flight/.71)
     view(pitch,-22+1.35*(1-r),3.41+r*.65,-5-r*6,-22+(a.x||0)*r*.75,.62,-16.8-4*r,57)
   }else{
     city.scene.fog.density=.00142
     if(a.time<2.7){
       const v=a.time/2.7,k=v*v*(3-2*v)
       view(lookout,-37-36*k,6+81*k,-27-33*k,11,14+53*k,1,66)
     }else if(a.time<5.25){
       view(lookout,-3,78,-6,-96,8,12-(a.time-2.7)*22,57)
     }else{
       view(lookout,8,77,-15,130,23,-48+(a.time-5.25)*9,59)
     }
   }
 }
 return {mount,offer:offers,active:()=>!!game8,act,step,draw,close}
})()

function estado13(){return {w,d,zone,area,room,trip,flight,out:outside(),autoOn,menuOpen,
 blocked:riders.busy()||sitios8.active()||driveBoat||!!jump||G.menuState()!=='drive'||!!w?.knock13}}
const calle13=crearCalle13({T,G,actor,actorPose,local,avatar,point,dist,dz,state:estado13,effect,crime,award,say,toast,stop,service,ride,movilidad})
const cuadra13=crearCuadra13({T,G,actor,actorPose,block,sign,scene,art,point,dist,offer,local,money,crime,denuncia,say,toast,effect,save,open,close,choose,row,state:estado13,perseguir:calle13.perseguir})
const items13=crearItems13({state:estado13,toast,save,effect,fmt,choose,vehiculo:calle13.vehiculo,banana:calle13.banana,stop})
const mercados10=makeSunsetMarkets({items13,tumbar:calle13.tumbar,isBanana:calle13.isBanana,T,actor,actorPose,block,sign,art,camera,
 state:()=>({w,zone,area,out:outside(),trip}),point,dist,dz,near,effect,crime,award,say,toast,fmt})
function getCity(){
 if(!city){city=world(buildCity);sitios8.mount(city);decorate(city);mercados10.mount(city);installSalons(city);feria.mount(city);city.scene.add(ring);montarJardin(city)}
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
 mar9.clear()
 clearMatrix()
 sitios8.close()
 body.classList.toggle('enJardin',k==='V'&&room?.kind==='jardin')
 moneda8.reset();carnaval8.reset();clearFavor();resetGang();if(w.boarding)finishBoard()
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
 const e=$('sdArrival');e.classList.remove('teleArrival');$('sdSub').textContent=sub;$('sdCity').textContent=title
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
 clearMatrix()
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
 if(island()){game.enterCar(f);if(w.car&&stolen){denuncia('Vecino');if((d.premios.auto||0)<6){d.maldad+=10;d.premios.auto=(d.premios.auto||0)+1}save()}if(w.car&&!fast)boardScene(true,f,foot);return}
 if(!f||f.damage>=100)return
 area.cars.splice(area.cars.indexOf(f),1);w.car=f;w.view=0;w.damage=f.damage
 if(!f.own&&!f.stolen){crime(31);f.stolen=true}
 moveTo(f,f.yaw);effect('door');if(stolen){denuncia('Vecino');if((d.premios.auto||0)<6){d.maldad+=10;d.premios.auto=(d.premios.auto||0)+1}save()}if(!fast)boardScene(true,f,foot)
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
 if(kind==='shop'&&o.market)kind='market'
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
   const r=(kind==='home'&&o.vivienda?buildVivienda:kind==='jardin'?jardin213:buildVenue)({...basics,
      vivienda:o.vivienda,mover:p=>{stop();moveTo(p);w.view=p.yaw||0;w.tilt=0;trail=[];way=[];delay=.22},
      renderer,girl,customize,markets:mercados10,door:o,product:()=>{room.robo13=true;w.bags++;crime(24);money(460);effect('pickup')},scene:s,hero:avatar,camera,actor,pose,choose,toast,award,done,money,crime,leave,venueKey:key,guests:()=>d[party]||0,partner:blonde,cruising:()=>cruising,time:()=>w.t,taken:id=>!!d.taken[key+id],take:id=>{d.taken[key+id]=true;save()}},kind)
   if(kind==='palacio')carnaval8.install(r)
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
 last.leaveMarket?.()
 if(last.robo13){calle13.perseguir(point());toast('El vendedor salió detrás tuyo')}
 if(!['villa','yacht'].includes(last.kind)){
   for(let a of extras)if(a.parent===last.scene)a.removeFromParent()
   marker.removeFromParent();last.dispose?.();delete venues[last.key]
 }
 effect('door')
}
function garage(){
 if(!w.car){toast('Traé un auto al garaje');return}
 const f=w.car
 choose(near(area.garages)?.name||'Garaje del Sol',[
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
 if(delay>0||!calle13.robarFruta(near(area.stalls)))return
 delay=.45;effect('pickup');w.health=min(100,w.health+9);crime(24);money(280);tareaVecinal('fruit');denuncia('Feriante');toast('Fruta  +$280')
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
 {label:'Volver al puerto',action:moor},
 {label:'Tirarse al agua',hint:'Sol detiene el yate para que puedas nadar',action:mar9.dive}])
}

// A short swim off either side of the club yacht. Coordinates remain local to
// the deck, including the two ladders. The hull and the route wait for us.
const mar9=(()=>{
 const smooth=a=>{a=clamp(a,0,1);return a*a*(3-2*a)}
 const mix=(a,b,t)=>a+(b-a)*t,water=()=>-.27-deckModel.position.y
 const fx=new T.Group(),rings=[],burst=[]
 fx.visible=false;deckModel.add(fx)
 const ringGeo=new T.RingGeometry(.95,1,42),frost=new T.MeshBasicMaterial({color:0xe5ffff,transparent:true,opacity:.7,depthWrite:false})
 for(let i=0;i<10;i++){
   const o=new T.Mesh(ringGeo,frost.clone());o.rotation.x=-PI/2;fx.add(o);rings.push(o)
 }
 const dots=new T.InstancedMesh(sphere,frost,32),matrix=new T.Matrix4()
 dots.frustumCulled=false;fx.add(dots)
 for(let i=0;i<32;i++){
   const r=.43+.78*((i*31%19)/19),angle=i*2.39996
   burst.push([r*cos(angle),r*sin(angle),.29+.71*((i*37%23)/23)])
 }
 function ready(){return !!(w&&!w.race&&!w.swimming&&!w.ended&&!w.arrest&&!room?.cinematic()&&(zone==='D'||room?.kind==='yacht'))}
 function clear(){
   if(w)w.swimming=null
   fx.visible=false
   $('sdDive').hidden=true
   if(avatar.children[1])avatar.children[1].visible=true
   if(girl.children[1])girl.children[1].visible=true
 }
 // Use the side facing open water, including when moored beside the pier.
 function wet(x,z,r=.72){
   const c=cos(boat.yaw),s=sin(boat.yaw)
   return coast.wet9(boat.x+x*c-z*s,boat.z+x*s+z*c,r)
 }
 function score(side){
   let n=0
   for(let z of [1.95,-2,5,-6,9])for(let x of [6,9,14,19]){
     if(wet(x*side,z,1.35))n+=1
   }
   return n
 }
 function dive(){
   if(!ready()||G.menuState()!=='drive'||menuOpen)return
   const k=score(1)>=score(-1)?1:-1,ladder={x:4.55*k,z:1.95}
   const cabin=room,entry={...point(),yaw:w.yaw}
   room=null;clearKeys()
   sceneTo('D',{x:2.86*k,z:1.95,yaw:PI*.5*k})
   w.swimming={mode:'jump',t:0,age:0,k,y:2.15,ladder,cabin,entry}
   w.view=-k*1.02
   effect('swish')
   refresh()
 }
 $('sdDive').onclick=dive
 addEventListener('keydown',e=>{
   if(e.code==='KeyJ'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&ready()&&!menuOpen&&G.menuState()==='drive'){
     e.preventDefault();dive()
   }
 })
 function board(){
   const a=w.swimming
   if(a&&a.mode==='swim'){
     a.mode='return';a.t=0
     clearKeys();refresh()
   }
 }
 function step(dt,u){
   const a=w.swimming,k=a.k,sea=-.27-.06*sin(w.t*1.32),swimY=sea-1.062+.034*sin(w.t*4)
   a.t+=dt;a.age+=dt
   if(a.mode==='jump'){
     const f=min(1,a.t/1.21)
     a.y=mix(2.15,swimY,f*f)+1.59*sin(PI*f)
     moveTo({x:k*mix(2.86,6.68,f),z:1.95},k*PI/2)
     if(f===1){
       a.mode='swim';a.t=0
       effect('splash9')
       toast('Nadá con los controles · E o Q para volver al yate',3)
     }
     return
   }
   if(a.mode==='climb'){
     const f=min(1,a.t/1.87)
     moveTo({x:k*mix(4.47,2.69,smooth((f-.58)/.42)),z:1.95},-k*PI/2)
     a.y=mix(swimY,2.15,smooth(f/.86))+.89*sin(PI*smooth((f-.51)/.49))
     if(f===1){
       if(a.cabin){room=a.cabin;sceneTo('V',a.entry)}
       else sceneTo('D',{x:2.62*k,z:1.95,yaw:-.76*k})
       effect('step')
     }
     return
   }
   a.y=swimY
   const home=a.mode==='return',p=point(),d=dist(p,a.ladder)
   if(home&&d<.09){
     a.mode='climb';a.t=0;w.player.speed=0
     return
   }
   const v=home?min(4.63,d/dt):min(1,hypot(u.turn,u.pedal))*(u.run?4.43:2.85)
   if(v<.04)return
   const yaw=home?atan2(a.ladder.x-p.x,p.z-a.ladder.z):w.view+atan2(u.turn,u.pedal)
   let x=k*clamp(k*(p.x+v*dt*sin(yaw)),4.53,21),z=clamp(p.z-v*dt*cos(yaw),-10,11)
   // Swimmers stay clear of piers and moored craft. Preserve a clear path
   // back to the ladder at all times, even against the outer harbor walls.
   if(!home){
     for(let j=1;j<=12;j++){
       if(!wet(mix(a.ladder.x,x,j/12),mix(1.95,z,j/12),1.2)){x=p.x;z=p.z;break}
     }
   }
   w.player.speed=hypot(x-p.x,z-p.z)/max(dt,.001)
   w.player.phase+=dt*v*2.2
   moveTo({x,z},yaw)
 }
 function stroke(a,q){
   const b=a.children[0].skeleton.bones
   b[0].rotation.x=-1.03;b[2].rotation.x=.16;b[4].rotation.x=.62
   for(let j of [5,11]){
     const k=j===5?-1:1
     b[j].rotation.x=.24*sin(q*2)*k;b[j+1].rotation.x=-.21*(1+k*cos(q*2))
     b[j+3].rotation.set(2.16+.74*cos(q),0,k*(.4+.68*(1+sin(q))))
     b[j+4].rotation.x=.3+.36*(1+cos(q))
   }
 }
 function ripple(i,x,z,a,r=1){
   const o=rings[i],q=a%1
   o.visible=true;o.material.opacity=.64*(1-q)
   o.scale.set((.24+.59*q)*r,(.21+.45*q)*r,1)
   o.position.set(x,water()+.014,z)
 }
 function draw(){
   const a=w.swimming,t=w.t,p=point(),dog=ayudas.dog
   if(!a){
     fx.visible=false
     if(done('perro')){
       const q=ayudas.follow9(deckModel,{x:clamp(p.x-.82,-2.48,2.48),y:2.15,z:clamp(p.z+.48,1.4,9.08),yaw:w.yaw,speed:w.player.speed,phase:w.player.phase},false)
       actorPose(deckModel,dog,q);ayudas.crouch9(q)
     }
     return
   }
   fx.visible=true;dots.visible=false
   for(let o of rings)o.visible=false
   const k=a.k,bob=water(),b=avatar.children[0].skeleton.bones,diving=a.mode==='jump',climbing=a.mode==='climb'
   actorPose(deckModel,avatar,{...p,y:a.y,yaw:w.yaw})
   avatar.children[1].visible=false
   if(diving||climbing){
     const f=climbing?a.t/1.87:a.t/1.21,pose=sin(PI*f)
     b[0].rotation.x=-pose*(climbing?.29:.58)
     b[4].rotation.x=.18*pose
     for(let j of [5,11]){
       const s=j===5?1:-1,pedal=climbing?sin(f*PI*6)*s:0
       b[j].rotation.x=pose*(.69+.47*pedal)
       b[j+1].rotation.x=-pose*(1.02+.53*pedal)
       b[j+3].rotation.set(pose*(2.4+.47*pedal),0,-s*pose*(climbing?.13:.72))
       b[j+4].rotation.x=pose*(climbing?.8:.18)
     }
   }else{
     stroke(avatar,t*3.9)
     ripple(0,p.x,p.z,t*1.28);ripple(1,p.x,p.z,t*1.28+.48)
   }
   const f=(a.age-1.13)/.85
   if(f>0&&f<1){
     dots.visible=true
     burst.forEach(([x,z,l],i)=>{
       const r=(.016+.044*l)*(1-.48*f)
       matrix.makeScale(r,r*(1.49+2*l*(1-f)),r)
       matrix.setPosition(k*6.68+x*(.25+f),bob+.022+4*f*(1-f)*l,1.95+z*(.25+f));dots.setMatrixAt(i,matrix)
     })
     dots.instanceMatrix.needsUpdate=true
     ripple(6,k*6.68,1.95,f,2.31);ripple(7,k*6.68,1.95,f,1.61)
   }
   // Sol and Toto swim to either side, with the boat at anchor between turns.
   const companions=!(diving||climbing)
   if(blonde()&&companions){
     const x=p.x+k*.67,z=p.z-1.34
     actorPose(deckModel,girl,{x,z,y:a.y+.06+.018*sin(t*4+1),yaw:w.yaw})
     girl.children[1].visible=false
     stroke(girl,t*3.92+.97);ripple(2,x,z,t*1.18)
   }else{
     actorPose(deckModel,girl,{x:0,z:.4,y:2.15,yaw:0})
     girl.children[1].visible=true
   }
   if(done('perro')){
     if(companions){
       const x=p.x+k*.52,z=p.z+1.21
       actorPose(deckModel,dog,{x,z,y:bob-.352+.017*sin(t*3.2),yaw:w.yaw})
       dog.userData.swim9(t,w.player.speed)
       ripple(4,x,z,t*1.63+.37,.83)
     }else actorPose(deckModel,dog,{x:k*2.11,z:2.88,y:2.15,yaw:k*1.38})
   }
 }
 function view(){
   const a=w.swimming,k=a.k,p=point(),start=1-smooth((a.age-.82)/1.2),end=a.mode==='climb'?smooth(a.t/.88):0
   const cut=max(start,end),h=max(water(),a.y+.84)
   let x=p.x-5.24*sin(w.view),z=p.z+5.24*cos(w.view)
   const tight=clamp((4.6-x*k)/4.3,0,1)
   if(k*x<4.07)x=k*4.07
   const eye=deckModel.localToWorld(new T.Vector3(mix(x,k*9.43,cut),mix(h+2.17+tight*4.19,h+1.94,cut),mix(z,6.57,cut)))
   const target=deckModel.localToWorld(new T.Vector3(p.x,h+.09,p.z))
   camera.position.copy(eye);camera.lookAt(target)
   camera.fov=53+(camera.aspect<1?19:0);camera.rotateX((w.tilt||0)*(1-cut))
   camera.updateProjectionMatrix();camera.updateMatrixWorld()
 }
 return {ready,clear,dive,step,board,draw,stroke,camera:view}
})()
function launch(kind){
 if(kind==='heli'&&heli&&!heli.stolen)denuncia('Tripulación')
 if(w.car)park()
 let p=kind==='jet'?hangar:heli
 if(island()){sceneTo('C',getCity().spawn);p={...hangar,z:3590};transition('Montevideo','Helicóptero   /   Vuelo libre')}
 flight={kind,h:kind==='jet'?0:5,origin:zone};heli=null
 w.car={id:4000,damage:0,air:true};w.flying=true;w.view=0;moveTo(p,p.yaw||0);smDir=w.yaw;clearPolice()
 if(kind==='heli')award('heli')
 toast(kind==='jet'?'Q · Volá a tu misión    /    E · Aterrizá':'Acelerá para subir  ·  Frená para bajar  ·  E aterriza',3)
}
function land(east=false,keep=false){
 if(flight.kind==='wing'){
   const pad=landingSite9(point())
   w.flying=false;flight=null;w.car.altitude=w.lift=w.pitch=w.roll=w.steer=0
   moveTo(pad,pad.yaw);way=[];tag='';pilot=null
   if(island())game.sync()
   touchdown=1;effect('land');toast('En tierra · V para volver a despegar')
   return
 }
 w.steer=w.pitch=0
 const k=flight.kind;w.car=null;flight=null;w.flying=false
 if(east){
   sceneTo('P',getCoast().spawn,autoOn&&['sail','cruise','yacht','dock','coast'].includes(alt?.id||d.active));award('punta');transition('Punta del Este','Maldonado   /   La Península');return
 }
 const p=area.resolve(w.x,-w.s,.42)
 sceneTo(zone,{...p,yaw:w.yaw},keep)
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
 if(w.knock13||w.salto13)return
 if(riders.busy()||w.cycleKind)return
 if(w.swimming||zone==='D')return
 if(sitios8.active())return
 if(room?.kind==='jardin')return
 if(w.bus)return
 if(w.car||trip||room?.cinematic()||w.arrest||w.helping||w.boarding)return
 stop()
 if(calle13.golpear()||mercados10.hit()||moneda8.defend()||defend())return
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
 murales.update()
 if(sitios8.active()){$('sdTaxi').hidden=$('sdPeople').hidden=true;item=null;return}
 item=null
 $('sdPeople').hidden=true;lastCitizen=null
 if(w.helping||w.boarding){$('sdTaxi').hidden=true;w.button='';return}
 $('sdTaxi').hidden=true
 const fault=$('sdFault');fault.hidden=!w.faults
 if(w.faults){
   const txt=w.faults===1?'Advertencia · 1 de 2 faltas':w.faults<6?'Policía · '+w.faults+'/6 para helicóptero':'Apoyo aéreo · '+w.faults+' faltas'
   if(fault.textContent!==txt)fault.textContent=txt
 }
 if(w.arrest||w.ended||w.airMove||w.salto13||room?.cinematic()){w.button='';return}
 if(w.knock13){w.button='';return}
 if(riders.busy()){w.button=riders.label();return}
 if(movilidad.offers())return
 cuadra13.offers()
 if(w.bus){w.button='Bajar del '+w.bus.line[0];return}
 if(trip){w.button='Bajar del taxi';return}
 if(flight)item={label:'Aterrizar',fn:()=>land()}
 else if(driveBoat)item={label:'Dejarle el timón a Sol',fn:deck}
 else if(w.swimming)item=w.swimming.mode==='swim'?{label:'Volver al yate',fn:mar9.board}:null
 else if(zone==='D')item={label:'A bordo',fn:helm}
 else if(room){
   offer(room.exit,1.74,room.unpaid?.()?'Salir sin pagar':'Salir',()=>leave())
   for(const o of room.spots)offer(o,o.radius??1.72,o.label,()=>o.action(),o.id===(alt?.id||cycle())?2:1)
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
     if(w.door)offer(point(),1,'Entrar a Costa Sur',()=>visit('market',mercados10.coast()),7)
   }
   if(P){
     offer(coast.dock,5,'Subir al yate',dock,6)
     offer(coast.jet,7,'Volar a Montevideo',()=>{sceneTo('C',{x:hangar.x+5,z:hangar.z,yaw:PI});toast('Montevideo')},5)
   }
   if(C){
     sitios8.offer();feria.offers(m);plazas8.ofrecer()
     const o=near(city.landmarks,x=>!x.park)
     if(o)offer(o,3.18,o.id==='juan'?'Juan · Entrar o hablar':'Entrar · '+o.name,()=>enterSite(o),m===o.id?10:6)
   }
   const fr=sunsetPair.get()
   if(fr&&riders.near(fr)&&(fr.seat||fr.duo?.role==='offer'))offer(fr,6,fr.seat?'Subir con mi amigo':'Aceptar paseo',()=>riders.ask(fr),30)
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
   if(p&&!p.salon)offer(p,2.85,p.vivienda||p.id==='millan2585'?'Entrar · '+p.streetNo:p.market?'Entrar · '+p.name:p.shop?'Entrar al local':'Entrar a casa',()=>(p.id==='danza'||p.id==='jardin')?enterSite(p):visit(p.shop?'shop':'home',p),p.vivienda&&p.id!=='juan'||p.market&&dist(point(),p)<1.85?12:4)
   offer(near(area.stalls),3.6,'Robar fruta',stealFruit,5)
   if((done('villa')||P)&&count(nextParty())<10){
     const n=nearestPeople();if(n&&n.n!==encargo?.n)offer(n,2.52,'Invitar  '+count(nextParty())+'/10',()=>invite(n.n),m===nextParty()?17:2)
   }
   let f=carSpot();if(f)offer(f,island()?4.95:4.25,f.f.own||f.f.stolen?(f.f.wings?'Subir · Volador':'Subir'):f.f.wings?'Robar volador':'Robar auto',()=>ride(f.f),['paint','garage','wreck','escape'].includes(m)?6:1)
   socialOffer(m);moneda8.offer()
   if(cab&&item?.label!=='Llevarme'&&!autoOn)$('sdTaxi').hidden=false
  }
 }
 if(!item&&!w.inside&&riders.near(sunsetPair.get()))item={label:'Llevar a mi amigo',fn:()=>riders.ask(sunsetPair.get())}
 if(!w.inside)w.button=item?.label||''
}
function use(){
 if(w.knock13)return
 if(!menuOpen&&!w.boarding&&riders.act())return
 if(w.airMove||w.salto13)return
 if(sitios8.active())return sitios8.act()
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

// Hélices carenadas extensibles. Las mallas se reutilizan con la flota.
const avion9=new WeakMap()
function equip9(car){
 const group=new T.Group(),fans=[],side=[],accent=0x6cfff4,amber=0xffad42,midnight=0x172537
 const ring=new T.TorusGeometry(1,.085,6,28)
 const hub=new T.CylinderGeometry(1,1,1,12)
 for(const k of [-1,1]){
   const arm=new T.Group()
   group.add(arm);side.push(arm);arm.position.set(.87*k,1,.21)
   block(arm,k*.61,0,.06,1.32,.125,.55,midnight).rotation.y=-.19*k
   block(arm,k*.54,.044,.39,1.1,.061,.084,accent,true).rotation.y=-.19*k
   block(arm,k*.32,0,-.22,.63,.1,.28,amber).rotation.y=-.46*k
   const pivot=new T.Group();pivot.position.set(k*1.43,.06,.23);arm.add(pivot)
   block(pivot,0,0,0,.67,.67,.94,midnight,false,ring).rotation.x=PI/2
   block(pivot,0,.058,0,.66,.66,.23,accent,true,ring).rotation.x=PI/2
   block(pivot,0,.067,0,.139,.18,.139,amber,false,hub)
   const fan=new T.Group();pivot.add(fan);fans.push(fan)
   for(let i=0;i<3;i++){
      const a=i*PI*2/3
      block(fan,.345*sin(a),.053,.345*cos(a),.108,.038,.473,0xedecec).rotation.set(.20,a,0,'YXZ')
   }
   block(arm,1.982*k,.215,.35,.07,.44,.31,midnight).rotation.x=.4
   block(arm,1.982*k,.433,.43,.085,.061,.33,k<0?0xff664d:accent,true)
   // Emblema lateral de ala, visible desde atrás incluso con el rotor plegado.
   for(let i=0;i<3;i++)block(group,k*(.30+i*.069),.90+i*.095,2.155,.33+i*.13,.047,.048,accent,true).rotation.z=.13*k
 }
 const label=sign(group,'✈   VOLADOR',0,2.52,0,2.06,.44,'#142737','#8cffec')
 car.add(group)
 return {group,fans,side,label,open:0}
}
function show9(a,has,active=false,remoteFlight=false){
 let kit=avion9.get(a)
 if(!has){if(kit)kit.group.visible=false;return}
 if(!kit){kit=equip9(a);avion9.set(a,kit)}
 kit.group.visible=true
 const flying=remoteFlight||active&&w.flying
 kit.open+=((flying?1:0)-kit.open)*min(1,w.dt*8)
 const fold=1-kit.open
 kit.label.visible=!active&&!remoteFlight&&camera.position.distanceToSquared(a.position)<49*49
 if(kit.label.visible){
   kit.label.quaternion.copy(a.quaternion).invert().multiply(camera.quaternion)
   kit.label.position.y=2.52+sin(w.t*2.4)*.065
 }
 for(let i=0;i<2;i++){
   const arm=kit.side[i]
   arm.scale.set(.285+.715*kit.open,.65+.35*kit.open,.58+.42*kit.open)
   arm.rotation.z=(i?1:-1)*fold*.97
   arm.position.z=.21+fold*.85
   kit.fans[i].rotation.y+=w.dt*(i?1:-1)*(flying?39:active?3:.72)
 }
}
function flyButton9(){
 const b=$('sdFlyCar')
 b.hidden=!w.car?.wings||!!w.boarding||w.race||!!w.airMove||!!w.jumpH||!!jump||!!w.arrest||!!w.ended||!!w.sharedCar
 if(!b.hidden)b.textContent=flight?'↓ Aterrizar · V':'✈ Volar · V'
}
$('sdFlyCar').onclick=toggleWings
function toggleWings(remote){
 if(!w.car?.wings||w.race||w.arrest||w.ended||w.boarding||w.airMove||jump||w.lift&&!flight||!outside()||menuOpen)return
 if(w.sharedCar&&remote!==riders&&!riders.wingRequest())return
 stop()
 if(flight){land();refresh();return}
 clearMatrix()
 flight={kind:'wing',h:1,origin:zone}
 w.flying=true;w.car.altitude=1;w.view=w.tilt=w.mode=w.spin=w.roll=w.pitch=0
 w.v=clamp(w.v,0,16);smDir=w.yaw
 toast('Hélices activas · Acelerá para subir · Q a tu misión',3.8)
 refresh()
}
// Seleccionar una zona libre sobre la calzada para la aproximación final.
function landingSite9(target){
 const road=island()?null:area.nearestRoad(target.x,target.z)
 const base=road?road.p:{x:target.x< -34?-48:0,z:target.z}
 const inner=target.x< -34
 const lanes=inner?[-53.6,-42.45]:[-7.23,7.23]
 if(target.x>(inner?-48:0))lanes.reverse()
 const yaw=road?atan2(road.e.u,-road.e.v):lanes[0]<(inner?-48:0)?PI:0
 const traffic=SunsetDriver.nearby(base,island(),[island()?w.traffic:area.cars],w.car,55)
 traffic.push(...SunsetDriver.nearby(base,false,[service()?.vehicles()],w.car,55))
 for(const gap of [0,6,-6,12,-12,18,-18,24,-24]){
   for(const offset of (road?[3.6,-3.6,1.73,-1.73,0]:lanes)){
     const n=road?road.e.at(clamp(road.m+gap,0,road.e.L),offset):{x:offset,z:target.z+gap}
     if(road&&dist(n,area.resolve(n.x,n.z,2.15))>.14)continue
     const box=SunsetDriver.box(n.x,n.z,yaw)
     if(traffic.some(v=>SunsetDriver.gap(box,v)<.58))continue
     return {...n,yaw:road||offset===lanes[0]?yaw:PI-yaw}
   }
 }
 return {...(road?area.resolve(base.x,base.z,2.33):{x:7.23,z:base.z}),yaw}
}
function route(){
 if(!flight)return ground9()
 if(!autoOn)flight.dest=null
 const id=alt?.id||d.active
 const target=(p,hint,cmd,r)=>({...p,hint,cmd,r})
 if(flight.kind==='heli')return target(id==='reducto'?redPoint():hangar,'E · Aterrizar sobre la ciudad','air',10)
 if(flight.kind==='jet'&&['fly','punta','sail','cruise','yacht','dock','coast'].includes(id))
    return target(haloPoint,'Aro dorado · Punta del Este','air',16)
 const key=zone+'/'+id
 if(autoOn&&flight.key===key&&flight.dest)return flight.dest
 const dest=ground9()
 if(!dest)return null
 const crossOver=dest.cmd==='cross'
 const pos=crossOver?dest:landingSite9(dest)
 const t=target(pos,crossOver?'Sobrevolá el puente':autoOn?'Aterrizaje · '+dest.hint:'Q · Volar a la misión',crossOver?'flyBridge':'flyQuest',1.4)
 if(autoOn){flight.key=key;flight.dest=t}
 return t
}
function guide9(dt,t){
 const f=flight,p=point(),length=dist(p,t),gate=t.cmd==='air',crossing=t.cmd==='flyBridge'
 const wing=f.kind==='wing'
 const cruise=gate?haloPoint.y:island()?60:160
 const rolling=crossing&&wing
 const ceiling=gate||rolling?cruise:min(cruise,max(0,(length-3)*.78))
 const climb=clamp(ceiling-f.h,-dt*44,dt*41)
 f.h+=climb
 const head=length>.1?atan2(t.x-p.x,-dz(p,t)):w.yaw
 const angle=wrap((length<8&&!gate&&t.yaw!=null?t.yaw:head)-w.yaw)
 w.steer=clamp(angle,-.53,.53);w.pitch=climb>.001?.13:climb<-.001?-.095:0
 const top=wing?108:151
 const speed=min(top,gate?max(12,length*1.45):rolling?top:max(5,length*.96),f.h<44&&climb>0?max(4,1.4*f.h):top)
 const m=min(length,dt*speed)
 moveTo({x:p.x+m*sin(head),z:p.z-m*cos(head)},w.yaw+angle*min(1,dt*4.9),m/max(dt,.001))
 w.distance+=m
 if(length-m>t.r)return
 if(gate){if(abs(f.h-haloPoint.y)<15)land(true);return}
 if(rolling){
    f.dest=null;cross();return
 }
 if(f.h>.16)return
 if(crossing){land(false,true);cross();return}
 land(false,true)
 if(wing&&!['garage','paint','wreck','escape','jump','bridge','rambla','place','reducto'].includes(alt?.id||d.active))park()
}
function ground9(){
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
 const chase=()=>to(near(area.stalls),'E · Robar fruta · '+(w.faults||0)+'/6 faltas','',2.1)
 if(driveBoat)return to(coast.boat,'E · Sol al timón   /   Q · Puerto','port',5)
 if(w.swimming)return to(w.swimming.ladder,'E · Volver al yate','',1)
 if(zone==='D')return to({x:0,z:3},'E · Salón o puerto','',1)
 if(w.inside){
  if(id==='shoplift'&&w.items.some(t=>!t.taken)){
    const t=near(w.items.filter(t=>!t.taken).map(XZ))
    return to(t,'Recogé dos objetos  ·  '+(w.bags%2)+'/2','collect',.23)
  }
  return to({x:0,z:-1},'Volvé a la calle','exitShop',.45)
 }
 if(room){
   const marketAim=room.marketRoute?.(id,to)
   if(marketAim)return marketAim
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
 if(['pecera','sillas','vitral','jardin'].includes(id))return C?to(sight('jardin'),'E · Entrar al Jardín 213','jardin8',.82):mainland()
 if(id==='confeti'){
   if(!C)return mainland()
   return to(sight('palacio'),'Entrá al Palacio Legislativo','palacio8',.8)
 }
 if(id==='juegosPlaza')return C?to(plazas8.destino(),plazas8.pista(),'',.85):mainland()
 if(cityGoals.has(id)){
   if(!C)return mainland()
   const j=sight(id)
   if(id==='salvo'||id==='misiones')return to(j,id==='salvo'?'E · Subir al mirador':'E · Jugar un penal','',.78)
   if(j)return to(j,j.park?j.name:id==='juan'?'E · Hablar con Juan':'E · Entrar a '+j.name,j.park||id==='juan'?'':'special',j.park?2.5:id==='juan'?1.25:.83)
 }
 if(['abuela','perro','pelota'].includes(id))return ayudas.route(id,to,islandBack,mainland)
 if(id==='feriaTiro'||id==='feriaFuerza')return C?to(feria.target(id),'E · Jugar en la feria'):mainland()
 if(id==='place')return C?to(alt.obj,alt.name,alt.obj.parking&&w.car?'pullin':''):mainland()
 if(id==='rambla')return C?islandBack():to({x:-11,z:0},'Pocitos')
 if(id==='bridge')return C&&!done('bridge')?islandBack():C?to({x:739,z:3550},'Magallanes · Centro'):mainland()
 if(id==='reducto')return C?to(redPoint(),'Enrique Martínez 1708'):mainland()
 if(id==='fruit')return to(near(area.stalls),'E · Robar fruta','',2.05)
 if(id==='heli'){
  if(heli)return to(heli,heli.deployed?'E · Robar el helicóptero':'Esperá el aterrizaje','',2.45)
  if((w.faults||0)<6)return chase()
  return to(p,'Buscá un espacio libre · 6 faltas','',1)
 }
 if(id==='jump')return to(near(area.pads),'Pasá por el trampolín','',.55)
 if(['garage','paint','wreck','escape'].includes(id)){
   if(id==='escape'&&!w.wanted&&!done('escape'))return to(near(area.stalls),'E · Provocá una persecución','provoke',2.04)
   if(!w.car)return getVehicle()
   return to(near(area.garages),id==='wreck'?'E · Garaje → Prensa':'E · Pintar en el garaje','',.56)
 }
 if(['shoplift','compra','canasta'].includes(id)){
   if(C){
     const o=near(city.markets)
     if(o)return to(o,'E · Entrar a '+o.name,'market',.67)
     return islandBack()
   }
   return to(mercados10.coast(),'Entrá a Costa Sur','shop',.67)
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
 portalUpdate()
 if(zone==='C'&&(zoneStamp===''||hypot(w.x-zoneStamp.x,w.s-zoneStamp.s)>21)){
    nearDoors=city.nearDoors(w.x,-w.s,65)
    zoneStamp={x:w.x,s:w.s}
 }
 aim=route()
 interactions()
 const tagLine=w.bus?busRide.label(w.bus):trip?'Taxi · '+(island()?'Rambla':w.zone.split(' · ')[0]):alt?.name||(done(d.active)?'✓   ':'')+labelFor(d.active)
 $('sdCount').textContent=Object.keys(d.done).length+'/'+quests.length
 $('sdGoal').textContent=(autoOn?'◆  ':'')+tagLine
 if(room?.basketLabel)$('sdGoal').textContent=room.basketLabel()
 let n=aim?round(dist(point(),aim)):0
 let range=n<3?'':n>=1000?(n/1000).toFixed(1)+' km · ':n+' m · '
 $('sdNext').textContent=w.bus?'E · Bajar   /   '+round(w.bus.speed*3.6)+' km/h':(pilot?.held>.55?'Esperando paso · ':range)+(trip?alt.obj.name:aim?.hint||'Elegí un destino')
 $('sdFast').hidden=!(autoOn&&!room&&!flight&&!w.inside&&zone!=='D'&&(n>80||pace>1))
 $('sdFast').textContent=pace>1?'×1':'×5'
 $('sdNav').classList.toggle('on',autoOn)
 flyButton9()
 $('sdDive').hidden=!mar9.ready()
 if(w.swimming){
   const a=w.swimming
   $('sdGoal').textContent='Punta del Este · Mar'
   $('sdNext').textContent=a.mode==='swim'?range+'E · Volver al yate':a.mode==='jump'?'¡Al agua!':'Volviendo a bordo'
 }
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
 if(area.path&&(dist(p,t)>3||room?.zoneName&&room.kind==='home'))return area.path(p.x,p.z,t.x,t.z)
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
 if(t.cmd==='jardin8'){enterSite(sight('jardin'),(alt?.id||d.active)!=='jardin');return}
 if(t.cmd==='palacio8'){enterSite(sight('palacio'),true);return}
 if(t.cmd==='special'){
   const o=(alt?.id||d.active)==='salon'?salonAt():sight(alt?.id||d.active)
   if(o){enterSite(o,true);return}
 }
 if(t.cmd==='shop'){visit('market',mercados10.coast(),true);return}
 if(t.cmd==='market'){
   const o=nearDoors.find(x=>x.market&&dist(x,t)<.2)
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
   if(!flight&&(w.car||trip)&&abs(v.x-w.x)<5&&abs(nearS(v.s-w.s))<35){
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
 if(flight&&flight.kind!=='heli'){guide9(dt,t);return}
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
 if(movilidad.drive(dt,u))return
 const drive=!!w.car,air=!!flight,y=point()
 if(drive){
   const boatNav=driveBoat
   if(w.airMove){
     w.yaw+=dt*w.airMove.yawRate
     w.v*=Math.exp(-dt*.24)
   }else{
   const turbo=w.turbo13>0&&!air&&!boatNav&&!w.arrest&&w.car.damage<100
   const top=air?flight.kind==='jet'?135:flight.kind==='wing'?108:64:boatNav?23:turbo?Motor13.top:56-w.car.damage*.23
   w.v=clamp(w.v+dt*(u.pedal>0?u.pedal*(air?37:boatNav?6:turbo?26:11):u.pedal*(w.v>0?29:8)),air?0:-11,top)
   if(abs(u.pedal)<.06||u.hand)w.v*=Math.exp(-(u.hand?5.1:boatNav?.46:.71)*dt)
   w.yaw+=u.turn*dt*(air?1.08:boatNav?.84:turbo?1.77/(1+abs(w.v)*.013):1.77)*clamp(abs(w.v)*.28,air?.76:0,1)*(w.v<0?-1:1)
   }
   if(air){
     const wing=flight.kind==='wing'
     const a=u.pedal<0?-28:w.v>13||wing&&flight.h<11?35:0
     flight.h=clamp(flight.h+dt*a,wing?1.3:0,island()?72:112)
     w.pitch+=((a>0?.096:a<0?-.073:0)-w.pitch)*min(1,dt*4)
   }
   w.steer=u.turn*.36;w.brake=u.pedal<0||u.hand;w.distance+=abs(w.v)*dt
   const n=Math.ceil(dt*max(abs(w.v),1)/.65)
   const parked=air||boatNav?[]:SunsetDriver.nearby(y,false,[area.cars],w.car,12+abs(w.v)*dt)
   for(let i=0;i<n;i++){
    let a=w.x+sin(w.yaw)*w.v*dt/n,b=-w.s-cos(w.yaw)*w.v*dt/n
    let dest=air?island()?{x:clamp(a,-110,47),z:b}:{x:clamp(a,-1390,2460),z:clamp(b,-990,3900)}:boatNav?coast.resolveWater(a,b,10):area.resolve(a,b,1.5)
    if(parked.length){
      const prev=SunsetDriver.box(w.x,-w.s,w.yaw),next=SunsetDriver.box(dest.x,dest.z,w.yaw)
      if(parked.some(v=>SunsetDriver.gap(next,v)<.08&&SunsetDriver.gap(next,v)<SunsetDriver.gap(prev,v)))dest=point()
    }
    if(!air&&!boatNav&&hypot(a-dest.x,b-dest.z)>.043&&abs(w.v)>4){
      const force=abs(w.v)
      w.v*=-.2
      if(devastated<=0&&!w.airMove){
       w.car.damage=min(100,w.car.damage+round(4+force*.88));w.damage=w.car.damage;w.shake=.64;w.flash=.43;effect('crash',min(1,force/35));crime(23);devastated=.53
       matrixCrash(force,Math.sign((dest.x-a)*cos(w.yaw)+(dest.z-b)*sin(w.yaw)))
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
   w.grabTime=clamp((w.grabTime||0)+dt*(!w.airMove&&closest<1.3&&abs(w.v)<3?1:-2),0,3)
   if(w.grabTime>2.1){if(w.car)park();w.arrest=.01;effect('arrest');return}
   w.escape=closest>40&&alarm>5?w.escape+dt:0
   if(w.escape>6.3){clearPolice();return}
 }
 if((w.faults||0)<6)return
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
// After a hard impact both physics engines feed this same manoeuvre. Only
// the world clock slows down. Steering still responds in real time.
const matrixPad=$('sdMatrix'),mxJump=$('sdTrampoline'),mxShade=$('sdMatrixFx'),mxLeft=$('sdMxLeft'),mxRight=$('sdMxRight')
const mxSlow=.32,mxGrace=.47
const mxUnder=G.islandUnderside.clone(),mxContact=extraCars[0].children.find(v=>v.geometry?.type==='PlaneGeometry'&&v.material?.isMeshBasicMaterial)
extraCars[0].add(mxUnder);mxUnder.visible=false
let mxPointer=0
function matrixUI(){
 const a=w?.airMove,ready=!!(a&&!a.boost||w?.airGrace>0)
 matrixPad.hidden=!ready
 mxShade.hidden=!a||!!a.boost
 body.classList.toggle('sdMatrixLive',ready)
 if(!ready){mxPointer=0;return}
 $('sdMxTime').style.transform='scaleX('+(a?1-a.time/a.duration:w.airGrace/mxGrace)+')'
 $('sdMxLabel').textContent=a?'Cámara lenta':'Último impulso'
 mxLeft.hidden=mxRight.hidden=!a
}
function clearMatrix(){
 if(w){
   if(w.airMove||w.salto13){w.roll=w.spin=w.pitch=w.lift=w.jumpH=jump=0;w.salto13=null}
   w.airMove=null;w.airGrace=0
 }
 matrixUI()
}
function matrixCar(){
 return w.car&&!w.race&&!w.bus&&!trip&&!autoOn&&!w.boarding&&!w.arrest&&!w.ended&&!driveBoat&&!flight&&!jump&&outside()&&w.car.damage<100
}
function matrixCrash(force,side){
 if(!matrixCar()||w.airMove||!(force>20||abs(w.v)>27&&force>11))return
 const turn=side||((w.t*10|0)%2?1:-1),strength=clamp(force/42,0,1)
 w.airMove={car:w.car,boost:false,time:0,duration:1.16+.43*strength,turn,flips:force>49?2:1,
   steer:0,yawRate:0,arc:2.2+1.4*strength,orbit:0,zoom:0}
 w.airGrace=0;w.mode=w.mode===2?0:w.mode;w.fx=false;w.grabTime=0
 effect('swoop');matrixUI()
}
function matrixLaunch(){
 if(!w||G.menuState()!=='drive'||!matrixCar()||w.airMove?.boost||!w.airMove&&!w.airGrace)return false
 const a=w.airMove
 // Launch from the actual rollover pose. Complete the remaining angular
 // displacement, with a finite angular velocity and four wheels down.
 w.airMove={car:w.car,boost:true,time:0,duration:Motor13.despegar(w,island(),area,true),turn:a?.turn||1,steer:a?.steer||0,
   yawRate:0,arc:47,from:w.lift,roll:w.roll,spin:w.spin,pitch:w.pitch,
   orbit:a?.orbit||0,zoom:a?.zoom||0,fromOrbit:a?.orbit||0,fromZoom:a?.zoom||0}
 w.airGrace=0;touchdown=Motor13.boostTime+1;w.flash=0;w.shake=.05
 effect('swoop');matrixUI()
 return true
}
function matrixTime(dt,u){
 if(!w.airMove&&!w.airGrace)return dt
 if(!matrixCar()||w.airMove&&w.airMove.car!==w.car){clearMatrix();return dt}
 if(!w.airMove){
    w.airGrace=max(0,w.airGrace-dt);matrixUI()
    return dt
 }
 const a=w.airMove,rate=a.boost?1:mxSlow
 a.steer+=(clamp(u.turn+mxPointer,-1,1)-a.steer)*(1-Math.exp(-dt*10))
 a.yawRate=a.steer*(a.boost?1.8:1.47)/rate
 return dt*rate
}
function matrixPose(dt){
 const a=w.airMove
 if(!matrixCar()||w.car!==a.car){clearMatrix();return}
 a.time=min(a.duration,a.time+dt)
 const t=a.time/a.duration,k=4*t*(1-t),arc=sin(PI*t)
 if(a.boost){
    const unwind=1-t*t*(3-2*t)
    w.lift=a.from*(1-t)+k*a.arc
    w.roll=wrap(a.roll)*unwind-.21*a.steer*arc
    w.spin=wrap(a.spin)*unwind
    w.pitch=a.pitch*unwind+.31*sin(2*PI*t)
    a.orbit=a.fromOrbit*max(0,1-2*t)**2
    a.zoom=a.fromZoom*max(0,1-2*t)**2
 }else{
    w.roll=a.turn*2*PI*t*a.flips-a.steer*.32*arc
    w.spin=a.turn*2*PI*t
    w.pitch=.27*sin(2*PI*t)
    w.lift=k*a.arc+.23*abs(sin(w.roll))
    a.zoom=min(1,arc*2.1)
    a.orbit=a.turn*arc*1.12
    w.flash=min(w.flash,.22);w.shake=min(w.shake,.19)
 }
 w.steer=a.steer*.38
 w.jumpH=island()?0:w.lift
 if(t>=1){
   w.airMove=null;w.salto13=null;w.roll=w.spin=w.pitch=w.lift=w.jumpH=0
   w.airGrace=a.boost?0:mxGrace
   w.shake=.30;touchdown=max(touchdown,.58)
   moveTo(point(),w.yaw,w.v*(a.boost?.94:.78))
   effect('land')
 }
 matrixUI()
}
mxJump.onclick=matrixLaunch
for(const [button,dir] of [[mxLeft,-1],[mxRight,1]]){
 button.onpointerdown=e=>{
    e.preventDefault();button.setPointerCapture(e.pointerId);mxPointer=dir
 }
 button.onlostpointercapture=button.onpointercancel=button.onpointerup=()=>{if(mxPointer===dir)mxPointer=0}
}

function updateJump(dt,origin){
 if(w.airMove){matrixPose(dt);return}
 if(w.bus||!outside()||flight||driveBoat||trip||w.helping||w.boarding||w.kissTime>0)return
 if(jump<=0&&touchdown<=0&&origin&&Motor13.toca(area.pads,origin,point(),dz)){
   if(autoOn)stop()
   w.airGrace=0;matrixUI()
   jump=Motor13.despegar(w,island(),area);touchdown=jump+1.05
   effect('swoop');award('jump')
 }
 if(jump>0&&w.salto13){
   jump=w.salto13.remaining
   const k=jump/w.salto13.duration,y=4*42*k*(1-k)
   if(w.car&&island())w.lift=y
   w.jumpH=w.car&&island()?0:y
   if(!jump){w.salto13=null;w.pitch=0;effect('land');w.shake=.22}
 }
}
function boatCourse(dt){
 if(w.swimming)return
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
    if(flight.kind==='wing'){
      if(delay===0&&(island()?w.x< -105&&abs(nearS(w.s-80))<9:dist(point(),city.exit)<10)&&!autoOn)cross()
      w.car.altitude=flight.h
      if(island()){w.lift=flight.h;w.roll=-w.steer*.74;w.zone='Auto volador · Rambla'}
    }
    if(flight.kind==='jet'&&(!autoOn||aim?.cmd==='air')&&dist(point(),haloPoint)<21&&abs(flight.h-haloPoint.y)<24)land(true)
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
 const salud=w.health
 if(w.knock13)u={turn:0,pedal:0,hand:false,run:false}
 const result=riders.step(dt,u)
 calle13.despues(dt,salud)
 items13.tick()
 const musico=cuadra13.pos()
 G.mezcla.esquina(musico?dist(point(),musico):Infinity)
 return result
}
function soloStep(dt,u){
 cuadra13.step(dt);calle13.tick(dt)
 dt=matrixTime(dt,u)
 mercados10.step(dt)
 if(sitios8.active())return sitios8.step(dt,u)
 if(w.boarding){
   const b=w.boarding
   w.dt=dt;w.grabTime=0;b.t+=dt
   if(b.t>=b.length){finishBoard();refresh()}
   return w
 }
 w.entryGrace=max(0,(w.entryGrace||0)-dt)
 gangStep(dt);moneda8.step(dt);carnaval8.step(dt)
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
 ayudas.tick9(dt,w.swimming||w.bus||trip||w.car||w.helping||room?.cinematic()||sitios8.active())
 if(w.arrest&&!island()){w.t+=dt;w.arrest+=dt;if(w.arrest>2.45)w.ended='arrest';report();return w}
 const origin=point(),before=zone
 if(w.salto13)Motor13.volar({w,dt,u,island:island(),area,moveTo,service,scenery:G.scenery,nearS})
 w.autoDrive=motorGuide()
 const busYaw=w.yaw,busCar=w.car
 const controlled=w.autoDrive||w.car&&!flight&&!driveBoat?{x:w.x,z:-w.s,yaw:w.yaw,width:2,length:4.7,speed:pilot?.speed||abs(w.v)}:null
 service()?.update(w.x,-w.s,dt,w.t,w.wanted,!w.car&&!trip&&!w.bus,island()?w.traffic:null,controlled)
 delay=max(0,delay-dt);devastated=max(0,devastated-dt);coolNotice-=dt;touchdown-=dt
 if(autoOn&&(abs(u.turn)+abs(u.pedal)>.15||u.hand))stop()
 if(!w.wanted&&heli&&!heli.stolen)heli=null
 if(island()){
  const steering=autoOn||w.bus||w.helping||w.cycleKind?{turn:0,pedal:0,run:false,hand:false}:u
  const pre=point(),h=w.yaw
  if(autoOn&&w.car&&!flight&&!w.autoDrive)m.place(w.x,w.s,0,w.yaw)
  game.advance(dt,steering)
  if(w.cycleKind&&!autoOn&&!w.salto13)movilidad.drive(dt,u)
  if(flight&&!autoOn)manual(dt,u)
  if(autoOn&&!w.arrest&&!w.ended&&!w.kissTime){
    if(!w.inside&&!w.autoDrive)moveTo(pre,h)
    guided(dt)
    if(island()&&!flight){game.sync();if(trip&&pilot)w.v=pilot.speed;game.context()}
  }
 }else{
  w.t+=dt;w.dt=dt;w.ttl=max(0,w.ttl-dt);w.shake*=Math.exp(-dt*4);w.flash=max(0,w.flash-dt*2)
  w.player.cool=max(0,(w.player.cool||0)-dt);w.player.hurt=max(0,(w.player.hurt||0)-dt*2.5);w.player.punch=max(0,w.player.punch-dt*2.4);w.player.speed=0
  if(w.swimming)mar9.step(dt,u)
  else if(room?.cinematic())stop()
  else if(autoOn)guided(dt)
  else if(!w.bus&&!w.helping&&!w.salto13)manual(dt,u)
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
   if(zone==='C')w.zone=flight?(flight.kind==='jet'?'Jet privado':flight.kind==='wing'?'Auto volador':'Helicóptero'):city.zone(w.x,-w.s)
   if(zone==='P'||zone==='D')w.zone=driveBoat?'Yate · Puerto':w.swimming?'Nadando · Punta del Este':zone==='D'?'Cubierta': coast.zone(w.x,-w.s)
  }
 }
 movilidad.step(dt)
 if(w.bus)busRide.follow(dt)
 else if(!w.salto13&&!w.autoDrive&&before===zone&&outside()&&!driveBoat&&!flight&&!jump&&!trip)busRide.clip(origin,busYaw,busCar,autoOn)
 if(!w.salto13&&!w.autoDrive&&!autoOn&&before===zone&&w.car&&!driveBoat&&!flight&&!jump&&abs(w.v)>1.4){
   const v=driveContact(origin,point(),true);if(v){moveTo(origin,w.yaw,w.v);impact(v,false)}
 }
 if(w.arrest||w.ended){clearMatrix();stop();report();return w}
 boatCourse(dt);if(!w.salto13)terminal();patrol(dt);updateJump(dt,before===zone?origin:null);ayudas.step(dt);plazas8.paso(dt);check();report();refresh()
 return w
}
// Shared lighting, third-person camera and HUD.
function mini(){
 const g=mapCtx,p=point(),heading=w.view+(w.car?w.yaw:0)
 const scale=room?10:flight?.kind==='jet'?.29:w.car?1.18:w.swimming?5.1:zone==='D'?11:2.28
 const dot=(q,c,r)=>{if(!q)return;g.beginPath();g.fillStyle=c;g.arc(q.x,q.z,r/scale,0,2*PI);g.fill()}
 if(!island()){
  g.clearRect(0,0,288,288);g.save();g.translate(144,159);g.rotate(-heading);g.scale(scale,scale);g.translate(-p.x,-p.z)
  if(zone==='D'||room){
    g.fillStyle='#b3918a5c';if(room?.drawMap)room.drawMap(g);else if(room)g.fillRect(-7,-9,14,18);else if(w.swimming){
      g.fillStyle='#bbf8ff90';g.fillRect(-3.68,-10,7.36,20)
      dot(w.swimming.ladder,'#fe9946',10)
    }else g.fillRect(-3,1,6,9)
    if(room){for(let o of room.spots)dot(o,'#ffdf9a',6);dot(room.exit,'#57efdd',8)}
  }else{
    area.drawRoads?.(g,p.x,p.z,175/scale)
    for(let a of nearDoors)dot(a,a.market?'#ff927a':a.shop?'#5af1e5':'#e5ccab',a.market?6:3)
    for(let a of area.garages)dot(a,'#57efda',9)
    for(let a of area.stalls)dot(a,'#ff8849',8)
    for(let a of area.pads)dot(a,'#b487fb',6)
    for(let n of w.cops)dot(n,'#ff697f',7)
    if(zone==='P')dot(coast.dock,'#f8ddae',9)
    if(zone==='C')dot(hangar,'#8bc1fe',8)
    if(zone==='C')movilidad.mini(dot)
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
   if(island()){
    const spot=(a,color,r)=>{g.beginPath();g.fillStyle=color;g.arc((a.x-p.x)*k,dz(p,a)*k,r,0,2*PI);g.fill()}
    movilidad.mini(spot)
    const rolo=cuadra13.pos()
    if(rolo&&dist(rolo,p)<36)spot(rolo,'#ffda63',5)
   }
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
 if(zone==='D'){mar9.draw();return}
 if(w.bus)return
 if(w.boarding){drawBoard(s,w.boarding);return}
 if(trip)return
 const p=point(),inCar=!!w.car
 if(inCar||room?.cinematic()){
   if(room?.cinematic()&&done('perro')&&(room?.height?.(avatar.position.x,avatar.position.z)||0)<-.52){
     const dog=ayudas.dog
     actorPose(s,dog,{x:2.36*cos(w.t*1.54),z:-6+1.66*sin(w.t*1.54),yaw:PI+w.t*1.54,y:-.455})
     dog.userData.swim9(w.t,1.7)
   }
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
   if(a===ayudas.dog){
     if((room?.height?.(p.x,p.z)||0)<-.33){
       // Stay in a free lane two paws away from Sol and the player.
       let best=Infinity
       const edge=room.kind==='yacht'?2.47:3.67
       for(let j=0;j<8;j++){
         const u=w.yaw+j*PI/4
         const x=clamp(p.x+1.21*sin(u),-edge,edge),z=clamp(p.z-1.21*cos(u),-7.78,-4.22)
         const cost=max(0,1.09-hypot(x-p.x,z-p.z))*10+
           (blonde()?max(0,.98-hypot(x-girl.position.x,z-girl.position.z))*9:0)+
           (a.parent===s?hypot(a.position.x-x,a.position.z-z)*.2:0)+abs(j-6)*.029
         if(cost<best){best=cost;q={x,z}}
       }
     }
     const pool=(room?.height?.(q.x,q.z)||0)<-.38
     q=ayudas.follow9(s,{...q,y:zone==='C'?.082:0,yaw:t.yaw||0,phase:w.player.phase-i*.72,speed:w.player.speed},pool)
     if(pool)q.y=-.455+.013*sin(w.t*4)
     a.userData.foot={x:q.x,z:q.z}
     actorPose(s,a,q)
     if(pool)a.userData.swim9(w.t,q.speed)
     else ayudas.crouch9(q)
     return
   }
   a.userData.foot={...q};actorPose(s,a,{...q,yaw:t.yaw||0,y:room?.height?.(q.x,q.z)||0,phase:w.player.phase-i*.72,speed:w.player.speed})
 }
 if(blonde()&&!room?.handlesPartner?.()&&!(room?.kind==='yacht'&&cruising)){girl.children[1].visible=true;placeFriend(girl,1);room?.onPartner?.(girl)}
 if(done('perro'))placeFriend(ayudas.dog,blonde()?2:1)
 if(outside())inviteQueue.filter(n=>n.party===nextParty()).forEach((n,i)=>placeFriend(guests[i],i+(done('perro')?3:2)))
}
function sceneDetails(s){
 if(!island()&&!room)Motor13.dibujar(w,s,null)
 const p=point()
 for(let o of art)o.obj.visible=outside()&&o.A===area&&dist(p,o.p)<142
 if(!w.bus&&!w.helping&&!w.boarding&&!room?.cinematic()&&!flight&&aim&&zone!=='D'&&dist(p,aim)<160){
   local(s,marker,aim,2.65+.16*sin(w.t*3.9),w.t*1.8)
 }
 if(heli&&outside()){
    local(s,heliModel,heli,heli.h);heliModel.userData.update(w.dt)
 }
 if(trip)local(s,trip.obj,p,.035,w.yaw)
 displayJuan();mercados10.draw(s);socialDraw(s);gangDraw(s);moneda8.draw(s);carnaval8.draw(s);ayudas.draw();plazas8.dibujo(s);followers(s);friendDraw(s);mini()
 movilidad.draw(s);cuadra13.draw(s);calle13.draw(s)
 busRide.frame({s,T,camera,actor,avatar,girl,blonde:blonde(),pose})

}
function islandView(){
 if(flight)$('condition').textContent=round(flight.h)+' m de altura'
 const t=w.inside?indoor:scene
 if(!w.inside)shore.draw(w)
 liftCell()
 sceneDetails(t)
}
function followCamera(p,y,rot){
 const v=!!(w.car||trip||w.bus),cruise=driveBoat||zone==='D'
 const des=rot+(w.car?w.yaw:0)+w.view
 smDir+=wrap(des-smDir)*(1-Math.exp(-w.dt*8))
 const lookDir=smDir+(w.airMove?.orbit||0)
 let l=flight?30:driveBoat?34:v?(w.mode===1?13:8.2):w.mode===1?2.7:w.mode===2?7.7:5.1
 let h=flight?10:driveBoat?14:v?3.38:w.mode===2?4.7:2.39,lead=flight?28:driveBoat?7:v?4:1.1
 if(w.bus){l=13.8;h=7.9;lead=4.5}
 if(flight?.kind==='wing'){l=camera.aspect<1?13:10.4;h=5.7;lead=6}
 if(w.airMove){
   const a=w.airMove
   lead*=1-.91*a.zoom;l+=w.jumpH*(a.boost?.38:.08)-1.68*a.zoom
   h+=w.jumpH*(a.boost?.33:.05)-.69*a.zoom
 }else if(w.jumpH){l+=w.jumpH*.58;h+=w.jumpH*.35}
 if(zone==='D'){l=4;h=2.48}
 if(!flight&&!cruise&&!w.salto13){
   for(let i=.75;i<l;i+=.4){
    let x=p.x-sin(lookDir)*i,z=p.z+cos(lookDir)*i,q=area.resolve(x,z,.23)
    if(hypot(q.x-x,q.z-z)>.18){l=max(.6,i-.46);if(v)h+=2;break}
   }
 }
 if(v&&l<5)lead=min(lead,max(.16,l*.26))
 camera.position.set(p.x-sin(lookDir)*l,y+h,p.z+cos(lookDir)*l)
 camera.lookAt(p.x+sin(lookDir)*lead,y+(v?.77:1.02),p.z-cos(lookDir)*lead)
 camera.fov=(flight?62:54)+(camera.aspect<1?16:0)+(w.turbo13>0&&w.car&&!flight?clamp((abs(w.v)-27)*.24,0,12):0);camera.rotateX(w.tilt||0)
 if(w.airMove){
   camera.rotateZ(w.airMove.orbit*.05);camera.fov-=4*w.airMove.zoom
 }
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
     if(isDeck&&!w.swimming){
       actorPose(deckModel,avatar,{...w.player,...p,y:2.15,yaw:w.yaw})
       actorPose(deckModel,girl,{x:0,z:.4,y:2.15,yaw:0})
     }
   }
   let cars=area.cars.filter(a=>dist(p,a)<125).sort((a,b)=>dist(p,a)-dist(p,b))
   const carAt=(o,c,loc,y)=>{
     local(s,o,loc,y,c.yaw);show9(o,c.wings,c===w.car);o.userData.paint.color.setHex(c.color).multiplyScalar(1-c.damage*.006)
     o.scale.set(1,1-c.damage*.003,1-c.damage*.002)
   }
   for(let i=0;i<min(cars.length,9);i++)carAt(extraCars[i+1],cars[i],cars[i],.065)
   let y=(w.jumpH||0)+.063+(flight?.kind==='wing'?flight.h:0)
   if(flight&&flight.kind!=='wing'){
     let a=flight.kind==='jet'?jetModel:heliModel
     y=flight.h+.17;local(s,a,p,y,w.yaw);a.rotation.z=-w.steer*.63;a.rotation.x=w.pitch||0;a.userData.update(w.dt)
   }else if(w.car&&!driveBoat){
     const a=extraCars[0];carAt(a,w.car,p,y)
     mxUnder.visible=!!(w.airMove||w.salto13||flight)
     if(mxContact)mxContact.visible=!w.airMove&&!w.salto13&&!flight
     if(flight||w.salto13)a.rotation.set(w.pitch,-w.yaw,-w.steer*.74,'YXZ')
     if(w.airMove){
       a.rotation.set(w.pitch,-w.yaw-w.spin,w.roll,'YXZ')
       a.position.y+=.65;a.translateY(-.65)
     }
     for(const o of a.userData.wheels)o.rotation.x-=w.dt*w.v/.345
     for(const o of a.userData.steer)o.rotation.y=-w.steer
   }else if(!trip&&!w.bus&&!isDeck&&!driveBoat)actorPose(s,avatar,{...w.player,...p,yaw:w.yaw,y})
   if(isDeck){
     deckModel.updateMatrixWorld()
     const u=deckModel.localToWorld(new T.Vector3(p.x,2.15,p.z))
     if(w.swimming)mar9.camera()
     else followCamera(u,u.y,boat.yaw)
   }else followCamera(p,y,0)
 }
 sceneDetails(s);sitios8.draw();renderer.render(s,camera)
 if(flight||driveBoat)$('condition').textContent=flight?round(flight.h)+' m de altura':'Navegación'
}
return {proximaMision,show9,toggleWings,reset,step,draw,islandView,hit,use,panel,auto,close,silence,matrixLaunch}
}
