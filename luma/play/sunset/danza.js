// Danza Arte · matriz, estructura, espejos y pasillo del recorrido del mismo autor en Luma.
// Adaptación de danza-arte/index.html (a81762a) al personaje y las misiones de Sunset Drive.
function buildAcademy(T, scene, academyLogo) {
  const G = new T.Group();
  const sx=.737,sz=.594;
  G.scale.set(sx,1,sz);scene.add(G);
  const boxes = [], lines = [], doors = [], labels = [], mirrors = [], marks = [];
  const batches = new Map();
  const place = new T.Object3D();
  const geo = {
    box: new T.BoxGeometry(1, 1, 1),
    plane: new T.PlaneGeometry(1,1),
    cyl: new T.CylinderGeometry(0.5, 0.5, 1, 14),
    cone: new T.CylinderGeometry(0.49, 0.24, 1, 16),
    sphere: new T.SphereGeometry(0.5, 12, 8),
    ball: new T.SphereGeometry(.5,32,20),
    rib: new T.TorusGeometry(1,.012,6,40),
    ring: new T.TorusGeometry(0.40, 0.085, 6, 18)
  };
  const materials = new Map();
  const solidInstancingMaterial=new T.MeshLambertMaterial({color:0xffffff});
  const unlitInstancingMaterial=new T.MeshBasicMaterial({color:0xffffff});
  function mat(color, raw = false) {
    const key = color + (raw ? 'u' : 'l');
    if (!materials.has(key)) materials.set(key, raw ? new T.MeshBasicMaterial({color}) : new T.MeshLambertMaterial({color}));
    return materials.get(key);
  }
  function item(shape, x,y,z,w,h,d, material, rx=0,ry=0,rz=0) {
    if (typeof material === 'string' || typeof material === 'number') material = mat(material);
    let tint=null;
    if(!material.map&&!material.transparent){
      tint=material.color;
      material=material.isMeshLambertMaterial?solidInstancingMaterial:unlitInstancingMaterial;
    }
    const id=shape+material.uuid;
    if(!batches.has(id))batches.set(id,{geometry:geo[shape],material,transforms:[],colors:[]});
    const batch=batches.get(id);
    place.position.set(x,y,z);place.rotation.set(rx,ry,rz);place.scale.set(w,h,d);
    place.updateMatrix();batch.transforms.push(place.matrix.clone());
    if(tint)batch.colors.push(tint);
  }
  const box = (...a) => item('box',...a);
  const rod = (...a) => item('cyl',...a);
  function canvas(w,h) { const c=document.createElement('canvas'); c.width=w; c.height=h; return c; }
  function texture(c) {
    const t=new T.CanvasTexture(c);
    if ('colorSpace' in t) t.colorSpace=T.SRGBColorSpace; else if (T.sRGBEncoding) t.encoding=T.sRGBEncoding;
    t.anisotropy=2; return t;
  }
  let seed=73;
  function rand() { seed=(Math.imul(seed,1664525)+1013904223)>>>0; return seed/4294967296; }
  function flooring(type) {
    const c=canvas(512,512), p=c.getContext('2d');
    const colors = {
      parquet:['#a76f4d','#b37b54','#bf8a61','#b47e56','#bb835c','#c08d63'],
      walnut:['#99745f','#af8670','#aa7d64','#a07660','#b18b72'],
      tile:['#c6b6a0','#c9b9a4','#cbbea9','#c5b69f'],
      pavement:['#a7a69f','#acab9f','#aaa99e','#a2a69e']
    }[type];
    const wood = type==='parquet'||type==='walnut', th=wood ? 32:128, tw=wood ? 226:128;
    p.fillStyle=wood?'#89634b':'#a59e93'; p.fillRect(0,0,512,512);
    for(let j=0;j<512/th;j++){
      const off=wood ? (j*89)%tw : (type==='pavement'? (j%2)*64:0);
      for(let k=-1;k<512/tw+1;k++){
        const x=k*tw+off,y=j*th; p.fillStyle=colors[Math.floor(rand()*colors.length)];
        p.fillRect(x+1,y+1,tw-2,th-2);
        if(wood){
          p.lineWidth=.65;
          for(let g=0;g<26;g++){
            const gy=y+2+rand()*(th-4),delta=(rand()-.5)*4;
            p.strokeStyle=rand()>.5?'rgba(73,45,28,.22)':'rgba(255,226,180,.2)';
            p.beginPath();p.moveTo(x+2,gy);p.bezierCurveTo(x+tw*.3,gy+delta,x+tw*.65,gy-delta,x+tw-2,gy+delta/2);p.stroke();
          }
        }
      }
    }
    for(let i=0;i<6800;i++){p.fillStyle=rand()>.5?'rgba(255,255,240,.07)':'rgba(24,25,21,.055)';p.fillRect(rand()*512,rand()*512,1+rand()*2,1);}
    return c;
  }
  const floors={};
  for(const t of ['parquet','walnut','tile','pavement']) floors[t]=flooring(t);
  function floor(x1,x2,z1,z2,type='tile',level=0) {
    const w=x2-x1,d=z2-z1,t=texture(floors[type]);
    t.wrapS=t.wrapT=T.RepeatWrapping;
    const scale=type==='pavement' ? 2.2:type==='tile' ? 1.8 : 3.2;
    t.repeat.set(w/scale,d/scale);
    const mesh=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshLambertMaterial({map:t,side:T.DoubleSide}));
    mesh.rotation.x=-Math.PI/2; mesh.position.set((x1+x2)/2,level,(z1+z2)/2); G.add(mesh);
  }
  // Baked indirect light and plaster grain keep room corners readable on mobile GPUs.
  const plasterCanvas=canvas(384,256), pc=plasterCanvas.getContext('2d');
  const pg=pc.createLinearGradient(0,0,0,256);
  for(const [pos,c] of [[0,'#d9d6ce'],[.13,'#fbfaf8'],[.53,'#faf8f3'],[.85,'#eae6df'],[1,'#d0c9c1']])pg.addColorStop(pos,c);
  pc.fillStyle=pg;pc.fillRect(0,0,384,256);
  for(let i=0;i<9000;i++){
    pc.fillStyle=i%2?'rgba(255,255,252,.15)':'rgba(112,102,94,.04)';
    pc.fillRect(rand()*384,rand()*256,1+rand()*1.3,1+rand()*.9);
  }
  const plasterMap=texture(plasterCanvas), plasters=new Map();
  function plaster(color) {
    if(!plasters.has(color))plasters.set(color,new T.MeshLambertMaterial({color,map:plasterMap}));
    return plasters.get(color);
  }
  const edgeCanvas=canvas(16,128),ec=edgeCanvas.getContext('2d'),eg=ec.createLinearGradient(0,0,0,128);
  for(const [p,a] of [[0,0],[.20,.022],[.37,.10],[.5,.25],[.63,.10],[.8,.022],[1,0]])eg.addColorStop(p,'rgba(37,31,32,'+a+')');
  ec.fillStyle=eg;ec.fillRect(0,0,16,128);
  const edgeMat=new T.MeshBasicMaterial({map:texture(edgeCanvas),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
  function split(a,b,gaps){
    const pieces=[]; let first=a;
    for(const [l,r] of [...gaps].sort((u,v)=>u[0]-v[0])){
      if(l>first) pieces.push([first,Math.min(l,b)]);
      first=Math.max(first,r);
    }
    if(first<b) pieces.push([first,b]);
    return pieces.filter(k=>k[1]-k[0]>.01);
  }
  function wall(axis,v,a,b,gaps=[],color='#eee1cb',height=3.8,trim=true) {
    for(const [from,to] of split(a,b,gaps)) {
      const mid=(from+to)/2,len=to-from;
      const build=(y,h,thickness,m)=>axis==='z'?box(mid,y,v,len,h,thickness,m):box(v,y,mid,thickness,h,len,m);
      build(height/2,height,.16,plaster(color));
      if(axis==='z')item('plane',mid,.016,v,len,.84,1,edgeMat,-Math.PI/2,0,0);
      else item('plane',v,.016,mid,len,.84,1,edgeMat,-Math.PI/2,0,Math.PI/2);
      if(trim){build(.085,.17,.195,'#615953');build(height-.12,.065,.21,'#d7c9b4');}
      lines.push({axis,v,from,to});
    }
  }
  function solid(x,z,w,d){boxes.push({x,z,w,d});}
  const walkRects=[];
  function ground(x1,x2,z1,z2,type) {walkRects.push([x1,x2,z1,z2]);floor(x1,x2,z1,z2,type);}
  function cap(x1,x2,z1,z2,h=3.8){box((x1+x2)/2,h+.07,(z1+z2)/2,x2-x1,.14,z2-z1,'#dfd5c5');}
  function lightStrip(x,y,z,w,d) {
    box(x,y+.03,z,w+.065,.065,d+.065,'#8e8880');
    box(x,y-.006,z,w,.025,d,mat('#fff0cf',true));
  }
  function faceImage(img,x,y,z,w,h,yaw=0,opaque=true) {
    const map=texture(img);
    const material=new T.MeshBasicMaterial({map,transparent:!opaque,depthWrite:opaque,side:T.FrontSide,polygonOffset:true,polygonOffsetFactor:-1});
    const m=new T.Mesh(new T.PlaneGeometry(w,h),material);m.position.set(x,y,z);m.rotation.y=yaw;G.add(m);return m;
  }
  function panel(x,y,z,w,h,title,sub,theme='#223b3c',yaw=0) {
    const c=canvas(640,Math.max(78,Math.round(640*h/w))),p=c.getContext('2d');
    p.fillStyle=theme;p.fillRect(0,0,c.width,c.height);
    p.fillStyle='#eeb48b';p.fillRect(0,0,9,c.height);
    const f=Math.min(c.height*(sub?.44:.57), (c.width-74)/Math.max(1,title.length)*1.6);
    p.fillStyle='#fff4dc';p.font='600 '+f+'px Arial,sans-serif';
    p.textBaseline='middle';p.fillText(title,31,c.height*(sub?.42:.52));
    if(sub){p.fillStyle='#e9d5be';p.font='500 '+Math.min(c.height*.19,30)+'px Arial,sans-serif';p.fillText(sub,32,c.height*.77);}
    labels.push(faceImage(c,x,y,z,w,h,yaw));
  }
  function logoArtwork() {
    if(academyLogo && academyLogo.naturalWidth) return academyLogo;
    const c=canvas(900,300),p=c.getContext('2d');
    p.fillStyle='#f7e8da';p.fillRect(0,0,900,300);
    p.fillStyle='#813d63';p.font='italic bold 132px Georgia,serif';p.textAlign='center';
    p.fillText('Danza Arte',450,177);p.fillStyle='#3e3440';p.font='600 25px Arial';p.fillText('A C A D E M I A   D E   D A N Z A',450,237);
    return c;
  }
  const logo=logoArtwork();
  function logoBoard(x,y,z,w,h,yaw=0) {
    const c=canvas(1024,Math.round(1024*h/w)),p=c.getContext('2d');
    p.fillStyle=logo===academyLogo?'#171125':'#f6eadb';p.fillRect(0,0,c.width,c.height);
    const sw=logo.naturalWidth||logo.width,sh=logo.naturalHeight||logo.height;
    const scale=Math.min(c.width/sw,c.height/sh);
    p.drawImage(logo,(c.width-sw*scale)/2,(c.height-sh*scale)/2,sw*scale,sh*scale);
    const nx=Math.sin(yaw),nz=Math.cos(yaw);
    box(x,y,z,Math.abs(nz)*w+Math.abs(nx)*.12,h+.075,Math.abs(nx)*w+Math.abs(nz)*.12,'#4b4143');
    faceImage(c,x+nx*.071,y,z+nz*.071,w-.05,h-.025,yaw);
  }
  const glowCanvas=canvas(64,64), gc=glowCanvas.getContext('2d');
  const gd=gc.createRadialGradient(32,32,2,32,32,32);
  gd.addColorStop(0,'rgba(37,25,27,0.31)');gd.addColorStop(.54,'rgba(37,25,27,0.18)');gd.addColorStop(1,'rgba(37,25,27,0)');gc.fillStyle=gd;gc.fillRect(0,0,64,64);
  const shadowMat=new T.MeshBasicMaterial({map:texture(glowCanvas),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
  const shadowGeo=new T.PlaneGeometry(1,1);
  function shadow(x,z,w,d,y=.013) {const o=new T.Mesh(shadowGeo,shadowMat);o.rotation.x=-Math.PI/2;o.position.set(x,y,z);o.scale.set(w,d,1);G.add(o);}
  function poster(x,y,z,yaw,name,caption,palette,pose=0) {
    const c=canvas(320,442),p=c.getContext('2d');
    p.fillStyle=palette[0];p.fillRect(0,0,320,442);
    p.fillStyle=palette[1];p.beginPath();p.arc(185,180,115,0,Math.PI*2);p.fill();
    p.strokeStyle=palette[2];p.lineWidth=2;
    for(let i=0;i<5;i++){p.beginPath();p.arc(55,305,66+i*13,-1.6,.17);p.stroke();}
    const shapes=[
      [[155,143],[147,176],[128,214],[166,239],[220,246],[244,257],[135,257],[117,293],[95,294],[175,166],[193,125],[181,105],[120,168],[91,145],[68,113]],
      [[159,139],[150,170],[151,209],[172,250],[194,285],[209,286],[123,238],[77,244],[62,255],[173,162],[211,142],[230,126],[128,165],[105,121],[113,87]],
      [[159,133],[152,166],[148,207],[180,235],[216,212],[230,205],[132,259],[123,285],[106,296],[176,163],[202,118],[190,88],[127,157],[100,185],[77,170]]];
    const q=shapes[pose%3];p.lineCap='round';p.lineJoin='round';p.strokeStyle=palette[2];p.fillStyle=palette[2];
    function stroke(a,width){p.beginPath();p.lineWidth=width;a.forEach((idx,i)=>i?p.lineTo(...q[idx]):p.moveTo(...q[idx]));p.stroke();}
    stroke([0,1,2],27);stroke([2,3,4,5],13);stroke([2,6,7,8],13);stroke([1,9,10,11],10);stroke([1,12,13,14],10);
    p.beginPath();p.ellipse(q[0][0]+5,q[0][1]-18,12,15,.18,0,Math.PI*2);p.fill();
    p.font='bold 13px Arial';p.fillText('D A N Z A   A R T E',22,31);
    let size=68;p.font='bold '+size+'px Arial';while(p.measureText(name).width>278 && size>24){p.font='bold '+(--size)+'px Arial';}
    p.fillText(name,20,374);p.font='20px Georgia';p.fillText(caption,22,407);
    const nX=Math.sin(yaw),nZ=Math.cos(yaw);
    box(x,y,z,Math.abs(nZ)*.88+Math.abs(nX)*.055,1.23,Math.abs(nX)*.88+Math.abs(nZ)*.055,'#4c443e');
    faceImage(c,x+nX*.034,y,z+nZ*.034,.83,1.18,yaw);
  }
  function couch(x,z,len=2.4) {
    const warm='#94695b',up='#ac7b68';
    shadow(x,z,1.66,len+.52);
    box(x,.31,z,.79,.38,len-.12,'#654d45');
    box(x-.32,.64,z,.24,.72,len-.12,warm);
    const seats=Math.max(2,Math.round(len/.8));
    for(let i=0;i<seats;i++){
      const cz=z-len/2+.13+(i+.5)*(len-.26)/seats;
      box(x+.035,.505,cz,.62,.17,(len-.26)/seats-.026,up);
      box(x-.242,.765,cz,.13,.42,(len-.28)/seats-.028,'#a67362',0,0,-.10);
    }
    for(const s of [-1,1]){
      box(x+.005,.57,z+s*(len/2-.06),.81,.34,.13,warm);
      for(const a of [-1,1]) rod(x+a*.27,.115,z+s*(len/2-.17),.055,.21,.055,'#4c4039');
    }
    solid(x,z,.85,len);
  }
  function plant(x,z,s=1) {
    shadow(x,z,1.1*s,1.0*s);
    item('cone',x,.25*s,z,.45*s,.5*s,.45*s,'#a76f54');
    rod(x,.477*s,z,.445*s,.03*s,.445*s,'#54493c');
    for(let i=0;i<14;i++){
      const a=i*2.399, len=(.37+rand()*.46)*s;
      const h=(.62+rand()*.4)*s,xx=x+Math.cos(a)*len*.27,zz=z+Math.sin(a)*len*.27;
      rod(xx,h-.12*s,zz,.026*s,(h-.36*s),.026*s,'#69734e',Math.sin(a)*.37,0,-Math.cos(a)*.37);
      item('sphere',xx+Math.cos(a)*len*.21,h+len*.16,zz+Math.sin(a)*len*.21,.16*s,len,.05*s,i%2?'#556c52':'#73875f',Math.sin(a)*.85,0,-Math.cos(a)*.85);
    }
    solid(x,z,.48*s,.48*s);
  }
  const glassMat=new T.MeshBasicMaterial({color:'#add8d7',transparent:true,opacity:.14,side:T.DoubleSide,depthWrite:false});
  function glass(x,y,z,w,h,d){box(x,y,z,w,h,d,glassMat);}
  const metal='#78827f', metalLight='#b6bab5', dark='#354244';
  function door(axis,v,center,width,style,sign,initial=false,swing=-1,reverse=false) {
    const horizontal=axis==='z',hinge=reverse?center+width/2:center-width/2,hx=horizontal?hinge:v,hz=horizontal?v:hinge;
    const group=new T.Group();group.position.set(hx,0,hz);G.add(group);
    const leafParts=[];
    function part(px,py,w,h,d,m,offset=0) {
      const material=typeof m==='string'?mat(m):m;
      const lateral=reverse?-px:px;
      place.position.set(horizontal?lateral:offset,py,horizontal?offset:lateral);
      place.rotation.set(0,0,0);place.scale.set(horizontal?w:d,h,horizontal?d:w);place.updateMatrix();
      if(material.transparent){
        const pane=new T.Mesh(geo.box,material);
        pane.matrixAutoUpdate=false;pane.matrix.copy(place.matrix);group.add(pane);
      }else leafParts.push({matrix:place.matrix.clone(),color:material.color});
    }
    const c=style==='glass'?metal:'#785846';
    const height=2.45;
    if(style==='glass'){
      part(width/2,1.18,width-.095,2.25,.032,glassMat);
      for(const frac of [.28,.72])part(width/2,frac*2.3,width-.08,.028,.045,'#d7dad0');
      for(let i=0;i<8;i++) part(.16+i*(width-.32)/7,1.36,.06,.045,.048,'#d6ddd7');
      if(width>2)part(width*.58,1.07,width*.62,.062,.095,metalLight,.087);
      part(width-.22,1.12,.046,width>2?.41:.81,.069,dark,.075);
      part(width-.22,.91,.055,.036,.13,metalLight,.052);
      part(width-.22,1.33,.055,.036,.13,metalLight,.052);
    } else{
      part(width/2,1.2,width-.075,2.34,.065,'#95775c');
      for(let k=1;k<10;k++)part(k*width/10,1.2,.009,2.3,.071,'#82694e');
      part(width-.21,1.07,.18,.036,.096,metalLight,.073);
      part(width*.52,1.68,width*.42,.66,.072,'#a9bab3');
    }
    for(const cross of [.035,width-.035])part(cross,height/2,.069,height,.078,c);
    for(const y of [.04,height-.045])part(width/2,y,width,.082,.085,c);
    if(horizontal){
      box(center-width/2-.04,height/2,v,.09,height,.16,metal);box(center+width/2+.04,height/2,v,.09,height,.16,metal);
      box(center,height+.025,v,width+.17,.09,.17,metal);
    }else{
      box(v,height/2,center-width/2-.04,.16,height,.09,metal);box(v,height/2,center+width/2+.04,.16,height,.09,metal);
      box(v,height+.025,center,.17,.09,width+.17,metal);
    }
    const leaf=new T.InstancedMesh(geo.box,solidInstancingMaterial,leafParts.length);
    leafParts.forEach((p,i)=>{leaf.setMatrixAt(i,p.matrix);leaf.setColorAt(i,p.color);});
    leaf.computeBoundingSphere();group.add(leaf);
    const closed=0,opened=(reverse?-1:1)*(horizontal?-1:1)*swing*Math.PI*.50;
    const d={axis,v,center,width,x:horizontal?center:v,z:horizontal?v:center,group,opened,target:initial?opened:0,sign,manual:0,hold:0,style,reverse,hx,hz};
    d.group.matrixAutoUpdate=false;rotateDoor(d,initial?opened:closed);doors.push(d);
  }
  function rotateDoor(d,angle) {
    d.angle=angle;
    const c=Math.cos(angle), sn=Math.sin(angle);
    d.group.matrix.set(c,0,sn*sz/sx,d.hx, 0,1,0,0, -sn*sx/sz,0,c,d.hz, 0,0,0,1);
    d.group.matrixWorldNeedsUpdate=true;
  }
  function slidingDoors(z,center,width) {
    const depth=.105,height=2.65,half=width/2,panels=[],trackZ=z+.164;
    for(const side of [-1,1]){
      const leaf=new T.Group();leaf.position.set(center+side*half/2,0,trackZ);G.add(leaf);
      function piece(x,y,w,h,d,col,off=0){
        const part=new T.Mesh(geo.box,mat(col));part.position.set(x,y,off);part.scale.set(w,h,d);leaf.add(part);
      }
      piece(0,height/2,half-.025,height,depth,'#b68659');
      for(let n=0;n<8;n++)piece(-half/2+(n+.5)*half/8,height/2,half/8-.024,height-.14,depth+.012,n%2?'#bd9062':'#b4875b');
      for(const y of [.10,height-.10])piece(0,y,half,.16,.14,'#89704e');
      for(const x of [-half*.46,half*.46])piece(x,height/2,.10,height,.147,'#97714d');
      for(const f of [-1,1])piece(-side*(half/2-.22),1.07,.052,.35,.048,'#515b54',f*.099);
      panels.push({side,leaf,rest:leaf.position.x});
    }
    box(center,height+.105,trackZ,width*2+.30,.15,.23,'#736552');
    box(center,.02,trackZ,width,.035,.15,'#a49883');
    const d={axis:'z',v:trackZ,center,width,x:center,z,style:'sliding',panels,opened:1,target:0,amount:0,hold:0,sign:'Deslizar las puertas',manual:0};
    doors.push(d);
  }
  const ambient=new T.HemisphereLight(0xfff1da,0xd6dce0,1.85);
  const sun=new T.DirectionalLight(0xffe1b3,1.25);sun.position.set(-8,12,9);
  G.add(ambient,sun);
  scene.background=new T.Color('#93b5bd');
  // Outside and entrance; the sidewalk provides space for the starting camera.
  floor(-9.2,9.2,0,9.2,'pavement');
  floor(-37,37,9.2,19,'pavement',-.11);
  box(0,-.10,9.28,74,.19,.22,'#afa89a');
  box(0,-.19,14.25,74,.15,9.6,'#585d61');
  for(let i=-3;i<=3;i++)box(i*6,-.1,15.7,2.6,.012,.12,'#dacfb1');
  // Low neighboring street fronts and an exterior frame for the performance venue.
  [ [-10.39,8.1,'#bdab94'],[-19.19,9.5,'#b4a397'],[10.39,8.1,'#b0b6a6'],[19.54,10.2,'#c8ab8b'] ].forEach(([x,w,c],k)=>{
    const h=4.8+(k%2)*.8;
    box(x,h/2,-.68,w,h,1.23,c);box(x,h+.015,-.29,w+.16,.14,.8,'#ded3bc');
    for(let i=-1;i<=1;i++){
      const xx=x+i*w*.275;
      box(xx,1.65,-.01,1.39,2.12,.15,'#817c72');box(xx,1.66,.087,1.2,1.91,.067,'#60767a');
      for(let j=-2;j<=2;j++)box(xx+j*.22,1.68,.15,.026,1.84,.04,'#62645e');
      box(xx,.61,.10,1.55,.125,.25,'#d8cdb7');
    }
  });
  wall('z',0,-9.45/(2*sx),9.45/(2*sx),[[-1.94,1.94]],'#c78b64',4.42,false);
  box(0,3.44,0,3.88,1.97,.16,plaster('#c78b64'));
  for(const x of [-5.08,5.08]) {
    box(x,1.88,.12,2.3,3.53,.19,'#ad7d5d');box(x,1.9,.237,2.08,3.31,.08,'#c8976d');
    for(let j=0;j<7;j++)box(x,.49+j*.44,.285,2.05,.013,.012,'#bb8865');
  }
  for(const x of [-2.66,2.66]){
    box(x,1.64,.128,.43,3.28,.36,'#bc895e');box(x,.25,.29,.49,.49,.45,'#8e755d');box(x,3.26,.24,.56,.16,.5,'#d6aa83');
  }
  box(0,4.31,.08,9.45/sx,.22,.36,'#d9b18b');
  box(0,4.49,.03,9.45/sx,.12,.42,'#736c61');
  box(0,3.87,.35,5.86,.16,.88,'#495453');
  for(const x of [-2.35,0,2.35])lightStrip(x,3.76,.33,.57,.085);
  logoBoard(0,3.10,.23,3.73,1.07);
  const pane=canvas(160,300),vp=pane.getContext('2d'),vg=vp.createLinearGradient(0,0,115,300);
  vg.addColorStop(0,'#8faaa9');vg.addColorStop(.47,'#607c7d');vg.addColorStop(.55,'#5b7676');vg.addColorStop(1,'#394e51');
  vp.fillStyle=vg;vp.fillRect(0,0,160,300);
  vp.fillStyle='rgba(38,49,53,.28)';
  let left=0;
  for(let i=0;i<9;i++){const width=11+rand()*20,ys=124+rand()*44;vp.fillRect(left,ys,width+1,300-ys);left+=width;}
  vp.fillStyle='rgba(225,239,225,.12)';
  for(const [a,w] of [[137,8],[155,27],[220,5]]){
    vp.beginPath();vp.moveTo(a,0);vp.lineTo(a+w,0);vp.lineTo(a+w-155,300);vp.lineTo(a-155,300);vp.fill();
  }
  for(const x of [-3.56,3.56]){
    box(x,1.28,.116,1.16,2.51,.14,'#53605c');
    box(x,1.34,.19,1.01,2.26,.028,'#59706e');faceImage(pane,x,1.34,.208,1.012,2.26);
    for(const q of [.3,1.25,2.34])box(x,q,.214,1.05,.033,.035,metalLight);
  }
  panel(2.70,2.02,.405,.43,.32,'1418','BIS','#303c3a');
  plant(-3.66,.77,1.18);plant(3.66,.77,1.18);
  // The street threshold is open. The first barrier is the complete glass pair deep inside the passage.
  const glassZ=-30.0, flightBack=-30.38,flightFront=-37.4;
  ground(-1.94,1.94,-35.85,0,'tile');cap(-1.94,1.94,-35.85,0);
  wall('x',-1.94,-35.85,0,[],'#e3bc79');
  wall('x',1.94,-35.85,0,[[-35.85,flightBack]],'#e8c791');
  const glassLeftMin=-1.87,seam=.73,glassRightMax=1.87;
  door('z',glassZ,(glassLeftMin+seam)/2,seam-glassLeftMin,'glass','Empujar la hoja ancha',false,-1);
  door('z',glassZ,(seam+glassRightMax)/2,glassRightMax-seam,'glass','Tirar de la hoja angosta',false,1,true);
  solid(seam,glassZ,.055,.12);
  lintel('z',glassZ,-1.94,1.94,'#ddbd8e');
  for(let z=-2.65;z>-38;z-=3.85)lightStrip(0,3.70,z,1.12,.15);
  couch(-1.36,-8.15,2.76);
  poster(-1.834,1.99,-8.77,Math.PI/2,'FLAMENCO','Compás y carácter',['#af6554','#e6b689','#432d38'],0);
  poster(-1.834,1.99,-7.41,Math.PI/2,'BALLET','Línea y equilibrio',['#d3afad','#ecc9ad','#564253'],1);
  poster(1.834,1.91,-16.29,-Math.PI/2,'SALSA','Paso a paso',['#658682','#edb077','#243c40'],2);
  logoBoard(-1.829,1.98,-20.52,1.89,.65,Math.PI/2);
  // Concrete steps turn back toward the entrance. The upper landing ends at the door.
  ground(1.94,4.25,flightFront,flightBack,'tile');cap(1.94,4.25,flightFront,flightBack,5.91);
  wall('x',4.25,flightFront,flightBack,[],'#e4c08c',5.93);
  wall('z',flightBack,2.15,4.25,[],'#dcb87b',5.93);
  wall('z',flightFront,2.15,4.25,[],'#dfc699',5.93);
  const stairStart=-36.17,stairEnd=-31.44,stairHeight=2.61,steps=16,stepD=(stairEnd-stairStart)/steps;
  for(let i=0;i<steps;i++){
    const h=stairHeight*(i+1)/steps, z=stairStart+(i+.5)*stepD;
    box(3.2,h/2,z,1.91,h,stepD+.002,plaster('#8f9290'));
    box(3.2,h+.005,z-.024,1.94,.032,stepD+.035,plaster('#acafad'));
    box(3.2,h+.023,z-stepD*.47,1.90,.015,.031,'#c8c9c5');
  }
  box(3.20,stairHeight/2,(stairEnd+flightBack)/2,2.03,stairHeight,flightBack-stairEnd,plaster('#999d9a'));
  box(3.20,stairHeight+.008,(stairEnd+flightBack)/2,2.03,.022,flightBack-stairEnd,plaster('#b0b1ae'));
  function rail(a,b,r,color){
    const vA=new T.Vector3(...a),vB=new T.Vector3(...b),diff=vB.clone().sub(vA);
    const mid=vA.add(vB).multiplyScalar(.5);
    const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),diff.clone().normalize()), e=new T.Euler().setFromQuaternion(q);
    rod(mid.x,mid.y,mid.z,r,diff.length(),r,color,e.x,e.y,e.z);
  }
  function stairY(z) {return Math.max(0,Math.min(1,(z-stairStart)/(stairEnd-stairStart)))*stairHeight;}
  for(let i=0;i<=8;i++){
    const z=stairStart+i*(stairEnd-stairStart)/8,y=stairY(z);
    rod(2.29,y+.5,z,.046,1,.046,metal);
  }
  for(const h of [.40,.73,1.03]){
    rail([2.29,h,stairStart],[2.29,h+stairHeight,stairEnd],h>1?.077:.031,h>1?'#555b5c':metal);
    rail([2.29,h+stairHeight,stairEnd],[2.29,h+stairHeight,flightBack-.12],h>1?.077:.031,h>1?'#555b5c':metal);
  }
  rod(2.29,stairHeight+.5,flightBack-.16,.05,1,.05,metal);
  lines.push({axis:'x',v:2.20,from:stairStart,to:flightBack});
  box(3.23,stairHeight+1.13,flightBack-.12,.92,2.26,.075,'#8d7866');
  box(3.56,stairHeight+1,flightBack-.20,.09,.045,.08,metalLight);
  // The service hatch faces the waiting area. Staff enter only from the first dance floor.
  ground(-5.55,1.94,-38,-35.85,'tile');cap(-5.55,1.94,-38,-35.85);
  ground(1.94,3.75,-38,flightFront,'tile');cap(1.94,3.75,-38,flightFront);
  ground(-5.55,3.75,-49,-38,'tile');cap(-5.55,3.75,-49,-38);
  wall('z',-35.85,-5.55,-1.94,[],'#dfbc83');
  wall('x',-5.55,-49,-35.85,[],'#dfc18d');
  const kitchen={front:-40.2,rear:-49,left:1.72,right:6.45};
  const hatchNear=-42.02,hatchFar=-47.83,servingY=1.035;
  wall('x',3.75,kitchen.front,flightFront,[],'#edd8b2');
  ground(3.75,kitchen.right,kitchen.rear,kitchen.front,'tile');
  cap(3.75,kitchen.right,kitchen.rear,kitchen.front);
  wall('z',kitchen.front,kitchen.left,kitchen.right,[],'#dbc9a9');
  wall('x',kitchen.right,kitchen.rear,kitchen.front,[],'#e9d8b9');
  // The rendered sill is masonry. Its full length remains a collision boundary beneath the serving opening.
  wall('x',kitchen.left,kitchen.rear,kitchen.front,[[hatchFar,hatchNear]],'#dfcaaa');
  const hatchMid=(hatchNear+hatchFar)/2,hatchLength=hatchNear-hatchFar;
  box(kitchen.left,.48,hatchMid,.19,.96,hatchLength,plaster('#dfcaaa'));
  box(kitchen.left,3.08,hatchMid,.19,1.44,hatchLength,plaster('#dfcaaa'));
  lines.push({axis:'x',v:kitchen.left,from:hatchFar,to:hatchNear});
  box(kitchen.left,servingY,hatchMid,1.23,.15,hatchLength+.18,'#986644');
  for(let i=0;i<4;i++)box(kitchen.left+(i-1.5)*.277,servingY+.082,hatchMid,.267,.027,hatchLength+.16,i%2?'#ae8158':'#bb8e62');
  box(kitchen.left-.62,servingY+.017,hatchMid,.047,.13,hatchLength+.18,'#865d40');
  solid(kitchen.left,hatchMid,1.23,hatchLength+.14);
  for(const z of [hatchFar,hatchNear])box(kitchen.left,1.69,z,.25,1.38,.10,'#9c7651');
  box(kitchen.left,2.37,hatchMid,.25,.10,hatchLength+.14,'#9c7651');
  lightStrip(4.25,3.66,-44.75,.15,1.78);
  for(const z of [-39.96,-43.69,-47.47])lightStrip(0,3.70,z,1.7,.18);
  function trophy(x,y,z,size,i){
    rod(x,y+.045*size,z,.31*size,.09*size,.26*size,'#342f31');
    box(x,y+.06*size,z+.035*size,.10*size,.035*size,.02*size,'#cfac75');
    rod(x,y+.18*size,z,.062*size,.23*size,.062*size,'#bd8e42');
    item('cone',x,y+.37*size,z,.28*size,.25*size,.28*size,i%3?'#c59b51':'#bac4bd');
    rod(x,y+.51*size,z,.265*size,.034*size,.265*size,'#e6c582');
    for(const side of [-1,1])item('ring',x,y+.39*size,z+side*.127*size,.21*size,.23*size,.21*size,mat('#bb9254'),0,Math.PI/2,0);
  }
  const caseZ=-39.21;
  box(-5.19,.22,caseZ,.56,.44,3.25,'#6c5245');box(-5.435,1.16,caseZ,.075,1.92,3.20,'#b99a71');
  for(const s of [-1,1])box(-5.16,1.2,caseZ+s*1.61,.61,1.64,.053,dark);
  for(const y of [.43,1.04,1.66,2.07])box(-5.16,y,caseZ,.61,.055,3.27,y>2?'#5d5249':'#826c56');
  for(let l=0;l<2;l++)for(let j=0;j<6;j++)trophy(-5.12,l?1.068:.457,caseZ+(j-2.5)*.48,.63+((l+j)%3)*.15,j+l);
  glass(-4.845,1.26,caseZ,.014,1.61,3.15);lightStrip(-4.92,1.99,caseZ,.04,3.12);
  solid(-5.16,caseZ,.66,3.29);
  couch(-4.89,-44.27,3.35);
  plant(-4.88,-47.05,.9);
  logoBoard(-5.419,2.03,-44.20,2.13,.71,Math.PI/2);
  function makeTart(){
    const top=servingY+.100;
    function plate(x,z,r){
      rod(x,top+.026,z,2*r/sx,.038,2*r/sz,'#e4e1cf');
      rod(x,top+.050,z,1.86*r/sx,.013,1.86*r/sz,'#f6efe2');
    }
    function sector(x,y,z,r,h,a,b,color){
      const shape=new T.Shape();shape.moveTo(0,0);
      shape.lineTo(r*Math.cos(a),r*Math.sin(a));
      shape.absarc(0,0,r,a,b,false);shape.closePath();
      const geometry=new T.ExtrudeGeometry(shape,{depth:h,bevelEnabled:false,curveSegments:40});
      geometry.rotateX(-Math.PI/2);
      const mesh=new T.Mesh(geometry,mat(color));mesh.position.set(x,y,z);mesh.scale.set(1/sx,1,1/sz);G.add(mesh);
    }
    const radius=.235;
    function tart(x,z,from,to,cut) {
      const y=top+.058;
      sector(x,y,z,radius,.031,from,to,'#c08a47');
      sector(x,y+.030,z,radius*.991,.059,from,to,'#b78043');
      sector(x,y+.044,z,radius*.997,.028,from,to,'#7d7542');
      sector(x,y+.088,z,radius,.025,from,to,'#dfac60');
      const count=Math.max(4,Math.round((to-from)*5));
      for(let i=0;i<=count;i++){
        const a=from+(to-from)*i/count,px=x+radius*.963*Math.cos(a)/sx,pz=z-radius*.963*Math.sin(a)/sz;
        item('sphere',px,y+.112,pz,.032/sx,.023,.032/sz,i%3?'#d69c52':'#bd803d');
      }
      const marks=cut ? 2:13;
      for(let i=0;i<marks;i++){
        const a=from+(to-from)*(i+.4)/marks,r=radius*(.28+.39*((i*7)%11)/10);
        item('sphere',x+r*Math.cos(a)/sx,y+.114,z-r*Math.sin(a)/sz,.029/sx,.005,.014/sz,'#b7803c',0,a);
      }
      if(!cut)for(const a of [0,1.05,2.08,4.19,5.23]){
        const lo=.028,hi=radius*.885, yy=y+.115;
        rail([x+lo*Math.cos(a)/sx,yy,z-lo*Math.sin(a)/sz],[x+hi*Math.cos(a)/sx,yy,z-hi*Math.sin(a)/sz],.006,'#a46f3d');
      }
    }
    plate(1.60,-44.86,.280);tart(1.60,-44.86,3.71,3.71+Math.PI*2-1.16,false);
    plate(1.55,-46.07,.198);tart(1.61,-46.07,2.72,3.83,true);
    // The fork and folded napkin sit beside the separate triangular portion.
    box(1.58,top+.025,-46.72,.28,.028,.34,'#d9bea5');
    box(1.54,top+.059,-46.72,.027,.018,.27,metalLight);
    for(const i of [-1,0,1])box(1.54+i*.021,top+.059,-46.90,.015,.016,.105,metalLight);
  }
  function kitchenFittings(){
    // Along the far wall: a small hob, enamelled cabinet, basin and tiled backsplash.
    const x=5.87,z=-43.33;
    box(x,.45,z,.98,.90,4.94,'#84918a');box(x,.92,z,1.03,.085,5.03,'#d5ccaf');
    solid(x,z,1.02,5.0);
    for(let i=0;i<4;i++){
      const zz=z-1.84+i*1.23;
      box(x-.50,.46,zz,.033,.75,1.16,'#a5b4a6');
      box(x-.535,.70,zz,.052,.040,.28,'#6a756a');
    }
    for(let j=0;j<4;j++)for(let i=0;i<15;i++){
      box(kitchen.right-.112,1.13+j*.225,z-2.60+i*.37,.043,.210,.357,(i+j)%4?'#e6ddc6':'#cfceb4');
    }
    box(x,.986,z-.75,.78,.04,1.25,'#556562');
    for(const zz of [z-1.08,z-.48]){
      rod(x,1.019,zz,.41,.025,.45,'#3f4743');rod(x,1.034,zz,.26,.013,.29,'#81837a');
    }
    box(x,1.015,z+1.10,.75,.065,.97,'#9ba9a2');box(x,1.054,z+1.10,.58,.026,.70,'#687d78');
    rod(x+.25,1.192,z+.79,.053,.31,.05,'#849894');
    rail([x+.25,1.32,z+.79],[x+.03,1.32,z+.96],.055,'#a8bab3');
    for(const yy of [1.74,2.24]){
      box(6.14,yy,z,.41,.060,3.12,'#af8a67');
      for(let i=0;i<6;i++){const zz=z+(i-2.5)*.39;rod(6.02,yy+.14,zz,.12,.19,.14,i%3?'#f1dfbe':'#98a89b');}
    }
    // Work table set away from the rear entry and its approach.
    const tx=3.98,tz=-42.1;
    box(tx,.88,tz,1.44,.11,1.77,'#ba916b');solid(tx,tz,1.44,1.77);
    for(const dx of [-.57,.57])for(const dz of [-.72,.72])box(tx+dx,.414,tz+dz,.10,.83,.10,'#7c6650');
    box(tx,.952,tz+.18,.73,.036,.70,'#9d774d');
    item('cone',tx+.04,1.08,tz-.42,.38,.21,.44,'#c0d2bf');rod(tx+.04,1.188,tz-.42,.369,.012,.431,'#627c6a');
    for(const dz of [-.65,0,.52])rod(1.86,1.233,-42.75+dz*.44,.105,.18,.15,'#f3dfc0');
    makeTart();
  }
  kitchenFittings();
  function lintel(axis,v,a,b,color) {
    const w=b-a,m=(a+b)/2;
    if(axis==='z')box(m,3.132,v,w+.02,1.335,.16,color);
    else box(v,3.132,m,.16,1.335,w+.02,color);
  }
  function barre(axis,v,lo,hi,y) {
    const mid=(lo+hi)/2,len=hi-lo;
    if(axis==='x'){
      rod(v,y,mid,.067,len,.067,'#b38554',Math.PI/2);
      for(let i=0;i<=Math.ceil(len/2.5);i++){
        const z=lo+.18+(len-.36)*i/Math.ceil(len/2.5);
        box(v,y-.13,z,.052,.23,.058,'#777e75');
      }
    }else{
      rod(mid,y,v,.067,len,.067,'#b38554',0,0,Math.PI/2);
      for(let i=0;i<=Math.ceil(len/2.5);i++){
        const x=lo+.18+(len-.36)*i/Math.ceil(len/2.5);
        box(x,y-.13,v,.052,.23,.058,'#777e75');
      }
    }
  }
  function speaker(x,z,yaw) {
    const nx=Math.sin(yaw),nz=Math.cos(yaw);
    box(x,2.61,z,Math.abs(nz)*.30+Math.abs(nx)*.22,.49,Math.abs(nx)*.30+Math.abs(nz)*.22,'#363e3c');
    for(const y of [2.52,2.74]){
      const q=y<2.6?.16:.09;
      item('sphere',x+nx*.12,y,z+nz*.12,Math.abs(nz)*q+Math.abs(nx)*.042,q,Math.abs(nx)*q+Math.abs(nz)*.042,'#202c2d');
    }
  }
  function studioLamps(x1,x2,z1,z2) {
    for(let j=1;j<4;j++){
      const x=x1+(x2-x1)*j/4;
      box(x,3.68,(z1+z2)/2,.067,.09,z2-z1-.65,'#a49f91');
      for(let i=1;i<=4;i++)lightStrip(x,3.61,z1+(z2-z1)*i/5,.115,1.18);
    }
  }
  // Real planar scenery and dancer reflections, with thin metal joints dividing each pane.
  function mirror(axis,value,lo,hi,normal,zoneKey) {
    const w=hi-lo,h=2.35,c=(lo+hi)/2, y=1.62;
    const n=new T.Vector3(axis==='x'?normal:0,0,axis==='z'?normal:0);
    const pos=new T.Vector3(axis==='x'?value:c,y,axis==='z'?value:c);
    const target=new T.WebGLRenderTarget(640,384,{minFilter:T.LinearFilter,magFilter:T.LinearFilter,format:T.RGBAFormat,generateMipmaps:false});
    target.texture.generateMipmaps=false;
    const proj=new T.Matrix4();
    const uniforms={projected:{value:proj},reflection:{value:target.texture},live:{value:0}};
    const material=new T.ShaderMaterial({uniforms,vertexShader:
      'uniform mat4 projected;varying vec4 mvUv;varying vec2 pUv;void main(){vec4 wp=modelMatrix*vec4(position,1.0);mvUv=projected*wp;pUv=uv;gl_Position=projectionMatrix*viewMatrix*wp;}',
      fragmentShader:
      'uniform sampler2D reflection;uniform float live;varying vec4 mvUv;varying vec2 pUv;void main(){vec3 base=mix(vec3(.30,.37,.36),vec3(.72,.76,.69),pUv.y);vec3 ref=texture2DProj(reflection,mvUv).rgb;gl_FragColor=vec4(mix(base,ref*vec3(.91,.96,.93)+vec3(.026,.037,.032),live),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}',side:T.FrontSide});
    const m=new T.Mesh(new T.PlaneGeometry(w,h),material);
    m.position.copy(pos);m.rotation.y=Math.atan2(n.x,n.z);G.add(m);
    const edge=(cross,ypos,length,vert)=>{
      const x=axis==='x'?value+n.x*.017:cross,z=axis==='z'?value+n.z*.017:cross;
      box(x,ypos,z,axis==='x'?.027:(vert?.027:length),vert?h:.036,axis==='z'?.027:(vert?.027:length),'#8d9890');
    };
    for(const yy of [y-h/2,y+h/2])edge(c,yy,w,false);
    for(let i=0;i<=Math.ceil(w/2);i++)edge(lo+i*w/Math.ceil(w/2),y,.04,true);
    mirrors.push({axis,value,min:lo,max:hi,zoneKey,object:m,pos,normal:n,target,proj,uniforms});
  }
  const studio1Styles=[0,1,8],studio2Styles=[2,3,7],studio3Styles=[4,5,6];
  // Three halls follow the corridor end to end. There is no door at the first threshold.
  const firstFront=-49,secondFront=-61,thirdFront=-74,lastWall=-87;
  ground(-5.55,6.45,secondFront,firstFront,'parquet');cap(-5.55,6.45,secondFront,firstFront);
  wall('z',firstFront,-5.55,6.45,[[-5.55,kitchen.left],[2.65,4.62]],'#dcc6ad');
  lintel('z',firstFront,2.65,4.62,'#dcc6ad');
  wall('x',-5.55,secondFront,firstFront,[],'#eedac0');
  wall('x',6.45,secondFront,firstFront,[],'#e3d2b8');
  studioLamps(-5.55,6.45,secondFront,firstFront);
  mirror('x',6.346,secondFront+.43,firstFront-.45,-1,'studio1');
  barre('x',6.18,secondFront+.50,firstFront-.48,.99);
  for(const z of [-60.05,-57.8,-55.5,-53.2,-50.38])box(6.25,.93,z,.20,.072,.047,'#70796f');
  poster(-5.443,1.93,-52.93,Math.PI/2,'SALSA','Ritmos latinos',['#c58171','#ebbf8a','#483344'],0);
  poster(-5.443,1.93,-54.23,Math.PI/2,'BACHATA','Ritmos latinos',['#d5ac85','#df8e79','#443a47'],2);
  logoBoard(-5.411,2.10,-57.49,2,.70,Math.PI/2);
  speaker(-5.04,-60.68,0);
  // A double wooden sliding partition links the floor of the first and second halls.
  const opening=3.94;
  ground(-5.55,6.45,thirdFront,secondFront,'tile');cap(-5.55,6.45,thirdFront,secondFront);
  wall('z',secondFront,-5.55,6.45,[[-opening/2,opening/2]],'#e1c6a6');
  box(0,3.30,secondFront,opening,1.04,.16,plaster('#e1c6a6'));
  slidingDoors(secondFront,0,opening);
  wall('x',-5.55,thirdFront,secondFront,[],'#ecdcc5');
  wall('x',6.45,thirdFront,secondFront,[],'#ddc4a8');
  studioLamps(-5.55,6.45,thirdFront,secondFront);
  wall('z',thirdFront,-5.55,6.55,[[2.15,4.15]],'#e0c5a4');
  mirror('z',thirdFront+.107,-5.18,1.82,1,'studio2');
  barre('z',thirdFront+.27,-5.18,1.82,1.00);
  for(const x of [-4.84,-2.92,-.91,1.37])box(x,.94,thirdFront+.18,.05,.07,.23,'#787e74');
  poster(6.35,1.96,-63.21,-Math.PI/2,'BALLET','Salón de ensayo',['#b8a9b3','#e7d0a2','#4d4955'],1);
  poster(6.35,1.96,-64.59,-Math.PI/2,'ÁRABE','Salón de ensayo',['#9bafaa','#e8b294','#344c4c'],2);
  speaker(-4.85,thirdFront+.42,0);speaker(5.65,thirdFront+.42,0);
  // Equipment is enclosed on three sides. The only opening faces the rear wall of the middle hall.
  const cubL=2.86,cubR=6.32,cubFr=-66.10,cubBk=-71.72;
  function boardWall(axis,v,lo,hi){
    if(hi<=lo)return;
    const count=Math.max(1,Math.ceil((hi-lo)/.235)),span=(hi-lo)/count;
    const piece=(u,y,w,h,th,col)=>axis==='x'?box(v,y,u,th,h,w,col):box(u,y,v,w,h,th,col);
    piece((lo+hi)/2,1.18,hi-lo,2.36,.105,'#8f7056');
    for(let i=0;i<count;i++)piece(lo+(i+.5)*span,1.17,span-.014,2.32,.125,i%3===1?'#b88c60':'#ab805a');
    for(const y of [.16,2.17])piece((lo+hi)/2,y,hi-lo,.14,.15,'#97734f');
    lines.push({axis,v,from:lo,to:hi});
  }
  boardWall('z',cubFr,cubL,cubR);boardWall('x',cubL,cubBk,cubFr);boardWall('x',cubR,cubBk,cubFr);
  boardWall('z',cubBk,cubL,3.08);boardWall('z',cubBk,5.09,cubR);
  box(4.085,2.25,cubBk,2.02,.22,.15,'#916c49');
  box((cubR+cubL)/2,2.41,(cubFr+cubBk)/2,cubR-cubL+.11,.11,cubFr-cubBk+.11,'#a17d58');
  lightStrip(4.50,2.33,-68.93,.12,.87);
  const hoopGeo=new T.TorusGeometry(.375,.014,10,72);
  function pilates(x,z,s,color){
    shadow(x,z,s*1.44/sx,s*1.38/sz);item('ball',x,s/2+.015,z,s/sx,s,s/sz,color);
    const ribMat=mat(color).clone();ribMat.color.multiplyScalar(.83);
    for(const lat of [-.61,-.41,-.20,.02,.245,.46,.66]){
      const y=s/2+.015+lat*s*.5,r=Math.sqrt(1-lat*lat)*s*.497;
      item('rib',x,y,z,r/sx,r/sz,r,ribMat,Math.PI*.5);
    }
    solid(x,z,s*.82/sx,s*.82/sz);
  }
  pilates(5.75,-67.08,.72,'#a66fae');pilates(4.78,-67.79,.82,'#a782bd');pilates(5.80,-68.62,.74,'#729cad');
  // The hoops hang on a freestanding timber rack inside the second bay.
  box(5.85,1.04,-70.14,.12,2.04,.13,'#a57f58');box(5.85,.08,-70.14,.66,.12,.76,'#937351');
  solid(5.85,-70.14,.66,.76);
  rail([5.85,1.66,-70.14],[5.04,1.66,-70.14],.058,'#767d76');
  const hoopColors=['#ef896b','#edbc64','#62adb1','#ac85b0'], rackHoops=[];
  hoopColors.forEach((color,i)=>{
    const ring=new T.Mesh(hoopGeo,mat(color));ring.rotation.y=Math.PI/2;ring.scale.set(1/sz,1,1/sx);ring.position.set(5.15+i*.141,1.285,-70.14+i*.04);G.add(ring);rackHoops.push(ring);
  });
  const hoopSpot={x:4.06,z:-70.22,yaw:-Math.PI/2};
  function canReachHoops(x,z){
    const cx=x/sx,cz=z/sz;
    return cx>cubL+.15&&cx<cubR-.12&&cz>cubBk+.15&&cz<cubFr-.15
      &&Math.hypot(x-5.15*sx,z+70.14*sz)<=1.12&&canWalk(cx,cz);
  }
  function setHoopTaken(taken){rackHoops[0].visible=!taken;}
  // Off-center access to the last floor. The entire left half remains open for dancing.
  lintel('z',thirdFront,2.15,4.15,'#e0c5a4');
  door('z',thirdFront,3.15,1.97,'wood','Abrir la puerta',true,-1);
  ground(-5.55,6.55,lastWall,thirdFront,'walnut');cap(-5.55,6.55,lastWall,thirdFront);
  wall('x',-5.55,lastWall,thirdFront,[],'#ddc9bd');
  wall('x',6.55,lastWall,thirdFront,[],'#e1c7af');
  wall('z',lastWall,-5.55,6.55,[],'#b38380');
  studioLamps(-5.55,6.55,lastWall,thirdFront);
  mirror('x',-5.442,lastWall+.43,thirdFront-.65,1,'studio3');
  logoBoard(.98,2.13,lastWall+.145,3.61,1.24);
  for(const x of [4.73,5.01,5.29,5.57,5.85,6.13,6.41])box(x,1.79,lastWall+.14,.092,3.55,.073,'#a97b68');
  poster(6.45,1.96,-82.35,-Math.PI/2,'K-POP','Coreografía',['#9a9eae','#e3b6b6','#41465d'],2);
  poster(6.45,1.96,-81,-Math.PI/2,'POP DANCE','Coreografía',['#b2ab99','#ddaf8c','#4d4e4b'],0);
  speaker(5.92,lastWall+.38,0);
  marks.push(
    {x:.94,z:-54.50,yaw:-Math.PI/2,studio:1},{x:2.60,z:-56.85,yaw:-Math.PI/2,studio:1},{x:2.65,z:-52.51,yaw:-Math.PI/2,studio:1},
    {x:-1.86,z:-68.44,yaw:0,studio:2},{x:1.17,z:-69.06,yaw:0,studio:2},{x:-.30,z:-66.40,yaw:0,studio:2},
    {x:1.32,z:-80.22,yaw:Math.PI/2,studio:3},{x:3.12,z:-82.41,yaw:Math.PI/2,studio:3},{x:3.05,z:-78.38,yaw:Math.PI/2,studio:3}
  );
  panel(0,2.73,-29.91,3.57,.57,'DANZA ARTE','SALONES 1, 2 Y 3    •    AL FONDO','#481f43')
  panel(-1.76,2.53,-48.88,3.59,.54,'SALÓN 1','SALSA  •  BACHATA  •  ON 2','#723752')
  panel(0,3.17,-60.86,3.57,.59,'SALÓN 2','FLAMENCO  •  BALLET  •  DANZA ÁRABE','#2b5365')
  panel(3.15,2.88,-73.89,2.81,.51,'SALÓN 3','K-POP  •  POP DANCE  •  GYMDANCE','#733765')
  panel(0,2.95,-.11,2.5,.43,'SALIDA','SITIO GRANDE','#215353',Math.PI)
  for(const {geometry,material,transforms,colors} of batches.values()) {
    const mesh=new T.InstancedMesh(geometry,material,transforms.length);
    transforms.forEach((mx,i)=>mesh.setMatrixAt(i,mx));
    if(colors.length){colors.forEach((c,i)=>mesh.setColorAt(i,c));mesh.instanceColor.needsUpdate=true;}
    mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();G.add(mesh);
  }
  scene.updateMatrixWorld(true);
  const areas = {
    entrance:{key:'entrance',name:'Entrada',styles:[]},
    corridor:{key:'corridor',name:'Pasillo de entrada',styles:[]},
    stairs:{key:'stairs',name:'Escalera',styles:[]},
    landing:{key:'landing',name:'Descanso de la escalera',styles:[]},
    foyer:{key:'foyer',name:'Sala de espera',styles:[]},
    trophies:{key:'trophies',name:'Vitrina de trofeos',styles:[]},
    cantina:{key:'cantina',name:'Cantina',styles:[]},
    studio1:{key:'studio1',name:'Salón 1',styles:studio1Styles},
    studio2:{key:'studio2',name:'Salón 2',styles:studio2Styles},
    studio3:{key:'studio3',name:'Salón 3',styles:studio3Styles}
  };
  function zone(x,z) {
    if(z<=thirdFront)return areas.studio3;
    if(z<=secondFront)return areas.studio2;
    if(z<=firstFront)return areas.studio1;
    if(z>=0)return areas.entrance;
    if(x>=2.20&&z>=flightFront&&z<=flightBack)return z>=stairEnd?areas.landing:areas.stairs;
    if(z>=-35.85)return areas.corridor;
    if(x<-.85&&Math.abs(z-caseZ)<2)return areas.trophies;
    if(x>=kitchen.left&&z<=kitchen.front&&z>=kitchen.rear)return areas.cantina;
    return areas.foyer;
  }
  const radius=.215,rx=radius/sx,rz=radius/sz;
  function canWalk(x,z,ignoreDoors=false) {
    if(!walkRects.some(r=>x>=r[0]&&x<=r[1]&&z>=r[2]&&z<=r[3]))return false;
    if(lines.some(s=>{const v=s.axis==='x'?x:z,k=s.axis==='x'?z:x;
      const r=s.axis==='x'?rx:rz,end=s.axis==='x'?rz:rx;return Math.abs(v-s.v)<r+.075&&k>s.from-end&&k<s.to+end;}))return false;
    if(boxes.some(b=>Math.abs(b.x-x)<b.w*.5+rx&&Math.abs(b.z-z)<b.d*.5+rz))return false;
    if(ignoreDoors)return true;
    for(const d of doors){
      if(d.style==='sliding'){
        if(Math.abs(z-d.v)>rz+.055)continue;
        if(d.panels.some(p=>Math.abs(x-p.leaf.position.x)<d.width/4+rx-.006))return false;
        continue;
      }
      const a=d.angle,rs=d.reverse?-1:1,length=d.width*(d.axis==='z'?sx:sz);
      const dx=(d.axis==='z'?Math.cos(a):Math.sin(a))*rs*length;
      const dz=(d.axis==='z'?-Math.sin(a):Math.cos(a))*rs*length;
      const px=(x-d.hx)*sx,pz=(z-d.hz)*sz,t=Math.max(0,Math.min(1,(px*dx+pz*dz)/(length*length)));
      if((px-t*dx)**2+(pz-t*dz)**2<(radius+.035)**2)return false;
    }
    return true;
  }
  function navClear(x,z,nx=x,nz=z){
    const dx=(nx-x)/sx,dz=(nz-z)/sz,steps=Math.max(1,Math.ceil(Math.hypot(nx-x,nz-z)/.10));
    const ax=x/sx,az=z/sz;
    for(let i=0;i<=steps;i++)if(!canWalk(ax+dx*i/steps,az+dz*i/steps,true))return false;
    return true;
  }
  function move(x,z,nx,nz){
    const dx=nx-x,dz=nz-z,n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.14));
    for(let i=0;i<n;i++){
      if(canWalk(x+dx/n,z+dz/n)){x+=dx/n;z+=dz/n;}
      else {if(canWalk(x+dx/n,z))x+=dx/n;if(canWalk(x,z+dz/n))z+=dz/n;}
    }
    const y=x>=2.19 && x<4.25&&z>=stairStart&&z<=flightBack?stairY(z)+.018:0;
    return {x,z,y};
  }
  function closestDoor(x,z,reach=2.33){
    let candidate=null,best=reach;
    for(const d of doors){
      const along=d.axis==='x'?z:x,across=d.axis==='x'?x:z;
      const lateral=Math.abs(along-d.center), outside=Math.max(0,lateral-d.width/2);
      const acrossScale=d.axis==='x'?sx:sz,lateralScale=d.axis==='x'?sz:sx;
      const dist=Math.hypot((across-d.v)*acrossScale,outside*lateralScale)+outside*lateralScale*.65+Math.min(.02,lateral*.005);
      if(dist<best){best=dist;candidate=d;}
    }
    return candidate;
  }
  function near(x,z){const d=closestDoor(x,z);return d?(d.target?(d.style==='sliding'?'Cerrar las correderas':'Cerrar la puerta'):d.sign):'';}
  function interact(x,z){
    const d=closestDoor(x,z);if(!d)return '';
    if(d.target&&Math.abs((d.axis==='x'?x:z)-d.v)<.36)return 'Cruzá el umbral';
    d.target=d.target?0:d.opened;d.manual=3.3;d.hold=0;
    return d.target?(d.style==='sliding'?'Correderas abiertas':'Puerta abierta'):(d.style==='sliding'?'Correderas cerradas':'Puerta cerrada');
  }
  function openDoorsNear(x,z){
    const d=closestDoor(x,z,3.22);
    if(d&&d.manual<=0){d.target=d.opened;d.hold=.85;}
  }
  function update(dt,time,x,z){
    for(const d of doors){d.manual=Math.max(0,d.manual-dt);d.hold=Math.max(0,d.hold-dt);}
    openDoorsNear(x,z);
    for(const d of doors){
      if(d.manual<=0 && d.hold<=0 && d.style==='glass' && Math.hypot((x-d.x)*sx,(z-d.z)*sz)>3.7)d.target=0;
      if(d.style==='sliding'){
        const diff=d.target-d.amount;d.amount+=Math.sign(diff)*Math.min(Math.abs(diff),dt*2.18);
        for(const p of d.panels)p.leaf.position.x=p.rest+p.side*d.amount*(d.width/2+.025);
      }else{
        const delta=d.target-d.angle;rotateDoor(d,d.angle+Math.sign(delta)*Math.min(Math.abs(delta),dt*4.15));
      }
    }
  }
  function cameraDistance(x,z,dx,dz,max){
    let dist=max;
    for(const s of lines){
      const denom=s.axis==='x'?dx:dz,coord=s.axis==='x'?x:z;
      if(Math.abs(denom)<1e-4)continue;
      const t=(s.v-coord)/denom;
      if(t<=0||t>dist+.20)continue;
      const along=s.axis==='x'?z+dz*t:x+dx*t;
      if(along>=s.from-.13&&along<=s.to+.13)dist=Math.min(dist,Math.max(.06,t-.25));
    }
    return dist;
  }
  // Reflection camera uses the mirror plane as its oblique near clipping plane.
  const virtual=new T.PerspectiveCamera(), plane=new T.Plane(), clip=new T.Vector4(),q=new T.Vector4();
  const camAt=new T.Vector3(), offset=new T.Vector3();
  const bias=new T.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);
  function reflectPoint(point,m){
    return point.addScaledVector(m.normal,-2*offset.copy(point).sub(m.pos).dot(m.normal));
  }
  function renderMirrors(renderer,camera,x,z){
    const loc=zone(x,z).key, m=mirrors.find(m=>m.zoneKey===loc);
    for(const pane of mirrors)if(pane!==m)pane.uniforms.live.value=0;
    if(!m) return;
    camera.updateMatrixWorld(true);
    const facing=camera.getWorldDirection(camAt).dot(m.normal);
    if(facing>.64||offset.copy(camera.position).sub(m.pos).dot(m.normal)<.04)return;
    virtual.position.copy(camera.position);reflectPoint(virtual.position,m);
    camera.getWorldDirection(camAt).add(camera.position);reflectPoint(camAt,m);
    virtual.up.set(0,1,0).applyQuaternion(camera.quaternion).reflect(m.normal);
    virtual.lookAt(camAt);virtual.far=camera.far;virtual.near=camera.near;virtual.updateMatrixWorld();
    virtual.projectionMatrix.copy(camera.projectionMatrix);
    m.proj.copy(bias).multiply(virtual.projectionMatrix).multiply(virtual.matrixWorldInverse);
    plane.setFromNormalAndCoplanarPoint(m.normal,m.pos).applyMatrix4(virtual.matrixWorldInverse);
    clip.set(plane.normal.x,plane.normal.y,plane.normal.z,plane.constant);
    const a=virtual.projectionMatrix.elements;
    q.set((Math.sign(clip.x)+a[8])/a[0],(Math.sign(clip.y)+a[9])/a[5],-1,(1+a[10])/a[14]);
    clip.multiplyScalar(2/clip.dot(q));a[2]=clip.x;a[6]=clip.y;a[10]=clip.z+1-.002;a[14]=clip.w;
    virtual.projectionMatrixInverse.copy(virtual.projectionMatrix).invert();
    const prev=renderer.getRenderTarget(), xr=renderer.xr.enabled,shadow=renderer.shadowMap.autoUpdate;
    m.object.visible=false;renderer.xr.enabled=false;renderer.shadowMap.autoUpdate=false;
    const oldTest=renderer.getScissorTest();renderer.setScissorTest(false);
    try {
      renderer.setRenderTarget(m.target);renderer.clear();renderer.render(scene,virtual);m.uniforms.live.value=1;
    }finally{
      renderer.setRenderTarget(prev);renderer.setScissorTest(oldTest);m.object.visible=true;renderer.xr.enabled=xr;renderer.shadowMap.autoUpdate=shadow;
    }
  }
  const metricPoint=p=>({...p,x:p.x*sx,z:p.z*sz});
  for(const m of mirrors){
    m.pos.multiply(new T.Vector3(sx,1,sz));
    const norm=m.axis==='x'?sx:sz,tangent=m.axis==='x'?sz:sx;
    m.value*=norm;m.min*=tangent;m.max*=tangent;
  }
  return {
    model:G,spawn:{x:0,z:-3.85,yaw:0},hoopSpot:metricPoint(hoopSpot),canReachHoops,setHoopTaken,
    marks:marks.map(metricPoint),mirrors,navClear,
    wanderStops:[
      [0,-9],[-.4,-20],[.2,-33],[3.20,-33.35],[-2.45,-39.76],[-1.75,-45.13],
      [.53,-51.38],[-2.5,-56.21],[3.11,-58.62],[-2.31,-63.8],[.82,-68.95],
      [-1.27,-72.1],[.35,-77.3],[4.40,-80.1],[-2.66,-84.63]
    ].map(([x,z])=>metricPoint({x,z})),

    move:(x,z,nx,nz)=>metricPoint(move(x/sx,z/sz,nx/sx,nz/sz)),
    zone:(x,z)=>zone(x/sx,z/sz),near:(x,z)=>near(x/sx,z/sz),
    interact:(x,z)=>interact(x/sx,z/sz),openDoorsNear:(x,z)=>openDoorsNear(x/sx,z/sz),
    update:(dt,t,x,z)=>update(dt,t,x/sx,z/sz),
    cameraDistance:(x,z,dx,dz,max)=>cameraDistance(x/sx,z/sz,dx/sx,dz/sz,max),
    renderMirrors:(renderer,camera,x,z)=>renderMirrors(renderer,camera,x/sx,z/sz)
  };
};

