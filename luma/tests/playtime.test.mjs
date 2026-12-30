import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {chapter,seriesKey} from '../sharing.js'
import {closingCue,introURL} from '../branding.js'
import {shows} from '../shows.js'
import {games,clips} from '../catalog.js'

const read=file=>readFileSync(new URL('../'+file,import.meta.url))
const original=read('index.html').toString()
const site=original.match(/rel="canonical" href="([^"]+)"/)[1]
const keys=new Set()
function card(key,route,words){
  assert(!keys.has(key),key)
  keys.add(key)
  const page=key==='portada'?original:read('share/'+key+'.html').toString()
  const img=new URL('share/'+key+'.jpg',site).href
  const title=page.match(/property="og:title" content="([^"]+)"/)[1]
  for(const word of words)assert(title.includes(word.replaceAll('&','&amp;').replaceAll('"','&quot;')),key+' • '+word)
  for(const marker of ['property="og:image" content="'+img+'"','name="twitter:image" content="'+img+'"','summary_large_image','Luma Playtime'])assert(page.includes(marker),key+' • '+marker)
  if(route)assert(page.includes('location.replace("../#'+route+'")'),key)
  const jpeg=read('share/'+key+'.jpg')
  assert.equal(jpeg.readUInt16BE(),0xffd8)
  assert(jpeg.length>10000&&jpeg.length<1000000,key)
}
test('portada, catálogos, juegos, tráilers y reel enlazan a su propia tarjeta',()=>{
  card('portada',null,['Luma Playtime'])
  card('series','series',['Series'])
  card('videos','videos',['Videos'])
  card('video-luma','videos/luma',['Video'])
  for(const g of games)card('juego-'+g.id,'play/'+g.id,[g.title])
  for(const c of clips)card('video-'+c.media,'videos/'+c.media,[c.title])
})
test('todas las series y capítulos tienen título, código y destino propios',()=>{
  for(const s of shows){
    card(seriesKey(s),'series/'+s.slug,[s.title])
    for(const e of s.episodes){
      card(seriesKey(s,e),['series',s.slug,e.season,e.episode].join('/'),[s.title,'Capítulo '+chapter(e),e.title])
      const t=closingCue(s.slug,e,e.seconds)
      assert(t>0&&t<=e.seconds)
    }
  }
})
test('la marca respeta las placas de cierre y los cortos con diálogo hasta el corte',()=>{
  assert.equal(closingCue('kiri-navidad',{episode:1},76.5),73.5)
  assert.equal(closingCue('ventanas',{episode:2},58.9),55.06)
  assert.equal(closingCue('dragon-ball-z-uruguay',{episode:1},30),30)
  assert.equal(new URL(introURL).pathname,'/luma-series/media/intro-playtime.mp4')
})
