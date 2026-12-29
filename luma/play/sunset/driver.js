// Sunset Drive. Travel distances are metres along a lane, never per waypoint.
// In (x,z) the right-hand normal to (dx,dz) is (-dz, dx).
const SunsetDriver=(()=>{
 const {sin,cos,atan2,abs,min,max,hypot,PI}=Math
 const clamp=(x,a,b)=>max(a,min(x,b)),wrap=x=>atan2(sin(x),cos(x)),lerp=(a,b,k)=>a+(b-a)*k
 const span=(a,b)=>hypot(a.x-b.x,a.z-b.z)
 const loop=z=>z-3200*Math.round(z/3200)
 // The two circuits meet every 200 m. On the inner avenue and the bridge
 // the centre stripe is also the boundary of the opposing lane.
 function islandPath(start,t,exact=false,detour=null){
   let out=[],a={...start},b={x:t.x,z:start.z+loop(t.z-start.z)}
   function add(x,z,lane=0,extra=0,shoulder=0){out.push({x,z,lane,extra,shoulder})}
   const turn=t.cmd==='cross',rear=x=>x< -36,side=x=>rear(x)?-48:0
   const crossZ=p=>p.z+loop(-80-p.z)
   if(turn)b.z=crossZ(a)-2.32
   if(!turn&&exact&&abs(a.x-b.x)<6&&a.x< -6.2&&b.x< -7.4&&!rear(a.x)&&abs(a.z-b.z)<81) return [{x:-11.85,z:a.z+clamp(b.z-a.z,-6,6)},b]
   if(!turn&&span(a,b)<3.3)return exact?[b]:[a]
   if(a.x< -60){
    let z=crossZ(a)+2.32
    if(turn){add(a.x-5,b.z,2.32);add(-108,b.z,2.32);return out}
    add(a.x+8,z,2.32);add(-51,z,2.32)
    a={x:-48,z}
   }
   const across=turn||rear(a.x)!==rear(b.x)
   const west=b.x<a.x
   const center=turn?crossZ(a):across?Math.round((a.z+80)/200)*200-80:0
   const mainApproach=detour&&a.x> -34
   const crossing=center+(west?-2.32:2.32)+(mainApproach?0:detour?.shift||0)
   function avenue(p,goal,final){
    const d=goal-p.z,inner=rear(p.x),axis=side(p.x),dir=d<0?1:-1
    const lane=inner?(detour?.outside&&dir<0?6.22:2.07):4.73,x=axis+dir*lane,extra=inner?.86:2.73
    // Merge with the lane in the new direction, with room to turn out of a bay.
    const lateral=abs(p.x-x),reach=min(abs(d)*.52,max(4.2,lateral*.83))
    if(lateral>.35&&abs(d)>6.5){
      if((p.x-axis)*dir< -1.1&&abs(d)>12&&p.yaw!=null&&cos(p.yaw)*dir<-.45){
        const mid=(x+p.x)*.5,r=lateral*.5
        for(let n=1;n<=9;n++){
          const u=n*PI/9
          add(mid-dir*r*cos(u),p.z+dir*r*sin(u))
        }
      }else add(x,p.z-dir*reach,lane,extra)
    }
    if(abs(d)>3||final)add(x,goal,lane,extra)
   }
   if(across){
    const atCross=abs(a.z-center)<4.5&&a.x< -9&&a.x> -42
    if(!atCross&&abs(a.z-crossing)>5.5)avenue(a,crossing,false)
    if(turn){
      if(detour){
        if(mainApproach){
          add(min(a.x-2,-25),crossing,2.32,.92)
          add(-43,center-2.32+detour.shift)
        }
        add(detour.edge,center-2.32+detour.shift)
        add(detour.edge-(detour.short?10:detour.outside?8:16),center-2.32)
      }
      add(-108,center-2.32,2.32,.92,1.43)
      if(!detour)out.at(-1).exit=true
    }
    else{
      const axis=side(b.x),lane=rear(b.x)?2.07:4.73
      const x=axis+(b.z<crossing?lane:-lane)
      add(x,crossing,2.32)
      avenue({x,z:crossing},b.z,true)
    }
   }else avenue(a,b.z,true)
   if(exact&&!turn)add(b.x,b.z)
   // Round corners without crossing the centre line on the outgoing link.
   const points=[start,...out],result=[]
   for(let i=1;i<points.length-1;i++){
    const p=points[i-1],q=points[i],r=points[i+1],l=span(p,q),h=span(q,r)
    if(l<.03)continue
    if(h<.03){result.push(q);continue}
    const u=min(l*.35,h*.35,4.5)
    const m=(x,y,t)=>({x:lerp(x.x,y.x,t),z:lerp(x.z,y.z,t)})
    const P=m(q,p,u/l),R=m(q,r,u/h)
    result.push({...q,...P})
    if(u>1)for(let k=1;k<7;k++)result.push({...m(m(P,q,k/7),m(q,R,k/7),k/7),extra:min(q.extra||0,r.extra||0),lane:min(q.lane||0,r.lane||0)})
    result.push({...r,...R})
   }
   result.push(points.at(-1))
   return result
 }
 // Full oriented boxes. Test axes of both vehicles; the broad phase alone
 // would miss the side of a bus at a crossing or block parallel lanes.
 function box(x,z,yaw,width=2,length=4.7,speed=0,vehicle=null){
   const i=sin(yaw),j=cos(yaw)
   return {x,z,yaw,i,j,w:width*.5,l:length*.5,vx:i*speed,vz:-j*speed,speed,vehicle}
 }
 function gap(a,b,time=0){
   let x=b.x+b.vx*time-a.x,z=b.z+b.vz*time-a.z
   let c=abs(a.i*b.i+a.j*b.j),s=abs(a.i*b.j-a.j*b.i)
   return max(abs(x*a.j+z*a.i)-a.w-c*b.w-s*b.l,
     abs(x*a.i-z*a.j)-a.l-s*b.w-c*b.l,
     abs(x*b.j+z*b.i)-b.w-c*a.w-s*a.l,
     abs(x*b.i-z*b.j)-b.l-s*a.w-c*a.l)
 }
 function nearby(p,island,groups,exclude,radius=77){
   const list=[]
   for(let group of groups)for(let v of group||[]){
    if(v===exclude||v.taken||abs(v.x-p.x)>radius)continue
    const z=island?p.z+loop(-v.s-p.z):v.z
    if(abs(z-p.z)>radius)continue
    const speed=v.speed??abs(v.vel||0)
    list.push(box(v.x,z,v.yaw||0,v.width||2,v.length||4.7,speed,v))
   }
   return list
 }
 function ribbon(start,points){
   const path=[{...start,s:0}]
   let total=0
   for(const p of points){
     const from=path[path.length-1],d=span(from,p)
     if(d<.001)continue
     total+=d
     const seg={...p,s:total,yaw:atan2(p.x-from.x,from.z-p.z),len:d}
     path.push(seg)
   }
   function sample(s){
     s=clamp(s,0,total)
     if(path.length===1)return path[0]
     let a=1,b=path.length-1
     while(a<b){const mid=(a+b)>>1;if(path[mid].s<s)a=mid+1;else b=mid}
     const q=path[a],p=path[a-1],k=1-(q.s-s)/q.len
     return {x:lerp(p.x,q.x,k),z:lerp(p.z,q.z,k),yaw:q.yaw,turnBack:q.turnBack,index:a,extra:q.extra||0,shoulder:q.shoulder||0,lane:q.lane||0}
   }
   function at(s,offset=0){
     const q=sample(s),p=sample(s-1.65),r=sample(s+1.65)
     const yaw=span(p,r)>.01?atan2(r.x-p.x,p.z-r.z):q.yaw
     q.yaw=yaw;q.x+=offset*cos(yaw);q.z+=offset*sin(yaw)
     return q
   }
   return {total,path,sample,at}
 }
 function plan(start,points,cruise){
   let road=ribbon(start,points)
   const state={road,s:0,speed:cruise,offset:0,pass:0,yaw:start.yaw,held:0,blocked:null,decision:0,index:1,ending:false}
   // Compare the regular lane with a merge on an adjacent lane in our
   // direction. Predict where moving traffic will be along each candidate.
   function chooseLane(others){
     const here=road.sample(state.s),remaining=road.total-state.s
     let horizon=min(remaining,47),candidates=[0]
     if(here.extra>1.92)candidates.push(-min(here.extra,2.78))
     if(here.shoulder>1.92)candidates.push(min(here.shoulder,2.78))
     if(state.pass&&!candidates.includes(state.pass))candidates.push(state.pass)
     function score(target){
       let offset=state.offset,cost=target===0?0:target>0?2:1
       if(target!==state.pass&&target!==0)cost+=2
       for(let d=1.5;d<=horizon+.001;d+=1.5){
         const r=road.sample(state.s+d)
         let want=clamp(target,-r.extra,r.shoulder)
         if(remaining-d<8)want=0
         const prev=offset
         offset+=clamp(want-offset,-.42,.42)
         if(abs(offset)>abs(want)+.44&&want!==target)return d-cost-1
         const next=road.at(state.s+d,offset)
         const self=box(next.x,next.z,next.yaw+atan2(offset-prev,1.5))
         for(const b of others){
           const seconds=d/cruise
           if(abs(b.x+b.vx*seconds-next.x)>11||abs(b.z+b.vz*seconds-next.z)>11)continue
           if(gap(self,b,seconds)<.09)return d-cost
         }
       }
       return horizon+4-cost
     }
     let best=-Infinity,selected=0
     for(const v of candidates){const k=score(v);if(k>best){best=k;selected=v}}
     state.pass=selected
   }
   // Save only the last few metres. If another vehicle has entered a
   // crossing nose to nose, give it room along the known approach.
   const tail=[],lastSeen=new WeakMap()
   // Traffic and guidance are integrated in sequence. Check intermediate
   // relative positions too, when a car crosses our nose within this tick.
   function sweptClear(from,to,b,margin){
     const prev=b.previous
     if(!prev||abs(prev.x-b.x)>3||abs(prev.z-b.z)>3)return true
     const floor=min(margin,gap(from,prev)-.001)
     const a=wrap(to.yaw-from.yaw),turn=wrap(b.yaw-prev.yaw)
     for(let t=.2;t<1;t+=.2){
       const self=box(lerp(from.x,to.x,t),lerp(from.z,to.z,t),from.yaw+a*t)
       const other=box(lerp(prev.x,b.x,t),lerp(prev.z,b.z,t),prev.yaw+turn*t,b.w*2,b.l*2)
       if(gap(self,other)<floor)return false
     }
     return true
   }
   // A parked car may cover the mouth of the bridge. A late lane
   // change cannot clear it once the taxi has already begun to turn.
   // Find an open line through the junction and merge back on the right
   // before entering the bridge. Ordinary traffic still uses swept tests.
   let exit=points.at(-1)?.exit?points.at(-1):null
   function checkExit(others){
     const p=road.at(state.s,state.offset)
     if(abs(exit.z-p.z)>56||p.x< -60)return
     const fixed=others.filter(b=>b.vehicle?.parked&&abs(b.x+49)<11&&abs(b.z-exit.z)<7)
     if(!fixed.length)return
     const queue=others.filter(b=>b.speed<.1&&abs(b.x+49)<12&&abs(b.z-exit.z)<10)
     const edge=min(-56,...fixed.map(b=>b.x-b.w*abs(b.j)-b.l*abs(b.i)-3.1))
     const origin={...p,yaw:state.yaw}
     const options=[0,-1,-1.8,1,2.1,3.35,4.6,5.35,6.3].map(shift=>({shift,edge}))
     // When a second car is stopped bumper-to-bumper behind a parked
     // vehicle, the gap can close completely. Use the free side of the
     // junction, beginning the merge before the first bridge barrier.
     if(p.z>exit.z+9||p.x> -34){
       for(const shift of [7.1,7.8,8.55,9.3])options.push({shift,edge:-54,short:true})
     }
     if(p.x<-36&&p.z<exit.z)options.splice(3,0,{shift:-2.75,edge:-58.2,outside:true})
     for(const detour of options){
       const shift=detour.shift
       const route=shift?ribbon(origin,islandPath(origin,{cmd:'cross',x:-108},false,detour)):road
       let clear=true
       for(let s=shift?0:state.s;s<route.total;s+=.36){
         const q=route.at(s)
         if(abs(q.x+49)>16||abs(q.z-exit.z)>11)continue
         const probe=box(q.x,q.z,q.yaw)
         if(detour.short&&q.x < -57&&abs(q.z-(exit.z+2.32))+abs(probe.i)*probe.w+abs(probe.j)*probe.l>5.42&&q.x-abs(probe.i)*probe.l-abs(probe.j)*probe.w<-61.15){clear=false;break}
         if(queue.some(b=>gap(probe,b)<(detour.outside?.30:.43))){clear=false;break}
       }
       if(!clear)continue
       if(shift){
         road=route;tail.length=0
         Object.assign(state,{road,s:0,offset:0,pass:0,decision:0,shown:0})
       }
       break
     }
     exit=null
   }
   let reversing=0,yielded=null,wait=0
   function advance(dt,others){
     if(exit)checkExit(others)
     for(let b of others)if(b.vehicle){
       b.previous=lastSeen.get(b.vehicle)
       lastSeen.set(b.vehicle,{x:b.x,z:b.z,yaw:b.yaw,i:b.i,j:b.j,w:b.w,l:b.l,vx:0,vz:0})
     }
     if(state.held>.82&&state.blocked&&tail.length){
       const b=others.find(v=>v.vehicle===state.blocked.vehicle)
       if(b&&b.vehicle!==yielded&&cos(b.yaw-state.yaw)<.65&&b.vehicle?.kind&&b.speed<1&&span(road.at(state.s,state.offset),b)<5.2){
         reversing=3.4;yielded=b.vehicle
       }
     }
     if(reversing>0||wait>0){
       const current=road.at(state.s,state.offset),prev=tail.at(-1)
       if(reversing>0&&prev){
         const next=road.at(prev.s,prev.offset),probe=box(next.x,next.z,prev.yaw)
         const self=box(current.x,current.z,state.yaw)
         if(!others.some(b=>gap(probe,b)<.16&&gap(probe,b)<gap(self,b)+.00001)){
           const d=state.s-prev.s
           tail.pop();Object.assign(state,prev)
           reversing-=d;wait=.8;state.decision=state.held=0;state.speed=0
           return {...next,yaw:prev.yaw,speed:0,meters:0}
         }
       }
       reversing=0;wait=max(0,wait-dt)
       return {...current,yaw:state.yaw,speed:0,meters:0}
     }
     const oldPose={s:state.s,offset:state.offset,yaw:state.yaw}
     state.decision-=dt
     if(state.decision<=0){
       if(others.length)chooseLane(others);else state.pass=0
       state.decision=.085
     }
     let actual=0,contact=null,blocked=null,room=Infinity
     let p=road.at(state.s,state.offset),self=box(p.x,p.z,state.yaw)
     let speed=cruise
     const remaining=road.total-state.s,initial=self
     // Brake only behind an occupied lane. Waypoints, corners and short
     // segments do not eat the unused fraction of the timestep.
     if(others.length){
       for(let d=1;d<=min(23,remaining);d+=1){
         const r=road.sample(state.s+d),target=clamp(state.pass,-r.extra,r.shoulder)
         const offset=state.offset+clamp(target-state.offset,-d*.28,d*.28)
         const q=road.at(state.s+d,offset),body=box(q.x,q.z,q.yaw)
         for(const b of others){
           if(abs(b.x-q.x)>18||abs(b.z-q.z)>18)continue
           const cross=abs(cos(b.yaw-q.yaw))<.68
           if(gap(body,b)>.049&&(!cross||gap(body,b,d/cruise)>.28))continue
           let forward=b.vx*body.i-b.vz*body.j
           if(forward<0&&gap(body,b)>gap(self,b))continue
           if((b.x-self.x)*self.i-(b.z-self.z)*self.j<=.15)continue
           if(d<room){room=d;blocked=b}
           // Leave enough room for a smooth lane change when a queue
           // starts moving. Never creep into the bumper while waiting.
           const here=road.sample(state.s)
           const spacing=max(here.extra,here.shoulder)>2&&forward<2.5?10.5:2.1
           speed=min(speed,max(0,forward)+max(0,d-spacing)*2.5)
         }
         if(blocked)break
       }
     }
     // A small correction of steering can open a way forward beside the
     // rear quarter of another vehicle. Test it before declaring a stop.
     // When already alongside another car, complete the pass before merging.
     if(blocked&&abs((blocked.x-self.x)*self.j+(blocked.z-self.z)*self.i)>1.86&&
        (blocked.x-self.x)*self.i-(blocked.z-self.z)*self.j<4.7)speed=cruise
     let budget=min(remaining,speed*dt)
     // Use a sub-metre swept path even at x5 and on low frame rates.
     while(budget>.00001){
       const ds=min(.39,budget),at=state.s+ds
       let lane=road.sample(at)
       let target=clamp(state.pass,-lane.extra,lane.shoulder)
       if(road.total-at<8)target=0
       let desired=clamp(target-state.offset,-ds*.28,ds*.28)
       let found=false,obstacle=null
       // If the merge is no longer clear, hold the passing lane. Do not
       // steer the rear of the car into a taxi which has just caught up.
       // A turn can narrow the lane before the rear bumper has passed.
       // Use its remaining width to finish the manoeuvre, even when
       // there is no longer a full second lane to start a new pass.
       const inner=max(0,lane.lane-1.12),outer=lane.lane>0?.76:0
       const low=min(state.offset,-lane.extra,-inner),high=max(state.offset,lane.shoulder,outer)
       const tries=[desired,0,-ds*.18,ds*.18,-ds*.31,ds*.31,-ds*.48,ds*.48]
       const axis=road.at(at)
       const test=(dx,hold)=>{
         const x=axis.x+dx*cos(axis.yaw),z=axis.z+dx*sin(axis.yaw)
         const yaw=axis.yaw+atan2(dx-state.offset,ds)
         const turn=axis.turnBack ? .96 : .36
         const heading=hold?state.yaw:state.yaw+clamp(wrap(yaw-state.yaw),-ds*turn,ds*turn)
         const probe=box(x,z,heading)
         for(const b of others){
           if(abs(b.x-x)>11||abs(b.z-z)>11)continue
           let g=gap(probe,b)
           const pad=b.speed>.4 ? .235 : .065
           if(g<pad&&g<gap(self,b)+.00001||g<1.5&&!sweptClear(initial,probe,b,.06)){obstacle=obstacle||b;return false}
         }
         p={...axis,x,z};self=probe;state.yaw=heading;state.offset=dx
         return true
       }
       for(const change of tries){
         let dx=clamp(state.offset+change,low,high)
         if(test(dx,false)||test(dx,true)){found=true;break}
       }
       if(!found){contact=obstacle;break}
       state.s=at;budget-=ds;actual+=ds
     }
     if(actual>0){
       tail.push(oldPose)
       while(tail.length>1&&(tail[0].s<state.s-5||tail.length>120))tail.shift()
     }
     state.index=p.index||1
     state.speed=dt>0?actual/dt:0
     state.ending=road.total-state.s<.001
     state.blocked=contact||blocked
     state.held=state.speed<.45&&!state.ending?state.held+dt:0
     return {x:p.x,z:p.z,yaw:state.yaw,speed:state.speed,meters:actual,end:state.ending}
   }
   return Object.assign(state,{advance})
 }
 return {islandPath,plan,box,gap,nearby,ribbon}
})()
