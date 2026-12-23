/* Almost: the player. Plays NIGHTS / ENDINGS / LOGS from story.js on a 1280x720 stage. */
(() => {
const SAVE_KEY = 'almost-save-3';
const stage = document.getElementById('stage');

/* ---------- saved settings and progress ---------- */
// S: everything saved. Three slots (one per class), plus shared settings. G: the slot in use.
const blankSlot = () => ({name:'', night:0, snaps:{}, found:[], inGame:false});
let S = loadAll();
let G = S.slots[S.slot];
let st = fresh();
function fresh(){ return {close:0, honest:0, flags:{}}; }

function loadAll(){
  let d = null;
  try { d = JSON.parse(localStorage.getItem(SAVE_KEY)); } catch(e){}
  if (!d || !Array.isArray(d.slots)){
    d = {slot:0, muted:false, fast:false, teacher:false, slots:[]};
    try {   // bring an older single save into slot 1
      const old = JSON.parse(localStorage.getItem('almost-save-2'));
      if (old){
        d.muted = !!old.muted; d.fast = !!old.fast; d.teacher = !!old.teacher;
        d.slots[0] = Object.assign(blankSlot(), {name:old.name || '', night:old.night || 0, snaps:old.snaps || {}, found:old.found || [], inGame:!!old.inGame});
      }
    } catch(e){}
  }
  for (let i = 0; i < 3; i++) d.slots[i] = Object.assign(blankSlot(), d.slots[i] || {});
  if (!(d.slot >= 0 && d.slot < 3)) d.slot = 0;
  return d;
}
function save(){ try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch(e){} }
function useSlot(i){ S.slot = i; G = S.slots[i]; save(); }
const inProgress = sl => sl.inGame && sl.snaps[sl.night];
const clone = o => JSON.parse(JSON.stringify(o));
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[c]));
const you = () => G.name || 'you';
const fill = s => esc(s).replace(/\{you\}/g, esc(you()));
const plain = s => String(s).replace(/\{you\}/g, you());

/* ---------- the stage always fits the screen ---------- */
function fit(){
  // phones: read the real visible size, and scale from the top-left corner so nothing spills off the page
  const W = document.documentElement.clientWidth || innerWidth, H = document.documentElement.clientHeight || innerHeight;
  const k = Math.min(W / 1280, H / 720);
  stage.style.transform = `translate(${(W - 1280 * k) / 2}px, ${(H - 720 * k) / 2}px) scale(${k})`;
  const crt = document.getElementById('crt'); if (crt) crt.style.transform = stage.style.transform;
}
addEventListener('resize', fit); fit();

/* ---------- sound (made in the browser, no files) ---------- */
let ac = null;
function actx(){
  if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)();
  if (ac.state === 'suspended') ac.resume();
  return ac;
}
function tone(freq, t0, dur, type, vol, to){
  const a = actx(), t = a.currentTime + t0, o = a.createOscillator(), g = a.createGain();
  o.type = type || 'sine';
  o.frequency.setValueAtTime(freq, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination);
  o.start(t); o.stop(t + dur + 0.05);
}
function noise(dur, vol){
  const a = actx(), n = Math.floor(a.sampleRate * dur), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = a.createBufferSource(), g = a.createGain();
  s.buffer = b; g.gain.value = vol;
  s.connect(g).connect(a.destination); s.start();
}
const SND = {
  door:  () => { tone(523, 0, .16, 'triangle', .16); tone(784, .11, .32, 'triangle', .16); },
  out:   () => { tone(784, 0, .14, 'triangle', .14); tone(392, .11, .4, 'triangle', .14); },
  msg:   () => tone(1175, 0, .14, 'sine', .07),
  send:  () => { tone(700, 0, .05, 'sine', .05); tone(1050, .045, .08, 'sine', .045); },
  key:   () => noise(.016, .05),
  pop:   () => { tone(330, 0, .07, 'square', .04); tone(440, .065, .09, 'square', .04); },
  mom:   () => { tone(392, 0, .2, 'sine', .1); tone(330, .18, .3, 'sine', .1); },
  off:   () => { tone(900, 0, .45, 'sawtooth', .05, 60); noise(.12, .12); },
  on:    () => { tone(262, 0, .3, 'sine', .07); tone(392, .16, .5, 'sine', .07); },
};
function snd(k){ if (S.muted) return; try { SND[k](); } catch(e){} }

