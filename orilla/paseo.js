function makeUmbrella(THREE, scene){
  const T=THREE, PI=Math.PI, TAU=2*PI, {sin,cos,pow,exp,sqrt}=Math;
  const root=new T.Group(), pole=new T.Group(), sleeve=new T.Group(), top=new T.Group(), hub=new T.Group();
  root.name="Sombrilla azul"; scene.add(root); root.add(pole); pole.add(top,hub,sleeve);
  const shadow={};
  const step=(a,b,v)=>{const k=Math.min(1,Math.max(0,(v-a)/(b-a)));return k*k*(3-2*k)};
  function mesh(p,g,m){
    const obj=new T.Mesh(g,m); p.add(obj); return obj;
  }
  function geometry(coords,attr,idx,name='detail'){
    let g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(coords,3));
    g.setAttribute(name,new T.Float32BufferAttribute(attr,3));
    g.setIndex(idx); return g;
  }
  function quad(i,j,arr){arr.push(i,i+1,j,i+1,j+1,j)}
  // Tejido de poliéster. Una textura repetida con mipmaps evita parpadeos a distancia.
  let seed=78;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0) / 4294967296);
  let weave=new Uint8Array(256*256*4);
  for(let i=0;i<65536;i++){
    let x=i%256,y=i>>8,a=(x&3)==1,b=(y&3)==1,
      l=213+(rnd()-.5)*36-(a?18:0)-(b?20:0)+9*cos((x+y)*PI*.25);
    weave[i*4]=weave[i*4+1]=weave[i*4+2]=l; weave[i*4+3]=255;
  }
  let textile=new T.DataTexture(weave,256,256);
  textile.wrapS=textile.wrapT=T.RepeatWrapping;
  textile.generateMipmaps=true; textile.minFilter=T.LinearMipmapLinearFilter;
  textile.magFilter=T.LinearFilter; textile.anisotropy=4; textile.needsUpdate=true;
  const blue=new T.MeshPhongMaterial({color:0x2952bf,vertexColors:true,map:textile,shininess:12,specular:0x0d172d,side:T.DoubleSide});
  // Funda fruncida, con una costura longitudinal y arrugas bajo las cintas.
  {
    const xyz=[],cols=[],idx=[],uvs=[];
    let ns=132,nr=48;
    for(let j=0;j<=ns;j++){
      let f=j/ns,l=f*1.75, fold=exp(-pow((f-.13)*8,2)),
          radius=(.078+.016*f+.009*fold)*(.18+.82*step(0,.045,f))*(1-.67*step(.962,1,f));
      for(let i=0;i<=nr;i++){
        let a=TAU*i/nr,c=cos(a),s=sin(a);
        let crease=.052*sin(a*4+1.5*sin(7*f))+.035*cos(a*6+9*f)+.025*sin(a*9-4*f);
        let edge=pow(1-f,6)+pow(f,6);
        let wave=sin(52*f+3.7*c+7*f*c)+.6*cos(89*f+2.5*s)+.48*sin(163*f+5*s+3*c);
        let r=radius*(1+crease+(.013+.043*edge)*wave+.038*fold*sin(71*f+3*c));
        let x=r*c*.96+.006*sin(7*f),z=r*s*1.1+.005*cos(9*f);
        x=Math.max(-.087,x);
        xyz.push(x,l,z);
        let ao=(.87+.09*wave*(.3+edge)+crease*.68)*(1-.35*step(-.038,-.085,x));
        if(i==16||i==15||i==40||j==127||j==5)ao*=.7;
        cols.push(ao,ao,ao);
        if(i<nr&&j<ns){const q=j*(nr+1)+i;quad(q,q+nr+1,idx)}
        uvs.push(i/nr*6,l*10);
      }
    }
    const g=geometry(xyz,cols,idx,"color");
    g.setAttribute("uv",new T.Float32BufferAttribute(uvs,2)); g.computeVertexNormals(); mesh(sleeve,g,blue);
    const pts=[[-.037,1.480,-.077],[.028,1.466,-.092],[.083,1.426,-.045],[.09,1.389,.03],
      [.046,1.333,.091],[-.02,1.254,.124],[-.068,1.140,.166],[-.072,.910,.202],
      [-.07,.689,.184],[-.062,.55,.151],[-.05,.465,.101],[-.021,.419,.086],[.004,.387,.076]];
    const spline=new T.CatmullRomCurve3(pts.map(a=>new T.Vector3(...a)));
    const strap=[],sc=[],su=[],si=[];
    for(let j=0;j<=90;j++){
      const f=j/90,c=spline.getPointAt(f),dir=spline.getTangentAt(f);
      let out=new T.Vector3(c.x,c.y*0,c.z).normalize();
      out.lerp(new T.Vector3(-1,0,0),step(.28,.45,f)*(1-step(.77,.98,f)));
      let across=out.cross(dir).normalize();
      for(let i=0;i<=6;i++){
        let p=c.clone().addScaledVector(across,(i-3)*.0083);
        p.x=Math.max(-.073,p.x)+.002*sin(f*46+i*.33)+.0012*cos(f*85);
        strap.push(...p.toArray()); let a=(i==1||i==5)?.73:.97; sc.push(a,a,a);su.push(i/12,12*f);
        if(i<6&&j<90)quad(j*7+i,(j+1)*7+i,si);
      }
    }
    const st=geometry(strap,sc,si,"color");
    st.computeVertexNormals();st.setAttribute("uv",new T.Float32BufferAttribute(su,2));mesh(sleeve,st,blue);
    const cord=new T.MeshPhongMaterial({color:0x202634,shininess:4});
    const hook=new T.CatmullRomCurve3([[-.025,1.733,0],[-.055,1.781,.02],[-.085,1.79,.073],
        [-.086,1.746,.095],[-.064,1.734,.068],[-.033,1.744,.015]].map(x=>new T.Vector3(...x)));
    mesh(sleeve,new T.TubeGeometry(hook,25,.0032,6,false),cord);
    mesh(sleeve,new T.CylinderGeometry(.009,.009,.021,12),cord).position.set(-.043,1.75,.018);
  }
  // Tubos anodizados, presillas de plástico y remates en tres mallas.
  function fittings(group,items) {
    const xyz=[],col=[],indices=[],normals=[];
    for(let [height,h,rTop,rBottom,color,dx=0,dz=0] of items){
      let part=new T.CylinderGeometry(rTop,rBottom,h,24);
      const p=part.attributes.position,n=part.attributes.normal,base=xyz.length/3;
      const shade=new T.Color(color);
      for(let v=0;v<p.count;v++){
        xyz.push(p.getX(v)+dx,p.getY(v)+height,p.getZ(v)+dz);
        normals.push(n.getX(v),n.getY(v),n.getZ(v)); col.push(shade.r,shade.g,shade.b);
      }
      for(let v of part.index.array)indices.push(base+v);
      part.dispose();
    }
    const g=geometry(xyz,col,indices,"color");
    g.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
    const m=new T.MeshPhongMaterial({color:0xffffff,vertexColors:true,specular:0x777873,shininess:54});
    m.onBeforeCompile=s=>{
      s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
        float a = dot(normal, normalize(vViewPosition));
        float k = smoothstep(.63,.77,a) * (1.-smoothstep(.77,.93,a));
        outgoingLight *= 0.85 + .15*abs(a) + .22*k;
        outgoingLight += vec3(.055,.067,.089)*pow(1.-abs(a),3.);
        #include <opaque_fragment>`);
    };
    return mesh(group,g,m);
  }
  const aluminium=0xc2c3c2, ivory=0xeee9dc, navy=0x18386e, dark=0x45444a;
  const lower=fittings(pole,[[.482,1.034,.016,.017,aluminium],[.984,.071,.020,.019,ivory],[.95,.007,.021,.021,navy],
    [1.023,.011,.018,.021,navy],[.98,.019,.006,.006,dark,0,.016],[.975,.018,.009,.009,ivory,0,.022]]);
  fittings(top,[[-.707,1.39,.013,.014,aluminium],[-.034,.032,.042,.034,ivory],[-.056,.018,.031,.025,navy],
    [.007,.021,.044,.058,ivory],[.026,.018,.016,.023,ivory],[.040,.015,.008,.016,navy]]);
  fittings(hub,[[0,.038,.034,.033,ivory],[.017,.008,.039,.039,navy],[-.043,.053,.026,.023,ivory],
    [-.070,.015,.023,.027,navy],[-.044,.032,.006,.006,navy,0,.024]]);
  // Cada vértice lleva coordenadas de panel. El arco de las varillas también
  // determina la posición de los extremos de las ocho riostras del corredizo.
  const uniforms={clockTime:{value:0},fan:{value:0},cloth:{value:textile},slide:{value:1}};
  const mat=new T.ShaderMaterial({
    side:T.DoubleSide, uniforms,
    vertexShader:`
    uniform float clockTime, fan, slide;
    attribute vec3 detail;
    varying vec3 vNorm,vEye,vParam;
    varying vec2 vKind;
    const float sector=0.7853981634;
    vec3 ribPoint(float s,float k) {
      float a=k*sector,th=fan*(1.42-.224*s);
      float r=1.39*s*sin(th)+(.038+.013*s)*(1.-fan);
      return vec3(cos(a)*r,-1.39*s*cos(th),sin(a)*r);
    }
    vec3 canvasPoint(float u,float v,float k,float piece){
      bool hem=piece>.5;
      float s=hem?1.:max(.002,v);
      float a=sector*(k+u), w=sin(3.14159265*u), w2=4.*u*(1.-u);
      
      vec3 p0=ribPoint(s,k),p1=ribPoint(s,k+1.);
      vec3 p=mix(p0,p1,u);
      vec3 radial=vec3(cos(a),0.,sin(a));
      float t=clockTime*2.05+sin(clockTime*.69);
      float wind=sin(t+2.5*p.x+2.0*p.z);
      float ripple=sin(18.*u+7.*s+k*3.8)+.44*sin(41.*u+3.*s+2.*k+t*.4);
      float press=.012*wind+.005*sin(4.1*a+3.*t);
      p+=radial*(w2*fan*s*(.014+.013*s+press*.8)+w*(1.-fan)*(.045+.008*ripple));
      p.y+=.008+w*s*fan*(.029+.014*s+press+.003*ripple);
      p.y+=.009*fan*s*s*wind;
      if(hem){
        p.y-=v*(.072+.069*w2+.004*ripple);
        p+=radial*(v*fan*(.006*ripple+.023*wind-.014));
        p.x-=fan*v*v*(.014+.014*sin(t*1.4+p.z*3.));
      }
      return p;
    }
    void main(){
      float u=position.x,v=position.y,k=position.z,part=detail.x;
      vec3 norm,p;
      if(part<1.5){
        p=canvasPoint(u,v,k,part);
        vec3 du=canvasPoint(u+.002,v,k,part)-p;
        vec3 dv=canvasPoint(u,v+.002,k,part)-p;
        norm=normalize(cross(du,dv));
      }else{
        vec3 side=vec3(-sin(k*sector),0.,cos(k*sector));
        vec3 tang;
        float r;
        if(part<2.5){
          p=ribPoint(v,k);
          tang=ribPoint(v+.005,k)-p;
          p.y+=.009*fan*v*v*sin(clockTime*2.05+sin(clockTime*.69)+2.5*p.x+2.*p.z);
          r=v>.985?.008:.0049;
        }else{
          vec3 base=vec3(0.,-slide,0.);
          tang=ribPoint(.48,k)-base;
          p=base+tang*v;
          r=v>.96?.008:.0041;
        }
        norm=detail.y*side+detail.z*normalize(cross(tang,side));
        p+=norm*r;
      }
      vec4 world=modelMatrix*vec4(p,1.);
      vEye=cameraPosition-world.xyz;vNorm=normalize(mat3(modelMatrix)*norm);
      vParam=position; vKind=vec2(part,fan);
      gl_Position=projectionMatrix*viewMatrix*world;
    }`,
    fragmentShader:`
    uniform sampler2D cloth;
    varying vec3 vNorm,vEye,vParam;
    varying vec2 vKind;
    void main(){
      vec3 n=normalize(vNorm),eye=normalize(vEye),sun=normalize(vec3(.83,.77,-.38));
      if(dot(n,eye)<0.)n=-n;
      float direct=dot(n,sun),rim=pow(1.-abs(dot(n,eye)),3.);
      float u=vParam.x,v=vParam.y,k=vParam.z,part=vKind.x;
      float edge=min(u,1.-u), shine=clamp(dot(n,normalize(sun+eye)),0.,1.);
      vec3 col;
      if(part<1.5){
        bool flap=part>.5;
        float s=flap?1.:v;
        vec2 uv=vec2((u-.5)*s,flap?v*.129:v*1.348);
        float grain=texture2D(cloth,uv*9.4).r*1.235;
        grain*=.86+.172*texture2D(cloth,uv*3.0).r;
        float shade=1.+.046*sin(k*17.85)+.017*cos(k*32.6);
        vec3 cobalt=vec3(.018,.075,.468)*shade;
        float fw=max(.0006,fwidth(v)*.52);
        float seam=1.-smoothstep(.004,.014,edge*s);
        float bias=1.-smoothstep(.0007,.003,abs(.008-edge*s));
        float tape=flap?smoothstep(.855-fw,.855+fw,v):
          (1.-smoothstep(.002-fw,.003+fw,abs(v-.983)))*min(1.,.005/fw);
        float line=flap?abs(v-.786)*.125:abs(v-.966);
        float thread=(1.-smoothstep(.0002,.00145,line))*smoothstep(-.2,.3,sin(u*674.));
        float hilite=flap?1.-smoothstep(.003,.062,v):smoothstep(.991,1.,v);
        vec3 base=mix(cobalt,vec3(.925,.881,.746),tape);
        base*=1.-.37*seam+.21*bias-.28*hilite+.29*thread;
        float ao=mix(.38,.98,smoothstep(.0,.19,s))*mix(.78,1.,vKind.y);
        float guts=1.-smoothstep(.0,.042,edge*s);
        ao*=1.-.15*guts;
        if(flap)ao*=.79+.21*smoothstep(.0,.72,v);
        vec3 incoming=vec3(.266,.311,.385)+vec3(.93,.90,.80)*max(direct,0.);
        incoming+=vec3(.114,.132,.14)*max(0.,-direct);
        col=base*grain*incoming*ao;
        col+=vec3(.026,.037,.071)*pow(shine,12.)+.037*rim;
      }else{
        vec3 base=(v>.985||part>2.5&&v>.96)?vec3(.86,.81,.72):vec3(.39,.414,.465);
        col=base*(vec3(.32,.36,.45)+.31*max(0.,direct))+.26*pow(shine,25.)+.034*rim;
      }
      gl_FragColor=vec4(col,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
  });
  let xyz=[],detail=[],indices=[];
  for(let k=0;k<8;k++){
    for(let part=0;part<4;part++){
      const nu=part<2?32:7,nv=[18,4,26,8][part],base=xyz.length/3;
      for(let j=0;j<=nv;j++){
        for(let i=0;i<=nu;i++){
          let u=i/nu,v=j/nv;
          if(part==2&&j==nv-1)v=.993;
          if(part==3&&j==nv-1)v=.98;
          xyz.push(u,v,k);
          detail.push(part,cos(u*TAU),sin(u*TAU));
          let q=base+j*(nu+1)+i;
          if(i<nu&&j<nv)quad(q,q+nu+1,indices);
        }
      }
    }
  }
  const cover=mesh(top,geometry(xyz,detail,indices),mat);
  cover.frustumCulled=false;
  function update(t,p){
    const lift=step(.014,.395,p),plant=step(.405,.51,p),extract=step(.12,.39,p);
    const spread=step(.538,.935,p);
    const rebound=Math.max(0,p-.85);
    const fan=spread+.033*sin(rebound*49)*exp(-rebound*23)*step(.85,.88,p)*(1-step(.96,1,p));
    const height=1.665+.635*step(.246,.535,p);
    const slide=1.39*.48*cos(fan*1.31248)+sqrt(.72*.72-pow(1.39*.48*sin(fan*1.31248)+(.038+.013*.48)*(1-fan),2));
    let tilt=PI*.5*(1-lift)+.036*sin((p-.39)*38)*step(.36,.41,p)*(1-step(.42,.51,p));
    pole.position.set(.875*(1-step(.105,.4,p)),.0875+.245*step(.013,.255,p)-.3325*plant,0);
    pole.rotation.z=tilt;
    sleeve.visible=extract<.994;
    sleeve.scale.set(1-.72*extract*extract,Math.max(.001,1-extract),1-.72*extract*extract);
    sleeve.position.x=-.071*extract;
    lower.visible=top.visible=hub.visible=p>.085;
    top.position.y=height;
    hub.position.y=height-slide;
    top.rotation.z=spread*(.007*sin(2.1*t)+.003*cos(4.125*t));
    uniforms.clockTime.value=t; uniforms.fan.value=fan; uniforms.slide.value=slide;
    shadow.angle=PI/2-tilt;
    shadow.bag=1-step(.015,.178,p);
    shadow.baseX=pole.position.x;shadow.baseY=pole.position.y;
    shadow.tipX=shadow.baseX-height*sin(tilt);shadow.tipY=shadow.baseY+height*cos(tilt);
    shadow.height=shadow.tipY-(.25+.8*(1-spread))*cos(tilt);
    shadow.radius=.065*(1-spread)+1.39*sin(fan*1.196);
  }
  update(0,0);
  return {root,update,shadow};
}

// Beach gear. Static meshes are baked to world space in material batches.
function makeProps(THREE, scene, height) {
  const T=THREE, V=(...a)=>new T.Vector3(...a), pi=Math.PI, tau=2*pi, {cos,sin,abs,max,min,pow}=Math, D=T.DoubleSide;
  let seed=53291;
  const rnd=()=> (seed=(seed*16807)%2147483647)/2147483647;
  const batches={}, frame=new T.Matrix4(), up=V(0,1,0);
  function anchor(x,z,yaw=0,r=0.09) {
    let n=V(height(x-r,z)-height(x+r,z),2*r,height(x,z-r)-height(x,z+r)).normalize();
    frame.makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(up,n)).multiply(new T.Matrix4().makeRotationY(yaw)).setPosition(x,height(x,z),z);
  }
  function canvas(w,h) {let c=document.createElement("canvas"); c.width=w;c.height=h;return c.getContext("2d");}
  const shadow=canvas(1536,640), s=320, wx=-3.25,wz=-.6;
  function xy(p){let h=max(0,p.y-height(p.x,p.z));return [(p.x-h*1.078-wx)*s,(p.z+h*.4935-wz)*s];}
  function contact(x,z,w,d,alpha) {
    let pt=V(x,0,z).applyMatrix4(frame), ang=V(1,0,0).transformDirection(frame);
    shadow.save();shadow.translate((pt.x-wx)*s,(pt.z-wz)*s);
    shadow.rotate(Math.atan2(ang.z,ang.x));shadow.scale(w*s,d*s);
    let g=shadow.createRadialGradient(0,0,.24,0,0,1);g.addColorStop(0,'rgba(0,0,0,'+alpha+')');g.addColorStop(1,'rgba(0,0,0,0)');
    shadow.fillStyle=g;shadow.fillRect(-1,-1,2,2);shadow.restore();
  }
  // Merged silhouette, with ambient occlusion added separately under contact points.
  const cast=canvas(1536,640);
  function silhouette(P) {
    P.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const hull=[];
    for(let k=0;k<2;k++) {
      let start=hull.length;
      for(let p of P) {
        while(hull.length>start+1){
          let a=hull[hull.length-2],b=hull[hull.length-1];
          if((b[0]-a[0])*(p[1]-a[1])>(b[1]-a[1])*(p[0]-a[0]))break;
          hull.pop();
        }
        hull.push(p);
      }
      hull.pop();P.reverse();
    }
    cast.beginPath();for(let p of hull)cast.lineTo(...p);cast.closePath();cast.fill();
  }
  function add(g,c,kind="base",casts=true,uv=[1,1]) {
    const b=batches[kind]??={p:[],n:[],c:[],i:[],uv:[]},offset=b.p.length/3;
    let a=g.attributes,trans=frame,zero=V(),tmp=V(),col=new T.Color(),P=[];
    if(typeof c!=="function")col.set(c);
    if(!a.normal)g.computeVertexNormals();
    for(let j=0;j<a.position.count;j++) {
      zero.fromBufferAttribute(a.position,j);
      let u=a.uv?a.uv.getX(j):0,v=a.uv?a.uv.getY(j):0;
      if(typeof c==="function")col.set(c(zero,u,v,j));
      tmp.copy(zero).applyMatrix4(trans);
      b.p.push(tmp.x,tmp.y,tmp.z); b.c.push(col.r,col.g,col.b);
      if(casts)P.push(xy(tmp));
      tmp.fromBufferAttribute(a.normal,j).transformDirection(trans);
      b.n.push(tmp.x,tmp.y,tmp.z); b.uv.push(u*uv[0],v*uv[1]);
    }
    if(casts)silhouette(P);
    if(g.index) for(let n of g.index.array)b.i.push(n+offset);
    else for(let n=0;n<a.position.count;n++)b.i.push(n+offset);
    g.dispose();
  }
  function patch(n,m,f) {
    const p=[],uv=[],idx=[];
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++) {
      p.push(...f(i/n,j/m,i,j));uv.push(i/n,j/m);
      if(i*j>0){let k=j*(n+1)+i;idx.push(k-n-2,k-n-1,k,k-n-2,k,k-1);}
    }
    const g=new T.BufferGeometry();
    g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g;
  }
  function box(x,y,z,w,h,d,col,kind="base",r=0,ry=0,rx=0,casts=true) {
    const g=new T.BoxGeometry(w,h,d,r?4:1,r?4:1,r?4:1);
    if(r){
      let v=V(),q=V(),a=g.attributes.position,n=g.attributes.normal;
      for(let i=0;i<a.count;i++){
        v.fromBufferAttribute(a,i);
        for(let [k,l] of [["x",w],["y",h],["z",d]]){ q[k]=Math.sign(v[k])*(l/2-r); v[k]=Math.sign(v[k])*(abs(v[k])>.49*l?1:0); }
        v.normalize();n.setXYZ(i,v.x,v.y,v.z);q.addScaledVector(v,r);a.setXYZ(i,q.x,q.y,q.z);
      }
    }
    g.rotateX(rx).rotateY(ry).translate(x,y,z);add(g,col,kind,casts);
  }
  function tube(points,r,col,kind="base",segs=10,sides=7,casts=true) {
    let path=new T.CatmullRomCurve3(points.map(p=>V(...p)));
    add(new T.TubeGeometry(path,segs,r,sides,false),col,kind,false);
    if(casts){cast.lineWidth=r*s*2;cast.lineJoin='round';cast.lineCap='round';cast.beginPath();for(let p of path.getPoints(segs))cast.lineTo(...xy(p.applyMatrix4(frame)));cast.stroke();}
  }
  function rod(A,B,r,col,kind="base",sides=12,casts=true){
    let dir=V(...B).sub(V(...A)),g=new T.CylinderGeometry(r,r,dir.length(),sides);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(up,dir.normalize())).translate(...V(...A).lerp(V(...B),.5).toArray());
    add(g,col,kind,casts);
  }
  function lathe(x,z,path,c,kind="base",N=28,casts=true){
    add(new T.LatheGeometry(path.map(([a,b])=>new T.Vector2(a,b)),N).translate(x,0,z),c,kind,casts);
  }
  const silver=0xd5d4d1,steel=0x9a9993,ink=0x1c2023,black=0x13171b,navy=0x23374a;
  function thermos(x,z,red){
    anchor(x,z,red?.38:-.15);
    let casing=red?0x8c3041:0x1f2225,top=red?.278:.227;
    contact(0,0,.09,.09,.43);
    lathe(0,0,[[0,-.008],[.044,-.008],[.046,.004],[.046,.012],[.045,.015],[.045,.018],[.046,.020],[.046,top-.013],[.0455,top-.008],[.042,top],[.038,top+.003],[.038,top+.01],[0,top+.01]],casing);
    lathe(0,0,[[.045,.009],[.0463,.01],[.0462,.016],[.045,.017]],red?steel:0x666669,"metal");
    lathe(0,0,[[.0379,top+.003],[.039,top+.004],[.038,top+.009],[.036,top+.011],[.036,top+.026],[.035,top+.027],[.036,top+.028],[.036,top+.033],[.035,top+.034],[.036,top+.035],[.036,top+.044]],silver,"metal");
    let lid=red?0x1c2130:0xded6c5;
    lathe(0,0,[[.035,top+.042],[.038,top+.043],[.039,top+.045],[.039,top+.064],[.038,top+.066],[.035,top+.067],[.034,top+.066],[.033,top+.065],[.030,top+.065],[.023,top+.066],[.01,top+.067],[0,top+.067]],lid);
    for(let j=0;j<30;j++) {
      let a=j*tau/30;
      rod([.039*sin(a),top+.048,.039*cos(a)],[.039*sin(a),top+.062,.039*cos(a)],.00062,lid,"base",4,false);
    }
    if(red) {
      for(let y of [.086,.223])box(.047,y,0,.018,.023,.031,steel,"metal",.003);
      tube([[.049,.222,0],[.076,.219,0],[.083,.207,0],[.083,.104,0],[.078,.091,0],[.048,.086,0]],.008,steel,"metal",16);
      box(.083,.155,0,.022,.111,.027,ink,"base",.006);
    }
  }
  thermos(1.02,.29,false);thermos(-1.23,.45,true);
  anchor(-1.14,.62,-.32);contact(0,0,.076,.077,.45);
  lathe(0,0,[[.006,-.003],[.032,-.003],[.035,.002],[.037,.011],[.042,.017],[.047,.03],[.049,.048],[.048,.063],[.041,.092],[.04,.104],[0,.104]],ink);
  lathe(0,0,[[.04,.099],[.042,.100],[.043,.108],[.042,.111],[.0365,.111],[.035,.108],[.035,.101]],silver,"metal");
  lathe(0,0,[[.035,.104],[.028,.106],[.014,.107],[0,.107]],0x73702d,"base",20,false);
  for(let i=0;i<260;i++){
    let a=rnd()*tau,rad=Math.sqrt(rnd())*.034,x=sin(a)*rad,z=cos(a)*rad;
    let g=new T.TetrahedronGeometry(.0012+.001*rnd()).scale(1.45,.55,.8).rotateY(a*7).translate(x,.106+.002*rnd()-.032*rad,z);
    add(g,[0x93843c,0x656225,0x5c5526,0xb5a65b,0x737126][Math.floor(rnd()*5)],"base",false);
  }
  tube([[.017,.105,0],[.033,.16,.002],[.044,.187,.007],[.073,.221,.014]],.0034,silver,"metal",14,10);
  rod([.049,.193,.008],[.053,.198,.009],.0048,0xb69064,"metal");
  rod([.064,.211,.012],[.075,.223,.014],.0043,silver,"metal");
  rod([.0749,.223,.014],[.0754,.2236,.014],.0026,black);
  // Molded rubber soles, wear patches on the footbeds, bent straps and sand grains.
  for(let side of [-1,1]) {
    anchor(side===1?-.35:-.76,side===1?.65:.70,side===1?-.062:1.74,.14);
    contact(0,0,.095,.198,.39);

    const outline=new T.CatmullRomCurve3([[0,.142],[.023,.136],[.037,.120],[.042,.096],[.04,.049],[.040,.015],[.047,-.025],[.055,-.064],[.053,-.094],[.041,-.122],[.019,-.137],[-.014,-.141],[-.037,-.133],[-.048,-.107],[-.052,-.069],[-.050,-.031],[-.043,.012],[-.041,.065],[-.041,.100],[-.032,.128],[-.014,.139]].map(([x,z])=>V(x*side,0,z)),true);
    const sole=(a,r)=>{let p=outline.getPoint(((a/tau)%1+1)%1);return [p.x*r,p.z*r];};
    let edge=[[.976,-.005],[1,-.002],[1,.014],[.988,.017],[.970,.018],[.960,.019]];
    add(patch(42,edge.length-1,(u,v,i,j)=>{let [x,z]=sole(tau*u,edge[j][0]);return [x,edge[j][1],z];}),
      (p,u,v)=>v>.74?0x8c7c5f:(v<.28?0x64513d:0x998567));
    const leather=new T.Color();
    const foot=patch(42,12,(u,v)=>{let [x,z]=sole(tau*u,v*.967);return [x,.0185-.0018*(1-v*v),z];});
    for(let j=0;j<foot.attributes.position.count;j++) {
      let a=foot.attributes.position;
      foot.attributes.uv.setXY(j,45*a.getX(j),45*a.getZ(j));
    }
    add(foot,(p,u,v)=>{
      let f=pow(p.x/.05,2)+pow(p.z/.14,2);
      let occluded=(side!==1?0:.43*Math.exp(-pow(p.x/.037,4)-pow(p.z/.061,4))+.41*Math.exp(-pow((p.z-.088)/.018,2)));
      return leather.setHex(0x8a7c60).multiplyScalar(max(.3,.80+.18*f+.07*rnd()-occluded));},"rubber",false);
    for(let dir of [-1,1]){
      const strap=t=>[side*.002+dir*(.030*t+.007*sin(t*pi)),.011+.045*sin((.17+.83*t)*pi)+.018*(1-t),-.082+t*.134];
      const band=(t,s)=>{
        let [x,y,z]=strap(t),a=pi*(.27+.51*t);
        return [x+dir*s*.0085*cos(a),y+s*.0085*sin(a),z-s*.005];
      };
      add(patch(14,2,(t,v)=>band(t,v*2-1)),(p,u,v)=>v<.15||v>.85?0x534b39:0x756a52);
      for(let k of [-1,1])tube(Array.from({length:9},(_,i)=>band(i/8,k)),.0019,0x574e3b,"base",14,5,false);
    }
    rod([.002*side,.015,-.082],[.002*side,.056,-.082],.0045,0x4a4336);
    for(let i=0;i<60;i++){
      let a=rnd()*.64+(side>0?3.80:4.86);
      let [x,z]=sole(a,.76+rnd()*.19);
      add(new T.TetrahedronGeometry(.0004+.002*rnd()).rotateX(rnd()*tau).rotateY(a*13).translate(x,.018+rnd()*.001,z),rnd()<.6?0xd8c299:0xbea47d,"base",false);
    }
    if(side>0) {
      box(0,.034,-.006,.052,.032,.083,0x242425,"base",.0019);
      box(0,.0502,-.018,.049,.00075,.041,0x433e3c);
      box(0,.0495,.012,.049,.0029,.008,0x716450);
      box(0,.045,.036,.045,.0016,.0008,0xbca785);
      box(.002,.027,.088,.079,.018,.021,0x0eb55c,"glass",.0041);
      box(.005,.0268,.088,.067,.011,.014,0x0d8c43,"base",.003);
      box(-.043,.028,.088,.015,.018,.019,silver,"metal",.002);
      box(-.035,.033,.088,.009,.012,.016,0x0a6633,"base",.0012);
      rod([-.044,.037,.085],[-.044,.037,.092],.004,steel,"metal");
    }
  }
  // Folding beach chair with continuous bent aluminum tubing and a woven sling.
  anchor(-1.73,.43,-.21,.29);
  for(let sign of [-1,1]) {
    let x=.267*sign;
    tube([[x,.004,.243],[x,.010,.243],[x,.13,.11],[x,.326,-.10],[x,.420,-.184]],.012,silver,"metal");
    tube([[x,.005,-.224],[x,.012,-.222],[x,.164,-.065],[x,.335,.10],[x,.418,.184]],.0115,silver,"metal");
    rod([x,.005,-.224],[x,.005,.243],.0085,steel,"metal");
    for(let z of [-.225,.243]){
      contact(x,z,.06,.065,.4);
      box(x,.006,z,.033,.023,.046,ink,"base",.005);
    }
    let bx=x-sign*.02;
    tube([[bx,.196,.125],[bx,.22,.155],[bx,.36,.214],[bx,.688,.36],[bx,.736,.377],[bx-sign*.024,.755,.386],[bx-sign*.052,.755,.386]],.012,silver,"metal",20,10);
    rod([bx,.222,-.223],[bx,.198,.15],.011,silver,"metal");
    for(let y of [.224,.411]){
      let z=y>.3?.177:.001;
      box(x,y,z,.032,.049,.038,navy,"base",.004);
      rod([x-sign*.022,y,z],[x+sign*.023,y,z],.008,steel,"metal");
    }
    box(x,.420,.007,.057,.028,.475,0xae8054,"base",.0098);
    box(x,.401,-.178,.04,.019,.057,navy,"base",.005);
    for(let z of [.175,-.178])rod([x,.432,z],[x,.4355,z],.0046,steel,"metal");
  }
  rod([-.204,.755,.386],[.204,.755,.386],.012,silver,"metal");
  rod([-.253,.216,-.22],[.253,.216,-.22],.012,silver,"metal");
  rod([-.253,.2,.147],[.253,.2,.147],.009,steel,"metal");
  contact(0,0,.49,.41,.18);
  let sling=(x,t)=>{
    let y,z,a=1-x*x;
    if(t<.43) {
      let u=t/.43;
      z=-.226+u*.371;
      y=.229-.027*u-.025*a*sin(pi*u)-.011*a*u;
    } else {
      let u=(t-.43)/.57;
      z=.145+.24*u+.021*a*sin(u*pi);
      y=.202+.550*u-.011*a*(1-u);
    }
    let fold=sin(20*x+5*t)*.002*sin(pi*t)+sin(7*x+19*t)*.003*a;
    return [x*.237,y+fold,z+fold];
  };
  let fabricColor=new T.Color();
  add(patch(22,25,(u,v)=>sling(2*u-1,v)),(p,u,v)=>fabricColor.setHex(0xffffff).multiplyScalar(.98-.20*Math.exp(-pow(8*(v-.43),2))),"cloth",true,[6,4]);
  for(let sign of [-1,1])tube(Array.from({length:18},(_,j)=>sling(sign,j/17)),.0046,navy,"base",22,6,false);
  for(let t of [.004,.994])tube(Array.from({length:9},(_,j)=>sling(j/4-1,t)),.0045,0xe1d8bd,"base",12,6,false);
  // A small wrinkled canvas tote, open at the top with two cotton handles.
  anchor(-2.22,.21,.15,.19);
  contact(0,0,.29,.155,.38);
  function clothEdge(a,t){
    let r=1-.09*t+.034*sin(a*8+2*t)+.024*sin(13*a-1.7*t)+.012*sin(t*7+a*4);
    let x=Math.sign(cos(a))*pow(abs(cos(a)),.60)*.181*r,z=Math.sign(sin(a))*pow(abs(sin(a)),.64)*.092*r;
    return [x,.209*t-.004+t*t*(.038*cos(2*a)+.009*sin(5*a)),z+.009*sin(t*3+a)];
  }
  let dark=new T.Color(0x806242),light=new T.Color(0xc5a071);
  add(patch(48,8,(u,v)=>clothEdge(u*tau,v)),(p,u,v)=>fabricColor.copy(dark).lerp(light,min(1,v*1.9)).multiplyScalar(.94+rnd()*.08),"base");
  add(patch(36,3,(u,v)=>{let [x,y,z]=clothEdge(tau*u,.70);return [x*v*.82,y*v,z*v*.82];}),0x614b35,"base",false);
  tube(Array.from({length:53},(_,j)=>clothEdge(tau*j/52,1)),.0044,0x9d764f,"base",55,6,false);
  for(let sign of [-1,1]){
    tube([[-.081,.158,.09*sign],[-.081,.24,.083*sign],[-.054,.31,.061*sign],[.008,.329,.053*sign],[.065,.308,.061*sign],[.089,.242,.085*sign],[.086,.151,.093*sign]],.007,0xd2b282,"base",26);
    for(let i of [-1,1]) {
      box(.084*i,.135,.092*sign,.026,.075,.006,0x77502f,"base",.002);
      rod([.084*i,.142,.092*sign],[.084*i,.142,.097*sign],.004,0xb49158,"metal");
    }
  }
  // Textures are generated locally so that the file works with no network.
  function textile(rubber) {
    let c=canvas(256,256);
    if(rubber){
      c.fillStyle="#eaeaea";c.fillRect(0,0,256,256);
      for(let j=0;j<8;j++)for(let i=0;i<8;i++){
        let x=i*32+16,y=j*32+16;c.fillStyle="#bbbbbb";c.beginPath();c.arc(x,y,11,0,tau);c.fill();
        c.fillStyle="#ffffff";c.beginPath();c.arc(x+2,y-3,11,0,tau);c.fill();
      }
    }else{
      c.fillStyle="#f5ebd4";c.fillRect(0,0,256,256);
      c.fillStyle="#31516d";c.fillRect(0,0,116,256);c.fillRect(126,0,7,256);c.fillRect(241,0,7,256);
      for(let i=0;i<256;i+=3) {
        c.fillStyle="rgba(0,0,0,.13)";c.fillRect(i,0,1,256);
        c.fillStyle="rgba(255,255,255,.11)";c.fillRect(0,i,256,1);
      }
    }
    const t=new T.CanvasTexture(c.canvas); t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;
  }
  const material={
    base:new T.MeshPhongMaterial({vertexColors:true,side:D,specular:0x161513,shininess:15}),
    cloth:new T.MeshLambertMaterial({vertexColors:true,side:D,map:textile(false)}),
    rubber:new T.MeshLambertMaterial({vertexColors:true,side:D,map:textile(true)}),
    glass:new T.MeshPhongMaterial({vertexColors:true,transparent:true,opacity:.69,depthWrite:false,shininess:60,specular:0x939b9c}),
    metal:new T.ShaderMaterial({vertexColors:true,side:D,
      vertexShader:`varying vec3 col,N,P;
      void main(){col=color;N=mat3(modelMatrix)*normal;vec4 p=modelMatrix*vec4(position,1.);P=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
      fragmentShader:`varying vec3 col,N,P;
      void main(){
        vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.),v=normalize(cameraPosition-P),r=reflect(-v,n);
        vec3 sun=normalize(vec3(.83,.77,-.38));
        float h=r.y+.033*sin(r.x*14.)+.014*sin(21.*r.z);
        vec3 ground=mix(vec3(.085,.070,.058),vec3(.75,.61,.46),smoothstep(.02,.8,-h));
        vec3 sky=mix(vec3(1.33,1.46,1.58),vec3(.26,.44,.69),smoothstep(.04,.60,h));
        vec3 refl=mix(ground,sky,smoothstep(-.05,.14,h));
        float shine=pow(max(dot(r,sun),0.),80.)*3.5;
        vec3 outc=col*(refl*.89+.12+.23*max(0.,dot(n,sun)))+shine;
        gl_FragColor=vec4(outc,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`})
  };
  let group=new T.Group();group.name="Equipo de playa";
  for(let [kind,b] of Object.entries(batches)){
    const g=new T.BufferGeometry();
    for(let [attr,array,k] of [["position",b.p,3],["normal",b.n,3],["color",b.c,3],["uv",b.uv,2]])g.setAttribute(attr,new T.Float32BufferAttribute(array,k));
    g.setIndex(b.i);let mesh=new T.Mesh(g,material[kind]);mesh.name="Equipo · "+kind;group.add(mesh);
  }
  shadow.globalAlpha=.36;shadow.filter="blur(1.75px)";shadow.drawImage(cast.canvas,0,0);
  const t=new T.CanvasTexture(shadow.canvas); t.anisotropy=4;
  const g=patch(66,29,(u,v)=>{let x=wx+u*4.8,z=wz+(1-v)*2;return [x,height(x,z)+.007,z];});
  const drop=new T.Mesh(g,new T.MeshBasicMaterial({map:t,color:0x1e1920,transparent:true,depthWrite:false,side:T.FrontSide,polygonOffset:true,polygonOffsetUnits:-1,polygonOffsetFactor:-1}));
  drop.name="Sombras del equipo";drop.renderOrder=1;group.add(drop);scene.add(group);
  return group;
}

