// Run from luma/ with Node and Playwright. A key argument rebuilds one card.
import {createRequire} from 'node:module'
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {shows} from '../shows.js'
import {games,clips} from '../catalog.js'
import {chapter,seriesKey} from '../sharing.js'
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH||'playwright')
process.chdir(fileURLToPath(new URL('../',import.meta.url)))
const site=new URL(process.env.LUMA_URL||'https://nicocamarao.github.io/luma-digi-arcade/luma/')
const brand='Luma Playtime'
const cards=[
  {key:'portada',route:'discover',kind:'Juegos y series',title:'Jugá y mirá en un solo lugar',art:'hero.webp',desc:'Descubrí juegos, series y videos en Luma Playtime.'},
  {key:'series',route:'series',kind:'Series',title:'Todas las series',art:'series/kiri/cover.webp',desc:'Elegí tu próxima serie y mirá todos sus capítulos en Luma Playtime.'},
  {key:'videos',route:'videos',kind:'Videos',title:'Tráilers de juegos',art:'media/ocaso.webp',desc:'Explorá la colección de videos de Luma Playtime.'},
  {key:'video-luma',route:'videos/luma',kind:'Video',title:'La colección de juegos',art:'hero.webp',desc:'Mirá el video completo de Luma Playtime.'}
]
const art=(s,e)=>e?.id?'https://i.ytimg.com/vi/'+e.id+'/hqdefault.jpg':'series/'+s.slug+'/'+(e?String(e.episode).padStart(2,'0'):'cover')+'.webp'
for(const s of shows){
  cards.push({key:seriesKey(s),route:'series/'+s.slug,kind:'Serie',title:s.title,art:art(s,s.channel?s.episodes[s.cover-1]:null),desc:s.summary})
  for(const e of s.episodes)cards.push({
    key:seriesKey(s,e),route:`series/${s.slug}/${e.season}/${e.episode}`,kind:'Serie · Capítulo',code:chapter(e),
    series:s.title,title:e.title,art:art(s,e),desc:`${s.title} · Capítulo ${chapter(e)} · ${e.title}. ${s.summary}`
  })
}
for(const g of games)cards.push({key:'juego-'+g.id,route:'play/'+g.id,kind:'Juego',title:g.title,art:'media/'+g.media+'.webp',desc:`Jugá a ${g.title} en Luma Playtime.`})
for(const c of clips)cards.push({key:'video-'+c.media,route:'videos/'+c.media,kind:'Tráiler',title:c.title,art:'media/'+c.media+'.webp',desc:`Mirá el tráiler de ${c.title} y probá el juego en Luma Playtime.`})

const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
function tags(c){
  const home=c.key==='portada'
  const title=esc(home?'Luma Playtime · Juegos y series':(c.series?c.series+' · Capítulo '+c.code+' · ':c.kind+' · ')+c.title+' | '+brand)
  const desc=esc(c.desc)
  const url=new URL(home?'./':'share/'+c.key+'.html',site).href
  const image=new URL('share/'+c.key+'.jpg',site).href
  const type=c.series?'video.episode':c.kind==='Serie'?'video.tv_show':'website'
  return `<title>${title}</title>
<meta name="description" content="${desc}">
<link rel="canonical" href="${url}">
<meta property="og:site_name" content="Luma Playtime">
<meta property="og:locale" content="es_UY">
<meta property="og:type" content="${type}">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:image" content="${image}">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${title}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${title}">
<meta name="twitter:description" content="${desc}">
<meta name="twitter:image" content="${image}">
<meta name="twitter:image:alt" content="${title}">`
}
function save(c){
  if(c.key==='portada'){
    const file=readFileSync('index.html','utf8')
    const next=file.replace(/<!-- social:start -->[\s\S]*?<!-- social:end -->/,'<!-- social:start -->\n'+tags(c)+'\n<!-- social:end -->')
    if(!next.includes(tags(c)))throw Error('Faltan los marcadores sociales en index.html')
    writeFileSync('index.html',next)
    return
  }
  const dest='../#'+c.route
  writeFileSync('share/'+c.key+'.html',`<!doctype html>
<html lang="es"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
${tags(c)}
<link rel="icon" href="../media/icon.png">
<style>body{margin:0;background:#0a0f1e;color:white;font:18px system-ui;text-align:center}img{display:block;max-width:100%;margin:0 auto 1rem}a{color:#78e3fd}</style>
</head><body>
<a href="${dest}"><img src="${c.key}.jpg" alt="${esc(c.desc)}">Abrir en Luma Playtime</a>
<script>location.replace(${JSON.stringify(dest)})</script>
</body></html>\n`)
}
if(new Set(cards.map(c=>c.key)).size!==cards.length)throw Error('Clave social duplicada')
mkdirSync('share',{recursive:true})
const requested=process.argv.slice(2)
const jobs=cards.filter(c=>!requested.length||requested.includes(c.key)||requested.includes('--missing')&&!existsSync('share/'+c.key+'.jpg'))
const browser=await chromium.launch({headless:true})
let count=0
try{
  await Promise.all(Array.from({length:4},async()=>{
    const p=await browser.newPage({viewport:{width:1200,height:630},deviceScaleFactor:1})
    await p.goto(new URL('./social-card.html',import.meta.url).href)
    for(let c;(c=jobs.shift());){
      if(!/^[a-z0-9-]+$/.test(c.key)||!/^[a-z0-9/-]+$/.test(c.route))throw Error('Ruta inválida '+c.key)
      try{await p.evaluate(data=>window.render(data),c)}
      catch(error){
        if(!c.art.startsWith('https:'))throw Error(c.key+': '+error)
        await p.evaluate(data=>window.render(data),{...c,art:c.art.replace('hqdefault','mqdefault')})
      }
      await p.screenshot({path:'share/'+c.key+'.jpg',quality:86,type:'jpeg'})
      save(c)
      if(++count%50===0)console.log(count)
    }
  }))
  console.log(count+' tarjetas actualizadas, '+cards.length+' en catálogo')
}finally{await browser.close()}
