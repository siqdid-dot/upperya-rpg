import * as THREE from "three";

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9bd4ed);
scene.fog = new THREE.Fog(0x9bd4ed, 45, 175);
const camera = new THREE.PerspectiveCamera(68, innerWidth/innerHeight, .1, 300);
const renderer = new THREE.WebGLRenderer({antialias:true});
renderer.setSize(innerWidth,innerHeight); renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.15;
document.querySelector("#game").appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xdff5ff,0x6b805a,2.0));
const sun=new THREE.DirectionalLight(0xfff0d3,2.3); sun.position.set(-35,60,25); sun.castShadow=true; sun.shadow.mapSize.set(2048,2048); scene.add(sun);
const mat=(color,roughness=.85)=>new THREE.MeshStandardMaterial({color,roughness});
const ground=new THREE.Mesh(new THREE.PlaneGeometry(420,420),mat(0x6f9b68));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
const grid=new THREE.GridHelper(400,80,0x8ab78a,0x7ca778);grid.position.y=.015;grid.material.transparent=true;grid.material.opacity=.18;scene.add(grid);

// Distant mountains and a fantasy settlement silhouette
for(let i=0;i<34;i++){const a=i/34*Math.PI*2,r=145+Math.random()*25,h=18+Math.random()*30;const m=new THREE.Mesh(new THREE.ConeGeometry(12+Math.random()*12,h,5),mat(i%2?0x718e9b:0x879eaa));m.position.set(Math.cos(a)*r,h/2-2,Math.sin(a)*r);m.rotation.y=Math.random()*2;scene.add(m);}
function tree(x,z,s=1){const g=new THREE.Group();const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.25*s,.42*s,3*s,7),mat(0x604a38));trunk.position.y=1.5*s;g.add(trunk);for(let j=0;j<3;j++){const crown=new THREE.Mesh(new THREE.ConeGeometry((2.0-j*.25)*s,3.5*s,7),mat(j===1?0x3c875e:0x4c9b68));crown.position.y=(3+j*1.15)*s;g.add(crown);}g.position.set(x,0,z);g.traverse(o=>{if(o.isMesh)o.castShadow=true;});scene.add(g);}
for(let i=0;i<100;i++){let a=Math.random()*Math.PI*2,r=24+Math.random()*115;tree(Math.cos(a)*r,Math.sin(a)*r,.65+Math.random()*.7);}
function crystal(x,z,color=0x79eaff){const m=new THREE.Mesh(new THREE.OctahedronGeometry(1.5),new THREE.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.5,metalness:.25,roughness:.25}));m.position.set(x,1.5,z);m.scale.y=1.8;scene.add(m);}
for(let i=0;i<18;i++)crystal((Math.random()-.5)*110,(Math.random()-.5)*110,i%3?0x79eaff:0xc7a0ff);

