import {inventory} from './ad-settings.js?v=1'
import {permitted,blocked,loadScript,sponsorArt} from './ads.js?v=ads1230'

const sdk='https://imasdk.googleapis.com/js/sdkloader/ima3.js'
const video=inventory.video
function tagURL(){
  try{
    const tag=new URL(video.tag)
    if(tag.protocol!=='https:'||tag.username||tag.password)return null
    if(tag.hostname==='doubleclick.net'||tag.hostname.endsWith('.doubleclick.net')){
      tag.searchParams.set('tfat','1')
      tag.searchParams.set('npa','1')
    }
    return tag.href
  }catch{return null}
}

// Load only when a reviewed series is present and the site permits the SDK.
// Having it ready before the click lets IMA initialize during a user gesture.
export async function prepareVideo(selected){
  if(video.provider!=='ima'||!tagURL()||!video.shows.length||
    (selected&&(!video.shows.includes(selected.slug)||selected.channel)))return
  if(await permitted('video-sdk','ima',selected?.slug||'series'))loadScript(sdk).catch(()=>{})
}

const last=new Map()
export function episodePreroll(show,episode,content,signal,play){
  const {provider,shows}=video
  if(episode.id||show.channel||!shows.includes(show.slug)||blocked()||
    !['direct','ima'].includes(provider))return play()
  const key=show.slug+'-'+episode.season+'-'+episode.episode
  if(Date.now()-(last.get(key)||0)<180000)return play()
  const ima=window.google?.ima
  const url=provider==='ima'&&tagURL()
  if(provider==='ima'&&(!ima||!url))return play()

  const box=document.createElement('div')
  box.className='luma-spot'
  box.setAttribute('aria-label','Publicidad')
  const screen=content.parentElement
  screen.append(box)
  const controls=content.controls
  content.controls=false
  let display,loader,manager,watch,timer,ended=false
  function finish(){
    if(ended)return
    ended=true
    signal.removeEventListener('abort',finish)
    clearTimeout(timer)
    watch?.disconnect()
    for(const item of [manager,loader,display]){try{item?.destroy?.()}catch{}}
    box.remove()
    content.controls=controls
    if(!signal.aborted&&content.isConnected)play()
  }
  function limit(ms){clearTimeout(timer);timer=setTimeout(finish,ms)}
  signal.addEventListener('abort',finish,{once:true})
  limit(4500)
  try{
    if(provider==='ima'){
      display=new ima.AdDisplayContainer(box,content)
      display.initialize()
    }
    permitted('video',provider,show.slug).then(async ok=>{
      if(ended||signal.aborted||!ok||blocked()||!box.isConnected)return finish()
      last.set(key,Date.now())
      if(provider==='direct'){
        const art=sponsorArt(video.sponsor)
        if(!art)return finish()
        await art.decode()
        if(ended||blocked())return finish()
        const label=document.createElement('small'),skip=document.createElement('button')
        label.textContent='Publicidad'
        skip.textContent='Ver episodio'
        skip.onclick=finish
        box.append(label,art,skip)
        limit(5000)
        return
      }
      loader=new ima.AdsLoader(display)
      const fail=ima.AdErrorEvent.Type.AD_ERROR
      loader.addEventListener(fail,finish)
      loader.addEventListener(ima.AdsManagerLoadedEvent.Type.ADS_MANAGER_LOADED,event=>{
        if(ended||blocked())return finish()
        try{
          const events=ima.AdEvent.Type
          manager=event.getAdsManager(content)
          manager.addEventListener(fail,finish)
          manager.addEventListener(events.CONTENT_PAUSE_REQUESTED,()=>content.pause())
          manager.addEventListener(events.CONTENT_RESUME_REQUESTED,finish)
          manager.addEventListener(events.ALL_ADS_COMPLETED,finish)
          manager.addEventListener(events.STARTED,()=>limit(90000))
          const size=()=>[box.clientWidth,box.clientHeight,ima.ViewMode.NORMAL]
          manager.init(...size())
          watch=new ResizeObserver(()=>{if(!ended)manager.resize(...size())})
          watch.observe(box)
          manager.start()
        }catch{finish()}
      })
      const request=new ima.AdsRequest()
      request.adTagUrl=url
      request.linearAdSlotWidth=box.clientWidth
      request.linearAdSlotHeight=box.clientHeight
      request.contentDuration=episode.seconds
      request.setAdWillAutoPlay(false)
      request.setAdWillPlayMuted(content.muted)
      loader.requestAds(request)
    }).catch(finish)
  }catch{finish()}
}
