/* Live game: the host screen on the projector. The host is the source of truth: it keeps the players,
   times every question and scores every answer. Phones only show what the host sends them. */
const app = document.getElementById('app');
const $ = s => app.querySelector(s);

const SAVE_KEY = 'maya-live-host';      // the game survives a reload of this tab
const L = LEVELS[0];                    // live so far: Level 1, Place it

let G = load() || fresh();
let joinUrl = '', online = new Set(), conn = null, tick = 0;

function fresh(){
  return {pin:null, key:null, phase:'lobby', players:{}, removed:[], items:[], qi:-1, q:null, last:null};
}
function load(){
  try { return JSON.parse(sessionStorage.getItem(SAVE_KEY)); } catch(e){ return null; }
}
function save(){
  try { sessionStorage.setItem(SAVE_KEY, JSON.stringify(G)); } catch(e){}
}

/* ---------- players ---------- */
const ids = () => Object.keys(G.players);
const onlineIds = () => ids().filter(id => online.has(id));
const cleanName = s => String(s || '').replace(/[\u0000-\u001f]/g, '').replace(/\s+/g, ' ').trim().slice(0, 15);

// [{id, name, score, rank}], best first; equal scores share a rank
function standings(){
  const list = ids().map(id => ({id, ...G.players[id]})).sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
  list.forEach((p, i) => { p.rank = i && p.score === list[i - 1].score ? list[i - 1].rank : i + 1; });
  return list;
}

function join(id, raw){
  if (G.removed.includes(id)) return conn.send(id, {type:'removed'});
  if (G.players[id]){ sendView(id); return draw(); }
  const name = cleanName(raw);
  if (!name) return conn.send(id, {type:'join-error', why:'Type a nickname.'});
  if (Object.values(G.players).some(p => p.name.toLowerCase() === name.toLowerCase()))
    return conn.send(id, {type:'join-error', why:'Someone already has that nickname. Try another one.'});
  G.players[id] = {name, score:0, streak:0, right:0};
  save(); sendView(id); draw();
}

function removePlayer(id){
  if (!G.players[id]) return;
  delete G.players[id];
  G.removed.push(id);
  save();
  conn.send(id, {type:'removed'});
  draw();
}

/* ---------- what each phone shows ---------- */
function viewFor(id){
  const p = G.players[id], it = G.items[G.qi];
  if (G.phase === 'lobby') return {screen:'lobby', name:p.name};
  const n = G.items.length;
  if (G.phase === 'question'){
    const a = G.q.answers[id];
    return {screen:'question', qi:G.qi, n, s:it.s, limit:L.limit, left:secsLeft(), picked:a ? a.slot : null, score:p.score};
  }
  const st = standings(), me = st.find(x => x.id === id);
  if (G.phase === 'end') return {screen:'end', name:p.name, score:p.score, rank:me.rank, of:st.length};
  const r = G.last.results[id] || {picked:null, ok:false, pts:0};
  return {screen:'reveal', qi:G.qi, n, s:it.s, clues:it.clues, a:it.a, where:SLOT[it.a].name,
          picked:r.picked, ok:r.ok, pts:r.pts, score:p.score, rank:me.rank, of:st.length};
}
function sendView(id){ if (G.players[id]) conn.send(id, {type:'view', v:viewFor(id)}); }
function sendAll(){ onlineIds().forEach(sendView); }

/* ---------- game flow ---------- */
const secsLeft = () => G.q ? Math.max(0, L.limit - (Date.now() - G.q.t0) / 1000) : 0;