// Stylized 3D anime character roster: custom meshes, layered hair, face details and kagune.
const CHARACTER_DATA={
 kaneki:{name:"金木研",hair:0xf0eee8,coat:0x202b3c,shirt:0x111923,eye:0x9c1728,kagune:0x9b1734,style:"kaneki"},
 touka:{name:"霧嶋董香",hair:0x26354f,coat:0x334e70,shirt:0xe5eaf2,eye:0x6c8ec5,kagune:0x8d5bd1,style:"touka"},
 juuzou:{name:"鈴屋什造",hair:0xe9e5dc,coat:0xb9bec8,shirt:0x242a36,eye:0xd94b54,kagune:0xbfc4ce,style:"juuzou"},
 tsukiyama:{name:"月山習",hair:0x49364f,coat:0x4b3048,shirt:0xe8e2eb,eye:0x8d294b,kagune:0x762044,style:"tsukiyama"},
 hide:{name:"永近英良",hair:0xd7a54b,coat:0xb38a4e,shirt:0xe6d7b8,eye:0x567b9a,kagune:0x8a9ba8,style:"hide"}
};
let selectedCharacter="kaneki";
const skinMat=()=>new THREE.MeshStandardMaterial({color:0xf0cbb7,roughness:.78});
function makeHero(characterId="kaneki"){
 const data=CHARACTER_DATA[characterId]||CHARACTER_DATA.kaneki,g=new THREE.Group();g.userData.character=characterId;g.userData.walkParts=[];
 const material=(color,rough=.8,metal=0)=>new THREE.MeshStandardMaterial({color,roughness:rough,metalness:metal});
 const skin=skinMat(),hairMat=material(data.hair),coatMat=material(data.coat),shirtMat=material(data.shirt),dark=material(0x20202a),eyeWhite=material(0xfff7ec),iris=material(data.eye,.35),shoeMat=material(0x202733);
 function mesh(geo,matr,x,y,z,sx=1,sy=1,sz=1){const m=new THREE.Mesh(geo,matr);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;m.receiveShadow=true;g.add(m);return m;}
 // Legs, boots and torso use smooth rounded forms for a recognizable anime silhouette.
 for(const side of [-1,1]){const leg=mesh(new THREE.CapsuleGeometry(.14,.56,5,10),coatMat,side*.19,.55,0);g.userData.walkParts.push({mesh:leg,phase:side===1?0:Math.PI,kind:"leg"});mesh(new THREE.BoxGeometry(.29,.16,.43),shoeMat,side*.19,.13,.07);}
 mesh(new THREE.CapsuleGeometry(.34,.62,6,12),coatMat,0,1.32,0,1.05,1.12,.72);
 mesh(new THREE.CapsuleGeometry(.19,.44,5,10),shirtMat,0,1.37,.245,.9,1,.5);
 // Collar and jacket lapels.
 for(const side of [-1,1]){const lapel=mesh(new THREE.ConeGeometry(.13,.46,4),shirtMat,side*.13,1.63,.31,.7,1,.28);lapel.rotation.z=side*.35;}
 // Arms with hands.
 for(const side of [-1,1]){const arm=mesh(new THREE.CapsuleGeometry(.115,.53,5,9),coatMat,side*.43,1.35,0);arm.rotation.z=side*-.13;g.userData.walkParts.push({mesh:arm,phase:side===1?Math.PI:0,kind:"arm"});mesh(new THREE.SphereGeometry(.115,12,10),skin,side*.45,.96,.045);}
 // Large anime head, ears, eyes, brows and tiny nose.
 mesh(new THREE.SphereGeometry(.39,24,20),skin,0,2.18,.025,1,.99,.88);
 for(const side of [-1,1]){mesh(new THREE.SphereGeometry(.075,12,10),skin,side*.385,2.18,.015);mesh(new THREE.SphereGeometry(.083,16,12),eyeWhite,side*.15,2.19,.365,.92,.76,.35);mesh(new THREE.SphereGeometry(.047,14,12),iris,side*.15,2.19,.402,.95,1,.42);mesh(new THREE.SphereGeometry(.022,10,8),dark,side*.15,2.19,.421);const brow=mesh(new THREE.BoxGeometry(.15,.025,.035),hairMat,side*.15,2.31,.37);brow.rotation.z=side*-.12;}
 mesh(new THREE.SphereGeometry(.035,10,8),material(0xd99f8b),0,2.1,.39,.7,.75,.7);
 // Hair cap plus individually tapered locks framing the face.
 mesh(new THREE.SphereGeometry(.415,20,16,0,Math.PI*2,0,Math.PI*.57),hairMat,0,2.34,-.005,1.03,.94,1.02);
 for(let i=0;i<9;i++){const a=(i/9)*Math.PI*2;const lock=mesh(new THREE.ConeGeometry(.105,.42,7),hairMat,Math.cos(a)*.31,2.35+((i%3)*.035),Math.sin(a)*.25,.9,1.2,.9);lock.rotation.z=Math.cos(a)*-.5;lock.rotation.x=Math.sin(a)*.35;}
 for(let i=0;i<5;i++){const bang=mesh(new THREE.ConeGeometry(.085,.32,7),hairMat,-.25+i*.125,2.22,.34,.8,1.25,.8);bang.rotation.x=-.22;bang.rotation.z=(i-2)*-.12;}
 // Signature costume details.
 if(characterId==="kaneki"){
  const mask=mesh(new THREE.BoxGeometry(.31,.18,.07),dark,0,2.02,.365,.9,.85,.55);mask.rotation.x=-.08;
  mesh(new THREE.SphereGeometry(.055,12,10),material(0xb51e36),.16,2.19,.43,.65,1,.5);
 } else if(characterId==="touka"){
  const ribbon=mesh(new THREE.BoxGeometry(.24,.07,.06),material(0x6c8db7),0,2.52,-.03);ribbon.rotation.z=.12;
 } else if(characterId==="juuzou"){
  for(let i=0;i<3;i++){const stitch=mesh(new THREE.SphereGeometry(.025,8,8),material(0xb52d43),-.12+i*.12,2.03,.39);}
  for(const side of [-1,1]){const tool=mesh(new THREE.ConeGeometry(.045,.38,6),material(0xc7ccd3,.3,.7),side*.58,1.15,.12);tool.rotation.z=side*-.65;}
 } else if(characterId==="tsukiyama"){
  const tie=mesh(new THREE.ConeGeometry(.055,.34,5),material(0x9a2448),0,1.42,.34);tie.rotation.x=Math.PI;
  mesh(new THREE.BoxGeometry(.66,.07,.04),material(0xe6ddec),0,1.7,.22);
 } else {
  mesh(new THREE.BoxGeometry(.5,.08,.07),material(0xeee1c7),0,1.72,.22);
 }
 // Weapon and character-specific kagune appendages.
 const sword=new THREE.Group();const blade=new THREE.Mesh(new THREE.BoxGeometry(.095,1.05,.065),material(0xbceeff,.22,.8));blade.position.y=.58;sword.add(blade);const hilt=new THREE.Mesh(new THREE.BoxGeometry(.28,.1,.13),material(0xd6ad61,.4,.55));hilt.position.y=.08;sword.add(hilt);sword.position.set(.62,1.05,0);sword.rotation.z=-.32;g.add(sword);g.userData.sword=sword;
 const appendages=new THREE.Group();appendages.position.set(0,1.25,-.28);g.add(appendages);g.userData.appendages=appendages;g.userData.kaguneParts=[];
 if(["kaneki","touka","tsukiyama"].includes(characterId)){
  const count=characterId==="kaneki"?4:characterId==="touka"?4:3;
  for(let i=0;i<count;i++){
   const side=i%2===0?1:-1,curve=new THREE.CatmullRomCurve3([new THREE.Vector3(0,0,0),new THREE.Vector3(side*(.5+i*.07),.15,-.2),new THREE.Vector3(side*(.8+i*.09),.45+i*.08,-.35),new THREE.Vector3(side*(.65+i*.12),.9+i*.1,-.5)]);
   const pivot=new THREE.Group();pivot.position.set(side*.08,(i%2)*.08,0);const tentacle=new THREE.Mesh(new THREE.TubeGeometry(curve,22,characterId==="touka"?.095:.12,9,false),material(data.kagune,.38,.12));tentacle.castShadow=true;pivot.add(tentacle);appendages.add(pivot);g.userData.kaguneParts.push({pivot,phase:i*1.45});
  }
 }
 g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});return g;
}
let player=makeHero(selectedCharacter);scene.add(player);
let playerId=null,ws=null,started=false,username='',token='',profile=null;
let hp=100,maxHp=100,xp=0,gold=0,kills=0,level=1,attackCooldown=0,moveSend=0,saveTimer=0,awakening=0;
const others=new Map(),keys={},remoteObjects=new Map(),monsters=[],npcs=[],portals=[],zoneProps=[];
let yaw=0,currentZone='moonfield',authMode='login',characterTouched=false;
const ITEM={
 training_blade:{name:'新手短劍',type:'weapon',attack:4,desc:'基礎攻擊力 +4',value:0},
 potion:{name:'回復藥水',type:'consumable',desc:'恢復 45 HP',value:18},
 herb:{name:'星露草',type:'material',desc:'帶有微光的藥草',value:5},
 slime_core:{name:'史萊姆核心',type:'material',desc:'任務與製作材料',value:12},
 ghoul_shard:{name:'喰種碎片',type:'material',desc:'殘留赫子能量的碎片',value:28},
 iron_sword:{name:'精鋼短劍',type:'weapon',attack:8,desc:'攻擊力 +8',value:90},
 quinque:{name:'庫因克・影刃',type:'weapon',attack:15,desc:'攻擊力 +15',value:240},
 traveler_coat:{name:'旅人外套',type:'armor',defense:2,desc:'防禦力 +2',value:50},
 ghoul_mantle:{name:'赫者披風',type:'armor',defense:7,desc:'防禦力 +7',value:180}
};
const ZONES={
 moonfield:{name:'第一區域・蒼月平原',color:0x9bd4ed,ground:0x6f9b68,spawn:[0,0],mob:'slime',mobName:'史萊姆',count:12,quest:'slime_hunt'},
 crystal_forest:{name:'第二區域・星晶森林',color:0x9ac9d8,ground:0x547e70,spawn:[0,0],mob:'crystal',mobName:'晶角獸',count:12,quest:'crystal_hunt'},
 ghoul_ruins:{name:'第三區域・喰種遺跡',color:0x8c9bb2,ground:0x4e5867,spawn:[0,0],mob:'ghoul',mobName:'遺跡喰種',count:10,quest:'ghoul_hunt'}
};
let inventory=[{id:'potion',qty:3},{id:'herb',qty:2}],equipment={weapon:'training_blade',armor:'traveler_coat'},quests={};
const QUESTS={
 slime_hunt:{title:'平原清剿',desc:'擊敗 5 隻史萊姆',target:5,zone:'moonfield',reward:{xp:100,gold:60,items:[['potion',2]]}},
 crystal_hunt:{title:'森林採集',desc:'擊敗 5 隻晶角獸',target:5,zone:'crystal_forest',reward:{xp:180,gold:100,items:[['iron_sword',1]]}},
 ghoul_hunt:{title:'遺跡調查',desc:'擊敗 4 隻遺跡喰種',target:4,zone:'ghoul_ruins',reward:{xp:260,gold:160,items:[['ghoul_mantle',1]]}},
 boss_hunt:{title:'遺跡討伐令',desc:'擊敗遺跡守衛 Boss',target:1,zone:'ghoul_ruins',reward:{xp:500,gold:500,items:[['quinque',1]]}}
};
const skillInfo={1:{name:'赫子突刺',cooldown:4,cost:0},2:{name:'赫子橫掃',cooldown:8,cost:0},3:{name:'血肉再生',cooldown:14,cost:0},4:{name:'獨眼覺醒',cooldown:28,cost:0}};
const skillCD={1:0,2:0,3:0,4:0};
function toast(t){const el=document.querySelector('#toast');el.textContent=t;el.style.opacity=1;clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.style.opacity=0,2300);}
function label(text,color='#ffffff'){
 const canvas=document.createElement('canvas');
 const ctx=canvas.getContext('2d');
 const fontSize=48,padX=22,padY=14;
 ctx.font=`600 ${fontSize}px Arial, sans-serif`;
 const width=Math.ceil(ctx.measureText(String(text)).width)+padX*2;
 const height=fontSize+padY*2;
 canvas.width=Math.max(128,width);canvas.height=height;
 ctx.font=`600 ${fontSize}px Arial, sans-serif`;
 ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.fillStyle='rgba(12,20,32,0.78)';
 const r=14,x=2,y=2,w=canvas.width-4,h=canvas.height-4;
 ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();ctx.fill();
 ctx.lineWidth=3;ctx.strokeStyle='rgba(255,255,255,0.28)';ctx.stroke();
 ctx.fillStyle=color;ctx.shadowColor='rgba(0,0,0,0.8)';ctx.shadowBlur=5;
 ctx.fillText(String(text),canvas.width/2,canvas.height/2);
 const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
 const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:texture,transparent:true,depthWrite:false}));
 sprite.scale.set(canvas.width/150,canvas.height/150,1);
 sprite.userData.labelTexture=texture;
 return sprite;
}
function chatLine(t){const d=document.createElement('div');d.className='msg';d.textContent=t;const box=document.querySelector('#messages');box.appendChild(d);box.scrollTop=box.scrollHeight;while(box.children.length>30)box.removeChild(box.firstChild);}
function updateHud(){document.querySelector('#playerName').textContent=(username||'冒險者')+' · '+(CHARACTER_DATA[selectedCharacter]?.name||'金木研');document.querySelector('#level').textContent='Lv. '+level;document.querySelector('#hp').textContent=hp;const maxEl=document.querySelector('#maxHp');if(maxEl)maxEl.textContent=maxHp;document.querySelector('#hpbar').style.width=(hp/maxHp*100)+'%';document.querySelector('#xp').textContent=xp;document.querySelector('#gold').textContent=gold;document.querySelector('#zoneName').textContent=ZONES[currentZone].name;document.querySelector('#questText').textContent=activeQuestText();document.querySelector('#questProgress').textContent=activeQuestProgress();}
function activeQuestText(){const q=Object.entries(quests).find(([id,v])=>v?.accepted&&!v?.completed);return q?QUESTS[q[0]]?.desc||'完成委託':'與冒險者公會 NPC 對話接取委託';}
function activeQuestProgress(){const q=Object.entries(quests).find(([id,v])=>v?.accepted&&!v?.completed);return q?`進度：${q[1].progress||0} / ${QUESTS[q[0]].target}`:'按 E 與 NPC 互動';}
function addItem(id,qty=1){const it=inventory.find(x=>x.id===id);if(it)it.qty+=qty;else inventory.push({id,qty});}
function itemCount(id){return inventory.find(x=>x.id===id)?.qty||0;}
function removeItem(id,qty=1){const it=inventory.find(x=>x.id===id);if(!it||it.qty<qty)return false;it.qty-=qty;inventory=inventory.filter(x=>x.qty>0);return true;}
function currentAttack(){return (ITEM[equipment.weapon]?.attack||4)+(awakening>0?10:0);}
function currentDefense(){return ITEM[equipment.armor]?.defense||0;}
function profileData(){return {character:selectedCharacter,level,xp,hp,maxHp,gold,kills,inventory,equipment,quests,zone:currentZone};}
async function api(path,body){let res;try{res=await fetch(path,{method:body?'POST':'GET',headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:body?JSON.stringify(body):undefined,cache:'no-store'});}catch(e){throw new Error('無法連接遊戲伺服器，請確認 Render 部署狀態為 Live。');}const type=res.headers.get('content-type')||'';if(!type.includes('application/json'))throw new Error('伺服器沒有回傳 API 資料，請確認 Render 使用 Node Web Service，而不是 Static Site。');let data;try{data=await res.json();}catch{throw new Error('伺服器回應格式錯誤，請重新部署後再試。');}if(!res.ok)throw new Error(data.error||('伺服器錯誤（HTTP '+res.status+'）'));return data;}
async function saveProfile(show=false){if(!token)return;try{await api('/api/profile',{profile:profileData()});if(show)toast('角色資料已保存');}catch(e){if(show)toast('保存失敗：'+e.message);}}
function applyProfile(p={}){selectedCharacter=CHARACTER_DATA[p.character]?p.character:'kaneki';level=p.level||1;xp=p.xp||0;hp=p.hp||100;maxHp=p.maxHp||100;gold=p.gold||0;kills=p.kills||0;inventory=Array.isArray(p.inventory)?p.inventory:[{id:'potion',qty:3},{id:'herb',qty:2}];equipment=p.equipment||{weapon:'training_blade',armor:'traveler_coat'};quests=p.quests||{};currentZone=ZONES[p.zone]?p.zone:'moonfield';}
function setAuthMode(mode){authMode=mode;const authError=document.querySelector('#authError');if(authError)authError.textContent='';document.querySelector('#loginTab').classList.toggle('active',mode==='login');document.querySelector('#registerTab').classList.toggle('active',mode==='register');document.querySelector('#play').textContent=mode==='login'?'登入並進入世界':'建立帳號並進入世界';document.querySelector('#authHint').textContent=mode==='login'?'使用已註冊帳號登入，角色進度會保存於伺服器。':'帳號 3～16 字元，密碼至少 6 字元。';}
document.querySelector('#loginTab').onclick=()=>setAuthMode('login');document.querySelector('#registerTab').onclick=()=>setAuthMode('register');
document.querySelectorAll('.character-card').forEach(card=>card.addEventListener('click',()=>{document.querySelectorAll('.character-card').forEach(c=>c.classList.remove('selected'));card.classList.add('selected');selectedCharacter=card.dataset.character;characterTouched=true;}));
document.querySelector('#play').onclick=async()=>{const user=document.querySelector('#accountInput').value.trim(),pass=document.querySelector('#passwordInput').value,err=document.querySelector('#authError');err.textContent='';if(!user||!pass){err.textContent='請輸入帳號與密碼。';toast('請輸入帳號與密碼');return;}if(authMode==='register'&&(!/^[\p{L}\p{N}_-]{3,16}$/u.test(user.normalize('NFKC'))||pass.length<6)){err.textContent='註冊規則：帳號 3～16 個中英文、數字或 _ - 字元；密碼至少 6 字元。';return;}const btn=document.querySelector('#play');btn.disabled=true;btn.textContent='連線中…';try{const data=await api(authMode==='register'?'/api/register':'/api/login',{username:user,password:pass,character:selectedCharacter});token=data.token;username=data.username;const chosen=selectedCharacter;applyProfile(data.profile);if(characterTouched)selectedCharacter=chosen;document.querySelectorAll('.character-card').forEach(c=>c.classList.toggle('selected',c.dataset.character===selectedCharacter));localStorage.setItem('astralToken',token);startGame();}catch(e){err.textContent=e.message;toast(e.message);}finally{btn.disabled=false;btn.textContent=authMode==='login'?'登入並進入世界':'建立帳號並進入世界';}};
async function startGame(){started=true;const old=player;scene.remove(old);player=makeHero(selectedCharacter);scene.add(player);player.position.set(0,0,0);const ns=label(username+' · '+CHARACTER_DATA[selectedCharacter].name,'#d9f6ff');ns.position.y=3.1;player.add(ns);document.querySelector('#start').style.display='none';updateHud();buildZone(currentZone);connect();renderer.domElement.requestPointerLock?.();saveProfile();chatLine('歡迎 '+username+'！冒險資料將自動保存。');}
function connect(){const proto=location.protocol==='https:'?'wss':'ws';ws=new WebSocket(`${proto}://${location.host}`);ws.onopen=()=>{toast('已連線至冒險世界');ws.send(JSON.stringify({type:'name',name:username,character:selectedCharacter}));ws.send(JSON.stringify({type:'move',x:player.position.x,z:player.position.z,rot:yaw,level,zone:currentZone}));};ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.type==='welcome'){playerId=m.id;m.players.filter(p=>p.zone===currentZone).forEach(addRemote);updateOnline();}if(m.type==='zonePlayers'){for(const p of m.players||[])addRemote(p);updateOnline();}if(m.type==='join'){if(m.player.zone===currentZone)addRemote(m.player);updateOnline();}if(m.type==='move'){const p=m.player;if(p.zone!==currentZone){const old=remoteObjects.get(p.id);if(old)scene.remove(old);remoteObjects.delete(p.id);updateOnline();return;}others.set(p.id,p);let g=remoteObjects.get(p.id);if(!g){addRemote(p);updateOnline();g=remoteObjects.get(p.id);}if(g){g.position.set(p.x,0,p.z);g.rotation.y=p.rot;}}if(m.type==='rename'){const g=remoteObjects.get(m.player.id);if(g){scene.remove(g);remoteObjects.delete(m.player.id);}if(m.player.zone===currentZone)addRemote(m.player);}if(m.type==='leave'){const g=remoteObjects.get(m.id);if(g)scene.remove(g);remoteObjects.delete(m.id);others.delete(m.id);updateOnline();}if(m.type==='chat')chatLine(m.name+': '+m.text);if((m.type==='attack'||m.type==='skill')&&m.id!==playerId){const g=remoteObjects.get(m.id);if(g){g.userData.sword.rotation.x=-1.3;setTimeout(()=>{if(g.userData.sword)g.userData.sword.rotation.x=0;},180);if(m.type==='skill'&&g.userData.appendages)g.userData.appendages.rotation.y=1.2;}}};ws.onclose=()=>{if(started){toast('連線中斷，正在重新連線…');setTimeout(connect,2500);}};}
function addRemote(p){if(p.id===playerId||p.zone!==currentZone||remoteObjects.has(p.id))return;const g=makeHero(p.character||'kaneki');g.position.set(p.x,0,p.z);g.rotation.y=p.rot||0;const sp=label((p.name||'冒險者')+' · '+(CHARACTER_DATA[p.character]?.name||'金木研'),'#ffe5a8');sp.position.y=3.1;g.add(sp);scene.add(g);remoteObjects.set(p.id,g);others.set(p.id,p);}
function updateOnline(){document.querySelector('#online').textContent=remoteObjects.size+1;}
function addNpc(name,x,z,kind='guild'){const g=new THREE.Group();const body=new THREE.Mesh(new THREE.CapsuleGeometry(.3,.8,5,10),new THREE.MeshStandardMaterial({color:kind==='guild'?0x3b5d78:0x73548b}));body.position.y=.8;g.add(body);const head=new THREE.Mesh(new THREE.SphereGeometry(.27,16,12),new THREE.MeshStandardMaterial({color:0xf0cbb7}));head.position.y=1.52;g.add(head);const marker=new THREE.Mesh(new THREE.OctahedronGeometry(.18),new THREE.MeshStandardMaterial({color:0xffd979,emissive:0x8a5a12,emissiveIntensity:.6}));marker.position.y=2.1;g.add(marker);g.position.set(x,0,z);g.userData={name,kind,marker};scene.add(g);npcs.push(g);const sp=label(name,'#ffe7a0');sp.position.y=2.55;g.add(sp);}
function addPortal(name,x,z,to,color){const g=new THREE.Group();const ring=new THREE.Mesh(new THREE.TorusGeometry(1.35,.14,10,32),new THREE.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.7,metalness:.25,roughness:.3}));ring.position.y=1.5;g.add(ring);const core=new THREE.Mesh(new THREE.CircleGeometry(1.12,32),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.22,side:THREE.DoubleSide}));core.position.y=1.5;g.add(core);g.position.set(x,0,z);g.userData={name,to,ring};scene.add(g);portals.push(g);const sp=label(name,'#a9f4ff');sp.position.y=3.3;g.add(sp);}
function clearZone(){for(const prop of zoneProps)scene.remove(prop);zoneProps.length=0;for(const m of monsters)scene.remove(m);monsters.length=0;for(const n of npcs)scene.remove(n);npcs.length=0;for(const p of portals)scene.remove(p);portals.length=0;for(const [id,g] of remoteObjects){scene.remove(g);}remoteObjects.clear();others.clear();}
function buildZone(zone){clearZone();currentZone=ZONES[zone]?zone:'moonfield';const d=ZONES[currentZone];scene.background.setHex(d.color);ground.material.color.setHex(d.ground);document.querySelector('#zoneName').textContent=d.name;addNpc('公會接待員・莉亞',3,-4,'guild');if(currentZone==='moonfield'){addNpc('藥草商人',-4,-5,'merchant');addPortal('星晶森林',24,0,'crystal_forest',0x76eaff);for(let i=0;i<d.count;i++)spawnMonster('slime',(Math.random()-.5)*46,(Math.random()-.5)*46);}
 if(currentZone==='crystal_forest'){for(let i=0;i<18;i++){const prop=new THREE.Mesh(new THREE.OctahedronGeometry(.9+Math.random()*.8),new THREE.MeshStandardMaterial({color:i%2?0x67cce8:0x9a83e8,emissive:i%2?0x174b65:0x35245e,emissiveIntensity:.55,metalness:.25,roughness:.25}));prop.position.set((Math.random()-.5)*100,1.3,(Math.random()-.5)*100);prop.scale.y=1.8;scene.add(prop);zoneProps.push(prop);}addNpc('森林研究員',3,-4,'guild');addPortal('蒼月平原',-24,0,'moonfield',0x79eaff);addPortal('喰種遺跡',24,0,'ghoul_ruins',0xd18cff);for(let i=0;i<d.count;i++)spawnMonster('crystal',(Math.random()-.5)*48,(Math.random()-.5)*48);}
 if(currentZone==='ghoul_ruins'){for(let i=0;i<12;i++){const pillar=new THREE.Mesh(new THREE.CylinderGeometry(.8,1,5+Math.random()*3,6),new THREE.MeshStandardMaterial({color:0x53515f,roughness:1}));const a=i/12*Math.PI*2;pillar.position.set(Math.cos(a)*(18+Math.random()*28),2.5,Math.sin(a)*(18+Math.random()*28));scene.add(pillar);zoneProps.push(pillar);}addNpc('調查官・黑崎',3,-4,'guild');addPortal('星晶森林',-24,0,'crystal_forest',0xd18cff);for(let i=0;i<d.count;i++)spawnMonster('ghoul',(Math.random()-.5)*48,(Math.random()-.5)*48);spawnMonster('boss',0,-17);}
 if(ws?.readyState===1)ws.send(JSON.stringify({type:'move',x:player.position.x,z:player.position.z,rot:yaw,level,zone:currentZone}));updateOnline();updateHud();}
