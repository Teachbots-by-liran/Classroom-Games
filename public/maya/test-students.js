/* Practice helper: /maya/live?test=30 adds 30 pretend students who join and answer by themselves,
   so the live game can be tried without a class. They use the same connection as real phones and
   pick the right spot about two times out of three. Without ?test= this file does nothing. */
(() => {
  const n = Math.min(60, Number(new URLSearchParams(location.search).get('test')) || 0);
  if (!n) return;
  const NAMES = ['Noa','Itai','Yael','Omer','Shira','Daniel','Maya B','Ariel','Tamar','Yonatan','Lior','Roni','Eden','Amit','Gal',
                 'Nadav','Hila','Ido','Michal','Tom','Adi','Yuval','Ofek','Shani','Dor','Inbar','Lia','Ben','Agam','Neta'];

  function student(i, pin){
    const id = `test-${i}-${Math.random().toString(16).slice(2, 10)}`;
    const name = NAMES[i % NAMES.length] + (i >= NAMES.length ? ' ' + (Math.floor(i / NAMES.length) + 1) : '');
    const done = new Set();
    const c = Live.join(pin, id, {
      status(s){ if (s === 'open') c.send({type:'join', name}); },
      message(m){
        if (m.type !== 'view' || m.v.screen !== 'question' || m.v.picked || done.has(m.v.qi)) return;
        done.add(m.v.qi);
        const slot = Math.random() < 0.65 ? G.items[m.v.qi].a : 'ABCDEFG'[Math.floor(Math.random() * 7)];
        setTimeout(() => c.send({type:'answer', qi:m.v.qi, slot}), 1500 + Math.random() * 12000);
      }
    });
  }

  const wait = setInterval(() => {
    if (!G.pin) return;
    clearInterval(wait);
    for (let i = 0; i < n; i++) setTimeout(() => student(i, G.pin), i * 120);
  }, 300);
})();
