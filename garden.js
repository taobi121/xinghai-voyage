import {group,box,puff,tube,star,bake,cut,shadow,pi} from './geo.js';
import {flower,clearGround} from './world.js';
import {places,activities} from './layout.js';
export const decor={daisy:['雏菊','#fff5dd'],poppy:['虞美人','#ff6845'],sign:['星星路标','#fbc24c'],mushroom:['蘑菇','#9e6049']};
export function decorate(scene,state,nav){
 const models={};let items=[];
 for(const key of Object.keys(decor)){
  const g=group();shadow(g,0,0,.72,.52);
  if(key==='sign'){
   box(g,0x955231,0,.56,0,.126,1.12,.13,.04);
   cut(g,0xc26c34,0,.92,0,[[-.53,-.182],[.356,-.182],[.566,0],[.356,.182],[-.53,.182]],.16);
   star(g,0xffdb61,-.086,.93,.132,.141,.047)
  }else if(key==='mushroom'){
   for(let i=0;i<3;i++){
    const f=group(g,(i-1)*.32,0,i%2?-.21:.12);f.scale.setScalar(i%2?.91:.57);
    tube(f,0xffe4b7,0,.19,0,.147,.39,.106);puff(f,0xce4739,0,.39,0,.325,.243,.325,12);
    for(let k=0;k<6;k++)puff(f,0xffefd3,.241*Math.cos(k*pi/3),.545,.241*Math.sin(k*pi/3),.057)
   }
  }else for(let i=0;i<6;i++)flower(g,.398*Math.sin(i*2.4),.32*Math.cos(i*2.4),key==='daisy'?0xfffbe3:0xff5534,.76+i*.052);
  models[key]=bake(g)
 }
 function update(){
  items.forEach(m=>scene.remove(m));items=[];
  for(const [key,x,z] of state.garden){
   const model=models[key].clone();model.position.set(x,0,z);items.push(model);scene.add(model)
  }
 }
 const fits=(x,z)=>clearGround(x,z,.72)&&nav.valid(x,z,.65)&&
  ![...places,...activities].some(p=>Math.hypot(x-p.door[0],z-p.door[1])<1.23);
 // Keep old decorations when the landscaping moves. Prefer the closest open grass.
 for(const item of state.garden){
  const [,x,z]=item;
  if(fits(x,z))continue;
  search:for(let ring=1;ring<=18;ring++)for(let j=0;j<ring*8;j++){
   const a=j*pi/(4*ring),u=x+Math.cos(a)*ring*.3,v=z+Math.sin(a)*ring*.3;
   if(fits(u,v)&&state.garden.every(o=>o===item||Math.hypot(u-o[1],v-o[2])>=1.05)){
    item[1]=u;item[2]=v;break search
   }
  }
 }
 function place(k,x,z){
  if(state.garden.length>=36)return '已放满 36 处装饰，可先撤销。';
  if(!fits(x,z)||
   state.garden.some(([,a,b])=>Math.hypot(x-a,z-b)<1.05))return '这里要留给道路和设施，请点空旷的草地。';
  state.garden.push([k,x,z]);update();return '已放置'+decor[k][0]+'，共 '+state.garden.length+' / 36 处。'
 }
 update();return {place,undo(){state.garden.pop();update()}}
}
