/* Sunset Drive · interiores, terraza y club náutico. Coordenadas en metros. */
function buildVenue(A,kind){
 if(kind==='danza')return buildDanza(A)
 const {T,scene,hero,camera:cam}=A,{sin,cos,PI:P,min,max,abs,hypot}=Math
 const yacht=kind==='yacht',villa=kind==='villa',club=yacht||villa,shop=kind==='shop'
 const placeSize={palacio:[7.5,12,9],anexo:[6,8,4.6],mam:[9,11,7],derecho:[7,10,8],camila:[5,6,4.1],dejavu:[4.2,5.6,3.7],salon:[5.2,6,4]}[kind]
 const X=placeSize?placeSize[0]:club?(yacht?6.2:8.5):6,Z=placeSize?placeSize[1]:club?10:7
 const spots=[],npcs=[],walls=[],lights=[],crowd=[],motions=[],meshes=new Map()
 const clamp=(n,l,h)=>max(l,min(h,n)),sat=n=>clamp(n,0,1),ease=t=>sat(t)**2*(3-2*sat(t))
 const white=0xfff0dc,teal=0x1e827f,ink=0x172335,brass=0xd39c49,oak=0xb4683b,warm=0xffce83,aqua=0x66fdeb,rose=0xff567c
 let seed=831;for(const c of String(A.venueKey))seed=(seed*31+c.charCodeAt(0))>>>0
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const accent=[0x1d6564,0x932f35,0x17334a,0x635484,0x8a603e][seed%5]
 let movingHorizon=false,travel=0
 const vial=new T.CylinderGeometry(1,1,1,9),cube=new T.BoxGeometry(),ball=new T.SphereGeometry(1,14,10),rod=new T.CylinderGeometry(1,1,1,24),cone=new T.CylinderGeometry(.55,1,1,20),ring=new T.TorusGeometry(1,.085,8,32)
 const standard=new T.MeshStandardMaterial({roughness:.67,metalness:.08}),steel=new T.MeshStandardMaterial({roughness:.24,metalness:.48})
 const glow=new T.MeshBasicMaterial({toneMapped:false}),glass=new T.MeshStandardMaterial({roughness:.13,transparent:true,opacity:.19,depthWrite:false})
 function shape(g,c,x,y,z,w,h,d,rx=0,ry=0,rz=0,mat=standard){
   const key=g.id+'-'+mat.id+'-'+movingHorizon
   if(!meshes.has(key))meshes.set(key,{g,mat,list:[],shore:movingHorizon})
   const m=new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ'))
   m.scale(new T.Vector3(w,h,d));m.setPosition(x,y,z)
   meshes.get(key).list.push([m,new T.Color(c)])
 }
 function box(...v){shape(cube,...v)}
 function neon(...v){shape(cube,...v,0,0,0,glow)}
 function mesh(g,m,x=0,y=0,z=0,owner=scene){
   const obj=new T.Mesh(g,typeof m==='number'?new T.MeshStandardMaterial({color:m}):m)
   obj.position.set(x,y,z);owner.add(obj);return obj
 }
 function label(txt,x,y,z,w,h,color='#ffdf9c',rot=0){
   const c=document.createElement('canvas');c.width=1024;c.height=160
   const ctx=c.getContext('2d');ctx.fillStyle=color;ctx.font='700 110px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(txt,512,80,980)
   const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
   const o=mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,toneMapped:false,transparent:true,depthWrite:false}),x,y,z);o.rotation.y=rot
 }
 function block(x,z,w,d){walls.push({x,z,w:w/2,d:d/2})}
 function resolve(x,z,r=.36){
   for(let j=0;j<3;j++){
     x=clamp(x,-X+r,X-r);z=clamp(z,-Z+r,Z-r)
     for(let a of walls){
       let dx=x-a.x,dz=z-a.z,px=dx-clamp(dx,-a.w,a.w),pz=dz-clamp(dz,-a.d,a.d),l=hypot(px,pz)
       if(l>=r)continue
       if(l>.0001){x+=px*(r/l-1);z+=pz*(r/l-1)}
       else if(a.w-abs(dx)<a.d-abs(dz))x=a.x+(dx<0?-1:1)*(a.w+r)
       else z=a.z+(dz<0?-1:1)*(a.d+r)
     }
   }
   return {x,z}
 }
 // Small visibility graph along the corners of the furniture.
 function path(x,z,tx,tz){
   const clear=(p,q)=>{
     const n=Math.ceil(hypot(p.x-q.x,p.z-q.z)*6)
     for(let j=1;j<n;j++){
       const x=p.x+(q.x-p.x)*j/n,z=p.z+(q.z-p.z)*j/n,s=resolve(x,z,.34)
       if(hypot(s.x-x,s.z-z)>.025)return false
     }return true
   }
   const nodes=[{x,z},resolve(tx,tz,.4)]
   if(clear(...nodes))return [nodes[1]]
   for(const a of walls)for(const i of [-1,1])for(const j of [-1,1]){
     let x=a.x+i*(a.w+.5),z=a.z+j*(a.d+.5),p=resolve(x,z,.4)
     if(hypot(x-p.x,z-p.z)<.03)nodes.push(p)
   }
   const d=nodes.map(()=>Infinity),prev=[],seen=[];d[0]=0
   while(true){
     let k=-1,b=Infinity
     d.forEach((v,i)=>{if(!seen[i]&&v<b){k=i;b=v}})
     if(k<0||k===1)break
     seen[k]=true;const p=nodes[k]
     nodes.forEach((q,i)=>{let n=b+hypot(q.x-p.x,q.z-p.z);if(!seen[i]&&n<d[i]&&clear(p,q)){prev[i]=k;d[i]=n}})
   }
   const route=[];for(let i=1;i;i=prev[i])route.unshift(nodes[i]);return route
 }
 const spawn={x:0,z:Z-2.1,yaw:0},exit={x:0,z:Z-.68}
 function spot(id,label,x,z,action){spots.push({id,label,x,z,action});return spots.at(-1)}
 function pose(obj,x,z,yaw=0,y=0,speed=0,phase=0){A.pose(obj,{x,z,y,yaw,speed,phase,punch:0,hurt:0,down:0})}
 const bones=a=>a.children.find(o=>o.skeleton)?.skeleton.bones
 function person(kind,i){let a=A.actor(kind,i);scene.add(a);return a}
 let t=0,film=null,elapsed=0,waiter,tablet,meal,touchPool=false,skipper,helm,discoBall,safeDoor
 const hemlight=new T.HemisphereLight(0xffefeb,0xc9979c,1.66)
 const sun=new T.DirectionalLight(0xffcd91,club?2.05:1.65)
 sun.position.set(9,12,5);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-15,right:15,top:15,bottom:-15,near:.25,far:45});sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.018;sun.shadow.bias=-.00035
 scene.add(hemlight,sun)
 scene.background=new T.Color(0xf6ba95)
 function lantern(x,z,y=2.6){
   shape(rod,ink,x,y+.35,z,.011,.7,.011)
   shape(cone,brass,x,y,z,.265,.24,.265,0,0,0,steel)
   shape(ball,warm,x,y-.11,z,.176,.091,.176,0,0,0,glow)
 }
 function plant(x,z,h=1.3){
   shape(cone,white,x,.236,z,.325,.48,.325,P)
   shape(rod,0x432927,x,.475,z,.303,.05,.303)
   for(let i=0;i<13;i++){
     let a=i*2.4,s=.33+rand()*.5
     shape(ball,i%2?0x417853:0x216152,x+sin(a)*s*.32,.49+h*s*.51,z+cos(a)*s*.32,.111,h*s*.55,.039,.44,a)
   }
   block(x,z,.57,.57)
 }
 function couch(x,z,col){
   box(ink,x,.17,z,3.2,.25,1)
   box(col,x,.63,z-.42,3.29,.895,.32,-.09)
   for(let i=-1;i<2;i++){
     box(col,x+i*.93,.422,z,.91,.29,.91)
     box(col,x+i*.93,.79,z-.286,.91,.52,.26,-.17)
   }
   for(let i of [-1,1]){
     box(col,x+i*1.54,.565,z,.25,.6,1.07)
     box(i===1?brass:teal,x+i*1.08,.79,z,.51,.51,.23,-.28,0,i*.32)
   }
   block(x,z,3.22,1.1)
 }
 function floor(x,z,w,d,shade){
   const n=Math.ceil(d/.245)
   for(let i=0;i<n;i++)box(new T.Color(shade).multiplyScalar(.88+.2*rand()),x,-.093,z+d*((i+.5)/n-.5),w,.186,d/n-.004)
 }
 function bottle(x,y,z,k){
   const c=[0x236456,0x982934,0x9f6429,0x176586,0xd99d23][k%5]
   shape(vial,c,x,y+.132,z,.061,.26,.061,0,0,0,steel)
   shape(vial,white,x,y+.119,z,.062,.108,.062)
   shape(vial,c,x,y+.29,z,.025,.118,.025)
   shape(vial,brass,x,y+.348,z,.028,.045,.028)
 }
 function art(x,y,z,w){
   const h=w*.54
   box(brass,x,y,z,w+.1,h+.1,.07);box(ink,x,y,z+.05,w,h,.06)
   shape(rod,0xf78b51,x+w*.17,y+.06*h,z+.09,h*.32,.022,h*.32,P/2)
   for(let j=0;j<12;j++){
      let a=(j-6)/6;box([teal,0x43aba5,0x29516a][j%3],x+w*a*.34,y-h*.29,z+.12,w*.049,h*(.23+.15*sin(j*.77)),.031)
   }
 }
 // Layered horizon shared by the veranda, windows and stern.
 mesh(new T.SphereGeometry(190,64,32),new T.ShaderMaterial({
   side:T.BackSide,depthWrite:false,uniforms:{tex:{value:A.skyMap}},
   vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec3 v;uniform sampler2D tex;
   void main(){vec3 d=normalize(v);vec3 s=pow(texture2D(tex,vec2(.5+atan(d.x,-d.z)/6.283,clamp(d.y,.001,.999))).rgb,vec3(2.2));
   float a=length(d-normalize(vec3(-.28,.119,-1.)));
   gl_FragColor=vec4(mix(vec3(.88,.38,.24),s,smoothstep(-.02,.07,d.y))+vec3(1.,.65,.21)*(.8*exp(-12.*a)+3.*(1.-smoothstep(.023,.024,a))),1.);
   #include <colorspace_fragment>
   }`
 }))
 function surface(w,d,x,z,y,pool){
   const uni={travel:{value:0},uT:{value:0},pool:{value:pool?1:0},noiseMap:{value:A.noiseMap}}
   motions.push(()=>{uni.uT.value=t;uni.travel.value=pool?0:travel})
   const m=new T.ShaderMaterial({uniforms:uni,transparent:pool,depthWrite:!pool,side:T.DoubleSide,
    vertexShader:'varying vec3 v;void main(){vec4 p=modelMatrix*vec4(position,1.);v=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader:`uniform sampler2D noiseMap;uniform float uT,pool,travel;varying vec3 v;
    void main(){
      vec2 p=(v.xz-vec2(0.,travel))*.136;vec3 n=texture2D(noiseMap,p+vec2(.012,.017)*uT).rgb+texture2D(noiseMap,p.yx*.66+vec2(-.024,.008)*uT).rgb-1.;
      vec3 N=normalize(vec3(n.x*.34,1.,n.y*.34));vec3 R=reflect(normalize(v-cameraPosition),N);
      float a=pow(max(0.,1.-abs(dot(N,normalize(v-cameraPosition)))),3.);
      vec3 base=mix(vec3(.026,.086,.15),vec3(.014,.51,.64),pool);
      vec3 c=mix(base,vec3(.82,.42,.38),a)+vec3(.11,.21,.22)*(n.g+.22);
      c+=vec3(1.,.59,.22)*pow(max(0.,dot(R,normalize(vec3(-.28,.119,-1.)))),42.)*(1.+4.*n.r);
      c+=pool*vec3(.18,.39,.45)*(1.-smoothstep(.01,.17,abs(n.y+n.z*.36)));
      gl_FragColor=vec4(max(c,vec3(.02)),pool>.5?.79:1.);
      #include <colorspace_fragment>
    }`})
   const o=mesh(new T.PlaneGeometry(w,d),m,x,y,z);o.rotation.x=-P/2;return o
 }
 surface(260,260,0,0,yacht?-2.35:-4.2,false)
 movingHorizon=yacht
 for(let i=0;i<59;i++){
   let a=i*.107,r=68+rand()*30,x=sin(a)*r,z=cos(a)*r,h=3+rand()**2*20
   if(abs(a-2.88)<.28)continue
   box(i%2?0x755566:0x90686b,x,-4+h/2,z,3.7,h,4)
   if(h>13)for(let j=0;j<6;j++)neon(0xffba91,x,-5+h-j*1.11,z+(z>0?-2:2),2.8,.12,.05)
 }
 movingHorizon=false
 box(ink,0,.015,Z-.57,2.16,.028,.86);neon(warm,0,.034,Z-.94,2.15,.012,.027)
 for(let i of [-1,1])box(brass,i*1.11,1.19,Z,.07,2.38,.09)
 box(ink,0,2.51,Z,2.37,.36,.08)
 label(yacht?'MUELLE':'SALIDA',0,2.51,Z-.06,1.48,.276,'#ffdb9a',P)
 if(placeSize){
   buildLandmark(A,kind,{X,Z,H:placeSize[2],box,shape,mesh,neon,label,block,spot,lantern,plant,couch,floor,bottle,art,rod,ball,ring,cone,standard,steel,glow,glass,spots,npcs,motions,rand})
 }else if(!club){
   floor(0,0,2*X,2*Z,shop?0x995f40:0xb47e50)
   box(accent,0,2,-Z-.1,2*X+.3,4,.21)
   for(let s of [-1,1]){
     box(0xe2d6c6,s*(X+.086),.52,0,.18,1.05,Z*2)
     box(ink,s*X,3.86,0,.18,.27,Z*2)
     box(0x70b1d9,s*X,2.35,0,.044,2.65,Z*2,0,0,0,glass)
     for(let j=-7;j<=7;j+=2)box(ink,s*X,2.26,j,.09,3.41,.078)
     for(let j=-7;j<=7;j+=2)box(0xeee0ce,s*(X+.03),1.95,j,.17,3.83,.37)
     box(ink,s*X,.13,0,.14,.24,Z*2)
     plant(s*5.15,5.85)
     lantern(s*2.8,-3,2.9);lantern(s*2.8,3,2.9)
   }
   neon(warm,0,3.62,-Z+.08,11.8,.052,.067)
   box(0x533122,0,3.87,-Z+.12,11.8,.41,.28)
   if(shop){
     label('MERCADO  /  SUR',-.7,2.92,-Z+.08,5.01,.74)
     for(let x of [-5.2,-2.94,5.16])for(let z of [-2.1,2.31]){
       block(x,z,1,3.18);box(ink,x,.94,z,.09,1.88,3.2)
       for(let j=0;j<4;j++){
         box(oak,x,.32+j*.44,z,1,.092,3.18)
         for(let s of [-1,1])for(let i=0;i<8;i++)bottle(x+s*.28,.37+j*.44,z-1.42+i*.398,(i>>1)+j+(s<0?1:0))
       }
     }
     box(teal,2.93,.5,2.32,1.24,1,3.32);box(white,2.93,1.012,2.32,1.34,.08,3.47);block(2.93,2.32,1.34,3.47)
     box(ink,2.91,1.29,2.98,.14,.48,.73,.03,0,-.25)
     npcs.push({x:4.05,z:2.71},{x:-1.12,z:-2})
     for(let i=0;i<2;i++){
       const product='product'+i
       if(A.taken(product))continue
       let z=1.34+i*2.23
       const gift=mesh(new T.BoxGeometry(.4,.33,.46),i?0xea9446:0x64ced0,2.64,1.22,z)
       mesh(new T.BoxGeometry(.12,.36,.49),brass,0,0,0,gift)
       const o=spot('shoplift',i?'Tomar billetera':'Tomar reloj',1.62,z,()=>{
         if(A.taken(product))return
         A.take(product);gift.visible=false;A.product();A.toast('Mercadería   +$460')
         spots.splice(spots.indexOf(o),1)
       })
     }
   }else{
     art(-.81,2,-Z+.076,4.03);couch(-.88,-5.62,0xe5c9a6)
     box(accent,-.88,.008,-3.73,4.23,.017,2.86)
     for(let i of [-1,1])box(brass,-.88+i*1.96,.02,-3.73,.044,.01,2.75)
     shape(rod,oak,-.88,.424,-3.68,.79,.093,.79);shape(rod,brass,-.88,.21,-3.68,.18,.42,.18);block(-.88,-3.68,1.49,1.49)
     plant(-5.25,-5.7,2.35);plant(5,-1.95,1.85)
     box(oak,-3.59,.31,2.19,3.92,.62,2.15);box(white,-3.59,.723,2.19,3.84,.28,2.09)
     block(-3.59,2.19,3.92,2.15);box(accent,-3.09,.89,2.19,2.86,.095,2.09)
     for(let i of [-1,1])shape(ball,white,-4.94,.932,2.19+i*.48,.36,.138,.48)
     box(ink,4.25,.45,3,2.34,.89,.86);box(white,4.25,.93,3,2.41,.12,.94);block(4.25,3,2.39,.9)
     for(let i=0;i<4;i++)bottle(3.47+i*.17,1,3,i)
     npcs.push({x:2.24,z:-2.49},{x:-2.21,z:.18})
   }
   function treasure(id,name,x,z,obj,pay,anim){
     if(A.taken(id)){obj.visible=false;return}
     const s=spot(id,name,x,z,()=>{
       if(A.taken(id))return
       A.take(id);A.award(id);A.money(pay);anim()
       if(id==='safe')A.crime(35)
       A.toast(name+'   +$'+pay.toLocaleString('es-UY'))
       spots.splice(spots.indexOf(s),1)
     })
   }
   let poly=new T.Shape()
   for(let i=0;i<=10;i++){const a=i*P/5,l=i%2?.208:.438;poly[i?'lineTo':'moveTo'](l*sin(a),l*cos(a))}
   let star=mesh(new T.ExtrudeGeometry(poly,{depth:.11,bevelThickness:.034,bevelSize:.029,bevelSegments:2}),new T.MeshStandardMaterial({color:0xffd146,emissive:0x9f4c02,metalness:.21,roughness:.28}),.18,1.36,.29)
   motions.push(()=>{star.rotation.y=t*1.88;star.position.y=1.38+.14*sin(t*3)})
   treasure('star','Recoger estrella',.18,.29,star,500,()=>star.visible=false)
   let sx=3.54,sz=-6.18
   block(sx,sz,1.44,1.3);box(0x273343,sx,.81,sz,1.44,1.62,1.34);box(0x10161e,sx,.84,sz+.671,1.21,1.32,.032)
   const door=safeDoor=new T.Group();door.position.set(sx-.59,.82,sz+.697);scene.add(door)
   mesh(new T.BoxGeometry(1.19,1.31,.114),0x455362,.591,0,.035,door)
   mesh(new T.TorusGeometry(.218,.029,10,28),brass,.57,0,.156,door)
   for(let i=0;i<3;i++)mesh(new T.BoxGeometry(.44,.032,.03),brass,.57,0,.156,door).rotation.z=i*P/3
   label('CAJA FUERTE',sx,2.23,-Z+.094,2.22,.33)
   treasure('safe','Abrir caja fuerte',sx,sz+1.57,door,2000,()=>{let start=t;motions.push(()=>door.rotation.y=-1.68*ease((t-start)/.61))})
 }else{
   const pw=yacht?6.4:8.8
   // Infinity pool, teak surround and aft salon. The surface leaves an actual hole for swimmers.
   floor(0,3.25,X*2,13.5,0xb77b51);floor(0,-9.25,X*2,1.5,0xb77b51)
   for(let s of [-1,1]){
     floor(s*(X+pw/2)/2,-6,X-pw/2,5,0xb77b51)
     box(white,s*(pw/2+.09),-.8,-6,.18,1.64,5.4)
     box(white,0,-.8,-6+s*2.6,pw,.18+1.46,.2)
     neon(aqua,s*(pw/2-.011),-.27,-6,.02,.045,5)
     box(0xa6e6f1,s*X,.49,0,.058,.96,Z*2,0,0,0,glass)
     box(yacht?white:ink,s*X,1,0,.13,.073,Z*2,0,0,0,steel)
     for(let j=-10;j<11;j+=2)shape(rod,yacht?white:ink,s*X,.51,j,.03,1.03,.03)
     for(let j=0;j<2;j++){
       const x=s*(X-1.21),z=-7.11+j*3.09
       box(white,x,.32,z,1,.21,2.15)
       box(teal,x,.25,z,.86,.34,1.92);box(white,x,.57,z-.65,.98,.22,.91,.46)
       block(x,z,1,2.22)
     }
     plant(s*(X-.56),-1.92,2.04)
     // Satin metal frames and tinted glass around the lounge.
     box(yacht?white:ink,s*(X-.32),1.91,4.51,.23,3.82,.23)
     box(0x3ea1c8,s*(X-.32),1.9,7.08,.08,3.74,5.06,0,0,0,glass)
     box(ink,s*(X-.32),.21,7.08,.14,.42,5.12)
     box(0x59b9eb,s*(X/2+1.01),1.89,4.49,X-2.65,3.77,.041,0,0,0,glass)
     box(yacht?white:ink,s*2.31,1.85,4.5,.11,3.7,.11)
     block(s*(X/2+1.15),4.5,X-2.3,.08)
     box(yacht?white:ink,s*(X-.32),3.78,7.14,.41,.45,5.55)
     neon(warm,s*(X-.32),3.53,7.14,.14,.043,5.32)
     couch(s*(X-2.32),5.59,white)
     shape(rod,ink,s*(X-2.32),.42,7.13,.16,.84,.16)
     shape(rod,oak,s*(X-2.32),.84,7.13,.7,.088,.7)
     block(s*(X-2.32),7.13,1.36,1.36)
     bottle(s*(X-2.32),.89,7.13,1)
     lantern(s*(X-2.32),7.13,3.01)
     plant(s*(X-.88),8.99,2)
   }
   box(0x0e707e,0,-1.66,-6,pw+.24,.17,5.31)
   for(let i=0;i<19;i++)box(0x3cb3b5,-pw/2+i*pw/18,-1.56,-6,.017,.023,5.031)
   for(let i=0;i<11;i++)box(0x3cb3b5,0,-1.56,-8.5+i/2,pw,.022,.017)
   surface(pw,5,0,-6,-.105,true)
   for(let s of [-1,1])shape(ring,white,s*.25+pw*.39,.05,-3.45,.275,.475,.33,0,P/2,0,steel)
   box(yacht?white:ink,0,3.83,4.46,X*2,.51,.74)
   neon(warm,0,3.568,4.28,X*2,.024,.022)
   // Cutaway roof vanishes automatically when looking in from above.
   const roof=mesh(new T.BoxGeometry(X*2,.21,5.57),yacht?white:0x3d2b28,0,3.99,7.15)
   motions.push(()=>roof.visible=cam.position.y<3.95||cam.position.z<2)
   if(yacht){
     // Open wheelhouse. The skipper can be seen steering from the deck.
     block(0,-9.78,2.47,.46)
     box(white,0,.56,-9.81,2.44,1.11,.45)
     box(ink,0,1.17,-9.81,2.46,.26,.53,-.16)
     for(let s of [-1,1]){
       box(ink,s*.74,1.38,-9.84,.69,.43,.073,-.27)
       box(0x146276,s*.74,1.38,-9.795,.63,.37,.013,-.27,0,0,glow)
       for(let i=0;i<5;i++)neon(aqua,s*.74-.19+i*.09,1.35+.04*sin(i*1.7),-9.76,.069,.021,.035)
       box(white,s*.96,1.57,-10,.043,.84,.043)
     }
     box(0x7fade6,0,1.66,-10.01,2.53,.65,.042,.21,0,0,glass)
     helm=new T.Group();helm.position.set(0,1.25,-9.445);scene.add(helm)
     mesh(new T.TorusGeometry(.237,.021,8,36),0x49312c,0,0,0,helm)
     mesh(new T.CylinderGeometry(.045,.045,.17,12),brass,0,0,-.066,helm).rotation.x=P/2
     for(let k=0;k<3;k++)mesh(new T.BoxGeometry(.47,.024,.027),brass,0,0,0,helm).rotation.z=k*P/3
     skipper=person('woman',6)
     for(let s of [-1,1]){
       box(white,s*X,-.97,0,.23,1.91,Z*2)
       box(ink,s*X,-1.91,0,.26,.29,Z*2)
       shape(ring,0xe75531,s*(X-.05),.53,-.91,.36,.36,.75,0,P/2)
       for(let i=-7;i<8;i+=2)shape(rod,ink,s*(X+.12),-.83,i,.315,.032,.315,0,0,P/2)
     }
     box(white,0,-1.07,10.05,X*2,2.08,.23)
     label('L U M A     /     P U N T A',0,-1,10.19,6,.62,'#18304a')
     // Rounded bowsprit and rail.
     for(let i=0;i<18;i++){
       let z=-10-.15*i,w=X*2*Math.sqrt(1-(i/18)**2)
       box(white,0,-1,z,w,2,.159)
       for(let s of [-1,1])box(white,w*s*.495,.29,z,.1,.58,.18)
     }
     box(white,0,3.88,8.97,4.2,.4,.37)
     shape(rod,white,0,5.01,8.97,.084,2.12,.084)
     shape(ball,white,0,6.17,8.97,.41,.36,.41)
     box(white,0,5.4,8.97,2.48,.16,.21)
   }else{
     for(let k=-5;k<=5;k++)box(oak,k*1.49,4.22,7.29,.124,.23,5.4)
     for(let s of [-1,1]){
       box(white,s*X,-1.93,0,.15,3.8,20)
       for(let i=-6;i<8;i+=3)box(0x244553,s*(X+.11),-1.85,i,.1,2.61,2.73)
     }
   }
   // Mirrored disco ball, pixel floor and two speaker stacks.
   const dx=-2.06,dz=.68
   box(ink,dx,.018,dz,5.65,.039,4.8)
   const tiles=new T.InstancedMesh(cube,glow,56),matrix=new T.Matrix4(),col=new T.Color()
   for(let j=0;j<7;j++)for(let i=0;i<8;i++){
     matrix.makeScale(.651,.015,.627);matrix.setPosition(dx+(i-3.5)*.697,.042,dz+(j-3)*.674)
     tiles.setMatrixAt(j*8+i,matrix)
   }
   scene.add(tiles)
   const pole=dx-2.67
   for(let s of [-1,1]){
     const z=dz+s*1.88;box(ink,pole,.842,z,.48,1.684,.7);block(pole,z,.48,.7)
     for(let j=0;j<2;j++){
       let y=.46+j*.77
       shape(rod,0x343e52,pole+.251,y,z,.27,.037,.27,0,0,-P/2)
       shape(ring,s===1?rose:aqua,pole+.272,y,z,.222,.222,.165,0,P/2,0,glow)
     }
     box(ink,pole,2.55,z,.068,2.01,.068)
     const lamp=new T.PointLight(s===1?rose:0x6785ff,4.2,6,1.75)
     lamp.position.set(pole+1,2.44,z);lights.push(lamp);scene.add(lamp)
   }
   box(ink,pole,3.53,dz,.1,.1,4.32)
   box(ink,pole+1.31,3.53,dz,2.71,.1,.1)
   shape(rod,ink,dx,3.42,dz,.025,.33,.025)
   const globe=discoBall=new T.Group();globe.position.set(dx,2.86,dz);scene.add(globe)
   mesh(new T.SphereGeometry(.405,18,12),0x7582ad,0,0,0,globe)
   const shards=new T.InstancedMesh(cube,glow,180),o=new T.Object3D()
   for(let j=0;j<9;j++)for(let i=0;i<20;i++){
     let a=i*P/10,b=(j-4)*.273
     o.position.set(.41*sin(a)*cos(b),.41*sin(b),.41*cos(a)*cos(b));o.rotation.set(-b,a,0,'YXZ');o.scale.set(.118*cos(b),.093,.024);o.updateMatrix()
     shards.setMatrixAt(i+j*20,o.matrix);shards.setColorAt(i+j*20,col.set([0x464768,0xf0edff,0x98b2ec,0xd38ac3,0x6abcd1][rand()*5|0]))
   }
   globe.add(shards)
   motions.push(()=>{
     globe.rotation.y=t*.79
     for(let i=0;i<56;i++){
       const wave=sin((i%8)*.83+Math.floor(i/8)*.62-t*3.1)
       tiles.setColorAt(i,col.setHSL(.76+.17*wave,.83,.28+.14*wave))
     }
     tiles.instanceColor.needsUpdate=true
     lights.forEach((l,i)=>l.intensity=4.3+2*sin(t*4+i*P))
   })
   // The attendant starts beside the open counter.
   const bx=3.62,bz=-.35
   box(ink,bx,1.49,bz-1.91,3.91,2.98,.31)
   label(yacht?'PUNTA  /  CLUB':'CASA  /  OCASO',bx,2.54,bz-1.739,3.43,.48,'#80fce8')
   for(let j=0;j<3;j++){
     box(oak,bx,.87+j*.48,bz-1.61,3.72,.068,.33)
     neon(warm,bx,.87+j*.48,bz-1.43,3.72,.021,.023)
     for(let i=0;i<16;i++)bottle(bx-1.68+i*.224,.91+j*.48,bz-1.61,i+j)
   }
   box(0x402b2a,bx,.54,bz,3.66,1.08,.74);box(white,bx,1.12,bz,3.96,.113,.89)
   for(let i=0;i<22;i++)box(oak,bx-1.7+i*.163,.55,bz+.39,.095,.89,.08)
   neon(warm,bx,1.046,bz+.434,3.68,.03,.02)
   block(bx,bz-.91,3.93,2.71)
   waiter=person('clerk',2);pose(waiter,1.05,.31,P)
   function order(food){
     const options=food?['Chivito canadiense','Pizza margarita','Sushi de salmón']:['Limonada con menta','Daiquiri de frutilla','Jugo de naranja']
     A.choose(food?'Comidas · menú de la casa':'Barra · elegí un trago',options.map((label,i)=>({label,action(){
       meal={food,i,label};play('serve');A.toast(label)
       if(tablet){release(tablet);scene.remove(tablet)}
       tablet=new T.Group();scene.add(tablet)
       const item=(g,c,x,y,z)=>mesh(g,c,x,y,z,tablet)
       function roll(c,r,h,y,top=r,x=0,z=0){return item(new T.CylinderGeometry(top,r,h,24),c,x,y,z)}
       if(!food){
         const c=[0xc6dc48,0xf44665,0xff8817][i]
         roll(0xebf5ee,.047,.023,.011);roll(c,.048,.155,.094,.069)
         roll(white,.071,.009,.173)
         roll(0xf7dcc3,.006,.142,.19,.006,.021).rotation.z=-.22
         roll(0xffd543,.037,.01,.17,.037,-.056).rotation.x=P/2
       }else if(!i){
         roll(0xc76c2c,.132,.044,.023);roll(0x698734,.145,.018,.052)
         roll(0x602620,.138,.044,.078);roll(0xf8bf47,.14,.02,.11)
         roll(0xb53223,.131,.023,.13);roll(0xe49b4e,.143,.054,.164,.115)
       }else if(i===1){
         roll(0xcd702a,.174,.026,.018);roll(0xffca6b,.15,.021,.033)
         for(let j=0;j<5;j++)roll(0xb7352a,.027,.008,.046,.027,.096*sin(j*1.26),.096*cos(j*1.26))
       }else{
         for(let j=-1;j<2;j++){
           item(new T.BoxGeometry(.07,.055,.123),white,j*.083,.04,0)
           item(new T.BoxGeometry(.078,.022,.125),0xfb8061,j*.083,.073,0)
         }
       }
     }})))
   }
   spot('drink','Pedir un trago',2.14,1.13,()=>order(false))
   spot('food','Pedir comida',5.02,1.15,()=>order(true))
   spot('dance','Bailar',dx,dz,()=>play('dance'))
   spot('swim','Nadar',0,-5.68,()=>play('swim'))
   if(A.guests()>=10)spot('replay','Repetir fiesta',-1.11,5.81,()=>play('party'))
 }
 for(const {g,mat,list,shore} of meshes.values()){
   const o=new T.InstancedMesh(g,mat,list.length)
   list.forEach(([m,c],i)=>{o.setMatrixAt(i,m);o.setColorAt(i,c)})
   o.castShadow=o.receiveShadow=!shore&&(mat===standard||mat===steel)
   if(shore)motions.push(()=>{o.rotation.y=travel*.0035;o.position.z=8*sin(travel*.045)})
   scene.add(o)
 }
 meshes.clear()
 const cycles={dance:4.3,serve:5.2,swim:3.84,party:10.9}
 const pw2=yacht?3.2:4.4
 function depth(x,z){return club?ease(min(pw2-abs(x),2.5-abs(z+6))/.68):0}
 function height(x,z){return depth(x,z)*(-1.18+.044*sin(t*3.25))}
 function play(k){if(!film){film=k;elapsed=0}}
 function showParty(){
   if(!club)return
   if(!spots.some(s=>s.id==='replay'))spot('replay','Repetir fiesta',-1.11,5.81,()=>play('party'))
   play('party')
 }
 function swim(obj,q,weight=1){
   const b=bones(obj);if(!b)return
   b[0].rotation.x=-1.03*weight;b[2].rotation.x=.16*weight;b[4].rotation.x=.62*weight
   for(let k=0;k<2;k++){
     const j=5+k*6,s=k*2-1
     b[j].rotation.x=.24*sin(q*2)*s*weight;b[j+1].rotation.x=-.21*(1+s*cos(q*2))*weight
     b[j+3].rotation.set(weight*(2.16+.74*cos(q)),0,s*weight*(.4+.68*(1+sin(q))))
     b[j+4].rotation.x=weight*(.3+.36*(1+cos(q)))
   }
 }
 function boogie(obj,q,n){
   const b=bones(obj);if(!b)return
   b[0].position.x=.118*sin(q);b[0].position.y=.889+.035*cos(2*q)
   b[0].rotation.y=.23*cos(q);b[2].rotation.z=-.154*sin(q);b[4].rotation.x=.13*cos(q*2)
   for(let k=0;k<2;k++){
     const j=5+k*6,s=k*2-1,l=.29+.24*s*sin(q)
     b[j].rotation.set(l,0,s*.17);b[j+1].rotation.x=-1.76*l
     b[j+3].rotation.set(.84+.45*cos(q+n),s*.24,s*(.83+.74*sin(q+s+n)+(n%3===k?.73:0)))
     b[j+4].rotation.set(.98+.42*cos(q*2),.05,-s*.26)
   }
 }
 function service(x,z){
   let a=ease(elapsed/1.74),b=ease((elapsed-1.6)/.55),c=ease((elapsed-2.52)/1.02)-ease((elapsed-4)/.84)
   const retreat=ease((elapsed-2.15)/1.03),wx=1.05+(x-.91-1.05)*a-.21*retreat,wz=.31+(z-.11-.31)*ease(elapsed/.61)+.79*retreat
   pose(waiter,wx,wz,Math.atan2(x-wx,wz-z),0,elapsed<1.6?1.25:(retreat>0&&retreat<1?.73:0),t*8)
   pose(hero,x,z,-.14*P)
   const wb=bones(waiter),hb=bones(hero)
   if(!wb||!hb)return
   wb[8].rotation.x=.26;wb[9].rotation.x=1.26-.97*b
   wb[14].rotation.x=.28;wb[15].rotation.x=1.21-.91*b
   hb[8].rotation.set(.51*b+.16*c,-.44*c,-.05*(1-c),'YXZ');hb[9].rotation.set(1.16*b+1.04*c,0,0)
   hb[4].rotation.x=.17*b+(meal.food?.11:-.23)*c
   const from=wb[10].getWorldPosition(new T.Vector3()),to=hb[10].getWorldPosition(new T.Vector3())
   from.lerp(to,b);tablet.position.copy(from);tablet.position.y+=.015
   const mouth=hb[4].getWorldPosition(new T.Vector3())
   mouth.x-=.119;mouth.y-=meal.food?.079:.088;mouth.z-=.135
   tablet.position.lerp(mouth,c*.77);tablet.rotation.x=c*(meal.food?.185:.58)
   tablet.scale.setScalar((meal.food?.67:.90)*(1-.52*ease((elapsed-3.8)/.3)));tablet.visible=true
 }
 const foam=[]
 if(club)for(let i=0;i<6;i++){
   let o=mesh(new T.RingGeometry(.89,1,36),new T.MeshBasicMaterial({color:0xe8ffff,transparent:true,opacity:.5,side:T.DoubleSide,depthWrite:false}))
   o.rotation.x=-P/2;o.visible=false;foam.push(o)
 }
 function ripple(i,x,z){let o=foam[i],p=(t*1.3+.32*i)%1;o.visible=true;o.position.set(x,-.084,z);o.material.opacity=.59*(1-p);o.scale.set(.25+.48*p,.18+.34*p,1)}
 // Apply both swimmers' strokes after posing them. Returning to the normal
 // follow trail resets the same skeleton as soon as it leaves the water.
 let partnerInPool=false,partnerYaw=0
 function pairSwim(x,z,dt,d){
   const friend=A.girl,cinema=film==='swim'
   if(!friend||!A.partner?.()||(!cinema&&d<.06)){partnerInPool=false;return}
   if(friend.parent!==scene)scene.add(friend)
   let gx,gz,heading
   if(cinema){
      // Same lap as the hero, separated by a quarter turn.
      const a=elapsed/cycles.swim*2*P-1.68
      gx=1.71*sin(a);gz=-6+.88*cos(a);heading=Math.atan2(1.71*cos(a),.88*sin(a))
   }else{
      const face=-hero.rotation.y,dx=sin(face),dz=-cos(face)
      const clampX=v=>clamp(v,-pw2+.73,pw2-.73),clampZ=v=>clamp(v,-7.78,-4.22)
      // Favour the trailing lane. Switch sides at the edge of the pool.
      let best=Infinity
      const f=friend.position
      for(const [a,b] of [[-1.04,.59],[-1.04,-.59],[0,1.15],[0,-1.15],[1.05,.66],[1.05,-.66]]){
        const px=clampX(x+dx*a-dz*b),pz=clampZ(z+dz*a+dx*b)
        const cost=max(0,.95-hypot(px-x,pz-z))*9+(partnerInPool?hypot(f.x-px,f.z-pz)*.28:0)+a*.09
        if(cost<best){best=cost;gx=px;gz=pz}
      }
      const delta=1-Math.exp(-dt*5.6),nx=gx-f.x,nz=gz-f.z
      heading=partnerInPool&&hypot(nx,nz)>.14?Math.atan2(nx,-nz):Math.atan2(x-gx,gz-z)
      if(partnerInPool){
        gx=clampX(f.x+nx*delta);gz=clampZ(f.z+nz*delta)
        let len=hypot(gx-x,gz-z)
        if(len>.001&&len<.71){gx=clampX(x+(gx-x)*.71/len);gz=clampZ(z+(gz-z)*.71/len)}
      }
   }
   if(!partnerInPool||cinema)partnerYaw=heading
   else partnerYaw+=Math.atan2(sin(heading-partnerYaw),cos(heading-partnerYaw))*min(1,dt*7)
   partnerInPool=true
   pose(friend,gx,gz,partnerYaw,height(gx,gz)+.061+.025*sin(t*4+1))
   swim(friend,t*3.92+1.1);ripple(5,gx,gz)
 }
 function onPartner(o){
   if(!club||partnerInPool||!o)return
   const {x,z}=o.position,d=depth(x,z)
   if(d>.06){
     o.position.y=height(x,z)+.061*d
     swim(o,t*3.92+1.1,d);ripple(5,x,z)
   }
 }
 function party(){
   const count=min(10,max(film==='party'?10:0,A.guests()||0))
   while(crowd.length<count)crowd.push(person('ped',crowd.length+3))
   crowd.forEach((obj,i)=>{
     if(i>=count){obj.visible=false;return}
     let q=5.42*t+i*1.67
     const x=-1.96+(i%3-1)*1.3,z=.05+Math.floor(i/3)*1.39
     if(i<6){
       pose(obj,x,z,Math.atan2(-1.99-x,z-.68)+.42*sin(q*.5),.047,1,q)
       boogie(obj,q,i);return
     }
     let n=i-6,delay=film==='party'?elapsed-3.33-.49*n:3
     const x0=(n-1.5)*1.18,z0=-1.35+cos(q*.43)*.088
     if(delay<0){pose(obj,x0,z0,P+.25*sin(q),0,.8,q);boogie(obj,q,i);return}
     if(delay<.99){pose(obj,x0,z0-(z0+3.42)*delay,0,0,2.33,q);return}
     const p=sat((delay-.99)/.83),w=max(0,delay-1.82),zz=-3.42-p*2.31+sin(t+n)*ease(w)*.68
     const xx=x0+cos(t+n)*ease(w)*.48
     pose(obj,xx,zz,(-t-n+P)*ease(w),2.98*p*(1-p)-1.18*p*p+.044*sin(q),0,q)
     if(p>.45)swim(obj,q,ease((p-.45)*2))
     if(p>.78)ripple(n,xx,zz)
   })
 }
 function update(x,z,dt){
   t+=dt
   for(const f of motions)f()
   if(!club)return
   if(yacht){
     const on=!!A.cruising?.()&&!(A.girl&&A.partner?.()&&(depth(x,z)>=.06||film==='swim'))
     skipper.visible=on
     if(on){
       travel+=dt*4.7
       helm.rotation.z=.28*sin(t*1.07)
       pose(skipper,0,-8.994,.035*sin(t))
       let b=bones(skipper)
       if(b)for(let j=8;j<15;j+=6){
         let side=j===8?-1:1
         b[j].rotation.set(.42+.08*side*sin(t),0,.08*side);b[j+1].rotation.x=1.24+.11*side*sin(t)
       }
     }
   }
   for(const f of foam)f.visible=false
   if(film)elapsed+=dt
   const d=depth(x,z)
   if(d>.65&&!touchPool){touchPool=true;A.award('swim')}
   if(d<.12)touchPool=false
   pose(waiter,1.05,.31,P+.21*sin(t))
   if(tablet)tablet.visible=false
   if(d>.04){swim(hero,t*4,d);ripple(4,x,z)}
   if(film==='serve'&&elapsed<cycles.serve)service(x,z)
   if(film==='dance'){pose(hero,x,z,P+.36*sin(t*4),.049,1.06,5.42*t);boogie(hero,5.42*t,3)}
   if(film==='swim'){
     const p=elapsed/cycles.swim*2*P,xx=1.71*sin(p),zz=-6+.81*cos(p)
     pose(hero,xx,zz,Math.atan2(1.71*cos(p),.81*sin(p)),height(xx,zz));swim(hero,t*4);ripple(4,xx,zz)
   }
   pairSwim(x,z,dt,d)
   party()
   if(film&&elapsed>=cycles[film]){
     const id=film==='serve'?(meal.food?'food':'drink'):film
     film=null;if(id!=='party'&&!(id==='swim'&&touchPool))A.award(id)
     if(tablet)tablet.visible=false
   }
 }
 function camera(x,z,yaw=0){
   const p=cam.aspect<1,eye=(x,y,z,tx,ty,tz,fov=52)=>{
     cam.position.set(x,y,z);cam.lookAt(tx,ty,tz);cam.fov=fov+(p?16:0);cam.updateProjectionMatrix();cam.updateMatrixWorld()
   }
   if(film==='party'){
     let e=elapsed
     if(e<3.32)return eye(1.29-e*.64,2.17+.45*cos(e),4.08,-2,1,.43,57)
     if(e<7.12)return eye(-4.85+1.11*(e-3.32),1.14+.26*cos(e),-8.28,.12,.46,-3.85,60)
     const a=(e-7.12)/3.78
     return eye(4.53+3*a,6.7+3*a,2.53+2*a,-.93,.23,-2.01,59)
   }
   if(film==='serve'){
     let q=ease((elapsed-1.77)/1.11)
     return eye(x-.84-q*.97,1.83-.22*q,z-2.88+q*2.12,x-.53+.46*q,1.19+.22*q,z,50-q*7)
   }
   if(film==='dance')return eye(x+2.26*sin(.77*elapsed),1.75,z+2.57*cos(.77*elapsed),x,1.15,z,52)
   if(film==='swim'){
     const f=partnerInPool?A.girl.position:hero.position
     return eye(2.45*cos(elapsed),2.65,-2.32,(hero.position.x+f.x)*.5,.17,(hero.position.z+f.z)*.5,56)
   }
   const sn=sin(yaw),cs=cos(yaw),limit=(a,b,l)=>abs(b)<.001?9:(l-Math.sign(b)*a)/abs(b)
   let dist=min(4.59,limit(x,-sn,X-.115),limit(z,cs,Z-.176)),tight=sat(1-dist/4.59)
   if(!club||z>3.28)dist=max(.25,dist)
   else dist=4.47
   const y=height(x,z)
   if(placeSize){
      const dy=placeSize[2]>6?1.82:1.04
      return eye(x-sn*dist,2.32+tight*.30,z+cs*dist,x+1.11*sn,dy,z-1.11*cs,60+tight*12)
   }
   eye(x-sn*dist,2.71+tight*.26+y*.6,z+cs*dist,x+.92*sn,.89+y*.57,z-.92*cs,57+tight*16)
 }
 for(const [index,n] of npcs.entries())Object.assign(n,{index,homeX:n.x,homeZ:n.z,yaw:n.x<0?1.96:-2.19,down:0,hurt:0})
 // Own only the geometry, generated labels and lights of this venue.
 // Actors share their skin and shadow resources with the exterior renderer.
 const owned=scene.children.filter(o=>o!==hero&&!o.userData.pose&&(o.isMesh||o===helm||o===discoBall||o===safeDoor))
 function release(root){
   root.traverse(o=>{
     if(o.isInstancedMesh)o.dispose()
     if(o.isMesh){
       o.geometry.dispose()
       if(o.material.map?.isCanvasTexture)o.material.map.dispose()
       o.material.dispose()
     }
   })
 }
 function dispose(){
   for(const o of owned)release(o)
   sun.shadow.dispose()
   if(tablet)release(tablet)
   for(const o of [waiter,skipper,...crowd])if(o)o.traverse(v=>v.skeleton?.dispose())
 }
 return {spawn,exit,spots,npcs,update,camera,cinematic:()=>!!film,handlesPartner:()=>partnerInPool||!!(yacht&&A.cruising?.()),onPartner,showParty,height,resolve,path,dispose}
}
