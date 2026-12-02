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

// Tokyo Ghoul-inspired selectable low-poly character models (procedural, no external model files)
const CHARACTER_DATA={
 kaneki:{name:"金木研",skin:0xffd8c8,hair:0xe8e8e8,coat:0x171a22,accent:0x8b1729,kagune:0x9e1834,style:"kaneki"},
 touka:{name:"霧嶋董香",skin:0xffd8c8,hair:0x241c2b,coat:0x242b3c,accent:0x713b92,kagune:0x75439b,style:"touka"},
 juuzou:{name:"鈴屋什造",skin:0xffdfd1,hair:0xf1f0e9,coat:0xd9dce2,accent:0xb52d48,kagune:0x9b9da7,style:"juuzou"},
 tsukiyama:{name:"月山習",skin:0xf0cdbb,hair:0x39233b,coat:0x30233b,accent:0x9b234b,kagune:0x8e2344,style:"tsukiyama"},
 hide:{name:"永近英良",skin:0xffd8c4,hair:0xe7bd48,coat:0x3b654c,accent:0xd5b45d,kagune:0x6c9d77,style:"hide"}
};
let selectedCharacter="kaneki";
function makeHero(characterId="kaneki"){
 const d=CHARACTER_DATA[characterId]||CHARACTER_DATA.kaneki;const g=new THREE.Group();
 const cloth=mat(d.coat),skin=mat(d.skin),hairMat=mat(d.hair),accent=mat(d.accent),dark=mat(0x171923);
 const body=new THREE.Mesh(new THREE.CapsuleGeometry(.47,.9,4,8),cloth);body.position.y=1.12;g.add(body);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.39,12,10),skin);head.position.y=2.02;g.add(head);
 const hair=new THREE.Mesh(new THREE.SphereGeometry(.44,10,8,0,Math.PI*2,0,Math.PI*.68),hairMat);hair.position.y=2.2;g.add(hair);
 // Distinct bangs and side locks
 for(let i=0;i<5;i++){const bang=new THREE.Mesh(new THREE.ConeGeometry(.13,.42,5),hairMat);bang.position.set(-.29+i*.145,2.03,.29+Math.sin(i)*.035);bang.rotation.x=.22;bang.rotation.z=(i-2)*-.12;g.add(bang);}
 const fringe=new THREE.Mesh(new THREE.BoxGeometry(.52,.12,.1),hairMat);fringe.position.set(0,2.12,.34);g.add(fringe);
 const coatTail=new THREE.Mesh(new THREE.ConeGeometry(.57,1.35,5),cloth);coatTail.position.set(0,.85,.38);coatTail.rotation.x=-.18;g.add(coatTail);
 // Character-specific costume details
 if(d.style==="kaneki"){
   const mask=new THREE.Mesh(new THREE.BoxGeometry(.42,.2,.12),dark);mask.position.set(0,1.84,.37);g.add(mask);
   const zipper=new THREE.Mesh(new THREE.BoxGeometry(.035,.9,.025),accent);zipper.position.set(0,1.15,.47);g.add(zipper);
 } else if(d.style==="touka"){
   const collar=new THREE.Mesh(new THREE.TorusGeometry(.28,.07,6,12),dark);collar.position.set(0,1.73,0);collar.rotation.x=Math.PI/2;g.add(collar);
   for(const side of [-1,1]){const ear=new THREE.Mesh(new THREE.ConeGeometry(.11,.35,5),hairMat);ear.position.set(side*.31,2.39,-.02);ear.rotation.z=side*-.35;g.add(ear);}
 } else if(d.style==="juuzou"){
   for(const x of [-.19,.19]){const strap=new THREE.Mesh(new THREE.BoxGeometry(.08,.75,.06),accent);strap.position.set(x,1.2,.43);strap.rotation.z=x*1.3;g.add(strap);}
   for(const x of [-.48,.48]){const stitch=new THREE.Mesh(new THREE.SphereGeometry(.055,7,6),accent);stitch.position.set(x,1.15,.05);g.add(stitch);}
 } else if(d.style==="tsukiyama"){
   const cravat=new THREE.Mesh(new THREE.ConeGeometry(.13,.38,5),accent);cravat.position.set(0,1.42,.48);cravat.rotation.x=Math.PI;g.add(cravat);
   const lapel=new THREE.Mesh(new THREE.BoxGeometry(.18,.55,.07),accent);lapel.position.set(.2,1.45,.43);lapel.rotation.z=-.3;g.add(lapel);
 } else {
   const scarf=new THREE.Mesh(new THREE.BoxGeometry(.75,.16,.18),accent);scarf.position.set(0,1.72,.04);g.add(scarf);
 }
 // Arms and legs make the silhouette read more clearly at game distance
 for(const side of [-1,1]){
   const arm=new THREE.Mesh(new THREE.CapsuleGeometry(.13,.55,3,6),cloth);arm.position.set(side*.56,1.15,0);arm.rotation.z=side*-.12;g.add(arm);
   const leg=new THREE.Mesh(new THREE.CapsuleGeometry(.16,.55,3,6),dark);leg.position.set(side*.22,.35,0);g.add(leg);
 }
 const weapon=new THREE.Group();const blade=new THREE.Mesh(new THREE.BoxGeometry(.12,1.15,.08),new THREE.MeshStandardMaterial({color:0xd8e5ee,metalness:.75,roughness:.22,emissive:0x6c8295,emissiveIntensity:.18}));blade.position.y=.68;weapon.add(blade);const hilt=new THREE.Mesh(new THREE.BoxGeometry(.28,.12,.15),mat(0xb99b68));hilt.position.y=.08;weapon.add(hilt);weapon.position.set(.62,1.02,0);weapon.rotation.z=-.38;g.add(weapon);g.userData.sword=weapon;
 // Kagune: animated curved appendages for ghoul characters
 const tentacles=[];
 if(["kaneki","touka","tsukiyama"].includes(d.style)){
   const count=d.style==="kaneki"?4:(d.style==="touka"?2:3);
   for(let i=0;i<count;i++){
     const pivot=new THREE.Group();pivot.position.set((i-(count-1)/2)*.2,1.35,-.36);g.add(pivot);
     const curve=new THREE.CatmullRomCurve3([new THREE.Vector3(0,0,0),new THREE.Vector3((i-(count-1)/2)*.22,.28,-.38),new THREE.Vector3((i-(count-1)/2)*.38,.05,-.82),new THREE.Vector3((i-(count-1)/2)*.48,-.18,-1.12)]);
     const tube=new THREE.Mesh(new THREE.TubeGeometry(curve,16,d.style==="kaneki" ? .105 : .13,7,false),new THREE.MeshStandardMaterial({color:d.kagune,roughness:.38,emissive:d.kagune,emissiveIntensity:.16}));pivot.add(tube);
     const tip=new THREE.Mesh(new THREE.ConeGeometry(.13,.38,7),new THREE.MeshStandardMaterial({color:d.kagune,emissive:d.kagune,emissiveIntensity:.2}));tip.position.set((i-(count-1)/2)*.48,-.18,-1.28);tip.rotation.x=-Math.PI/2; pivot.add(tip);tentacles.push(pivot);
   }
 }
 g.userData.kagune=tentacles;g.userData.characterId=characterId;
 g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});return g;
}
let player=makeHero(selectedCharacter);scene.add(player);let playerId=null, ws=null, started=false, hp=100,xp=0,kills=0,level=1;
const others=new Map(), keys={};let yaw=0, attackCooldown=0, moveSend=0;
const monsters=[];
function slime(x,z){const g=new THREE.Group();const blob=new THREE.Mesh(new THREE.SphereGeometry(.72,12,9),new THREE.MeshStandardMaterial({color:0x55d9b5,roughness:.35,emissive:0x0b493e,emissiveIntensity:.3}));blob.scale.set(1, .78, 1);blob.position.y=.55;g.add(blob);const eyeMat=mat(0x17313b);for(const ex of [-.23,.23]){const e=new THREE.Mesh(new THREE.SphereGeometry(.075,8,8),eyeMat);e.position.set(ex,.7,.62);g.add(e);}const ring=new THREE.Mesh(new THREE.TorusGeometry(.88,.035,5,24),new THREE.MeshBasicMaterial({color:0x9ffff0,transparent:true,opacity:.55}));ring.rotation.x=Math.PI/2;ring.position.y=.05;g.add(ring);g.position.set(x,0,z);g.userData={hp:3,alive:true,phase:Math.random()*5};scene.add(g);monsters.push(g);}
for(let i=0;i<16;i++)slime((Math.random()-.5)*75,(Math.random()-.5)*75);
function label(text,color="#fff"){const c=document.createElement("canvas");c.width=256;c.height=64;const ctx=c.getContext("2d");ctx.font="bold 28px sans-serif";ctx.textAlign="center";ctx.fillStyle="rgba(5,20,30,.65)";ctx.fillRect(8,8,240,48);ctx.fillStyle=color;ctx.fillText(text,128,42);const t=new THREE.CanvasTexture(c);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true}));s.scale.set(3.2,.8,1);return s;}

