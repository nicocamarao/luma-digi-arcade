(() => {
  'use strict';

  // Six values for stone, six for vegetation, crystal shadow, crystal light and bloom.
  const worlds = [
    '122642 1b3855 285172 3a7090 619aa9 a1cbbc 0d4745 127151 2b9e49 70c937 b4e743 fff993 106aae 3df5ff ff5a65',
    '3b1839 552440 814054 aa5458 d98058 f6b772 65342a 9f4022 d26522 ed9b25 ffcb38 fff7a5 c3472d ffda43 e13251',
    '312248 473061 654881 89649e c18bae e5b5ce 712067 a42370 d83f83 f66b9c ffacc7 fff4ea 9d2be9 ff97ff fff7ba',
    '0a1235 112052 143473 1b508d 2d79a4 5da9c0 0c3957 07546a 0d858a 12b8a3 48eea8 b7ffd6 2350cf 68eaff ff87c6',
    '1b1129 31203b 4b3044 654252 96555d d28564 591e3c 942039 d6341a ff5e18 ffa125 fff48c cf1c18 ffa028 ffe062',
    '112345 1d3b71 275584 327ead 60b8cc b3e6f1 246095 489ec5 76ceec a3efff d8faff ffffff 007fc9 71fbff 6498f7',
    '0b2332 0f3944 19535c 206e68 3c9a82 74c9a7 0e554d 08705a 089765 27ce80 7ff993 dcffac 069084 68ffce fc799b',
    '231340 381a60 552e82 7137a6 9559ca bf95e8 412571 642e9f 893cc2 c769e6 f48bf8 ffdfef b827b0 ff8ef8 fff191',
    '101831 202849 333f61 465982 708ab0 b4cadb 2c4267 446695 5f8cbd 96bbd9 c6edf9 ffffff 365bcb d3fdff ffe454',
    '1b0e3a 30135c 4a2175 67328c 9252bd cc86cc 154c8a 008fa3 0ad6ab 95ee64 f6ff76 ffffff f444ab fff368 ff7eb9'
  ].map(row => row.split(' ').map(color => '#' + color));
  const spectrum = ['#ff6471','#ffad38','#ffe65b','#7be765','#32e4d1','#609fff','#a775ff','#ff80de'];
  const gold = ['#5d2e26','#ac5125','#ee9526','#ffda4b','#fff9ac'];
  const cache = new Map(), halos = new Map(), flags = [];

  function halo(color) {
    if (halos.has(color)) return halos.get(color);
    const sprite=document.createElement('canvas');
    sprite.width=sprite.height=80;
    const g=sprite.getContext('2d');
    const gradient=g.createRadialGradient(40,40,0,40,40,40);
    gradient.addColorStop(0,color);gradient.addColorStop(1,color+'00');
    g.fillStyle=gradient;g.fillRect(0,0,80,80);
    halos.set(color,sprite);
    return sprite;
  }

  // Hard edges at sprite scale. Coordinates in the tile are relative to the
  // left end of its walkable surface, including negative y for decorations.
  function raster(w,h,ox=0,oy=0) {
    const img = document.createElement('canvas');
    img.width = w; img.height = h;
    const g = img.getContext('2d');
    g.translate(ox,oy);
    const rect = (c,x,y,w=1,h=1) => {
      g.fillStyle=c; g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));
    };
    function line(c,x,y,endX,endY) {
      const n=Math.max(Math.abs(endY-y),Math.abs(endX-x));
      for(let i=0;i<=n;i++) rect(c,x+(endX-x)*i/(n||1),y+(endY-y)*i/(n||1));
    }
    function poly(c,...p) {
      let lo=Infinity,hi=-Infinity;
      for(let i=1;i<p.length;i+=2) { lo=Math.min(lo,p[i]); hi=Math.max(hi,p[i]); }
      for(let y=Math.floor(lo);y<hi;y++){
        const span=[];
        for(let i=0,j=p.length-2;i<p.length;j=i,i+=2) {
          const a=p[i+1], b=p[j+1], v=y+0.5;
          if((a>v)!==(b>v)) span.push(p[i]+(p[j]-p[i])*(v-a)/(b-a));
        }
        span.sort((a,b)=>a-b);
        for(let j=0;j<span.length-1;j+=2) rect(c,Math.round(span[j]),y,Math.round(span[j+1])-Math.round(span[j]));
      }
    }
    return {img,rect,poly,line};
  }

  function tile(w,kind,stage,seed) {
    const base=kind==='base', top=kind==='summit';
    const padx=12,pady=base ? 72 : top ? 69 : 22;
    const {img,rect,poly,line}=raster(w+padx*2,pady+(base?125:94),padx,pady);
    const colors=worlds[stage-1]||worlds[0], rock=colors.slice(0,6), grass=colors.slice(6,12);
    const [dark,shade,mid,stone,light,glint]=rock;
    const [root,moss,leaf,green,lime,sun]=grass;
    const [gem,ice,bloom]=colors.slice(12);
    const glow=[];
    let state=(Math.imul(seed+37,1664525)+w*79+stage*3059)>>>0;
    const rnd=n=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return Math.floor(state*n/4294967296)};
    const center=Math.floor(w*(.4+rnd(20)*.01));
    const height=base?83+rnd(11):top?62:42+rnd(14);
    const end=(x)=>height-Math.floor((height-13)*Math.abs(x-center)/(x<center?center:w-center));

    // Faceted outcrops, offset fault lines and a dark back layer.
    function block(x,y,b,h,k,back=false) {
      const r=x+b, l=x+Math.floor(b*.31), m=x+Math.floor(b*.68), z=y+h;
      const tip=l+rnd(Math.max(1,m-l)), cut=z-Math.floor(h*.24), a=2+rnd(3);
      const face=rock[k], lit=rock[k+1], sh=rock[k-1];
      poly(dark,x,y,r,y,r,z-6,r-3,z-5,r-4,z-1,tip,z+1,x+2,z-2,x,z-6);
      poly(face,x+1,y,r-1,y,r-1,z-7,tip+1,z-1,tip-1,z-1,x+1,z-6);
      poly(sh,m,y+a,r-1,y,r-1,z-7,tip+1,z-1,l,z-5,m,cut);
      poly(lit,x+1,y,x+a,y,l,y+h*.34,x+2,cut,x+1,z-5);
      poly(mid,x+1,z-6,l,cut-2,tip,z-1,tip-1,z-1);
      if(back) return;
      poly(sh,x+1,y,r-1,y,r-1,y+6,m,y+8,l,y+4,x+1,y+5);
      if(h>15) {
        const q=y+Math.floor(h*(.35+rnd(23)/100));
        line(dark,r-1,q,m,q+2);line(dark,m,q+2,m-2,q+5);
        if(k>2)line(light,m+1,q+3,r-2,q+2);
        if(b>10) {
          line(sh,m,q+2,l,q);rect(sh,l-1,q-2,1,3);
          rect(lit,x+2,q-3,1,3);rect(lit,x+3,q-5,2,1);
        }
        if(h>35) {
          poly(sh,x+1,z-8,l+2,z-19,m,z-20,tip-1,z-8);
          line(dark,x+1,z-18,l,z-19);line(sh,l,z-19,l+1,z-22);
          rect(lit,x+2,z-17,2,2);rect(lit,l,z-28,2,1);
        }
      }
      rect(mid,r-2,z-8,1,2);
    }
    for(let x=2;x<w-6;) {
      const b=Math.min(12+rnd(11),w-x);
      block(x,4,b,Math.max(10,end(x+b*.5)+rnd(7)-3),2,true);
      x+=b-2;
    }
    function crystal(x,y,h,b,tilt,reverse=false) {
      const dir=reverse ? 1 : -1;
      const tip=x+tilt, z=y+dir*h, shoulder=x+tilt*.72, q=y+dir*h*.65;
      const edge=gem,shine=stage===10?spectrum[(8+Math.round(tilt*.55))%8]:ice;
      poly(dark,x-b-1,y,shoulder-b-1,q,tip,z+dir*2,shoulder+b+1,q,x+b+1,y);
      poly(edge,x-b,y,shoulder-b,q,tip,z,shoulder+b,q,x+b,y);
      poly(shine,x-b,y,shoulder-b,q,tip,z,x,y);
      poly(shine,tip,z,shoulder+b,q,shoulder+1,q+dir*2);
      line('#fffefa',tip,z-dir,shoulder-b,q);
      line(shine,x+b-1,y,shoulder+b-1,q);
      rect('#fff',shoulder-1,q);
      glow.push({x:tip*2,y:z*2,c:shine,r:h*1.7});
    }
    for(let x=5;x<w-6;) {
      const b=Math.min(9+rnd(11),w-x-2);
      const depth=Math.max(10,end(x+b*.5)-rnd(6)-3);
      block(x,4,b,depth,2+rnd(2));
      x+=b-1;
    }
    if(stage===5) {
      // Veins of lava in the cracks of basalt.
      for(let x=12;x<w-6;x+=16+rnd(16)) {
        const a=Math.floor(end(x)*.65);
        line(bloom,x,9,x+1,a-4); line(ice,x+1,a-4,x-2,a);rect(gem,x-2,a,1,4);
      }
    }
    if(top||stage===6||stage===8||stage===9||stage===10||rnd(3)===0) {
      const x=center+rnd(15)-7, y=end(x)-7, n=top?3:1;
      for(let i=-n;i<=n;i++) crystal(x+i*5,y-Math.abs(i)*3,18+rnd(6)-Math.abs(i)*3,i===0?4:2,i*2,true);
    }
    // Broken masonry along the rim.
    for(let x=0;x<w-2;){
      let b=Math.min(11+rnd(12),w-x);
      if(w-x-b<5)b=w-x;
      const y=12+rnd(9);
      block(x,1,b,y,3);
      poly(light,x+1,4,x+b-3,4,x+3,y-5,x+1,y-3);
      rect(mid,x+b-4,7,2,2);rect(stone,x+5,7,1,2);
      x+=b;
    }
    for (let i=0;i<(base?9:4);i++){
      const x=3+rnd(w-8),y=end(x)+10+rnd(13),b=2+rnd(4);
      poly(dark,x,y,x+b-1,y-1,x+b,y+2,x+1,y+b+1);rect(mid,x,y,b-1,2);rect(light,x+1,y);
    }

    function sprig(x,y,s,tone) {
      rect(grass[tone],x-(s<0?3:0),y,4,2);rect(grass[tone],x+s*3,y-1,2,2);
      line(grass[tone+1],x,y,x+s*3,y-1);
    }
    function vine(x,y,len,tone) {
      const k=rnd(7);
      for(let d=0;d<len;d++) {
        const j=x+Math.round(Math.sin((d+k)*.33)*1.2);
        rect(root,j,y+d,2);rect(tone,j,y+d);
        if(d%4===1) sprig(j,y+d,d%8<4?1:-1,d>len-7?1:1+rnd(2));
      }
    }
    if(stage!==6 && stage!==5){
      for(let x=3;x<w-1;x+=16+rnd(22)) {
        const len=11+rnd(18)+rnd(9);
        vine(x,3,len,moss);vine(x+4,3,Math.floor(len*.55),leaf);
      }
    } else {
      for(let x=4;x<w-3;x+=7+rnd(8)) crystal(x,6,9+rnd(16),1+rnd(2),rnd(3)-1,true);
    }
    rect(root,0,0,w,6);
    for(let x=1;x<w-1;) {
      const b=Math.min(4+rnd(7),w-x), h=3+rnd(5);
      rect(root,x,3,b,h);rect(moss,x,3,b-1,h-1);rect(leaf,x,2,b-1,h-3);
      rect(green,x+1,2,2,h-2);rect(leaf,x,1,b-1,3);
      if(rnd(3)===0)rect(moss,x+2,h+2,1,2);
      x+=b;
    }
    rect(green,0,0,w,4);
    for(let x=0;x<w-1;x+=2+rnd(5)) {
      rect(lime,x,2,2,1+rnd(2));rect(leaf,x+1,4,1+rnd(3),1);
    }
    if(top) {
      rect(gold[0],-1,3,w+2,8);rect(gold[2],-1,3,w+2,6);
      rect(gold[4],0,3,w,1);rect(gold[1],0,5,w,3);rect(gold[3],0,8,w,1);
      for(let i=0;i<5;i++){
        const x=Math.round(4+(w-8)*i/4);
        for(let h=-4;h<=4;h++) rect(gold[4-Math.abs(h)],x-4+Math.abs(h),6+h,9-2*Math.abs(h));
        rect(dark,x-1,5,3,3);rect(ice,x-1,5,2,2);
      }
    }

    // Low foliage clusters stay behind the walking line.
    function shrub(x,y,r) {
      for(let i=0;i<r;i++) {
        const a=x+rnd(r*2)-r, b=y-rnd(r*.6), c=2+rnd(4);
        rect(root,a-c,b-c+1,c*2,c+1);rect(moss,a-c,b-c+1,c*2-1,c);
        rect(leaf,a-c+1,b-c,c+1,3);rect(green,a-c+1,b-c,c,1);
        rect(lime,a-c+2,b-c-1);
      }
    }
    function lantern(x) {
      // Kasuga-style lantern with a miniature tiled roof.
      shrub(x,0,13);
      rect(dark,x-5,-20,11,20);rect(mid,x-4,-19,9,18);rect(light,x-4,-19,4,18);
      rect(glint,x-4,-18,1,15);rect(shade,x-5,-17,11,4);
      for(let i=0;i<4;i++) {
        rect(dark,x-6-i,-5+i,13+i*2,2);rect(stone,x-5-i,-5+i,9+i,1);
        rect(light,x-5-i,-5+i,4,1);
      }
      rect(dark,x-10,-21,21,5);rect(stone,x-9,-20,19,2);rect(light,x-9,-20,12,1);
      rect(dark,x-8,-34,17,13);rect(mid,x-7,-34,15,13);rect(light,x-7,-34,2,13);
      rect(gold[1],x-5,-33,11,11);rect(gold[2],x-5,-31,7,9);rect(gold[3],x-4,-31,5,9);
      rect(gold[4],x-3,-30,4,7);rect(dark,x+1,-34,2,13);
      rect(gold[0],x-5,-29,11,1);rect(gold[0],x-5,-26,11,1);
      poly(dark,x-15,-35,x-6,-38,x,-46,x+6,-38,x+15,-35,x+14,-31,x-14,-31);
      poly(mid,x-15,-35,x-6,-38,x,-45,x+6,-38,x+14,-35,x+12,-33,x-12,-33);
      poly(light,x-14,-35,x-6,-38,x,-44,x-2,-36,x-9,-34);
      rect(shade,x-2,-48,5,5);rect(glint,x-1,-49,3,3);rect(light,x-3,-45,7,2);
      rect(root,x-15,-36,6,3);rect(leaf,x-15,-37,5,3);rect(lime,x-14,-37,5);
      rect(moss,x-11,-35,3,6);rect(leaf,x-10,-36,5,1);rect(leaf,x+9,-36,5,2);
      shrub(x-10,0,6);shrub(x+9,0,4);
      glow.push({x:x*2-2,y:-54,c:'#ffbf47',r:42});
    }
    if(base)lantern(19);
    if(top) {
      crystal(9,-1,11,4,-6);crystal(15,0,19,4,0);crystal(18,-1,10,3,5);
      crystal(w-7,0,11,3,4);crystal(w-12,0,9,3,-3);
      const p=w-20;
      rect(dark,p-2,-59,5,59);rect(gold[1],p-1,-59,3,59);rect(gold[3],p-1,-59,1,59);
      for(let i=0;i<3;i++) {
        rect(gold[0],p-4-i,-8+i*3,9+i*2,4);rect(gold[2],p-3-i,-8+i*3,7+i*2,2);
        rect(gold[4],p-3-i,-8+i*3,3,2);
      }
      rect(gold[3],p-3,-58,7,2);rect(gold[3],p-3,-35,7,2);
      poly(gold[0],p,-66,p+4,-61,p,-56,p-4,-61);
      poly(gold[3],p,-65,p+3,-61,p,-57,p-3,-61);rect(gold[4],p-1,-63,2,3);
      glow.push({x:p*2,y:-122,c:gold[3],r:20});
    } else {
      if(!base && rnd(4)===0) shrub(7,0,5);
      if(rnd(3)===0||base) shrub(w-9,0,base?8:4);
    }
    for (let x=0;x<w;x+=1+rnd(3)) {
      const h=1+rnd(3)+(x<16||x>w-16?rnd(5):0), s=rnd(5)-2;
      line(moss,x,1,x+s,-h+1);line(green,x+1,1,x+s,-h);
      rect(lime,x+s,-h);
    }
    for(let j=0;j<(base?5:2);j++) {
      const x=j===0 ? 6+rnd(11) : j===1 ? w-6-rnd(11):10+rnd(w-20);
      for(let i=0;i<3;i++) {
        const a=x+i*3-4, b=-2-rnd(6);
        rect(moss,a,b,1,-b);rect(leaf,a+1,b+2,2,1);
        const c=i===1 ? '#fffef1' : bloom;
        rect(c,a-1,b,3,1);rect(c,a,b-1,1,3);rect('#ffce21',a,b);
      }
    }
    rect(lime,0,0,w,2);
    for(let x=0;x<w;) {
      const n=Math.min(2+rnd(11),w-x);
      rect(sun,x,0,n,1);x+=n+rnd(3);
    }
    if(stage===10)for(let x=0;x<w;x++)rect(spectrum[Math.floor(x*8/w)],x,1,1,2);
    return {img,padx,pady,glow};
  }

  function flag(frame) {
    const {img,rect}=raster(34,28);
    for(let x=0;x<34;x++) {
      const wave=Math.round(Math.sin(x*.22-frame*Math.PI/8)*(x/12+.7))+4;
      const inset=x>23?x-23:0;
      const fold=Math.sin(x*.22-frame*Math.PI/8+1);
      for(let y=inset;y<=20-inset;y++) {
        const d=Math.min(y-inset,20-inset-y), r=Math.abs(x-12)+Math.abs(y-10);
        let c=fold<-.4?'#c01d39':fold<.3?'#eb2435':'#ff4837';
        if(d===0||x===0)c='#932941';
        else if(d<3||x===1||r===7||r===6||r<4)c=fold<-.5?gold[2]:gold[3];
        if(r===5)c=gold[4];
        rect(c,x,y+wave);
      }
    }
    return img;
  }

  window.drawIsland = function(ctx,x,y,width,kind,stage,seed,t) {
    const w=Math.max(30,Math.round(width*.5)), key=[w,kind,stage,seed].join('/');
    let item=cache.get(key);
    if(!item) {
      item=tile(w,kind,stage,seed);
      if(cache.size>=50)cache.delete(cache.keys().next().value);
      cache.set(key,item);
    }
    const {img,padx,pady,glow}=item;
    ctx.save();
    ctx.translate(Math.round(x),Math.round(y));ctx.scale(width/(w*2),1);
    ctx.imageSmoothingEnabled=false;
    ctx.drawImage(img,-padx*2,-pady*2,img.width*2,img.height*2);
    if(kind==='summit') {
      const f=Math.floor(t*12)%16;
      ctx.drawImage(flags[f]||(flags[f]=flag(f)),w*2-36,-120,68,56);
    }
    ctx.globalCompositeOperation='lighter';
    const alpha=ctx.globalAlpha;
    for(const g of glow) {
      const r=g.r*(1+.13*Math.sin(t*3+g.x));
      ctx.globalAlpha=alpha*.32;ctx.drawImage(halo(g.c),g.x-r,g.y-r,r*2,r*2);
      const k=Math.sin(t*2.3+g.x*.53);
      if(k>.76) {
        ctx.globalAlpha=alpha*(k-.76)*4;
        ctx.fillStyle='#fffeeb';
        ctx.fillRect(g.x-4,g.y,10,2);ctx.fillRect(g.x,g.y-6,2,14);
      }
    }
    ctx.restore();
  };
})();
