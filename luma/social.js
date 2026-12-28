// Luma social client. Public browser key only. Read setup.sql for the database policies.
import {default as sdk} from './supabase.js';
const endpoint = "https://tjohzgssrvqubfptomeq.supabase.co";
const apiKey = "sb_publishable_ERyxo1eMrTXjXdKg3mTq6w_l0ysTOtm";
const returnURL = 'https://nicocamarao.github.io/luma-digi-arcade/luma/';
const prefix = 'luma.social.v1.';
const pointsByKey = Object.freeze({first:10, task:25, three:50});
const slug = /^[a-zA-Z0-9_-]{1,80}$/;
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const id = () => crypto.randomUUID?.() || '10000000-1000-4000-8000-100000000000'.replace(/[018]/g,c=>
  (+c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> (+c/4)).toString(16));
const tab = id();
const read = (key, fallback) => {
  try {return JSON.parse(localStorage.getItem(prefix+key)) ?? fallback;} catch {return fallback;}
};
function write(key,value) {
  try {localStorage.setItem(prefix+key,JSON.stringify(value)); return true;} catch {return false;}
}
function list(key) {
  const data=read(key,[]);
  return Array.isArray(data) ? data : [];
}
function clean(value) {
  return typeof value==='string' ? value.replace(/[\u0000-\u0008\u000b-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g,'').trim() : '';
}
function nickname(value) {
  const n=clean(value).replace(/\s+/g,' ');
  return n.length>=2 && n.length<=24 ? n : '';
}
function check(condition,message) {if (!condition) throw new Error(message);}
function bodyText(value,max,label) {
  const s=clean(value);
  check(s && s.length<=max, label+' must have 1–'+max+' characters.');
  return s;
}
const guest = nickname(read('guest.name','')) || 'Player '+tab.slice(0,4).toUpperCase();
write('guest.name',guest);
const state = {
  name:guest, user:null, auth:'checking', emailEnabled:false,
  room:null, chat:'offline', people:[], messages:[],
  forum:'local', posts:[], rewards:[], sync:'local', error:''
};
const listeners=new Set();
function emit(kind) {
  for(const fn of listeners) {
    try {fn(state,kind);} catch(e) {console.error('Luma view failed',e);}
  }
}
function on(fn) {listeners.add(fn); fn(state,'init'); return ()=>listeners.delete(fn);}
function warn(message) {state.error=message; emit('error');}
const sb=sdk.createClient(endpoint,apiKey,{
  auth:{flowType:'pkce',storageKey:'luma-auth-v1',detectSessionInUrl:false},
  realtime:{timeout:14000}
});
function account(){return state.user?.id || 'guest';}
function storageKey(suffix){return account()+'.'+suffix;}
function cachedRewards(...groups) {
  const merged=new Map();
  for(const list of groups) for(const r of list) {
    if(!r || typeof r.game!=='string' || !slug.test(r.game) || !Object.hasOwn(pointsByKey,r.key)
       || !Number.isSafeInteger(r.at) || r.at<0 || r.at>Date.now()+86400000) continue;
    const key=r.game+'|'+r.key;
    if(!merged.has(key)) merged.set(key,{game:r.game,key:r.key,points:pointsByKey[r.key],at:r.at});
  }
  return [...merged.values()].sort((a,b)=>b.at-a.at);
}
state.rewards=cachedRewards(list('guest.rewards'));

async function settings(){
  try {
    const res=await fetch(endpoint+'/auth/v1/settings',{headers:{apikey:apiKey},signal:AbortSignal.timeout(15000)});
    if(!res.ok) throw new Error();
    const data=await res.json();
    state.auth=data.external?.google?'ready':'disabled';
    state.emailEnabled=!!data.external?.email;
  } catch {state.auth='offline'; state.emailEnabled=false;}
  emit('profile');
}
function rememberPage() {
  try {sessionStorage.setItem(prefix+'return',location.hash);} catch {}
}
function restorePage() {
  let path='';
  try {path=sessionStorage.getItem(prefix+'return')||'';sessionStorage.removeItem(prefix+'return');} catch {}
  if(/^#[^\s]{1,180}$/.test(path)) location.hash=path;
}
async function login(){
  if (state.auth!=='ready') await settings();
  check(state.auth==='ready',state.auth==='disabled'?'Google sign-in is not enabled yet. Use email or play as a guest.':'Sign-in is offline. Please try again in a moment.');
  rememberPage();
  const {error}=await sb.auth.signInWithOAuth({provider:'google',options:{redirectTo:returnURL}});
  check(!error,'Could not start Google sign-in. Please try again.');
}
async function email(address){
  address=clean(address);
  check(address.length<=254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address),'Enter a valid email address.');
  if(!state.emailEnabled) await settings();
  check(state.emailEnabled,'Email sign-in is unavailable right now.');
  rememberPage();
  const {error}=await sb.auth.signInWithOtp({email:address,options:{emailRedirectTo:returnURL}});
  check(!error,error?.status===429?'Please wait before requesting another link.':'Could not send a sign-in link. Please try later.');
}
async function verify(address,code) {
  const token=clean(code);
  check(/^\d{6,10}$/.test(token),'Enter the numeric code from your email.');
  const {error}=await sb.auth.verifyOtp({type:'email',email:clean(address),token});
  check(!error,'The sign-in code is invalid or expired.');
  restorePage();
}
async function logout(){
  const {error}=await sb.auth.signOut({scope:'local'});
  check(!error,'Could not sign out. Please reconnect and try again.');
  applySession(null);
}

let syncTask=null, accountVersion=0, nameRevision=0;
function applySession(user) {
  if ((user?.id||null)===(state.user?.id||null)) return;
  accountVersion++;
  state.sync='local';
  state.user=null;
  if(user) {
    // Avoid broadcasting the account email, full name, profile URL or account ID.
    const meta=user.user_metadata||{};
    let avatar='';
    try {
      const u=new URL(meta.avatar_url || meta.picture);
      if (u.protocol==='https:' && /(^|\.)googleusercontent\.com$/.test(u.hostname)) avatar=u.href;
    } catch {}
    state.user={id:user.id,name:'',avatar};
    state.name=nickname(read(storageKey('name'),'')) || nickname(meta.luma_v1?.name) || nickname(read('guest.name','')) || guest;
    state.user.name=state.name;
    state.rewards=cachedRewards(list(storageKey('rewards')),list('guest.rewards'),unpack(meta.luma_v1?.earned));
    if(write(storageKey('rewards'),state.rewards)) write('guest.rewards',[]);
  } else {
    state.name=nickname(read('guest.name','')) || guest;
    state.rewards=cachedRewards(list('guest.rewards'));
  }
  emit('profile'); emit('rewards'); refreshPresence();
  if(user) scheduleSync();
}
function scheduleSync() {
  if(!state.user) return;
  clearTimeout(syncTask);
  syncTask=setTimeout(syncAccount,100);
}
// Compact profile backup for projects that have Auth but no Luma tables.
// These are personal progress markers, never a source of permissions or balances.
const badges=['first','task','three'];
function pack(rows) {
  const days=new Map();
  for(const r of rows) {
    const values=days.get(r.game) || ['','',''];
    values[badges.indexOf(r.key)]=Math.floor(r.at/86400000).toString(36);
    days.set(r.game,values);
  }
  return [...days.keys()].sort().map(game=>game+':'+days.get(game).join(':')).join(',');
}
function unpack(value) {
  if(typeof value!=='string' || value.length>2350) return [];
  const all=[];
  for(const row of value.split(',')) {
    const [game,...days]=row.split(':');
    if(!slug.test(game) || days.length!==3) continue;
    days.forEach((day,i)=>{
      if(/^[a-z0-9]{1,5}$/.test(day)) all.push({game,key:badges[i],at:parseInt(day,36)*86400000});
    });
  }
  return all;
}
async function profileBackup(version,revision) {
  const {data,error}=await sb.auth.getUser();
  if(error || version!==accountVersion || data.user?.id!==account()) return false;
  const backup=data.user.user_metadata?.luma_v1;
  const cloud=unpack(backup?.earned);
  const merged=cachedRewards(state.rewards,cloud);
  if(merged.length!==state.rewards.length) {
    state.rewards=merged;
    write(storageKey('rewards'),merged); emit('rewards');
  }
  const pending=read(storageKey('namePending'),false);
  const remote=nickname(backup?.name);
  if(remote && !pending && revision===nameRevision && remote!==state.name) {
    state.name=state.user.name=remote;
    write(storageKey('name'),remote); refreshPresence(); emit('profile');
  }
  const earned=pack(merged);
  if(earned.length>2200) return false;
  if((earned && earned!==backup?.earned) || pending) {
    if(version!==accountVersion || revision!==nameRevision) return false;
    const result=await sb.auth.updateUser({data:{luma_v1:{name:state.name,earned}}});
    if(result.error || version!==accountVersion) return false;
    if(revision===nameRevision) write(storageKey('namePending'),false);
  }
  return true;
}
async function syncAccount(){
  if(!state.user) return;
  const version=accountVersion, revision=nameRevision;
  let success=false;
  try {
    const [profile,earned]=await Promise.all([
      sb.from('luma_profiles').select('name').limit(1).abortSignal(AbortSignal.timeout(9000)),
      sb.from('luma_rewards').select('game,key,points,at').abortSignal(AbortSignal.timeout(9000))
    ]);
    if(version!==accountVersion) return;
    if(profile.error?.code==='PGRST205' || earned.error?.code==='PGRST205') {
      success=await profileBackup(version,revision);
    } else {
    if(profile.error || earned.error) throw new Error();
    const oldName=nickname(profile.data[0]?.name);
    if(oldName && revision===nameRevision && !read(storageKey('namePending'),false) && oldName!==state.name) {
      state.name=state.user.name=oldName;
      write(storageKey('name'),state.name); refreshPresence(); emit('profile');
    } else if (!oldName || read(storageKey('namePending'),false)) {
      const res=await sb.from('luma_profiles').upsert({name:state.name},{onConflict:'owner_id'}).abortSignal(AbortSignal.timeout(9000));
      if(version!==accountVersion) return;
      if(res.error) throw new Error();
      if(revision===nameRevision) write(storageKey('namePending'),false);
    }
    const cloud=cachedRewards(earned.data);
    const merged=cachedRewards(cloud,state.rewards);
    const missing=merged.filter(r=>!cloud.some(c=>c.game===r.game && c.key===r.key));
    if(JSON.stringify(merged)!==JSON.stringify(state.rewards)) {
      state.rewards=merged;
      write(storageKey('rewards'),merged); emit('rewards');
    }
    if(missing.length) {
      const values=missing.map(({game,key,at})=>({game,key,at}));
      const res=await sb.from('luma_rewards').upsert(values,{onConflict:'owner_id,game,key',ignoreDuplicates:true}).abortSignal(AbortSignal.timeout(9000));
      if(res.error) throw new Error();
    }
    success=true;
    }
  } catch { /* The account cache remains usable without the optional tables. */ }
  if(version===accountVersion && state.sync!==(success?'cloud':'local')) {
    state.sync=success?'cloud':'local'; emit('profile'); emit('rewards');
  }
}
async function setName(value) {
  const name=nickname(value);
  check(name,'Choose a name with 2–24 characters.');
  nameRevision++;
  state.name=name;
  if(!write(storageKey('name'),name)) warn('Your name is available for this tab only.');
  if(state.user) {
    state.user.name=name;
    write(storageKey('namePending'),true);
    scheduleSync();
  }
  refreshPresence(); emit('profile');
}
async function award(game,key,points) {
  check(typeof game==='string' && slug.test(game) && Object.hasOwn(pointsByKey,key) && pointsByKey[key]===points,'Unknown achievement.');
  const all=cachedRewards(state.rewards,list(storageKey('rewards')));
  if(all.some(r=>r.game===game && r.key===key)) return false;
  state.rewards=[{game,key,points,at:Date.now()},...all];
  if(!write(storageKey('rewards'),state.rewards)) warn('Storage is full. This prize is available for this tab only.');
  emit('rewards'); scheduleSync();
  return true;
}
addEventListener('storage',({key})=>{
  if(key===prefix+storageKey('rewards')) {
    state.rewards=cachedRewards(state.rewards,list(storageKey('rewards'))); emit('rewards');
  }
  if(key===prefix+storageKey('name')) {
    const name=nickname(read(storageKey('name'),''));
    if(name && name!==state.name) {
      state.name=name;
      if(state.user) state.user.name=name;
      refreshPresence(); emit('profile');
    }
  }
});

let room=null, lastMessage=0;
function refreshPresence() {
  if(room && state.chat==='live') room.track({name:state.name}).catch(()=>{});
}
function message(value,mine=false) {
  if (!value || typeof value.id!=='string' || !uuid.test(value.id) || !nickname(value.name) ||
      !clean(value.body) || value.body.length>300 || state.messages.some(m=>m.id===value.id)) return;
  const {id,name,body}=value;
  state.messages=[...state.messages.slice(-79),{id,name:nickname(name),body:clean(body),at:Date.now(),mine}];
  emit('room');
}
async function join(game) {
  check(game===null || (typeof game==='string' && slug.test(game)),'Unknown game room.');
  if(game===state.room && (game===null || state.chat!=='offline')) return;
  const old=room;
  room=null;
  state.room=game;state.messages=[];state.people=[];
  state.chat=game?'connecting':'offline'; emit('room');
  if(old) sb.removeChannel(old).catch(()=>{});
  if(!game) return;
  const channel=room=sb.channel('luma.v1.game.'+game,{
    config:{broadcast:{self:false,ack:true},presence:{key:tab}}
  });
  channel.on('presence',{event:'sync'},()=>{
    if(room!==channel) return;
    const people=[];
    for(const [id,entries] of Object.entries(channel.presenceState())) {
      const name=nickname(entries.at(-1)?.name);
      if(name && uuid.test(id)) people.push({id,name});
    }
    state.people=people;
    emit('room');
  }).on('broadcast',{event:'message'},({payload})=>{
    if(room===channel) message(payload);
  }).subscribe(status=>{
    if(room!==channel) return;
    state.chat=status==='SUBSCRIBED'?'live':'offline';
    if(state.chat==='live') refreshPresence();
    else state.people=[];
    emit('room');
  });
}
async function send(value) {
  const body=bodyText(value,300,'Message');
  check(room && state.chat==='live','Chat is reconnecting. Please try again shortly.');
  check(Date.now()-lastMessage>=700,'Wait a second before sending another message.');
  lastMessage=Date.now();
  const channel=room;
  const data={id:id(),body,name:state.name};
  const status=await channel.send({type:'broadcast',event:'message',payload:data});
  check(status==='ok','Message could not be delivered. Please try again.');
  if(room===channel) message(data,true);
}

// Until the optional database migration is installed, public discussions travel over
// the same Realtime project as the games. Offline drafts never leave this browser.
const columns='id,board,parent,name,title,body,at';
let forumConnected=false, persist=false, checking=false, lastPost=0, refreshTimer=0;
const mine=new Set(list('ownPosts').filter(x=>typeof x==='string' && uuid.test(x)));
function forumPost(p) {
  if(!p || typeof p.id!=='string' || !uuid.test(p.id) || typeof p.board!=='string' || !slug.test(p.board) ||
    !(p.parent===null || (typeof p.parent==='string' && uuid.test(p.parent) && p.parent!==p.id)) ||
    !nickname(p.name) || !clean(p.body) || p.body.length>1600 ||
    (!p.parent && (!clean(p.title) || p.title.length>100)) ||
    !Number.isSafeInteger(p.at) || p.at<0 || p.at>Date.now()+300000) return null;
  return {id:p.id,board:p.board,parent:p.parent,name:nickname(p.name),title:p.parent?'':clean(p.title),
    body:clean(p.body),at:p.at,mine:mine.has(p.id),localOnly:p.localOnly===true};
}
function feed(...groups) {
  const byId=new Map();
  for (const rows of groups) for(const row of rows) {
    const p=forumPost(row);
    if(p && !byId.has(p.id)) byId.set(p.id,p);
  }
  return [...byId.values()].sort((a,b)=>b.at-a.at).slice(0,400);
}
state.posts=feed(list('forum'));
function saveFeed() {
  if(!write('forum',state.posts) && !write('forum',state.posts.slice(0,40))) {
    warn('Browser storage is full. This forum is available for this tab only.');
  }
  emit('forum');
}
function updateForum() {
  const status=persist?'cloud':forumConnected?'live':'local';
  if(status!==state.forum) {state.forum=status; emit('forum');}
}
function requestRefresh() {
  if(refreshTimer) return;
  refreshTimer=setTimeout(()=>{refreshTimer=0; refreshForum();},450);
}
async function refreshForum() {
  if(checking) return;
  checking=true;
  try {
    const {data,error}=await sb.from('luma_posts').select(columns).order('at',{ascending:false}).limit(400).abortSignal(AbortSignal.timeout(9000));
    if(error) {
      if(error.code==='PGRST205') persist=false;
      if(persist) {state.forum='local';emit('forum');}
      else updateForum();
      return;
    }
    persist=true;
    const next=feed(data,state.posts.filter(p=>p.localOnly));
    if(JSON.stringify(next)!==JSON.stringify(state.posts)) {state.posts=next;saveFeed();}
    updateForum();
  } catch {if(persist){state.forum='local';emit('forum');}}
  finally {checking=false;}
}
const forum=sb.channel('luma.v1.forums',{config:{broadcast:{self:false,ack:true}}});
function broadcast(event,payload) {
  return forum.send({type:'broadcast',event,payload}).catch(()=>'error');
}
let lastHistory=0;
forum.on('broadcast',{event:'changed'},()=>{if(persist) requestRefresh();})
  .on('broadcast',{event:'ask'},({payload})=>{
    if(persist || !payload || !uuid.test(payload.tab) || Date.now()-lastHistory<15000) return;
    const rows=state.posts.filter(p=>!p.localOnly).slice(0,18);
    if(!rows.length) return;
    lastHistory=Date.now();
    // A reply can be newer than the top-level thread. Include its context.
    for(const row of [...rows]) {
      const root=state.posts.find(p=>!p.localOnly && p.id===row.parent);
      if(root && !rows.includes(root)) rows.push(root);
    }
    broadcast('history',{target:payload.tab,rows});
  }).on('broadcast',{event:'history'},({payload})=>{
    if(persist || payload?.target!==tab || !Array.isArray(payload.rows)) return;
    const next=feed(state.posts,payload.rows.slice(0,36).filter(p=>!p?.localOnly));
    if(next.length!==state.posts.length) {state.posts=next;saveFeed();}
  }).on('broadcast',{event:'post'},({payload})=>{
    if(persist || payload?.localOnly) return;
    const p=forumPost(payload);
    if(p && !state.posts.some(r=>r.id===p.id)) {state.posts=feed(state.posts,[p]);saveFeed();}
  }).subscribe(status=>{
    forumConnected=status==='SUBSCRIBED';
    updateForum();
    if(forumConnected && !persist) broadcast('ask',{tab});
  });
async function post({board,parent=null,title='',body}) {
  check(typeof board==='string' && slug.test(board),'Choose a board.');
  const root=parent && state.posts.find(p=>p.id===parent && p.board===board && !p.parent);
  check(parent===null || root,'Choose a thread on this board.');
  const data={id:id(),board,parent,name:state.name,
    title:parent?'':bodyText(title,100,'Title'),body:bodyText(body,1600,'Post')};
  check(Date.now()-lastPost>=1000,'Please wait before posting again.');
  lastPost=Date.now();
  let entry={...data,at:Date.now()};
  if(root?.localOnly) entry.localOnly=true;
  else if(persist) {
    check(state.user,'Sign in to publish a post.');
    const {data:row,error}=await sb.from('luma_posts').insert(data).select(columns).single().abortSignal(AbortSignal.timeout(12000));
    check(!error,error?.message?.includes('wait')?'Please wait a minute before posting again.':'Could not publish. Check your connection and try again.');
    entry=row;
    if(forumConnected) broadcast('changed',{});
  } else if(forumConnected) {
    entry.localOnly=(await broadcast('post',entry))!=='ok';
    if(entry.localOnly) warn('The post was saved on this device only.');
  } else entry.localOnly=true;
  mine.add(entry.id);write('ownPosts',[...mine].slice(-400));
  state.posts=feed([entry],state.posts);
  saveFeed();
  return state.posts.find(p=>p.id===entry.id);
}

async function initAuth(){
  const query=new URLSearchParams(location.search), hash=new URLSearchParams(location.hash.slice(1));
  const code=query.get('code');
  const failed=query.has('error') || hash.has('error');
  if(code || failed) {
    // No tokens or return addresses from the URL are accepted by the router.
    history.replaceState(null,'',location.pathname);
    if(code && !failed) {
      const {data,error}=await sb.auth.exchangeCodeForSession(code);
      if(!error) applySession(data.user);
      else warn('Sign-in link expired. Request a new link and open it in this browser.');
    } else warn('Sign-in was canceled or unavailable. You can keep playing as a guest.');
    restorePage();
  }
  const {data}=await sb.auth.getSession();
  applySession(data.session?.user);
  sb.auth.onAuthStateChange((_event,session)=>{
    // Schedule work outside the auth lock.
    setTimeout(()=>applySession(session?.user),0);
  });
}
settings();
initAuth().catch(()=>warn('Could not restore sign-in. You can keep playing as a guest.'));
refreshForum();
addEventListener('online',()=>{settings(); refreshForum(); scheduleSync();});
addEventListener('pageshow',e=>{if(e.persisted){refreshForum();scheduleSync();}});
document.addEventListener('visibilitychange',()=>{if(!document.hidden && persist) refreshForum();});
setInterval(()=>{if(!document.hidden && persist && !forumConnected) refreshForum();},45000);

export const social = {state,on,join,send,setName,login,logout,email,verify,post,award};
