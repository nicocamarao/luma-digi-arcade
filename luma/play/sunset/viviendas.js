// Sunset Drive · viviendas de barrio. Recreaciones jugables, sin planos privados.
// El catastro sitúa la entrada exterior. Solo el programa de los dos niveles del
// apto. 1 surge de la descripción aportada. Escala, muebles y anexos son de juego.
function buildVivienda(A){
 const {T,scene,camera:cam,vivienda}=A
 const {PI,sin,cos,abs,hypot,min,max,ceil}=Math, clamp=(n,a,b)=>max(a,min(b,n))
 const duplex=vivienda==='aramburu', old=vivienda==='millan'
 const [name,wall,sea,warm,wood]={
   aramburu:['Aramburú 1481',0xffefd8,0x32777a,0xdd7b4e,0xb97747],
   millan:['Millán 2585 bis',0xf3e2ce,0x285571,0xc96043,0x99603e],
   martinez:['Martínez 1708',0xf7ddbd,0x346c59,0xc27146,0xac7149]
 }[vivienda]
 const white=0xfff6e5,light=0xe9ceb0,ink=0x273136,dark=0x6e452f,gold=0xd59d4e
 const W=5.35,Z=5.65,rear=-6.2,back=-1.85,south=8.55,west=-11.95
 const ceiling=old?3.54:3.12, rise=3.22,run=5,upper=W*2+run,stairZ=3.26,half=1.01
 const spawn={x:0,z:4.57,yaw:0},exit={x:0,z:8.038}
 const spots=[],blocks=[],owned=new T.Group()
 owned.name='Viviendas · '+name;scene.add(owned)
 const sky=new T.HemisphereLight(0xfff7ef,0xe3baa6,1.88),sun=new T.DirectionalLight(0xffdaa9,1.75)
 sun.position.set(-8,10,4);owned.add(sky,sun)
 scene.background=new T.Color(0xffdbb4)
 const cube=new T.BoxGeometry(),cyl=new T.CylinderGeometry(1,1,1,16),orb=new T.SphereGeometry(1,12,8),shade=new T.CylinderGeometry(.6,1,1,12)
 const matte=new T.MeshStandardMaterial({roughness:.8}),glow=new T.MeshBasicMaterial({toneMapped:false})
 const batches=new Map(),maps=new Map()
 let floorY=0,seed=duplex?1481:old?2585:1708
 const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 function shape(g,c,x,y,z,w,h,d,rx=0,ry=0,rz=0,m=matte){
   const id=g.id+'/'+m.id
   if(!batches.has(id))batches.set(id,{g,m,list:[]})
   const matrix=new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ'))
   matrix.scale(new T.Vector3(w,h,d));matrix.setPosition(x,y+floorY,z)
   batches.get(id).list.push([matrix,new T.Color(c)])
 }
 const box=(...v)=>shape(cube,...v),ball=(...v)=>shape(orb,...v)
 const disk=(c,x,y,z,r,h)=>shape(cyl,c,x,y,z,r,h,r)
 function material(key,w,h,draw,lit=false){
   if(maps.has(key))return maps.get(key)
   const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
   draw(canvas.getContext('2d'),w,h)
   const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
   map.wrapS=map.wrapT=T.RepeatWrapping
   const m=lit?new T.MeshStandardMaterial({map,roughness:.88}):new T.MeshBasicMaterial({map,toneMapped:false})
   maps.set(key,m);return m
 }
 function panel(mat,x,y,z,w,h,rot=0,flat=false,tile=0){
   const g=new T.PlaneGeometry(w,h),o=new T.Mesh(g,mat)
   if(tile){
     const a=g.getAttribute('uv')
     for(let i=0;i<a.count;i++)a.setXY(i,a.getX(i)*w/tile,a.getY(i)*h/tile)
   }
   o.position.set(x,y+floorY,z);o.rotation.set(flat?-PI/2:0,rot,0,'YXZ')
   owned.add(o)
 }
 const parquet=material('parquet',512,512,(g,w,h)=>{
   g.fillStyle='#875a3f';g.fillRect(0,0,w,h)
   for(let j=0;j<16;j++){
     const phase=j%3*84
     for(let i=-1;i<2;i++){
       const x=i*256+phase,y=j*32
       g.fillStyle='hsl('+(old?24:28)+' 44% '+(52+random()*15)+'%)';g.fillRect(x,y,255,31)
       for(let k=0;k<38;k++){
         g.fillStyle=k%2?'#ffffff12':'#47281712'
         g.fillRect(x+random()*115,y+random()*30,20+random()*116,.9)
       }
     }
   }
 },true)
 const mosaic=material('mosaico',256,256,(g,w,h)=>{
   g.fillStyle='#f1d9af';g.fillRect(0,0,w,h)
   g.translate(128,128)
   for(let k=0;k<4;k++){
     g.rotate(PI/2)
     g.fillStyle=old?'#2f5667':'#357170'
     g.beginPath();g.moveTo(-128,-128);g.lineTo(-50,-128);g.lineTo(-128,-50);g.fill()
     g.fillStyle='#c46b49';g.beginPath();g.arc(-68,-68,26,0,2*PI);g.fill()
     g.fillStyle='#5b795b';g.beginPath();g.ellipse(0,63,18,48,0,0,2*PI);g.fill()
   }
   g.strokeStyle='#c9a885';g.lineWidth=6;g.strokeRect(-128,-128,256,256)
 },true)
 const view=material('mirador',512,384,(g,w,h)=>{
   const grad=g.createLinearGradient(0,0,0,h)
   grad.addColorStop(0,'#78b9c6');grad.addColorStop(.5,'#ffd9b5');grad.addColorStop(1,'#ef9e72')
   g.fillStyle=grad;g.fillRect(0,0,w,h)
   g.fillStyle='#fff6bd';g.beginPath();g.arc(357,149,42,0,PI*2);g.fill()
   for(let j=0;j<2;j++)for(let i=0;i<12;i++){
     const x=i*48-24*j,y=184+random()*84+j*48
     g.fillStyle=j?'#95695e':'#c38c78';g.fillRect(x,y,50,h-y)
     g.fillRect(x+20,y-15,17,17)
     g.fillStyle='#ffe0a4'
     for(let k=0;k<3;k++)if(random()>.24)g.fillRect(x+6+14*k,y+12,6,16)
   }
   for(let i=0;i<48;i++){
     g.fillStyle=i%2?'#577863':'#38635a'
     g.beginPath();g.arc(random()*w,339+random()*45,15+random()*34,0,2*PI);g.fill()
   }
 })
 function sign(text,x,z,width,y=2.55,rot=0){
   const mat=material('cartel'+text,512,98,(g,w,h)=>{
     g.fillStyle='#234550';g.fillRect(0,0,w,h);g.strokeStyle='#e1ae67';g.lineWidth=4;g.strokeRect(6,6,w-12,h-12)
     g.fillStyle='#fff1ce';g.textAlign='center';g.textBaseline='middle';g.font='700 52px sans-serif';g.fillText(text,w/2,h/2+2,w-42)
   })
   panel(mat,x,y,z,width,.32,rot)
 }
 function block(x,z,w,d,h=1){
   blocks.push({x,z,a:w/2,b:d/2,h,y:floorY})
 }
 function floor(x0,z0,x1,z1,mat=parquet,y=0,size=3.15){
   const w=x1-x0,d=z1-z0
   panel(mat,x0+w/2,y,z0+d/2,w,d,0,true,size)
 }
 function wallAt(x,z,w,d,c=wall){
   box(c,x,ceiling/2,z,w,ceiling,d)
   box(old?dark:light,x,.09,z,w+.04,.18,d+.04)
   box(white,x,ceiling-.16,z,w+.085,.12,d+.085)
   block(x,z,w,d,ceiling)
 }
 function span(x1,x2,z,c){if(x2>x1)wallAt((x1+x2)*.5,z,x2-x1,.14,c)}
 function side(x,z1,z2,c){if(z2>z1)wallAt(x,(z1+z2)*.5,.14,z2-z1,c)}
 function frame(x,z,w=1.4,rot=false){
   const b=(c,a,y,l,h)=>box(c,x+(rot?0:a),y,z+(rot?a:0),rot?.21:l,h,rot?l:.21)
   b(wall,0,(ceiling+2.3)/2,w,ceiling-2.3)
   b(wood,0,2.28,w+.18,.13)
   for(const s of [-1,1])b(wood,w*s*.5,1.14,.095,2.28)
   b(gold,0,.014,w,.025)
 }
 function partition(x1,x2,z,doors,c){
   let a=x1
   for(const [x,w] of doors){
     span(a,x-w/2,z,c);frame(x,z,w);a=x+w/2
   }
   span(a,x2,z,c)
 }
 function windowAt(x,z,w,rot=0,blind=false){
   const c=cos(rot),s=sin(rot)
   const b=(color,a,y,t,width,h,d)=>box(color,x+c*a+s*t,y,z-s*a+c*t,width,h,d,0,rot)
   panel(view,x+s*.084,1.7,z+c*.084,w,1.71,rot)
   for(const u of [-1,0,1])b(white,u*w/2,1.7,.109,.057,1.78,.073)
   for(const y of [.85,2.12,2.55])b(white,0,y,.11,w+.14,.064,.077)
   b(light,0,.79,.14,w+.24,.08,.25)
   if(blind){
     b(gold,0,2.68,.155,w+.33,.045,.045)
     for(const d of [-1,1])for(let i=0;i<4;i++)b(i%2?0xe0b88e:0xeed5b8,d*(w*.5-.05*i),1.63,.193+i%2*.034,.079,2.05,.063)
   }
 }
 function art(x,z,w,rot=0){
   const mat=material('estampa',512,360,(g,w,h)=>{
     g.fillStyle='#f6d8ae';g.fillRect(0,0,w,h)
     g.fillStyle='#e0683c';g.beginPath();g.arc(175,148,89,0,2*PI);g.fill()
     for(let i=0;i<19;i++){
       g.fillStyle=i%2?'#407d77':'#254962';g.fillRect(i*29,178+sin(i*.94)*33,25,220)
     }
     g.fillStyle='#8cc2b4';g.fillRect(0,254,w,78)
     for(let i=0;i<17;i++){g.fillStyle='#f8dfb1';g.fillRect(random()*w,262+random()*54,38,4)}
     g.strokeStyle='#683e33';g.lineWidth=24;g.strokeRect(0,0,w,h)
   })
   panel(mat,x+sin(rot)*.091,1.75,z+cos(rot)*.091,w,w*.70,rot)
 }
 function lamp(x,z,y=2.71){
   shape(cyl,ink,x,(ceiling+y)/2,z,.011,ceiling-y,.011)
   shape(shade,gold,x,y,z,.25,.25,.25)
   shape(orb,0xffe29d,x,y-.12,z,.184,.069,.184,0,0,0,glow)
 }
 function plant(x,z,s=1){
   shape(shade,warm,x,.18*s,z,.235*s,.36*s,.235*s,PI)
   disk(dark,x,.37*s,z,.209*s,.028*s)
   for(let i=0;i<12;i++){
     const t=2.4*i,h=s*(.32+random()*.41)
     ball(i%2?0x3c805e:0x265448,x+sin(t)*s*.18,.34*s+.5*h,z+cos(t)*s*.18,.091*s,h*.58,.037*s,.58,t)
   }
   block(x,z,.43*s,.43*s)
 }
 function rug(x,z,w,d,c){
   box(c,x,.012,z,w,.023,d)
   for(const s of [-1,1]){
     box(light,x,.025,z+s*(d/2-.14),w-.18,.008,.045)
     for(let j=-4;j<=4;j++)box(light,x+j*w*.098,.025,z+s*(d/2-.24),.073,.008,.073,0,PI/4)
   }
 }
 function legs(x,z,w,d,h){
   for(const i of [-1,1])for(const j of [-1,1])box(dark,x+w*.43*i,h/2,z+d*.43*j,.058,h,.058)
 }
 function dining(x,z,long=false){
   const d=long?2.38:1.53
   legs(x,z,.97,d,.77);box(wood,x,.78,z,1.04,.082,d)
   for(const s of [-1,1])for(const r of (long?[-1,0,1]:[-.5,.5])){
     const X=x+s*.79,Z=z+r*.75
     legs(X,Z,.43,.4,.415);box(warm,X,.46,Z,.49,.09,.48)
     box(wood,X+s*.225,.69,Z,.071,.56,.48)
     disk(white,x+s*.305,.833,Z,.143,.021)
     disk(0xe4d1b7,x+s*.305,.845,Z,.115,.009)
   }
   disk(0xe8c997,x,.862,z,.166,.08)
   for(let i=0;i<4;i++)ball(i===0?0x73ab58:0xe78731,x+.085*cos(i*1.7),.951,z+.075*sin(i*1.7),.069,.069,.07)
   lamp(x,z,2.473);block(x,z,2.09,d)
 }
 function couch(x,z,w=2.66){
   legs(x,z,w-.13,.78,.22)
   box(sea,x,.3,z,w,.28,.86);box(sea,x,.72,z-.346,w,.77,.24,-.11)
   for(const i of [-1,1]){
     box(sea,x+i*(w/2-.09),.51,z,.19,.54,.93)
     box(sea,x+i*(w*.25-.04),.48,z+.05,w*.5-.2,.19,.73)
     box(i<0?gold:white,x+i*(w/2-.5),.77,z-.105,.44,.45,.18,-.21,0,-i*.19)
   }
   block(x,z,w,.94)
 }
 function cabinet(x,z,w=1.65){
   box(wood,x,.41,z,w,.79,.45)
   for(let i=-1;i<2;i++){
     box(light,x+i*w/3,.42,z-.233,w/3-.03,.68,.032)
     box(gold,x+i*w/3,.68,z-.269,.13,.034,.042)
   }
   for(let k=0;k<6;k++)box([sea,warm,white][k%3],x+w*.2+.052*k,.943,z,.05,.26+.035*(k%3),.167)
   block(x,z,w,.51)
 }
 function kitchen(x,z){
   // Mesada integrada, cocina, pileta y heladera sobre la pared izquierda.
   const X=x+.46
   box(sea,X,.445,z,.76,.89,2.42);box(white,X,.923,z,.821,.084,2.5)
   block(X,z,.84,2.53)
   for(let i=-2;i<=2;i++){
     box(sea,X+.388,.47,z+i*.48,.045,.775,.46)
     box(gold,X+.428,.76,z+i*.48,.036,.025,.189)
     box(light,X-.119,1.996,z+i*.48,.482,.798,.462)
     box(dark,X+.15,1.69,z+i*.48,.032,.033,.15)
   }
   for(let i=0;i<4;i++)for(let k=0;k<15;k++)box((i+k)%4===0?0x64a193:0xebdec6,x+.083,1.04+.148*i,z-1.11+k*.16,.026,.143,.155)
   box(ink,X,.978,z-.68,.63,.032,.79)
   for(let i of [-1,1])for(let j of [-1,1])disk(0x7d8282,X+i*.14,1,z-.68+j*.176,.105,.012)
   box(ink,X+.42,.46,z-.68,.075,.55,.738);box(0xd2dedb,X+.47,.694,z-.68,.075,.041,.62)
   box(0x809fa8,X,.969,z+.62,.515,.022,.71)
   box(0xb9c9ca,X-.21,1.096,z+.62,.044,.27,.044);box(0xb9c9ca,X-.11,1.23,z+.62,.23,.04,.04)
   box(0xdfe8dd,X,1,z+1.67,.8,2,.805);block(X,z+1.67,.84,.84,2)
   box(ink,X+.41,1.43,z+1.67,.025,.027,.78);box(ink,X+.43,1.17,z+1.36,.045,.39,.046)
 }
 function bed(x,z,c){
   box(wood,x,.28,z,1.62,.43,2.14);box(wood,x,.64,z-1.04,1.7,1.16,.1)
   box(white,x,.54,z,1.63,.19,2.12)
   box(c,x,.675,z+.257,1.66,.113,1.52)
   box(light,x,.741,z-.323,1.675,.045,.26)
   for(const s of [-1,1])ball(white,x+s*.39,.713,z-.765,.355,.115,.222,-.1)
   block(x,z,1.7,2.18)
 }
 function bath(x,z,d){
   box(0xb4cdc3,x,.027,z+d/2,2.7,.048,d-.15)
   for(let j=1;j<7;j++)box(white,x,.053,z+j*d/7,2.7,.005,.016)
   for(let j=-2;j<=2;j++)box(white,x+j*.48,.055,z+d/2,.015,.006,d-.14)
   box(white,x-.69,.131,z+.71,1.15,.18,1.23);block(x-.69,z+.71,1.16,1.23)
   for(const k of [-1,1])box(ink,x-.69+k*.56,1.09,z+1.28,.035,2.17,.034)
   box(ink,x-.69,2.156,z+1.28,1.15,.044,.032)
   box(0x718d9b,x-.71,1.23,z+.147,.038,1.62,.06);box(ink,x-.71,2.051,z+.27,.032,.055,.33)
   disk(ink,x-.71,1.992,z+.453,.134,.034)
   box(white,x+.685,.594,z+.273,.59,.88,.285)
   ball(white,x+.685,.295,z+.579,.298,.257,.434);ball(0x93bbbd,x+.685,.557,z+.576,.218,.018,.311)
   block(x+.68,z+.54,.64,.995)
   const u=z+d-.93
   box(wood,x+1.037,.452,u,.565,.74,.941);box(white,x+1.037,.867,u,.594,.117,.985)
   box(0xb4dae0,x+1.051,.93,u,.37,.018,.673);box(ink,x+1.25,1.017,u,.053,.192,.054)
   box(dark,x+1.289,1.655,u,.084,.894,.86);box(0xb3d3d7,x+1.226,1.666,u,.026,.795,.776)
   block(x+1.037,u,.62,1)
   lamp(x,z+1.86)
 }
 // Accesos a ambos apartamentos por una galería común. Los umbrales tienen
 // aberturas reales, de modo que también los recorre el piloto automático.
 function unitRooms(x,top){
   partition(x-W,x+W,back,[[x-2.41,1.39],[x,1.32],[x+2.41,1.39]],top?0xf7e1c5:wall)
   for(const i of [-1,1]){
     side(x+1.42*i,rear,back)
     windowAt(x+2.53*i,rear,1.37,0,true)
     const X=x+i*3.98
     bed(X,rear+1.39,(i<0)!==top?warm:sea)
     rug(x+i*2.38,-4.15,1.12,2.18,i<0?sea:warm)
     art(X,rear,1.14)
     const cabinetX=x+i*4.27
     cabinet(cabinetX,back-.335,1.51)
     lamp(x+i*3.2,-3.58)
     sign('Dormitorio',x+i*2.41,back+.127,1.29)
   }
   sign('Baño',x,back+.127,1.02)
   bath(x,rear,back-rear)
 }
 function exterior(x,top){
   floor(x-W,rear,x+W,Z)
   span(x-W,x+W,rear)
   if(top){
     span(x-W,x+W,Z)
     side(x+W,rear,Z)
   }else{
     side(x-W,rear,Z)
     partition(x-W,x+W,Z,[[x,1.91]])
   }
   // El único tramo descubierto se reserva al patio.
   if(!top){
     box(white,x+1.22,ceiling+.04,(Z+rear)/2,W*2-2.44,.08,Z-rear)
     box(white,x-4.13,ceiling+.04,(back+rear)/2,2.44,.08,back-rear)
     box(white,x-4.13,ceiling+.04,(Z+1.6)/2,2.44,.08,Z-1.6)
   }else box(white,x,ceiling+.04,(Z+rear)/2,W*2,.08,Z-rear)
   const X=x+(top?-W:W)
   side(X,rear,stairZ-half);side(X,stairZ+half,Z)
   unitRooms(x,top)
 }
 function patio(){
   const x=-2.91
   side(x,back,-.85);side(x,.65,1.6);frame(x,-.1,1.5,true)
   span(-W,x,1.6)
   floor(-W,back,x,1.6,mosaic,.01,.48)
   windowAt(-W,-.17,2.64,PI/2)
   plant(-4.79,-1.25,1.41);plant(-4.72,1.11,.85);plant(-3.58,1.13,.72)
   for(let j=0;j<7;j++)box(wood,-4.13,ceiling-.135,-1.48+j*.471,2.42,.121,.059)
   for(let j=0;j<6;j++)box(0xffdda0,-4.02,.022,-1.21+j*.47,1.87,.009,.138,0,-.07)
   sign('Patio',x+.13,-.11,1.12,2.535,PI/2)
 }
 function main(){
   exterior(0,false)
   patio()
   kitchen(-W,3.04)
   dining(-1.92,3.42)
   couch(2.17,-.012)
   rug(2.28,1.38,3.04,1.57,warm)
   legs(2.36,1.35,1.37,.611,.39)
   box(wood,2.36,.415,1.35,1.407,.058,.676);block(2.36,1.35,1.421,.69)
   box(sea,2.12,.461,1.35,.215,.043,.325,0,.35)
   disk(0x875232,2.68,.515,1.38,.082,.125)
   shape(cyl,0xa6acad,2.701,.645,1.38,.011,.215,.011,0,0,-.287)
   cabinet(2.74,5.292,2.12)
   box(ink,2.68,1.73,5.49,1.95,1.17,.09)
   panel(view,2.68,1.73,5.433,1.84,1.065,PI)
   plant(4.64,4.986,.951)
   art(W,-.243,1.93,-PI/2)
   sign('Apto. 1 · Dúplex',0,Z+.126,1.967)
   lamp(2.4,2.606)
 }
 function second(){
   const x=west+2.226,z=-3.866,join=-8.202,bathX=-6.776
   floor(west,z,-W,Z)
   box(white,(west-W)*.5,ceiling+.04,(Z+z)*.5,-W-west,.08,Z-z)
   side(west,z,Z);span(west,-W,z)
   partition(west,-W,Z,[[x,1.72]])
   partition(west,-W,-.454,[[x+.347,1.295],[bathX,1.286]])
   side(join,z,-.454)
   bed(west+1.104,z+1.272,sea);windowAt(x+.46,z,1.178)
   bath(bathX,z,-.454-z)
   kitchen(west,2.435)
   couch(-6.989,1.295,2.283)
   rug(-6.982,2.642,2.26,1.44,warm)
   dining(-7.356,3.856)
   art(-W,1.137,1.85,-PI/2);windowAt(-W,4.162,1.967,-PI/2)
   plant(-5.98,5.07,.875)
   sign('Apto. de la galería',x,Z+.127,2.04)
 }
 function gallery(){
   floor(west,Z,W,south,mosaic,0,.57)
   box(white,(W+west)*.5,ceiling+.04,(Z+south)*.5,W-west,.08,south-Z)
   side(west,Z,south);side(W,Z,south)
   span(west,W,south,0xe9c9a3)
   box(sea,0,1.16,south-.122,1.645,2.316,.089)
   for(const i of [-1,1]){
     box(wood,i*.89,1.19,south-.124,.142,2.4,.146)
     for(let j=0;j<4;j++)box(light,i*(.131+j*.18),1.656,south-.177,.032,1.026,.022)
   }
   ball(gold,.656,1.033,south-.24,.062,.062,.069)
   sign('Salida',0,south-.19,1.376,2.559,PI)
   for(const x of [-9.676,-5.317,-2.545,2.97])windowAt(x,south,x===-2.545?1.71:2.635,PI)
   for(const x of [-9.694,-4.658,.008,3.821])lamp(x,7.142)
   for(const x of [4.666,-11.35,-6.189,-1.573])plant(x,6.216,1.14)
   art(-3.546,Z,1.58)
   sign(name,2.55,Z+.089,2.632,1.966)
   sign('Recreación',2.55,Z+.089,1.778,1.529)
 }
 // Se despliega el piso alto al final del tramo, detrás de medianeras opacas.
 // Así el motor 2D conserva x/z distintos en red y la subida es transitable.
 function stairs(){
   const x0=W,x1=x0+run,n=18,dx=run/n,dy=rise/n
   for(let i=0;i<n;i++){
     const x=x0+(i+.5)*dx,y=(i+1)*dy
     box(light,x,y*.5-.024,stairZ,dx+.006,y,2*half)
     box(wood,x,y-.025,stairZ,dx+.024,.054,2*half)
     box(gold,x-.5*dx,y-.038,stairZ,.025,.044,2*half)
   }
   for(const i of [-1,1]){
     const z=stairZ+half*i
     box(wall,x0+run/2,(rise+ceiling)/2,z,run+.032,rise+ceiling,.148)
     block(x0+run/2,z,run+.04,.15,rise+ceiling)
     box(dark,x0+run/2,rise/2+1,z-.15*i,hypot(run,rise),.071,.081,0,0,Math.atan2(rise,run))
     for(let j=0;j<5;j++)box(gold,x0+.5+j,(j+.5)*rise/run+.982,z-.095*i,.053,.083,.166)
   }
   box(white,x0+run/2,ceiling+rise/2+.04,stairZ,hypot(run,rise),.081,half*2,0,0,Math.atan2(rise,run))
   sign('Planta alta',W-.096,1.67,1.325,1.776,-PI/2)
   floorY=rise
   exterior(upper,true)
   dining(upper-.57,1.664,true)
   cabinet(upper+.71,5.324,2.837)
   windowAt(upper-2.96,Z,2.754,PI,true)
   art(upper+.731,Z,1.561,PI)
   windowAt(upper+W,2.315,3.072,-PI/2,true)
   for(const z of [-.674,4.525])plant(upper+4.49,z,1.33)
   rug(upper+2.585,1.915,1.908,2.42,sea)
   sign('Planta baja',x1+.096,1.684,1.325,1.776,PI/2)
   floorY=0
   if(A.mover)for(const up of [true,false]){
     const p={x:up?x1+.895:x0-.895,z:stairZ,yaw:up?PI/2:-PI/2}
     spots.push({id:up?'escaleraSubir':'escaleraBajar',label:up?'Subir al comedor':'Bajar al living',
       x:up?x0-.33:x1+.33,z:stairZ,action:()=>{A.mover(p);A.toast(up?'Apto. 1 · Planta alta':'Apto. 1 · Planta baja')}})
   }
 }
 // Proporciones de las parcelas que usa Kiri (metros, simplificación del
 // polígono). La distribución de los ambientes y las unidades es artística.
 // Frente de 6,7 m y fondo irregular en Millán, 7,8 x 17,3 m en Martínez.
 const narrowWidth=old?6.68:7.8,narrowDepth=old?40.7:17.28
 const right=.785,divider=-.785,left=right-narrowWidth
 const unitDepth=old?12.98:8.64,gap=old?5.27:0
 const farZ=south-narrowDepth,front2=south-unitDepth-gap
 const bounds=duplex?[west,upper+W,rear,south]:[left,right,farZ,south]
 function flat(front,i){
   const rearZ=front-unitDepth,divide=divider-2.83,middle=rearZ+(old?3.86:3.31)
   const baño=divider-1.416,bedX=(left+divide)*.5,door=front-1.85
   floor(left,rearZ,divider,front)
   box(white,(divider+left)/2,ceiling+.04,(front+rearZ)/2,divider-left,.08,unitDepth)
   side(left,rearZ,front)
   side(divider,rearZ,door-.768);side(divider,door+.768,front);frame(divider,door,1.536,true)
   span(left,divider,rearZ)
   if(i===0||gap)span(left,divider,front)
   side(divide,rearZ,middle)
   partition(left,divider,middle,[[bedX,1.345],[baño,1.256]])
   bed(bedX,rearZ+1.314,i===0?warm:sea)
   art(bedX,rearZ,1.23)
   bath(baño,rearZ,middle-rearZ)
   lamp(bedX,rearZ+2.16)
   sign(i?'Apto. del fondo':old?'2585 bis':'Apto. del frente',divider+.128,door,1.78,2.574,PI/2)
   sign('Baño',baño,middle+.128,1)
   sign('Dormitorio',bedX,middle+.128,1.215)
   kitchen(left,middle+1.364)
   const x=divider-1.463,z=middle+(old?1.927:1.562)
   couch(x,z,2.035);rug(x,z+1.096,2.07,1.17,warm)
   dining(left+2.138,front-1.187)
   if(old){
     legs(x,z+1.248,1.1,.51,.416)
     box(wood,x,.45,z+1.248,1.135,.056,.607);block(x,z+1.248,1.146,.618)
     plant(left+.673,front-1.321,1.178)
     windowAt(left,front-3.665,2.42,PI/2,true)
     lamp(x,z+.483)
   }
   windowAt(left+2.255,front,2.49,PI,true)
   art(divider,middle+1.371,1.64,-PI/2)
   lamp(0,door-.61)
   return {rearZ,front,middle,divide}
 }
 const units=[]
 function narrow(){
   spawn.yaw=-.583;spawn.x=-2.165;spawn.z=south-1.91
   floor(divider,farZ,right,south,mosaic,0,.463)
   side(right,farZ,south);span(divider,right,south)
   box(white,0,ceiling+.04,south-narrowDepth*.5,right-divider,.08,narrowDepth)
   box(sea,0,1.156,south-.109,1.278,2.315,.084)
   ball(gold,.468,1.016,south-.208,.072,.072,.056)
   sign('Salida',0,south-.152,1.18,2.583,PI)
   sign(name,right-.091,south-1.92,2.449,1.952,-PI/2)
   sign('Recreación',right-.091,south-1.92,1.72,1.51,-PI/2)
   units.push(flat(south,0),flat(front2,1))
   span(divider,right,farZ)
   for(let i=0;i<2;i++){
     const {rearZ,front}=units[i]
     for(let j=0;j<(old?3:2);j++){
       const z=rearZ+1.733+j*3.116
       art(divider,z,1.455,PI/2)
       windowAt(right,z,2.025,-PI/2)
     }
     lamp(0,(front+rearZ)/2)
   }
   if(!old)return
   const gardens=[[front2,south-unitDepth],[farZ,front2-unitDepth]]
   for(const [start,end] of gardens){
     side(left,start,end,0xc78969)
     floor(left,start,divider,end,mosaic,0,.572)
     windowAt(left,(start+end)/2,2.68,PI/2)
     for(let j=0;j<6;j++)box(wood,(left+divider)/2,ceiling-.09,start+.31+j*.711,divider-left,.125,.087)
     plant(left+.623,start+.69,1.654);plant(left+1.568,start+.629,1.27)
     plant(left+.67,end-.653,1.109);plant(divider-.667,end-.732,1.131)
     couch((divider+left)/2,start+1.637,2.178)
     rug((divider+left)/2,start+2.713,2.234,1.238,sea)
   }
   span(left,divider,farZ)
   for(let i=0;i<3;i++)plant(left+.664+1.215*i,farZ+4.78,1.539-i*.207)
   windowAt(right,farZ+3.584,3.262,-PI/2)
 }
 function narrowZone(x,z){
   if(x>divider)return name+' · Galería'
   for(const [i,u] of units.entries())if(z>=u.rearZ&&z<u.front){
     const room=z<u.middle?(x<u.divide?'Dormitorio':'Baño'):x<left+1.798&&z<u.middle+3.998?'Cocina':'Living comedor'
     return (i?'Fondo':old?'2585 bis':'Frente')+' · '+room
   }
   return name+' · Patio'
 }
 if(duplex){main();second();gallery();stairs()}else narrow()
 // Un solo lote de sombras de contacto, también en dispositivos sin shadowMap.
 const contact=material('contacto',128,128,g=>{
   for(let i=0;i<18;i++){
     g.fillStyle='rgba(55,30,17,.021)'
     g.fillRect(1+i,1+i,126-2*i,126-2*i)
   }
 })
 contact.transparent=true;contact.depthWrite=false
 const pad=new T.PlaneGeometry()
 for(const b of blocks){
   if(b.h>ceiling+.5)continue
   const above=b.h>2.8?.031:.036
   shape(pad,0xffffff,b.x,b.y+above,b.z,b.a*2+.48,b.b*2+.48,1,-PI/2,0,0,contact)
 }
 for(const {g,m,list} of batches.values()){
   const obj=new T.InstancedMesh(g,m,list.length)
   list.forEach(([mat,color],i)=>{obj.setMatrixAt(i,mat);obj.setColorAt(i,color)})
   obj.computeBoundingSphere();owned.add(obj)
 }
 batches.clear()
 A.toast(name+' · Recreación del interior',2.8)
 function height(x){return duplex?rise*clamp((x-W)/run,0,1):0}
 function zoneName(x,z){
   if(!duplex)return narrowZone(x,z)
   if(duplex&&x>W&&x<upper-W)return 'Apto. 1 · Escalera'
   const top=x>=upper-W,second=x< -W
   if(!top&&z>Z)return name+' · Galería'
   const u=top?x-upper:x
   const prefix=top?'Planta alta':second?'Galería':'Planta baja'
   let room
   if(second)room=z<-.45?(x<-8.2?'Dormitorio':'Baño'):x< -9.94?'Cocina':'Living comedor'
   else if(z<back)room=abs(u)<1.42?'Baño':u<0?'Dormitorio izq.':'Dormitorio der.'
   else room=top?'Comedor':u< -2.91&&z<1.6?'Patio':u< -3.107?'Cocina integrada':'Living comedor'
   return prefix+' · '+room
 }
 function resolve(x,z,r=.32){
   for(let k=0;k<3;k++){
     x=clamp(x,bounds[0]+r,bounds[1]-r);z=clamp(z,bounds[2]+r,bounds[3]-r)
     for(const b of blocks){
       const u=x-b.x,v=z-b.z,a=abs(u)-b.a,c=abs(v)-b.b
       if(a>=r||c>=r)continue
       if(a>0&&c>0){
         const n=hypot(a,c)
         if(n<r){x+=(u<0?-a:a)*(r/n-1);z+=(v<0?-c:c)*(r/n-1)}
       }else if(a>c)x=b.x+(u<0?-1:1)*(b.a+r)
       else z=b.z+(v<0?-1:1)*(b.b+r)
     }
   }
   return {x,z}
 }
 function camera(x,z,yaw){
   const s=sin(yaw),c=cos(yaw),y=height(x)
   // La cámara sigue el desnivel y queda siempre del lado del jugador.
   let d=3.64
   for(const b of blocks){
     if(b.h<1.62)continue
     let lo=0,hi=d
     for(const [a,v,w] of [[x-b.x,-s,b.a+.145],[z-b.z,c,b.b+.145]]){
       if(abs(v)<.0001){if(abs(a)>w)hi=-1;continue}
       const p=(-w-a)/v,q=(w-a)/v
       lo=max(lo,min(p,q));hi=min(hi,max(p,q))
     }
     if(lo<=hi)d=lo
   }
   const close=clamp((1.64-d)/1.52,0,1),xp=x-s*d,zp=z+c*d
   const slope=height(x+s*1.37)-y,first=d<.79
   if(A.hero)A.hero.visible=!first
   cam.position.set(xp,height(xp)+2.071-close*.415,zp)
   cam.lookAt(x+s*1.37,y+1.011+slope+.4*close,z-c*1.37)
   cam.fov=61+(cam.aspect<1?14:0)+close*12
   cam.updateProjectionMatrix();cam.updateMatrixWorld()
 }
 function drawMap(g){
   if(!duplex){
     g.fillStyle='#96d9ca67';g.fillRect(left,farZ,narrowWidth,narrowDepth)
     g.fillStyle='#d4976a95'
     for(const u of units)g.fillRect(left,u.rearZ,divider-left,unitDepth)
   }else{
   g.fillStyle='#e3bc9255';g.fillRect(-W,rear,2*W,Z-rear);g.fillRect(west,-3.866,-W-west,Z+3.866)
   g.fillStyle='#96d9ca67';g.fillRect(west,Z,W-west,south-Z)
     g.fillStyle='#fbdc935b';g.fillRect(upper-W,rear,2*W,Z-rear)
     for(let i=0;i<10;i++)g.fillRect(W+i*.5,stairZ-half,.29,half*2)
   }
   for(const b of blocks){
     g.fillStyle=b.h>2.5?'#ffe2b3':'#543e3e8c'
     g.fillRect(b.x-b.a,b.z-b.b,max(.173,2*b.a),max(.173,2*b.b))
   }
 }
 // Una sola grilla por visita. Los puntos de quiebre mantienen una luz mayor
 // al radio del personaje, también en las esquinas de puertas y escaleras.
 let grid
 function path(x,z,tx,tz){
   const step=.2,n=ceil((bounds[1]-bounds[0])/step)+1,h=ceil((bounds[3]-bounds[2])/step)+1
   const pt=k=>({x:bounds[0]+k%n*step,z:bounds[2]+Math.floor(k/n)*step})
   if(!grid){
     grid=new Uint8Array(n*h)
     for(let k=0;k<grid.length;k++){
       const p=pt(k),q=resolve(p.x,p.z,.396)
       if(hypot(q.x-p.x,q.z-p.z)<.001)grid[k]=1
     }
   }
   function nearest(a,b){
     let best=-1,d=Infinity
     for(let k=0;k<grid.length;k++)if(grid[k]){
       const p=pt(k),l=(a-p.x)**2+(b-p.z)**2
       if(l<d){best=k;d=l}
     }
     return best
   }
   const start=nearest(x,z),end=nearest(tx,tz),prev=new Int32Array(grid.length).fill(-1),queue=[start]
   prev[start]=start
   for(let i=0;i<queue.length&&prev[end]<0;i++){
     const k=queue[i]
     for(const j of [k+1,k-1,k+n,k-n])if(grid[j]&&prev[j]<0){prev[j]=k;queue.push(j)}
   }
   if(prev[end]<0)return [{x:tx,z:tz}]
   const nodes=[]
   for(let j=end;j!==start;j=prev[j])nodes.push(pt(j))
   const route=[],goal={x:tx,z:tz};nodes.reverse();nodes.push(goal)
   function clear(a,b){
     const n=ceil(hypot(a.x-b.x,a.z-b.z)/.1)
     for(let j=1;j<n;j++){
       const x=a.x+(b.x-a.x)*j/n,z=a.z+(b.z-a.z)*j/n,q=resolve(x,z,.365)
       if(hypot(q.x-x,q.z-z)>.001)return false
     }
     return true
   }
   let p={x,z}
   for(let i=0;i<nodes.length;){
     let j=nodes.length-1
     while(j>i&&!clear(p,nodes[j]))j--
     p=nodes[j];route.push(p);i=j+1
   }
   return route
 }
 function dispose(){
   const geos=new Set([cube,cyl,orb,shade])
   owned.traverse(o=>{if(o.geometry)geos.add(o.geometry);if(o.isInstancedMesh)o.dispose()})
   for(const g of geos)g.dispose()
   for(const m of maps.values()){m.map.dispose();m.dispose()}
   matte.dispose();glow.dispose();owned.removeFromParent()
 }
 return {spawn,exit,spots,npcs:[],height,resolve,camera,zoneName,drawMap,path,dispose,cinematic:()=>false,update(){}}
}
