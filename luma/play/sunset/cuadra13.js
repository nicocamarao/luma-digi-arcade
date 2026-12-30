// La esquina de Rolo. Actuación original con paso de comparsa en cuatro tiempos.
function crearCuadra13({T,G,actorPose,sign,scene,point,local,dist,offer,money,crime,toast,effect,save,choose,say,state,perseguir}){
 const {PI,sin,cos,atan2,max,min,acos}=Math
 const sito={x:-15.12,z:-4.44,yaw:PI-.64},front=.64
 const lata={x:sito.x+.74*sin(front)+.34*cos(front),z:sito.z+.74*cos(front)-.34*sin(front)}
 let chase=null,show=null,pot=84,empty=0,thanks=0
 const gold=0xffc35b,teal=0x15d6c3,night=0x141927,red=0xd32833
 const group=p=>{const g=new T.Group();if(p)p.add(g);return g}
 function make(){
  // Se conserva la anatomía de peatón. La tela y los accesorios son exclusivos de este actor.
  const rolo=G.createActor('ped',0,true,{bald:true})
  rolo.name='Rolo de la Costa'
  const mesh=rolo.children[0],bones=mesh.skeleton.bones
  mesh.geometry=mesh.geometry.clone()
  const {position:p,skinIndex:j,color:c}=mesh.geometry.attributes
  const ink=new T.Color(red),dark=new T.Color(0xb8162d),shirt=new T.Color(0xffeba7)
  for(let i=0;i<p.count;i++){
   const y=p.getY(i),x=p.getX(i),z=p.getZ(i),id=j.getX(i)
   if(y<.118||y>1.487||id===3||id===4||id===7||id===13||id===10||id===16)continue
   const arm=id===8||id===9||id===14||id===15
   if(arm&&y<.925)continue
   if(arm&&y<1.247){
    const mid=(.223+.005*(1.14-y)/.25)*Math.sign(x)
    p.setXYZ(i,mid+(x-mid)*1.22,y,z*1.25)
   }
   const shade=y<.965&&!arm?dark:!arm&&z<-.09&&y>1.2&&Math.abs(x)<(y-1.2)*.28?shirt:ink
   const brightness=.9+.09*Math.cos(40*x)+.05*Math.sin(41*y)
   c.setXYZ(i,shade.r*brightness,shade.g*brightness,shade.b*brightness)
  }
  mesh.geometry.computeVertexNormals()
  mesh.scale.set(1.12,1.074,1.08)
  const hair=group(bones[4]),curls=group(bones[4]),chest=group(bones[2])
  const head=sunsetMarineKit(T,hair),locks=sunsetMarineKit(T,curls),lapels=sunsetMarineKit(T,chest)
  // Gorro de lana con doblez, prendedor y mechones de bucles hasta los hombros.
  head.oval(0x13121a,0,.19,.02,.129,.136,.14)
  head.cyl(0x24202a,0,.148,.004,.134,.132,.055,0,0,0,22)
  for(let i=0;i<28;i++){
   let a=i*PI/14
   head.rod(0x15141e,[.132*sin(a),.12,.004+.132*cos(a)],[.134*sin(a),.17,.004+.134*cos(a)],.004)
  }
  head.oval(teal,.063,.151,-.116,.019,.019,.009,2)
  head.oval(0x17151e,0,.102,.064,.126,.12,.111)
  for(let j=0;j<=16;j++){
   const a=-1.91+j*3.82/16,pts=[],n=28
   for(let k=0;k<=n;k++){
    const t=k/n,u=t*PI*7+j*1.22,r=.123+.039*t
    pts.push(new T.Vector3(r*sin(a)+.014*cos(u),.136-(.36+.042*cos(2*j))*t,r*cos(a)+.018*sin(u)+.035*t))
   }
   locks.surface(j%2?0x18151d:0x26212d,new T.TubeGeometry(new T.CatmullRomCurve3(pts),32,.021,5,false))
  }
  for(const s of [-1,1]){
   head.oval(0x101e32,.043*s,.078,-.114,.039,.037,.007,1)
   head.surface(gold,new T.TorusGeometry(.039,.004,5,18),.043*s,.078,-.117)
   head.rod(gold,[s*.08,.083,-.115],[s*.1,.084,.008],.004)
   head.rod(0x99dfe9,[s*.043-.012,.08,-.122],[s*.043+.005,.097,-.122],.002,.002,2)
   // Solapas turquesa, pasamanería y botones de bronce.
   lapels.quad(0x116770,[s*.067,.24,-.08],[s*.16,.185,-.089],[s*.07,.128,-.159],[s*.014,-.049,-.144])
   lapels.quad(teal,[s*.147,.155,-.108],[s*.093,.161,-.148],[s*.061,.093,-.154],[s*.015,-.057,-.144])
   lapels.rod(gold,[s*.098,.163,-.15],[s*.015,-.055,-.144],.004)
   lapels.oval(gold,s*.036,-.067,-.145,.009,.009,.007,1)
  }
  head.rod(gold,[-.012,.081,-.118],[.012,.081,-.118],.003)
  head.flush();locks.flush();lapels.flush()
  const mouth=new T.Mesh(new T.SphereGeometry(1,12,6),new T.MeshStandardMaterial({color:0x501522}))
  mouth.position.set(0,.017,-.108);bones[4].add(mouth)
  const shadow=new T.Mesh(G.shadowPad,G.shadowPerson)
  shadow.rotation.x=-PI/2;shadow.position.y=.009;rolo.add(shadow)
  const stage=group(),k=sunsetMarineKit(T,stage)
  k.cyl(night,0,.075,0,1.03,1.06,.15,0,0,0,40)
  k.cyl(0x914b37,0,.16,0,.984,.984,.05,0,0,0,40)
  k.surface(teal,new T.TorusGeometry(1.03,.021,5,48),0,.105,0,PI/2,0,0,2)
  k.surface(gold,new T.TorusGeometry(.8,.01,5,40),0,.186,0,PI/2)
  const bulbs=[],bars=[]
  for(const s of [-1,1]){
   const x=s*.86
   k.box(night,x,.5,-.185,.408,.693,.356)
   for(const y of [.407,.696]){
    const r=y>.65?.074:.139
    k.cyl(0x080d18,x,y,.008,r,r,.043,0,PI/2)
    k.cyl(0x333653,x,y,.033,r*.44,r*.44,.011,1,PI/2)
    k.surface(gold,new T.TorusGeometry(r,.008,6,21),x,y,.028,0,0,0,2)
   }
   k.rod(night,[x,.82,-.33],[x,2.65,-.33],.023)
   for(let j=0;j<3;j++){
    const bar=new T.Mesh(new T.BoxGeometry(.028,1,.018),new T.MeshBasicMaterial({color:j===1?gold:teal}))
    bar.position.set(x+(j-1)*.058,.887,-.27);bars.push(bar);stage.add(bar)
   }
  }
  sign(stage,'ROLO  •  EN VIVO',0,2.5,-.311,1.94,.373,'#182739','#ffd778')
  k.rod(night,[-1,2.73,-.33],[1,2.73,-.33],.02)
  for(let i=-5;i<=5;i++){
   const x=i*.184,y=2.22+.06*x*x
   k.rod(night,[x,2.34,-.33],[x,y,-.33],.007)
   const lamp=new T.Mesh(new T.SphereGeometry(.047,8,6),new T.MeshBasicMaterial({color:i%2?0xffd782:0x55f8d5,toneMapped:false}))
   lamp.position.set(x,y,-.33);stage.add(lamp);bulbs.push(lamp)
  }
  // Micrófono de pie y cable al parlante. Quedan en el escenario durante la persecución.
  k.cyl(0x22232f,-.28,.21,.356,.138,.143,.05,1)
  k.rod(0xafc8c7,[-.28,.225,.356],[-.28,1.67,.356],.015)
  k.rod(night,[-.42,1.61,.416],[.019,1.852,.171],.017)
  k.rod(0x252431,[-.087,1.787,.241],[.024,1.851,.164],.028)
  k.oval(0xd4d8db,.024,1.851,.164,.047,.047,.047,1)
  k.surface(night,new T.TubeGeometry(new T.CatmullRomCurve3([[-.28,.2,.36],[-.5,.199,.4],[-.71,.203,.23],[-.86,.19,.018]].map(v=>new T.Vector3(...v))),15,.009,5,false))
  k.flush()
  const tin=group(stage),t=sunsetMarineKit(T,tin)
  tin.position.set(.34,.186,.74)
  t.cyl(0x227979,0,.132,0,.139,.131,.262,1)
  t.cyl(0x14262e,0,.266,0,.134,.134,.009)
  for(const y of [.022,.257])t.surface(gold,new T.TorusGeometry(.136,.012,6,22),0,y,0,PI/2)
  t.label('$',0,.135,.14,.135,.135,0,'#215857','#ffda7f')
  for(let i=0;i<13;i++)t.cyl(gold,.08*sin(i*3.3),.271+i*.001,.08*cos(i*3.3),.035,.036,.007,1,.14*sin(i),.21*cos(i))
  t.flush()
  const tip=group(stage),star=sunsetMarineKit(T,tip)
  star.cyl(gold,0,0,0,.072,.072,.016,1,PI/2)
  star.surface(0xffedbd,new T.TorusGeometry(.057,.004,5,18),0,0,.009,0,0,0,2)
  star.flush()
  return {stage,rolo,bones,curls,mouth,tin,tip,bulbs,bars}
 }
 function dance(o,t){
  const beat=t*2*PI*106/60,step=beat*.5,weight=sin(step),up=sin(beat-.37)
  const b=o.bones,h=.871+.022*up
  b[0].position.set(.057*weight,h,.013*cos(step))
  b[0].rotation.set(0,.13*weight,.038*cos(step))
  b[1].rotation.set(-.061,.22*sin(step+.44),-.059*cos(step))
  b[2].rotation.set(.037*up,-.28*sin(step+.34),.077*weight)
  b[4].rotation.set(.07*cos(beat),-.11*weight,.05*sin(beat*.5))
  for(const side of [-1,1]){
   const j=side<0?5:11
   const lift=.116*max(0,side*cos(step))**2,d=h-.107-lift,z=-.146*weight*side
   const knee=-acos(min(1,max(-1,(d*d+z*z-.415**2-.41**2)/(.83*.41))))
   const hip=atan2(-z,d)-atan2(.41*sin(knee),.415+.41*cos(knee))
   b[j].rotation.set(hip,-side*.14,side*(.149+.065*weight))
   b[j+1].rotation.x=knee;b[j+2].rotation.x=-hip-knee-lift
   b[j+3].rotation.set(.26-.34*weight*side,.18*side,side*(.58+.34*cos(step+.68*side)))
   b[j+4].rotation.set(.86+.53*sin(step*2+side),0,-side*.31)
  }
  o.curls.rotation.set(.081*up,.047*sin(step),.059*cos(step+.64))
  o.mouth.scale.set(.02,.006+.012*Math.abs(sin(beat*1.7)),.005)
 }
 function reset(){
  chase=null;thanks=empty=0;pot=84
  if(show)show.rolo.visible=show.stage.visible=false
 }
 function pos(){
  const {zone,out,flight}=state()
  return zone==='R'&&out&&!flight&&!chase?.active?sito:null
 }
 function available(){
  const {w}=state()
  return pos()&&!empty&&!w.car&&!w.cycleKind&&!w.bus&&!w.kissTime&&!w.boarding&&!w.arrest&&!w.ended&&dist(point(),lata)<3.12
 }
 function tip(n){
  if(!available())return
  const {w,d}=state()
  if(w.cash<n)return toast('Te faltan $'+(n-w.cash)+' para esa propina')
  money(-n);pot+=n;thanks=1
  if(!d.roloTip){d.roloTip=true;d.bondad=(d.bondad||0)+1;save()}
  effect('pickup');say('Rolo','¡Gracias, gente!');toast('Propina · −$'+n)
 }
 function steal(){
  if(!available())return
  const value=pot
  pot=0;empty=120;thanks=0
  crime(24);money(value)
  chase=perseguir({x:sito.x,z:sito.z,artista:true})
  effect('alarm');say('Rolo','¡Che, pará! ¡Devolveme la lata!')
  toast('Lata · +$'+value+'  /  Rolo te persigue')
 }
 function offers(){
  if(!available())return
  offer(lata,3.12,'Rolo · Lata de monedas',()=>{
   if(!available())return
   choose('Rolo · En vivo',[
    ...[1,10,50].map(n=>({label:'Dejar $'+n,hint:'Propina para el músico',action:()=>tip(n)})),
    {label:'Robar la lata · $'+pot,hint:'Una infracción · Rolo te va a perseguir',action:steal,color:0xff736c},
    {label:'Seguir escuchando',action(){}}
   ])
  },9)
 }
 function step(dt){
  if(empty>0){empty=max(0,empty-dt);if(!empty)pot=84}
  thanks=max(0,thanks-dt)
  if(chase&&!chase.active)chase=null
 }
 function draw(s){
  const {w,zone,out}=state()
  const here=zone==='R'&&out&&s===scene,p=point(),live=chase?.active
  const stageOn=here&&dist(p,sito)<78
  if(!show&&!stageOn)return
  if(!show)show=make()
  const o=show
  o.stage.visible=stageOn;o.rolo.visible=false
  if(!here)return
  if(stageOn){
   local(s,o.stage,sito,.012,-front)
   o.tin.visible=!empty;o.tip.visible=!empty
   const t=w.t
   o.tip.position.set(.34,.665+.047*sin(3*t)+.28*thanks,.74)
   o.tip.rotation.y=t*3.8
   for(let i=0;i<o.bars.length;i++){
    const h=.065+.21*Math.abs(sin(11.1*t+i*5.1))
    o.bars[i].scale.y=h;o.bars[i].position.y=.874+h/2
   }
   for(let i=0;i<o.bulbs.length;i++)o.bulbs[i].scale.setScalar(.88+.21*sin(t*5+i))
  }
  if(live){
   actorPose(s,o.rolo,{...chase,y:.008})
   o.curls.rotation.set(0,0,0);o.mouth.scale.set(.019,.006,.006)
  }else if(stageOn){
   actorPose(s,o.rolo,{...sito,y:.198})
   dance(o,w.t)
  }
 }
 // Espacio justo al costado de Costa Sur y sin bloquear su acceso.
 G.road.addObstacle?.(-sito.z,sito.x,.91)
 return {step,draw,offers,reset,pos}
}
