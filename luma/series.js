import {chapter,seriesKey,shareButton,showAddress} from './sharing.js?v=pt1230a'
import {episodeBranding,slate} from './branding.js?v=pt1230a'
import {shows} from './shows.js?v=uydbz1230'
import {catalogAds} from './ads.js?v=ads1230'
import {episodePreroll,prepareVideo} from './video-ads.js?v=1'
import {icon} from './icons.js'

const pad = n => String(n).padStart(2,'0')
const time = s => Math.floor(s/60)+':'+pad(Math.floor(s%60))
const path = (show,ep) => 'series/'+show.slug+'/'+pad(ep.episode)
const thumb = (show,ep) => ep.id ? 'https://i.ytimg.com/vi/'+ep.id+'/hqdefault.jpg' : path(show,ep)+'.webp'
const code = ep => 'Capítulo '+chapter(ep)
const watchKey = (show,ep) => 'series.'+show.slug+'.'+ep.season+'.'+ep.episode
const updated = show => '<time datetime="'+show.updated+'">Actualizada el '+show.updated.split('-').reverse().join('/')+'</time>'
const added = show => '<time datetime="'+show.added+'">En Luma desde el '+show.added.split('-').reverse().join('/')+'</time>'
const credit = s => 'Producción de terceros · '+s.label
const channel = s => '<a class="tv-channel" href="'+s.channel+'" target="_blank" rel="noopener noreferrer">Canal de '+s.author+' '+icon('open')+'</a>'
const seasons = show => [...new Set(show.episodes.map(e=>e.season))]
const count = n => n+(n===1?' temporada':' temporadas')
const independentTag = 'TEMPORADA INDEPENDIENTE'
const seasonLabel = s => s.independent?'Temporada '+s.episodes[0].season:count(seasons(s).length)
const isKiri = s => s.slug==='kiri'||s.slug.startsWith('kiri-')
// Keep posters and subtitles beside the catalog. Each video site has the same folder layout.
const videoPath = (show,ep) => {
  const site = isKiri(show) ? 'luma-series-2' : 'luma-series'
  return 'https://nicocamarao.github.io/'+site+'/'+path(show,ep)+'.mp4'
}
const episodeCount = n => n+(n===1?' episodio':' episodios')
const service = show => show.channel?'YouTube':'Luma Playtime'
const row = (contents,cls='') => '<div class="tv-grid '+cls+'">'+contents+'</div>'
const details = (show,n=1) => '#series/'+show.slug+(n>1?'/'+n:'')
let filterList
export function searchSeries(){filterList?.()}

// The regular embed still works if the optional API script is blocked.
let api
function youtube(){
  if(window.YT?.Player)return Promise.resolve(window.YT)
  if(!api)api=new Promise((resolve,reject)=>{
    const script=document.createElement('script')
    const previous=window.onYouTubeIframeAPIReady
    window.onYouTubeIframeAPIReady=()=>{resolve(window.YT);previous?.()}
    script.src='https://www.youtube.com/iframe_api'
    script.onerror=()=>{api=null;reject(Error('YouTube API'))}
    document.head.append(script)
  })
  return api
}

