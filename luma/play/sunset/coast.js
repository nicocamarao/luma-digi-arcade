// Sunset Drive • Punta del Este. Small static pieces are combined by finish.
function sunsetMarineKit(T,root){
 const P=Math.PI,V=(...a)=>new T.Vector3(...a),batches=new Map()
 const surface=(color,g,x=0,y=0,z=0,rx=0,ry=0,rz=0,finish=0)=>{
  if(rx||ry||rz)g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ')))
  const c=new T.Color(color)
  if(!batches.has(finish))batches.set(finish,{p:[],n:[],c:[],i:[]})
  const b=batches.get(finish),k=b.p.length/3,v=g.attributes.position.array
  if(!g.attributes.normal)g.computeVertexNormals()
  const n=g.attributes.normal.array
  for(let i=0;i<v.length;i+=3){
   b.p.push(x+v[i],y+v[i+1],z+v[i+2]);b.n.push(n[i],n[i+1],n[i+2]);b.c.push(c.r,c.g,c.b)
  }
  if(g.index)for(let i of g.index.array)b.i.push(k+i)
  else for(let i=0;i<v.length/3;i++)b.i.push(k+i)
 }
 function flush(){
  for(const [id,b] of batches){
   const geo=new T.BufferGeometry()
   for(const [name,a] of [['position',b.p],['normal',b.n],['color',b.c]])geo.setAttribute(name,new T.Float32BufferAttribute(a,3))
   geo.setIndex(b.i)
   const opt={vertexColors:true,side:T.DoubleSide}
   const mat=id===2?new T.MeshBasicMaterial({...opt,toneMapped:false}):new T.MeshStandardMaterial({...opt,roughness:[.73,.23,0,.12,.12][id],metalness:[.04,.36,0,.38,.15][id]})
   if(id===4){mat.transparent=true;mat.opacity=.44;mat.depthWrite=false;mat.roughness=.12;mat.metalness=.15}
   const obj=new T.Mesh(geo,mat);obj.castShadow=id!==2&&id!==4;obj.receiveShadow=id!==2;root.add(obj)
  }
  batches.clear()
 }
 const box=(c,x,y,z,w,h,l,f=0,rx=0,ry=0,rz=0)=>surface(c,new T.BoxGeometry(w,h,l),x,y,z,rx,ry,rz,f)
 const cyl=(c,x,y,z,r,R,h,f=0,rx=0,rz=0,n=16)=>surface(c,new T.CylinderGeometry(r,R,h,n),x,y,z,rx,0,rz,f)
 const oval=(c,x,y,z,w,h,d,f=0,rx=0,ry=0,rz=0)=>surface(c,new T.SphereGeometry(1,20,10).scale(w,h,d),x,y,z,rx,ry,rz,f)
 const rod=(c,a,b,r,R=r,f=1,n=7)=>{
  const v=V(...a),e=V(...b).sub(v),h=e.length()
  if(h<.0001)return
  v.addScaledVector(e,.5)
  const q=new T.Quaternion().setFromUnitVectors(V(0,1,0),e.normalize())
  surface(c,new T.CylinderGeometry(R,r,h,n).applyQuaternion(q),v.x,v.y,v.z,0,0,0,f)
 }
 function mesh(c,p,i,f=0){
  const g=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(p.flat(),3));g.setIndex(i);surface(c,g,0,0,0,0,0,0,f)
 }
 const quad=(c,a,b,d,e,f=0)=>mesh(c,[a,b,d,e],[0,1,2,0,2,3],f)
 function label(s,x,y,z,w,h,ry=0,bg='#112a4a',fg='#ffffea'){
  const cv=document.createElement('canvas');cv.width=768;cv.height=Math.round(768*h/w)
  const ctx=cv.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,768,cv.height)
  ctx.fillStyle=fg;ctx.font='bold '+Math.floor(cv.height*.69)+'px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(s,384,cv.height*.54,720)
  const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const obj=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map,roughness:.48,side:T.DoubleSide}))
  obj.position.set(x,y,z);obj.rotation.y=ry;root.add(obj)
 }
 return {P,V,surface,box,cyl,oval,rod,mesh,quad,label,flush}
}
function craft(A,kind){
 const {T}=A,o=new T.Group(),{P,box,cyl,oval,rod,mesh,quad,label,flush,surface}=sunsetMarineKit(T,o)
 const white=0xf4f4ef,navy=0x102442,glass=0x163456,sky=0x3974a1,brass=0xc9974b,chrome=0xb2c4d5,black=0x161a26,teak=0xd19058,light=0xffefb8
 const sides=[-1,1],red=0xfc2535,green=0x48ffc4
 const loop=(c,x,y,z,r,t,rx=0,ry=0)=>surface(c,new T.TorusGeometry(r,t,7,28),x,y,z,rx,ry,0,1)
 // Longitudinal rings [z, y, half-width, half-height].
 function fuselage(c,rings,start=0,end=2*P,f=1){
  const p=[],idx=[],n=30
  for(const [z,y,w,h] of rings)for(let j=0;j<=n;j++){
   const t=start+(end-start)*j/n,k=p.length
   p.push([w*Math.sin(t),y+h*Math.cos(t),z])
   if(k>n&&j)idx.push(k-n-2,k-n-1,k,k-n-2,k,k-1)
  }
  mesh(c,p,idx,f)
 }
 let rotors,tail,beacons=[]
 function lamp(c,x,y,z,r=.09){
  const a=new T.Mesh(new T.SphereGeometry(r,8,6),new T.MeshBasicMaterial({color:c,toneMapped:false}));a.position.set(x,y,z);o.add(a);beacons.push(a)
 }
 if(kind==='yacht'){
  const sections=[[-12,.04,3.09],[-10.6,1.46,2.98],[-8,2.72,2.66],[-5,3.35,2.32],[-2,3.67,2.15],[3,3.8,2.15],[8,3.69,2.15],[10,3.5,2.15]]
  for(const s of sides){
   let prev
   for(const [z,w,h] of sections){
    const row=[[0,-1.1,z],[s*w*.79,-.18,z],[s*w*.83,.13,z],[s*w*.87,.34,z],[s*w*.94,.94,z],[s*w*.99,1.4,z],[s*w,1.55,z],[s*w,h-.13,z],[s*w,h,z],[s*w*.91,h,z],[0,h,z]]
    if(prev)for(let j=0;j<row.length-1;j++)quad([navy,navy,brass,navy,glass,chrome,white,white,white,teak][j],prev[j],row[j],row[j+1],prev[j+1],j===9?0:1)
    if(prev){
     for(let dy of [.4,.83])rod(chrome,[prev[8][0]*.97,prev[8][1]+dy,prev[8][2]],[s*w*.97,h+dy,z],.03)
     for(let j=0;j<3;j++){
      const x=(prev[8][0]+(s*w-prev[8][0])*j/3)*.97,y=prev[8][1]+(h-prev[8][1])*j/3,zz=prev[8][2]+(z-prev[8][2])*j/3
      rod(chrome,[x,y,zz],[x,y+.83,zz],.025)
     }
    }
    prev=row
   }
   for(let z=1;z<=9;z+=1.33)box(chrome,s*3.62,1.14,z,.085,.45,.08,1)
   for(let z=3;z<=8;z+=1.78){
    box(white,s*3.23,2.41,z,.65,.52,1.72,0);box(0x22647e,s*3.51,2.73,z,.16,.57,1.74,0)
   }
   for(let j=0;j<5;j++)box(brass,s*(1.05+j*.38),2.38,9.6,.26,.45,.45,1)
   box(white,s*2.2,2.46,-5.63,1.1,.19,2.66,0,.11)
   box(0x209caa,s*2.2,2.7,-4.48,1.03,.21,.47,0,.27)
   rod(chrome,[s*2.62,2.16,.6],[s*2.17,4.75,-.3],.105)
   rod(chrome,[s*2.6,2.25,-3.55],[s*2.24,4.69,-2.24],.075)
   quad(glass,[s*2.65,2.26,-3.7],[s*2.65,2.21,-1.22],[s*2.26,4.52,-.3],[s*2.12,4.52,-2.35],4)
   lamp(s===-1?red:green,s*2.61,4.77,-1)
   loop(0xf96126,s*3.65,2.93,5.46,.38,.089,0,P/2)
   // Twin swim ladders. Sol always drops the ladder on the open-water side.
   for(let z of [1.59,2.31]){
     rod(chrome,[s*4.01,-.61,z],[s*4.01,2.94,z],.043)
     rod(chrome,[s*3.52,2.94,z],[s*4.01,2.94,z],.044)
     rod(chrome,[s*3.52,2.94,z],[s*3.52,2.17,z],.041)
   }
   for(let j=0;j<9;j++)box(j===8?0xff7729:teak,s*4.01,-.459+.32*j,1.95,.185,.067,.73)
   box(0x11b2aa,s*3.13,2.166,1.95,.78,.023,.77)
  }
  box(navy,0,.63,9.83,6.45,1.38,.4,1);box(white,0,1.72,9.84,6.88,.84,.39,1)
  label('L U M A    /    P U N T A   D E L   E S T E',0,1.68,10.05,4,.47,0,'#edece3','#183653')
  box(white,0,.36,10.58,5.32,.24,1.24,1);box(teak,0,.51,10.58,5.21,.07,1.22)
  for(let i=0;i<6;i++)box(teak,0,.71+.25*i,10.72-.14*i,1.46,.21,.34)
  for(let i=-16;i<=16;i++)box(0xa46439,i*.2,2.154,4,.012,.008,11.9)
  box(glass,0,2.8,-2.71,5.21,1.13,1.83,3)
  quad(glass,[-2.65,2.75,-3.75],[2.65,2.75,-3.75],[2.15,4.55,-2.35],[-2.15,4.55,-2.35],4)
  box(white,0,4.65,-1.25,5.15,.2,3.92,1);box(navy,0,4.77,-1.25,4.93,.07,3.73,1)
  cyl(chrome,0,5.46,-1,.1,.19,1.52,1);cyl(white,0,5.84,-1,.42,.42,.29,1)
  box(chrome,0,5.43,-1,2,.09,.11,1);box(white,0,6.19,-1,1.23,.14,.21,1)
  box(white,0,2.68,-.77,1.8,1.06,1.02,1);box(black,0,3.23,-.54,1.6,.12,.65,1,.28)
  for(const s of sides)box(0x27baf9,s*.47,3.32,-.54,.39,.04,.28,2,.27)
  loop(navy,0,3.19,-.115,.24,.025,-.25);cyl(chrome,0,3.19,-.18,.081,.081,.3,1,P/2)
  for(let j=0;j<3;j++)rod(chrome,[0,3.19,-.115],[Math.sin(j*2.094)*.24,3.19+Math.cos(j*2.094)*.24,-.115],.016)
  rod(chrome,[2.78,2.18,9.92],[2.78,3.8,9.92],.035)
  for(let i=0;i<7;i++)box(i%2?0x2285d7:white,3.24,3.77-i*.08,9.92,.91,.08,.016)
 }else if(kind==='heli'){
  const shell=[[-3.27,1.72,.01,.01],[-3.14,1.73,.48,.53],[-2.56,1.81,.97,1],[-1.71,1.92,1.23,1.24],[-.65,1.94,1.31,1.32],[1.28,1.98,1.25,1.23],[2.3,2.07,.97,.93],[3.35,2.21,.5,.55],[7.42,2.7,.17,.2],[7.61,2.73,.01,.01]]
  fuselage(white,shell);fuselage(navy,shell.map(([z,y,w,h])=>[z,y,w*1.013,h*1.013]),1.76,4.52)
  fuselage(glass,shell.slice(0,5).map(([z,y,w,h])=>[z-.014,y,w*1.014,h*1.015]),-1.68,1.68,3)
  for(let j=1;j<=4;j++){
   const [z,y,w,h]=shell[j],[Z,Y,W,H]=shell[j-1]
   rod(navy,[0,y+h,z],[0,Y+H,Z],.045)
  }
  for(const s of sides){
   box(navy,s*1.206,1.89,.34,.14,1.92,1.93,1)
   for(let j=0;j<2;j++)box(glass,s*1.295,2.27,-.15+j*.97,.06,.85,.89,3)
   box(0x259eda,s*1.3,1.22,.37,.05,.14,1.91,1)
   label('POLICÍA',s*1.322,1.68,.34,1.62,.32,s*P/2);label('DE MONTEVIDEO',s*1.322,1.39,.34,1.89,.23,s*P/2)
   rod(black,[s*1.29,.09,-2.19],[s*1.29,.09,2.22],.09)
   rod(black,[s*1.29,.09,-2.19],[s*1.29,.25,-2.67],.086,.056)
   for(let z of [-1.24,1.44])rod(black,[s*.81,1.14,z],[s*1.29,.09,z+.12],.065)
   cyl(navy,s*.57,3.07,.52,.38,.37,2.33,1,P/2)
   cyl(black,s*.57,3.08,1.74,.31,.35,.22,1,P/2)
   box(navy,s*.91,2.65,6.26,1.82,.09,.52,1)
   lamp(s===1?0x188bff:red,s*1.32,1.8,1.34,.135)
  }
  quad(navy,[0,2.52,6.3],[0,2.5,7.66],[0,4.4,7.97],[0,4.35,7.18],1)
  oval(white,0,.88,-2.31,.31,.33,.31,1);cyl(light,0,.77,-2.59,.2,.2,.08,2,P/2)
  cyl(chrome,0,3.66,.12,.11,.21,.84,1);cyl(black,0,4,.12,.37,.35,.18,1)
  rotors=new T.Group();tail=new T.Group();rotors.position.set(0,4.08,.12);tail.position.set(.28,3.05,7.31);o.add(rotors,tail)
  for(let [obj,n,r,w] of [[rotors,4,6.12,.24],[tail,4,1.22,.109]]){
   const kit=sunsetMarineKit(T,obj)
   for(let i=0;i<n;i++){
    const a=i*2*P/n
    kit.box(black,Math.cos(a)*r/2,0,-Math.sin(a)*r/2,r,.038,w,1,0,a)
    kit.box(0xffbc36,Math.cos(a)*(r-.13),.004,-Math.sin(a)*(r-.13),.22,.043,w,1,0,a)
   }
   kit.flush()
  }
  tail.rotation.z=P/2
 }else{
  const shell=[[-9,1.83,.005,.005],[-8.5,1.89,.48,.41],[-7.53,2,.99,.81],[-6.27,2.13,1.27,1.21],[-5.3,2.2,1.32,1.32],[3.31,2.2,1.32,1.32],[5.15,2.35,1.1,1.11],[7.68,2.8,.59,.63],[9.6,3.11,.01,.01]]
  fuselage(white,shell)
  const inflated=shell.map(([z,y,w,h])=>[z,y,w+.013,h+.013])
  fuselage(navy,inflated,1.82,2*P-1.82);fuselage(brass,inflated,1.67,1.76);fuselage(brass,inflated,-1.76,-1.67)
  fuselage(glass,inflated.slice(2,4),-1.37,1.37,3)
  rod(white,[0,2.84,-7.53],[0,3.38,-6.27],.043)
  for(const s of sides){
   for(let j=0;j<9;j++)oval(glass,s*1.304,2.5,-4.59+j*.93,.049,.295,.226,3,0,0,s*.215)
   for(const [y,z,l,w,span,offset] of [[1.26,-1.72,4.9,1.41,9.72,4.93],[6.19,6.12,2.49,.98,3.81,1.83]]){
    const v=[[0,y-.11,z],[s*span,y+.41,z+offset],[s*span,y+.42,z+offset+w],[0,y-.11,z+l],[0,y+.27,z+.79],[s*span,y+.53,z+offset+.4]]
    mesh(white,v,[0,1,2,0,2,3,0,4,1,4,5,1,4,5,2,4,2,3,1,5,2],1)
    rod(chrome,v[0],v[1],.07,.035)
    if(span>5){
     quad(navy,v[1],v[2],[s*(span+.36),y+1.92,z+offset+1.68],[s*(span+.36),y+1.91,z+offset+1.01],1)
     lamp(s===1?green:red,...v[1])
    }
   }
   box(white,s*1.68,2.72,4.26,2.1,.23,1.53,1)
   cyl(navy,s*2.32,2.91,4.56,.64,.79,3.47,1,P/2)
   cyl(chrome,s*2.32,2.91,2.79,.79,.78,.18,1,P/2)
   cyl(black,s*2.32,2.91,2.69,.67,.67,.05,1,P/2)
   cyl(chrome,s*2.32,2.91,6.37,.51,.65,.33,1,P/2);cyl(black,s*2.32,2.91,6.55,.46,.46,.05,1,P/2)
   for(let j=0;j<15;j++){const a=j*2*P/15;rod(0x464958,[s*2.32,2.91,2.66],[s*2.32+Math.cos(a)*.62,2.91+Math.sin(a)*.62,2.66],.042,.016)}
   for(let [x,z] of [[s*2.53,1.46],[s*.138,-5.81]]){
    rod(chrome,[x,1.45,z],[x,.32,z],.081)
    cyl(black,x,.33,z,.33,.33,.24,0,0,P/2);cyl(chrome,x,.33,z,.19,.19,.26,1,0,P/2)
   }
  }
  quad(navy,[0,3.07,4.2],[0,2.8,8.73],[0,6.28,8.72],[0,6.28,6.89],1)
  quad(brass,[0,3.39,4.68],[0,3.39,5.06],[0,6.22,7.4],[0,6.22,7.13],1)
 }
 flush()
 let time=0,wake,prev=null
 if(kind==='yacht'&&A.noiseMap){
  const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,
   uniforms:{clock:{value:0},amp:{value:0},foam:{value:A.noiseMap}},
   vertexShader:`varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec2 p;uniform sampler2D foam;uniform float clock,amp;
    void main(){
     vec2 q=vec2(abs(p.x-.5)*2.,1.-p.y);
     float a=texture2D(foam,q*vec2(3.,6.)-vec2(0.,clock*.8)).r;
     float b=texture2D(foam,q*vec2(5.,9.)-vec2(0.,clock*1.1)).g;
     float h=1.-smoothstep(.018,.165,abs(q.x-.27-q.y*.68+.11*(b-.5)));
     h+=.48*(1.-smoothstep(.16,.42,q.x))*smoothstep(.17,.24,q.y);
     float fade=(1.-smoothstep(.37,1.,q.y))*smoothstep(.0,.14,q.y);
     gl_FragColor=vec4(.88,.96,1.,amp*fade*h*smoothstep(.65,1.34,a+b));
     #include <colorspace_fragment>
    }`})
  wake=new T.Mesh(new T.PlaneGeometry(24,34),mat);wake.position.set(0,-.19,20);wake.rotation.x=-P/2;o.add(wake)
 }
 o.userData.update=(dt=.016)=>{
  if(wake){
   const u=wake.material.uniforms,v=prev?o.position.distanceTo(prev)/Math.max(.001,dt):0
   prev=prev||new T.Vector3();prev.copy(o.position)
   u.clock.value=time;u.amp.value+=(Math.min(1,v*.115)-u.amp.value)*Math.min(1,dt*4)
   wake.visible=u.amp.value>.025
  }
  time+=dt
  if(rotors){rotors.rotation.y+=26*dt;tail.rotation.x+=42*dt}
  beacons.forEach((a,i)=>a.visible=kind==='yacht'||(time*4+i*.5)%1<.48)
 }
 return o
}
function buildCoast(A){
 const {T,scene,skyMap,noiseMap}=A,root=new T.Group()
 const {P,V,surface,box,cyl,oval,rod,mesh,quad,label,flush}=sunsetMarineKit(T,root)
 const {cos,sin,min,max,abs,hypot}=Math,clamp=(x,a,b)=>max(a,min(x,b))
 let seed=2485
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 scene.add(root)
 const sand=0xe5ba8c,cream=0xf2ece0,white=0xfefaf0,road=0x505667,dark=0x263349,teal=0x157678,wood=0xae673c,glass=0x395b72,blue=0x1d497c,orange=0xe85c38,lit=0xffdf98
 const palette=[teal,orange,0x287fba,0xe0a834,0xea4263]
 // Shoreline and collision use the same rounded footprint.
 const geo={x:8,z:-48,w:73,d:154,r:42}
 function shore(x,z,delta=0){
  const X=x-geo.x,Z=z-geo.z,a=abs(X)-31,b=abs(Z)-112
  const h=hypot(max(a,0),max(b,0))
  const nx=(h?max(a,0)/h:Number(a>b))*Math.sign(X),nz=(h?max(b,0)/h:Number(a<=b))*Math.sign(Z)
  return [h+min(max(a,b),0)-42-delta,nx,nz]
 }
 const obstacles=[],waterObstacles=[[-93,-64,-3.1,3.1]]
 const block=(x,z,w,d)=>obstacles.push([x-w/2,x+w/2,z-d/2,z+d/2])
 function avoid(p,r,rects){
  for(const [x0,x1,z0,z1] of rects){
   const dx=p.x-clamp(p.x,x0,x1),dz=p.z-clamp(p.z,z0,z1)
   if(abs(dx)>=r||abs(dz)>=r)continue
   const d=hypot(dx,dz)
   if(d>.0001){if(d<r){p.x+=dx*(r/d-1);p.z+=dz*(r/d-1)}}
   else{
    const a=[p.x-x0,x1-p.x,p.z-z0,z1-p.z],k=a.indexOf(min(...a))
    if(k<2)p.x=k?x1+r:x0-r;else p.z=k===2?z0-r:z1+r
   }
  }
  return p
 }
 function resolve(x,z,r=.35){
  r=clamp(r,.1,2.7)
  if(x< -62.5&&abs(z)<4.5&&x> -102)return {x:max(x,-93+r),z:clamp(z,-3+r,3-r)}
  const p=avoid({x,z},r,obstacles)
  const [d,nx,nz]=shore(p.x,p.z,-r)
  if(d>0){p.x-=d*nx;p.z-=d*nz}
  return p
 }
 function wet9(x,z,r=.74){
   if(shore(x,z,r)[0]<0)return false
   return !waterObstacles.some(([a,b,c,d])=>x>a-r&&x<b+r&&z>c-r&&z<d+r)
 }
 function resolveWater(x,z,r=10){
  r=clamp(r,5,10)
  let p={x:clamp(x,-330,338),z:clamp(z,-361,299)}
  for(let j=0;j<2;j++){
   const [d,nx,nz]=shore(p.x,p.z,r)
   if(d<0){p.x-=d*nx;p.z-=d*nz}
   avoid(p,r,waterObstacles)
  }
  return p
 }
 const clock={value:0}
 const sea=new T.Mesh(new T.PlaneGeometry(2500,2500),new T.ShaderMaterial({
  uniforms:{t:clock,sky:{value:skyMap},grain:{value:noiseMap}},
  vertexShader:'varying vec3 ocean;void main(){vec4 p=modelMatrix*vec4(position,1.);ocean=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
  fragmentShader:`uniform sampler2D sky,grain;
   uniform float t;
   varying vec3 ocean;
   void main(){
    vec2 p=ocean.xz;
    vec2 q=abs(p-vec2(8.,-48.))-vec2(31.,112.);
    float d=length(max(q,vec2(0.)))+min(max(q.x,q.y),0.)-42.;
    vec2 a=texture2D(grain,p*vec2(.038,.13)+t*vec2(.008,.032)).rg;
    vec2 b=texture2D(grain,p*vec2(.082,.31)-t*vec2(.016,.026)).gb;
    vec2 f=(a+b-1.)*.47;
    vec3 v=normalize(cameraPosition-ocean),n=normalize(vec3(f.x,1.,f.y));
    vec3 r=reflect(-v,n);
    vec3 sun=normalize(vec3(.385,.105,-.922));
    vec3 c=texture2D(sky,vec2(atan(r.x,-r.z)*.15915494+.5,clamp(r.y,.001,.999))).rgb;
    vec3 deep=mix(vec3(.037,.42,.44),vec3(.009,.054,.119),smoothstep(1.,55.,d));
    float halo=pow(max(dot(sun,r),0.),180.);
    vec3 col=mix(deep,pow(c,vec3(2.2)),.24+.72*pow(1.-max(dot(v,n),0.),3.));
    col+=vec3(1.,.6,.26)*(halo*.57+pow(halo,10.)*2.9);
    float surf=abs(sin(d*1.94-t*1.7+f.x*3.7));
    col=mix(col,vec3(.96,.88,.74),(1.-smoothstep(.08,.36,surf))*(1.-smoothstep(.25,5.,d))*.65);
    col=mix(col,vec3(.81,.455,.32),smoothstep(175.,665.,distance(ocean,cameraPosition)));
    gl_FragColor=vec4(col,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 }))
 sea.rotation.x=-P/2;sea.position.y=-.27;root.add(sea)
 const corners=[[39,64],[-23,64],[-23,-160],[39,-160]],outline=[]
 for(let i=0;i<4;i++)for(let j=0;j<=16;j++){
  const a=(i+j/16)*P*.5,[x,z]=corners[i]
  outline.push([x+42*cos(a),0,z+42*sin(a)])
 }
 for(let i=0;i<outline.length;i++){
  const a=outline[i],b=outline[(i+1)%outline.length]
  mesh(sand,[[8,0,-48],b,a],[0,1,2])
  quad(sand,a,b,[b[0],-.52,b[2]],[a[0],-.52,a[2]])
 }
 // Concrete apron, airstrip, marina esplanade and cross-streets.
 box(0xcfb599,-52,-.037,-48,18,.09,220)
 box(0xcbb59b,0,-.02,-48,89,.058,222)
 for(const [x,z,w,d] of [[-42,-45,10,217],[38,-45,10,217],[-1,-134,82,10],[-1,-66,82,10],[-1,0,82,10],[-1,57,82,10],[-55,-134,14,106]]){
  box(road,x,.007,z,w,.015,d)
  const horizontal=w>d
  for(let j=-max(w,d)/2+2;j<max(w,d)/2;j+=5)box(0xf6c968,x+(horizontal?j:0),.019,z+(horizontal?0:j),horizontal?2:.091,.005,horizontal?.091:2)
 }
 for(let i=0;i<9;i++)box(cream,-60.8+i*1.45,.022,-86,.83,.008,5)
 for(let z=-180;z<=-90;z+=10)for(const s of [-1,1])cyl(0x8dffeb,-55+6.7*s,.079,z,.115,.15,.14,2)
 // Apartments with projecting balconies and dusk windows.
 for(const x of [-24,2,23])for(const z of [-113,-87,-47,-20,19,42]){
  const w=x===-24?18:16,d=15,levels=3+Math.floor(rand()*14),h=levels*3.04+3.5
  block(x,z,w,d)
  box([0xd9c5b0,0xd4d4d9,0xe5d7c1][Math.floor(rand()*3)],x,h/2,z,w,h,d)
  box(glass,x,1.72,z,w+.04,3.16,d+.04,3)
  for(let s of [-1,1]){
   box(cream,x+s*(w/2-.5),1.75,z,.78,3.55,d+.18)
   box(cream,x,h/2,z+s*(d/2+.03),.39,h,.22)
  }
  for(let j=0;j<levels;j++){
   const y=j*3.04+3.6
   box(cream,x,y,z,w+1.9,.22,d+1.74)
   box(rand()<.29?0x537186:glass,x,y+1.64,z,w+.02,2.46,d+.02,3)
   for(let s of [-1,1]){
    box(0x748b9a,x+s*(w/2+.76),y+.55,z,.08,.9,d+1.54,1)
    box(0x798b9c,x,y+.55,z+s*(d/2+.75),w+1.51,.9,.08,1)
    for(let k=-2;k<=2;k++){
     const glow=rand()<.087
     box(glow?0xffc78a:dark,x+s*(w/2+.034),y+1.66,z+k*2.74,.055,2.35,glow?2.1:.137,glow?2:1)
     box(glow?0xffdea2:dark,x+k*3.01,y+1.66,z+s*(d/2+.038),glow?2.29:.12,2.35,.07,glow?2:1)
    }
   }
  }
  box(cream,x,h+.29,z,w+1.48,.63,d+1.48)
  box(0xb5aa9d,x,h+1.69,z,w*.38,2.85,d*.44)
  if(rand()<.56){cyl(dark,x,h+6,z,.056,.116,8);cyl(0xff4923,x,h+10,z,.146,.143,.19,2)}
 }
 // Date palms on the waterfront.
 function palm(x,z,h){
  block(x,z,.51,.51)
  const p=[x+.51,h,z+.32]
  rod(0x76523c,[x,0,z],p,.24,.122,0,10)
  for(let i=0;i<13;i++){
   const a=i*2.4,dy=i%2?1.72:.7,dx=cos(a),dz=sin(a),w=.46
   const at=(d,y,t)=>[p[0]+d*dx-t*dz,h+y,p[2]+d*dz+t*dx]
   const c=[0x32603a,0x467945,0x234b32,0x677f36][i%4]
   mesh(c,[p,at(1.55,dy,w),at(1.55,dy+.24,0),at(1.55,dy,-w),at(2.75,dy-.52,w*.67),at(2.75,dy-.41,0),at(2.75,dy-.52,-w*.67),at(3.49,dy-1.75,0)],[0,1,2,0,2,3,1,2,4,2,5,4,2,3,5,3,6,5,4,5,7,5,6,7])
  }
 }
 for(let j=-72;j<=62;j+=13){
  palm(-48.21,j,5.45+rand()*2.35);palm(46.4,j+3,5.9+rand()*2.7)
  cyl(dark,-60,2.13,j,.059,.12,4.26);cyl(lit,-60,4.27,j,.48,.16,.34,2);cyl(dark,-60,4.5,j,.24,.5,.13)
 }
 // Los Dedos on Playa Brava. Curved shafts, close-set joints and recessed nails.
 for(const [x,z,h,r,lean] of [[57,-49,2.4,1.17,-.79],[60,-53,4.91,1.03,-.38],[63.18,-54,6.14,1.16,.01],[66.36,-53.6,5.33,1.04,.37],[69.17,-51.09,3.65,.92,.52]]){
  const stone=0xd6baa1
  const at=t=>[x+lean*t,h*t,z+t*t*.48]
  for(let j=0;j<4;j++)rod(stone,at(j/4),at((j+1)/4),r*(1.11-j*.058),r*(1.052-j*.058),0,22)
  oval(stone,...at(1),r*.88,r*.79,r*.88,0)
  oval(0x96725e,x+lean,h-.021,z+1.23,r*.64,.67,.17,0,.22)
  oval(0xe4cab2,x+lean,h+.035,z+1.26,r*.58,.61,.177,0,.22)
  block(x,z,2*r,2*r)
 }
 label('PLAYA BRAVA    /    LA MANO',51,1.7,-53,5.4,.85,-P/2,'#15616d')
 for(let z of [-55,-51])cyl(dark,51,.82,z,.063,.063,1.63)
 for(let j=0;j<32;j++){
  const x=54+(j%2)*11+rand()*3,z=-128+j*6
  if(abs(z+52)<12||abs(z)<7)continue
  const shade=palette[j%5],y=2.03+rand()*.27
  cyl(wood,x,y*.5,z,.033,.048,y)
  for(let k=0;k<12;k++){
   const a=P*k/6,b=P*(k+1)/6
   mesh(k%2?cream:shade,[[x,y+.6,z],[x+1.76*cos(a),y,z+1.76*sin(a)],[x+1.76*cos(b),y,z+1.76*sin(b)]],[0,1,2])
  }
  for(let s of [-1,1]){
   box(white,x,.31,z+s*.81,1.96,.093,.72)
   box(shade,x-.93,.57,z+s*.81,.83,.076,.71,0,0,0,-.73)
   for(let w of [-.66,.66])box(wood,x+w,.16,z+s*.81,.066,.33,.57)
  }
 }
 // Faro de Punta del Este and lantern gallery.
 const fx=-9,fz=80
 block(fx,fz,7.6,7.6)
 cyl(0xcbb39b,fx,11.6,fz,2.38,3.86,23.2,0,0,0,32)
 for(let j=0;j<=23;j++)cyl(0xbda789,fx,j,fz,3.91-j*.064,3.92-j*.064,.092,0,0,0,32)
 for(let j=0;j<5;j++)for(let s of [-1,1])box(dark,fx,.97+j*4.38,fz+s*(3.75-j*.286),.92,1.8,.41)
 cyl(cream,fx,23.36,fz,3.18,2.41,.72);cyl(dark,fx,23.81,fz,3.22,3.31,.18)
 cyl(0xffda89,fx,25.26,fz,1.75,1.75,2.94,2)
 for(let j=0;j<16;j++){
  const a=j*P/8,b=(j+1)*P/8
  const at=(a,r,y)=>[fx+r*cos(a),y,fz+r*sin(a)]
  rod(dark,at(a,3.14,23.8),at(a,3.14,24.95),.046)
  rod(dark,at(a,3.14,24.95),at(b,3.14,24.95),.064)
  rod(dark,at(a,1.78,23.8),at(a,1.78,27),.08)
 }
 cyl(dark,fx,27.32,fz,.52,2.17,1.41);cyl(dark,fx,28.84,fz,.05,.13,1.93)
 // Marina. Pier connects the yacht's stern to a single walkable strip.
 box(wood,-79,-.17,0,28.2,.35,6.1)
 for(let i=0;i<82;i++)box(i%3===1?0xc58b5d:0xb77a50,-92.8+i*.34,.021,0,.319,.02,6)
 for(let i=0;i<7;i++)for(let s of [-1,1]){
  cyl(dark,-92+i*4.13,-.36,s*2.95,.17,.21,1.98)
  cyl(lit,-92+i*4.13,.69,s*2.95,.159,.16,.12,2)
 }
 for(let s of [-1,1])cyl(dark,-66,2.08,s*2.76,.093,.093,4.22)
 label('PUERTO  •  PUNTA DEL ESTE',-65.97,3.87,0,6.32,1.02,P/2)
 for(let side of [-1,1])for(let j=0;j<5;j++){
  const x=-75-j%2*10,z=side*(18+j*8),h=9+rand()*4
  waterObstacles.push([x-4.3,x+4.3,z-1.1,z+1.1])
  oval(cream,x,-.14,z,4.8,.81,1.32)
  oval(blue,x,.24,z,4,.38,1.13)
  box(cream,x-.47,.71,z,3.66,.64,1.78);box(glass,x-.43,.79,z,3.26,.35,1.81,3)
  cyl(0xc0c8d2,x,h/2,z,.04,.078,h)
  rod(cream,[x-4,.33,z],[x,h-.15,z],.02);rod(cream,[x+4,.33,z],[x,h-.15,z],.02)
  mesh(palette[j],[[x,h-.2,z],[x,h-.82,z],[x+1.34,h-.69,z-.26]],[0,1,2])
 }
 flush()
 // Preserve the original game's pavement grain. World-space coordinates make the
 // beach and the promenade continuous even when a triangle spans the district.
 if(noiseMap)for(const obj of root.children){
  const mat=obj.material
  if(!mat?.isMeshStandardMaterial||!mat.vertexColors||mat.roughness!==.73)continue
  mat.onBeforeCompile=sh=>{
   sh.uniforms.grainPunta={value:noiseMap}
   sh.vertexShader='varying vec3 pdeP;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n pdeP=position;')
   sh.fragmentShader='uniform sampler2D grainPunta; varying vec3 pdeP;\n'+sh.fragmentShader.replace('#include <map_fragment>',`
     if(pdeP.y<.042 && pdeP.y>-.01){
      vec2 p=pdeP.xz;
      vec3 grit=texture2D(grainPunta,p*.23).rgb;
      vec3 coarse=texture2D(grainPunta,p*.026).rgb;
      float grain=dot(grit-.5,vec3(.75,.43,.37))+dot(coarse-.5,vec3(.68,.22,.37));
      float seam=1.-smoothstep(.005,.026,min(abs(fract(p.x*.6)-.5),abs(fract(p.y*.6)-.5)));
      bool walk=(p.x>-61.&&p.x<-47.&&p.y>-81.)||(p.x>-37.&&p.x<33.&&p.y<60.);
      diffuseColor.rgb*=clamp(.96+grain*.62-(walk ? .18*seam : 0.),.64,1.45);
     }`)
  }
  mat.customProgramCacheKey=()=> 'pde-pavement-v1'
 }
 const npcs=[]
 for(let j=0;j<18;j++)npcs.push({x:-56+Math.sin(j*1.16)*3.69,z:-68+j*7.56})
 for(let j=0;j<14;j++)npcs.push({x:49.6+Math.cos(j*.6)*1.91,z:-84+j*10.44})
 const spots=[{x:-66,z:0,name:'Puerto de Punta del Este'},{x:62,z:-45,name:'La Mano · Playa Brava'},{x:-14,z:77,name:'Faro de Punta del Este'},{x:-56,z:-58,name:'Playa Mansa'}]
 // Route around buildings and the inlet. The pier is only reachable via its mouth.
 let grid
 const sizeX=90,sizeZ=157
 function free(x,z,r=.69){
  const q=resolve(x,z,r)
  return abs(q.x-x)+abs(q.z-z)<.001
 }
 function visible(a,b){
  const dx=b.x-a.x,dz=b.z-a.z,n=Math.ceil(hypot(dx,dz)*1.5)
  for(let i=1;i<n;i++)if(!free(a.x+dx*i/n,a.z+dz*i/n,.58))return false
  return true
 }
 function path(x,z,tx,tz){
  const start={x,z},end={x:tx,z:tz}
  if(visible(start,end))return [end]
  const mouth={x:-58,z:0}
  if((x< -64||tx< -64)&&visible(start,mouth)&&visible(mouth,end))return [mouth,end]
  if(!grid){
   grid=[]
   for(let j=0;j<sizeZ;j++)for(let i=0;i<sizeX;i++){
    const x=i*2-92,z=j*2-202
    grid.push(free(x,z,1.03)?{x,z}:null)
   }
  }
  function find(p){
   let k=0,d=Infinity
   for(let i=0;i<grid.length;i++)if(grid[i]){
    const a=(grid[i].x-p.x)**2+(grid[i].z-p.z)**2
    if(a<d){k=i;d=a;if(d<.05)break}
   }
   return k
  }
  const s=find(start),t=find(end),prev=new Int32Array(grid.length).fill(-1),q=[s]
  prev[s]=s
  for(let j=0;j<q.length&&prev[t]===-1;j++){
   let k=q[j]
   for(let n of [k+1,k-1,k+sizeX,k-sizeX])if(prev[n]===-1&&grid[n]&&abs(grid[k].x-grid[n].x)<=2){
    prev[n]=k;q.push(n)
   }
  }
  if(prev[t]===-1)return [end]
  let nodes=[end]
  for(let k=t;k!==s;k=prev[k])nodes.push(grid[k])
  nodes.push(grid[s]);nodes.reverse()
  let p=start,result=[]
  for(let i=0;i<nodes.length;i++){
   while(i+1<nodes.length&&visible(p,nodes[i+1]))i++
   p=nodes[i];result.push(p)
  }
  return result
 }
 function drawRoads(g){
  g.beginPath();for(let [x,,z] of outline)g.lineTo(x,z);g.closePath()
  g.fillStyle='rgba(210,173,131,.31)';g.fill()
  g.strokeStyle='#9adfdb';g.lineWidth=1;g.stroke()
  g.beginPath()
  for(let x of [-42,38]){g.moveTo(x,-153);g.lineTo(x,62)}
  for(let z of [-134,-66,0,57]){g.moveTo(-42,z);g.lineTo(38,z)}
  g.moveTo(-55,-180);g.lineTo(-55,54);g.moveTo(-93,0);g.lineTo(-42,0)
  g.strokeStyle='rgba(255,225,195,.6)';g.lineWidth=5;g.stroke()
 }
 const zone=(x,z)=>z>65?'Faro de Punta del Este':x>47?'Playa Brava':x< -46?z< -50?'Playa Mansa':'Puerto de Punta del Este':'La Península'
 return {wet9,spawn:{x:-55,z:-84,yaw:P},dock:{x:-91,z:0},boat:{x:-103,z:0,yaw:-P/2},jet:{x:-55,z:-100,yaw:0},npcs,spots,stalls:[],garages:[],pads:[],doors:[],cars:[],path,drawRoads,zone,resolve,resolveWater,update(x,z,dt){clock.value+=dt}}
}