function start(){
  G.items = shuffle(L.data).slice(0, L.n);
  G.qi = -1;
  ids().forEach(id => Object.assign(G.players[id], {score:0, streak:0, right:0}));
  ask();
}
function ask(){
  G.qi++;
  G.phase = 'question';
  G.q = {t0:Date.now(), answers:{}};
  save(); sendAll(); draw();
}
function answer(id, m){
  if (G.phase !== 'question' || m.qi !== G.qi || G.q.answers[id] || !'ABCDEFG'.includes(m.slot) || m.slot.length !== 1) return;
  G.q.answers[id] = {slot:m.slot, secs:(Date.now() - G.q.t0) / 1000};
  save(); sendView(id);
  if (onlineIds().every(x => G.q.answers[x])) reveal(); else drawCount();
}
function reveal(){
  if (G.phase !== 'question') return;
  const it = G.items[G.qi], results = {}, counts = {};
  for (const id of ids()){
    const p = G.players[id], a = G.q.answers[id];
    const ok = !!a && a.slot === it.a;
    let pts = 0;
    if (ok){ p.streak++; p.right++; pts = points(L, a.secs, p.streak); p.score += pts; }
    else p.streak = 0;
    results[id] = {picked:a ? a.slot : null, ok, pts};
    if (a) counts[a.slot] = (counts[a.slot] || 0) + 1;
  }
  G.last = {results, counts, answered:Object.keys(G.q.answers).length};
  G.phase = 'reveal';
  save(); sendAll(); draw();
}
const isLast = () => G.qi >= G.items.length - 1;
function next(){
  if (G.phase === 'reveal' && !isLast() && (G.qi + 1) % LIVE.top5Every === 0){ G.phase = 'top'; save(); return draw(); }
  if (G.phase === 'reveal' || G.phase === 'top'){
    if (isLast()){ G.phase = 'end'; save(); sendAll(); return draw(); }
    return ask();
  }
}
function endGame(){
  conn.end();
  try { sessionStorage.removeItem(SAVE_KEY); } catch(e){}
  location.href = '/maya';
}
function newGame(){
  conn.end();
  try { sessionStorage.removeItem(SAVE_KEY); } catch(e){}
  location.reload();
}

/* ---------- screens ---------- */
function draw(){
  clearInterval(tick);
  const f = {lobby, question, reveal:revealScreen, top:topFive, end}[G.phase];
  app.innerHTML = `<div class="wrap host">${f()}</div>`;
  if (G.phase === 'lobby') drawQR();
  if (G.phase === 'question'){ tick = setInterval(countdown, 200); countdown(); }
}

const pinText = () => G.pin ? G.pin.slice(0, 3) + ' ' + G.pin.slice(3) : '…';
const qChip = () => `<span class="chip solid">Question ${G.qi + 1} / ${G.items.length}</span><span class="chip">${L.title}</span>`;

function lobby(){
  const list = ids();
  const names = list.map(id => `<button class="name${online.has(id) ? '' : ' away'}" data-act="remove" data-id="${id}" title="Remove this name">${esc(G.players[id].name)}<span aria-hidden="true">✕</span></button>`).join('');
  return `
  <div class="bar"><div class="left"><a class="btn ghost" href="/maya">Exit</a></div>
    <div class="right"><span class="chip">Level 1 · ${L.title} · ${L.n} questions</span><button class="btn big-btn" data-act="start" data-main ${list.length ? '' : 'disabled'}>Start</button></div></div>
  <div class="joinbox">
    <div class="joinhow">
      <p class="tag">Join on your phone</p>
      <p class="addr">${esc(joinUrl.replace(/^https?:\/\//, ''))}</p>
      <p class="tag">Game PIN</p>
      <p class="pin">${pinText()}</p>
    </div>
    <div class="qr" id="qr" aria-hidden="true"></div>
  </div>
  <div class="players-head"><h2><span class="count-big">${list.length}</span> ${list.length === 1 ? 'player' : 'players'}</h2>
    ${list.length ? '<span class="small">Click a name to remove it.</span>' : '<span class="small">Names appear here as students join.</span>'}</div>
  <div class="names">${names}</div>`;
}

function question(){
  const it = G.items[G.qi];
  const done = (Date.now() - G.q.t0) / 1000;
  return `
  <div class="bar"><div class="left">${qChip()}</div>
    <div class="right"><span class="answered" id="answered"></span><span class="secs" id="secs"></span></div></div>
  <div class="timer" style="--dur:${L.limit}s"><span style="animation-delay:-${done.toFixed(2)}s"></span></div>
  <div class="scene">${maya(L.prop, 96)}<div class="sentence">${esc(it.s)}</div></div>
  <div class="stage">${tl({slots:ALL_GHOST})}</div>
  <div class="actions"><p class="caption">Where does it go? Answer on your phone.</p><span class="spacer"></span><button class="btn ghost" data-act="reveal" data-main>Show answer</button></div>`;
}
function countdown(){
  const left = secsLeft();
  const s = $('#secs'); if (s) s.textContent = Math.ceil(left);
  drawCount();
  if (left <= 0) reveal();
}
function drawCount(){
  const el = $('#answered');
  if (el) el.innerHTML = `<b>${Object.keys(G.q.answers).length}</b> / ${onlineIds().length} answered`;
}