function makeWalkers(THREE,scene,height){
  const pi=Math.PI,TAU=pi*2, sin=Math.sin,cos=Math.cos, clamp=(v,a,b)=>Math.max(a,Math.min(v,b)),
    sat=v=>clamp(v,0,1),mix=(a,b,t)=>a+(b-a)*t, ease=t=>(t=sat(t),t*t*(3-2*t)), cycle=t=>t-Math.floor(t);
  const mat=new THREE.MeshLambertMaterial({vertexColors:true});
  const profiles=[
    // position, pace, height, anatomy and clothes
    [-.33,-15.88, .82,.969,1, 0xbd8068,0x362421,0x76263a,0x282738,1,.08],
    [ .32,-16.52, .82,1.03,0, 0xbf8160,0x2b221f,0,0x182841,0,.34],
    [6.14,-14.85,-.74,.964,1, 0xad6e53,0x2d2523,0xece8de,0x90a3b6,2,.48],
    [-14.46,-16.44,.82,1.04,0, 0xb37a5c,0x46372d,0,0x4a2734,0,.66],
    [-15.04,-15.69,.82,.954,1,0xce9068,0x744d33,0xb86258,0x303346,1,.18],
    [-13.27,-16.08,.82,.833,0,0xd09071,0x523b2a,0x81b1c6,0x196885,0,.33],
    [24.66,-16.31, .83,.972,1, 0xc78769,0x644132,0x698374,0xeae2ce,2,.17],
    [23.88,-15.57, .83,1.03,0, 0xb2795d,0x382622,0xdac7a2,0x553e36,0,.62]
  ];
  // Each walker's skin, garments and hair share one skeleton and draw call.
  function body(id){
    const [x,z,speed,scale,f,skin,hair,shirt,shorts,style,start]=profiles[id];
    let pos=[],rgb=[],idx=[],indices=[],weights=[],bones=[];
    function bone(parent,x,y,z){
      let b=new THREE.Bone(); b.position.set(x,y,z);
      if(parent!=null){let p=bones[parent];b.position.sub(p.userData.origin); p.add(b)}
      b.userData.origin=new THREE.Vector3(x,y,z);
      bones.push(b); return bones.length-1;
    }
    const root=bone(null,0,.932,0), spine=bone(root,0,1.055,0), head=bone(spine,.019,1.535,0);
    const blend=(a,b,start,end)=>y=>[a,b,ease((y-start)/(end-start))];
    function sweep(rows,col,bind,n=12,crinkle=0,occlusion=1){
      const c=new THREE.Color(col),start=pos.length/3;
      let dark;
      for(let i=0;i<rows.length;i++){
        let [y,cx,rx,rz,cz=0,shade=1]=rows[i],
          [a,b,t]=typeof bind==='function'?bind(y):[bind,bind,0];
        for(let j=0;j<n;j++){
          const u=j*TAU/n,dx=cos(u),dz=sin(u),
            fold=crinkle*(.63*sin(7*u+y*8)+.26*cos(u*13-y*24)+.28*sin(u*4+y*40)),
            s=1+fold;
          dark=shade*occlusion*(1+fold*2+.012*sin(y*1830+u*16));
          pos.push(cx+s*rx*dx,y+fold*.04,cz+s*rz*dz);
          rgb.push(c.r*dark,c.g*dark,c.b*dark);
          indices.push(a,b,0,0);weights.push(1-t,t,0,0);
          if(i){
            let l=start+(i-1)*n+j,r=start+(i-1)*n+(j+1)%n;
            idx.push(l,l+n,r,r,l+n,r+n)
          }
        }
      }
      const end=start+(rows.length-1)*n;
      for(let i=1;i<n-1;i++)idx.push(start,start+i,start+i+1,end,end+i+1,end+i)
    }
    const oval=(x,y,z,rx,ry,rz,col,b,n=8,occlusion=1)=>{
      let rows=[];
      for(let i=-3;i<=3;i++){
        let angle=i*.508,w=cos(angle);
        rows.push([y+ry*sin(angle),x,rx*w,rz*w,z,.93+.07*sin(angle)])
      }
      sweep(rows,col,b,n,0,occlusion);
    };
    const side=.193-f*.027;
    const trunk=blend(root,spine,.99,1.29), neck=blend(spine,head,1.49,1.57);
    // chest, shoulders, neckline and waist
    let shirtW=shirt?.013:0;
    const bod=shirt||skin;
    sweep([
      [.965,-.004,shirt?.123:.1,shirt?.166:.142,0,.78],
      [.99,-.002,shirt?.139:.11,shirt?.181:.148,0,.86],
      [1.023,.002,.118+shirtW,.158+shirtW,0,.97],
      [1.062,.001,.115+shirtW,.153+shirtW-f*.008],
      [1.124,.001,.112+shirtW,.147+shirtW-f*.018],
      [1.195,.002,.109+shirtW,.152+shirtW-f*.018],
      [1.247,.007,.115+shirtW,.164+shirtW-f*.018],
      [1.303,.009+f*.01,.123+shirtW+f*.007,.182+shirtW-f*.022,0,.87],
      [1.345,.008+f*.009,.126+shirtW+f*.004,.19+shirtW-f*.022],
      [1.388,.005,.115+shirtW,.203+shirtW-f*.021],
      [1.424,.001,.102+shirtW,.214+shirtW-f*.026],
      [1.449,-.006,.086+shirtW,.208+shirtW-f*.026],
      [1.472,-.009,.077+shirtW,.157+shirtW-f*.016],
      [1.49,-.008,.072,.097,0,.93],
      [1.504,-.004,.06,.062,0,.86]
    ],bod,trunk,18,shirt?.035:.005);
    if(shirt){
      sweep([[.957,-.006,.143,.185,0,.85],[.969,-.003,.145,.189,0,.9],[.981,-.003,.143,.188]],shirt,root,18,.032);
      sweep([[1.477,.001,.084,.107],[1.493,.002,.078,.089],[1.501,.005,.07,.074]],shirt,spine,16,.013,.72);
    }else{
      oval(.12,1.316,.084,.005,.009,.011,skin,spine,7,.56);
      oval(.12,1.316,-.084,.005,.009,.011,skin,spine,7,.56);
      oval(.116,1.085,0,.003,.009,.006,skin,spine,7,.44)
    }
    sweep([[1.451,.0,.07,.065],[1.495,.005,.067,.062,0,.78],[1.527,.017,.058,.054,0,.78],[1.575,.033,.059,.057,0,.81],[1.618,.039,.067,.06]],skin,neck,12);
    sweep([[.837,-.013,.085,.115,0,.57],[.863,-.015,.12,.157,0,.76],[.904,-.017,.137,.179],[.956,-.012,.137,.175],[.992,-.005,.125,.168],[1.021,-.004,.12,.163,0,.82]],shorts,root,16,.037);
    if(!shirt){
      sweep([[.983,-.004,.136,.18],[1.014,.001,.132,.175],[1.026,.001,.128,.17]],shorts,root,16,.025,.68);
      for(let sign of [-1,1])sweep([[.949,.136,.002,.002,sign*.018],[.995,.136,.003,.003,sign*.006],[1.006,.134,.003,.003,0]],0xc5c5ba,root,5)
    }
    // Profile of the jaw, forehead, cheeks and occiput
    sweep([
      [1.525,.09,.023,.029,0,.68],[1.535,.078,.044,.048,0,.78],[1.555,.064,.058,.065,0,.86],
      [1.579,.05,.076,.071],[1.605,.04,.087,.078],[1.626,.031,.097,.08],
      [1.644,.03,.092,.078,0,.84],[1.66,.029,.098,.078,0,.95],[1.693,.026,.095,.077,0,.94],
      [1.72,.021,.085,.07],[1.747,.021,.062,.056],[1.754,.019,.024,.024]
    ],skin,head,16);
    sweep([[1.595,.128,.006,.011,0,.8],[1.602,.131,.014,.016],[1.61,.134,.014,.013],[1.624,.128,.01,.01],[1.653,.117,.009,.009]],skin,head,9);
    oval(.125,1.573,0,.004,.004,.022,skin,head,9,.52);
    for(let sign of [-1,1]){
      oval(.019,1.61,.077*sign,.015,.027,.012,skin,head,8,.94);
      oval(.019,1.613,.086*sign,.008,.014,.003,skin,head,7,.6);
      oval(.114,1.643,.032*sign,.006,.004,.014,0x452e29,head,7,.84);
      oval(.114,1.654,.033*sign,.006,.004,.018,hair,head,7,.9);
      if(id===0||id===3||id===7){
        oval(.126,1.638,.036*sign,.008,.023,.032,0x2b2422,head,9);
        oval(.068,1.641,.074*sign,.062,.004,.004,0x241d1b,head,6)
      }
    }
    if(id===0||id===3||id===7)oval(.132,1.642,0,.003,.003,.018,0x211b18,head,6);
    sweep([[1.574,-.031,.017,.046],[1.602,-.021,.041,.068],[1.628,-.016,.053,.082],[1.649,.001,.086,.088],[1.678,.014,.101,.087],[1.698,.021,.109,.089],[1.724,.016,.103,.085],[1.748,.011,.089,.074],[1.763,.007,.065,.057],[1.77,.004,.032,.028]],hair,head,18,.052);
    for(let sign of [-1,1])oval(.038,1.646,.078*sign,.014,.029,.006,hair,head,7);
    if(style===1){
      sweep([[1.333,-.12,.016,.037,0,.74],[1.373,-.117,.038,.078],[1.435,-.121,.051,.094],[1.492,-.084,.059,.087],[1.554,-.063,.055,.086],[1.607,-.044,.055,.084],[1.676,-.021,.061,.078]],hair,head,16,.096);
      for(let sign of [-1,1])sweep([[1.418,-.029,.014,.015,sign*.089],[1.482,-.029,.033,.03,sign*.077],[1.567,-.004,.028,.03,sign*.068],[1.653,.004,.04,.029,sign*.057]],hair,head,9,.09)
    }else if(style===2){
      oval(-.046,1.751,0,.052,.046,.052,hair,head,12,.86);
      oval(-.057,1.798,0,.046,.047,.044,hair,head,12);
    }else oval(.072,1.726,.017,.064,.035,.061,hair,head,12);
    let limbs=[];
    for(let sign of [-1,1]){
      const mid=sign*(.089+f*.004), armZ=sign*side;
      const thigh=bone(root,0,.932,mid),knee=bone(thigh,0,.495,mid),foot=bone(knee,0,.075,mid);
      const arm=bone(spine,0,1.416,armZ),elbow=bone(arm,0,1.112,armZ),palm=bone(elbow,0,.852,armZ);
      limbs.push({thigh,knee,foot,arm,elbow,palm,sign});
      const legBind=y=>y<.15?[foot,knee,ease((y-.06)/.09)]:y<.75?[knee,thigh,ease((y-.44)/.108)]:[thigh,root,ease((y-.818)/.139)];
      sweep([[.047,-.008,.033,.027,mid,.7],[.08,-.004,.036,.029,mid],[.109,-.004,.035,.029,mid],[.149,-.004,.034,.03,mid],[.213,-.008,.043,.036,mid],[.291,-.016,.056,.047,mid],[.347,-.014,.063,.053,mid],[.384,-.007,.061,.051,mid],[.423,.002,.052,.047,mid],[.459,.008,.051,.045,mid],[.486,.01,.057,.049,mid],[.51,.009,.056,.05,mid],[.544,.006,.06,.052,mid],[.592,.003,.069,.058,mid],[.664,.004,.082,.07,mid],[.74,.001,.094,.079,mid],[.798,-.003,.095,.082,mid,.85],[.867,-.012,.099,.081,mid,.73],[.923,-.009,.093,.079,mid,.71]],skin,legBind,12);
      const hem=f?.79:.591;
      sweep([[hem,-.002,f?.12:.103,f?.1:.093,mid,.85],[hem+.013,.001,f?.118:.106,f?.101:.096,mid],[mix(hem,.89,.5),0,.116,.099,mid],[.871,-.006,.128,.094,mid],[.924,-.008,.121,.089,mid],[.972,-.009,.115,.084,mid,.93]],shorts,legBind,14,.044);
      if(id===1||id===2||id===5||id===7){
        sweep([[hem+.017,.001,f?.126:.111,.105,mid],[hem+.024,.001,f?.126:.112,.106,mid]],id===1?0x39506a:0xe6ddd2,legBind,14,.037);
      }
      sweep([[.004,.032,.091,.039,mid,.58],[.013,.038,.099,.044,mid,.8],[.03,.038,.101,.043,mid],[.049,.02,.082,.038,mid],[.068,.007,.057,.032,mid],[.089,.0,.036,.028,mid]],skin,foot,11);
      oval(.124,.019,mid,.048,.02,.046,skin,foot,8);
      oval(.151,.018,mid-sign*.029,.028,.017,.017,skin,foot,7);
      let aY=sign*(side+.012),eY=sign*(side+.022),pY=sign*(side+.019);
      const armBind=y=>y<.943?[palm,elbow,ease((y-.825)/.073)]:y<1.286?[elbow,arm,ease((y-1.062)/.102)]:[arm,spine,ease((y-1.373)/.122)];
      sweep([[.843,0,.026,.016,pY],[.89,0,.027,.021,pY],[.965,.005,.036,.03,eY],[1.038,.006,.047-f*.005,.039-f*.004,eY],[1.078,0,.045,.038,eY],[1.114,-.006,.039,.036,eY],[1.155,-.002,.044,.039,eY],[1.22,.001,.055-f*.006,.048-f*.005,eY],[1.28,.0,.054-f*.004,.046-f*.004,eY],[1.347,0,.061,.058-f*.005,aY],[1.397,0,.071,.067-f*.005,armZ],[1.428,-.005,.063,.061-f*.005,armZ],[1.454,-.007,.045,.049,armZ-sign*.012],[1.466,-.008,.026,.028,armZ-sign*.022]],skin,armBind,11);
      if(shirt){
        const last=id===0?1.173:1.246;
        sweep([[last,.001,.074,.067,eY,.88],[last+.017,.002,.074,.068,eY],[1.323,.005,.078,.068,aY],[1.39,.001,.081,.076,armZ],[1.437,0,.076,.068,armZ-sign*.005],[1.465,-.005,.054,.051,armZ-sign*.014],[1.477,-.006,.034,.032,armZ-sign*.03]],shirt,armBind,12,.044);
      }
      sweep([[.69,.001,.019,.01,pY-sign*.013],[.713,.004,.031,.014,pY-sign*.008],[.75,.003,.038,.016,pY],[.79,.002,.041,.018,pY],[.833,.001,.031,.019,pY],[.862,0,.026,.017,pY]],skin,palm,9);
      oval(.035,.778,pY-sign*.013,.014,.039,.014,skin,palm,7);
    }
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    geometry.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
    geometry.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(indices,4));
    geometry.setAttribute('skinWeight',new THREE.Float32BufferAttribute(weights,4));
    geometry.setIndex(idx);geometry.computeVertexNormals();
    geometry.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,.88,0),1.25);
    const mesh=new THREE.SkinnedMesh(geometry,mat);
    mesh.add(bones[root]);mesh.bind(new THREE.Skeleton(bones));mesh.boundingSphere=geometry.boundingSphere;
    const actor=new THREE.Group();actor.add(mesh);actor.scale.setScalar(scale);scene.add(actor);
    const shadow=shade(scale);scene.add(shadow);
    const stride=(f?1.13:1.21)-.035*(id%3), pace=Math.abs(speed)/stride/scale;
    return {id,x,z,speed,scale,f,start,actor,bones,spine,head,limbs,shadow,stride,pace,shift:0,skip:-1};
  }
  function gait(q,h,len){
    const u=sat((q-.57)/.43), a=.14*(1-ease(q/.11))-.502*ease((q-.437)/.19)+.642*ease((q-.67)/.31);
    const x=len*(.24-q+ease(u)), y=.075+.155*Math.max(0,-sin(a))+.045*Math.max(0,sin(a))+.064*sin(pi*u)**2;
    const L=.437,K=.42,dy=h-y,d=clamp(Math.hypot(x,dy),.08,L+K-.0001);
    const thigh=Math.atan2(x,dy)+Math.acos(clamp((L*L+d*d-K*K)/(2*L*d),-1,1));
    const knee=-Math.acos(clamp((d*d-L*L-K*K)/(2*L*K),-1,1));
    return {x,y,thigh,knee,ankle:a-thigh-knee,arm:-.122-.287*cos(TAU*q-.32)};
  }
  // A small atlas of soft, directional contact shadows shared by the crowd.
  const sw=2.98,sh=1.95,sx=-2.27,sz=-.65,cols=4,rows=8;
  const can=document.createElement('canvas');can.width=128*cols;can.height=84*rows;
  const c=can.getContext('2d');
  c.lineCap=c.lineJoin='round'; c.strokeStyle='#111526';
  for(let f=0;f<32;f++){
    const phase=f%16/16,h=.909-.021*cos(phase*TAU*2),dir=f<16?1:-1;
    function line(w,bl,...points){
      c.beginPath();c.lineWidth=w*42.8;
      for(let [x,y,z] of points)c.lineTo(128*(f%cols)+(x*dir-y*1.079-sx)*128/sw,84*(f>>2)+(z*dir+y*.494-sz)*84/sh);
      c.stroke()
    }
    for(let sign of [-1,1]){
      const g=gait(cycle(phase+(sign>0?.5:0)),h,1.17);
      const z=sign*.103;
      line(.113,1.15,[0,h,z],[.437*sin(g.thigh),h-.437*cos(g.thigh),z],[g.x,g.y,z]);
      line(.086,.75,[g.x-.037,g.y-.056,z],[g.x+.124,g.y-.046,z]);
      line(.094,1.8,[.04,h+.48,z*2],[sin(g.arm)*.29,h+.17,z*2.2],[sin(g.arm)*.56+.09,h-.14,z*2]);
    }
    line(.32,2.2,[0,h,0],[.02,h+.46,0]);line(.176,2.6,[.03,h+.52,0],[.078,h+.74,0]);
  }
  const blurred=document.createElement("canvas");blurred.width=can.width;blurred.height=can.height;
  const bc=blurred.getContext("2d");bc.filter="blur(1.65px)";bc.drawImage(can,0,0);
  const atlas=new THREE.CanvasTexture(blurred);atlas.generateMipmaps=false;atlas.minFilter=THREE.LinearFilter;atlas.colorSpace=THREE.SRGBColorSpace;
  const shadeMat=new THREE.MeshBasicMaterial({transparent:true,map:atlas,opacity:.32,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  function shade(k){
    let g=new THREE.PlaneGeometry(sw*k,sh*k,6,4);g.rotateX(-pi/2);g.translate((sx+sw/2)*k,0,(sz+sh/2)*k);
    g.userData.init=g.attributes.uv.array.slice();return new THREE.Mesh(g,shadeMat)
  }
  function placeShadow(p,x,y,z,q,time){
    const g=p.shadow.geometry,uv=g.attributes.uv,pos=g.attributes.position,init=g.userData.init;
    const frame=(Math.round(q*16)%16)+(p.speed<0?16:0);
    if(g.userData.frame!==frame){
      g.userData.frame=frame;
      for(let i=0;i<uv.count;i++)uv.setXY(i,(init[i*2]+frame%cols)/cols,1-((frame>>2)+1-init[i*2+1])/rows);
      uv.needsUpdate=true;
    }
    p.shadow.position.set(x,y+.012,z);
    if(p.skip!==Math.floor(time*12)){
      p.skip=Math.floor(time*12);
      for(let i=0;i<pos.count;i++)pos.setY(i,height(x+pos.getX(i),z+pos.getZ(i))-y);
      pos.needsUpdate=true
    }
  }
  const crowd=profiles.map((_,i)=>body(i));let lastTime;
  function update(time,camX=0,camZ=2.4){
    const dt=lastTime==null?0:clamp(time-lastTime,0,.12);lastTime=time;
    for(let p of crowd){
      const {id,scale,bones,actor,speed}=p, dir=Math.sign(speed);
      const x=cycle((p.x+speed*time+86)/172)*172-86;
      const z0=p.z+.11*sin(.27*time+id*.6)+(id===2?.36*sin(.45*time):0);
      const delta=Math.abs(x-camX), camGap=camZ-z0;
      const goal=(1-ease((delta-.49)/1.58))*(Math.abs(camGap)<1.14?(camGap>0?-1:1)*(1.14-Math.abs(camGap)):0);
      p.shift=mix(p.shift,goal,1-Math.exp(-dt*4));
      let z=z0+p.shift;
      if(delta<.55&&Math.abs(camZ-z)<.54){
        let d=Math.sqrt(.55*.55-delta*delta);if(Math.abs(camZ-z)<d)z=camZ+(z>camZ?d:-d)
      }
      const dist2=(x-camX)**2+(z-camZ)**2;
      actor.visible=p.shadow.visible=dist2<67*67;
      if(!actor.visible)continue;
      const y=height(x,z),q=cycle(time*p.pace+p.start),u=q*TAU,h=.909-.021*cos(u*2);
      actor.position.set(x,y,z);
      actor.rotation.y=(dir<0?pi:0)-dir*(.032*cos(.27*time+id*.6)+(id===2?.196*cos(.45*time):0)+.34*(goal-p.shift));
      bones[0].position.set(0,h,-.026*sin(u));
      bones[p.spine].rotation.set(-.024*sin(u),.108*cos(u-.19),-.055-.013*sin(2*u),'YXZ');
      bones[p.head].rotation.set(.021*sin(u),.085*cos(u-.29)+.24*sin(time*.73+id*2.4),-.14+.08*cos(.68*time+id)+.012*sin(2*u),'YXZ');
      for(let l of p.limbs){
        let phase=cycle(q+(l.sign>0?.5:0)),g=gait(phase,h,p.stride);
        bones[l.thigh].rotation.set(-l.sign*.011,0,g.thigh);
        bones[l.knee].rotation.z=g.knee;
        bones[l.foot].rotation.set(0,-l.sign*.102,g.ankle);
        bones[l.arm].rotation.set(-l.sign*.051,0,g.arm);
        bones[l.elbow].rotation.z=.29+.146*sin(phase*TAU+.42);
        bones[l.palm].rotation.z=-.09+.032*sin(phase*TAU);
      }
      placeShadow(p,x,y,z,q,time)
    }
  }
  update(0);return update
}

function makeFox({fur='#ff671e',shirt='#285faa',accent='#10e4d3',hat='none',remote=false}={}){
  const T=THREE,{sin,cos,pow,PI}=Math,tau=PI*2, V=(...a)=>new T.Vector3(...a), clamp=x=>Math.min(1,Math.max(0,x));
  const root=new T.Group(),parts=[],colors={};

  const mat=new T.MeshPhongMaterial({vertexColors:true,specular:0x251a22,shininess:24});
  const tint=(c,f)=>new T.Color(c).multiplyScalar(f).getHex(), red=tint(fur,.65),light=new T.Color(fur).lerp(new T.Color(0xffefd2),.14).getHex(),
    ivory=0xfff3dc,cyan=accent,teal=tint(accent,.59),blue=tint(accent,.28),black=0x210f21,navy=0x292037,
    fabric=shirt,trim=tint(shirt,.5),rubber=tint(shirt,.65),
    gold=0xffb22a,glint=0xffeb8b,mahogany=0x602435,tan=0xab4a21,
    white=0xffffff,coffee=0x451d28;
  function group(parent,x=0,y=0,z=0){
    let o=new T.Group();o.position.set(x,y,z);parent.add(o);
    parts.push(o);o.batch={v:[],i:[],c:[]};return o
  }
  function point(a,p,c,s){
    let C=colors[c]||(colors[c]=new T.Color(c));a.v.push(p.x,p.y,p.z);a.c.push(C.r*s,C.g*s,C.b*s)
  }
  // Rings of a continuous surface, ordered from the base towards its tip.
  function skin(o,n,m,F){
    let a=o.batch,start=a.v.length/3;
    for(let j=0;j<=m;j++)for(let i=0;i<n;i++){
      F(a,j,i*tau/n);
      if(j===0)continue;
      let hi=start+j*n,lo=hi-n,k=(i+1)%n;
      a.i.push(lo+i,hi+i,lo+k, lo+k,hi+i,hi+k)
    }
  }
  function oval(o,c,x,y,z,rx,ry,rz,ax=0,ay=0,az=0,n=9,m=5,p=1){
    if(remote===true){n=Math.max(5,Math.round(n*.58));m=Math.max(3,Math.round(m*.6))}
    let rot=new T.Euler(ax,ay,az),q=v=>p===1?v:Math.sign(v)*pow(Math.abs(v),p);
    skin(o,n,m,(a,j,t)=>{
      let lat=(j/m-.5)*(PI-.001),d=q(cos(lat)),h=q(sin(lat)),u=V(rx*d*q(cos(t)),ry*h,rz*d*q(sin(t))).applyEuler(rot);
      u.x+=x;u.y+=y;u.z+=z;point(a,u,c,.9+.13*h)
    })
  }
  function loft(o,rows,n=14){
    skin(o,n,rows.length-1,(a,j,t)=>{
      let [x,y,z,rx,rz,c,brightness=1]=rows[j];point(a,V(x+rx*cos(t),y,z+rz*sin(t)),c,brightness)
    })
  }
  function piping(o,c,path,r,segments=7){
    let pts=path.map(p=>V(...p)),axis=V();
    skin(o,segments,pts.length-1,(a,j,t)=>{
      let d=pts[Math.min(pts.length-1,j+1)].clone().sub(pts[Math.max(0,j-1)]).normalize();
      if(!j)axis.set(...(Math.abs(d.x)<.8?[1,0,0]:[0,1,0]));
      axis.addScaledVector(d,-axis.dot(d)).normalize();
      let b=axis.clone().cross(d);
      point(a,pts[j].clone().addScaledVector(axis,cos(t)*r).addScaledVector(b,sin(t)*r),c,.92+.08*cos(t))
    })
  }
  function star(o,x,y,z,r,c){
    let a=o.batch,k=a.v.length/3;point(a,V(x,y,z-r*.31),c,1.12);
    for(let j=0;j<10;j++){
      let d=j%2?r*.49:r;point(a,V(x+sin(j*PI*.2)*d,y+cos(j*PI*.2)*d,z),c,j%2?.84:1.2);
      a.i.push(k,k+1+j,k+1+(j+1)%10)
    }
  }
  function fused(parent,x=0,y=0,z=0,ax=0,ay=0,az=0){
    const o=group(parent,x,y,z);o.rotation.set(ax,ay,az);o.fixed=true;return o
  }
  function medal(o,x,y,z,r,c,rotation=0){
    star(fused(o,x,y,z,0,PI,rotation),0,0,0,r,c)
  }
  let pivot=group(root,0,.38,0),body=group(pivot),head=group(body,0,.79,.018),eyes=group(head,0,0,.381);
  const ears=[],arms=[],legs=[];
  // Rounded fox mask, with a curved cream bib and a darker coat towards the nape.
  skin(head,remote===true?24:44,25,(a,j,t)=>{
    let seam=-.024-.095*sin(t)**2-.25*clamp(.36-1.6*sin(t)), ca=Math.asin(Math.max(-.99,seam/.408)),
      angle=j<=11?(-PI*.4998+(ca+PI*.4998)*j/11):ca+(PI*.4998-ca)*(j-11)/14,
      h=sin(angle),d=Math.sqrt(1-h*h),x=.485*d*cos(t)*(1-.12*h),y=h*.408,z=.408*d*sin(t);
    let mask=j<11&&sin(t)>-.1;
    point(a,V(x,y,z),mask?ivory:fur,.93+.16*h+.12*z)
  });
  for(let s of [-1,1]){
    let ear=group(head,.295*s,.216,-.056); ears.push(ear);
    loft(ear,[
      [0,-.103,0,.001,.001,red],[0,-.029,0,.165,.103,red],[.016*s,.078,0,.188,.104,fur],
      [.054*s,.23,-.003,.122,.081,fur],[.078*s,.324,-.009,.079,.056,coffee],
      [.098*s,.412,-.017,.034,.025,navy],[.104*s,.431,-.017,.001,.001,navy]
    ],16);
    loft(ear,[
      [0,.024,.062,.012,.015,ivory],[.022*s,.086,.088,.132,.027,ivory],
      [.065*s,.233,.069,.078,.024,ivory],[.096*s,.363,.028,.001,.001,ivory]
    ]);
    loft(ear,[
      [.015*s,.05,.095,.002,.006,0xffb8a3],[.032*s,.103,.112,.097,.016,0xffae8f],
      [.067*s,.223,.09,.049,.009,0xf77e74],[.093*s,.307,.06,.001,.001,0xd9444d]
    ]);
    // Pointed, swept-up cheek tufts.
    loft(head,[
      [.301*s,-.263,.08,.001,.001,ivory],[.343*s,-.216,.08,.077,.092,ivory],
      [.388*s,-.128,.085,.118,.13,ivory],[.447*s,-.08,.073,.084,.091,ivory],
      [.55*s,-.035,.047,.001,.001,ivory]
    ]);
    loft(head,[
      [.36*s,-.13,.068,.001,.001,red],[.392*s,-.041,.074,.109,.126,fur],
      [.463*s,.001,.086,.064,.078,fur],[.548*s,.054,.055,.001,.001,light]
    ]);
    // Glossy oval eyes with amber iris and independent blink.
    let ax=.181*s;
    oval(eyes,black,ax,-.01,.001,.064,.099,.041,0,.4*s,0,16,10);
    oval(eyes,0xa94c2e,ax+.008*s,-.055,.032,.042,.039,.008,0,.4*s,.05*s);
    oval(eyes,black,ax+.01*s,-.031,.036,.045,.05,.009,0,.4*s);
    oval(eyes,white,ax-.011,.03,.042-.005*(-s),.021,.026,.009,0,.4*s);
    oval(eyes,white,ax+.029,-.037,.036-.008*s,.008,.01,.006);
    oval(head,coffee,ax,.123,.348,.058,.017,.018,0,.45*s,-.18*s);
      oval(head,0xff8866,.31*s,-.101,.291,.054,.019,.013,0,.71*s);
      for(let j=0;j<3;j++)oval(head,0xc05934,(.28+j*.026)*s,-.138-.01*(j%2),.31-.021*j,.008,.008,.007)
    oval(head,ivory,s*.065,-.158,.375,.128,.099,.087,0,0,.115*s,16,9);
  }
  oval(head,ivory,0,-.217,.331,.157,.08,.095);
  oval(head,black,0,-.115,.46,.065,.044,.04,0,0,0,14,8,.82);
  oval(head,0xaa8586,-.018,-.101,.495,.022,.008,.005);
  piping(head,coffee,[[-.082,-.193,.457],[-.062,-.209,.455],[-.033,-.208,.451],[0,-.192,.448],[.036,-.21,.45],[.065,-.207,.455],[.084,-.19,.458]],.008);
  // Piloting goggles and band.
  if(hat==='goggles'){
  let band=fused(head,0,.11,0);
  skin(head,44,8,(a,j,t)=>{
    let phase=tau*j/8,y=.171+.061*sin(t)-.034*cos(phase),h=y/.408,d=Math.sqrt(1-h*h),b=.011+.011*sin(phase);
    point(a,V((.485*d*(1-.12*h)+b)*cos(t),y,(.408*d+b)*sin(t)),j===2?tan:coffee,.9)
  });
  oval(band,gold,0,0,-.423,.093,.051,.01,0,0,0,12,8,.36);
  oval(band,coffee,0,0,-.432,.066,.028,.008,0,0,0,12,8,.31);
  oval(band,gold,0,0,-.436,.013,.031,.006);
  oval(head,gold,0,.284,.31,.079,.023,.023);
  for(let s of [-1,1]){
    let lens=fused(head,.154*s,.265,.256);lens.rotation.set(-.675,.303*s,.06*s);
    for(let [c,r,z,d] of [[coffee,.155,0,.069],[gold,.143,.033,.064],[glint,.127,.057,.047],[navy,.114,.065,.044],[0x077fa5,.097,.077,.038]]){
      oval(lens,c,0,0,z,r,r,d,0,0,0,16,8)
    }
    oval(lens,0x43deef,.013,-.035,.104,.074,.033,.009,.155,0,.28,14,6);
    oval(lens,0xd7ffff,-.033,.035,.112,.045,.017,.008,0,0,.64);
    oval(lens,white,.04,.049,.109,.011,.011,.006);
    oval(head,gold,s*.393,.194,.148,.027,.055,.055);
  }

  }else if(hat==='cap'){
    const cap=fused(head,0,.247,.02,-.11,-.135,-.035);
    loft(cap,[[0,-.064,0,.01,.01,trim],[0,-.063,0,.438,.39,trim],[0,-.037,0,.44,.39,fabric],
      [0,.042,0,.423,.372,fabric],[0,.122,0,.347,.317,fabric],[0,.184,0,.23,.21,fabric],[0,.222,0,.084,.079,fabric],[0,.227,0,.001,.001,fabric]],32);
    for(let i=0;i<6;i++){
      const a=(i+.5)*PI/3,s=sin(a),c=cos(a);
      piping(cap,trim,[[.443*s,-.04,.391*c],[.425*s,.043,.374*c],[.349*s,.123,.319*c],[.23*s,.185,.211*c],[.084*s,.222,.08*c],[0,.229,0]],.004,5);
    }
    oval(cap,accent,0,.23,0,.041,.022,.041,0,0,0,12,6);
    oval(cap,trim,0,-.055,.374,.344,.027,.21,.045,0,0,26,7,.75);
    oval(cap,cyan,0,-.042,.375,.345,.023,.214,.043,0,0,26,7,.77);
    const badge=fused(cap,0,.056,.373,-.72,0,0);
    oval(badge,ivory,0,0,0,.091,.091,.009,0,0,0,16,6);
    oval(badge,navy,0,0,.008,.077,.077,.009,0,0,0,16,6);
    medal(badge,0,0,.02,.064,cyan);
  }else if(hat==='beanie'){
    const cap=fused(head,0,.241,.01,-.19,0,.09);
    loft(cap,[[0,-.084,0,.413,.373,trim],[0,.008,0,.429,.397,fabric],[0,.105,0,.382,.343,fabric],
      [0,.181,0,.309,.266,fabric],[0,.244,0,.185,.144,fabric],[0,.264,0,.001,.001,trim]],32);
    loft(cap,[[0,-.094,0,.39,.37,blue],[0,-.087,0,.484,.413,teal],[0,-.06,0,.491,.42,cyan],[0,.002,0,.478,.411,cyan],
      [0,.029,0,.461,.402,cyan],[0,.032,0,.391,.365,teal]],48);
    for(let j=0;j<44;j++){
      const a=tau*j/44;
      piping(cap,teal,[[.485*sin(a),-.075,.416*cos(a)],[.489*sin(a),-.055,.417*cos(a)],[.477*sin(a),.002,.409*cos(a)],[.46*sin(a),.021,.40*cos(a)]],.008,5)
    }
    oval(cap,cyan,0,.305,0,.101,.1,.103,0,0,0,16,10);
    for(let j=0;j<9;j++){const a=tau*j/9;oval(cap,j%2?cyan:teal,.075*sin(a),.338+.018*cos(4*a),.077*cos(a),.04,.048,.04)}
    const badge=fused(cap,.139,-.025,.398,-.1,.27,0);
    oval(badge,navy,0,0,0,.071,.065,.012,0,0,0,10,7,.32);
    medal(badge,0,.004,.016,.049,glint);
  }else if(hat==='bow'){
    const bow=fused(head,-.128,.383,.212,-.21,-.15,.22);
    for(let s of [-1,1]){
      oval(bow,blue,s*.144,0,-.01,.142,.12,.071,0,0,s*.18,16,8,.8);
      oval(bow,cyan,s*.144,.017,.005,.137,.11,.072,0,0,s*.18,16,8,.8);
      for(let j=0;j<4;j++)oval(bow,0xffe7e3,s*(.146+.043*sin(j*PI*.5)),.017+.067*cos(j*PI*.5),.076,.015,.015,.009);
      oval(bow,teal,s*.093,-.077,-.022,.056,.102,.041,0,0,s*.65)
    }
    oval(bow,teal,0,0,.042,.079,.085,.074);
    medal(bow,0,0,.119,.056,glint);
    const band=fused(head,0,.182,-.006,-.17);
    let arc=[];
    for(let j=0;j<=24;j++){
      const a=tau*j/24,x=.471*sin(a),z=.405*cos(a);
      arc.push([x,.035*Math.abs(cos(a)),z])
    }
    piping(band,blue,arc,.021)
  }

  // Campera de paseo con cuello alto, cierre, bolsillos y tiradores.
  oval(body,navy,0,.007,0,.242,.15,.185);
      oval(body,fabric,0,.161,0,.253,.228,.197,0,0,0,18,10,.63);
      oval(body,trim,0,.038,0,.257,.044,.195,0,0,0,18,8,.57);
      oval(body,trim,0,.348,-.088,.326,.13,.252,0,0,0,18,8);
      oval(body,fabric,0,.383,-.098,.34,.12,.252,0,0,0,18,8);

  piping(body,trim,[[0,.019,.202],[0,.159,.207],[0,.34,.193]],.015);
  piping(body,ivory,[[0,.019,.213],[0,.159,.219],[0,.34,.201]],.005);
  oval(body,gold,0,.244,.217,.015,.034,.012,0,0,0,10,5,.5);
  for(let s of [-1,1]){
    oval(body,trim,s*.124,.108,.181,.07,.044,.026,0,.37*s,.18*s,12,6,.45);
    piping(body,tan,[[s*.175,.092,.155],[s*.178,.188,.163],[s*.183,.299,.14],[s*.171,.368,.098],[s*.166,.387,-.062],[s*.169,.3,-.147]],.024);
    oval(body,gold,s*.178,.207,.186,.028,.015,.008,0,.35*s,0,10,6,.37);
  }
  oval(body,blue,0,.361,.01,.293,.078,.239,0,0,-.105,18);
  oval(body,teal,0,.384,.006,.312,.082,.247,0,0,.115,18);
  oval(body,cyan,0,.408,-.005,.319,.075,.253,0,0,-.076,18);
  oval(body,teal,-.215,.364,-.189,.104,.085,.104);
  oval(body,coffee,0,.163,-.173,.207,.197,.109,0,0,0,16,10,.49);
  oval(body,tan,0,.167,-.196,.194,.168,.111,0,0,0,16,10,.46);
  oval(body,0xdc722d,0,.239,-.239,.203,.098,.081,0,0,0,16,8,.5);
  oval(body,coffee,0,.178,-.31,.1,.1,.021,0,0,0,16);
  oval(body,navy,0,.178,-.33,.093,.093,.009,0,0,0,16);
  star(body,0,.178,-.342,.082,glint);
  for(let s of [-1,1]){
    oval(body,gold,s*.154,.199,-.309,.016,.016,.012);
    oval(body,coffee,s*.143,.085,-.307,.023,.056,.012,0,0,0,10,6,.5);
    oval(body,gold,s*.143,.084,-.316,.023,.021,.012,0,0,0,10,6,.3);
    let arm=group(body,s*.222,.281,0),elbow=group(arm,0,-.151,0);

    oval(arm,fabric,0,-.064,0,.104,.135,.109);
    oval(arm,trim,0,-.118,0,.111,.025,.116);
    oval(arm,cyan,0,-.085,0,.108,.012,.111);
    oval(elbow,trim,0,-.019,0,.079,.099,.078);
    oval(elbow,navy,0,-.103,.016,.089,.109,.092);
    oval(elbow,mahogany,0,-.058,0,.096,.049,.09,0,0,0,12,6,.55);
    oval(elbow,gold,0,-.036,0,.097,.016,.093);
    oval(elbow,coffee,-.04*s,-.091,.083,.045,.062,.036,-.39);
    arms.push([arm,elbow,s]);
    let leg=group(pivot,s*.132,-.015,0),knee=group(leg,0,-.142,0);
    oval(leg,navy,0,-.056,0,.104,.128,.109);
    oval(knee,mahogany,0,-.066,0,.098,.108,.105);
    oval(knee,rubber,0,-.139,.031,.114,.083,.157,0,0,0,14,8,.77);
    oval(knee,coffee,0,-.193,.034,.116,.03,.161,0,0,0,14,6,.56);
    oval(knee,ivory,0,-.169,.035,.115,.017,.161,0,0,0,14,6,.6);
    oval(knee,cyan,0,-.044,0,.111,.035,.115);

    for(let i=0;i<2;i++)oval(knee,ivory,0,-.069-i*.008,.098+i*.033,.062,.009,.012,0,.17*(i?1:-1),0,10,5);
    oval(knee,gold,.097*s,-.046,.041,.013,.028,.027,0,0,0,8,6,.5);
    legs.push([leg,knee,s])
  }
  const tail=group(pivot,.064,-.011,-.153),scarf=group(body,-.213,.368,-.19);
  // Lofted fur and the waving, double-striped silk pennant.
  let trail=[
    [0,0,0,.043,red],[.035,-.027,-.09,.073,red],[.09,-.043,-.19,.095,fur],
    [.157,-.025,-.298,.122,fur],[.24,.015,-.381,.164,fur],
    [.329,.087,-.454,.18,fur],[.399,.164,-.501,.173,light],
    [.45,.23,-.534,.153,ivory],[.491,.302,-.557,.122,ivory],
    [.524,.388,-.556,.079,ivory],[.536,.457,-.543,.043,ivory],[.528,.521,-.524,.001,ivory]
  ];
  skin(tail,16,trail.length-1,(a,j,t)=>{
    let [x,y,z,r,c]=trail[j],d=j/(trail.length-1),u=V(.27+.55*sin(d*PI),Math.sin(d*PI*.7)-.17,-1.1+1.23*d).normalize(),
        v=V(1,0,0).addScaledVector(u,-u.x).normalize(),w=v.clone().cross(u),P=V(x,y,z);
    P.addScaledVector(v,r*cos(t)).addScaledVector(w,r*sin(t));
    if(j===6||j===7)P.addScaledVector(u,.035*cos(5*t));
    point(a,P,c,.93+.11*sin(t))
  });
  skin(scarf,8,23,(a,j,t)=>{
    let u=j/23,d=j===23?.002:.07+.027*u;
    point(a,V(-.47*u+d*.42*cos(t)-.02*sin(t),d*cos(t)+.011*sin(t),-.64*u-.046*Math.abs(cos(t))*(j>20)),
      j===17||j===20?glint:j>20?teal:cyan,.85+.14*sin(t))
  });
  // Geometry under rigid joints is consolidated to keep draw calls low.
  for(let j=parts.length-1;j>=0;j--){
    let o=parts[j];if(!o.fixed)continue;
    o.updateMatrix();
    let a=o.batch,b=o.parent.batch,n=b.v.length/3,p=V();
    for(let k=0;k<a.v.length;k+=3){
      p.fromArray(a.v,k).applyMatrix4(o.matrix);b.v.push(p.x,p.y,p.z)
    }
    for(let k of a.i)b.i.push(k+n);
    for(let c of a.c)b.c.push(c);
    o.removeFromParent();o.batch={v:[]}
  }
  // Batch all details rigidly attached to each frame of the skeleton.
  for(let o of parts){
    const a=o.batch;delete o.batch;
    if(!a.v.length)continue;
    let g=new T.BufferGeometry();g.setIndex(a.i);g.setAttribute('position',new T.Float32BufferAttribute(a.v,3));
    g.setAttribute('color',new T.Float32BufferAttribute(a.c,3));g.computeVertexNormals();
    let m=new T.Mesh(g,mat);m.castShadow=true;m.receiveShadow=true;o.add(m)
  }
  let silk=scarf.children[0].geometry,attr=silk.getAttribute('position'),base=attr.array.slice();
  const pivots=[body,head,tail,...ears,...arms.flatMap(a=>a.slice(0,2)),...legs.flatMap(l=>l.slice(0,2))];
  const pose=pivots.map(()=>new T.Euler());

  let prev=null,step=0,effort=0,greeting=0;
  root.name='Kiri'; root.scale.setScalar(.89);
  function animate(t=0,speed=0,wave=false,mode=""){
    const first=prev===null,dt=first?0:Math.min(.12,Math.abs(t-prev));prev=t;
    const response=first?1:1-Math.exp(-25*dt);
    speed=Math.min(9,Math.abs(speed));
    effort+=(Math.min(1,speed*.236)-effort)*(first?1:1-Math.exp(-14*dt));
    greeting+=((wave?1:0)-greeting)*(first?1:1-Math.exp(-15*dt));
    step+=dt*(4.2+Math.min(speed,6.5)*1.67);
    const run=effort,breath=sin(t*3.45),flow=clamp(speed/7),stride=sin(step),idle=1-run;
    pivot.position.set(run*.021*stride,.381+run*.053*Math.abs(stride),0);
    body.rotation.set(run*.21+.018*breath,.15*run*stride+.115*greeting,.047*run*stride+greeting*(-.058+.051*sin(t*13)));
    body.scale.y=1+.021*breath*idle-.04*run*(1-Math.abs(stride));
    head.rotation.set(-.068-.023*breath-.14*run-.065*greeting,idle*.13*sin(t*1.62)-.092*run*stride-.125*greeting,.093*greeting+.034*idle*sin(t*2.07));
    eyes.scale.y=.04+.96*clamp(Math.abs((t+1.34)%3.83-3.63)*13);
    for(let j=0;j<2;j++){
      let s=2*j-1;
      ears[j].rotation.set(-.12*run+.044*sin(t*5+j),0,s*(-.09-.11*run-.11*Math.max(0,sin(t*3.4+j*1.3))**18));
      let [arm,elbow]=arms[j], [leg,knee]=legs[j],reach=s*stride,salute=s<0?greeting:0;
      arm.rotation.set((1-salute)*reach*run*.95+salute*.096,0,s*(.22+.04*breath+.08*run+salute*(1.72+.31*sin(14*t))));
      elbow.rotation.set((1-salute)*(-.18-.53*run)+salute*.05,0,s*salute*(.31+.46*sin(14*t+.5)));
      leg.rotation.set(run*(-1.018*reach-.15),0,s*.04);
      knee.rotation.x=run*.87*clamp(-s*cos(step));
    }
    tail.rotation.set(-.35*run+.114*sin(3.9*t)+.098*run*sin(step*2),.196*sin(3.35*t)+.111*run*stride,.109*sin(3*t));
    if(mode==='swim'){
     const f=sin(t*5.4);
     body.rotation.x=.55;head.rotation.x=-.49;body.rotation.z=.098*f;
     for(let j=0;j<2;j++){
       const s=j===0?1:-1,k=t*5.4+j*PI;
       arms[j][0].rotation.set(-1.45+.6*cos(k),s*.28*sin(k),-s*(.58+.39*sin(k)));
       arms[j][1].rotation.x=-.55+.3*cos(k);
       legs[j][0].rotation.x=.74+s*.48*f;
     }
    }else if(mode==='slide'||mode==='swing'){
     body.rotation.x=mode==='swing'?.11*sin(t*2.37):-.21;
     for(let j=0;j<2;j++){
      let s=j?1:-1;
      arms[j][0].rotation.set(-.33,0,s*(mode==='slide'?1.75:.72));
      legs[j][0].rotation.x=-1.26+.09*sin(t*4+j);legs[j][1].rotation.x=mode==='slide'?.16:1.12;
     }
    }
    for(let j=0;j<pivots.length;j++){
      let dst=pivots[j].rotation,src=pose[j];
      src.set(src.x+(dst.x-src.x)*response,src.y+(dst.y-src.y)*response,src.z+(dst.z-src.z)*response);dst.copy(src)
    }
    for(let i=0;i<attr.count;i++){
      let u=Math.floor(i/8)/23,k=3*i,r=sin(7*t-u*6);
      attr.array[k]=base[k]+u*(.1*sin(4*t-u*3)+.16*flow);
      attr.array[k+1]=base[k+1]+u*(-.255+flow*.23+.084*r);
      attr.array[k+2]=base[k+2]-u*flow*.22;
    }
    attr.needsUpdate=true;if(!remote)silk.computeVertexNormals();
  }
  root.userData.animate=animate;animate();prev=null;
  return root;
}
function kiriNet(id,onPacket,onStatus){
 const WIRE="wss://tjohzgssrvqubfptomeq.supabase.co/realtime/v1/websocket?apikey=sb_publishable_ERyxo1eMrTXjXdKg3mTq6w_l0ysTOtm&vsn=1.0.0";
 const validId=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,64}$/.test(x);
 const record=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
 const validMsg=x=>record(x)&&typeof x.type==='string'&&/^[a-zA-Z0-9_.:-]{1,40}$/.test(x.type);
 if(!validId(id))throw new TypeError('Identificador inválido');
 let active=null,seq=0,state='',suspended='',listening=false;
 const status=s=>{if(s!==state){state=s;onStatus(s)}};
 const isOffline=()=>globalThis.navigator?.onLine===false;
 const isHidden=()=>globalThis.document?.hidden===true;
 const now=()=>performance.now();
 function accept(n,env){
  if(n!==active||!record(env)||env.id===id||!validId(env.id)||
     !Number.isSafeInteger(env.seq)||env.seq<1||!validMsg(env.msg))return;
  if((n.seen.get(env.id)||0)>=env.seq)return;
  // A forged peer cannot grow the replay cache indefinitely.
  if(n.seen.size>=128&&!n.seen.has(env.id))n.seen.delete(n.seen.keys().next().value);
  n.seen.delete(env.id);n.seen.set(env.id,env.seq);
  onPacket(env.id,env.msg);
 }
 function parse(raw){
  if(typeof raw!=='string'||raw.length>16500)return;
  try{return JSON.parse(raw,(k,v)=>{
   if(k==='__proto__'||k==='constructor'||k==='prototype'||typeof v==='number'&&!Number.isFinite(v))throw 0;
   return v;
  })}catch{}
 }
 function packet(n,event,payload,topic=n.topic){
  if(n.ws?.readyState!==1)return false;
  try{
   n.ws.send(JSON.stringify({topic,event,payload,ref:String(++n.ref),join_ref:topic===n.topic?'1':null}));
   return true;
  }catch{return false}
 }
 function send(msg){
  const n=active;
  if(!n||!validMsg(msg))return false;
  const data={id,seq:++seq,msg};
  let raw;try{raw=JSON.stringify(data)}catch{return false}
  if(raw.length>16000)return false;
  let ok=false;
  if(n.bc)try{n.bc.postMessage(raw);ok=true}catch{}
  if(n.ready&&n.ws?.bufferedAmount<60000){
   if(packet(n,'broadcast',{type:'broadcast',event:'kiri',payload:data}))ok=true;
   else retry(n);
  }
  n.lastType=msg.type;
  return ok;
 }
 function closeSocket(n){
  clearInterval(n.beat);clearTimeout(n.timeout);clearTimeout(n.retry);
  const ws=n.ws;
  if(n.ready)packet(n,'phx_leave',{});
  n.ws=null;n.ready=false;
  if(ws){
   ws.onopen=ws.onmessage=ws.onclose=ws.onerror=null;
   try{ws.close()}catch{}
  }
 }
 function retry(n){
  if(active!==n)return;
  closeSocket(n);
  const wait=Math.min(20000,1300*1.8**Math.min(6,n.fails++));
  if(!isHidden()&&!isOffline()&&typeof WebSocket==='function')
   n.retry=setTimeout(()=>connect(n),wait+Math.random()*370);
  status('local');
 }
 function beat(n){
  if(n!==active||!n.ws)return;
  if(now()-n.rx>47000||!packet(n,'heartbeat',{},'phoenix'))retry(n);
 }
 function connect(n){
  if(n!==active||n.ws)return;
  clearTimeout(n.retry);
  if(isOffline()||typeof WebSocket!=='function'){status('local');return}
  status('connecting');
  if(n!==active)return;
  n.ref=0;
  let ws;
  try{ws=n.ws=new WebSocket(WIRE)}catch{return retry(n)}
  const current=()=>active===n&&n.ws===ws;
  n.timeout=setTimeout(()=>{if(current()&&!n.ready)retry(n)},9500);
  ws.onopen=()=>{
   if(!current())return;
   if(!packet(n,'phx_join',{config:{broadcast:{ack:false,self:false},presence:{key:''},postgres_changes:[],private:false}}))return retry(n);
   n.rx=now();n.beat=setInterval(()=>{if(current())beat(n)},16000);
  };
  ws.onclose=ws.onerror=()=>{if(current())retry(n)};
  ws.onmessage=ev=>{
   if(!current())return;
   const m=parse(ev.data);
   if(!record(m))return;
   if(m.topic==='phoenix'&&m.event==='phx_reply'){n.rx=now();return}
   if(m.topic!==n.topic)return;
   n.rx=now();
   if(m.event==='phx_reply'&&!n.ready&&String(m.ref)==='1'){
    if(m.payload?.status!=='ok')return retry(n);
    clearTimeout(n.timeout);n.ready=true;n.fails=0;status('online');
   }else if(m.event==='phx_error'||m.event==='phx_close'||m.event==='system'&&m.payload?.status==='error')retry(n);
   else if(n.ready&&m.event==='broadcast'&&m.payload?.event==='kiri')accept(n,m.payload.payload);
  };
 }
 function stop(){
  const n=active;
  if(!n)return;
  if(n.lastType!=='bye')send({type:'bye'});
  active=null;
  closeSocket(n);
  if(n.bc){n.bc.onmessage=null;try{n.bc.close()}catch{}}
 }
 function wake(){
  const n=active;
  if(!n||isHidden())return;
  if(isOffline()){retry(n);return}
  if(n.ws&&n.ready&&now()-n.rx>47000)closeSocket(n);
  if(!n.ws)connect(n);else if(n.ready)beat(n);
 }
 function offline(){if(active)retry(active)}
 function hide(){if(active){suspended=active.room;stop();status('local')}}
 function show(){if(suspended)join(suspended)}
 function listen(add){
  if(listening===add)return;
  listening=add;
  const op=add?'addEventListener':'removeEventListener';
  globalThis[op]?.('pagehide',hide);globalThis[op]?.('pageshow',show);
  globalThis[op]?.('online',wake);globalThis[op]?.('offline',offline);
  globalThis.document?.[op]?.('visibilitychange',wake);
 }
 function join(room){
  if(typeof room!=='string'||!/^[A-Za-z0-9]{1,48}$/.test(room))return false;
  if(active?.room===room){wake();return true}
  stop();suspended='';listen(true);
  const n=active={room,topic:'realtime:luma_lostitanes_v1:'+room,seen:new Map(),fails:0,ready:false};
  try{
   n.bc=new BroadcastChannel(n.topic);
   n.bc.onmessage=ev=>{if(n===active)accept(n,parse(ev.data))};
  }catch{}
  connect(n);
  return true;
 }
 function leave(){suspended='';stop();listen(false);status('local')}
 return {join,send,leave,id};
}

