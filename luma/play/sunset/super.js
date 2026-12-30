// Sunset Drive · Compras de barrio. Usamos las puertas de Kiri, sin desplazar las manzanas.
// Fuentes de altas: https://1122.com.uy/buscar/mercado/aguada y
// https://1122.com.uy/rubro-zona/reducto/supermercados/PRD1000955/Z01016
// Express 2: https://ubesur.com.uy/locales.php. Precios, personal y salones de ficción.
function makeSunsetMarkets(S){
 'use strict'
 const {T,actor,actorPose,block,sign,art,state,point,dist,dz,near,effect,crime,award,say,toast,fmt,items13,tumbar,isBanana}=S
 const {min,max,sin,cos,atan2,hypot,PI}=Math
 const clerk=actor('clerk',0),tag=new T.Group()
 sign(tag,'DUEÑO',0,0,0,1.38,.35,'#912839','#fff4d5')
 const newStores=[
   ['Hocquart','1985','Ahorro Market'],
   ['Alejandro Fiol de Pereda','1251','Autoservice Liam Yahir'],
   ['Miguelete','1450','Almacén 24-7'],
   ['Av. Gral. San Martín','2101','Los Angelitos'],
   ['Justicia','1973','Vida Verde']
 ]
 const grocery=/^(Express 2|Disco(?: Marcelino Sosa)?|Ta-?Ta|Super (?:Vero|Meka's|Brasilia|Roxlo|Mas)|Superdos|Supermercado .+|Minimercado|Autoservi(?:ce|cio) .+|Cobra Autoservice|Tienda Inglesa|Devoto(?: Express)?|Kinko|Frog(?: .+)?|Liro [23]|Almac[eé]n(?: .+)?|Zeiko Market|Open Market|Mercado Tiki Toki|Minimarket Il Padrino|Marymar|Perla Negra)$/i
 // Paletas de La Familia (101698_3_3.7) y Disco (83768_1_11.3) tomadas de Kiri.
 function colors(name){
   if(/La Familia/.test(name))return ['#125540','#ffd968']
   if(/Disco/.test(name))return ['#be1c34','#ffe869']
   if(/Express 2/.test(name))return ['#15466e','#ffbb4d']
   return [['#922b42','#ffd879'],['#006354','#ffe881'],['#1d4264','#80eed4'],['#632b49','#ffb876']][name.length%4]
 }
 function mount(C){
   C.markets=[]
   for(const o of C.doors){
     if(o.id||o.salon||o.vivienda||o.parking||!o.wall)continue
     const add=!o.shop&&o.numbers&&newStores.find(([street,no])=>o.street?.startsWith(street+' ')&&o.numbers.split('|').includes(no))
     if(add)Object.assign(o,{name:add[2],street:add[0]+' '+add[1],streetNo:add[1],shop:true,t:1})
     if(!add&&!(o.shop&&grocery.test(o.name)))continue
     if(o.name==='Express 2')o.street='Av. Millán 2683 · Vilardebó'
     o.market=true
     C.markets.push(o)
     if(o.special)continue
     const [base,accent]=colors(o.name),g=new T.Group()
     g.position.set(o.wall.x,0,o.wall.z);g.rotation.y=o.a
     const width=min(5.9,max(3.6,(o.space||5)*.88))
     // El mapa ya dibuja el rótulo de las tiendas preexistentes.
     if(add)sign(g,o.name+' · '+add[1],0,3.2,.47,width,.83,base,accent)
     block(g,0,2.53,1.19,width,.3,.17,base)
     block(g,0,2.36,1.21,width,.037,.14,accent,true)
     for(const s of [-1,1]){
       block(g,s*1.71,1.21,.33,.17,2.44,.21,base)
       block(g,s*1.71,1.67,.45,.11,.78,.052,accent,true)
       block(g,s*1.16,.45,.32,.95,.53,.15,base)
     }
     if(add||o.name==='Express 2'||o.name==='Autoservice La Familia'){
       for(let i=0;i<11;i++){
         block(g,width*((i+.5)/11-.5),2.53,.71,width/11,.11,1.28,i%2?base:0xfff2d5).rotation.x=.22
       }
       for(let i of [-1,1])for(let j=0;j<4;j++){
         const x=i*(.81+.225*j),h=.21+.035*(j%3)
         block(g,x,1.66,.35,.161,h,.146,[0xfab25f,0xc23832,0x79ba51,0x459ea5][j])
         block(g,x,1.61,.432,.162,.061,.012,0xfff1cf)
       }
       block(g,0,1.49,.31,3.4,.063,.29,0xda9751)
     }
     C.scene.add(g);art.push({obj:g,p:o,A:C})
   }
   C.marketStops=['Express 2','Autoservice La Familia','Disco Marcelino Sosa','Ahorro Market','Almacén 24-7','Vida Verde'].map(n=>C.markets.find(o=>o.name===n)).filter(Boolean)
 }
 function coast(){
   const {w}=state()
   const z=Number.isFinite(w.s)?-12-400*Math.round((w.s-12)/400):-w.shopS
   return {x:-12.93,z,market:true,shop:true,name:'Costa Sur'}
 }
 let angry=null
 function reset(){
   angry=null;clerk.removeFromParent();tag.removeFromParent()
 }
 function chase(door,count){
   const {w,zone,area}=state()
   const p=point()
   // Una denuncia por salida, sin depender de la cantidad de artículos.
   crime(24)
   const previous=w.bags
   w.bags+=count;w.lastBags=w.bags
   if((previous>>1)!==(w.bags>>1))award('shoplift')
   say('Dueño de '+door.name,'¡Ey, ladrón! ¡Me robó!')
   toast('Saliste sin pagar · El dueño te persigue',2.4)
   // Salí por el marco de la puerta, aunque el jugador quede justo en el umbral.
   const candidates=zone==='R'
     ?[0,1.3,-1.3].map(v=>({x:-14.12,z:door.z+v}))
     :[0,1.3,-1.3].map(v=>area.resolve(door.x-.82*sin(door.a)+v*cos(door.a),door.z-.82*cos(door.a)-v*sin(door.a),.32))
   const {x,z}=candidates.find(q=>dist(p,q)>.94)||candidates[0]
   angry={zone,x,z,yaw:atan2(p.x-x,z-p.z),age:0,phase:0,speed:0,cool:1.22,punch:0,hurt:0,down:0}
 }
 function step(dt){
   if(!angry)return
   const {w,zone,area,out,trip}=state(),n=angry,p=point(),len=dist(n,p)
   if(!out||n.zone!==zone||w.ended||w.arrest||w.bus||w.flying||trip||len>34||(n.age+=dt)>25){reset();return}
   n.cool-=dt;n.punch=max(0,n.punch-dt*2.82);n.hurt=max(0,n.hurt-dt*2.6)
   if(n.down){n.down-=dt*.45;if(n.down<=0)reset();return}
   if(!n.slip&&isBanana(n.x,n.z)){
     n.slip=1;n.punch=0;n.cool=1.32;effect('swish')
   }
   if(n.slip>0){n.slip=max(0,n.slip-dt);n.speed=0;return}
   n.yaw=atan2(p.x-n.x,-dz(n,p))
   const reach=w.car?3:1.12,v=min(max(0,len-reach),dt*4.88)
   n.speed=0
   if(v>0&&!n.hurt&&n.punch<.38){
     const x=n.x+v*sin(n.yaw),z=n.z-v*cos(n.yaw)
     const q=zone==='R'?{x:max(-14.18,min(44,x)),z}:area.resolve(x,z,.32)
     n.speed=hypot(q.x-n.x,q.z-n.z)/max(dt,.001)
     n.phase+=min(v,n.speed*dt)*2.85
     n.x=q.x;n.z=q.z
   }
   if(len<1.56&&!w.car&&!w.boarding&&!w.knock13&&!w.helping&&!w.entryGrace&&!w.jumpH&&!n.hurt&&n.cool<=0){
     n.cool=1.82;n.punch=1;w.health=max(0,w.health-6);w.player.hurt=1;w.flash=.32;w.shake=.13;w.fight=2
     effect('hit')
     if(!w.health)w.ended='down';else tumbar()
   }
 }
 function hit(){
   if(!angry||angry.down||angry.slip||dist(angry,point())>2.13)return false
   const {w}=state(),p=point(),n=angry
   if(w.player.cool>0||w.player.punch>.08)return true
   w.yaw=w.player.yaw=atan2(n.x-p.x,-dz(p,n));w.player.swing=.38;w.player.punch=1;w.player.cool=.39
   n.hurt=1;n.punch=0;n.speed=0;n.down=1
   effect('hit');crime(24);award('punch');w.shake=.15
   say('Dueño','¡Ey! ¿Qué te pasa?')
   return true
 }
 function draw(s){
   if(!angry)return
   const {w,zone,out}=state()
   if(!out||angry.zone!==zone)return reset()
   const t=angry.slip||0
   actorPose(s,clerk,t?{...angry,down:min(1,4*(1-t),3*t)}:angry)
   if(tag.parent!==s)s.add(tag)
   tag.visible=!angry.down&&!t;tag.position.copy(clerk.position);tag.position.y+=2.14+.055*sin(4*w.t);tag.quaternion.copy(S.camera.quaternion)
 }
 function build(A,V){
   reset()
   const {X,Z,box,shape,neon,mesh,label,block:solid,spot,plant,ball,vial,glow,glass,motions,npcs,rand,spawn,exit}=V
   const {scene,hero,camera}=A
   const door=A.door,[base,accent]=colors(door.name)
   const ink=0x24313e,wood=0xb87944,copper=0xe7a365,white=0xfff7e7
   const cart=[],goods=[],stock=[],basketContents=[]
   const total=()=>cart.reduce((s,item)=>s+item.price,0)
   let paid=false
   function take(item){
     if(cart.length>=12)return toast('Canasta llena · Pasá por caja')
     paid=false;cart.push(item);effect('pickup')
     if(cart.length===1)say('Caja','Comprá lo que quieras y, cuando termines, pagá en la caja.')
     toast(item.name+'  ·  '+fmt(item.price)+'   /   Total '+fmt(total()),1.55)
   }
   function pay(give){
     const {w}=state(),sum=total(),count=cart.length
     if(!count)return
     if(w.cash<sum){toast('Te faltan '+fmt(sum-w.cash)+' · Podés devolver productos');return}
     const purchases=cart.splice(0);paid=true
     A.money(-sum)
     if(!give)items13.receive(purchases)
     award('compra')
     if(give)award('canasta')
     say('Caja',give?'¡Gracias! La canasta va al comedor del barrio.':'¡Gracias por tu compra! Ya podés salir.')
     effect('chime')
     if(!give)toast('Compra guardada · Abrí Ítems para usarla',2.5)
   }
   const extras=()=>items13.catalog(A)
   function checkout(){
     if(!cart.length)return extras()
     const {w}=state(),sum=total(),missing=sum>w.cash
     const groups=[...new Set(cart)]
     const summary=groups.map(p=>cart.filter(q=>p===q).length+' × '+p.name).join(' · ')
     A.choose('Caja  /  '+fmt(sum),[
       {label:missing?'Te faltan '+fmt(sum-w.cash):'Pagar  '+fmt(sum),hint:summary+'   /   Tenés '+fmt(w.cash),action:()=>pay(false)},
       ...missing?[]:[{label:'Pagar y donar al comedor',hint:'Doná toda la compra · '+fmt(sum),action:()=>pay(true)}],
       {label:'Vehículos, turbo y bananas',hint:'Compra directa · La canasta se paga aparte',action:extras},
       {label:'Seguir comprando',action(){}},
       ...groups.map(item=>({label:'Devolver 1 × '+item.name,hint:'Descontar '+fmt(item.price),action(){
         const i=cart.indexOf(item);if(i<0)return
         cart.splice(i,1)
         if(cart.length)checkout();else toast('Canasta vacía · Ya podés salir')
       }})),
       {label:'Devolver todo',hint:'Sin cargo',action(){cart.length=0;toast('Canasta vacía · Ya podés salir')}}
     ])
   }
   function product(name,price,color,x,z){
     const item={name,price,color}
     const o=spot('producto','Tomar '+name+' · '+fmt(price),x,z,()=>take(item))
     o.radius=1.46;goods.push(o)
   }
   // Baldosas claras con dos guías de color, cielorraso y luz de góndola.
   box(0xb0a59a,0,-.074,0,2*X,.12,2*Z)
   for(let i=-9;i<=9;i++)for(let j=-11;j<11;j++)box((i+j)%2?0xe5ded0:0xeee9db,i,-.03,j+.5,.988,.06,.988)
   for(const s of [-1,1]){
     box(base,s*1.038,.006,-1,.051,.01,15)
     box(white,s*X,2.18,0,.17,4.38,Z*2)
     box(base,s*(X-.11),3.28,0,.082,.87,2*Z)
     box(wood,s*(X-.11),.51,0,.09,1.02,2*Z)
     box(ink,s*5.31,2.15,Z,8.25,4.34,.14)
     box(0x618389,s*5.31,1.75,Z-.085,8,2.7,.07)
     for(let i=0;i<5;i++)box(0xffcd85,s*(1.34+i*1.99),1.77,Z-.16,.061,2.81,.091)
     box(base,s*5.31,3.49,Z-.18,8.29,.74,.07)
     label('GRACIAS POR VENIR',s*5.35,3.49,Z-.24,4.43,.54,'#fff2d4',PI)
     plant(s*8.7,9.8,1.48)
   }
   box(base,0,2.22,-Z,2*X,4.45,.21)
   box(wood,0,1.51,-Z+.16,2*X,3.04,.14)
   box(0xf1efdb,0,4.55,0,2*X,.13,2*Z)
   for(let x=-8;x<=8;x+=4)for(let z of [-7,0,7]){
     box(ink,x,4.39,z,.39,.155,5.6);neon(0xfff8dc,x,4.299,z,.32,.051,5.48)
   }
   label(door.name.toUpperCase(),0,3.59,-Z+.17,6.45,.91,'#fff2db')
   for(let s of [-1,1])neon(accent,s*6.42,3.59,-Z+.19,5.86,.066,.051)
   // Ocho góndolas de doble cara, con dos referencias por pasillo y tres niveles.
   const aisles=[
     ['DESAYUNO',['Avena',64,0x77a945],['Cereales',89,0xf9ad42]],
     ['ALMACÉN',['Arroz',48,0xbb3331],['Fideos',56,0xeeb635]],
     ['BEBIDAS',['Agua',37,0x3fa7d8],['Jugo',72,0xee8a29]],
     ['MERIENDA',['Galletas',55,0x814b39],['Alfajor',39,0xa9244b]],
     ['CONSERVAS',['Arvejas',63,0x70aa40],['Atún',99,0x2d76ae]],
     ['INFUSIONES',['Yerba',149,0x369068],['Té',74,0xc57939]],
     ['LÁCTEOS',['Leche',49,0x2e86ca],['Yogur',62,0xce4870]],
     ['DULCES',['Dulce de leche',111,0xc98247],['Mermelada',94,0xb82445]]
   ]
   function pack(type,c,x,y,z,s){
     if(type===2){
       shape(vial,c,x,y+.121,z,.081,.239,.081)
       shape(vial,white,x,y+.14,z,.082,.098,.082)
       shape(vial,c,x,y+.254,z,.045,.059,.045)
       shape(vial,accent,x,y+.3,z,.042,.05,.042)
     }else if(type===4||type===7){
       shape(vial,0xe0d6bc,x,y+.103,z,.095,.206,.095)
       shape(vial,c,x,y+.103,z,.096,.167,.096)
       shape(vial,white,x,y+.099,z,.097,.042,.097)
     }else{
       const h=type===3?.24:.315
       box(c,x,y+h*.5,z,.215,h,.182)
       box(white,x+s*.11,y+h*.55,z,.012,h*.29,.15)
       box(accent,x+s*.11,y+h*.21,z,.012,.019,.18)
     }
   }
   for(const [k,[title,a,b]] of aisles.entries()){
     const x=[-5.39,-1.82,1.82,5.39][k%4],z=k<4?1.27:-4.76
     solid(x,z,1.10,3.88);stock.push([x,z,1.1,3.88])
     box(ink,x,.77,z,.116,1.51,3.86)
     box(ink,x,.095,z,1.08,.19,3.84)
     box(base,x,1.62,z,1.13,.16,3.92)
     for(const s of [-1,1]){
       box(copper,x,.9,z+s*1.916,1.08,1.42,.07)
       for(let j=0;j<8;j++){
         const a2=j%2?accent:base
         box(a2,x-.47+j*.134,.928,z+s*1.96,.108,1.29,.031)
       }
       box(ink,x,2.12,z+s*1.99,1.48,.47,.085)
       for(let face of [-1,1])label(title,x,2.12,z+s*1.99+face*.054,1.36,.37,'#ffe3a6',face<0?PI:0)
       for(const i of [-1,1])box(ink,x+i*.431,1.85,z+s*1.98,.041,.39,.04)
       for(let j=0;j<3;j++){
         const y=.224+j*.446
         box(white,x+s*.28,y,z,.54,.058,3.82)
         for(let n=0;n<14;n++){
           const c=(n<7?a:b)[2]
           pack(k,c,x+s*.37,y+.03,z+(n-6.5)*.262,s)
           if(n%4===1)box(0xffd045,x+s*.555,y,z+(n-6.5)*.262,.013,.079,.174)
         }
       }
       product(...a,x+s*1.15,z-.93);product(...b,x+s*1.15,z+.93)
     }
   }
   // Frutas en cajones bajos y mostradores de panadería, rotisería y fiambrería.
   for(const [i,item] of [['Manzana',28,0xd83923],['Naranja',24,0xff951a],['Pera',31,0x9bb83f],['Tomate',20,0xe64b39]].entries()){
     const x=-8.58,z=-5.40+i*2.43
     box(wood,x,.384,z,1.3,.765,2.31);solid(x,z,1.35,2.35);stock.push([x,z,1.35,2.35])
     for(let j=0;j<6;j++)box(copper,x+.676,.097+j*.121,z,.04,.094,2.3)
     for(let j=0;j<40;j++)shape(ball,item[2],x+(j%5-2)*.237,.87+.035*rand(),z+(Math.floor(j/5)-3.5)*.27,.122,.129,.122)
     for(const s of [-1,1])box(copper,x,.85,z+s*1.11,1.33,.21,.054)
     product(...item,x+1.23,z)
   }
   label('FRUTAS Y VERDURAS',-X+.17,3.27,-1.65,4.51,.6,'#fff3cd',PI/2)
   for(const [i,item] of [['Pan flauta',43,0xe8ac58],['Empanada',65,0xd08b41],['Queso',99,0xffd964],['Jamón',89,0xee8771]].entries()){
     const x=-6+i*4,z=-9.8
     solid(x,z,3.88,1.85);stock.push([x,z,3.88,1.85])
     box(ink,x,.44,z,3.89,.89,1.82)
     box(copper,x,.47,z+.93,3.84,.13,.052)
     box(white,x,.9,z,3.83,.07,1.72)
     box(0x87dddb,x,1.3,z+.89,3.8,.79,.03,0,0,0,glass)
     for(let s of [-1,1])box(ink,x+s*1.92,1.28,z+.9,.07,.84,.074)
     neon(0xffe4b0,x,1.71,z+.9,3.78,.059,.063)
     for(let j=0;j<24;j++){
       const m=x+(j%8-3.5)*.452,n=z+(Math.floor(j/8)-1)*.48
       if(i<2)shape(ball,item[2],m,1.035,n,.169,.106,.208)
       else box(item[2],m,1.05,n,.347,.226,.38)
     }
     box(ink,x,2.46,-Z+.26,3.82,.63,.08)
     label(['PANADERÍA','ROTISERÍA','QUESOS','FIAMBRES'][i],x,2.46,-Z+.32,2.8,.46)
     product(...item,x,z+1.49)
   }
   // Cámaras frigoríficas con bandejas de botellas.
   for(let i=0;i<4;i++){
     const x=8.84,z=-5.4+2.49*i
     solid(x,z,1.18,2.41);stock.push([x,z,1.18,2.41])
     box(ink,x,1.27,z,1.18,2.53,2.41)
     box(0x597682,x-.605,1.23,z,.04,2.18,2.21)
     for(const s of [-1,1])neon(0xc3fbff,x-.762,1.23,z+s*1.114,.042,2.23,.044)
     for(let j=0;j<4;j++){
       const y=.35+j*.49
       box(white,x-.683,y,z,.51,.041,2.22)
       for(let n=0;n<8;n++)pack(2,[0xb35633,0x338cc0,0x80a33c,0xc94542][i],x-.758,y+.023,z+(n-3.5)*.249,-1)
     }
     box(0x8bdceb,x-.948,1.22,z,.024,2.15,2.27,0,0,0,glass)
     product(...[['Refresco',73,0xb35633],['Soda',45,0x338cc0],['Limonada',68,0x80a33c],['Licuado',90,0xc94542]][i],x-1.45,z)
   }
   label('BEBIDAS FRÍAS',X-.17,3.27,-1.65,4.51,.6,'#fff3cd',-PI/2)
   // Una sola caja reconocible en todas las sucursales.
   const cx=3.37,cz=6.66
   box(base,cx,.501,cz,1.45,1,3.56)
   box(white,cx,1.044,cz,1.51,.11,3.65)
   box(ink,cx,1.108,cz-.62,1.23,.037,2.16)
   for(let i=0;i<8;i++)box(0x495362,cx,1.129,cz-1.54+i*.251,1.14,.013,.018)
   box(ink,cx+.24,1.422,cz+.91,.21,.671,.63)
   box(0x6af4ba,cx+.121,1.51,cz+.91,.04,.21,.54,0,0,0,glow)
   box(ink,cx,1.158,cz+.774,1.259,.089,1.02)
   neon(0xff5a44,cx-.39,1.212,cz+.714,.048,.02,.82)
   solid(cx,cz,1.54,3.71);stock.push([cx,cz,1.54,3.71])
   solid(cx+1.22,cz+.47,.66,.76)
   box(ink,cx,3.65,cz,.037,1.77,.038)
   box(base,cx,2.677,cz,2.54,.75,1.25)
   for(const s of [-1,1]){
     label('CAJA 01',cx,2.68,cz+s*.64,2.25,.57,'#fff1b8',s===1?0:PI)
     label('CAJA',cx+s*1.29,2.68,cz,1.14,.53,'#fff1b8',s*PI/2)
   }
   box(base,1.99,.011,6.72,1.09,.014,3.61)
   for(let j=0;j<3;j++)for(let s of [-1,1])box(accent,1.99+s*.12,.028,5.59+j*.54,.356,.016,.075,0,-s*.64)
   const counter=spot('caja','Caja · Vehículos y extras',1.985,cz+.28,checkout)
   counter.radius=1.96
   // Isla promocional en el acceso, con autos a escala y extras de venta directa.
   const sx=-3.58,sz=6.62
   solid(sx,sz,3.28,1.35);stock.push([sx,sz,3.28,1.35])
   box(base,sx,.41,sz,3.25,.82,1.32)
   box(wood,sx,.86,sz,3.34,.09,1.39)
   for(const s of [-1,1]){
     box(ink,sx+s*1.49,1.78,sz,.055,1.8,.055)
     neon(accent,sx,.74,sz+s*.675,3.23,.043,.031)
   }
   box(ink,sx,2.58,sz,3.43,.79,.22)
   label('AUTOS · BICIS · MONOPATINES',sx,2.74,sz+.122,3.21,.35,'#fff2d6')
   label('TURBO + BANANAS',sx,2.41,sz+.122,2.27,.28,'#a6ffe5')
   label('VEHÍCULOS Y EXTRAS',sx,2.6,sz-.122,3.06,.43,'#fff2d6',PI)
   for(const side of [-1,1])label('VENTA DIRECTA',sx,.43,sz+side*.67,2.46,.4,'#fff5cd',side<0?PI:0)
   for(const [i,c] of [0xec4337,0x1885db].entries()){
     const x=sx-.82,z=sz+.296-i*.596
     box(c,x,1.087,z,1.05,.18,.423)
     box(ink,x-.057,1.22,z,.55,.147,.379)
     box(c,x-.066,1.294,z,.52,.047,.384)
     for(const s of [-1,1]){
       box(c,x-.025,1.213,z+s*.2,.036,.17,.021)
       neon(white,x+.53,1.114,z+s*.13,.015,.047,.102)
       for(const ss of [-1,1]){
         shape(vial,ink,x+ss*.334,1.01,z+s*.213,.1,.066,.1,PI/2)
         shape(vial,white,x+ss*.334,1.01,z+s*.253,.061,.019,.061,PI/2)
       }
     }
   }
   for(let j=0;j<6;j++){
     const x=sx+.32+(j%2)*.25,z=sz-.36+.34*Math.floor(j/2)
     shape(vial,ink,x,1.156,z,.104,.5,.104)
     shape(vial,0x61e3cf,x,1.14,z,.106,.285,.106)
     shape(vial,0xffc96e,x,1.43,z,.073,.065,.073)
   }
   for(let j=0;j<6;j++)for(let k=-2;k<=2;k++){
     const x=sx+1.047+k*.105,y=.965+k*k*.022,z=sz-.441+j*.179
     shape(ball,0xffd64a,x,y,z,.109,.059,.057,0,0,k*.33)
   }
   spot('extras','Comprar vehículos y extras',sx,sz+1.22,extras).radius=1.83
   spot('extras','Comprar vehículos y extras',sx,sz-1.22,extras).radius=1.83
   npcs.push({x:-6.8,z:4.48,yaw:1.2},{x:6.74,z:-2.1,yaw:1.38})
   scene.add(clerk)
   // La canasta sigue la mano y muestra los paquetes elegidos.
   const basket=mesh(new T.BoxGeometry(.31,.171,.43),baseColor(base))
   function baseColor(s){return new T.Color(s).getHex()}
   mesh(new T.BoxGeometry(.346,.044,.46),baseColor(accent),0,.096,0,basket)
   for(const s of [-1,1])mesh(new T.BoxGeometry(.025,.22,.028),ink,0,.208,s*.191,basket)
   mesh(new T.BoxGeometry(.026,.03,.413),ink,0,.314,0,basket)
   for(let i=0;i<6;i++)basketContents.push(mesh(new T.BoxGeometry(.082,.14,.104),white,(i%2-.5)*.159,.13,(Math.floor(i/2)-1)*.127,basket))
   motions.push(()=>{
     A.pose(clerk,{x:cx+1.22,z:cz+.47,yaw:-PI/2+.17*sin(A.time())})
     counter.label=cart.length?'Pagar en caja · '+fmt(total()):'Caja · Vehículos y extras'
     basket.visible=cart.length>0
     if(!basket.visible)return
     const hand=hero.children[0]?.skeleton?.bones?.[16]
     if(hand){
       hand.getWorldPosition(basket.position)
       basket.position.y-=.315
       basket.position.x+=cos(hero.rotation.y)*.121
       basket.position.z-=sin(hero.rotation.y)*.121
     }else basket.position.copy(hero.position)
     basket.rotation.y=hero.rotation.y
     basketContents.forEach((o,i)=>{o.visible=i<cart.length;if(o.visible)o.material.color.setHex(cart[i].color)})
   })
   spawn.z=Z-2.87
   function marketRoute(id,to){
     if(cart.length){
       if(id==='shoplift'){
         if(cart.length>=2)return to(exit,'E · Salir sin pagar','',.46)
         const q=near(goods);return to(q,'E · '+q.label,'',.42)
       }
       return to(counter,'E · Pagar en caja','',.48)
     }
     if(paid&&['shoplift','compra','canasta'].includes(id))return to(exit,'E · Volver a la calle','',.47)
     if(['shoplift','compra','canasta'].includes(id)){
       const q=near(goods)
       return to(q,'E · '+q.label,'',.46)
     }
   }
   let prevDistance=4.84,prevTime=-1
   function cameraView(x,z,yaw=0){
     const dx=-sin(yaw),dz=cos(yaw)
     const reach=(v,k,r)=>Math.abs(k)<.001?10:(r-Math.sign(k)*v)/Math.abs(k)
     // La distancia se acorta al obstruirse la vista y se recupera de forma gradual.
     let d=min(4.83,reach(x,dx,X-.24),reach(z,dz,Z-.34))
     const rx=1/(dx||1e-7),rz=1/(dz||1e-7)
     for(const [sx,sz,w,l] of stock){
       const ax=(sx-x)*rx,az=(sz-z)*rz
       const bx=Math.abs(rx)*(w*.5+.27),bz=Math.abs(rz)*(l*.5+.08)
       const t=max(ax-bx,az-bz)
       if(min(ax+bx,az+bz)>max(0,t))d=min(d,max(1.13,t*1.47+.3))
     }
     const now=A.time()
     d=max(.28,d)
     if(d>prevDistance&&now>prevTime)d+=(prevDistance-d)*Math.exp(-7.3*(now-prevTime))
     prevTime=now;prevDistance=d
     const lead=.42+d*.103
     camera.position.set(x+dx*d,3.24+(1-d/4.84)*.58,z+dz*d)
     camera.lookAt(x-dx*lead,1.02,z-dz*lead)
     camera.fov=58+(camera.aspect<1?15:0)+(1-d/4.84)*14
     camera.updateProjectionMatrix();camera.updateMatrixWorld()
   }
   function drawMap(ctx){
     ctx.fillStyle='#836159aa';ctx.fillRect(-X,-Z,2*X,2*Z)
     ctx.fillStyle='#202c3f'
     for(const [x,z,w,h] of stock)ctx.fillRect(x-w/2,z-h/2,w,h)
     ctx.fillStyle='#54ecc7';ctx.fillRect(cx-.78,cz-1.87,1.56,3.74)
   }
   function leaveMarket(){
     clerk.removeFromParent()
     if(!cart.length)return
     const stolen=cart.splice(0)
     items13.receive(stolen)
     chase(door,stolen.length)
   }
   return {marketRoute,drawMap,leaveMarket,camera:cameraView,unpaid:()=>!!cart.length,
     basketLabel:()=>cart.length?'Canasta '+cart.length+' / 12 · '+fmt(total()):paid?'Compra paga':door.name}
 }
 return {mount,coast,build,step,draw,hit,reset}
}
