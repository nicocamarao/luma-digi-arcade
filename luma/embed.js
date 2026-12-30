// Embed the original Pages titles with Luma navigation and a local nickname.
// Only game-specific CSS and the social module imports change in this document.
export function arcadeDocument(source,base){
 const social=new URL('./arcade-social.js?v=arc3',import.meta.url).href
 const imports={}
 for(const path of ['../../bloques/hola-platform/shared/social.js','../../bloques/games/firebase-shared.js']){
   imports[new URL(path,import.meta.url).href]=social
 }
 const styles='<style>#site-sidebar,#site-top,.site-bg,header.top{display:none!important}.site-shell{display:block!important;max-width:none!important;min-height:0!important;margin:0!important;padding:8px!important}.site-main{margin:0!important;padding:0!important;min-width:0!important}.game-page{max-width:1050px;margin:0 auto}.game-hero h1{font-size:clamp(22px,3vw,36px)}body{padding-top:0!important}button{touch-action:manipulation}@media(max-width:540px){.piano{grid-template-columns:repeat(4,minmax(0,1fr))!important}.game-hero{flex-wrap:wrap!important}}</style>'
 return source.replace(/<script[^>]*src=["'][^"']*shared\/site\.js[^"']*["'][^>]*>\s*<\/script>/gi,'')
  .replaceAll('if (imagen && imagen.complete) {','if (imagen && imagen.complete && imagen.naturalWidth > 0) {')
  .replace(/<head[^>]*>/i,h=>h+'<base href="'+base+'"><script type="importmap">'+JSON.stringify({imports})+'</script>')
  .replace(/<\/head>/i,styles+'</head>')
}

// The two public, playable modes of the old hub keep their own canvas code.
// Keep the rest of the hub out of the game frame, including its login panel.
export function focusMode(doc){
 const style=doc.createElement('style')
 style.textContent='.app{display:block!important;width:100%;max-width:none;padding:0!important}.sidebar,.stage-head{display:none!important}.stage{width:100%;padding:8px!important;min-height:0!important}canvas{width:100%;height:auto;touch-action:manipulation}.hud-line{flex-wrap:wrap}'
 doc.head.append(style)
}