function makeBajada(T,scene,height,cast){
 const X=-4.55, start=3.7, size=13.65, pi=Math.PI,{sin,cos}=Math;
 const parts=[],wood=[0xb38b64,0xcaa780,0xb4997b,0xb0916f,0xb6976b,0xbf9975];
 const boardY=z=>height(X,z)+.144;
 function plank(x,y,z,w,h,d,col,ax=0,ay=0,az=0){parts.push([x,y,z,w,h,d,col,ax,ay,az])}
 for(let i=0;i<65;i++){
  const z=start+i*.21;
  const dy=(boardY(z+.105)-boardY(z-.105))/.21;
  plank(X,boardY(z)-.052,z,2.65,.102,.205*Math.hypot(1,dy),wood[(i*17+Math.floor(i/5))%6],-Math.atan(dy));
  if(i%2===0)cast(X,z,2.02,.24,.90);
  for(let s of [-1,1])plank(X+s*1.08,boardY(z)+.005,z,.018,.007,.022,0x493b35);
 }
 for(let s of [-1,1])for(let i=0;i<=7;i++){
   const z=start+i*1.93,x=X+1.265*s,y=boardY(z);
   plank(x,y+.403,z,.133,1.38,.133,0x956549);
   plank(x,y+1.076,z,.145,.08,.145,0xf0e0ca);
   cast(x-.49,z+.24,.93,.126,.85,-.48);
   if(i<7){
    let y2=boardY(z+1.93);
    for(let j=0;j<2;j++)for(let a=0;a<6;a++){
     let f=a/6,k=(a+1)/6;
     const get=t=>y+(y2-y)*t+.45+j*.46-.115*sin(t*pi);
     let d=get(k)-get(f);
     plank(x,(get(f)+get(k))/2,z+1.93*(f+k)*.5,.031,.03,Math.hypot(1.93/6,d)+.007,0xefe0bf,-Math.atan2(d,1.93/6));
    }
   }
 }
 const bx=X-3.23,bz=start+.55,by=height(bx,bz);
 for(let s of [-1,1])plank(bx+1.1*s,by+1,bz,.15,2.5,.15,0x865738);
 plank(bx,by+1.57,bz,2.98,1.06,.187,0x20626a);
 const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=342;
 const ctx=canvas.getContext('2d');ctx.fillStyle='#15545c';ctx.fillRect(0,0,1024,342);ctx.strokeStyle='#d4ddce';ctx.lineWidth=4;ctx.strokeRect(12,12,1000,318);
 ctx.textAlign='center';ctx.fillStyle='#fff2db';ctx.font='bold 119px sans-serif';ctx.fillText('LOS TITANES',512,149);ctx.font='bold 46px sans-serif';ctx.fillText('RAMBLA ARTIGAS    ↑    11 DE AGOSTO',512,247);
 let tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 for(let s of [-1,1]){
  const m=new T.Mesh(new T.PlaneGeometry(2.93,1),new T.MeshStandardMaterial({map:tex}));m.rotation.y=s>0?0:pi;m.position.set(bx,by+1.57,bz+.096*s);scene.add(m)
 }
 cast(bx-1.65,bz+.78,2.54,.49,.66,-.082);
 for(let i=0;i<2;i++){
  let x=X+2.14+i*.85,y=height(x,start+.27),z=start+.27;
  plank(x,y+.42,z,.6,.93,.56,i?0x2c6277:0x258072);
  plank(x,y+.9,z,.67,.097,.618,0xece5d5);
  plank(x,y+.733,z-.283,.43,.102,.018,0x1b2b2f);
  plank(x,y+.496,z-.29,.213,.186,.022,0xe3dfc7);cast(x-.44,z+.22,.91,.53,.91,-.36);
 }
 const g=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.87}),parts.length),obj=new T.Object3D();
 parts.forEach(([x,y,z,w,h,d,col,a,b,c],i)=>{obj.position.set(x,y,z);obj.rotation.set(a,b,c);obj.scale.set(w,h,d);obj.updateMatrix();g.setMatrixAt(i,obj.matrix);g.setColorAt(i,new T.Color(col))});scene.add(g);
 function resolve(x,z,ox,oz){
   if(z>start-.07&&z<start+size){
    for(let s of [-1,1]){
     let bx=X+s*1.27;
     if(Math.abs(x-bx)<.165)x=bx+(ox>bx?.166:-.166)
    }
   }
   return [x,z]
 }
 return {resolve,floor:(x,z)=>Math.abs(x-X)<1.32&&z>start-.115&&z<start+size?boardY(z):-Infinity};
}
function makeBuoy(T,scene){
 const g=new T.Group();scene.add(g);
 const make=(geom,col,y)=>{let a=new T.Mesh(geom,new T.MeshStandardMaterial({color:col,metalness:.09,roughness:.34}));a.position.y=y;g.add(a);return a};
 make(new T.SphereGeometry(.34,22,14),0xfc7c17,0).scale.y=.86;
 make(new T.CylinderGeometry(.09,.156,.43,14),0xff8129,.36);
 make(new T.CylinderGeometry(.133,.145,.115,18),0xf9f8ef,.4);
 make(new T.CylinderGeometry(.036,.04,.53,12),0x304458,.8);
 make(new T.SphereGeometry(.084,12,8),0xffdc66,1.09);
 return t=>{g.position.set(.32*Math.sin(t*.63),.14+.102*Math.sin(t*1.75-.55),-28+.12*Math.sin(t*.98));g.rotation.z=.14*Math.sin(t*1.92);g.rotation.x=.10*Math.cos(t*1.48)};
}

