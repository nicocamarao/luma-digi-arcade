(() => {
  'use strict';
  const order=[3,0,2,1,4,5,6,7], angles=[0,90,180,270,315,45,225,135];
  const labels=['Arriba','Der.','Abajo','Izq.','Giro','Salto','Pose','Ola'];
  const arrow=dir=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.3"><path d="M12 20V4m-7 7 7-7 7 7" transform="rotate('+angles[dir]+' 12 12)"/></svg>';
  const icons={
    play:'<path fill="currentColor" stroke="none" d="M5 3.8Q5 2 7 3l14 8q1.6 1 0 2L7 21q-2 1-2-.8Z"/>',
    loop:'<path d="m15 2 4 4-4 4M19 6H7a4 4 0 0 0-4 4v2m6 10-4-4 4-4m-4 4h12a4 4 0 0 0 4-4v-2"/>',
    save:'<path d="M5 21V4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v17l-7-5-7 5Z"/>',
    undo:'<path d="M3 10h12a6 6 0 0 1 0 12h-4M3 10l6-6M3 10l6 6"/>',
    clear:'<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/>'
  };
  const icon=key=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.9">'+icons[key]+'</svg>';
  function el(tag,className,text){
    const node=document.createElement(tag);
    if(className)node.className=className;
    if(text!==undefined)node.textContent=text;
    return node;
  }
  function btn(cls,text,fn,title=''){
    const b=el('button',cls,text);b.type='button';
    if(title){b.title=title;b.setAttribute('aria-label',title)}
    b.onclick=fn;return b;
  }
  window.installDanceKeys=function(){
    const row=document.querySelector('#step-pad .step-buttons');
    row.replaceChildren();
    for(const d of order){
      const key=el('button','step-key'+(d>3?' diagonal':''));
      key.type='button';key.dataset.step=d;
      key.innerHTML=arrow(d)+'<span>'+labels[d]+'</span>'+(d>3?'<small>'+(d-3)+'</small>':'');
      row.append(key);
    }
  };

  const storageKey='danzaarte-v1-coreos';
  let draft=null;
  function readSaved(styleCount){
    try{
      const items=JSON.parse(localStorage.getItem(storageKey));
      return Array.isArray(items)?items.filter(s=>s&&typeof s.name==='string'&&s.name.length<=40&&s.name.trim()
        &&Number.isInteger(s.style)&&s.style>=0&&s.style<styleCount
        &&typeof s.seq==='string'&&/^[0-7]{1,32}$/.test(s.seq)&&typeof s.loop==='boolean'):[];
    }catch{return []}
  }
  window.showChoreoEditor=function(content,close,styles,choice,play){
    const saved=readSaved(styles.length);
    function blank(){return {name:'',style:choice,seq:'',loop:true,index:-1};}
    if(!draft || (!draft.seq&&!draft.name&&draft.style!==choice))draft=blank();
    const root=el('section','co-editor');
    content.append(root);
    const fields=el('div','co-fields');
    const style=el('select','co-style'),library=el('select','co-library');
    style.setAttribute('aria-label','Estilo y tempo');
    library.setAttribute('aria-label','Abrir una coreo guardada');
    styles.forEach((s,i)=>style.add(new Option(s.name+' · '+s.bpm+' BPM',i)));
    const name=el('input','co-name');
    name.type='text';name.placeholder='Nombre de la coreo';name.maxLength=32;name.autocomplete='off';
    name.setAttribute('aria-label','Nombre de la coreo');
    const repeat=btn('co-loop','',()=>{draft.loop=!draft.loop;refreshLoop();feedback('')});
    repeat.innerHTML=icon('loop')+'Repetir';
    fields.append(style,library,name,repeat);

    const stage=el('section','co-stage');
    const top=el('div','co-top'),count=el('strong'),example=btn('co-example','Ejemplo',()=>change('31042567'));
    const undoStack=[];
    const undo=btn('co-undo','',()=>{if(undoStack.length){draft.seq=undoStack.pop();selected=-1;feedback('');renderSequence()}},'Deshacer');
    undo.innerHTML=icon('undo');
    const clear=btn('co-clear','',()=>change(''),'Vaciar secuencia');
    clear.innerHTML=icon('clear');
    top.append(count,example,undo,clear);
    const strip=el('div','co-strip');strip.setAttribute('aria-label','Secuencia de pasos');
    strip.setAttribute('role','group');
    const edit=el('div','co-edit');
    const previous=btn('co-prev','',()=>move(-1),'Mover un lugar a la izquierda');previous.innerHTML=arrow(3);
    const next=btn('co-next','',()=>move(1),'Mover un lugar a la derecha');next.innerHTML=arrow(1);
    const drop=btn('','Quitar',()=>change(draft.seq.slice(0,selected)+draft.seq.slice(selected+1)));
    const done=btn('co-done','Listo',()=>{selected=-1;renderSequence()});
    const selection=el('span','co-selection');
    edit.append(selection,previous,next,drop,done);
    stage.append(top,strip,edit);

    const instruction=el('div','co-instruction');
    const moves=el('div','co-moves');
    const saveBar=el('div','co-save-bar');
    const status=el('div','co-status');status.setAttribute('role','status');
    const save=btn('plain co-save','',saveCurrent);
    save.innerHTML=icon('save')+'Guardar';
    const start=btn('action co-play','',()=>{
      if(!draft.seq.length)return;
      close();
      play(draft.style,{seq:draft.seq,loop:draft.loop});
    });
    start.innerHTML=icon('play')+'Bailar coreo';
    saveBar.append(status,save,start);
    root.append(fields,stage,instruction,moves,saveBar);

    let selected=-1;
    const names=()=>window.danceStepNames[draft.style];
    function feedback(msg){status.textContent=msg;status.hidden=!msg}
    function refreshLibrary(){
      library.replaceChildren();
      library.add(new Option('Mis coreos ('+saved.length+')','',false,false));
      library.options[0].disabled=true;
      library.add(new Option('＋ Nueva coreo','new'));
      saved.forEach((v,i)=>library.add(new Option(v.name+' · '+styles[v.style].name,i)));
      library.value=draft.index<0?'':String(draft.index);
    }
    function saveCurrent(){
      if(!draft.seq)return;
      const copy={name:draft.name.trim() || styles[draft.style].name+' '+(draft.index<0?saved.length+1:draft.index+1),
        style:draft.style,seq:draft.seq,loop:draft.loop};
      const index=draft.index<0?saved.length:draft.index;
      const proposed=saved.slice();
      proposed[index]=copy;
      try{localStorage.setItem(storageKey,JSON.stringify(proposed))}
      catch{feedback('No se pudo guardar en este dispositivo. Podés bailarla igual.');return}
      saved[index]=copy;
      draft.index=index;
      name.value=draft.name=copy.name;
      refreshLibrary();feedback('Coreo guardada en este dispositivo.');
    }
    function refreshLoop(){
      repeat.setAttribute('aria-pressed',String(draft.loop));
      repeat.title=draft.loop?'Desactivar repetición':'Repetir hasta parar el baile';
    }
    function change(seq,selection=-1){
      if(seq.length>32)return;
      if(seq!==draft.seq){undoStack.push(draft.seq);if(undoStack.length>32)undoStack.shift()}
      selected=selection;draft.seq=seq;
      feedback('');renderSequence();
    }
    function move(delta){
      const parts=Array.from(draft.seq),to=selected+delta;
      if(selected<0||to<0||to>=parts.length)return;
      [parts[selected],parts[to]]=[parts[to],parts[selected]];
      change(parts.join(''),to);
    }
    function renderSequence(){
      strip.replaceChildren();
      const size=draft.seq.length;
      save.disabled=start.disabled=clear.disabled=!size;
      undo.disabled=!undoStack.length;
      count.textContent='Secuencia · '+size+'/32';
      edit.hidden=selected<0;
      if(selected>=0){
        selection.textContent='Paso '+(selected+1);
        previous.disabled=selected===0;next.disabled=selected===size-1;
        instruction.textContent='Elegí otro paso para reemplazarlo.';
      }else{
        instruction.textContent=size===32?'Secuencia completa. Tocá una flecha para editarla.':
          size?'Tocá una flecha de la secuencia para editarla.':'Tocá los pasos en el orden que quieras bailar.';
      }
      for(const key of moves.children)key.disabled=size===32&&selected<0;
      for(let i=0;i<Math.min(32,Math.max(8,Math.ceil(size/8)*8));i++){
        if(i>=size){strip.append(el('span','co-blank',i===size?'＋':''));continue}
        const d=Number(draft.seq[i]);
        const cell=btn('co-beat'+(d>3?' co-diag':''),'',()=>{
          selected=selected===i?-1:i;renderSequence();strip.children[i].focus({preventScroll:true});
        },'Paso '+(i+1)+' · '+names()[d]);
        cell.dataset.beat=i;cell.setAttribute('aria-pressed',String(selected===i));
        cell.innerHTML='<small>'+(i+1)+'</small>'+arrow(d);
        strip.append(cell);
      }
    }
    function renderMoves(){
      moves.replaceChildren();
      for(const d of order){
        const key=btn('co-add'+(d>3?' co-diag':''),'',()=>{
          const s=draft.seq;
          change(selected===-1?s+d:s.slice(0,selected)+d+s.slice(selected+1));
        },names()[d]);
        key.dataset.dir=d;
        key.innerHTML=arrow(d);
        key.append(el('span','',names()[d]));
        moves.append(key);
      }
    }
    function loadEditor(){
      selected=-1;undoStack.length=0;
      name.value=draft.name;style.value=String(draft.style);
      feedback('');refreshLibrary();refreshLoop();renderMoves();renderSequence();
    }
    style.onchange=()=>{draft.style=Number(style.value);feedback('');renderMoves();renderSequence()};
    name.oninput=()=>{draft.name=name.value;feedback('')};
    library.onchange=()=>{
      draft=library.value==='new'?blank():{...saved[Number(library.value)],index:Number(library.value)};
      loadEditor();
    };
    loadEditor();
  };
})();
