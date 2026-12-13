import {group,puff,lathe,box,tube,hoop,beam,cut,grid,star,curve,bake,shadow,double,glass,tint,pi,tau,sin,cos,abs} from './geo.js';
const cream=0xffedc1,wood=0x915039,oak=0xb96938,dark=0x563744,brass=0xf2a634,teal=0x297f80,red=0xda4c37,blue=0x436a95;
function arch(g,c,x,y,z,w,h,d=.12){
 const p=[[-w/2,0],[w/2,0]];
 for(let i=0;i<=14;i++)p.push([w/2*cos(i*pi/14),h-w/2+w/2*sin(i*pi/14)]);
 return cut(g,c,x,y,z,p,d,.027)
}
function door(g,x,z,c){
 arch(g,wood,x,.18,z,1.62,2.44,.27);arch(g,cream,x,.19,z+.11,1.41,2.31);
 arch(g,c,x,.19,z+.21,1.16,2.18);
 for(let j=-2;j<=2;j++)box(g,tint(c,.63),x+j*.196,.82,z+.278,.019,1.17,.017);
 puff(g,brass,x+.39,1.05,z+.32,.08);
 hoop(g,cream,x,1.87,z+.3,.306,.046,false);
 puff(g,glass,x,1.87,z+.284,.29,.29,.023,18);
 for(let i=0;i<2;i++)box(g,wood,x,1.87,z+.32,.04,.56,.025).rotation.z=i*pi/2;
 for(let i=0;i<2;i++)box(g,i?0xffe2ac:0xce9a70,x,.08+i*.14,z+.53-i*.18,2-i*.25,.16,.89-i*.2,.055)
}
function planter(g,x,y,z,w=1.25){
 box(g,oak,x,y,z,w,.28,.34,.055);box(g,wood,x,y+.09,z,w+.09,.07,.4);
 for(let i=-2;i<=2;i++){
  let a=x+w*i*.187;puff(g,i%2?0x4c963f:0x7dac3d,a,y+.23,z,.21,.15,.17,7);
  for(let j=0;j<5;j++)puff(g,[0xff907a,0xffce39,0xfff8de][(i+3)%3],a+.074*sin(j*tau/5),y+.32+.074*cos(j*tau/5),z+.115,.068,.068,.05,6);
  puff(g,0xff9628,a,y+.32,z+.166,.038)
 }
}
function windowAt(g,x,y,z,c,flowers=true){
 for(const k of [-1,1]){
  box(g,c,x+.72*k,y,z,.34,1.27,.13,.05);
  for(let i=-2;i<=2;i++)box(g,tint(c,1.24),x+.72*k,y+i*.21,z+.075,.285,.105,.05).rotation.x=-.25;
 }
 arch(g,wood,x,y-.69,z,1.12,1.52);arch(g,cream,x,y-.58,z+.06,.97,1.34);
 arch(g,glass,x,y-.52,z+.13,.79,1.19);box(g,cream,x,y,z+.225,.065,1.16,.07);
 box(g,cream,x,y+.07,z+.228,.86,.068,.07);box(g,cream,x,y-.64,z+.08,1.32,.13,.4,.04);
 if(flowers)planter(g,x,y-.68,z+.3)
}
function roundWindow(g,x,y,z,r,c){
 puff(g,glass,x,y,z,r,r,.09,20);hoop(g,c,x,y,z+.02,r,.098,false);
 for(let i=0;i<2;i++)box(g,cream,x,y,z+.12,.075,r*1.93,.075).rotation.z=i*pi/2
}
// The sag of each ridge and the scalloped overhang are shared by the tile courses and the trim.
function gable(g,w,d,y,h,c,wall){
 const a=w/2+.42,b=d/2+.43;
 const height=(u,z)=>y+h*(1-u)-.19*h*sin(u*pi)+.13*z*z;
 const profile=[[-w/2,-.21],[w/2,-.21]];
 for(let i=10;i>=-10;i--){let x=i*w/20;profile.push([x,height(abs(x/a),0)-y+.08])}
 cut(g,wall,0,y,0,profile,d,.02);
 for(let s of [-1,1]){
  grid(g,double(tint(c,.64)),14,4,(u,v)=>[s*a*u,height(u,v*2-1),(2*v-1)*b]);
  for(let i=0;i<8;i++){
   const n=Math.ceil(d*2.05);
   grid(g,double(tint(c,[1.05,.92,1,.85][i%4])),n*5,3,(u,v)=>{
    const z=u*2-1, scallop=sin((u*n+.5*(i%2))*pi)**2, r=(i+v*1.035+v*v*.12*scallop)/8;
    return [s*(a*r+.022),height(r,z)+.047+.067*v+.031*scallop,z*b]
   })
  }
  for(let k of [-1,1]){
   let points=Array.from({length:12},(_,i)=>[s*a*i/11,height(i/11,k),k*(b+.037)]);
   curve(g,wood,points,.158,14);curve(g,cream,points.map(([x,y,z])=>[x,y,z+k*.089]),.103,14)
  }
  beam(g,wood,[s*a,y,-b],[s*a,y,b],.13);
 }
 curve(g,tint(c,.85),[[0,y+h+.16,-b-.1],[0,y+h+.06,0],[0,y+h+.16,b+.1]],.16,16)
}
function awning(g,x,y,z,w,c){
 const count=9;
 for(let j=0;j<count;j++){
  const v=j%2?cream:c,s=w/count,dx=x-w/2+j*s;
  grid(g,double(v),3,6,(u,k)=>[dx+u*s,y-.46*k+.13*sin(k*pi),z+.88*k]);
  const p=[[0,0],[s,0]];for(let i=0;i<=6;i++)p.push([s*(.5+.5*cos(i*pi/6)),-.106-.125*sin(i*pi/6)]);
  cut(g,v,dx,y-.46,z+.875,p,.055,.009)
 }
}
function chimney(g,x,y,z){
 box(g,0xb46041,x,y,z,.61,1.8,.65,.064);
 for(let i=-2;i<3;i++)box(g,0xe7ac76,x+.13*(i%2),y+.31*i,z+.33,.29,.11,.05);
 box(g,cream,x,y+.86,z,.81,.23,.84,.06);box(g,wood,x,y+.98,z,.66,.08,.65)
}
function cottage(g){
 const c=0xe05b36;
 box(g,0xffda90,0,1.55,0,5.46,3,4.08,.17);
 for(const s of [-1,1]){
  for(const k of [-1,1])box(g,wood,2.65*s,1.6,1.97*k,.21,3.12,.25,.06);
  const side=group(g,2.73*s,0,0,s*pi/2);windowAt(side,0,1.65,0,teal);
  windowAt(g,1.69*s,1.55,2.07,teal);box(g,wood,1.77*s,2.57,2.09,.17,1.31,.15).rotation.z=-s*.83;
 }
 for(let j=0;j<2;j++)box(g,j?wood:0xb68160,0,j?2.89:.24,0,5.61,j?.18:.44,4.18,.06);
 gable(g,5.55,4.22,2.91,2.77,c,0xffdf9e);
 for(const s of [-1,1])box(g,wood,1.12*s,3.32,2.17,.15,.89,.11);
 roundWindow(g,0,4,2.18,.52,wood);
 door(g,0,2.12,teal);awning(g,0,2.94,2.16,1.87,red);
 chimney(g,1.84,4.26,-.9);star(g,brass,0,5.14,2.25,.235);
 for(let j=0;j<7;j++)box(g,0xdf9665,j%2?-2.25:2.27,.65+(j%4)*.18,2.05,.27,.109,.065);
}
function academy(g){
 box(g,0xf1b478,0,1.78,0,6.72,3.46,4.25,.12);
 const roof=group(g,0,0,0,pi/2);gable(roof,4.28,6.9,3.24,1.96,teal,cream);
 for(const s of [-1,1]){
  windowAt(g,2.18*s,1.75,2.17,teal);
  const side=group(g,s*3.37,0,0,s*pi/2);windowAt(side,0,1.62,0,wood);
 }
 const tower=group(g,0,0,1.43);
 box(tower,cream,0,2.97,0,2.57,5.94,2.55,.1);
 for(const s of [-1,1])box(tower,oak,s*1.18,3,1.27,.15,5.8,.17);
 for(const y of [.19,3.06,5.97])box(tower,wood,0,y,0,2.86,.21,2.85,.06);
 door(tower,0,1.35,0x884231);
 for(let i=0;i<4;i++){
  const f=group(tower,0,4.56,0,i*pi/2);
  tube(f,cream,0,0,1.32,.91,.18,.91,36).rotation.x=pi/2;hoop(f,wood,0,0,1.42,.914,.11,false);
  hoop(f,brass,0,0,1.48,.862,.038,false);
  for(let j=0;j<12;j++)box(f,dark,.69*sin(j*pi/6),.69*cos(j*pi/6),1.44,.052,j%3?.119:.19,.056).rotation.z=-j*pi/6;
  beam(f,dark,[0,0,1.5],[-.37,.24,1.5],.057);beam(f,dark,[0,0,1.5],[.38,.48,1.5],.045);puff(f,brass,0,0,1.55,.079)
 }
 for(let i=0;i<5;i++){let a=2.15-i*.34;tube(tower,i%2?0x2e7a79:teal,0,6.24+i*.35,0,a,.45,a-.43,4).rotation.y=pi/4}
 tube(tower,brass,0,8.03,0,.047,1.15);cut(tower,0xef6551,.04,8.52,0,[[0,0],[.92,-.21],[0,-.43]],.043,.01)
}
function observatory(g){
 tube(g,0xffcb7b,0,1.6,0,2.65,3.13,2.48,40);
 for(const [y,r,c] of [[.25,2.61,wood],[.46,2.61,cream],[3.11,2.62,wood],[3.37,2.67,brass]])hoop(g,c,0,y,0,r,.13,true,48);
 for(let j=0;j<8;j++){
  const f=group(g,0,0,0,j*pi/4);box(f,wood,1,1.76,2.38,.135,2.7,.156).rotation.y=.4;
  if(j)windowAt(f,0,1.68,2.53,teal,j===1||j===7);else{door(f,0,2.6,blue);awning(f,0,3.16,2.51,2.06,teal)}
 }
 lathe(g,0x277f96,0,3.37,0,Array.from({length:17},(_,i)=>[2.62*cos(i*pi/32),2.35*sin(i*pi/32)]),48);
 for(let i=0;i<12;i++){
  const f=group(g,0,3.37,0,i*pi/6);
  curve(f,0x70cac3,Array.from({length:9},(_,j)=>[0,2.37*sin(j*pi/16),2.635*cos(j*pi/16)]),.048);
  if(i%2===0)star(f,brass,.52,.53,2.55,.18,.055)
 }
 hoop(g,cream,0,3.59,0,2.63,.056,true,48);
 tube(g,wood,0,5.69,0,.56,.32,.42);const lens=group(g,0,5.78,0,-.66);lens.rotation.x=-.52;
 for(const [z,r,len,c] of [[.53,.3,2.48,blue],[.92,.38,1.01,0x235577],[1.5,.46,.34,brass],[1.68,.35,.05,0x6fdee7],[-.72,.34,.19,brass],[.38,.4,.15,brass]])tube(lens,c,0,0,z,r,len,r,24).rotation.x=pi/2;
 puff(lens,cream,.12,.13,1.721,.094,.052,.018);
}
function lighthouse(g){
 for(let j=0;j<5;j++){const r=2.05-.161*j;tube(g,j%2?red:cream,0,.65+1.25*j,0,r,1.26,r-.161,32)}
 for(let j=0;j<4;j++){let f=group(g,0,0,0,j*pi/2);roundWindow(f,0,3.27,1.63,.37,wood);roundWindow(f,0,5.16,1.4,.275,teal)}
 door(g,0,2.01,red);awning(g,0,2.93,1.9,2,red);
 tube(g,dark,0,6.26,0,1.56,.28,1.93,32);hoop(g,brass,0,7,0,1.77,.064);
 for(let i=0;i<16;i++)tube(g,dark,1.77*sin(i*pi/8),6.68,1.77*cos(i*pi/8),.04,.72);
 tube(g,glass,0,7.25,0,1.03,1.77,1.03,16);
 for(let i=0;i<8;i++)tube(g,dark,1.02*sin(i*pi/4),7.18,1.02*cos(i*pi/4),.069,1.75);
 lathe(g,red,0,8,0,[[0,0],[1.55,0],[1.57,.16],[.9,.59],[.34,.86],[0,1.39]]);puff(g,brass,0,9.32,0,.175)
}
function mill(g){
 tube(g,0xffde9c,0,2.39,0,2.41,4.77,1.71,24);door(g,0,2.38,0x477365);
 for(let i=1;i<6;i++){const f=group(g,0,0,0,i*pi/3);windowAt(f,0,1.81,2.16,red)}
 for(let i=0;i<6;i++)tube(g,i%2?0xec893a:0xe67532,0,4.82+i*.31,0,2.25-i*.309,.42,1.78-i*.309,22);
 hoop(g,wood,0,4.65,0,2.21,.17);puff(g,brass,0,6.69,0,.29);
 const vanes=group(g,0,4.59,2.7);
 for(let i=0;i<4;i++){
  const f=group(vanes);f.rotation.z=i*pi/2;
  box(f,wood,0,1.7,0,.122,3.5,.18);
  cut(f,cream,.08,1,0,[[0,0],[.66,.16],[.84,2.46],[0,2.46]],.07);
  for(let k=0;k<=5;k++)box(f,oak,.46,1.17+k*.451,.06,.88,.066,.08);
 }
 tube(vanes,wood,0,0,-.53,.31,1.55,.31).rotation.x=pi/2;puff(vanes,brass,0,0,.23,.26);
 return bake(vanes)
}
export function building(parent,p,loops){
 const root=group(parent,p.x,0,p.z,p.rot),g=group(root);shadow(root,0,0,p.r*1.59,p.r*1.34);
 const rotor=({about:cottage,experience:academy,skills:observatory,projects:mill,contact:lighthouse})[p.id](g);
 if(rotor){root.add(rotor);loops.push(t=>rotor.rotation.z=.62+t*.38)}
 bake(g);return root
}
