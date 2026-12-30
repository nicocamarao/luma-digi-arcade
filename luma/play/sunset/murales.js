'use strict'
// Graffiti de barrio · el dibujo y las últimas paredes quedan en este navegador.
function crearMurales({T,point,open,close,crime,stop,toast,effect,state}){
 const $=id=>document.getElementById(id),button=$('sdPaint'),key='sunset.murales.1'
 const colores=['#65ffe3','#ff8757','#ffd659','#ed5491','#b29aff','#fff3d8','#20213a']
 const {hypot,sin,cos,PI}=Math
 let store=[],visible=[],loaded=false,wall=null
 function reset(){button.hidden=true;wall=null}
 function makeCanvas(){
   const c=document.createElement('canvas')
   c.width=600;c.height=340
   return c
 }
 function pintar(c,obra){
   const g=c.getContext('2d'),ink='#201833',main=colores[obra.tinta]||colores[0]
   g.clearRect(0,0,600,340);g.lineCap=g.lineJoin='round'
   function linea(ps,col,w){
     g.beginPath();g.strokeStyle=col;g.lineWidth=w;g.moveTo(ps[0],ps[1])
     if(ps.length===2)g.lineTo(ps[0]+.3,ps[1])
     for(let k=2;k<ps.length;k+=2)g.lineTo(ps[k],ps[k+1])
     g.stroke()
   }
   if(obra.base){
     let seed=43
     const rand=()=>((seed=seed*16807%2147483647)/2147483647)
     for(let j=0;j<320;j++){
       const a=rand()*2*PI,t=.7+rand()*.3
       g.fillStyle=j%2?main:ink;g.beginPath()
       g.arc(300+cos(a)*269*t,166+sin(a)*141*t,.6+rand()*3,0,PI*2);g.fill()
     }
     for(let [dx,y]of [[91,231],[136,213],[179,257],[470,232],[501,211]])linea([dx,y,dx,260+rand()*43],ink,5)
     if(obra.base===1){
       g.save();g.translate(284,183);g.rotate(-.11);g.transform(1,0,-.22,1,0,0)
       g.font='italic 1000 167px Arial Black, sans-serif';g.textAlign='center';g.textBaseline='middle'
       for(let [v,w,col]of [[17,34,ink],[3,32,'#fff1c7'],[1,21,ink]]){
         g.strokeStyle=col;g.lineWidth=w;g.strokeText('MVD',0,v,413)
       }
       const grad=g.createLinearGradient(0,-61,0,59)
       grad.addColorStop(0,'white');grad.addColorStop(.33,main);grad.addColorStop(1,'#e84072')
       g.fillStyle=grad;g.fillText('MVD',0,0,413)
       linea([-185,86,-36,74,170,70,68,89],ink,22);linea([-185,86,-36,74,170,70,68,89],main,8)
       g.restore()
     }else{
       for(let [r,color]of [[122,ink],[111,main],[90,'#ff905e'],[67,'#ffdb6c']]){
         g.fillStyle=color;g.beginPath();g.arc(300,166,r,0,PI*2);g.fill()
       }
       for(let i=0;i<3;i++){
         const line=[]
         for(let x=70+i*33;x<=530-i*29;x+=3)line.push(x,190+34*i+sin(x*.034-i*.57)*15)
         linea(line,ink,37);linea(line,i===1?main:'#fff0cc',17)
       }
       for(let [x,y] of [[134,92],[384,117],[432,62]])linea([x-33,y-5,x-15,y,x,y+14,x+10,y-4,x+35,y-13],ink,11)
     }
   }
   for(let [color,path] of obra.trazos)linea(path,colores[color],12)
 }
 function add(o,city){
   const c=makeCanvas();pintar(c,o)
   const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
   const m=new T.Mesh(new T.PlaneGeometry(2.54,1.44),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,alphaTest:.06,polygonOffset:true,polygonOffsetFactor:-1}))
   m.position.set(o.x+sin(o.a)*.285,1.56,o.z+cos(o.a)*.285);m.rotation.y=o.a
   m.renderOrder=2;city.scene.add(m);visible.push(m)
 }
 function remove(i){
   const m=visible.splice(i,1)[0];store.splice(i,1)
   m.removeFromParent();m.geometry.dispose();m.material.map.dispose();m.material.dispose()
 }
 function update(){
   const {w,city,zone,menuOpen,autoOn,trip,flight,blocked}=state()
   wall=null
   if(!city||zone!=='C'||!w||menuOpen||blocked||autoOn||w.car||w.cycleKind||w.bus||w.boarding||w.arrest||w.ended||w.helping||w.airMove||trip||flight||w.jumpH>.1){button.hidden=true;return}
   if(!loaded){
     loaded=true
     try{
       const data=JSON.parse(localStorage.getItem(key)||'[]')
       for(const o of data.slice(-32)){
         if(![o.x,o.z,o.a].every(Number.isFinite)||!Array.isArray(o.trazos))continue
         add(o,city);store.push(o)
       }
     }catch{}
   }
   const p=point()
   wall=city.muro(p.x,p.z)
   button.hidden=!wall
 }
 function edit(){
   update()
   if(!wall)return
   const o={...wall,tinta:0,base:1,trazos:[]}
   const city=state().city
   if(!open('Graffiti','MONTEVIDEO   /   ARTE CALLEJERO'))return
   stop();reset()
   const editor=document.createElement('div')
   editor.id='sdGraffiti';$('sdList').append(editor)
   const canvas=makeCanvas();canvas.setAttribute('aria-label','Dibujá con el dedo o el mouse')
   editor.append(canvas)
   function fila(cls){
     const f=document.createElement('div');f.className=cls;editor.append(f);return f
   }
   const palette=fila('sdTinta'),base=fila('sdStencil')
   function boton(p,text,fn){
     const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=fn;p.append(b);return b
   }
   const paint=boton(fila('sdConfirm'),'Pintar la pared  ·  +1 infracción',()=>{
     if(paint.disabled||!o.base&&!o.trazos.length||!editor.isConnected||!state().menuOpen)return
     paint.disabled=true;close()
     for(let i=store.length-1;i>=0;i--)if(hypot(store[i].x-o.x,store[i].z-o.z)<1.8)remove(i)
     if(store.length>=32)remove(0)
     add(o,city);store.push(o)
     try{localStorage.setItem(key,JSON.stringify(store))}catch{}
     const w=state().w
     w.view=w.yaw=w.player.yaw=-o.a;w.player.punch=.42
     crime(18);effect('swish');toast('Graffiti · +1 infracción',1.7)
   })
   function draw(){
     pintar(canvas,o)
     Array.from(palette.children).forEach((b,i)=>b.setAttribute('aria-pressed',String(o.tinta===i)))
     paint.disabled=!o.base&&!o.trazos.length
   }
   colores.forEach((col,i)=>{
     const b=boton(palette,'',()=>{o.tinta=i;draw()})
     b.style.background=col;b.setAttribute('aria-label',['Menta','Coral','Oro','Fucsia','Lila','Marfil','Tinta'][i])
   })
   boton(base,'MVD',()=>{o.base=1;draw()})
   boton(base,'Ocaso',()=>{o.base=2;draw()})
   boton(base,'Deshacer',()=>{o.trazos.pop();draw()})
   boton(base,'Limpiar',()=>{o.trazos=[];o.base=0;draw()})
   let active=null
   function line(e){
     if(e.pointerId!==active)return
     const r=canvas.getBoundingClientRect(),x=Math.round(600*(e.clientX-r.left)/r.width),y=Math.round(340*(e.clientY-r.top)/r.height)
     const path=o.trazos.at(-1)[1]
     if(x<4||y<4||x>596||y>336||path.length>=960||hypot(path.at(-2)-x,path.at(-1)-y)<3)return
     path.push(x,y);draw()
   }
   canvas.onpointerdown=e=>{
     if(!e.isPrimary||o.trazos.length>=60)return
     active=e.pointerId;canvas.setPointerCapture(active)
     o.trazos.push([o.tinta,[]]);line(e)
   }
   canvas.onpointermove=line
   canvas.onpointercancel=canvas.onlostpointercapture=canvas.onpointerup=()=>{active=null;if(!o.trazos.at(-1)?.[1].length)o.trazos.pop();draw()}
   $('sdCredits').textContent='Dibujá con el dedo o el mouse. Solo se suma la falta cuando confirmás. Los últimos 32 graffitis quedan en este navegador.'
   draw()
 }
 button.onclick=edit
 window.addEventListener('keydown',e=>{
   if(e.code==='KeyG'&&!e.repeat&&!button.hidden&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&document.body.classList.contains('play')&& !document.body.classList.contains('dialog'))edit()
 })
 return {reset,update}
}
