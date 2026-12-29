/* Sunset Drive · public halls and neighbourhood businesses.
   The visitor's desk, arcade, stalls and shops use a common walkable scale.
   Positions are local to the door; walking, treasure and lighting use buildVenue. */
function buildLandmark(A,kind,V){
 const {T,scene}=A
 const {X,Z,H,box,shape,mesh,neon,label,block,spot,lantern,plant,couch,floor,bottle,art,rod,ball,ring,cone,standard,steel,glow,glass,npcs,motions,rand}=V
 const {sin,cos,PI:P,min,max,abs}=Math
 const ivory=0xefe3c9,milk=0xfff2db,marble=0xe1caab,brass=0xc89549,walnut=0x693e2b,ink=0x192736,rose=0x954435,coffee=0x47322e,teal=0x16605c,leaf=0x58774b,amber=0xffce7a,lights=0xffe1af
 const hall=kind==='palacio',faculty=kind==='derecho',market=kind==='mam',archive=kind==='anexo',cafe=kind==='camila',kiosk=kind==='dejavu',salon=kind==='salon'
 const classic=hall||faculty
 const trim=market?0x1d574f:hall?0x652d2d:faculty?0x493c35:archive?0x21384d:salon?0x193d40:cafe?0x683c32:0x1a3859
 const plaster=market?0xc98e62:archive?0xd8c7ac:kiosk?0xece4c5:salon?0xb19d83:cafe?0xf1ceb0:0xf1e5cb
 const nut=0xb56e43
 const sides=[-1,1]
 const brassBox=(x,y,z,w,h,d)=>box(brass,x,y,z,w,h,d,0,0,0,steel)
 const cylinder=(c,x,y,z,r,h,material=standard)=>shape(rod,c,x,y,z,r,h,r,0,0,0,material)
 const ellipse=(c,x,y,z,w,h,d,material=standard)=>shape(ball,c,x,y,z,w,h,d,0,0,0,material)
 const circ=(c,x,y,z,r,material=standard)=>shape(ring,c,x,y,z,r,r,r,0,0,0,material)
 const axis=(c,x,y,z,a,b,d,r,material=standard)=>{
   const dx=a-x,dy=b-y,dz=d-z,l=Math.hypot(dx,dy,dz)
   box(c,(x+a)*.5,(y+b)*.5,(z+d)*.5,r,r,l,-Math.asin(dy/l),Math.atan2(dx,dz),0,material)
 }
 const wallSign=(txt,x,y,z,w,h,bg=trim,fg='#fff1c4')=>{
   box(bg,x,y,z,w,h,.1)
   brassBox(x,y-h*.46,z+.059,w,.024,.018)
   label(txt,x,y,z+.067,w*.94,h*.74,fg)
 }
 function lamp(x,z,y){
   cylinder(brass,x,(H+y)/2,z,.018,H-y,steel)
   shape(cone,trim,x,y+.135,z,.36,.27,.36)
   ellipse(lights,x,y-.022,z,.288,.088,.288,glow)
 }
 function frieze(z,y,w){
   for(const [a,h,d,c] of [[0,.17,.16,ivory],[.126,.079,.22,brass],[-.122,.08,.26,trim]])box(c,0,y+a,z,w,h,d)
 }
 function tile(x,z,w,d,r,n){
   const rows=Math.ceil(d/n),cols=Math.ceil(w/n)
   box(0x746454,x,-.067,z,w,.115,d)
   for(let i=0;i<cols;i++)for(let j=0;j<rows;j++)box(r[(i+j)%r.length],x-w/2+w*(i+.5)/cols,-.035,z-d/2+d*(j+.5)/rows,w/cols-.01,.069,d/rows-.01)
 }
 function book(x,y,z,i){
   const c=[0x86373e,teal,0x475d7e,0xce874d,0x7e635a,0x54426a][i%6],h=.208+.077*rand()
   box(c,x,y+h/2,z,.069,h,.18)
   brassBox(x,y+.067,z+.092,.065,.011,.01)
 }
 function bookcase(x,z,w,height,sections=6){
   box(walnut,x,height/2,z,w,height,.45);box(0x37271f,x,height/2,z+.23,w-.08,height-.12,.02)
   for(const s of sides)box(nut,x+s*(w/2-.048),height*.5,z+.32,.09,height,.37)
   for(let i=0;i<sections;i++){
      const y=.15+i*(height-.17)/sections
      box(nut,x,y,z+.34,w,.061,.31)
      for(let j=0;j<Math.floor((w-.24)/.081);j++)if(rand()>.12)book(x-w*.5+.157+.08*j,y+.032,z+.35,(rand()*6)|0)
   }
 }
 function desk(x,z,w,c=walnut){
   block(x,z,w+.14,.96)
   box(c,x,.5,z,w,.96,.91)
   for(let i=0;i<Math.round(w*5);i++)box(c,x-w/2+.1+i*.20,.56,z+.469,.12,.73,.043)
   box(ink,x,.097,z,w+.045,.16,.92)
   box(milk,x,1.003,z,w+.14,.093,1.005)
   brassBox(x,.934,z+.48,w,.035,.04)
 }
 function bookOpen(x,z){
   box(trim,x,1.062,z,.79,.03,.51)
   for(const s of sides){
     box(milk,x+s*.187,1.082,z,.361,.025,.477,0,0,-s*.036)
     for(let i=-3;i<5;i++)box(0x79746c,x+s*.187,1.099,z+i*.049,.286,.003,.006)
   }
   box(brass,x+.42,1.074,z,.019,.019,.257,0,.22)
 }
 function pillar(x,z,y=H-.84,r=.347){
   for(const [h,w,k,c] of [[0,1.64,.21,trim],[.21,1.44,.24,marble],[.45,1.34,.13,brass],[y-.61,1.29,.21,brass],[y-.4,1.45,.2,marble],[y-.2,1.69,.2,ivory]])box(c,x,h+k*.5,z,2*w*r,k,2*w*r)
   cylinder(hall?0xb57357:0xe7d2b8,x,y/2,z,r,y-1.07)
   for(let n=0;n<14;n++){const a=n*P/7;cylinder(hall?0xc48767:0xf1e5d7,x+sin(a)*r,y/2,z+cos(a)*r,.024,y-1.24)}
   for(let Y of [.64,y-.69])cylinder(brass,x,Y,z,r+.054,.082,steel)
   block(x,z,3.25*r,3.25*r)
 }
 function arc(x,y,z,r,c,b=.17,mat=standard){
   for(let i=0;i<26;i++){
     const a=(i+.5)*P/26
     box(c,x+r*cos(a),y+r*sin(a),z,r*.126,b,b,0,0,a+P/2,mat)
   }
 }
 function flag(x,z,h){
   cylinder(brass,x,h/2,z,.032,h,steel);cylinder(brass,x,.074,z,.31,.14,steel)
   ellipse(amber,x,h+.043,z,.072,.072,.072,steel)
   for(let i=0;i<9;i++)box(i%2?0x4074b3:milk,x+.72,h-.19-.105*i,z,1.4,.105,.038)
   box(milk,x+.29,h-.389,z+.03,.58,.58,.04)
   cylinder(ink,x,.16,z,.15,.13)
   shape(rod,brass,x+.29,h-.389,z+.063,.13,.042,.13,P/2)
   for(let i=0;i<8;i++)box(brass,x+.29,h-.389,z+.064,.445,.025,.019,0,0,i*P/8)
 }
 // Glass and painted trim wrap the hall, leaving the central aisle unobstructed.
 if(cafe||archive)floor(0,0,X*2,Z*2,cafe?0xb07957:0x98775e)
 else tile(0,0,X*2,Z*2,classic?[0xe8dbc7,0xe0cdb1]:market?[0xb39a83,0xcead8e]:salon?[0x274445,0x324e50]:[0xdbc89e,0xd6c399],classic?1.1:.94)
 box(plaster,0,H/2,-Z-.08,X*2,H,.16)
 box(trim,0,.55,-Z+.054,2*X,1.1,.12)
 for(const side of sides){
   box(plaster,side*(X+.078),H/2,0,.15,H,2*Z)
   box(trim,side*(X-.045),.47,0,.106,.94,2*Z)
   box(ink,side*(X-.095),.074,0,.14,.15,2*Z)
   brassBox(side*(X-.121),.945,0,.061,.043,2*Z)
   for(let j=0;j<Math.floor(Z/1.5);j++){
     const z=Z-1.65-j*3.04,h=H*(classic?.52:.42),y=h*.5+1.27
     if(!classic&&!market&&z<-.5)continue
     box(trim,side*(X-.026),y,z,.084,h+.32,2.31)
     for(let v of sides)box(v===1?0x90bbbf:0xbad4c7,side*(X-.081),y,z+.53*v,.051,h,1)
     box(trim,side*(X-.115),y+.27,z,.06,.071,2.19)
     box(milk,side*(X-.14),1.21,z,.275,.09,2.35)
   }
   box(plaster,side*(X+1.11)/2,H/2,Z+.067,X-1.11,H,.134)
   box(trim,side*1.05,1.21,Z+.025,.095,2.51,.19)
 }
 box(plaster,0,(H+2.57)*.5,Z+.076,2.24,H-2.57,.14)
 if(!market){
   box(ivory,0,H+.039,0,2*X,.083,2*Z)
   for(const s of sides){
     box(trim,s*(X-.39),H-.058,0,.73,.11,2*Z)
     neon(lights,s*(X-.75),H-.123,0,.038,.026,2*Z)
   }
 }
 const far=-Z+.17
 // Warm reflected light under the roof and a cooler skylight at the entrance.
 const keyLight=new T.PointLight(hall?0xffce81:cafe?0xffc47a:0xffe1b1,classic||market?36:13,classic||market?14:8,1.66)
 keyLight.position.set(-.5,classic?4.28:market?3.56:2.91,-Z*.53)
 const fillLight=new T.PointLight(salon?0x7bdee2:0xb9d9ef,classic||market?18:8,classic||market?13:7,1.76)
 fillLight.position.set(X*.33,3,Z*.41)
 scene.add(keyLight,fillLight)
 let goal={x:0,z:0},title='',finish='',fx
 if(classic){
   const rowX=X-1.57
   for(let s of sides){
     for(let i=0;i<5;i++)pillar(s*rowX,(-.77+i*.385)*Z,H-1.05)
     box(ivory,s*rowX,H-.66,0,1.53,1.01,Z*2)
     for(let y of [H-.24,H-1.06])box(brass,s*rowX,y,0,1.58,.076,Z*2)
     for(let i=0;i<35;i++)box(ivory,s*rowX,H-1.22,-Z+.36+(2*Z-.72)*i/34,1.58,.26,.18)
     for(let j=0;j<3;j++)box([trim,brass,trim][j],s*(2.6+.109*j),.007,0,j===1?.034:.074,.012,2*Z)
   }
   for(let j=-3;j<=3;j++){
     const z=j*2.23
     box(trim,0,.008,z,1.46,.014,1.46,0,P/4)
     box(marble,0,.018,z,1.25,.012,1.25,0,P/4)
     box(hall?rose:teal,0,.025,z,.62,.013,.62,0,P/4)
   }
   for(let i=-2;i<=2;i++)for(let j=-4;j<=4;j++){
     box(hall?0x9f684b:0x997e6a,i*1.95,H-.07,j*2,1.89,.14,1.95)
     box(hall?0xe8c88f:0xe2e6ce,i*1.95,H-.15,j*2,1.59,.055,1.65)
   }
   for(let j=-1;j<=1;j++){
     const z=j*6,h=H-3
     cylinder(brass,0,(h+H)*.5,z,.036,H-h,steel)
     for(const [y,w] of [[h,1.27],[h+.65,.77]]){
       shape(ring,brass,0,y,z,w,w,w,P/2,0,0,steel)
       for(let i=0;i<12;i++){
         let x=sin(i*P/6)*w,zz=z+cos(i*P/6)*w
         axis(brass,x,y,zz,0,h+1.52,z,.023,steel)
         ellipse(lights,x,y+.118,zz,.109,.172,.109,glow)
         ellipse(0xbbd9d4,x,y-.165,zz,.054,.19,.054,glass)
       }
     }
     ellipse(lights,0,h-.12,z,.23,.34,.23,glow)
   }
   frieze(far,4.64,2*X)
   if(hall){
     // Stained-glass fan and bronze branches above the marble hall.
     const cy=5.05,r=3.26
     for(let i=0;i<24;i++){
       let a=(i+.5)*P/24
       for(let j=0;j<5;j++){
         let w=(j+.5)*r/5
         box([0x8cacab,0xe9c777,0x557c95,0xc57555][(i+(j===3?1:0))%4],w*cos(a),cy+w*sin(a),far+.055,w*.132,.62,.093,0,0,a-P/2,glow)
       }
       axis(brass,0,cy,far+.182,r*cos(a),cy+r*sin(a),far+.182,.034,steel)
     }
     for(let rad of [1.04,2.2,3.28])arc(0,cy,far+.185,rad,trim,.084)
     for(let j=-1;j<=1;j++){
       box(walnut,j*3.65,1.62,far+.05,2.75,3.24,.23)
       for(let s of sides){
         box(nut,j*3.65+s*.65,1.62,far+.184,1.23,2.85,.07)
         box(walnut,j*3.65+s*.65,1.62,far+.23,1.012,2.64,.048)
         cylinder(brass,j*3.65+s*.15,1.41,far+.291,.036,.53,steel)
       }
     }
     wallSign('SALÓN DE LOS PASOS PERDIDOS',0,3.97,far+.36,8.8,.79)
     desk(0,-8.33,3.44);bookOpen(0,-8.27);flag(-3.59,-9.81,3.53)
     title='Sellar el pasaporte';finish='Sello del Palacio Legislativo';goal={x:0,z:-7.29}
     cylinder(brass,.51,1.098,-8.31,.151,.096,steel);cylinder(walnut,.51,1.212,-8.31,.05,.192)
     const seal=mesh(new T.CylinderGeometry(.122,.122,.009,28),0x9a3245,.18,1.109,-8.264)
     seal.visible=A.done?.(kind)||false;fx=()=>{seal.visible=true}
     npcs.push({x:.4,z:-9.2},{x:3.51,z:2.36},{x:-3.21,z:-3.55},{x:-3.91,z:4.23})
   }else{
     // Rear loggia, central staircase and landing leading to the Paraninfo.
     for(let j=0;j<11;j++)box(ivory,0,.086*(j+1),-4.94-j*.37,6.11,.172*(j+1),.371)
     box(marble,0,.94,-9.4,6.11,1.88,1.47)
     block(0,-7.48,6.28,5.04)
     for(const s of sides){
       box(walnut,s*1.1,3.19,far+.11,2.13,2.65,.22)
       for(let i=0;i<12;i++){
         let x=s*3.04,z=-4.89-i*.37,y=.14+i*.163
         cylinder(ivory,x,y+.39,z,.061,.78)
         ellipse(marble,x,y+.56,z,.117,.125,.117)
       }
       axis(walnut,s*3.04,.95,-4.89,s*3.04,2.74,-8.96,.105)
       pillar(s*3.14,-4.91,5.03,.245)
     }
     arc(0,4.73,far+.2,2.65,trim,.18)
     wallSign('PARANINFO',0,5.56,far+.3,3.29,.48)
     wallSign('FACULTAD DE DERECHO',0,4.21,-4.83,6.15,.68)
     desk(-1.67,-2.64,2.39);bookOpen(-1.67,-2.60)
     title='Firmar el libro de visitas';finish='Firma registrada en Derecho';goal={x:-1.67,z:-1.53}
     const pen=mesh(new T.BoxGeometry(.19,.008,.026),0x364678,-1.54,1.106,-2.49)
     pen.rotation.y=.18;pen.visible=!!A.done?.(kind);fx=()=>pen.visible=true
     npcs.push({x:-1.63,z:-3.67},{x:3.54,z:3.21},{x:1.95,z:-1.25})
   }
 }else if(market){
   // Iron trusses span the market instead of columns in the walking aisle.
   const fruitShell=new T.IcosahedronGeometry(1,1)
   for(let j=-2;j<=2;j++){
     let z=j*4.74
     for(let side of sides){
       const x=side*7.65
       cylinder(trim,x,2.6,z,.112,5.21,steel)
       cylinder(trim,x,.34,z,.221,.68,steel);block(x,z,.42,.42)
       axis(trim,x,3.89,z,x-side*1.48,5.1,z,.112,steel)
       axis(trim,x,5.1,z,0,7.18,z,.19,steel)
       for(let i=0;i<8;i++){
         const u=i/8,v=(i+1)/8
         axis(teal,x*(1-u),i%2?5.09:5.1+2.08*u,z,x*(1-v),i%2?5.1+2.08*v:5.09,z,.074,steel)
       }
       box(trim,x,5.1,0,.21,.19,Z*2)
       if(j!==2)lamp(side*1.95,z+2.31,3.87)
     }
     box(trim,0,5.1,z,2*X,.17,.18);circ(trim,0,5.82,z,.55)
   }
   for(const s of sides){
     const a=Math.atan2(2.08,7.65)
     for(let j=0;j<12;j++)box(j%4===0?0xe6e6bf:0xccb080,s*4.5,5.99,(j-5.5)*Z/6,9.37,.087,Z/6-.034,0,0,-s*a,j%4===0?glow:standard)
     for(let j=0;j<3;j++){
       const z=(j-1)*5.44,x=s*4.73
       block(x,z,3.71,3.97)
       box(0x71422c,x,.485,z,3.51,.97,3.71)
       const c=[rose,teal,0xd78a34][(j+(s===1?0:1))%3]
       for(let m=0;m<9;m++){
         const zz=z+(m-4)*.48,col=m%2?milk:c
         box(col,x,2.81,zz,4.26,.081,.482,0,0,s*.098)
         box(col,x-s*2.11,2.45,zz,.092,.28,.483)
       }
       for(let dz of sides)cylinder(ink,x+s*1.38,1.38,z+dz*1.68,.061,2.76)
       for(let n=0;n<3;n++){
         let X=x-s*(1.27-n*.75)
         box(nut,X,.99+n*.21,z,.83,.21,3.52)
         for(let i=0;i<4;i++){
           const zz=z-1.34+i*.9,color=[0xe5612f,0xf8bc31,0x9fc437,0xb03e31,0xf4c257,0x64a24c][(n+i+j)%6]
           box(walnut,X,1.14+n*.21,zz,.74,.12,.84)
           for(let k=0;k<9;k++){
             const a=X+(k%3-1)*.202,b=zz+(Math.floor(k/3)-1)*.221
             shape(fruitShell,color,a,1.26+n*.21+rand()*.035,b,.106,.102,.106)
           }
         }
       }
       const banner=['HUERTA','FRUTAS','VERDURAS'][j]
       box(trim,x,2.167,z+1.87,2.64,.48,.067)
       label(banner,x,2.16,z+1.912,2.4,.423)
     }
   }
   wallSign('MERCADO AGRÍCOLA',0,3.56,far+.33,7.7,1.05,0x164862)
   arc(0,4.07,far+.24,2.22,teal,.15);arc(0,4.07,far+.24,1.92,brass,.13)
   label('MAM',0,4.68,far+.45,2.8,.94,'#fff0bb')
   desk(0,-8.71,3.5,teal)
   shape(cone,0xce8c4a,0,1.221,-8.71,.42,.313,.42,P)
   circ(walnut,0,1.43,-8.71,.413)
   const picked=[]
   for(let j=0;j<6;j++){
     let a=j*P/3,fruit=mesh(new T.SphereGeometry(.132,10,8),[0xf69825,0xc53931,0x7cad44][j%3],.22*sin(a),1.384,-8.71+.22*cos(a))
     fruit.visible=!!A.done?.(kind);picked.push(fruit)
   }
   fx=()=>picked.forEach(o=>o.visible=true)
   title='Armar canasta de frutas';finish='Canasta lista en el MAM';goal={x:0,z:-7.52}
   npcs.push({x:.46,z:-9.61},{x:1.75,z:-3.22},{x:-1.86,z:4.39},{x:-1.94,z:-1.11},{x:1.65,z:6.45})
 }else if(archive){
   for(let s of sides){
     for(let j=0;j<3;j++){
       const x=3.82*s,z=-3.45+j*4.08
       block(x,z,2.72,.96)
       bookcase(x,z,2.68,2.56)
       box(ink,x,2.67,z+.34,2.58,.25,.044)
       label(['ACTAS','SESIONES','ANEXOS'][j],x,2.67,z+.381,1.58,.243,'#ffdfac')
     }
     for(let j=-2;j<=2;j++){
       box(ink,s*2.7,H-.38,j*3.15,4.7,.18,.32)
       neon(lights,s*2.7,H-.49,j*3.15,4.49,.017,.21)
     }
     plant(s*4.36,-6.54,2.26)
   }
   wallSign('ARCHIVO PARLAMENTARIO',0,3.01,far+.13,6.38,.73)
   wallSign('ANEXO  /  JOSÉ ARTIGAS',0,2.29,far+.16,4.82,.51)
   desk(0,-5.99,3.61,trim)
   box(ink,.47,1.18,-5.99,.097,.28,.11)
   box(ink,.47,1.61,-5.99,1.07,.73,.087)
   box(0x314e6a,.47,1.61,-5.94,.991,.656,.017,0,0,0,glow)
   for(let j=0;j<5;j++)neon(0xb9e6e8,.38+j*.01,1.86-j*.107,-5.921,.658+j*.031,.019,.011)
   for(let i=0;i<3;i++)box([nut,ivory,marble][i],-.69,1.079+i*.047,-5.96,.65,.044,.55,0,.071*i)
   title='Consultar el archivo';finish='Expediente del anexo consultado';goal={x:0,z:-4.94}
   npcs.push({x:-.42,z:-6.93},{x:1.65,z:.91},{x:-1.26,z:3.54})
 }else if(cafe){
   for(let s of sides){
     for(let j=0;j<4;j++){
       let y=1.48+j*.42
       box(walnut,s*3.16,y,far+.13,2.54,.063,.34)
       for(let k=0;k<9;k++)bottle(s*3.16+(k-4)*.253,y+.04,far+.17,j+k)
     }
     for(let j=0;j<2;j++){
       const x=s*3.25,z=.17+j*3.26
       cylinder(ink,x,.38,z,.077,.79);cylinder(nut,x,.817,z,.673,.081)
       for(let u of sides){
         cylinder(teal,x,.49,z+u*.99,.352,.12);cylinder(ink,x,.222,z+u*.99,.071,.47)
         box(teal,x,.766,z+u*1.27,.691,.51,.089)
       }
       block(x,z,1.44,2.69);lamp(x,z,2.48)
       cylinder(milk,x,.89,z,.098,.085)
       cylinder(leaf,x,.99,z,.025,.17)
       ellipse(0xff7459,x,1.118,z,.103,.064,.103)
     }
   }
   wallSign('CAMILA',0,2.96,far+.27,3.36,.887,teal)
   label('ROTI   ·   CAFÉ',0,2.26,far+.324,2.36,.412)
   desk(0,-3.41,6.32)
   box(0xa5dbe4,-1.87,1.408,-3.42,2.18,.69,.79,0,0,0,glass)
   for(let j=0;j<2;j++){
     box(milk,-1.86,1.18+.28*j,-3.44,2.17,.027,.749)
     for(let i=0;i<6;i++)ellipse(j?0xcc8447:0xd7a25f,-1.86+(i-2.5)*.33,1.26+j*.28,-3.31,.148,.071,.137)
   }
   box(ink,1.78,1.326,-3.47,1.14,.58,.69)
   box(0xb72628,1.78,1.55,-3.25,1.21,.21,.36)
   for(let i=0;i<3;i++){
     cylinder(brass,1.78+(i-1)*.33,1.35,-3.131,.074,.12,steel)
     ellipse(amber,1.78+(i-1)*.33,1.56,-3.046,.039,.039,.031,glow)
   }
   cylinder(milk,0,1.084,-3.19,.22,.034)
   cylinder(ivory,0,1.184,-3.19,.125,.18)
   circ(ivory,.126,1.191,-3.19,.071)
   cylinder(coffee,0,1.275,-3.19,.117,.005)
   cylinder(milk,-.53,1.084,-3.19,.22,.034)
   for(let j=-3;j<=3;j++)ellipse(0xcc7c37,-.54+.054*j,1.174,-3.21+.015*j*j,.067,.071-abs(j)*.009,.129-.019*abs(j))
   title='Pedir café y medialuna';finish='Café y medialuna en Camila';goal={x:0,z:-2.26}
   npcs.push({x:.78,z:-4.43},{x:-1.37,z:.31})
 }else if(kiosk){
   wallSign('DÉJÀ VU',0,2.91,far+.18,5.17,.79,0x153755,'#9ef6db')
   label('KIOSCO',0,2.28,far+.28,2.19,.361)
   for(const s of sides)for(let j=0;j<2;j++){
     const x=s*3.28,z=.31+2.56*j
     block(x,z,1.11,2.33)
     box(trim,x,1.07,z,.97,2.14,2.36)
     for(let k=0;k<5;k++){
       let y=.31+k*.34
       box(ink,x-s*.49,y,z,.68,.055,2.35)
       for(let i=0;i<8;i++)bottle(x-s*.63,y+.02,z+(i-3.5)*.27,i+k)
     }
     neon(lights,x-s*.6,2.117,z,.17,.042,2.29)
     box(0x73b4bc,x-s*.89,1.19,z,.038,1.92,2.22,0,0,0,glass)
   }
   for(let j=-2;j<=2;j++)lamp(j*1.36,-2.58,2.86)
   desk(0,-2.92,5.34,trim)
   for(let i=0;i<8;i++){
     const x=(i-3.5)*.629
     box(0xc07945,x,1.092,-2.91,.594,.143,.633)
     for(let j=0;j<4;j++)box([0xeabc36,0x21897f,0xb53a4c,0x3370b5][i%4],x,1.252,-2.92+(j-1.5)*.143,.521,.28,.106,.17)
     box(0xf4d688,x,1.245,-2.638,.34,.047,.015)
   }
   title='Elegir un alfajor';finish='Alfajor de Déjà Vu';goal={x:0,z:-1.78}
   npcs.push({x:.34,z:-3.91},{x:-.92,z:2.29})
 }else if(salon){
   wallSign('BARBERÍA  /  RAMBLA',0,3.53,far+.087,6.73,.64)
   for(let i=-1;i<=1;i++){
     let x=i*3.09,z=-3.31
     box(walnut,x,1.759,far+.11,2.71,2.719,.17)
     box(0xa7cdd0,x,1.759,far+.208,2.51,2.44,.053,0,0,0,steel)
     for(let s of sides){
       neon(lights,x+1.22*s,1.9,far+.251,.044,2.15,.028)
       for(let j=0;j<4;j++)bottle(x+s*(.67+j*.15),1.09,far+.51,j+i+2)
     }
     neon(lights,x,2.962,far+.25,2.47,.047,.03)
     box(walnut,x,.515,far+.53,2.95,1.03,.71)
     box(ivory,x,1.056,far+.53,3.01,.065,.774)
     const col=i===0?0xb34235:ink
     cylinder(brass,x,.076,z,.573,.12,steel);cylinder(ink,x,.39,z,.15,.662)
     box(col,x,.689,z,.881,.287,.84)
     box(col,x,1.073,z+.355,.898,.87,.221,-.16)
     box(col,x,1.564,z+.447,.51,.239,.211,-.16)
     for(let s of sides)box(brass,x+.45*s,.877,z,.111,.278,.804)
     box(ink,x,.352,z-.667,.741,.068,.389)
     block(x,z,.99,1.51);lamp(x,-1.63,2.94)
   }
   block(0,-5.39,9.12,1.18)
   couch(-3.05,2.44,0x914e3c);plant(4.37,4.83,2)
   for(let s of sides){
     cylinder(ivory,4.13*s,1.49,1.14,.175,1.68)
     for(let j=0;j<7;j++)cylinder(j%2?0x225581:0xd13531,4.13*s,.78+j*.219,1.14,.178,.116)
     ellipse(amber,4.13*s,2.43,1.14,.236,.231,.236,glow)
   }
   title='Cambiar el look';goal={x:0,z:-1.65}
   npcs.push({x:1.26,z:-2.62},{x:2.81,z:2.55})
 }
 spot(kind,title,goal.x,goal.z,()=>{
   if(salon){A.customize();return}
   if(fx)fx()
   A.award(kind);A.toast(finish)
 })
 const beacon=mesh(new T.RingGeometry(.45,.49,40),new T.MeshBasicMaterial({color:0xfac67e,toneMapped:false,side:T.DoubleSide,transparent:true,depthWrite:false}),goal.x,.049,goal.z)
 beacon.rotation.x=-P/2
 motions.push(()=>{
   beacon.material.opacity=.72+.23*sin(A.time()*2.4)
   beacon.visible=!A.done?.(kind)||salon
 })
 // A single collectible per address. Visitors may return after completing the stop.
 const prizeX=classic?-2.76:market?1.53:salon?1.94:archive?-1.47:cafe?-1.32:1.27
 const prizeZ=classic?2.1:market?1.47:salon?2.26:archive?1.18:cafe?1.97:.77
 if(!A.taken('star')){
   const p=new T.Shape()
   for(let i=0;i<=10;i++){
     let a=i*P/5,r=i%2?.184:.412
     p[i?'lineTo':'moveTo'](r*sin(a),r*cos(a))
   }
   const star=mesh(new T.ExtrudeGeometry(p,{depth:.098,bevelThickness:.028,bevelSize:.023,bevelSegments:2}),new T.MeshStandardMaterial({color:0xffd146,emissive:0xa4560f,metalness:.21,roughness:.28}),prizeX,1.42,prizeZ)
   motions.push(()=>{star.rotation.y=A.time()*1.79;star.position.y=1.33+.116*sin(A.time()*3)})
   const pin=spot('star','Recoger estrella',prizeX,prizeZ,()=>{
     if(A.taken('star'))return
     A.take('star');star.visible=false;A.award('star');A.money(500)
     A.toast('Estrella   +$500')
     const i=V.spots?.indexOf(pin);if(i>=0)V.spots.splice(i,1)
   })
 }
}
