// No ad requests until the publisher explicitly configures an approved campaign.
// Eligible slugs, the ad provider and consent must never come from URL parameters.
export const inventory = {
  provider:'off', // off | google-h5
  eligible:[],
  publisher:'', // approved AdSense for H5 Games ca-pub-...
  allowed:async game=>false // Replace with the site's consent and audience decision.
}

let lastAttempt=0
export async function placementFor(game){
  if(inventory.provider==='off'||!inventory.eligible.includes(game.id)||document.hidden||
     game.category==='AR & Apps'||game.id==='canta'||game.brandDemo||game.engine||game.legacyOf)return null
  let last=lastAttempt
  try{last=Math.max(last,Number(sessionStorage.getItem('luma.ad.last'))||0)}catch{}
  if(Date.now()-last<180000)return null
  let placement=null
  if(inventory.provider==='google-h5'&&/^ca-pub-\d{16}$/.test(inventory.publisher)){
    placement={type:'h5',publisher:inventory.publisher}
  }
  if(!placement)return null
  try{
    if(!await Promise.race([inventory.allowed(game),new Promise(r=>setTimeout(()=>r(false),1200))]))return null
  }catch{return null}
  if(document.hidden)return null
  lastAttempt=Date.now()
  try{sessionStorage.setItem('luma.ad.last',String(lastAttempt))}catch{}
  return placement
}

// H5 must run inside the game document. Its template is inert until adBreakDone.
// Limit the allowlist to games verified with this loader and approved by Google.
export function h5Document(frame,game,source,base,spot){
  frame.lumaLaunch={source,base,publisher:spot.publisher,game:game.id}
  const loader=new URL('./h5.js',import.meta.url)
  return '<!doctype html><html data-waiting><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;background:#080d19;color:white"><p style="font:16px system-ui;text-align:center;margin-top:15vh">Loading game…</p><script src="'+loader.href+'"></script></body></html>'
}