/* ---------- timing: pause (Space) and skip (→) ---------- */
let runId = 0, paused = false, skip = false, rush = false, timeUsed = 0;   // timeUsed: story time at normal speed (for timing checks)
let pick = null, pickN = 0, advance = null;
class Abort extends Error {}
function sleep(ms){
  const id = runId;
  ms *= S.fast ? 0.55 : 1;
  timeUsed += ms;
  return new Promise((res, rej) => {
    let left = ms, last = performance.now();
    const t = setInterval(() => {
      if (id !== runId){ clearInterval(t); rej(new Abort()); return; }
      const now = performance.now();
      if (!paused) left -= now - last;
      last = now;
      if (skip){ skip = false; left = 0; }
      if (left <= 0){ clearInterval(t); res(); }
    }, 30);
  });
}
function waitFor(fn){   // resolves when fn(resolve) calls back; aborts with the run
  const id = runId;
  return new Promise((res, rej) => {
    fn(v => { if (id === runId) res(v); });
    const t = setInterval(() => { if (id !== runId){ clearInterval(t); rej(new Abort()); } }, 100);
  });
}

/* ---------- desktop ---------- */
let wins = {}, z = 10, buddies = {}, clockT = '', dateT = '';
const POS = {
  sam:    {l:16,  t:14,  w:760, h:648},
  log:    {l:16,  t:14,  w:760, h:648},
  group:  {l:735, t:150, w:525, h:500},
  dani:   {l:700, t:120, w:540, h:430},
  dad:    {l:715, t:170, w:530, h:420},
  marco:  {l:730, t:220, w:520, h:420},
  jordan: {l:745, t:250, w:515, h:410},
  folder: {l:740, t:40,  w:520, h:330},
  mom:    {l:330, t:170, w:560},
};

function buildDesk(cfg){
  wins = {}; z = 10;
  clockT = cfg.clock; dateT = cfg.short;
  buddies = {};
  cfg.buddies.forEach(id => buddies[id] = {s:(cfg.status || {})[id] || 'off', away:(cfg.away || {})[id] || ''});
  stage.innerHTML = `
  <div class="desk" id="desk" data-phase="${phaseOf(clockT)}">
    <div class="wall">${wallSVG()}</div>
    <div class="deskicons">${DESK_ICONS.map(i => `<div class="dicon">${i.svg}<span>${esc(i.label)}</span></div>`).join('')}</div>
    ${cfg.note ? `<div class="sticky">${cfg.note}</div>` : ''}
    <div class="win buddy" id="buddy">
      <div class="tb"><span class="ti">Chatterbox</span><span class="tbb"><i>_</i><i>×</i></span></div>
      <div class="me"><span class="bicon big">${ICONS.you}</span><b>${esc(you())}</b><span class="small">online</span></div>
      <div class="blist"></div>
    </div>
    <div id="wins"></div>
    <div class="taskbar">
      <span class="startb">◉ Chatterbox</span><span class="tasks"></span><span class="spacer"></span>
      <span class="keys">Space: pause · →: skip · F: full screen · Esc: menu</span>
      <button class="tbtn" data-a="full" title="Full screen (F)">⛶</button>
      <button class="tbtn" data-a="mute" title="Sound (M)">${S.muted ? '🔇' : '🔊'}</button>
      <button class="tbtn" data-a="menu" title="Menu (Esc)">≡</button>
      <span class="clock"></span>
    </div>
    <div class="toasts"></div>
    <div class="pausebadge" hidden>⏸ Paused · Space to continue</div>
    <div class="teacher" ${S.teacher ? '' : 'hidden'}></div>
  </div>`;
  drawBuddies(); drawClock(); drawTeacher();
}
const $ = s => stage.querySelector(s);
function drawClock(){
  const c = $('.clock'); if (c) c.textContent = `${dateT} · ${clockT}`;
  const d = $('#desk'); if (d && clockT) d.dataset.phase = phaseOf(clockT);
}
function toast(id, text){
  const box = $('.toasts'); if (!box || !CONTACTS[id]) return;
  const t = document.createElement('div');
  t.className = 'toast';
  t.innerHTML = `<span class="bicon">${ICONS[id] || ''}</span><span><b>${esc(CONTACTS[id].name)}</b><br>${text}</span>`;
  box.appendChild(t);
  setTimeout(() => t.classList.add('gone'), 3800);
  setTimeout(() => t.remove(), 4400);
}
function drawTeacher(){ const t = $('.teacher'); if (t) t.textContent = `Teacher view · close ${st.close} · honest ${st.honest}`; }
function drawBuddies(){
  const el = $('.blist'); if (!el) return;
  const groups = {};
  Object.keys(buddies).forEach(id => (groups[CONTACTS[id].group] = groups[CONTACTS[id].group] || []).push(id));
  el.innerHTML = Object.keys(groups).map(g => `<div class="bgroup">${g}</div>` + groups[g].map(id => {
    const b = buddies[id];
    const dot = b.s === 'on' ? '●' : b.s === 'away' ? '◐' : '○';
    const sub = b.s === 'away' ? `<span class="aw">away: ${esc(b.away)}</span>` : b.s === 'off' ? '<span class="aw">offline</span>' : '';
    return `<div class="bud st-${b.s}" data-id="${id}"><span class="dot">${dot}</span><span class="bicon">${ICONS[id] || ''}</span><span class="bn">${esc(CONTACTS[id].name)}${sub}</span></div>`;
  }).join('')).join('');
}
function setStatus(id, s, away){
  if (!buddies[id]) buddies[id] = {s:'off', away:''};
  buddies[id].s = s;
  if (away !== undefined) buddies[id].away = away;
  drawBuddies();
}
function highlight(id){
  const b = $(`.bud[data-id="${id}"]`); if (!b) return;
  b.classList.add('hl');
}

