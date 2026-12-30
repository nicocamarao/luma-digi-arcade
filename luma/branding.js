export const introURL='https://nicocamarao.github.io/luma-series/media/intro-playtime.mp4'

// Marks refer to the source timeline. Pausing for a slate does not move captions or saves.
// Some shorts have dialogue right up to the cut and no separate credits.
export function closingCue(slug,ep,duration){
  if(!Number.isFinite(duration)||duration<=0)return Infinity
  if(slug==='ventanas')return ({2:55.06,3:42.07,4:47.17})[ep.episode]??duration
  const tail={kiri:2.5,'kiri-navidad':3,'kiri-sayago':3,'kiri-rambla':3,costa:4,magia:4,noel:5}
  return Math.max(0,duration-(tail[slug]||0))
}
export function slate(screen,signal,place,next){
  if(signal.aborted||!screen.isConnected)return
  const card=document.createElement('div')
  card.className='brand-slate'
  card.dataset.place=place
  card.innerHTML='<img src="media/playtime.webp" alt="Luma Playtime">'
  screen.append(card)
  function clear(){
    clearTimeout(timer)
    signal.removeEventListener('abort',clear)
    card.remove()
  }
  const timer=setTimeout(()=>{
    clear()
    if(!signal.aborted&&screen.isConnected)next()
  },1550)
  signal.addEventListener('abort',clear,{once:true})
}

// The video remains the same media element throughout. Do not display branding over ads.
export function episodeBranding(screen,video,show,ep,start,signal,resume,finish){
  let closingSeen=false,active=false,alarm
  const hook={signal}
  const cancel=()=>clearTimeout(alarm)
  signal.addEventListener('abort',cancel,{once:true})
  const cue=()=>closingCue(show.slug,ep,video.duration)
  function present(place,next){
    active=true
    cancel()
    const controls=video.controls
    video.controls=false
    video.pause()
    screen.parentElement.querySelector('.tv-controls').inert=true
    slate(screen,signal,place,()=>{
      active=false
      screen.parentElement.querySelector('.tv-controls').inert=false
      video.controls=controls
      next()
    })
  }
  function schedule(){
    cancel()
    if(active||closingSeen||video.paused||video.seeking||video.ended||!Number.isFinite(video.duration))return
    const at=cue()
    if(at>=video.duration)return
    const left=at-video.currentTime
    if(left<=0.035){
      closingSeen=true
      present('cierre',resume)
    }else if(video.playbackRate>0){
      alarm=setTimeout(schedule,Math.max(15,(left-.02)*1000/video.playbackRate))
    }
  }
  for(const event of ['playing','timeupdate','seeked','ratechange'])video.addEventListener(event,schedule,hook)
  for(const event of ['pause','seeking','waiting'])video.addEventListener(event,cancel,hook)
  video.addEventListener('play',()=>{
    if(video.currentTime<.1)closingSeen=false
    if(active)video.pause()
  },hook)
  video.addEventListener('ended',()=>{
    cancel()
    finish()
    if(!closingSeen){closingSeen=true;present('cierre',()=>{})}
  },hook)
  return ()=>{
    if(start){closingSeen=start>=cue();resume();return}
    present('apertura',resume)
  }
}
