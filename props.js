import * as T from 'three';
import {group,puff,lathe,box,tube,hoop,beam,cut,grid,star,curve,bake,shadow,double,glass,tint,pi,tau,sin,cos,abs,mesh,texture,rnd,pick,V} from './geo.js';
import {byId} from './layout.js';
const gold=0xf3aa38,chalk=0xffedc7,oak=0xad5a2d,navy=0x275268,red=0xe44835,mint=0x278b85;
export function fountain(scene,loops){
 const basin=group(scene);shadow(scene,0,0,2.85,2.62);
 const stone=0xffdaa3;
 lathe(basin,stone,0,0,0,[[0,0],[2.25,0],[2.29,.12],[2.09,.24],[2.04,.48],[1.85,.49],[1.79,.13],[0,.13]],56);
 for(const [r,y,s,c] of [[2.132,.25,.079,0xd49c64],[2.074,.38,.089,mint],[2.02,.51,.079,gold],[1.85,.48,.077,chalk]])hoop(basin,c,0,y,0,r,s,true,56);
 for(let j=0;j<26;j++){
  let a=j*tau/26;const rim=group(basin,sin(a)*2.01,.576,cos(a)*2.01,a);
  box(rim,j%2?0xffe7bb:0xffedc8,0,0,0,.492,.206,.409,.055);
  if(j%2===0)star(rim,gold,0,-.245,.172,.113,.06)
 }
 tube(basin,0x28bcd1,0,.4,0,1.914,.145,1.914,64);
 lathe(basin,chalk,0,.4,0,[[0,0],[.68,.01],[.68,.17],[.55,.2],[.39,.38],[.36,.66],[.49,.8],[.87,.95],[.99,1.09],[1,1.21],[.86,1.24],[0,1.1]],40);
 hoop(basin,mint,0,1.49,0,.979,.077,true,42);hoop(basin,gold,0,1.6,0,.984,.061,true,42);
 tube(basin,0x46d5e9,0,1.634,0,.965,.059,.965,42);
 lathe(basin,mint,0,1.6,0,[[0,0],[.36,.06],[.27,.19],[.18,.34],[.19,.5],[.24,.61],[0,.68]]);
 hoop(basin,gold,0,2.133,0,.205,.057);bake(basin);
 const charm=group(scene,0,2.72,0);star(charm,0xffaf19,0,0,0,.552,.182);star(charm,0xffdc41,0,0,.113,.445,.043);
 for(const s of [-1,1])puff(charm,0x744225,s*.115,.02,.19,.035,.073,.03);
 curve(charm,0x974822,[[-.056,-.067,.2],[0,-.097,.2],[.056,-.067,.2]],.013,6);bake(charm);
 const jets=group(scene),drops=[],ripple=[];const water=0x7be8ff;
 for(let j=0;j<10;j++){
  const a=j*tau/10+.224,f=group(jets,0,0,0,a),high=j%2===0;
  const fn=u=>[0,(high?2.13:1.645)*(1-u)+.477*u+(high?.911:.45)*4*u*(1-u),(high?.17:.958)+(high?1.46:.687)*u];
  const path=Array.from({length:11},(_,i)=>fn(i/10));
  curve(f,water,path,high?.043:.062,18);
  curve(f,0xddffff,path.map(([x,y,z])=>[x+.023,y+.019,z+.021]),.017,18);
  const rip=hoop(scene,0xe6fffc,1.64*sin(a),.492,1.64*cos(a),.16,.012,true,16);ripple.push(rip);
  for(let k=0;k<8;k++)drops.push({a,u:k/8,fn})
 }
 bake(jets);
 const spray=new T.InstancedMesh(new T.SphereGeometry(1,6,5),new T.MeshBasicMaterial({color:0xeaffff}),drops.length);scene.add(spray);
 const dummy=new T.Object3D();
 loops.push(t=>{
  charm.rotation.y=.54*sin(t*1.45);charm.rotation.z=.103*sin(t*2.18);charm.position.y=2.76+.084*sin(2.6*t);
  ripple.forEach((m,i)=>m.scale.setScalar(.33+((t*1.47+i*.26)%1)*1.23));
  drops.forEach(({a,u,fn},i)=>{const k=(t*1.13+u+a)%1,[,y,r]=fn(k),s=.017+.025*sin(k*pi),d=r+.075*sin(k*12+i);dummy.position.set(sin(a)*d,y+.071*cos(i*45+k*6),cos(a)*d);dummy.scale.set(s,s*1.42,s);dummy.updateMatrix();spray.setMatrixAt(i,dummy.matrix)});spray.instanceMatrix.needsUpdate=true
 })
}
function carousel(scene,loops){
 const {x,z}=byId.carousel,g=group(scene,x,0,z);
 shadow(g,0,0,3.1,3);tube(g,oak,0,.18,0,2.46,.36,2.4,48);hoop(g,gold,0,.32,0,2.41,.089);
 tube(g,chalk,0,.39,0,2.38,.13,2.38,48);tube(g,red,0,1.92,0,.43,3.2,.37,24);
 for(let i=0;i<16;i++){
  const a=i*tau/16,c=i%2?chalk:0xe95757;
  grid(g,double(c),7,9,(u,v)=>{let r=.031+v*2.69,b=a+u*tau/16;return [sin(b)*r,5.04-1.46*v-.227*sin(pi*v)+.042*sin(pi*u),cos(b)*r]});
  const f=group(g,0,0,0,a+pi/16);
  puff(f,c,0,3.55,2.56,.525,.337,.14);puff(f,glass,0,3.41,2.692,.071);
 }
 hoop(g,gold,0,3.53,0,2.685,.078,true,52);tube(g,gold,0,5.14,0,.076,.58);star(g,gold,0,5.53,0,.31);
 const disk=group(scene,x,.456,z);
 for(let j=0;j<5;j++){
  const r=group(disk,0,0,0,j*tau/5);const horse=group(r,0,.75,1.64),c=[chalk,0xf8b4a3,0x8bd5cd,0xffd268,0xcca7df][j];
  tube(r,gold,0,1.7,1.56,.049,3.4);puff(horse,c,0,0,0,.59,.277,.293);
  puff(horse,red,0,.175,0,.344,.146,.313);puff(horse,c,.42,.27,0,.201,.412,.21).rotation.z=.38;
  puff(horse,c,.604,.502,0,.296,.207,.223);puff(horse,oak,.318,.439,0,.151,.293,.212);
  curve(horse,oak,[[-.415,.09,0],[-.69,.01,0],[-.806,-.27,0]],.078);
  for(let s of [-1,1]){
   tube(horse,c,.5,.71,s*.102,.083,.19,.009);puff(horse,navy,.624,.54,s*.203,.035);
   for(let i of [-1,1])beam(horse,c,[i*.28,-.083,s*.136],[i*.49,-.51,s*.157],.096,.069)
  }
 }
 bake(g);bake(disk);loops.push(t=>disk.rotation.y=t*.49);return {g,disk}
}
export function props(scene,loops){
 fountain(scene,loops);
 const ride=carousel(scene,loops),g=group(scene);
 const b=byId.bench,f=group(g,b.x,0,b.z,b.rot);
 shadow(scene,b.x,b.z,1.75,.78);
 for(let j=0;j<4;j++)box(f,oak,0,.52,-.236+.155*j,2.28,.075,.138,.026);
 for(let j=0;j<3;j++)box(f,0xd8803d,0,.749+j*.194,-.362,2.28,.167,.093,.029).rotation.x=-.117;
 for(let s of [-1,1]){
  beam(f,navy,[s*.88,0,-.242],[s*.88,1.23,-.45],.066);beam(f,navy,[s*.88,0,.23],[s*.88,.73,.23],.064);
  box(f,navy,s*.88,.74,-.035,.102,.101,.71,.037)
 }
 const mail=group(g,byId.mail.x,0,byId.mail.z,-.61);
 tube(mail,oak,0,.63,0,.105,1.26);box(mail,red,0,1.272,0,.84,.675,.638,.177);
 box(mail,chalk,0,1.325,.323,.573,.325,.05,.05);
 box(mail,navy,0,1.39,.354,.38,.068,.03);
 box(mail,red,.465,1.6,0,.08,.56,.09);box(mail,gold,.56,1.82,0,.224,.182,.09);
 const bike=group(scene,byId.bike.x,0,byId.bike.z,1.31),wheels=[];
 for(let s of [-1,1]){
  const w=group(bike,0,.387,.72*s);wheels.push(w);
  for(let [r,c,t] of [[.351,navy,.049],[.31,chalk,.021]])hoop(w,c,0,0,0,r,t,false).rotation.y=pi/2;
  for(let j=0;j<6;j++)box(w,0xd9ccb7,0,0,0,.014,.015,.65).rotation.x=j*pi/6;
  bake(w)
 }
 const frame=group(bike);
 for(const [a,k] of [[[0,.387,-.72],[0,.352,0]],[[0,.387,-.72],[0,.807,-.214]],[[0,.352,0],[0,.924,-.261]],[[0,.352,0],[0,.804,.565]],[[0,.387,.72],[0,1.135,.511]],[[0,.769,-.204],[0,.804,.565]]])beam(frame,red,a,k,.04);
 box(frame,navy,0,1.135,.511,.602,.067,.063);puff(frame,oak,0,.919,-.201,.173,.078,.202);bake(frame);
 for(const [x,z] of [[-3.24,4.07],[3.26,4.1],[-3.06,-4.62],[3.04,-4.63],[-1.87,25.55],[1.87,25.55],[-1.86,15.6],[1.86,15.6],[-9.64,6.78],[10.44,7.94]]){
  const post=group(g,x,0,z);
  lathe(post,navy,0,0,0,[[.23,0],[.22,.13],[.113,.29],[.072,.55],[.07,1.87],[.14,1.97],[.22,2.02]],10);
  tube(post,glass,0,2.31,0,.18,.53,.254,6);tube(post,navy,0,2.674,0,.368,.232,.083,6);
  for(let i=0;i<6;i++)beam(post,navy,[.18*sin(i*pi/3),2.037,.18*cos(i*pi/3)],[.259*sin(i*pi/3),2.57,.259*cos(i*pi/3)],.023);
  puff(post,gold,0,2.842,0,.074);hoop(post,gold,0,1.884,0,.1,.028)
 }
 bake(g);return {bike,wheels,...ride}
}
