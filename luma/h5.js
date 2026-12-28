// Optional H5 loader. The unconfigured site never loads this file or AdSense.
;(()=>{
  const job=window.frameElement?.lumaLaunch
  if(!job)return
  const {publisher,game,source,base}=job
  delete window.frameElement.lumaLaunch
  let started=false,queued=false
  const tag=document.createElement('script')
  const timer=setTimeout(()=>{if(!queued){tag.remove();start()}},4000)
  async function start(){
    if(started)return
    started=true
    clearTimeout(timer)
    const doc=new DOMParser().parseFromString(source,'text/html')
    const root=document.createElement('base')
    root.href=base
    document.head.prepend(root)
    const init=[]
    for(const node of doc.querySelectorAll('script')){
      const placeholder=doc.createComment('game')
      node.replaceWith(placeholder)
      init.push([placeholder,node])
    }
    for(const attr of doc.documentElement.attributes)document.documentElement.setAttribute(attr.name,attr.value)
    document.head.append(...doc.head.childNodes)
    document.body.removeAttribute('style')
    for(const attr of doc.body.attributes)document.body.setAttribute(attr.name,attr.value)
    document.body.replaceChildren(...doc.body.childNodes)
    for(const [marker,node] of init){
      if(!marker.isConnected)continue
      const copy=document.createElement('script')
      for(const a of node.attributes)copy.setAttribute(a.name,a.value)
      if(node.hasAttribute('src')&&!node.hasAttribute('async'))copy.async=false
      copy.textContent=node.textContent
      const ready=copy.src||copy.type==='module'?new Promise(r=>{copy.onload=copy.onerror=r}):null
      marker.replaceWith(copy)
      if(ready&&!copy.async)await ready
    }
    document.documentElement.removeAttribute('data-waiting')
    document.dispatchEvent(new Event('DOMContentLoaded',{bubbles:true}))
    window.dispatchEvent(new Event('load'))
  }
  tag.crossOrigin='anonymous';tag.async=true
  tag.dataset.adClient=publisher
  tag.src='https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client='+publisher
  tag.onerror=start
  tag.onload=()=>{
    if(started)return
    try{
      const queue=window.adsbygoogle=window.adsbygoogle||[]
      const adBreak=opts=>queue.push(opts)
      if(Array.isArray(queue)&&queue.push===Array.prototype.push){start();return}
      queued=true;clearTimeout(timer)
      adBreak({type:'preroll',name:'luma-'+game,adBreakDone:start})
    }catch{start()}
  }
  document.head.append(tag)
})()
