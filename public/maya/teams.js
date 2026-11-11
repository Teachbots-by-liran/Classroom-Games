/* Teams mode (projector only, no phones). The class plays in teams and answers on mini whiteboards.
   The teacher shows the answer, then clicks every team that got it right: one point each. */
const app = document.getElementById('app');
const $ = s => app.querySelector(s);

const SAVE_KEY = 'maya-teams';     // a refresh loses nothing
const MAX_TEAMS = 6, MIN_TEAMS = 2;
const TIMES = [0, 30, 60];         // seconds per question; 0 = no timer

// Each team has a shape as well as a number, so teams never depend on colour (same shapes as Jeopardy).
const TEAM_SHAPES = [
  '<path d="M12 2.5 L22.5 21 H1.5 Z"/>',
  '<circle cx="12" cy="12" r="10"/>',
  '<rect x="2.5" y="2.5" width="19" height="19" rx="1.5"/>',
  '<path d="M12 1 L23 12 L12 23 L1 12 Z"/>',
  '<path d="M12 1.5l3.1 6.6 7.2.9-5.3 5 1.4 7.1L12 17.6 5.6 21.1 7 14 1.7 9l7.2-.9z"/>',
  '<path d="M12 1.5 21.5 7v10L12 22.5 2.5 17V7z"/>'
];
const badge = i => `<span class="tbadge"><svg viewBox="0 0 24 24" aria-hidden="true">${TEAM_SHAPES[i]}</svg><b>${i + 1}</b></span>`;

// What the teams do on their whiteboards, one plain instruction per level
const BOARD_TASK = [
  'Write the number of the spot where it goes.',
  'Write the word that fits.',
  'One verb is wrong. Write the right verb.',
  'Write the sentence. One word is extra.'
];
// Place it: the spots are numbered so a whiteboard answer is quick to write and check
const SPOT_NUM = {A:'1', B:'2', D:'3', E:'4', C:'5'};

let T = load() || fresh();
let tick = 0;

function fresh(){
  return {screen:'setup', teams:[1, 2, 3, 4].map(n => ({name:'Team ' + n, score:0})), levels:[0, 1, 2, 3], time:30,
          plan:[], qi:0, shown:false, marks:{}, t0:0, back:null};
}
function load(){
  try { return JSON.parse(localStorage.getItem(SAVE_KEY)); } catch(e){ return null; }
}
function save(){
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(T)); } catch(e){}
}

/* ---------- game flow ---------- */
function start(){
  T.teams.forEach(t => { t.score = 0; });
  T.plan = [];
  for (const lvl of T.levels){
    const L = LEVELS[lvl];
    shuffle(L.data).slice(0, L.n).forEach(item => {
      T.plan.push({lvl, item, order:item.opts ? shuffle(item.opts) : item.tiles ? shuffle(item.tiles) : null});
    });
  }
  T.qi = 0;
  go('intro');
}
function go(screen){
  T.screen = screen;
  if (screen === 'q'){ T.shown = false; T.marks = {}; T.t0 = Date.now(); }
  save(); draw();
}
function next(){
  if (T.qi >= T.plan.length - 1) return go('end');
  const lvl = T.plan[T.qi].lvl;
  T.qi++;
  go(T.plan[T.qi].lvl !== lvl ? 'intro' : 'q');
}
function show(){
  T.shown = true;
  save(); draw();
}
function mark(i){
  if (T.screen !== 'q' || !T.shown || !T.teams[i]) return;
  if (T.marks[i]){ delete T.marks[i]; T.teams[i].score -= 1; }
  else { T.marks[i] = true; T.teams[i].score += 1; }
  save(); draw();
}
const standings = () => T.teams.map((t, i) => ({...t, i})).sort((a, b) => b.score - a.score);

/* ---------- screens ---------- */
function draw(){
  clearInterval(tick);
  const f = {setup, intro, q:question, end, edit}[T.screen] || setup;
  app.innerHTML = `<div class="wrap host teamsmode">${f()}</div>`;
  if (T.screen === 'q' && !T.shown && T.time){ tick = setInterval(countdown, 250); countdown(); }
}