function title(id){
  if (id === 'group') return 'Conversation · dani.boo, jordan_k, theo.t';
  return `${CONTACTS[id].name} · Instant Message`;
}
function openWin(id, at){
  if (wins[id]){ focusWin(id); return wins[id]; }
  const p = at || POS[id] || POS.dani;
  const el = document.createElement('div');
  el.className = `win chat w-${id}` + (id === 'mom' ? ' mom' : '') + (id === 'sam' || id === 'log' ? ' big' : '');
  el.style.cssText = `left:${p.l}px;top:${p.t}px;width:${p.w}px;` + (p.h ? `height:${p.h}px;` : '');
  el.innerHTML = id === 'mom'
    ? `<div class="momhead">From downstairs</div><div class="log"></div><div class="choices"></div>`
    : `<div class="tb">${ICONS[id] ? `<span class="bicon">${ICONS[id]}</span>` : ''}<span class="ti">${esc(title(id))}</span><span class="tbb"><i>_</i><i>□</i><i>×</i></span></div>
       <div class="log"></div><div class="typing"></div><div class="choices"></div>
       <div class="input"><span class="bicon me">${ICONS.you}</span><div class="field"></div><span class="sendb">Send</span></div>`;
  el.addEventListener('mousedown', () => focusWin(id));
  $('#wins').appendChild(el);
  wins[id] = el;
  focusWin(id);
  snd(id === 'mom' ? 'mom' : id === 'sam' ? 'pop' : 'pop');
  drawTasks();
  return el;
}
function focusWin(id){
  const el = wins[id]; if (!el) return;
  Object.values(wins).forEach(w => w.classList.remove('active'));
  el.classList.add('active');
  el.style.zIndex = ++z;
}
function closeWin(id){
  if (!wins[id]) return;
  wins[id].remove(); delete wins[id];
  drawTasks();
}
function drawTasks(){
  const t = $('.tasks'); if (!t) return;
  t.innerHTML = Object.keys(wins).filter(id => id !== 'mom').map(id => `<span class="task">${esc(id === 'group' ? 'Conversation' : id === 'folder' ? 'Saved Conversations' : id === 'log' ? 'Notepad' : CONTACTS[id].name)}</span>`).join('');
}
function nameOf(f){ return f === 'you' ? you() : f === 'mom' ? 'Mom' : CONTACTS[f].name; }
function addMsg(id, f, text, sys){
  const el = wins[id] || openWin(id), log = el.querySelector('.log');
  const line = document.createElement('div');
  if (sys){ line.className = 'sys'; line.innerHTML = fill(text); }
  else if (id === 'mom'){ line.className = 'msg'; line.innerHTML = `<b class="${f === 'you' ? 'you' : 'them'}">${f === 'you' ? 'You' : 'Mom'}:</b> ${fill(text)}`; }
  else { line.className = `msg f-${f}`; line.innerHTML = `<b class="${f === 'you' ? 'you' : 'them'}">${esc(nameOf(f))}:</b> <span class="tx">${emo(fill(text))}</span>`; }
  log.appendChild(line);
  log.scrollTop = log.scrollHeight;
  if (f !== 'you' && !sys) snd('msg');
}
function setTyping(id, f, on){
  const el = wins[id]; if (!el) return;
  const t = el.querySelector('.typing'); if (!t) return;
  t.textContent = on ? `✎ ${nameOf(f)} is typing…` : '';
}

