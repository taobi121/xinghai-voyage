import * as T from 'three';
import {decorate} from './garden.js';
import {createScene} from './scene.js';
import {places,activities,byId,spawn,mapSpan} from './layout.js';
import {styles} from './character.js';
import {profile,books} from './resume.js';
import {navigatorFor} from './navigation.js';
import {icon} from './icons.js';
import {$,content,button,diagram,paintMap,timeString} from './ui.js';
const game=createScene($('world')),{player,host,camera,kit,view}=game,body=player.body,pos=body.position;
const nav=navigatorFor(game.blocks),canvas=$('world'),sheet=$('sheet'),act=$('act'),keys=new Set(),pointers=new Map();
const all=[...places,...activities],params=new URLSearchParams(location.search),savedKey='xinghai.voyage.1';
let state={garden:[],stamps:[],books:[],quest:false,outfit:0,palette:styles[0].slice(1),acc:'straw',hour:11,auto:false,local:false};
try{
 const saved=JSON.parse(localStorage.getItem(savedKey));
 if(saved&&Array.isArray(saved.books)&&Array.isArray(saved.stamps)&&saved.palette?.length===4)Object.assign(state,saved);
}catch{}
const localHour=()=>{const now=new Date();return now.getHours()+now.getMinutes()/60};
if(state.local)state.hour=localHour();
if(params.has('hour')&&Number.isFinite(+params.get('hour')))Object.assign(state,{hour:T.MathUtils.clamp(+params.get('hour'),0,23.75),local:false,auto:false});
const gardener=decorate(game.scene,state,nav);
const save=()=>{try{localStorage.setItem(savedKey,JSON.stringify(state))}catch{}};
let way=[],target=null,near=null,ride=null,elapsed=0,phase=0,speed=0,jumpV=0,joy=[0,0],stickId=null,t=0,clock=0,toastUntil=0;
let stack=[],previousCam=null,music=false,context,timer;
const clamp=T.MathUtils.clamp,{sin,cos,hypot,atan2,PI}=Math;
const dist=p=>hypot(p.x-pos.x,p.z-pos.z);
const distance=(x,z)=>hypot(x-pos.x,z-pos.z);
const map=diagram(840),ray=new T.Raycaster(),ground=new T.Plane(new T.Vector3(0,1,0),0);
const marker=new T.Mesh(new T.RingGeometry(.24,.327,28),new T.MeshBasicMaterial({color:0xfff4b3,side:T.DoubleSide}));marker.rotation.x=-PI/2;marker.visible=false;game.scene.add(marker);
for(const tag of document.querySelectorAll('[data-icon]'))tag.innerHTML=icon(tag.dataset.icon);
$('dock').innerHTML=places.map(p=>button(icon(p.id)+p.label,'data-show="'+p.id+'"','')).join('');
function sync(){
 player.dress(state.palette,state.acc);
 $('score').textContent=state.stamps.length+' / 5';
 for(const b of $('dock').children)b.classList.toggle('collected',state.stamps.includes(b.dataset.show));
 save()
}
function daylight(){
 const hour=state.hour,period=hour<6||hour>=19?'night':hour<8?'dawn':hour<17?'day':'dusk';
 if(document.body.dataset.period!==period)document.body.dataset.period=period;
 game.light(state.hour);$('time').querySelector('b').textContent=timeString(state.hour);$('time').firstElementChild.innerHTML=icon(state.hour>=6&&state.hour<19?'sun':'moon');
 if(sheet.open&&$('readout')){
  $('readout').textContent=timeString(hour);$('sign').innerHTML=icon(period==='night'?'moon':'sun')
 }
 if($('hour'))$('hour').value=state.hour;
}
function toast(msg,ms=2300){$('toast').hidden=false;$('toast').textContent=msg;toastUntil=performance.now()+ms}
function tone(f,len=.3,when=0,gain=.045){
 if(!context||!music)return;
 const start=context.currentTime+when,osc=context.createOscillator(),amp=context.createGain();
 osc.type='sine';osc.frequency.value=f;osc.connect(amp).connect(context.destination);
 amp.gain.setValueAtTime(.0001,start);amp.gain.exponentialRampToValueAtTime(gain,start+.031);amp.gain.exponentialRampToValueAtTime(.0001,start+len);
 osc.start(start);osc.stop(start+len+.04)
}
function toggleMusic(){
 if(!context)context=new AudioContext();
 music=!music;
 if(music){
  context.resume();let i=0;
  const melody=[659,784,880,0,784,587,523,0,440,523,659,784,587,0,523,0,392,440,523,659,587,523,440,0,494,587,659,0,523,0,392,0];
  const beat=()=>{if(!document.hidden){const n=melody[i%melody.length];if(n)tone(n,.74,0,.033);if(i%4===0)tone([131,165,175,147,110,131,147,131][i/4%8],1.55,0,.05);i++}};
  beat();timer=setInterval(beat,358);
 }else{clearInterval(timer);context.suspend()}
 $('music').innerHTML=icon(music?'sound':'quiet');$('music').title=music?'暂停音乐':'播放音乐';$('music').setAttribute('aria-label',$('music').title)
}
function cancelRoute(){way=[];target=null;marker.visible=false;act.hidden=true}
function release(){keys.clear();pointers.clear();joy=[0,0];stickId=null;$('stick').firstElementChild.style.transform=''}
function resetView(){Object.assign(view,{yaw:.068,pitch:.269,dist:12.05})}
function reset(){
 close();cancelRoute();ride=null;elapsed=jumpV=0;pos.set(spawn[0],0,spawn[1]);body.rotation.y=-.12;
 view.goal.set(pos.x,2.57,pos.z);resetView();release();toast('回到了南岸码头')
}
function stepOff(){
 if(!ride)return;const p=byId[ride];
 if(ride!=='bike')pos.set(p.door[0],0,p.door[1]);
 else{pos.y=0;byId.bike.x=kit.bike.position.x;byId.bike.z=kit.bike.position.z;byId.bike.door=[pos.x,pos.z]}
 ride=null;elapsed=jumpV=0;act.hidden=true
}
function jump(){if(!sheet.open&&!ride&&pos.y<=.001){jumpV=6.55;tone(440,.14)}}
function renderSheet(){
 const key=stack.at(-1),p=byId[key],inside=!!p?.label&&dist(p)<p.r+1.75;
 if(inside&&!state.stamps.includes(key)){state.stamps.push(key);sync();[523,659,784].forEach((f,i)=>tone(f,.34,i*.09))}
 const panel=content(key,state,inside);
 sheet.dataset.key=key;$('place').textContent=panel.where;$('heading').textContent=panel.title;$('sign').innerHTML=icon(panel.sign);
 $('body').innerHTML=panel.text;$('body').scrollTop=0;$('back').hidden=stack.length<=1;
 if(key==='map'||key==='edit')paintMap($('atlas'),map,pos,view.yaw,true,way,state.garden,key==='edit');
 if(key==='outfits'&&!previousCam){
  previousCam={yaw:view.yaw,dist:view.dist,pitch:view.pitch,face:body.rotation.y};
  view.yaw=body.rotation.y;view.pitch=.17;view.dist=5.9
 }
}
function show(k,replace=false){
 if(!k)return;
 if(!sheet.open){release();stack=[];sheet.showModal();$('toast').hidden=true}
 if(replace)stack.pop();stack.push(k);renderSheet();$('close').focus()
}
function restoreCamera(){
 if(!previousCam)return;
 const {yaw,pitch,dist,face}=previousCam;Object.assign(view,{yaw,pitch,dist});body.rotation.y=face;previousCam=null
}
function close(){if(sheet.open)sheet.close();restoreCamera();stack=[];canvas.focus({preventScroll:true})}
function back(){if(stack.length<=1)return close();restoreCamera();stack.pop();renderSheet();$('close').focus()}
function interact(p){
 if(!p)return;
 if(['bench','carousel','bike'].includes(p.id)){
  ride=p.id;elapsed=jumpV=0;
  if(ride==='bike'){pos.set(p.x,.35,p.z);body.rotation.y=kit.bike.rotation.y}
  else if(ride==='bench'){body.rotation.y=p.rot;pos.set(p.x,.092,p.z+.086);view.yaw=p.rot;view.pitch=.25;view.dist=7.8}
  else{view.pitch=.117;view.dist=9.26}
  if(!state.quest&&ride!=='bike')toast('戴眼镜的岛主好像在找什么…');
 }else if(p.id==='wish'){
  wish=2.4;[523,659,784,1047].forEach((f,i)=>tone(f,.48,i*.15));toast('星愿已点亮，愿你旅途顺利！')
 }else if(p.id==='pier'){view.yaw=PI;view.pitch=.137;view.dist=8;toast('南岸栈桥 · 听听海风')}
 else show(p.id)
}
function walk(x,z,p=null){
 close();stepOff();cancelRoute();release();
 if(!Number.isFinite(x+z))return;
 way=nav.path([pos.x,pos.z],[x,z]);
 if(!way.length){toast('这里走不到，试试旁边的空地');return}
 target=p;marker.position.set(way.at(-1)[0],.088,way.at(-1)[1]);marker.visible=true;
 if(p)toast('前往'+p.name+' · 手动移动可取消',1600)
}
function go(p){
 if(!p)return;
 if(ride===p.id){close();return}
 walk(...p.door,p)
}
function use(){
 if(sheet.open)return;
 if(way.length){cancelRoute();return}
 if(ride){stepOff();resetView();return}
 if(!near&&atDock()){go(byId.host);return}
 interact(near)
}
function time(h){state.hour=h;state.auto=state.local=false;daylight();save()}
document.addEventListener('click',e=>{
 const btn=e.target.closest('button');
 if(!btn)return;const d=btn.dataset;
 if(d.show)show(d.show);else if(d.go)go(byId[d.go]);else if(btn.id==='music')toggleMusic();
 else if(btn.id==='close')close();else if(btn.id==='back')back();else if(btn.id==='jump')jump();
 else if(btn.id==='act')use();else if('reset' in d)reset();
 else if('photo'in d){
  const picture=game.takePhoto();show('photo');$('card').src=$('download').href=picture
 }
 else if(d.plant){sheet.querySelectorAll('[data-plant]').forEach(el=>el.setAttribute('aria-pressed',el===btn))}
 else if('undo'in d){const had=state.garden.length;gardener.undo();save();paintMap($('atlas'),map,pos,view.yaw,true,[],state.garden,true);$('editHint').textContent=had?'已撤销，还剩 '+state.garden.length+' 处。':'还没有放置装饰。'}
 else if('done'in d)close();
 else if('accept' in d){state.quest=true;save();show('journal',true)}
 else if('acc'in d||'outfit'in d){
  if('acc'in d)state.acc=d.acc;else{state.outfit=+d.outfit;state.palette=styles[state.outfit].slice(1)}
  sync();renderSheet();const key='acc'in d?'acc':'outfit';sheet.querySelector('[data-'+key+'="'+d[key]+'"]')?.focus({preventScroll:true})
 }else if('hour'in d){time(+d.hour);renderSheet()}
 else if('local'in d||'auto'in d){
  state.local='local'in d&&!state.local;state.auto='auto'in d&&!state.auto;
  if(state.local)state.hour=localHour();
  clock=0;save();renderSheet();daylight()
 }
});
sheet.addEventListener('cancel',e=>{e.preventDefault();back()});
sheet.addEventListener('click',e=>{
 if(e.target===sheet){let r=sheet.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()}
 if(e.target.id==='atlas'){
  const b=e.target.getBoundingClientRect(),x=(e.clientX-b.left)/b.width*mapSpan-mapSpan/2,z=(e.clientY-b.top)/b.height*mapSpan-mapSpan/2;
  if(sheet.dataset.key==='edit'){
   const key=sheet.querySelector('[data-plant][aria-pressed=true]').dataset.plant;
   $('editHint').textContent=gardener.place(key,x,z);paintMap(e.target,map,pos,view.yaw,true,[],state.garden,true);save();return
  }
  const hit=all.find(p=>Math.hypot(p.x-x,p.z-z)<(p.label?2.35:1.6))||all.find(p=>Math.abs(p.x-x)<4.2&&Math.abs(p.z+(p.label?2.49:p.id==='pier'?-5.5:0)-z)<1.16);
  if(hit)go(hit);else walk(x,z)
 }
});
sheet.addEventListener('input',e=>{
 const n=e.target;if(n.id==='hour'){time(+n.value);sheet.querySelectorAll('[data-hour]').forEach(el=>el.setAttribute('aria-pressed',+el.dataset.hour===state.hour));const a=sheet.querySelector('[data-auto]');a.textContent='自动昼夜';a.setAttribute('aria-pressed','false');sheet.querySelector('[data-local]').setAttribute('aria-pressed','false')}
 if('color' in n.dataset){state.palette[+n.dataset.color]=parseInt(n.value.slice(1),16);state.outfit=-1;sync();sheet.querySelectorAll('[data-outfit]').forEach(b=>b.setAttribute('aria-pressed','false'))}
});
sheet.addEventListener('submit',e=>{
 e.preventDefault();const data=new FormData(e.target);
 location.href='mailto:'+profile.email+'?subject='+encodeURIComponent('星海旅岛来信 · '+data.get('sender'))+'&body='+encodeURIComponent(data.get('note'))
});
window.addEventListener('blur',release);
window.addEventListener('keydown',e=>{
 if(sheet.open||e.ctrlKey||e.metaKey||e.altKey)return;
 if(view.arrival>0){
  if(!/^(Escape|Enter|Space|Key[WASDMJQH]|Arrow.+)$/.test(e.code))return;
  arrive();if(['Escape','Enter','Space'].includes(e.code)){e.preventDefault();return}
 }
 if(e.code==='Space'&&document.activeElement.tagName==='BUTTON')return;
 if(e.code.startsWith('Arrow')||e.code==='Space')e.preventDefault();
 keys.add(e.code);if(e.repeat)return;
 if(e.code==='Space')jump();if(e.code==='KeyE')use();if(e.code==='KeyR')reset();
 if(e.code==='Escape')cancelRoute();
 if(/^Digit[1-4]$/.test(e.code))time([6.5,11,18,22][+e.code.slice(-1)-1]);
 const k={KeyJ:'journal',KeyM:'map',KeyQ:'outfits',KeyH:'help'}[e.code];if(k)show(k)
});
window.addEventListener('keyup',e=>keys.delete(e.code));
function zoom(f){view.dist=clamp(view.dist*f,4.7,26)}
const gap=()=>{const [a,b]=pointers.values();return b?hypot(a.x-b.x,a.y-b.y):1};
canvas.addEventListener('pointerdown',e=>{
 canvas.focus();canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,moved:0});
 if(pointers.size>1)for(const p of pointers.values())p.moved=20
});
canvas.addEventListener('pointermove',e=>{
 const p=pointers.get(e.pointerId);if(!p)return;
 const prev=gap(),dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;p.moved+=hypot(dx,dy);
 if(pointers.size>1){zoom(prev/Math.max(1,gap()));return}
 if(p.moved>5){view.yaw-=dx*.006;view.pitch=clamp(view.pitch+dy*.004,.08,1.27)}
});
canvas.addEventListener('pointercancel',e=>pointers.delete(e.pointerId));
canvas.addEventListener('pointerup',e=>{
 const p=pointers.get(e.pointerId);pointers.delete(e.pointerId);if(!p||p.moved>7||sheet.open)return;
 ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},camera);
 const models=[...game.landmarks,host.body,kit.g,kit.bike];
 const hit=ray.intersectObjects(models.filter(g=>g.visible),true)[0];
 if(hit){
  let obj=hit.object;while(obj.parent&&!models.includes(obj))obj=obj.parent;
  if(obj===kit.bike)return go(byId.bike);
  if(obj===kit.g)return go(byId.carousel);
  if(obj===host.body)return go(byId.host);
  if(obj.userData.key)return go(byId[obj.userData.key])
 }
 const v=ray.ray.intersectPlane(ground,new T.Vector3());if(!v||v.length()>28)return;
 const point=activities.find(a=>hypot(a.x-v.x,a.z-v.z)<Math.max(.93,a.r+.19));
 if(point)go(point);else walk(v.x,v.z)
});
canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(clamp(e.deltaY,-90,90)*.0016))},{passive:false});
const stick=$('stick');
function drag(e){
 if(e.pointerId!==stickId)return;let b=stick.getBoundingClientRect(),dx=e.clientX-b.left-b.width/2,dy=e.clientY-b.top-b.height/2;
 const r=b.width*.315,m=Math.max(r,hypot(dx,dy));joy=[dx/m,dy/m];stick.firstElementChild.style.transform='translate('+joy[0]*r+'px,'+joy[1]*r+'px)'
}
stick.addEventListener('pointerdown',e=>{stick.setPointerCapture(e.pointerId);stickId=e.pointerId;drag(e)});
stick.addEventListener('pointermove',drag);
for(const name of ['pointerup','pointercancel','lostpointercapture'])stick.addEventListener(name,e=>{if(e.pointerId===stickId){stickId=null;joy=[0,0];stick.firstElementChild.style.transform=''}});
const badges=[...places,byId.host].map(p=>{
 const b=document.createElement('button');b.className='tag'+(p.id==='host'?' task':'');b.dataset.go=p.id;b.ariaLabel='走到'+p.name;b.innerHTML=p.label?icon(p.id)+p.name:'!';
 $('marks').appendChild(b);return [p,b]
});
const projected=new T.Vector3();
function labels(){
 const w=innerWidth,h=innerHeight;
 for(const [p,b] of badges){
  const npc=p.id==='host',distance=dist(p);
  projected.set(p.x,npc?2.33+.053*sin(2.7*t):p.h+.27,p.z).project(camera);
  let x=(projected.x+1)*w*.5,y=(1-projected.y)*h*.5;
  const compact=w<900||h<540;
  b.hidden=sheet.open||distance>(npc?12:14)||projected.z>1||x<(npc?30:63)||x>w-(npc?30:63)||y<53||y>h*.77||(!npc&&(compact||y<112||!game.landmarks[places.indexOf(p)].visible))||compact&&y<175&&x>w-129;
  if(!b.hidden){b.style.transform='translate('+Math.round(x)+'px,'+Math.round(y)+'px)';if(npc)b.textContent=state.books.length===2?'✓':state.quest?'…':'!'}
 }
}
let wish=0;
const stars=new T.BufferGeometry(),golden=new Float32Array(90*3);stars.setAttribute('position',new T.BufferAttribute(golden,3));
const burst=new T.Points(stars,new T.PointsMaterial({color:0xffef7e,size:.116,transparent:true,depthWrite:false}));burst.frustumCulled=false;game.scene.add(burst);
function sparkle(dt){
 burst.visible=wish>0;if(!burst.visible)return;
 wish-=dt;const k=1-wish/2.4;burst.material.opacity=1-k*k;
 for(let i=0;i<90;i++){let a=2.4*i,r=k*(1.25+i%4);golden.set([r*sin(a),2.74+k*(3+i%7)-k*k*8,r*cos(a)],3*i)}
 stars.attributes.position.needsUpdate=true
}
const prompt={host:'和岛主交谈',bench:'坐下休息',carousel:'乘坐旋转木马',bike:'骑上单车',mail:'写封信',wish:'许个愿',pier:'面朝大海'};
const atDock=()=>pos.z>25.85&&Math.abs(pos.x)<1.22&&cos(view.yaw)>.3;
let prev='';
function proximity(){
 let msg='';
 if(way.length)msg=target?'取消前往'+target.name:'停止行走';
 else if(ride){
  msg=ride==='bench'?'起身':ride==='bike'?'下车':'离开木马';
  if(state.quest&&books[ride]&&!state.books.includes(ride))msg+=' · 寻书还需 '+Math.ceil(books[ride].seconds-elapsed)+' 秒'
 }else{
  near=null;let best=Infinity;
  for(const p of all){
   const d=dist(p)-p.r;
   if(d<(p.label?1.55:1.28)&&d<best){near=p;best=d}
  }
  if(near)msg=prompt[near.id]||'走进'+near.name;
  else if(atDock())msg='出发去见岛主 ›'
 }
 if(msg!==prev){prev=msg;act.innerHTML='<kbd>E</kbd>'+msg}
 act.hidden=!msg||sheet.open
}
function move(dt){
 speed=0;
 if(ride&&ride!=='bike'){
  elapsed+=dt;
  if(ride==='carousel'){
   const a=t*.49;pos.set(byId.carousel.x+1.64*sin(a),.899+.046*sin(t*3),byId.carousel.z+1.64*cos(a));body.rotation.y=a+PI/2;view.yaw=a+.16
  }
  if(state.quest&&elapsed>=books[ride].seconds&&!state.books.includes(ride)){
   let key=ride;state.books.push(key);save();stepOff();resetView();show(key+'Book')
  }return
 }
 let x=joy[0]+Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'));
 let z=joy[1]+Number(keys.has('KeyS')||keys.has('ArrowDown'))-Number(keys.has('KeyW')||keys.has('ArrowUp'));
 let len=hypot(x,z),bike=ride==='bike',v=(bike?8.5:5.27)*dt,dx=0,dz=0;
 if(len>.06){
  if(way.length)cancelRoute();
  dx=(cos(view.yaw)*x+sin(view.yaw)*z)/Math.max(1,len);dz=(cos(view.yaw)*z-sin(view.yaw)*x)/Math.max(1,len);
 }else if(way.length){
  const [xx,zz]=way[0],d=distance(xx,zz);
  if(d<=v+.001){
   pos.x=xx;pos.z=zz;way.shift();
   if(!way.length){
    const p=target;cancelRoute();$('toast').hidden=true;
    if(p){body.rotation.y=atan2(p.x-pos.x,p.z-pos.z);if(p.label){view.yaw=p.rot;view.pitch=.245;view.dist=12.4}interact(p);return}
   }
  }else{dx=(xx-pos.x)/d;dz=(zz-pos.z)/d}
 }
 if(dx||dz){
  const nx=pos.x+dx*v,nz=pos.z+dz*v;
  if(nav.valid(nx,nz)){pos.x=nx;pos.z=nz}
  else if(nav.valid(nx,pos.z))pos.x=nx;else if(nav.valid(pos.x,nz))pos.z=nz;else if(way.length)cancelRoute();
  const turn=atan2(dx,dz)-body.rotation.y;body.rotation.y+=atan2(sin(turn),cos(turn))*(1-Math.exp(-dt*15));
  speed=hypot(dx,dz);phase+=dt*11*speed
 }
 if(bike){
  byId.bike.x=pos.x;byId.bike.z=pos.z;kit.bike.position.set(pos.x,0,pos.z);kit.bike.rotation.y=body.rotation.y;
  for(const part of kit.wheels)part.rotation.x+=dt*speed*18;
  pos.y=.38
 }else if(jumpV||pos.y>0){
  jumpV-=dt*18.8;pos.y=Math.max(0,pos.y+jumpV*dt);if(!pos.y)jumpV=0
 }
}
const opening=$('opening');
let introStart=null;
function arrive(){
 view.arrival=0;opening.hidden=true;$('game').classList.remove('landing');
 canvas.focus({preventScroll:true})
}
$('skip').addEventListener('click',arrive);
if(!params.has('panel')&&!params.has('skipintro')&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
 view.arrival=1;opening.hidden=false;$('game').classList.add('landing')
}
let last=0,mapDraw=0;
function frame(now){
 requestAnimationFrame(frame);const dt=Math.min(.066,(now-last)/1000);last=now;
 if(document.hidden)return;
 if(!sheet.open||ride!=='carousel')t+=dt;
 if(view.arrival>0){
  introStart??=now;
  const u=clamp((now-introStart)/4600,0,1);
  view.arrival=.5+.5*cos(PI*u);
  opening.style.opacity=Math.min(1,(1-u)*5);
  if(u===1)arrive()
 }else if(!sheet.open)move(dt);
 if(state.local&&(clock+=dt)>1){clock=0;const h=localHour();if(h!==state.hour){state.hour=h;daylight()}}
 else if(state.auto&&(clock+=dt)>.22){state.hour=(state.hour+clock*.088)%24;clock=0;daylight()}
 if(now>toastUntil)$('toast').hidden=true;
 game.wardrobe(sheet.dataset.key==='outfits'&&sheet.open);
 sparkle(dt);
 game.draw(t,dt,phase,sheet.open?0:speed,!!ride);
 if(now>mapDraw){paintMap($('radar'),map,pos,view.yaw,false,way,state.garden);mapDraw=now+90}
 labels();proximity()
}
sync();daylight();frame(performance.now());$('splash').hidden=true;
if(['about','skills','projects','experience','contact','map','outfits','journal','help'].includes(params.get('panel')))show(params.get('panel'));
