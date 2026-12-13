import * as T from 'three';
import {group,puff,lathe,box,tube,hoop,beam,cut,grid,star,curve,bake,shadow,double,glass,tint,pi,tau,sin,cos,abs,mesh,texture,rnd,pick,V} from './geo.js';
import {roads,lamps,coast,places,activities,trees,pond,mapSpan,dockZ,campSite} from './layout.js';
const leafGreen=0x498d44,bark=0x995834;
const pathWidth=2.13;
export const roadLines=roads.map(route=>new T.CatmullRomCurve3(route.map(([x,z])=>V(x,0,z))).getPoints(Math.max(48,route.length*12)));
// Exact distance to the same round-ended line segments painted on the ground.
const segments=roadLines.flatMap(line=>line.slice(1).map((p,i)=>{
 const {x,z}=line[i],dx=p.x-x,dz=p.z-z;
 return {x,z,dx,dz,len2:dx*dx+dz*dz||1}
}));
export function clearGround(x,z,r){
 if(x*x+z*z<(5.2+r)**2||Math.hypot(x,z)>coast(Math.atan2(z,x))-.16-r)return false;
 if(((x-pond[0])/(pond[2]+r+.38))**2+((z-pond[1])/(pond[3]+r+.38))**2<1)return false;
 const limit=(pathWidth/2+r+.06)**2;
 return !segments.some(s=>{
  const a=x-s.x,b=z-s.z,u=Math.max(0,Math.min(1,(a*s.dx+b*s.dz)/s.len2));
  return (a-u*s.dx)**2+(b-u*s.dz)**2<limit
 })
}
export function drawAtlas(ctx,size,small=false){
 const c=ctx,sc=size/mapSpan;c.save();c.translate(size/2,size/2);c.scale(sc,sc);
 const disc=(x,z,r,color)=>{c.beginPath();c.arc(x,z,r,0,tau);c.fillStyle=color;c.fill()};
 function edge(extra,color){c.beginPath();for(let i=0;i<=300;i++){let a=i*tau/300,r=coast(a)+extra;c.lineTo(cos(a)*r,sin(a)*r)}c.closePath();c.fillStyle=color;c.fill()}
 c.fillStyle=small?'#72d4d6':'#f5d38e';c.fillRect(-mapSpan/2,-mapSpan/2,mapSpan,mapSpan);
 if(small){edge(2,'#aff3e3');edge(1.35,'#ffe6a2')}
 edge(.08,'#c6d775');edge(-.14,'#79ce61');
 if(!small){
  for(let i=0;i<600;i++)disc(rnd()*62-31,rnd()*62-31,rnd()*2.6,pick(['#d8f87016','#299d4a12','#fff56c18']));
  for(let i=0;i<26000;i++){
   const x=rnd()*64-32,z=rnd()*64-32;
   const r=Math.hypot(x,z),s=.042+rnd()*.112;
   if(r>coast(Math.atan2(z,x))-.26){disc(x,z,s*.54,pick(['#ffe3af','#eebe7a']));continue}
   c.save();c.translate(x,z);c.rotate(rnd()>.5?pi:.08);c.beginPath();c.moveTo(0,-s);c.lineTo(s,s*.65);c.lineTo(-s,s*.65);
   c.fillStyle=pick(['#86c95c','#9ddc65','#76c75b','#afdf70','#8ad068']);c.fill();c.restore()
  }
 }
 c.lineJoin=c.lineCap='round';
 for(const [w,color] of [[pathWidth,'#8dbf58'],[2.01,'#efc071'],[1.88,'#ffda91']]){
  c.strokeStyle=color;c.lineWidth=w;for(const pts of roadLines){c.beginPath();for(let p of pts)c.lineTo(p.x,p.z);c.stroke()}
 }
 if(!small){
  for(const path of roadLines)for(let j=0;j<350;j++){
   let p=pick(path),s=.016+rnd()*.06;
   disc(p.x+rnd()*1.6-.8,p.z+rnd()*1.58-.79,s,pick(['#f2c37c','#ffeaab','#edb975']))
  }
 }
 disc(0,0,5.12,'#c69e63');disc(0,0,5.05,'#ffd998');
 if(!small){
  for(let j=0;j<8;j++){
   const r=1.92+j*.42,n=16+4*j;
   for(let i=0;i<n;i++){
    const a=(i+(j%2)/2)*tau/n;c.beginPath();c.arc(0,0,r,a+.005,a+tau/n-.005);
    c.lineWidth=.391;c.strokeStyle=pick(j===7||j===1?['#d88953','#e39960','#ecab73']:['#f3c18c','#fcd19c','#f5ba80','#ffdbab','#fec895']);c.stroke()
   }
  }
  for(let i=0;i<16;i++){const a=i*tau/16;c.save();c.rotate(a);c.translate(0,4.41);
   c.beginPath();for(let j=0;j<8;j++){const r=j%2?.07:.19;c.lineTo(r*cos(j*pi/4),r*sin(j*pi/4))}c.fillStyle='#fff2c6';c.fill();c.restore()}
 }
 c.beginPath();c.ellipse(...pond,0,0,tau);c.fillStyle='#69cfd1';c.fill();c.restore()
}
export function terrain(scene,loops){
 const tex=texture(2048,2048,(c,w)=>drawAtlas(c,w));
 const floor=grid(scene,new T.MeshStandardMaterial({map:tex,roughness:1}),240,14,(u,v)=>{
  const a=u*tau,r=(coast(a)+.68)*v;return [cos(a)*r,0,sin(a)*r]
 });
 const {uv,position}=floor.geometry.attributes;
 for(let i=0;i<uv.count;i++)uv.setXY(i,position.getX(i)/mapSpan+.5,.5-position.getZ(i)/mapSpan);
 floor.castShadow=false;
 for(const [start,end,y1,y2,c] of [[.67,1,-.002,-.22,0xfada91],[1,1.9,-.22,-.75,0xf6c47e],[1.91,2.17,-.545,-.55,0xfffeed],[2.17,3.15,-.55,-.58,0x76e5d4]]){
  const m=grid(scene,c,264,1,(u,v)=>{const a=u*tau,r=coast(a)+start+(end-start)*v;return [cos(a)*r,y1+v*(y2-y1),sin(a)*r]});m.castShadow=false;
  if(start===1.91)loops.push(t=>m.scale.set(1+.012*sin(t*1.72),1,1+.012*sin(t*1.72)))
 }
 const sea=texture(512,512,c=>{
  c.fillStyle='#3ac6d5';c.fillRect(0,0,512,512);
  for(let i=0;i<550;i++){
   c.fillStyle=pick(['#a6fff449','#168db72b','#90ffef70']);c.beginPath();c.ellipse(512*rnd(),512*rnd(),3+rnd()*15,1+rnd()*2,0,0,tau);c.fill()
  }
 });sea.wrapS=sea.wrapT=T.RepeatWrapping;sea.repeat.set(24,24);
 const ocean=mesh(scene,new T.PlaneGeometry(360,360),new T.MeshStandardMaterial({map:sea,roughness:.55}),0,-.62,0);ocean.rotation.x=-pi/2;ocean.castShadow=false;
 loops.push(t=>{sea.offset.x=.02*t;sea.offset.y=sin(t)*.015});
 const far=group(scene);
 for(let i=0;i<15;i++){
  const a=i*2.4,d=52+rnd()*26,x=d*cos(a),z=d*sin(a);
  puff(far,0xf2d096,x,-.74,z,9,.99,5);
  for(let j=0;j<4;j++)puff(far,pick([0x59b883,0x5cc09a,0x7dbc87]),x+j*2-3,-.57,z,2+rnd()*3,2+rnd()*4,3,12)
 }
 for(let i=0;i<30;i++){
  const a=tau*i/30,d=52+40*rnd(),x=d*cos(a),z=d*sin(a),y=6+16*rnd();
  for(let j=-2;j<=2;j++)puff(far,0xfffbee,x+j*1.95,y,z,2+rnd()*2,(3-abs(j))*.7+rnd(),2,12)
 }
 bake(far);far.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=false});
 const dock=group(scene,0,0,dockZ);
 for(let j=-6;j<=7;j++)box(dock,j%2?0xbf7843:0xe1a55b,0,.012,.43*j,2.92,.12,.397,.034);
 for(let i of [-1,1])for(let j=-1;j<3;j++){
  const z=j*1.78-.69;tube(dock,bark,i*1.38,.02,z,.16,1.69);
  tube(dock,0xf4ca88,1.38*i,.89,z,.17,.09);
  if(j<2)curve(dock,0xffedb8,[[1.38*i,.71,z],[1.38*i,.42,z+.89],[1.38*i,.71,z+1.78]],.045)
 } 
 // Harbor pennants and striped life ring, outside the walkable strip.
 for(const i of [-1,1]){
  const pole=group(dock,i*1.38,0,-2.47);
  tube(pole,bark,0,2,0,.067,2.7);puff(pole,0xffcf47,0,3.4,0,.115);
  cut(pole,i>0?0x178f93:0xeb6241,0,3.21,0,[[0,0],[1.18*i,-.12],[.94*i,-.42],[1.18*i,-.74],[0,-.67]],.05);
  star(pole,0xffef9f,.45*i,-.36+3.21,.06,.214,.038)
 }
 const ring=group(dock,-1.4,1.26,-.69,.47);
 hoop(ring,0xee5030,0,0,0,.382,.136,false);
 for(let i=0;i<4;i++){
  const a=i*pi/2;
  tube(ring,0xfff3d3,.382*cos(a),.382*sin(a),0,.14,.197).rotation.z=a
 }
 bake(dock)
}
function leaf(g,c,x,y,z,w,l,rot,tilt){
 const f=group(g,x,y,z,rot);f.rotation.order="YXZ";f.rotation.x=tilt;
 return grid(f,double(c),4,4,(u,v)=>[(u-.5)*2*w*(.02+sin(pi*v)**.77),l*(.133*sin(pi*v)-.081*(u*2-1)**2-.024*v*v),l*v])
}
function tree(g,type){
 lathe(g,0xb67442,0,0,0,[[.66,0],[.45,.24],[.335,.84],[.27,1.72],[.14,2.77]],10);
 for(let j=0;j<6;j++){
  const f=group(g,0,0,0,j*1.047);
  beam(f,0xb67442,[0,.57,0],[.08,.04,.78],.335,.08);
  beam(f,bark,[0,1.24,0],[.28,2.23,.85],.216,.113)
 }
 const pink=type===1,fir=type===2;
 const colors=pink?[0xe3718b,0xf48396,0xffa6ad,0xffbfb1]:fir?[0x226b56,0x348657,0x439a5c,0x73ad58]:[0x206d40,0x25884b,0x449e49,0x69b941];
 for(let j=0;j<4;j++){
  const radius=(fir?1.39:1.79)*[.98,1,.81,.49][j]*(fir?1-.095*j:1),y=(fir?1.31:1.94)+j*(fir?.82:.59),n=21-j*3;
  const crown=lathe(g,tint(colors[j],.84),0,y,0,[[.03,.04],[.72,-.04],[.91,.12],[.92,.31],[.74,.69],[.49,.89],[0,1.11]],24);
  crown.scale.set(radius,fir?1.46:1,radius);
  for(let k=0;k<n;k++){
   const a=tau*(k+.55*(j%2))/n+.04*rnd(),r=radius*.781;
   leaf(g,tint(colors[j],.74+.52*rnd()),r*sin(a),y+.72+rnd()*.15,r*cos(a),radius*4.26/n,Math.hypot(radius*.65,1.02),a,1.086+j*.039+(fir?.18:0))
  }
 }
 if(!type)for(let j=0;j<7;j++){
  const a=j*2.4,r=j%2?1.842:1.688,f=group(g,r*sin(a),j%2?2.37:3.05,r*cos(a),a);
  for(let k of [-1,1])puff(f,0xe73623,.084*k,0,0,.205,.264,.239,12).rotation.z=-.23*k;
  beam(f,bark,[0,.18,0],[.066,.414,0],.031);
  leaf(f,0x287f39,.02,.33,0,.115,.37,-1.22,-.23);puff(f,0xffaf83,-.14,.108,.207,.044,.074,.017);
  beam(f,0x784627,[.066,.414,0],[0,.54,-.47],.025,.047);
  leaf(f,0x81ba3d,.06,.38,-.03,.083,.34,1.34,.24);
 }
 if(pink)for(let j=0;j<36;j++){
  const a=j*2.4,r=1.79-.088*(j%3),f=group(g,sin(a)*r,2.13+rnd()*1.15,cos(a)*r,a);
  for(let k=0;k<5;k++)puff(f,0xffcec4,.094*cos(k*tau/5),.094*sin(k*tau/5),0,.079,.083,.046,5);puff(f,0xffac45,0,0,.036,.056,.064,.048,6)
 }
}
export function flower(g,x,z,c,s=1){
 const f=group(g,x,0,z,rnd()*tau);f.scale.setScalar(s);
 beam(f,leafGreen,[0,.04,0],[.05,.43,0],.025,.023,5);
 for(let k of [-1,1])puff(f,k>0?0x5ea936:0x418e37,.115*k,.154,0,.168,.057,.087,6).rotation.z=k*.63;
 const head=group(f,.05,.42,0);head.rotation.x=.95;
 for(let k=0;k<7;k++){let a=k*tau/7;puff(head,c,.114*sin(a),.114*cos(a),0,.065,.107,.048,6).rotation.z=-a}
 puff(head,0xffae24,0,0,.047,.085,.084,.055,7)
}
export function gardens(scene,blocks,occluders){
 const models=[0,1,2].map(t=>{const f=group();tree(f,t);return bake(f)});
 for(const [i,[x,z,s,t]] of trees.entries()){
  const m=models[t].clone();m.position.set(x,0,z);m.rotation.y=i*1.87;m.scale.setScalar(s);scene.add(m);occluders.push([m,1.9*s,4.8*s]);
  blocks.push({x,z,r:.65*s});shadow(scene,x,z,2.8*s,2.17*s)
 }
 function fence(g,x,z,len,angle){
  const f=group(g,x,0,z,angle);
  for(let a=-len/2;a<=len/2;a+=.35)blocks.push({x:x+a*cos(angle),z:z-a*sin(angle),r:.32});
  for(const y of [.29,.63])box(f,0xa85834,0,y,0,len,.12,.12);
  for(let j=0;j<=len*2;j++){
   const h=.89+.08*sin(j*2.9);const w=j/2-len/2;
   cut(f,j%2?0xffe7ae:0xffefc9,w,.03,.127,[[-.158,0],[.158,0],[.158,h-.14],[0,h],[-.158,h-.14]],.105,.017);
   puff(f,0xb8825b,w,.64,.22,.034,.034,.024,6)
  }
 }
 const garden=group(scene);
 for(const v of [[-10.75,-.68,2.5,.25],[10.82,-2.19,1.5,0],[-6.88,10.16,3,.25],[7.3,8.6,3,-.16],[-7.05,-6.83,2,.12],[6.72,-7.8,2,-.24],[-3.65,24.46,3,-.23],[3.6,24.66,2.5,.2]])fence(garden,...v);
 for(const [x,z] of lamps)blocks.push({x,z,r:.34});
 const keepClear=[...blocks,...activities,campSite];
 const room=(x,z,r)=>clearGround(x,z,r)&&!keepClear.some(p=>(x-p.x)**2+(z-p.z)**2<(p.r+r)**2);
 // Small flower beds in the grass along the fences and beyond the plaza.
 for(const [cx,cz,n] of [[-10.4,.08,12],[11.3,-1.54,12],[-7.35,5.83,9],[5.75,3.48,11],[6.73,9.42,13],[-5.62,10.9,13],[6.24,-7,11],[-6.53,-7.47,12],[-8.84,12.4,9],[-3.6,25.25,13],[3.8,25.52,12],[14.16,9.35,12],[-14.4,-4.5,10],[17.26,-2.77,10],[-17.15,6.86,12],[13.43,17,8],[4.18,16.34,9],[-3.78,16.62,8],[-3.2,-12.52,10],[2.28,-12.58,10]]){
  const shade=pick([0xff6641,0xff6761,0xffb229,0xed83a2,0xaa87fa]);
  for(let j=0;j<Math.round(n*.7);j++){
   const x=cx+sin(j*2.4)*sqrtN(j)*.37,z=cz+cos(j*2.4)*sqrtN(j)*.242,s=.62+rnd()*.46;
   if(room(x,z,.3*s))flower(garden,x,z,pick([0xfffbde,0xffcf28,shade,shade]),s)
  }
 }
 for(const [x,z] of [[-12.12,-1.33],[12.5,-3.54],[-8,3.34],[4.26,18.3],[7,-8.64],[-6.35,-9.11],[15.7,9],[-9.4,12.41],[-3.65,23.65],[3.45,23.74],[-13.25,5.63]]){
  let planted=false;
  for(let i=-2;i<=2;i++){
   const a=x+i*.48,b=z+rnd()*.42,h=.31+rnd()*.32;
   if(!room(a,b,.59))continue;
   planted=true;
   puff(garden,i%2?0x52a539:0x79ba3c,a,h*.65,b,.54,h,.53,9);
   for(let j=0;j<7;j++)leaf(garden,pick([0x86c739,0x6ab837,0x448d35]),a,h*1.51,b,.174,.54,j*.911,.3+rnd()*.44)
  }if(planted)shadow(scene,x,z,1.5,.8)
 }
 for(let i=0;i<730;i++){
  const x=rnd()*56-28,z=rnd()*56-28;
  if(!room(x,z,.18))continue;
  for(let k=-1;k<2;k++)beam(garden,k?0x71b84b:0xbadd52,[x,.005,z],[x+k*.116,.104+rnd()*.17,z+.035],.044,.004,4)
 }
 // Orchard reading camp, tucked behind the observatory.
 const camp=group(garden,campSite.x,0,campSite.z,-.79);
 for(const s of [-1,1]){
  grid(camp,double(s>0?0xffb52e:0xffce49),9,8,(u,v)=>[s*(1.62*v-.17*sin(v*pi)),2.36*(1-v)+.092*cos(2*pi*u),u*3.3-1.65]);
  beam(camp,0xffebbc,[0,2.44,1.68],[s*1.61,.08,1.68],.056);
  beam(camp,bark,[0,2.36,1.55],[s*2.08,.04,2.02],.023);
  cut(camp,0xffbf39,0,.01,1.61,[[0,2.43],[s*1.6,0],[s*.76,0]],.025)
 }
 cut(camp,0xffc654,0,0,-1.59,[[0,2.38],[1.5,0],[-1.5,0]],.026);
 box(camp,0xc67342,0,.036,.32,2.14,.068,3.84);
 for(let i=-3;i<=3;i++)box(camp,0xffecb2,i*.28,.074,.35,.037,.012,3.78);
 tube(camp,bark,-1.8,.31,2.87,.451,.62,.413,11);tube(camp,0xf5cb8f,-1.8,.629,2.87,.359,.027,.36,11);
 for(let j=0;j<3;j++){const book=group(camp,-1.8,.707+j*.116,2.87,j*.35);box(book,[0x43938a,0xfcbb52,0xd9604d][j],0,0,0,.54,.113,.423);box(book,0xffefcc,0,.003,.014,.516,.076,.428)}
 for(let j=0;j<36;j++){
  const a=tau*j/36,x=pond[0]+pond[2]*cos(a),z=pond[1]+pond[3]*sin(a);
  puff(garden,pick([0x9a9990,0xaaa49b,0xbbafa0]),x,.13,z,.33,.31*rnd()+.09,.38,7)
 }
 for(let j=0;j<9;j++){let x=pond[0]+sin(j*44)*2.21,z=pond[1]+cos(j*2.53)*3.07;tube(garden,0x55a854,x,.046,z,.36,.06);if(j%3===0)puff(garden,0xffb2ca,x,.123,z,.16,.14,.15)}
 bake(garden);
 function sqrtN(i){return Math.sqrt(i)}
}
