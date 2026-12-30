// Unidades del mundo en metros, segundos activos y radianes.
const Motor13=(()=>{
 'use strict'
 const {sin,cos,atan2,hypot,exp,abs,min,max,PI}=Math
 const clamp=(n,lo,hi)=>max(lo,min(n,hi))
 const top=300/3.6
 const wrap=a=>atan2(sin(a),cos(a))
 const padTime=4.35,boostTime=4.85
 // El WASM de la Rambla limita place() a 63 m/s. Usamos el mismo sistema
 // de arcos y la misma asistencia al volante para el régimen de sobrepresión.
 function transmision(base){
  let v=null,rueda=0,giro=0
  function reset(){v=null;rueda=giro=0;base.reset()}
  function place(x,s,speed,yaw){
   v=speed>63?min(top,speed):null
   rueda=giro=0;base.place(x,s,speed,yaw)
  }
  function step(dt,gas,turn,hand,bend,limit){
   const old=v??base.getV()
   if(limit<=63||old<0||gas<=0&&old<=63){
    v=null;rueda=giro=0;base.step(dt,gas,turn,hand,bend,min(63,limit));return
   }
   const x=base.getX(),s=base.getS(),yaw=base.getYaw()
   // Más par mientras se pisa el acelerador. La resistencia cae al frenar.
   const a=gas*27-.57-.0012*old*old-(hand?34:0)
   v=clamp(old+dt*a,0,top)
   giro+=(turn-giro)*(1-exp(-dt*16))
   const steering=.245*giro/(1+v*v*(.006+.00017*v))
   rueda=clamp(2.74*(steering+bend*cos(yaw)),-.64,.64)
   let y=yaw+dt*v*steering*(hand?1.65:1)
   const error=y-PI*Math.round(y/PI)
   y-=error*clamp((.85-abs(error))*4,0,1)*clamp(1-abs(turn)*4,0,1)*(1-exp(-dt*(hand?2:8)))
   const u=(yaw+y)*.5,d=(old+v)*.5*dt
   base.place(x+d*sin(u),s+d*cos(u)/clamp(1-bend*x,.2,5),v,y)
  }
  return {...base,place,reset,step,getV:()=>v??base.getV(),getSteer:()=>v==null?base.getSteer():rueda}
 }
 // Evita saltarse la plataforma a 300 km/h entre dos fotogramas.
 function toca(pads,origin,p,dz){
  const x=p.x-origin.x,z=dz(origin,p),n=x*x+z*z
  return pads?.some(q=>{
   const a=q.x-origin.x,b=dz(origin,q)
   const u=clamp((a*x+b*z)/(n||1),0,1)
   return (a-u*x)**2+(b-u*z)**2<1.76**2
  })
 }
 function despegar(w,island,area,boost=false){
  const car=!!w.car,cycle=!!w.cycleKind
  const duration=boost?boostTime:padTime
  const speed=car?clamp(abs(w.v)*1.14,boost?43:36,w.turbo13>0?top:63):cycle?25:18
  let yaw=w.yaw
  if(island){
   // Las plataformas costeras apuntan a lo largo de la rambla.
   const dir=cos(yaw)>=0?0:PI
   yaw=dir+clamp(wrap(yaw-dir),-.095,.095)
  }else if(area.nearestRoad){
   const r=area.nearestRoad(w.x,-w.s).e
   const axis=atan2(r.u,-r.v),dir=axis+(cos(yaw-axis)<0?PI:0)
   yaw=dir+clamp(wrap(yaw-dir),-.37,.37)
  }
  w.salto13={duration,remaining:duration,yaw,speed,car:w.car,launch:w.yaw}
  w.mode=w.mode===2?0:w.mode
  w.grabTime=w.steer=0;w.fx=false
  return duration
 }
 function volar({w,dt,u,island,area,moveTo,service,scenery,nearS}){
  const a=w.salto13,car=!!w.car,cycle=!!w.cycleKind
  if(!a)return
  const h=min(dt,a.remaining)
  a.remaining=max(0,a.remaining-h)
  const time=1-a.remaining/a.duration,taper=clamp(a.remaining/.70,0,1)
  const turn=w.airMove?.steer??u.turn
  a.yaw+=turn*h*(car?.72:1.02)*taper
  if(island){
   const facing=cos(a.yaw)>=0?0:PI
   a.yaw=facing+clamp(wrap(a.yaw-facing),-.57,.57)
  }
  const speed=a.speed*(1-.16*time)
  let x=w.x+sin(a.yaw)*speed*h,z=-w.s-cos(a.yaw)*speed*h
  const radius=car?1.62:cycle?.77:.39
  if(island){
   x=clamp(x,-12.3,12.3)
   if(a.remaining<.45&&scenery)scenery(x,-z,radius,(nx,ns,depth)=>{x+=nx*depth;z-=ns*depth})
  }else{
   // Adelantar la corrección en descenso evita aterrizar dentro del padrón.
   if(a.remaining<=1.25&&area.nearestRoad){
    const tx=x+sin(a.yaw)*speed*a.remaining,tz=z-cos(a.yaw)*speed*a.remaining
    const road=area.nearestRoad(tx,tz).p,f=h/(a.remaining+h||1)
    x+=(road.x-tx)*f;z+=(road.z-tz)*f
   }
   if(time<.1||a.remaining<.38){
    const q=area.resolve(x,z,radius)
    x=q.x;z=q.z
   }
  }
  if(a.remaining<.24){
   const D=SunsetDriver,boxes=D.nearby({x,z},island,[island?w.traffic:area.cars,island?w.police:null,service()?.vehicles()],w.car,20)
   if(boxes.length){
    const c=car?2.04:cycle?.76:.74,l=car?4.75:cycle?1.92:.74
    const safe=(x,z)=>boxes.every(b=>D.gap(D.box(x,z,a.yaw,c,l),b)>.12)
    if(!safe(x,z)){
     search:for(let j=1;j<=8;j++)for(let sign of [-1,1]){
      const xx=x+sign*cos(a.yaw)*j*.8,zz=z+sign*sin(a.yaw)*j*.8
      if(!safe(xx,zz))continue
      if(island?abs(xx)>12:hypot(area.resolve(xx,zz,radius).x-xx,area.resolve(xx,zz,radius).z-zz)>.12)continue
      x=xx;z=zz;break search
     }
    }
   }
  }
  const d=hypot(x-w.x,island?nearS(z+w.s):z+w.s)
  w.distance+=d
  const yaw=a.launch+wrap(a.yaw-a.launch)*clamp(time*5,0,1)
  if(!car){w.view+=wrap(yaw-w.view)*(1-exp(-h*4));w.player.speed=0}
  if(car&&!w.airMove)w.pitch=.16*sin(2*PI*time)
  moveTo({x,z},yaw,car?speed:0)
 }
 // Cada impacto guarda su origen antes de cualquier rebote o cambio de vehículo.
 function marcar(w,severity=.65,hit){
  if(!w)return
  w.impacto13={strength:clamp(severity,.1,1),hit,x:w.x,s:w.s,yaw:w.yaw,speed:abs(w.v),color:w.car?.color||w.color}
 }
 // Una sola tanda de chispas y una de fragmentos para las tres zonas.
 const batches=new WeakMap()
 function dibujar(w,scene,road){
  const hit=w.impacto13
  if(!hit&&!batches.has(scene))return
  let b=batches.get(scene)
  if(!b){
   const T=THREE
   function mesh(geometry,material,capacity){
    const m=new T.InstancedMesh(geometry,material,capacity)
    m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.visible=false;m.count=0;m.frustumCulled=false
    scene.add(m);return m
   }
   const hot=mesh(new T.BoxGeometry(),new T.MeshBasicMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}),146)
   const bits=mesh(new T.TetrahedronGeometry(1),new T.MeshStandardMaterial({roughness:.31,metalness:.56,side:T.DoubleSide}),72)
   b={hot,bits,pool:[],m:new T.Object3D(),vec:new T.Vector3(),axis:new T.Vector3(0,0,1),tint:new T.Color(),world:w};batches.set(scene,b)
  }
  const {hot,bits,pool,m,vec,axis,tint}=b
  if(b.world!==w){pool.length=0;b.world=w}
  if(hit){
   const base=road?road(hit.s,hit.x):{x:hit.x,z:-hit.s,a:0}
   const yaw=base.a+hit.yaw,side=sin(yaw),forward=cos(yaw)
   const px=hit.hit?.x??base.x+side*2.08,pz=hit.hit?.z??base.z-forward*2.08
   const strength=hit.strength,n=Math.ceil((road?.64:1)*(48+strength*108))
   const r=Math.random,colors=[0xafecff,0xe6fbff,0x556871,hit.color||0x15386d,0x293240]
   for(let i=0;i<n;i++){
    const angle=r()*PI*2,chip=i%3===0,u=(3+r()*11)*(.65+strength*.65)
    const carry=min(12,hit.speed*.17)*(.2+r()*.58)
    pool.push({x:px+(r()-.5)*.7,z:pz+(r()-.5)*.7,y:.53+r()*.62,
      vx:u*sin(angle)+side*carry,vy:2+r()*(4+strength*5),vz:u*cos(angle)-forward*carry,
      chip,life:chip?1.24+r()*1.62:.38+r()*.68,age:0,hue:colors[(r()*colors.length)|0],
      scale:chip?.065+r()*.14:.016+r()*.028,rotation:angle,spin:r()*22-11})
   }
   if(pool.length>210)pool.splice(0,pool.length-210)
   w.impacto13=null
  }
  const dt=hit?0:clamp(w.dt||0,0,.16)
  hot.count=bits.count=0
  for(let i=pool.length-1;i>=0;i--){
   const p=pool[i]
   p.age+=dt
   if(p.age>=p.life){pool.splice(i,1);continue}
   const k=p.age/p.life
   p.vy-=dt*14;p.x+=p.vx*dt;p.z+=p.vz*dt;p.y+=p.vy*dt
   if(p.y<.106){p.y=.106;p.vy=abs(p.vy)*.38;p.vx*=.69;p.vz*=.69;p.spin*=.67}
   const group=p.chip?bits:hot
   if(group.count>=group.instanceMatrix.count)continue
   m.position.set(p.x,p.y,p.z)
   if(p.chip){
    const length=p.scale*min(1,(1-k)*4)
    m.scale.set(length,length*.31,length*.63)
    p.rotation+=p.spin*dt;m.rotation.set(p.rotation,p.rotation*.44,p.rotation*.73)
    tint.setHex(p.hue)
   }else{
    vec.set(p.vx,p.vy,p.vz)
    m.scale.set(p.scale,p.scale,(.18+vec.length()*.024)*(1-k*.81))
    m.quaternion.setFromUnitVectors(axis,vec.normalize())
    tint.setRGB(2.85*(1-k),1.36*(1-k)**2,.39*(1-k)**3)
   }
   m.updateMatrix();group.setMatrixAt(group.count,m.matrix);group.setColorAt(group.count++,tint)
  }
  for(const mesh of [hot,bits]){
   mesh.visible=!!mesh.count
   if(mesh.visible){mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true}
  }
 }
 return {transmision,top,padTime,boostTime,toca,despegar,volar,marcar,dibujar}
})()
