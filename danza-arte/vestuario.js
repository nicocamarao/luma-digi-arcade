/* The dress, appliqués and accessories share the dancer's skeleton, in the same bind space. */
window.createWardrobe=function createWardrobe(T,{storage,styles,state,profile,select}){
  const costumes=['De ensayo','Salsa · Volados','Bachata · Flecos','Flamenco · Lunares','Ballet · Tutú','K-pop · Plisado','Pop · Disco','Gymdance · Equipo','Árabe · Monedas','On2 · Gala'];
  const hats=['Sin tocado','Rosa','Corona','Moño','Auriculares','Gorra','Diadema','Orejas de gato'];
  const extras=['Pulseras','Collar','Lentes','Estrellas','Alas'];
  const shades=['#d84270','#367f85','#9575bb','#d78b31','#5479be','#b44852'];
  const toneNames=['Frambuesa','Turquesa','Lavanda','Ámbar','Azul','Coral'];
  const faces=['#ce9273','#a96949','#eed0ad','#81503c','#deb196','#ac745b'];
  const hair=['Rodete','Cola alta','Trenzado','Rizos','Melena','Dos rodetes'];
  const encode=({costume,hat,bits,color})=>costume|(hat<<4)|(bits<<7)|(color<<12);
  const decode=v=>({costume:v&15,hat:v>>4&7,bits:v>>7&31,color:v>>12&7});
  const valid=v=>Number.isInteger(v)&&v>=0&&v<(6<<12)&&(v&15)<10;
  const presets=[[1,1,3,0],[2,3,1,1],[3,1,2,5],[4,2,0,2],[5,7,8,4],[6,4,5,3],[7,5,1,0],[8,6,3,1],[9,3,10,4]];
  const preset=i=>{const [costume,hat,bits,color]=presets[i];return encode({costume,hat,bits,color});};
  const data=storage.get('camarin',[]);
  const suits=styles.map((_,i)=>valid(data?.[i])?data[i]:preset(i));
  const get=i=>suits[i];
  const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.55,metalness:.1,side:T.DoubleSide});
  const pool=new Map();
  function dress(a,v){
    const rig=a?.root?.wardrobeRig;
    if(!rig)return;
    if(!valid(v))v=rig.palette<<12;
    if(rig.current===v)return;
    rig.current=v;
    rig.release?.();
    const item=decode(v);
    rig.mesh.geometry=rig.make(item.color);
    if(!(v&4095))return;
    const key=v+(rig.child?32768:0);
    if(!pool.has(key))pool.set(key,{count:0,g:rig.make(item.color,parts=>sew(parts,item))});
    const slot=pool.get(key);slot.count++;
    const fabric=new T.SkinnedMesh(slot.g,material);
    fabric.name='Vestuario · '+costumes[item.costume];fabric.frustumCulled=false;
    fabric.bind(rig.mesh.skeleton,rig.mesh.bindMatrix);
    rig.mesh.parent.add(fabric);
    rig.release=()=>{
      fabric.removeFromParent();
      if(--slot.count===0){slot.g.dispose();pool.delete(key);}
      rig.release=null;
    };
  }

  function sew({loft,line,oval,vertex,indices,cloth,pants,trim,shoe},{costume:c,hat,bits}){
    const tau=2*Math.PI, sin=Math.sin,cos=Math.cos, sides=[-1,1], gold='#ffca59', white='#fff8e7', midnight='#29223d';
    const mix=(a,b,x)=>new T.Color(a).lerp(new T.Color(b),x);
    const light=mix(cloth,white,.42),dark=mix(cloth,midnight,.55);
    const bead=(joint,x,y,z,r,color)=>oval(joint,x,y,z,r,r,r,color,8,4);
    const loop=(b,cx,y,cz,rx,rz,r,col,dy=()=>0,n=32)=>line(b,Array.from({length:n+1},(_,i)=>{
      const a=tau*i/n;return [cx+rx*sin(a),y+dy(a),cz-rz*cos(a)];}),r,col,6);
    const star=(joint,x,y,z,r,col)=>{
      const center=vertex(x,y,z,col,joint);
      for(let j=0;j<10;j++){
        const angle=j*tau/10,rad=j%2?r*.44:r;
        vertex(x+rad*sin(angle),y+rad*cos(angle),z,col,joint);
        indices.push(center,center+1+j,center+1+(j+1)%10);
      }
    };
    const both=fn=>sides.forEach(s=>fn(s,s<0?'l':'r'));

    // Corrugated fabric rings. A partial thigh weight carries the longer ruffles through high kicks.
    function skirt(top,bottom,start,end,base,hem,folds=12,wave=.018,tilt=0,pleats=false){
      const n=folds*5,rows=[0,.34,.76,.9,.91,1],baseIndices=[];
      rows.forEach((u,j)=>{
        const idx=[];
        for(let k=0;k<n;k++){
          const a=tau*k/n,t=cos(folds*a),r=start+(end-start)*u+wave*u*t;
          const y=top+(bottom-top)*u+u*(tilt*sin(a)+.55*wave*sin(folds*a));
          const col=j>=4?hem:pleats&&t<-.55?dark:base;
          const leg=sin(a)<0?'lLeg':'rLeg',weight=Math.max(0,Math.min(.62,(.79-y)*2.8));
          idx.push(vertex(r*sin(a),y,.01-r*(.74+.09*u)*cos(a),col,'hip',leg,weight));
        }
        if(j)for(let k=0;k<n;k++){
          const l=(k+1)%n,p=baseIndices[j-1];
          indices.push(p[k],p[l],idx[k],idx[k],p[l],idx[l]);
        }
        baseIndices.push(idx);
      });
    }
    function belt(color,border){
      loft('hip',[[.914,.171,.121,0,.011],[.946,.165,.119,0,.009],[.979,.154,.107,0,.006,'body',.2],[.996,.145,.104,0,.004,'body',.31]],color,24);
      loop('hip',0,.925,.01,.172,.123,.006,border);
      oval('hip',0,.953,-.11,.028,.022,.009,border);
      bead('hip',0,.953,-.118,.012,trim);
    }
    function chevron(y,col,r){
      for(const s of sides)for(const d of sides){
        line('body',[[s*.146,y+.075,d*.06],[s*.094,y+.027,d*.084],[0,y-.03,d*.111-.004]],r,col,6);
      }
    }
    const legwear=(col,edge,flare=.049)=>both((s,b)=>{
      loft(b+'Knee',[[.105,flare,flare,s*.091,.005],[.192,.049,.055,s*.091,.008],[.327,.061,.062,s*.093,.011],[.391,.057,.059,s*.092,.003]],col,16);
      for(const y of [.327,.35])loop(b+'Knee',s*.093,y,.009,.061,.062,.006,edge);
    });
    if(c===1){
      skirt(.952,.692,.17,.27,cloth,gold,10,.022,-.062);
      skirt(.965,.769,.168,.268,light,white,10,.025,-.05);
      skirt(.973,.844,.167,.246,cloth,gold,10,.025,-.027);
      belt(dark,gold);
      both((s,b)=>{oval(b+'Arm',s*.179,1.337,0,.075,.062,.072,cloth);loop(b+'Arm',s*.179,1.312,0,.069,.067,.006,gold);});
    }
    if(c===2||c===8){
      belt(c===2?trim:dark,gold);
      const n=c===2?36:24;
      for(let i=0;i<n;i++){
        const a=tau*i/n,x=sin(a),z=-cos(a),y=.864+.046*cos(a*2),len=c===2?.148:.047;
        const path=[[.174*x,.94,.009+.128*z],[.188*x,y,.009+.143*z],[.204*sin(a+.084),y-len,.01-.151*cos(a+.084)]];
        line('hip',path,c===2?.01:.004,c===8?gold:i%2?trim:cloth);
        bead('hip',...path[2],c===8?.019:.009,gold);
      }
      if(c===8){
        both((s,b)=>{
          loft(b+'Knee',[[.112,.043,.047,s*.091,.004],[.19,.081,.084,s*.091,.009],[.324,.089,.093,s*.093,.011],[.473,.067,.076,s*.091,-.005]],cloth);
          loop(b+'Knee',s*.091,.118,.004,.046,.05,.009,gold);
          loft(b+'Leg',[[.457,.066,.074,s*.091,-.008],[.577,.092,.095,s*.092,0],[.743,.097,.103,s*.088,.004],[.881,.083,.093,s*.085,.01]],cloth);
          loop(b+'Arm',s*.184,1.24,0,.057,.058,.012,gold);
        });
      }else chevron(1.28,gold,.008);
    }
    if(c===3){
      for(let i=0;i<3;i++)skirt(.96-i*.129,.738-i*.137,.17+i*.043,.268+i*.05,i===1?midnight:cloth,i===1?gold:midnight,12,.028,.026);
      for(let i=0;i<24;i++){
        const a=tau*i/24;
        bead('hip',.249*sin(a),.791+.02*sin(a),.01-.208*cos(a),.014,white);
      }
      belt(midnight,cloth);
      both((s,b)=>{
        loft(b+'Elbow',[[.927,.09,.086,s*.215,-.007],[.994,.059,.056,s*.21],[1.07,.044,.046,s*.204]],cloth);
        loop(b+'Elbow',s*.215,.929,-.007,.089,.086,.007,midnight);
      });
    }
    if(c===4){
      skirt(.971,.803,.168,.349,light,white,16,.017);
      skirt(.985,.849,.164,.365,cloth,trim,16,.016);
      skirt(.995,.892,.16,.334,light,white,16,.014);
      belt(trim,white);
      both((s,b)=>{
        for(const d of sides)line(b+'Knee',[[s*.091,.139,.005+d*.042],[s*.091+d*.046,.189,.004],[s*.091,.24,.011-d*.049],[s*.091-d*.059,.287,.009],[s*.091,.33,.014+d*.063]],.009,light);
        oval(b+'Arm',s*.177,1.36,0,.069,.058,.071,light);
      });
    }
    if(c===5){
      skirt(.968,.717,.159,.276,midnight,white,14,.012,0,true);
      loop('hip',0,.762,.01,.261,.214,.008,trim);
      belt(midnight,trim);
      chevron(1.269,white,.012);chevron(1.239,trim,.007);
      both((s,b)=>{star(b+'Arm',s*.181,1.341,-.059,.036,white);});
      legwear(white,cloth);
    }
    if(c===6){
      belt(light,gold);legwear(cloth,trim,.097);
      for(const d of sides){
        star('body',0,1.247,d*.116,.095,gold);
        star('body',0,1.247,d*.118,.061,white);
        for(const s of sides)star('body',.089*s,1.304,d*.089,.024,white);
      }
    }
    if(c===7){
      belt(midnight,white);chevron(1.268,white,.016);legwear(dark,trim);
      both((s,b)=>{
        for(const y of [1.276,1.3])loop(b+'Arm',s*.179,y,0,.058,.059,.009,white);
        loft(b+'Leg',[[.664,.084,.093,s*.089,.003],[.805,.088,.099,s*.087,.008],[.875,.084,.094,s*.084,.01]],midnight);
        loop(b+'Leg',s*.089,.675,.003,.085,.093,.007,cloth);
      });
    }
    if(c===9){
      skirt(.946,.719,.167,.276,cloth,white,12,.022,.096);
      belt(trim,gold);
      both((s,b)=>{
        for(const d of sides)line('body',[[s*.113,1.386,d*.059],[s*.068,1.31,d*.092],[0,1.148,d*.104]],.02,midnight);
        loft(b+'Arm',[[1.184,.059,.059,s*.19],[1.31,.065,.068,s*.177],[1.394,.053,.053,s*.162]],midnight);
        loop(b+'Arm',s*.19,1.195,0,.059,.06,.007,gold);
      });
      for(let j=0;j<3;j++)bead('body',0,1.17-j*.046,-.112,.009,gold);
    }
    if(hat===1){
      for(let n=0;n<8;n++){
        const a=n*tau/8;
        oval('head',.088+.031*sin(a),1.656+.033*cos(a),-.06,.023,.023,.019,n%2?cloth:light);
      }
      bead('head',.088,1.656,-.081,.022,gold);
    }
    if(hat===2){
      loop('head',0,1.685,-.009,.096,.099,.011,gold);
      for(let j=0;j<8;j++){
        const a=tau*j/8,x=.096*sin(a),z=-.009-.098*cos(a),y=1.747+.02*cos(a*2);
        loft('head',[[1.679,.035,.034,x,z],[y,.003,.003,1.08*x,1.08*z]],gold,7);
        bead('head',1.08*x,y,1.08*z,.012,j%2?white:trim);
      }
    }
    if(hat===3||hat===7){
      for(const s of sides){
        if(hat===3){
          oval('head',.057*s,1.709,-.012,.055,.042,.032,cloth);
          oval('head',.069*s,1.71,-.031,.024,.025,.017,light);
        }else{
          loft('head',[[1.654,.053,.035,s*.069,0],[1.767,.004,.004,s*.093,.008]],midnight,7);
          loft('head',[[1.669,.031,.016,s*.073,-.022],[1.741,.002,.003,s*.09,-.005]],trim,7);
        }
      }
      if(hat===3)bead('head',0,1.707,-.023,.031,gold);
    }
    if(hat===4){
      line('head',Array.from({length:17},(_,i)=>[.113*cos(i*Math.PI/16),1.561+.174*sin(i*Math.PI/16),0]),.014,midnight,8);
      for(const s of sides){
        oval('head',s*.111,1.558,0,.029,.059,.052,cloth);
        oval('head',s*.135,1.558,0,.012,.043,.04,trim);
      }
    }
    if(hat===5){
      loft('head',[[1.613,.117,.122],[1.674,.114,.114],[1.718,.071,.072],[1.729,.025,.025]],cloth,24);
      oval('head',0,1.615,-.122,.112,.013,.078,trim,18,5);
      star('head',0,1.665,-.119,.034,white);
    }
    if(hat===6){
      loop('head',0,1.636,0,.111,.116,.009,gold,a=>-.035*cos(a));
      for(let i=-3;i<=3;i++){
        const a=i*.34;bead('head',.112*sin(a),1.603-.013*cos(2*a),-.116*cos(a),i===0?.016:.01,i===0?cloth:gold);
      }
    }
    if(bits&1)both((s,b)=>{
      for(let i=0;i<3;i++)loop(b+'Elbow',s*.214,.936+i*.018,-.006,.031,.037,.008,[gold,cloth,trim][i],undefined,14);
    });
    if(bits&2){
      loop('body',0,1.381,0,.108,.107,.005,gold,a=>-.056*cos(a));
      bead('body',0,1.308,-.113,.018,gold);bead('body',0,1.308,-.123,.011,trim);
    }
    if(bits&4){
      line('head',[[-.085,1.576,-.094],[0,1.576,-.105],[.085,1.576,-.094]],.006,gold);
      for(const s of sides){
        oval('head',s*.041,1.566,-.101,.04,.027,.01,midnight);
        line('head',[[s*.073,1.576,-.1],[s*.102,1.572,-.04],[s*.105,1.566,.01]],.005,midnight);
        line('head',[[s*.047,1.554,-.111],[s*.03,1.575,-.111]],.003,trim);
      }
    }
    if(bits&8)for(const s of sides){
      line('head',[[s*.096,1.534,-.008],[s*.108,1.497,-.015]],.004,gold);
      star('head',s*.108,1.489,-.018,.029,gold);
    }
    if(bits&16)for(const s of sides){
      for(const [rise,w,h] of [[1,.315,.29],[-1,.252,.19]]){
        const p=[[s*.028,1.283,.108],[s*w*.73,1.283+rise*h,.167],[s*w,1.283+rise*h*.92,.2],[s*w*.98,1.283+rise*h*.42,.2],[s*w*.57,1.283+rise*h*.08,.15]];
        const center=vertex(s*w*.64,1.283+rise*h*.51,.179,trim,'body');
        p.forEach(([x,y,z],i)=>{vertex(x,y,z,i%2?white:light,'body');indices.push(center,center+i+1,center+(i+1)%p.length+1);});
        line('body',[...p,p[0]],.008,gold);
        star('body',s*w*.74,1.283+rise*h*.6,.204,.036,white);
      }
    }
  }

  let preview=null;
  function previewScene(){
    if(preview)return preview;
    const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power',preserveDrawingBuffer:true});
    renderer.setSize(426,730,false);
    renderer.outputColorSpace=T.SRGBColorSpace;
    const scene=new T.Scene(),cam=new T.OrthographicCamera(-.584,.584,1,-1,.01,10);
    const sun=new T.DirectionalLight(0xfff6e6,1.95);sun.position.set(3,4,-3);
    const rim=new T.DirectionalLight(0xf2d9ff,2.1);rim.position.set(-2,3,3);
    scene.add(new T.HemisphereLight(0xfff7fe,0xe7c9ed,1.94),sun,rim);
    const canvas=renderer.domElement;
    canvas.setAttribute('aria-label','Vista previa en 3D');canvas.setAttribute('role','img');
    let figure,key='';
    function paint(face,age,suit,angle,zoom){
      if(key!==face+'-'+age){
        if(figure){scene.remove(figure.root);figure.dispose();}
        key=face+'-'+age;figure=window.makeDancer(T,{look:face,palette:0,age});
        scene.add(figure.root);
      }
      dress(figure,suit);
      figure.root.rotation.y=angle;
      const bones=figure.root.wardrobeRig.mesh.skeleton;
      bones.getBoneByName('lArm').rotation.z=-.38;
      bones.getBoneByName('rArm').rotation.z=.38;
      const height=figure.height,y=height*(zoom?.855:.528);
      cam.zoom=(zoom?4.2:1.735)/height;
      cam.position.set(0,y+.18,-4);cam.lookAt(0,y,0);cam.updateProjectionMatrix();
      renderer.render(scene,cam);
    }
    return preview={canvas,paint};
  }
  function panel(content,close){
    const p=state(),draft=suits.map(decode);
    let i=p.choice,face=p.look,angle=-.17,zoom=false;
    const item=()=>draft[i];
    function el(tag,cls='',text=''){
      const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e;
    }
    function btn(text,cls,fn){
      const b=el('button',cls,text);b.type='button';b.onclick=fn;return b;
    }
    function field(label,control){
      const l=el('label','field',label);l.append(control);return l;
    }
    function list(values,idx,name,fn){
      const s=el('select');s.name=name;
      values.forEach((label,j)=>s.append(new Option(label,String(j))));
      s.value=String(idx);s.onchange=()=>fn(Number(s.value));return s;
    }
    function palette(label,colors,names,fn){
      const group=el('div','field'),title=el('span'),row=el('div','wr-swatches');
      row.setAttribute('role','group');row.setAttribute('aria-label',label);
      const buttons=colors.map((color,j)=>{
        const b=btn('','',()=>fn(j));b.style.backgroundColor=color;
        b.setAttribute('aria-label',names[j]);b.title=names[j];row.append(b);return b;
      });
      group.append(title,row);
      return {group,set(k){title.textContent=label+' · '+names[k];buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(k===j)));}};
    }
    const form=el('form','wr-form'),grid=el('div','wr-grid'),stage=el('div','wr-stage'),body=el('div','wr-panes');
    const panes=['Vestuario','Accesorios','Perfil'].map(()=>el('div','wr-page'));
    const tabs=el('div','wr-tabs'),buttons=['Vestuario','Accesorios','Perfil'].map((name,j)=>{
      const b=btn(name,'',()=>switchTab(j));tabs.append(b);return b;
    });
    function switchTab(k){
      panes.forEach((e,j)=>{e.hidden=j!==k;buttons[j].setAttribute('aria-pressed',String(j===k));});
      body.scrollTop=0;
    }
    const style=list(styles.map(s=>s.name),i,'estilo',j=>{i=j;update();});
    const suit=list(costumes,item().costume,'traje',j=>{item().costume=j;update();});
    const hat=list(hats,item().hat,'tocado',j=>{item().hat=j;update();});
    const color=palette('Color',shades,toneNames,j=>{item().color=j;update();});
    const look=palette('Pelo',faces,hair,j=>{face=j;update();});
    const name=el('input');name.name='name';name.value=p.name;name.maxLength=20;name.autocomplete='off';
    const age=list(['Niña','Adulta'],p.age,'age',()=>update());
    const opt=el('div','wr-options');
    const choices=extras.map((text,j)=>{
      const b=btn(text,'',()=>{item().bits^=1<<j;update();});b.setAttribute('aria-label',text);opt.append(b);return b;
    });
    const reset=btn('Usar conjunto sugerido','wr-reset',()=>{draft[i]=decode(preset(i));update();});
    panes[0].append(field('Estilo de baile',style),field('Disfraz',suit),color.group,reset);
    const accessoryStyle=el('strong','wr-current');
    panes[1].append(accessoryStyle,field('Tocado',hat),opt);
    panes[2].append(field('Nombre en la sala',name),field('Edad',age),look.group);
    const submit=el('button','style-start','Guardar y usar');submit.type='submit';
    form.onsubmit=e=>{
      e.preventDefault();
      draft.forEach((d,j)=>suits[j]=encode(d));storage.set('camarin',suits);
      close();
      profile({name:name.value.trim()||'Bailarina',age:Number(age.value),look:face,palette:item().color});
      if(i!==state().choice)select(i);
    };
    const controls=el('div','wr-preview-controls'),holder=el('div','wr-holder');
    const turn=btn('Girar','',()=>{angle+=Math.PI/2;update();});
    const detail=btn('Acercar','',()=>{zoom=!zoom;update();});
    controls.append(turn,detail);stage.append(holder,controls);
    let view;
    try{view=previewScene();holder.append(view.canvas);}
    catch(e){holder.append(el('span','wr-fallback','Podés ver el conjunto al guardar.'));controls.hidden=true;}
    function update(){
      const d=item();suit.value=d.costume;hat.value=d.hat;color.set(d.color);look.set(face);
      accessoryStyle.textContent=styles[i].name;
      choices.forEach((b,j)=>b.setAttribute('aria-pressed',String(!!(d.bits&1<<j))));
      detail.textContent=zoom?'Alejar':'Acercar';holder.classList.toggle('wr-zoom',zoom);
      view?.paint(face,Number(age.value),encode(d),angle,zoom);
    }
    body.append(...panes);grid.append(stage,body);
    const foot=el('div','wr-foot');
    foot.append(el('span','','Cada estilo guarda su propio conjunto.'),submit);
    form.append(tabs,grid,foot);content.append(form);
    switchTab(0);update();
  }
  return {get,dress,panel};
};
