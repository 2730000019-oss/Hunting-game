import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.161.0/build/three.module.js';

const mount = document.querySelector('#game');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9aaf9e);
scene.fog = new THREE.FogExp2(0x9aaf9e, 0.012);
const camera = new THREE.PerspectiveCamera(62, innerWidth/innerHeight, 0.1, 220);
const renderer = new THREE.WebGLRenderer({antialias:true, powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
mount.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xdce9ee,0x46533a,2.0));
const sun = new THREE.DirectionalLight(0xffe3b7,2.5);
sun.position.set(-25,38,18); sun.castShadow=true;
sun.shadow.mapSize.set(1024,1024);
sun.shadow.camera.left=-35;sun.shadow.camera.right=35;sun.shadow.camera.top=35;sun.shadow.camera.bottom=-35;
scene.add(sun);

const mat=(color,roughness=1)=>new THREE.MeshStandardMaterial({color,roughness});
const groundMat=mat(0x536b43), trunkMat=mat(0x574634), leafMats=[mat(0x314d36),mat(0x3e6040),mat(0x496b47)], rockMat=mat(0x77796d);
const ground=new THREE.Mesh(new THREE.PlaneGeometry(220,220),groundMat);ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);

// Gentle rolling terrain using a low-poly mesh.
const terrainGeo=new THREE.PlaneGeometry(220,220,55,55);
const pos=terrainGeo.attributes.position;
for(let i=0;i<pos.count;i++){const x=pos.getX(i),y=pos.getY(i);pos.setZ(i,Math.sin(x*.055)*.45+Math.cos(y*.07)*.35+Math.sin((x+y)*.035)*.25);}
terrainGeo.computeVertexNormals();
const terrain=new THREE.Mesh(terrainGeo,groundMat);terrain.rotation.x=-Math.PI/2;terrain.position.y=.015;terrain.receiveShadow=true;scene.add(terrain);

function tree(x,z,s=1){
 const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);
 const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.18,.28,3.5,7),trunkMat);trunk.position.y=1.75;trunk.castShadow=true;g.add(trunk);
 for(let i=0;i<3;i++){const crown=new THREE.Mesh(new THREE.ConeGeometry(1.5-i*.22,3.2,7),leafMats[(i+Math.abs(x|0))%3]);crown.position.y=3.4+i*.9;crown.castShadow=true;g.add(crown);}
 scene.add(g);
}
let seed=8137;function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;}
for(let i=0;i<115;i++){let x=(rand()-.5)*105,z=(rand()-.5)*105;if(Math.hypot(x,z)<12)continue;tree(x,z,.75+rand()*.75);}
for(let i=0;i<38;i++){const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(.35+rand()*.65,0),rockMat);rock.position.set((rand()-.5)*85,.25,(rand()-.5)*85);rock.rotation.set(rand(),rand(),rand());rock.castShadow=true;rock.receiveShadow=true;scene.add(rock);}

// Fern-like ground plants.
const plantMat=mat(0x78905a);
for(let i=0;i<95;i++){const x=(rand()-.5)*70,z=(rand()-.5)*70;if(Math.hypot(x,z)<5)continue;const p=new THREE.Group();p.position.set(x,0,z);for(let j=0;j<5;j++){const leaf=new THREE.Mesh(new THREE.ConeGeometry(.11,.8,5),plantMat);leaf.position.set(Math.cos(j*1.25)*.18,.35,Math.sin(j*1.25)*.18);leaf.rotation.z=-.35; p.add(leaf);}scene.add(p);}

function makeDeer(){
 const deer=new THREE.Group();
 const coat=mat(0x8b5837),dark=mat(0x493326),cream=mat(0xd8c39b),hoof=mat(0x302820);
 const body=new THREE.Mesh(new THREE.SphereGeometry(1,16,12),coat);body.scale.set(.95,.52,.42);body.position.y=1.35;body.castShadow=true;deer.add(body);
 const rump=new THREE.Mesh(new THREE.SphereGeometry(.48,12,10),coat);rump.scale.set(1,.9,.9);rump.position.set(-.62,1.43,0);deer.add(rump);
 const neck=new THREE.Mesh(new THREE.CylinderGeometry(.22,.34,.85,12),coat);neck.position.set(.62,1.72,0);neck.rotation.z=-.35;deer.add(neck);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.31,14,12),coat);head.scale.set(1.2,.8,.75);head.position.set(.92,2.08,0);deer.add(head);
 const muzzle=new THREE.Mesh(new THREE.SphereGeometry(.16,12,10),cream);muzzle.scale.set(1,.65,.8);muzzle.position.set(1.15,1.98,0);deer.add(muzzle);
 for(const side of [-1,1]){const eye=new THREE.Mesh(new THREE.SphereGeometry(.045,8,8),mat(0x17140f));eye.position.set(1.0,2.17,side*.22);deer.add(eye);
  const ear=new THREE.Mesh(new THREE.ConeGeometry(.11,.42,8),coat);ear.position.set(.78,2.35,side*.25);ear.rotation.z=-.65;deer.add(ear);
  const antler=new THREE.Group();antler.position.set(.83,2.34,side*.1);
  const beam=new THREE.Mesh(new THREE.CylinderGeometry(.025,.045,.68,6),dark);beam.position.y=.34;beam.rotation.z=-.18;antler.add(beam);
  for(let k=0;k<3;k++){const tine=new THREE.Mesh(new THREE.CylinderGeometry(.018,.03,.3,5),dark);tine.position.set(-.05,.35+k*.1,0);tine.rotation.z=-.7;antler.add(tine);}deer.add(antler);
 }
 for(const x of [-.58,.55])for(const z of [-.23,.23]){const leg=new THREE.Mesh(new THREE.CylinderGeometry(.075,.055,.85,8),coat);leg.position.set(x,.62,z);leg.castShadow=true;deer.add(leg);const foot=new THREE.Mesh(new THREE.CylinderGeometry(.06,.07,.18,7),hoof);foot.position.set(x,.16,z);deer.add(foot);}
 const tail=new THREE.Mesh(new THREE.ConeGeometry(.13,.38,8),cream);tail.position.set(-1.03,1.58,0);tail.rotation.z=Math.PI/2;deer.add(tail);
 return deer;
}
const deer=makeDeer();deer.position.set(10,0,-19);deer.rotation.y=-.35;scene.add(deer);
const deerHome=deer.position.clone();

