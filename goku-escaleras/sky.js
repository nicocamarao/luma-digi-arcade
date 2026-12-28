// A hand-composed landscape built once per world, at a virtual height of 360 pixels.
// Independent layers keep the distant horizon stable while the near cliffs scroll.
(() => {
'use strict';
const W = 1104, H = 360, {floor, round, sin, cos, abs, min, max, sqrt, PI} = Math;
const wrap = (x,w=W) => (x % w + w) % w;
const mix = (a,b,t) => (round((a>>16)*(1-t)+(b>>16)*t)<<16)
    |(round(((a>>8)&255)*(1-t)+((b>>8)&255)*t)<<8)
    |round((a&255)*(1-t)+(b&255)*t);
const hex = n => '#' + n.toString(16).padStart(6,'0');
// Zenith, open sky, haze, light, cloud shadow, darkest stone, bright stone,
// deepest vegetation, sunlit leaves, lake, waterfall.
const palettes = [
 '1365cb 46c4fa fff7c4 ffffe5 92ccf2 12325b 60c4c3 063654 a9ef51 0694b9 f3ffff',
 '713594 f38a66 ffe783 fff9c1 cd6c7d 402052 ec8463 472351 ffb63e b14c71 fff9b1',
 '6058ce f9a4c5 ffe4c8 fffbe4 ab89d8 332355 b47ba8 52204e ffa3b7 496caa fcf5ff',
 '090d42 2446a9 80dffd e3fcff 3043a3 0c113d 377db6 0a143d 3a9cbc 0e2f83 9efbf8',
 '35182f bb3831 ffaa43 fff097 72203a 260f2a a74a38 2c1534 eb5125 a52531 ffd03e',
 '2170a8 9de9ff fffcdc ffffff 6eb6e3 173863 90dcee 1f5180 f4ffff 248cb3 ffffff',
 '031e3f 0a666d 8bf2ce eaffda 1c777b 08183e 298e97 062941 36db9b 085071 b8ffec',
 '201656 9b43cd fb9cae fffbcd 7e49ba 23134c 905dcf 1d144d e373fc 6122a2 ffb4ff',
 '080f27 334977 a6d4ea ffffe9 455481 0e1632 567a9e 0b1d42 b2eaf0 1a3865 dffbff',
 '100634 4433a0 fda6dc fffcdf 7037b5 140e47 7e65fa 27164d 45fbed 391594 90ffff'
].map(s=>s.split(' ').map(x=>parseInt(x,16)));

class Paint {
 constructor() {
   this.p = new Uint32Array(W*H);
 }
 span(x,y,n,c) {
   if (y < 0 || y >= H || n <= 0) return;
   if(x<0 || x>=W) x=wrap(x);
   const base=y*W, i=base+x, v=c+0xff000000;
   if(n<=12 && x+n<=W) {
     for(let j=i;j<i+n;j++) this.p[j]=v;
   } else {
     this.p.fill(v,i,i+min(n,W-x));
     if(x+n>W) this.p.fill(v,base,base+min(W,x+n-W));
   }
 }
 rect(x,y,w,h,c) {
   x=round(x); y=round(y); w=round(w); h=round(h);
   for(let j=max(0,y);j<min(y+h,H);j++) this.span(x,j,w,c);
 }
 oval(x,y,w,h,c) {
   x=round(x); y=round(y); h=max(1,round(h));
   for(let i=-h;i<=h;i++) {
     const k=round(w*sqrt(1-i*i/((h+.35)*(h+.35))));
     this.span(x-k,y+i,k*2+1,c);
   }
 }
 // y-monotone polygons, rasterized to keep the cliff facets hard-edged.
 poly(c,...points) {
   let y0=H,y1=0;
   for(let i=1;i<points.length;i+=2){
     y0=min(y0,points[i]); y1=max(y1,points[i]);
   }
   for(let y=max(0,round(y0));y<min(H,round(y1));y++) {
     let l=Infinity, r=-Infinity;
     for(let i=0,j=points.length-2;i<points.length;j=i,i+=2) {
       const a=points[i+1], b=points[j+1];
       if ((a>y+.5)===(b>y+.5)) continue;
       const x=round(points[i]+(points[j]-points[i])*(y+.5-a)/(b-a));
       l=min(l,x); r=max(r,x);
     }
     if(r>l) this.span(l,y,r-l,c);
   }
 }
 bake() {
   const c=document.createElement('canvas');
   c.width=W; c.height=H;
   const cx=c.getContext('2d'), data=cx.createImageData(W,H), q=data.data;
   for(let i=0,j=0;i<this.p.length;i++,j+=4) {
     const v=this.p[i];
     q[j]=v>>>16&255; q[j+1]=v>>>8&255; q[j+2]=v&255; q[j+3]=v>>>24;
   }
   cx.putImageData(data,0,0);
   this.p=null;
   return c;
 }
}
function build(stage) {
 const [zenith,sky,haze,sun,cloud,deep,rock,shadow,leaf,water,white]=palettes[stage-1];
 const night=[4,7,8,9,10].includes(stage), lava=stage===5;
 const falls=[], horizon=265;
 let seed=192483+stage*71;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const R=(a,b)=>a+rand()*(b-a);
 const I=(a,b)=>floor(R(a,b+1));
 const pick=a=>a[floor(rand()*a.length)];
 const skyAt=y=>y<126 ? mix(zenith,sky,y/126) : mix(sky,haze,min(1,(y-126)/139));
 const bg=new Paint();
 for(let y=0;y<H;y++) bg.span(0,y,W,skyAt(y));
 if(night) {
   // A slowly drifting auroral curtain above the highest three ranges.
   if(stage===7 || stage===9 || stage===10) {
     for(let x=0;x<W;x++){
       const a=x*2*PI/W, base=round(75+sin(4*a)*18+sin(7*a)*10+sin(11*a)*6);
       const colors=stage===7?[0x21ffba,0x52ffff]:stage===9?[0x7afcfa,0xa8a3ff]:[0x15cdeb,0xf855fd];
       const glow=mix(...colors,.5+.5*cos(5*a));
       const k=(.25+.18*sin(9*a)+.08*rand())*(stage===9 ? .55 : 1);
       for(let y=max(0,base-100);y<base+9;y++)
         bg.span(x,y,1,mix(skyAt(y),glow,k*(y>base?1-(y-base)/9:(1-(base-y)/100)**2)));
     }
   }
   for(let i=0;i<600;i++){
     const x=I(0,W-1),y=I(0,193);
     const clr=mix(skyAt(y),sun,R(.25,.85));
     if(i<21) {
       bg.rect(x-1,y,3,1,clr); bg.rect(x,y-2,1,5,clr);
     }
     bg.rect(x,y,1,1,i<21?sun:clr);
   }
 }
 const sunR=stage===9?33:(stage===2 || lava)?29:night?21:16;
 const light=document.createElement('canvas');
 light.width=light.height=216;
 const l=light.getContext('2d');
 const halo=l.createRadialGradient(108,108,0,108,108,108);
 for(const [p,a] of [[0,'ff'],[sunR/108,'b5'],[.3,'50'],[.52,'28'],[1,'00']]) halo.addColorStop(p,hex(sun)+a);
 l.fillStyle=halo; l.fillRect(0,0,216,216);
 l.fillStyle=hex(sun);
 for(let y=-sunR;y<=sunR;y++){
   const a=round(sqrt((sunR+.5)**2-y*y));
   l.fillRect(108-a,108+y,a*2+1,1);
 }
 if(night) {
   l.fillStyle=hex(rock)+'28';
   for(let i=0;i<14;i++){
     const a=R(0,PI*2),r=R(.22,.8)*sunR;
     l.beginPath();l.arc(108+sin(a)*r,108+cos(a)*r,R(.03,.15)*sunR,0,PI*2);l.fill();
   }
 }
 const hazeColor=mix(sky,haze,.76);
 // Thin streaks in open sky separate the different layers of cloud.
 for(let i=0;i<68;i++){
   const x=I(0,W-1), y=I(26,178);
   const c=mix(skyAt(y),sun,R(.08,.32));
   bg.rect(x,y,I(6,62),1,c);
   if(i%3===0) bg.rect(x-8,y+3,I(5,25),1,c);
 }
 const backdrop=bg.bake();
 const banks=new Paint();
 const top=night||lava?mix(cloud,sun,lava?.52:.3):sun;
 const bright=mix(cloud,top,.78), pale=mix(cloud,top,.48), blue=mix(cloud,sky,.15);
 function cumulus(x,y,w,size) {
   const n=max(6,round(w/8)), bulges=[];
   for(let i=0;i<n;i++){
     const t=i/(n-1), a=sin(PI*t)**1.6;
     const rad=((.09+a*.61)*R(.7,1.2))*size+2;
     bulges.push([x+w*(t-.5), y-rad*R(.4,.95), rad*R(.9,1.34)+1, rad]);
   }
   // Main silhouette, breaking up its edges with small lobes.
   for(const [xx,yy,r,h] of bulges) {
     banks.oval(xx,yy,r,h,top);
     banks.oval(xx-r*.5,yy-h*.8,r*.36,h*.38,top);
     banks.oval(xx+r*.7,yy-h*.4,r*.45,h*.43,top);
   }
   for(const [xx,yy,r,h] of bulges) {
     banks.oval(xx+r*.2,yy+h*.3,r*.99,h*.94,bright);
     banks.oval(xx+r*.6,yy-h*.3,r*.47,h*.46,bright);
   }
   for(const [xx,yy,r,h] of bulges) {
     banks.oval(xx+r*.15,yy+h*.65,r,h*.85,pale);
     banks.oval(xx+r*.63,yy+h*.17,r*.48,h*.41,pale);
   }
   for(const [xx,yy,r,h] of bulges) {
     banks.oval(xx,y,r*.98,h*.57,blue);
     banks.oval(xx+r*.66,y-h*.36,r*.53,h*.55,blue);
   }
   // Tiny clouds at the base of each tower catch the sun.
   for(let i=0;i<n;i++) {
     const x1=R(x-w*.63,x+w*.63), h=R(size*.04,size*.16);
     const y1=y+R(-size*.1,size*.32);
     banks.oval(x1,y1,h*2,h,bright);
     banks.oval(x1+h*.45,y1+h*.6,h*2,h,pale);
     banks.rect(x1-h*3,y1+1,h*7,1,bright);
   }
   for(let i=0;i<11;i++) banks.rect(x+R(-w*.8,w*.6),y+R(2,size*.52),R(4,w*.34),I(1,2),pick([blue,pale,bright]));
 }
 const bankY=night?40:lava?28:0;
 for(const [x,y,w,h] of [
   [24,104,153,45],[126,89,64,12],[241,105,86,8],[302,142,137,26],
   [420,121,130,33],[571,111,183,62],[700,151,93,21],[880,117,188,65],
   [1022,142,140,28],[737,78,76,16]
 ]) cumulus(x,y+bankY,w,h);
 for(let i=0;i<12;i++) cumulus(92*i+I(-12,12),I(177,213)+bankY*.5,I(100,143),I(21,43));
 const clouds=banks.bake();

 function bush(p,x,y,r,colors) {
   const [base,shade,lit,light]=colors;
   p.oval(x,y,r*1.1,r*.66,base);
   for(let j=0;j<6;j++) {
     const a=PI*(j/5), sz=R(.29,.57)*r;
     const xx=x+cos(a)*r*.85, yy=y-sin(a)*r*.48;
     p.oval(xx,yy,sz*1.24,sz,shade);
     p.oval(xx-sz*.18,yy-sz*.48,sz*.91,sz*.53,lit);
     if(rand()<.6) p.rect(xx-sz*.68,yy-sz,sz*.8+1,1,light);
   }
 }
 function woods(p,x0,y,w,k,col) {
   let x=x0;
   while(x<x0+w) {
     const r=R(2.1,5.8)*k;
     bush(p,x,y+R(-1,1)*k,r,col);
     x+=r*R(1,1.9);
   }
 }
 function tree(p,x,y,h,col) {
   if(stage===4 || stage===6 || stage===9) {
     h*=stage===4?2.1:1.5;
     p.rect(x-1,y-h*.64,2,h*.74,col[0]);
     for(let i=0;i<3;i++) {
       const y1=y-h*(.59+i*.21), r=h*(.26-i*.042);
       p.poly(col[1],x,y1,x+r,y1+h*.53,x-r,y1+h*.53);
       p.poly(col[2],x,y1,x-h*.046,y1+h*.49,x-r,y1+h*.53);
       if(stage===6) p.poly(col[3],x,y1,x+r*.72,y1+h*.39,x-r*.7,y1+h*.36);
     }
     return;
   }
   if(stage===8) {
     h*=R(1,2.6);
     const r=h*.19;
     p.poly(col[0],x-r,y-h*.66,x,y-h,x+r,y-h*.66,x+r*.54,y+1,x-r*.65,y+1);
     p.poly(col[2],x-r,y-h*.66,x,y-h,x+r*.32,y-h*.62,x-r*.55,y+1);
     p.poly(col[3],x-r,y-h*.66,x,y-h,x+r,y-h*.66);
     return;
   }
   if(stage===7) h*=1.55;
   p.rect(x-h*.04,y-h*.75,max(1,h*.095),h*.77,col[0]);
   bush(p,x,y-h*.8,h*.36,col);
   bush(p,x+h*.31,y-h*.63,h*.23,col);
   bush(p,x-h*.31,y-h*.56,h*.26,col);
 }
 const far=new Paint();
 function ridge(y,amplitude,coarseness,c) {
   let v=0;
   for(let x=0;x<W;x++) {
     const a=x/W*PI*2;
     v=v*.72+R(-coarseness,coarseness);
     const y1=round(y+amplitude*(.47*sin(a*6+y)+.19*cos(a*10)+.2*sin(a*19)+.08*sin(a*38+y)) + v);
     far.rect(x,y1,1,H-y1,c);
   }
 }
 ridge(183,34,1,mix(hazeColor,rock,.27));
 ridge(205,29,1.4,mix(hazeColor,rock,.47));
 ridge(229,22,.8,mix(hazeColor,deep,.24));
 const leafBase=[shadow,mix(shadow,leaf,.31),mix(shadow,leaf,.71),leaf];
 function column(p,cx,y,w,b,dist,fall=0) {
   const hh=b-y, left=cx-w/2, right=cx+w/2;
   const atmos=color=>mix(color,hazeColor,dist);
   const colors=[.02,.18,.34,.55,.74,.93].map(t=>atmos(mix(deep,rock,t)));
   const green=leafBase.map(atmos);
   const sunLeft=(cx<183 || cx>763)?-1:1;
   // Tapered pillars made from interlocking, angular strips of basalt.
   const slope=R(.08,.26)*w;
   p.poly(colors[1],left,y,right,y,right+2,b-hh*.38,right+slope,b,left-slope,b,left-1,b-hh*.35);
   const n=max(4,round(w/R(5,9)));
   const edges=[];
   for(let i=0;i<=n;i++) {
     const x=left+(i===0?0:i===n?1:(i+R(-.2,.2))/n)*w;
     const base=x+(x-cx)*slope*2/w;
     const k=hh*R(.45,.76), split=R(.4,.74);
     edges.push([x,y+R(0,3),x+R(-1,1)*w*.047,y+k*split,x+R(-1,1)*w*.047,y+k,base,b]);
   }
   for(let i=0;i<n;i++) {
     let [x0,a,x1,b1,x2,d,x3,e]=edges[i], [u0,f,u1,g,u2,j,u3,l]=edges[i+1];
     const dark=(i/n-.5)*sunLeft>0;
     const z=dark?I(0,2):I(1,3), face=colors[z], light=colors[z+I(1,2)];
     p.poly(face,x0,a,x1,b1,x2,d,x3,e,u3,l,u2,j,u1,g,u0,f);
     const q=R(.25,.85);
     if(sunLeft<0) {
       p.poly(light,u0,f,u1,g,u2,j,u3,l,u2-(u2-x2)*q,j+4,u1-(u1-x1)*q,g-3);
     } else {
       p.poly(light,x0,a,x1,b1,x2,d,x3,e,x2+(u2-x2)*q,d-4,x1+(u1-x1)*q,b1-5);
     }
     if(rand()<.65) p.poly(colors[z+1],x0,a,u0,f,u1,g,x0+(u0-x0)*q,f+hh*.14);
     if(w>20) {
       // Weathered cracks and short reflective ledges.
       for(let k=0;k<4;k++) {
         const xx=R(x0,u0), yy=y+hh*R(.08,.72);
         p.rect(xx,yy,I(1,2),min(b-yy,hh*R(.025,.15)),colors[I(0,dark?2:4)]);
       }
       if(rand()<.47) p.rect(x1,b1,u1-x1+1,I(1,2),colors[z+2]);
     }
   }
   // Shaded lip, trailing moss and the tree line.
   p.rect(left-1,y-1,w+2,5,green[0]);
   for(let x=left;x<right;x+=R(1,4)) {
     const h1=R(2,min(hh*.28,14));
     p.rect(x,y,2,h1,green[0]);
     if(rand()<.64) p.rect(x,y,1,h1*.82,green[1]);
   }
   const landmark=dist<.44 && w>=39 && y<177 && !fall;
   if(landmark && (stage===2 || stage===3 || stage===9)) {
     const x=round(cx), r=round(w*.24), lit=atmos(sun);
     if(stage===2) {
       // Terraced temples at sunset.
       for(let j=0;j<3;j++) {
         const k=r-2*j, yy=y-j*10;
         p.rect(x-k*.65,yy-11,k*1.3,11,colors[0]);
         p.rect(x-k*.65,yy-8,k*.7,8,colors[2]);
         for(let t=-1;t<=1;t++) p.rect(x+t*k*.34-1,yy-7,2,4,lit);
         p.poly(colors[0],x-k-3,yy-14,x-k*.63,yy-13,x,yy-18,x+k*.63,yy-13,x+k+3,yy-14,x+k,yy-9,x-k,yy-9);
         p.rect(x-k,yy-11,2*k,1,colors[3]);
       }
       p.rect(x-1,y-47,2,12,colors[0]); p.oval(x,y-43,2,2,colors[1]);
     } else if(stage===3) {
       // Torii above the cherry trees.
       for(let i of [-1,1]) {
         p.rect(x+r*i-2,y-29,5,30,colors[0]);
         p.rect(x+r*i-2,y-27,2,26,colors[3]);
       }
       p.rect(x-r-6,y-21,r*2+13,3,colors[1]);
       p.poly(colors[0],x-r-10,y-33,x-r-5,y-31,x+r+5,y-31,x+r+10,y-33,x+r+7,y-27,x-r-7,y-27);
       p.rect(x-2,y-29,5,9,colors[1]);p.rect(x-1,y-26,3,4,lit);
       for(let j=-3;j<=3;j++) p.rect(x+j*3,y-16-abs(j),3,j%2?3:1,lit);
     } else {
       // Broken colonnades on the silver ridge.
       p.rect(x-r-5,y-9,2*r+11,10,colors[1]);
       for(let j=-1;j<=1;j++) {
         const yy=y-34+(j>0?9:0);
         p.rect(x+j*r-3,yy,7,y-yy,colors[0]);
         p.rect(x+j*r-3,yy,3,y-yy,colors[3]);
         p.rect(x+j*r-5,yy-1,11,4,colors[1]);
       }
       p.rect(x-r-6,y-39,r+12,5,colors[1]); p.rect(x-r-6,y-39,r+12,1,colors[5]);
     }
   }
   woods(p,left,y,w,min(1.7,w*.046),green);
   for(let i=0;i<floor(w/12);i++) {
     const x=R(left,right);
     if((fall && abs(x-cx)<fall*.66) || (landmark && [2,3,9].includes(stage) && abs(x-cx)<w*.39)) continue;
     tree(p,x,y-2,R(5,13)*min(1.4,w*.048),green);
   }
   for(let i=0;i<floor(hh/31);i++){
     const x=rand()<.5?left:right;
     const y1=R(y+hh*.13,b-hh*.22),r=R(2,6);
     p.poly(colors[0],x-r,y1,x+r,y1,x,b-(b-y1)*.47);
     bush(p,x,y1,r,green);
   }
   if(fall) {
     const fx=round(cx-fall*.5), fy=round(y-1), fh=round(b-y+1);
     const flow=atmos(mix(water,white,.54)), light=atmos(mix(water,white,.88));
     p.rect(fx-2,fy-1,fall+4,3,light);
     p.rect(fx,fy,fall,fh,flow);
     for(let x=0;x<fall;x++) {
       const clr=atmos(mix(water,white,R(.36,.86)));
       p.rect(fx+x,fy,1,fh,clr);
     }
     p.rect(fx,fy,2,fh,light);
     p.rect(fx+fall-1,fy,1,fh,light);
     p.rect(fx-1,fy,fall+2,2,atmos(white));
     p.oval(cx,b,fall*1.6,3,flow);
     for(let k=0;k<12;k++) {
       const x=R(fx-fall*.55,fx+fall*1.55);
       p.oval(x,b-1,R(2,5),R(1,5),pick([light,flow]));
     }
     falls.push({x:fx,y:fy,w:fall,h:fh,color:hex(atmos(white)),layer:p});
   }
 }
 for(let i=0;i<40;i++) {
   const x=round(i*W/40)+I(-15,15);
   const height=I(35,79)+sin(x*.024+2)*26;
   column(far,x,263-height,I(14,44),265,R(.67,.79));
 }
 if(lava) {
   for(const x of [319,790]) {
     const warm=mix(rock,sky,.58), body=mix(deep,sky,.46);
     far.poly(body,x-116,229,x-39,171,x-21,132,x+21,132,x+39,171,x+122,229);
     far.poly(warm,x-116,229,x-39,171,x-21,132,x-7,132,x-22,179,x-44,206);
     for(let i=0;i<7;i++) {
       const q=x+i*6-18;
       const e=x+(q-x)*2.3, v=R(153,199);
       far.poly(mix(white,sky,.21),q-3,133,q+4,133,e,v);
     }
     far.oval(x,132,22,3,white);
     for(let i=0;i<9;i++) {
       const dx=i*3+sin(i)*3, yy=121-i*5, r=i*2+5;
       far.oval(x+dx,yy,r*1.25,r,body);
       far.oval(x+dx-r*.4,yy-3,r*.84,r*.7,mix(body,sky,.45));
     }
     for(let i=0;i<20;i++) far.rect(x+I(-26,26),I(105,131),1,I(1,3),white);
   }
 }
 // Soften the distant shoreline with a low bank of haze.
 for(let y=205;y<horizon;y++) {
   const t=((y-205)/60)**2*.48;
   for(let i=y*W;i<(y+1)*W;i++) far.p[i]=mix(far.p[i]&0xffffff,hazeColor,t)+0xff000000;
 }
 for(let y=horizon;y<H;y++) {
   far.span(0,y,W,mix(mix(water,haze,.5),water,min(1,(y-horizon)/55)));
 }
 for(let i=0;i<620;i++) {
   const y=I(265,359);
   far.rect(I(0,W-1),y,I(3,31),1,mix(water,haze,R(.08,.55)));
 }
 const distance=far.bake();
 const mid=new Paint();
 for(const [x,y,w,b,d,f] of [
   [14,155,57,277,.41],[92,170,31,273,.49],[126,148,44,276,.44,7],[181,196,51,277,.53],
   [206,210,29,280,.45],[264,162,31,272,.58],[292,190,26,275,.56],[386,198,36,273,.57],
   [404,132,39,273,.45],[430,170,28,277,.45],[517,161,66,276,.5],[607,128,55,280,.41],
   [684,162,50,279,.47,9],[787,107,32,273,.52],[767,155,39,277,.46],[824,178,55,278,.46],
   [915,172,43,276,.52],[986,130,39,278,.43],[1048,180,44,276,.44]
 ]) column(mid,x,y,w,b,d,f);
 const middle=mid.bake();
 const near=new Paint();
 for(const [x,y,w,b,d,f] of [
   [105,213,49,299,.21],[25,168,64,309,.18],[62,113,67,300,.16,0],
   [159,230,43,292,.23],[466,157,59,296,.22,14],[500,202,37,301,.18],
   [601,178,54,301,.2],[571,132,42,309,.12],[631,215,61,316,.1],
   [735,172,60,304,.16,12],[839,215,41,296,.22],[958,145,72,302,.18,16],
   [1012,175,51,309,.14],[1082,133,53,304,.15]
 ]) column(near,x,y,w,b,d,f);
 const nearGreen=leafBase.map(c=>mix(c,hazeColor,.09));
 for(const [x,y,w,h] of [[51,327,152,58],[143,308,68,23],[416,305,44,21],
     [519,316,80,43],[618,338,119,79],[718,322,65,28],[858,316,93,65],
     [1037,322,150,55]]) {
   near.oval(x,y,w,3,mix(water,haze,.52));
   near.poly(mix(deep,rock,.2),x-w,y,x-w*.5,y-h*.57,x,y-h,x+w*.44,y-h*.85,x+w,y);
   for(let k=0;k<2;k++) {
     for(let i=-w+5;i<w;i+=R(3,8)) {
       const yy=y-(1-abs(i/w))*h*(k===0?1:.52)-R(1,6);
       const r=R(4,10);
       near.rect(x+i-r*.96,yy,r*2,y-yy,nearGreen[0]);
       if(k===0 && rand()<.2) tree(near,x+i,yy,R(8,18),nearGreen);
       bush(near,x+i,yy,r,nearGreen);
     }
   }
 }
 const front=near.bake();
 const frame=new Paint();
 for(let k=0;k<2;k++){
   const colors=[deep,shadow,mix(shadow,leaf,.28),mix(shadow,leaf,.57)].map(c=>mix(c,deep,k*.29));
   for(let x=0;x<W;x+=I(6,14)) {
     const y=353+sin((x/W*2*PI)*5+6)*13-cos(x/W*2*PI*7)*12+R(-7,7)+k*15;
     frame.rect(x-11,y,23,40,colors[0]);
     bush(frame,x,y,R(9,17),colors);
   }
 }
 for(const f of falls) {
   f.near=f.layer===near;
   delete f.layer;
 }
 return {stage,backdrop,clouds,distance,middle,front,frame:frame.bake(),light,falls,
    night,lava,sun:hex(sun),deep:hex(deep),white:hex(white)};
}
let scene;
window.drawSky=function(ctx,w,h,time,camX=0,altitude=0,stage=1) {
 if(!(w>0&&h>0)) return;
 stage=max(1,min(10,stage|0));
 if(!scene || scene.stage!==stage) scene=build(stage);
 const {backdrop,clouds,distance,middle,front,frame,light,falls,night,lava,sun,deep,white}=scene;
 const k=h/H, width=w/k, portrait=max(0,min(1,(640-width)/414));
 const origin=portrait*307, shift=camX/k;
 const height=max(0,altitude/k);
 const rise=max(0,1-Math.exp(-height/850));
 const t=time;
 ctx.save();
 ctx.scale(k,k); ctx.imageSmoothingEnabled=false;
 function tile(canvas,offset,down) {
   const x=wrap(round(offset));
   for(let a=-x;a<width;a+=W) ctx.drawImage(canvas,a,round(down));
 }
 tile(backdrop,shift*.012,0);
 const sunX=round(width*(night ? .58 : .314)), sunY=round((stage===10 ? 105 : night ? 76 : 69)+rise*9);
 ctx.drawImage(light,sunX-108,sunY-108);
 if(stage===8) ctx.drawImage(light,sunX-81,sunY-27,79,79);
 if(stage===10) {
   ctx.save(); ctx.globalAlpha=.58;
   ctx.lineWidth=5;
   ['#ff5172','#ff993d','#ffdf58','#64ff80','#3ff3fd','#4194fc','#bd61ff'].forEach((col,i)=>{
     ctx.beginPath();ctx.arc(width*.54,258+rise*15,222-i*5,PI,PI*2);
     ctx.strokeStyle=col; ctx.stroke();
   });
   ctx.restore();
 }
 tile(clouds,origin+shift*.026+t*1.6,rise*32);
 tile(distance,origin+shift*.055,rise*11);
 const mX=round(origin+shift*.105), mY=round(rise*25);
 const nX=round(origin+shift*.205), nY=round(rise*52);
 function flow(near,ox,oy) {
   for(const f of falls) {
     if(f.near!==near) continue;
     for(let x=wrap(f.x-ox+32)-32;x<width+32;x+=W){
       const y=f.y+oy;
       ctx.fillStyle=f.color;
       for(let j=0;j<f.w+5;j++) {
         const q=round(wrap(t*(53+j%5*14)+j*61,f.h));
         ctx.fillRect(x+(j*17)%f.w,y+q,1,min(f.h-q,3+(j*7)%13));
       }
       for(let j=0;j<12;j++) {
         const d=wrap(t*1.5+j*.23,1);
         const px=x+f.w/2+(j%2===0?1:-1)*d*(f.w*.77+j*.95);
         const py=y+f.h-1-4*d*(1-d)*(3+j*.58);
         ctx.fillRect(round(px),round(py),1+(j%2),2);
       }
     }
   }
 }
 tile(middle,mX,mY); flow(false,mX,mY);
 ctx.fillStyle=white;ctx.globalAlpha=.61;
 for(let j=0;j<110;j++) {
   const x=wrap(j*173.31-shift*.096+sin(j+t)*3,width);
   const y=268+wrap(j*43.87,81)+rise*11;
   const a=sin(j*3.14+t*1.67+j*.28);
   if(a>.18) ctx.fillRect(round(x),round(y),round(a*(j%8+3)),1);
 }
 ctx.globalAlpha=1;
 tile(front,nX,nY); flow(true,nX,nY);
 tile(frame,origin+shift*.34,rise*57);
 // Small flock in the open sky, or drifting petals and sparks.
 ctx.fillStyle=deep;
 if(!night&&!lava) {
   for(let i=0;i<6;i++) {
     const x=round(wrap(width*.45+14*t+i*11-shift*.057,width+92)-42);
     const y=round(80+abs(3-i)*5+sin(t*1.17+i)*3+rise*20);
     const a=sin(t*4.1+i*1.9);
     ctx.fillRect(x-1,y,3,1);
     for(let d=-1;d<=1;d+=2){
       ctx.fillRect(x+d*2,y-round(a),1,1);
       ctx.fillRect(x+d*3,y-round(a*1.6),1,1);
     }
   }
 }
 if(stage===3||lava||stage===6||night) {
   ctx.fillStyle=stage===3?'#ffbce8':sun; ctx.globalAlpha=.8;
   for(let i=0;i<floor(width/9);i++) {
     const x=wrap(i*167.2-shift*.18+sin(t+i)*7,width);
     const y=wrap(i*241.7+(lava?-1:1)*t*(night?2:9+i%11)+rise*46,H);
     if(!night||cos(i+t*2)>.3) ctx.fillRect(floor(x),floor(y),stage===3?3:i%2+1,night?1:2);
   }
 }
 ctx.restore();
};
})();
