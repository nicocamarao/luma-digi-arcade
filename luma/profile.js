// One profile per browser. The local copy has no expiry. Renew the scoped
// first-party cookie on visits and edits so either copy can restore the other.
import {games} from './catalog.js?v=orilla-0101';

const storageKey = 'luma.profile.v2';
const cookieKey = 'luma_profile_v2';
const path = new URL('.', location.href).pathname;
const ids = new Set(games.map(g => g.id));
// Append only. Stable tokens leave room for all badges in one cookie.
const cookieIds=["kiri","rally","kiri-feria","echoes","fruit-rush","montevideo-kiri","magic-blanket","gem-duel","danza-arte","kiri-friends","luna-friends","salus-abolla","mago-del-valle","digi-platform","infinity","paper-party","jardin-213","valley","bamboo","copos","tamers","heather","dragon-trail","animal-run","digi-sky","parque-luna","tower","digivolution","prado","sun","routes","flying-friends","digi-orders","snake-way","sunset","bonds","kingjr","digi-maze","digi-gems","digi-memory","digi-defense","digi-duel","digi-snake","digi-circuit","digi-tower","digi-fishing","bar-tv","colors","monse","muta","telecasa-ar","palmon","chronicles-ds-2","chronicles-ds","chronicles","luna-portal","tower-classic","namek","studio","cinelab","film-theory","ciberbit","values","kindness","monster-hunt","monster-mini","monster-ar","monster-logo","burger","helmet","gh-fusion","gh-ludo","gh-salta","gh-lucha","gh-tateti","gh-aventura","gh-memoria","gh-quien","gh-snake","canta","goku-sellos","amor-rpg","amor-fantasia","amor","huntrix","nb3","nb2","fiuma","fiuma2","fiuma3","sumquest","territorio","eco","tateti","copica","pianito","subida","carrera","clasifica","nbmemory","lombriz","torre","neon","puentes","dificil","memory","flash","atelier","nbjump","hallownest","bloques","goku-escaleras","orilla"];
const points = {first:10, task:25, three:50};
const badges = Object.keys(points);
const listeners = new Set();
let current, persisted = false, cookie = false;

function get(key) {
  try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
}
function put(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; }
}
function nickname(text) {
  if (typeof text !== 'string') return '';
  const name = text.replace(/[\u0000-\u0008\u000b-\u001f\u007f\u202a-\u202e\u2066-\u2069\ud800-\udfff]/gu, '')
    .trim().replace(/\s+/g, ' ');
  return name.length >= 2 && name.length <= 24 ? name : '';
}
function validTime(ms) {
  return Number.isSafeInteger(ms) && ms >= 0 && ms <= Date.now() + 86400000;
}
function mergeRewards(...groups) {
  const byBadge = new Map();
  for (const rows of groups) {
    if (!Array.isArray(rows)) continue;
    for (const r of rows) {
      if (!ids.has(r?.game) || !badges.includes(r.key) || !validTime(r.at)) continue;
      const key = r.game + ':' + r.key;
      if (!byBadge.has(key)) byBadge.set(key, {game:r.game, key:r.key, points:points[r.key], at:r.at});
    }
  }
  return [...byBadge.values()].sort((a,b) => b.at - a.at || a.game.localeCompare(b.game) || a.key.localeCompare(b.key));
}

// Stable game slugs survive catalog reordering. Three base-36 timestamps
// per game fit all current achievements in a single 4 KiB cookie.
function pack(profile) {
  const groups = new Map();
  for (const r of profile.rewards) {
    if (!groups.has(r.game)) groups.set(r.game, ['', '', '']);
    groups.get(r.game)[badges.indexOf(r.key)] = r.at.toString(36);
  }
  return [encodeURIComponent(profile.name), profile.changed.toString(36),
    ...[...groups].map(([game, stamps]) => (cookieIds.includes(game)?'~'+cookieIds.indexOf(game).toString(36):game) + ':' + stamps.join(':'))].join('|');
}
function unpack(rows, unit = 1) {
  const rewards = [];
  for (const row of rows) {
    const [code, ...stamps] = row.split(':');
    const game = /^~[a-z0-9]+$/.test(code)?cookieIds[parseInt(code.slice(1),36)]:code;
    if (!ids.has(game) || stamps.length !== 3) continue;
    stamps.forEach((stamp, i) => {
      if (/^[a-z0-9]{1,10}$/.test(stamp)) rewards.push({game, key:badges[i], at:parseInt(stamp,36)*unit});
    });
  }
  return rewards;
}
function rawCookie() {
  return document.cookie.split(/;\s*/).find(s => s.startsWith(cookieKey + '='))?.slice(cookieKey.length + 1);
}
function readCookie() {
  try {
    const raw = rawCookie();
    if (!raw) return null;
    const [name, time, ...rows] = raw.split('|');
    return {name:decodeURIComponent(name), changed:parseInt(time,36), rewards:unpack(rows)};
  } catch { return null; }
}
function writeCookie(profile) {
  try {
    const value = pack(profile);
    if (value.length > 3970) return false;
    const secure = location.protocol === 'https:' ? '; Secure' : '';
    document.cookie = cookieKey + '=' + value + '; Path=' + path + '; Max-Age=34560000; SameSite=Lax' + secure;
    return rawCookie() === value;
  } catch { return false; }
}