/* ---------- you typing ---------- */
async function typeInto(field, text){
  rush = false;
  field.textContent = '';
  field.classList.add('typing-now');
  for (const ch of text){
    if (rush){ field.textContent = text; break; }
    field.textContent += ch;
    if (ch !== ' ') snd('key');
    await sleep(34 + Math.random() * 30);
  }
  field.classList.remove('typing-now');
}
async function sayYou(w, text){
  const el = wins[w] || openWin(w);
  focusWin(w);
  const field = el.querySelector('.field');
  if (field){
    await typeInto(field, plain(text));
    await sleep(260);
    field.textContent = '';
    snd('send');
  }
  addMsg(w, 'you', text);
  await sleep(500);
}

/* ---------- the step player ---------- */
async function run(steps){ for (const s of steps) await exec(s); }
async function exec(s){
  if (s.if) return run(s.if(st) ? s.then : s.else);
  if (s.m){
    if (!wins[s.m]) openWin(s.m);
    if (s.sys){ addMsg(s.m, null, s.t, true); return sleep(900); }
    if (s.m === 'mom'){ await sleep(800); addMsg('mom', 'mom', s.t); return sleep(1900 + s.t.length * 40); }
    const dur = s.fast ? 500 : Math.min(4800, Math.max(1300, 900 + s.t.length * 60));
    setTyping(s.m, s.f, true); await sleep(dur); setTyping(s.m, s.f, false);
    addMsg(s.m, s.f, s.t);
    if (s.cut) return;
    return sleep(s.fast ? 450 : Math.min(2400, 900 + s.t.length * 22));
  }
  if (s.you !== undefined) return sayYou(s.w, s.you);
  if (s.typing){
    if (!wins[s.typing]) openWin(s.typing);
    setTyping(s.typing, s.typing, true); await sleep(s.ms); setTyping(s.typing, s.typing, false);
    return;
  }
  if (s.wait) return sleep(s.wait);
  if (s.choice) return choose(s);
  if (s.open){ openWin(s.open, s.at); return sleep(s.open === 'sam' ? 250 : 500); }
  if (s.close){ closeWin(s.close); return; }
  if (s.focus){ if (wins[s.focus]) focusWin(s.focus); else openWin(s.focus); return sleep(250); }
  if (s.status){
    setStatus(s.status, s.to, s.away);
    if (s.sound === 'in'){ snd('door'); toast(s.status, 'has signed on'); }
    if (s.sound === 'out'){ snd('out'); toast(s.status, 'has signed off'); }
    return sleep(500);
  }
  if (s.clock){ clockT = s.clock; drawClock(); return; }
  if (s.date){ dateT = s.date; drawClock(); return; }
  if (s.card !== undefined) return card(typeof s.card === 'function' ? s.card(st) : s.card, s.hold);
  if (s.set){ Object.assign(st.flags, s.set); return; }
  if (s.poweroff) return powerOff(s.soft);
  if (s.poweron) return powerOn();
  if (s.highlight){ highlight(s.highlight); return; }
  if (s.logs) return savedLogs();
  if (s.draft) return draft(s.draft, s.text);
  if (s.folder) return showFolder(s.folder);
}

