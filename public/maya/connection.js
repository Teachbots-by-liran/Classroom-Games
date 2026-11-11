/* The only file that knows how the host screen and the phones reach each other.
   Today it talks to our own server (maya-live.js) over a WebSocket. To move to Firebase or another
   service, rewrite this file and keep Live.host() and Live.join() working the same way. */
const Live = (() => {
  const address = query => `${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/maya-live?${new URLSearchParams(query)}`;

  // Keeps one connection open and reconnects after a drop (a phone going to sleep, the Wi-Fi blinking).
  function keepOpen(query, onData, onStatus){
    let ws = null, stopped = false, tries = 0, timer = 0;
    function open(){
      clearTimeout(timer);
      if (stopped) return;
      ws = new WebSocket(address(query()));
      ws.onopen = () => { tries = 0; onStatus('open'); };
      ws.onmessage = e => { let d; try { d = JSON.parse(e.data); } catch(err){ return; } onData(d); };
      ws.onclose = () => {
        if (stopped) return;
        onStatus('reconnecting');
        timer = setTimeout(open, Math.min(8000, 500 * 2 ** tries++));
      };
    }
    // a phone that wakes up reconnects at once instead of waiting for the next try
    document.addEventListener('visibilitychange', () => { if (!document.hidden && !stopped && ws && ws.readyState > 1) open(); });
    open();
    return {
      send: d => { if (ws && ws.readyState === 1){ ws.send(JSON.stringify(d)); return true; } return false; },
      stop: () => { stopped = true; clearTimeout(timer); if (ws) ws.close(); }
    };
  }

  // The host screen. `saved` = {pin, key} from before a reload, or null for a new game.
  // h.room(pin, key, onlineIds) · h.hello(id) · h.bye(id) · h.message(id, msg) · h.status('open' | 'reconnecting')
  function host(saved, h){
    let pin = saved && saved.pin, key = saved && saved.key;
    const c = keepOpen(() => pin ? {role:'host', pin, key} : {role:'host'}, d => {
      if (d.type === 'room'){ pin = d.pin; key = d.key; h.room(pin, key, d.online || []); }
      else if (d.type === 'hello') h.hello(d.id);
      else if (d.type === 'bye') h.bye(d.id);
      else if (d.type === 'msg') h.message(d.from, d.msg);
    }, s => h.status(s));
    return {
      send: (id, msg) => c.send({to:id, msg}),
      end: () => { c.send({type:'end'}); c.stop(); }
    };
  }

  // A student's phone. `id` is a random id kept on the phone, so a reload rejoins as the same player.
  // h.message(msg) · h.status('open' | 'reconnecting' | 'no-room' | 'full' | 'ended')
  function join(pin, id, h){
    const c = keepOpen(() => ({role:'player', pin, id}), d => {
      if (d.type === 'no-room' || d.type === 'full' || d.type === 'ended'){ c.stop(); h.status(d.type); }
      else h.message(d);
    }, s => h.status(s));
    return { send: msg => c.send(msg), leave: () => c.stop() };
  }

  return {host, join};
})();
