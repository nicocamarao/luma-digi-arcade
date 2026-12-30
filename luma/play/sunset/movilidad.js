// Ejes y paradas (db.r, db.b) de Montevideo con Kiri, IM y colaboradores de
// OpenStreetMap, ODbL 1.0. Se simula el tramo de las líneas que cabe en la
// ciudad y se acortan los intervalos. Se usa la misma flota que en San Martín.
function agregarMillan(network){
 const {hypot,round,min,max}=Math
 const routes=[
   ['147','Complejo América','Ciudadela'],
   ['148','Aviación Civil','Ciudadela'],
   ['149','Mendoza e Instrucciones','Pocitos'],
   ['151','Verdisol','Portones'],
   ['157','Paso de la Arena','Rivera y Bv. Artigas']
 ]
 const common=[[-431.8,-850.7],[-407.8,-805.3],[-368.5,-730.3],[-321.1,-641.6],[-316.2,-632.4],[-283.8,-570],[-273,-547.1],[-262.3,-522.3],[-219.7,-425.7],[-175.5,-325.1],[-129.4,-220.8],[-92.1,-136.2],[-84.7,-119.8]]
 const avenues=[[-66.6,-56],[-62.8,-35.9],[-49.2,39.2],[-45,63.6],[-45,68],[-46,75.9],[-47.2,85.5],[-62,179.1],[-71.9,242.3]]
 for(const south of [false,true]){
   // Las isletas tienen ejes separados, sin desplazar de nuevo su carril.
   const path=[...common,
     ...(south?[[-84.8,-111.2,0],[-76.5,-89,0],[-71.8,-62.7,0]]:[[-78.3,-114,0],[-68.6,-87.5,0],[-63.8,-64.7,0]]),
     ...avenues,
     ...(south?[[-77.4,251.3,0],[-81.4,276.9,0]]:[[-69.9,252.4,0],[-74,278.1,0]]),
     [-78.7,284.7],[-89.8,353.4],
     ...(south?[[-94.5,359.8,0],[-98.2,381,0],[-99.8,395.2,0],[-98.9,405,0]]:[[-87.6,361,0],[-91.1,384.2,0],[-92.5,395.2,0],[-91.7,404.4,0]]),
     [-94.3,411.1],[-89.6,454.8],[-84,500.9],[-80.3,510.6],[-57.8,560.4],[-20.8,643],
     ...(south?[[-21.2,650.4,0],[-14.3,665.7,0],[-6.7,679.5,0],[-16.8,736.4,0],[-34.6,823.3,0],[-37.5,833.5,0],[-49.7,866.9,0],[-137.9,1079.7,0]]:
               [[-12.6,651.5,0],[-3.1,661.5,0],[1.1,666.4,0],[-9.4,721.6,0],[-30.1,822.3,0],[-33,832.5,0],[-45.2,865.8,0],[-134.3,1081.1,0]])]
   if(!south)path.reverse()
   const lane=path.map(([x,z,k=1.85],i)=>{
     const a=path[max(0,i-1)],b=path[min(path.length-1,i+1)]
     const dx=b[0]-a[0],dz=b[1]-a[1],s=k/hypot(dx,dz)
     return [x-dz*s,z+dx*s]
   })
   const pts=[]
   const put=(x,z)=>pts.push(round(x*10),round(z*10))
   lane.forEach(([x,z],i)=>{
     const a=lane[i-1],b=lane[i+1]
     if(!a||!b)return put(x,z)
     const u=hypot(x-a[0],z-a[1]),v=hypot(b[0]-x,b[1]-z)
     if(((x-a[0])*(b[0]-x)+(z-a[1])*(b[1]-z))/(u*v)>.9997)return put(x,z)
     const radius=min(8,u*.43,v*.43)
     for(let j=0;j<=4;j++){
       const p=(1-j/4)**2*radius/u,q=(j/4)**2*radius/v
       put(x+(a[0]-x)*p+(b[0]-x)*q,z+(a[1]-z)*p+(b[1]-z)*q)
     }
   })
   // Los carteles se expresan en decímetros y la distancia sobre la
   // polilínea en metros. Cada mano sirve únicamente sus propias paradas.
   const posts=south?[[-3007,-5881],[-1987,-3574],[-1107,-1623],[-641,1544],[-1000,4226],[-225,7395],[-977,9644]]:
                      [[-1041,10234],[-287,8336],[-897,4084],[-598,2006],[-809,-1242],[-1641,-3121],[-2854,-5959]]
   const lines=routes.map(row=>[row[0],row[south?2:1],'CUTCSA'])
   const stops=posts.map(([X,Z])=>{
     let best=Infinity,d=0,m=0,sideX=X,sideZ=Z
     for(let i=2;i<pts.length;i+=2){
       const x=pts[i-2],z=pts[i-1],dx=pts[i]-x,dz=pts[i+1]-z,l=hypot(dx,dz)
       if(!l)continue
       const t=max(0,min(1,((X-x)*dx+(Z-z)*dz)/(l*l)))
       const r=hypot(X-x-dx*t,Z-z-dz*t)
       if(r<best){
         best=r;d=(m+t*l)/10
         if(i>2&&Z<7000){
           const edge=min(44,max(34,r))
           sideX=round(x+t*dx-edge*dz/l);sideZ=round(z+t*dz+edge*dx/l)
         }
       }
       m+=l
     }
     // Los refugios de algunas paradas quedan a más de 6 m de la
     // puerta. El poste visible se coloca al borde de la vereda.
     return [round(d),sideX,sideZ,...lines.map(l=>l[0])]
   })
   network.push([lines.concat(lines),pts,stops])
 }
}