function makeFauna(T,scene){
  const {sin,cos,PI,atan2,hypot,max,min,abs}=Math;
  const pos=[],colors=[],index=[],parts=[];
  function pt(x,y,z,c,k=1){
    let i=pos.length/3;pos.push(x,y,z);colors.push((c>>16&255)*k/255,(c>>8&255)*k/255,(c&255)*k/255);return i
  }
  function quad(a,b,c,d,t,k=1){
    const j=pt(...a,t,k);pt(...b,t,k);pt(...c,t,k);pt(...d,t,k);index.push(j,j+1,j+2,j,j+2,j+3)
  }
  function spar(a,b,w,c){
    let l=hypot(b[0]-a[0],b[1]-a[1])||1,dx=w*(a[1]-b[1])/l,dy=w*(b[0]-a[0])/l;
    const p=(q,s)=>[q[0]+dx*s,q[1]+dy*s,q[2]];
    quad(p(a,-1),p(b,-1),p(b,1),p(a,1),c)
  }
  const boats=[
    [-145,-64, .96,.52,0x9f3c2f],[-116,-93,1.16,2.13,0x164e75],[-83,-114,.87,.34,0xdd7834],
    [-40,-146,1.12,2.61,0x275174],[24,-108,.88,-.46,0xb54b34],[58,-88,1.01,3.76,0x186c78],
    [104,-97,.91,-.53,0xbd8134],[135,-72,1.15,4.01,0x263d62]
  ];
  for(let i=0;i<boats.length;i++){
    const [x,z,size,yaw,color]=boats[i],begin=pos.length;
    const hull=[[-3.16,.64,.69],[-2.14,.96,.63],[-.48,1.01,.59],[1.15,.81,.62],[2.48,.44,.72],[3.52,.015,.92]];
    for(let side of [-1,1]){
      for(let j=1;j<hull.length;j++){
        const row=([x,w,y],f)=>[x*(.93+.07*f),-.41+f*(.41+y),side*w*(.38+.62*f)];
        for(let [a,b,c] of [[0,.39,0x263748],[.39,.72,0xe3e4df],[.72,.88,color],[.88,1,0xfff9e9]]){
          quad(row(hull[j-1],a),row(hull[j],a),row(hull[j],b),row(hull[j-1],b),c,.88+.08*sin(j*.7))
        }
        quad(row(hull[j-1],1),row(hull[j],1),[hull[j][0],hull[j][2],0],[hull[j-1][0],hull[j-1][2],0],0xdcd0b7)
      }
      const q=side*.62;
      quad([-1.67,.57,q],[1.27,.56,q],[.68,1.03,q],[-1.43,1.01,q],0xe7e6db);
      quad([-1.39,.78,q*1.01],[.94,.78,q*1.01],[.68,.94,q*1.01],[-1.26,.94,q*1.01],0x283e50);
      // Two gently curved sail panels with seams and a band of colour.
      const p=(u,v)=>{
        let width=(side>0?2.85:3.03)*(1-v);
        let belly=sin(PI*u)*sin(PI*(.28+.72*v));
        return [.22+side*(.10+u*width),1.48+(side>0?5.37:6.41)*v+u*(1-v)*(side>0?-.3:.19),.56*belly+.16*u*(1-v)]
      };
      const stops=[0,.17,.21,.37,.48,.505,.68,.83,1];
      for(let j=1;j<stops.length;j++)for(let k=0;k<5;k++){
        let a=k/5,b=(k+1)/5,c=stops[j-1],d=stops[j];
        let stripe=side<0?(j===4||j===2&&i%2===1):j===2;
        quad(p(a,c),p(b,c),p(b,d),p(a,d),stripe?color:side===1?0xfffcee:0xfffdf4,
          (side===1?.984:.945)+.068*cos((a-.22)*PI)-.02*(j%2))
      }
    }
    spar([.22,.54,0],[.22,8.19,0],.041,0x707d80);
    spar([-2.86,1.57,0],[.24,1.43,0],.052,0x887661);
    spar([.22,7.14,0],[3.32,.8,0],.014,0xa2a9a8);
    spar([.22,8,0],[-3.04,.71,0],.013,0x8a9295);
    quad([.22,8.21,0],[-.51,8.12,.07],[-.51,8.1,.07],[.22,7.88,0],color);
    parts.push({x,z,size,yaw,begin,end:pos.length,i})
  }
  const gulls=[
    [-12,-22,5.2,14,10,.32,.64],[8,-30,5.8,16,11,-.29,1.9],[-6,-36,6.9,15,13,.31,.95],
    [24,-39,7.9,19,11,.28,2.38],[-32,-18,4.7,17,10,.29,1.38],[29,-15,4.6,15,8,-.35,2.16],
    [-7,-18,4.1,12,9,.38,2.44],[-36,-45,9,19,15,-.27,3.91],[33,-54,9.9,20,13,.29,.14],
    [6,-62,8.8,27,12,-.24,3.41],[0,-31,4.8,17,15,.36,5.66]
  ];
  function ellipse(x,y,z,a,b,c,color,n=8,m=5){
    const offset=pos.length/3;
    for(let i=0;i<=m;i++){
      let r=PI*i/m,rx=cos(r),s=sin(r);
      for(let j=0;j<n;j++){
        let h=2*PI*j/n;
        let v=pt(x+a*rx,y+b*s*cos(h),z+c*s*sin(h),color,.84+.15*s*cos(h)+.035*rx);
        if(i){let w=v+(j===n-1?1-n:1);index.push(v-n,w-n,v,w-n,w,v)}
      }
    }
  }
  for(let i=0;i<gulls.length;i++){
    let begin=pos.length;
    ellipse(0,0,0,.245,.073,.082,0xfffffa,8,7);
    ellipse(.189,.045,0,.084,.071,.061,0xfffdf4);
    ellipse(.284,.042,0,.065,.017,.019,0xe09f3d,6,4);
    for(let s of [-1,1]){
      ellipse(.216,.061,s*.055,.009,.009,.006,0x1e242d,5,3);
      for(let j=0;j<4;j++){
        let a=s*j/4,b=s*(j+1)/4;
        quad([-.14,0,a*.057],[-.14,0,b*.057],[-.356+b*b*.04,.02,b*.116],[-.362+a*a*.04,.019,a*.116],0xd3d9dd)
      }
    }
    let wings=pos.length;
    const path=[[0,.126,-.133],[.115,.158,-.112],[.227,.17,-.089],[.315,.16,-.067],[.41,.119,-.047],[.505,.047,-.078],[.6,-.031,-.116],[.675,-.117,-.168],[.733,-.203,-.204]];
    for(let s of [-1,1]){
      function p(j,t){const [z,a,b]=path[j];return [a+(b-a)*t,.022+.105*sin(z*4.66)-.054*z+.025*sin(PI*t),s*z]}
      for(let j=1;j<path.length;j++){
        for(let n=0;n<3;n++){
          let a=n/3,b=(n+1)/3;
          const shade=j>=7?0x333c43:j===6?0x66717c:n===2?0xf2f2ee:0xb1bfc8;
          quad(p(j-1,a),p(j,a),p(j,b),p(j-1,b),shade,1-.035*n)
        }
        if(j>=6){
          let [a,b,c]=path[j];
          quad(p(j-1,.74),p(j,.79),[c-.035,-.004,s*(a+.038)],[c,.006,s*a],0x343a42)
        }
      }
    }
    parts.push({i,begin,wings,end:pos.length,size:.81+.13*cos(i*3.7)})
  }
  const g=new T.BufferGeometry(),p=new T.Float32BufferAttribute(pos,3);
  p.setUsage(T.DynamicDrawUsage);g.setAttribute('position',p);g.setAttribute('shade',new T.Float32BufferAttribute(colors,3));g.setIndex(index);
  const m=new T.ShaderMaterial({side:T.DoubleSide,vertexShader:`
    attribute vec3 shade;
    varying vec3 col;
    void main(){
      float d=distance(position,cameraPosition);
      float a=1.-exp(-d*.0026-d*d*.000029);
      col=mix(shade,vec3(.664,.766,.855),a);
      gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
    }`,fragmentShader:`
    varying vec3 col;
    void main(){gl_FragColor=vec4(col,1.);}
    `});
  const mesh=new T.Mesh(g,m);mesh.frustumCulled=false;scene.add(mesh);
  const rotation=new T.Euler(),matrix=new T.Matrix4(),out=p.array;
  function update(t,camX=0,camZ=0){
    for(const obj of parts){
      const {i,begin,wings,end,size}=obj;
      let x,y,z,turn,bank,tilt,lift,tip;
      if(wings){
        const [bx,bz,h,rx,rz,w,start]=gulls[i],a=t*w+start;
        const b=a*1.73+i*2.11;
        x=bx+rx*cos(a)+1.4*cos(b);
        z=bz+rz*sin(a)+.96*sin(b);
        y=h+.79*sin(a*2.12+.4*i)+.27*cos(a*3.73);
        let dx=-w*(rx*sin(a)+2.422*sin(b)),dz=w*(rz*cos(a)+1.66*cos(b));
        turn=atan2(-dz,dx);
        bank=-w*(.74+.32*sin(b))+.052*sin(4*a);
        tilt=.086*cos(a*2.12+.4*i)-.043*sin(3.73*a);
        const flap=t*(12.8+1.4*cos(i*8.2))+i*1.9;
        const strength=max(0,min(1,1.2*sin(1.56*t+i*2.71)+.56*sin(.77*t+i)-.14));
        lift=.025*sin(a*4)+strength*.49*sin(flap);
        tip=strength*.49*sin(flap-.93);
        y+=.036*strength*sin(flap-1.8)+max(0,1-hypot(x-camX,z-camZ)/5)*.33;
      }else{
        let a=.043*t+i*2.34;
        x=obj.x+7.2*sin(a);z=obj.z-2.1*cos(a*.83);
        y=.032+.081*sin(z*.66-t*1.24+.15*x)+.051*sin(z*1.16-t*1.75);
        turn=obj.yaw+.083*cos(a*.72);
        bank=.061*sin(t*1.42+i)+.024*cos(t*.54+i*.83);
        tilt=.019*sin(t*1.2+i*3.2);
      }
      rotation.set(bank,turn,tilt,'YXZ');const e=matrix.makeRotationFromEuler(rotation).elements;
      for(let j=begin;j<end;j+=3){
        let u=pos[j],v=pos[j+1],w=pos[j+2];
        if(wings&&j>=wings){
          let r=abs(w),a=max(0,min(.34,r-.046)),b=max(0,r-.386);
          v+=a*lift+b*tip;w*=1-.43*(a*lift*lift+b*tip*tip)/max(.01,r);
          u+=tip*.095*b;
        }
        out[j]=x+size*(e[0]*u+e[4]*v+e[8]*w);
        out[j+1]=y+size*(e[1]*u+e[5]*v+e[9]*w);
        out[j+2]=z+size*(e[2]*u+e[6]*v+e[10]*w);
      }
    }
    p.needsUpdate=true
  }
  update(0);return update
}

