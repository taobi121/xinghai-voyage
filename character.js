import * as T from 'three';
import {group,puff,lathe,box,tube,hoop,beam,cut,grid,star,curve,bake,shadow,double,glass,tint,pi,tau,sin,cos,abs,mesh,texture,rnd,pick,V,mat} from './geo.js';
const skin=0xffbd88,hair=0x512a24,eye=0x321f22,cream=0xfff4ce;
export const styles=[
 ['海盐蓝',0x3391a0,0x365779,0x994927,0xe64c34],
 ['向日葵',0xffbd32,0x285864,0x78442d,0x1e947c],
 ['桃子汽水',0xf98173,0x804854,0xffefc6,0xb33b37],
 ['青柠绿',0x64aa4b,0x584036,0x994527,0xffba26]
];
export function traveler(scene,npc=false){
 const body=group(scene),head=group(body,0,1.615,0),legs=[],arms=[],eyes=[],props={};
 const shirt=mat(0x3391a0).clone(),shorts=mat(0x365779).clone(),boot=mat(0x994927).clone(),trim=mat(0xe64c34).clone();
 lathe(body,shirt,0,0,0,[[.025,.53],[.29,.545],[.34,.61],[.306,.89],[.27,1.045],[.176,1.115],[.12,1.14]],24).scale.z=.81;
 tube(body,shorts,0,.54,0,.296,.19,.307).scale.z*=.8;
 for(let s of [-1,1]){
  const l=group(body,.169*s,.56,0),a=group(body,.281*s,.985,0);legs.push(l);arms.push(a);
  tube(l,skin,0,-.24,0,.093,.39,.104);tube(l,shorts,0,-.092,0,.144,.21,.145);
  tube(l,cream,0,-.346,0,.11,.133);tube(l,trim,0,-.31,0,.112,.035);
  puff(l,boot,0,-.44,.061,.147,.131,.206,14);puff(l,0x64352b,0,-.517,.06,.15,.052,.208);
  for(let j=0;j<2;j++)box(l,cream,0,-.334-j*.024,.138+j*.04,.14,.022,.026,.006);
  a.rotation.z=.285*s; puff(a,shirt,0,-.078,0,.133,.173,.14);tube(a,cream,0,-.192,0,.122,.055);
  tube(a,skin,0,-.281,0,.086,.18,.102);puff(a,skin,0,-.389,.023,.106,.123,.11);
  curve(body,0x97462b,[[s*.22,.6,-.26],[s*.28,1.016,-.17],[s*.214,1.062,.158],[s*.18,.7,.202]],.036);
  box(body,0xffc54b,s*.182,.858,.193,.078,.085,.056,.02)
 }
 box(body,0xad582d,0,.829,-.258,.62,.59,.31,.112);box(body,0xe3953d,0,.91,-.427,.541,.31,.134,.058);
 box(body,0x8c4228,0,.801,-.494,.136,.16,.047,.023);star(body,0xffde7a,0,.79,-.538,.063,.025);
 hoop(body,trim,0,1.084,0,.245,.071).scale.y=.87;
 cut(body,trim,0,1.062,.254,[[-.192,0],[.176,0],[.035,-.18]],.034,.016);
 star(body,0xffd554,0,.73,.271,.106,.015);
 // Soft cheeks, a tapered chin and hand-shaped fringe, facing local +Z.
 const face=lathe(head,skin,0,0,0,[[0,-.524],[.233,-.496],[.402,-.425],[.534,-.294],[.607,-.146],[.62,.03],[.592,.213],[.5,.379],[.3,.499],[0,.57]],36);
 face.scale.z=.918;

 for(const s of [-1,1]){
  puff(head,skin,.603*s,-.112,-.03,.131,.15,.089,14);
  puff(head,0xef9169,.646*s,-.111,.051,.055,.074,.028);
  const socket=group(head,s*.227,-.082,.526,s*.365);eyes.push(socket);
  puff(socket,cream,0,0,0,.108,.151,.042,18);puff(socket,eye,0,.003,.017,.087,.137,.042,16);
  puff(socket,0x82492e,0,-.065,.044,.061,.055,.016);
  puff(socket,0xffffff,-.025,.067,.055,.029,.035,.012);puff(socket,0xffebe2,.025,-.072,.062,.013);
  const blush=puff(head,0xf58463,.371*s,-.218,.418,.104,.051,.022,14);blush.rotation.y=s*.71;blush.rotation.x=.36;
  curve(head,hair,[[s*.15,.129,.548],[s*.247,.161,.515],[s*.324,.133,.479]],.017,6);
  puff(head,hair,.54*s,.184,.223,.107,.255,.122,14).rotation.z=s*.25;
 }
 puff(head,0xf68854,0,-.176,.556,.063,.047,.043,14);
 curve(head,0x8f3b2b,[[-.112,-.261,.51],[-.064,-.298,.5],[.006,-.309,.5],[.093,-.277,.504]],.015,9);
 // One continuous cap, with a swept fringe that curls back into the forehead.
 const crown=group(head,0,.09,-.043);
 grid(crown,double(hair),96,22,(u,v)=>{
  const a=(u-.5)*tau,side=cos(a),front=T.MathUtils.smoothstep(side,.33,.82);
  const sweep=npc?.193+.055*sin(3*a+.36):.17+.038*sin(3*a-.3);
  const edge=sweep-.032*(1-cos(12*a+.82*sin(a*3)));
  const hem=T.MathUtils.lerp(-.32+.28*side,edge,front);
  const p=Math.acos(hem/.625)*Math.min(1,v*1.1);
  const fold=Math.max(0,v*11-10);
  const r=sin(p)*(1-.18*fold*fold);
  const bend=a+(npc?.19:-.13)*(1-v)*front;
  return [.676*r*sin(bend),.625*cos(p)+.037*fold*fold-.039*fold,.653*r*cos(bend)]
 });
 const straw=props.straw=group(head,0,.413,-.06);straw.rotation.x=-.09;
 lathe(straw,0xffcb66,0,0,0,[[.001,.005],[.59,-.018],[.848,-.074],[.883,-.025],[.864,.02],[.604,.095],[.556,.354],[.507,.406],[.398,.433],[0,.44]],42);
 for(let i=0;i<5;i++)hoop(straw,0xe8a040,0,.009+i*.016,0,.846-.051*i,.009,true,40);
 tube(straw,npc?0x805031:0x245879,0,.157,0,.61,.136,.593,40);
 const badge=group(straw,.349,.163,.506,.57);star(badge,0xffd541,0,0,0,.122,.043);bake(straw);
 const beret=props.beret=group(head,0,.357,-.043);
 // Keep the band level and tilt only the top of the beret.
 const cloth=lathe(beret,trim,0,0,0,[[.49,.023],[.628,-.004],[.663,.018],[.668,.092],[.741,.154],[.765,.226],[.739,.309],[.634,.388],[.465,.446],[.242,.479],[0,.488]],56).geometry;
 const pos=cloth.attributes.position;
 for(let i=0;i<pos.count;i++){
  const y=pos.getY(i),w=T.MathUtils.smoothstep(y,.10,.47);
  pos.setX(i,pos.getX(i)-.095*w);pos.setY(i,y-.086*pos.getX(i)*w)
 }
 cloth.computeVertexNormals();
 hoop(beret,trim,0,.064,0,.661,.016,true,48);
 puff(beret,trim,-.10,.508,0,.065,.069,.065,18);
 const specs=props.glasses=group(head,0,-.073,.593);
 for(const s of [-1,1])hoop(specs,0x392930,s*.229,0,-.014,.19,.024,false).rotation.y=s*.24;
 box(specs,0x392930,0,.017,.024,.109,.03,.043);bake(specs);
 const bloom=props.flower=group(head,.435,.266,.431,.84);
 for(let i=0;i<6;i++)puff(bloom,cream,.111*sin(i*pi/3),.111*cos(i*pi/3),0,.083);puff(bloom,0xffb121,0,0,.052,.092);
 function dress(colors,id){crown.scale.y=id==='straw'?.9:1;[shirt,shorts,boot,trim].forEach((m,i)=>m.color.set(colors[i]));for(const k in props)props[k].visible=k===id}
 dress(npc?[0x757688,0x52453f,0xab5523,0xf1b72f]:styles[0].slice(1),npc?'glasses':'straw');
 if(npc)body.scale.setScalar(.94);
 function pose(t,phase,stride,sit){
  const blink=t%(npc?3.9:4.5);eyes.forEach(e=>e.scale.y=blink>1.9&&blink<2.044?.08:1);
  head.position.y=1.61+.018*sin(t*2.6);head.rotation.z=.029*sin(t*1.69);head.rotation.x=-.103+.032*cos(phase)*stride;
  for(let i=0;i<2;i++){let swing=sin(phase+pi*i)*.71*stride;legs[i].rotation.x=sit?-1.27:swing;arms[i].rotation.x=sit?-.89:-swing*.88-.076;arms[i].rotation.z=(i?1:-1)*(.273+.043*sin(t*2.8))}
 }
 const shade=shadow(scene,0,0,.64,.41,.039);
 return {body,pose,shade,dress}
}
