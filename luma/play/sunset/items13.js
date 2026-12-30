// Sunset Drive · mochila personal. La canasta del súper no es la mochila.
// Guardar dentro del progreso del jugador mantiene las compras al volver a jugar.
function crearItems13(S){
 'use strict'
 const {state,toast,save,effect,vehiculo,banana,stop}=S
 const fmt=S.fmt||(v=>'$'+v.toLocaleString('es-UY'))
 const especiales=[
   {id:'banana',kind:'banana',name:'Banana',price:35,color:0xffcf52,hint:'Dejala en el piso y hacé resbalar a quien pase.'},
   {id:'turbo',kind:'turbo',name:'Turbo',price:450,color:0x62f5cf,hint:'Una carga de dos minutos para alcanzar 300 km/h en auto.'},
   {id:'bici',kind:'bike',name:'Bicicleta',price:850,color:0xf4ad38,hint:'Bici urbana de paseo.'},
   {id:'mono',kind:'scooter',name:'Monopatín',price:1250,color:0x6ad6f9,hint:'Monopatín eléctrico.'},
   {id:'coral',kind:'car',name:'Auto Coral',price:3500,color:0xec4337,hint:'Rojo coral.'},
   {id:'oceano',kind:'car',name:'Auto Océano',price:4800,color:0x1885db,hint:'Azul metalizado.'},
   {id:'vuelo',kind:'car',name:'Auto Cóndor',price:12500,color:0xe5af46,wings:true,hint:'Dorado con hélices. Despegá con V o tocá Volar.'}
 ]
 const transportes=especiales.filter(v=>v.kind!=='banana'&&v.kind!=='turbo')
 const bebidas=new Set(['Agua','Jugo','Leche','Limonada','Soda','Licuado','Refresco','Té','Yogur','Yerba'])
 const frutas=new Set(['Manzana','Pera','Tomate','Naranja'])
 const icons={
   bag:'<path d="M4 8h16l1 13H3L4 8Z M8 10V7a4 4 0 0 1 8 0v3 M8 15h8"/>',
   turbo:'<path d="M14 2 5 14h6l-1 8 9-13h-6z" fill="currentColor"/>',
   banana:'<path d="M16 5c1 7-5 13-13 12l-1 2c7 6 22 0 18-13l1-3-3-1-2 3Z" fill="currentColor"/><path d="M7 19c6 0 10-4 11-9" stroke="#a56624"/>',
   bike:'<circle cx="5" cy="16" r="4"/><circle cx="19" cy="16" r="4"/><path d="M5 16l4-8h7l-5 8H5m6 0L8 5M6 5h4m9 11L15 4h4"/>',
   scooter:'<circle cx="5" cy="18" r="2.5"/><circle cx="19" cy="18" r="2.5"/><path d="M5 18h9l3-6m2 6L15 4h-4m4 0h2"/>',
   car:'<path d="M3 16V11l3-6h12l3 6v5H3Zm1-6h16M6 13h2m8 0h2M5 17v2h2v-2m10 0v2h2v-2"/>',
   drink:'<path d="M6 8h12l-2 13H8L6 8ZM5 8h14M12 8l1-5 4-1M7 13h10"/>',
   fruit:'<path d="M12 8C4 3 1 12 7 20c1 2 4 0 5 0s4 2 5 0C23 12 20 3 12 8ZM12 8l-1-5M13 6c1-3 3-4 6-4-1 3-3 4-6 4Z"/>',
   food:'<path d="M5 10v8c0 2 2 3 4 3h6c2 0 4-1 4-3v-8a3 3 0 0 0-1-6 24 24 0 0 0-12 0 3 3 0 0 0-1 6ZM9 11l1 1m3-4 1 1m0 5 1 1"/>'
 }
 const icon=(kind,color='currentColor')=>'<svg aria-hidden="true" viewBox="0 0 24 24" style="color:'+color+'">'+icons[kind]+'</svg>'
 const $=id=>document.getElementById(id)
 const bar=document.createElement('aside')
 bar.id='sdBag13';bar.hidden=true;bar.setAttribute('aria-label','Ítems')
 bar.innerHTML='<section id="sdBagDrawer" aria-label="Mochila" hidden><header><strong>Mis ítems</strong><button type="button" id="sdBagClose" aria-label="Cerrar mochila">×</button></header><div id="sdBagScroll"></div></section>'+
  '<div id="sdBagRow"><button type="button" id="sdBagToggle" aria-expanded="false" aria-controls="sdBagDrawer" title="Mis ítems · I">'+icon('bag')+'<span>Ítems</span><b>0</b></button>'+
  '<button type="button" id="sdBanana13" title="Tirar banana">'+icon('banana')+'<span>Banana</span><b>0</b></button>'+
  '<button type="button" id="sdTurbo13" title="Activar turbo · T">'+icon('turbo')+'<span>Turbo</span><b>5</b></button></div>'
 document.body.appendChild(bar)
 const drawer=$('sdBagDrawer'),toggle=$('sdBagToggle'),scroll=$('sdBagScroll'),bt=$('sdTurbo13'),bn=$('sdBanana13')
 const tb=bt.querySelector('b'),bb=bn.querySelector('b'),count=toggle.querySelector('b')
 let bag,remaining=-1,shown=false
 const number=n=>Number.isSafeInteger(n)&&n>0?n:0
 function reset(){
   const {d,w}=state()
   bag=null;remaining=-1;show(false);bar.hidden=true
   if(!d||!w||w.race)return
   const old=d.items13
   bag=d.items13={
    turbo:old&&Number.isSafeInteger(old.turbo)?number(old.turbo):5,
    banana:number(old?.banana),goods:{},vehicles:[]
   }
   for(const [name,item] of Object.entries(old?.goods||{})){
    if(!item||!number(item.qty)||name==='__proto__'||name.length>48)continue
    bag.goods[name]={qty:number(item.qty),color:Number(item.color)>>>0}
   }
   bag.vehicles=transportes.filter(v=>Array.isArray(old?.vehicles)&&old.vehicles.includes(v.id)).map(v=>v.id)
   update();tick();save()
 }
 function update(){
   count.textContent=bag.vehicles.length+Object.values(bag.goods).reduce((n,p)=>n+p.qty,0)
   toggle.setAttribute('aria-label','Mis ítems · '+count.textContent)
   bb.textContent=bag.banana;bn.classList.toggle('empty',!bag.banana)
   bn.setAttribute('aria-label','Tirar banana · '+bag.banana+' disponibles')
   remaining=-1
   if(shown)content()
 }
 function tick(){
   const {w,room,menuOpen,blocked}=state()
   const hide=!w||!bag||w.race||w.arrest||w.ended||w.boarding||w.airMove||w.swimming||w.inRide||w.helping||room?.cinematic?.()||menuOpen||blocked
   if(bar.hidden!==!!hide)bar.hidden=!!hide
   if(hide){if(shown)show(false);return}
   const s=Math.ceil(Math.max(0,w.turbo13||0))
   if(s===remaining)return
   remaining=s;bt.classList.toggle('boosting',s>0);bt.classList.toggle('empty',s===0&&!bag.turbo)
   tb.textContent=s?Math.floor(s/60)+':'+String(s%60).padStart(2,'0'):bag.turbo
   bt.setAttribute('aria-label',s?'Turbo activo · '+s+' segundos':'Activar turbo · '+bag.turbo+' cargas')
   bt.title=s?'Turbo activo · '+bag.turbo+' cargas en reserva':'Activar turbo · T'
 }
 function show(open){
   shown=!!open;drawer.hidden=!shown;toggle.setAttribute('aria-expanded',String(shown))
   if(shown){content();scroll.scrollTop=0}
 }
 function commit(){
   update();tick();save()
 }
 function blocked(){
   const {w,blocked,menuOpen,room}=state()
   return !bag||!w||blocked||menuOpen||w.race||w.ended||w.arrest||w.boarding||w.helping||w.inRide||w.airMove||w.swimming||w.player?.down>0||room?.cinematic?.()
 }
 function consume(name){
   if(blocked())return
   const {w}=state(),p=bag.goods[name]
   if(!p?.qty)return
   const drink=bebidas.has(name),before=w.health
   w.health=Math.min(100,before+(drink?12:18))
   if(!--p.qty)delete bag.goods[name]
   show(false);commit();effect('pickup')
   const recovered=Math.round(w.health-before)
   toast((drink?'Tomaste ':'Comiste ')+name.toLocaleLowerCase('es-UY')+(recovered?'  ·  +'+recovered+' de salud':'  ·  Salud completa'),1.8)
 }
 function useVehicle(v){
   if(blocked()||!bag.vehicles.includes(v.id))return
   const {w,out,trip,flight}=state()
   if(!out||w.bus||w.car||w.cycleKind||trip||flight)return toast('Salí a la calle a pie para pedir tu vehículo')
   show(false);stop()
   if(vehiculo(v))effect('chime')
 }
 function drop(){
   if(blocked())return
   const {w,out,flight,trip}=state()
   if(!bag.banana)return toast('Comprá bananas en la caja del súper · '+fmt(especiales[0].price))
   if(!out||flight||trip||w.bus)return toast('Salí a la calle para tirar la banana')
   if(!banana())return
   bag.banana--;show(false);commit();effect('swish')
 }
 function boost(){
   if(blocked())return
   const {w,out,flight,trip}=state()
   if(w.turbo13>0)return toast('Turbo activo · '+bag.turbo+' cargas en reserva')
   if(!bag.turbo)return toast('Comprá una carga de turbo en la caja del súper · '+fmt(especiales[1].price))
   if(!out||!w.car||w.car.air||w.car.damage>=100||trip||flight||w.taxi||w.bus)return toast('Subite a un auto para activar el turbo')
   stop();w.turbo13=120;bag.turbo--;show(false);commit();effect('swoop')
   toast('Turbo · 300 km/h durante 2 minutos',2.2)
 }
 function content(){
   scroll.replaceChildren()
   function row(id,name,hint,n,action,color){
     const btn=document.createElement('button')
     btn.type='button';btn.innerHTML=icon(id,color)+'<span><strong></strong><small></small></span><b></b>'
     btn.querySelector('strong').textContent=name;btn.querySelector('small').textContent=hint
     if(n==='›')btn.dataset.vehicle='true'
     btn.querySelector('b').textContent=n;btn.onclick=action
     scroll.append(btn)
   }
   const hex=n=>'#'+(n&0xffffff).toString(16).padStart(6,'0')
   for(const v of transportes)if(bag.vehicles.includes(v.id))row(v.kind,v.name,'Pedir en la calle','›',()=>useVehicle(v),hex(v.color))
   for(const [name,item] of Object.entries(bag.goods)){
     const drink=bebidas.has(name)
     row(drink?'drink':frutas.has(name)?'fruit':'food',name,drink?'Tomar · +12 salud':'Comer · +18 salud','×'+item.qty,()=>consume(name),hex(item.color))
   }
   if(!scroll.childElementCount){
     const text=document.createElement('p')
     text.textContent='Conseguí productos de las góndolas o comprá un vehículo en la caja del súper.'
     scroll.append(text)
   }
   row('banana','Banana','Tirar en la calle','×'+bag.banana,drop,'#ffdb64')
   row('turbo','Turbo','Activar en auto · 2 min','×'+bag.turbo,boost,'#82ffe6')
 }
 // Cada referencia de góndola sigue disponible una vez pagada o robada.
 function receive(cart){
   if(!bag)return
   for(const {name,color} of cart){
     const p=bag.goods[name]??={qty:0,color}
     p.qty++
   }
   commit()
 }
 function catalog(A){
   const {w}=state()
   A.choose('Vehículos y extras · '+fmt(w.cash),especiales.map(v=>{
     const owned=bag.vehicles.includes(v.id)
     const stock=v.kind==='banana'||v.kind==='turbo'
     return {color:v.color,label:v.name+'   ·   '+(owned?'En tu mochila':fmt(v.price)),
       hint:v.hint+(stock?' Tenés '+bag[v.id]+'.':' Pedilo desde Ítems.'),action(){
         if(owned||bag.vehicles.includes(v.id))return toast(v.name+' · Disponible en Ítems')
         if(w.cash<v.price)return toast('Te faltan '+fmt(v.price-w.cash))
         if(stock)bag[v.id]++
         else bag.vehicles.push(v.id)
         A.money(-v.price);commit();effect('chime')
         toast(v.name+' · '+(stock?'Ahora tenés '+bag[v.id]:'Pedilo desde Ítems al salir'),2.1)
       }}
   }))
 }
 toggle.onclick=()=>show(!shown)
 $('sdBagClose').onclick=()=>show(false)
 bt.onclick=boost;bn.onclick=drop
 document.addEventListener('pointerdown',e=>{if(shown&&!bar.contains(e.target))show(false)},true)
 addEventListener('keydown',e=>{
   if(bar.hidden||e.metaKey||e.altKey||e.ctrlKey||e.repeat||/INPUT|TEXTAREA|SELECT/.test(e.target?.tagName)||blocked())return
   if(e.code==='Escape'&&shown){show(false);e.stopImmediatePropagation();e.preventDefault()}
   else if(e.code==='KeyI')show(!shown)
   else if(e.code==='KeyT')boost()
 },true)
 return {reset,tick,receive,catalog}
}