function makeGarita(T,scene,height,cast){
 const X=-13,Z=-1,Y=height(X,Z),d=2.12,deck=d+Y,edge=2.32,run=3.08,end=edge+run,stairZ=-1.3,start=height(X+end,Z+stairZ)-Y;
 const group=new T.Group(); group.position.set(X,Y,Z);scene.add(group);group.name='Guardavidas · Los Titanes';
 const {PI,sin,cos,max,min,abs,floor:trunc}=Math,V=(...a)=>new T.Vector3(...a),clamp=(n,a,b)=>max(a,min(b,n));
 let seed=181;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const cream=0xfff2d9,red=0xe3432b,shade=0x822919,teak=0x946744,steel=0x707271,pine=[0xc69865,0xb68554,0xc9a174,0xad825c];
 const timber=()=>pine[trunc(rand()*4)];
 function obj(g,m){let o=new T.Mesh(g,m);group.add(o);return o}
 function canvas(w,h){let c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d')}
 // Mezcla las piezas estáticas por material y orienta las vetas a lo largo de cada tabla.
 const xyz=[],norm=[],col=[],uv=[],idx=[],cube=new T.BoxGeometry(1,1,1),cylinder=new T.CylinderGeometry(1,1,1,14);
 function add(g,color,scale,at,rot,material=1,axis=0){
   let {position:p,normal:n,uv:u}=g.attributes,base=xyz.length/3,
     M=new T.Matrix4().compose(at,rot||new T.Quaternion(),scale),N=new T.Matrix3().getNormalMatrix(M),v=V(),k=new T.Color(color).multiplyScalar(material),q=rand(),b=rand();
   for(let i=0;i<p.count;i++){
     v.fromBufferAttribute(p,i).applyMatrix4(M);xyz.push(v.x,v.y,v.z);
     v.fromBufferAttribute(n,i).applyMatrix3(N).normalize();norm.push(v.x,v.y,v.z);
     col.push(k.r,k.g,k.b);
     let a=p.getX(i)*scale.x,c=p.getY(i)*scale.y,e=p.getZ(i)*scale.z;
     uv.push(q+.59*[a,c,e][axis],b+2.54*[e+c,a+e,c+a][axis]);
   }
   for(let i of g.index.array)idx.push(i+base);
 }
 function box(x,y,z,a,b,c,color,ao=1){add(cube,color,V(a,b,c),V(x,y,z),null,ao,b>a&&b>c?1:c>a?2:0)}
 function beam(a,b,w,color,r=0,ao=1){
   const A=V(...a),B=V(...b),u=B.clone().sub(A),len=u.length();
   add(r?cylinder:cube,color,V(w,len,w),A.add(B).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(V(0,1,0),u.normalize()),ao,1);
 }
 // Pilotines anclados, cruces de San Andrés y cabeceros.
 for(let a of [-1,1]){
   for(let b of [-1,1]){
     let u=1.72*a,v=1.49*b,bottom=height(X+u,Z+v)-Y;
     box(u,(bottom+d-.2)/2,v,.174,d-.06-bottom,.174,teak,.87);
     box(u,bottom+.055,v,.198,.21,.198,0x63503b);
     beam([u,.19,v-b*(a>0?.098:.203)],[-u,d-.25,v-b*(a>0?.098:.203)],.096,timber(),0,.69);
     beam([u-a*(b>0?.105:.208),.17,v],[u-a*(b>0?.105:.208),d-.27,-v],.093,timber(),0,.73);
     if(cast)cast(X+u,Z+v,.35,.29,.6);
     for(let h of [.29,d-.34])beam([u,h,v],[u,h,v+.11*b],.024,steel,1);
   }
   box(0,d-.183,a*1.49,4.56,.198,.17,teak);
   box(0,d-.101,a*2.014,4.64,.18,.082,0x84523a);
   box(a*2.28,d-.101,0,.085,.18,4.02,0x885d40);
   box(a*1.72,d-.18,0,.16,.17,3.96,teak,.77);
 }
 for(let i=0;i<29;i++){
   let u=(i-14)*.16;
   box(u,d-.049,0,.155,.098,4.075,timber(),u<-.55?.73:.94);
   for(let s of [-1,1])box(u,d+.001,s*1.934,.012,.003,.012,steel);
 }
 // Revestimiento horizontal, zócalo, cantoneras y paños de vidrio.
 let wall=.29,front=-.748,back=1.328;
 box(0,d+.556,wall,3.058,1.10,2.048,0x785d47);
 for(let i=0;i<8;i++){
   const y=d+.072+i*.133;
   for(let a of [-1,1]){
     box(0,y,wall+1.042*a,3.09,.13,.046,i>=2&&i<=4?red:cream,.95);
     box(1.528*a,y,wall,.048,.13,2.058,i>=2&&i<=4?red:cream);
   }
 }
 for(let a of [-1,1]){
   for(let s of [-1,1]){
     box(1.529*a,d+1.064,wall+s*1.042,.093,2.115,.096,cream,.88);
   }
   box(0,d+.063,wall+1.067*a,3.123,.116,.041,0x995135);
   for(let h of [1.071,2.042]){
     box(0,d+h,wall+1.04*a,3.22,.092,.158,cream,h>2?.72:1);
     box(a*1.54,d+h,wall,.151,.092,2.17,cream,h>2?.72:1);
   }
   for(let u of [-.504,.504]){
     box(u,d+1.553,wall+1.041*a,.061,.938,.102,cream,.86);
     box(a*1.518,d+1.553,wall+.714*u,.084,.938,.063,cream,.89);
   }
   box(0,d+1.938,wall+1.025*a,3.04,.026,.042,0x9d8b71);
   box(a*1.51,d+1.938,wall,.042,.026,2.06,0x9d8b71);
 }
 // Hojas de puerta y herrajes del lateral.
 box(1.563,d+.55,.31,.045,1.06,.734,0xd2c6a9);
 for(let h of [.1,.992])box(1.592,d+h,.31,.041,.09,.746,cream);
 for(let q of [-.04,.665])box(1.592,d+.54,q,.04,1.01,.062,cream);
 box(1.621,d+.88,.565,.07,.04,.15,steel);
 let glass=new T.MeshPhongMaterial({color:0x42738c,shininess:58,specular:0x60717c});
 glass.onBeforeCompile=s=>{
   s.vertexShader='varying vec3 windowWorld;varying float windowV;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwindowWorld=(modelMatrix*vec4(position,1.)).xyz;windowV=uv.y;');
   s.fragmentShader='varying vec3 windowWorld;varying float windowV;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 incident=normalize(windowWorld-cameraPosition);
    float r=incident.y+.008*sin(windowWorld.x*14.+windowWorld.z*11.);
    float fres=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.);
    vec3 water=mix(vec3(.045,.102,.142),vec3(.155,.235,.321),smoothstep(-.33,.0,r));
    vec3 sky=mix(vec3(.306,.466,.626),vec3(.086,.229,.443),smoothstep(.0,.65,r));
    vec3 reflected=mix(water,sky,smoothstep(-.012,.012,r));
    float ao=.64+.36*smoothstep(.0,.17,1.-windowV);
    outgoingLight=(outgoingLight*.34+reflected*(.43+.45*fres))*ao;
    #include <opaque_fragment>`);
 };
 obj(new T.BoxGeometry(3.035,.93,2.027),glass).position.set(0,d+1.552,wall);
 box(0,d+2.088,wall,3.56,.128,2.69,cream,.76);
 box(0,d+2.17,wall,3.91,.135,2.94,red);
 box(0,d+2.247,wall,3.83,.026,2.875,0xda5335);
 for(let i=-11;i<=11;i++)box(.164*i,d+2.268,wall,.021,.02,2.884,0xc33822);
 for(let s of [-1,1])box(0,d+2.08,wall+1.423*s,3.87,.039,.042,shade);
 // Cartel esmaltado con letras en las dos fachadas.
 const sign=canvas(1024,224);
 sign.fillStyle='#cf3725';sign.fillRect(0,0,1024,224);
 sign.strokeStyle='#fff1d7';sign.lineWidth=5;sign.strokeRect(12,12,1000,200);
 sign.textAlign='center';sign.fillStyle='#fff8e7';sign.font='900 112px Arial,sans-serif';sign.fillText('GUARDAVIDAS',512,125,916);
 sign.font='bold 39px Arial,sans-serif';sign.fillText('L O S   T I T A N E S',512,181);
 const tex=new T.CanvasTexture(sign.canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;
 let sm=new T.MeshBasicMaterial({map:tex});
 for(let s of [-1,1]){
   let o=obj(new T.PlaneGeometry(2.532,.554),sm);
   o.position.set(.225,d+.615,2.062*s);o.rotation.y=s<0?PI:0;
   box(.225,d+.615,2.042*s,2.554,.576,.038,shade);
 }
 // Barandas de madera blanqueada alrededor de la terraza.
 for(let s of [-1,1]){
   for(let x of [-2.236,-1.08,0,1.08,2.236])box(x,d+.465,1.978*s,.071,.945,.072,cream);
   for(let h of [.383,.942])box(0,d+h,1.978*s,4.543,h>.5?.077:.037,.068,cream);
   let zMin=s>0?-.654:-1.978;
   for(let z of [zMin,.60])box(s*2.236,d+.47,z,.078,.94,.075,cream);
   for(let h of [.383,.942])box(s*2.236,d+h,(zMin+1.978)/2,.073,h>.5?.07:.035,1.978-zMin,cream);
 }
 // Doce huellas, tablas con escalón y dos zancas con pasamanos continuos.
 const n=12,dw=run/n,dh=(d-start)/n;
 for(let j=0;j<n;j++){
   const x=edge+(j+.5)*dw,y=d-(j+1)*dh;
   box(x,y-.039,stairZ,dw+.026,.078,1.246,timber());
   box(x+dw*.49,y-.045,stairZ,.019,.073,1.244,teak);
   for(let s of [-1,1])box(x,y+.002,stairZ+.525*s,.017,.003,.017,steel);
 }
 for(let s of [-1,1]){
   let z=stairZ+s*.627;
   beam([edge-.028,d-.136,z],[end,start-.139,z],.12,teak);
   for(let j of [0,4,8,12]){
     let x=edge+j*dw;
     box(x,d-j*dh+.351,z,.074,1.17,.071,cream);
   }
   for(let h of [.378,.942])beam([edge,d+h,z],[end,start+h,z],h>.5?.071:.032,cream);
 }
 // Salvavidas con cuatro bandas de lona y cabo continuo.
 for(let s of [-1,1]){
   let x=-1.52,y=d+.583,z=s*2.05;
   for(let j=0;j<16;j++){
     let g=new T.TorusGeometry(.296,.076,10,7,PI/8);
     add(g,j%4===0?cream:0xff4924,V(1,1,1),V(x,y,z),new T.Quaternion().setFromAxisAngle(V(0,0,1),j*PI/8));
     g.dispose();
   }
   add(new T.TorusGeometry(.393,.009,6,36),0xe8d8af,V(1,1,1),V(x,y,z));
   for(let j=0;j<4;j++){
     let a=PI*j/2+PI/16;
     beam([x+.35*cos(a),y+.35*sin(a),z],[x+.407*cos(a),y+.407*sin(a),z],.013,cream,1);
   }
 }
 const px=-2.228,pz=1.255;
 beam([px,-.16,pz],[px,6.59,pz],.039,cream,1);
 add(new T.SphereGeometry(.062,12,8),0xffd498,V(1,1,1),V(px,6.598,pz));
 beam([px-.062,.92,pz],[px-.062,6.554,pz],.005,0xe2d6b7,1);
 let wood=canvas(512,256);wood.fillStyle='#fbfbfb';wood.fillRect(0,0,512,256);
 for(let i=0;i<1850;i++){
   wood.globalAlpha=.014+.134*rand();wood.lineWidth=.3+rand()*1.41;
   wood.strokeStyle=rand()<.8?'#361f0e':'#ffffff';
   let x=rand()*712-200,y=rand()*256,spanW=12+rand()*319;
   wood.beginPath();wood.moveTo(x,y);wood.bezierCurveTo(x+spanW*.32,y+rand()*3,x+spanW*.62,y-rand()*5,x+spanW,y+rand()*2-.7);wood.stroke();
 }
 let gr=new T.CanvasTexture(wood.canvas);gr.wrapS=gr.wrapT=T.RepeatWrapping;gr.anisotropy=4;
 let geom=new T.BufferGeometry();
 for(let [name,a,k] of [['position',xyz,3],['normal',norm,3],['color',col,3],['uv',uv,2]])geom.setAttribute(name,new T.Float32BufferAttribute(a,k));
 geom.setIndex(idx);obj(geom,new T.MeshPhongMaterial({map:gr,vertexColors:true,shininess:7,specular:0x100e0c}));
 let flag=new T.PlaneGeometry(1,1,20,5);
 let f=obj(flag,new T.MeshPhongMaterial({color:0x14b57d,side:T.DoubleSide,shininess:5,specular:0x162c23}));
 f.position.set(px-.03,6.124,pz);
 function update(t){
   let p=flag.attributes.position,uv=flag.attributes.uv;
   for(let i=0;i<p.count;i++){
     let x=uv.getX(i),y=uv.getY(i)-.5,a=t*4.53-x*8.21+.31*sin(2.3*t+x*9)+.33*y;
     p.setXYZ(i,-1.438*x+.046*x*sin(a+.8),y*.765+x*(.058*cos(a)-.082+.057*sin(t*2.34)),x*(.179*sin(a)+.07*sin(1.8*a+1.2*y)));
   }
   p.needsUpdate=true;flag.computeVertexNormals();
 }
 update(0);
 // Proyección de sombras sobre el mapa de contacto de la arena.
 if(typeof castCtx!=='undefined'&&castCtx){
   let k=shadowW/span,c=castCtx,m=canvas(Math.ceil(14*k),Math.ceil(10*k));
   m.setTransform(k,0,0,k,8*k,4*k);m.fillStyle=m.strokeStyle='#000';m.lineJoin=m.lineCap='round';
   function project(x,y,z){
     let h=y;
     for(let j=0;j<3;j++)h=max(0,Y+y-height(X+x-1.078*h,Z+z+.494*h));
     return [x-h*1.078,z+h*.494];
   }
   function polygon(points){
     m.beginPath();for(let p of points)m.lineTo(...project(...p));m.closePath();m.fill();
   }
   function line(a,b,w){m.lineWidth=w;m.beginPath();m.moveTo(...project(...a));m.lineTo(...project(...b));m.stroke()}
   for(let a of [-1,1]){
     for(let b of [-1,1]){
       let x=a*1.72,z=b*1.49;
       line([x,-.2,z],[x,d,z],.18);line([x,.19,z],[-x,d-.25,z],.091);line([x,.17,z],[x,d-.27,-z],.091);
     }
     let z=stairZ+a*.63;
     line([edge,d+.94,z],[end,start+.94,z],.07);
     for(let j of [0,4,8,12])line([edge+j*dw,d-j*dh,z],[edge+j*dw,d-j*dh+.94,z],.067);
     line([-edge,d+.94,1.98*a],[edge,d+.94,1.98*a],.07);
     for(let i=-2;i<=2;i++)line([i*1.11,d,1.98*a],[i*1.11,d+.94,1.98*a],.07);
     polygon([[-1.55,d,wall+a*1.07],[1.55,d,wall+a*1.07],[1.55,d+2.2,wall+a*1.07],[-1.55,d+2.2,wall+a*1.07]]);
     polygon([[1.55*a,d,front],[1.55*a,d,back],[1.55*a,d+2.2,back],[1.55*a,d+2.2,front]]);
   }
   for(let [u,v,y,z] of [[edge,2.045,d,0],[1.95,1.47,d+2.23,wall]])polygon([[-u,y,z-v],[u,y,z-v],[u,y,z+v],[-u,y,z+v]]);
   polygon([[edge,d,-1.93],[end,start,-1.93],[end,start,-.67],[edge,d,-.67]]);
   line([px,0,pz],[px,6.59,pz],.068);
   c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=.755;c.filter='blur(1.8px)';
   c.drawImage(m.canvas,shadowW*.5+(X-8)*k,shadowH*.5+(Z+2-4)*k);c.restore();
 }
 const floor=(x,z)=>{
   let u=x-X,v=z-Z;
   if(abs(u)<=edge+.01&&abs(v)<=2.05)return deck;
   if(u>=edge&&u<=end&&abs(v-stairZ)<=.64)return deck-(u-edge)*dh/dw;
   return -Infinity;
 };
 // La entrada se hace por el extremo inferior. Las barandas bloquean los laterales.
 let climbing=false,oldU=10,oldV=0;
 function resolve(x,z){
   let u=x-X,v=z-Z;
   let corridor=abs(v-stairZ)<.462;
   if(!climbing){
     if(u>=end-.25&&u<=end+.216&&corridor)climbing=true;
     else{
       function avoid(a,b,c,e){
         if(u>a&&u<b&&v>c&&v<e){
           let t=min(u-a,b-u,v-c,e-v);
           if(t===u-a)u=a;else if(t===b-u)u=b;else if(t===v-c)v=c;else v=e;
         }
       }
       avoid(-edge-.125,edge+.13,-2.17,2.17);
       avoid(edge-.03,end+.118,stairZ-.766,stairZ+.766);
     }
   }
   if(climbing){
     if(u>end+.13||u< -edge-.65||abs(v)>2.85)climbing=false;
     else{
       if(u>edge-.226&&oldU<=edge-.226&&!corridor)u=edge-.226;
       if(u>edge-.226)v=clamp(v,stairZ-.461,stairZ+.461);
       else{
         u=max(-edge+.226,u);v=clamp(v,-1.827,1.827);
         if(u>-1.74&&u<1.78&&v>-.943&&v<1.52){
           if(oldU>=1.78)u=1.78;else if(oldU<=-1.74)u=-1.74;else if(oldV<=-.943)v=-.943;else v=1.52;
         }
       }
     }
   }
   oldU=u;oldV=v;return [u+X,v+Z];
 }
 return {update,floor,resolve};
}

