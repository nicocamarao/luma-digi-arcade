window.createDanceProps = function createDanceProps(T, scene) {
  'use strict';
  const names = {
    hoop:['','Giro de cintura','Giro sobre la mano','Lanzamiento y recepción','Rueda lateral','Órbita frontal','Péndulo'],
    ribbon:['','Espiral','Ocho','Serpentina','Corona','Cascada','Mariposa']
  };
  const PI=Math.PI,TWO=PI*2,cos=Math.cos,sin=Math.sin,V=T.Vector3;
  const bands=[
    ['#d84270','#ffb6ac','#ff467c','#ffbf54','#a840d8'],
    ['#367f85','#abebd5','#29efd5','#23aafa','#7951e2'],
    ['#9575bb','#ffc9bd','#a665ff','#ffa4cf','#ff437d'],
    ['#d78b31','#ffe3a1','#ffbb33','#ff6437','#ea3773'],
    ['#5479be','#c0dcff','#446dff','#60daf5','#ac48f8'],
    ['#b44852','#ffd6aa','#fe304c','#ffaf52','#de337f']
  ].map(row=>row.map(c=>new T.Color(c)));
  const wood=new T.MeshLambertMaterial({color:0x865637}),gold=new T.MeshStandardMaterial({color:0xffcf75,roughness:.31,metalness:.27});
  const enamel=new T.MeshLambertMaterial({color:0xfff3de});
  const satin=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true});
  const hoopMat=new T.MeshStandardMaterial({vertexColors:true,metalness:.25,roughness:.32});
  const barGeo=new T.CylinderGeometry(1,1,1,10), beadGeo=new T.SphereGeometry(1,10,6),yAxis=new V(0,1,0);
  function part(parent,geom,material,x,y,z) {
    const mesh=new T.Mesh(geom,material);mesh.position.set(x,y,z);parent.add(mesh);return mesh;
  }
  function bar(parent,material,x,y,z,l,r){
    const b=part(parent,barGeo,material,x,y,z);b.scale.set(r,l,r);return b;
  }
  function wand(){
    const m=new T.Group();
    bar(m,enamel,0,.51,0,.94,.010);bar(m,gold,0,.046,0,.23,.014);
    bar(m,gold,0,.93,0,.114,.0115);
    part(m,beadGeo,gold,0,1,0).scale.set(.017,.027,.017);
    return m;
  }
  // A continuous woven strip. The narrow edges catch light on both faces.
  function strip(n,palette,dynamic=false){
    const g=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array((n+1)*12),3);
    const rgb=[],indices=[],tint=new T.Color(),colors=bands[palette];
    for(let i=0;i<=n;i++){
      const u=i/n,base=i*4,t=2*u;
      tint.copy(colors[t<1?2:3]).lerp(colors[t<1?3:4],t%1||(t===2?1:0));
      const shine=.11+.14*(.5+.5*cos(15*u))**8;
      for(const f of [.53,shine,.01,.38])rgb.push(tint.r+(1-tint.r)*f,tint.g+(1-tint.g)*f,tint.b+(1-tint.b)*f);
      if(i<n)for(let j=base;j<base+3;j++)indices.push(j,j+1,j+4,j+1,j+5,j+4);
    }
    if(dynamic)pos.setUsage(T.DynamicDrawUsage);
    g.setAttribute('position',pos);g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(indices);
    const mesh=new T.Mesh(g,satin);mesh.frustumCulled=!dynamic;return mesh;
  }
  function row(pos,i,v,normal,width){
    const x=normal.x*width,y=normal.y*width,z=normal.z*width;
    pos.setXYZ(4*i,v.x-x,v.y-y,v.z-z);pos.setXYZ(4*i+1,v.x-.74*x,v.y-.74*y,v.z-.74*z);
    pos.setXYZ(4*i+2,v.x+.80*x,v.y+.80*y,v.z+.80*z);pos.setXYZ(4*i+3,v.x+x,v.y+y,v.z+z);
  }
  // The four wands hang to the right of the original hoop rack, on the same rail.
  const hung=[],rackBase=new T.Group();scene.add(rackBase);
  rackBase.position.set(5.67*.737,1.81,-68.94*.594);
  part(rackBase,new T.BoxGeometry(.13,.09,.68),wood,0,0,0);
  for(const z of [-.254,.254]){
    part(rackBase,new T.BoxGeometry(.47,.06,.06),wood,.23,0,z);
    part(rackBase,new T.BoxGeometry(.04,.20,.107),wood,.41,-.055,z);
  }
  for(let j=0;j<4;j++){
    const g=new T.Group();hung.push(g);rackBase.add(g);g.position.set(-.111,0,(j-1.5)*.158);
    bar(g,gold,.052,.013,0,.134,.019).rotation.z=PI/2;
    const stick=wand();g.add(stick);stick.scale.y=.455;stick.position.set(-.028,-.43,-.031);
    const cloth=strip(36,[0,3,1,2][j]);g.add(cloth);
    const pos=cloth.geometry.attributes.position;
    for(let i=0;i<=36;i++){
      const u=i/36,roll=6.5*u+j;
      const center=new V(-.035-.056*sin(PI*u)-.033*sin(roll*2),.005-u*(.90+.036*(j%2)),.038+.017*sin(roll*2.3));
      row(pos,i,center,new V(.48*sin(roll),0,.87+.10*cos(roll)),.047);
    }
  }
  function rack(hoopCount,ribbonCount=0){hung.forEach((g,i)=>g.visible=i>=ribbonCount)}
  const floorCache=new Map(),floor=new Map();
  function floorModel(kind,palette){
    const key=kind+palette;
    if(floorCache.has(key))return floorCache.get(key).clone();
    const g=new T.Group();
    if(kind==='hoop'){
      const geo=new T.TorusGeometry(.375,.014,8,112),uv=geo.attributes.uv,rgb=[];
      const tones=[...bands[palette].slice(0,2),new T.Color(0xfff5dd)];
      for(let i=0;i<uv.count;i++){
        const u=(uv.getX(i)*7+uv.getY(i)*.20)%1,c=tones[u<.56?0:u<.81?1:u<.90?2:0];rgb.push(c.r,c.g,c.b);
      }
      geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
      const r=part(g,geo,hoopMat,0,.024,0);r.rotation.x=-PI/2;
      const shadow=part(g,new T.RingGeometry(.349,.401,72),new T.MeshBasicMaterial({color:0x271928,opacity:.24,transparent:true,depthWrite:false}),0,.005,0);
      shadow.rotation.x=-PI/2;
    }else{
      const ribbon=strip(80,palette),pos=ribbon.geometry.attributes.position;
      const curve=new T.CatmullRomCurve3([[-.22,.025,.255],[-.35,.02,.086],[-.197,.019,-.129],[.165,.023,-.23],[.285,.02,-.122],[.03,.026,.037],[-.14,.041,-.051],[.06,.044,-.108],[.27,.022,.071],[.195,.035,.197],[.003,.034,.21],[-.076,.025,.317]].map(a=>new V(...a)));
      for(let i=0;i<=80;i++){
        const p=curve.getPoint(i/80),t=curve.getTangent(i/80);
        row(pos,i,p,new V(t.z,0,-t.x),.032);
      }
      g.add(ribbon);
      const w=wand();w.scale.y=.48;w.rotation.z=PI/2;w.position.set(.26,.035,.255);g.add(w);
    }
    floorCache.set(key,g);return g.clone();
  }
  function remove(id){const model=floor.get(id);if(model){scene.remove(model);floor.delete(id)}}
  function ground(id,kind,x,y,z,palette=0){
    if(!bands[palette])palette=0;
    let model=floor.get(id);
    if(!model||model.name!==kind+palette){
      remove(id);model=floorModel(kind,palette);model.name=kind+palette;floor.set(id,model);scene.add(model);
    }
    model.position.set(x,y,z);
    return model;
  }
  const rigs=new WeakMap(),N=52,axis=new V(),dir=new V(),across=new V(),desired=new V(),diff=new V(),wind=new V(),grip=new V();
  function makeRig(a,palette){
    const group=new T.Group(),stick=wand(),cloth=strip(N,palette,true),arm=a.root.getObjectByName('rArm');
    group.name='Cinta de gimnasia';group.add(stick,cloth);a.root.add(group);
    const elbow=a.root.getObjectByName('rElbow'),hand=a.root.getObjectByName('rHand'),chain=[];
    for(let b=hand;b&&b!==a.root;b=b.parent)chain.unshift(b);
    const rig={group,stick,cloth,palette,arm,elbow,hand,chain,child:a.height<1.45,
      p:Array.from({length:N+1},()=>new V()),v:Array.from({length:N+1},()=>new V()),last:new V(),prevTime:0};
    const prev=a.dispose;
    a.dispose=function(){rig.cloth.geometry.dispose();rigs.delete(a);prev?.call(a)};
    rigs.set(a,rig);return rig;
  }
  const ease=t=>{const u=Math.min(1,Math.max(0,t));return u*u*(3-2*u)};
  const to=(b,axis,value,weight)=>b.rotation[axis]+=(value-b.rotation[axis])*weight;
  function dance(a,kind,trick,time,palette=0){
    a.hoop(kind==='hoop'||kind===true,trick,time);
    let r=rigs.get(a);
    if(kind!=='ribbon'){if(r){r.group.visible=false;r.prevTime=0}return}
    if(!bands[palette])palette=0;
    if(!r)r=makeRig(a,palette);
    if(r.palette!==palette){
      r.cloth.geometry.dispose();r.group.remove(r.cloth);r.cloth=strip(N,palette,true);
      r.group.add(r.cloth);r.palette=palette;
    }
    const {child,group,stick,cloth,p,v,arm,elbow,hand}=r;group.visible=true;
    const t=Number.isFinite(time)?time:0,k=child?.79:1,m=trick?ease(t/.32)*ease((2.4-t)/.36):0;
    const spin=TWO*t,angle=spin*(trick===1?2.25:trick===3?2.6:trick===5?1.8:1.08);
    const s=sin(angle),c=cos(angle),s2=sin(2*angle);
    let open=.59+.09*sin(t*2.99),forward=.29+.09*sin(t*3),bend=.30;
    let dx=.76,dy=-.46+.19*sin(t*2),dz=-.41;
    switch(trick){
      case 1:open=1.19+.24*c;forward=.23+.28*s;dx=.65;dy=.60*c;dz=-.32+.54*s;break;
      case 2:open=.36+.9*s;forward=1.36+.32*s2;bend=.16;dx=.83*s;dy=.62*s2;dz=-.65;break;
      case 3:open=.94+.36*s;forward=.57+.12*c;dx=.33+.43*s;dy=.72*c;dz=-.57;break;
      case 4:open=2.74+.24*c;forward=.12+.22*s;bend=.08;dx=.81*c;dy=.52;dz=.85*s;break;
      case 5:open=1.75+.29*c;forward=.30+.29*s;dx=.62+.31*c;dy=.54;dz=-.49+.33*s;break;
      case 6:open=.65+1.01*s;forward=1.02+.68*c;bend=.13;dx=.83*s;dy=-.67*c;dz=-.43;break;
    }
    const scale=trick?m:1;
    to(arm,'z',.59+(open-.59)*scale,.94);to(arm,'x',.29+(forward-.29)*scale,.93);
    to(elbow,'x',.30+(bend-.30)*scale,.96);to(elbow,'z',.12+.14*s*m,.88);
    to(hand,'x',.13+.30*c*m,.86);to(hand,'z',.04+.41*s*m,.90);
    grip.set(0,child?-.053:-.060,-.014);
    for(let i=r.chain.length-1;i>=0;i--){const joint=r.chain[i];joint.updateMatrix();grip.applyMatrix4(joint.matrix)}
    dir.set(.76+(dx-.76)*scale,-.46+(dy+.46)*scale,-.41+(dz+.41)*scale).normalize();
    stick.position.copy(grip);stick.quaternion.setFromUnitVectors(yAxis,dir);stick.scale.y=.46*k;
    p[0].copy(grip).addScaledVector(dir,stick.scale.y);
    // Damped cloth follows the moving wand. Project every span to its length
    // and apply floor contact so fast changes of direction do not stretch the fabric.
    const now=performance.now(),dt=Math.max(.001,Math.min(.075,(now-r.prevTime)*.001));
    const fresh=!r.prevTime||now-r.prevTime>400||r.last.distanceToSquared(a.root.position)>2;
    wind.subVectors(r.last,a.root.position).applyAxisAngle(yAxis,-a.root.rotation.y);
    r.last.copy(a.root.position);r.prevTime=now;
    const alpha=fresh?1:1-Math.exp(-dt*32),damping=Math.exp(-dt*9),seg=2.7*k/N;
    desired.copy(p[0]);
    for(let i=1;i<=N;i++){
      const u=i/N,phi=angle-u*TWO*1.1,theta=angle-u*TWO*2.52;
      const drift=.44+.45*cos(6*u+2*t),drop=-1.53*(1-ease((u-.14)/.45)),trail=.54+.25*sin(7*u-2*t);
      let x=drift,y=drop,z=trail;
      switch(trick){
        case 1:x=.31+.80*cos(theta);y=sin(theta)-.12*u;z=-.38-.24*cos(theta);break;
        case 2:x=cos(phi);y=.95*cos(2*phi);z=-.31+.22*sin(phi);break;
        case 3:x=.56;y=1.26*cos(theta);z=-.19+.35*sin(theta);break;
        case 4:x=-sin(phi*.69);y=-.17*u+.19*cos(2*phi);z=cos(phi*.69);break;
        case 5:x=cos(theta);y=-.65-.48*u;z=sin(theta);break;
        case 6:{
          // The four lobes of a butterfly, with a little depth between the wings.
          const a=angle-TWO*u,r=.29-.165*cos(4*a),dr=.66*sin(4*a);
          x=1.24*(dr*cos(a)-r*sin(a));y=dr*sin(a)+r*cos(a);z=-.09+.07*cos(2*a);
          break;
        }
      }
      axis.set(drift+(x-drift)*m,drop+(y-drop)*m,trail+(z-trail)*m);
      axis.normalize();desired.addScaledVector(axis,seg);desired.y=Math.max(.036,desired.y);
      if(fresh){p[i].copy(desired);v[i].set(0,0,0)}
      else{
        v[i].multiplyScalar(damping);v[i].y-=dt*3.3;
        p[i].addScaledVector(wind,Math.min(1,3*u)).addScaledVector(v[i],dt);
        diff.subVectors(desired,p[i]);v[i].addScaledVector(diff,dt*48).clampLength(0,1.5);
        p[i].lerp(desired,alpha);
      }
    }
    for(let pass=0;pass<2;pass++)for(let i=1;i<=N;i++){
      diff.subVectors(p[i],p[i-1]);
      const len=diff.length()||.00001;diff.multiplyScalar((len-seg)/len);
      const share=pass===0&&i>1?.38:0;
      p[i].addScaledVector(diff,share-1);if(share)p[i-1].addScaledVector(diff,share);
      if(p[i].y<.033){p[i].y=.033;v[i].y=0}
    }
    const pos=cloth.geometry.attributes.position;
    for(let i=0;i<=N;i++){
      const u=i/N,roll=.58*sin(11*u-t*4);
      dir.subVectors(p[Math.min(i+1,N)],p[Math.max(i-1,0)]).normalize();
      axis.set(.12,.08,.98);
      if(Math.abs(axis.dot(dir))>.96)axis.set(0,1,0);
      across.crossVectors(dir,axis).normalize().applyAxisAngle(dir,roll);
      if(p[i].y<.086)across.set(-dir.z,0,dir.x).normalize();
      row(pos,i,p[i],across,.037*k*(.30+.70*ease(u*13)));
    }
    pos.needsUpdate=true;
  }
  return {dance,ground,remove,rack,names};
};
