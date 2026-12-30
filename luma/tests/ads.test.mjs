// node --test luma/tests/ads.test.mjs. Isolated fixtures, no ad or payment traffic.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {inventory} from '../ad-settings.js?v=1'
import {blocked,disabledKey,gameInterval,placementFor,permitted,sponsorArt} from '../ads.js?v=ads1230'
import {episodePreroll} from '../video-ads.js?v=1'
import {games} from '../catalog.js'
import {shows} from '../shows.js'

const data=new Map()
globalThis.document={hidden:false}
globalThis.window={}
globalThis.localStorage=globalThis.sessionStorage={getItem:key=>data.get(key),setItem:(k,v)=>data.set(k,v)}
globalThis.location=new URL('https://example.com/luma/')
const runner=games.find(g=>g.id==='animal-run')
const series=shows.find(s=>s.slug==='kiri')
const content={isConnected:true,controls:true,parentElement:{append(){}}}
const signal=new AbortController().signal
const video=inventory.video
const tick=()=>new Promise(resolve=>setImmediate(resolve))

test('defaults never contact a network for any current title',async()=>{
  assert.equal(inventory.display.provider,'off')
  assert.equal(inventory.video.provider,'off')
  assert.equal(inventory.games.provider,'off')
  assert.equal(await inventory.allowed({}),false)
  for(const g of games)assert.equal(await placementFor(g),null)
  let plays=0
  for(const show of shows)for(const ep of show.episodes)episodePreroll(show,ep,content,signal,()=>plays++)
  assert.equal(plays,shows.flatMap(s=>s.episodes).length)
})
test('access requires an explicit grant, an allowed game and an approved publisher',async()=>{
  inventory.games={provider:'google-h5',titles:[runner.id],intervalSeconds:3}
  assert.equal(await placementFor(runner),null)
  inventory.allowed=async()=>{throw Error('unavailable')}
  assert.equal(await placementFor(runner),null)
  inventory.allowed=async()=>true
  for(const fields of [{brandDemo:true},{engine:'mode'},{legacyOf:'old'},{category:'AR & Apps'},{url:'https://other.example/game'},{id:'other'}]){
    assert.equal(await placementFor({...runner,...fields}),null)
  }
  data.set(disabledKey,'1')
  assert.equal(await placementFor(runner),null)
  assert.equal(await permitted('video','ima','kiri'),false)
  data.clear()
  document.hidden=true
  assert.equal(await placementFor(runner),null)
  document.hidden=false
  const original=inventory.publisher
  inventory.publisher='invalid'
  assert.equal(await placementFor(runner),null)
  inventory.publisher=original
  assert.equal(blocked(),false)
})
test('first attempt and subsequent safe transitions share the three-minute limit',async t=>{
  t.mock.timers.enable({apis:['Date'],now:1000000})
  const a=await placementFor(runner)
  assert.equal(gameInterval(),180)
  assert.equal(a.reserve(),true)
  const b=await placementFor(runner)
  assert.equal(b.reserve(),false)
  t.mock.timers.tick(179999)
  assert.equal(b.reserve(),false)
  t.mock.timers.tick(1)
  assert.equal(b.reserve(),true)
  assert.equal(await b.allowed(),true)
  data.set(disabledKey,'1')
  assert.equal(await b.allowed(),false)
  data.clear()
})
test('unavailable SDK, invalid ad tag, unapproved show, external media and denied consent play directly',async()=>{
  Object.assign(video,{provider:'ima',shows:['kiri','amigos'],tag:'https://example.org/ad'})
  let starts=0
  const play=()=>{starts++}
  for(const s of [series,shows.find(s=>s.slug==='amigos'),shows.find(s=>s.slug==='costa')]){
    episodePreroll(s,s.episodes[0],content,signal,play)
  }
  assert.equal(starts,3)
  assert.equal(sponsorArt({name:'bad',image:'https://tracker.example/demo.png'}),null)
  assert.equal(sponsorArt({name:'bad',image:'sponsors/../demo.jpg'}),null)
  video.tag='javascript:invalid'
  window.google={ima:{}}
  episodePreroll(series,series.episodes[0],content,signal,play)
  assert.equal(starts,4)
  document.createElement=()=>({setAttribute(){},isConnected:true,remove(){}})
  video.provider='direct'
  inventory.allowed=async()=>false
  episodePreroll(series,series.episodes[1],content,signal,play)
  await tick()
  assert.equal(starts,5)
  assert.equal(content.controls,true)
})
test('close while waiting for consent cannot restart a previous episode',async()=>{
  let grant,starts=0
  inventory.allowed=()=>new Promise(r=>grant=r)
  const ctrl=new AbortController()
  episodePreroll(series,series.episodes[2],content,ctrl.signal,()=>starts++)
  ctrl.abort()
  grant(true)
  await tick()
  assert.equal(starts,0)
  assert.equal(content.controls,true)
})
test('IMA no-fill and duplicate errors restore content exactly once',async()=>{
  let starts=0,destroyed=0,url
  inventory.allowed=async()=>true
  Object.assign(video,{provider:'ima',tag:'https://pubads.g.doubleclick.net/gampad/ads?tfat=0'})
  window.google.ima={
    AdDisplayContainer:class {initialize(){}destroy(){destroyed++}},
    AdsLoader:class {
      addEventListener(type,fn){this[type]=fn}
      requestAds(request){url=new URL(request.adTagUrl);this.error();this.error()}
      destroy(){destroyed++}
    },
    AdErrorEvent:{Type:{AD_ERROR:'error'}},
    AdsManagerLoadedEvent:{Type:{ADS_MANAGER_LOADED:'ready'}},
    AdsRequest:class {setAdWillAutoPlay(){}setAdWillPlayMuted(){}}
  }
  const play=()=>starts++
  episodePreroll(series,series.episodes[3],content,signal,play)
  await tick()
  assert.equal(starts,1)
  assert.equal(destroyed,2)
  assert.equal(content.controls,true)
  assert.equal(url.searchParams.get('tfat'),'1')
  assert.equal(url.searchParams.get('npa'),'1')
  episodePreroll(series,series.episodes[3],content,signal,play)
  assert.equal(starts,2)
  assert.equal(destroyed,2)
})
test('verification tag matches the publisher, without auto ads',()=>{
  const html=readFileSync(new URL('../index.html',import.meta.url),'utf8')
  assert.ok(html.includes('name="google-adsense-account" content="'+inventory.publisher+'"'))
  assert.ok(!html.includes('googlesyndication'))
})