// Sunset Drive · clase, amistad, ruta por las puertas y cámara de ensayo.
function buildDanza(A){
 const {T,scene,camera:cam,renderer,hero}=A
 const {PI,min,max,hypot,abs,sin,cos,atan2}=Math
 const academy=buildAcademy(T,scene),spawn=academy.spawn,exit={x:0,z:-.52}
 const styles=['Salsa','Bachata','Flamenco','Ballet','K-pop','Pop dance','Gymdance','Danza árabe','Salsa On2']
 const tempos=[104,114,108,84,118,116,128,96,104]
 const classes=[0,3,4],stars=[],students=[]
 const narrow=()=>clamp((1.22-cam.aspect)/.68)
 const clamp=(v,a=0,b=1)=>max(a,min(b,v)),ease=v=>clamp(v)**2*(3-2*clamp(v))
 const dist=(p,q)=>hypot(q.x-p.x,q.z-p.z)
 let px=spawn.x,pz=spawn.z,t=0,mirrored=-1,film=null
 let ready=!A.done('danza')&&A.taken('clase-fondo')
 const spots=[{id:'practica1',x:0,z:-32.3},{id:'practica2',x:0,z:-39.9},{id:'danza',x:.21,z:-47.82}]
 function names(){
   spots.forEach((o,i)=>o.label=i===2&&ready?'Hacer amigos · Sofi y Emi':'Bailar · Salón '+(i+1))
 }
 names()
 function play(i){
   const spot=spots[i]
   if(film)return
   if(i===2&&ready){
     film={i,kind:'greet',age:0,length:2.95}
     A.toast('Sofi y Emi  ·  ¡Qué bien bailás! ¿Nos juntamos en la próxima clase?',2.6)
     return
   }
   const room=academy.zone(spot.x,spot.z)
   A.choose(room.name+' · Elegí tu clase',room.styles.map(k=>({
     label:styles[k],hint:i===2?'Bailá con Sofi y Emi':'Practicá con el grupo',
     action(){classes[i]=k;film={i,kind:'dance',age:0,length:8*60/tempos[k]}}
   })))
 }
 function nameTag(name){
   const c=document.createElement('canvas');c.width=224;c.height=84
   const g=c.getContext('2d')
   g.fillStyle='#21172ced';g.beginPath();g.roundRect(4,4,216,76,38);g.fill()
   g.lineWidth=4;g.strokeStyle='#ffce83';g.stroke()
   g.font='bold 48px Arial';g.fillStyle='#fff3d6';g.textAlign='center';g.textBaseline='middle'
   g.fillText(name,112,45)
   const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
   const label=new T.Sprite(new T.SpriteMaterial({map,toneMapped:false,depthWrite:false}))
   label.scale.set(.77,.289,1);label.visible=false;scene.add(label);return label
 }
 for(let i=0;i<3;i++){
   const o=spots[i];o.action=()=>play(i)
   const circle=new T.Mesh(new T.RingGeometry(.64,.69,40),new T.MeshBasicMaterial({color:i===2?0xffcb67:0x68f6db,transparent:true,depthWrite:false,toneMapped:false}))
   circle.rotation.x=-PI/2;circle.position.set(o.x,.022,o.z)
   scene.add(circle);stars.push(circle)
   for(let j=0;j<3;j++){
     const x=[-1.92,1.92,-1.06][j]+o.x,z=o.z+[.11,-.24,-1.89][j]
     const obj=A.actor('ped',[3,14,17,7,15,11,8,12,23][i*3+j])
     const label=i===2&&j<2?nameTag(j?'Emi':'Sofi'):null
     scene.add(obj);students.push({x,z,obj,i,j,label})
   }
 }
 // Use the walkable interior itself for Q. Waypoints stay on the player's
 // side of the ticket counter, the stairs and the middle studio's storeroom.
 function free(x,z){
   return academy.navClear(x,z)&&!students.some(o=>hypot(x-o.x,z-o.z)<.57)
 }
 function clear(a,b){
   if(!academy.navClear(a.x,a.z,b.x,b.z))return false
   const dx=b.x-a.x,dz=b.z-a.z,l=dx*dx+dz*dz||1
   for(let p of students){
     const u=clamp(((p.x-a.x)*dx+(p.z-a.z)*dz)/l)
     if(hypot(p.x-a.x-u*dx,p.z-a.z-u*dz)<.57)return false
   }
   return true
 }
 const points=[],links=[]
 function makeGraph(){
   if(points.length)return
   // Both sides of every opening, with places to turn at the stairwell,
   // trophy case and storage room. Distances are in world metres.
   const base=[[0,-1],[0,-4],[0,-10],[-.31,-16.2],[-.31,-18.8],[0,-21.15],
     [1.21,-21.8],[2.33,-21.79],[2.33,-18.6],[0,-23.15],[-2.16,-22.67],[-2.16,-27.55],
     [-.43,-26.36],[-.43,-29.65],[0,-32.3],[0,-35.65],[0,-36.85],
     [-2.89,-36.95],[-2.88,-42.9],[0,-39.9],[1.02,-41.4],[.89,-43.29],[1.63,-43.3],
     [2.3,-43.29],[2.3,-44.65],[3.01,-43.21],[3.01,-41.51],[3.61,-43.21],[.21,-47.82]]
   for(let s of spots)for(let i of [-1,1])for(let j of [-1,1]){
     base.push([s.x+2.93*i,s.z+2.45*j],[s.x+.52*i,s.z+2.51*j],[s.x+2.98*i,s.z+.07*j])
   }
   for(let [x,z] of base)if(free(x,z)){
     const p={x,z},j=points.length;links.push([])
     points.forEach((q,i)=>{
       if(dist(q,p)>17||!clear(q,p))return
       links[i].push(j);links[j].push(i)
     })
     points.push(p)
   }
 }
 function path(x,z,tx,tz){
   const start={x,z},end={x:tx,z:tz}
   if(clear(start,end))return [end]
   makeGraph()
   const n=points.length,prev=Array(n).fill(-1),seen=new Set()
   const scores=points.map(p=>clear(start,p)?dist(start,p):Infinity)
   let best=-1,total=Infinity
   while(true){
     let k=-1,b=total
     scores.forEach((s,i)=>{if(s<b&&!seen.has(i)){k=i;b=s}})
     if(k<0)break
     const q=points[k];seen.add(k)
     if(b+dist(q,end)<total&&clear(q,end)){best=k;total=b+dist(q,end)}
     for(let j of links[k]){
       const value=b+dist(q,points[j])
       if(value<scores[j]){scores[j]=value;prev[j]=k}
     }
   }
   const out=[end]
   for(let i=best;i!==-1;i=prev[i])out.unshift(points[i])
   return out
 }
 function height(x,z){return academy.move(x,z,x,z).y}
 function resolve(x,z,r=.32){
   let p=abs(r-.32)<.001&&hypot(px-x,pz-z)<1.8?academy.move(px,pz,x,z):{x,z}
   for(let q of students){
     const dx=p.x-q.x,dz=p.z-q.z,h=hypot(dx,dz)
     if(h<.61){p.x=q.x+.61*(h?dx/h:1);p.z=q.z+.61*(h?dz/h:0)}
   }
   if(academy.navClear(p.x,p.z))return p
   return {x:px,z:pz}
 }
 const bones=o=>o.children.find(c=>c.skeleton)?.skeleton.bones
 function dance(obj,x,z,yaw,k,fac=0){
   const phase=PI*t*tempos[k]/60+fac,q=sin(phase),beat=cos(phase*2)
   const ballet=k===3,latin=k===0||k===1||k===8,flick=k===2||k===7
   const jump=(k===4||k===6) ? .104*max(0,beat)**2:0
   A.pose(obj,{x:x+(latin?.205:.104)*q,z,y:jump+.021,yaw:yaw+.28*crunch(k,phase),speed:0})
   const b=bones(obj);if(!b)return
   const h=.895+(ballet?.023:.039)*beat
   b[0].position.y=h;b[0].rotation.z=.063*q
   b[2].rotation.z=-.175*q;b[4].rotation.x=-.09*beat
   for(let side of [-1,1]){
     const j=side<0?5:11,lift=max(0,cos(phase)*side)**2
     const step=(ballet?.21:.116)*q*side,reach=h-.105-(k===6?.23:.092)*lift
     const knee=-Math.acos(clamp((step**2+reach**2-.415**2-.41**2)/(.83*.41),-1,1))
     const hip=atan2(-step,reach)-atan2(.41*sin(knee),.415+.41*cos(knee))
     b[j].rotation.set(hip,-.04*side,side*(.09+(ballet?.57:.064)*lift))
     b[j+1].rotation.x=knee;b[j+2].rotation.x=-hip-knee-.23*lift
     let spread=ballet?1.86+.66*side*q:flick?1.62+1.1*sin(phase*.5+side):latin?.42+.31*cos(phase+side):1.05+.82*side*q
     const arm=latin?.71+.42*side*q:flick?.37:.8+.53*beat
     b[j+3].rotation.set(arm,.16*side,side*spread,'YXZ')
     b[j+4].rotation.set(ballet?.37:latin?1.37:1+.45*cos(phase),0,-side*.16)
     b[j+5].rotation.z=side*(flick?.55:.19)*sin(phase*2)
   }
 }
 function crunch(style,angle){
   if(style===1||style===7)return sin(angle*2)
   if(style===4||style===5)return Math.tanh(3*sin(angle))
   return cos(angle)
 }
 function greet(obj,x,z,yaw,d){
   A.pose(obj,{x,z,yaw,y:.015})
   const b=bones(obj);if(!b)return
   const wave=ease(d/.23)*ease((1-d)/.26)
   b[4].rotation.x=.14*sin(d*PI*5)
   b[14].rotation.z=1.45*wave;b[15].rotation.x=1.3*wave
   b[15].rotation.z=(.3*sin(d*PI*10)+.69)*wave
   b[16].rotation.z=.38*sin(PI*8*d)
 }
 function update(x,z,dt){
   t+=dt;px=x;pz=z;academy.update(dt,t,x,z)
   if(film)film.age+=dt
   const current=film&&spots[film.i],greeting=film?.kind==='greet'
   const progress=film?clamp(film.age/film.length):0
   const easeIn=film?ease(progress*6)*ease((1-progress)*6):0
   const compact=narrow()
   stars.forEach((a,i)=>{a.visible=!film;a.material.opacity=.61+.26*sin(3*t+i)})
   for(let s of students){
     s.obj.visible=abs(s.z-z)<12
     if(s.label)s.label.visible=ready&&abs(s.z-z)<5
     if(!s.obj.visible)continue
     if(greeting&&s.i===2&&s.j<2){
       const u=s.x+(current.x-s.x)*easeIn*(.32+.11*compact)
       greet(s.obj,u,s.z,atan2(current.x-u,s.z-current.z),progress)
     }else{
       const join=film&&s.i===film.i&&s.j<2?easeIn*compact:0
       dance(s.obj,s.x+(spots[s.i].x-s.x)*join*.34,s.z-join*.58,PI+.2*(1-s.j),classes[s.i],s.j*.13)
     }
     if(s.label)s.label.position.copy(s.obj.position).y+=s.obj.userData.height+.32
   }
   if(!film)return
   let u=x+(current.x-x)*easeIn,v=z+(current.z-z)*easeIn
   if(greeting)greet(hero,u,v,PI+1.45*sin(progress*PI*2),progress)
   else dance(hero,u,v,PI,classes[film.i])
   if(progress===1){
     const last=film.i===2
     film=null
     if(greeting){
       ready=false;names();A.take('amigosDanza');A.award('danza')
       A.toast('¡Sofi y Emi ya son tus amigos!',2.7)
     }else if(last){
       ready=true;names();A.take('clase-fondo')
       A.toast('Sofi y Emi quieren conocerte  ·  E para hacer amigos',3.2)
     }else A.toast('¡Buen ensayo!  ·  La clase con amigos es en el Salón 3',2.8)
   }
 }
 function camera(x,z,yaw){
   const h=height(x,z),portrait=cam.aspect<1
   if(film){
     const s=spots[film.i],a=film.age/film.length,compact=narrow()
     cam.position.set(s.x+(.86-.53*compact)*sin(PI*2*a),1.65+.36*cos(PI*2*a),s.z+2.74+.14*sin(a*PI)+compact*.15)
     cam.lookAt(s.x,1.06,s.z-.23)
     cam.fov=clamp(2*Math.atan((.99-.37*compact)/cam.aspect)*180/PI,61,104)
   }else{
     const dx=-sin(yaw),dz=cos(yaw),d=academy.cameraDistance(x,z,dx,dz,3.31)
     cam.position.set(x+d*dx,h+1.77+.43*min(1,d/2),z+d*dz)
     cam.lookAt(x-1.46*dx,h+1.24,z-1.46*dz);cam.fov=(portrait?78:62)+8*max(0,1-d)
   }
   cam.updateProjectionMatrix();cam.updateMatrixWorld()
   if(renderer?.getRenderTarget&&renderer.xr&&t-mirrored>.074){
     academy.renderMirrors(renderer,cam,x,z);mirrored=t
   }
 }
 function drawMap(g){
   g.fillStyle='#614263'
   g.fillRect(-1.44,-21.3,2.88,21.3);g.fillRect(-4.07,-51.67,8.83,30.42)
   g.fillStyle='#c3a46a';g.fillRect(1.51,-22.1,1.6,4)
   g.strokeStyle='#f6e3b5';g.lineWidth=.12
   for(let [z,end,start] of [[-29.1,-3,1.36],[-36.23,-1.45,1.45],[-43.96,1.62,3.07]]){
     g.beginPath();g.moveTo(-4.07,z);g.lineTo(end,z);g.moveTo(start,z);g.lineTo(4.76,z);g.stroke()
   }
   g.fillStyle='#34293d';g.fillRect(2.08,-42.62,2.5,3.37);g.fillRect(1.23,-28.91,3.45,4.94)
 }
 function dispose(){
   const geos=new Set(),mats=new Set(),tex=new Set()
   academy.model.traverse(o=>{
     if(o.isInstancedMesh)o.dispose()
     if(o.geometry)geos.add(o.geometry)
     if(o.material)mats.add(o.material)
   })
   for(let a of stars){geos.add(a.geometry);mats.add(a.material)}
   for(let s of students){
     s.obj.traverse(o=>o.skeleton?.dispose())
     if(s.label)mats.add(s.label.material)
   }
   for(let m of mats){if(m.map?.isCanvasTexture)tex.add(m.map);m.dispose()}
   for(let g of geos)g.dispose()
   for(let v of tex)v.dispose()
   for(let m of academy.mirrors)m.target.dispose()
 }
 return {spots,spawn,exit,height,path,resolve,camera,update,drawMap,dispose,npcs:[],
   cinematic:()=>!!film,zoneName:(x,z)=>'Danza Arte · '+academy.zone(x,z).name}
}