function setup(){
  return `
  <div class="bar"><div class="left"><a class="btn ghost" href="/maya">Back</a></div>
    <div class="right"><button class="btn big-btn" data-act="start" data-main ${T.levels.length ? '' : 'disabled'}>Start</button></div></div>
  <h1 class="lvl">Teams</h1>
  <div class="setup">
    <section>
      <h2 class="sh">Teams</h2>
      ${teamRows(false)}
    </section>
    <section>
      <h2 class="sh">Levels</h2>
      <div class="picks">${LEVELS.map((L, k) => `<button class="pick${T.levels.includes(k) ? ' on' : ''}" data-act="level" data-k="${k}" aria-pressed="${T.levels.includes(k)}"><span class="box">${T.levels.includes(k) ? '✓' : ''}</span>${k + 1}. ${L.title} <span class="small">${L.n} questions</span></button>`).join('')}</div>
      <h2 class="sh">Time per question</h2>
      <div class="picks row">${TIMES.map(s => `<button class="pick${T.time === s ? ' on' : ''}" data-act="time" data-s="${s}" aria-pressed="${T.time === s}"><span class="box">${T.time === s ? '✓' : ''}</span>${s ? s + ' seconds' : 'No timer'}</button>`).join('')}</div>
    </section>
  </div>`;
}

// Team list for setup and for the Teams screen. With scores, each row also has − and + to correct points.
function teamRows(scores){
  return `<div class="trows">${T.teams.map((t, i) => `
    <div class="trow">${badge(i)}
      <input class="tname" data-i="${i}" value="${esc(t.name)}" maxlength="18" aria-label="Name of team ${i + 1}" spellcheck="false">
      ${scores ? `<button class="btn ghost sq" data-act="minus" data-i="${i}" aria-label="Take a point from ${esc(t.name)}">−</button><span class="tscore">${t.score}</span><button class="btn ghost sq" data-act="plus" data-i="${i}" aria-label="Give a point to ${esc(t.name)}">+</button>` : ''}
      <button class="btn ghost sq" data-act="drop" data-i="${i}" ${T.teams.length <= MIN_TEAMS ? 'disabled' : ''} aria-label="Remove ${esc(t.name)}">✕</button>
    </div>`).join('')}</div>
    <button class="btn ghost" data-act="add" ${T.teams.length >= MAX_TEAMS ? 'disabled' : ''}>Add a team</button>`;
}

function edit(){
  return `
  <div class="bar"><div class="left"><span class="chip solid">Teams and points</span></div>
    <div class="right"><button class="btn big-btn" data-act="done" data-main>Done</button></div></div>
  <p class="small">Change a name, correct a score with − and +, or add and remove teams.</p>
  ${teamRows(true)}`;
}

function scores(){
  const live = T.screen === 'q' && T.shown;
  return `<div class="teams${live ? ' live' : ''}">${T.teams.map((t, i) => `
    <button class="team${T.marks[i] ? ' right' : ''}" data-act="mark" data-i="${i}" ${live ? '' : 'disabled'} aria-pressed="${!!T.marks[i]}">
      ${badge(i)}<span class="tn">${esc(t.name)}</span><span class="ts">${t.score}</span>${T.marks[i] ? '<span class="tm">✓ +1</span>' : ''}
    </button>`).join('')}</div>`;
}

function topBar(){
  const p = T.plan[T.qi], L = LEVELS[p.lvl];
  const inLevel = T.plan.filter(x => x.lvl === p.lvl), n = inLevel.indexOf(p) + 1;
  return `<div class="bar"><div class="left"><span class="chip solid">Level ${p.lvl + 1} · ${L.title}</span><span class="count">${n} / ${inLevel.length}</span></div>
    <div class="right"><button class="btn ghost" data-act="teams">Teams</button><button class="btn ghost" data-act="finish">End game</button></div></div>`;
}

