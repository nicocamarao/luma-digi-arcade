// Compatibility layer for the Bloques games embedded in Luma. Only world
// games connect to Realtime. Chat, profile and award ownership stay in Luma.
const frame = window.frameElement;
const room = frame?.lumaRoom;
const game = frame?.dataset.lumaGame;
const saveKey = /^[a-z0-9_-]{1,80}$/i.test(game || '') ? 'luma.arcade.v1.' + game : null;
const signals = document.documentElement.dataset;
const id = crypto.randomUUID();
const validId = s => typeof s === 'string' && /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(s);
const points = n => Number.isSafeInteger(n) && n > 0 && n <= 10000000 ? n : 0;
const reactions = new Set(['👋', '✨', '💛', '🔥', '😂', '🎉']);
const worlds = new Set(['mundo-fiuma', 'mundo-fiuma-2', 'mundo-fiuma-3',
  'mundo-numberblocks-2', 'mundo-numberblocks-3', 'huntrix-modo-historia']);

// The legacy renderer interpolates names into HTML and SVG initials. Do not
// forward image URLs, arbitrary fields, markup or unpaired UTF-16 surrogates.
function nickname(value) {
  const text = typeof value === 'string' ? value.slice(0, 24) : '';
  return text.replace(/[^\p{L}\p{N}\p{M} _.-]/gu, '').replace(/[\ud800-\udfff]/g, '')
    .replace(/ +/g, ' ').trim() || 'Player';
}
function person(sessionId, name) {
  const safe = nickname(name);
  return {sessionId, nickname:safe, normalized:safe.toLowerCase(), photoDataUrl:'', online:true};
}

let me = person(id, room?.state.name);
const profileListeners = new Set(), playerListeners = new Set(), boardListeners = new Set();
let peers = new Map(), position = {}, scene = '', reactionsSent = 0;
let client, channel, connected = false, pending, prevSent = 0;
let unsubscribe, conversation;
const emit = (listeners, value) => listeners.forEach(fn => fn(value));
function watch(listeners, callback, value) {
  listeners.add(callback);
  callback(value);
  return () => listeners.delete(callback);
}
function players() {
  return [{...me, ...position, worldScene:scene, score:reactionsSent}, ...peers.values()];
}
function rankings() {
  return players().filter(p => p.score > 0).sort((a,b) => b.score-a.score).slice(0,10);
}
function redraw() {
  emit(playerListeners, players());
  if (boardListeners.size) emit(boardListeners, rankings());
}

export async function bootstrapProfile() {
  if (!unsubscribe && room) {
    unsubscribe = room.on(state => {
      if (nickname(state.name) !== me.nickname) {
        me = person(id, state.name);
        emit(profileListeners, me);
        redraw();
        track();
      }
      if (state.room === game) conversation?.(state);
    });
  }
  return me;
}
export const onProfileChange = fn => watch(profileListeners, fn, me);
export const listActivePeople = fn => watch(playerListeners, fn, players());
export const watchLeaderboard = (_, fn) => watch(boardListeners, fn, rankings());

