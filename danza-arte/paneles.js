/* Menus for a single local game. Player-supplied fields are inserted as text nodes. */
window.installPanels = function installPanels(api) {
  "use strict";
  const $ = id => document.getElementById(id);
  const veil=$("veil"), panel=$("panel"), title=$("panel-title"), content=$("content"), closeButton=$("close");
  const headings={classes:"Elegí tu estilo",travel:"Ir a…",peers:"Multijugador",profile:"Camarín",help:"Cómo jugar",choreo:"Armar coreo",canteen:"Cantina",equipment:"Aros y cintas",tricks:"Elegí un truco"};
  let current="",previousFocus=null,networkSignature="",chosen=0;
  const node=(tag,css,text)=>{
    const e=document.createElement(tag);
    if(css)e.className=css;
    if(text!==undefined)e.textContent=String(text);
    return e;
  };
  const add=(parent,...children)=>{parent.append(...children);return parent;};
  function button(caption,css,fn){
    const e=node("button",css,caption);e.type="button";e.addEventListener("click",fn);return e;
  }
  function actionThenClose(action){close();action();}
  function setTab(){
    document.querySelectorAll("[data-tab]").forEach(b=>{
      const selected=b.dataset.tab===(["travel","classes"].includes(current)?current:"explore");
      b.classList.toggle("selected",selected);
      if(selected)b.setAttribute("aria-current","page");else b.removeAttribute("aria-current");
    });
  }
  function close(){
    if(!current)return;
    current="";veil.hidden=true;setTab();
    if(typeof api.removedModal==="function")api.removedModal();
    if(previousFocus?.isConnected)previousFocus.focus({preventScroll:true});
    else $("view")?.focus({preventScroll:true});
  }
  function open(kind){
    if(!Object.prototype.hasOwnProperty.call(headings,kind))return;
    if(!current)previousFocus=document.activeElement;
    current=kind;networkSignature="";chosen=Math.max(0,Math.min(8,Number(api.state().choice)||0));
    title.textContent=headings[kind];veil.hidden=false;setTab();
    content.replaceChildren();panel.scrollTop=0;
    ({classes:classesPanel,travel:travelPanel,peers:peersPanel,profile:profilePanel,help:helpPanel,choreo:()=>api.editChoreo(content,close),canteen:()=>api.renderShop(content,close),equipment:()=>api.equipmentPanel(content,close),tricks:()=>api.tricksPanel(content,close)})[kind]();
    closeButton.focus({preventScroll:true});
  }
  closeButton.addEventListener("click",close);
  veil.addEventListener("click",e=>{if(e.target===veil)close();});
  panel.addEventListener("keydown",e=>{
    if(e.key==="Tab"){
      const list=[...panel.querySelectorAll("button:not(:disabled),input:not(:disabled),a[href],select:not(:disabled),summary")].filter(el=>el.getClientRects().length);
      const first=list[0],last=list[list.length-1];
      if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus();}
      if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}
    }
  });
  document.addEventListener("keydown",e=>{if(current&&e.key==="Escape"){e.preventDefault();e.stopImmediatePropagation();close();}},true);

  function classesPanel(){
    const grid=node("div","style-grid"),foot=node("div","class-bottom"),details=node("div");
    const name=node("strong"),cue=node("span");add(details,add(node("p"),name,cue));
    const choose=button("Usar este estilo","style-start",()=>actionThenClose(()=>api.select(chosen)));
    const cards=api.styles.map((style,i)=>{
      const card=button("","style-card",()=>{chosen=i;update();});
      const groove=node("span","groove");groove.setAttribute("aria-hidden","true");
      for(let j=0;j<8;j++){const bar=node("i");bar.style.height=(2+3*style.pattern[j])+"px";groove.append(bar);}
      card.setAttribute("aria-label",style.name+", "+style.bpm+" pulsos por minuto");
      add(card,groove,node("strong","",style.name),node("small","",style.bpm+" BPM"));grid.append(card);return card;
    });
    function update(){
      const s=api.styles[chosen];cards.forEach((el,i)=>el.setAttribute("aria-pressed",String(chosen===i)));
      name.textContent=s.name;cue.textContent=String(s.cue||"Seguí los tiempos de la clase.");
    }
    update();add(foot,details,choose);add(content,grid,foot);
  }

  const positions=["Volver al inicio","Ir al primer espejo","Ir al segundo espejo","Ir al fondo","Ir a los aros y las cintas","Ir a la cantina"];
  function travelPanel(){
    const list=node("div","travel-links");
    positions.forEach((label,i)=>list.append(button(label,i===4?"hoop-link":"",()=>actionThenClose(()=>api.teleport(i)))));
    content.append(list);
  }

  function peersPanel(){
    const layout=node("div","stack");
    const code=node("input");code.id="room-code";code.maxLength=16;code.autocomplete="off";code.spellcheck=false;code.autocapitalize="characters";code.value=api.state().room||"";code.setAttribute("aria-label","Código de sala");
    const form=node("form","stack"),label=add(node("label","field","Código de sala"),code),row=node("div","row"),submit=node("button","plain","Entrar a la sala");submit.type="submit";
    const message=node("span","subtle");message.setAttribute("role","status");
    form.addEventListener("submit",e=>{
      e.preventDefault();const clean=code.value.toUpperCase().replace(/[^A-Z0-9]/g,"").slice(0,16);
      if(!clean){message.textContent="Escribí un código con letras o números.";code.focus();return;}
      code.value=clean;
      if(api.changeRoom(clean)===false)message.textContent="Probá con otro código.";
      else{message.textContent="Sala seleccionada: "+clean;networkSignature="";refreshPeers();}
    });
    add(row,submit,message);add(form,label,row);
    const status=node("span","pill");status.id="peer-status";
    const people=node("div");people.id="peer-list";
    add(layout,node("p","intro","Abran el juego en dos dispositivos con Internet y usen el mismo código de sala. Cuando alguien empiece una coreo, tocá Bailar juntas para sumarte."),form,status,people);
    const doors=node("section","doors"),grid=node("div");grid.id="door-list";
    grid.setAttribute("aria-live","polite");
    add(doors,node("h3","","Puertas de la sala"),grid);
    add(layout,doors);content.append(layout);refreshPeers();api.doorSummary();
  }
  function refreshPeers(){
    if(current!=="peers")return;
    const s=api.state(),peers=Array.isArray(s.peers)?s.peers:[];
    const sig=JSON.stringify([s.net,s.room,s.name,peers.map(p=>[p.id,p.name,!!p.active,p.style])]);
    if(sig===networkSignature)return;
    networkSignature=sig;
    const status=$("peer-status"),list=$("peer-list");if(!status||!list)return;
    const netName=({online:"En línea",connecting:"Conectando",local:"Modo local",offline:"Modo local"})[s.net]||"Modo local";
    const total=peers.length+1;
    status.textContent=netName+" · "+(s.room||"")+" · "+total+(total===1?" participante":" participantes");
    const rows=[add(node("div","peer-row"),node("strong","",s.name||"Bailarina"),node("small","subtle","Vos"))];
    peers.forEach(p=>{
      const row=node("div","peer-row"),label=node("div");
      label.append(node("strong","",p.name||"Bailarina"));
      if(p.active&&api.styles[p.style]){const cap=node("div","subtle",api.styles[p.style].name);label.append(cap);add(row,label,button("Bailar juntas","plain",()=>actionThenClose(()=>api.joinPeer(p.id))));}
      else{add(row,label,node("small","subtle","Explorando"));}
      rows.push(row);
    });
    list.replaceChildren(...rows);
  }

  function profilePanel(){api.wardrobe.panel(content,close);}
  function externalLink(label,url){
    const link=node("a","",label);link.href=url;link.target="_blank";link.rel="noopener noreferrer";return link;
  }
  function musicCredits(){
    const tracks=window.academyAudio?.tracks;
    if(!Array.isArray(tracks)||!tracks.length)return null;
    const details=node("details","credits track-credits"),list=node("ul","track-list");
    details.append(node("summary","","Música, créditos y archivos MIDI"));
    for(const [i,t] of tracks.entries()){
      if(!t)continue;
      const item=node("li"),style=t.style||api.styles[t.index??i]?.name||"";
      const heading=node("h3","",style),title=node("p","track-title",t.title);
      const links=node("div","credit-links");
      if(t.source)links.append(externalLink("Fuente",t.source));
      if(t.license_url)links.append(externalLink(t.license,t.license_url));
      else if(t.license)links.append(node("span","",t.license));
      if(typeof t.midi==="string"&&t.midi){
        const midi=node("a","","Descargar MIDI");
        midi.href=t.midi.startsWith("data:")?t.midi:"data:audio/midi;base64,"+t.midi;
        midi.download="Danza-Arte-"+style.replace(/\s+/g,"-")+".mid";links.append(midi);
      }
      add(item,heading,title,node("p","",t.author),node("p","",t.adaptation),links);list.append(item);
    }
    return add(details,list);
  }
  function helpPanel(){
    const grid=node("div","help-list");
    for(const [key,text] of [["W A S D","Caminar por la academia"],["Flechas","Girar la cámara al explorar y elegir el próximo paso al bailar"],["1 a 4","Pirueta, gran salto, arabesque y ola de brazos"],["E","Usar puertas, accesorios o cantina"],["B","Bailar o sacar ritmo"],["M","Abrir accesos rápidos"],["R","Siguiente truco con aro o cinta"],["G","Dejar el accesorio en el piso"],["Esc","Cerrar el panel"]])add(grid,node("kbd","",key),node("span","",text));
    const guide=node("div","help-guide");
    for(const [heading,text] of [
      ["Bailar con tus compañeras","Las dos bailarinas recorren la academia por su cuenta. Elegí un estilo y tocá Bailar para reunirlas. Con las flechas elegís el paso del próximo pulso. Si cambiás de flecha antes de que llegue, cuenta la última."],
      ["Armar una coreo","En Coreos, elegí un estilo y agregá hasta 32 pasos. Tocá un paso de la secuencia para cambiarlo de lugar, reemplazarlo o quitarlo. Podés guardarla en este dispositivo y bailarla en grupo desde Multijugador. Durante el baile, tocá una flecha para improvisar un paso."],
      ["Escuchar o sacar ritmo","Tocá Escuchar música para oír el estilo elegido. Al tocar Sacar ritmo terminan la música y el baile, y cada compañera vuelve a su recorrido."],
      ["Camarín","Elegí un disfraz, color y accesorios para cada estilo. Al cambiar de baile también cambia el conjunto."],
      ["Aros y cintas","En Ir a… elegí los aros y las cintas. Usá Trucos para elegir una figura, dejá el elemento en el piso para compartirlo o devolvelo al soporte."],
      ["Cantina","En Ir a… elegí la cantina. Cada porción cuesta una ficha y se repone a los 4 minutos. Ganás una ficha cada 15 segundos de baile."],
      ["Puertas compartidas","Al acercarte se abren solas. Si abrís o cerrás una puerta con el botón, queda así para toda la sala hasta que alguien vuelva a tocarlo."]
    ])add(guide,node("h3","",heading),node("p","",text));
    add(content,node("p","intro","En el celular, usá la palanca para caminar y arrastrá la escena para mirar alrededor."),guide,grid);
    const tracks=musicCredits();if(tracks)content.append(tracks);
    const note=node("div","credits credit-links");
    add(note,externalLink("Fotos de la academia","https://www.opina.com.uy/academia-de-baile/montevideo/danza-arte-montevideo_315461.pdf#page=4"),externalLink("Afiche con el logo de Danza Arte","https://img5.localgymsandfitness.com/418/989/1712760524189892.jpg"));content.append(note);
  }
  function refresh(){if(current==="peers")refreshPeers();}
  return {open,close,refresh,current:()=>current};
};