function intro(){
  const p = T.plan[T.qi], L = LEVELS[p.lvl];
  return `
  <div class="bar"><div class="left"><span class="chip">Level ${p.lvl + 1}</span></div>
    <div class="right"><button class="btn ghost" data-act="teams">Teams</button><button class="btn big-btn" data-act="go" data-main>Start level ${p.lvl + 1}</button></div></div>
  <div class="herorow">${maya(L.prop, 110)}<div class="hero"><p class="tag">Story: ${esc(L.story)}</p><h1 class="lvl">${L.title}</h1></div></div>
  <p class="how">${BOARD_TASK[p.lvl]}</p>
  <p class="small">Answer on your team’s whiteboard. Every team that gets it right scores 1 point.</p>
  ${scores()}`;
}

function question(){
  const p = T.plan[T.qi], it = p.item, shown = T.shown;
  let body = '';
  if (p.lvl === 0){
    const nums = shown ? {[it.a]:'✓ ' + SPOT_NUM[it.a]} : SPOT_NUM;
    body = `<div class="scene">${maya(LEVELS[0].prop, 84)}<div class="sentence">${shown ? hl(it.s, it.clues) : esc(it.s)}</div></div>
      <div class="stage">${tl({slots:shown ? Object.assign({}, ALL_GHOST, {[it.a]:'f new'}) : ALL_GHOST, nums})}</div>`;
  } else if (p.lvl === 1){
    const gap = shown ? `<span class="gap filled">${esc(it.a)}</span>` : '<span class="gap">&nbsp;</span>';
    body = `<div class="stage">${tl({slots:{[it.slot]:'f'}})}</div>
      <div class="scene">${maya(LEVELS[1].prop, 84)}<div class="sentence">${esc(it.pre)}${gap}${esc(it.post)}</div></div>
      <div class="opts">${p.order.map(o => `<span class="opt${shown && o === it.a ? ' right' : ''}">${esc(o)}</span>`).join('')}</div>`;
  } else if (p.lvl === 2){
    const words = it.t.map((w, i) => i !== it.err ? esc(w) : shown ? `<span class="word bad">${esc(w)}</span> <span class="word fixed">${esc(it.a)}</span>` : esc(w)).join(' ');
    body = `<div class="stage">${tl({slots:{[it.slot]:'f'}})}</div>
      <div class="scene">${maya(LEVELS[2].prop, 84)}<div class="sentence">${words}</div></div>
      <div class="opts">${p.order.map(o => `<span class="opt${shown && o === it.a ? ' right' : ''}">${esc(o)}</span>`).join('')}</div>`;
  } else {
    const also = it.ans.slice(1).map(a => esc(a) + '.').join(' · ');
    body = `<div class="stage">${tl({slots:{[it.slot]:'f'}})}</div>
      <div class="scene">${maya(LEVELS[3].prop, 84)}<div class="sentence">${shown ? esc(it.ans[0]) + '.' : p.order.map(w => `<span class="tile">${esc(w)}</span>`).join(' ')}</div></div>
      ${shown && also ? `<p class="small">Also right: ${also}</p>` : ''}`;
  }
  const where = p.lvl === 0 ? `It’s ${SLOT[it.a].name}.` : `The timeline shows ${SLOT[it.slot].name}.`;
  const timer = !shown && T.time ? `<div class="timer" style="--dur:${T.time}s"><span style="animation-delay:-${((Date.now() - T.t0) / 1000).toFixed(2)}s"></span></div>` : '';
  return topBar() + timer + body + `
  <div class="actions">
    <p class="caption" id="cap">${shown ? where + ' <span class="small">Click the teams that got it right.</span>' : BOARD_TASK[p.lvl]}</p>
    <span class="secs" id="secs"></span>
    ${shown ? `<button class="btn" data-act="next" data-main>${T.qi >= T.plan.length - 1 ? 'Final scores' : 'Next'}</button>`
            : `<button class="btn ghost" data-act="skip">Skip</button><button class="btn" data-act="show" data-main>Show answer</button>`}
  </div>
  ${scores()}`;
}
function countdown(){
  const left = Math.max(0, T.time - (Date.now() - T.t0) / 1000);
  const s = $('#secs'); if (s) s.textContent = left > 0 ? Math.ceil(left) : '';
  if (left <= 0){
    clearInterval(tick);
    const c = $('#cap'); if (c) c.innerHTML = '<b class="boards">Boards up!</b>';
  }
}