function makePicnic(T,scene,height,cast){
  const {sin,cos,PI,min,max,pow,abs,hypot}=Math, tau=PI*2;
  const V=(...p)=>new T.Vector3(...p), sat=t=>max(0,min(1,t)), ease=t=>(t=sat(t),t*t*(3-2*t));
  const white=0xf8efdd,steel=0xafb3ab,iron=0x5e6565,wood=0xac7f52;
  const sites=[[-6,-3],[7,-2.5],[-17.7,-5.1],[17.3,-5.7],[-21.8,.7],[21.4,1.2],[-24.6,-6.6],[25.2,-3.7],[-28.9,-2.2],[30.1,-6.3],[-32.5,-6.0],[32.9,.9]];
  const colors=[0xd34b35,0x207f8d,0x315f95,0xd28329,0x2a8775,0xdd6370,0xf1ae48,0x437da3,0xba493b,0x228c78,0x548a99,0xd96931];
  let seed=347965,rand=()=>((seed=seed*16807%2147483647)/2147483647);
  const grain=new Uint8Array(256*256*4);
  for(let n=0;n<grain.length;n+=4){grain[n]=grain[n+1]=grain[n+2]=166+89*rand();grain[n+3]=255}
  const grit=new T.DataTexture(grain,256,256);grit.wrapS=grit.wrapT=T.RepeatWrapping;grit.magFilter=T.LinearFilter;grit.minFilter=T.LinearMipmapLinearFilter;grit.generateMipmaps=true;grit.needsUpdate=true;
  const fabric=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),sand=new T.MeshLambertMaterial({vertexColors:true,map:grit,side:T.DoubleSide});
  // World-space batches allow all the equipment on each side to share a draw call.
  function batch(){
    const positions=[],colors=[],faces=[],uv=[];
    let q=new T.Color();
    function vertex(p,c,k=1){
      q.set(c);positions.push(...p);colors.push(q.r*k,q.g*k,q.b*k);
      uv.push((p[0]+.63*p[1])*1.5,(p[2]-.78*p[1])*1.5);
    }
    function grid(w,h,fn,c){
      let first=positions.length/3;
      for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
        const p=fn(i/w,j/h,i,j),s=p[3]??1;
        vertex([p[0],p[1],p[2]],typeof c==='function'?c(i/w,j/h,i,j):c,s);
        if(i*j){let a=first+j*(w+1)+i;faces.push(a-w-2,a-w-1,a,a-w-2,a,a-1)}
      }
    }
    function add(g,c,variation=0){
      const off=positions.length/3,p=g.attributes.position;
      for(let i=0;i<p.count;i++)vertex([p.getX(i),p.getY(i),p.getZ(i)],c,variation?1-variation*rand():1);
      if(g.index)for(let i of g.index.array)faces.push(off+i);
      else for(let i=0;i<p.count;i++)faces.push(off+i);
      g.dispose();
    }
    function rod(a,b,r,c,n=6,r2=r){
      let d=V(...b).sub(V(...a)),m=V(...a).lerp(V(...b),.5);
      const g=new T.CylinderGeometry(r2,r,d.length(),n);
      g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize())).translate(m.x,m.y,m.z);
      add(g,c);
    }
    function box(p,w,h,d,c,angle=0,variation=0){add(new T.BoxGeometry(w,h,d).rotateY(angle).translate(...p),c,variation)}
    function finish(parent=scene,mat=fabric){
      let g=new T.BufferGeometry();
      for(let [name,arr,n] of [['position',positions,3],['color',colors,3],['uv',uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(arr,n));
      g.setIndex(faces);g.computeVertexNormals();
      const o=new T.Mesh(g,mat);parent.add(o);return o;
    }
    return {grid,rod,box,add,finish};
  }
  const left=batch(),right=batch();
  sites.forEach(([x,z],id)=>{
    const b=x<0?left:right, c=colors[id],near=id<2;
    const y=height(x,z),a=(rand()-.5)*.85,h=2.08+rand()*.23,R=1.16+rand()*.20;
    const pt=(u,v,w)=>[x+u*cos(a)+w*sin(a),y+v,z+w*cos(a)-u*sin(a)];
    const H=(u,w)=>{let p=pt(u,0,w);return height(p[0],p[2])-y};
    function shadow(u,w,r,d,alpha){const p=pt(u,0,w);cast(p[0],p[2],r,d,alpha,-a)}
    const tilt=.075*sin(id*13.3+.5),N=near?12:10;
    const apex=pt(tilt*h,h,0);
    b.rod(pt(0,-.05,0),apex,.0215,white,near?10:6,.017);
    b.rod(pt(tilt*1.02,1.02,0),pt(tilt*1.09,1.09,0),.025,iron);
    b.rod(pt(tilt*h,h-.032,0),pt(tilt*h,h+.055,0),.035,white,8,.028);
    for(let k=0;k<N;k++){
      function panel(u,v,drop=0){
        const l=(k+u)*tau/N,r=v*R*(1-.028*sin(PI*u)),t=r*cos(l)+tilt*h;
        const sy=h-.18*v-.285*v*v-.026*v*sin(PI*u)-tilt*R*v*cos(l);
        return pt(t,sy-drop,r*sin(l));
      }
      const col=k%2?white:c;
      b.grid(near?6:3,near?5:3,(u,v)=>[...panel(u,.012+.988*v),.91+.12*sin(u*PI)-.08*(1-v)],col);
      b.grid(near?6:3,1,(u,v)=>[...panel(u,1,v*(.077+.066*sin(PI*u)+.004*sin(3*PI*u))),.88+.10*sin(PI*u)],col);
      if(near){
        b.grid(6,1,(u,v)=>panel(u,1.002,.069+.066*sin(PI*u)+v*.009+.004*sin(3*PI*u)),white);
        for(let j=0;j<4;j++)b.rod(panel(0,j/4,.009),panel(0,(j+1)/4,.009),.006,steel,5);
        b.rod(pt(tilt*(h-.65),h-.65,0),panel(0,.52,.015),.0065,white,5);
      }
    }
    if(near)b.rod(pt(tilt*(h-.68),h-.68,0),pt(tilt*(h-.59),h-.59,0),.043,white,10);
    // Disc and shaft cast in the same direction as the player's parasol.
    let sx=x+tilt*h*cos(a)-(h-.31)*1.078,sz=z-tilt*h*sin(a)+(h-.31)*.493;
    const dh=height(sx,sz)-y;sx+=dh*1.078;sz-=dh*.493;
    cast(sx,sz,R*1.14,R*1.16,.78);
    for(let i=0;i<N;i++){
      let ang=tau*i/N;
      cast(sx+.71*R*cos(ang),sz+.71*R*sin(ang),.436*R,.55*R,.36,ang);
    }
    const len=hypot(sx-x,sz-z);
    cast((sx+x)*.5,(sz+z)*.5,len*.75,.039,.71,Math.atan2(sz-z,sx-x));
    cast(x,z,.15,.13,.43);
    for(const dir of [-1,1]){
      const u=dir*(.61+rand()*.16),w=(rand()-.5)*.5;
      let base=H(u,w);
      if((id+(dir<0?0:1))%3===0){
        const quilt=(s,t)=>{
          const i=u+(s-.5)*.74,j=w+(t-.5)*1.69;
          return pt(i,H(i,j)+.027+.012*sin(i*34+j*9)+.008*cos(i*18-j*15),j);
        };
        b.grid(near?12:5,near?21:10,(s,t)=>quilt(s,t),id%2?white:c);
        for(let t0 of [.043,.084,.888,.929])b.grid(near?12:5,1,(s,t)=>{let p=quilt(s,t0+t*.021);p[1]+=.006;return p},id%2?c:white);
        shadow(u,w,.59,1.32,.31);
      }else{
        const seat=(i,j,l)=>pt(u+i,base+j,w+l), dx=.269;
        for(let sign of [-1,1]){
          const d=dx*sign;
          for(let s of [-1,1]){
            let foot=H(u+d,w+s*.24)-base;
            b.rod(seat(d,foot-.01,s*.24),seat(d,.425,-s*.18),.012,steel);
            shadow(u+d,w+s*.24,.086,.067,.46);
          }
          b.rod(seat(d,.215,.13),seat(d,.83,.384),.013,steel);
          b.box(seat(d,.432,.009),.047,.024,.465,wood,a);
        }
        for(let [j,l] of [[.83,.384],[.242,-.236],[.226,.132]])b.rod(seat(-dx,j,l),seat(dx,j,l),.011,steel);
        for(let j=0;j<7;j++){
          const span=t=>((j+t)/7-.5)*.515;
          b.grid(1,near?5:2,(s,t)=>seat(span(s),.242-.016*t-.018*sin(t*PI),-.236+.368*t),j%2?white:c);
          b.grid(1,near?6:2,(s,t)=>seat(span(s),.226+.604*t,.132+.252*t+.026*sin(PI*t)),j%2?white:c);
        }
        shadow(u-.12,w+.09,.53,.45,.29);
        cast(seat(0,0,.22)[0]-.52,seat(0,0,.22)[2]+.26,.61,.42,.46,-a-.47);
      }
    }
    if(near||id%3===2){
      const v=.88,h0=H(.04,v),p=(i,j,k)=>pt(.04+i,h0+j,v+k);
      b.box(p(0,.133,0),.426,.287,.288,id%2?0xc34c39:0x327296,a);
      b.box(p(0,.303,0),.447,.062,.305,white,a);
      b.box(p(0,.276,0),.448,.012,.304,steel,a);
      for(let k of [-1,1])b.box(p(k*.22,.185,.047),.02,.047,.165,white,a);
      b.box(p(0,.18,.13),.454,.034,.037,white,a);
      shadow(.04,v,.44,.33,.71);cast(p(0,0,0)[0]-.26,p(0,0,0)[2]+.13,.41,.29,.78,-a);
    }
  });
  left.finish().name='Sombrillas al oeste';right.finish().name='Sombrillas al este';
  // Castle and tools use one local origin, so their position is also the mission target.
  const castle=new T.Group(),cx=4,cz=-4.4,cy=height(cx,cz);
  castle.position.set(cx,cy,cz);castle.name='Castillo de arena';scene.add(castle);
  const terrain=(x,z)=>height(cx+x,cz+z)-cy;
  const mound=batch(), toys=batch(), walls=batch(), turrets=batch(), crown=batch();
  const ochre=0xd8b782,cream=0xf4dba7,clay=0xbd996c,red=0xd83f2a,sun=0xf8bd37;
  function moundY(x,z){
    const d=hypot(x/.85,z/.72);return terrain(x,z)-.025+.172*ease((1-d)*1.75)+.012*sin(x*21+z*13)*sin(z*22-x*16);
  }
  mound.grid(46,40,(u,v)=>{
    const x=(u-.5)*1.87,z=(v-.5)*1.66;
    return [x,moundY(x,z),z,.86+.24*rand()];
  },0xe6c997);
  for(let i=0;i<55;i++){
    let a=tau*rand(),r=.54+.20*rand(),x=cos(a)*r,z=sin(a)*r*.8;if(z>0&&abs(x)<.16)continue;
    mound.add(new T.DodecahedronGeometry(.008+.032*rand()).scale(1.5,.74,1).translate(x,moundY(x,z),z),i%3?ochre:cream,.17);
  }
  mound.finish(castle,sand);cast(cx-.10,cz+.03,1.06,.85,.46);
  const bx=.81,bz=.31,by=max(terrain(bx,bz),moundY(bx,bz))-.003;
  const bpos=(x,y,z)=>[bx+x,by+y,bz+z];
  toys.rod(bpos(0,0,0),bpos(0,.013,0),.088,0x9c3228,26);
  toys.grid(32,1,(s,t)=>bpos((.086+.029*t)*cos(tau*s),.01+.205*t,(.086+.029*t)*sin(tau*s)),red);
  toys.grid(32,1,(s,t)=>bpos((.081+.027*t)*cos(tau*s),.01+.205*t,(.081+.027*t)*sin(tau*s)),0xac3422);
  toys.add(new T.TorusGeometry(.112,.009,7,32).rotateX(PI/2).translate(...bpos(0,.217,0)),red);
  toys.add(new T.TorusGeometry(.094,.0035,5,24).rotateX(PI/2).translate(...bpos(0,.071,0)),sun);
  toys.add(new T.TorusGeometry(.118,.006,7,25,PI).rotateX(.7).translate(...bpos(0,.182,0)),sun);
  for(let s of [-1,1])toys.rod(bpos(.105*s,.182,0),bpos(.123*s,.182,0),.011,sun,8);
  toys.rod(bpos(0,.021,0),bpos(0,.064,0),.093,clay,18);
  cast(cx+bx-.09,cz+bz+.045,.32,.20,.88,-.39);
  const handle=(t,w=0,y=0)=>{let x=.49-.275*t+w*.76,z=.50+.27*t+w*.76;return [x,max(terrain(x,z),moundY(x,z))+.024+y,z]};
  const p0=handle(.35),p1=handle(.88);
  toys.rod(p0,p1,.014,0x197c9f,10);
  for(let d of [-1,1])toys.rod(p1,handle(1,d*.044),.010,sun,8);
  toys.rod(handle(1,-.044),handle(1,.044),.013,sun,8);
  toys.grid(7,6,(u,v)=>handle(v*.37,(u-.5)*(.115-.045*v),.019*pow(2*u-1,2)+.008*v),0x2585ac);
  cast(cx+.344,cz+.63,.35,.077,.47,-.79);
  toys.finish(castle);
  // Hand-packed crenellated walls, recessed arched gate and four round towers.
  for(let d of [-1,1]){
    walls.box([.36*d,.185,0],.127,.33,.55,ochre,0,.16);
    walls.box([.36*d,.35,0],.147,.031,.56,cream,0,.1);
    for(let i=-2;i<=2;i++)walls.box([.36*d,.386,.105*i],.123,.065,.058,ochre,0,.12);
    for(let i=-2;i<=2;i++)walls.box([.113*i,.391,.265*d],.064,.07,.132,ochre,0,.12);
    walls.box([0,.345,.265*d],.69,.039,.144,cream,0,.13);
    walls.box([.218*d,.179,.265],.275,.32,.132,ochre,0,.21);
    walls.box([.188*d,.195,.348],.071,.27,.05,ochre,0,.14);
  }
  walls.box([0,.175,-.265],.68,.32,.124,ochre,0,.15);
  walls.box([0,.18,.313],.169,.241,.018,0x4d3725,0,.2);
  for(let i=0;i<13;i++){
    const a=(i+.5)*PI/13;
    walls.add(new T.BoxGeometry(.029,.049,.155).rotateZ(a-PI*.5).translate(.105*cos(a),.219+.105*sin(a),.27),i%2?cream:ochre,.16);
  }
  for(let i=0;i<3;i++)walls.box([0,.147-.028*i,.369+i*.047],.215+.031*i,.043,.085,ochre,0,.1);
  function tower(b,x,z,h,r){
    const p=(v,q=0)=>[x,v,z+q];
    b.rod(p(.018),p(h-.054),r*1.24,ochre,22,r);
    b.rod(p(h-.074),p(h-.047),r*1.01,clay,22,r*1.09);
    b.rod(p(h-.047),p(h-.014),r*1.09,cream,22,r*1.13);
    b.rod(p(h-.014),p(h),r*1.13,ochre,22,r*1.11);
    b.rod(p(h),p(h+.002),r*.72,clay,20);
    for(let k=0;k<8;k++){
      const a=k*tau/8;
      b.box([x+.91*r*sin(a),h+.023,z+.91*r*cos(a)],r*.43,.056,r*.38,ochre,a,.22);
    }
    for(let k=0;k<5;k++){
      const a=k*tau/5;
      b.grid(3,3,(u,v)=>{let rad=r*(1.004+.24*(.118-.081*v)/(h-.092)),l=a+.179*(u-.5);return [x+rad*sin(l),h-.192+v*.081,z+rad*cos(l)]},0x8c6c48);
    }
  }
  for(let x of [-.36,.36])for(let z of [-.265,.265])tower(turrets,x,z,.514+.025*rand(),.119);
  tower(crown,0,-.036,.691,.144);
  crown.rod([0,.679,-.036],[0,1.026,-.036],.0075,wood,8);
  crown.add(new T.SphereGeometry(.016,9,6).translate(0,1.026,-.036),sun);
  let lower=walls.finish(castle,sand),upper=turrets.finish(castle,sand),keep=crown.finish(castle,sand);
  let g=new T.PlaneGeometry(.273,.161,16,4),flag=new T.Mesh(g,new T.MeshLambertMaterial({side:T.DoubleSide,color:0xe03522}));
  flag.frustumCulled=false;
  castle.add(flag);
  // Dynamic cast shadow follows the construction without invalidating the global texture.
  const shade=document.createElement('canvas');shade.width=shade.height=256;
  const c=shade.getContext('2d');c.filter='blur(4px)';c.fillStyle='#21191d';c.fillRect(61,68,150,114);
  for(let a of [-1,1])for(let b of [-1,1]){c.beginPath();c.arc(110+a*62,128+b*55,27,0,tau);c.fill()}
  c.beginPath();c.arc(36,126,30,0,tau);c.fill();
  const sg=new T.PlaneGeometry(1.87,1.66,38,33);sg.rotateX(-PI/2);
  const sh=new T.Mesh(sg,new T.MeshBasicMaterial({map:new T.CanvasTexture(shade),transparent:true,depthWrite:false,opacity:.3,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));
  const v=sg.attributes.position;
  for(let i=0;i<v.count;i++){const x=v.getX(i),z=v.getZ(i);v.setY(i,max(terrain(x,z),moundY(x,z))+.009)}
  castle.add(sh);
  let last=-1;
  function update(t,progress=0){
    if(last!==progress){
      let a=ease(progress/.46),b=ease((progress-.24)/.48),d=ease((progress-.58)/.35);
      for(let [o,f] of [[lower,a],[upper,b],[keep,d]]){
        o.visible=f>.006;o.scale.y=max(.001,f);
      }
      sh.visible=a>.01;sh.material.opacity=(a+b)*.148;
      flag.visible=progress>.89;flag.scale.setScalar(ease((progress-.89)/.11));
      last=progress;
    }
    if(flag.visible){
      const p=g.attributes.position;
      for(let i=0;i<p.count;i++){
        const u=g.attributes.uv.getX(i),v=g.attributes.uv.getY(i);
        p.setXYZ(i,-.281*u,(v-.5)*.154*(1-u)-.046*u+.015*u*sin(t*4+u*6),u*(.097+.042*sin(t*5-u*7+v*.7)));
      }
      p.needsUpdate=true;g.computeVertexNormals();flag.position.set(0,.936,-.036);
    }
  }
  update(0,0);return {castle,update,sites};
}

function makeVoley(T,scene,height,cast){
 const {sin,cos,PI,sqrt,hypot,min,max,abs}=Math,clamp=(x,a,b)=>max(a,min(b,x));
 const X=12.25,Z=-6,Y=height(X,Z),R=.119,G=9.81,tx=14.91,ty=height(tx,Z)+.64;
 const V=(x,y,z)=>new T.Vector3(x,y,z);
 const group=new T.Group();group.name='Fútbol tenis de playa';scene.add(group);
 const amber=0xffc331,indigo=0x17376a,rope=0x1e2934,white=0xfffbec,aqua=0x068aa6,steel=0xb0bdc3;
 function mesh(g,m){const o=new T.Mesh(g,m);group.add(o);return o}
 // Batch the supports, ropes, field tapes and the beveled rebound target.
 const p=[],n=[],c=[],ind=[],up=V(0,1,0),cube=new T.BoxGeometry(1,1,1),thick=new T.CylinderGeometry(1,1,1,14),thin=new T.CylinderGeometry(1,1,1,5,1,true);
 function line(a,b,w,col,depth=0){
   const v=b.clone().sub(a),len=v.length(),base=p.length/3;
   const q=new T.Quaternion().setFromUnitVectors(up,v.normalize()),mid=a.clone().lerp(b,.5);
   const g=depth?cube:(w<.019?thin:thick),scale=V(w,len,depth||w),tint=new T.Color(col);
   for(let i=0;i<g.attributes.position.count;i++){
     v.fromBufferAttribute(g.attributes.position,i).multiply(scale).applyQuaternion(q).add(mid);
     p.push(v.x,v.y,v.z);v.fromBufferAttribute(g.attributes.normal,i).applyQuaternion(q);n.push(v.x,v.y,v.z);c.push(tint.r,tint.g,tint.b)
   }
   for(let i=0;i<g.index.count;i++)ind.push(base+g.index.array[i])
 }
 function shade(a,b,width,dark=.72){
   if(!cast)return;
   const project=q=>{
     let h=q.y-height(q.x,q.z);
     for(let j=0;j<2;j++)h=q.y-height(q.x-1.078*h,q.z+.49*h);
     return [q.x-1.078*h,q.z+.49*h]
   };
   const [x,z]=project(a),[u,v]=project(b),len=hypot(x-u,z-v);
   cast((x+u)*.5,(z+v)*.5,.77*len+width*.54,width,dark,Math.atan2(v-z,u-x))
 }
 function support(a,b,w,col){line(a,b,w,col);shade(a,b,w*1.35+.013)}
 for(let side of [-1,1]){
   const z=Z+side*2.5,h=height(X,z),base=V(X,h-.04,z),cap=V(X,Y+1.68,z);
   support(base,cap,.038,steel);
   line(base,V(X,Y+1.23,z),.069,indigo);
   for(let [a,b,col] of [[1.23,1.265,amber],[1.14,1.165,aqua],[1.115,1.127,white],[1.64,1.69,amber]])line(V(X,Y+a,z),V(X,Y+b,z),.071,col);
   shade(base,V(X,Y+1.2,z),.099,.61);
   if(cast)cast(X,z,.17,.17,.94);
   for(let h of [.602,1.443]){
     line(V(X,Y+h-.023,z),V(X,Y+h+.023,z),.055,white);
     line(V(X,Y+h,z),V(X,Y+h,z-side*.16),.008,indigo);
   }
 }
 function top(z){return Y+1.33+.115*((z-Z)/2.4)**2}
 function grid(i,j){
   const z=Z-2.37+i*4.74/40;
   return V(X-.036*sin(PI*i/40)*sin(PI*j/7),top(z)-j*.12,z)
 }
 for(let i=0;i<=40;i++){
   for(let j=0;j<=7;j++){
     const a=grid(i,j);
     if(i<40){
       let b=grid(i+1,j);
       if(j===0||j===7){
         const width=j===0?.066:.04;
         // Double edging on the head and foot bands
         for(let s of [-1,1])line(a.clone().add(V(0,s*width*.26,0)),b.clone().add(V(0,s*width*.26,0)),.018,j===0?amber:indigo,width*.53);
         shade(a,b,width*.91,.69)
       }else{
         line(a,b,.0035,rope);shade(a,b,.014,.22)
       }
     }
     if(j<7){
       const b=grid(i,j+1);
       if(i===0||i===40){line(a,b,.02,amber,.046);shade(a,b,.042)}
       else{line(a,b,.0035,rope);shade(a,b,.015,.21)}
     }
   }
 }
 // Fabric corner loops and sideline tapes follow the actual sand height.
 const tape=(x,z)=>V(x,height(x,z)+.021,z);
 function boundary(x,z,u,v){
   const dx=u-x,dz=v-z,l=hypot(dx,dz),steps=Math.ceil(l/.072);
   const ox=-.025*dz/l,oz=.025*dx/l;
   for(let i=0;i<=steps;i++){
     const x0=x+dx*i/steps,z0=z+dz*i/steps;
     const base=p.length/3;
     for(let side of [-1,1]){
       let a=tape(x0+ox*side,z0+oz*side),k=new T.Color(side<0?0xffcc40:amber);
       p.push(a.x,a.y,a.z);n.push(0,1,0);c.push(k.r,k.g,k.b);
     }
     if(i)ind.push(base-2,base-1,base,base-1,base+1,base);
     if(cast)cast(x0-.006,z0+.003,.064,.035,.31,Math.atan2(dz,dx))
   }
   line(tape(x,z).add(V(0,-.027,0)),tape(x,z).add(V(0,.019,0)),.049,indigo)
 }
 boundary(8.16,-8.39,15.98,-8.39);boundary(15.98,-8.39,15.98,-3.61);
 boundary(15.98,-3.61,8.16,-3.61);boundary(8.16,-3.61,8.16,-8.39);
 // The return shot bounces off a raked practice net rather than empty air.
 const pad=(u,v)=>V(tx+v*.52,ty+v*.46,Z+u*.81);
 for(let s of [-1,1]){
   let foot=tape(tx+.79,Z+s*.81),left=pad(s,-1);
   support(left,pad(s,1),.033,indigo);support(pad(-1,s),pad(1,s),.037,aqua);
   support(foot,pad(s,.92),.025,steel);support(foot,tape(left.x,left.z),.023,steel);
   support(tape(left.x,left.z),left,.024,indigo);
   line(pad(s,.86),pad(s,1),.044,amber);line(pad(s,-1),pad(s,-.86),.044,amber);
   if(cast)cast(foot.x,foot.z,.09,.10,.82)
 }
 for(let i=1;i<22;i++){
   const u=2*i/22-1;line(pad(-1,u),pad(1,u),.006,rope);line(pad(u,-1),pad(u,1),.006,rope);
   shade(pad(u,-1),pad(u,1),.021,.31)
 }
 for(let k=0;k<28;k++){
   const ring=a=>pad(.304*cos(a),.355*sin(a)).add(V(-.011,.013,0));
   line(ring(k*PI/14),ring((k+1)*PI/14),.02,amber)
 }
 const g=new T.BufferGeometry();
 for(let [name,arr] of [['position',p],['normal',n],['color',c]])g.setAttribute(name,new T.Float32BufferAttribute(arr,3));
 g.setIndex(ind);mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
 // Six three-panel faces wrapped around a sphere. Fine channels in the vinyl.
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=256;
 const ctx=canvas.getContext('2d'),img=ctx.createImageData(512,256);
 for(let j=0,b=0;j<256;j++)for(let i=0;i<512;i++){
   const a=(i+.5)*PI/256,d=(j+.5)*PI/256,x=-cos(a)*sin(d),y=cos(d),z=sin(a)*sin(d),ax=abs(x),ay=abs(y),az=abs(z),r=max(ax,ay,az);
   let v=(r===ax?y:r===ay?z:x)/r,edge=1-(ax+ay+az-r-min(ax,ay,az))/r;
   const k=(min(abs(abs(v)-.315),abs(edge))<.015?.56:1)*(.973+.024*cos(i*2.52)*sin(j*2.04));
   const color=abs(v)<.315?[248,246,231]:(v<0?[255,191,22]:[16,93,175]);
   img.data[b++]=color[0]*k;img.data[b++]=color[1]*k;img.data[b++]=color[2]*k;img.data[b++]=255
 }
 ctx.putImageData(img,0,0);
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
 const ball=mesh(new T.SphereGeometry(R,36,24),new T.MeshStandardMaterial({map:tex,roughness:.68}));
 ball.rotation.set(.45,.28,.77);
 const shadowTex=document.createElement('canvas');shadowTex.width=shadowTex.height=64;
 const pen=shadowTex.getContext('2d'),grad=pen.createRadialGradient(32,32,4,32,32,32);
 for(let [k,a] of [[0,1],[.53,.91],[1,0]])grad.addColorStop(k,'rgba(27,26,39,'+a+')');
 pen.fillStyle=grad;pen.fillRect(0,0,64,64);
 const sg=new T.PlaneGeometry(1,1,5,5);sg.rotateX(-PI/2);
 const shadow=mesh(sg,new T.MeshBasicMaterial({map:new T.CanvasTexture(shadowTex),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}));
 const pos=ball.position,vel=V(0,0,0);pos.set(10.19,height(10.19,Z)+R,Z);
 function drawShadow(){
   let h=pos.y-height(pos.x,pos.z),x,z;
   for(let i=0;i<2;i++){x=pos.x-h*1.078;z=pos.z+h*.49;h=pos.y-height(x,z)}
   const size=.405+.066*h,attr=sg.attributes.position;
   shadow.scale.set(1.32*size,1,size);shadow.rotation.y=.43;
   shadow.position.set(x,height(x,z)+.016,z);shadow.material.opacity=clamp(.57-.117*h,.22,.57);
   for(let i=0;i<attr.count;i++){
     const a=attr.getX(i)*1.32*size,b=attr.getZ(i)*size;
     attr.setY(i,height(x+.909*a+.417*b,z-.417*a+.909*b)-shadow.position.y+.016)
   }
   attr.needsUpdate=true
 }
 drawShadow();
 let playerX=8,playerZ=Z,state=0,hits=0,record=0,remaining=0,turn=0,time=0;
 const inside=(x,z)=>x>=6.55&&x<=10.85&&abs(z-Z)<2.52;
 const canReturn=()=>state===2&&pos.x<11.63||state===3;
 function hint(x,z){
   if(!inside(x,z))return null;
   if(state===0)return record?'Sacar · récord '+record:'Sacar · 0 puntos';
   if(canReturn())return 'Devolver · '+hits+(hits===1?' punto':' puntos');
   return null
 }
 function pop(strength){
   if(typeof rustle==='function'&&hypot(playerX-X,playerZ-Z)<9){
     rustle(169,.127,.61*strength);rustle(1010,.077,.115*strength)
   }
 }
 function launch(x,y,z,apex){
   const high=max(pos.y+.085,y+.085,apex);
   let vy=sqrt(2*G*(high-pos.y));
   remaining=(vy+sqrt(2*G*(high-y)))/G;
   vel.set((x-pos.x)/remaining,vy,(z-pos.z)/remaining);
   turn=vel.x<0?-1:1
 }
 function act(){
   if(!inside(playerX,playerZ)||state!==0&&!canReturn())return false;
   if(state===0)hits=0;
   else {hits++;record=max(record,hits)}
   state=1;
   launch(tx-.066,ty+.097,Z+.29*sin(time*1.55),Y+1.96+.13*cos(hits*.91));
   pop(1);return true
 }
 function update(t,dt,x,z){
   playerX=x;playerZ=z;time=t;
   if(!state)return;
   let left=clamp(dt,0,.2);
   while(left>1e-6&&state){
     let h=min(1/60,left);if(state<=2)h=min(h,remaining);
     left-=h;pos.addScaledVector(vel,h);pos.y-=.5*G*h*h;vel.y-=G*h;
     ball.rotation.z-=h*7.6*turn;ball.rotation.x+=vel.z*h*1.83;
     if(state<=2){
       remaining-=h;
       if(remaining>1e-6)continue;
       if(state===1){
         const u=clamp(x+2.19,8.82,10.34),v=Z+clamp((z-Z)*.65+.30*sin(t*1.9),-1.63,1.63);
         launch(u,height(u,v)+R,v,Y+2.13+.12*sin(t));
         state=2;pop(.69);
       }else{
         pos.y=height(pos.x,pos.z)+R;vel.y=abs(vel.y)*.51;vel.x*=.066;vel.z*=.12;state=3;pop(.36)
       }
     }else if(pos.y<=height(pos.x,pos.z)+R&&vel.y<0){
       pos.y=height(pos.x,pos.z)+R;vel.y*=-.31;vel.x*=.49;vel.z*=.47;pop(.16);
       if(vel.y<.48){state=0;hits=0;vel.set(0,0,0)}
       else state=4
     }
   }
   drawShadow()
 }
 function resolve(x,z){
   // Capsule around the mesh, plus the rectangular frame behind the net.
   const q=clamp(z,Z-2.5,Z+2.5),d=hypot(x-X,z-q);
   if(d<.235){if(d<1e-6)x=X-.235;else{x=X+(x-X)*.235/d;z=q+(z-q)*.235/d}}
   if(abs(z-Z)<1.03&&x>tx-.73&&x<tx+1.02){
     let dx=x-tx-.145,dz=z-Z;
     if(.875-abs(dx)<1.03-abs(dz))x=tx+.145+(dx<0?-.875:.875);
     else z=Z+(dz<0?-1.03:1.03)
   }
   return [x,z]
 }
 return {update,act,hint,resolve,best:()=>record,reset(n){record=n;state=hits=remaining=0;pos.set(10.19,height(10.19,Z)+R,Z);drawShadow()}}
}

'use strict';
const T=THREE, {sin,cos,abs,sqrt,pow,max,min,floor,exp,PI,atan2,hypot}=Math,TAU=PI*2;
let seed=902012;
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const range=(a,b)=>a+(b-a)*rand(),sat=x=>min(1,max(0,x)),lerp=(a,b,u)=>a+(b-a)*u,smooth=(a,b,v)=>{let t=sat((v-a)/(b-a));return t*t*(3-2*t)},V=(x,y,z)=>new T.Vector3(x,y,z),$=id=>document.getElementById(id);
const scene=new T.Scene(),camera=new T.PerspectiveCamera(68,1,.025,2100);
const touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0;
const renderer=new T.WebGLRenderer({canvas:$('view'),antialias:true,powerPreference:'high-performance',alpha:false,stencil:false});
renderer.outputColorSpace=T.SRGBColorSpace;
scene.background=new T.Color(0x95bbd4);scene.fog=new T.FogExp2(0xbbcfe0,.0105);
const sunlight=new T.DirectionalLight(0xfff2d9,2.25);sunlight.position.set(.83,.77,-.38);scene.add(sunlight,new T.HemisphereLight(0xe1ecff,0xffdeb5,1.9));
let W,H,hf,ratio,detail=1;
function resize(){
 W=innerWidth;H=innerHeight;ratio=W/H;
 camera.aspect=ratio;camera.fov=lerp(80,57,smooth(.54,1.82,ratio));camera.updateProjectionMatrix();
 hf=Math.tan(camera.fov*PI/360);
 const dpr=min(2.2,devicePixelRatio||1,sqrt((touch?875000:1850000)/(W*H)))*detail;
 renderer.setPixelRatio(dpr);renderer.setSize(W,H,false);
}
resize();window.addEventListener('resize',resize);
function ridge(x,z){return z-5.0-.76*sin(.37*x)-1.18*sin(x*.15+.5)}
function zone(x){return -11.28+.62*sin(.42*x)+.75*sin(.19*x)+.18*cos(1.4*x)}
function gravel(x,z){
 const b=abs(z-zone(x)), r=ridge(x,z);
 return max(smooth(3.7,1.35,b)*(.80+.19*sin(1.42*x+z*.6)),.53*smooth(1.4,.1,abs(r-1.0))*(.6+.4*cos(x*1.3)),smooth(-.4,3.1,-z)*smooth(-15,-12,z)*.17);
}
function height(x,z){
 const q=smooth(-18,-12,z),r=ridge(x,z);
 let h=(z+18)*.056+smooth(-6,1,z)*.015;
 const base=(.077*sin(x*.5+z*.43)+.058*cos(z*.75-.48*x)+.023*cos(x*1.85-z*1.51)+.018*sin(x*2.32+z*2.42)+.007*cos(x*5.61-z*4.86)+.004*sin(z*9.4+x*4.6))*q;
 h+=base*smooth(.8,3.5,hypot(x,z))+(.0017*sin(x*8+z*5)+.002*sin(z*14-x*9))*q;
 h+=smooth(-.6,8.3,r)*(3.81+.52*sin(.52*x+z*.25)+.7*cos(x*.21-.4)+.30*cos(z*1.02+x*.25));
 h+=.035*sin(.34*x+z*.8)*smooth(-9,-15,z);
 if(z>2.5&&abs(x+4.55)<4.2){
  const road=1.29+.23*(z-3.7)+.11*sin(z*.51);
  h=lerp(h,road,smooth(2.5,3.7,z)*smooth(4.2,1.47,abs(x+4.55)));
 }
 return h;
}
function geo(pos,idx,attrs={}){
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));if(idx)g.setIndex(idx);
 for(const [name,[data,k]] of Object.entries(attrs))g.setAttribute(name,new T.Float32BufferAttribute(data,k));
 return g;
}
function planegrid(xs,zs,fn){
 const p=[],idx=[],nx=xs.length;
 for(let j=0;j<zs.length;j++)for(let i=0;i<nx;i++){
   let x=xs[i],z=zs[j],y=fn(x,z);p.push(x,y,z);
   if(i&&j){const k=p.length/3-1;idx.push(k-nx-1,k-1,k-nx,k-nx,k-1,k)}
 }
 return geo(p,idx);
}
function sequence(from,to,n,curve=1){return Array.from({length:n+1},(_,i)=>lerp(from,to,pow(i/n,curve)))}
function mirrored(a){return [...a.slice(1).reverse().map(x=>-x),...a]}
function mesh(geometry,material){let obj=new T.Mesh(geometry,material);scene.add(obj);return obj}
function shad(vertexShader,fragmentShader,extra={},settings={}){return new T.ShaderMaterial({vertexShader,fragmentShader,uniforms:{...U,...extra},...settings})}
const U={clockT:{value:0},shade:{value:new T.Vector4(0,0,0,0)},shaft:{value:new T.Vector4()},bag:{value:1}};
function noiseMap(){
 const n=512,bytes=new Uint8Array(n*n*4),layers=[];
 for(let s=4;s<=n;s*=2){
  const v=Float32Array.from({length:s*s},rand);
  layers.push((x,y)=>{
   x*=s/n;y*=s/n;
   let a=x|0,b=y|0,c=(a+1)&(s-1),d=(b+1)&(s-1),fx=x-a,fy=y-b;
   fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy);
   return lerp(lerp(v[a+b*s],v[c+b*s],fx),lerp(v[a+d*s],v[c+d*s],fx),fy);
  });
 }
 for(let y=0,k=0;y<n;y++)for(let x=0;x<n;x++){
   const a=layers[0](x,y),b=layers[1](x,y),c=layers[2](x,y),d=layers[3](x,y),e=layers[4](x,y),f=layers[5](x,y),g=layers[6](x,y),h=layers[7](x,y);
   bytes[k++]=255*(a*.315+b*.235+c*.165+d*.11+e*.075+f*.05+g*.03+h*.02);
   bytes[k++]=255*(d*.40+e*.26+f*.16+g*.11+h*.07);
   bytes[k++]=255*(f*.42+g*.34+h*.24);bytes[k++]=255*h;
 }
 const t=new T.DataTexture(bytes,n,n);t.generateMipmaps=true;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.wrapS=t.wrapT=T.RepeatWrapping;t.needsUpdate=true;return t;
}
const fogGL=`
float sat(float x){return clamp(x,0.,1.);}
vec3 haze(vec3 col,vec3 p){
 float l=distance(p,cameraPosition);
 float sun=pow(max(0.,dot(normalize(p-cameraPosition),normalize(vec3(.94,.39,-.48)))),4.);
 return mix(col,vec3(.68,.76,.84)+sun*.14,1.-exp(-l*(.0027+sun*.0035)-l*l*.00008));
}
`;
const worldVS=`varying vec3 P;
  void main(){P=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`;
