const http = require("http");
const fs = require("fs");
const path = require("path");
const WebSocket = require("ws");

const PORT = process.env.PORT || 3000;
const ROOT = path.join(__dirname, "public");
const players = new Map();

const server = http.createServer((req, res) => {
  let pathname = decodeURIComponent((req.url || "/").split("?")[0]);
  if (pathname === "/") pathname = "/index.html";
  const file = path.join(ROOT, pathname);
  if (!file.startsWith(ROOT)) { res.writeHead(403); return res.end("Forbidden"); }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); return res.end("Not found"); }
    const ext = path.extname(file);
    const types = { ".html":"text/html; charset=utf-8", ".js":"text/javascript", ".css":"text/css" };
    res.writeHead(200, { "Content-Type": types[ext] || "application/octet-stream" });
    res.end(data);
  });
});

const wss = new WebSocket.Server({ server });
function send(ws, obj) { if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(obj)); }
function broadcast(obj, except) {
  const data = JSON.stringify(obj);
  for (const client of wss.clients) if (client !== except && client.readyState === WebSocket.OPEN) client.send(data);
}
wss.on("connection", ws => {
  const id = Math.random().toString(36).slice(2, 10);
  const player = { id, name: "冒險者-" + id.slice(0,3), character: "kaneki", x: 0, y: 0, z: 0, rot: 0, level: 1 };
  players.set(id, player);
  send(ws, { type:"welcome", id, players:[...players.values()] });
  broadcast({ type:"join", player }, ws);
  ws.on("message", raw => {
    let msg; try { msg = JSON.parse(raw.toString()); } catch { return; }
    const p = players.get(id); if (!p) return;
    if (msg.type === "select") {
      const allowed = ["kaneki", "touka", "juuzou", "tsukiyama", "hide"];
      if (typeof msg.name === "string") p.name = msg.name.slice(0,16) || p.name;
      if (allowed.includes(msg.character)) p.character = msg.character;
      broadcast({ type:"character", player:p }, ws);
      send(ws, { type:"selected", player:p });
    } else if (msg.type === "move") {
      p.x = clamp(Number(msg.x)||0, -180, 180);
      p.z = clamp(Number(msg.z)||0, -180, 180);
      p.rot = Number(msg.rot)||0;
      p.level = Math.max(1, Math.min(99, Number(msg.level)||1));
      broadcast({ type:"move", player:p }, ws);
    } else if (msg.type === "name" && typeof msg.name === "string") {
      p.name = msg.name.slice(0,16) || p.name;
      broadcast({ type:"rename", player:p });
    } else if (msg.type === "chat" && typeof msg.text === "string") {
      broadcast({ type:"chat", id, name:p.name, text:msg.text.slice(0,120) });
    } else if (msg.type === "attack") {
      broadcast({ type:"attack", id, x:p.x, z:p.z, rot:p.rot });
    }
  });
  ws.on("close", () => { players.delete(id); broadcast({ type:"leave", id }); });
});
function clamp(v,a,b){ return Math.max(a,Math.min(b,v)); }
server.listen(PORT, "0.0.0.0", () => console.log(`Anime MMORPG running on port ${PORT}`));