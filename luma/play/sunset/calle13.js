// Interacciones de calle. Las coordenadas de la rambla se resuelven por arco.
function crearCalle13(S){
 const {T,G,actor,actorPose,local,point,dist,dz,state,effect,crime,award,say,toast,stop,service,ride}=S
 const {min,max,hypot,sin,cos,atan2,PI}=Math
 const caidas=new Map(),perseguidores=[],cascara=[],coches=new Map()
 let golpes=0,resta=0,espera=0,ultimo=-10,pendiente=false
 const clamp=x=>max(0,min(1,x)),smooth=t=>t*t*(3-2*t)
 const molde=(()=>{
  const root=new T.Group(),tip=new T.SphereGeometry(1,8,5)
  function mat(color){return new T.MeshStandardMaterial({color,side:T.DoubleSide,roughness:.6})}
  const cara=mat(0xffe965),reves=mat(0xf8a916),punta=mat(0x653310)
  function bola(x,y,z,r,c){const m=new T.Mesh(tip,c);m.position.set(x,y,z);m.scale.set(r,r*.74,r);root.add(m)}
  for(let i=0;i<4;i++){
   const a=i*PI*.5+.22,g=new T.Group();root.add(g);g.rotation.y=a
   for(let side of [1,-1]){
    const v=[],idx=[]
    for(let j=0;j<=12;j++){
     const u=j/12,ancho=.014+.057*sin(PI*u)**.56
     for(let k=-1;k<=1;k++){
      const x=k*ancho+.05*sin(PI*u),y=.055+.182*(1-u)**4+.091*u**5+.022*k*k+.016*side
      v.push(x,y,(.325+i*.017)*u)
     }
     if(j<12)for(let k=0;k<2;k++){let n=j*3+k;idx.push(n,n+1,n+3,n+1,n+4,n+3)}
    }
    const geom=new T.BufferGeometry()
    geom.setAttribute('position',new T.Float32BufferAttribute(v,3));geom.setIndex(idx);geom.computeVertexNormals()
    const m=new T.Mesh(geom,side>0?cara:reves);m.castShadow=true;g.add(m)
   }
   bola(sin(a)*(.325+i*.017),.145,cos(a)*(.325+i*.017),.028,punta)
  }
  const stem=new T.Mesh(new T.CylinderGeometry(.028,.057,.176,8),reves)
  stem.position.set(.014,.255,0);stem.rotation.z=-.21;root.add(stem)
  bola(.033,.349,0,.034,punta)
  const shadow=new T.Mesh(G.shadowPad,G.shadowPerson)
  shadow.rotation.x=-PI/2;shadow.scale.setScalar(.67);shadow.position.y=.016;root.add(shadow)
  return root
 })()
 function libre(x,z,r,zone,area){
  if(zone!=='R')return area.resolve(x,z,r)
  let p={x,z}
  G.scenery?.(x,-z,r,(nx,ns,deep)=>{p.x+=nx*deep;p.z-=ns*deep})
  return p
 }
 function banana(){
  const {w,zone,area,out}=state()
  if(!out||!['R','C','P'].includes(zone)||w.knock13||w.arrest||w.jumpH>.05)return false
  const p=point(),yaw=w.car?w.yaw+PI:w.view
  const range=w.car?3.1:1.85
  const dest=libre(p.x+range*sin(yaw),p.z-range*cos(yaw),.25,zone,area)
  if(dist(p,dest)<.54){toast('Dejá espacio para tirar la banana');return false}
  if(cascara.length>=16)cascara.shift().obj.removeFromParent()
  cascara.push({p,zone,dest,age:0,obj:molde.clone(),yaw})
  toast('Banana en el piso',1.2);return true
 }
 function isBanana(x,z){
  if(!cascara.length)return false
  const {zone,out}=state()
  if(!out)return false
  const index=cascara.findIndex(c=>c.zone===zone&&c.age>.39&&dist(c.dest,{x,z})<.73)
  if(index<0)return false
  cascara.splice(index,1)[0].obj.removeFromParent()
  effect('swoop');effect('land');toast('¡Patinó con la banana!',1.4)
  return true
 }
 function perseguir({x,z,artista=false,puesto=null}){
  const {zone}=state()
  const anterior=perseguidores.find(o=>o.active&&(artista&&o.artista||puesto&&o.puesto===puesto))
  if(anterior){anterior.age=0;return anterior}
  const n={active:true,artista,puesto,zone,x,z,age:0,cool:1.1,punch:0,hurt:0,down:0,slip:0,phase:0,speed:0,yaw:0,hits:0}
  if(!artista)n.obj=puesto?.vendedor||actor('clerk',2)
  if(n.obj)n.home={parent:n.obj.parent,pos:n.obj.position.clone(),rot:n.obj.rotation.clone()}
  perseguidores.push(n)
  return n
 }
 function terminar(n){
  n.active=false;n.obj?.removeFromParent()
  if(n.home?.parent){
   n.home.parent.add(n.obj);n.obj.position.copy(n.home.pos);n.obj.rotation.copy(n.home.rot)
   n.obj.userData.pose({});n.obj.visible=true
  }
 }
 function robarFruta(puesto){
  if(!puesto)return false
  if(perseguidores.some(a=>a.puesto===puesto)){toast('El feriante te está persiguiendo');return false}
  const {zone,area}=state(),a=zone==='R'?PI/2:(puesto.yaw||0)+PI/2
  const q=libre(puesto.x-sin(a)*1.04,puesto.z+cos(a)*1.04,.27,zone,area)
  perseguir({...q,puesto})
  return true
 }
 function golpear(){
  const {w,zone}=state()
  const n=perseguidores.find(n=>n.zone===zone&&!n.down&&dist(point(),n)<2.12)
  if(!n)return false
  if(w.player.cool>0||w.player.punch>.12)return true
  w.player.swing=.39;w.player.punch=1;w.player.cool=.43
  w.yaw=w.player.yaw=atan2(n.x-w.x,-dz(point(),n))
  n.cool=1.35;n.hurt=1;n.punch=0;w.shake=.13
  if(++n.hits>=2)n.derrotado=1.7
  effect('hit');crime(24);award('punch');say(n.artista?'Rolo':'Vendedor','¡Ey! ¿Qué te pasa?')
  return true
 }
 function tumbar(){
  const {w,out,trip,flight}=state()
  if(!out||w.knock13||w.car||w.cycleKind||w.boarding||trip||flight||w.helping||w.jumpH>.05||w.arrest||w.ended||w.kissTime||!w.health||espera>0||w.t-ultimo<.24)return
  ultimo=w.t
  // Una caída por cada tres golpes recibidos. Evita encadenar derribos.
  if(++golpes%3!==2)return
  stop();resta=1;espera=2.5;w.knock13=1
  w.player.swing=w.player.punch=w.player.speed=0;w.shake=.23
  w.locked=max(w.locked||0,1);effect('land')
 }
 function tick(dt){
  const {w,zone,area,out,trip,flight}=state(),p=point()
  espera=max(0,espera-dt)
  for(let i=cascara.length-1;i>=0;i--){
   const c=cascara[i];c.age+=dt
   if(c.age>80){c.obj.removeFromParent();cascara.splice(i,1)}
  }
  if(cascara.length&&out){
   for(const n of zone==='R'?w.npcs:area.npcs||[]){
    if(!cascara.length)break
    if(n.down||n.rest||n.recruited||n.beach||n.waitingHelp||n.kind==='woman'&&w.kissTime||caidas.has(n))continue
    const z=zone==='R'?-n.s:n.z
    if(isBanana(n.x,z)){caidas.set(n,.001);n.hurt=.95;n.speed=0}
   }
  }
  for(const [n,t] of caidas){
   n.down=smooth(clamp(min(t/.23,(1.63-t)/.54)));n.speed=0
   if(t>=1.63){n.down=0;caidas.delete(n)}
   else caidas.set(n,t+dt)
  }
  for(let i=perseguidores.length-1;i>=0;i--){
   const n=perseguidores[i],l=dist(p,n)
   if(!out||zone!==n.zone||l>44||(n.age+=dt)>30||w.arrest||trip||flight||w.bus||w.ended){
    terminar(n);perseguidores.splice(i,1);continue
   }
   n.punch=max(0,n.punch-2.6*dt);n.cool-=dt;n.hurt=max(0,n.hurt-2.7*dt);n.speed=0
   if(n.derrotado){
    n.down=min(1,n.down+dt*3.8);n.derrotado-=dt
    if(n.derrotado<=0){terminar(n);perseguidores.splice(i,1)}
    continue
   }
   if(!n.slip&&isBanana(n.x,n.z))n.slip=1.9
   if(n.slip){n.slip=max(0,n.slip-dt);n.down=smooth(clamp(min((1.9-n.slip)/.25,n.slip/.6)));n.cool=1;continue}
   n.yaw=atan2(p.x-n.x,-dz(n,p))
   const limit=w.car?3.2:1.08
   const v=n.hurt||n.punch?0:min(max(0,l-limit),dt*4.66)
   if(v){
    const q=libre(n.x+v*sin(n.yaw),n.z-v*cos(n.yaw),.32,zone,area)
    n.speed=dist(n,q)/max(dt,.001);n.phase+=v*2.74;n.x=q.x;n.z=q.z
   }
   if(l<1.54&&!w.car&&!w.boarding&&!w.knock13&&!w.entryGrace&&!w.jumpH&&!w.helping&&n.cool<=0){
    n.punch=1;n.cool=1.73;w.fight=3;w.health=max(0,w.health-7);w.player.hurt=1
    w.flash=.3;w.shake=.16;effect('hit')
    if(!w.health)w.ended='down'
   }
  }
 }
 function despues(dt,salud){
  const {w}=state()
  if(w.health<salud&&w.player.hurt>.15)tumbar()
  if(!resta)return
  if(w.ended||w.arrest||w.car||!state().out)resta=0
  else resta=max(0,resta-dt)
  w.knock13=resta
  w.player.down=smooth(clamp(min((1-resta)/.25,resta/.5)))
  w.player.speed=0
 }
 function draw(s){
  const {w,zone,out,area}=state()
  for(const n of perseguidores)if(n.obj){
   if(out&&zone===n.zone)actorPose(s,n.obj,n)
   else n.obj.visible=false
  }
  for(const c of cascara){
   if(!out||c.zone!==zone){c.obj.visible=false;continue}
   const u=clamp(c.age/.39),p={x:c.p.x+(c.dest.x-c.p.x)*u,z:c.p.z+dz(c.p,c.dest)*u}
   local(s,c.obj,p,.019+1.12*(1-u)+2.7*u*(1-u),c.yaw+u*4)
   c.obj.rotation.x=2*PI*u
  }
  if(!resta||!out)return
  const cam=G.camera
  const actorObj=zone==='R'?G.islandWalker:S.avatar
  const ease=smooth(clamp(min((1-resta)/.31,resta/.36)))
  const target=actorObj.position.clone();target.y+=.87-.52*w.player.down
  const axis=new T.Vector3(0,1,0)
  const away=cam.position.clone().sub(target).applyAxisAngle(axis,.43*ease)
  away.y=max(1.4,away.y-.55*ease)
  cam.position.copy(target).addScaledVector(away,1-.21*ease)
  const focus=cam.quaternion.clone();cam.lookAt(target);cam.quaternion.slerp(focus,1-ease)
  cam.rotateZ(.052*ease);cam.fov-=4*ease;cam.updateProjectionMatrix();cam.updateMatrixWorld()
 }
 function vehiculo(v){
  const {w,zone,area}=state()
  if(v.kind!=='car'){
   const ok=S.movilidad.entregar(v.kind)
   if(!ok)toast('Buscá un lugar libre en una vereda de Montevideo o la rambla')
   return ok
  }
  const p=point(),isla=zone==='R',list=isla?w.traffic:area.cars
  if(!list||!['R','C','P'].includes(zone))return false
  const previo=coches.get(v.id)
  const candidates=[]
  if(isla){
   for(const x of [-7.19,7.19,-53.69,-42.39])for(const offset of [0,5.4,-5.4,11,-11,17,-17])candidates.push({x,z:p.z+offset,yaw:x===-7.19||x===-53.69?PI:0})
   candidates.sort((a,b)=>dist(p,a)-dist(p,b))
  }else{
   for(const r of [3.6,5.6,8.3,12,16])for(let i=0;i<16;i++){
    const a=w.view+i*.392699
    const x=p.x+r*sin(a),z=p.z-r*cos(a)
    candidates.push({x,z,yaw:a},{x,z,yaw:a+PI/2})
   }
  }
  const traffic=[...list.filter(c=>c!==previo?.car).map(f=>isla?{x:f.x,z:-f.s}:f),...(service()?.vehicles()||[])]
  const target=candidates.find(c=>{
   if(dist(c,p)<2.75||dist(c,p)>23||traffic.some(t=>dist(c,t)<4.94))return false
   for(let step of [-1.48,0,1.48]){
    const x=c.x+sin(c.yaw)*step,z=c.z-cos(c.yaw)*step
    const b=libre(x,z,1.04,zone,area)
    if(hypot(x-b.x,z-b.z)>.14)return false
   }
   return true
  })
  if(!target){toast('No hay espacio acá. Pedilo cerca de la calle.');return false}
  if(previo){
   for(const cars of [...previo.lists,list]){
    const i=cars.indexOf(previo.car);if(i>=0)cars.splice(i,1)
   }
  }
  const f={...target,s:-target.z,id:7300+['coral','oceano','vuelo'].indexOf(v.id),vel:0,cruise:0,stop:0,dx:0,ds:0,twist:0,color:v.color,own:true,wings:!!v.wings,parked:true,damage:0}
  coches.set(v.id,{car:f,lists:new Set([list])})
  list.push(f);ride(f,true);toast(v.name+' · Al volante')
  return true
 }
 function reset(){
  for(const c of cascara)c.obj.removeFromParent()
  for(const n of perseguidores)terminar(n)
  for(const [n] of caidas)n.down=0
  caidas.clear();cascara.length=perseguidores.length=0;coches.clear()
  resta=espera=golpes=0;ultimo=-10
 }
 return {tick,despues,draw,reset,vehiculo,perseguir,golpear,robarFruta,tumbar,banana,isBanana}
}