async function choose(s){
  const w = s.w;
  if (!wins[w]) openWin(w);
  focusWin(w);
  const opts = s.choice.filter(o => !o.need || o.need(st));
  const el = wins[w], box = el.querySelector('.choices');
  box.innerHTML = opts.map((o, i) => `<button class="opt${o.silent ? ' silent' : ''}${o.hidden ? ' secret' : ''}" data-i="${i}">
      <span class="k">${i + 1}</span>${o.hint ? `<span class="hint">${esc(o.hint)}</span>` : ''}<span class="ot">${o.silent ? '(' + fill(o.t) + ')' : fill(o.t)}</span></button>`).join('');
  el.classList.add('choosing');
  const log = el.querySelector('.log'); log.scrollTop = log.scrollHeight;
  skip = false;
  const i = await waitFor(done => {
    pick = done; pickN = opts.length;
    box.onclick = e => { const b = e.target.closest('.opt'); if (b) done(Number(b.dataset.i)); };
  });
  pick = null; pickN = 0;
  box.innerHTML = ''; box.onclick = null;
  el.classList.remove('choosing');
  const o = opts[i];
  if (o.fx){ st.close += o.fx.close || 0; st.honest += o.fx.honest || 0; }
  if (o.set) Object.assign(st.flags, o.set);
  drawTeacher();
  if (!o.silent) await sayYou(w, o.t);
  await run(o.then || []);
}

async function card(html, hold){
  const c = document.createElement('div');
  c.className = 'card';
  c.innerHTML = `<div class="cardin">${html}</div>${hold ? '<div class="cardhint">Click or press → to continue</div>' : ''}`;
  stage.appendChild(c);
  requestAnimationFrame(() => c.classList.add('in'));
  if (hold){
    await waitFor(done => { advance = done; c.onclick = () => done(); });
    advance = null;
  } else {
    c.onclick = () => { skip = true; };
    const len = c.textContent.length;
    await sleep(Math.min(7000, 2400 + len * 45));
  }
  c.classList.remove('in');
  await sleep(450);
  c.remove();
}
async function powerOff(soft){
  const d = $('#desk');
  if (!soft) snd('off');
  d.classList.add(soft ? 'fade' : 'off');
  await sleep(soft ? 1100 : 900);
}
async function powerOn(){
  Object.keys(wins).forEach(closeWin);
  const d = $('#desk');
  d.classList.remove('off', 'fade');
  snd('on');
  await sleep(700);
}
async function draft(w, text){
  const el = wins[w] || openWin(w), field = el.querySelector('.field');
  focusWin(w);
  field.classList.add('typing-now');
  for (const ch of text){ field.textContent += ch; if (ch !== ' ') snd('key'); await sleep(110); }
  await sleep(2200);
  while (field.textContent.length){ field.textContent = field.textContent.slice(0, -1); await sleep(55); }
  await sleep(1500);
  field.classList.remove('typing-now');
}

/* the Saved Conversations folder (Wednesday): reading is remembering */
function folderWin(files, interactive){
  closeWin('folder');
  const p = POS.folder, el = document.createElement('div');
  el.className = 'win folder active';
  el.style.cssText = `left:${p.l}px;top:${p.t}px;width:${p.w}px;height:${p.h}px;z-index:${++z}`;
  el.innerHTML = `<div class="tb"><span class="ti">Saved Conversations</span><span class="tbb"><i>_</i><i>□</i><i>×</i></span></div>
    <div class="files">${files.map(f => `<button class="file${f.read ? ' read' : ''}${f.fresh ? ' fresh' : ''}" ${interactive ? `data-log="${f.key}"` : 'disabled'}>
      <span class="ficon">🗎</span><span class="fname">${esc(f.file)}</span>${f.read ? '<span class="fread">✓ read</span>' : ''}</button>`).join('')}</div>
    ${interactive ? '<div class="fbar"><span class="small">Pick a file to open it.</span><button class="btn" data-a="closefolder">Close the folder</button></div>' : ''}`;
  $('#wins').appendChild(el);
  wins.folder = el; drawTasks();
  return el;
}
function openLog(key){
  closeWin('log');
  const L = LOGS[key], p = POS.log, el = document.createElement('div');
  el.className = 'win chat big logview active';
  el.style.cssText = `left:${p.l}px;top:${p.t}px;width:${p.w}px;height:${p.h}px;z-index:${++z}`;
  el.innerHTML = `<div class="tb"><span class="ti">${esc(L.file)} · Notepad</span><span class="tbb"><i>_</i><i>□</i><i>×</i></span></div>
    <div class="log">${L.lines.map(([ts, who, t], i) => `<div class="msg ll" style="animation-delay:${i * 90}ms"><span class="ts">[${ts}]</span> <b class="${who === 'you' ? 'you' : 'them'}">${esc(who === 'you' ? you() : 'samsquatch04')}:</b> ${emo(fill(t))}</div>`).join('')}</div>`;
  $('#wins').appendChild(el);
  wins.log = el; drawTasks();
  snd('pop');
  st.flags['read_' + key] = true;
}
async function savedLogs(){
  const list = () => Object.keys(LOGS).map(k => ({key:k, file:LOGS[k].file, read:!!st.flags['read_' + k]}));
  let el = folderWin(list(), true);
  snd('pop');
  await waitFor(done => {
    const onClick = e => {
      const f = e.target.closest('[data-log]');
      if (f){ openLog(f.dataset.log); el = folderWin(list(), true); el.addEventListener('click', onClick); return; }
      if (e.target.closest('[data-a="closefolder"]')) done();
    };
    el.addEventListener('click', onClick);
  });
  closeWin('log'); closeWin('folder');
  await sleep(600);
}
async function showFolder(files){
  folderWin(files.map((f, i) => ({key:f, file:f, fresh:i === files.length - 1})), false);
  snd('pop');
  await sleep(500);
}