export function renderSeries({hash,main,modal,openModal,search,title,read,save,escape,normalize}){
  const selected=shows.find(s=>s.slug===hash[1])
  const season=selected && seasons(selected).includes(Number(hash[2])) ? Number(hash[2]):selected?.episodes[0].season
  const scope=new AbortController()
  const {signal}=scope
  let release, lastButton
  const pageHash=selected?details(selected,season):'#series'
  const pageAddress=()=>showAddress(selected?seriesKey(selected):'series',pageHash)
  pageAddress()
  const progress=(s,e)=>read(watchKey(s,e),{})
  const where=(s,e)=>Math.min(1,Math.max(0,(progress(s,e).at||0)/e.seconds))
  function pick(s,list=s.episodes){
    const last=list.reduce((recent,e)=>(progress(s,e).when||0)>(progress(s,recent).when||0)?e:recent,list[0])
    if(progress(s,last).done)return list[list.indexOf(last)+1]||list[0]
    return last
  }
  function artwork(s,hero=false){
    const ep=s.episodes[s.cover-1]
    return ep.id?thumb(s,hero?s.episodes[9]||ep:ep):'series/'+s.slug+(hero?'/hero.webp':'/cover.webp')
  }
  function banner(s,home){
    const ep=pick(s,home?s.episodes:s.episodes.filter(e=>e.season===season))
    const resume=where(s,ep)>0&&!progress(s,ep).done
    const label=s.independent?independentTag:s.channel?credit(s):home?'Serie destacada':s.label
    const name=s.independent?escape(s.title).replace(/^(.+?) · /,'<em>$1</em> '):escape(s.title)
    return `<section class="tv-hero tv-${s.slug}${s.independent?' tv-independent':''}">
      <img class="tv-art" src="${artwork(s,true)}" alt="" fetchpriority="high">
      <div class="tv-copy">
        <div class="eyebrow">${icon('film')}${escape(label)}</div>
        <h1>${s.slug==='noel'?'La ruta de <em>Noel</em>':name}</h1>
        <div class="tv-facts">${seasonLabel(s)}<i></i>${episodeCount(s.episodes.length)}<i></i>${service(s)}</div>
        <p>${escape(s.summary)}</p>
        ${s.channel?channel(s):''}
        <div class="tv-actions"><button class="primary" data-episode="${s.slug}:${s.episodes.indexOf(ep)}">${icon('play')}${resume?'Continuar':ep.episode===1?'Reproducir':'Ver episodio '+ep.episode}</button>
        ${home?'<a class="glass" href="'+details(s)+'">'+icon('grid')+'Episodios</a>':'<a class="glass" href="#series">'+icon('back')+'Series</a>'}${shareButton(seriesKey(s))}</div>
      </div></section>`
  }
  function showCard(s){
    const name=s.slug==='kiri'?s.title+' · '+s.label:s.title
    return `<a class="tv-card" href="${details(s)}">
      <div class="tv-thumb"><img src="${artwork(s)}" alt=""><span class="tv-label${s.independent?' tv-tag':''}">${s.independent?independentTag:service(s)}</span><span class="tv-arrow">${icon('right')}</span></div>
      <h3>${escape(name)}</h3>
      ${s.channel?'<span class="tv-credit">'+escape(credit(s))+'</span>':''}
      <div class="tv-meta">${episodeCount(s.episodes.length)} · ${seasonLabel(s)}</div>
      ${updated(s)}</a>`
  }
  function episode(s,e,includeShow=false){
    const p=where(s,e)
    return `<button class="tv-card tv-item" data-episode="${s.slug}:${s.episodes.indexOf(e)}">
      <div class="tv-thumb"><img src="${thumb(s,e)}" loading="lazy" alt=""><span class="tv-play">${icon('play')}</span>
      <span class="tv-length">${time(e.seconds)}</span>${p?'<span class="tv-progress" style="width:'+p*100+'%"></span>':''}</div>
      <div class="tv-meta">${includeShow?escape(s.title)+' · ':''}${code(e)}${progress(s,e).done?' · Visto':p?' · '+time(progress(s,e).at):''}</div>
      <h3>${escape(e.title)}</h3></button>`
  }
  const heading=(text,tools='')=>'<div class="tv-heading"><h2>'+text+'</h2>'+tools+'</div>'
  function draw(){
    const q=normalize(search.value.trim())
    if(q){
      const hits=t=>q.split(/\s+/).every(w=>normalize(t).includes(w))
      const matches=shows.filter(s=>hits([s.title,s.label,s.summary,s.author,s.independent?independentTag+' '+seasonLabel(s):''].join(' ')))
      const eps=shows.flatMap(s=>s.episodes.filter(e=>hits(s.title+' '+e.title+' '+code(e))).map(e=>episode(s,e,true)))
      main.innerHTML=heading('Resultados','<button data-clear class="soft">Limpiar</button>')+
        (matches.length?row(matches.map(showCard).join('')):'')+
        (eps.length?heading('Episodios')+row(eps.join(''),'tv-episodes'):'')+
        (!matches.length&&!eps.length?'<div class="empty">'+icon('search')+'<h3>No encontramos esa serie o episodio</h3><p>Probá con otro título.</p></div>':'')
      return
    }
    if(!selected){
      title('Series')
      const continued=shows.flatMap(s=>s.episodes.map(e=>({s,e,p:progress(s,e)}))).filter(v=>v.p.at>0&&!v.p.done).sort((a,b)=>b.p.when-a.p.when)
      main.innerHTML=banner(shows[0],true)+heading('Todas las series')+row(shows.map(showCard).join(''))+
        (continued.length?heading('Seguir mirando')+row(continued.slice(0,4).map(({s,e})=>episode(s,e,true)).join(''),'tv-episodes'):'')
    }else{
      const s=selected
      title(s.title)
      const choices=seasons(s)
      const selector=choices.length===1?'<small>Temporada '+season+'</small>':'<div class="tv-seasons">'+choices.map(n=>'<a href="'+details(s,n)+'" '+(season===n?'aria-current="page"':'')+'>Temporada '+n+'</a>').join('')+'</div>'
      const list=s.episodes.filter(e=>e.season===season)
      const related=isKiri(s)?shows.filter(other=>other!==s&&isKiri(other)).sort((a,b)=>a.episodes[0].season-b.episodes[0].season):[]
      const credits=s.independent?' · <a class="tv-channel" href="series/'+s.slug+'/creditos.html">Créditos de imágenes</a>':''
      main.innerHTML=banner(s,false)+heading('Episodios',selector)+row(list.map(e=>episode(s,e)).join(''),'tv-episodes')+
        '<div class="tv-end">'+added(s)+' · '+updated(s)+' · '+(s.channel?escape(credit(s)):'Audio y subtítulos en español')+credits+'</div>'+
        (related.length?heading('Más de Kiri y Nieve')+row(related.map(showCard).join(''),'tv-related'):'')
    }
    if(!selected)catalogAds(main.querySelector('.tv-grid'),'series')
    prepareVideo(selected)
    // Keep real episode images on failed remote requests when another size is available.
    main.querySelectorAll('img[src^="https://i.ytimg.com"]').forEach(img=>{
      img.addEventListener('error',()=>{img.src=img.src.replace('/hqdefault.jpg','/mqdefault.jpg')},{once:true})
    })
  }
  filterList=draw
  draw()

  function finish(restore){
    if(!release)return
    release()
    release=null
    if(restore&&!signal.aborted){
      pageAddress()
      title(selected?.title||'Series')
      const top=scrollY
      draw()
      main.querySelector('[data-episode="'+lastButton+'"]')?.focus({preventScroll:true})
      window.scrollTo({top,behavior:'instant'})
    }
  }
  function play(s,index){
    const ep=s.episodes[index]
    if(!ep)return
    lastButton=s.slug+':'+index
    showAddress(seriesKey(s,ep))
    title(s.title+' · '+code(ep)+' · '+ep.title)
    finish(false)
    const session=new AbortController()
    const hook={signal:session.signal}
    const state=progress(s,ep)
    const start=state.done?0:Math.max(0,Math.min(ep.seconds-2,Math.floor(Number(state.at)||0)))
    const heading=escape(ep.title)
    const ext=ep.id?'https://www.youtube.com/watch?v='+ep.id:''
    const embed=ep.id?'https://www.youtube.com/embed/'+ep.id+'?enablejsapi=1&playsinline=1&rel=0&autoplay=1&start='+start+'&origin='+encodeURIComponent(location.origin):''
    const content=ep.id?
      `<iframe title="${heading}" data-embed="${embed}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`:
      `<video controls playsinline preload="metadata" controlslist="nodownload" poster="${thumb(s,ep)}" src="${videoPath(s,ep)}"><track kind="subtitles" srclang="es" label="Español" src="${path(s,ep)}.vtt"></video>`
    const control=(i,ic,name)=>'<button class="tv-step" data-move="'+i+'" aria-label="'+name+'" '+(s.episodes[index+i]?'':'disabled')+'>'+icon(ic)+'<span>'+name+'</span></button>'
    const step=(delta,name)=>'<button data-skip="'+delta+'" aria-label="'+name+' 10 segundos" disabled>'+(delta<0?'−':'+')+'10 s</button>'
    const cc=ep.id?'':'<button data-cc aria-label="Subtítulos en español" aria-pressed="false" title="Subtítulos en español">CC</button>'
    openModal(`<div class="tv-current"><small>${escape(s.title)} · ${code(ep)}</small><h2 id="episode-title">${heading}</h2>${shareButton(seriesKey(s,ep))}</div>
      <div class="tv-screen">${content}</div>
      <div class="tv-controls">${control(-1,'left','Anterior')}${step(-10,'Retroceder')}${cc}${!ep.id&&document.fullscreenEnabled?'<button data-expand aria-label="Pantalla completa">'+icon('full')+'</button>':''}${step(10,'Avanzar')}${control(1,'right','Siguiente')}</div>
      <div class="tv-status" role="status" hidden></div>
      ${ep.id?'<div class="tv-source"><span>'+escape(credit(s))+'</span>'+channel(s)+'<a class="tv-youtube" href="'+ext+'" target="_blank" rel="noopener">Ver en YouTube '+icon('open')+'</a></div>':''}`,'tv-player')
    modal.setAttribute('aria-labelledby','episode-title')
    modal.querySelector('.x').setAttribute('aria-label','Cerrar reproductor')
    const screen=modal.querySelector('.tv-screen')
    const v=modal.querySelector('video')
    if(v&&document.fullscreenEnabled){
      v.setAttribute('controlslist','nodownload nofullscreen')
      screen.insertAdjacentHTML('beforeend','<button class="fs-exit" data-expand aria-label="Salir de pantalla completa">'+icon('close')+'</button>')
    }
    const buttons=[...modal.querySelectorAll('[data-skip]')]
    const status=modal.querySelector('.tv-status')
    let yt,timer,ready=false,done=false,last=-1
    function notice(msg){status.textContent=msg;status.hidden=!msg}
    function enable(){ready=true;buttons.forEach(b=>b.disabled=false)}
    function position(){return v?v.currentTime:yt?.getCurrentTime?.()||0}
    function duration(){return (v?v.duration:yt?.getDuration?.())||ep.seconds}
    function store(ended=false,force=false){
      if(!ready||done)return
      const at=Math.floor(position())
      if(!ended&&(!Number.isFinite(at)||at<1||(!force&&Math.abs(at-last)<2)))return
      last=at
      save(watchKey(s,ep),{at:ended?ep.seconds:at,done:ended,when:Date.now()})
      if(ended){
        done=true
        const next=s.episodes[index+1]
        notice(next?'Siguiente episodio · '+next.title:s.episodes.length===1?'Fin del episodio':'Fin de la serie')
      }
    }
    function seek(n){
      if(!ready)return
      const t=Math.max(0,Math.min(duration(),position()+n))
      if(v)v.currentTime=t
      else yt.seekTo(t,true)
      done=false
      notice('')
    }
    modal.addEventListener('click',e=>{
      const btn=e.target.closest('button')
      if(!btn||btn.disabled)return
      if(btn.hasAttribute('data-expand')){
        if(document.fullscreenElement===screen)document.exitFullscreen().catch(()=>{})
        else screen.requestFullscreen().catch(()=>v.removeAttribute('controlslist'))
      }
      if(btn.dataset.move)play(s,index+Number(btn.dataset.move))
      if(btn.dataset.skip)seek(Number(btn.dataset.skip))
    },hook)
    modal.addEventListener('keydown',e=>{
      if(screen.querySelector('.brand-slate'))return
      if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
        e.preventDefault()
        seek(e.key==='ArrowLeft'?-10:10)
      }
    },hook)
    window.addEventListener('pagehide',()=>store(false,true),hook)
    document.addEventListener('visibilitychange',()=>{if(document.hidden)store(false,true)},hook)
    if(v){
      const toggle=modal.querySelector('[data-cc]')
      const track=v.textTracks?.[0]
      if(track){
        const sync=()=>toggle.setAttribute('aria-pressed',String(track.mode==='showing'))
        const pref=read('series.captions',null)
        if(typeof pref==='boolean')track.mode=pref?'showing':'disabled'
        sync()
        v.textTracks.addEventListener('change',sync,hook)
        toggle.addEventListener('click',()=>{
          const show=track.mode!=='showing'
          track.mode=show?'showing':'disabled'
          save('series.captions',show)
          sync()
        },hook)
        v.querySelector('track').addEventListener('error',()=>notice('No se pudieron cargar los subtítulos en español.'),hook)
      }else toggle.hidden=true
      v.onloadedmetadata=()=>{if(start&&start<v.duration-1)v.currentTime=start;enable()}
      v.ontimeupdate=()=>store()
      v.onpause=()=>store(false,true)
      v.onplay=()=>{done=false;notice('')}
      v.onerror=()=>notice('No se pudo cargar el episodio. Cerrá el reproductor y volvé a intentar.')
      const begin=()=>{
        if(!session.signal.aborted&&modal.open&&v.isConnected)
          v.play().catch(()=>notice('Tocá reproducir para empezar el episodio.'))
      }
      const branded=episodeBranding(screen,v,s,ep,start,session.signal,begin,()=>store(true))
      if(start>0)branded()
      else episodePreroll(s,ep,v,session.signal,branded)
    }else{
      const frame=modal.querySelector('iframe')
      // The third-party iframe is not obscured or interrupted during playback.
      const loadFrame=()=>{
        frame.src=frame.dataset.embed
        youtube().then(YT=>{
          if(session.signal.aborted)return
          yt=new YT.Player(frame,{events:{
            onReady:()=>{if(!session.signal.aborted){enable();timer=setInterval(()=>{if(yt.getPlayerState()===1)store()},2000)}},
            onStateChange:({data})=>{if(session.signal.aborted)return
              if(data===0&&!done){
                store(true)
                frame.style.visibility='hidden'
                slate(screen,session.signal,'cierre',()=>{frame.style.visibility=''})
              }
              if(data===1){done=false;notice('')}if(data===2)store(false,true)},
            onError:()=>notice('YouTube no pudo reproducir este episodio acá. Usá el enlace de abajo.')
          }})
        }).catch(()=>{if(!session.signal.aborted)notice('Usá los controles del video de YouTube.')})
      }
      if(start)loadFrame()
      else slate(screen,session.signal,'apertura',loadFrame)
    }
    release=()=>{
      session.abort()
      clearInterval(timer)
      store(false,true)
      ready=false
      if(v){v.onloadedmetadata=v.ontimeupdate=v.onpause=v.onended=v.onplay=v.onerror=null;v.pause();v.removeAttribute('src');v.load()}
      else yt?.destroy?.()
    }
  }
  main.addEventListener('click',e=>{
    // Opening a search result for the current story won't fire hashchange.
    if(search.value&&e.target.closest('a.tv-card')?.hash===location.hash&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){
      search.value='';draw();scrollTo(0,0);return
    }
    const btn=e.target.closest('button')
    if(!btn)return
    if(btn.hasAttribute('data-clear')){search.value='';draw();search.focus();return}
    if(!btn.dataset.episode)return
    lastButton=btn.dataset.episode
    const [slug,i]=lastButton.split(':')
    const item=shows.find(s=>s.slug===slug)
    if(item)play(item,Number(i))
  },{signal})
  modal.addEventListener('close',()=>{if(!modal.open)finish(true)},{signal})
  if(selected&&hash[3]){
    const i=selected.episodes.findIndex(e=>e.season===season&&e.episode===Number(hash[3]))
    if(i>=0)play(selected,i)
  }
  return ()=>{scope.abort();finish(false);filterList=null}
}
