// Usage: node build.mjs [output folder] [optional: path to the original project]
import {readFileSync,writeFileSync,existsSync,mkdirSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
const here=dirname(fileURLToPath(import.meta.url));
const output=resolve(process.argv[2]||'dist');mkdirSync(output,{recursive:true});
const encode=b=>Buffer.from(b).toString('base64');
function pack(dir,old){
 const read=name=>readFileSync(resolve(dir,name),'utf8');
 const svg=s=>s.replace(/\.\/(?:assets\/)?(book-[\w-]+\.svg)/g,(_,name)=>'data:image/svg+xml;base64,'+encode(read(old?'assets/'+name:name)));
 const imports={};
 function map(id,file){
  if(id in imports)return;
  imports[id]='';
  let js=read(file);
  if(id!=='three'&&file.indexOf('vendor/')!==0)js=svg(js).replace(/(from\s*['"])(\.\/[^'"]+|three\/addons\/[^'"]+)(['"])/g,(_,pre,s,post)=>{
   let name=s.split('?')[0].replace(/^\.\//,'').replace(/^three\/addons\//,'vendor/three/addons/');
   map('isle/'+name,name);return pre+'isle/'+name+post
  });
  if(old&&file==='main.js')js=js.replaceAll("'xinghai-","'island-compare-old-");
  imports[id]='data:text/javascript;charset=utf-8;base64,'+encode(js);
 }
 map('three',old?'vendor/three/three.module.min.js':'three.module.min.js');map('isle/main.js','main.js');
 let html=svg(read('index.html'))
  .replace(/<link [^>]*modulepreload[^>]*>/g,'')
  .replace(/<script [^>]*type="importmap"[^>]*>[\s\S]*?<\/script>/,()=>'<script type="importmap">'+JSON.stringify({imports})+'</script>')
  .replace(/<link [^>]*rel="stylesheet"[^>]*>/,()=>'<style>'+read('style.css')+'</style>')
  .replace(/<script [^>]*src="\.\/main\.js[^"]*"[^>]*><\/script>/,'<script type="module">import "isle/main.js"</script>');
 if(!html.includes('import "isle/main.js"')||!html.includes('<style>')||!html.includes('data:text/javascript'))throw Error('Invalid single-file template');
 return html
}
const modern=pack(here,false);
writeFileSync(resolve(output,'星海旅岛.html'),modern);
if(process.argv[3]){
 const legacy=pack(resolve(process.argv[3]),true);
 const comparison=`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
 <title>星海旅岛 · 新旧版对照</title><style>
 *{box-sizing:border-box}body{margin:0;display:flex;flex-direction:column;height:100dvh;background:#fdf6de;font:600 14px system-ui;color:#57402d}
 header{display:flex;align-items:center;justify-content:center;gap:8px;flex-wrap:wrap;padding:calc(7px + env(safe-area-inset-top)) 6px 7px}button{border:0;border-radius:24px;color:#564333;background:#f2e6c4;font:inherit;cursor:pointer;padding:9px 22px}button[aria-pressed=true]{background:#277967;color:white}small{font-size:12px;font-weight:500}iframe{border:none;min-height:0;flex:1;width:100%;display:block}
 @media(max-width:650px){small{display:none}button{padding:9px 13px}}@media(max-width:355px){strong{display:none}}
 </style></head><body><header><strong>星海旅岛</strong><button>原版 · 绘本</button><button>新版 · 海风</button><small>切换会重新载入场景</small></header><iframe title="交互式小岛"></iframe><script>
 const pages=['${encode(legacy)}','${encode(modern)}'],frame=document.querySelector('iframe'),buttons=[...document.querySelectorAll('button')];
 function set(i){buttons.forEach((b,k)=>b.setAttribute('aria-pressed',i===k));frame.srcdoc=new TextDecoder().decode(Uint8Array.from(atob(pages[i]),c=>c.charCodeAt(0)))}
 buttons.forEach((b,i)=>b.onclick=()=>set(i));set(1);
 </script></body></html>`;
 writeFileSync(resolve(output,'新旧版对照.html'),comparison)
}