const remoteObjects=new Map();
function addRemote(p){if(p.id===playerId)return;const g=makeHero(p.character||"kaneki");g.position.set(p.x,0,p.z);g.rotation.y=p.rot||0;const sp=label(p.name||"冒險者","#ffe5a8");sp.position.y=3.1;g.add(sp);scene.add(g);remoteObjects.set(p.id,g);others.set(p.id,p);}
function connect(){
 const proto=location.protocol==="https:"?"wss":"ws";ws=new WebSocket(`${proto}://${location.host}`);
 ws.onopen=()=>toast("已連線至冒險世界");
 ws.onmessage=e=>{const m=JSON.parse(e.data);
  if(m.type==="welcome"){playerId=m.id;m.players.forEach(addRemote);document.querySelector("#online").textContent=m.players.length;}
  if(m.type==="join"){addRemote(m.player);updateOnline();}
  if(m.type==="move"){const p=m.player;others.set(p.id,p);let g=remoteObjects.get(p.id);if(g&&g.userData.characterId!==(p.character||"kaneki")){scene.remove(g);remoteObjects.delete(p.id);addRemote(p);g=remoteObjects.get(p.id);}if(g){g.position.set(p.x,0,p.z);g.rotation.y=p.rot;}}
  if(m.type==="rename"||m.type==="character"){const g=remoteObjects.get(m.player.id);if(g){scene.remove(g);remoteObjects.delete(m.player.id);addRemote(m.player);}}
  if(m.type==="leave"){const g=remoteObjects.get(m.id);if(g)scene.remove(g);remoteObjects.delete(m.id);others.delete(m.id);updateOnline();}
  if(m.type==="chat")chatLine(m.name+": "+m.text);
  if(m.type==="attack"&&m.id!==playerId){const g=remoteObjects.get(m.id);if(g){g.userData.sword.rotation.x=-1.3;setTimeout(()=>g.userData.sword.rotation.x=0,180);}}
 };
 ws.onclose=()=>{if(started){toast("連線中斷，正在重新連線…");setTimeout(connect,2500);}};
}
function updateOnline(){document.querySelector("#online").textContent=remoteObjects.size+1;}
function toast(t){const el=document.querySelector("#toast");el.textContent=t;el.style.opacity=1;clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.style.opacity=0,2100);}
function chatLine(t){const d=document.createElement("div");d.className="msg";d.textContent=t;const box=document.querySelector("#messages");box.appendChild(d);box.scrollTop=box.scrollHeight;while(box.children.length>30)box.removeChild(box.firstChild);}
function refreshPlayerModel(){scene.remove(player);player=makeHero(selectedCharacter);player.position.set(0,0,0);scene.add(player);const ns=label(CHARACTER_DATA[selectedCharacter].name,"#ffe6a1");ns.position.y=3.1;player.add(ns);}
document.querySelectorAll(".character-option").forEach(btn=>btn.addEventListener("click",()=>{selectedCharacter=btn.dataset.character;document.querySelectorAll(".character-option").forEach(b=>b.classList.toggle("selected",b===btn));}));
document.querySelector("#play").onclick=()=>{if(started)return;started=true;const name=document.querySelector("#nameInput").value.trim().slice(0,16)||"星界旅人";refreshPlayerModel();document.querySelector("#playerName").textContent=name+" · "+CHARACTER_DATA[selectedCharacter].name;document.querySelector("#start").style.display="none";connect();const sendSelection=()=>{if(ws?.readyState===1)ws.send(JSON.stringify({type:"select",name,character:selectedCharacter}));};if(ws?.readyState===1)sendSelection();else{const wait=setInterval(()=>{if(ws?.readyState===1){clearInterval(wait);sendSelection();}},150);setTimeout(()=>clearInterval(wait),10000);}renderer.domElement.requestPointerLock?.();};
document.addEventListener("keydown",e=>{if(e.code==="Enter"){const input=document.querySelector("#chatInput");if(document.activeElement===input){const t=input.value.trim();if(t&&ws?.readyState===1)ws.send(JSON.stringify({type:"chat",text:t}));input.value="";input.blur();}else input.focus();return;}keys[e.code]=true;if(e.code==="Space"&&!e.repeat)attack();});
document.addEventListener("keyup",e=>keys[e.code]=false);
document.addEventListener("mousemove",e=>{if(document.pointerLockElement===renderer.domElement)yaw-=e.movementX*.0025;});
renderer.domElement.addEventListener("click",()=>{if(started&&!document.pointerLockElement)renderer.domElement.requestPointerLock?.();else if(started)attack();});
function attack(){if(!started||attackCooldown>0)return;attackCooldown=.55;player.userData.sword.rotation.x=-1.35;setTimeout(()=>player.userData.sword.rotation.x=0,180);if(ws?.readyState===1)ws.send(JSON.stringify({type:"attack"}));let hit=null,best=3.1;for(const m of monsters){if(!m.userData.alive)continue;const d=player.position.distanceTo(m.position);if(d<best){const dir=new THREE.Vector3(Math.sin(yaw),0,Math.cos(yaw));const to=m.position.clone().sub(player.position).normalize();if(dir.dot(to)>.25){best=d;hit=m;}}}if(hit){hit.userData.hp--;hit.scale.setScalar(1.18);setTimeout(()=>{if(hit.userData.alive)hit.scale.setScalar(1);},90);if(hit.userData.hp<=0){hit.userData.alive=false;scene.remove(hit);kills++;xp+=35;if(xp>=100){xp-=100;level++;toast("升級！目前等級 "+level);}document.querySelector("#kills").textContent=kills;document.querySelector("#xp").textContent=xp;document.querySelector("#level").textContent="Lv. "+level;if(kills===3)toast("委託完成！你已擊敗 3 隻史萊姆");}}}
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.05);attackCooldown=Math.max(0,attackCooldown-dt);const forward=(keys.KeyW?1:0)-(keys.KeyS?1:0),side=(keys.KeyD?1:0)-(keys.KeyA?1:0);if(started){const v=new THREE.Vector3(side,0,-forward);if(v.lengthSq()>0){v.normalize().applyAxisAngle(new THREE.Vector3(0,1,0),yaw);player.position.addScaledVector(v,dt*8);player.position.x=THREE.MathUtils.clamp(player.position.x,-180,180);player.position.z=THREE.MathUtils.clamp(player.position.z,-180,180);player.rotation.y=yaw;moveSend+=dt;if(moveSend>.08&&ws?.readyState===1){ws.send(JSON.stringify({type:"move",x:player.position.x,z:player.position.z,rot:yaw,level}));moveSend=0;}}}
 for(let i=0;i<(player.userData.kagune||[]).length;i++){const k=player.userData.kagune[i];k.rotation.x=Math.sin(performance.now()*.0018+i)*.13;k.rotation.y=Math.cos(performance.now()*.0014+i)*.16;}
 for(const m of monsters){if(!m.userData.alive)continue;m.userData.phase+=dt*2;m.position.y=.05+Math.sin(m.userData.phase)*.09;const d=m.position.distanceTo(player.position);if(d<12){const dir=player.position.clone().sub(m.position).normalize();m.position.addScaledVector(dir,dt*.75);m.rotation.y=Math.atan2(dir.x,dir.z);}if(d<1.35&&Math.random()<.004){hp=Math.max(0,hp-5);document.querySelector("#hp").textContent=hp;document.querySelector("#hpbar").style.width=hp+"%";if(hp===0){hp=100;player.position.set(0,0,0);toast("你被史萊姆擊倒了，已在營地復活");}}}
 const target=new THREE.Vector3(player.position.x+Math.sin(yaw)*8,5.5,player.position.z+Math.cos(yaw)*8);camera.position.lerp(target,.12);camera.lookAt(player.position.x,1.3,player.position.z);
 renderer.render(scene,camera);
}
const clock=new THREE.Clock();animate();
addEventListener("resize",()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