/* ---------- screens ---------- */
async function titleCard(cfg, hold){
  stage.innerHTML = `<div class="titlecard"><div class="tday"><span class="typed"></span><span class="cursor">▌</span></div><div class="tdate">${cfg.date}</div>${cfg.name ? `<div class="tname">“${esc(cfg.name)}”</div>` : ''}${hold ? '<div class="cardhint">Press → to begin</div>' : ''}</div>`;
  const t = $('.titlecard'), typed = $('.typed');
  t.onclick = () => { rush = true; };
  rush = false;
  await sleep(500);
  for (const ch of cfg.day){
    if (rush){ typed.textContent = cfg.day; break; }
    typed.textContent += ch; snd('key');
    await sleep(130);
  }
  t.classList.add('shown');
  if (hold){
    await waitFor(done => { advance = done; t.onclick = () => done(); });
    advance = null;
    await sleep(400);
  } else {
    t.onclick = () => { skip = true; };
    await sleep(3400);
  }
}
const label = N => N.label || dayName(N.day);

function startScreen(){
  runId++; paused = false;
  const slotRow = (sl, i) => {
    const sub = inProgress(sl) ? `${esc(sl.name)} · ${label(NIGHTS[sl.night])}` : sl.name ? `${esc(sl.name)} · finished` : 'empty';
    return `<button class="slot${i === S.slot ? ' on' : ''}" data-a="slot" data-n="${i}"><b>Slot ${i + 1}</b><span>${sub}</span><span class="small">${sl.found.length} of ${ENDING_ORDER.length} endings</span></button>`;
  };
  const going = inProgress(G);
  stage.innerHTML = `
  <div class="startdesk desk" data-phase="night">
    <div class="wall">${wallSVG()}</div>
    <div class="brand"><div class="logo">Almost</div><div class="tagline">A story in chat windows · November 2004</div></div>
    <div class="win signin active">
      <div class="tb"><span class="ti">Chatterbox · Sign in</span><span class="tbb"><i>_</i><i>×</i></span></div>
      <div class="signbody">
        <div class="slots">${S.slots.map(slotRow).join('')}</div>
        ${going ? `
        <div class="signbtns">
          <button class="btn ghost" data-a="clearslot">Start over in slot ${S.slot + 1}</button>
          <button class="btn" data-a="continue">Continue from ${label(NIGHTS[G.night])}</button>
        </div>` : `
        <label for="sn">Pick a screen name for the class</label>
        <input id="sn" maxlength="16" autocomplete="off" spellcheck="false" value="${esc(G.name)}" placeholder="lazy_sunday">
        <div class="sugg">${['lazy_sunday', 'xXmidnightXx', 'sk8r_4_life', 'bookworm88'].map(x => `<button class="chip" data-s="${x}">${x}</button>`).join('')}</div>
        <div class="signbtns"><button class="btn" data-a="begin">Sign in and start</button></div>`}
      </div>
    </div>
    <a class="homelink" href="/">← Classroom Games</a>
    <button class="fullb" data-a="full">⛶ Full screen</button>
  </div>`;
  const sn = $('#sn'); if (sn) sn.focus();
}
function cleanName(s){ return s.replace(/\s+/g, '_').replace(/[^A-Za-z0-9_.\-]/g, '').slice(0, 16); }