function atmosphere(){
 let sky=mesh(new T.SphereGeometry(1000,48,28),shad(`
 varying vec3 D;
 void main(){D=position; gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);gl_Position.z=gl_Position.w*.999999;}`,`
 varying vec3 D; uniform sampler2D cielo,este,oeste,nubes,noiseTex;uniform float clockT;
 void main(){
 vec3 dir=normalize(D);
 float theta=atan(dir.x,-dir.z),e=asin(clamp(dir.y,-1.,1.));
 float s=sin(theta), c=cos(theta);
 float drift=clockT*.00045;
 float h=clamp(e*1.30+.008,0.,.99);
 vec2 uv=vec2(.5+.77*s+drift,h);
 vec3 center=texture2D(cielo,uv).rgb;
 vec3 east=texture2D(este,vec2(.47+.72*c+drift,h)).rgb;
 vec3 west=texture2D(oeste,vec2(.5-.68*c+drift,h)).rgb;
 vec3 back=texture2D(nubes,vec2(.52-.85*s+drift,h)).rgb;
 vec3 col=mix(mix(back,center,smoothstep(-.5,.5,c)),mix(east,west,smoothstep(-.52,.52,s)),smoothstep(.26,.85,abs(s)));
 vec3 zen=vec3(.205,.405,.706)+.17*texture2D(noiseTex,dir.xz*.7+drift).r;
 col=mix(col,zen,smoothstep(.55,1.17,e));
 vec3 sunDir=normalize(vec3(.92,.77,-.49));
 float sun=max(dot(dir,sunDir),0.);
 col+=vec3(1.,.89,.71)*(.18*pow(sun,7.)+.28*pow(sun,55.)+.8*pow(sun,700.));
 col=mix(vec3(.639,.744,.843)+s*.056,col,smoothstep(-.05,.085,e));
 float island=.0035+.0031*texture2D(noiseTex,vec2(theta*6.,.33)).g-.45*theta*theta;
 col=mix(col,vec3(.37,.445,.48),.67*(1.-smoothstep(island-.001,island+.0008,e))*smoothstep(-.002,.0,e));
 gl_FragColor=vec4(col,1.);}`,{},{side:T.BackSide,depthWrite:false}));
 sky.frustumCulled=false;sky.renderOrder=20;
}
const tideGL=`
 uniform float clockT;uniform sampler2D noiseTex;
 float tide(float x){return .96*sin(clockT*1.08+x*.12+.44*sin(x*.52))+.21*sin(x*.9-clockT*.93)+.22*sin(x*.32+clockT*.83);}
 float front(vec2 p){return p.y+18.-tide(p.x);}
`;
function ocean(){
 const xs=mirrored([...sequence(0,34,116),...sequence(34,1250,34,2.5).slice(1)]);
 const zs=[...sequence(0,27,117),...sequence(27,1400,53,2.45).slice(1)].map(z=>-15.3-z).reverse();
 const g=planegrid(xs,zs,()=>0);
 const water=mesh(g,shad(tideGL+`
 varying vec3 P;
 varying float crest;
 varying float swell;
 void main(){
 vec2 p=position.xz; float d=-p.y-18.;
 float n=texture2D(noiseTex,p*.080+vec2(.015,-.023)*clockT).r-.5;
 float phase=p.y*1.16-clockT*1.75+sin(p.x*.32+p.y*.38)*.42+.58*n+sin(p.x*.73-p.y*.25)*.18;
 float a=sin(phase);
 crest=smoothstep(.48,1.,a);
 swell=sin(p.y*.66-clockT*1.24+.15*p.x+1.45*n);
 float wave=(a*.105+.09*crest+.074*swell+n*.25)*smoothstep(1.3,6.8,d);
 wave+=.034*sin(p.y*3.1+clockT*2.+p.x*.9)*smoothstep(.3,3.,d);
 wave*=1.-smoothstep(70.,207.,d);
 P=vec3(p.x,.056*tide(p.x)*(1.-smoothstep(.0,4.7,d))+wave,p.y);
 gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }`,tideGL+reflectGL+fogGL+`
 uniform sampler2D agua,espuma;
 varying vec3 P;varying float crest;varying float swell;
 void main(){
 vec2 p=P.xz;float t=clockT;float d=-p.y-18.;float r=length(P-cameraPosition);
 vec3 dir=normalize(P-cameraPosition);
 vec4 n=texture2D(noiseTex,p*vec2(.061,.142)+vec2(.009,-.033)*t);
 vec4 a=texture2D(noiseTex,p*vec2(.117,.275)+vec2(.017,-.077)*t+n.r*.016);
 vec4 b=texture2D(noiseTex,p*vec2(.29,.45)+vec2(-.047,-.033)*t+a.r*.018);
 float k=(a.g-.5)*.53+(n.g-.5)*.4+(b.g-.5)*.32;
 float row=front(p)+(a.r-.5)*.44+(b.g-.5)*.2;
 float fres=pow(1.-sat(-dir.y),3.0);
 vec3 col=mix(vec3(.285,.407,.43),vec3(.375,.509,.605),fres);
 float rise=smoothstep(0.,14.,d);
 col=mix(vec3(.56,.616,.656),col, .24+.76*rise);
 col+=(.09*crest-.039*swell+k*.63+.053*(a.r-.5)+P.y*.21);
 vec2 uv=vec2(p.x*.065+t*.007+n.r*.02,.05+.55*(.5+.5*sin(.78*p.y-1.1*t))+k*.05);
 col=mix(col,texture2D(agua,uv).rgb,.13+.13*rise);
 float shimmer=pow(sat(dot(normalize(vec3(dir.x,0.,dir.z)),normalize(vec3(.91,0.,-.48)))),7.);
 col+=vec3(.86,.95,1.)*(.05+.69*shimmer)*smoothstep(.17,.33,k+(b.b-.5)*.25);
 col+=shimmer*vec3(1.,.89,.72)*(.15+smoothstep(.155,.29,k)*1.3);
 float foam=smoothstep(.7,1.19,crest+(a.g-.5)*.88+.21*swell+(b.b-.5)*.5)*smoothstep(1.7,4.5,d);
 float froth=1.-smoothstep(.10,.94+max(.0,.46*n.r),abs(row));
 float edge=1.-smoothstep(.027,.21,abs(row+.06));
 float f=clamp(foam+.94*edge+froth*sat((b.b+a.g*.85+n.g*.8-.8)*1.57),0.,1.);
 vec3 bubbles=vec3(.908,.933,.925)+.22*(b.b-.5)+.15*(a.g-.5);
 col=mix(col,bubbles,f);
 vec3 env=reflectScene(vec3(p.x,0.,p.y),vec2(k*.046,k*.065+.021*(a.r-.5)),col); col=mix(col,env,(.16+.27*fres)*(1.-.94*f)*(1.-smoothstep(4.,20.,d)));
 float faraway=smoothstep(19.,65.,d);
 float ey=max(.32,cameraPosition.y);
 float seaV=clamp(-dir.y*16.9/ey,0.,.325)*1.44;
 vec2 farUV=vec2(atan(dir.x,-dir.z)*2.12+.43+.014*sin(t*.48+dir.x*6.),.976-seaV+.022*(n.r-.5));
 vec3 distant=texture2D(agua,farUV).rgb*vec3(.91,.975,1.02);
 distant+=.13*shimmer+.16*k+.1*(n.g-.5);
 col=mix(col,distant,faraway*.86);
 gl_FragColor=vec4(col,1.);
 }`));
 drawMain.push(water);
}
const reflection=new T.WebGLRenderTarget(640,400,{depthBuffer:true,minFilter:T.LinearFilter,magFilter:T.LinearFilter});
const mirrorCam=new T.PerspectiveCamera(),refVP=new T.Matrix4();
U.mirror={value:reflection.texture};U.refVP={value:refVP};
let drawMain=[];
const reflectGL=`
 uniform sampler2D mirror;uniform mat4 refVP;
 vec3 reflectScene(vec3 point,vec2 wave, vec3 base){
   vec4 v=refVP*vec4(point,1.);
   vec2 uv=v.xy/v.w*.5+.5+wave;
   float w=smoothstep(.0,.035,min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y)))*step(.0,v.w);
   return mix(base,texture2D(mirror,clamp(uv,.003,.997)).rgb,w);
 }`;
function mirrorPass(){
 const v=camera.getWorldDirection(new T.Vector3());v.y*=-1;
 mirrorCam.projectionMatrix.copy(camera.projectionMatrix);
 mirrorCam.position.copy(camera.position);mirrorCam.position.y*=-1;
 mirrorCam.up.set(0,1,0).applyQuaternion(camera.quaternion);mirrorCam.up.y*=-1;
 mirrorCam.lookAt(v.add(mirrorCam.position));mirrorCam.updateMatrixWorld();
 refVP.multiplyMatrices(mirrorCam.projectionMatrix,mirrorCam.matrixWorldInverse);
 let a=reflection.width,b=reflection.height,s=min(1,648/max(W,H));if(a!=Math.ceil(W*s)||b!=Math.ceil(H*s))reflection.setSize(Math.ceil(W*s),Math.ceil(H*s));
 for(const obj of drawMain){obj.userData.reflectVis=obj.visible;obj.visible=false}
 renderer.setRenderTarget(reflection);renderer.render(scene,mirrorCam);renderer.setRenderTarget(null);
 for(const obj of drawMain)obj.visible=obj.userData.reflectVis;
}
const casterGL=`
 uniform vec4 shade,shaft;uniform float bag;
 float segmentDist(vec2 v,vec2 a,vec2 b){
   vec2 d=b-a;return length((v-a)-d*clamp(dot(v-a,d)/max(dot(d,d),.00001),0.,1.));
 }
 float parasol(vec2 p){
  vec2 a=p-shade.xy;
  float angle=atan(a.y,a.x);
  float d=length(a)*(.985-.041*cos(angle*8.)+.018*sin(angle*3.));
  float can=(1.-smoothstep(shade.z*.89-.03,shade.z+.045,d))*smoothstep(.07,.41,shade.z);
  float delta=segmentDist(p,shaft.xy,shaft.zw);
  float pole=(1.-smoothstep(.006,.029+bag*.065,delta))*(1.-.13*bag);
  float bagAO=(1.-smoothstep(.047,.122,segmentDist(p,vec2(-.85,.032),vec2(.77,.032))))*bag;
  return max(max(.98*can,pole*.87),bagAO);
 }`;
