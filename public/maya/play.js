/* Live game: a student's phone. It joins with a PIN and a nickname, then shows whatever the host sends.
   It keeps no score of its own; the host does all the scoring. */
const app = document.getElementById('app');
const $ = s => app.querySelector(s);

const ME_KEY = 'maya-play';          // {pin, id, name}: a reload or a sleeping phone rejoins as the same player
let me = null, conn = null, view = null, problem = '', away = false;
try { me = JSON.parse(lsGet(ME_KEY)); } catch(e){}

function newId(){
  const b = new Uint8Array(10);
  crypto.getRandomValues(b);
  return Array.from(b, x => x.toString(16).padStart(2, '0')).join('');
}
function forget(keepPin){
  if (conn) conn.leave();
  conn = null; view = null;
  me = keepPin && me ? {pin:me.pin, name:me.name} : null;
  lsSet(ME_KEY, JSON.stringify(me));
}

function connect(){
  conn = Live.join(me.pin, me.id, {
    status(s){
      if (s === 'open'){ away = false; conn.send({type:'join', name:me.name}); }
      else if (s === 'reconnecting') away = true;
      else if (s === 'ended'){
        if (view && view.screen === 'end') return draw();
        forget(false); problem = 'The game has ended.';
      }
      else { forget(true); problem = s === 'full' ? 'This game is full.' : 'There is no game with that PIN. Check the number on the board.'; }
      draw();
    },
    message(m){
      if (m.type === 'view'){ view = m.v; view.got = Date.now(); problem = ''; }
      else if (m.type === 'join-error'){ forget(true); problem = m.why; }
      else if (m.type === 'removed'){ forget(false); problem = 'Your teacher removed that nickname. Join again with a different one.'; }
      draw();
    }
  });
}

/* ---------- screens ---------- */
function draw(){
  let html;
  if (!conn) html = joinForm();
  else if (!view) html = `<div class="center"><p class="how">Joining…</p></div>`;
  else html = {lobby, question, reveal, end}[view.screen]();
  app.innerHTML = `<div class="wrap phone">${away ? '<p class="away">Connection lost. Reconnecting…</p>' : ''}${html}</div>`;
  if (!conn){
    const pin = $('#pin'), nm = $('#nm');
    if (me){ pin.value = me.pin || ''; nm.value = me.name || ''; }
    else { const q = new URLSearchParams(location.search).get('pin'); if (q) pin.value = q; }
    (pin.value ? nm : pin).focus();
  }
}

function joinForm(){
  return `
  <form id="joinForm" class="center">
    <h1 class="title">Maya’s Timeline</h1>
    <label class="big" for="pin">Game PIN</label>
    <input class="big" id="pin" inputmode="numeric" autocomplete="off" maxlength="7" placeholder="123 456">
    <label class="big" for="nm">Nickname</label>
    <input class="big" id="nm" maxlength="15" autocomplete="off" autocapitalize="words" spellcheck="false" placeholder="Your nickname">
    ${problem ? `<p class="problem" role="alert">${esc(problem)}</p>` : ''}
    <button class="btn" type="submit">Join</button>
  </form>`;
}

function lobby(){
  return `
  <div class="center">
    <p class="tag">You’re in</p>
    <p class="me">${esc(view.name)}</p>
    <p class="how">Wait for your teacher to start.</p>
  </div>`;
}

const header = () => `<div class="pbar"><span>Question ${view.qi + 1} of ${view.n}</span><span class="pscore"><small>Score</small>${view.score}</span></div>`;

function question(){
  const picked = view.picked;
  const done = view.limit - view.left + (Date.now() - view.got) / 1000;
  return header() + `
  <div class="timer" style="--dur:${view.limit}s"><span style="animation-delay:-${done.toFixed(2)}s"></span></div>
  <div class="sentence">${esc(view.s)}</div>
  <div class="stage">${picked
    ? tl({tall:true, slots:Object.assign({}, ALL_GHOST, {[picked]:'p'})})
    : tl({tall:true, slots:ALL_GHOST, click:true})}</div>
  <p class="hint">${picked ? 'Answer sent. Wait for the others.' : 'Tap where this sentence goes.'}</p>`;
}

function reveal(){
  const v = view;
  const badge = v.ok ? `<span class="badge ok">✓ Correct</span><span class="pts">+${v.pts}</span>`
    : `<span class="badge no">✗ ${v.picked ? 'Not quite' : 'No answer'}</span>`;
  const marks = v.picked && !v.ok ? {[v.picked]:'✗', [v.a]:'✓'} : {[v.a]:'✓'};
  return header() + `
  <div class="fb">${badge}</div>
  <div class="sentence">${hl(v.s, v.clues)}</div>
  <div class="stage">${tl({tall:true, slots:Object.assign({}, ALL_GHOST, {[v.a]:'f new'}), marks})}</div>
  <p class="hint">It’s ${esc(v.where)}.</p>
  <p class="rank">You’re <b>${ordinal(v.rank)}</b> of ${v.of}</p>`;
}

function end(){
  return `
  <div class="center">
    <p class="tag">${esc(view.name)} · final score</p>
    <div class="big">${view.score}</div>
    <p class="how">You came ${ordinal(view.rank)} of ${view.of}.</p>
  </div>`;
}

/* ---------- events ---------- */
app.addEventListener('submit', e => {
  e.preventDefault();
  const pin = $('#pin').value.replace(/\D/g, ''), name = $('#nm').value.replace(/\s+/g, ' ').trim();
  if (pin.length !== 6){ problem = 'The game PIN has 6 digits.'; return draw(); }
  if (!name){ problem = 'Type a nickname.'; me = {pin, name}; return draw(); }
  me = {pin, id:newId(), name};
  lsSet(ME_KEY, JSON.stringify(me));
  problem = '';
  connect(); draw();
});
app.addEventListener('click', e => {
  const slot = e.target.closest('.slot');
  if (!slot || !view || view.screen !== 'question' || view.picked) return;
  if (!conn.send({type:'answer', qi:view.qi, slot:slot.dataset.slot})){ away = true; return draw(); }
  view.picked = slot.dataset.slot;
  draw();
});

if (me && me.id){ connect(); }
draw();