// Player: simple third-person field researcher.
const player=new THREE.Group();
const jacket=mat(0x344b3d), pants=mat(0x303c36), skin=mat(0xc99b72), packMat=mat(0x6d6948);
const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.34,.65,5,10),jacket);torso.position.y=1.22;torso.castShadow=true;player.add(torso);
const head=new THREE.Mesh(new THREE.SphereGeometry(.23,12,10),skin);head.position.y=1.95;player.add(head);
const pack=new THREE.Mesh(new THREE.BoxGeometry(.42,.55,.2),packMat);pack.position.set(0,1.35,-.31);player.add(pack);
for(const x of [-.18,.18]){const leg=new THREE.Mesh(new THREE.CapsuleGeometry(.13,.58,4,8),pants);leg.position.set(x,.48,0);player.add(leg);}
for(const x of [-.42,.42]){const arm=new THREE.Mesh(new THREE.CapsuleGeometry(.1,.52,4,8),jacket);arm.position.set(x,1.27,0);arm.rotation.z=x*.45;player.add(arm);}
player.position.set(0,0,5);scene.add(player);

const trackGroup=new THREE.Group();scene.add(trackGroup);
const trackMat=new THREE.MeshBasicMaterial({color:0xd5c49b,transparent:true,opacity:.9});
for(let i=0;i<5;i++){const mark=new THREE.Mesh(new THREE.RingGeometry(.12,.18,8),trackMat);mark.rotation.x=-Math.PI/2;mark.position.set(2+i*.65,.035,-5-i*2.3);trackGroup.add(mark);}
const state={trail:false,photo:false,moveX:0,moveY:0,yaw:0,cameraYaw:0,cameraPitch:.18,joystick:false,lastToast:0};
const hint=document.querySelector('#hint'),toast=document.querySelector('#toast');
function notify(msg){toast.textContent=msg;toast.classList.add('show');clearTimeout(notify.timer);notify.timer=setTimeout(()=>toast.classList.remove('show'),1700);}
function updateUI(){document.querySelector('#task-state').textContent=state.photo?'Wildlife documented':state.trail?'Trail discovered':'Trail not found';document.querySelector('#progress-fill').style.width=state.photo?'100%':state.trail?'45%':'0%';document.querySelector('#distance-label').textContent=state.photo?'COMPLETE':state.trail?'DEER NEARBY':'0 / 1';}
document.querySelector('#track-btn').addEventListener('click',()=>{if(!state.trail){state.trail=true;trackGroup.visible=true;hint.textContent='Tracks lead deeper into the trees.';notify('Fresh hoofprints found. Follow the trail.');}else{notify('Follow the pale tracks toward the clearing.');}});
trackGroup.visible=false;
document.querySelector('#photo-btn').addEventListener('click',()=>{
 const d=player.position.distanceTo(deer.position);
 if(d<9){state.photo=true;updateUI();hint.textContent='A great observation! The deer remains undisturbed.';document.querySelector('#complete').classList.remove('hidden');}
 else notify('Move closer to photograph the deer (keep a respectful distance).');
});
document.querySelector('#continue-btn').addEventListener('click',()=>document.querySelector('#complete').classList.add('hidden'));

