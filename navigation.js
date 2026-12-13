import {coast,pond,activities,dockZ,mapSpan,campSite} from './layout.js';
// A half-metre walk grid, continuous collision checks, then line-of-sight simplification.
export function navigatorFor(solids){
 const obstacles=[...solids,campSite,...activities.filter(a=>a.r&&a.id!=='bike')];
 const [cx,cz,rx,rz]=pond;
 function valid(x,z,gap=0){
  if((Math.abs(x)>1.13||z>dockZ+2.66||z<dockZ-2.6)&&Math.hypot(x,z)>coast(Math.atan2(z,x))+.21-gap)return false;
  if(((x-cx)/(rx+.25+gap))**2+((z-cz)/(rz+.25+gap))**2<1)return false;
  return !obstacles.some(o=>(x-o.x)**2+(z-o.z)**2<(o.r+gap)**2)
 }
 function visible(a,b){
  const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*8);
  for(let j=1;j<=n;j++)if(!valid(a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n))return false;
  return true
 }
 const w=mapSpan*2+1,points=Array.from({length:w*w},(_,i)=>[(i%w-mapSpan)/2,(Math.floor(i/w)-mapSpan)/2]);
 const free=points.map(p=>valid(...p,.075));
 function nearest(v,from){
  let best=Infinity,key=-1;for(let i=0;i<free.length;i++)if(free[i]){
   const p=points[i],d=(v[0]-p[0])**2+(v[1]-p[1])**2;if(d<best&&(!from||visible(from,p))){key=i;best=d}
  }return key
 }
 function path(a,b){
  if(visible(a,b))return [b];
  const start=nearest(a,a),end=nearest(b);
  if(start<0||end<0)return [];
  const prev=new Map([[start,-1]]),q=[start];
  for(let k=0;k<q.length;k++){
   let u=q[k];if(u===end)break;
   for(let delta of [-w,w,-1,1,w+1,w-1,-w+1,-w-1]){
    let v=u+delta;if(!free[v]||prev.has(v))continue;
    if(Math.abs(delta)!==w&&Math.abs(delta)!==1&&!valid((points[u][0]+points[v][0])/2,(points[u][1]+points[v][1])/2))continue;
    q.push(v);prev.set(v,u)
   }
  }
  if(!prev.has(end))return [];
  const reverse=valid(...b)&&visible(points[end],b)?[b]:[];
  for(let i=end;i!==-1;i=prev.get(i))reverse.push(points[i]);
  const out=[];let last=a;
  for(let i=reverse.length-1;i>=0;){let j=0;while(j<i&&!visible(last,reverse[j]))j++;last=reverse[j];out.push(last);i=j-1}
  return out
 }
 return {valid,path,visible}
}