function revealScreen(){
  const it = G.items[G.qi], c = G.last.counts;
  const nums = {};
  for (const k of 'ABCDEFG') if (c[k] || k === it.a) nums[k] = (k === it.a ? '✓ ' : '') + (c[k] || 0);
  const right = Object.values(G.last.results).filter(r => r.ok).length;
  const label = isLast() ? 'Final scores' : (G.qi + 1) % LIVE.top5Every === 0 ? 'Top 5' : 'Next question';
  return `
  <div class="bar"><div class="left">${qChip()}</div><div class="right"><span class="answered"><b>${right}</b> of ${ids().length} got it right</span></div></div>
  <div class="scene">${maya(L.prop, 96)}<div class="sentence">${hl(it.s, it.clues)}</div></div>
  <div class="stage">${tl({slots:Object.assign({}, ALL_GHOST, {[it.a]:'f new'}), nums})}</div>
  <div class="actions"><p class="caption">It’s ${SLOT[it.a].name}.</p><span class="spacer"></span><button class="btn" data-act="next" data-main>${label}</button></div>
  <p class="small">The numbers show how many students chose each spot.</p>`;
}

function board(){
  return `<ol class="board">${standings().slice(0, 5).map(p => `<li><b>${p.rank}</b><span class="nm">${esc(p.name)}</span><span class="sc">${p.score}</span></li>`).join('')}</ol>`;
}
function topFive(){
  return `
  <div class="bar"><div class="left">${qChip()}</div></div>
  <h1 class="lvl">Top 5</h1>
  ${board()}
  <div class="actions"><span class="spacer"></span><button class="btn" data-act="next" data-main>Next question</button></div>`;
}
function end(){
  return `
  <div class="bar"><div class="left"><span class="chip solid">Level 1 · ${L.title}</span><span class="chip">Finished</span></div>
    <div class="right"><button class="btn ghost" data-act="new">New game</button><button class="btn" data-act="end">End game</button></div></div>
  <h1 class="lvl">Final scores</h1>
  ${board()}
  <p class="small">Every student can see their own score and place on their phone.</p>`;
}

function drawQR(){
  const el = $('#qr');
  if (!el || !G.pin || !window.QRCode) return;
  try { new QRCode(el, {text:`${joinUrl}?pin=${G.pin}`, width:220, height:220, correctLevel:QRCode.CorrectLevel.M}); } catch(e){}
}

/* ---------- events ---------- */
app.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b || b.disabled) return;
  const act = b.dataset.act;
  if (act === 'start') start();
  else if (act === 'remove') removePlayer(b.dataset.id);
  else if (act === 'reveal') reveal();
  else if (act === 'next') next();
  else if (act === 'end') endGame();
  else if (act === 'new') newGame();
});
document.addEventListener('keydown', e => {
  if (e.target.closest && e.target.closest('button, input, a')) return;
  if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowRight'){
    const b = $('[data-main]');
    if (b && !b.disabled){ e.preventDefault(); b.click(); }
  }
});

/* ---------- connection ---------- */
async function boot(){
  joinUrl = location.origin + '/play';
  try {
    const info = await (await fetch('/api/info')).json();
    if (info.ip) joinUrl = `http://${info.ip}:${info.port}/play`;
  } catch(e){}
  conn = Live.host(G.pin ? {pin:G.pin, key:G.key} : null, {
    room(pin, key, ids){
      if (pin !== G.pin){ G = Object.assign(fresh(), {pin, key}); }  // a new room: the old one was gone
      online = new Set(ids);
      save(); draw();
      if (G.phase !== 'lobby') sendAll();
    },
    hello(id){ online.add(id); if (G.phase === 'lobby') draw(); else drawCount(); },
    bye(id){
      online.delete(id);
      if (G.phase === 'lobby') draw();
      else if (G.phase === 'question' && onlineIds().length && onlineIds().every(x => G.q.answers[x])) reveal();
      else drawCount();
    },
    message(id, m){
      if (!m || typeof m !== 'object') return;
      if (m.type === 'join') join(id, m.name);
      else if (m.type === 'answer' && G.players[id]) answer(id, m);
    },
    status(s){ document.body.classList.toggle('offline', s !== 'open'); }
  });
  draw();
}
boot();