async function playNight(n){
  const id = ++runId; paused = false; skip = false;
  G.night = n; G.inGame = true; G.snaps[n] = clone(st); save();
  try {
    await titleCard(NIGHTS[n], n > 0);
    buildDesk(NIGHTS[n]);
    await sleep(900);
    await run(NIGHTS[n].steps);
    if (id !== runId) return;
    if (n < NIGHTS.length - 1){ await sleep(600); playNight(n + 1); }
    else await playEnding(pickEnding(st));
  } catch(err){ if (!(err instanceof Abort)) throw err; }
}

function dayName(d){ return d[0] + d.slice(1).toLowerCase(); }
async function playEnding(key){
  const E = ENDINGS[key];
  if (!G.found.includes(key)) G.found.push(key);
  G.inGame = false; save();
  buildDesk(Object.assign({}, NIGHTS[NIGHTS.length - 1], {status:{}, clock:'', short:''}));
  await run(E.steps);
  endScreen(key);
}
function endScreen(key){
  const E = ENDINGS[key];
  stage.innerHTML = `
  <div class="talk end">
    <div class="tsmall">The end · ${esc(E.date)}</div>
    <h1>${E.hidden ? '✦ ' : ''}${esc(E.title)}</h1>
    <div class="endings">${ENDING_ORDER.map(k => {
      const got = G.found.includes(k), X = ENDINGS[k];
      return `<span class="endslot${got ? ' got' : ''}${k === key ? ' now' : ''}">${got ? '✓ ' : ''}${X.hidden ? '✦ ' : ''}${got ? esc(X.title) : '???'}</span>`;
    }).join('')}</div>
    <div class="small center">You have found ${G.found.length} of ${ENDING_ORDER.length} endings.</div>
    <div class="talkbtns">
      <a class="btn ghost" href="/">Classroom Games</a>
      <button class="btn" data-a="again">Play again from Monday</button>
    </div>
  </div>`;
}

/* ---------- menu ---------- */
let menuOpen = false, wasPaused = false;
function toggleMenu(){
  const old = stage.querySelector('.menu');
  if (old){ old.remove(); menuOpen = false; paused = wasPaused; setPauseBadge(); return; }
  if (!$('#desk') && !$('.titlecard')) return;
  menuOpen = true; wasPaused = paused; paused = true;
  const m = document.createElement('div');
  m.className = 'menu';
  m.innerHTML = `<div class="win menubox active">
    <div class="tb"><span class="ti">Menu</span><span class="tbb"><i data-a="menu">×</i></span></div>
    <div class="menubody">
      <button class="btn" data-a="menu">Back to the story</button>
      <button class="btn ghost" data-a="restart">Restart ${label(NIGHTS[G.night])}</button>
      <button class="btn ghost" data-a="savequit">Save and quit</button>
      <div class="small">Saved in slot ${S.slot + 1}. Next time, “Continue” starts again at the beginning of ${label(NIGHTS[G.night])}.</div>
      <div class="mlabel">Jump to a night</div>
      <div class="mrow">${NIGHTS.map((N, i) => `<button class="chip" data-a="jump" data-n="${i}">${N.label || dayName(N.day).slice(0, 3)}</button>`).join('')}</div>
      <div class="mlabel">Settings</div>
      <div class="mrow">
        <button class="chip${S.muted ? '' : ' on'}" data-a="mute">${S.muted ? 'Sound off' : 'Sound on'}</button>
        <button class="chip${S.fast ? ' on' : ''}" data-a="fast">${S.fast ? 'Speed: faster' : 'Speed: normal'}</button>
        <button class="chip${S.teacher ? ' on' : ''}" data-a="teacher">Hidden scores: ${S.teacher ? 'shown' : 'hidden'}</button>
      </div>
      <div class="mrow">
        <button class="btn ghost" data-a="startover">Start over</button>
        <a class="btn ghost" href="/">Classroom Games</a>
      </div>
    </div></div>`;
  stage.appendChild(m);
}
function setPauseBadge(){ const b = $('.pausebadge'); if (b) b.hidden = !paused || menuOpen; }
function togglePause(){ if (!$('#desk') || menuOpen) return; paused = !paused; setPauseBadge(); }
// phones: hold the story while the phone is upright (the "turn sideways" screen covers it), carry on when turned back
const upright = matchMedia('(orientation:portrait) and (pointer:coarse)');
let heldUpright = false;
upright.addEventListener('change', () => {
  if (upright.matches && !paused && !menuOpen){ paused = heldUpright = true; }
  else if (!upright.matches && heldUpright){ heldUpright = false; paused = false; }
});
function toggleMute(){
  S.muted = !S.muted; save();
  const b = $('.tbtn[data-a="mute"]'); if (b) b.textContent = S.muted ? '🔇' : '🔊';
}
function toggleFull(){
  try {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else document.documentElement.requestFullscreen().catch(() => {});
  } catch(e){}
}
document.addEventListener('fullscreenchange', fit);
function jump(n){
  const m = stage.querySelector('.menu'); if (m) m.remove();
  menuOpen = false;
  st = G.snaps[n] ? clone(G.snaps[n]) : fresh();
  playNight(n);
}

