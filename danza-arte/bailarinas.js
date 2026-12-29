/* Original articulated dance-studio figures. A single vertex-coloured skin per dancer. */
(function () {
  "use strict";

  const TAU = Math.PI * 2;
  const looks = [
    ["#ce9273", "#382833", "#533745"], ["#a96949", "#322032", "#583849"],
    ["#eed0ad", "#9d5038", "#bb7152"], ["#81503c", "#29242f", "#473341"],
    ["#deb196", "#492d2e", "#774445"], ["#ac745b", "#282939", "#494354"]
  ];
  const palettes = [
    ["#d84270", "#343249", "#ffb6ac", "#f5e7df"], ["#367f85", "#26394e", "#abebd5", "#edede1"],
    ["#9575bb", "#3f3555", "#ffc9bd", "#faf1e4"], ["#d78b31", "#383141", "#ffe3a1", "#fbede0"],
    ["#5479be", "#282f50", "#c0dcff", "#e8edf4"], ["#b44852", "#343343", "#ffd6aa", "#f4ebe7"]
  ];
  // Bind positions, in metres. Each entry names its parent and its absolute origin.
  const spec = [
    ["hip",null,0,.88,0], ["body","hip",0,1.015,0], ["neck","body",0,1.422,0], ["head","neck",0,1.469,0],
    ["lArm","body",-.163,1.382,0], ["lElbow","lArm",-.20,1.132,.002], ["lHand","lElbow",-.215,.914,-.009],
    ["rArm","body",.163,1.382,0], ["rElbow","rArm",.20,1.132,.002], ["rHand","rElbow",.215,.914,-.009],
    ["lLeg","hip",-.085,.865,0], ["lKnee","lLeg",-.091,.476,-.008], ["lFoot","lKnee",-.091,.097,.006],
    ["rLeg","hip",.085,.865,0], ["rKnee","rLeg",.091,.476,-.008], ["rFoot","rKnee",.091,.097,.006]
  ];
  const boneIndex = Object.fromEntries(spec.map((v,i) => [v[0],i]));
  const resources = new WeakMap();
  function resourcesFor(T) {
    if (!resources.has(T)) resources.set(T, {
      geos:new Map(), rings:new Map(), material:new T.MeshLambertMaterial({vertexColors:true}),
      ringMaterial:new T.MeshStandardMaterial({vertexColors:true,metalness:.25,roughness:.32})
    });
    return resources.get(T);
  }
  function tint(T, color, r) {
    return new T.Color(color).lerp(new T.Color(r<0 ? "#372535" : "#fff4dd"),Math.abs(r));
  }

  // Child measurements in the same rig space. The smooth profile changes limb lengths, face and waist together.
  const childProfile=[
    [0,0,.99,.98],[.097,.104,.99,.98],[.476,.444,.93,.96],[.865,.761,.88,.90],
    [1.02,.936,1.06,1.01],[1.24,1.157,.95,.92],[1.382,1.31,.94,.93],
    [1.422,1.347,.94,.93],[1.469,1.391,1.08,1.05],[1.70,1.663,1.08,1.05]
  ];
  function childPoint(x,y,z,part){
    if(part==="head"){
      const face=(y<1.60&&y>1.46)?1.03:1;
      return [x*1.15*face,1.391+(y-1.469)*1.18,z*1.13];
    }
    if(/Arm|Elbow|Hand/.test(part))return [x*.935,1.31+(y-1.382)*.88,z*.96];
    const end=childProfile.length-1;
    let i=1;while(i<end&&y>childProfile[i][0])i++;
    const a=childProfile[i-1],b=childProfile[i],u=(y-a[0])/(b[0]-a[0]);
    return [x*(a[2]+(b[2]-a[2])*u),a[1]+(b[1]-a[1])*u,z*(a[3]+(b[3]-a[3])*u)];
  }

  function geometryFor(T, look, palette,child,drawSuit) {
    const cache = resourcesFor(T).geos, key = (child ? 36 : 0) + look * 6 + palette;
    if (!drawSuit && cache.has(key)) return cache.get(key);
    const pos=[], cols=[], indices=[], joints=[], weights=[];
    const [skin,hair,hairHi]=looks[look], [cloth,pants,trim,shoe]=palettes[palette];
    const shadow=tint(T,skin,-.15), lip=tint(T,skin,-.42), softWhite="#f5ede1";
    const colors = new Map();
    function color(v) {
      if (v.isColor) return v;
      if (!colors.has(v)) colors.set(v,new T.Color(v));
      return colors.get(v);
    }
    function vertex(x,y,z,mat,b,blend=null,t=0) {
      const c=color(mat);
      if(child)[x,y,z]=childPoint(x,y,z,b);
      pos.push(x,y,z); cols.push(c.r,c.g,c.b);
      joints.push(boneIndex[b], blend ? boneIndex[blend] : 0,0,0); weights.push(1-t,t,0,0);
      return pos.length/3 - 1;
    }
    // Horizontal rings with elliptical sections. Dimensions are [height, half width, half depth, centre x, centre z].
    function loft(b, rows, mat, n=16) {
      const start=pos.length/3;
      rows.forEach(row=>{
        const [y,rx,rz,x=0,z=0,blend,t]=row;
        for (let k=0;k<n;k++){
          const a=TAU*k/n;
          vertex(x+rx*Math.sin(a), y, z-rz*Math.cos(a),mat,b,blend,t);
        }
      });
      for(let j=0;j<rows.length-1;j++) for(let k=0;k<n;k++){
        const a=start+j*n+k, ar=start+j*n+(k+1)%n;
        indices.push(a,a+n,ar,ar,a+n,ar+n);
      }
      for(const top of [false,true]){
        const j=top ? rows.length-1 : 0;
        const [y,,,x=0,z=0,blend,t]=rows[j], ci=vertex(x,y,z,mat,b,blend,t);
        for(let k=0;k<n;k++){
          const a=start+j*n+k, ar=start+j*n+(k+1)%n;
          indices.push(ci,top ? ar:a,top ? a:ar);
        }
      }
    }
    function oval(b,x,y,z,rx,ry,rz,mat,n=12,h=7){
      const rows=[];
      for(let i=0;i<=h;i++){
        const a=-Math.PI*.5+Math.PI*i/h, ring=Math.max(.015,Math.cos(a));
        rows.push([y+ry*Math.sin(a),rx*ring,rz*ring,x,z]);
      }
      loft(b,rows,mat,n);
    }
    // A small elliptical tube used for seams, hair highlights, shoelaces and facial lines.
    function line(b,points,r,mat,n=5){
      const start=pos.length/3;
      const a=new T.Vector3(),axis=new T.Vector3(),v=new T.Vector3(),w=new T.Vector3();
      points.forEach((p,i)=>{
        a.fromArray(points[Math.max(0,i-1)]); axis.fromArray(points[Math.min(points.length-1,i+1)]).sub(a).normalize();
        v.set(0,0,1); if(Math.abs(axis.z)>.9)v.set(0,1,0);
        v.cross(axis).normalize(); w.crossVectors(axis,v).normalize();
        for(let j=0;j<n;j++){
          const ang=TAU*j/n, c=r*Math.cos(ang),s=r*Math.sin(ang);
          vertex(p[0]+v.x*c+w.x*s,p[1]+v.y*c+w.y*s,p[2]+v.z*c+w.z*s,mat,b);
        }
      });
      for(let i=0;i<points.length-1;i++)for(let j=0;j<n;j++){
        const a=start+i*n+j,ar=start+i*n+(j+1)%n; indices.push(a,ar,a+n,ar,ar+n,a+n);
      }
    }
    if (drawSuit) {
      drawSuit({loft,line,oval,vertex,indices,cloth,pants,trim,shoe});
    } else {
    // Waist and torso are blended through two joints so side bends retain the shape of the garment.
    loft("hip",[[.806,.116,.087,0,.012],[.84,.151,.101,0,.012],[.885,.159,.108,0,.014],[.94,.14,.100,0,.01],[1.005,.113,.082,0,0,"body",.5],[1.045,.112,.081,0,0,"body",.85]],pants,20);
    loft("hip",[[.978,.12,.089,0,.001,"body",.3],[1.02,.115,.085,0,0,"body",.65],[1.037,.115,.083,0,0,"body",.83]],tint(T,pants,.075),20);
    loft("body",[[1.027,.112,.083],[1.074,.117,.085],[1.173,.138,.102,0,-.004],[1.241,.151,.106,0,-.004],[1.305,.16,.093],[1.359,.172,.079],[1.382,.157,.073],[1.405,.073,.061]],cloth,20);
    loft("body",[[1.036,.114,.085],[1.054,.116,.086],[1.063,.116,.086]],tint(T,cloth,-.22),20);
    loft("neck",[[1.39,.058,.057],[1.419,.055,.049],[1.466,.046,.047],[1.49,.05,.05]],skin,16);
    // Shallow scoop at the collar and crossed binding on the upper back.
    line("body",[[-.102,1.39,-.052],[-.06,1.373,-.071],[0,1.36,-.081],[.06,1.373,-.071],[.102,1.39,-.052]],.005,trim);
    if(child){
      // Junior practice shirt: longer relaxed hem and broad contrast yoke, with longer sleeves below.
      loft("hip",[[.913,.162,.111,0,.011],[.927,.160,.111,0,.011],[.977,.148,.102,0,.009,"body",.28],
        [1.028,.131,.091,0,.005,"body",.74],[1.085,.121,.088,0,.001,"body",1]],cloth,20);
      loft("hip",[[.914,.163,.112,0,.011],[.926,.161,.112,0,.011]],trim,20);
      for(const s of [-1,1]){
        line("body",[[s*.152,1.355,.048],[s*.119,1.321,.070],[s*.073,1.290,.087],[0,1.268,.098]],.008,trim);
        line("body",[[s*.147,1.347,.053],[s*.116,1.313,.075],[s*.070,1.284,.091],[0,1.261,.101]],.003,shoe);
      }
    }else for(const s of [-1,1]){
      line("body",[[s*.112,1.388,.056],[s*.088,1.344,.082],[s*.036,1.294,.094],[-s*.061,1.216,.099]],.008,trim);
    }
    // Six different complexions, hair silhouettes and bound studio outfits.
    loft("head",[[1.455,.018,.034,0,-.015],[1.471,.047,.055,0,-.014],[1.492,.064,.069,0,-.01],[1.529,.082,.079,0,-.003],[1.568,.091,.086],[1.612,.09,.089],[1.654,.073,.078],[1.681,.044,.053],[1.692,.011,.014]],skin,24);
    for(const s of [-1,1]){
      oval("head",s*.087,1.549,.001,.014,.023,.012,skin,8,5);
      oval("head",s*.092,1.55,-.003,.009,.014,.009,shadow,8,5);
      oval("head",s*.089,1.528,-.002,.0065,.0065,.0065,trim,8,5);
      oval("head",s*.036,1.568,-.081,.021,.0083,.006,softWhite,12,5);
      oval("head",s*.034,1.566,-.086,.0075,.0074,.0029,"#443037",10,5);
      oval("head",s*.032,1.569,-.0886,.0024,.0023,.0013,"#fff8ea",7,4);
      line("head",[[s*.015,1.568,-.084],[s*.029,1.575,-.086],[s*.041,1.575,-.084],[s*.057,1.569,-.076]],.0028,hair);
      line("head",[[s*.018,1.585,-.085],[s*.034,1.59,-.084],[s*.05,1.589,-.077],[s*.06,1.586,-.07]],.0039,hair);
    }
    oval("head",0,1.545,-.0845,.0102,.023,.009,skin,10,6);
    oval("head",0,1.535,-.09,.014,.0095,.012,skin,10,5);
    line("head",[[-.020,1.512,-.078],[-.010,1.509,-.082],[0,1.508,-.084],[.010,1.509,-.082],[.020,1.512,-.078]],.0028,lip);
    // Custom cap follows the hairline over the forehead and down at the back.
    const hairStart=pos.length/3, nHair=24, hairRows=7;
    for(let i=0;i<hairRows;i++)for(let j=0;j<nHair;j++){
      const a=TAU*j/nHair;
      const front=(1+Math.cos(a))*.5;
      const edge=Math.PI*(.694-.283*front)+.037*Math.sin(2*a+look);
      const polar=edge*(1-i/(hairRows-.94)), si=Math.sin(polar);
      vertex(.099*si*Math.sin(a),1.577+.133*Math.cos(polar),-.001-.103*si*Math.cos(a),hair,"head");
    }
    for(let i=0;i<hairRows-1;i++)for(let j=0;j<nHair;j++){
      const a=hairStart+i*nHair+j, ar=hairStart+i*nHair+(j+1)%nHair;
      indices.push(a,a+nHair,ar,ar,a+nHair,ar+nHair);
    }
    for(const a of [-.94,-.51,-.13,.28,.74,1.18,2.36,-2.1]){
      const pts=[];
      for(let k=0;k<7;k++){
        const p=.31+k*.17, aa=a+.21*Math.sin(p);
        pts.push([.100*Math.sin(p)*Math.sin(aa),1.578+.134*Math.cos(p),-.001-.104*Math.sin(p)*Math.cos(aa)]);
      }
      line("head",pts,.0018,hairHi,4);
    }
    if(look===0||look===2){
      oval("head",0,1.669,.075,.060,.052,.048,hair,14,8);
      oval("head",0,1.661,.065,.043,.030,.048,trim,12,6);
      oval("head",0,1.679,.083,.050,.043,.040,hairHi,14,7);
    } else if(look===1){
      oval("head",0,1.651,.079,.041,.029,.034,trim);
      loft("head",[[1.406,.012,.013,.027,.130],[1.446,.027,.027,.032,.139],[1.52,.039,.037,.023,.137],[1.58,.04,.04,.009,.123],[1.628,.044,.041,0,.112],[1.654,.031,.029,0,.091]],hair,14);
    } else if(look===3){
      for(let k=0;k<24;k++){
        const a=k*2.39996,h=(k+.5)/24,p=Math.acos(1-h*1.38),r=.030+.004*Math.sin(5*k);
        if(Math.cos(a)>.15&&p>1.45)continue;
        oval("head",.096*Math.sin(p)*Math.sin(a),1.603+.09*Math.cos(p),.016-.087*Math.sin(p)*Math.cos(a),r,r*.92,r,k%5===0?hairHi:hair,8,5);
      }
    } else if(look===4){
      for(const s of [-1,1]) loft("head",[[1.469,.019,.029,s*.07,.021],[1.499,.027,.047,s*.074,.018],[1.554,.025,.054,s*.077,.012],[1.607,.02,.044,s*.077,.011]],hair,10);
      oval("head",0,1.542,.055,.083,.093,.045,hair,14,7);
    } else {
      for(const s of [-1,1]){
        oval("head",s*.076,1.657,.065,.043,.038,.040,trim,10,6);
        oval("head",s*.087,1.669,.070,.049,.046,.046,hair,12,7);
      }
    }
    if(child){
      // Soft fabric headband wraps around each of the six hairstyles.
      const band=[];
      for(let k=0;k<=16;k++){
        const a=-.09+(Math.PI+.18)*k/16;
        band.push([.098*Math.cos(a),1.58+.128*Math.sin(a),-.032+.009*Math.sin(a)]);
      }
      line("head",band,.0055,trim,7);
    }
    for(const s of [-1,1]){
      const side=s<0?"l":"r",arm=side+"Arm",elbow=side+"Elbow",hand=side+"Hand",leg=side+"Leg",knee=side+"Knee",foot=side+"Foot";
      const armRows=[[1.12,.031,.031,.199],[1.15,.04,.04,.196],[1.22,.046,.047,.188],[1.30,.052,.053,.179],[1.359,.055,.055,.164],[1.399,.034,.041,.158]];
      loft(arm,armRows.map(([y,w,d,x])=>[y,w,d,s*x,0]),skin,14);
      loft(arm,[[1.305,.052,.054,s*.179],[1.313,.054,.056,s*.178],[1.363,.056,.056,s*.165],[1.388,.046,.051,s*.156],[1.405,.022,.029,s*.153]],cloth,14);
      if(child){
        loft(arm,[[1.246,.053,.054,s*.187],[1.264,.054,.056,s*.183],[1.317,.054,.056,s*.176]],cloth,14);
        loft(arm,[[1.245,.054,.055,s*.187],[1.257,.055,.055,s*.184]],trim,14);
      }else loft(arm,[[1.304,.053,.055,s*.18],[1.315,.055,.056,s*.177]],trim,14);
      loft(elbow,[[.906,.021,.025,s*.215,-.009],[.948,.025,.028,s*.213,-.005],[1.032,.035,.039,s*.209],[1.087,.038,.039,s*.202],[1.138,.033,.035,s*.198]],skin,12);
      for(const y of [.922,.932])loft(elbow,[[y,.023,.027,s*.215,-.007],[y+.004,.023,.027,s*.215,-.007]],trim,12);
      loft(hand,[[.817,.013,.013,s*.216,-.023],[.832,.025,.015,s*.218,-.020],[.862,.030,.019,s*.218,-.013],[.883,.029,.020,s*.218,-.011],[.917,.021,.024,s*.215,-.009]],skin,12);
      oval(hand,s*.193,.864,-.022,.011,.024,.012,skin,9,5);
      // Contoured leggings, coloured outer seam and soft studio trainers.
      loft(leg,[[.461,.044,.047,s*.091,-.008],[.493,.05,.054,s*.092,-.009],[.586,.063,.073,s*.093],[.682,.076,.084,s*.09,.002],[.786,.081,.09,s*.087,.009],[.846,.081,.089,s*.084,.011],[.891,.068,.078,s*.084,.009]],pants,16);
      line(leg,[[s*.168,.838,.018],[s*.168,.779,.016],[s*.166,.704,.014],[s*.16,.646,.011],[s*.151,.58,.006],[s*.141,.512,-.002]],.004,trim,5);
      loft(knee,[[.085,.025,.031,s*.091,.004],[.141,.029,.034,s*.091,.006],[.217,.038,.043,s*.091,.01],[.319,.054,.055,s*.093,.014],[.369,.052,.053,s*.093,.005],[.421,.047,.048,s*.091,-.004],[.483,.045,.049,s*.091,-.008]],pants,14);
      loft(knee,[[.108,.029,.035,s*.091,.005],[.129,.030,.0355,s*.091,.006]],trim,12);
      loft(foot,[[.011,.043,.1,s*.091,-.045],[.022,.046,.106,s*.091,-.050],[.031,.045,.102,s*.091,-.047]],tint(T,shoe,-.25),16);
      loft(foot,[[.027,.045,.101,s*.091,-.048],[.043,.046,.099,s*.091,-.049],[.061,.042,.08,s*.091,-.032],[.087,.034,.052,s*.091,-.006],[.102,.03,.039,s*.091,.001]],shoe,16);
      for(let k=0;k<3;k++){
        const z=-.091+.016*k, y=.064+.007*k;
        line(foot,[[s*.091-.024,y-.004,z],[s*.091,y,z-.002],[s*.091+.024,y-.004,z]],.0027,trim,4);
      }
      // Small contrast heel tab is visible from the player's usual chase view.
      line(foot,[[s*.091,.039,.049],[s*.091,.067,.047],[s*.091,.088,.039]],.007,cloth,5);
    }
    }
    const g=new T.BufferGeometry();
    g.setAttribute("position",new T.Float32BufferAttribute(pos,3));
    g.setAttribute("color",new T.Float32BufferAttribute(cols,3)); g.setIndex(indices);
    g.setAttribute("skinIndex",new T.Uint16BufferAttribute(joints,4)); g.setAttribute("skinWeight",new T.Float32BufferAttribute(weights,4));
    g.computeVertexNormals(); g.computeBoundingSphere();
    if (!drawSuit) cache.set(key,g); return g;
  }
  const hoopRadius=.375;
  function ringFor(T,palette){
    const resources=resourcesFor(T);
    if(resources.rings.has(palette))return resources.rings.get(palette);
    // The spiral of alternating tape stays visible while the ring flips in the air.
    const geometry=new T.TorusGeometry(hoopRadius,.014,10,112);
    const tones=[palettes[palette][0],palettes[palette][2],"#fff5dd"].map(c=>new T.Color(c));
    const uv=geometry.getAttribute("uv"),rgb=[];
    for(let i=0;i<uv.count;i++){
      const band=(uv.getX(i)*7+uv.getY(i)*.20)%1;
      const c=tones[band<.56?0:band<.81?1:band<.90?2:0];
      rgb.push(c.r,c.g,c.b);
    }
    geometry.setAttribute("color",new T.Float32BufferAttribute(rgb,3));
    resources.rings.set(palette,geometry);return geometry;
  }
  function smoothWindow(t,start,end){
    const a=Math.max(0,Math.min(1,(t-start)/(end-start)));
    return a*a*(3-2*a);
  }

  function phrase(values,beat) {
    const p=((beat%values.length)+values.length)%values.length, i=Math.floor(p);
    const f=p-i, smooth=f*f*(3-2*f);
    return values[i]+(values[(i+1)%values.length]-values[i])*smooth;
  }
  const lead=[0,.78,.29,0,0,-.44,-.16,0], restep=[0,.15,-.22,0,0,.69,.26,0];
  const bachata=[-.7,-.27,.61,.96,.66,.10,-.60,-.98];
  const disco=[0,.88,.22,-.40,.68,.03,-.82,-.30];
  const hits=[.00,1,.36,.12,-.88,-.24,.86,.12];
  const balletLift=[0,.18,.55,1,.89,.57,.26,0];
  const positive=v=>Math.max(0,v);
  const clamp=v=>Math.max(0,Math.min(1,v));

  // Each class has four one-count calls, ordered up, right, down, left.
  const stepNames=[
    ["Mambo adelante","Apertura derecha","Mambo atrás","Cruce izquierdo"],
    ["Toque al frente","Cadera derecha","Onda de torso","Cadera izquierda"],
    ["Subida de brazos","Braceo derecho","Golpe de planta","Braceo izquierdo"],
    ["Relevé","Tendu derecho","Plié","Tendu izquierdo"],
    ["Salto en V","Acento derecho","Contracción baja","Acento izquierdo"],
    ["Señalar arriba","Desliz derecho","Rebote bajo","Desliz izquierdo"],
    ["Rodilla arriba","Puño derecho","Sentadilla","Puño izquierdo"],
    ["Onda de pecho","Onda derecha","Acento de cadera","Onda izquierda"],
    ["Ruptura en dos","Pivote derecho","Contratiempo atrás","Pivote izquierdo"]
  ];

  for(const names of stepNames) names.push("Pirueta","Gran salto","Arabesque","Ola de brazos");

  function makeDancer(T,options={}) {
    const look=((Math.floor(Number(options.look)||0)%6)+6)%6;
    const palette=((Math.floor(Number(options.palette)||0)%6)+6)%6;
    const child=options.age===0;
    const height=child?1.25:1.67,shadowScale=child?.76:1;
    const root=new T.Group();root.name=child?"Bailarina niña":"Bailarina adulta";
    const model=new T.Group();model.name="Figura y accesorios";
    // Keep the public root in unscaled world metres so labels and contact shadows stay independent.
    model.scale.setScalar(child?.748:.975);root.add(model);
    const mesh=new T.SkinnedMesh(geometryFor(T,look,palette,child),resourcesFor(T).material);
    mesh.name="Figura articulada"; mesh.frustumCulled=false;
    const bones={}, ordered=[];
    const origins=spec.map(([name,parent,x,y,z])=>child?childPoint(x,y,z,name):[x,y,z]);
    spec.forEach(([name,parent],i)=>{
      const [x,y,z]=origins[i],bone=new T.Bone(); bone.name=name;
      if(parent){
        const [px,py,pz]=origins[boneIndex[parent]];
        bone.position.set(x-px,y-py,z-pz); bones[parent].add(bone);
      }else{bone.position.set(x,y,z);mesh.add(bone);}
      bones[name]=bone;ordered.push(bone);
    });
    const skeleton=new T.Skeleton(ordered);
    mesh.bind(skeleton);model.add(mesh);
    root.wardrobeRig={mesh,child,palette,make:(color,draw)=>geometryFor(T,look,color,child,draw)};
    const footMatrix=new T.Matrix4();
    function lowestFoot(side) {
      footMatrix.copy(bones.hip.matrix);
      for(const part of ["Leg","Knee","Foot"]){
        const bone=bones[side+part]; bone.updateMatrix(); footMatrix.multiply(bone.matrix);
      }
      const m=footMatrix.elements;
      // Compare heel and ball of the foot to keep steps grounded through turns and dips.
      return m[13]+m[5]*(child?-.092:-.086)-Math.abs(m[1])*.026+
        Math.min(m[9]*(child?-.141:-.144),m[9]*.045);
    }
    function pose({style=-1,phase=0,walk=0,time=0,power=1}={}) {
      const beat=Number.isFinite(phase)?phase:0, t=Number.isFinite(time)?time:0;
      const w=clamp(walk||0), strength=clamp(Number.isFinite(power)?power:1);
      const b=beat*Math.PI*.5, h=beat*Math.PI, s4=Math.sin(b), c4=Math.cos(b), s2=Math.sin(h);
      let sway=0,stepZ=0,roll=0,yaw=0,lean=0,chestY=0,chestZ=0,headX=0,headY=0,headZ=0,hop=0;
      // Left and right thigh pitch, knee flex, leg abduction; arm pitch, spread and elbow bend.
      let leftHip=0,rightHip=0,leftK=.035,rightK=.035,leftSide=.015,rightSide=.015;
      let lAx=.04,rAx=.04,lSpread=.13,rSpread=.13,lBend=.11,rBend=.11,lCurve=0,rCurve=0,lWrist=0,rWrist=0;
      let lFoot=0,rFoot=0,lToe=0,rToe=0;
      if(style<0||style>8){
        const breath=Math.sin(t*1.7+look*.7), foot=Math.sin(t*9);
        sway=.009*breath*(1-w)+.018*Math.cos(t*9)*w; roll=.017*breath;
        chestY=.04*breath+.08*foot*w; headY=.075*Math.sin(t*.64+look)*(1-w);
        leftHip=.55*foot*w; rightHip=-.55*foot*w;
        leftK=.04+.63*positive(-foot)*w; rightK=.04+.63*positive(foot)*w;
        lAx=.06-.42*foot*w; rAx=.06+.42*foot*w;
        lBend=rBend=.13+.34*w; lSpread=rSpread=.13+.06*w; hop=.013*Math.abs(foot)*w;
      } else switch(style) {
        case 0:
        case 8: {
          // Break forward on 1 or 2, recover on the next count, then close before reversing.
          const p=beat-(style===8?1:0), left=phrase(lead,p),right=phrase(restep,p);
          const rhythm=Math.sin(p*Math.PI*.5), cross=Math.sin(p*Math.PI);
          sway=.076*rhythm; stepZ=-.068*(left-right); roll=.093*rhythm; yaw=.106*cross;
          chestY=-yaw*.86+.08*rhythm; chestZ=-roll*.67; headY=.12*rhythm;
          leftHip=.52*left+.10; rightHip=.52*right+.10;
          leftK=.12+.31*positive(left)+.11*positive(-rhythm);rightK=.12+.31*positive(right)+.11*positive(rhythm);
          lAx=.26+.27*rhythm;rAx=.26-.27*rhythm;lSpread=.23+.14*positive(cross);rSpread=.23+.14*positive(-cross);
          lBend=.88-.32*rhythm; rBend=.88+.32*rhythm;
          lWrist=.18*cross;rWrist=-lWrist;
          if(style===8){chestY+=.13*c4;lSpread+=.25*(1+c4);rAx+=.3*positive(-c4);rBend+=.22;}
          break;
        }
        case 1: {
          // Side, together, side, tap. The lifted hip accents the fourth count.
          const side=phrase(bachata,beat),tapL=positive(phrase([0,0,0,1,0,0,0,0],beat)),tapR=positive(phrase([0,0,0,0,0,0,0,1],beat));
          sway=.109*side; roll=-.12*side+.12*(tapL-tapR); chestZ=-.63*roll; chestY=-.11*side;
          leftSide=.04+.25*positive(-side);rightSide=.04+.25*positive(side);
          leftHip=.14+.20*tapL; rightHip=.14+.2*tapR;leftK=.18+.59*tapL;rightK=.18+.59*tapR;
          lSpread=.18+.12*(1+s4);rSpread=.18+.12*(1-s4);lAx=.22+.12*side;rAx=.22-.12*side;
          lBend=1.02-.18*side;rBend=1.02+.18*side;lWrist=.24*side;rWrist=-lWrist;headZ=.09*side;
          break;
        }
        case 2: {
          // Braceo with alternating high arms, a lifted sternum and accented footwork.
          const flourish=(1+Math.sin(b*.5))*.5, stamp=Math.sin(h);
          sway=.043*s4; roll=.045*s4; chestY=.27*Math.cos(b*.5); lean=-.07;headY=.29*Math.sin(b*.5);headX=-.08;
          leftHip=.13+.33*positive(stamp);rightHip=.13+.33*positive(-stamp);
          leftK=.19+.57*positive(stamp);rightK=.19+.57*positive(-stamp);lToe=-.13;rToe=.13;
          lSpread=.98+1.45*flourish;rSpread=2.43-1.45*flourish;
          lAx=.15+.25*c4;rAx=.15-.25*c4;lCurve=.47+.25*flourish;rCurve=.72-.25*flourish;
          lBend=.26+.1*s4;rBend=.26-.1*s4;lWrist=.45*Math.sin(h);rWrist=-.45*Math.cos(h);
          break;
        }
        case 3: {
          const arc=phrase(balletLift,beat), open=(1+Math.cos(b*.5))*.5;
          sway=.032*arc;lean=-.05-.10*arc;headY=.24*s4;headX=-.09;
          leftHip=.06+.19*(1-arc);leftK=.05+.35*(1-arc);rightHip=.12+.78*arc;rightK=.12+1.12*arc;
          rightSide=.05+.65*arc; lToe=-.30;rToe=.32;rFoot=.45*arc;lFoot=.32*arc;
          lSpread=1.41+.94*open;rSpread=1.44+.94*(1-open);lCurve=.20+.51*open;rCurve=.20+.51*(1-open);
          lBend=.26;rBend=.24;lWrist=-.25;rWrist=-.25;chestZ=.065*s4;
          break;
        }
        case 4: {
          // Repeating accents switch from a compact crossed shape to an asymmetrical diagonal.
          const hit=phrase(hits,beat), alt=phrase(disco,beat), a=positive(hit),q=positive(-hit);
          sway=.076*alt;roll=.084*alt;lean=.10-.10*hit;chestY=.25*alt;headY=-.27*alt;headZ=.09*hit;
          leftSide=.16+.19*a;rightSide=.16+.19*q;leftHip=.21+.48*q;rightHip=.21+.48*a;
          leftK=.33+.46*q;rightK=.33+.46*a;lAx=.51+.85*q;rAx=.51+.85*a;
          lSpread=.06+1.65*a;rSpread=.06+1.65*q;lBend=.29+.99*q;rBend=.29+.99*a;
          lCurve=-.50*q;rCurve=-.50*a;lWrist=.48*alt;rWrist=-lWrist;break;
        }
        case 5: {
          const strut=phrase(disco,beat),up=(1+s4)*.5;
          sway=.07*strut;roll=.10*strut;chestY=.18*c4;headY=-.12*c4;headZ=.052*s2;
          leftHip=.11+.45*positive(strut);rightHip=.11+.45*positive(-strut);
          leftK=.17+.34*positive(strut);rightK=.17+.34*positive(-strut);
          leftSide=.12+.08*s4;rightSide=.12-.08*s4;
          lSpread=.36+1.42*up;rSpread=1.50-.98*up;lAx=.24+.3*c4;rAx=.24-.20*c4;
          lBend=.43+.54*(1-up);rBend=.41+.54*up;lWrist=-.27*c4;rWrist=.27*c4;break;
        }
        case 6: {
          const march=Math.sin(h),l=positive(march),r=positive(-march);
          sway=.045*march;lean=.10;chestY=.12*march;hop=.024*Math.abs(march);
          leftHip=.16+.98*l;rightHip=.16+.98*r;leftK=.20+1.02*l;rightK=.20+1.02*r;
          leftSide=.11;rightSide=.11;lAx=.22+.83*r;rAx=.22+.83*l;
          lBend=.72+.39*r;rBend=.72+.39*l;lSpread=.24+.17*l;rSpread=.24+.17*r;break;
        }
        case 7: {
          // Horizontal figure-eight in the hips, small shimmy, long undulating forearms.
          const wave=Math.sin(b),ripple=Math.sin(h*2);
          sway=.095*wave;stepZ=.04*s2;roll=.105*s2+.055*ripple;yaw=.185*c4;
          chestY=-.78*yaw;chestZ=-.75*roll;headY=.14*wave;headZ=-.045*wave;
          leftHip=.135+.13*s2;rightHip=.135-.13*s2;
          leftK=.21+.17*positive(ripple);rightK=.21+.17*positive(-ripple);leftSide=rightSide=.07;
          lSpread=1.18+.30*Math.sin(b+.4);rSpread=1.18-.30*Math.sin(b+.4);
          lBend=.32+.21*Math.cos(b);rBend=.32-.21*Math.cos(b);lAx=.17;rAx=.17;
          lCurve=.37+.40*c4;rCurve=.37-.40*c4;lWrist=.53*s4;rWrist=-.53*s4;break;
        }
      }
      // Subtle extra sway on a strongly hit beat without displacing the player's world position.
      const gain=style>=0?.87+.13*strength:1;
      bones.hip.position.set(sway*gain,origins[0][1],stepZ);
      bones.hip.rotation.set(0,yaw,roll,"YXZ");bones.body.rotation.set(lean,chestY,chestZ,"YXZ");
      bones.neck.rotation.set(headX*.25,headY*.3,headZ*.35,"YXZ");bones.head.rotation.set(headX*.75,headY*.7,headZ*.65,"YXZ");
      function legs(side,sgn,pitch,knee,spread,toe,ankle) {
        bones[side+"Leg"].rotation.set(pitch,toe,sgn*spread,"ZXY");
        bones[side+"Knee"].rotation.set(-knee,0,0);
        bones[side+"Foot"].rotation.set(knee*.83-pitch*.72-ankle,0,-sgn*spread*.55);
      }
      function arms(side,sgn,pitch,spread,bend,curve,wrist) {
        bones[side+"Arm"].rotation.set(pitch,sgn*.045,sgn*spread,"ZXY");
        bones[side+"Elbow"].rotation.set(bend,0,sgn*curve,"ZXY");
        bones[side+"Hand"].rotation.set(.04+wrist*.38,sgn*wrist,sgn*wrist*.48);
      }
      legs("l",-1,leftHip,leftK,leftSide,lToe,lFoot);legs("r",1,rightHip,rightK,rightSide,rToe,rFoot);
      arms("l",-1,lAx,lSpread,lBend,lCurve,lWrist);arms("r",1,rAx,rSpread,rBend,rCurve,rWrist);
      bones.hip.updateMatrix();
      bones.hip.position.y+=hop-Math.min(lowestFoot("l"),lowestFoot("r"));
    }
    // One-beat accents overlay the base choreography. The loop clock never needs to be reset.
    function step(style,dir,phase){
      if(!Number.isInteger(style)||style<0||style>8||!Number.isInteger(dir)||dir<0||dir>7||
         !Number.isFinite(phase)||phase<=0||phase>=1)return;
      const p=phase,weight=Math.sin(Math.PI*p)**2, sweep=Math.sin(TAU*(p-.23)), ripple=Math.sin(TAU*p);
      const front=dir===0,back=dir===2;
      const lead=dir===3?"l":"r",other=lead==="r"?"l":"r",sign=lead==="r"?1:-1;
      function rot(name,axis,value){setAngle(bones[name],axis,value,weight);}
      function arm(side,open,forward,bend,curve=0,wr=0){
        const s=side==="r"?1:-1;
        rot(side+"Arm","z",s*open);rot(side+"Arm","x",forward);rot(side+"Arm","y",s*.05);
        rot(side+"Elbow","x",bend);rot(side+"Elbow","z",s*curve);
        rot(side+"Hand","x",.08+wr*.40);rot(side+"Hand","y",s*wr);rot(side+"Hand","z",s*wr*.46);
      }
      function leg(side,open,pitch,knee,toes=0,point=0){
        const s=side==="r"?1:-1;
        rot(side+"Leg","z",s*open);rot(side+"Leg","x",pitch);rot(side+"Leg","y",s*toes);
        rot(side+"Knee","x",-knee);rot(side+"Foot","x",.82*knee-.77*pitch-point);
        rot(side+"Foot","z",-s*open*.58);
      }
      function torso(twist,tilt,lean){
        rot("body","y",twist);rot("body","z",tilt);rot("body","x",lean);
        rot("head","y",-.24*twist);rot("neck","z",-.20*tilt);
      }
      function shift(x,z,roll=0){
        bones.hip.position.x+=x*weight;bones.hip.position.z+=z*weight;rot("hip","z",roll);
      }
      bones.hip.updateMatrix();
      const floorBefore=Math.min(lowestFoot("l"),lowestFoot("r"));
      let rise=0;
      // Diagonal calls are available in every style. Turn around the supporting
      // foot, keep the jump on a ballistic arc and let the arms lead the wave.
      if(dir===4){
        const turn=TAU*smoothWindow(p,.045,.955);
        const pivot=.085*weight;
        leg("l",.03,.025,.06,.21,.38);leg("r",.59,1.14,1.91,.42,.56);
        for(const side of ["l","r"])arm(side,.38+.38*Math.abs(ripple),.96,1.08,-.64,-.25);
        torso(.13*ripple,.015,-.05);rot("head","y",.48*ripple);
        bones.hip.rotation.y+=turn;
        bones.hip.position.x+=pivot*(Math.cos(turn)-1);
        bones.hip.position.z-=pivot*Math.sin(turn);
        rise=.025;
      }else if(dir===5){
        const flight=clamp((p-.15)/.70),air=4*flight*(1-flight);
        const flex=.05+1.26*(1-air);
        leg("l",.18,.45+.59*air,flex,.16,.50*air);
        leg("r",.23,.40-1.29*air,flex,.22,.49*air);
        arm("l",1.32,.41,.15,.10,-.34);arm("r",2.57,.23,.15,.11,-.30);
        torso(-.29,-.08,.09);rot("head","x",-.13);shift(0,-.09*ripple);
        // Add clearance after normalizing the feet to the floor.
        rise=(child?.23:.20)*air;
      }else if(dir===6){
        leg("l",.035,.025,.055,.19,.11);leg("r",.30,-1.16,.04,.34,.95);
        arm("l",1.49,.16,.15,.12,-.29);arm("r",.25,2.02,.08,.15,-.18);
        torso(.33,.04,-.56);rot("head","x",.38);shift(-.06,-.04);
      }else if(dir===7){
        for(const side of ["l","r"]){
          const sign=side==="r"?1:-1,theta=TAU*p+sign*1.42;
          arm(side,1.58+.60*Math.sin(theta),.14,.22,.52*Math.sin(theta-.82),.94*Math.sin(theta-1.43));
          leg(side,.22,.18+.12*sign*ripple,.33+.24*sign*ripple);
        }
        torso(.29*ripple,.25*ripple,-.08);rot("head","y",-.43*ripple);
        shift(.10*ripple,0,-.10*ripple);
      }else switch(style){
        case 0: // Forward and backward breaks alternate with an open side break and a cross-body step.
          if(front){
            leg("l",.05,.67,.23);leg("r",.09,-.20,.10);arm("r",.42,.48,.97);arm("l",.23,-.08,.75);
            torso(.26,-.035,.10);shift(-.045,-.12);
          }else if(back){
            leg("l",.06,-.47,.50,.05,.18);leg("r",.06,.17,.33);arm("l",.49,.71,.38);arm("r",.29,.02,1.17);
            torso(-.32,.02,-.065);shift(.025,.10);
          }else if(dir===1){
            leg("r",.49,.11,.13);leg("l",.04,.25,.47);arm("r",1.30,.16,.26,.08);arm("l",.22,.38,1.07);
            torso(-.34,-.10,.03);shift(.105,0,-.14);
          }else{
            leg("r",-.30,.50,.22,.11);leg("l",.13,.00,.17);arm("l",.73,.66,.49);arm("r",.28,.08,1.18);
            torso(.40,.14,.03);shift(-.085,-.04,.09);
          }break;
        case 1: // Bachata tap, lateral hip lifts and sequential chest-to-hip wave.
          if(front){
            leg("r",.11,.61,.54,.15,.40);leg("l",.04,.10,.19);arm("r",.44,.33,.72);arm("l",.42,.29,.87);
            torso(-.17,.11,.03);shift(-.054,-.05,.11);
          }else if(back){
            leg("l",.13,.22,.57);leg("r",.13,.17,.50);
            arm("l",.53,.31,.87);arm("r",.52,.25,.80);torso(.08,.035,.37-.53*sweep);
            rot("hip","x",-.22+.35*sweep);shift(0,.045*ripple);rot("head","x",.20*sweep);
          }else{
            leg(lead,.28,.22,.74,.07,.24);leg(other,.055,.075,.105);
            arm(lead,.53,.07,.93);arm(other,.32,.54,1.03);torso(-sign*.18,sign*.18,-.035);
            shift(sign*.11,.016,-sign*.30);rot("head","z",.13*sign);
          }break;
        case 2: // Flamenco plants the free hand at the waist through each lateral braceo.
          if(front){
            for(const hand of ["r","l"]){arm(hand,2.58+.12*sweep,.22,.45,.44,.57*ripple);leg(hand,.08,.10,.18,.18);}
            torso(.12,.02,-.12);rot("head","x",-.13);rise=.025;
          }else if(back){
            const stomp=1-smoothWindow(p,.28,.58);
            leg("r",.11,.14+.68*stomp,.13+.95*stomp,.13);leg("l",.11,.14,.25,.12);
            arm("r",.53,.22,1.58,-.80);arm("l",1.52,.18,.27,.29,.60);
            torso(.33,-.055,.06);rot("head","y",-.28);shift(.045,-.02);rise=.025*stomp;
          }else{
            arm(lead,2.09+.34*sweep,.18,.47,.54,.78*ripple);arm(other,.54,.19,1.46,-.74,-.34);
            leg(lead,.25,.19,.27,.23);leg(other,.07,.14,.17,.15);
            torso(-sign*.40,-sign*.12,-.10);rot("head","y",sign*.28);shift(sign*.067,0);
          }break;
        case 3: // Ballet uses turned-out feet, long lines and rounded elbows.
          if(front){
            for(const side of ["r","l"]){arm(side,2.48,.33,.26,.52,-.25);leg(side,.035,.02,.025,.39,.57);}
            torso(.015,0,-.065);rot("head","x",-.10);rise=.035;
          }else if(back){
            for(const side of ["r","l"]){arm(side,.53,.76,.49,-.03,-.22);leg(side,.34,.56,.99,.46);}
            torso(.015,0,-.045);rot("head","x",-.07);
          }else{
            leg(lead,.58,-.09,.035,.46,.50);leg(other,.015,.08,.11,.34);
            arm(lead,1.49,.20,.14,.09,-.32);arm(other,2.37,.35,.24,.53,-.21);
            torso(-sign*.19,sign*.09,-.04);rot("head","y",-sign*.31);shift(-sign*.050,0);
          }break;
        case 4: // Strong diagonals and a compact contraction are deliberately unlike the softer pop groove.
          if(front){
            for(const side of ["r","l"]){arm(side,2.52,.07,.10,.015,-.13);leg(side,.47,.10,.18);}
            torso(0,0,-.07);rise=.093;
          }else if(back){
            leg("r",.31,.76,1.13);leg("l",.33,.71,1.13);arm("l",.13,.94,1.24,-.70);arm("r",.04,1.12,.96,-.61);
            torso(.12,.06,.38);rot("head","x",.23);shift(0,.02);
          }else{
            arm(lead,1.92,.13,.08,.05,-.35);arm(other,.08,.77,1.36,-.66,.33);
            leg(lead,.50,.045,.105);leg(other,.09,.44,.70);
            torso(-sign*.38,-sign*.17,.10);rot("head","y",-sign*.32);shift(sign*.09,-.025);
          }break;
        case 5: // Pop calls use a single upward point, gliding side steps and a two-pulse rebound.
          if(front){
            arm("r",2.78,.14,.07,-.09,-.19);arm("l",.48,.19,1.37,-.49,.20);
            leg("r",.24,.12,.24);leg("l",.10,-.13,.42,.04,.26);torso(.25,-.15,-.06);shift(.055,-.02);
          }else if(back){
            const pulse=.5+.5*Math.cos(4*Math.PI*(p-.5));
            for(const side of ["r","l"]){arm(side,.64,.26,.81+.39*pulse,.13);leg(side,.18,.25+.23*pulse,.38+.42*pulse);}
            torso(-.09,.03,.10+.08*pulse);shift(0,.035);rot("head","x",.13*pulse);
          }else{
            leg(lead,.48,-.10,.065,.12,.08);leg(other,.07,.29,.51);
            arm(lead,.98,.13,.56,-.09);arm(other,.34,.61,.71,-.17);
            torso(sign*.14,sign*.22,-.035);shift(sign*.15,.015);
          }break;
        case 6: // Fitness march, side punches and a neutral squat.
          if(front){
            leg("r",.11,1.27,1.31);leg("l",.10,.015,.095);
            arm("l",.18,1.09,.58);arm("r",.22,-.21,1.05);torso(-.22,.04,.11);shift(-.043,0);rise=.034;
          }else if(back){
            for(const side of ["r","l"]){leg(side,.22,.91,1.49,.13);arm(side,.22,1.39,.17);}
            torso(0,0,.28);shift(0,.072);rot("head","x",-.11);
          }else{
            arm(lead,1.45,.43,.065,.035);arm(other,.09,.47,1.51,-.18);
            leg(lead,.46,.53,.87,.07);leg(other,.26,-.16,.10,.08);torso(-sign*.40,-sign*.12,.15);
            shift(sign*.12,-.03);
          }break;
        case 7: // The shoulder initiates a travelling wave before the elbow and wrist follow.
          if(front){
            for(const side of ["r","l"]){arm(side,1.15,.16,.34,.23+.21*ripple,.25*sweep);leg(side,.07,.17,.31);}
            torso(.04,.04,-.25+.30*sweep);rot("hip","x",.17-.24*sweep);rot("neck","x",-.13*ripple);
          }else if(back){
            const snap=Math.sin(TAU*(p-.08));
            leg("l",.06,.17,.52,.07,.17);leg("r",.08,.12,.20);
            arm("r",1.53,.18,.31,.20,.44);arm("l",.49,.31,1.15,-.28);
            torso(-.25,-.14,-.055);shift(-.090,.025,.22+.17*snap);
          }else{
            arm(lead,1.34+.30*Math.sin(TAU*p+.65),.14,.30,
              .28+.50*Math.sin(TAU*p-.61),.88*Math.sin(TAU*p-1.79));
            arm(other,.79,.20,.81,.29,-.32);leg(lead,.24,.14,.29,.07);leg(other,.055,.17,.37);
            torso(-sign*.22,sign*.15,-.035);shift(sign*.075,.02*ripple,-sign*.13);
          }break;
        case 8: // On2 emphasises the delayed break and ball-of-foot pivots.
          if(front){
            const late=smoothWindow(p,.24,.61);
            leg("r",.09,.14+.65*late,.27,.07,.115);leg("l",.04,-.26,.20);
            arm("l",.92,.38,.63);arm("r",.36,.02,1.28);torso(-.41,.075,.075);shift(.051,-.135*late);
          }else if(back){
            leg("r",.11,-.52,.67,.13,.27);leg("l",.05,.34,.47);
            arm("r",.83,.48,.72,.12);arm("l",.17,.24,1.27);torso(.43,-.10,.035);shift(-.07,.13);
          }else{
            const turn=.29+.53*smoothWindow(p,.18,.66);
            leg(lead,.11,.13,.22,.53,.27);leg(other,.09,.49,.65,-.10,.24);
            arm(lead,.76,.42,.83,.19);arm(other,1.65,.17,.49,.25);
            torso(-sign*.47,-sign*.07,-.04);rot("hip","y",-sign*turn);rot("head","y",-sign*.29);
            shift(sign*.06,-.02);rise=.023;
          }break;
      }
      bones.hip.updateMatrix();
      const newFloor=Math.min(lowestFoot("l"),lowestFoot("r"));
      bones.hip.position.y+=floorBefore-newFloor+rise*weight;
    }

    const ringScale=child?.89:1,heldRadius=hoopRadius*ringScale;
    let ring=null;
    const armMatrix=new T.Matrix4(), grip=new T.Vector3(), atRest=new T.Vector3(), target=new T.Vector3(), rim=new T.Vector3();
    const homeQ=new T.Quaternion(), trickQ=new T.Quaternion(), angles=new T.Euler();
    const gripBones=["hip","body","rArm","rElbow","rHand"];
    function setAngle(bone,axis,target,weight){
      bone.rotation[axis]+=(target-bone.rotation[axis])*weight;
    }
    function hoop(held=false,trick=0,time=0){
      if(!held){if(ring)ring.visible=false;return;}
      if(!ring){
        ring=new T.Mesh(ringFor(T,palette),resourcesFor(T).ringMaterial);
        ring.name="Aro de gimnasia";ring.scale.setScalar(ringScale);model.add(ring);
      }
      ring.visible=true;
      const t=Math.max(0,Number.isFinite(time)?time:0), id=trick>=1&&trick<=6?Math.floor(trick):0;
      const mix=id?smoothWindow(t,0,.42)*(1-smoothWindow(t,1.98,2.40)):0;
      const angle=t*TAU*(id===1?1.9:1.5);
      const flick=smoothWindow(t,.10,.55)*(1-smoothWindow(t,.58,1.04));
      const catchReach=smoothWindow(t,1.38,1.86)*(1-smoothWindow(t,1.92,2.31));
      // Give the hoop hand an open channel beside the body, preserving the free arm's choreography.
      const upper=bones.rArm,elbow=bones.rElbow,hand=bones.rHand;
      let pitch=.16,spread=.40,bend=.22,curve=.035,wrist=-.10;
      if(id===1){
        pitch+=mix*(.25+.10*Math.sin(angle));spread+=mix*.65;bend+=mix*.53;
        setAngle(bones.lArm,"z",-1.12,mix*.80);setAngle(bones.lElbow,"x",.52,mix*.76);
      }else if(id===2){
        pitch+=mix*.12;spread+=mix*2.22;bend+=mix*.12;curve+=mix*.23;
        wrist+=mix*(.33*Math.sin(angle));
      }else if(id===3){
        const reach=flick+catchReach;
        pitch+=.66*reach;spread+=.49*mix+.63*reach;bend+=.45*mix-.25*reach;
        setAngle(bones.lArm,"z",-.65,mix*.58);
      }else if(id>=4){
        // Three additional hand-held figures. During each one the palm stays on the rim.
        const beat=TAU*(t-.22), s=Math.sin(beat), c=Math.cos(beat);
        if(id===4){
          spread+=mix*(1.01+.18*s);pitch+=mix*(.05+.18*c);
          wrist+=mix*.53*s;
        }else if(id===5){
          pitch+=mix*(1.16-.24*c);spread+=mix*(.08+.33*s);
          bend+=mix*.25;wrist+=mix*.55*c;
          setAngle(bones.lArm,"z",-1.58,mix*.86);
        }else{
          pitch+=mix*.70;spread+=mix*(.33+.78*s);
          bend+=mix*(.33-.11*c);wrist-=mix*.62*s;
          setAngle(bones.lArm,"z",-1.95,mix*.78);
        }
      }
      setAngle(upper,"x",pitch,.88);setAngle(upper,"z",spread,.94);setAngle(upper,"y",0,.85);
      setAngle(elbow,"x",bend,.93);setAngle(elbow,"z",curve,.90);
      setAngle(hand,"z",wrist,.87);setAngle(hand,"x",-.08,.86);
      armMatrix.identity();
      for(const part of gripBones){const bone=bones[part];bone.updateMatrix();armMatrix.multiply(bone.matrix);}
      grip.set(0,child?-.053:-.060,-.014).applyMatrix4(armMatrix);
      homeQ.setFromEuler(angles.set(.03,1.04,.24,"YXZ"));
      rim.set(0,heldRadius,0).applyQuaternion(homeQ);
      atRest.copy(grip).sub(rim);
      trickQ.copy(homeQ);target.copy(atRest);
      if(id===1){
        const hip=bones.hip.position;
        target.set(hip.x+.181*Math.cos(angle),hip.y+.127+.025*Math.sin(angle),hip.z+.174*Math.sin(angle));
        trickQ.setFromEuler(angles.set(-Math.PI*.5+.13*Math.sin(angle),angle,.12*Math.cos(angle),"YXZ"));
      }else if(id===2){
        // The palm follows the inside edge as the hoop circles horizontally overhead.
        trickQ.setFromEuler(angles.set(-Math.PI*.5+.09*Math.sin(angle),angle,.13*Math.cos(angle),"YXZ"));
        rim.set(heldRadius-.014*ringScale,0,0).applyQuaternion(trickQ);
        target.copy(grip).sub(rim);target.y+=.024;
      }else if(id===3){
        // Release and catch coincide with the palm. The intervening path is a parabola with one full flip.
        const flight=Math.max(0,Math.min(1,(t-.48)/1.38)), arc=4*flight*(1-flight);
        const flip=TAU*smoothWindow(flight,0,1);
        trickQ.setFromEuler(angles.set(.03+flip,1.04+.20*arc,.24+.13*arc,"YXZ"));
        target.copy(atRest);target.y+=1.11*arc;target.x+=.12*arc;target.z-=.22*arc;
        // Use the complete flip including its second half, which quaternion shortest-path blending would skip.
        if(t>=.48&&t<=1.86){ring.quaternion.copy(trickQ);ring.position.copy(target);return;}
      }else if(id>=4){
        const beat=TAU*(t-.22);
        let bearing=0;
        if(id===4){
          // Wheel in a vertical plane, outside the right shoulder.
          bearing=TAU*2*smoothWindow(t,.19,2.18);
          trickQ.setFromEuler(angles.set(.06,1.14,.06,"YXZ"));
        }else if(id===5){
          // A vertical, forward-facing circle beyond the fingertips.
          bearing=TAU*2*smoothWindow(t,.18,2.2);
          trickQ.setFromEuler(angles.set(.08,.13*Math.sin(beat),0,"YXZ"));
        }else{
          bearing=1.26*Math.sin(beat);
          trickQ.setFromEuler(angles.set(.12,.08+.23*Math.sin(beat),0,"YXZ"));
        }
        ring.quaternion.copy(homeQ).slerp(trickQ,mix);
        // Turning the tape independently of the plane gives the wheel a physical rotation.
        angles.set(0,0,id===6?bearing*mix:bearing);trickQ.setFromEuler(angles);
        ring.quaternion.multiply(trickQ);
        rim.set(0,heldRadius,0).applyQuaternion(ring.quaternion);
        ring.position.copy(grip).sub(rim);
        return;
      }
      ring.quaternion.copy(homeQ).slerp(trickQ,mix);
      ring.position.copy(atRest).lerp(target,mix);
      if(id===2)ring.position.x+=.20*Math.sin(Math.PI*mix);
    }
    pose();
    return {root,pose,step,hoop,height,shadowScale,dispose(){root.wardrobeRig.release?.();if(skeleton.dispose)skeleton.dispose();}};
  }
  window.danceStepNames=stepNames;
  window.makeDancer=makeDancer;
})();