function spawnMonster(type,x,z){const g=new THREE.Group();let color=type==='slime'?0x55d9b5:type==='crystal'?0x8a8af0:type==='boss'?0x60152d:0x8c344e;const body=new THREE.Mesh(type==='slime'?new THREE.SphereGeometry(.72,16,12):new THREE.CapsuleGeometry(type==='boss'?.9:.42,type==='boss'?1.1:.45,5,12),new THREE.MeshStandardMaterial({color,roughness:.42,emissive:color,emissiveIntensity:type==='boss'?.22:.08}));body.position.y=type==='slime'?.55: type==='boss'?1.35:.9;body.scale.set(1,type==='slime'?.78:1,1);g.add(body);const eyes=new THREE.Mesh(new THREE.SphereGeometry(type==='boss'?.12:.075,10,8),new THREE.MeshBasicMaterial({color:0xffd6a0}));eyes.position.set(.18,type==='slime'?.7:1.1,.37);g.add(eyes);if(type==='crystal'){const horn=new THREE.Mesh(new THREE.ConeGeometry(.2,.75,6),new THREE.MeshStandardMaterial({color:0x9cecff,emissive:0x277ca0}));horn.position.set(0,1.65,0);g.add(horn);}if(type==='boss'){const crown=new THREE.Mesh(new THREE.ConeGeometry(.5,.9,7),new THREE.MeshStandardMaterial({color:0xb82d4e,metalness:.3}));crown.position.y=2.35;g.add(crown);}g.position.set(x,0,z);g.userData={type,hp:type==='boss'?38:type==='ghoul'?9:type==='crystal'?7:4,maxHp:type==='boss'?38:type==='ghoul'?9:type==='crystal'?7:4,alive:true,phase:Math.random()*5,name:type==='boss'?'遺跡守衛':ZONES[currentZone].mobName};scene.add(g);monsters.push(g);const sp=label(g.userData.name,type==='boss'?'#ff9aa9':'#f6d5e4');sp.position.y=type==='boss'?3.1:2.1;g.add(sp);}
function openPanel(title,html){const p=document.querySelector('#panel');document.querySelector('#panelContent').innerHTML=`<h2>${title}</h2>${html}`;p.classList.remove('hidden');}
function closePanel(){document.querySelector('#panel').classList.add('hidden');}
document.querySelector('#closePanel').onclick=closePanel;
function renderInventory(){const rows=inventory.map(it=>{const d=ITEM[it.id]||{name:it.id,desc:''};return `<div class="item"><b>${d.name} × ${it.qty}</b><small>${d.desc||''}</small><div>${d.type==='consumable'?`<button class="action" data-use="${it.id}">使用</button>`:''}${['weapon','armor'].includes(d.type)?`<button class="action" data-equip="${it.id}">裝備</button>`:''}</div></div>`;}).join('')||'<p>背包目前是空的。</p>';openPanel('冒險者背包',`<p>武器：${ITEM[equipment.weapon]?.name||'新手短劍'}　防具：${ITEM[equipment.armor]?.name||'旅人外套'}</p><p>攻擊力 ${currentAttack()}　防禦力 ${currentDefense()}</p><div class="item-grid">${rows}</div>`);document.querySelectorAll('[data-use]').forEach(b=>b.onclick=()=>{if(b.dataset.use==='potion'&&removeItem('potion')){hp=Math.min(maxHp,hp+45);toast('使用回復藥水，恢復 HP');updateHud();saveProfile();renderInventory();}});document.querySelectorAll('[data-equip]').forEach(b=>b.onclick=()=>{const id=b.dataset.equip;if(ITEM[id]?.type==='weapon')equipment.weapon=id;else if(ITEM[id]?.type==='armor')equipment.armor=id;toast('已裝備 '+ITEM[id].name);saveProfile();renderInventory();});}
function renderQuests(){const rows=Object.entries(QUESTS).map(([id,q])=>{const st=quests[id]||{};return `<div class="item"><b>${q.title}</b><small>${q.desc} · ${q.zone===currentZone?'本區域':'其他區域'}</small><p>狀態：${st.completed?'已完成':st.accepted?`進行中 ${st.progress||0}/${q.target}`:'尚未接取'}</p></div>`;}).join('');openPanel('委託紀錄',`<p>前往各區域的公會 NPC 接取委託，完成後回去領取獎勵。</p><div class="item-grid">${rows}</div>`);}
function npcInteract(n){if(n.userData.kind==='merchant'){openPanel('藥草商人',`<p>回復藥水：18 G，可恢復 45 HP。</p><button class="action" id="buyPotion">購買回復藥水</button>`);document.querySelector('#buyPotion').onclick=()=>{if(gold<18)return toast('金幣不足');gold-=18;addItem('potion');updateHud();saveProfile();toast('購買成功');};return;}const eligible=Object.entries(QUESTS).filter(([id,q])=>q.zone===currentZone&& !quests[id]?.accepted&&!quests[id]?.completed);const done=Object.entries(QUESTS).filter(([id,q])=>q.zone===currentZone&&quests[id]?.accepted&&!quests[id]?.completed&&(quests[id].progress||0)>=q.target);let html='<p>冒險者，這片區域需要你的協助。</p>';if(eligible.length)html+='<h3>可接取委託</h3>'+eligible.map(([id,q])=>`<div class="item"><b>${q.title}</b><small>${q.desc}</small><button class="action" data-accept="${id}">接取委託</button></div>`).join('');if(done.length)html+='<h3>可領取獎勵</h3>'+done.map(([id,q])=>`<div class="item"><b>${q.title}</b><small>獎勵：${q.reward.xp} EXP、${q.reward.gold} G</small><button class="action" data-reward="${id}">領取獎勵</button></div>`).join('');if(!eligible.length&&!done.length)html+='<p>目前沒有新的委託。繼續冒險吧！</p>';openPanel(n.userData.name,html);document.querySelectorAll('[data-accept]').forEach(b=>b.onclick=()=>{quests[b.dataset.accept]={accepted:true,progress:0,completed:false};toast('已接取委託：'+QUESTS[b.dataset.accept].title);updateHud();saveProfile();npcInteract(n);});document.querySelectorAll('[data-reward]').forEach(b=>b.onclick=()=>{const id=b.dataset.reward,q=QUESTS[id];quests[id].completed=true;xp+=q.reward.xp;gold+=q.reward.gold;q.reward.items.forEach(([item,qty])=>addItem(item,qty));checkLevel();toast('委託完成！獲得獎勵');updateHud();saveProfile();npcInteract(n);});}
function interact(){let nearest=null,dist=3.3;for(const n of npcs){const d=n.position.distanceTo(player.position);if(d<dist){nearest=n;dist=d;}}if(nearest){npcInteract(nearest);return;}for(const p of portals){if(p.position.distanceTo(player.position)<3.5){player.position.set(0,0,0);buildZone(p.userData.to);toast('已前往 '+ZONES[currentZone].name);saveProfile();return;}}toast('附近沒有可互動的 NPC 或傳送門');}
function checkLevel(){while(xp>=level*100&&level<99){xp-=level*100;level++;maxHp+=8;hp=maxHp;toast('升級！目前等級 '+level);}}
function progressQuest(type){const qid=type==='boss'?'boss_hunt':ZONES[currentZone].quest;const q=quests[qid];if(q?.accepted&&!q.completed){q.progress=Math.min(QUESTS[qid].target,(q.progress||0)+1);if(q.progress>=QUESTS[qid].target)toast('委託目標達成！回公會領取獎勵');updateHud();}}
function defeatMonster(m){if(!m.userData.alive)return;m.userData.alive=false;scene.remove(m);kills++;const type=m.userData.type;const gain=type==='boss'?220:type==='ghoul'?65:type==='crystal'?48:25;xp+=gain;gold+=type==='boss'?120:type==='ghoul'?18:type==='crystal'?12:6;if(type==='slime')addItem('slime_core',1);if(type==='crystal'&&Math.random()<.7)addItem('herb',1);if(type==='ghoul')addItem('ghoul_shard',1);if(type==='boss'){addItem('quinque',1);toast('Boss 討伐成功！獲得庫因克');}progressQuest(type);checkLevel();updateHud();saveProfile();}
function damageMonster(m,damage){if(!m||!m.userData.alive)return;m.userData.hp-=damage;m.scale.setScalar(1.12);setTimeout(()=>{if(m.userData.alive)m.scale.setScalar(1);},100);if(m.userData.hp<=0)defeatMonster(m);}
function nearestTarget(range,cone=true){let hit=null,best=range;const dir=new THREE.Vector3(Math.sin(yaw),0,Math.cos(yaw));for(const m of monsters){if(!m.userData.alive)continue;const d=player.position.distanceTo(m.position);if(d>=best)continue;const to=m.position.clone().sub(player.position).normalize();if(!cone||dir.dot(to)>.05){best=d;hit=m;}}return hit;}
function attack(){if(!started||attackCooldown>0)return;attackCooldown=.48;player.userData.sword.rotation.x=-1.35;setTimeout(()=>{if(player.userData.sword)player.userData.sword.rotation.x=0;},170);if(ws?.readyState===1)ws.send(JSON.stringify({type:'attack'}));const hit=nearestTarget(3.2,true);if(hit)damageMonster(hit,currentAttack());}
function useSkill(id){if(!started||skillCD[id]>0)return;const cd=skillInfo[id].cooldown;skillCD[id]=cd;const a=player.userData.appendages;if(id===1){if(a){a.rotation.y=1.35;a.scale.set(1.25,1.25,1.25);setTimeout(()=>{a.rotation.y=0;a.scale.set(1,1,1);},360);}const hit=nearestTarget(6,true);if(hit)damageMonster(hit,currentAttack()*2+8);toast('赫子突刺！');}
 if(id===2){if(a){a.rotation.y=2.2;setTimeout(()=>a.rotation.y=0,420);}monsters.filter(m=>m.userData.alive&&m.position.distanceTo(player.position)<5.5).forEach(m=>damageMonster(m,currentAttack()+12));toast('赫子橫掃！');}
 if(id===3){const before=hp;hp=Math.min(maxHp,hp+45);toast('血肉再生：恢復 '+(hp-before)+' HP');updateHud();}
 if(id===4){awakening=10;if(a){a.scale.set(1.45,1.45,1.45);a.rotation.y=.5;}toast('獨眼覺醒！10 秒內攻擊力提升');setTimeout(()=>{awakening=0;if(a){a.scale.set(1,1,1);a.rotation.y=0;}},10000);}
 if(ws?.readyState===1)ws.send(JSON.stringify({type:'skill',skill:String(id)}));saveProfile();updateSkillUi();}
