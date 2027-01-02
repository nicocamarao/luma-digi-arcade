// Profiles and prizes stay in this browser. Only public chat and discussions use Supabase.
import {readProfile, saveName, saveAward, subscribeProfile} from './profile.js?v=orilla-0101';
import {default as sdk} from './supabase.js';
const endpoint = "https://tjohzgssrvqubfptomeq.supabase.co";
const apiKey = "sb_publishable_ERyxo1eMrTXjXdKg3mTq6w_l0ysTOtm";
const prefix = 'luma.social.v1.';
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

// Never accept a session from an old callback or include its query string in game links.
const params=new URLSearchParams(location.search);
if(params.has('code') || params.has('error') || /^#(access_token|error)=/.test(location.hash)) {
  history.replaceState(null,'',location.pathname);
}
const profile=readProfile();
const state = {
  name:profile.name, persisted:profile.persisted, rewards:profile.rewards,
  room:null, chat:'offline', people:[], messages:[],
  forum:'local', posts:[], error:''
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
  auth:{storageKey:'luma-public-v2',persistSession:false,autoRefreshToken:false,detectSessionInUrl:false},
  realtime:{timeout:14000}
});

function applyProfile(next) {
  const renamed=next.name!==state.name;
  const statusChanged=next.persisted!==state.persisted;
  const rewardsChanged=JSON.stringify(next.rewards)!==JSON.stringify(state.rewards);
  state.name=next.name;
  state.rewards=next.rewards;
  state.persisted=next.persisted;
  if(renamed) {refreshPresence();emit('room');}
  if(renamed||statusChanged) emit('profile');
  if(rewardsChanged||statusChanged) emit('rewards');
  if(statusChanged&&!state.persisted) warn('Storage is unavailable. Progress will last for this tab only.');
}
async function setName(value){
  const name=nickname(value);
  check(name,'Choose a name with 2–24 characters.');
  applyProfile(saveName(name));
}
async function award(game,key,points){
  return saveAward({game,key,points,at:Date.now()});
}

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


subscribeProfile(applyProfile);
// Read archived public threads. New discussions use Realtime and a browser cache.
// Do not grant anonymous clients database writes or rebroadcast private drafts.
const columns='id,board,parent,name,title,body,at';
let forumConnected=false, checking=false, lastPost=0;
const mine=new Set(list('ownPosts').filter(x=>typeof x==='string' && uuid.test(x)));
function forumPost(p) {
  if(!p || typeof p.id!=='string' || !uuid.test(p.id) || typeof p.board!=='string' || !slug.test(p.board) ||
    !(p.parent===null || (typeof p.parent==='string' && uuid.test(p.parent) && p.parent!==p.id)) ||
    !nickname(p.name) || !clean(p.body) || p.body.length>1600 ||
    (!p.parent && (!clean(p.title) || p.title.length>100)) ||
    !Number.isSafeInteger(p.at) || p.at<0 || p.at>Date.now()+300000) return null;
  return {id:p.id,board:p.board,parent:p.parent,name:nickname(p.name),title:p.parent?'':clean(p.title),
    body:clean(p.body),at:p.at,mine:mine.has(p.id),localOnly:p.localOnly===true,live:p.live===true};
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
  const status=forumConnected?'live':'local';
  if(status!==state.forum) {state.forum=status; emit('forum');}
}
async function refreshForum() {
  if(checking) return;
  checking=true;
  try {
    const {data,error}=await sb.from('luma_posts').select(columns).order('at',{ascending:false}).limit(400).abortSignal(AbortSignal.timeout(9000));
    if(!error && data) {
      const next=feed(data,state.posts.filter(p=>p.localOnly||p.live));
      if(JSON.stringify(next)!==JSON.stringify(state.posts)) {state.posts=next;saveFeed();}
    }
  } catch {} finally {checking=false;}
}
const forum=sb.channel('luma.v2.forums',{config:{broadcast:{self:false,ack:true}}});
function broadcast(event,payload) {
  return forum.send({type:'broadcast',event,payload}).catch(()=>'error');
}
let lastHistory=0;
forum.on('broadcast',{event:'ask'},({payload})=>{
    if(!payload || !uuid.test(payload.tab) || Date.now()-lastHistory<15000) return;
    const rows=state.posts.filter(p=>p.live&&!p.localOnly).slice(0,18);
    if(!rows.length) return;
    lastHistory=Date.now();
    // A reply can be newer than the top-level thread. Include its context.
    for(const row of [...rows]) {
      const root=state.posts.find(p=>p.live && !p.localOnly && p.id===row.parent);
      if(root && !rows.includes(root)) rows.push(root);
    }
    broadcast('history',{target:payload.tab,rows});
  }).on('broadcast',{event:'history'},({payload})=>{
    if(payload?.target!==tab || !Array.isArray(payload.rows)) return;
    const next=feed(state.posts,payload.rows.slice(0,36).filter(p=>p?.live===true&&!p.localOnly));
    if(JSON.stringify(next)!==JSON.stringify(state.posts)) {state.posts=next;saveFeed();}
  }).on('broadcast',{event:'post'},({payload})=>{
    if(!payload?.live||payload.localOnly) return;
    const p=forumPost(payload);
    if(p && !state.posts.some(r=>r.id===p.id)) {state.posts=feed(state.posts,[p]);saveFeed();}
  }).subscribe(status=>{
    forumConnected=status==='SUBSCRIBED';
    updateForum();
    if(forumConnected) broadcast('ask',{tab});
  });
async function post({board,parent=null,title='',body}) {
  check(typeof board==='string' && slug.test(board),'Choose a board.');
  const root=parent && state.posts.find(p=>p.id===parent && p.board===board && !p.parent);
  check(parent===null || root,'Choose a thread on this board.');
  const data={id:id(),board,parent,name:state.name,
    title:parent?'':bodyText(title,100,'Title'),body:bodyText(body,1600,'Post')};
  check(Date.now()-lastPost>=1000,'Please wait before posting again.');
  lastPost=Date.now();
  let entry={...data,at:Date.now(),live:true};
  if(root?.localOnly) entry.localOnly=true;
  else if(forumConnected) {
    entry.localOnly=(await broadcast('post',entry))!=='ok';
    if(entry.localOnly) warn('The post was saved on this device only.');
  } else entry.localOnly=true;
  mine.add(entry.id);write('ownPosts',[...mine].slice(-400));
  state.posts=feed([entry],state.posts);
  saveFeed();
  return state.posts.find(p=>p.id===entry.id);
}


refreshForum();
addEventListener('online',refreshForum);
addEventListener('pageshow',e=>{if(e.persisted){refreshForum();applyProfile(readProfile());}});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)applyProfile(readProfile());});

export const social = {state,on,join,send,setName,post,award};
