// Parque Luna. Las dos plazas comparten puestos, controles y premios.
// Un solo panel activo pausa el mundo y vuelve al punto donde se jugó.
function buildFeria({T,sign,say,open,offer,award,audioContext,audio,output}){
 const {PI,sin,cos,abs,hypot,min,max,floor}=Math,tau=PI*2
 const $=id=>document.getElementById(id)
 const sky=0x233152,deep=0x18172d,red=0xcc3547,pink=0xff5970,teal=0x199398,
       mint=0x71ffe2,gold=0xffb650,cream=0xffedbe,navy=0x324669
 const sites=[],booths=[],targets={}
 let session=null
 // Batch by shape, not color. Cabin offsets are computed in the wheel's
 // local space so the passengers always stay upright while it rotates.
 const solid=new T.MeshStandardMaterial({roughness:.54,metalness:.14})
 const neon=new T.MeshBasicMaterial({toneMapped:false})
 const cube=new T.BoxGeometry(),ball=new T.SphereGeometry(1,9,6)
 const post=new T.CylinderGeometry(1,1,1,12),torus=new T.TorusGeometry(1,.013,6,72)
 const dummy=new T.Object3D(),tint=new T.Color()
 function pieces(group){
   const cells=new Map()
   function put(shape,lit,color,x,y,z,w,h,d,rz=0,rx=0){
     let id=shape.id*2+(lit?1:0)
     if(!cells.has(id))cells.set(id,{shape,lit,rows:[]})
     dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(rx,0,rz)
     dummy.updateMatrix()
     cells.get(id).rows.push([dummy.matrix.clone(),color])
   }
   function finish(){
     for(let {shape,lit,rows} of cells.values()){
       const m=new T.InstancedMesh(shape,lit?neon:solid,rows.length)
       m.castShadow=m.receiveShadow=!lit
       rows.forEach(([mat,c],i)=>{m.setMatrixAt(i,mat);m.setColorAt(i,tint.setHex(c))})
       group.add(m)
     }
   }
   const box=(col,x,y,z,w,h,d,rz=0,rx=0)=>put(cube,false,col,x,y,z,w,h,d,rz,rx)
   const bar=(col,x,y,z,w,h,d,rz=0)=>put(cube,true,col,x,y,z,w,h,d,rz)
   const bulb=(col,x,y,z,r=.074)=>put(ball,true,col,x,y,z,r,r,r)
   const rod=(col,x,y,z,r,h,rz=0,rx=0)=>put(post,false,col,x,y,z,r,h,r,rz,rx)
   const disc=(col,x,y,z,r,h=.08)=>rod(col,x,y,z,r,h,0,PI/2)
   return {put,box,bar,bulb,rod,disc,finish}
 }
 function ferris(site,x,z){
   const base=new T.Group(),rim=new T.Group()
   site.group.add(base);base.position.set(x,.09,z)
   const stand=pieces(base),spin=pieces(rim),rad=8.92,y=11.28,count=14
   base.add(rim);rim.position.y=y
   stand.box(navy,0,.22,0,15.2,.44,5.6)
   stand.bar(gold,0,.35,2.81,15,.093,.05)
   for(let i=0;i<3;i++)stand.box(i%2?navy:teal,0,.06*(3-i),3.12+.47*i,4.6+i*.6,.118*(3-i),.47)
   for(let side of [-1,1]){
     for(let v of [-1,1]){
       const angle=side*.445
       stand.rod(teal,side*2.65,y*.5,v*1.84,.255,y/cos(angle),angle)
       stand.bar(mint,side*2.65,y*.5,v*2.09,.067,y/cos(angle)-.2,.055,angle)
       stand.box(cream,side*5.15,.7,v*1.84,1.44,.67,.92)
     }
     stand.disc(teal,0,y,side*1.94,1.36,.43)
     stand.disc(gold,0,y,side*2.19,1.04,.13)
     stand.disc(red,0,y,side*2.3,.8,.11)
     for(let r of [rad,rad*.87,rad*.34])spin.put(torus,false,r===rad?red:teal,0,0,side*.96,r,r,r)
     for(let i=0;i<count;i++){
       let a=tau*i/count,b=a+PI/count
       spin.rod(cream,rad*.5*sin(a),rad*.5*cos(a),side*.96,.06,rad,-a)
       spin.rod(navy,rad*.447*sin(b),rad*.447*cos(b),side*.96,.04,rad*.9,-b)
       for(let j=0;j<5;j++){
         let f=a+tau/count*j/5
         spin.bulb(j===0?mint:j%2?cream:gold,sin(f)*rad,cos(f)*rad,side*1.04,.122)
       }
       for(let j=2;j<=4;j++)spin.bulb(i%2?pink:mint,sin(a)*j*rad/5,cos(a)*j*rad/5,side*1.035,.1)
     }
   }
   const star=new T.Shape()
   for(let i=0;i<10;i++){
     const a=i*PI/5,r=i%2?.31:.745
     star[i?'lineTo':'moveTo'](r*sin(a),r*cos(a))
   }
   star.closePath()
   const emblem=new T.Mesh(new T.ShapeGeometry(star),new T.MeshBasicMaterial({color:cream,toneMapped:false,side:T.DoubleSide}))
   emblem.position.set(0,y,2.38);base.add(emblem)
   const rear=emblem.clone();rear.position.z=-2.38;base.add(rear)
   stand.finish();spin.finish()
   const cabs=new T.InstancedMesh(cube,solid,count*9)
   cabs.castShadow=true;cabs.frustumCulled=false;cabs.instanceMatrix.setUsage(T.DynamicDrawUsage)
   base.add(cabs)
   site.spin=t=>{
     const rot=t*.142;rim.rotation.z=rot
     let n=0
     for(let i=0;i<count;i++){
       let a=PI/2-tau*i/count+rot,c=[pink,teal,gold,red,navy][i%5]
       let X=cos(a)*rad,Y=y+sin(a)*rad
       function panel(col,dx,dy,dz,w,h,l){
         dummy.position.set(X+dx,Y+dy,dz);dummy.rotation.set(0,0,0);dummy.scale.set(w,h,l);dummy.updateMatrix()
         cabs.setMatrixAt(n,dummy.matrix);if(!site.painted)cabs.setColorAt(n,tint.setHex(col));n++
       }
       panel(c,0,-1.57,0,1.74,.65,1.64)
       panel(cream,0,-1.24,0,1.8,.098,1.68)
       panel(sky,0,-.83,0,1.43,.81,1.37)
       panel(c,0,-.34,0,1.89,.15,1.72)
       panel(cream,0,-.17,0,.21,.34,2.15)
       for(let j of [-1,1])for(let k of [-1,1])panel(cream,j*.74,-.82,k*.74,.077,.92,.077)
     }
     cabs.instanceMatrix.needsUpdate=true
     if(!site.painted){site.painted=true;cabs.instanceColor.needsUpdate=true}
   }
   site.spin(0)
 }
 function mount(city){
   if(sites.length)return
   for(const [id,angle] of [['plaza',-.41],['treintaytres',.428]]){
     const p=city.landmarks.find(o=>o.id===id)
     if(!p)continue
     const main=id==='plaza',g=new T.Group(),booth=new T.Group()
     city.scene.add(g);g.add(booth);g.position.set(p.x,0,p.z);g.rotation.y=angle
     g.name='Parque Luna · '+p.name;g.visible=false
     const transform=(u,v)=>({x:p.x+u*cos(angle)+v*sin(angle),z:p.z-u*sin(angle)+v*cos(angle)})
     const site={p,group:g,booth,angle,name:main?'AGUADA':'CORDÓN',walls:[]}
     sites.push(site)
     let X=main?8.7:10.5,Z=main?-5.3:-6.8
     booth.position.set(X,.096,Z)
     if(main){ferris(site,-15.4,-5.2);site.walls.push([-15.4,-5.2,7.6,2.85])}
     const {box,bar,bulb,rod,disc,finish}=pieces(booth)
     const label=(s,x,y,z,w,h,bg='#20213d',fg='#ffde8a')=>sign(booth,s,x,y,z,w,h,bg,fg)
     function spot(key,x,name){
       const q={...transform(X+x,Z+3.15),key,name,site}
       booths.push(q)
       if(main)targets[key]=q
       // The search tab also accepts these destinations by name.
       city.spots.push({x:q.x,z:q.z,name:'Parque Luna · '+name+' · '+site.name,street:p.name})
       for(const side of [-1,1])rod(gold,x+side*.9,.068,3.12,.066,.11)
       rod(deep,x,.022,3.15,1.17,.039)
       rod(teal,x,.049,3.15,1.06,.026)
       for(let i=0;i<16;i++)bulb(mint,x+1.11*cos(i*PI/8),.073,3.15+1.11*sin(i*PI/8),.065)
     }
     // Tiro al blanco, con marquesina y toldo de lona.
     spot('feriaTiro',-3.4,'Puntería')
     site.walls.push([X-3.4,Z,3.21,1.46],[X+3.5,Z,1.7,1.46])
     box(red,-3.4,.54,0,6.43,1.08,2.86)
     box(cream,-3.4,1.08,0,6.71,.13,3.07)
     box(sky,-3.4,2.14,-1.22,6.28,2.24,.24)
     for(let i=0;i<13;i++){
       let x=-6.4+i*.5,c=i%2?cream:red
       box(c,x,3.48,0,.501,.158,3.48,0,.21)
       box(c,x,2.96,1.68,.501,.33,.11)
       bulb(gold,x,2.81,1.75)
       box(i%2?red:cream,x,.5,1.425,.48,.88,.046)
     }
     for(let x of [-6.55,-.25])rod(gold,x,2.05,1.25,.082,2.12)
     for(let j=0;j<5;j++){
       const x=-5.67+j*1.13,h=1.83+j%2*.45
       rod(teal,x,1.48,-.49,.052,.85)
       disc(pink,x,h,-.49,.426)
       disc(cream,x,h,-.428,.311)
       disc(red,x,h,-.36,.175)
       bulb(gold,x,h,-.31,.08)
       rod(sky,x,1.24,1.1,.116,.22)
     }
     label('PUNTERÍA',-3.4,3.74,1.61,4.35,.9,'#a6263b','#fff0c1')
     // Martillo, contrapeso, carril de medición y campana.
     spot('feriaFuerza',3.5,'Martillo')
     box(teal,3.5,.31,0,3.45,.62,2.89)
     bar(gold,3.5,.51,1.45,3.28,.067,.04)
     box(sky,3.5,3.56,-.42,1.61,6.12,.73)
     for(let side of [-1,1]){
       bar(mint,3.5+side*.79,3.55,-.021,.076,6.19,.08)
       for(let j=1;j<=15;j++)bar(j>12?mint:j>8?gold:pink,3.5+side*.46,.74+j*.33,.012,j%3?.24:.4,.069,.051)
     }
     rod(cream,3.5,3.47,.08,.065,5.61)
     rod(red,3.5,1.19,.08,.235,.38)
     rod(red,3.5,.73,.95,.42,.22)
     rod(gold,4.35,1.44,1.03,.061,1.69,-.44)
     box(red,4.7,2.1,1.03,.88,.402,.45,-.44)
     rod(gold,3.5,6.63,-.27,.7,1.06);rod(gold,3.5,6.12,-.27,.96,.19)
     bulb(cream,3.5,7.28,-.27,.24)
     label('MARTILLO',3.5,4.4,.12,2.98,.68,'#12595f','#afffee')
     // Guirnaldas, luces y entrada en arco. La senda al monumento sigue abierta.
     for(let s of [-1,1]){
       rod(red,s*6.66,2,6.72,.097,4)
       rod(gold,s*6.66,.4,6.72,.223,.8)
       bulb(cream,s*6.66,4.16,6.72,.219)
       box(navy,s*2.31,4.31,6.72,4.84,.16,.19,-s*.23)
       for(let i=0;i<6;i++)bulb(i%2?gold:cream,s*(4.59-i*.82),3.76+(i*.19),6.86,.112)
     }
     for(let i=0;i<32;i++){
       const b=6.72,q=i/31,h=4-.9*sin(PI*q)
       bulb([pink,mint,cream,gold][i%4],-6.66+13.32*q,h-.116,b,.088)
       if(i<31)box(deep,-6.66+13.32*(q+.5/31),4-.9*sin(PI*(q+.5/31)),b,.446,.038,.05,-.209*cos(PI*q))
     }
     label('★    PARQUE LUNA    ★',0,4.27,6.92,7.15,1.24)
     const back=label('PARQUE LUNA',0,4.27,6.52,7.15,1.24)
     back.rotation.y=PI
     finish()
   }
   // A short walk between stalls should stay in the square, without a
   // detour to the nearest road and back. Check each metre for obstacles.
   const streetPath=city.path
   city.path=(x,z,tx,tz)=>{
     const length=hypot(tx-x,tz-z)
     if(length<40&&sites.some(({p})=>hypot(p.x-x,p.z-z)<25&&hypot(p.x-tx,p.z-tz)<25)){
       let n=Math.ceil(length),i=1
       for(;i<=n;i++){
         const u=x+(tx-x)*i/n,v=z+(tz-z)*i/n,b=city.resolve(u,v,.4)
         if(hypot(u-b.x,v-b.z)>.02)break
       }
       if(i>n)return [{x:tx,z:tz}]
     }
     return streetPath(x,z,tx,tz)
   }
   // These portable structures occupy only the interior of the squares.
   const resolve=city.resolve
   city.resolve=(x,z,r=.6)=>{
     let q=resolve(x,z,r)
     for(let site of sites){
       let {p,angle:a}=site,dx=q.x-p.x,dz=q.z-p.z
       if(abs(dx)>38||abs(dz)>38)continue
       const c=cos(a),s=sin(a)
       let u=dx*c-dz*s,v=dx*s+dz*c
       for(let [X,Z,W,H] of site.walls){
         const ax=u-X,az=v-Z,xGap=W+r-abs(ax),zGap=H+r-abs(az)
         if(min(xGap,zGap)<=0)continue
         if(xGap<zGap)u=X+(ax<0?-1:1)*(W+r)
         else v=Z+(az<0?-1:1)*(H+r)
         q={x:p.x+c*u+s*v,z:p.z-s*u+c*v}
       }
     }
     return q
   }
 }
 function draw(p,t){
   for(const site of sites){
     const d=hypot(site.p.x-p.x,site.p.z-p.z)
     site.group.visible=d<455;site.booth.visible=d<157
     if(site.group.visible&&site.spin)site.spin(t)
   }
 }
 function offers(current){
   for(const q of booths)offer(q,2.86,'Jugar · '+q.name,()=>play(q),current===q.key?12:5)
 }
 function cancel(){
   if(!session)return
   cancelAnimationFrame(session.frame)
   window.removeEventListener('keydown',session.key,true)
   $('sdPaper').classList.remove('luna')
   session=null
 }
 // The world mix is muted in menus. Keep the bell and the soft ball impact
 // local to the stall and respect the global sound switch.
 function sound(freq,end,duration,gain=.09){
   const ac=audio?.()&&audioContext?.()
   if(!ac?.createOscillator||ac.state!=='running')return
   const a=ac.createOscillator(),v=ac.createGain(),t=ac.currentTime
   a.type='sine';a.frequency.setValueAtTime(freq,t);a.frequency.exponentialRampToValueAtTime(end,t+duration)
   v.gain.setValueAtTime(.001,t);v.gain.linearRampToValueAtTime(gain,t+.008);v.gain.exponentialRampToValueAtTime(.0001,t+duration)
   a.connect(v);v.connect(output?.()||ac.destination);a.start(t);a.stop(t+duration+.03)
 }
 function play(q){
   cancel()
   const ducks=q.key==='feriaTiro'
   if(!open(ducks?'Puntería de feria':'El martillo','PARQUE LUNA   /   '+q.site.name))return
   $('sdPaper').classList.add('luna')
   const list=$('sdList'),make=(tag,parent=list)=>{
     const el=document.createElement(tag);parent.append(el);return el
   }
   const style=make('style')
   style.textContent=`
   #sdPaper.luna canvas{border:1px solid #ffcf923b;width:min(100%,105dvh);height:auto;align-self:center;display:block;border-radius:14px;touch-action:none;cursor:crosshair}
   #sdPaper.luna .lunaScore{color:#ffcf91;display:flex;gap:10px;justify-content:space-between;font:bold 14px Sans,Arial;padding:2px 1px 6px}
   #sdPaper.luna .lunaScore span:first-child{color:#77f8db}
   #sdPaper.luna .lunaHelp{font:14px/1.4 Sans,Arial;text-align:center;padding:4px 10px;color:#ece5e5}
   #sdPaper.luna button.lunaFire{background:#ffcb83;color:#241934;justify-content:center;text-align:center;font:bold 17px Sans,Arial;min-height:45px;touch-action:manipulation}
   #sdPaper.luna .lunaFire:active{background:#f7ddaf}
   @media(max-height:510px) and (orientation:landscape){
     #sdPaper.luna{max-height:95dvh}
     #sdPaper.luna header{padding:6px 15px}
     #sdPaper.luna #sdTitle{font-size:24px;margin:1px 0 0}
     #sdPaper.luna #sdList{display:grid;grid-template-columns:minmax(0,1.65fr) minmax(138px,1fr);align-items:center;gap:8px}
     #sdPaper.luna canvas{grid-column:1;grid-row:1/4;width:100%}
     #sdPaper.luna .lunaScore{grid-column:2;flex-wrap:wrap;padding-bottom:0;font-size:12px}
     #sdPaper.luna .lunaHelp{font-size:12px;padding:0 3px}
     #sdPaper.luna button.lunaFire{font-size:14px;padding:9px}
   }`
   const bar=make('div');bar.className='lunaScore';bar.setAttribute('aria-live','polite')
   const score=make('span',bar),left=make('span',bar)
   const can=make('canvas'),ctx=can.getContext('2d'),W=760,H=390
   can.width=2*W;can.height=2*H;ctx.scale(2,2)
   can.setAttribute('role','img')
   can.setAttribute('aria-label',ducks?'Blancos en movimiento. Usá espacio para tirar al centro.':'Martillo con medidor. Tocá en la zona verde para hacer sonar la campana.')
   const help=make('div'),button=make('button')
   help.className='lunaHelp';button.className='lunaFire'
   const game=session={frame:0}
   const paper='#fff3ce',honey='#ffcf78',cherry='#ee4463',aqua='#69ffe2',dark='#14172e'
   let time=0,prev,shots,points,down,final,hit,flight,burst,marker
   function update(){
     score.textContent=ducks?'Blancos   '+points+' / 5':points?'¡Campana!':'Objetivo   ·   campana'
     left.textContent=ducks?'Pelotas   '+shots:'Intentos   '+shots
   }
   function reset(){
     time=0;shots=ducks?9:3;points=0;down=Array(5).fill(-9);final=hit=flight=burst=null;marker=0
     update()
     help.textContent=ducks?'Tocá los blancos o tirá con espacio cuando pasen por la mira. Derribá 5 con 9 pelotas.':'Golpeá con un toque o con espacio cuando la aguja esté en el verde. Tenés 3 intentos.'
     button.textContent=ducks?'Tirar al centro':'Golpear'
     button.disabled=false
   }
   function end(won){
     final={won,t:time}
     if(won)award(q.key)
     help.textContent=won?'¡Ganaste! Podés volver a jugar o cerrar con la × para seguir por la plaza.':
       ducks?'Te quedaste sin pelotas. Apuntá a los círculos rojos.':'Se terminaron los intentos. Probá frenar la aguja en la franja verde.'
     button.textContent='Jugar de nuevo'
     button.disabled=false
   }
   function box(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
   function circle(x,y,r,color){
     ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fillStyle=color;ctx.fill()
   }
   function star(x,y,r,color,spin=0){
     ctx.beginPath()
     for(let i=0;i<10;i++){
       const u=i*PI/5-PI/2+spin,k=i%2?r*.47:r
       ctx.lineTo(x+k*cos(u),y+k*sin(u))
     }
     ctx.closePath();ctx.fillStyle=color;ctx.fill()
   }
   function txt(s,x,y,n,col=paper){
     ctx.font=n+'px Sport, Arial';ctx.fillStyle=col;ctx.textAlign='center';ctx.fillText(s,x,y)
   }
   function spark(x,y){burst={x,y,t:time}}
   function glitter(){
     if(!burst||time-burst.t>.78)return
     const age=(time-burst.t)/.78
     for(let i=0;i<16;i++){
       const a=i*tau/16,d=58+76*age*(1+i%4*.19)
       star(burst.x+cos(a)*d,burst.y+sin(a)*d+52*age*age,10*(1-age),[honey,aqua,paper][i%3],age*3)
     }
   }
   function backdrop(){
     const sky=ctx.createLinearGradient(0,0,0,H)
     sky.addColorStop(0,'#252044');sky.addColorStop(.75,'#db536b');sky.addColorStop(1,'#fca053')
     box(0,0,W,H,sky)
     for(let i=0;i<37;i++){
       const x=i*71%W,y=i*53%221
       star(x,y,1.4+1.2*sin(4*time+i),'#ffe9bf')
     }
     circle(104,201,72,'#ffc572')
     for(let j=0;j<2;j++)for(let i=0;i<22;i++){
       const x=i*36-j*14,y=270-((i*63+13*j)%107)+j*42
       box(x,y,36,H-y,j?'#29234c':'#713251')
       for(let n=0;n<4;n++)if((i*n+1)%3)box(x+8+n%2*13,y+9+floor(n/2)*14,6,7,'#ffbf7688')
     }
     for(let i=0;i<20;i++){
       let x=i*38
       box(x,0,38,25,i%2?paper:cherry);circle(x+19,24,19,i%2?paper:cherry)
       circle(x+19,31,5.5,(i+floor(time*4))%3?honey:'#fff')
     }
   }
   function pos(i){
     const t=time-down[i]
     return {x:((i*176+84+time*157)%880)-60,y:199+17*sin(2.6*time+i*2.6),fall:t<1.05}
   }
   function gallery(){
     box(363,44,34,268,'#fff9bd26')
     for(let j=0;j<2;j++){
       const col=j?'#175173':'#217f89',top=j?273:253
       box(0,top,W,H-top,col)
       for(let n=-1;n<17;n++)circle(n*54+time*(j?47:33)%54,top,28,col)
       if(!j)for(let i=0;i<5;i++){
         const p=pos(i);if(p.fall)continue
         ctx.save();ctx.translate(p.x,p.y)
         circle(30,-29,27,'#ffb433');circle(40,-36,5,dark)
         box(48,-27,25,12,'#eb5839')
         circle(0,6,53,'#ffd152')
         for(let [r,c] of [[43,cherry],[33,paper],[23,cherry],[12,paper]])circle(0,0,r,c)
         ctx.restore()
       }
     }
     for(let i=0;i<16;i++)box(i*56+(time*48)%56-32,297+(i%3)*10,30,4,'#5ac4c4')
     box(0,331,W,59,dark)
     for(let i=0;i<9;i++){
       circle(133+i*62,361,17,i<shots?paper:'#443956')
       if(i<shots)star(133+i*62,361,11,cherry)
     }
     const mid=pos(marker)
     let col=abs(mid.x-W/2)<51&&!mid.fall?aqua:paper
     ctx.strokeStyle=col;ctx.lineWidth=5;ctx.beginPath();ctx.arc(W/2,199,61,0,tau);ctx.stroke()
     for(let j of [-1,1]){
       box(W/2+j*64-2,187,4,24,col)
       box(W/2-2,199+j*64-11,4,22,col)
     }
     ctx.beginPath();ctx.moveTo(W/2-13,84);ctx.lineTo(W/2+13,84);ctx.lineTo(W/2,106);ctx.fillStyle=col;ctx.fill()
     if(hit&&time-hit.t<.4){
       const u=min(1,(time-hit.t)*7)
       circle(W/2*(1-u)+hit.x*u,362*(1-u)+hit.y*u-170*u*(1-u),16-u*7,paper)
       if(!hit.ok&&u===1)txt('¡CASI!',W/2,110,43)
     }
   }
   const force=()=>1-abs(1-(time*1.04)%2),green=.79,tolerance=.104
   function tower(){
     const v=flight?.value??force(),t=flight?time-flight.t:-1
     const phase=min(1,max(0,(t-.155)/.85)),move=flight?4*phase*(1-phase)*flight.travel:0
     box(0,287,W,103,dark)
     box(461,71,79,215,navyColor);box(494,85,12,194,paper)
     for(let j=0;j<9;j++)for(let s of [-1,1])box(491+(s>0?22:-22),266-j*19,18,6,j>6?aqua:honey)
     box(156,258,388,24,'#553356');box(182,236,94,24,cherry)
     circle(230,235,14,honey);box(219,237,21,16,honey)
     box(466,255-move,68,18,cherry);box(466,255-move,68,5,paper)
     ctx.save()
     ctx.translate(500,79)
     if(flight?.win&&phase>.48)ctx.rotate(.19*sin(t*47)*(1-phase))
     circle(0,-23,11,paper);circle(0,0,32,honey);box(-32,0,64,25,honey);box(-44,19,88,11,paper);circle(0,32,8,honey)
     ctx.restore()
     ctx.save();ctx.translate(99,197)
     const swing=t<0?0:min(1,t/.155)*max(0,1-max(0,t-.2)*2.5)
     ctx.rotate(-.86+.86*swing);box(-30,-8,170,16,honey)
     box(98,-31,66,62,navyColor);box(94,-41,74,15,cherry);box(94,26,74,15,cherry)
     box(105,-24,11,48,'#fff3ce6b')
     ctx.restore()
     for(let i=0;i<8;i++)star(663+28*sin(i*1.28),68+i*26,9,[aqua,honey][i%2],time+i)
     box(49,314,662,41,'#35325b')
     for(let i=0;i<56;i++){
       let b=abs(i/55-green)
       box(56+i*11.62,320,9.58,29,b<tolerance?aqua:b<.204?honey:cherry)
     }
     const X=56+v*648
     box(X-5,305,10,61,paper);circle(X,308,9,paper)
     if(flight&&!flight.win&&t>.5)txt(flight.value<green?'¡MÁS FUERTE!':'¡TE PASASTE!',211,91,38)
   }
   const navyColor='#283454'
   function action(x=null,y=null){
     if(session!==game)return
     if(final){reset();return}
     if(flight||shots<=0||hit&&time-hit.t<.21||points>=5)return
     if(shots===(ducks?9:3))say?.('Vos','¡Qué divertido! Jugaría todo el día.')
     if(ducks){
       let found=-1,best=1e4
       for(let i=0;i<5;i++){
         const p=pos(i);if(p.fall)continue
         const d=x==null?abs(p.x-W/2):hypot(p.x-x,p.y-y)
         if(d<best){best=d;found=i}
       }
       const ok=found>=0&&best<=(x==null?51:58),p=ok?pos(found):{x:x??W/2,y:y??199}
       hit={...p,ok,t:time};shots--
       if(ok){points++;down[found]=time;spark(p.x,p.y);sound(942,1280,.11)}
       else sound(164,77,.15)
     }else{
       const v=force(),delta=abs(green-v),win=delta<=tolerance
       flight={value:v,t:time,win,travel:win?145:125*max(.21,1-delta)}
       shots--;button.disabled=true
     }
     update()
   }
   function tick(ms){
     if(session!==game)return
     if($('sdSheet').hidden){cancel();return}
     if(prev!==undefined)time+=min(.08,max(0,(ms-prev)*.001))
     prev=ms
     if(ducks){
       let best=Infinity
       for(let i=0;i<5;i++){
         const p=pos(i),delta=abs(p.x-W/2)
         if(!p.fall&&delta<best){marker=i;best=delta}
       }
       if(!final&&hit&&time-hit.t>.46&&(points>=5||!shots))end(points>=5)
     }else if(flight){
       const t=time-flight.t
       if(t>.155&&!flight.hit){flight.hit=true;sound(136,42,.22,.16)}
       if(t>.55&&flight.win&&!points){
         points=1;spark(500,103);sound(1450,1442,.69,.13);sound(3002,2995,.43,.045);update()
       }
       if(t>1.06){
         flight=null;button.disabled=false
         if(points||!shots)end(!!points)
       }
     }
     backdrop()
     if(ducks)gallery();else tower()
     glitter()
     if(final){
       box(0,0,W,H,'#151027cf')
       txt(final.won?'¡GANASTE!':'¡OTRA VUELTA!',W/2,235,92,final.won?aqua:paper)
       if(final.won)for(let i=0;i<46;i++)star(i*91%W,((time-final.t)*109+i*37)%490-60,9+i%6,[honey,paper,aqua,cherry][i%4],i+time*2)
     }
     game.frame=requestAnimationFrame(tick)
   }
   game.key=e=>{
     if(session!==game||e.metaKey||e.ctrlKey||e.altKey)return
     if(!['Space','Enter'].includes(e.code)||e.target===$('sdClose'))return
     e.preventDefault();e.stopPropagation()
     if(!e.repeat)action()
   }
   window.addEventListener('keydown',game.key,true)
   can.onpointerdown=e=>{
     e.preventDefault()
     const r=can.getBoundingClientRect()
     action((e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height)
   }
   button.onclick=()=>action()
   reset();tick(performance.now())
 }
 return {mount,draw,offers,cancel,target:key=>targets[key]}
}