/* Two independent walkers. Navigation is computed in metres against the building's walls. */
window.createCompanions=function createCompanions({world,player,figure,discard,appearance}){
  const partners=[],stops=world.wanderStops;
  const clear=world.navClear, pitch=.32, edges=new Map(), nodes=new Map();
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
  const mixAngle=(from,to,t)=>from+Math.atan2(Math.sin(to-from),Math.cos(to-from))*t;
  let running=false,disposed=false,time=0,lastCheck=0,serial=0;
  const lastLeader={x:player.x,z:player.z};
  // Grid vertices are discovered on demand. All agents share verified static edges.
  function node(i,j){
    if(i < -27||i>27||j < -166||j>20)return null;
    const id=(j+167)*64+i+28;
    if(nodes.has(id))return nodes.get(id);
    const x=i*pitch,z=j*pitch;
    const n=clear(x,z)?{x,z,i,j,id}:null;nodes.set(id,n);return n;
  }
  const axes=[[1,0],[0,-1],[-1,0],[0,1],[1,1],[-1,-1],[-1,1],[1,-1]];
  function neighbors(n){
    if(edges.has(n.id))return edges.get(n.id);
    const found=[];
    for(const [di,dj] of axes){
      const v=node(n.i+di,n.j+dj);
      if(v&&clear(n.x,n.z,v.x,v.z))found.push(v);
    }
    edges.set(n.id,found);return found;
  }
  function nearest(p){
    const i=Math.round(p.x/pitch),j=Math.round(p.z/pitch);
    const options=[];
    for(let k=-2;k<=2;k++)for(let m=-2;m<=2;m++){
      const n=node(i+k,j+m);if(n)options.push(n);
    }
    options.sort((a,b)=>distance(p,a)-distance(p,b));
    return options.find(n=>clear(p.x,p.z,n.x,n.z))||null;
  }
  function route(start,end){
    if(!end||!clear(start.x,start.z)||!clear(end.x,end.z))return null;
    if(clear(start.x,start.z,end.x,end.z))return [{x:end.x,z:end.z}];
    const a=nearest(start),b=nearest(end);if(!a||!b)return null;
    const came=new Map(),cost=new Map([[a.id,0]]),queue=[];
    function push(n,f){
      const v={n,f};let i=queue.length;queue.push(v);
      while(i>0){const parent=(i-1)>>1;if(queue[parent].f<=f)break;queue[i]=queue[parent];i=parent;}queue[i]=v;
    }
    function pop(){
      const first=queue[0],last=queue.pop();
      if(queue.length){let i=0;while(i*2+1<queue.length){let c=i*2+1;if(c+1<queue.length&&queue[c+1].f<queue[c].f)c++;if(last.f<=queue[c].f)break;queue[i]=queue[c];i=c;}queue[i]=last;}
      return first;
    }
    const done=new Set();push(a,distance(a,b));
    while(queue.length){
      const cur=pop().n;if(done.has(cur.id))continue;
      if(cur.id===b.id){
        const chain=[{x:end.x,z:end.z},cur];let n=cur;
        while(came.has(n.id)){n=came.get(n.id);chain.push(n);}
        chain.reverse();
        // Remove redundant grid corners while retaining a continuous, collision-free polyline.
        const smooth=[];let prev=start,i=0;
        while(i<chain.length){
          let next=i;while(next+1<chain.length&&clear(prev.x,prev.z,chain[next+1].x,chain[next+1].z))next++;
          prev=chain[next];smooth.push(prev);i=next+1;
        }
        return smooth;
      }
      done.add(cur.id);const g=cost.get(cur.id);
      for(const q of neighbors(cur)){
        if(done.has(q.id))continue;
        const next=g+distance(cur,q);
        if(next+1e-6<(cost.get(q.id)??Infinity)){cost.set(q.id,next);came.set(q.id,cur);push(q,next+distance(q,b));}
      }
    }
    return null;
  }
  function lengthOf(from,path){
    let l=0,p=from;for(const next of path){l+=distance(p,next);p=next;}return l;
  }
  function setWorldPosition(p,point){
    const q=world.move(point.x,point.z,point.x,point.z);
    Object.assign(p,{x:q.x,y:q.y,z:q.z});
    p.a.root.position.set(p.x,p.y,p.z);
  }
  function makeFigure(p){
    const look=appearance();
    p.a=figure((look.look+2+p.i*2)%6,(look.palette+2+p.i*3)%6,p.age);
  }
  for(let i=0;i<2;i++){
    const p={i,age:i,x:0,y:0,z:0,yaw:i?.25:-1.4,walk:0,dancing:false,
      path:[],target:null,dwell:1+i*.7,stopIndex:i?14:5,blocked:0,steerSide:i?1:-1};
    makeFigure(p);setWorldPosition(p,stops[p.stopIndex]);partners.push(p);
  }
  function plan(p,dest){
    const path=route(p,dest);
    if(!path)return false;
    p.target=dest;p.path=path;p.blocked=0;return true;
  }
  function wander(p){
    const far=p.i===1,order=far?[14,12,9,10,7,4,2,6,11,13]:[5,3,1,4,7,8,12,10,6,2];
    const slot=order.indexOf(p.stopIndex);
    for(let n=1;n<=order.length;n++){
      const idx=order[(slot+n)%order.length];
      if(distance(p,stops[idx])>.75&&plan(p,stops[idx])){p.stopIndex=idx;return;}
    }
    p.dwell=1;
  }
  // Choose a nearby spot that can be reached by feet, including from small rooms and stairs.
  function localArea(anchor,maxDist){
    const first=nearest(anchor);if(!first)return [];
    const visits=[first],meters=new Map([[first.id,0]]);
    for(let i=0;i<visits.length;i++){
      const cur=visits[i],l=meters.get(cur.id);if(l>maxDist)continue;
      for(const n of neighbors(cur)){
        const d=l+distance(cur,n);if(meters.has(n.id)||d>maxDist)continue;
        meters.set(n.id,d);visits.push(n);
      }
    }
    return visits.map(p=>({p,l:meters.get(p.id)}));
  }
  function selectSeat(p,placed){
    const side=p.i?1:-1, yaw=Number(player.yaw)||0;
    const options=[[-1.12,1.03],[-.88,.56],[-.70,-.48],[-.47,.32]];
    const separated=q=>distance(q,player)>.48&&(!placed||distance(q,placed)>.57);
    for(const [off,back] of options){
      const xx=off*side,dx=xx*Math.cos(yaw)+back*Math.sin(yaw),dz=-xx*Math.sin(yaw)+back*Math.cos(yaw);
      const q={x:player.x+dx,z:player.z+dz};
      if(clear(player.x,player.z,q.x,q.z)&&separated(q))return q;
    }
    const candidates=localArea(player,1.75).filter(v=>separated(v.p));
    candidates.sort((a,b)=>Math.abs(distance(a.p,player)-.91)-Math.abs(distance(b.p,player)-.91));
    return candidates[0]?.p||{x:player.x,z:player.z};
  }
  function entryPoint(p,seat){
    const forward={x:-Math.sin(player.yaw),z:-Math.cos(player.yaw)};
    const other=partners[1-p.i];
    const candidates=localArea(seat,6.9).filter(v=>v.l>=3.35&&distance(v.p,player)>=2.65);
    let best=null,bestScore=-Infinity;
    for(const c of candidates){
      const dx=c.p.x-player.x,dz=c.p.z-player.z,d=Math.hypot(dx,dz);
      const away=dx*forward.x+dz*forward.z;
      const hidden=!clear(player.x,player.z,c.p.x,c.p.z);
      const score=(hidden?3:0)+away*.55-Math.abs(d-4.6)*.50-Math.abs(c.l-5.35)*.15+
        Math.min(1.4,distance(c.p,other))*.8;
      if(score>bestScore){best=c.p;bestScore=score;}
    }
    return best;
  }
  function assemble(force){
    let previousSeat=null;
    for(const p of partners){
      const seat=selectSeat(p,previousSeat);previousSeat=seat;
      if(!force&&p.target&&distance(seat,p.target)<.30)continue;
      const initial=route(p,seat);
      if(force&&(!initial||lengthOf(p,initial)>9.4)){
        const start=entryPoint(p,seat);
        if(start){setWorldPosition(p,start);p.walk=0;}
      }
      if(force||!p.dancing||distance(p,seat)>.59){p.dancing=false;plan(p,seat);}
      else p.target=seat;
      p.dwell=0;
    }
    lastLeader.x=player.x;lastLeader.z=player.z;
  }
  function scatter(){
    for(const p of partners){
      p.dancing=false;p.dwell=0;p.target=null;p.path=[];p.walk=0;
      const candidates=localArea(p,4.8).filter(c=>c.l>2.6&&distance(c.p,player)>2.2);
      candidates.sort((a,b)=>{
        const score=c=>distance(c.p,player)+.60*(p.i?c.p.x-p.x:p.x-c.p.x);
        return score(b)-score(a);
      });
      if(!candidates.length||!plan(p,candidates[0].p))wander(p);
    }
  }
  function movePartner(p,dt){
    while(p.path.length&&distance(p,p.path[0])<.085)p.path.shift();
    if(!p.path.length)return 0;
    const q=p.path[0],dx=q.x-p.x,dz=q.z-p.z,r=Math.hypot(dx,dz);
    if(r<.001)return 0;
    const speed=running?3.05:(p.i?1.16:1.35),dist=Math.min(r,speed*dt);
    world.openDoorsNear(p.x,p.z);
    const step=(a,len)=>{
      const c=Math.cos(a),s=Math.sin(a);
      return world.move(p.x,p.z,p.x+(dx*c-dz*s)*len/r,p.z+(dz*c+dx*s)*len/r);
    };
    let m=step(0,dist),travel=distance(p,m);
    if(travel<dist*.28){
      p.blocked+=dt;
      if(p.blocked>.30){
        // A swinging leaf can temporarily lie across an otherwise valid route.
        for(const turn of [.65,-.65,1.12,-1.12,1.60,-1.60]){
          const alt=step(turn*p.steerSide,dist),v=distance(p,alt);
          if(v>dist*.83){m=alt;travel=v;break;}
        }
      }
      if(p.blocked>1.9){
        const near=nearest(p),local=(near?neighbors(near):[]).filter(n=>clear(p.x,p.z,n.x,n.z)&&distance(n,q)>.25);
        const next=local.find(n=>distance(world.move(p.x,p.z,n.x,n.z),n)<.06&&distance(p,n)>.19);
        if(next)p.path.unshift(next);
        p.steerSide*=-1;p.blocked=.1;
      }
    }else p.blocked=0;
    if(travel>.001)p.yaw=mixAngle(p.yaw,Math.atan2(p.x-m.x,p.z-m.z),Math.min(1,dt*10));
    p.x=m.x;p.y=m.y;p.z=m.z;return travel;
  }
  function update(dt,isDancing){
    if(disposed)return;dt=Math.min(.1,Math.max(.001,dt));time+=dt;
    if(isDancing&&!running){running=true;assemble(true);lastCheck=time;}
    else if(!isDancing&&running){running=false;scatter();}
    else if(running){
      if(time-lastCheck>.31){
        const traveled=distance(player,lastLeader);
        if(traveled>.36)assemble(traveled>6.5);
        lastCheck=time;
      }
    }
    for(const p of partners){
      if(!running&&!p.path.length){
        p.dwell-=dt;if(p.dwell<=0)wander(p);
      }
      const wasMoving=p.path.length>0,travel=movePartner(p,dt);
      if(p.blocked>1.75&&p.target){
        if(running){setWorldPosition(p,p.target);p.walk=0}
        p.path.length=0;p.blocked=0;
      }
      if(running&&p.target&&distance(p,p.target)<.19){
        p.dancing=true;p.path.length=0;
        p.yaw=mixAngle(p.yaw,Math.atan2(p.x-player.x,p.z-player.z),Math.min(1,dt*7));
      }else if(running)p.dancing=false;
      if(!running&&wasMoving&&!p.path.length){p.dwell=1.4+((p.i+serial++)%4)*.65;p.target=null;}
      p.walk=p.dancing?0:p.walk+(Math.min(1,travel/(dt*1.45))-p.walk)*Math.min(1,dt*11);
    }
  }
  function relocated(isDancing){
    if(disposed||!isDancing)return;
    running=true;assemble(true);lastCheck=time;
  }
  function restyle(){
    for(const p of partners){discard(p.a);makeFigure(p);p.a.root.position.set(p.x,p.y,p.z);p.a.root.rotation.y=p.yaw;}
  }
  function dispose(){if(!disposed)for(const p of partners)discard(p.a);disposed=true;}
  return {partners,update,relocated,restyle,dispose};
};

