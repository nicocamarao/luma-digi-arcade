// El pasajero sigue al mismo ómnibus de la calle, con su línea, paradas y circulación.
function makeBusRide({state,point,service,nearS,island,moveTo,stop,award,effect,toast,impact}){
 const {sin,cos,hypot,abs,min,max,atan2,ceil}=Math
 const D=SunsetDriver
 const dz=(a,b)=>island()?nearS(b.z-a.z):b.z-a.z
 const dist=(a,b)=>hypot(b.x-a.x,dz(a,b))
 const label=v=>v.line[0]+' · '+v.line[1]
 function ready(){
   const p=point()
   for(const v of service()?.vehicles()||[]){
     if(!v.line||v.speed>.17||dist(v,p)>9.5)continue
     const x=p.x-v.x,z=dz(v,p),ahead=x*sin(v.yaw)-z*cos(v.yaw),right=x*cos(v.yaw)+z*sin(v.yaw)
     // Delante, o junto a la puerta tras pedirle que pare.
     if(ahead>=v.length*.5-.25&&abs(right)<3.46 ||
        (v.hailed>0||v.wait>0)&&ahead>(v.wait>0?-.8:2.8)&&right>1.19&&right<(v.wait>0?5.5:3.75))return v
   }
 }
 function board(v,shared=false){
   if(!shared&&ready()!==v)return false
   stop()
   const {w}=state()
   service().clearCall()
   guest=shared;v.hailed=0;v.rider=true;w.busCamera=toggle
   if(!shared){v.hold=.46;v.speed=v.vel=0}
   w.bus=v;w.taxi=w.flying=true;w.player.speed=0
   w.mode=w.tilt=w.jumpH=0;w.view=v.yaw;w.kissTime=0
   moveTo(v,v.yaw)
   effect('door');award('bus');toast('A bordo · '+label(v)+'    /    C · Cámara  ·  E · Bajar',3);return true
 }
 function alight(){
   const {w,area}=state(),v=w.bus
   if(!v)return true
   // La puerta de salida queda en la derecha, detrás del eje central.
   const traffic=[service().vehicles(),island()?w.traffic:area.cars]
   const boxes=D.nearby(v,island(),traffic,null,18)
   let spot
   for(const side of [1,-1]){
     for(const forward of [-.67,-1.35,1,2.7,-2.7,4]){
       for(const k of [2.26,2.89,3.72,4.42]){
         const x=v.x+cos(v.yaw)*side*k+sin(v.yaw)*forward
         const z=v.z+sin(v.yaw)*side*k-cos(v.yaw)*forward
         const q=island()?{x,z}:area.resolve(x,z,.43)
         if(hypot(q.x-x,q.z-z)>.31)continue
         if(boxes.some(b=>D.gap(D.box(q.x,q.z,0,.86,.86),b)<.16))continue
         spot=q;break
       }
       if(spot)break
     }
     if(spot)break
   }
   if(!spot){toast('Puertas bloqueadas · probá en unos metros');return false}
   if(!guest){v.hold=1.45;v.speed=v.vel=0}
   guest=false;v.rider=false;closeCabin();w.busCamera=null;w.mode=w.tilt=0
   w.bus=null;w.taxi=w.flying=false;w.view=v.yaw;w.player.speed=0
   moveTo(spot,v.yaw);effect('door');toast('Bajaste de la línea '+v.line[0]);return true
 }
 function follow(dt){
   const {w}=state(),v=w.bus
   if(!v)return
   const delta=atan2(sin(w.view-w.yaw),cos(w.view-w.yaw))
   moveTo(v,v.yaw,v.speed);w.view=v.yaw+delta;w.player.speed=0
   w.distance+=v.speed*dt
 }
 function goal(p,auto,to){
   const v=ready()
   if(v)return to(p,'E · Subir al '+v.line[0],'',.9)
   const q=service()?.meeting(p.x,p.z,auto)
   if(q&&!auto&&dist(q,p)<1.4)service().meeting(p.x,p.z,true)
   if(q?.v?.obj&&q.v.speed<.22&&dist(q.v,p)<12&&dist(p,q)<5){
     const b=q.v,h=b.length*.5+1.2
     return to({x:b.x+sin(b.yaw)*h,z:b.z-cos(b.yaw)*h},'Parate delante del '+b.line[0]+' · E para subir','',.34)
   }
   return q?to(q,dist(p,q)<1.35?'Esperá de frente · E para subir':'Pará el '+q.line[0]+' de frente','',.47):to(p,'Buscá una avenida','',1)
 }
 // Comprobar el recorrido de toda la carrocería, incluido el giro. También cubre
 // al peatón, al caminar con Q y al correr con pocos cuadros por segundo.
 // On foot, Q can meet two buses travelling in opposite directions. Route
 // around the whole queue using corners of the real oriented bodies. The
 // collision test still checks each step if traffic has moved in the meantime.
 let retryAt=0
 function footDetour(start,boxes){
   const {w,way,area}=state()
   if(!way?.length||w.t<retryAt&&w.t>retryAt-.2)return false
   retryAt=w.t+.16
   const near=boxes.filter(b=>dist(start,b)<21)
   const open=p=>near.every(b=>D.gap(D.box(p.x,p.z,0,.71,.71),b)>.033)
   while(way.length>1&&(way[0].aroundBus||!open(way[0])))way.shift()
   const goal=way[0],nodes=[start,goal]
   for(const b of near)for(const side of [-1,1])for(const end of [-1,1]){
     const q={x:b.x+side*(b.w+1.01)*b.j+end*(b.l+.97)*b.i,
              z:b.z+side*(b.w+1.01)*b.i-end*(b.l+.97)*b.j,aroundBus:true}
     if(open(q))nodes.push(q)
   }
   function visible(a,b){
     const r=dist(a,b),n=ceil(min(34,r)/.28)
     for(let j=1;j<=n;j++){
       let t=j/n*min(1,34/r)
       const p={x:a.x+(b.x-a.x)*t,z:a.z+dz(a,b)*t}
       if(!open(p))return false
       if(!island()&&j%3===0&&r*t<17&&dist(p,area.resolve(p.x,p.z,.32))>.085)return false
     }
     return true
   }
   const best=nodes.map(()=>Infinity),back=[],used=[]
   best[0]=0
   for(let count=0;count<nodes.length;count++){
     let u=-1
     for(let i=0;i<nodes.length;i++)if(!used[i]&&Number.isFinite(best[i])&&(u<0||best[i]<best[u]))u=i
     if(u<0||u===1)break
     used[u]=true
     for(let j=1;j<nodes.length;j++)if(!used[j]){
       const val=best[u]+dist(nodes[u],nodes[j])
       if(val>=best[j]||!visible(nodes[u],nodes[j]))continue
       best[j]=val;back[j]=u
     }
   }
   if(!back[1])return false
   for(let i=back[1];i>0;i=back[i])way.unshift(nodes[i])
   return true
 }
 function clip(origin,prevYaw,car,automatic){
   const {w,area}=state()
   if(w.bus||w.inRide||w.boarding||w.car!==car)return
   const end=point(),dx=end.x-origin.x,z=dz(origin,end),len=hypot(dx,z)
   const turn=atan2(sin(w.yaw-prevYaw),cos(w.yaw-prevYaw))
   const buses=service()?.vehicles().filter(v=>v.kind==='bus')
   if(!buses?.length||len<1e-6&&(!car||abs(turn)<.0001))return
   const boxes=D.nearby(origin,island(),[buses],null,len+10)
   if(!boxes.length)return
   const vehicle=(q,y)=>car?D.box(q.x,q.z,y,2.06,4.78):D.box(q.x,q.z,0,.71,.71)
   const n=max(1,ceil((len+(car?abs(turn)*2.5:0))/.21))
   let safe=origin,angle=prevYaw,body=vehicle(safe,angle)
   for(let i=1;i<=n;i++){
     const t=i/n,y=prevYaw+turn*t,q={x:origin.x+dx*t,z:origin.z+z*t},next=vehicle(q,y)
     const hit=boxes.find(b=>D.gap(next,b)<.03&&D.gap(next,b)<D.gap(body,b)+.00001)
     if(!hit){safe=q;angle=y;body=next;continue}
     if(car){
       moveTo(safe,angle,w.v)
       if(abs(w.v)>1.4)impact(hit.vehicle,false)
       if(w.car)moveTo(safe,angle,0)
       return
     }
     if(automatic&&footDetour(safe,boxes)){moveTo(safe,w.yaw);return}
     // Deslizar por el costado sin quedar atrapado contra el frente.
     const x=safe.x-hit.x,d=safe.z-hit.z
     const side=x*hit.j+d*hit.i,front=x*hit.i-d*hit.j
     const endFace=abs(front)-hit.l>abs(side)-hit.w
     const a=endFace?hit.j:hit.i,b=endFace?hit.i:-hit.j
     let u=dx*a+z*b
     if(automatic)u=(endFace?side:front)>=0?len:-len
     const step=min(.43,abs(u))*Math.sign(u)
     let q2={x:safe.x+a*step,z:safe.z+b*step}
     if(!island())q2=area.resolve(q2.x,q2.z,.34)
     if(boxes.every(box=>D.gap(vehicle(q2),box)>.005))safe=q2
     moveTo(safe,w.yaw);return
   }
 }
 let cabin=null,hidden=null,toggleBtn=null,friend=null,sharedSeat=false,guest=false
 const idOf=v=>v.sharedId??v.id
 function snapshot(){
   const v=state().w?.bus
   return !v?null:{id:idOf(v),x:v.x,z:v.z,d:v.d,speed:v.speed,yaw:v.yaw,line:v.line.slice(0,3)}
 }
 function peer(data,actor){
   const v=state().w?.bus
   sharedSeat=!!(v&&data&&data.id===idOf(v))
   friend=sharedSeat?actor:null
   if(!v||guest){
     const matched=service()?.syncPeer?.(data)
     if(guest&&v&&(!sharedSeat||!matched))guest=false
   }
 }
 function join(data){
   const {w}=state()
   if(!data||!service()||!Number.isFinite(data.x+data.z)||dist(point(),data)>15)return false
   if(w.bus)return data.id===idOf(w.bus)
   if(w.car||w.taxi||w.arrest||w.inRide||w.boarding)return false
   const v=service().syncPeer(data)
   if(!v)return false
   return board(v,true)
 }
 function toggle(){
   const {w}=state()
   if(!w.bus)return
   w.mode=(w.mode+1)%3;w.view=w.yaw;w.tilt=0
   toast(['Interior · Hacia adelante','Exterior · Recorrido','Interior · Pasajeros'][w.mode],1.25)
 }
 function closeCabin(){
   if(hidden){hidden.visible=true;hidden=null}
   if(cabin?.root.parent)cabin.release()
   if(toggleBtn)toggleBtn.hidden=true
 }
 function frame(ctx){
   const {w}=state(),v=w.bus
   if(!v){closeCabin();return}
   if(!toggleBtn){
     const btn=toggleBtn=document.createElement('button')
     btn.id='sdBusView';btn.setAttribute('aria-label','Cambiar cámara del ómnibus')
     btn.style.cssText='color:#91ffdc;font-weight:800;font-size:11px;padding:6px;background:#91ffdc12;border-radius:10px'
     btn.title='C · Cambiar cámara del ómnibus';btn.onclick=toggle
     document.getElementById('sdNav').append(btn)
   }
   if(w.mode===1||!v.obj)closeCabin()
   toggleBtn.hidden=false;toggleBtn.textContent=['Exterior','Pasajeros','Interior'][w.mode]
   if(w.mode===1||!v.obj)return
   if(!cabin)cabin=makePassengerCabin(ctx.T,ctx.actor)
   if(hidden&&hidden!==v.obj)hidden.visible=true
   hidden=v.obj;hidden.visible=false
   cabin.draw(ctx,w,sharedSeat?friend:null,guest)
 }
 return {label,ready,board,alight,follow,goal,clip,snapshot,peer,join,frame,toggle,interior:()=>!!state().w?.bus&&state().w.mode!==1}

}