// Touch joystick; drag on the right side of screen to look around.
const joy=document.querySelector('#joystick'),stick=document.querySelector('#stick');let joyPointer=null;
function setStick(e){const r=joy.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=e.clientX-cx,dy=e.clientY-cy;const max=35,l=Math.hypot(dx,dy);if(l>max){dx=dx/l*max;dy=dy/l*max;}stick.style.left=`calc(50% + ${dx}px)`;stick.style.top=`calc(50% + ${dy}px)`;state.moveX=dx/max;state.moveY=dy/max;}
function resetStick(){joyPointer=null;state.moveX=0;state.moveY=0;stick.style.left='50%';stick.style.top='50%';}
joy.addEventListener('pointerdown',e=>{joyPointer=e.pointerId;joy.setPointerCapture(e.pointerId);setStick(e);});
joy.addEventListener('pointermove',e=>{if(e.pointerId===joyPointer)setStick(e);});
joy.addEventListener('pointerup',resetStick);joy.addEventListener('pointercancel',resetStick);
let lookPointer=null,lastX=0,lastY=0;
renderer.domElement.addEventListener('pointerdown',e=>{if(e.clientX>innerWidth*.42){lookPointer=e.pointerId;lastX=e.clientX;lastY=e.clientY;renderer.domElement.setPointerCapture(e.pointerId);}});
renderer.domElement.addEventListener('pointermove',e=>{if(e.pointerId===lookPointer){const sensitivity=e.pointerType==='mouse'?.006:.004;state.cameraYaw-=(e.clientX-lastX)*sensitivity;state.cameraPitch=THREE.MathUtils.clamp(state.cameraPitch+(e.clientY-lastY)*sensitivity*.75,-.15,.65);lastX=e.clientX;lastY=e.clientY;}});
renderer.domElement.addEventListener('pointerup',()=>lookPointer=null);renderer.domElement.addEventListener('pointercancel',()=>lookPointer=null);
// Desktop keyboard controls. Track held keys independently so diagonal movement
// and combinations such as W+D behave correctly.
const heldKeys = new Set();
const movementKeys = new Set(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright']);
function refreshKeyboardMove(){
 const up=heldKeys.has('w')||heldKeys.has('arrowup');
 const down=heldKeys.has('s')||heldKeys.has('arrowdown');
 const left=heldKeys.has('a')||heldKeys.has('arrowleft');
 const right=heldKeys.has('d')||heldKeys.has('arrowright');
 state.moveX=(right?1:0)-(left?1:0);
 state.moveY=(down?1:0)-(up?1:0);
}
addEventListener('keydown',e=>{
 const key=e.key.toLowerCase();
 if(movementKeys.has(key)||key===' '||key==='arrowup'||key==='arrowdown')e.preventDefault();
 if(movementKeys.has(key)){heldKeys.add(key);refreshKeyboardMove();}
 if(key==='e'&&!e.repeat)document.querySelector('#track-btn').click();
 if(key===' '&&!e.repeat)document.querySelector('#photo-btn').click();
});
addEventListener('keyup',e=>{heldKeys.delete(e.key.toLowerCase());refreshKeyboardMove();});
addEventListener('blur',()=>{heldKeys.clear();refreshKeyboardMove();});

const clock=new THREE.Clock();
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);
 const moving=Math.abs(state.moveX)+Math.abs(state.moveY)>.08;
 if(moving){const forward=new THREE.Vector3(-Math.sin(state.cameraYaw),0,-Math.cos(state.cameraYaw));const right=new THREE.Vector3(Math.cos(state.cameraYaw),0,-Math.sin(state.cameraYaw));const dir=forward.multiplyScalar(-state.moveY).add(right.multiplyScalar(state.moveX)).normalize();player.position.addScaledVector(dir,dt*4.1);player.rotation.y=Math.atan2(dir.x,dir.z);}
 player.position.x=THREE.MathUtils.clamp(player.position.x,-45,45);player.position.z=THREE.MathUtils.clamp(player.position.z,-45,45);
 // Deer wanders gently until the player approaches, then calmly moves away.
 const distance=player.position.distanceTo(deer.position);
 if(distance<8&&!state.photo){const away=deer.position.clone().sub(player.position).setY(0).normalize();deer.position.addScaledVector(away,dt*1.5);deer.position.x=THREE.MathUtils.clamp(deer.position.x,-30,30);deer.position.z=THREE.MathUtils.clamp(deer.position.z,-35,15);deer.rotation.y=Math.atan2(-away.x,-away.z);}
 else if(distance>8){deer.position.x=deerHome.x+Math.sin(clock.elapsedTime*.22)*1.8;deer.position.z=deerHome.z+Math.cos(clock.elapsedTime*.18)*1.2;}
 deer.position.y=.02+Math.sin(clock.elapsedTime*2)*.025;
 const behind=new THREE.Vector3(Math.sin(state.cameraYaw)*7,3.2+state.cameraPitch*4,Math.cos(state.cameraYaw)*7);
 const target=player.position.clone().add(new THREE.Vector3(0,1.2,0));
 camera.position.lerp(target.clone().add(behind),1-Math.pow(.001,dt));camera.lookAt(target);
 sun.position.x=-25+Math.sin(clock.elapsedTime*.02)*4;
 document.querySelector('#time-label').textContent='07:'+(30+Math.floor(clock.elapsedTime/12)%30).toString().padStart(2,'0')+' AM';
 renderer.render(scene,camera);
}
animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));});
document.addEventListener('visibilitychange',()=>{if(document.hidden){heldKeys.clear();refreshKeyboardMove();resetStick();}});