// A fresh document has no signals even if it contains an old personal best.
function readSave() {
  try { return (saveKey && JSON.parse(localStorage.getItem(saveKey))) || {}; }
  catch { return {}; }
}
function store(data) {
  try {
    if (!saveKey) return false;
    localStorage.setItem(saveKey, JSON.stringify(data));
    return true;
  } catch { return false; }
}
export async function recordScore(gameId, score, meta = {}) {
  // The two Numberblocks boards call recordScore only after all pairs
  // are matched, including wins where the move penalty left zero points.
  if (gameId === 'memory-numberblocks' || gameId === 'memory-numberblocks-dificil') {
    signals.lumaWin = '1';
  }
  if (!points(score)) return;
  if (gameId === 'mundo-fiuma-3') {
    // A reaction sent during the game's movement cooldown can reach this
    // callback without a corresponding heartbeat. Keep only known emoji
    // and the selected peer's ID, never the free-form score description.
    const target = document.querySelector('.fiuma3-player.selected')?.dataset.session;
    const emoji = typeof meta.details === 'string' && meta.details.split(' ', 1)[0];
    if (peers.has(target) && reactions.has(emoji)) {
      Object.assign(position, {reactionEmoji:emoji, reactionTargetSessionId:target,
        reactionUntil:Date.now()+3200});
    }
    reactionsSent++;
    score = reactionsSent;
    redraw();
    broadcast();
  }
  signals.lumaScore = String(Math.max(Number(signals.lumaScore || 0), score));
  store({last:score, best:Math.max(points(readSave().best), score)});
}
// The classic memory games accept null as a signed-out player.
export function watchUser(callback) {
  callback(null);
  return () => {};
}
export async function saveGameStats(_, stats = {}) {
  if (!stats.completed) return false;
  signals.lumaWin = '1';
  const lastMoves = points(stats.lastMoves), lastTime = points(stats.lastTime);
  const old = readSave();
  return store({lastMoves, lastTime, bestMoves:Math.min(points(old.bestMoves) || lastMoves, lastMoves),
    bestTime:Math.min(points(old.bestTime) || lastTime, lastTime)});
}

// Only the public game room is supported. Never turn private text into
// a public send. The original Fiuma feed escapes message text itself.
export function watchConversation(thread, fn) {
  if (thread?.kind !== 'general' || !room) return () => {};
  let last;
  const input = document.querySelector('#fiuma-input');
  const button = document.querySelector('#fiuma-form button');
  conversation = state => {
    if (button) button.disabled = state.chat !== 'live';
    if (input) input.placeholder = state.chat === 'live' ? 'Public game chat' : 'Chat is offline';
    if (last === state.messages) return;
    last = state.messages;
    fn(last.filter(m => typeof m?.body === 'string' && m.body.length <= 300).map(m => {
      const senderNickname = nickname(m.name);
      const matches = [...peers.values()].filter(p => p.nickname === senderNickname);
      return {senderNickname, createdAt:m.at, text:m.body,
        senderSessionId:m.mine ? id : matches.length === 1 ? matches[0].sessionId : ''};
    }));
  };
  conversation(room.state);
  return () => { conversation = null; };
}
export async function sendMessage(thread, _, text) {
  if (!room || room.state.room !== game || thread?.kind !== 'general') return;
  try { await room.send(text); }
  catch {
    // The old submit handler clears the input when the promise resolves.
    setTimeout(() => {
      const input = document.querySelector('#fiuma-input');
      if (!input) return;
      if (!input.value) input.value = text;
      input.setCustomValidity('Message not sent. Try again in a moment.');
      input.reportValidity();
      input.setCustomValidity('');
    }, 0);
  }
}