// An open shell with real windows. The world, moving traffic and sky remain
// in the same draw pass, viewed from the transform of the service vehicle.
function makePassengerCabin(T,actor){
 const root=new T.Group(),{box,cyl,rod,surface,oval,flush,label,V}=sunsetMarineKit(T,root)
 const {sin,cos,PI,abs,min,max,atan2}=Math
 const pale=0xe2e4de,ink=0x14273b,chrome=0xa6b8c3,gold=0xfeb929,navy=0x203d64,teal=0x0f7e86,seat=0x21868f
 const rubber=0x243542,amber=0xffc349
 box(0x445969,0,.47,0,2.52,.15,10.33)
 box(0x233440,0,.553,.42,.57,.018,9.32)
 for(let i of [-1,1]){
   box(0xb2c7be,i*.262,.566,.395,.012,.009,9.17)
   box(pale,i*1.218,1.013,0,.074,.948,10.28)
   box(ink,i*1.177,1.433,0,.066,.07,10.27)
   box(pale,i*1.2,2.861,0,.1,.51,10.31)
   box(ink,i*1.196,2.6,0,.08,.07,10.31)
   box(0x447691,i*1.147,1.26,0,.02,.2,10.15)
   for(let j=0;j<9;j++){
     const z=-5.075+j*1.266
     box(ink,i*1.19,2.016,z,.072,1.23,.061)
     box(chrome,i*1.157,2.021,z,.024,1.08,.023,1)
   }
   box(ink,i*1.198,2.383,0,.039,.024,10.25)
   box(0xb6dded,i*1.219,2.016,0,.012,1.14,10.24,4)
   box(0xcbd4d1,i*.977,2.899,.41,.44,.24,9.14,0,0,0,i*.29)
   box(0x89a0ae,i*.795,2.861,.4,.032,.15,9.24)
   for(let z of [-3.19,-1.32,.55,2.42,4.29]){
     box(ink,i*.484,3.027,z,.182,.043,1.71)
     box(0xfff7d9,i*.484,2.998,z,.148,.017,1.65,2)
   }
   rod(gold,[i*.403,2.624,-3.32],[i*.403,2.624,4.71],.021)
   for(let z of [-3.25,-1.59,.26,2.18,4.13]){
     rod(chrome,[i*.403,2.614,z],[i*.403,3.08,z],.018)
     rod(gold,[i*.403,2.608,z],[i*1.165,2.608,z],.019)
   }
   for(let j=0;j<10;j++){
     const z=-2.99+j*.759
     box(ink,i*.403,2.536,z,.034,.171,.036)
     surface(amber,new T.TorusGeometry(.072,.014,6,14),i*.403,2.39,z,0,i*.49,0,0)
   }
 }
 box(pale,0,3.13,0,2.53,.165,10.35)
 for(let z of [-5.109,5.109]){
   box(ink,0,1.036,z,2.5,1.06,.085)
   box(ink,0,2.875,z,2.47,.411,.078)
   for(let i of [-1,1])box(chrome,i*1.154,2.069,z,.072,1.42,.095)
   box(0xb3d6e1,0,2.08,z,2.37,1.23,.014,4)
 }
 // Two folding doors with caution strips, grab rails and a stop button.
 for(let z of [-4.22,.58]){
   box(0x283540,1.126,.567,z,.272,.03,1.21)
   for(let j=0;j<10;j++)box(gold,1.062,.589,z-.513+.113*j,.13,.015,.061,0,0,.43)
   for(let k of [-1,1]){
     const h=z+k*.294
     box(ink,1.158,1.634,h,.046,2.081,.582)
     box(0x40687a,1.128,1.825,h,.043,1.518,.468,1)
     box(chrome,1.099,1.729,h,.015,.019,.445,1)
     rod(gold,[1.05,.875,h-.14*k],[1.05,2.102,h-.14*k],.017)
     rod(gold,[.659,.568,z+.645*k],[.659,2.624,z+.645*k],.022)
   }
   label(z<0?'ASCENSO':'DESCENSO',1.123,2.783,z,.848,.143,-PI/2,'#082944','#d7f7ee')
   box(ink,.643,1.591,z-.644,.09,.173,.085)
   cyl(0xd24434,.59,1.595,z-.644,.041,.041,.035,2,0,PI/2)
 }
 function chair(x,z,priority=false){
   const shell=priority?0xb05721:navy,cushion=priority?0xdb8338:seat
   box(ink,x,.746,z-.068,.066,.375,.178,1)
   box(ink,x,.598,z-.068,.287,.037,.253)
   box(shell,x,.919,z-.092,.427,.082,.461)
   box(cushion,x,.974,z-.123,.407,.069,.372)
   box(shell,x,1.256,z+.136,.432,.695,.084,0,.109)
   box(cushion,x,1.279,z+.087,.39,.581,.062,0,.109)
   box(0x69b3b7,x,1.229,z+.184,.381,.081,.011,0,.109)
   for(let i of [-1,1]){
     rod(ink,[x+.148*i,1.547,z+.176],[x+.148*i,1.667,z+.176],.019)
     rod(chrome,[x+.152*i,.907,z-.268],[x+.152*i,.907,z+.116],.014)
   }
   rod(priority?amber:teal,[x-.154,1.67,z+.176],[x+.154,1.67,z+.176],.023)
 }
 for(let i of [-1,1]){
   for(let [j,z] of [-2.63,-1.803,-.97,-.14,1.51,2.34,3.17,4].entries()){
     if(i>0&&j===3)continue
     for(let x of [.522,.971])chair(x*i,z,j===0)
   }
   for(let z of [-3.19,-1.48,1.89,3.55]){
     if(i>0&&z< -3)continue
     rod(amber,[i*.329,.567,z],[i*.329,2.634,z],.018)
     for(let y of [.61,1.34,2.61])cyl(ink,i*.329,y,z,.032,.032,.052)
     if(z<0){box(ink,.33*i,1.486,z,.073,.165,.074);box(0xf84429,.33*i,1.496,z+.045,.05,.058,.018,2)}
   }
 }
 // Dashboard, reader, driver's screens and mirror.
 chair(-.704,-3.961)
 box(ink,-.502,1.032,-4.828,1.245,.802,.465)
 box(rubber,-.518,1.368,-4.633,1.227,.206,.293,1,-.29)
 box(0x06121c,-.691,1.445,-4.465,.507,.159,.015,1)
 for(let j=0;j<8;j++)box(j===3?0xe45737:0x6bd4a7,-.923+j*.065,1.443,-4.448,.03,.044,.012,2)
 rod(ink,[-.69,.81,-4.613],[-.69,1.31,-4.405],.047)
 surface(ink,new T.TorusGeometry(.199,.023,7,25),-.69,1.345,-4.39,-.81,0,0,1)
 box(ink,-.69,1.345,-4.39,.347,.048,.065,1)
 for(let i of [-1,1]){
   rod(ink,[.83*i,1.589,-5.049],[.84*i,1.77,-5.049],.013)
   rod(ink,[.86*i,1.682,-5.049],[.23*i,1.668,-5.049],.014)
 }
 rod(gold,[.21,.557,-3.567],[.21,2.627,-3.567],.023)
 box(ink,.21,1.489,-3.56,.231,.292,.149)
 label('STM',.21,1.528,-3.477,.19,.101,0,'#086052','#e1fbcb')
 box(0x78ee7c,.21,1.372,-3.479,.118,.022,.01,2)
 box(ink,-.675,2.42,-4.755,.384,.144,.059)
 box(0x9dbac6,-.675,2.42,-4.716,.348,.115,.014,1)
 box(ink,0,2.744,-3.337,1.65,.285,.076)
 label('MONTEVIDEO   /   URUGUAY',0,2.741,5.039,1.752,.182,PI,'#102d45','#ffd175')
 flush()
 // Protect the view through the glass while retaining the edge reflection.
 for(let m of root.children)if(m.material?.transparent)m.material.opacity=.073
 const display=document.createElement('canvas');display.width=1024;display.height=144
 const map=new T.CanvasTexture(display);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const board=new T.Mesh(new T.PlaneGeometry(1.574,.215),new T.MeshBasicMaterial({map,toneMapped:false}))
 board.position.set(0,2.742,-3.294);root.add(board)
 const seats=[[-.704,-3.961],[-.975,-2.63],[.971,-1.803],[-.522,-.14],[-.971,1.51],[.97,3.17],[-.971,4]]
 const regular=seats.map((p,i)=>actor('ped',i*3+2))
 let title='',prevFriend=null,prevAvatar=null
 function sit(a,x,z,t,i,pose){
   if(a.parent!==root)root.add(a)
   pose(a,{x,z,y:1.04-.93*(a.userData.height||1.8)/1.8,index:i})
   if(a.children[1])a.children[1].visible=false
   const bones=a.children[0]?.skeleton?.bones
   if(!bones)return
   for(let j of [5,11]){
     bones[j].rotation.x=1.544;bones[j+1].rotation.x=-1.505;bones[j+2].rotation.x=-.041
     bones[j+3].rotation.x=i===0?.72:.19;bones[j+4].rotation.x=i===0?.81:1.124
   }
   bones[4].rotation.y+=.17*sin(t*.615+i*1.992)
   bones[1].rotation.z+=.009*sin(t*2.52+i)
 }
 function release(){
   root.removeFromParent()
   for(const a of [prevAvatar,prevFriend])if(a?.parent===root){
     a.removeFromParent();a.visible=false;if(a.children[1])a.children[1].visible=true
   }
   prevFriend=prevAvatar=null
 }
 function draw({s,camera,avatar,girl,blonde,pose},w,friend,guest){
   const obj=w.bus.obj,t=w.t
   if(root.parent!==s)s.add(root)
   root.position.copy(obj.position);root.rotation.copy(obj.rotation);root.updateMatrixWorld(true)
   const text=w.bus.line.slice(0,2).join('   •   ').toUpperCase()
   if(title!==text){
     const ctx=display.getContext('2d');ctx.fillStyle='#07141e';ctx.fillRect(0,0,1024,144)
     ctx.fillStyle='#ffc03d';ctx.textBaseline='middle';ctx.textAlign='center';ctx.font='bold 96px sans-serif'
     ctx.fillText(text,512,76,990);map.needsUpdate=true;title=text
   }
   if(prevFriend&&friend!==prevFriend&&prevFriend.parent===root)prevFriend.removeFromParent()
   seats.forEach(([x,z],i)=>sit(regular[i],x,z,t,i,pose))
   const ownSeat=guest&&!!friend?.userData?.pose
   sit(avatar,ownSeat?.971:.522,1.51,t,7,pose)
   if(friend?.userData?.pose)sit(friend,guest?.522:.971,1.51,t,8,pose)
   if(blonde)sit(girl,friend?.userData?.pose?-.522:.971,1.51,t,9,pose)
   prevAvatar=avatar;prevFriend=friend
   const rear=w.mode===2,pan=atan2(sin(w.view-w.yaw),cos(w.view-w.yaw))
   const sway=.014*sin(t*6.31)*min(1,w.bus.speed*.12)
   const at=V(rear?.067:-.042,rear?1.86:2.126+sway,rear?-.487:3.478)
   const focus=V(at.x+(rear?-1:1)*sin(pan)*3.3+(rear?.576:.14),rear?1.56:1.64,at.z+(rear?1:-1)*cos(pan)*3.3)
   camera.position.copy(root.localToWorld(at));camera.lookAt(root.localToWorld(focus))
   camera.fov=(rear?69:73)+(camera.aspect<1?15:0)
   camera.rotateX(max(-.45,min(.55,w.tilt||0)));camera.updateProjectionMatrix();camera.updateMatrixWorld()
 }
 return {root,draw,release}
}
