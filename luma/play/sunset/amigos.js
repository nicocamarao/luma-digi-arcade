// Voluntary two-player session. Only ephemeral in-game state goes over Realtime.
const sunsetPair=(()=>{
 const $=id=>document.getElementById(id)
 const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
 function key(n){return Array.from(crypto.getRandomValues(new Uint8Array(n)),v=>alphabet[v%32]).join('')}
 const db='https://tjohzgssrvqubfptomeq.supabase.co',anon='sb_publishable_ERyxo1eMrTXjXdKg3mTq6w_l0ysTOtm'
 let sdk,client,code='',host=false,channel=null,peer='',last=0,remote=null,seq=0,lastSeq=-1,id='',live=false
 let state=null,join=null,pulse=null,timer=null,ended=0,lastPacket='',lastTime=0
 function status(msg){
   $('sdLinkState').textContent=msg
   $('sdLinkBadge').textContent=peer?'●  En pareja':code?'●  Sala abierta':'Jugar con un amigo'
   $('sdLinkBadge').dataset.on=peer?'1':'0'
   $('sdMeet').hidden=!peer||!remote||!join||!state?.()
   if(!$('sdMeet').hidden)$('sdMeet').textContent=remote.bus?'Subirme a su ómnibus':remote.seat?'Subirme a su auto':'Ir con mi amigo'
 }
 function ui(){
   $('sdCreate').hidden=$('sdJoin').hidden=$('sdCode').hidden=!!code
   $('sdKey').hidden=$('sdCopy').hidden=$('sdDisconnect').hidden=!code
   $('sdKey').textContent=code
   $('sdLinkTitle').textContent=code?'Sala para dos':'Jugar con un amigo'
 }
 function send(object){
   if(live&&channel)channel.send({type:'broadcast',event:'play',payload:{...object,id}}).catch(()=>{})
 }
 function pack(){
   if(!code||!live)return
   const t=performance.now()
   if(peer&&t-last>11500){peer='';remote=null;lastSeq=-1;status('Tu amigo se desconectó. Esperando…')}
   if(!peer){
     if(t-lastTime>990){send({op:host?'invite':'hello'});lastTime=t}
     return
   }
   const loc=state?.()||null,hash=JSON.stringify(loc)
   if(hash===lastPacket&&t-lastTime<(loc?.duo?320:1200))return
   send({op:'pos',to:peer,loc,num:++seq});lastTime=t;lastPacket=hash
 }
 function parse(o){
   const number=(v,r=10000)=>Number.isFinite(v)&&Math.abs(v)<=r
   if(!o||!['R','C','P','V','D','S'].includes(o.zona)||!number(o.x)||!number(o.z,10000000)||!number(o.yaw,1e6)||!Number.isInteger(o.style)||o.style<0||o.style>16)return null
   const bus=o.bus
   const D=o.duo,limit=(v,n)=>number(v,n)?v:0
   const duo=D&&['offer','enter','lead','follow'].includes(D.role)&&typeof D.key==='string'&&/^[A-Z2-9]{12}$/.test(D.key)?{
     key:D.key,role:D.role,car:!!D.car,fly:Number.isSafeInteger(D.fly)?D.fly:0,elapsed:Math.max(0,limit(D.elapsed,864000)),pause:!!D.pause,
     turn:limit(D.turn,1),pedal:limit(D.pedal,1),hand:!!D.hand,run:!!D.run,view:limit(D.view,7),
     steer:limit(D.steer,1),damage:Math.max(0,limit(D.damage,100)),brake:!!D.brake,wings:!!D.wings,
     spin:limit(D.spin,160),pitch:limit(D.pitch,160),roll:limit(D.roll,160),carId:limit(D.carId,1e7),
     // A small visual snapshot around the car. No shared rewards or save data.
     road:Array.isArray(D.road)?D.road.slice(0,16).filter(a=>Array.isArray(a)&&a.length===6&&a.every(v=>number(v,1e7))).map(a=>a.slice()):[]
   }:null
   return {duo,seat:!!o.seat,swim:!!o.swim,wings:!!o.wings,zona:o.zona,place:String(o.place||'').slice(0,88),x:o.x,z:o.z,yaw:o.yaw,style:o.style,
     speed:number(o.speed,160)?o.speed:0,punch:number(o.punch,1)?o.punch:0,height:number(o.height,125)?o.height:0,
     kind:['car','jet','heli','taxi','yacht','wing'].includes(o.kind)?o.kind:'foot',
     color:Number.isInteger(o.color)?o.color&0xffffff:0xdd4a2c,
     bus:bus&&[bus.x,bus.z,bus.yaw,bus.speed,bus.d,bus.id].every(n=>number(n,1e7))&&Array.isArray(bus.line)?{id:bus.id,x:bus.x,z:bus.z,yaw:bus.yaw,d:bus.d,speed:bus.speed,line:bus.line.slice(0,3).map(n=>String(n).slice(0,55))}:null}
 }
 function receive({payload:o}){
   if(!o||!live||o.id===id||typeof o.id!=='string'||o.id.length!==16||o.to&&o.to!==id)return
   if(host&&o.op==='hello'){
     if(peer&&o.id!==peer){send({op:'busy',to:o.id});return}
     send({op:'ok',to:o.id})
   }else if(!host&&!peer&&o.op==='invite'){send({op:'hello'});return}
   else if(!host&&!peer&&o.op==='busy'){status('Esta sala ya tiene dos jugadores.');return}
   else if(!peer&&(!host&&o.op!=='ok'||host))return
   if(peer&&peer!==o.id)return
   if(o.op==='leave'){peer='';remote=null;lastSeq=-1;status('Tu amigo se fue de la sala.');return}
   const first=!peer
   peer=o.id;last=performance.now()
   if(o.op==='pos'&&Number.isSafeInteger(o.num)&&o.num>lastSeq){lastSeq=o.num;remote=parse(o.loc)}
   if(first){lastTime=0;lastPacket='';pack()}
   status(!remote?'Amigo conectado · Esperando que entre al mundo':remote.bus?'Amigo a bordo · '+remote.bus.line[0]:'Amigo conectado · '+({R:'Rambla',C:'Montevideo',P:'Punta del Este',V:'Interior',D:'Yate',S:'Costa Sur'})[remote.zona])
 }
 function leave(){
   ended++;send({op:'leave',to:peer});live=false
   if(channel&&client)client.removeChannel(channel).catch(()=>{})
   clearInterval(pulse);clearTimeout(timer);channel=remote=null;code=peer='';lastSeq=-1;lastTime=0
   status('Creá una sala o ingresá el código que te pasaron.');ui()
 }
 async function connect(isHost,token){
   const valid=token.toUpperCase().replace(/[\s-]/g,'')
   if(valid.length!==12||[...valid].some(v=>!alphabet.includes(v))){status('Revisá el código de 12 caracteres.');return}
   leave();const turn=ended;code=valid;host=isHost;id=key(16);ui();status('Conectando…')
   try{
     sdk??=(await import('../../supabase.js')).default
     if(turn!==ended)return
     client??=sdk.createClient(db,anon,{auth:{storageKey:'sunset-pair.v1',persistSession:false,autoRefreshToken:false,detectSessionInUrl:false},realtime:{params:{eventsPerSecond:14}}})
     channel=client.channel('sunset.v1.'+code,{config:{broadcast:{self:false,ack:false}}})
     channel.on('broadcast',{event:'play'},receive).subscribe(s=>{
       if(turn!==ended)return
       live=s==='SUBSCRIBED'
       if(!live){status('Reconectando… Si tarda, cerrá la sala y reintentá.');return}
       status(host?'Compartí el código con tu amigo.':'Buscando al anfitrión…')
       send({op:host?'invite':'hello'})
     })
     pulse=setInterval(pack,105)
     timer=setTimeout(()=>{if(!peer&&!host&&turn===ended)status('Sin respuesta. Revisá el código y que tu amigo siga en la sala.')},10000)
   }catch{if(turn===ended){leave();status('No se pudo conectar. Podés jugar en solitario o volver a intentar.')}}
 }
 function show(){
   $('sdLink').hidden=false;ui()
   if(!code)status('Creá una sala o ingresá el código que te pasaron.')
   else if(peer)status(remote?'Amigo conectado · Ya podés ir a su encuentro.':'Amigo conectado · Entren a Mundo libre')
 }
 function hide(){$('sdLink').hidden=true}
 $('sdLinkBadge').onclick=()=>{$('openMode').click();show()}
 $('sdCreate').onclick=()=>connect(true,key(12))
 $('sdJoin').onclick=()=>connect(false,$('sdCode').value||'')
 $('sdDisconnect').onclick=leave;$('sdLinkClose').onclick=hide
 $('sdCopy').onclick=async()=>{
   const u=new URL(location.href);u.hash='amigos='+code
   try{await navigator.clipboard.writeText(u.href);status('Enlace copiado. Compartilo con tu amigo.')}catch{status('Compartí el código que aparece arriba.')}
 }
 $('sdMeet').onclick=()=>{if(peer&&remote&&join){hide();join(remote)}}
 $('sdLink').addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape')hide();if(e.key==='Enter'&&!code)$('sdJoin').click()})
 window.addEventListener('pagehide',()=>{if(code)leave()})
 const hash=location.hash?.match(/^#amigos=([A-Z2-9]{12})$/)
 if(hash){$('sdCode').value=hash[1];show()}
 return {newRide:()=>key(12),age:()=>performance.now()-last,show,get:()=>remote,bind(read,goto){state=read;join=goto},receive,parse}
})()
