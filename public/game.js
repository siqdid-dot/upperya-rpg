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

// Stylized low-poly anime adventurer
function makeHero(color=0x3e6fba){
 const g=new THREE.Group();const body=new THREE.Mesh(new THREE.CapsuleGeometry(.48,.9,4,8),mat(color));body.position.y=1.15;g.add(body);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.43,12,10),mat(0xffd5bd));head.position.y=2.05;g.add(head);
 const hair=new THREE.Mesh(new THREE.SphereGeometry(.47,9,7,0,Math.PI*2,0,Math.PI*.65),mat(0x29344d));hair.position.y=2.22;g.add(hair);
 const cape=new THREE.Mesh(new THREE.ConeGeometry(.65,1.5,5),mat(0x9c4e8a));cape.position.set(0,1.1,.48);cape.rotation.x=-.2;g.add(cape);
 const sword=new THREE.Group();const blade=new THREE.Mesh(new THREE.BoxGeometry(.12,1.25,.08),new THREE.MeshStandardMaterial({color:0xbceeff,metalness:.8,roughness:.2,emissive:0x3a8caa,emissiveIntensity:.25}));blade.position.y=.72;sword.add(blade);const hilt=new THREE.Mesh(new THREE.BoxGeometry(.32,.12,.15),mat(0xd6ad61));hilt.position.y=.1;sword.add(hilt);sword.position.set(.55,1.1,0);sword.rotation.z=-.35;g.add(sword);g.userData.sword=sword;
 g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});return g;
}
const player=makeHero();scene.add(player);let playerId=null, ws=null, started=false, hp=100,xp=0,kills=0,level=1;
const others=new Map(), keys={};let yaw=0, attackCooldown=0, moveSend=0;
const monsters=[];
function slime(x,z){const g=new THREE.Group();const blob=new THREE.Mesh(new THREE.SphereGeometry(.72,12,9),new THREE.MeshStandardMaterial({color:0x55d9b5,roughness:.35,emissive:0x0b493e,emissiveIntensity:.3}));blob.scale.set(1, .78, 1);blob.position.y=.55;g.add(blob);const eyeMat=mat(0x17313b);for(const ex of [-.23,.23]){const e=new THREE.Mesh(new THREE.SphereGeometry(.075,8,8),eyeMat);e.position.set(ex,.7,.62);g.add(e);}const ring=new THREE.Mesh(new THREE.TorusGeometry(.88,.035,5,24),new THREE.MeshBasicMaterial({color:0x9ffff0,transparent:true,opacity:.55}));ring.rotation.x=Math.PI/2;ring.position.y=.05;g.add(ring);g.position.set(x,0,z);g.userData={hp:3,alive:true,phase:Math.random()*5};scene.add(g);monsters.push(g);}
for(let i=0;i<16;i++)slime((Math.random()-.5)*75,(Math.random()-.5)*75);
function label(text,color="#fff"){const c=document.createElement("canvas");c.width=256;c.height=64;const ctx=c.getContext("2d");ctx.font="bold 28px sans-serif";ctx.textAlign="center";ctx.fillStyle="rgba(5,20,30,.65)";ctx.fillRect(8,8,240,48);ctx.fillStyle=color;ctx.fillText(text,128,42);const t=new THREE.CanvasTexture(c);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true}));s.scale.set(3.2,.8,1);return s;}
const nameSprite=label("星界旅人","#d9f6ff");nameSprite.position.y=3.1;player.add(nameSprite);
const remoteObjects=new Map();
function addRemote(p){if(p.id===playerId)return;const g=makeHero(0x8c65ba);g.position.set(p.x,0,p.z);g.rotation.y=p.rot||0;const sp=label(p.name||"冒險者","#ffe5a8");sp.position.y=3.1;g.add(sp);scene.add(g);remoteObjects.set(p.id,g);others.set(p.id,p);}
function connect(){
 const proto=location.protocol==="https:"?"wss":"ws";ws=new WebSocket(`${proto}://${location.host}`);
 ws.onopen=()=>toast("已連線至冒險世界");
 ws.onmessage=e=>{const m=JSON.parse(e.data);
  if(m.type==="welcome"){playerId=m.id;m.players.forEach(addRemote);document.querySelector("#online").textContent=m.players.length;}
  if(m.type==="join"){addRemote(m.player);updateOnline();}
  if(m.type==="move"){const p=m.player;others.set(p.id,p);const g=remoteObjects.get(p.id);if(g){g.position.set(p.x,0,p.z);g.rotation.y=p.rot;}}
  if(m.type==="rename"){const g=remoteObjects.get(m.player.id);if(g){scene.remove(g);remoteObjects.delete(m.player.id);addRemote(m.player);}}
  if(m.type==="leave"){const g=remoteObjects.get(m.id);if(g)scene.remove(g);remoteObjects.delete(m.id);others.delete(m.id);updateOnline();}
  if(m.type==="chat")chatLine(m.name+": "+m.text);
  if(m.type==="attack"&&m.id!==playerId){const g=remoteObjects.get(m.id);if(g){g.userData.sword.rotation.x=-1.3;setTimeout(()=>g.userData.sword.rotation.x=0,180);}}
 };
 ws.onclose=()=>{if(started){toast("連線中斷，正在重新連線…");setTimeout(connect,2500);}};
}
function updateOnline(){document.querySelector("#online").textContent=remoteObjects.size+1;}
function toast(t){const el=document.querySelector("#toast");el.textContent=t;el.style.opacity=1;clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.style.opacity=0,2100);}
function chatLine(t){const d=document.createElement("div");d.className="msg";d.textContent=t;const box=document.querySelector("#messages");box.appendChild(d);box.scrollTop=box.scrollHeight;while(box.children.length>30)box.removeChild(box.firstChild);}
document.querySelector("#play").onclick=()=>{if(started)return;started=true;const name=document.querySelector("#nameInput").value.trim().slice(0,16)||"星界旅人";document.querySelector("#playerName").textContent=name;nameSprite.material.map.dispose();scene.remove(nameSprite);const ns=label(name,"#d9f6ff");ns.position.y=3.1;player.add(ns);document.querySelector("#start").style.display="none";connect();renderer.domElement.requestPointerLock?.();};
document.addEventListener("keydown",e=>{if(e.code==="Enter"){const input=document.querySelector("#chatInput");if(document.activeElement===input){const t=input.value.trim();if(t&&ws?.readyState===1)ws.send(JSON.stringify({type:"chat",text:t}));input.value="";input.blur();}else input.focus();return;}keys[e.code]=true;if(e.code==="Space"&&!e.repeat)attack();});
document.addEventListener("keyup",e=>keys[e.code]=false);
document.addEventListener("mousemove",e=>{if(document.pointerLockElement===renderer.domElement)yaw-=e.movementX*.0025;});
renderer.domElement.addEventListener("click",()=>{if(started&&!document.pointerLockElement)renderer.domElement.requestPointerLock?.();else if(started)attack();});
function attack(){if(!started||attackCooldown>0)return;attackCooldown=.55;player.userData.sword.rotation.x=-1.35;setTimeout(()=>player.userData.sword.rotation.x=0,180);if(ws?.readyState===1)ws.send(JSON.stringify({type:"attack"}));let hit=null,best=3.1;for(const m of monsters){if(!m.userData.alive)continue;const d=player.position.distanceTo(m.position);if(d<best){const dir=new THREE.Vector3(Math.sin(yaw),0,Math.cos(yaw));const to=m.position.clone().sub(player.position).normalize();if(dir.dot(to)>.25){best=d;hit=m;}}}if(hit){hit.userData.hp--;hit.scale.setScalar(1.18);setTimeout(()=>{if(hit.userData.alive)hit.scale.setScalar(1);},90);if(hit.userData.hp<=0){hit.userData.alive=false;scene.remove(hit);kills++;xp+=35;if(xp>=100){xp-=100;level++;toast("升級！目前等級 "+level);}document.querySelector("#kills").textContent=kills;document.querySelector("#xp").textContent=xp;document.querySelector("#level").textContent="Lv. "+level;if(kills===3)toast("委託完成！你已擊敗 3 隻史萊姆");}}}
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.05);attackCooldown=Math.max(0,attackCooldown-dt);const forward=(keys.KeyW?1:0)-(keys.KeyS?1:0),side=(keys.KeyD?1:0)-(keys.KeyA?1:0);if(started){const v=new THREE.Vector3(side,0,-forward);if(v.lengthSq()>0){v.normalize().applyAxisAngle(new THREE.Vector3(0,1,0),yaw);player.position.addScaledVector(v,dt*8);player.position.x=THREE.MathUtils.clamp(player.position.x,-180,180);player.position.z=THREE.MathUtils.clamp(player.position.z,-180,180);player.rotation.y=yaw;moveSend+=dt;if(moveSend>.08&&ws?.readyState===1){ws.send(JSON.stringify({type:"move",x:player.position.x,z:player.position.z,rot:yaw,level}));moveSend=0;}}}
 for(const m of monsters){if(!m.userData.alive)continue;m.userData.phase+=dt*2;m.position.y=.05+Math.sin(m.userData.phase)*.09;const d=m.position.distanceTo(player.position);if(d<12){const dir=player.position.clone().sub(m.position).normalize();m.position.addScaledVector(dir,dt*.75);m.rotation.y=Math.atan2(dir.x,dir.z);}if(d<1.35&&Math.random()<.004){hp=Math.max(0,hp-5);document.querySelector("#hp").textContent=hp;document.querySelector("#hpbar").style.width=hp+"%";if(hp===0){hp=100;player.position.set(0,0,0);toast("你被史萊姆擊倒了，已在營地復活");}}}
 const target=new THREE.Vector3(player.position.x+Math.sin(yaw)*8,5.5,player.position.z+Math.cos(yaw)*8);camera.position.lerp(target,.12);camera.lookAt(player.position.x,1.3,player.position.z);
 renderer.render(scene,camera);
}
const clock=new THREE.Clock();animate();
addEventListener("resize",()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