(() => {
  'use strict';

  const MAX_EVENTS = 8;
  const isDirection = dir => Number.isInteger(dir) && dir >= 0 && dir <= 7;
  const copy = e => e ? {dir:e.dir, beat:e.beat} : null;

  window.createDanceSteps = function createDanceSteps() {
    let events = [];
    let lastBeat = -1, score = null;
    function routine() { return score; }
    function setRoutine(r) {
      if(!r || typeof r.seq!=="string" || !/^[0-7]{1,32}$/.test(r.seq)){
        score=null;return;
      }
      if(score && score.seq===r.seq && score.loop===(r.loop===true))return;
      score=Object.freeze({seq:r.seq,loop:r.loop===true});
    }
    function programmed(beat){
      if(!score||beat<0||(!score.loop&&beat>=score.seq.length))return null;
      return {dir:Number(score.seq[beat%score.seq.length]),beat};
    }
    function finished(now,epoch,beatMillis){
      return !!score&&!score.loop&&now>=epoch+score.seq.length*beatMillis;
    }
    function reset() {
      score=null;
      events = [];
      lastBeat = -1;
    }

    // Beat numbers continue across musical loops. One epoch identifies the
    // whole routine; reset starts a new one. A beat occupies [start, end).
    function clock(now, epoch, beatMillis) {
      if (!Number.isFinite(now) || !Number.isFinite(epoch) ||
          !Number.isFinite(beatMillis) || beatMillis <= 0) return null;
      if (now < epoch) return {beat:-1, phase:0};
      let beat = Math.floor((now - epoch) / beatMillis);
      if (!Number.isSafeInteger(beat) || !Number.isSafeInteger(beat + 1)) return null;
      // Comparing absolute marks avoids rounding a fractional BPM down a
      // beat when the caller supplied the exact mark epoch + n * beatMillis.
      if (now >= epoch + (beat + 1) * beatMillis) beat++;
      else if (now < epoch + beat * beatMillis) beat--;
      const start = epoch + beat * beatMillis;
      const end = epoch + (beat + 1) * beatMillis;
      if (!Number.isSafeInteger(beat + 1) || !Number.isFinite(end) || end <= start) return null;
      lastBeat = Math.max(lastBeat, beat);
      while (events.length && events[0].beat < lastBeat) events.shift();
      return {beat,phase:Math.max(0,Math.min(1 - Number.EPSILON,(now-start)/(end-start)))};
    }

    function queue(dir, now, epoch, beatMillis) {
      const t = clock(now, epoch, beatMillis);
      if (!t || !isDirection(dir)) return null;
      const beat = t.beat + 1;
      if (beat < lastBeat) return null;
      const e = {dir,beat};
      const index = events.findIndex(item => item.beat >= beat);
      if (index === -1) events.push(e);
      else if (events[index].beat === beat) events[index] = e;
      else events.splice(index,0,e);
      if (events.length > MAX_EVENTS) events.pop();
      return copy(e);
    }

    function sample(now, epoch, beatMillis) {
      const t = clock(now, epoch, beatMillis);
      if (!t || t.beat < 0) return null;
      const e = events[0]?.beat===t.beat?events[0]:programmed(t.beat);
      return e ? {dir:e.dir,beat:t.beat,phase:t.phase} : null;
    }

    function pending(now, epoch, beatMillis) {
      const t = clock(now, epoch, beatMillis);
      if(!t)return null;
      const e=events.find(e => e.beat > t.beat);
      return e?.beat===t.beat+1 ? copy(e) : programmed(t.beat+1) || copy(e);
    }

    function snapshot() { return events.map(copy); }

    function load(list) {
      const beats = new Map();
      if (Array.isArray(list)) {
        // Wire snapshots are bounded, and the latest entry for a mark wins.
        const length = Math.min(list.length, MAX_EVENTS * 4);
        for (let i = 0; i < length; i++) {
          const e = list[i];
          if (!e || !isDirection(e.dir) || !Number.isSafeInteger(e.beat) ||
              e.beat < Math.max(0,lastBeat) || !Number.isSafeInteger(e.beat+1)) continue;
          beats.set(e.beat,copy(e));
        }
      }
      events = Array.from(beats.values()).sort((a,b) => a.beat-b.beat).slice(0,MAX_EVENTS);
    }

    return {reset,queue,sample,snapshot,load,pending,routine,setRoutine,finished};
  };
})();