function end(){
  const st = standings(), best = st[0].score, winners = st.filter(t => t.score === best);
  const head = winners.length > 1 ? 'It’s a tie!' : `${esc(winners[0].name)} wins!`;
  return `
  <div class="bar"><div class="left"><span class="chip solid">Final scores</span></div>
    <div class="right"><button class="btn ghost" data-act="newteams">New teams</button><button class="btn big-btn" data-act="again" data-main>Play again</button></div></div>
  <h1 class="lvl">${head}</h1>
  <ol class="board">${st.map((t, k) => `<li><b>${k && t.score === st[k - 1].score ? '' : k + 1}</b><span class="nm">${badge(t.i)} ${esc(t.name)}</span><span class="sc">${t.score}</span></li>`).join('')}</ol>`;
}

/* ---------- events ---------- */
app.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b || b.disabled) return;
  const act = b.dataset.act, i = Number(b.dataset.i);
  if (act === 'start') start();
  else if (act === 'go') go('q');
  else if (act === 'show') show();
  else if (act === 'skip' || act === 'next') next();
  else if (act === 'mark') mark(i);
  else if (act === 'teams'){ T.back = T.screen; T.screen = 'edit'; save(); draw(); }
  else if (act === 'done'){ T.screen = T.back || 'setup'; save(); draw(); }
  else if (act === 'finish'){ if (confirm('End the game and show the final scores?')) go('end'); }
  else if (act === 'again') start();
  else if (act === 'newteams'){ T = Object.assign(fresh(), {levels:T.levels, time:T.time}); save(); draw(); }
  else if (act === 'level'){
    const k = Number(b.dataset.k);
    T.levels = T.levels.includes(k) ? T.levels.filter(x => x !== k) : [...T.levels, k].sort();
    save(); draw();
  }
  else if (act === 'time'){ T.time = Number(b.dataset.s); save(); draw(); }
  else if (act === 'add'){ if (T.teams.length < MAX_TEAMS){ T.teams.push({name:'Team ' + (T.teams.length + 1), score:0}); save(); draw(); } }
  else if (act === 'drop'){
    if (T.teams.length > MIN_TEAMS && confirm(`Remove ${T.teams[i].name}?`)){ T.teams.splice(i, 1); T.marks = {}; save(); draw(); }
  }
  else if (act === 'plus' || act === 'minus'){ T.teams[i].score += act === 'plus' ? 1 : -1; save(); draw(); }
});
app.addEventListener('input', e => {
  if (!e.target.classList.contains('tname')) return;
  T.teams[Number(e.target.dataset.i)].name = e.target.value;
  save();
});
app.addEventListener('focusout', e => {
  if (!e.target.classList.contains('tname')) return;
  const t = T.teams[Number(e.target.dataset.i)];
  t.name = t.name.replace(/\s+/g, ' ').trim() || 'Team ' + (Number(e.target.dataset.i) + 1);
  e.target.value = t.name;
  save();
});
document.addEventListener('keydown', e => {
  if (e.target.closest && e.target.closest('input, button, a')) return;
  if (/^[1-6]$/.test(e.key) && T.screen === 'q' && T.shown){ mark(Number(e.key) - 1); return; }
  if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowRight'){
    const b = $('[data-main]');
    if (b && !b.disabled){ e.preventDefault(); b.click(); }
  }
});

draw();