// Adaptación del cycle(kind) de Montevideo con Kiri. La marcha de Sunset
// es hacia -Z. Se comparten las mallas, pero cada ejemplar gira por separado.
function crearMovilidad({G,actorPose,local,denuncia,T,actor,avatar,pose,point,moveTo,offer,crime,stop,toast,effect,service,state}){
 const {PI,sin,cos,atan2,acos,hypot,abs,min,max,ceil,floor,round}=Math
 const clamp=(n,a,b)=>min(b,max(a,n)),wrap=n=>atan2(sin(n),cos(n))
 const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z)
 const D=SunsetDriver,pool=[],parked=[],models=[]
 const names=['','bicicleta','monopatín']
 let riding=null,activeZone=null,spawnIn=0,seed=1708,map=null
 function random(){return (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296}
 function model(kind){
   if(models[kind])return models[kind].clone()
   const root=new T.Group(),bike=kind===1,r=bike?.323:.128,z=bike?.591:.483
   const metal=0xc9dfe1,black=0x152438,paint=bike?0xf24e28:0x02bab3
   const {rod,oval,box,surface,flush}=sunsetMarineKit(T,root)
   root.name=bike?'Bicicleta':'Monopatín'
   const ring=(kit,c,y,a,b)=>kit.surface(c,new T.TorusGeometry(a,b,6,24),0,y,0,0,PI/2,0,1)
   for(const side of [-1,1]){
     const wheel=new T.Group(),kit=sunsetMarineKit(T,wheel)
     wheel.position.set(0,r,z*side);root.add(wheel)
     ring(kit,black,0,r-.027,.037);ring(kit,metal,0,r-.066,.013)
     for(let k=0;k<5;k++){
       const y=(r-.06)*cos(k*PI/5),u=(r-.06)*sin(k*PI/5)
       kit.rod(metal,[0,-y,-u],[0,y,u],.007)
     }
     kit.rod(black,[-.075,0,0],[.075,0,0],.034)
     if(bike)kit.box(0xffc46e,0,.22,0,.022,.062,.024,1)
     kit.flush()
   }
   const line=(a,b,c=paint,w=.034)=>rod(c,[0,...a],[0,...b],w)
   if(bike){
     const A=[r,z],B=[r,0],C=[.83,.164],E=[.866,-.397]
     for(const [a,b] of [[A,B],[B,C],[C,A],[C,E],[B,E],[E,[r,-z]]])line(a,b)
     line(C,[.935,.186],metal);oval(black,0,.946,.186,.129,.048,.181,1)
     rod(black,[-.164,r,0],[.164,r,0],.036)
     ring({surface},black,r,.102,.019)
     const crank=new T.Group(),kit=sunsetMarineKit(T,crank)
     root.add(crank);crank.position.y=r
     for(const s of [-1,1]){
       kit.rod(metal,[s*.084,0,0],[s*.084,s*.145,0],.014)
       kit.box(black,s*.128,s*.145,0,.109,.029,.048,1)
     }
     kit.flush()
   }else{
     box(paint,0,.154,0,.235,.075,.927,1);box(black,0,.203,0,.212,.023,.749,1)
     line([r,-z],[.435,-.394]);line([.186,.436],[r,z],black)
   }
   line([bike?.79:.28,-.415],[1.178,-.306],metal,.029)
   rod(black,[-.361,1.178,-.306],[.361,1.178,-.306],.029)
   for(const s of [-1,1])rod(paint,[s*.218,1.178,-.306],[s*.36,1.178,-.306],.039)
   oval(0xffed9f,0,1.125,-.36,.053,.053,.039,2)
   box(0xff3937,0,bike?.772:.246,bike?.236:.45,.093,.039,.046,2)
   flush()
   models[kind]=root
   return root.clone()
 }
 function unit(kind,id){
   const rider=actor('ped',id),bone=rider.children[0].skeleton.bones[4]
   const cap=new T.Group(),k=sunsetMarineKit(T,cap)
   k.oval([0xf9b644,0x3ecfc8,0xf1f0e8,0x1a3851][id%4],0,.163,0,.137,.096,.161)
   for(const s of [-1,1])k.oval(0x122032,s*.053,.244,-.017,.013,.012,.077)
   k.flush();bone.add(cap)
   return {kind,id,rider,obj:model(kind),live:false,phase:0,rolling:0,speed:0,lean:0}
 }
 function pedal(a,bike,phase){
   const mesh=a.children[0],bones=mesh.skeleton.bones
   const lean=bike?.48:.13
   // La pelvis queda sobre el asiento, o centrada sobre la tabla. Los
   // tobillos siguen las bielas con cinemática inversa de dos segmentos.
   const yScale=mesh.scale.y,zScale=mesh.scale.z
   const h=bike?1.028:.32+.794*yScale,z=bike?.181:.022
   const hipY=h/yScale,hipZ=z/zScale
   bones[0].position.set(0,hipY,hipZ)
   bones[0].rotation.set(0,0,0)
   bones[1].rotation.set(-lean,0,0)
   bones[2].rotation.set(0,0,0)
   bones[3].rotation.x=lean*.8
   for(const side of [-1,1]){
     const j=side<0?5:11
     const y=bike?.44+.145*side*cos(phase):.32
     const footZ=bike?.074-.145*side*sin(phase):.039+.128*side
     const down=hipY-y/yScale,forward=hipZ-footZ/zScale
     const knee=-acos(clamp((down*down+forward*forward-.415**2-.41**2)/(.83*.41),-1,1))
     const thigh=atan2(forward,down)-atan2(.41*sin(knee),.415+.41*cos(knee))
     bones[j].rotation.set(thigh,0,bike?.034*side:-.065*side)
     bones[j+1].rotation.x=knee;bones[j+2].rotation.x=-thigh-knee
     const dy=hipY+.08+.435*cos(lean)-1.205/yScale
     const dz=hipZ-.435*sin(lean)+.26/zScale
     const elbow=acos(clamp((dy*dy+dz*dz-.3**2-.255**2)/(.6*.255),-1,1))
     const arm=atan2(dz,dy)-atan2(.255*sin(elbow),.30+.255*cos(elbow))
     bones[j+3].rotation.set(arm+lean,0,.148*side)
     bones[j+4].rotation.set(elbow,0,-side*.066)
     bones[j+5].rotation.set(-.16,0,side*.09)
   }
 }
 function hide(c){
   c.rider.visible=false;c.obj.visible=false
   c.live=false;c.aside=0
 }
 function reset(){
   for(const c of pool)hide(c)
   for(const c of parked)c.obj.removeFromParent()
   riding?.obj.removeFromParent()
   parked.length=0;riding=null;activeZone=null;seed=1708;spawnIn=0
   const w=state().w
   if(w)w.cycleKind=0
 }
 function nearWall(area,p,r=.46){return distance(p,area.resolve(p.x,p.z,r))>.09}
 function onRoute(e,dir,d,h){
   const p=e.at(dir>0?d:e.L-d,h*dir)
   return {...p,yaw:atan2(e.u*dir,-e.v*dir)}
 }
 // Recorrer enlaces contiguos del plano, prefiriendo seguir por la misma
 // calle. La marcha se suaviza en los cruces y se conserva la derecha.
 function successor(c){
   const f=c.edge,node=c.dir>0?f.b0:f.a0
   let next=null,best=-Infinity
   for(const [to,e] of node.links){
     if(e===f||e.L<2)continue
     const dir=e.a0===node?1:-1,align=(f.u*e.u+f.v*e.v)*dir*c.dir
     if(align<-.62)continue
     const score=align+(e.s===f.s?.48:0)+.19*random()
     if(score>best){next={e,dir};best=score}
   }
   return next||{e:f,dir:-c.dir}
 }
 function advance(c,ds){
   if(!c.next)c.next=successor(c)
   if(c.d+ds>=c.edge.L){
     c.d+=ds-c.edge.L;c.edge=c.next.e;c.dir=c.next.dir;c.next=successor(c)
   }else c.d+=ds
   const p=onRoute(c.edge,c.dir,c.d,c.lane)
   const n=c.next,turn=min(6,c.edge.L*.39,n.e.L*.4)
   if(c.edge.L-c.d<turn){
     const q=onRoute(n.e,n.dir,0,c.lane),t=1-(c.edge.L-c.d)/turn
     const k=t*t*(3-2*t)
     p.x+=(q.x-p.x)*k;p.z+=(q.z-p.z)*k;p.yaw+=wrap(q.yaw-p.yaw)*k
   }
   return p
 }
 function open(p,boxes,r=.06){
   const b=D.box(p.x,p.z,p.yaw,.73,1.87)
   return !boxes.some(o=>abs(p.x-o.x)<9&&abs(p.z-o.z)<9&&D.gap(b,o)<r)
 }
 function spawn(c,area,p,edges,boxes,initial){
   for(let j=0;j<40;j++){
     const near=initial&&c.id<2&&j<10
     const e=near?edges[0]:edges[floor(random()*edges.length)]
     const dir=near?(c.id===0?1:-1):random()>.5?1:-1
     const d0=e.project(p.x,p.z)
     const d=near?clamp((dir>0?d0:e.L-d0)-12-j,3,e.L-4):4+random()*(e.L-8)
     const lane=(e.s===53?4.35:3.72)-.24*(j%4)
     const q=onRoute(e,dir,d,lane),dist=distance(q,p)
     if(dist>(initial?90:103)||dist<(near?6:initial?17:45))continue
     if(pool.some(o=>o.live&&distance(o,q)<11)||nearWall(area,q,.66)||!open(q,boxes))continue
     Object.assign(c,q,{edge:e,d,dir,lane,next:null,live:true,base:(c.kind===1?4.7:3.7)+random()*1.5,speed:3,braked:0,lean:0})
     return
   }
 }
 function tickNPC(c,dt,p,area,boxes,w){
   if(c.aside>0){
     c.aside+=dt
     if(c.aside>5.5||distance(c,p)>55){hide(c);return}
     if(c.aside>.55){
       const d=dt*2.14,q=area.resolve(c.x+d*sin(c.yaw),c.z-d*cos(c.yaw),.37)
       if(distance(c,q)<d*.45)c.yaw+=PI/2
       c.x=q.x;c.z=q.z
     }
     return
   }
   if(!c.live||c===riding)return
   const dist=distance(c,p)
   if(dist>111){hide(c);return}
   const front=(p.x-c.x)*sin(c.yaw)-(p.z-c.z)*cos(c.yaw)
   const target=dist<(w.car?4.1:2)&&front>-.75?0:dist<5&&!w.car?1.6:c.base
   c.speed+=clamp(target-c.speed,-dt*13,dt*3)
   const ds=c.speed*dt
   if(!ds)return
   const old={edge:c.edge,dir:c.dir,next:c.next,d:c.d}
   const q=advance(c,ds)
   // Si hay un vehículo sobre el borde, buscar hueco en la parte libre
   // del carril antes de frenar. No cortar a través de esquinas ni autos.
   let ok=false
   for(const off of [0,.92,-.9,1.6,-1.7]){
     const test={x:q.x+off*cos(q.yaw),z:q.z+off*sin(q.yaw),yaw:q.yaw}
     const delta=distance(c,test),k=min(1,ds*1.35/(delta||1))
     const n={x:c.x+(test.x-c.x)*k,z:c.z+(test.z-c.z)*k,yaw:q.yaw}
     if(nearWall(area,test)||nearWall(area,n)||!open(test,boxes)||!open(n,boxes))continue
     if(pool.some(o=>o!==c&&o.live&&distance(n,o)<1.7&&distance(c,o)>distance(n,o)))continue
     if(dist<(w.car?3.4:1.28)&&distance(n,p)<dist)continue
     c.x=n.x;c.z=n.z
     const dy=wrap(q.yaw-c.yaw)
     c.yaw+=clamp(dy,-dt*3.6,dt*3.6);c.lean=clamp(-dy,-.18,.18)
     c.phase+=ds*1.58;c.rolling+=ds;c.braked=0;ok=true;break
   }
   if(!ok){
     Object.assign(c,old);c.speed=0;c.braked+=dt;c.lean=0
     if(c.braked>2.5&&dist>4.1){c.dir*=-1;c.d=c.edge.L-c.d;c.next=null;c.braked=0}
   }
 }
 function roadsNear(area,p){
   if(area!==map?.area){
     const cells=new Map()
     for(const e of area.roads){
       if(e.L<22)continue
       for(let i=floor(min(e.x,e.X)/96);i<=floor(max(e.x,e.X)/96);i++)
       for(let j=floor(min(e.z,e.Z)/96);j<=floor(max(e.z,e.Z)/96);j++){
         const id=i*1000+j
         if(!cells.has(id))cells.set(id,[])
         cells.get(id).push(e)
       }
     }
     map={area,cells}
   }
   const choices=new Set(),x=floor(p.x/96),z=floor(p.z/96)
   for(let i=x-1;i<=x+1;i++)for(let j=z-1;j<=z+1;j++)
     for(const e of map.cells.get(i*1000+j)||[])choices.add(e)
   return [...choices].map(e=>[e,distance(e.at(e.project(p.x,p.z)),p)]).filter(r=>r[1]<102).sort((a,b)=>a[1]-b[1]).map(r=>r[0])
 }
 // En la rambla se guardan (x,-s), nunca coordenadas del mundo curvado.
 // El jugador y los peatones comparten la misma prueba contra postes y muros.
 function resolve(s,x,z,r){
   if(s.zone!=='R')return s.area.resolve(x,z,r)
   G.scenery(x,-z,r,(nx,ns,d)=>{x+=nx*d;z-=ns*d})
   return {x,z}
 }
 function traffic(s,p,range){
   return D.nearby(p,s.zone==='R',s.zone==='R'?[s.w.traffic,s.w.police,service()?.vehicles()]:[s.area.cars,service()?.vehicles()],null,range)
 }
 const valid=({w,zone,room,blocked,trip,flight})=>(zone==='C'||zone==='R')&&!w.kissTime&&!blocked&&!room&&!trip&&!flight&&!w.car&&!w.arrest&&!w.ended&&!w.inside&&!w.bus&&!w.helping&&!w.boarding&&!w.swimming&&!w.inRide&&!w.airMove
 function promenade(c,s,p,boxes,initial){
   // Dos rodados vienen hacia el jugador desde la primera vista. En
   // adelante circulan grupos espaciados en ambas veredas y Av. del Parque.
   const rear=p.x< -31
   const curb=rear?-39.25:-9.04,side=rear?-57.32:10.12
   const lanes=[curb-1.74,curb,curb,side,curb-1.74,side+1,curb-1.74,curb]
   if(rear)for(const i of [0,4,6])lanes[i]=curb+1.9
   const intro=initial&&!rear&&Math.abs(p.x+11.78)<1.3&&Math.abs(G.nearS(p.z))<1
   const offsets=intro?[2.18,5.04,34,-16,51,28,-24,70]:[9,15,40,-14,56,33,-32,80]
   const dir=[-1,-1,-1,1,-1,1,1,-1][c.id],lane=lanes[c.id]
   for(let j=0;j<12;j++){
     const gap=initial?offsets[c.id]:dir*(-58-36*random())
     const z=p.z-gap-(initial?j*2.25:0)
     const q=resolve(s,lane,z,.44)
     const yaw=dir<0?PI:0
     if(hypot(lane-q.x,z-q.z)>.1||!open({...q,yaw},boxes)||pool.some(a=>a.live&&distance(q,a)<2.72))continue
     const start=intro&&c.id<2
     Object.assign(c,q,{dir,lane,yaw,live:true,base:c.kind===1?4.25:3.55,speed:start?.83:2.72,lean:0,braked:0,wait:start?6.7:0})
     return
   }
 }
 function roll(c,dt,p,s,boxes){
   if(c.aside>0){
     c.aside+=dt
     if(c.aside>5.5||distance(p,c)>55){hide(c);return}
     if(c.aside>.55){
       const q=resolve(s,c.x+dt*1.79*sin(c.yaw),c.z-dt*1.79*cos(c.yaw),.32)
       c.x=q.x;c.z=q.z
     }
     return
   }
   if(!c.live)return
   const r=distance(c,p)
   if(r>103){hide(c);return}
   c.wait=max(0,c.wait-dt)
   const ahead=(c.z-p.z)*c.dir>-.54,close=r<(s.w.car?3.7:1.65)
   const target=ahead&&close?0:c.wait>0?.72:r<4.6&&!s.w.car?1.6:c.base
   c.speed+=clamp(target-c.speed,-dt*11,dt*3.7)
   const ds=c.speed*dt
   if(!ds)return
   const z=c.z-c.dir*ds,yaw=c.dir<0?PI:0
   let aim=c.lane
   // Mantener la distancia del cantero y abrirse antes de pasar los postes.
   for(const lead of [0,.66,1.31,2.03,2.68]){
     const look=z-lead*c.dir,probe=resolve(s,c.lane,look,.54)
     if(hypot(probe.x-c.lane,probe.z-look)>.02)aim=c.lane+(c.lane===-9.04?-1:1)*.87
   }
   for(const lane of [aim,c.lane,c.lane-.76,c.lane+.76]){
     const x=c.x+clamp(lane-c.x,-.75*ds,.75*ds)
     const q=resolve(s,x,z,.405)
     if(hypot(x-q.x,z-q.z)>.08||!open({x,z,yaw},boxes))continue
     if(pool.some(o=>o!==c&&o.live&&distance(q,o)<1.51&&distance(q,o)<distance(c,o)))continue
     if(close&&distance(q,p)<r)continue
     c.yaw+=clamp(wrap(yaw-c.yaw+c.dir*clamp((c.x-lane)*.46,-.32,.32)),-dt*3.3,dt*3.3)
     c.x=x;c.z=z;c.rolling+=ds;c.phase+=ds*1.6;c.braked=0
     return
   }
   c.speed=0;c.braked+=dt
   if(c.braked>2.8&&r>4.6){c.dir*=-1;c.braked=0}
 }
 function step(dt){
   const s=state(),{w,area,zone,room,flight}=s,p=point()
   if(riding&&(!valid(s)||s.autoOn))leave(true)
   if(!['R','C'].includes(zone)||room||w.inside||flight?.h>60)return
   if(!pool.length)for(let i=0;i<8;i++)pool.push(unit(1+i%2,i))
   if(zone!==activeZone){
     for(const c of pool)hide(c)
     activeZone=zone;spawnIn=0
   }
   if(riding)Object.assign(riding,p,{zone,yaw:w.yaw})
   const boxes=traffic(s,p,121)
   if(zone==='R'){
     for(const c of pool)roll(c,dt,p,s,boxes)
     spawnIn-=dt
     const initial=!pool.some(c=>c.live)
     if(spawnIn<=0||initial){
       for(const c of pool)if(!c.live&&!c.aside)promenade(c,s,p,boxes,initial)
       spawnIn=.72
     }
     return
   }
   for(const c of pool)tickNPC(c,dt,p,area,boxes,w)
   spawnIn-=dt
   if(spawnIn<=0||!pool.some(c=>c.live)){
     const edges=roadsNear(area,p),initial=!pool.some(c=>c.live)
     if(edges.length)for(const c of pool)if(!c.live&&!c.aside)spawn(c,area,p,edges,boxes,initial)
     spawnIn=.94
   }
 }
 // El vehículo propio es invocable sin duplicarse. Uno robado sigue
 // perteneciendo a la partida actual y queda estacionado al bajarse.
 function entregar(kind){
   const s=state(),{w,zone}=s
   if(!valid(s)||riding||w.jumpH>.03||s.autoOn)return false
   const k=Number(kind)===1||['bici','bike','bicicleta'].includes(kind)?1:
           Number(kind)===2||['mono','scooter','monopatín','monopatin'].includes(kind)?2:0
   if(!k)return false
   const p=point(),boxes=traffic(s,p,10)
   const own=parked.find(c=>c.own&&c.kind===k)
   for(const ang of [.82,-.82,0,1.57,-1.57,2.5,-2.5,PI]){
     const yaw=w.view,x=p.x+sin(yaw+ang)*1.66,z=p.z-cos(yaw+ang)*1.66
     const q=resolve(s,x,z,.72)
     if(distance(p,q)<1.18||distance(p,q)>1.9||!open({...q,yaw},boxes))continue
     if(pool.some(a=>a.live&&distance(q,a)<1.43)||parked.some(a=>a!==own&&a.zone===zone&&distance(q,a)<1.3))continue
     const c=own||{kind:k,obj:model(k),own:true,phase:0,rolling:0,speed:0,lean:0}
     Object.assign(c,q,{zone,yaw})
     if(!own)parked.push(c)
     toast('Tu '+names[k]+' está a tu lado · E para subir')
     return true
   }
   return false
 }
 function mount(c){
   const s=state(),{w,area}=s
   if(riding||!valid(s)||distance(point(),c)>3.5)return
   const stolen=!!c.rider
   if(stolen&&(!c.live||c.aside))return
   stop()
   if(stolen){
     // La persona queda a pie. La unidad robada mantiene sus ruedas,
     // velocidad y dirección aunque la persona se aleje.
     riding={zone:s.zone,kind:c.kind,obj:c.obj,x:c.x,z:c.z,yaw:c.yaw,phase:c.phase,rolling:c.rolling,speed:0,lean:0}
     c.obj=model(c.kind);c.live=false;c.aside=.01
     const q=resolve(s,c.x+cos(c.yaw)*.89,c.z+sin(c.yaw)*.89,.38)
     c.x=q.x;c.z=q.z;c.yaw-=PI*.068
     crime(24)
     denuncia(c.kind===1?'Ciclista':'En monopatín')
   }else{
     const i=parked.indexOf(c)
     if(i<0)return
     parked.splice(i,1);riding=c
   }
   w.cycleKind=riding.kind
   moveTo(riding,riding.yaw);w.view=riding.yaw;w.player.speed=0
   effect(stolen?'alarm':'door')
   toast((stolen?'Robo · +1 infracción':'Subiste')+'   /   '+(w.cycleKind===1?'Bicicleta':'Monopatín')+'   ·   Shift o Acelerar',2.75)
 }
 function leave(passive=false){
   if(!riding)return
   const s=state(),{w}=s,c=riding
   riding=null;w.cycleKind=0;w.player.speed=0
   c.speed=c.lean=0;parked.push(c)
   if(parked.length>7)parked.splice(parked.findIndex(a=>!a.own),1)[0].obj.removeFromParent()
   if(passive)return
   const nearby=traffic(s,c,12)
   for(const side of [1,-1]){
     const q=resolve(s,c.x+cos(c.yaw)*side*1.19,c.z+sin(c.yaw)*side*1.19,.42)
     if(distance(c,q)<.88||distance(c,q)>1.26||!open({...q,yaw:c.yaw},nearby))continue
     moveTo(q,c.yaw);break
   }
   toast('Bajaste · Podés volver a subir sin otra infracción',1.8)
 }
 function offers(){
   const s=state(),{w}=s
   if(!valid(s))return false
   if(w.jumpH>.07){if(riding)w.button='';return !!riding}
   if(riding){
     w.button=riding.kind===1?'Bajar de la bici':'Bajar del monopatín'
     offer(point(),1,w.button,()=>leave(),50)
     return true
   }
   for(const c of parked)if(c.zone===s.zone)offer(c,2.13,'Subir · '+names[c.kind],()=>mount(c),c.own?14:8)
   for(const c of pool)if(c.live&&activeZone===s.zone)offer(c,3.36,'Robar '+names[c.kind],()=>mount(c),7)
   return false
 }
 function drive(dt,u){
   if(!riding)return false
   const s=state(),{w,area}=s
   if(!valid(s)){leave(true);return false}
   const c=riding,start=point(),bike=c.kind===1
   if(w.salto13){Object.assign(c,start,{yaw:w.yaw});return true}
   const mag=min(1,hypot(u.turn,u.pedal))
   const aim=mag>.08?atan2(u.turn,u.pedal)+w.view:w.yaw
   const angle=wrap(aim-w.yaw)
   const desired=u.hand?0:mag*(bike?(u.run?13.6:8.7):(u.run?10.7:7.2))*max(.2,cos(angle))
   c.speed+=clamp(desired-c.speed,-dt*(u.hand?24:15),dt*(bike?7.5:8.4))
   const turn=8.1-clamp(c.speed*.43,0,5.55)
   const yaw=w.yaw+clamp(angle,-dt*turn,dt*turn)
   c.lean+=(clamp(-angle*c.speed*.058,-.326,.326)-c.lean)*min(1,dt*7)
   const moving=c.speed*dt,n=max(1,ceil(moving/.26))
   const boxes=traffic(s,start,12+moving)
   const people=s.zone==='R'?w.npcs.filter(a=>!a.beach&&abs(G.nearS(a.s-w.s))<7).map(a=>({x:a.x,z:start.z+G.nearS(-a.s-start.z),recruited:a.recruited,down:a.down})):area.npcs
   let p=start
   for(let i=0;i<n;i++){
     const x=p.x+sin(yaw)*moving/n,z=p.z-cos(yaw)*moving/n
     const q=resolve(s,x,z,.55)
     if(distance(p,q)>moving/n+.12){c.speed=0;break}
     if((w.jumpH||0)<.4){
       const body=D.box(q.x,q.z,yaw,.736,bike?1.87:1.27)
       const prev=D.box(p.x,p.z,w.yaw,.736,bike?1.87:1.27)
       if(boxes.some(v=>D.gap(body,v)<.04&&D.gap(body,v)<D.gap(prev,v))||
          people.some(r=>!r.recruited&&!r.down&&distance(q,r)<.83&&distance(q,r)<distance(p,r))||
          pool.some(r=>r.live&&distance(q,r)<1.21&&distance(q,r)<distance(p,r))){
         c.speed=0;break
       }
     }
     p=q
   }
   const ds=distance(start,p)
   c.phase+=ds*1.58;c.rolling+=ds
   moveTo(p,yaw)
   Object.assign(c,p,{yaw})
   w.distance+=ds;w.player.speed=ds/max(dt,.001);w.player.phase+=ds*2.2
   return true
 }
 function draw(s){
   const st=state(),{zone,room,w,flight}=st
   if(!['C','R'].includes(zone)||room||w.inside)return
   if(activeZone!==zone)step(0)
   const p=point(),rambla=zone==='R'
   function cycle(c,who,y=0){
     const bike=c.kind===1,obj=c.obj
     const base=y+(rambla?.008:.055)
     obj.rotation.set(0,0,0,'YXZ')
     local(s,obj,c,base,c.yaw)
     obj.rotation.z=who?c.lean:.106
     obj.children[0].rotation.x=obj.children[1].rotation.x=-c.rolling/(bike?.323:.128)
     if(bike)obj.children[2].rotation.x=-c.phase
     if(!who)return
     if(rambla&&who===G.islandWalker){
       G.place(who,-c.z,c.x,G.streetH(-c.z,c.x)+base);who.rotation.y-=c.yaw
     }else actorPose(s,who,{x:c.x,z:c.z,y:base,yaw:c.yaw,index:c.id||0})
     who.rotation.z=c.lean
     pedal(who,bike,c.phase)
   }
   for(const c of pool){
     c.rider.visible=c.obj.visible=false
     if(distance(c,p)>104||flight?.h>60)continue
     if(c.live)cycle(c,c.rider)
     if(c.aside){
       actorPose(s,c.rider,{x:c.x,z:c.z,y:rambla?.008:.055,yaw:c.yaw,index:c.id,speed:c.aside>.55?2.14:0,phase:c.aside*7,hurt:max(0,1-c.aside*2)})
     }
   }
   for(const c of parked){
     c.obj.visible=false
     if(c.zone===zone&&distance(c,p)<95)cycle(c,null)
   }
   if(riding&&valid(st)){Object.assign(riding,p,{yaw:w.yaw});cycle(riding,rambla?G.islandWalker:avatar,w.jumpH||0)}
 }
 function mini(dot){
   for(const c of pool)if(c.live)dot(c,c.kind===1?'#ff7749':'#55f0dc',5)
   for(const c of parked)if(c.zone===activeZone)dot(c,'#ffe465',4)
 }
 return {reset,offers,drive,step,draw,mini,entregar}
}
