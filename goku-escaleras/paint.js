'use strict';
const canvas=$('world'),ctx=canvas.getContext('2d',{alpha:false});
let W=1280,H=720,scale=1,unit=1,originX=0,originY=0;
const pics={},readImages=Promise.all(['hero','party','sprites'].map(k=>new Promise((resolve,reject)=>{
 const p=pics[k]=new Image();p.onload=resolve;p.onerror=reject;p.src=k+'.webp';
})));
function fit(){
 const w=innerWidth||1,h=innerHeight||1,mobile=w/h<1;
 unit=mobile?Math.min(w/547,h/852):Math.min(h/(s.stage>=8?785:703),w/913);
 if(w/h<.6)unit=w/565;
 unit*=s.form>=12?.94:1;
 const dpr=Math.min(2,devicePixelRatio||1,Math.sqrt(3500000/(w*h)));
 canvas.width=Math.ceil(w*dpr);canvas.height=Math.ceil(h*dpr);
 scale=dpr*unit;W=canvas.width/scale;H=canvas.height/scale;
 ctx.imageSmoothingQuality='high';
}
addEventListener('resize',()=>{fit();if(started)paint()});
function rect(x,y,w,h,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()}
function shape(g,pts,c,stroke,line=2){
 g.beginPath();g.moveTo(...pts[0]);for(let p=1;p<pts.length;p++)g.lineTo(...pts[p]);
 g.closePath();g.fillStyle=c;g.fill();
 if(stroke){g.strokeStyle=stroke;g.lineWidth=line;g.stroke()}
}
function circle(g,x,y,r,c){g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=c;g.fill()}
function glow(x,y,r,c,str=.45){
 const gr=ctx.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,c);gr.addColorStop(1,c.startsWith('#')?c+'00':c.replace(')',' / 0)'));
 ctx.save();ctx.globalAlpha*=str;circle(ctx,x,y,r,gr);ctx.restore();
}
function dotStar(x,y,r,c,n=4){
 const pts=[];for(let k=0;k<n*2;k++){let a=k*Math.PI/n,b=r*(k%2?(n>4?.45:.29):1);pts.push([x+b*Math.sin(a),y-b*Math.cos(a)])}
 shape(ctx,pts,c);
}
function sprite(g,name,row,col,x,y,height,dir=1,filter='none'){
 const u=name==='party'?144:180,v=name==='sprites'?240:u;
 const fw=height*u/v;
 g.save();g.translate(x,y);g.scale(dir,1);if(filter!=='none')g.filter=filter;
 g.drawImage(pics[name],u*col,v*row,u,v,-fw/2,-height*.985,fw,height);g.restore();
}
const variants=new Map();
function model(g,x,y,h,pose,f,face=1,t=clock){
 if(f<=6){sprite(g,'hero',f,pose,x,y,h,face);return}
 // Recolor the silver energy and highlights of the supplied Ultra form.
 let hue=rainbow(f)?(Math.floor(t*7)%16)*22.5:[0,0,0,0,0,0,0,275,129,27,330,0,275,129,27,330][f],id=hue+':'+pose;
 let pic=variants.get(id);
 if(!pic){
  pic=document.createElement('canvas');pic.width=pic.height=180;const g2=pic.getContext('2d');
  g2.drawImage(pics.hero,pose*180,6*180,180,180,0,0,180,180);
  const raw=g2.getImageData(0,0,180,180),d=raw.data;
  for(let i=0;i<d.length;i+=4){
   if(!d[i+3])continue;
   const r=d[i],b=d[i+2],m=d[i+1];
   if(b>m&&b>=r&&b>75&&b-r<90&&m>=r-22&&m>62){
    let fade=clamp((r-176)/90,0,.6),a=(hue+(rainbow(f)?Math.floor(i/720)*2:0))/60;
    for(let k=0;k<3;k++){const l=(a+[5,3,1][k])%6;d[i+k]=(b*.95+15)*(1-(1-fade)*.9*clamp(Math.min(l,4-l),0,1))}
   }
  }g2.putImageData(raw,0,0);variants.set(id,pic);
 }
 g.save();g.translate(x,y);g.scale(face,1);g.drawImage(pic,-h/2,-h*.985,h,h);g.restore();
}
function friend(g,i,x,y,h,pose=0,dir=1){
 const r=partyRow[i];
 if(r<0){const a=15+((clock*3|0)%2);sprite(g,'sprites',a>>2,a%4,x,y,h,dir,'brightness(1.48) saturate(1.3)')}
 else sprite(g,'party',r,pose,x,y,h,dir);
}
function headshot(){
 const g=$('portrait').getContext('2d');g.clearRect(0,0,156,156);g.imageSmoothingQuality='high';
 if(s.form<7){
  const n=s.form;g.save();g.filter='brightness(1.6) saturate(1.45)';
  g.translate(156,0);g.scale(-1,1);g.drawImage(pics.sprites,(n%4)*180+20,(n>>2)*240+4,140,140,-5,-8,167,167);g.restore();
 }else model(g,80,319,320,0,s.form);
 $('face').style.backgroundColor=color(s.form);
}
function aura(x,y,h,f,t){
 const c=color(f,t);glow(x,y-h*.51,h*.95,c,.49);
 ctx.save();ctx.translate(x,y);ctx.scale(h/100,h/100);
 ctx.globalAlpha=.46;
 for(let n=0;n<12;n++){
  let d=n/11,a=(d-.5)*108,v=1-Math.abs(d-.5)*1.15,b=43+v*66+18*Math.sin(n*16+t*8);
  shape(ctx,[[a*.57,3],[a-11,-b*.55],[a*1.28+6*Math.sin(t*9+n),-b-16],[a+12,-b*.52],[a*.52,3]],rainbow(f)?'hsl('+(n*34+t*104)+' 100% 62%)':c);
 }
 ctx.globalAlpha=.89;
 for(let i=0;i<14;i++){
  let u=(i*.573+t*(.62+(i%3)*.11))%1;
  let a=(i%2?1:-1)*(40+Math.sin(t*5+i*4)*11)*(1-u*.22);
  dotStar(a,-u*121,1+3.5*(1-u),i%2?c:'#fffcec');
 }
 if(f>=2&&Math.sin(12*t)>.42){
  ctx.strokeStyle='#f1ffff';ctx.lineWidth=1.8;ctx.beginPath();let sign=Math.sin(t*23)>0?1:-1;
  for(let a=0;a<7;a++)ctx.lineTo(sign*(39+11*Math.sin(a*33+t*26)),-11-13*a);ctx.stroke();
 }
 ctx.restore();
}
function bubble(x,y,h,c){
 const radius=h*.63;
 ctx.save();ctx.translate(x,y-h*.51);
 let f=ctx.createRadialGradient(0,0,1,0,0,radius);
 f.addColorStop(0,'transparent');f.addColorStop(.77,'#68fff80a');f.addColorStop(1,c+'a8');
 circle(ctx,0,0,radius,f);ctx.strokeStyle=c;ctx.lineWidth=3;ctx.stroke();
 ctx.rotate(clock*1.4);
 for(let i=0;i<3;i++){ctx.rotate(2.094);ctx.beginPath();ctx.arc(0,0,radius*.93,0,.75);ctx.strokeStyle='#fcffff';ctx.lineWidth=2.4;ctx.stroke()}
 ctx.restore();
}
function drawHero(x,y){
 const h=size(s.form),a=hero.jump,t=clock,walk=hero.walking;
 const pose=cast>0?4:strike>0?3:a?(a.t/a.d<.5?2:1):walk?1:0;
 const ground=world[s.step];if(!a){ctx.beginPath();ctx.ellipse(x,ground.y+1,h*.42,6,0,0,6.284);ctx.fillStyle='#00142e88';ctx.fill()}
 if(freeze>0&&Math.sin(clock*41)<0)ctx.globalAlpha=.5;
 if(s.form)aura(x,y,h,s.form,t);
 if(a&&s.form>1){
  ctx.save();ctx.globalAlpha=.16;
  model(ctx,x-hero.face*24,y+9,h,pose,s.form,hero.face);ctx.restore();
 }
 model(ctx,x,y+(walk?-5+3*Math.sin(t*16):0),h+(!a&&!walk?1.65*Math.sin(t*4):0),pose,s.form,hero.face);
 if(s.shield)bubble(x,y,h,'#5afaff');
 ctx.globalAlpha=1;
}
function drawParty(){
 // Friends trace the jump with a delay, then hover in order behind the player.
 const victory=s.done===10&&world[s.step].end&&!hero.jump;
 const fitGap=victory?Math.min(55,(W*.78-108)/9):51;
 const gap=lerp(51,fitGap,partySettle),offset=39+size(s.form)*.38;
 const flying=1-partySettle*partySettle*(3-2*partySettle);
 let k=trail.length-1;
 for(let i=0;i<s.done;i++){
  const length=offset+i*gap;
  while(k>0&&trail.at(-1).dist-trail[k].dist<length)k--;
  const p=trail[k],px=hero.x-length;
  const lift=victory?22+35*Math.sin((i+.5)*.35):10+Math.min(46,i*8);
  const py=lerp(hero.y-lift,(p?.y??hero.y)-10,flying*.86)+3*Math.sin(clock*4-i*.8);
  if(px+originX< -50)break;
  const h=[61,57,76,67,67,62,72,78,76,69][i]*Math.min(1,gap/45);
  glow(px,py-21,40,'#79eeff',.4);
  if(victory)dotStar(px,py+6,4+Math.sin(clock*5+i),'#fffda6');
  friend(ctx,i,px,py,h,(flying>.35||!victory)?1:0,1);
 }
}
function guard(b){
 const x=b.mid,y=b.y-1,h=b.tough?102:88,c=b.tough?'#c06aff':'#ff5239';
 glow(x,y-39,70,c,.7);
 const a=7+b.foe*2+(((clock*2.4+b.i)|0)%2);
 sprite(ctx,'sprites',a>>2,a%4,x,y,h+2*Math.cos(clock*5+b.i),1,'brightness(1.46) saturate(1.32)');
 if(b.tough)bubble(x,y,h,'#d183ff');
 const cramped=H>W&&innerHeight<650&&b.i===s.step+1&&s.stage>=9;
 ctx.save();ctx.translate(x+(cramped?57:0),y-h+(cramped?13:-24)+Math.sin(clock*4)*3);
 circle(ctx,0,0,15,'#151c40');circle(ctx,0,0,12,c);
 ctx.fillStyle='white';ctx.font='950 19px Outfit, sans-serif';ctx.textAlign='center';ctx.fillText(b.tough?'V':'C',0,6.5);ctx.restore();
}
function ball(x,y,t){
 y+=4*Math.sin(t*3);glow(x,y,31,'#ffe446',.76);
 ctx.save();ctx.translate(x,y);
 let f=ctx.createRadialGradient(-4,-6,1,0,0,14);f.addColorStop(0,'#fff599');f.addColorStop(.47,'#ffc72c');f.addColorStop(.8,'#ff8c00');f.addColorStop(1,'#ff5313');
 circle(ctx,0,0,13.8,'#fffacd');circle(ctx,0,0,12,f);dotStar(.6,.6,6.7,'#e62c14',5);
 circle(ctx,-5,-6.4,2.5,'white');dotStar(12,-10,3+Math.sin(t*6)*2.2,'white');ctx.restore();
}
function apple(x,y){
 glow(x,y,48,'#ffdb44',.65);ctx.save();ctx.translate(x,y+4*Math.sin(clock*3));
 ctx.strokeStyle='#48253e';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(0,-6);ctx.lineTo(4,-23);ctx.stroke();
 shape(ctx,[[3,-18],[11,-25],[23,-24],[17,-16],[4,-15]],'#72ff5a','#14533c');
 for(let i of [-1,1])circle(ctx,i*6,0,15,'#7b1234');
 for(let i of [-1,1])circle(ctx,i*6,-2,13.5,'#ff3237');
 circle(ctx,-10,-8,4,'#fff4c8');dotStar(-22,-18,6,'#ffffa5');ctx.restore();
}
function pointer(){
 if(world[s.step].end)return;
 const b=world.find(isApple)||world.at(-1);
 let dx=b.mid-hero.x,dy=b.y-hero.y,m=Math.max(1,Math.ceil(Math.hypot(dx,dy)/12));
 let a=Math.atan2(dy,dx),x=hero.x+originX+Math.min(105,Math.max(14,world[s.step+1].mid-hero.x-116)),y=hero.y+originY-size(s.form)-98+Math.sin(clock*3.6)*6;
 if(hero.jump){
  const u=hero.jump.t/hero.jump.d;
  const q=Math.min(1,Math.sin(u*Math.PI)*2);
  x=originX+cam.x+lerp(74,-52,q);
  y=originY+cam.y-size(s.form)-98-q*65;
 }
 x=clamp(x,66,W-66);y=clamp(y,H*.255,H*.67);
 ctx.save();ctx.translate(x,y);
 if(hero.jump)ctx.globalAlpha=1-.81*Math.sin(hero.jump.t/hero.jump.d*Math.PI);
 const k=clamp(W/1070,.94,1.14);ctx.scale(k,k);
 ctx.save();ctx.rotate(a);ctx.lineJoin='round';
 const pts=[[-33,-11],[1,-11],[1,-25],[37,0],[1,25],[1,11],[-33,11]];
 shape(ctx,pts,'#ff9a10','#101d36',10);
 shape(ctx,[[-33,-11],[1,-11],[1,-25],[37,0],[1,15],[1,4],[-33,4]],'#ffda21');
 shape(ctx,[[-30,-10],[2,-10],[2,-22],[25,-6],[6,-13],[6,-5],[-30,-5]],'#fffbb2');
 ctx.restore();
 ctx.textAlign='center';ctx.font='900 23px Outfit, sans-serif';ctx.lineJoin='round';ctx.lineWidth=6;ctx.strokeStyle='#111d37';ctx.fillStyle='#fffef0';
 ctx.strokeText(m+' m',0,49);ctx.fillText(m+' m',0,49);ctx.restore();
}
function paint(){
 ctx.setTransform(scale,0,0,scale,0,0);ctx.globalAlpha=1;
 const mob=H>W;
 const victory=s.done===10&&world[s.step].end&&!hero.jump;
 const lead=mob?W*(.24+.009*s.done):Math.min(W*.44,W*.233+s.done*29);
 const targetX=victory?Math.min(W*.805,(W+540)*.51):lead;
 originX=Math.round(lerp(lead,targetX,partySettle)-cam.x+(Math.random()-.5)*shake);
 originY=Math.round(H*(mob?.634:.707)-cam.y+(Math.random()-.5)*shake);
 drawSky(ctx,W,H,clock,cam.x-217,Math.max(0,-cam.y),s.stage);
 ctx.save();ctx.translate(originX,originY);
 for(let b of world){
  if(b.x+originX>W+80||b.x+b.width+originX< -80||b.y+originY< -220||b.y+originY>H+170)continue;
  drawIsland(ctx,b.x,b.y,b.width,b.kind,s.stage,271*b.i+37*s.stage,clock);
  if(b.enemy)guard(b);
  else if(isApple(b))apple(b.mid,b.y-45);
  else if(hasOrb(b))ball(b.mid,b.y-40,clock+b.i*.71);
 }
 drawParty();drawHero(hero.x,hero.y);
 for(let p of shots){
  for(let i=6;i>=0;i--){const u=Math.max(0,(p.age-.011*i)/p.d),x=lerp(p.x,p.tx,u),y=lerp(p.y,p.ty,u)-17*Math.sin(u*Math.PI);
   glow(x,y,32,'#ff5500',.85);circle(ctx,x,y,15-i*2,'#ff5615');circle(ctx,x,y,11-i*1.6,'#ffcf2b');circle(ctx,x,y,7-i,'#ffffda')}
 }
 for(let p of particles){ctx.globalAlpha=1-p.age/p.life;dotStar(p.x,p.y,p.r,p.col)}
 ctx.globalAlpha=1;
 ctx.font='950 30px Outfit, sans-serif';ctx.textAlign='center';ctx.lineJoin='round';
 for(let b of labels){ctx.globalAlpha=Math.min(1,2-b.age*3);ctx.lineWidth=5;ctx.strokeStyle='#101d33';ctx.strokeText(b.text,b.x,b.y-b.age*90);ctx.fillStyle=b.col;ctx.fillText(b.text,b.x,b.y-b.age*90)}
 ctx.restore();pointer();
 if(flash>0){ctx.globalAlpha=flash;ctx.fillStyle='#fffce8';ctx.fillRect(0,0,W,H);ctx.globalAlpha=1}
}
