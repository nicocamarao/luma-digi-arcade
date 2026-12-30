// The same keys drive static Open Graph pages and links in the player.
export const chapter=e=>e.season+'x'+String(e.episode).padStart(2,'0')
export const seriesKey=(s,e)=>'serie-'+s.slug+(e?'-'+chapter(e):'')
export const shareURL=key=>new URL(key?'share/'+key+'.html':'./',import.meta.url).href
export const shareButton=key=>`<button class="share-link" data-share="${key}" aria-label="Compartir" title="Compartir"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3m-5 5 5-5 5 5M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg><span>Compartir</span></button>`

export async function share(button){
  const url=shareURL(button.dataset.share)
  const title=document.title
  if(navigator.share){
    try{await navigator.share({title,url});return}
    catch(error){if(error.name==='AbortError')return}
  }
  try{
    await navigator.clipboard.writeText(url)
    button.classList.add('copied')
    button.querySelector('span').textContent='¡Copiado!'
    button.setAttribute('aria-label','Enlace copiado')
    setTimeout(()=>{
      button.classList.remove('copied')
      button.querySelector('span').textContent='Compartir'
      button.setAttribute('aria-label','Compartir')
    },1900)
  }catch{window.prompt('Copiá el enlace',url)}
}

// Keep the real page in the address bar for copy/paste and mobile browser sharing.
// Hash routes still work, including old bookmarks and history navigation.
export function showAddress(key,hash=location.hash){
  history.replaceState(history.state,'',shareURL(key)+hash)
}

