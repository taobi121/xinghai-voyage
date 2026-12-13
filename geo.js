import * as T from 'three';
export const tau=Math.PI*2, pi=Math.PI, {sin,cos,abs,sqrt,max,min}=Math;
export const V=(x,y,z)=>new T.Vector3(x,y,z);
let seed=817;
export const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
export const pick=a=>a[Math.floor(rnd()*a.length)];
export const tint=(c,f)=>new T.Color(c).multiplyScalar(f).getHex();
export function group(parent,x=0,y=0,z=0,rot=0){
 const g=new T.Group();parent?.add(g);g.position.set(x,y,z);g.rotation.y=rot;return g;
}
const paint=new Map(),shapes=new Map();
export function mat(c){
 if(c?.isMaterial)return c;
 if(!paint.has(c))paint.set(c,new T.MeshStandardMaterial({color:c,roughness:.91}));
 return paint.get(c);
}
export function mesh(g,geo,c,x=0,y=0,z=0){
 const m=new T.Mesh(geo,mat(c));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;g.add(m);return m;
}
function cache(id,f){if(!shapes.has(id))shapes.set(id,f());return shapes.get(id)}
export function puff(g,c,x,y,z,w,h=w,d=w,n=10){
 const o=mesh(g,cache('p'+n,()=>new T.SphereGeometry(1,n,Math.max(5,Math.floor(n*.64)))),c,x,y,z);
 o.scale.set(w,h,d);return o
}
export function box(g,c,x,y,z,w,h,d,r=0){
 let geo=cache('b',()=>new T.BoxGeometry());
 if(r){
  geo=cache([w,h,d,r].join(','),()=>{
   const b=new T.BoxGeometry(w,h,d,4,4,4),p=b.attributes.position,n=b.attributes.normal;
   const rr=min(r,w*.49,h*.49,d*.49),hi=V(w/2-rr,h/2-rr,d/2-rr),lo=hi.clone().negate();
   for(let i=0;i<p.count;i++){
    const q=V().fromBufferAttribute(p,i);
    for(const k of ['x','y','z'])if(q[k]!==0&&abs(q[k])<hi[k])q[k]=Math.sign(q[k])*hi[k];
    const a=q.clone().clamp(lo,hi),u=q.sub(a).normalize();a.addScaledVector(u,rr);
    p.setXYZ(i,a.x,a.y,a.z);n.setXYZ(i,u.x,u.y,u.z)
   }return b;
  })
 }
 const o=mesh(g,geo,c,x,y,z);if(!r)o.scale.set(w,h,d);return o
}
export function tube(g,c,x,y,z,r,h,top=r,n=16){
 let o=mesh(g,cache('c'+[n,(top/r).toFixed(3)],()=>new T.CylinderGeometry(top/r,1,1,n)),c,x,y,z);
 o.scale.set(r,h,r);return o
}
export function beam(g,c,a,b,r,rt=r,n=7){
 const v=V(...b).sub(V(...a)),o=tube(g,c,...a,r,v.length(),rt,n);
 o.position.addScaledVector(v,.5);o.quaternion.setFromUnitVectors(V(0,1,0),v.normalize());return o
}
export function hoop(g,c,x,y,z,r,s,flat=true,n=28){
 const o=mesh(g,cache('h'+[r,s,n],()=>new T.TorusGeometry(r,s,6,n)),c,x,y,z);
 if(flat)o.rotation.x=-pi/2;return o
}
export function lathe(g,c,x,y,z,points,n=32){
 return mesh(g,new T.LatheGeometry(points.map(p=>new T.Vector2(...p)),n),c,x,y,z)
}
export function curve(g,c,pts,r,n=12){
 return mesh(g,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(...p))),n,r,6,false),c)
}
export function cut(g,c,x,y,z,points,depth=.09,r=.03){
 const s=new T.Shape();points.forEach(([a,b],i)=>i?s.lineTo(a,b):s.moveTo(a,b));s.closePath();
 const geo=new T.ExtrudeGeometry(s,{depth,bevelEnabled:r>0,bevelSize:r,bevelThickness:r,bevelSegments:2,curveSegments:6});
 geo.translate(0,0,-depth/2);
 return mesh(g,geo,c,x,y,z)
}
export function star(g,c,x,y,z,r,depth=.1){
 return cut(g,c,x,y,z,Array.from({length:10},(_,i)=>{const a=i*pi/5,k=r*(i%2?.53:1);return [sin(a)*k,cos(a)*k]}),depth,r*.09)
}
export function grid(g,c,u,v,fn,flip=false){
 const p=[],ix=[],uv=[];
 for(let j=0;j<=v;j++)for(let i=0;i<=u;i++){
  p.push(...fn(i/u,j/v));uv.push(i/u,j/v);
  const a=j*(u+1)+i,b=a+u+1;if(i<u&&j<v)ix.push(...(flip?[a,b,a+1,b,b+1,a+1]:[a,a+1,b,b,a+1,b+1]));
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(ix);geo.computeVertexNormals();
 return mesh(g,geo,c)
}
export function texture(w,h,draw){
 const cv=document.createElement('canvas');cv.width=w;cv.height=h;draw(cv.getContext('2d'),w,h);
 const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}
const soft=texture(128,128,c=>{const a=c.createRadialGradient(64,64,1,64,64,64);a.addColorStop(0,'#fff');a.addColorStop(.54,'#ffffffa0');a.addColorStop(1,'#ffffff00');c.fillStyle=a;c.fillRect(0,0,128,128)});
const shade=new T.MeshBasicMaterial({color:0x573c3a,transparent:true,depthWrite:false,map:soft,opacity:.29});
export function shadow(g,x,z,w,d,y=.025){
 const o=mesh(g,cache('shadow',()=>new T.PlaneGeometry(2,2)),shade,x,y,z);
 o.scale.set(w,d,1);o.rotation.x=-pi/2;o.castShadow=o.receiveShadow=false;return o
}
export const glass=new T.MeshStandardMaterial({color:0xffc779,roughness:.4,emissive:0xffaa42,emissiveIntensity:.19});
const batches=[false,true].map(side=>new T.MeshStandardMaterial({vertexColors:true,roughness:.92,side:side?T.DoubleSide:T.FrontSide}));
const lampBatch=new T.MeshStandardMaterial({vertexColors:true,emissive:glass.emissive});
// Collapse static pieces into indexed vertex-colour buffers, in local space.
// Animated parts remain separate groups, and distant gardens cull independently.
export function bake(g){
 g.updateWorldMatrix(true,true);const inv=g.matrixWorld.clone().invert(),sets=new Map();
 g.traverse(o=>{if(!o.isMesh||o.material.map||o.material.vertexColors||!o.material.isMeshStandardMaterial)return;
 const m=o.material===glass?lampBatch:batches[+(o.material.side===T.DoubleSide)];
 if(!sets.has(m))sets.set(m,[]);sets.get(m).push(o)});
 for(const [m,list] of sets){
  let nv=0,ni=0;
  for(const o of list){nv+=o.geometry.attributes.position.count;ni+=o.geometry.index?.count||o.geometry.attributes.position.count}
  const p=new Float32Array(nv*3),n=new Float32Array(nv*3),col=new Float32Array(nv*3),idx=nv<65535?new Uint16Array(ni):new Uint32Array(ni);
  const a=V(),b=V(),w=new T.Matrix4(),nm=new T.Matrix3();let k=0,j=0;
  for(const o of list){
   w.multiplyMatrices(inv,o.matrixWorld);nm.getNormalMatrix(w);
   const {position,normal,color}=o.geometry.attributes,ix=o.geometry.index,c=o.material.color;
   for(let i=0;i<(ix?.count||position.count);i++)idx[j++]=k+(ix?ix.array[i]:i);
   for(let i=0;i<position.count;i++,k++){
    a.fromBufferAttribute(position,i).applyMatrix4(w).toArray(p,k*3);b.fromBufferAttribute(normal,i).applyNormalMatrix(nm).toArray(n,k*3);
    // Warm ambient occlusion at the base, with light-catching edges.
    let fade=1-.21*Math.exp(-Math.max(a.y,0)*3.8);
    if(o.material.side===T.DoubleSide&&o.geometry.attributes.uv){
      const uv=o.geometry.attributes.uv;
      fade*=.77+.38*uv.getY(i)+.062*Math.abs(uv.getX(i)*2-1)
    }
    col[3*k]=c.r*fade*(color?color.getX(i):1);col[3*k+1]=c.g*fade*(color?color.getY(i):1);col[3*k+2]=c.b*(.95*fade+.05)*(color?color.getZ(i):1)
   }o.removeFromParent()
  }
  const geo=new T.BufferGeometry();for(const [key,arr] of [['position',p],['normal',n],['color',col]])geo.setAttribute(key,new T.BufferAttribute(arr,3));
  geo.setIndex(new T.BufferAttribute(idx,1));mesh(g,geo,m)
 }return g
}
export function lanterns(night){lampBatch.emissiveIntensity=glass.emissiveIntensity=.13+night*1.9}
export function double(c){const m=mat(c).clone();m.side=T.DoubleSide;return m}
export function clearCache(){shapes.clear();paint.clear()}