/* ---------- clicks and keys ---------- */
stage.addEventListener('click', e => {
  const b = e.target.closest('[data-a]');
  const chip = e.target.closest('[data-s]');
  if (chip){ $('#sn').value = chip.dataset.s; return; }
  if (!b) return;
  const a = b.dataset.a;
  if (a === 'begin'){
    actx();
    G.name = cleanName($('#sn').value) || 'lazy_sunday';
    st = fresh(); G.snaps = {}; save();
    playNight(0);
  }
  else if (a === 'slot'){ useSlot(Number(b.dataset.n)); startScreen(); }
  else if (a === 'clearslot'){
    if (confirm(`Start over in slot ${S.slot + 1}? Progress in this slot will be lost (the endings found are kept).`)){ G.inGame = false; G.snaps = {}; save(); startScreen(); }
  }
  else if (a === 'continue'){ actx(); st = clone(G.snaps[G.night]); playNight(G.night); }
  else if (a === 'next'){ if (advance) advance(); }
  else if (a === 'replay'){ advance = null; jump(G.night); }
  else if (a === 'again'){ st = fresh(); G.snaps = {}; save(); playNight(0); }
  else if (a === 'menu') toggleMenu();
  else if (a === 'full') toggleFull();
  else if (a === 'mute'){ toggleMute(); if (menuOpen){ toggleMenu(); toggleMenu(); } }
  else if (a === 'fast'){ S.fast = !S.fast; save(); toggleMenu(); toggleMenu(); }
  else if (a === 'teacher'){ S.teacher = !S.teacher; save(); const t = $('.teacher'); if (t) t.hidden = !S.teacher; toggleMenu(); toggleMenu(); }
  else if (a === 'restart') jump(G.night);
  else if (a === 'jump') jump(Number(b.dataset.n));
  else if (a === 'savequit'){ save(); menuOpen = false; startScreen(); }
  else if (a === 'startover'){ G.inGame = false; G.snaps = {}; save(); menuOpen = false; startScreen(); }
});
document.addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT'){
    if (e.key === 'Enter'){ const b = $('[data-a="begin"]'); if (b) b.click(); }
    return;
  }
  if (e.key === ' '){ e.preventDefault(); togglePause(); }
  else if (e.key === 'ArrowRight' || e.key === 'Enter'){ e.preventDefault(); if (advance) advance(); else { skip = true; rush = true; } }
  else if (/^[1-4]$/.test(e.key) && pick && !menuOpen){ const i = Number(e.key) - 1; if (i < pickN) pick(i); }
  else if (e.key === 'm' || e.key === 'M') toggleMute();
  else if (e.key === 'f' || e.key === 'F') toggleFull();
  else if (e.key === 'Escape') toggleMenu();
});

/* test hook for automated checks */
window.__almost = {get time(){ return timeUsed; }, get st(){ return st; }, get G(){ return G; }, jump, playEnding:k => { runId++; return playEnding(k).catch(() => {}); }, set fastTest(v){ S.fast = v; }, get S(){ return S; }};

startScreen();
})();
