const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const WebSocket = require('ws');

const PORT = process.env.PORT || 3000;
const ROOT = path.join(__dirname, 'public');
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'accounts.json');
fs.mkdirSync(DATA_DIR, { recursive: true });
let accounts = Object.create(null);
try {
  const loaded = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
  if (loaded && typeof loaded === 'object' && !Array.isArray(loaded)) accounts = Object.assign(Object.create(null), loaded);
} catch (err) {
  if (err.code !== 'ENOENT') console.error('帳號資料讀取失敗：', err.message);
}
function saveDB() {
  const temp = DB_FILE + '.tmp';
  fs.writeFileSync(temp, JSON.stringify(accounts, null, 2), { mode: 0o600 });
  fs.renameSync(temp, DB_FILE);
}
function normalizeUsername(value) { return String(value || '').trim().normalize('NFKC').toLocaleLowerCase('en-US'); }
const sessions = new Map();
const players = new Map();
const allowedCharacters = ['kaneki','touka','juuzou','tsukiyama','hide'];
const allowedItems = new Set(['potion','herb','slime_core','ghoul_shard','training_blade','iron_sword','quinque','traveler_coat','ghoul_mantle']);
const allowedWeapons = new Set(['training_blade','iron_sword','quinque']);
const allowedArmor = new Set(['traveler_coat','ghoul_mantle']);
function safeProfile(p = {}) {
  const inventory = Array.isArray(p.inventory)
    ? p.inventory.slice(0, 40).map(x => ({
        id: allowedItems.has(String(x.id || '')) ? String(x.id) : 'potion',
        qty: Math.max(0, Math.min(999, Math.floor(Number(x.qty) || 0)))
      })).filter(x => x.qty > 0)
    : [{ id: 'potion', qty: 3 }, { id: 'herb', qty: 2 }];
  const questIds = ['slime_hunt', 'crystal_hunt', 'ghoul_hunt', 'boss_hunt'];
  const quests = {};
  for (const id of questIds) {
    const q = p.quests && p.quests[id];
    if (q && typeof q === 'object') {
      quests[id] = {
        accepted: Boolean(q.accepted),
        progress: Math.max(0, Math.min(100, Math.floor(Number(q.progress) || 0))),
        completed: Boolean(q.completed)
      };
    }
  }
  const equipment = p.equipment && typeof p.equipment === 'object' ? p.equipment : {};
  const maxHp = Math.max(100, Math.min(5000, Math.floor(Number(p.maxHp) || 100)));
  return {
    character: allowedCharacters.includes(p.character) ? p.character : 'kaneki',
    level: Math.max(1, Math.min(99, Math.floor(Number(p.level) || 1))),
    xp: Math.max(0, Math.min(999999, Math.floor(Number(p.xp) || 0))),
    hp: Math.max(1, Math.min(maxHp, Math.floor(Number(p.hp) || 100))),
    maxHp,
    gold: Math.max(0, Math.min(999999, Math.floor(Number(p.gold) || 0))),
    kills: Math.max(0, Math.min(999999, Math.floor(Number(p.kills) || 0))),
    inventory,
    equipment: {
      weapon: allowedWeapons.has(String(equipment.weapon)) ? String(equipment.weapon) : 'training_blade',
      armor: allowedArmor.has(String(equipment.armor)) ? String(equipment.armor) : 'traveler_coat'
    },
    quests,
    zone: ['moonfield', 'crystal_forest', 'ghoul_ruins'].includes(p.zone) ? p.zone : 'moonfield'
  };
}
function json(res, code, data) { res.writeHead(code, {'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'}); res.end(JSON.stringify(data)); }
function readBody(req) { return new Promise((resolve,reject)=>{let body='';req.on('data',c=>{body+=c;if(body.length>1e5)req.destroy();});req.on('end',()=>{try{resolve(JSON.parse(body||'{}'));}catch{reject(new Error('JSON 格式錯誤'));}});req.on('error',reject);}); }
function tokenFor(username) { const token=crypto.randomBytes(32).toString('hex'); sessions.set(token, username); return token; }
function publicAccount(username) { const a=accounts[username]; return {username: a.username || username, profile:safeProfile(a.profile)}; }
function authUser(req) { const token=(req.headers.authorization||'').replace(/^Bearer\s+/i,''); return sessions.get(token); }
const server = http.createServer(async (req,res)=>{
  try {
    const url = new URL(req.url, 'http://localhost');
    if (req.method === 'GET' && url.pathname === '/api/health') {
      return json(res, 200, { ok: true, service: '星界物語 Online', auth: true, dataDirectoryWritable: fs.existsSync(DATA_DIR) });
    }
    if (req.method==='POST' && url.pathname==='/api/register') {
      const b=await readBody(req), username=normalizeUsername(b.username), password=String(b.password||'');
      if(!/^[\p{L}\p{N}_-]{3,16}$/u.test(username)) return json(res,400,{error:'帳號請使用 3～16 個中英文、數字或 _ - 字元。'});
      if(password.length<6 || password.length>72) return json(res,400,{error:'密碼長度需要 6～72 個字元。'});
      if(Object.prototype.hasOwnProperty.call(accounts, username)) return json(res,409,{error:'這個帳號已經註冊，請直接登入。'});
      const salt=crypto.randomBytes(16).toString('hex');
      const hash=crypto.scryptSync(password,salt,64).toString('hex');
      accounts[username]={username, salt,hash,profile:safeProfile({character:b.character})};
      try { saveDB(); } catch (err) { delete accounts[username]; console.error('帳號資料保存失敗：', err); return json(res,500,{error:'伺服器無法保存帳號資料，請檢查 Render 磁碟設定。'}); }
      const token=tokenFor(username); return json(res,201,{token,...publicAccount(username)});
    }
    if(req.method==='POST' && url.pathname==='/api/login') {
      const b=await readBody(req), username=normalizeUsername(b.username), password=String(b.password||''), a=accounts[username];
      if(!a || !a.salt || !a.hash || password.length>72) return json(res,401,{error:'帳號或密碼錯誤。'});
      const hash=crypto.scryptSync(password,a.salt,64).toString('hex');
      const stored = Buffer.from(a.hash, 'hex');
      const candidate = Buffer.from(hash, 'hex');
      if(stored.length !== candidate.length || !crypto.timingSafeEqual(candidate,stored)) return json(res,401,{error:'帳號或密碼錯誤。'});
      const token=tokenFor(username); return json(res,200,{token,...publicAccount(username)});
    }
    if(req.method==='GET' && url.pathname==='/api/profile') {
      const username=authUser(req); if(!username) return json(res,401,{error:'請先登入。'});
      return json(res,200,publicAccount(username));
    }
    if(req.method==='POST' && url.pathname==='/api/profile') {
      const username=authUser(req); if(!username) return json(res,401,{error:'登入已逾時，請重新登入。'});
      const b=await readBody(req); accounts[username].profile=safeProfile(b.profile); saveDB();
      return json(res,200,{profile:accounts[username].profile});
    }
    let pathname=decodeURIComponent(url.pathname); if(pathname==='/') pathname='/index.html';
    const file=path.resolve(ROOT,'.'+pathname);
    if(!file.startsWith(ROOT+path.sep) && file!==path.join(ROOT,'index.html')) {res.writeHead(403);return res.end('Forbidden');}
    fs.readFile(file,(err,data)=>{if(err){res.writeHead(404);return res.end('Not found');}
      const ext=path.extname(file); const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json'};
      res.writeHead(200,{'Content-Type':types[ext]||'application/octet-stream','Cache-Control':ext==='.html'?'no-cache':'public, max-age=300'});res.end(data);
    });
  } catch(e) { json(res,400,{error:e.message||'請求失敗'}); }
});
const wss=new WebSocket.Server({server});
function send(ws,obj){if(ws.readyState===WebSocket.OPEN)ws.send(JSON.stringify(obj));}
function broadcast(obj,except){const data=JSON.stringify(obj);for(const c of wss.clients)if(c!==except&&c.readyState===WebSocket.OPEN)c.send(data);}
wss.on('connection',ws=>{
  const id=crypto.randomBytes(5).toString('hex');
  const p={id,name:'冒險者',character:'kaneki',x:0,z:0,rot:0,level:1,zone:'moonfield'};
  players.set(id,p); send(ws,{type:'welcome',id,players:[...players.values()]}); broadcast({type:'join',player:p},ws);
  ws.on('message',raw=>{let m;try{m=JSON.parse(raw.toString());}catch{return;}const player=players.get(id);if(!player)return;
    if(m.type==='move'){player.x=clamp(Number(m.x)||0,-180,180);player.z=clamp(Number(m.z)||0,-180,180);player.rot=Number(m.rot)||0;player.level=Math.max(1,Math.min(99,Number(m.level)||1));player.zone=['moonfield','crystal_forest','ghoul_ruins'].includes(m.zone)?m.zone:'moonfield';broadcast({type:'move',player},ws);send(ws,{type:'zonePlayers',players:[...players.values()].filter(other=>other.id!==id&&other.zone===player.zone)});}
    else if(m.type==='name'){player.name=String(m.name||'冒險者').slice(0,16);if(allowedCharacters.includes(m.character))player.character=m.character;broadcast({type:'rename',player});}
    else if(m.type==='chat')broadcast({type:'chat',id,name:player.name,text:String(m.text||'').slice(0,120)});
    else if(m.type==='attack'||m.type==='skill')broadcast({type:m.type,id,skill:String(m.skill||'basic').slice(0,24),x:player.x,z:player.z,rot:player.rot,zone:player.zone});
  });
  ws.on('close',()=>{players.delete(id);broadcast({type:'leave',id});});
});
function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
server.listen(PORT,'0.0.0.0',()=>console.log(`星界物語 Online running on port ${PORT}`));