let castCtx,markTex;
const shadowW=4096,shadowH=2048,span=72;
function setupMap(){
 const canvas=document.createElement('canvas');canvas.width=shadowW;canvas.height=shadowH;
 castCtx=canvas.getContext('2d',{alpha:false});castCtx.fillStyle='#fff';castCtx.fillRect(0,0,shadowW,shadowH);
 const t=new T.CanvasTexture(canvas);t.flipY=false;t.anisotropy=4;U.contact={value:t};
 const grad=document.createElement('canvas');grad.width=grad.height=64;
 const c=grad.getContext('2d');const gradient=c.createRadialGradient(32,32,1,32,32,32);
 for(const [i,a] of [[0,1],[.45,.96],[.65,.81],[.82,.29],[1,0]])gradient.addColorStop(i,'rgba(0,0,0,'+a+')');
 c.fillStyle=gradient;c.fillRect(0,0,64,64);markTex=grad;
}
function cast(x,z,dx,dz,alpha,angle=0){
 if(abs(x)>35.85||abs(z+2)>17.80)return;
 let c=castCtx,scale=shadowW/span;
 c.setTransform(scale,0,0,scale,shadowW/2+x*scale,shadowH/2+(z+2)*scale);c.rotate(angle);c.globalAlpha=alpha;c.drawImage(markTex,-dx,-dz,dx*2,dz*2);
}
function sand(){
 const xs=mirrored([...sequence(0,25,122),...sequence(25,110,58,1.36).slice(1),250,600]);
 const zs=[-850,-300,-110,-57,-40,...sequence(-24,16,172),...sequence(16.2,80,55,1.33),210,560];
 const terrain=planegrid(xs,zs,height);terrain.computeVertexNormals();
 let zones=[];const a=terrain.attributes.position;
 for(let i=0;i<a.count;i++){let x=a.getX(i),z=a.getZ(i);zones.push(gravel(x,z),ridge(x,z))}
 terrain.setAttribute('density',new T.Float32BufferAttribute(zones,2));
 let land=mesh(terrain,shad(`
 varying vec3 P, N; varying vec2 area; attribute vec2 density;
 void main(){P=position;N=normal;area=density;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,
 tideGL+casterGL+reflectGL+fogGL+`
 varying vec3 P,N;varying vec2 area;
 uniform sampler2D arena,huellas,grava,contact;
 void main(){
  vec2 p=P.xz;
  vec4 n=texture2D(noiseTex,p*.083);
  vec4 a=texture2D(noiseTex,p*.34);
  vec4 b=texture2D(noiseTex,p*2.8);
  vec2 warp=(n.rg-.5)*.13+(a.rg-.5)*.027;
  vec2 q=(p+warp);
  vec3 sand1=texture2D(arena,q*vec2(.42,.80)).rgb;
  vec3 sand2=texture2D(huellas,mat2(.35,-.46,.19,.86)*q+.27).rgb;
  vec3 grit=texture2D(grava,vec2(.44,.86)*q).rgb;
  vec3 col=mix(sand1,sand2,smoothstep(.27,.74,n.r));
  col*=vec3(1.075,1.04,.992);
  col+=(a.r-.5)*.131+(b.g-.5)*.17+(b.a-.5)*.09+(n.r-.5)*.205;
  col+=.04*(1.-smoothstep(1.,6.,area.y));
  float stones=smoothstep(.32,.86,area.x+.53*(n.g-.5));
  col=mix(col,grit,.67*stones);
  float sun=dot(normalize(N),normalize(vec3(.83,.77,-.38)));
  col*=.81+.277*sun;
  vec2 uv=(p+vec2(0.,2.))/vec2(72.,36.)+.5;
  float occ=texture2D(contact,uv).r;
  float wet=1.-smoothstep(-16.,-13.7,P.z+(n.r-.5)*1.16);
  vec3 eye=normalize(P-cameraPosition);
  if(wet>.001){
    float delta=front(p);
    float film=1.-smoothstep(-17.,-15.5,p.y+(n.r-.5)*1.40);
    vec3 refl=reflectScene(P,vec2(n.g-.5,a.g-.5)*vec2(.002,.006),vec3(.606,.716,.816));
    float fres=pow(1.-sat(-eye.y),2.);
    col=mix(col,col*vec3(.655,.633,.652),wet);
    col=mix(col,refl,film*(.235+.54*fres));
    col+=wet*.03;
    col+=.12*film*pow(sat(dot(eye,normalize(vec3(1.,-.21,-.46)))),12.);
  }
  col*=mix(vec3(.435,.457,.515),vec3(1.),occ);
  col*=mix(vec3(1.),vec3(.51,.565,.695),parasol(p));
  gl_FragColor=vec4(haze(col,P),1.);
 }`));
 drawMain.push(land);
}
const stoneObjects=[];
function pebbles(){
 const styles=[0x98836b,0x817469,0xb2a28b,0x987a61,0x766b60,0x555458,0x827f77,0x666864,0xbaafa0,0x918879,0x897564,0x969899,0xccbb9d,0x81796e,0xa4987d,0xbba281,0xc0b098,0x575d5a];
 const mat=shad(`
 varying vec3 P,stoneTint,normalVS;varying float underside;
 void main(){
  vec3 c=instanceMatrix[3].xyz;
  vec3 v=position;
  vec3 n=normalize(mix(normal,position,.72));
  float seed=dot(c,vec3(8.36,1.8,-3.32));
  v=sign(v)*pow(abs(v),vec3(.82));
  v*=1.+.066*sin(seed+v.x*3.6+v.y*2.3)+.042*sin(seed*2.9+v.z*4.1-v.y*4.6);
  v.xz+=vec2(.095*sin(seed)*v.y,.089*cos(seed)*v.x);
  v.y+=.118*v.z*cos(seed*.56);
  P=(instanceMatrix*vec4(v,1.)).xyz;
  underside=smoothstep(-.16,.56,v.y);
  mat3 m=mat3(instanceMatrix);
  n/=vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2]));
  normalVS=normalize(m*n);
  stoneTint=instanceColor;
  gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }`,casterGL+fogGL+`
 varying vec3 P,stoneTint,normalVS;varying float underside;
 uniform sampler2D noiseTex,grava;
 void main(){
  vec2 uv=P.xz+P.y*vec2(.49,.62);
  vec4 m=texture2D(noiseTex,uv*1.12);
  vec4 n=texture2D(noiseTex,uv*5.76);
  vec3 img=texture2D(grava,uv*vec2(.88,1.98)).rgb;
  vec3 N=normalize(normalVS+(n.gba-.5)*.39+(m.gba-.5)*.29);
  vec3 L=normalize(vec3(.83,.77,-.38));
  float lambert=max(dot(N,L),0.);
  float gloss=pow(max(dot(normalize(cameraPosition-P),reflect(-L,N)),0.),20.);
  vec3 base=stoneTint*(.92+.22*m.r+.32*(n.r-.5))+.29*(img-.5)+.27*(m.r-.5)+.09*(n.g-.5);
  base=mix(base,vec3(.86,.777,.662),.086+.063*underside);
  vec3 col=base*(vec3(.60,.626,.683)+lambert*vec3(.623,.56,.46))*(.67+.33*underside)+gloss*.057;
  col*=1.-parasol(P.xz)*.40;
  gl_FragColor=vec4(haze(col,P),1.);
 }`);
 const batches={};
 function one(x,z,r,burial){
   if(z>3.3&&abs(x+4.55)<1.56||hypot(x-4,z+4.4)<1||abs(x-12)<4.52&&abs(z+6)<2.65)return;
   if(z>-1.37&&z<1.51&&x>-2.8&&x<1.59)return;
   const y=height(x,z),rx=r,rz=r*range(.47,1.04),ry=r*range(.30,.78),angle=rand()*PI;
   const id=[floor((x+4)/9),r>.081&&abs(x)<21?1:0,z<-6?0:1].join('/');
   if(!batches[id])batches[id]=[];
   const tint=new T.Color(styles[floor(rand()*styles.length)]).convertLinearToSRGB().multiplyScalar(range(.868,1.15));
   batches[id].push({x,y:y-ry*burial,z,rx,ry,rz,angle,tint});
   cast(x-.55*ry,z+.27*ry,rx*1.45+.014,rz*1.44+.017,.97,-angle);
   cast(x-.94*ry,z+.52*ry,rx*1.25,rz*1.26,.44,-angle);
 }
 for(let i=0;i<3410;i++){
   const x=range(-42,42),z=range(-15.85,6.2);
   if(z<-14.5&&rand()<.63)continue;
   const r=(.021+.115*pow(rand(),2.36))*(.72+smooth(-1,-7,z)*.30);
   one(x,z,r,range(.03,.55));
 }
 for(let i=0;i<9650;i++){
   let x=range(-37,37),z=zone(x)+(rand()+rand()+rand()-1.5)*2.62;
   if(gravel(x,z)<.4&&rand()<.65)continue;
   one(x,z,.021+.079*pow(rand(),1.58),range(-.31,.31));
 }
 for(let k=0;k<75;k++){
   let x=range(-32,32),z=range(-12.8,4.0); if(x<2&&x>-2&&z>-4)continue;
   for(let i=0;i<25;i++)one(x+range(-.65,.65),z+range(-.21,.21),range(.013,.057),range(.04,.6));
 }
 for(let k=-6;k<=6;k++){
  let x=k*5+range(-1,1),z=6+.76*sin(.37*x)+1.18*sin(x*.15+.5);
  for(let j=0;j<121;j++)one(x+range(-1.96,1.96),z+range(-.87,.87),.039+.15*pow(rand(),2),range(-.06,.57));
 }
 const tmp=new T.Object3D(),geos=[new T.IcosahedronGeometry(1,0),new T.IcosahedronGeometry(1,1)];
 for(const id in batches){
  const data=batches[id],obj=new T.InstancedMesh(geos[Number(id.split('/')[1])],mat,data.length);
  data.forEach(({x,y,z,rx,ry,rz,angle,tint},i)=>{
   tmp.position.set(x,y,z);tmp.rotation.set(range(-.16,.16),angle,range(-.15,.15),'YXZ');tmp.scale.set(rx,ry,rz);tmp.updateMatrix();
   obj.setMatrixAt(i,tmp.matrix);obj.setColorAt(i,tint);
  });
  obj.computeBoundingSphere();scene.add(obj);stoneObjects.push(obj);drawMain.push(obj);
 }
}
function dunes(){
 let ps=[],cs=[],bends=[],ind=[];
 for(let i=0;i<1160;i++){
   let x=range(-56,56),z=range(6,17);if(abs(x+4.55)<1.82||ridge(x,z)<range(.1,5.2))continue;
   const len=range(.12,.52),pal=[[.41,.415,.25],[.63,.56,.39],[.49,.505,.312],[.55,.53,.36],[.71,.65,.47]][floor(rand()*5)];
   cast(x-.085,z+.03,.39,.19,.28,-.22);
   for(let j=0;j<15;j++){
     let a=x+range(-.15,.15),c=z+range(-.1,.1),h=height(a,c)-.035,y=len*range(.45,1.27),r=rand()*TAU,l=range(.016,.22),dx=cos(r)*l-.058,dz=sin(r)*l,wi=range(.004,.013),s=ps.length/3;
     for(let k=0;k<3;k++){
      let t=k*.5;
      for(let f of [-1,1]){
       ps.push(a+dx*t*t+wi*f*(1-t*.98),h+y*t,c+dz*t*t+wi*f*cos(r)*(1-t));
       cs.push(...pal.map(n=>n*(.52+.72*t)*range(.92,1.1)));bends.push(t*t);
      }
      if(k<2){let b=s+k*2;ind.push(b,b+1,b+2,b+1,b+3,b+2)}
     }
   }
 }
 mesh(geo(ps,ind,{tint:[cs,3],bend:[bends,1]}),shad(`
 uniform float clockT;attribute vec3 tint;attribute float bend; varying vec3 C;
 void main(){vec3 p=position;p.x+=bend*.047*sin(clockT*2.+p.x*.85+p.z*.7);C=tint;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,`varying vec3 C;void main(){gl_FragColor=vec4(C,1.);}`,{},{side:T.DoubleSide}));
 for(let i=0;i<5;i++){
  let x=i*1.85-1.67,z=12.4,h=height(x,z);
  let pole=mesh(new T.CylinderGeometry(.019,.029,2.45,7),new T.MeshStandardMaterial({color:0x776857}));pole.position.set(x,h+1.17,z);
  const flag=mesh(new T.PlaneGeometry(.68,.45,16,3),shad(`uniform float clockT;void main(){vec3 p=position;p.z+=uv.x*(.12*sin(clockT*5.+uv.x*6.+modelMatrix[3].x));p.y-=uv.x*.11;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,`void main(){gl_FragColor=vec4(.12,.32,.56,1.);}`,{},{side:T.DoubleSide}));flag.position.set(x+.34,h+2.01,z);
 }
}

let garita,picnic,voley,fauna,bajada,buoy;
let pause=false,inTown=false,swim=0,build=0,building=false,checkpoint=0,bannerUntil=-1,focusAction='',noticeUntil=0, lastHud='',nearVolley=false,swam=false,made=false,visited=false,climbed=false,finish=false,remote=null,linkState='local',sent=-2;
const others=new Map(),saveKey='luma.orilla.v2';
const targets=[
 ['Sombrilla',0,2.4,0,-.21],['Orilla',.5,-16.8,0,-.16],['Boya',0,-25.45,0,-.06],['Castillo',4,-2.1,0,-.47],['Cancha',8,-6,-PI*.5,-.13],['Guardavidas',-7.08,-2.3,PI*.5,.16],['Pasarela',-4.55,2.55,PI,.13],['Rambla y plaza',-4.55,15.3,PI,-.1]
];
const itinerary=[
 ['Abrí la sombrilla',0,0,'Sombrilla'],['Llegá al agua',0,-18,'Orilla'],['Nadá hasta la boya',0,-28,'Boya'],['Armá el castillo',4,-4.4,'Castillo'],['Devolvé la pelota',8,-6,'Cancha'],['Subí a la casilla',-7.48,-2.3,'Escalera'],['Cruzá la pasarela',-4.55,4.1,'Pasarela'],['Paseá con Kiri',-4.55,15.65,'Rambla']
];
const achieved=()=>[opened,won,swam,made,visited,climbed,finish,inTown];
function saveRun(){
 try{localStorage.setItem(saveKey,JSON.stringify({flags:achieved().slice(0,7),record:voley?.best()||0}))}catch{}
}
function restore(){
 try{
 const obj=JSON.parse(localStorage.getItem(saveKey)||'{}');
 if(!Array.isArray(obj.flags)||obj.flags.length!==7||obj.flags.some(v=>typeof v!=='boolean'))return;
 [opened,won,swam,made,visited,climbed,finish]=obj.flags;
 progress=opened?1:0;build=made?1:0;
 voley.reset(Number.isSafeInteger(obj.record)&&obj.record>0&&obj.record<1e6?obj.record:0);
 if(opened){z=max(2.77,1.57/(hf*ratio));pitch=-.062;reach=camHeight=1.47}
 }catch{}
}
function chart(){
 const c=$('chart').getContext('2d');c.fillStyle='#e0c698';c.fillRect(0,0,860,210);
 c.fillStyle='#6e9478';c.beginPath();c.moveTo(0,210);for(let i=0;i<=860;i++)c.lineTo(i,175+6*sin(i*.038)+7*cos(i*.013));c.lineTo(860,210);c.fill();
 c.fillStyle='#478c9c';c.beginPath();c.moveTo(0,0);for(let i=0;i<=860;i++)c.lineTo(i,78+3*cos(i*.04));c.lineTo(860,0);c.fill();c.strokeStyle='#edf9ec';c.lineWidth=4;c.stroke();
 c.fillStyle='#fff6de';c.fillRect(350,151,20,59);c.fillStyle='#f8faf6';c.font='bold 19px sans-serif';c.fillText('RÍO DE LA PLATA',26,45);
 c.fillStyle='#14394a';c.font='bold 19px sans-serif';c.fillText('Casilla',182,134);c.fillText('Cancha',565,117);c.fillText('Castillo',464,150);
 const px=u=>430+u*15.2,py=v=>139+3.47*v;
 for(let [a,b] of [[0,0],[-13,-1],[8,-6],[4,-4.4],[0,-28]]){c.beginPath();c.arc(px(a),py(b),6,0,TAU);c.fill()}
 c.save();c.translate(max(14,min(846,px(x))),max(18,min(190,py(z))));c.rotate(-yaw);c.fillStyle='#ef6838';c.lineWidth=4;c.strokeStyle='white';c.beginPath();c.moveTo(0,-18);c.lineTo(13,14);c.lineTo(0,8);c.lineTo(-13,14);c.closePath();c.fill();c.stroke();c.restore();
}
function hint(msg,seconds=3){$('reminder').textContent=msg;$('reminder').hidden=false;noticeUntil=time+seconds}
function setPause(on){
 if(inTown||!ready)return;pause=on;clear();vx=vz=0;$('pause').hidden=!on;prev=0;
 if(ac)mix.gain.setTargetAtTime(silent?0:on?.18:.86,ac.currentTime,.045);
 if(on){chart();[...$('coastGrid').children].forEach((btn,i)=>btn.classList.toggle('done',achieved()[i]));$('resume').focus()}
}
function warp(i){
 if(opening){opening=false;progress=1;opened=true;endAt=-1}
 const [name,a,b,l,p]=targets[i];x=a;z=b;yaw=l;pitch=p;camHeight=reach=i===0?1.29:1.53;vx=vz=0;run=0;swim=smooth(-19,-23,z);
 if(i===0&&opened){z=max(2.77,1.57/(hf*ratio));pitch=-.05}
 lastReflect=-5;lastHud='';bannerUntil=-1;setPause(false);start();
 const tips=['','Caminá mar adentro para nadar.','Nadá hacia la boya naranja.','Tocá el balde para construir.','Devolvé la pelota antes del segundo pique.','Subí por la escalera de madera.','Seguí las tablas hacia la rambla.','Tocá el destino para seguir con Kiri.'];
 if(i===7||i===3||i===4||i===0){noticeUntil=0;$('reminder').hidden=true}else if(tips[i])hint(tips[i],2.9);
}
function travel(where=''){
 if(inTown||!ready)return;
 setPause(false);saveRun();inTown=true;clear();if(ac)ac.suspend();if(remote)disconnect();
 const iframe=document.createElement('iframe');iframe.id='town';iframe.title='Los Titanes con Kiri';iframe.setAttribute('allow','fullscreen; camera; microphone; autoplay');iframe.setAttribute('allowfullscreen','');
 iframe.srcdoc=townSource(where);document.body.appendChild(iframe);iframe.focus();
}
function backToBeach(){
 if(!inTown)return;
 $('town')?.remove();inTown=false;prev=0;clear();if(ac&&!silent)ac.resume().catch(()=>{});resize();lastReflect=-3;lastHud='';
 if(z>12){yaw=0;pitch=-.23;z=15.15;x=-4.55}
 hint('De vuelta en la playa',2);
}
function firstMissing(){let i=achieved().indexOf(false);return i<0?7:i}
function progressHud(){
 let i=firstMissing();checkpoint=i;
 if(playing&&noticeUntil<time)$('reminder').hidden=true;
 if(i===5&&x<-7.52&&abs(z+2.3)<.76){itinerary[5][1]=-11.5;itinerary[5][3]='Terraza'}else{itinerary[5][1]=-7.48;itinerary[5][3]='Escalera'}
 if(i===6&&abs(x+4.55)<1.43&&z>3.7){itinerary[6][2]=15.25}else itinerary[6][2]=4.1;
 let [txt,tx,tz,label]=itinerary[i],angle=atan2(tx-x,z-tz)+yaw;
 const show=time>bannerUntil&&!opening;
 if(show&&lastHud!==txt){goal(i===7?'LOS TITANES':'MISIÓN 0'+(i+1),txt);lastHud=txt}
 $('track').hidden=!show||(!opened&&actVisible)||(!playing&&i===0)||hypot(tx-x,tz-z)<2.1||nearVolley||focusAction==='castle'||focusAction==='town'||building;
 $('needle').style.transform='rotate('+angle+'rad)';$('direction').textContent=label+' · '+Math.ceil(hypot(tx-x,tz-z))+' m';
 $('mission').dataset.sombrilla=opened?'abierta':'cerrada';
 if(remote)$('peers').textContent=(linkState==='online'?'En línea':linkState==='connecting'?'Conectando':'Local')+' · '+(others.size+1);
}
function done(n,msg){
 saveRun();lastHud='';
 if(!opening){bannerUntil=time+2.6;goal('MISIÓN 0'+n+'   ✓',msg)}
}
function commonAction(){
 if(focusAction==='town'){travel('rambla');return true}
 if(focusAction==='castle'){if(!made&&!building){building=true;rustle(720,.55,.24);rustle(1300,.4,.17,.31)}return true}
 if(focusAction==='volley'){if(voley.act()&&voley.best()>0){if(!visited){visited=true;done(5,'¡Buena devolución!')}else saveRun()}return true}
 return false;
}
function activities(dt){
 if(!won&&opened&&z<-17.82){won=true;feedback=time;done(2,'Llegaste a la orilla')}
 if(!swam&&hypot(x,z+28)<1.85&&z<-24){swam=true;done(3,'¡Llegaste a la boya!')}
 if(building){
  let before=build;build=min(1,build+dt*.45);
  if(before<.48&&build>=.48)rustle(675,.41,.21);
  if(build===1){building=false;made=true;done(4,'Castillo listo')}
 }
 if(!climbed&&x<-10.77&&Number.isFinite(garita.floor(x,z))){climbed=true;done(6,'En la terraza')}
 if(!finish&&z>14.35&&abs(x+4.55)<1.25){finish=true;done(7,'Llegaste a la rambla')}
 garita.update(time);picnic.update(time,build);fauna(time,x,z);voley.update(time,dt,x,z);buoy(time);updateOnline();
 let target=V(0,height(0,0)+(opened?.93:.142),0).project(camera),d=hypot(x,z);
 let label=(opened?'Cerrar':'Abrir')+' sombrilla',name='umbrella',fixed=false;
 actVisible=!opening&&d<3.15&&target.z<1&&target.z>0&&abs(target.x)<.98&&abs(target.y)<1.03&&(!opened||d<1.9&&time>bannerUntil);
 const ball=voley.hint(x,z),inside=x>6.54&&x<10.86&&abs(z+6)<2.52;
 if(inside&&!nearVolley&&H>520)hint('Tocá Devolver antes del segundo pique.',2.5);
 nearVolley=inside;
 if(ball){actVisible=fixed=true;name='volley';label=ball}
 else if(!made&&!building&&hypot(x-4,z+4.4)<2.86){
   target=V(4,height(4,-4.4)+.44,-4.4).project(camera);actVisible=true;fixed=target.z>=1||abs(target.x)>.61||abs(target.y)>.68;name='castle';label='Armar castillo'
 }else if(z>12.8&&abs(x+4.55)<1.24){actVisible=fixed=true;name='town';label='Ir a la rambla con Kiri'}
 focusAction=actVisible?name:'';
 if(actVisible){
   mark.style.left=fixed?'50%':max(90,min(W-90,W*(.5+target.x*.5)))+'px';mark.style.top=fixed?'84%':max(110,min(H-27,H*(.5-target.y*.5)))+'px';
   mark.querySelector('i').hidden=mark.querySelector('b').hidden=fixed;
   $('act').textContent=label+(touch?'':'  ·  E');
 }
 mark.style.opacity=actVisible?'1':'0';progressHud();
}
function disconnect(){
 remote?.leave();remote=null;
 for(const id of others.keys())removeFriend(id);
 $('join').textContent='Jugar en línea';$('peers').hidden=true;
}
function removeFriend(id){
 const p=others.get(id);if(!p)return;
 p.obj.removeFromParent();p.obj.traverse(c=>{c.geometry?.dispose();c.material?.dispose()});others.delete(id)
}
function connect(){
 const id=crypto.getRandomValues(new Uint32Array(4)).join('');
 remote=kiriNet(id,(key,m)=>{
   if(!remote)return;
   if(m.type==='bye')return removeFriend(key);
   if(m.type!=='beach'||![m.x,m.z,m.a,m.v].every(Number.isFinite)||abs(m.x)>35||m.z>18||m.z<-42||abs(m.v)>4||abs(m.a)>7)return;
   let p=others.get(key);
   if(!p){
    if(others.size>=9)return;
    const obj=makeFox({remote:true,hat:'goggles',shirt:[0x14516f,0xb04a2a,0x00866c,0x63378e][parseInt(key.slice(-1),10)%4||0]});
    p={obj,px:m.x,pz:m.z,a:m.a};others.set(key,p);scene.add(obj);
   }
   Object.assign(p,{x:m.x,z:m.z,r:m.a,v:m.v,at:performance.now()});
 },s=>{linkState=s});
 remote.join('ORILLA2');$('join').textContent='Salir de la sala';$('peers').hidden=false;
}
function updateOnline(){
 if(!remote)return;
 if(time-sent>.104){sent=time;remote.send({type:'beach',x,z,a:atan2(-sin(yaw),-cos(yaw)),v:hypot(vx,vz)})}
 for(const [id,p] of others){
  if(performance.now()-p.at>7200){removeFriend(id);continue}
  p.px=lerp(p.px,p.x,.34);p.pz=lerp(p.pz,p.z,.34);p.a+=atan2(sin(p.r-p.a),cos(p.r-p.a))*.35;
  const water=p.pz<-21,h=water?-.54+.13*sin(time*1.72):max(height(p.px,p.pz),bajada.floor(p.px,p.pz),garita.floor(p.px,p.pz));
  p.obj.position.set(p.px,h,p.pz);p.obj.rotation.y=p.a;p.obj.visible=hypot(x-p.px,z-p.pz)>.62;
  p.obj.userData.animate(time,p.v*2.6,false,water?'swim':'');
 }
}
targets.forEach(([name],i)=>{const btn=document.createElement('button');btn.textContent=name;btn.dataset.num='0'+(i+1);btn.onclick=()=>warp(i);$('coastGrid').append(btn)});
$('travel').onclick=()=>setPause(true);$('resume').onclick=()=>setPause(false);
$('join').onclick=()=>{if(remote)disconnect();else connect();setPause(false);start()};
$('again').onclick=()=>{opened=building=opening=swam=won=made=visited=climbed=finish=false;progress=build=0;endAt=-1;bannerUntil=-1;lastHud='';voley.reset(0);try{localStorage.removeItem(saveKey)}catch{}warp(0)};
$('returnLuma').onclick=()=>{if(parent!==window)parent.postMessage('luma-back',location.origin);else location.href='https://nicocamarao.github.io/luma-digi-arcade/luma/'};
$('titanes').onclick=()=>travel();

let lastReflect=-3,lastYaw=-4,lastPitch=-4;
let umbrella,walkers,ready=false,playing=false,silent=false,ac,mix,waves,noise;
const view=$('view'),mark=$('mark'),keys={},hands=new Map();
let x=0,z=2.4,yaw=0,pitch=-.21,camHeight=1.29,reach=1.29,vx=0,vz=0,time=0,dist=0,phase=0,run=0,tapAt=-1,progress=0,opening=false,opened=false,endAt=-1,won=false,feedback=0,prev=0,actVisible=false;
function sound(enable=true){
 silent=!enable;
 if(!ac&&enable)try{
  ac=new (window.AudioContext||window.webkitAudioContext)();mix=ac.createGain();mix.connect(ac.destination);
  noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);
  let buf=noise.getChannelData(0);for(let i=0;i<buf.length;i++)buf[i]=Math.random()*2-1;
  let wind=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();
  wind.buffer=noise;wind.loop=true;f.type='lowpass';f.frequency.value=330;g.gain.value=.085;wind.connect(f).connect(g).connect(mix);wind.start();
  waves=ac.createGain();waves.gain.value=.63;waves.connect(mix);
  const bytes=Uint8Array.from(atob(WAVE),c=>c.charCodeAt(0));
  ac.decodeAudioData(bytes.buffer).then(buffer=>{let sea=ac.createBufferSource();sea.buffer=buffer;sea.loop=true;sea.connect(waves);sea.start()}).catch(()=>{});
 }catch(e){}
 if(ac){ac.resume().catch(()=>{});mix.gain.setTargetAtTime(silent?0:.86,ac.currentTime,.045)}
 $('speaker').setAttribute('d',silent?'M16 9l6 6m0-6-6 6':'M16 8q4 4 0 8m3-11q7 7 0 14');$('sound').setAttribute('aria-label',silent?'Activar sonido':'Silenciar');
}
function rustle(freq,dur,vol,delay=0){
 if(!ac||silent)return;
 let t=ac.currentTime+delay,s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();
 s.buffer=noise;f.type='bandpass';f.frequency.value=freq;f.Q.value=.8;
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
 s.connect(f).connect(g).connect(mix);s.start(t,Math.random()*.14);s.stop(t+dur);
}
function start(){
 if(!playing){playing=true;if(!silent)sound();setTimeout(()=>$('help').style.opacity=0,3000)}
 else if(ac&&ac.state==='suspended')ac.resume().catch(()=>{});
}
$('sound').onclick=()=>{if(!ac)sound(true);else sound(silent);playing=true;$('help').style.opacity=0};
function stepOn(gr){
 rustle(134,.34,.38);rustle(z<-16.3?2200:790,.38,.075);
 for(let i=0;i<(z<-16.3?11:2+gr*10);i++)rustle(range(670,4300),range(.04,.15),.044+gr*.043,range(.004,.155));
}
let shot;
function interact(){
 if(opening||!ready||pause||inTown)return;
 if(commonAction())return;
 if(hypot(x,z)>3.16||opened&&!actVisible)return;
 if(opened){opened=false;progress=0;endAt=-1;saveRun();lastHud='';bannerUntil=-1;goal('MISIÓN 01','Abrí la sombrilla');return}
 opening=true;shot={x,z,pitch,yaw,h:camHeight};$('help').style.opacity=0;$('mission').style.opacity=0;
 let a=atan2(x,z);if(hypot(x,z)<.44)a=-yaw;
 shot.a=a;shot.dir=a-yaw;shot.dir=atan2(sin(shot.dir),cos(shot.dir));shot.d=max(2.77,1.57/(hf*ratio));
 rustle(1300,.72,.17);rustle(540,.58,.22,.26);
}
function goal(label,title){$('chapter').textContent=label;$('goal').textContent=title;$('mission').style.opacity=1}
function tap(e){
 const r=mark.getBoundingClientRect();
 if(actVisible&&((e.clientX>r.left-25&&e.clientX<r.right+25&&e.clientY>r.top-27&&e.clientY<r.bottom+32)||(abs(e.clientX-r.left-r.width/2)<W*.34&&abs(e.clientY-r.bottom)<H*.1))){interact();return}
 if(e.clientX>W*.47){
  const now=performance.now();if(now-tapAt<355){reach=reach>1.2?.79:1.67;tapAt=-1}else tapAt=now;
 }
}
view.addEventListener('pointerdown',e=>{
 if(!ready||pause||inTown)return;start();if(view.hasPointerCapture(e.pointerId)||e.isTrusted)view.setPointerCapture(e.pointerId);
 let left=e.pointerType!=='mouse'&&e.clientX<W*.5;
 hands.set(e.pointerId,{x:e.clientX,y:e.clientY,dx:0,dy:0,px:e.clientX,py:e.clientY,t:performance.now(),left,mouse:e.pointerType==='mouse',moved:false});
});
view.addEventListener('pointermove',e=>{
 const h=hands.get(e.pointerId);if(!h)return;
 let r=max(36,min(75,W*.105,H*.145)),a=e.clientX-h.x,b=e.clientY-h.y,n=max(r,hypot(a,b));
 h.dx=a/n;h.dy=b/n;if(hypot(a,b)>6)h.moved=true;
 if(!opening&&h.mouse){yaw-=(e.clientX-h.px)*.0041;pitch-=(e.clientY-h.py)*.0038}
 h.px=e.clientX;h.py=e.clientY;
});
view.addEventListener('pointerup',e=>{let h=hands.get(e.pointerId);hands.delete(e.pointerId);if(h&&!h.moved&&performance.now()-h.t<620)tap(e)});
for(const type of ['lostpointercapture','pointercancel'])view.addEventListener(type,e=>hands.delete(e.pointerId));
view.oncontextmenu=e=>e.preventDefault();
window.addEventListener('keydown',e=>{
 if(!ready||e.metaKey||e.altKey||e.ctrlKey||inTown)return;
 if(e.code==='Escape'||e.code==='KeyM'){if(!e.repeat)setPause(!pause);return}
 if(pause)return;
 keys[e.code]=1;start();if(!e.repeat&&['KeyE','Space','Enter'].includes(e.code)){e.preventDefault();interact()}
 if(e.code==='KeyC'&&!e.repeat)reach=reach>1.2?.79:1.67;
});
addEventListener('keyup',e=>delete keys[e.code]);
function clear(){hands.clear();for(let k in keys)delete keys[k]}
addEventListener('blur',clear);document.addEventListener('visibilitychange',()=>{clear();if(ac)document.hidden||inTown?ac.suspend():ac.resume();prev=0});
if(!touch){$('move').textContent='WASD · Caminar';$('look').textContent='Arrastrá para mirar'}
function move(dt){
 let dx=(keys.KeyD||0)-(keys.KeyA||0),dy=(keys.KeyS||0)-(keys.KeyW||0);
 if(keys.ArrowLeft)yaw+=dt*1.55;if(keys.ArrowRight)yaw-=dt*1.55;
 if(keys.ArrowUp)pitch+=dt*.92;if(keys.ArrowDown)pitch-=dt*.92;
 for(let h of hands.values())if(!h.mouse&&h.moved){
  if(h.left){dx+=h.dx;dy+=h.dy}else{yaw-=h.dx*dt*1.75;pitch-=h.dy*dt*1.22}
 }
 pitch=min(1.34,max(-1.46,pitch));
 let gr=gravel(x,z),pace=(1.21-.65*gr)*(1.-.26*smooth(.0,5,ridge(x,z)))*(.96+gr*.15*sin(phase*2+1)),l=max(1,hypot(dx,dy));
 pace=lerp(pace,1.43+.19*sin(phase),swim);
 let factor=1-exp(-dt*8);
 vx=lerp(vx,(dx*cos(yaw)+dy*sin(yaw))*pace/l,factor);
 vz=lerp(vz,(dy*cos(yaw)-dx*sin(yaw))*pace/l,factor);
 if(opened && hypot(x,z)<.85 && x*vx+z*vz<0){
   const speed=hypot(vx,vz);
   const side=x*vz-z*vx;
   if(speed>.01&&abs(side)<speed*.33){
     const s=(side>0?1:-1)*(.83*dt)*smooth(.85,.29,hypot(x,z));
     x+=vz*s;z-=vx*s;
   }
 }
 const ox=x,oz=z;x+=vx*dt;z+=vz*dt;
 for(let [u,v,r] of [[0,0,opened?.28:.12],[-1.71,.43,.53],[1.02,.29,.17],[4,-4.4,.62],[-7.7,4.25,.56],[-2.42,4,.44],[-1.6,4,.44],...picnic.sites.map(([a,b])=>[a,b,.25])]){
   let d=hypot(x-u,z-v);if(d<r&&d>0){x=u+(x-u)*r/d;z=v+(z-v)*r/d}
 }
 [x,z]=garita.resolve(x,z);[x,z]=bajada.resolve(x,z,ox,oz);[x,z]=voley.resolve(x,z);
 x=min(32,max(-32,x));z=min(abs(x+4.55)<1.15?16.9:12.35,max(-38,z));
 swim=smooth(-18.6,-22.95,z);
 let vel=hypot(vx,vz),old=phase;phase+=vel*dt*PI/(.63-.245*gr);
 if(floor(old/PI)!==floor(phase/PI)){
   if(swim>.28){rustle(280,.44,.39);rustle(1700,.62,.19,.036)}
   else if(garita.floor(x,z)>0||bajada.floor(x,z)>0){rustle(220,.16,.45);rustle(680,.14,.12,.024)}
   else stepOn(gr)
 }
 run=lerp(run,sat(vel*1.5),factor);
 camHeight=lerp(camHeight,reach,1-exp(-dt*4));
 if(opening){
   let last=progress;progress=min(1,progress+dt/3.1);
   let a=smooth(0,.41,progress),s=shot;
   x=lerp(s.x,sin(s.a)*s.d,a);z=lerp(s.z,cos(s.a)*s.d,a);
   yaw=s.yaw+a*s.dir;pitch=lerp(s.pitch,-.06,a);camHeight=reach=lerp(s.h,1.44,a);
   vx=vz=0;
   if(last<.47&&progress>=.47){rustle(120,.26,.6);rustle(870,.27,.22)}
   if(last<.67&&progress>=.67){rustle(730,.77,.29);rustle(2520,.14,.18,.68);rustle(162,.28,.54,.7)}
   if(progress>=1){opening=false;opened=true;endAt=time;done(1,'Sombrilla abierta')}
 }
 const bob=(sin(phase*2-.6)*(.021+.019*gr)+gr*.021*sin(phase*3.16))*run;
 const sandY=max(height(x,z),garita.floor(x,z),bajada.floor(x,z));
 let cy=lerp(sandY+camHeight+bob+.004*sin(time*1.86),.602+.095*sin(phase)*run+.098*sin(z*1.16-time*1.75)+.054*sin(.66*z-time*1.24),swim);
 camera.position.set(x+.022*sin(phase)*run,cy,z);
 camera.rotation.set(pitch+.004*run*sin(phase*2),yaw,-(.009+.032*swim)*sin(phase)*run*(1+gr),'YXZ');camera.updateMatrixWorld();
 if(waves&&!silent)waves.gain.setTargetAtTime(.45+.59*smooth(4,-18,z),ac.currentTime,.25);
}
function tick(dt){
 time+=dt;move(dt);U.clockT.value=time;
 umbrella.update(time,progress);let s=umbrella.shadow;
 U.shade.value.set(s.tipX-s.height*1.078,s.height*.49,s.radius,0);U.bag.value=s.bag;
 U.shaft.value.set(s.baseX-s.baseY*1.078,s.baseY*.49,s.tipX-s.tipY*1.078,s.tipY*.49);
 walkers(time,x,z);
 activities(dt);
 if((camera.getWorldDirection(V()).z<.65||z<-9)&&(!touch||run>.02||Math.abs(yaw-lastYaw)>.001||Math.abs(pitch-lastPitch)>.001||time-lastReflect>.072)){mirrorPass();lastYaw=yaw;lastPitch=pitch;lastReflect=time};
 renderer.render(scene,camera);
}
function frame(now){
 if(!document.hidden&&!pause&&!inTown){
  let dt=prev?min(.10,(now-prev)*.001):.016;prev=now;
  tick(dt);
 }
 requestAnimationFrame(frame);
}
async function init(){
 const loader=new T.TextureLoader();
 await Promise.all(Object.entries(PHOTO).map(async([k,src])=>{let tex=await loader.loadAsync(src);tex.wrapS=tex.wrapT=T.MirroredRepeatWrapping;tex.anisotropy=4;U[k]={value:tex}}));
 U.noiseTex={value:noiseMap()};atmosphere();setupMap();pebbles();dunes();bajada=makeBajada(T,scene,height,cast);garita=makeGarita(T,scene,height,cast);picnic=makePicnic(T,scene,height,cast);voley=makeVoley(T,scene,height,cast);
 fauna=makeFauna(T,scene);buoy=makeBuoy(T,scene);sand();ocean();
 umbrella=makeUmbrella(T,scene);umbrella.root.position.set(0,height(0,0),0);makeProps(T,scene,height);
 walkers=makeWalkers(T,scene,height);restore();tick(.001);ready=true;$('loading').style.opacity=0;requestAnimationFrame(frame)
}
init().catch(e=>{console.error(e);$('loadText').textContent='Abrí el HTML con Chrome o Safari y WebGL activado.'});
