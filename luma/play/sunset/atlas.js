// El plano conserva las coordenadas de la ciudad. La franja sur esquematiza el cambio a la rambla.
function drawAtlas({C,player,target,go,list,row}){
 const {min,max,abs,hypot,round,PI}=Math,clamp=(v,a,b)=>min(b,max(a,v))
 const gold='#ffce85',mint='#70ffe1',white='#fff5e3',ink='#101629'
 const from=player||C.spawn,sites=[...new Set([...C.landmarks,...C.homes,...C.marketStops,...C.garages])]
 const titles={juan:'Juan · Enrique Martínez 1708',anexo:'Anexo del Palacio Legislativo',plaza:'Plaza 1.º de Mayo',treintaytres:'Plaza de los Treinta y Tres',pioneras:'Plaza Las Pioneras'}
 const title=p=>titles[p.id]||p.name||C.streetAt(p.x,p.z),short={palacio:'Palacio',derecho:'Derecho',anexo:'Anexo',mam:'MAM',juan:'Juan',modular:'Modular',camila:'Camila’s',dejavu:'Déjà Vu',espanol:'H. Español',britanico:'Británico',plaza:'1.º de Mayo',treintaytres:'Plaza 33',pioneras:'Pioneras'}
 const distance=(p,q)=>hypot(p.x-q.x,p.z-q.z)
 const length=m=>m>=1000?(m/1000).toFixed(1).replace('.',',')+' km':round(m)+' m'
 function element(tag,parent,css,text){
   const node=document.createElement(tag)
   node.style.cssText=css
   if(text)node.textContent=text
   parent.append(node)
   return node
 }
 const toolbar=element('div',list,'display:flex;gap:5px;align-items:center;margin:0 0 2px')
 function control(label,help,action,icon=false){
   const b=element('button',toolbar,'justify-content:center;min-height:36px;padding:0 5px;color:var(--light);border-color:#fff2;border-radius:10px;'+
    (icon?'width:40px;font:22px Arial':'flex:1;font:bold 12px Sans,Arial'),label)
   b.setAttribute('aria-label',help)
   b.title=help;b.onclick=action
   return b
 }
 const reset=control('Ver todo','Ver toda la ciudad',()=>zoomTo(1))
 control(player?'Ubicarme':'Puente',player?'Centrar en tu ubicación':'Centrar en el puente de la rambla',()=>zoomTo(max(3,zoom),from))
 const less=control('−','Alejar',()=>zoomTo(max(1,zoom/1.7)),true)
 const more=control('+','Acercar',()=>zoomTo(min(20,zoom*1.7),zoom===1?(chosen||player):null),true)
 const canvas=element('canvas',list,'display:block;flex:none;width:100%;height:clamp(245px,52dvh,455px);border-radius:16px;background:'+ink+';cursor:crosshair;touch-action:pan-y')
 canvas.setAttribute('aria-label','Montevideo con el norte arriba. Elegí un lugar en el mapa o en la lista.')
 const g=canvas.getContext('2d')
 const info=element('div',list,'display:flex;align-items:center;gap:10px;background:#fff1;border-radius:13px;padding:10px 13px;min-height:54px')
 const copy=element('div',info,'flex:1;min-width:0;line-height:1.4')
 const headline=element('strong',copy,'font-size:14px;color:var(--mint)')
 const detail=element('div',copy,'font-size:12px;color:var(--gray)')
 const start=element('button',info,'justify-content:center;font-weight:bold;background:var(--gold);color:var(--ink);min-height:40px;padding:8px 16px','Ir ↗')
 start.onclick=()=>{if(chosen)go(chosen)}
 const ordered=['juan','camila','dejavu','mam','plaza','palacio','anexo','derecho','danza','espanol','modular','britanico','pioneras','treintaytres','escaramuza']
 const entries=[],same=(a,b)=>a&&b&&distance(a,b)<2.5
 let W,H,cx,cz,scale,hits,zoom=1,chosen=null,route=[],drag
 const X=p=>W*.5+(p.x-cx)*scale,Y=p=>H*.5+(p.z-cz)*scale
 function choose(p){
   chosen=p;route=[]
   if(p){
     route=[from,...C.path(from.x,from.z,p.x,p.z)]
     let m=0;for(let i=1;i<route.length;i++)m+=distance(route[i-1],route[i])
     headline.textContent=title(p)
     detail.textContent=(player?'Ruta':'Desde el puente')+' · '+length(m)+(p.street?' · '+p.street:'')
   }else{
     headline.textContent=player?'Estás en '+C.zone(from.x,from.z).split(' · ')[0]:'Entrada por el puente de la rambla'
     detail.textContent='Tocá un lugar o una calle para trazar la ruta.'
   }
   start.style.display=chosen?'flex':'none'
   for(let [point,button] of entries)if(button)button.className=same(point,chosen)?'active':''
   draw()
 }
 function zoomTo(n,p){
   zoom=n
   if(p){cx=p.x;cz=p.z}
   canvas.style.touchAction=n===1?'pan-y':'none'
   draw()
 }
 function line(color,w,...points){
   g.beginPath();g.moveTo(points[0],points[1])
   for(let i=2;i<points.length;i+=2)g.lineTo(points[i],points[i+1])
   g.strokeStyle=color;g.lineWidth=w;g.stroke()
 }
 function dot(x,y,r,color){
   g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,2*PI);g.fill()
 }
 function text(s,x,y,size,c,bg=ink){
   g.font='bold '+size+'px Arial,sans-serif';g.lineWidth=3;g.strokeStyle=bg;g.strokeText(s,x,y)
   g.fillStyle=c;g.fillText(s,x,y)
 }
 function draw(){
   const resolution=clamp(window.devicePixelRatio||1,1,2)
   W=max(205,canvas.clientWidth||350);H=max(245,canvas.clientHeight||400)
   if(canvas.width!==round(W*resolution))canvas.width=round(W*resolution)
   if(canvas.height!==round(H*resolution))canvas.height=round(H*resolution)
   g.setTransform(resolution,0,0,resolution,0,0);g.lineJoin=g.lineCap='round'
   g.textAlign='center';g.textBaseline='middle'
   scale=zoom*min((H-66)/4650,(W-26)/3530)
   const overview=zoom===1
   if(overview){cx=455;cz=1475+16/scale}
   else{cx=clamp(cx,-1220,2250);cz=clamp(cz,-900,3800)}
   for(let b of [less,more]){b.disabled=b===less?overview:zoom>=20;b.style.opacity=b.disabled?'.45':'1'}
   reset.style.color=overview?gold:white
   const sky=g.createLinearGradient(0,0,0,H)
   sky.addColorStop(0,'#2c2038');sky.addColorStop(1,'#12223a')
   g.fillStyle=sky;g.fillRect(0,0,W,H)
   const tiles=scale*(scale<.18?500:scale<.75?200:100)
   for(let x=X({x:0})%tiles;x<W;x+=tiles)line('#a5cafe0b',1,x,0,x,H)
   for(let y=Y({z:0})%tiles;y<H;y+=tiles)line('#a5cafe0b',1,0,y,W,y)
   g.save();g.translate(W*.5,H*.5);g.scale(scale,scale);g.translate(-cx,-cz)
   C.drawRoads(g,cx,cz,Math.ceil(max(W,H)*.5/scale))
   g.restore()
   const ex=X(C.exit),ey=Y(C.exit),shore=Y({z:3615})
   if(shore<H){
     g.fillStyle='#0e414c';g.fillRect(0,shore,W,H-shore)
     line('#6996a1',1,0,shore,W,shore)
     const width=max(8,24*scale)
     line('#9a826d',width,ex,shore,ex,ey+23)
     line('#303349',width-3,ex,shore,ex,ey+23)
     line('#ffc879',1,ex,shore,ex,ey+23)
     const w=max(136,870*scale)
     line('#64c7c8',25,ex-w*.55,ey+32,ex+w*.45,ey+32)
     line('#18243a',23,ex-w*.55,ey+32,ex+w*.45,ey+32)
     text('RAMBLA',ex,ey+33,11,mint)
     if(ex>80&&ex<W+15)text('Puente',ex-width*.5-30,ey+4,11,white)
   }
   if(route.length){
     g.beginPath();g.moveTo(X(route[0]),Y(route[0]))
     for(const p of route)g.lineTo(X(p),Y(p))
     g.strokeStyle='#122934';g.lineWidth=7;g.stroke()
     g.strokeStyle=mint;g.lineWidth=3.5;g.stroke()
   }
   hits=[]
   const used=[],tiny=W<420,flat=H<325
   function fits(x,y,w,h){
     return x>w/2+3&&x<W-w/2-3&&y>h/2+3&&y<H-h/2-3&&
       !used.some(t=>abs(t.x-x)<(w+t.w)*.5+3&&abs(t.y-y)<(h+t.h)*.5+3)
   }
   const reserve=(x,y,w,h)=>used.push({x,y,w,h})
   reserve(W-21,H-26,38,46);reserve(44,H-20,80,38)
   reserve(ex,ey+32,130,24);reserve(ex-32,ey+3,59,15)
   reserve(X(from),Y(from),20,20)
   const visible=sites.filter(p=>X(p)>0&&X(p)<W&&Y(p)>0&&Y(p)<H)
   if(chosen&&!visible.some(p=>same(chosen,p)))visible.push(chosen)
   const pinned=visible.filter(p=>X(p)>0&&X(p)<W&&Y(p)>0&&Y(p)<H)
   pinned.sort((a,b)=>Number(same(chosen,b))-Number(same(chosen,a))||ordered.indexOf(a.id)-ordered.indexOf(b.id))
   for(let p of pinned)reserve(X(p),Y(p),9,9)
   const districtShift={'Reducto':[-39,4],'La Figurita':[38,4],'Aguada':[0,-36],'Centro':[-26,9],'Cordón':[22,9]}
   function districts(){
     for(const p of C.districts){
       const [dx,dy]=overview?districtShift[p.name]||[0,0]:[0,0]
       const n=p.name.toUpperCase(),size=overview?(tiny||flat?10:12):14
       g.font='bold '+size+'px Arial,sans-serif'
       const w=g.measureText(n).width
       district:for(let offX of [0,-15,15,-30,30])for(let offset of [0,-16,16,32,-32]){
         const x=X(p)+dx+offX,y=Y(p)+dy+offset
         if(fits(x,y,w,size)){text(n,x,y,size,'#9ae4f1');reserve(x,y,w,size);break district}
       }
     }
   }
   if(overview)districts()
   function badge(p,x,y,w,n,font){
     const active=same(chosen,p),h=22,r=w*.5,shade=active?mint:p.park?'#afefbf':gold
     line(active?mint:'#ead2a788',1.3,X(p),Y(p),x+(X(p)<x?-r:r),y)
     g.beginPath();g.roundRect(x-r,y-11,w,h,8)
     g.fillStyle=active?mint:'#18182bed';g.fill()
     g.strokeStyle=active?mint:'#a69387ae';g.lineWidth=1;g.stroke()
     g.font=font;g.fillStyle=active?ink:shade;g.fillText(n,x,y+.5,w-9)
     reserve(x,y,w,h);hits.push({x,y,w,h,p})
   }
   for(let p of pinned){
     const active=same(chosen,p)
     if(overview&&!active&&(flat?['modular','britanico','espanol','danza','anexo','treintaytres','pioneras','escaramuza']:['modular','britanico','espanol']).includes(p.id))continue
     if(overview&&!active&&(p.parking||p.market))continue
     const n=p.parking?'P · '+p.name.split(' · ')[1]:short[p.id]||title(p),font='bold '+(tiny?11:12)+'px Arial,sans-serif'
     g.font=font
     const w=min(overview?W*.29:W*.44,g.measureText(n).width+16)
     const py=overview?({dejavu:17,juan:45,camila:17,danza:45}[p.id]||Y(p)):Y(p)
     const left=overview?['palacio','anexo','camila','pioneras','treintaytres','britanico','danza'].includes(p.id):X(p)>W*.5
     search:for(let d of left?[-1,1]:[1,-1]){
       const x=overview?W/2+d*(min(W*.5-w-8,flat?86:107)+w*.5):X(p)+d*(w*.5+14)
       for(let dy of [0,-16,16,28,-28,42,-42,56,-56]){
         const y=py+dy
         if(fits(x,y,w,22)){badge(p,x,y,w,n,font);break search}
       }
     }
   }
   if(!overview)districts()
   for(let p of C.streets){
     if(scale<=.115&&(flat||!['Av. 18 de Julio','Av. del Libertador','Av. Gral. Flores'].includes(p.name)))continue
     const x=X(p),y=Y(p),size=scale>.32?12:10
     g.font='bold '+size+'px Arial,sans-serif'
     const l=g.measureText(p.name).width,w=abs(Math.cos(p.a))*l+10,h=abs(Math.sin(p.a))*l+10
     if(!fits(x,y,w,h))continue
     g.save();g.translate(x,y);g.rotate(p.a);text(p.name,0,0,size,'#d9cfc5');g.restore();reserve(x,y,w,h)
   }
   for(let p of pinned.slice().reverse()){
     const x=X(p),y=Y(p),active=same(chosen,p)
     dot(x,y,active?8:5,ink);dot(x,y,active?5.5:3.5,active?mint:p.parking?'#6fd8ff':p.market?'#ff8874':p.park?'#a0edaf':gold)
   }
   if(player){
     const x=X(from),y=Y(from)
     dot(x,y,12,ink);g.save();g.translate(x,y);g.rotate(player.yaw||0)
     g.beginPath();g.moveTo(0,-10);g.lineTo(7,7);g.lineTo(0,4);g.lineTo(-7,7);g.closePath();g.fillStyle=mint;g.fill();g.restore()
   }else{dot(X(from),Y(from),6,ink);dot(X(from),Y(from),4,mint)}
   g.save();g.translate(W-44,H-53);text('N',22,16,12,white)
   line(ink,6,15,40,22,25,29,40);line(white,2.5,15,40,22,25,29,40);g.restore()
   const meters=[1000,500,200,100,50,20,10].find(n=>n*scale<=62)
   const end=14+meters*scale
   line(ink,5,14,H-17,14,H-12,end,H-12,end,H-17);line(white,1.5,14,H-17,14,H-12,end,H-12,end,H-17)
   text(length(meters),(14+end)/2,H-25,10,white)
   function hit(x,y){
     const found=hits.find(t=>abs(t.x-x)<=t.w*.5+1&&abs(t.y-y)<=t.h*.5+1)
     if(found)return found.p
     const gap=p=>hypot(X(p)-x,Y(p)-y)
     const closest=pinned.sort((a,b)=>gap(a)-gap(b))[0]
     if(closest&&gap(closest)<13)return closest
     const u=cx+(x-W/2)/scale,v=cz+(y-H/2)/scale
     if(u< -1250||u>2300||v< -950||v>3800)return null
     const q=C.path(from.x,from.z,u,v).at(-2)
     if(q&&hypot(q.x-u,q.z-v)<max(22,6/scale))return {id:'calle',x:q.x,z:q.z,name:C.streetAt(q.x,q.z)}
     return null
   }
   canvas.onpointerdown=e=>{
     if(e.button!==0||e.isPrimary===false)return
     canvas.setPointerCapture(e.pointerId)
     drag={id:e.pointerId,x:e.clientX,y:e.clientY,cx,cz}
   }
   canvas.onpointermove=e=>{
     if(!drag||drag.id!==e.pointerId)return
     const dx=e.clientX-drag.x,dy=e.clientY-drag.y
     if(hypot(dx,dy)>6)drag.moved=true
     if(zoom>1&&drag.moved){cx=drag.cx-dx/scale;cz=drag.cz-dy/scale;draw()}
   }
   canvas.onpointerup=e=>{
     if(!drag||drag.id!==e.pointerId)return
     const moved=drag.moved;drag=null
     if(moved)return
     const b=canvas.getBoundingClientRect()
     const p=hit((e.clientX-b.left)*W/b.width,(e.clientY-b.top)*H/b.height)
     if(p)choose(p)
   }
   canvas.onpointercancel=canvas.onlostpointercapture=()=>{drag=null}
 }
 choose(target&&(sites.find(p=>same(target,p))||target))
 if(typeof ResizeObserver==='function'){
   const observer=new ResizeObserver(()=>{if(canvas.isConnected)draw();else observer.disconnect()})
   observer.observe(canvas)
 }
 element('div',list,'font:bold 11px Sans,Arial;letter-spacing:.13em;color:var(--gold);padding:10px 6px 4px','LUGARES DE MONTEVIDEO')
 for(let p of sites.sort((a,b)=>ordered.indexOf(a.id)-ordered.indexOf(b.id))){
   const barrio=C.zone(p.x,p.z).split(' · ')[0]
   entries.push([p,row(p.parking?'P':p.market?'$':'↗',title(p),barrio+(p.street?' · '+p.street:''),'Ir',()=>go(p),same(chosen,p)?'active':'')])
 }
}