function updateSkillUi(){document.querySelectorAll('[data-skill]').forEach(b=>{const id=Number(b.dataset.skill),left=Math.ceil(skillCD[id]||0);b.classList.toggle('cooldown',left>0);b.querySelector('small').textContent=left>0?left+'s':({1:'Q',2:'W',3:'E',4:'R'}[id]);});}
document.querySelectorAll('[data-skill]').forEach(b=>b.onclick=()=>useSkill(Number(b.dataset.skill)));
function chatSend(){const input=document.querySelector('#chatInput'),t=input.value.trim();if(t&&ws?.readyState===1)ws.send(JSON.stringify({type:'chat',text:t}));input.value='';input.blur();}
document.addEventListener('keydown',e=>{if(e.target instanceof HTMLInputElement && !['Enter','Escape'].includes(e.code))return;if(e.code==='Enter'){if(e.target?.id==='chatInput')chatSend();else if(e.target?.id==='accountInput'||e.target?.id==='passwordInput')document.querySelector('#play').click();else document.querySelector('#chatInput').focus();return;}if(['KeyI','KeyJ','KeyE','Escape'].includes(e.code)){if(e.code==='KeyI')renderInventory();if(e.code==='KeyJ')renderQuests();if(e.code==='KeyE')interact();if(e.code==='Escape')closePanel();return;}keys[e.code]=true;if(e.code==='Space'&&!e.repeat)attack();if(['Digit1','Digit2','Digit3','Digit4'].includes(e.code))useSkill(Number(e.code.slice(-1)));});
document.addEventListener('keyup',e=>keys[e.code]=false);document.addEventListener('mousemove',e=>{if(document.pointerLockElement===renderer.domElement)yaw-=e.movementX*.0025;});renderer.domElement.addEventListener('click',()=>{if(started&&!document.pointerLockElement)renderer.domElement.requestPointerLock?.();else if(started)attack();});
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.05);for(const id of [1,2,3,4])skillCD[id]=Math.max(0,skillCD[id]-dt);attackCooldown=Math.max(0,attackCooldown-dt);if(awakening>0)awakening=Math.max(0,awakening-dt);if(started){const panelOpen=!document.querySelector('#panel').classList.contains('hidden');const forward=panelOpen?0:(keys.KeyW?1:0)-(keys.KeyS?1:0),side=panelOpen?0:(keys.KeyD?1:0)-(keys.KeyA?1:0);const moving=forward!==0||side!==0;if(moving){const v=new THREE.Vector3(side,0,-forward).normalize().applyAxisAngle(new THREE.Vector3(0,1,0),yaw);player.position.addScaledVector(v,dt*8);player.position.x=THREE.MathUtils.clamp(player.position.x,-70,70);player.position.z=THREE.MathUtils.clamp(player.position.z,-70,70);player.rotation.y=yaw;moveSend+=dt;if(moveSend>.09&&ws?.readyState===1){ws.send(JSON.stringify({type:'move',x:player.position.x,z:player.position.z,rot:yaw,level,zone:currentZone}));moveSend=0;}}
 const walkNow=performance.now()*.009;for(const g of [player,...remoteObjects.values()]){if(g.userData.appendages)g.userData.appendages.rotation.z=Math.sin(performance.now()*.0018+g.position.x)*.08;for(const tent of(g.userData.kaguneParts||[])){tent.pivot.rotation.x=Math.sin(performance.now()*.002+tent.phase)*.16;tent.pivot.rotation.y=Math.cos(performance.now()*.0017+tent.phase)*.12;}for(const part of(g.userData.walkParts||[])){const swing=moving&&g===player?Math.sin(walkNow+part.phase)*.38:Math.sin(performance.now()*.0012+part.phase)*.025;part.mesh.rotation.x=part.kind==='leg'?swing*.45:0;part.mesh.rotation.z=part.kind==='arm'?swing*.5:0;}}
 for(const m of monsters){if(!m.userData.alive)continue;m.userData.phase+=dt*2;m.position.y=m.userData.type==='slime'?.05+Math.sin(m.userData.phase)*.09:0;const d=m.position.distanceTo(player.position);if(d<13){const dir=player.position.clone().sub(m.position).normalize();m.position.addScaledVector(dir,dt*(m.userData.type==='boss'?1.15:.8));m.rotation.y=Math.atan2(dir.x,dir.z);}if(d<1.55&&Math.random()<.012){hp=Math.max(0,hp-Math.max(2,7-currentDefense()));updateHud();if(hp===0){hp=maxHp;player.position.set(0,0,0);toast('你被擊倒了，已在營地復活');saveProfile();}}}
 saveTimer+=dt;if(saveTimer>20){saveTimer=0;saveProfile();}updateSkillUi();}
 const target=new THREE.Vector3(player.position.x+Math.sin(yaw)*8,5.5,player.position.z+Math.cos(yaw)*8);camera.position.lerp(target,.12);camera.lookAt(player.position.x,1.3,player.position.z);renderer.render(scene,camera);}
const clock=new THREE.Clock();animate();addEventListener('beforeunload',()=>{if(token)navigator.sendBeacon('/api/profile',new Blob([JSON.stringify({profile:profileData()})],{type:'application/json'}));});addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
