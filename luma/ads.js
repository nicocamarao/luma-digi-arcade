import {inventory} from './ad-settings.js?v=1'

export const validPublisher=()=>/^ca-pub-\d{16}$/.test(inventory.publisher)
export const disabledKey='luma.disableAds'
export function blocked(){
  try{return document.hidden || navigator.globalPrivacyControl===true || localStorage.getItem(disabledKey)==='1'}
  catch{return true}
}
export async function permitted(format,provider,id){
  if(!provider||provider==='off'||blocked())return false
  let timeout
  try{
    const granted=await Promise.race([
      inventory.allowed({format,provider,id}),
      new Promise(resolve=>{timeout=setTimeout(()=>resolve(false),1200)})
    ])
    return granted===true&&!blocked()
  }catch{return false}
  finally{clearTimeout(timeout)}
}

// Keep the cooldown across game switches. Failure to fill also counts as an attempt.
let lastGame=0
export function gameInterval(){
  return Math.max(180,Number(inventory.games.intervalSeconds)||180)
}
function reserveGame(){
  if(blocked())return false
  try{lastGame=Math.max(lastGame,Number(sessionStorage.getItem('luma.ad.last'))||0)}catch{}
  const now=Date.now()
  if(now-lastGame<gameInterval()*1000)return false
  lastGame=now
  try{sessionStorage.setItem('luma.ad.last',String(now))}catch{}
  return true
}
export async function placementFor(game){
  const {provider,titles}=inventory.games
  if(provider!=='google-h5'||!validPublisher()||!titles.includes(game.id)||
     game.category==='AR & Apps'||game.id==='canta'||game.brandDemo||game.engine||game.legacyOf||
     new URL(game.url,location.href).origin!==location.origin)return null
  if(!await permitted('game',provider,game.id))return null
  return {publisher:inventory.publisher,interval:gameInterval(),reserve:reserveGame,
    allowed:()=>permitted('pause',provider,game.id)}
}

// H5 runs inside the game document. No URL, player profile or chat controls inventory.
export function h5Document(frame,game,source,base,spot){
  frame.lumaLaunch={source,base,game:game.id,...spot}
  const loader=new URL('./h5.js?v=breaks1',import.meta.url)
  return '<!doctype html><html data-waiting><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;background:#080d19;color:white"><p style="font:16px system-ui;text-align:center;margin-top:15vh">Cargando juego…</p><script src="'+loader.href+'"></script></body></html>'
}

const loads=new Map()
export function loadScript(url){
  if(loads.has(url))return loads.get(url)
  const ready=new Promise((resolve,reject)=>{
    const tag=document.createElement('script')
    const timer=setTimeout(fail,4000)
    function fail(){clearTimeout(timer);tag.remove();loads.delete(url);reject(Error('Ad service unavailable'))}
    tag.async=true
    tag.crossOrigin='anonymous'
    tag.src=url
    tag.onerror=fail
    tag.onload=()=>{clearTimeout(timer);resolve()}
    document.head.append(tag)
  })
  loads.set(url,ready)
  return ready
}

// Direct sponsorships use reviewed local artwork. No trackers or outbound clicks.
export function sponsorArt(campaign){
  if(!campaign?.name||!/^sponsors\/[a-z0-9_-]+\.(webp|png|jpg)$/i.test(campaign.image))return null
  const image=new Image()
  image.alt=campaign.name
  image.src=new URL(campaign.image,import.meta.url)
  return image
}

const requested=new Set()
export function catalogAds(grid,kind){
  const {provider,sponsor,slots}=inventory.display
  if(!grid||provider==='off'||!('IntersectionObserver' in window))return
  const google=provider==='adsense'&&validPublisher()&&/^\d{10}$/.test(slots[kind])
  if(!google&&provider!=='direct')return
  const cards=[...grid.children]
  // Only unfiltered catalogs. Never refresh a unit because of typing or sorting.
  const positions=kind==='games'?[15,35,55,75,95]:[3]
  for(const position of positions){
    const key=kind+'-'+position
    if(!cards[position]||requested.has(key))continue
    const box=document.createElement('aside')
    box.className='luma-placement'
    box.setAttribute('aria-label','Publicidad')
    cards[position].before(box)
    const observer=new IntersectionObserver(async entries=>{
      if(!entries.some(e=>e.isIntersecting))return
      observer.disconnect()
      if(!await permitted('display',provider,kind)||!box.isConnected||requested.has(key)){box.remove();return}
      requested.add(key)
      const label=document.createElement('small')
      label.textContent='Publicidad'
      try{
        if(google){
          await loadScript('https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client='+inventory.publisher)
          if(!box.isConnected||blocked()){box.remove();return}
          const unit=document.createElement('ins')
          unit.className='adsbygoogle'
          unit.style.display='block'
          Object.assign(unit.dataset,{adClient:inventory.publisher,adSlot:slots[kind],adFormat:'horizontal',fullWidthResponsive:'true',tagForAgeTreatment:'1'})
          box.append(label,unit)
          const watch=new MutationObserver(()=>{
            if(unit.dataset.adStatus==='unfilled')box.remove()
            if(unit.dataset.adStatus)watch.disconnect()
          })
          watch.observe(unit,{attributes:true,attributeFilter:['data-ad-status']})
          ;(window.adsbygoogle=window.adsbygoogle||[]).push({})
        }else{
          const art=sponsorArt(sponsor)
          if(!art){box.remove();return}
          await art.decode()
          if(!blocked()&&box.isConnected)box.append(label,art)
          else box.remove()
        }
      }catch{box.remove()}
    },{rootMargin:'200px'})
    observer.observe(box)
  }
}
