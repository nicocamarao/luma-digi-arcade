/* The people, the dog and their animations stay outside the combat NPC list. */
const ayudaQuests=[
 ['abuela','Del otro lado de la rambla','Usá E para acompañar a la señora del bastón por la cebra más cercana. La primera está en la rambla.',850],
 ['perro','Una patita para Toto','Rescatá a los perros de las alcantarillas con E. El primero, Toto, se queda contigo.',1100],
 ['pelota','La pelota perdida','Un niño busca su pelota. Recogela con E y devolvésela con E.',700]
]
function crearAyudas({T,G,scene,local,block,sign,offer,award,done,effect,say,toast,point,dist,save,moveTo,island,outside,estado,service,avatar}){
 const {sin,cos,min,max,hypot,abs,PI,atan2}=Math,turn=PI/2
 const clamp=t=>max(0,min(1,t)),ease=t=>clamp(t)**2*(3-2*clamp(t)),mix=(a,b,t)=>a+(b-a)*t
 const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
 
 
 const group=(parent,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);parent?.add(g);return g}
 const cyl=new T.CylinderGeometry(1,1,1,16),oval=new T.SphereGeometry(1,16,10),ring=new T.TorusGeometry(1,.077,7,32)
 const pebble=(g,c,x,y,z,l,h,b)=>block(g,x,y,z,l,h,b,c,false,oval)
 const tube=(g,c,x,y,z,r,h)=>block(g,x,y,z,r,h,r,c,false,cyl)
 const hoop=(g,c,x,y,z,r)=>block(g,x,y,z,r,r,r,c,false,ring)
 const dark=0x241d2a,brass=0xffbf59,cream=0xfff0ce,amber=0xd9833e,ear=0x8c4427
 // Bake each small rigid part into one mesh. Only joints, eyes and paws move.
 const solid=new T.MeshStandardMaterial({vertexColors:true,roughness:.7})
 function bake(g){
   const vert=[],norm=[],color=[],indices=[],v=V()
   for(let o of [...g.children]){
     if(!o.isMesh||!o.geometry.index||o.material.isMeshBasicMaterial)continue
     const geo=o.geometry,n=vert.length/3,c=o.material.color
     o.updateMatrix()
     const matrix=new T.Matrix3().getNormalMatrix(o.matrix)
     for(let j=0;j<geo.attributes.position.count;j++){
       v.fromBufferAttribute(geo.attributes.position,j).applyMatrix4(o.matrix);vert.push(v.x,v.y,v.z)
       v.fromBufferAttribute(geo.attributes.normal,j).applyNormalMatrix(matrix);norm.push(v.x,v.y,v.z)
       color.push(c.r,c.g,c.b)
     }
     for(const i of geo.index.array)indices.push(n+i)
     g.remove(o)
   }
   if(!vert.length)return g
   const geo=new T.BufferGeometry()
   for(let [name,a] of [['position',vert],['normal',norm],['color',color]])geo.setAttribute(name,new T.Float32BufferAttribute(a,3))
   geo.setIndex(indices)
   const o=new T.Mesh(geo,solid);o.receiveShadow=o.castShadow=true;g.add(o)
   return g
 }
 function shade(g,r=1){
   const o=new T.Mesh(G.shadowPad,G.shadowPerson);g.add(o)
   o.rotation.x=-turn;o.position.y=.016;o.scale.setScalar(r)
   return o
 }
 const badge=text=>{
   const g=group()
   sign(g,text,0,0,0,1.72,.38,'#0c3942','#aeffe2')
   block(g,0,-.205,0,.061,.061,.03,0xffdd8a,true).rotation.z=PI/4
   return g
 }
 const ladies=['Doña Elvira','Doña Rosa','Doña Esther','Doña Inés']
 const kids=['Nico','Guille','Fede','Tomi']
 const signs=[ladies.map(n=>badge(n.toUpperCase())),[badge('¡AYUDA!')],kids.map(n=>badge(n.toUpperCase())),[badge('PELOTA')]]
 const names=signs.flat()
 const ladyName=()=>ladies[granny?.number||0],kidName=()=>kids[child?.number||0]
 function showName(i,p,y){
   const {w}=estado()
   if(w.helping||w.car||w.taxi||dist(p,point())>18)return
   const g=signs[i][i===0?granny.number:i===2?child.number:0]
   put(g,p,y+.042*sin(3*w.t));g.quaternion.copy(G.camera.quaternion)
   g.scale.setScalar(min(1.9,.76+dist(p,point())*.082))
 }
 function bones(a){return a.children[0].skeleton.bones}
 const woman=G.createActor('ped',4,true,{bald:true}),elder=bones(woman)
 woman.scale.setScalar(.946);shade(woman)
 const coiffure=group(elder[4]),silver=0xcac6c0
 pebble(coiffure,silver,0,.15,.041,.106,.108,.101)
 pebble(coiffure,0xd5d3d0,0,.186,.116,.079,.072,.081)
 for(let j=0;j<9;j++){
   const u=j*PI/4.5
   pebble(coiffure,j%2?silver:0xe2e0d7,.078*cos(u),.16+.021*sin(u),.029+.079*sin(u),.035,.049,.049)
 }
 for(let s of [-1,1]){
   pebble(coiffure,silver,s*.084,.102,.033,.021,.063,.057)
   hoop(coiffure,0x59384c,s*.037,.08,-.106,.029)
   tube(coiffure,0x59384c,s*.078,.083,-.046,.0027,.125).rotation.x=turn
   pebble(coiffure,cream,s*.087,.021,-.016,.007,.009,.007)
 }
 tube(coiffure,0x59384c,0,.084,-.106,.0025,.022).rotation.z=turn
 bake(coiffure)
 const purse=group(elder[2])
 for(let s of [-1,1])block(purse,.025,.01,.127*s,.034,.51,.009,0x853a31).rotation.z=-.76
 pebble(purse,0x943c38,.195,-.239,-.048,.089,.12,.139)
 pebble(purse,brass,.23,-.218,-.173,.018,.017,.007)
 bake(purse)
 // The cane is attached to her left wrist, with a rubber tip on the ground.
 const cane=group(woman)
 tube(cane,0x69311f,0,-.5,0,.019,1)
 tube(cane,0x29272b,0,-.986,0,.027,.043)
 tube(cane,brass,0,-.083,0,.023,.034)
 tube(cane,0x653025,0,0,0,.022,.174).rotation.x=turn
 pebble(cane,brass,0,0,-.082,.025,.024,.023)
 bake(cane)
 const boy=G.createActor('ped',5,true),kid=bones(boy)
 shade(boy);boy.scale.set(.72,.67,.72);kid[4].scale.setScalar(1.23)
 const cap=group(kid[4])
 pebble(cap,0x217eac,0,.186,.012,.119,.072,.125)
 pebble(cap,0x105a88,0,.157,-.093,.116,.012,.106)
 pebble(cap,cream,0,.257,.018,.011,.009,.011)
 block(cap,.003,.195,-.115,.044,.023,.012,cream)
 bake(cap)
 const ball=group(),ballShade=shade(group(),.36)
 // Icosahedral black patches on a cream football with a celeste trim.
 pebble(ball,0xfff4da,0,0,0,.139,.139,.139)
 const phi=(1+Math.sqrt(5))/2
 for(let a of [-1,1])for(let b of [-1,1])for(let axis of [[a,b*phi,0],[0,a,b*phi],[a*phi,0,b]]){
   const q=V(...axis).normalize(),p=q.clone().multiplyScalar(.132)
   const patch=block(ball,p.x,p.y,p.z,.058,.019,.058,b<0?0x184568:0x242637,false,new T.CylinderGeometry(1,1,1,5))
   patch.quaternion.setFromUnitVectors(V(0,1,0),q)
 }
 bake(ball)
 const hole=group()
 tube(hole,0x353947,0,.017,0,.501,.038)
 tube(hole,0x111021,0,.039,0,.46,.013)
 hoop(hole,0x676065,0,.038,0,.459).rotation.x=turn
 for(let i=0;i<12;i++)tube(hole,0xb89668,.46*sin(i*PI/6),.076,.46*cos(i*PI/6),.015,.009)
 bake(hole)
 const lid=group(hole,.432,.042,.116),grate=group(lid,.448,0,0)
 tube(grate,0x3c404a,0,0,0,.455,.04)
 hoop(grate,0x6b6b70,0,.013,0,.42).rotation.x=turn
 for(let i=-4;i<=4;i++){
   const chord=Math.sqrt(.15-i*i*.0076)
   block(grate,i*.087,.026,0,.041,.014,2*chord,0x242735)
 }
 block(grate,0,.038,0,.771,.021,.047,0x565660)
 bake(grate);lid.rotation.y=-.91
 // Articulated terrier. All joints are local, so the regular follower and
 // boarding animation can reuse this exact rig after the rescue.
 function makeDog(){
 const dog=group(),shadow=shade(dog,.63),torso=group(dog,0,.35),head=group(torso,0,.159,-.203)
 const ears=[],legs=[]
 pebble(torso,amber,0,0,0,.151,.151,.287)
 pebble(torso,cream,0,-.012,-.147,.148,.167,.154)
 pebble(torso,cream,0,.028,-.15,.145,.181,.118)
 pebble(torso,0x983d29,.044,.098,.067,.115,.064,.118)
 tube(torso,0x138798,0,.114,-.172,.142,.064).rotation.x=-.33
 pebble(torso,brass,0,.063,-.309,.03,.036,.012)
 const tail=group(torso,0,.044,.23)
 pebble(tail,amber,0,.103,.047,.041,.14,.039).rotation.x=.45
 pebble(tail,cream,0,.208,.117,.032,.061,.028).rotation.x=.76
 bake(tail)
 for(let s of [-1,1]){
   const flap=group(head,.151*s,.081,.042)
   pebble(flap,ear,0,-.078,0,.049,.133,.092).rotation.z=.22*s
   bake(flap);ears.push(flap)
   for(let fore of [false,true]){
     const g=group(torso,s*.096,-.025,fore?-.159:.162)
     pebble(g,fore?cream:amber,0,-.095,.003,.05,.16,.061)
     pebble(g,cream,0,-.212,0,.04,.097,.041)
     pebble(g,cream,0,-.283,-.021,.051,.042,.075)
     bake(g);legs.push(g)
   }
 }
 bake(torso)
 pebble(head,amber,0,.018,0,.172,.159,.165)
 pebble(head,cream,0,.041,-.107,.052,.111,.065)
 pebble(head,cream,0,-.038,-.115,.129,.087,.118)
 pebble(head,dark,0,.002,-.222,.052,.033,.028)
 pebble(head,0xffffff,.013,.016,-.24,.009,.005,.006)
 pebble(head,0x572537,0,-.088,-.167,.083,.027,.054)
 for(let s of [-1,1]){
   pebble(head,s>0?ear:0xae572a,s*.078,.042,-.116,.063,.068,.048)
   pebble(head,dark,s*.078,.041,-.156,.034,.039,.023)
   pebble(head,cream,s*.078-.007,.055,-.177,.01,.01,.006)
   pebble(head,cream,s*.085,.111,-.109,.031,.011,.016).rotation.z=s*.23
 }
 bake(head)
 const tongue=pebble(head,0xf6817a,0,-.107,-.184,.034,.042,.018)
 dog.userData.pose=({time=0,phase=0,speed=0,trapped=0,joy=0}={})=>{
   const walk=clamp(speed/2),angle=phase*1.61,stride=.66*sin(angle)*walk
   shadow.visible=trapped===0
   torso.position.y=.35+.004*sin(time*3)+walk*.025*abs(cos(angle))+joy*.057*abs(sin(time*10))
   torso.rotation.x=-.021*walk+trapped*.24
   head.rotation.set(.095+.057*cos(time*3.33)+trapped*.29,.133*sin(time*2.08),.084*cos(time*3.78)-trapped*.11)
   tail.rotation.set(-.49+.097*sin(12*time),.08,(.61+.34*joy)*sin(12*time))
   tongue.visible=trapped<.25
   tongue.position.y=-.103+.009*sin(12*time)
   ears.forEach((e,i)=>e.rotation.z=(i?1:-1)*(.11*walk*(1+sin(angle))+.045*cos(7*time)))
   for(let i=0;i<legs.length;i++){
     const leg=legs[i]
     leg.scale.y=1;leg.rotation.set((i===1||i===2?1:-1)*stride+(i%2?trapped*(1.51+.28*sin(time*10+i)):0),0,0)
   }
 }
 dog.userData.pose();return {dog,legs,torso,tail,head}
 }
 const {dog,legs,torso}=makeDog(),{dog:companion,legs:petPaws,torso:petBody,tail:petTail,head:petHead}=makeDog()
 const project=(p,f,r=0,a=p.yaw??turn)=>({x:p.x+f*sin(a)+r*cos(a),z:p.z-f*cos(a)+r*sin(a)})
 const map=(p,a=turn)=>({...p,yaw:a})
 const islandStops={abuela:[],perro:[],pelota:[]}
 for(let i=0;i<16;i++){
   const z=-200*i
   islandStops.abuela.push(map({x:-11.28,z:z-70.9,number:i%4}))
   islandStops.perro.push(map({x:i%2?-11.37:11.15,z:z-(i%2?135.6:41.5)}))
   islandStops.pelota.push(map({x:13.49,number:i%4,z:z-(i?151.3:59.3),ball:{x:16.64,z:z-(i?128.35:34.35)}}))
 }
 // Candidates sit on existing sidewalks, approximately one per 1–2 blocks.
 // A crossing additionally needs a parallel, opposite sidewalk, enough road
 // between them, and a clean path for both people and the camera.
 function cityStops(C){
   const cells=new Map(),places={abuela:[],perro:[],pelota:[]},used=[]
   const fixed=[...C.pads,...C.stalls,...C.landmarks,...C.garages,...(C.origCars||C.cars)]
   const free=(p,r=1.01)=>{const q=C.resolve(p.x,p.z,r);return abs(p.x-q.x)+abs(p.z-q.z)<.08}
   const clear=(p,ds=6.2)=>fixed.every(q=>abs(q.x-p.x)>ds||abs(q.z-p.z)>ds)
   for(let v of C.doors){
     if(v.shop||v.special||v.t!==-1||!v.wall)continue
     const i=Math.floor(v.x/146),j=Math.floor(v.z/146),key=i*1000+j
     if(!cells.has(key))cells.set(key,{i,j,points:[]})
     const p=map(project(v,4.4,0,turn-v.a),turn-v.a)
     p.score=(p.x-146*(i+.5))**2+(p.z-146*(j+.5))**2
     cells.get(key).points.push(p)
   }
   function across(p){
     const a=p.yaw+turn
     for(let q of C.nearDoors(p.x,p.z,31)){
       if(q.special||q.shop||!q.wall||cos(p.yaw-(turn-q.a))>-.96)continue
       const dx=q.x-p.x,dz=q.z-p.z,len=dx*sin(a)-dz*cos(a),off=dx*cos(a)+dz*sin(a)
       if(len<9.6||len>20||abs(off)>6.8)continue
       let ok=true
       for(let i=0;i<=Math.ceil(len);i++){
         const v=project(p,min(i,len),.39,a)
         if(!free(v,1.04)||!clear(v,4.1)){ok=false;break}
       }
       if(ok)return {...p,yaw:a,len}
     }
   }
   function ballSpot(p){
     for(let dir of [1,-1]){
       const q=project(p,dir*20.65)
       let ok=clear(q)&&C.nearDoors(q.x,q.z,11).some(v=>!v.special&&cos(p.yaw-(turn-v.a))>.98)
       if(!ok)continue
       for(let i=3;i<22;i+=2.4)if(!free(project(p,i*dir),1.12)){ok=false;break}
       if(ok)return {...p,ball:q}
     }
   }
   for(let {i,j,points} of cells.values()){
     points.sort((a,b)=>a.score-b.score)
     const kind=['perro','pelota','abuela'][((i+2*j)%3+3)%3]
     for(let p of points){
       if(used.some(q=>abs(p.x-q.x)<83&&abs(p.z-q.z)<83)||!free(p,1.13)||!clear(p))continue
       if(!free(project(p,-2.08))||!free(project(p,1.42)))continue
       const site=kind==='abuela'?across(p):kind==='pelota'?ballSpot(p):p
       if(!site)continue
       site.number=places[kind].length%4;places[kind].push(site);used.push(site);break
     }
   }
   return places
 }
 let activeArea=null,citySet,cityArea=null,stage=scene,walker=G.islandWalker,urban=false
 let granny,drain,child,lost,rescued,crossed,womanAt
 const recent=new Map(),selected={}
 let navigation=null,task=null,said={},lastPlayer=null
 function recently(p){return p&&recent.get(p)>estado().w.t}
 function chooseSpot(id,all,player,d,autoOn){
   if(task?.id===id)return task.site
   if(id==='pelota'&&d.ballQuest&&d.ballOrigin?.map===(urban?'C':'R')){
     const origin=d.ballOrigin
     const found=all.find(p=>abs(p.x-origin.x)+abs(p.z-origin.z)<.05)
     if(found)return found
   }
   if(autoOn&&navigation?.id===id&&navigation.area===activeArea)return navigation.site
   let best=Infinity,selected
   for(let p of all){
     const l=dist(player,p)
     if(l<best){best=l;selected=p}
   }
   return selected
 }
 function locate(force=false){
   const {area,d,autoOn}=estado()
   if(!outside()||(!island()&&!area?.districts))return false
   const player=point()
   if(!force&&!task&&area===activeArea&&lastPlayer&&dist(player,lastPlayer)<.85&&lastPlayer.autoOn===autoOn)return true
   lastPlayer={...player,autoOn}
   urban=!island();stage=urban?area.scene:scene;walker=urban?avatar:G.islandWalker
   if(area!==activeArea){navigation=null;activeArea=area}
   if(urban&&area!==cityArea){citySet=cityStops(area);cityArea=area}
   const set=urban?citySet:islandStops
   if(!autoOn)navigation=null
   for(let id of ['abuela','perro','pelota']){
     const p=chooseSpot(id,set[id],player,d,autoOn)
     if(selected[id]!==p){delete said[id];selected[id]=p}
   }
   granny=selected.abuela;drain=selected.perro;child=selected.pelota
   lost=child?.ball;rescued=project(drain,.61,.13)
   if(granny){
     crossed=project(granny,granny.len||22.54)
     if(task?.id!=='abuela')womanAt=recently(granny)?granny.after||crossed:granny
   }
   return true
 }
 function put(o,p,y=0,yaw=0){
   const h=urban?(o===woman&&task?.id==='abuela'&&task.walk>.6&&task.walk<task.duration-.6 ? .008 : .085):0
   local(stage,o,p,y+h,yaw)
 }
 const stripes=group()
 for(let i=0;i<14;i++)block(stripes,0,0,-(i+.5)/14,2.65,.008,.033,0xe7decd)
 bake(stripes)
 // Toto lleva el salvavidas plegado sobre el lomo. En el agua se despliega
 // a nivel de la superficie, independientemente de la profundidad del jugador.
 const aro=group(companion),arcos=[new T.TorusGeometry(.29,.075,10,9,PI/3),new T.TorusGeometry(.29,.076,10,5,PI/6)]
 for(let i=0;i<8;i++){
   const piece=block(aro,0,0,0,1,1,1,i%2?0xfff6dc:0xff5519,false,arcos[i%2])
   piece.rotation.set(-PI/2,0,Math.floor(i/2)*PI/2+(i%2?PI/3:0))
 }
 // Grab tabs at either side of the ring.
 for(let k of [-1,1])pebble(aro,0x11637b,k*.346,0,-.045,.055,.025,.084)
 bake(aro);arcos.forEach(g=>g.dispose())
 const poseToto=companion.userData.pose
 companion.userData.pose=p=>{
   poseToto(p)
   aro.position.set(0,.494,.035)
   aro.rotation.set(-.04,0,0);aro.scale.set(.42,.51,.46)
 }
 companion.userData.swim9=(time,speed=0)=>{
   const t=time*7
   companion.children[0].visible=false
   petBody.position.y=.394+.011*sin(t)
   petBody.rotation.x=.071
   aro.position.set(0,.352,.005);aro.rotation.set(.065*cos(t),0,.051*sin(t))
   aro.scale.set(.97,1,1.24)
   for(const [i,o] of petPaws.entries()){
     const a=t+(i===1||i===2?PI:0)
     o.rotation.x=(i%2?.29:-.64)+(.39+.058*speed)*sin(a)
     o.scale.y=.85+.14*cos(a)
   }
 }
 // A small, fixed pool keeps the street clear over long sessions. Hidden
 // companions (e.g. in a car) can have only one pending stop, never a burst.
 const poopModel=group(),poo=[]
 shade(poopModel,.32)
 pebble(poopModel,0x573128,0,.053,0,.157,.066,.128)
 pebble(poopModel,0x764230,-.014,.11,0,.108,.053,.097)
 pebble(poopModel,0x955030,.012,.158,0,.07,.042,.058)
 pebble(poopModel,0x955030,0,.19,0,.028,.054,.03).rotation.z=.54
 bake(poopModel)
 let elapsed9=0,spot9=null,index9=0
 function clean9(){
   elapsed9=index9=0;spot9=null
   for(const o of poo)o.removeFromParent()
 }
 function pause9(){
   if(spot9?.placed)elapsed9=max(0,elapsed9-20)
   spot9=null;elapsed9=min(elapsed9,19.01)
 }
 function tick9(dt,hidden){
   if(!done('perro'))return
   elapsed9+=dt
   if(hidden)pause9()
   for(const o of poo)if(o.parent){
     const a=o.userData.age+=dt
     if(a>132)o.removeFromParent()
     else o.scale.setScalar((.38+.62*ease(a/.22))*ease((132-a)/6))
   }
 }
 function follow9(stage,q,water){
   const {w}=estado()
   if(water||w.helping||w.inside||w.boarding||w.car||w.bus||w.kissTime){
     pause9();return q
   }
   if(spot9&&(stage!==spot9.stage||dist(point(),spot9)>12))pause9()
   if(!spot9&&elapsed9>=19.01)spot9={...q,stage,start:max(19.01,elapsed9-.16),placed:false}
   if(!spot9)return q
   const age=elapsed9-spot9.start
   if(!spot9.placed&&age>=.989){
     spot9.placed=true
     const i=index9++%8,obj=poo[i]??=poopModel.clone()
     local(stage,obj,project(spot9,-.338),spot9.y+.004,spot9.yaw)
     obj.userData.age=0;obj.scale.setScalar(.38)
   }
   if(age>=1.41){
     elapsed9=max(0,elapsed9-20);spot9=null
     return q
   }
   return {...spot9,speed:0}
 }
 function crouch9(q){
   if(!q.stage)return
   const age=elapsed9-q.start,s=ease(age/.37)*ease((1.41-age)/.36)
   petBody.position.y-=.072*s
   petBody.rotation.x+=.336*s;petTail.rotation.x+=.83*s
   aro.position.y-=.092*s;aro.rotation.x+=.336*s
   petHead.rotation.y+=.86*s
   for(const [i,o] of petPaws.entries()){
     o.scale.y-=s*(i%2?.064:.42)
     o.rotation.x+=s*(i%2?-.21:.48)
   }
 }
 const all=[woman,boy,dog,companion,hole,ball,ballShade,stripes,...names]
 function reset(){
   const {w}=estado()
   for(let o of all)o.visible=false
   clean9();task=null;said={};recent.clear();lastPlayer=navigation=activeArea=null
   if(w){w.helping=null;delete w.crossing;delete w.traffic.crossing}
 }
 function sayOnce(key,who,what){
   const {w}=estado()
   if(said[key]||w.wanted)return
   say(who,what);said[key]=true
 }
 function route(id,to,islandBack,mainland){
   if(!locate(true))return null
   const {d,w,autoOn}=estado(),site=selected[id]
   if(id==='pelota'&&d.ballQuest&&d.ballOrigin&&d.ballOrigin.map!==(urban?'C':'R'))return urban?islandBack():mainland()
   if(!site)return urban?islandBack():mainland()
   if(autoOn){
     navigation={id,site,area:activeArea}
     recent.delete(site)
   }
   if(id==='abuela'){
     if(w.car)return to(project(granny,0,10),'Estacioná antes de la cebra')
     return to(granny,'E · Ayudala a cruzar','',1.23)
   }
   if(id==='perro')return to(drain,'E · Sacalo de la alcantarilla','',1.33)
   if(d.ballQuest==='buscar')return to(lost,'E · Recogé la pelota','',.94)
   return to(child,d.ballQuest==='llevar'?'E · Devolvé la pelota':'E · Hablá con '+kidName(),'',1.23)
 }
 function begin(id,dest,yaw){
   const {w}=estado()
   task={id,site:selected[id],from:point(),elapsed:0,dest,yaw,face:w.yaw}
   w.helping=id;w.locked=.24
 }
 function startCross(){
   const {w,area}=estado()
   let base=-granny.z-.4,s=base
   if(!urban){
     const blocked=z=>w.traffic.some(v=>!v.cruise&&abs(v.x)<9&&abs(G.nearS(v.s-z))<4.5)
       ||service()?.vehicles().some(v=>abs(v.x)<10&&v.stand&&abs(G.nearS(v.s-z))<.5*v.length+1.3)
     if(blocked(base))s+=19
     if(blocked(s)){toast('Despejá una de las dos cebras para poder cruzar.');return}
   }else if(area.cars.some(v=>inCross(v,2.9))){
     toast('Hay un auto sobre la cebra. Movelo para poder cruzar.');return
   }
   begin('abuela',project(granny,0,.81),granny.yaw)
   task.base=base
   if(!urban)task.line=w.crossing=w.traffic.crossing=s
   task.approach=(s-base)/2.4
   task.walk=0;task.duration=(granny.len||22.54)/2.385
   womanAt={...granny}
   say(ladyName(),'¿Me ayudás, mijito?')
 }
 function help(){
   const {d,w}=estado()
   if(w.helping||w.car||w.taxi||!locate())return
   if(granny&&!recently(granny))offer(granny,2.55,'Ayudar a cruzar',startCross,8)
   if(!recently(drain))offer(drain,2.45,done('perro')?'Rescatar al perro':'Rescatar a Toto',()=>{
     begin('perro',project(drain,-.73),drain.yaw)
     say('Vos','Dame la patita… ¡ya te saco!')
   },8)
   const origin={x:child.x,z:child.z,map:urban?'C':'R'}
   if(!recently(child)&&(!d.ballQuest||!d.ballOrigin||d.ballOrigin.map===origin.map)){
     if(d.ballQuest!=='llevar')offer(lost,2.36,'Recoger pelota',()=>{
       d.ballQuest='llevar';d.ballOrigin=origin;save();effect('pickup')
       toast('Pelota encontrada · Llevásela a '+kidName())
     },8)
     offer(child,2.52,d.ballQuest==='llevar'?'Devolver pelota':'Hablar con '+kidName(),()=>{
       if(d.ballQuest==='llevar')begin('pelota',project(child,-1.73),child.yaw)
       else{
         d.ballQuest='buscar';d.ballOrigin=origin;save()
         say(kidName(),urban?'¿Me ayudás? Perdí mi pelota en esta cuadra.':'¿Me ayudás a buscar mi pelota? Se fue hacia el mar.')
       }
     },8)
   }
 }
 function finish(completed){
   const {w,d}=estado(),id=task.id,site=task.site
   if(id==='abuela'){
     delete w.traffic.crossing;delete w.crossing
     if(completed)granny.after={...womanAt}
     womanAt=completed?granny.after:granny
   }
   w.helping=null;w.locked=0;w.player.speed=0;task=null;lastPlayer=navigation=null
   if(!completed)return
   recent.set(site,w.t+25)
   if(id==='pelota'){delete d.ballQuest;delete d.ballOrigin;say(kidName(),'¡Era esa! ¡Muchas gracias!')}
   if(id==='perro')toast(done('perro')?'¡Otro perrito a salvo!':'¡Toto está a salvo! Ahora va contigo.',3.2)
   if(id==='abuela')say(ladyName(),'Muchas gracias, m’hijo. ¡Que tengas un lindo día!')
   award(id);save()
 }
 function inCross(v,r){
   const x=v.x-granny.x,z=v.z-granny.z,f=x*sin(granny.yaw)-z*cos(granny.yaw),lat=x*cos(granny.yaw)+z*sin(granny.yaw)
   return f>=-1.2&&f<=granny.len+1.2&&abs(lat-.4)<r
 }
 function holdCity(dt){
   let free=true
   for(let v of service()?.vehicles()||[]){
     const along=cos(v.yaw-granny.yaw),side=sin(v.yaw-granny.yaw)
     const dist=(v.x-granny.x)*cos(granny.yaw)+(v.z-granny.z)*sin(granny.yaw)-.4
     const nose=abs(side)*v.length*.5+abs(along)*(v.width||2)*.5
     if(inCross(v,nose+1)){free=false;continue}
     if(abs(side)<.27||dist*side>=0||abs(dist)>38)continue
     const crossPos={x:v.x-sin(v.yaw)*dist/side,z:v.z+cos(v.yaw)*dist/side}
     if(!inCross(crossPos,1))continue
     const room=max(0,abs(dist)-nose-2.27)
     if(room<8+v.speed*v.speed/15){
       v.speed=min(v.speed,Math.sqrt(13*room),room/max(.01,dt))
       if(room<.45)v.wait=max(v.wait||0,.36)
     }
   }
   return free
 }
 function holdCrossing(w,s,dt){
   // Cars already on the zebra clear it. Hold approaching cars far
   // enough back for both pedestrians, even on a long frame.
   let free=true
   for(let v of w.traffic){
     if(abs(v.x)>10)continue
     const ahead=G.nearS(s-v.s)*Math.sign(v.cruise)
     if(v.cruise&&ahead>4.15&&ahead<23){
       v.stop=max(v.stop,.31)
       if(abs(v.vel)>0)v.vel=Math.sign(v.vel)*min(abs(v.vel),max(0,ahead-5.15)/max(dt,.016))
     }
     if(abs(G.nearS(s-v.s))<3.63)free=false
   }
   for(let v of service()?.vehicles()||[]){
     if(abs(v.x)<10&&abs(G.nearS(s-v.s))<v.length*.5+1.06)free=false
   }
   return free
 }
 function step(dt){
   const {w,d,trip,autoOn}=estado()
   if(!w||w.race)return
   const foot=(island()||estado().area?.districts)&&outside()&&!w.car&&!trip&&!w.flying&&!w.boarding
   if(!task){
     if(!foot||autoOn||w.kissTime||w.wanted||w.arrest||!locate())return
     if(granny&&!recently(granny)&&dist(granny,point())<5.8)sayOnce('abuela',ladyName(),'¿Me ayudás, mijito?')
     if(!recently(child)&&!d.ballQuest&&dist(child,point())<4.8)sayOnce('pelota',kidName(),'¡No encuentro mi pelota!')
     if(!recently(drain)&&!said.perro&&dist(drain,point())<6.3){
       toast('¡El perrito no puede salir! Acercate a la alcantarilla.',2.8);said.perro=true
     }
     return
   }
   if(!foot||w.ended||w.arrest){finish(false);return}
   w.locked=.24
   const a=task,t=a.elapsed+=dt,alpha=ease(t/.65)
   const at={x:mix(a.from.x,a.dest.x,alpha),z:a.from.z+(urban?a.dest.z-a.from.z:G.nearS(a.dest.z-a.from.z))*alpha}
   let yaw=a.face+G.nearS(a.yaw-a.face,PI*2)*alpha
   let walking=t<.65
   if(a.id==='abuela'){
     const free=urban?holdCity(dt):holdCrossing(w,a.line,dt),u=t-.65
     if(u>=0&&u<a.approach){
       const advance=max(0,u-(a.waited||0))
       walking=true;at.z=a.dest.z-advance*2.4;yaw=0
       womanAt.z=granny.z-advance*2.4
     }else if(u>=a.approach){
       if(!free&&a.walk===0&&u>1.4&&!urban&&a.line===a.base){
         a.line=w.crossing=w.traffic.crossing=a.base+19
         a.approach=u+19/2.4;a.waited=u
         say(ladyName(),'Vamos por la otra cebra.');return
       }else if(free||a.walk>0)a.walk+=dt
       else if(u-a.approach>7){
         toast('Hay un vehículo en la cebra. Esperá a que se despeje.',2.8)
         finish(false);return
       }
       const k=clamp(a.walk/a.duration)
       walking=k>0&&k<1
       const offset=urban?0:a.base-a.line
       womanAt=project(granny,k*(granny.len||22.54)-.1*sin(PI*k),offset)
       Object.assign(at,project(granny,k*(granny.len||22.54),offset+.81))
       if(k===1)yaw=granny.yaw-turn*ease((a.walk-a.duration)/.57)
     }
   }
   moveTo(at,yaw)
   w.view=yaw;w.player.speed=walking?2.25:0
   if(walking)w.player.phase+=dt*7.3
   if(a.id==='abuela'&&a.walk>a.duration+.83||a.id==='perro'&&t>=3.86||a.id==='pelota'&&t>=2.54)finish(true)
 }
 function walkGranny(w){
   if(!granny)return
   const here=womanAt,cross=task?.id==='abuela',t=w.t
   const close=dist(here,point())<4
   if(dist(here,point())>100)return
   const moving=cross&&(task.elapsed>.65&&task.elapsed<task.approach+.65||task.walk>0&&task.walk<task.duration)
   const yaw=cross?(task.elapsed<task.approach+.65&&task.approach?0:granny.yaw+turn*ease((task.walk-task.duration)/.58)):close?atan2(w.x-here.x,G.nearS(here.z+w.s)):(recently(granny)?granny.yaw-PI:granny.yaw)
   if(urban){
     put(stripes,project(granny,1.23,.4),-.054,granny.yaw);stripes.scale.z=granny.len-2.46
   }
   put(woman,here,0,yaw);woman.userData.pose({time:t,speed:moving?1.8:0,phase:w.player.phase})
   const wave=moving?sin(w.player.phase):0
   elder[1].rotation.x-=.19;elder[3].rotation.x+=.09
   elder[8].rotation.set(.29+.25*wave,0,-.18);elder[9].rotation.set(.52,0,.02)
   if(cross){
     elder[14].rotation.set(.1,0,.35)
     elder[15].rotation.set(.6,0,.11)
     const b=bones(walker)
     b[8].rotation.set(.03,0,-.36)
     b[9].rotation.set(.52,0,-.12)
   }
   const hand=woman.worldToLocal(elder[10].localToWorld(V(0,-.064,-.014)))
   cane.position.copy(hand)
   const v=V(-.046,-hand.y+.055*max(0,wave),-.036-.09*wave)
   cane.scale.y=v.length();cane.quaternion.setFromUnitVectors(V(0,-1,0),v.normalize())
   if(!recently(granny))showName(0,here,2.06)
 }
 function pet(w){
   const saving=task?.id==='perro',t=saving?task.elapsed:0
   if(dist(drain,point())>90)return
   put(hole,drain,0,drain.yaw-turn)
   lid.rotation.y=recently(drain)?-PI:-.91
   if(recently(drain))return
   const bend=ease((t-.65)/.67)*(1-ease((t-1.54)/1.01)),up=ease((t-1.48)/1.06)
   const getOut=ease((t-2.13)/.96),release=ease((t-2.38)/.56)
   const h=-.337*(1-up)+.034*sin(w.t*10)*(1-up)+.34*sin(PI*ease((t-1.61)/1.39))
   const p={x:mix(drain.x,rescued.x,getOut),z:mix(drain.z,rescued.z,getOut)}
   put(dog,p,h,drain.yaw-PI)
   dog.userData.pose({time:w.t,trapped:1-up,joy:ease((t-2.89)/.25)})
   if(saving){
     const b=bones(walker)
     b[0].position.y-=.389*bend
     b[1].rotation.x-=.89*bend;b[3].rotation.x-=.062*bend
     for(let i of [5,11]){
       b[i].rotation.x+=.96*bend;b[i+1].rotation.x-=1.92*bend;b[i+2].rotation.x+=.96*bend
     }
     const grasp=ease((t-.70)/.59)*(1-release)
     for(let j of [8,14]){
       b[j].rotation.set(mix(b[j].rotation.x,1.28-.28*up,grasp),0,(j<10?-1:1)*.049)
       b[j+1].rotation.set(.25+.13*up*grasp,0,(j<10?1:-1)*.41*grasp)
     }
     // Use the live palms of the player's skinned rig as targets for
     // the two front paws, including during the change from crouch to lift.
     const hold=ease((t-1.03)/.31)*(1-release)
     const wrist=b[16].localToWorld(V(0,-.048,-.02)),shoulder=legs[1].localToWorld(V())
     dog.position.y+=hold*(wrist.y-shoulder.y-.322)
     for(let [legIndex,hand] of [[1,16],[3,10]]){
       const leg=legs[legIndex],end=b[hand].localToWorld(V(0,-.048,-.02))
       const dir=torso.worldToLocal(end).sub(leg.position)
       const grip=new T.Quaternion().setFromUnitVectors(V(0,-1,0),dir.clone().normalize())
       leg.quaternion.slerp(grip,hold)
       leg.scale.y=mix(1,min(1.55,max(.66,dir.length()/.293)),hold)
     }
   }
   showName(1,drain,.96)
 }
 function soccer(w,d){
   const handover=task?.id==='pelota',t=handover?task.elapsed:0
   const carried=d.ballQuest==='llevar',received=recently(child)&&!carried
   const nearBoy=dist(child,point())<94
   if(nearBoy){
     const yaw=handover?child.yaw-PI:dist(child,point())<5?atan2(w.x-child.x,G.nearS(child.z+w.s)):child.yaw-PI
     put(boy,child,0,yaw)
     boy.userData.pose({time:w.t})
     kid[4].rotation.x+=(received?.09:.22)*sin(w.t*2.1)
     kid[4].rotation.y+=received?.02:.46*sin(w.t*1.64)
     const reach=received?1:ease((t-1.03)/.41)
     for(let j of [8,14]){
       kid[j].rotation.x+=.53*reach;kid[j+1].rotation.x+=1.05*reach;kid[j+1].rotation.z+=(j===8?1:-1)*.30*reach
     }
     if(!received)showName(2,child,1.69)
   }
   if(received&&!nearBoy)return
   if(!carried&&!received){
     if(dist(lost,point())>64)return
     put(ball,lost,.15);put(ballShade,lost,.012);ball.rotation.z=.61
     showName(3,lost,.88);return
   }
   if(carried&&(w.car||w.taxi||w.flying||w.helping&&!handover))return
   put(ball,child,.81)
   const fraction=received?1:ease((t-.95)/.79),to=boy.localToWorld(V(0,1.07,-.372))
   if(fraction<1){
     const b=bones(walker)
     b[14].rotation.set(.49+(.84*sin(PI*fraction)),0,.18)
     b[15].rotation.set(1.04-.77*sin(PI*fraction),0,-.07)
     ball.position.copy(b[16].localToWorld(V(.02,.085,-.109))).lerp(to,fraction)
     ball.position.y+=.45*sin(PI*fraction)
     ball.rotation.x=fraction*7.2
   }else ball.position.copy(to)
 }
 // Camera operates in the curved road frame, independently of the current
 // look direction. Use extra distance for portrait displays.
 function camera(w){
   const a=task,cam=G.camera
   if(!a)return
   const factor=ease(a.elapsed/.46)*(1-ease((a.id==='abuela'?a.walk-a.duration-.21:a.id==='perro'?a.elapsed-3.21:a.elapsed-2.04)/.5))
   const isPet=a.id==='perro',street=a.id==='abuela',target=street?womanAt:isPet?drain:child
   const p=urban?target:G.road(-target.z,target.x),c=urban?point():G.road(w.s,w.x),extra=cam.aspect<1?1.41:1
   const center=V((p.x+c.x)/2,street?1.07:isPet?.99:1.04,(p.z+c.z)/2)
   const offset=street?V(2.9-1.25*clamp(a.walk/a.duration),1.51,3.25):isPet?V(.76-.5*a.elapsed,.53+.31*cos(1.8*a.elapsed),2.92):V(.23,1.15,3.27)
   offset.x*=extra;offset.z*=extra
   offset.applyAxisAngle(V(0,1,0),turn-a.yaw-(urban?0:G.angle(w.s)))
   if(urban){
     const {area}=estado()
     const q=area.resolve(center.x+offset.x,center.z+offset.z,.25)
     offset.x=q.x-center.x;offset.z=q.z-center.z
   }
   const estimate=cam.position.clone(),rotation=cam.quaternion.clone()
   cam.position.copy(center).add(offset)
   cam.lookAt(center)
   cam.position.lerp(estimate,1-factor);cam.quaternion.slerp(rotation,1-factor)
   cam.fov=mix(cam.fov,44+(cam.aspect<1?19:0),factor);cam.updateProjectionMatrix();cam.updateMatrixWorld()
 }
 function draw(){
   for(let a of all)a.visible=false
   const {w,d}=estado()
   if(w.race||!locate())return
   walkGranny(w);pet(w);soccer(w,d);camera(w)
 }
 return {dog:companion,reset,step,draw,offer:help,route,tick9,follow9,crouch9}
}
