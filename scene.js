import * as T from 'three';
import {V,pi,tau,cos,sin,group,lanterns,clearCache,mesh,puff,curve,bake,shadow} from './geo.js';
import {places,activities,spawn,byId} from './layout.js';
import {building} from './buildings.js';
import {terrain,gardens} from './world.js';
import {props} from './props.js';
import {traveler} from './character.js';
export function createScene(canvas){
 const scene=new T.Scene(),loops=[],blocks=[],occluders=[],landmarks=[],camera=new T.PerspectiveCamera(44,1,.09,189);
 const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance',alpha:false});
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
 const mobile=()=>innerWidth<720||innerHeight<515||matchMedia('(pointer:coarse)').matches;
 const sun=new T.DirectionalLight(0xffedd2,2.09),hemi=new T.HemisphereLight(0xfff9fc,0xffdecc,1.99);
 sun.position.set(-19,30,14);sun.castShadow=true;sun.shadow.mapSize.setScalar(mobile()?1024:2048);
 Object.assign(sun.shadow.camera,{left:-34,right:34,top:34,bottom:-34,near:.1,far:86});sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.00022;sun.shadow.normalBias=.027;
 const fill=new T.DirectionalLight(0xfff5dc,.52);fill.position.set(6,9,-10);
 scene.add(sun,hemi,fill,sun.target);
 scene.fog=new T.FogExp2(0xc8f4fa,.012);
 const sky=new T.Mesh(new T.SphereGeometry(152,32,18),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,uniforms:{horizon:{value:new T.Color()},zenith:{value:new T.Color()}},
  vertexShader:'varying vec3 p; void main(){ p=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader:`varying vec3 p; uniform vec3 horizon,zenith;
  void main(){ gl_FragColor=vec4(mix(horizon,zenith,smoothstep(-.16,.32,normalize(p).y)),1.);
  #include <colorspace_fragment>
  }`
 }));scene.add(sky);
 terrain(scene,loops);
 for(const p of places){const root=building(scene,p,loops);root.userData.key=p.id;landmarks.push(root);occluders.push([root,p.r,p.h]);blocks.push(p)}
 gardens(scene,blocks,occluders);const kit=props(scene,loops);occluders.push([kit.g,2.55,5.3]);occluders.push([kit.disk,2.5,3.5]);
 const player=traveler(scene),host=traveler(scene,true);
 host.body.position.set(byId.host.x,0,byId.host.z);host.body.rotation.y=-.68;host.shade.position.set(byId.host.x,.038,byId.host.z);
 player.body.position.set(spawn[0],0,spawn[1]);player.body.rotation.y=-.12;
 const motes=new Float32Array(3*158);for(let i=0;i<motes.length;i+=3){motes[i]=Math.random()*37-18;motes[i+1]=Math.random()*6;motes[i+2]=Math.random()*37-18}
 const dots=new T.BufferGeometry();dots.setAttribute('position',new T.BufferAttribute(motes,3));
 const dust=new T.Points(dots,new T.PointsMaterial({color:0xfff7af,size:.059,transparent:true,opacity:.7,depthWrite:false}));scene.add(dust);
 loops.push(t=>{dust.rotation.y=t*.039;dust.position.y=.32*sin(t*.92)});
 for(let i=0;i<4;i++){
  const butterfly=group(scene),w=[-1,1].map(s=>{let f=group(butterfly);puff(f,i%2?0xf79938:0xfff3ae,s*.103,0,0,.123,.025,.096);puff(f,i%2?0xffcf58:0xffdaae,s*.064,0,-.106,.073,.022,.07);return f});
  const [x,z]=[[-4.5,5.9],[4,8.6],[-2,-6],[8,1]][i];
  loops.push(t=>{let k=t+i*4;butterfly.position.set(x+1.2*sin(.71*k),1+.28*sin(1.7*k),z+.82*cos(.64*k));butterfly.rotation.y=k;w[0].rotation.z=-.78*sin(t*13);w[1].rotation.z=.78*sin(t*13)})
 }
 clearCache();
 // Keep the local shadow map static; no per-frame shadow passes on mobile.
 const view={yaw:.068,pitch:.269,dist:12.05,goal:V(...[spawn[0],2.57,spawn[1]]),extra:0};
 function resize(){
  const aspect=innerWidth/innerHeight;camera.aspect=aspect;camera.fov=aspect<1?54:aspect>2?40:43;camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(devicePixelRatio,mobile()?1.45:1.75,Math.sqrt(3210000/(innerWidth*innerHeight))));
  renderer.setSize(innerWidth,innerHeight,false);view.extra=aspect<1?Math.min(3.3,(1-aspect)*6):0;
 }
 resize();window.addEventListener('resize',resize);
 function light(hour){
  let sunUp=sin((hour-6)/24*tau),night=T.MathUtils.clamp((.15-sunUp)*3.1,0,1),dusk=Math.max(0,1-Math.abs(sunUp-.07)*3.2);
  const mix=(a,b,c)=>new T.Color(a).lerp(new T.Color(b),night).lerp(new T.Color(c),dusk*.93);
  sun.color.copy(mix(0xfff3e4,0xa4bafb,0xffaa63));sun.intensity=2.36-night*1.68;hemi.intensity=1.68-night*1.24;
  hemi.color.copy(mix(0xf4fcff,0x839cea,0xffdec1));hemi.groundColor.copy(mix(0xe7daca,0x887baf,0xffb688));
  fill.intensity=.55-.39*night;
  const horizon=mix(0x91e7f5,0x284678,0xffc79b);
  sky.material.uniforms.horizon.value.copy(horizon);sky.material.uniforms.zenith.value.copy(mix(0x52b9f6,0x0f163e,0xc88caa));
  scene.fog.color.copy(horizon);lanterns(night);dust.material.size=.047+night*.055
 }
 light(11);
 function takePhoto(){
  renderer.render(scene,camera);
  return canvas.toDataURL('image/png')
 }
 const playerPos=player.body.position,focus=V(),offset=V();
 // Cache static sunlight. Contact shadows track moving actors separately.
 for(const g of [player.body,host.body,kit.bike,kit.disk])g.traverse(o=>o.castShadow=false);
 renderer.shadowMap.needsUpdate=true;
 let dressing='';
 function wardrobe(active){
  const mode=active?(innerWidth<580?'bottom':'right'):'off';
  if(mode===dressing)return;dressing=mode;
  if(active)camera.setViewOffset(innerWidth,innerHeight,mode==='right'?innerWidth*.165:0,mode==='bottom'?innerHeight*.287:innerHeight*.078,innerWidth,innerHeight);
  else camera.clearViewOffset()
 }
 window.addEventListener('resize',()=>{dressing=''})
 function draw(t,dt,phase=0,stride=0,sit=false){
  for(const loop of loops)loop(t);
  host.pose(t,0,0,false);player.pose(t,phase,stride,sit);
  player.shade.position.set(playerPos.x,.038,playerPos.z);player.shade.visible=!sit;
  const {yaw,dist,goal,extra}=view;
  const behind=goal.z*cos(yaw)+goal.x*sin(yaw)<0&&Math.abs(goal.x*cos(yaw)-goal.z*sin(yaw))<2.16&&Math.hypot(goal.x,goal.z)<8;
  view.lift=T.MathUtils.lerp(view.lift||0,behind&&dressing==='off'?Math.max(0,.61-view.pitch):0,1-Math.exp(-dt*8));
  const pitch=view.pitch+view.lift;
  const d=dist+(dressing==='off'?extra:0),side=cos(pitch)*d;
  focus.set(playerPos.x,Math.min(2.69,1.05+dist*.136)+Math.max(0,playerPos.y)*.33,playerPos.z);
  goal.lerp(focus,1-Math.exp(-12*dt));
  offset.set(sin(yaw)*side,d*sin(pitch),cos(yaw)*side);
  camera.position.copy(goal).add(offset);
  if(view.arrival>0){
   // Glide in from the bay, ending exactly at the normal follow camera.
   const a=view.arrival,arc=sin(pi*a);
   camera.position.lerp(V(19,27,52),a).add(V(-4*arc,0,3.2*arc));
   camera.lookAt(focus.copy(goal).lerp(V(0,1.45,7),a));
  }else camera.lookAt(goal);
  sky.position.copy(camera.position);
  for(const [o,r,h] of occluders){
   const x=o.position.x-goal.x,z=o.position.z-goal.z;
   const ahead=sin(yaw)*x+cos(yaw)*z,across=Math.abs(cos(yaw)*x-sin(yaw)*z);
   o.visible=(sit&&(o===kit.g||o===kit.disk))||!(ahead>.19&&ahead<side+r&&across<r+.37&&ahead*Math.tan(pitch)<h-.27)
  }
  renderer.render(scene,camera)
 }
 return {takePhoto,wardrobe,scene,camera,renderer,view,draw,light,blocks,landmarks,kit,player,host}
}
