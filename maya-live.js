// Live Maya's Timeline: passes messages between the host screen (projector) and the students' phones.
// The server keeps no game data. Nicknames, answers and scores live in the host's browser; a room here is
// only a PIN and the open connections, held in memory and forgotten when the game ends.
const { WebSocketServer } = require('ws');
const crypto = require('crypto');

const HOST_GONE_LIMIT = 15 * 60 * 1000;   // a room waits this long for the host page to come back (a reload)
const ROOM_MAX_AGE = 12 * 60 * 60 * 1000; // and is deleted after this long in any case
const MAX_PLAYERS = 100;

const rooms = new Map(); // pin -> { key, host, hostGoneAt, players: Map(id -> socket), made }

function newPin() {
  let pin;
  do { pin = String(crypto.randomInt(100000, 1000000)); } while (rooms.has(pin));
  return pin;
}

const send = (ws, data) => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(data)); };
function parse(raw) {
  try { return JSON.parse(raw); } catch { return null; }
}

function closeRoom(pin) {
  const room = rooms.get(pin);
  if (!room) return;
  rooms.delete(pin);
  for (const ws of room.players.values()) { send(ws, { type: 'ended' }); ws.close(); }
  if (room.host) room.host.close();
}

function hostConnected(ws, q) {
  // A host page that reloads comes back with its PIN and key and gets the same room.
  let pin = q.get('pin'), room = rooms.get(pin);
  if (!room || room.key !== q.get('key')) {
    pin = newPin();
    room = { key: crypto.randomBytes(12).toString('hex'), host: null, hostGoneAt: 0, players: new Map(), made: Date.now() };
    rooms.set(pin, room);
  }
  if (room.host && room.host !== ws) room.host.close();
  room.host = ws; room.hostGoneAt = 0;
  send(ws, { type: 'room', pin, key: room.key, online: [...room.players.keys()] });

  ws.on('message', raw => {
    const m = parse(raw);
    if (!m) return;
    if (m.type === 'end') return closeRoom(pin);
    if (m.to === '*') { for (const p of room.players.values()) send(p, m.msg); }
    else if (m.to) send(room.players.get(m.to), m.msg);
  });
  ws.on('close', () => { if (room.host === ws) { room.host = null; room.hostGoneAt = Date.now(); } });
}

function playerConnected(ws, q) {
  const pin = q.get('pin'), id = q.get('id') || '';
  const room = rooms.get(pin);
  if (!room || !/^[a-z0-9-]{8,40}$/.test(id)) { send(ws, { type: 'no-room' }); return ws.close(); }
  if (!room.players.has(id) && room.players.size >= MAX_PLAYERS) { send(ws, { type: 'full' }); return ws.close(); }

  const old = room.players.get(id);
  room.players.set(id, ws);
  if (old) old.close(); // the same phone, reconnected
  send(room.host, { type: 'hello', id });

  ws.on('message', raw => {
    const msg = parse(raw);
    if (msg) send(room.host, { type: 'msg', from: id, msg });
  });
  ws.on('close', () => {
    if (room.players.get(id) !== ws) return;
    room.players.delete(id);
    send(room.host, { type: 'bye', id });
  });
}

function attach(server) {
  const wss = new WebSocketServer({ server, path: '/maya-live', maxPayload: 16 * 1024 });
  wss.on('connection', (ws, req) => {
    ws.alive = true;
    ws.on('pong', () => { ws.alive = true; });
    const q = new URL(req.url, 'http://localhost').searchParams;
    if (q.get('role') === 'host') hostConnected(ws, q); else playerConnected(ws, q);
  });

  // Every 30 seconds: drop connections that stopped answering (a phone that went to sleep), and old rooms.
  setInterval(() => {
    for (const ws of wss.clients) {
      if (!ws.alive) { ws.terminate(); continue; }
      ws.alive = false; ws.ping();
    }
    const now = Date.now();
    for (const [pin, room] of rooms) {
      if (now - room.made > ROOM_MAX_AGE || (!room.host && now - room.hostGoneAt > HOST_GONE_LIMIT)) closeRoom(pin);
    }
  }, 30 * 1000).unref();
}

module.exports = { attach };
