/* Sunset Drive • rambla and beach. Heights are shared by the road,
   foot collisions, the camera and the animated beachfront actors. */
function shoreHeight(s,x){
 if(x<=18.2)return x< -55.55&&x>=-61&&Math.abs(s-80-3200*Math.round((s-80)/3200))<6?.02+( -x-55.55)*.022:.14
 if(x<=25)return .14-(x-18.2)*.091
 if(x<=44)return -.479-(x-25)*.027
 return -.992-(x-44)*.056
}
function beachGap(s){return s-20-200*Math.round((s-20)/200)}
function buildShore(A){
 const {T,scene,place,streetH,noiseMap,block,sign,anchor,road,arch,nearS}=A
 const {sin,cos,PI,abs,min,max}=Math
 const bridge=anchor(-61.3,80,-PI/2)
 block(bridge,0,-.26,-56,11.9,.53,112,0x454853)
 for(let side of [-1,1]){
  for(let i=0;i<16;i++)block(bridge,side*.12,.023,-3.35-7*i,.089,.015,4.28,0xf9d680)
  block(bridge,side*5.08,.04,-56,.13,.02,112,0xebe7dc)
  block(bridge,side*5.7,.66,-56,.4,1.24,112,0xc9a292)
  block(bridge,side*5.69,1.31,-56,.44,.075,112,0xffce8b,true)
  block(bridge,side*5.41,3.4,-37,.35,6.8,.51,0x8b6866)
  for(let j=0;j<5;j++){
   let z=-20*j-6
   block(bridge,side*5.49,3.4,z,.136,6.8,.136,0x314350)
   block(bridge,side*4.75,6.79,z,1.63,.102,.21,0x344552)
   block(bridge,side*4.47,6.7,z,1.12,.063,.14,0xffe6b4,true)
  }
 }
 block(bridge,0,6.6,-37,11,.36,.35,0x8b6866)
 for(let z of [-5,-44]){
  for(let s of [-1,1])block(bridge,5.1*s,6.63,z,.46,13.26,.8,0xd0ad99)
  block(bridge,0,12.77,z,10.6,.98,.77,0xe3b2a3)
  block(bridge,0,12.14,z,9.77,.085,.12,0xffddb4,true)
 }
 for(let s of [-1,1])for(let j=0;j<6;j++){
  let length=3.6+j*2.51
  let rope=block(bridge,5.06*s,7.05,-44+length*.5,.074,Math.hypot(10.48,length),.074,0xe2cdb1)
  rope.rotation.x=-Math.atan2(length,10.48)
 }
 sign(bridge,'↑  CENTRO  ·  CORDÓN',0,5.88,-4.7,9.58,1.62,'#155a53','#fff4cf')
 sign(bridge,'↑  RAMBLA   /   POCITOS',0,5.87,-44.46,9.58,1.62,'#205369','#fff4cf',PI)
 let turn=anchor(-11.1,70.2,0)
 block(turn,0,2.52,0,.11,5,.11,0x283c43)
 sign(turn,'←  CENTRO   /   CORDÓN',0,4.34,0,5.45,1.16,'#135c55','#fff3db')
 sign(turn,'←  AGUADA   ·   REDUCTO',0,3.24,0,5.45,.94,'#23394c','#fff3db')
 const b=anchor(-16.96,-7,-PI/2)
 block(b,0,1.83,0,7.16,3.66,1.96,0x352732)
 block(b,0,1.54,1,6.68,2.76,.12,0x182c38)
 for(let i of [-1,1]){
   block(b,i*1.99,1.5,1.08,2.07,2.25,.08,0x527786)
   block(b,i*1,1.43,1.11,.068,2.78,.06,0xc8ab7d)
   block(b,i*1.83,1.43,1.17,.53,.47,.2,0xb95a45)
   block(b,i*1.83,.61,1.17,.11,.97,.1,0xefe7d7)
   block(b,i*.16,1.32,1.16,.056,.58,.06,0xecd28b,true)
   for(let n=0;n<14;n++)block(b,i*3.29,.69+.123*n,1.2,.22,.15,.23,[0xfffbe0,0xf04a41,0xfffbe0,0x2b77ac][n%4],true).rotation.z=-.2
 }
 sign(b,'CORTE SUR   /   PELUQUERÍA',0,3.26,1.16,7.41,1.13,'#2c1923','#fed196')
 block(b,0,2.6,1.25,7.21,.039,.14,0xffad73,true)
 const barbers=[b]
 for(let i=1;i<16;i++){
   const shop=anchor(-16.96,200*i-7,-PI/2)
   for(let obj of b.children)shop.add(obj.clone())
   barbers.push(shop)
 }
 // A gently sloping beach wraps around the original circuit.
 const sand=new T.MeshStandardMaterial({color:0xe6bd88,roughness:.96,side:T.DoubleSide})
 sand.onBeforeCompile=sh=>{
  sh.uniforms.grain={value:noiseMap}
  sh.vertexShader='varying vec3 beachP;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n beachP=position;')
  sh.fragmentShader='varying vec3 beachP;uniform sampler2D grain;\n'+sh.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
    float grit=texture2D(grain,beachP.xz*.5).g*.29+texture2D(grain,beachP.xz/8.).r*.37;
    float wet=1.-smoothstep(-1.44,-1.105,beachP.y+.06*grit);
    diffuseColor.rgb*=.72+grit;
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.29,.169,.094),.62*wet);`)
 }
 const surf=new T.MeshBasicMaterial({color:0xfff7dd,transparent:true,opacity:.58,depthWrite:false,side:T.DoubleSide})
 const segments=[],gear=[],styles=[0xf2634c,0x1b919e,0xf5ad3c,0x3a659e,0xcd515e]
 function band(i,widths,mat,wave=false){
   const v=[],ix=[],n=widths.length
   for(let j=0;j<=100;j++){
    let s=i*200+j*2
    for(let l=0;l<n;l++){
     let x=widths[l]+(wave?.32*sin(s*.84)+.28*sin(s*.17):0),q=road(s,x)
     v.push(q.x,shoreHeight(s,x)+(wave?.025:0),q.z)
     if(j&&l){let k=j*n+l;ix.push(k-n-1,k-n,k,k-n-1,k,k-1)}
    }
   }
   let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals()
   let obj=new T.Mesh(g,mat);obj.receiveShadow=!wave;arch.add(obj);return obj
 }
 const canopy=new T.ConeGeometry(1,.51,12,1,true)
 const mat=new T.MeshStandardMaterial({side:T.DoubleSide,flatShading:true})
 const geo=new T.BoxGeometry(),tube=new T.CylinderGeometry(1,1,1,9)
 for(let i=0;i<16;i++){
  let beach=band(i,[18.19,18.92,25,34,44,50,53.5],sand),foam=band(i,[50.94,51.42],surf,true)
  const temp=new T.Object3D(),list=[[],[],[]]
  function inst(k,s,x,y,a,b,c,tint,yaw=0,slope=0){
    place(temp,s,x,shoreHeight(s,x)+y)
    temp.rotation.y+=yaw;temp.rotateZ(slope)
    temp.scale.set(a,b,c);temp.updateMatrix();list[k].push([temp.matrix.clone(),new T.Color(tint)])
  }
  const entry=i*200+20
  for(let j=0;j<25;j++)inst(0,entry,18.37+j*.302,.037,.294,.078,6.8,0xc3966a,0,-.091)
  for(let e of [-1,1]){
   inst(0,entry+3.53*e,21.92,.8,7.78,.101,.111,0x95674b,0,-.091)
   for(let j=0;j<5;j++)inst(0,entry+3.53*e,18.45+j*1.74,.42,.12,.86,.12,0xc29e79)
  }
  for(let j=0;j<12;j++){
   const s=i*200+5+j*16.2+(j===1?7:0),x=29.4+(j*7+i*3)%13,tint=styles[(j+i)%5]
   const sitting=j%3===0||j%5===0
   const a=sitting?-PI/2:PI/2
   gear.push({s,x,sitting,yaw:a,index:760+i*12+j})
   inst(0,s,x,.037,2.29,.038,1.21,tint,0,-.027)
   for(let side of [-1,1])inst(0,s,x+side*.96,.066,.088,.018,1.18,0xfff0dd,0,-.027)
   if(j%2){
    inst(1,s+1.61,x-1.2,1.12,.034,2.24,.034,0xecd5bb)
    inst(2,s+1.61,x-1.2,2.22,1.59,1,1.59,tint)
    inst(2,s+1.61,x-1.2,2.31,1.04,.69,1.04,0xfff5d4)
    inst(2,s+1.61,x-1.2,2.40,.62,.48,.62,tint)
   }
   if(j%3===0){inst(0,s-.86,x-.72,.193,.45,.337,.29,0x218699);inst(0,s-.86,x-.72,.373,.49,.055,.33,0xffeedc)}
  }
  const props=new T.Group();arch.add(props)
  for(let k=0;k<3;k++){
   let o=new T.InstancedMesh([geo,tube,canopy][k],mat,list[k].length)
   list[k].forEach(([matrix,color],index)=>{o.setMatrixAt(index,matrix);o.setColorAt(index,color)})
   o.castShadow=o.receiveShadow=true;props.add(o)
  }
  let label=anchor(17.6,entry+3.84,PI/2,props)
  block(label,0,1,0,.086,2,.084,0x413834)
  sign(label,'PLAYA   ↓',0,1.88,.05,2.25,.65,'#136571','#fffeda')
  segments.push({beach,foam,props,s:entry+80})
 }
 let moored=craft(A,'yacht')
 arch.add(moored);place(moored,36,68,-1.45);moored.rotation.y+=.36
 const yachtYaw=moored.rotation.y
 function reset(game){
  if(!game.w.race)for(const g of gear){
    const a=game.person('ped',g.index,g.s,g.x,g.yaw)
    Object.assign(a,{beach:true,sitting:g.sitting,anchorS:g.s,anchorX:g.x,anchorYaw:g.yaw,pace:0})
    game.w.npcs.push(a)
  }
 }
 function draw(w){
   barbers.forEach((o,i)=>o.visible=abs(nearS(w.s-200*i+7))<174)
   for(let o of segments){
    let d=abs(nearS(w.s-o.s));o.beach.visible=d<490;o.foam.visible=d<280;o.props.visible=d<202
    o.foam.position.y=.009+.018*sin(w.t*1.67)
   }
   surf.opacity=.51+.17*sin(w.t*1.67)
   moored.visible=abs(nearS(w.s-36))<300;moored.position.y=-1.45+.105*sin(w.t*1.27)
   moored.rotation.set(.016*sin(w.t),yachtYaw,.032*sin(.62*w.t),'YXZ')
 }
 return {draw,reset}
}
function poseSunbather(model,npc){
 if(!npc.beach||npc.rest||npc.down||npc.disturbed)return
 const b=model.children[0].skeleton.bones,r=b[0]
 if(npc.sitting){
  r.position.y=.19;r.rotation.x=-.14
  for(const i of [5,11]){b[i].rotation.x=1.88;b[i+1].rotation.x=-.64;b[i+2].rotation.x=-.86}
  for(const i of [8,14])b[i].rotation.x=-.37
 }else{
  r.rotation.x=Math.PI*.496;r.position.y=.155
  for(const i of [8,14]){b[i].rotation.x=.06;b[i].rotation.z*=2.7}
  b[3].rotation.x=-.11
 }
}