// Read only this browser's existing guest and active Luma profile on first
// migration. Never use an account's email or real name as a display name.
function migrate() {
  const user = get('luma-auth-v1')?.user;
  const active = /^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/i.test(user?.id);
  const legacy = key => get('luma.social.v1.' + key);
  const meta = active ? user.user_metadata?.luma_v1 : null;
  if (active) {
    for (const shelf of ['saved', 'recent']) {
      const prefix = 'luma.' + shelf + '.';
      const account = get(prefix + user.id);
      if (!Array.isArray(account)) continue;
      const guest = get(prefix + 'guest');
      const combined = [...account, ...(Array.isArray(guest) ? guest : [])].filter(id => ids.has(id));
      put(prefix + 'guest', [...new Set(combined)]);
    }
  }
  const name = (active && nickname(legacy(user.id + '.name'))) || nickname(meta?.name) ||
    nickname(legacy('guest.name')) || 'Player ' + crypto.getRandomValues(new Uint16Array(1))[0].toString(16).padStart(4,'0').toUpperCase();
  const backup = typeof meta?.earned === 'string' ? unpack(meta.earned.split(','), 86400000) : [];
  const rewards = mergeRewards(active && legacy(user.id + '.rewards'), legacy('guest.rewards'), backup);
  return {name, changed:Date.now(), rewards};
}

function store(profile) {
  current = profile;
  cookie = writeCookie(profile);
  persisted = put(storageKey, profile) || cookie;
}
function latest() {
  const copies = [get(storageKey), readCookie(), current].filter(Boolean);
  const newest = copies.filter(p => nickname(p.name) && validTime(p.changed))
    .sort((a,b) => b.changed - a.changed)[0];
  if (!newest) return migrate();
  return {name:nickname(newest.name), changed:newest.changed, rewards:mergeRewards(...copies.map(p => p.rewards))};
}
function publish() {
  for (const fn of listeners) fn(readProfile());
}
function sync() {
  if (!current) return;
  const next = latest();
  if (pack(next) === pack(current)) return;
  // Union two tabs' simultaneous awards before updating either copy.
  store(next);
  publish();
}
addEventListener('storage', e => { if (e.key === storageKey && e.newValue) sync(); });
addEventListener('pageshow', sync);
document.addEventListener('visibilitychange', () => { if (!document.hidden) sync(); });
try {
  globalThis.cookieStore?.addEventListener('change', e => {
    if (e.changed.some(item => item.name === cookieKey)) sync();
  });
} catch { /* Cookie access may be blocked independently of localStorage. */ }

export function readProfile() {
  if (!current) store(latest());
  return {name:current.name, rewards:current.rewards, persisted, cookie};
}
export function saveName(value) {
  const name = nickname(value);
  if (!name) throw new Error('Choose a name with 2–24 characters.');
  const p = latest();
  store({...p, name, changed:Math.max(Date.now(), p.changed + 1)});
  publish();
  return readProfile();
}
export function saveAward(row) {
  const [award] = mergeRewards([row]);
  if (!award || award.points !== row.points) throw new Error('Unknown achievement.');
  const p = latest();
  if (p.rewards.some(r => r.game === award.game && r.key === award.key)) {
    sync();
    return false;
  }
  store({...p, rewards:mergeRewards([award], p.rewards)});
  publish();
  return true;
}
export function subscribeProfile(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