// Presence declares membership. Throttled broadcasts move only existing
// peers in this game. Repaint locally even offline and never await a socket.
function coordinates(data) {
  const {worldX, worldY} = data;
  if (!Number.isFinite(worldX) || !Number.isFinite(worldY) ||
      Math.abs(worldX) > 1000000 || Math.abs(worldY) > 1000000) return null;
  const pos = {worldX, worldY};
  const {reactionEmoji, reactionTargetSessionId, reactionUntil} = data;
  if (scene === 'mundo-fiuma-3' && reactions.has(reactionEmoji) && validId(reactionTargetSessionId)
      && Number.isSafeInteger(reactionUntil) && reactionUntil > Date.now()) {
    Object.assign(pos, {reactionEmoji, reactionTargetSessionId,
      reactionUntil:Math.min(Date.now()+3200, reactionUntil)});
  }
  return pos;
}
const packet = () => ({sessionId:id, ...position, score:reactionsSent});
function track() {
  if (connected) channel.track({...packet(), nickname:me.nickname}).catch(() => {});
}
function broadcast() {
  if (!connected || !peers.size || pending) return;
  pending = setTimeout(() => {
    pending = null;
    if (!connected || !peers.size) return;
    prevSent = Date.now();
    channel.send({type:'broadcast', event:'move', payload:packet()}).catch(() => {});
  }, Math.max(0, 240 - (Date.now() - prevSent)));
}
function syncPeers() {
  const next = new Map();
  for (const [key, entries] of Object.entries(channel.presenceState())) {
    if (key === id || !validId(key) || !Array.isArray(entries)) continue;
    const row = entries.at(-1);
    if (!row || row.sessionId !== key || typeof row.nickname !== 'string') continue;
    const previous = peers.get(key) || {...coordinates(row), score:points(row.score)};
    next.set(key, {...previous, ...person(key, row.nickname), worldScene:scene});
    if (next.size >= 80) break;
  }
  peers = next;
  redraw();
  broadcast(); // Newly joined players need the current position of stationary players.
}
function receive({payload}) {
  const peer = peers.get(payload?.sessionId);
  if (!peer) return;
  const pos = coordinates(payload);
  if (!pos) return;
  Object.assign(peer, pos, {score:points(payload.score)});
  redraw();
}
async function connect() {
  if (!saveKey || !room || !frame.isConnected) return;
  const {default:sdk} = await import('./supabase.js');
  if (!frame.isConnected || channel) return;
  client = sdk.createClient('https://tjohzgssrvqubfptomeq.supabase.co',
    'sb_publishable_ERyxo1eMrTXjXdKg3mTq6w_l0ysTOtm', {
      auth:{storageKey:'luma-world', persistSession:false, autoRefreshToken:false, detectSessionInUrl:false}
    });
  const active = channel = client.channel('luma.v1.world.' + game, {
    config:{broadcast:{self:false}, presence:{key:id}}
  });
  active.on('presence', {event:'sync'}, () => { if (channel === active) syncPeers(); })
    .on('broadcast', {event:'move'}, event => { if (channel === active) receive(event); })
    .subscribe(status => {
      if (channel !== active) return;
      connected = status === 'SUBSCRIBED';
      if (connected) track();
      else { peers.clear(); redraw(); }
    });
}
function disconnect() {
  clearTimeout(pending);
  pending = null;
  connected = false;
  const old = channel;
  channel = null;
  if (old) client.removeChannel(old).catch(() => {});
  peers.clear();
  unsubscribe?.();
  unsubscribe = null;
}
addEventListener('pagehide', disconnect);
addEventListener('pageshow', e => {
  if (e.persisted && scene) {
    bootstrapProfile();
    connect().catch(() => {});
  }
});

let movementInput = false;
function moving(e) {
  if (e.isTrusted && (e.key?.startsWith('Arrow') || e.target?.closest?.('[data-move]'))) movementInput = true;
}
addEventListener('pointerdown', moving, true);
addEventListener('click', moving, true);
addEventListener('keydown', moving, true);
export async function setPresenceHeartbeat(_, options = {}) {
  if (options.online === false) return;
  if (!worlds.has(options.worldScene) || (scene && options.worldScene !== scene)) return;
  const first = !scene;
  scene = options.worldScene;
  const pos = coordinates(options);
  if (!pos) return;
  // Fiuma 2 settles six pixels under gravity on load. Only count player input.
  const changed = pos.worldX !== position.worldX || pos.worldY !== position.worldY;
  if (movementInput && scene.startsWith('mundo-fiuma') && changed &&
      (scene !== 'mundo-fiuma-2' || pos.worldX !== 214 || pos.worldY < 575)) signals.lumaMoved = '1';
  if (!changed && !pos.reactionEmoji) return;
  position = pos;
  redraw();
  if (first) {
    // Fiuma 2's original action implies a private conversation.
    const direct = document.querySelector('#fiuma2-popup-chat');
    if (direct) direct.style.display = 'none';
    connect().catch(() => {});
  }
  broadcast();
}
