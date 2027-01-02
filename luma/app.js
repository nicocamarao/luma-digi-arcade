import {share,shareButton,showAddress} from './sharing.js?v=pt1230a'
import {introURL} from './branding.js?v=pt1230a'
import {catalogAds,placementFor,h5Document} from './ads.js?v=ads1230'
import {arcadeDocument,focusMode} from './embed.js?v=pt1230a'
import {games,clips} from './catalog.js?v=orilla-0101'
import {renderSeries,searchSeries} from './series.js?v=pt1230a'
import {icon} from './icons.js'
import {social} from './social.js?v=orilla-0101'
import {hasSave,resetGame,resetNote,isIsolated,isolateHTML} from './saves.js?v=orilla-0101'
import {track,objective} from './achievements.js?v=orilla-0101'
// Share pages live in a subdirectory. Keep all assets and game links rooted in Luma.
const appBase=document.createElement('base')
appBase.href=new URL('./',import.meta.url).href
document.head.prepend(appBase)
const clipURL=m=>m==='orilla'?new URL('./media/orilla.mp4',import.meta.url).href:'https://nicocamarao.github.io/luma-series/media/'+m+'.mp4'
const $=(s,p=document)=>p.querySelector(s), $$=(s,p=document)=>[...p.querySelectorAll(s)]
const main=$('main'),modal=$('dialog'),search=$('.search input'),state=social.state
const byID=new Map(games.map(g=>[g.id,g])),byClip=new Map(clips.map(v=>[v.media,v]))
const escape=x=>String(x??'').replace(/[&<>"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[c]))
const read=(k,f)=>{try{return JSON.parse(localStorage.getItem('luma.'+k))??f}catch{return f}}
const save=(k,v)=>{try{localStorage.setItem('luma.'+k,JSON.stringify(v))}catch{}}
const time=t=>new Date(t).toLocaleString('en',{dateStyle:'medium',timeStyle:'short'})
const nav=[['discover','game','Juegos'],['series','film','Series'],['library','bookmark','Mis juegos'],['videos','video','Videos'],['community','chat','Comunidad']]
const rank={online:0,local:1,solo:2}
const modes={online:'Multiplayer real-time',local:'Multiplayer · Local',solo:'Single player'}
const modeText={online:'Multijugador en línea en tiempo real',local:'Multijugador en el mismo dispositivo',solo:'Un jugador'}
const newest=(a,b)=>(b.updated||'').localeCompare(a.updated||'')
const byMode=(a,b)=>(rank[a.mode]??2)-(rank[b.mode]??2)||newest(a,b)
const visible=games.filter(g=>!g.legacyOf).sort(byMode)
const gameBadge=g=>'<span class="mode '+g.mode+'" title="'+modeText[g.mode]+'">'+icon(g.mode==='solo'?'user':'users')+modes[g.mode]+'</span>'
const gameDates=g=>'<time datetime="'+g.added+'">En Luma desde el '+g.added.split('-').reverse().join('/')+'</time>'+(g.updated?'<time datetime="'+g.updated+'">Actualizado '+g.updated.split('-').reverse().join('/')+'</time>':'')
const genreName=['Todos','Aventura','Acción','Arcade','Carreras','Puzles','Multijugador','Explorar','Estrategia','Ritmo','Creatividad','Aprender','RA y apps','En línea','En el mismo dispositivo','Un jugador']

const featured=['kiri-friends','orilla','canta','mago-del-valle','goku-sellos','montevideo-kiri'].map(i=>byID.get(i))
const quick=['canta','mago-del-valle','goku-sellos','infinity']
const quickLinks=()=>'<div class="shortcuts">'+quick.map((id,i)=>'<a href="'+link(byID.get(id))+'"><img src="media/'+byID.get(id).media+'.webp" alt=""><span>'+['Canta','Goku • Mage of the Valley','Goku • Eleven Seals','Goku • Infinity Seals'][i]+'</span>'+icon('right')+'</a>').join('')+'</div>'
const gameNames=g=>[g.title,g.aliases||'',g.id,g.media,g.category,g.tag,genreName[genres.indexOf(g.category)],modes[g.mode],modeText[g.mode],g.mode==='online'?'realtime online real time':'',g.desc,g.sub,(g.id?.startsWith('digi-')||g.id?.startsWith('gh-'))?'Digimon':'',g.n===4?'Montevideo con Kiri':''].join(' ')
const nameMatch=(g,q)=>{const title=normalize(gameNames(g)).replace(/[^a-z0-9]+/g,' ');return q.split(/[^a-z0-9]+/).every(w=>title.includes(w))}

const genres=['All games','Adventure','Action','Arcade','Racing','Puzzle','Multiplayer','Explore','Strategy','Rhythm','Creative','Learn','AR & Apps','Online','Local','Solo']
const glyphs=['grid','adventure','bolt','game','racing','puzzle','users','discover','star','note','film','book','video']
const boards={lounge:['Luma Lounge','Meet other players and share your favorite games.','chat'],tips:['Tips & secrets','Trade strategies, routes and hidden discoveries.','bolt'],team:['Find a teammate','Set up a multiplayer session.','users'],ideas:['Ideas & feedback','Suggest a game or report an issue.','game']}
let section='',current='',slide=0,filter=0,sort='featured',shelf='Saved',dispose=null,preview=null,previewToken=0,hoverTimer,enabled=read('sound',true),blocked=false,view='games',motion=read('motion',true),histY=0
const profileKey=k=>k+'.guest'
const saved=()=>read(profileKey('saved'),[])
const recent=()=>read(profileKey('recent'),[])
const heart=(id)=>'<button class="mark '+(saved().some(v=>v===id||byID.get(v)?.legacyOf===id)?'on':'')+'" aria-label="'+(saved().some(v=>v===id||byID.get(v)?.legacyOf===id)?'Remove from':'Add to')+' saved games" data-save="'+id+'" aria-pressed="'+saved().some(v=>v===id||byID.get(v)?.legacyOf===id)+'">'+icon('bookmark',saved().some(v=>v===id||byID.get(v)?.legacyOf===id))+'</button>'
const link=g=>'#play/'+g.id
const title=t=>document.title=t+' · Luma Playtime'
const button=(action,ic,label,cls='soft')=>'<button class="'+cls+'" data-action="'+action+'" title="'+label+'">'+icon(ic)+'<span>'+label+'</span></button>'
const close='<button class="x circle" data-action="close" aria-label="Close">'+icon('close')+'</button>'
function toast(msg){const e=document.createElement('div');e.className='toast';e.textContent=msg;$('.notices').append(e);setTimeout(()=>e.remove(),4000)}
function fail(e){toast(e?.message||'Something went wrong. Please try again.')}
function openModal(s,cls=''){endPreview();modal.removeAttribute('aria-labelledby');modal.className=cls;modal.innerHTML=close+s;if(!modal.open)modal.showModal();modal.scrollTop=0}
modal.addEventListener('cancel',e=>{if(resetting)e.preventDefault()})
modal.onclose=()=>{if(modal.open)return;modal.querySelectorAll('video').forEach(v=>v.pause());modal.replaceChildren()}
modal.addEventListener('click',e=>{if(!resetting&&e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}})
const navLinks=list=>list.map(([id,ic,n])=>'<a href="#'+id+'">'+icon(ic)+n+'</a>').join('')
$('nav').innerHTML='<div class="platform">'+navLinks(nav.slice(0,2))+'</div><div class="more-nav">'+navLinks(nav.slice(2))+'</div>' 
$$('[data-icon]').forEach(n=>n.outerHTML=icon(n.dataset.icon))
function header(){
 const p=state.rewards.reduce((n,r)=>n+r.points,0)
 $('.prizes b').textContent=p.toLocaleString('en')
 $('.prizes').title='Premios · '+p+' puntos'
 $('.accountname').textContent=state.name
 $('.avatar').innerHTML=initial(state.name)
 $('.profile').title=state.name+' · My profile'
 $('[data-action="motion"]').textContent=motion?'Animación activa':'Animación desactivada'
}
function hero(){
 let g=featured[slide],name=slide===0?'Kiri &amp; the <br><em>20 Moons</em>':escape(g.title).replace(' • ','<br>')
 return '<section class="hero s'+slide+'" aria-label="Featured games"><img class="keyart" src="'+(!slide?'hero.webp':'media/'+g.media+'.webp')+'" alt="" fetchpriority="high"><div class="shade"></div><div class="copy"><div class="eyebrow">'+icon('star')+' Juego destacado</div><h1>'+name+'</h1><p>'+g.desc+'</p><div class="actions"><a class="primary" href="'+link(g)+'">'+icon('play')+'Jugar</a><button class="glass" data-video="'+g.media+'">'+icon('video')+'Ver tráiler</button></div></div><div class="slidebar"><div class="dots">'+featured.map((v,i)=>'<button data-slide="'+i+'" aria-label="Show '+escape(v.title)+'" class="'+(i===slide?'selected':'')+'"></button>').join('')+'</div><button class="circle" data-action="prev" aria-label="Previous game">'+icon('left')+'</button><button class="circle" data-action="next" aria-label="Next game">'+icon('right')+'</button></div></section>'
}
function setSlide(i){slide=(i+featured.length)%featured.length;const h=$('.hero');if(h)h.outerHTML=hero()}
function audioButton(){
 const on=enabled&&!blocked
 return button('sound',on?'volume':'mute',on?'Con sonido':'Sin sonido','sound'+(on?' audible':''))
}
function card(g,i,watch=false){
 const media=g.media,id=watch?g.game:g.id
 const to=watch?'data-video="'+media+'"':'href="'+link(g)+'"'
 const tags=watch?(id?'Tráiler del juego':'Del video original'):gameDates(g)
 return '<article class="tile'+(watch?'':' gametile')+'" data-media="'+media+'"><a '+to+' '+(watch?'role="button" tabindex="0"':'')+'><div class="cover"><img loading="'+(i<10?'eager':'lazy')+'" decoding="async" src="media/'+media+'.webp" alt=""><div class="preview"></div>'+(watch?'':gameBadge(g))+'</div><div class="info"><h3>'+escape(g.title)+'</h3><small>'+tags+'</small></div></a>'+(watch?'':heart(id))+'<button data-video="'+media+'" class="previewBtn" aria-label="Watch '+escape(g.title)+' trailer">'+icon('play')+'</button></article>'
}
function filters(){
 const all=section==='discover'
 return '<div class="toolbar"><div class="filters">'+(all?genres.slice(0,8):['Saved','Recently played']).map((cat,i)=>'<button class="category '+((all?filter===i:shelf===cat)?'active':'')+'" data-filter="'+i+'">'+icon(all?glyphs[i]:(i?'time':'bookmark'))+(all?genreName[i]:i?'Recientes':'Guardados')+'</button>').join('')+'</div>'+(all?'<label class="category extra '+(filter>=8?'active':'')+'">'+(filter>=8?genreName[filter]:'Más')+icon('down')+'<select aria-label="Más categorías de juegos" id="extra"><option value="">Más categorías</option>'+genres.slice(8).map((name,k)=>'<option value="'+(k+8)+'">'+genreName[k+8]+'</option>').join('')+'</select></label><label class="order">'+icon('filter')+'<select aria-label="Ordenar juegos"><option value="featured">Multijugador primero</option><option value="updated">Última actualización</option><option value="az">De la A a la Z</option><option value="recent">Jugados recientemente</option><option value="points">Puntos ganados</option></select></label>':'')+'</div>'
}
function discover(){
 const home=section==='discover',watch=section==='videos'
 main.innerHTML=(home?hero()+quickLinks():'')+(watch?'<div class="filmhero"><div><div class="eyebrow">'+icon('film')+' Original reel · 7 min</div><h1>Luma Playtime en movimiento</h1><p>Watch the full collection with its original soundtrack.</p><button class="primary" data-video="luma">'+icon('play')+'Watch the reel</button></div></div>':'')+'<section id="list"><div class="heading"><h2>'+(home?'Explorá los juegos':watch?'Todos los videos':'Mis juegos')+'</h2><span id="count"></span>'+audioButton()+'</div>'+(watch?'':filters())+'<div class="tiles"></div></section>'
 if($('.order select'))$('.order select').value=sort
 grid()
}
function grid(){
 endPreview()
 const norm=normalize
 const q=norm(search.value.trim()), watch=section==='videos'
 let arr=watch?[...clips]:[...visible]
 if(section==='library')arr=[...new Set((shelf==='Saved'?saved():recent()).map(id=>byID.get(id)?.legacyOf||id))].map(id=>byID.get(id)).filter(Boolean)
 if(section==='discover'&&filter){
   const category=genres[filter]
   arr=arr.filter(g=>category==='Multiplayer'?g.mode!=='solo':filter>=13?g.mode===category.toLowerCase():[g.category,g.tag].includes(category))
 }
 if(section==='discover'&&sort==='updated')arr.sort(newest)
 if(q)arr=arr.filter(g=>nameMatch(g,q)||(watch&&byID.has(g.game)&&nameMatch(byID.get(g.game),q)))
 if($('.shortcuts'))$('.shortcuts').hidden=!!q
 if(section==='discover'&&sort==='az')arr.sort((a,b)=>a.title.localeCompare(b.title))
 if(section==='discover'&&sort==='recent'){const a=recent();arr.sort((g,h)=>(a.indexOf(g.id)+1||999)-(a.indexOf(h.id)+1||999))}
 if(section==='discover'&&sort==='points')arr.sort((a,b)=>subtotal(b.id)-subtotal(a.id))
 if($('.hero'))$('.hero').hidden=!!q
 $('#count').textContent=arr.length
 $('.tiles').innerHTML=arr.length?arr.map((g,i)=>card(g,i,watch)).join(''):'<section class="empty">'+icon(q?'search':'bookmark')+'<h3>'+(q?'Sin coincidencias':section==='library'?(shelf==='Saved'?'Save your first game':'No games played yet'):'No games here yet')+'</h3><p>'+(q?'Probá con otro título o categoría.':'Browse the collection and tap a bookmark to keep a game here.')+'</p><a class="primary" data-action="reset" href="#discover">Explorar todos los juegos</a></section>'
 if(section==='discover'&&!filter&&!q)catalogAds($('.tiles'),'games')
}
function startPreview(el){
 endPreview()
 const token=previewToken
 hoverTimer=setTimeout(()=>{
 if(!el.isConnected||token!==previewToken||modal.open)return
 const slot=$('.preview',el)
 const v=document.createElement('video');preview=v;v.playsInline=true;v.preload='auto'
 slot.append(v)
 v.onplaying=()=>el.classList.add('watching')
 v.onended=()=>{if(token!==previewToken)return;v.loop=true;v.classList.remove('intro');v.src=clipURL(el.dataset.media);tryPlay(v,token)}
 v.onerror=()=>{if(v.classList.contains('intro'))v.onended();else endPreview()}
 v.className='intro';v.src=introURL;tryPlay(v,token)
 },230)
}
function tryPlay(v,t){
 v.muted=!enabled||blocked
 v.play().catch(()=>{if(t!==previewToken)return;blocked=enabled;updateSound();v.muted=true;v.play().catch(()=>{})})
}
function endPreview(){
 clearTimeout(hoverTimer);previewToken++
 if(preview){const e=preview;preview=null;e.onended=e.onplaying=e.onerror=null;e.pause();e.closest('.tile')?.classList.remove('watching');e.remove();e.removeAttribute('src');e.load()}
}
function updateSound(){const b=$('button.sound');if(b)b.outerHTML=audioButton()}
let movieOrigin=null
modal.addEventListener('close',()=>{
 if(!movieOrigin||modal.open)return
 const previous=movieOrigin
 movieOrigin=null
 if(location.hash===previous.hash){
   history.replaceState(history.state,'',previous.url)
   document.title=previous.title
 }
})
function playerVideo(m){
 const full=m==='luma',clip=byClip.get(m),g=byID.get(clip?.game)
 if(!full&&!clip)return
 if(!movieOrigin)movieOrigin={url:location.href,title:document.title,hash:location.hash}
 showAddress('video-'+m)
 title(full?'Colección de juegos':clip.title+' · Tráiler')
 openModal('<div class="cinema"><video controls playsinline preload="auto" class="'+(full?'vertical':'')+'"></video></div><div class="moviecopy"><h2>'+escape(full?'Luma Playtime · Colección de juegos':clip.title)+'</h2>'+shareButton('video-'+m)+(g?'<a href="'+link(g)+'" class="primary">'+icon('play')+'Jugar</a>':full?'':'<button class="soft" data-video="luma">'+icon('film')+'Full reel</button>')+'</div>','movie')
 const v=$('video',modal)
 v.muted=!enabled
 function start(){
   if(!modal.open||!v.isConnected)return
   v.onended=v.onerror=null
   v.src=clipURL(m)
   v.play().catch(()=>{})
 }
 v.onended=v.onerror=start
 v.src=introURL
 v.play().catch(()=>{})
}
main.addEventListener('pointerover',e=>{let t=e.target.closest('.tile');if(e.pointerType==='mouse'&&t&&!t.contains(e.relatedTarget))startPreview(t)})
main.addEventListener('pointerout',e=>{let t=e.target.closest('.tile');if(t&&!t.contains(e.relatedTarget))endPreview()})
document.addEventListener('visibilitychange',()=>{if(document.hidden)endPreview()})
let swipe
main.addEventListener('touchstart',e=>{swipe=e.target.closest('.hero')?e.touches[0].clientX:null},{passive:true})
main.addEventListener('touchend',e=>{if(swipe!=null&&Math.abs(swipe-e.changedTouches[0].clientX)>62)setSlide(slide+Math.sign(swipe-e.changedTouches[0].clientX));swipe=null},{passive:true})

const rewardKeys=['first','task','three'], pts={first:10,task:25,three:50}, labels={first:'First play',task:'Challenge complete',three:'Three-minute club'}
const subtotal=id=>state.rewards.filter(r=>r.game===id).reduce((s,r)=>s+r.points,0)
function challenges(g){
 const info=['Make your first move.',objective(g),'Play actively for three minutes.']
 return rewardKeys.map((key,i)=>{
 const won=state.rewards.some(r=>r.game===g.id&&r.key===key)
 return '<div class="goal '+(won?'won':'')+'">'+icon(won?'check':['play','star','time'][i])+'<div><b>'+(i===1?'Game challenge':labels[key])+'</b><p>'+escape(info[i])+'</p></div><strong>+'+pts[key]+'</strong></div>'
 }).join('')
}
async function award(g,key){
 if(!await social.award(g.id,key,pts[key]))return
 if($('.goals')&&current===g.id)$('.goals').innerHTML=challenges(g)
 const e=document.createElement('a')
 e.href='#prizes';e.className='wonToast';e.innerHTML=icon('cup')+'<div><b>'+labels[key]+'</b><small>'+escape(g.title)+'</small></div><strong>+'+pts[key]+'</strong>'
 const layer=document.fullscreenElement?.id==='stage'?document.fullscreenElement:$('.notices')
 layer.append(e)
 setTimeout(()=>{
 if(!e.isConnected)return
 const a=e.getBoundingClientRect(),b=$('.prizes').getBoundingClientRect()
 const simple=matchMedia('(prefers-reduced-motion: reduce)').matches||!motion
 e.animate(simple?[{opacity:1},{opacity:0}]:[{transform:'scale(1)'},{transform:'translate('+(b.left+b.width/2-a.left-a.width/2)+'px,'+(b.top+b.height/2-a.top-a.height/2)+'px) scale(.1)',opacity:.2}],{duration:620,easing:'ease-in',fill:'forwards'}).onfinish=()=>{e.remove();if(!simple)$('.prizes').animate([{transform:'scale(1)'},{transform:'scale(1.23)'},{transform:'scale(1)'}],420)}
 },1800)
}
// Hold a shared lock while a game runs. Resetting requires exclusive access so
// another open Luma tab cannot immediately save an old session over a fresh one.
const lockName = id => 'luma.game.'+(id.startsWith('digi-')?'digi02.arcade.1':id)
let activeFrame=null, resetting=false
function mountGame(g,allow,firstLaunch=false){
 const holder=$('#framing')
 holder.innerHTML='<div class="loading">Loading game…</div>'
 const frame=document.createElement('iframe')
 frame.title=g.title;frame.allow=allow;frame.allowFullscreen=true
 frame.dataset.lumaGame=g.id
 frame.lumaRoom={state:social.state,on:social.on,send:social.send}
 frame.setAttribute('sandbox','allow-scripts allow-same-origin allow-forms allow-pointer-lock allow-modals allow-downloads allow-popups allow-popups-to-escape-sandbox allow-orientation-lock')
 const abort=new AbortController()
 let watched=null,detach=null,boot,release
 const lifetime=new Promise(resolve=>{release=resolve})
 function bind(){
   if(!frame.isConnected)return
   try{
    const doc=frame.contentDocument
    if(!doc||!doc.body||doc===watched||doc.URL==='about:blank'||doc.documentElement.hasAttribute('data-waiting'))return
    detach?.()
    watched=doc
    if(g.engine==='mode')focusMode(doc)
    detach=track(frame,g,key=>award(g,key).catch(fail))
    $('.loading',holder)?.remove()
   }catch{}
 }
 function stop(){
   abort.abort()
   clearInterval(boot)
   detach?.()
   frame.onload=null
   // Some games save in pagehide. Run those handlers before removing any keys.
   frame.remove()
   release()
   if(activeFrame?.frame===frame)activeFrame=null
 }
 async function attach(){
   if(abort.signal.aborted)return
   frame.onload=bind
   const spot=firstLaunch?await placementFor(g):null
   if(abort.signal.aborted)return
   const url=new URL(g.engine==='board'?'./board.html':g.url,import.meta.url)
   const arcade=g.engine==='world'||g.engine==='classic'
   if(isIsolated(g.id)||arcade||spot){
     if(url.origin!==location.origin)throw Error()
     const response=await fetch(url,{signal:abort.signal,mode:'same-origin',redirect:'error'})
     if(!response.ok)throw Error()
     let source=await response.text()
     if(abort.signal.aborted)return
     if(isIsolated(g.id))source=isolateHTML(g.id,source)
     if(arcade)source=arcadeDocument(source,url.href)
     else if(!spot){
       const base='<base href="'+escape(url.href)+'">'
       const start=/<head(?:\s[^>]*)?>/i
       source=source.replace(start.test(source)?start:/<html[^>]*>/i,tag=>tag+base)
     }
     frame.srcdoc=spot?h5Document(frame,g,source,url.href,spot):source
   }else frame.src=url.href
   holder.append(frame)
   boot=setInterval(()=>{bind();if(watched||!frame.isConnected)clearInterval(boot)},100)
   return lifetime
 }
 const held=(navigator.locks?navigator.locks.request(lockName(g.id),{mode:'shared'},attach):attach()).catch(()=>{
   if(!abort.signal.aborted)holder.innerHTML='<div class="loading">Couldn’t load the game. Try Reload.</div>'
 })
 activeFrame={frame,holder,g,allow,stop,held}
 dispose=stop
}
function reloadGame(){
 const view=activeFrame
 if(view&&!resetting){view.stop();mountGame(view.g,view.allow)}
}
async function clearSession(g){
 if(resetting)return
 resetting=true
 const view=activeFrame?.g.id===g.id?activeFrame:null
 let stopped=false
 const locked=g.id.startsWith('digi-')?'Close other Digi Arcade games in your Luma tabs and try again.':'Close this game in your other Luma tab and try again.'
 try{
   if(!view&&activeFrame&&lockName(activeFrame.g.id)===lockName(g.id))
     throw Error('Leave '+activeFrame.g.title+' before resetting a different Digi Arcade game.')
   if(view&&navigator.locks?.query){
     const locks=await navigator.locks.query()
     if(locks.held.filter(x=>x.name===lockName(g.id)).length>1)throw Error(locked)
   }
   if(view){
     view.stop()
     stopped=true
     await view.held
     await new Promise(done=>setTimeout(done,0))
   }
   if(navigator.locks)await navigator.locks.request(lockName(g.id),{mode:'exclusive',ifAvailable:true},async lock=>{
     if(!lock)throw Error(locked)
     await resetGame(g.id)
   })
   else await resetGame(g.id)
 }finally{
   resetting=false
   if(stopped&&view.holder.isConnected&&!activeFrame)mountGame(g,view.allow)
 }
}

function play(g){
 if(g.id==='goku-sellos'){
   // Suppress the legacy edition's one-time cleanup of older, unrelated saves.
   try{if(!localStorage.getItem('goku-names-v2'))localStorage.setItem('goku-names-v2','1')}catch{}
 }
 title(g.title);const from=g.original?'Original URL':'Open in tab'
 const allow="autoplay; fullscreen; gamepad; accelerometer; gyroscope; xr-spatial-tracking"+([0,4,5,7,74,75,76,77,97,102,134].includes(g.n)?'; camera; microphone':g.id==='amor'?'; camera':'')+(g.id==='canta'?'; clipboard-write':'')
 main.innerHTML='<div class="gamehead"><a href="#discover" class="goBack" aria-label="Back to games">'+icon('back')+'</a><div><h1>'+escape(g.title)+'</h1><small class="game-byline">'+gameBadge(g)+gameDates(g)+'</small></div>'+heart(g.id)+shareButton('juego-'+g.id)+'<a class="soft direct" href="'+g.url+'" target="_blank" rel="noopener">'+icon('open')+'<span>'+from+'</span></a></div><div class="playlayout"><div class="gamearea"><div id="stage"><div id="framing"><div class="loading">Loading game…</div></div><div class="playerbar"><button data-action="reload" title="Reload game">'+icon('refresh')+'<span>Reload</span></button><button data-action="reset-game" data-id="'+g.id+'" title="Reset game" aria-label="Reset game">'+icon('time')+'<span>Reset</span></button><button data-video="'+g.media+'">'+icon('video')+'<span>Trailer</span></button><button data-action="fullscreen">'+icon('full')+'<span>Full screen</span></button></div></div><div class="description"><p>'+g.desc+'</p><a class="quietlink" href="#community/tips">Tips & secrets '+icon('right')+'</a></div></div><aside class="room"><div class="roomhead"><h2>Live chat</h2><button data-action="people" class="people" aria-label="Room members"></button></div><div class="presence"></div><div class="messages" role="log" aria-live="polite"></div><form id="send"><input name="body" autocomplete="off" aria-label="Chat message" maxlength="300" required placeholder="Say something…"><button aria-label="Send message">'+icon('send')+'</button></form></aside></div><h2 class="challengeTitle">'+icon('cup')+'Achievements</h2><div class="goals">'+challenges(g)+'</div><div class="heading"><h2>More to play</h2></div><div class="tiles">'+visible.filter(h=>h.id!==g.id&&!h.brandDemo&&h.id!==g.legacyOf).sort((a,b)=>(b.category===g.category)-(a.category===g.category)).slice(0,5).map((g,i)=>card(g,i)).join('')+'</div>'
 if(g.id==='canta')$('#framing').classList.add('sing')
 if(g.legacyOf)$('.description').insertAdjacentHTML('beforebegin','<a class="edition" href="'+link(byID.get(g.legacyOf))+'">Open the complete edition '+icon('right')+'</a>')
 if(g.id==='chronicles-ds')$('.description').insertAdjacentHTML('afterend','<a class="edition" href="#play/chronicles-ds-2">Try DS 2 · alternative visuals, 26 chapters '+icon('right')+'</a>')
 mountGame(g,allow,true)
 save(profileKey('recent'),[g.id,...recent().filter(x=>x!==g.id)].slice(0,40))
 social.join(g.id).catch(fail);chat()
}
function chat(){
 if(!$('.room'))return
 $('.people').innerHTML=icon('users')+state.people.length
 $('.presence').className='presence '+state.chat
 $('.presence').textContent=state.chat==='live'?'Connected as '+state.name:state.chat==='connecting'?'Connecting…':'Chat is offline'
 const list=$('.messages'),bottom=list.scrollHeight-list.scrollTop-list.clientHeight<64
 const focus=list.scrollTop
 list.innerHTML=state.messages.length?state.messages.map(m=>'<div class="msg '+(m.mine?'mine':'')+'"><b>'+escape(m.name)+'</b><time>'+new Date(m.at).toLocaleTimeString('en',{hour:'2-digit',minute:'2-digit'})+'</time><p>'+escape(m.body)+'</p></div>').join(''):'<div class="emptyroom">'+icon('chat')+'<b>Start the conversation</b><p>Chat with players in this room. Keep personal details private.</p></div>'
 list.scrollTop=bottom||state.messages.at(-1)?.mine?list.scrollHeight:focus
 $('#send button').disabled=state.chat!=='live'
}
function prizes(){
 let points=state.rewards.reduce((n,r)=>n+r.points,0)
 main.innerHTML='<div class="pagetitle"><div><div class="eyebrow">'+icon('cup')+' '+points+' points</div><h1>Prize tray</h1><p>'+state.rewards.length+' prizes collected · '+(playerStatus())+'</p></div></div><div class="collection">'+[...state.rewards].sort((a,b)=>b.at-a.at).map(r=>{
 const g=byID.get(r.game)
 if(!g)return ''
 return '<a class="receipt" href="'+link(g)+'"><img src="media/'+g.media+'.webp" alt=""><div><small>'+escape(g.title)+'</small><h3>'+labels[r.key]+'</h3><small>'+time(r.at)+'</small></div><strong>+'+r.points+'</strong></a>'
 }).join('')+'</div>'+(points?'':'<div class="empty">'+icon('gift')+'<h2>Your first prize is waiting</h2><p>Make a move in any game to earn 10 points. Complete its challenge for another 25, then play for three minutes to earn 50.</p><a href="#discover" class="primary">Find a game</a></div>')
}
const initial=name=>escape(Array.from(name)[0]?.toUpperCase()||'')
const playerStatus=()=>state.persisted?'Saved in this browser':'Storage is blocked. Changes last for this tab only.'
function account(query='',scroll=0){
 const points=state.rewards.reduce((n,r)=>n+r.points,0)
 openModal(`<section class="account" aria-labelledby="playerTitle">
   <div class="identity">
     <span class="avatar">${initial(state.name)}</span>
     <div><h2 id="playerTitle">My profile</h2><small>${playerStatus()}</small></div>
   </div>
   <form id="nickname">
     <label>Display name<input name="name" minlength="2" maxlength="24" autocomplete="nickname" value="${escape(state.name)}" required></label>
     <button class="primary">Save</button>
   </form>
   <a class="prizeLink" href="#prizes">${icon('cup')}<b>${points.toLocaleString('en')} points</b><span>Prize tray ${icon('right')}</span></a>
   <div class="saveTitle"><h3>Game saves</h3><small id="saveCount"></small></div>
   <p class="fine">Reset a game here and keep your Luma achievements.</p>
   <label class="saveSearch">${icon('search')}<input type="search" aria-label="Find a game to reset" placeholder="Find a game…" autocomplete="off" value="${escape(query)}"></label>
   <div class="saveList" aria-label="Games"></div>
 </section>`,'manager')
 modal.setAttribute('aria-labelledby','playerTitle')
 const field=$('.saveSearch input',modal)
 field.oninput=()=>saveList(field.value)
 saveList(query)
 $('.saveList',modal).scrollTop=scroll
}
const normalize=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
function saveList(search=''){
 const q=normalize(search.trim()),history=recent()
 const rows=games.filter(g=>(!g.legacyOf||g.id===current||hasSave(g.id)||history.includes(g.id))&&nameMatch(g,q)).map(g=>{
   const now=section==='play'&&current===g.id,has=hasSave(g.id)
   const idx=history.indexOf(g.id)
   const priority=now?-1:has===true?0:idx!==-1?1:2
   return {g,now,has,priority,order:idx===-1?Infinity:idx}
 }).sort((a,b)=>a.priority-b.priority||a.order-b.order||a.g.title.localeCompare(b.g.title,'en'))
 $('#saveCount',modal).textContent=rows.length+' '+(rows.length===1?'game':'games')
 $('.saveList',modal).innerHTML=rows.map(({g,now,has})=>{
   const status=now?'Playing now':g.legacyOf?'Earlier edition':has===true?'Local save':has===null?'Device storage':'No saved progress'
   const action=now||has!==false
    ?'<button type="button" data-action="reset-game" data-id="'+g.id+'" aria-label="Reset '+escape(g.title)+'">'+icon('refresh')+'Reset</button>'
    :'<a href="'+link(g)+'" aria-label="Play '+escape(g.title)+'">'+icon('play')+'Play</a>'
   return '<div class="saveRow"><img loading="lazy" src="media/'+g.media+'.webp" alt=""><div><strong>'+escape(g.title)+'</strong><small class="'+(now?'active':'')+'">'+status+'</small></div>'+action+'</div>'
 }).join('')||'<p class="fine noSaves">No matching games.</p>'
}
let returnToPanel=null
function confirmReset(g){
 if(!g)return
 const isPlaying=section==='play'&&current===g.id
 const inPanel=$('.saveList',modal)
 returnToPanel=inPanel?[$('.saveSearch input',modal).value,inPanel.scrollTop]:null
 const note=resetNote(g.id)
 const sentence=hasSave(g.id)===false&&isPlaying
   ?'This will end your current session and start the game again.'
   :'This will clear the local game save in this browser.'+(isPlaying?' The game will restart.':'')
 openModal(`<section class="resetConfirm">
   <img src="media/${g.media}.webp" alt="">
   <h2 id="confirmTitle">Reset ${escape(g.title)}?</h2>
   <p>${sentence} This can’t be undone.</p>
   ${note?'<p class="fine">'+escape(note)+'</p>':''}
   <p class="fine">Close any other tabs running this game first.</p>
   <p class="kept">${icon('cup')}Your Luma points, achievements and other games stay intact.</p>
   <div class="buttons"><button class="soft" autofocus data-action="cancel-reset">Cancel</button>
   <button class="primary" data-action="confirm-reset" data-id="${g.id}">Reset game</button></div>
 </section>`,'confirm')
 modal.setAttribute('aria-labelledby','confirmTitle')
 $('[data-action="cancel-reset"]',modal).focus()
}
function leaveReset(){
 if(returnToPanel)account(...returnToPanel)
 else modal.close()
 returnToPanel=null
}
async function performReset(target){
 const g=byID.get(target.dataset.id)
 if(!g||resetting||!target.isConnected)return
 const saved=hasSave(g.id)!==false
 target.disabled=true
 target.textContent='Resetting…'
 try{
   await clearSession(g)
   if(target.isConnected){
     if(section==='play'&&current===g.id){returnToPanel=null;modal.close()}
     else leaveReset()
   }
   toast(g.title+(saved?' reset':' restarted'))
 }catch(err){
   if(target.isConnected){
     target.disabled=false
     target.textContent='Reset game'
     $('.formError',modal)?.remove()
     const p=document.createElement('p')
     p.className='formError';p.setAttribute('role','alert')
     p.textContent=err.message||'Unable to reset. Close other tabs for this game and try again.'
     modal.append(p)
   }else fail(err)
 }
}

function forum(){
 const [,board,threadId]=location.hash.split('/'),b=Object.hasOwn(boards,board)?boards[board]:null
 const threads=state.posts.filter(p=>!p.parent).sort((a,b)=>b.at-a.at)
 const thread=threads.find(p=>p.board===board&&p.id===threadId)
 const replies=t=>state.posts.filter(x=>x.parent===t.id&&x.board===t.board).sort((a,b)=>a.at-b.at)
 const desc=state.forum==='live'?'Live forum · Recent posts are kept on participants’ devices':'Offline · Posts stay on this device'
 const path=b?'#community'+(thread?'/'+board:''):'#discover'
 const base='<a class="quietlink" href="'+path+'">'+icon('back')+(b?thread?b[0]:'All boards':'Discover')+'</a><div class="pagetitle"><div><h1>'+escape(thread?.title||b?.[0]||'Community')+'</h1><p>'+desc+'</p></div>'+(b&&!thread?button('topic','plus','New topic','primary'):'')+'</div>'
 const rows=Object.entries(boards).map(([key,[name,info,ic]])=>{
 const t=threads.filter(p=>p.board===key)
 return '<a class="board" href="#community/'+key+'"><span class="badge">'+icon(ic)+'</span><div><h3>'+name+'</h3><p>'+info+'</p></div><small>'+t.length+' topics</small>'+icon('right')+'</a>'
 }).join('')
 const postRow=p=>'<article class="post"><div class="author"><div class="avatar">'+escape(p.name.charAt(0))+'</div><b>'+escape(p.name)+'</b><small>'+time(p.at)+(p.localOnly?' · Local':'')+'</small></div><p>'+escape(p.body)+'</p></article>'
 const topicRow=p=>'<a class="board" href="#community/'+board+'/'+encodeURIComponent(p.id)+'"><span class="badge">'+icon('chat')+'</span><div><h3>'+escape(p.title)+'</h3><p>'+escape(p.name)+' · '+time(p.at)+'</p></div><small>'+replies(p).length+' replies</small>'+icon('right')+'</a>'
 const items=threads.filter(p=>p.board===board)
 const old=$('#reply textarea')?.value||''
 main.innerHTML='<section class="forum">'+base+(!b?rows:thread?postRow(thread)+replies(thread).map(postRow).join('')+'<form id="reply"><textarea name="body" maxlength="1600" required placeholder="Write a reply…" aria-label="Reply">'+escape(old)+'</textarea><button class="primary">Post reply</button></form>':items.map(topicRow).join('')||'<div class="empty">'+icon('chat')+'<h3>No topics yet</h3><p>Start a conversation with other players.</p></div>')+'</section>'
}
function newTopic(){
 openModal('<h2>New topic</h2><form id="topic"><label>Title<input type="text" name="title" maxlength="100" required placeholder="What’s on your mind?"></label><label>Message<textarea name="body" maxlength="1600" required placeholder="Share a tip or ask a question…"></textarea></label><p class="fine">Posts are public. Keep personal information private.</p><button class="primary">Post topic</button></form>')
}


window.addEventListener('online',()=>{if(section==='play'&&state.chat==='offline')social.join(current).catch(fail)})
function route(){
 const hash=location.hash.slice(1).split('/'), old=section
 if(old==='discover'&&hash[0]==='play')histY=scrollY
 movieOrigin=null
 if(modal.open)modal.close()
 dispose?.();dispose=null;endPreview()
 section=hash[0]||'discover';current=hash[1]||''
 if(section==='play'&&!byID.has(current))section='discover'
 if(!['community','discover','play','videos','prizes','library','series'].includes(section))section='discover'
 const isVideo=section==='videos'&&(current==='luma'||byClip.has(current))
 showAddress(section==='play'?'juego-'+current:section==='videos'?'videos':null,isVideo?'#videos':location.hash)
 if(section!=='play')social.join(null).catch(fail)
 document.body.className='page-'+section
 document.body.classList.remove('immersive')
 if(section!=='discover'&&section!=='library'&&section!=='videos')search.value=''
 else if(old&&old!=='play'&&old!==section&&!search.matches(':focus'))search.value=''
 if(!['discover','library','videos','series'].includes(section))search.blur()
 search.placeholder=section==='series'?'Buscar series…':section==='videos'?'Buscar videos…':'Buscar juegos…'
 search.setAttribute('aria-label',search.placeholder.slice(0,-1))
 $$('nav a').forEach(a=>{
   const active=a.hash==='#'+(section==='play'?'discover':section)
   a.classList.toggle('active',active)
   if(active)a.setAttribute('aria-current','page')
   else a.removeAttribute('aria-current')
 })
 title(nav.find(([id])=>id===section)?.[2]||section)
 main.replaceChildren()
 if(section==='play')play(byID.get(current))
 else if(section==='series')dispose=renderSeries({hash,main,modal,openModal,search,title,read,save,escape,normalize})
 else if(section==='prizes')prizes()
 else if(section==='community')forum()
 else discover()
 if(isVideo)playerVideo(current)
 window.scrollTo({top:old==='play'&&section==='discover'?histY:0,behavior:'instant'})
}
document.addEventListener('click',async e=>{
 const target=e.target.closest('button,[data-video],a')
 if(!target)return
 if(resetting&&modal.contains(target))return
 if(target.hasAttribute('data-share')){await share(target);return}
 if(target.matches('a[href^="#"]')&&!e.defaultPrevented&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey&&e.button===0){
   e.preventDefault()
   if(location.hash!==target.hash)location.hash=target.hash
 }
 if(blocked&&enabled&&target.dataset.action!=='sound'){blocked=false;updateSound()}
 const {action,video,save:id,filter:i,slide:n}=target.dataset
 if(target.matches('a[href^="#"]')&&modal.open)modal.close()
 if(target.matches('a[href="#discover"]')&&section==='discover'&&!action){filter=0;search.value='';discover();scrollTo(0,0)}
 if(video){playerVideo(video);return}
 if(n!=null){setSlide(Number(n));return}
 if(id){
 const a=saved(),had=a.some(v=>v===id||byID.get(v)?.legacyOf===id)
 save(profileKey('saved'),had?a.filter(v=>v!==id&&byID.get(v)?.legacyOf!==id):[id,...a])
 target.outerHTML=heart(id)
 if(section==='library')grid()
 toast(had?'Removed from saved games':'Saved to My games')
 return
 }
 if(i!=null){
 if(section==='discover'){
 filter=Number(i)
 if($('.extra.active')){$('.extra').classList.remove('active');$('.extra').firstChild.textContent='Más'}
 }else shelf=i==='1'?'Recently played':'Saved'
 $$('.category').forEach(v=>v.classList.toggle('active',v===target))
 grid();return
 }
 try{switch(action){
 case 'reset':filter=0;search.value='';if(section==='discover')discover();break
 case 'prev':setSlide(slide-1);break
 case 'next':setSlide(slide+1);break
 case 'close':modal.close();break
 case 'account':account();break
 case 'reset-game':confirmReset(byID.get(target.dataset.id));break
 case 'cancel-reset':leaveReset();break
 case 'confirm-reset':await performReset(target);break
 case 'topic':newTopic();break
 case 'people':openModal('<h2>In this room</h2>'+state.people.map(p=>'<div class="author"><span class="avatar">'+escape(p.name.charAt(0))+'</span>'+escape(p.name)+'</div>').join('')+'<p class="fine">Players choose their own nicknames. Never share personal information.</p>');break
 case 'reload':reloadGame();break
 case 'fullscreen':{
 const stage=$('#stage')
 if(document.fullscreenElement){await document.exitFullscreen();break}
 if(document.body.classList.contains('immersive')){document.body.classList.remove('immersive');break}
 try{await stage.requestFullscreen({navigationUI:'hide'})}catch{document.body.classList.add('immersive')}
 $('iframe')?.focus();break}
 case 'motion':motion=!motion;save('motion',motion);header();break
 case 'sound':enabled=blocked||!enabled;save('sound',enabled);blocked=false;updateSound();if(preview)preview.muted=!enabled;break
 }}catch(err){fail(err)}
})
document.addEventListener('submit',async e=>{
 e.preventDefault();const f=e.target,value=Object.fromEntries(new FormData(f)),btn=$('button',f)
 if(btn)btn.disabled=true
 try{
 switch(f.id){
 case 'send':await social.send(value.body);f.reset();break
 case 'nickname':await social.setName(value.name);modal.close();toast(state.persisted?'Display name saved':'Name updated for this tab only');break
 case 'topic':case 'reply':{
 
 const [,board,parent]=location.hash.split('/')
 const post=await social.post({board,parent:parent||null,title:value.title||'',body:value.body})
 if(modal.open)modal.close()
 if(!parent)location.hash='#community/'+board+'/'+post.id
 else{if($('#reply'))$('#reply').reset();forum();$('#reply')?.scrollIntoView({block:'center'})}
 break}
 }
 }catch(err){if(modal.open){$('.formError',modal)?.remove();const p=document.createElement('p');p.className='formError';p.textContent=err.message;modal.append(p)}else fail(err)}
 finally{if(btn)btn.disabled=false}
})
document.addEventListener('change',e=>{if(e.target.id==='extra'&&e.target.value){filter=Number(e.target.value);$('.toolbar').outerHTML=filters();$('.order select').value=sort;grid();return}
 if(e.target.matches('.order select')){sort=e.target.value;grid()}})
search.addEventListener('input',()=>{if(section==='series'){searchSeries();scrollTo(0,0);return}if(filter && search.value.trim() && section==='discover'){filter=0;$('.toolbar').outerHTML=filters();$('.order select').value=sort}if(!$('.tiles')||section==='play'){location.hash='#discover';return}grid();scrollTo(0,0)})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape')document.body.classList.remove('immersive')
 if(e.key==='/'&&!modal.open&&!e.target.matches('input,textarea,select')){e.preventDefault();search.focus()}
 if(e.key==='Enter'&&e.target.matches('a[data-video]'))playerVideo(e.target.dataset.video)
})
window.addEventListener('message',e=>{if(e.origin===location.origin&&e.source===$('iframe')?.contentWindow&&e.data==='luma-back')location.hash='#discover'})
social.on((s,kind)=>{
 header()
 if(kind==='error')toast(s.error)
 if(kind==='room'&&section==='play')chat()
 if(kind==='forum'&&section==='community'&&!$('#reply textarea:focus'))forum()
 if(kind==='rewards'&&section==='prizes')prizes()
 if(kind==='profile'&&section==='library')grid()
 if(kind==='rewards'&&section==='play'&&$('.goals'))$('.goals').innerHTML=challenges(byID.get(current))
 if(kind==='profile'&&modal.open&&$('.account')&&!$('input:focus',modal))account($('.saveSearch input',modal).value,$('.saveList',modal).scrollTop)
})
history.scrollRestoration='manual'
window.addEventListener('hashchange',route)
route()
if(!state.persisted)toast(playerStatus())
if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
 setTimeout(()=>{import('./visitors.js').then(({visit})=>visit(()=>section!=='play'&&section!=='series'&&motion&&!document.hidden&&!modal.open)).catch(()=>{})},7000)
}

