import {decor} from './garden.js';
import {icon} from './icons.js';
import {drawAtlas} from './world.js';
import {profile as me,books} from './resume.js';
import {places,activities,byId,trees,mapSpan,dockZ,campSite} from './layout.js';
import {styles} from './character.js';
export const $=id=>document.getElementById(id);
export function button(label,data,css='choice'){return '<button class="'+css+'" '+data+'>'+label+'</button>'}
const chips=list=>'<div class="chips">'+list.map(s=>'<span>'+s+'</span>').join('')+'</div>';
export const visit=(id,label,cls='primary')=>button(label||'步行前往'+byId[id].name,'data-go="'+id+'"',cls);
const link=(url,label)=>'<a class="secondary" target="_blank" rel="noopener noreferrer" href="'+url+'">'+label+' ↗</a>';
const item=(a,b)=>'<div class="line"><div><small>'+a+'</small>'+b+'</div></div>';
const choice=(a,k,v,selected)=>button(a,'data-'+k+'="'+v+'" aria-pressed="'+selected+'"');
export const timeString=t=>String(Math.floor(t)%24).padStart(2,'0')+':'+String(Math.floor(t%1*60+1e-7)).padStart(2,'0');
export function diagram(size){
 const cv=document.createElement('canvas');cv.width=cv.height=size;const c=cv.getContext('2d');drawAtlas(c,size,true);
 c.scale(size/mapSpan,size/mapSpan);c.translate(mapSpan/2,mapSpan/2);
 function dot(x,z,r,color){
  c.fillStyle=color;c.beginPath();c.arc(x,z,r,0,Math.PI*2);c.fill()
 }
 for(const [x,z,s,t] of trees)dot(x,z,s,t===1?'#f7a89a':'#54a564');
 c.fillStyle='#b88043';c.fillRect(-1.22,dockZ-2.6,2.44,5.7);dot(0,0,2.42,'#55bfcf');
 c.fillStyle='#ffcb45';c.beginPath();c.moveTo(campSite.x-1.9,campSite.z+1.5);c.lineTo(campSite.x,campSite.z-1.9);c.lineTo(campSite.x+1.9,campSite.z+1.5);c.fill();
 for(let p of places){dot(p.x,p.z,2.28,'#fff9dc');dot(p.x,p.z,1.85,p.color);c.fillStyle='#fff6d3';c.fillRect(p.x-.85,p.z-.28,1.7,1.31);
 c.beginPath();c.moveTo(p.x-1.25,p.z-.26);c.lineTo(p.x,p.z-1.32);c.lineTo(p.x+1.25,p.z-.26);c.fill()}
 for(let p of activities.slice(0,5))dot(p.x,p.z,.67,'#b46b37');
 return cv
}
export function paintMap(canvas,map,pos,yaw,large,walk=[],garden=[],editing=false){
 const c=canvas.getContext('2d'),w=canvas.width;c.drawImage(map,0,0,w,w);c.save();c.scale(w/mapSpan,w/mapSpan);c.translate(mapSpan/2,mapSpan/2);
 if(walk.length){c.strokeStyle='#bd5d2c';c.lineWidth=.45;c.setLineDash([.65,.47]);c.beginPath();c.moveTo(pos.x,pos.z);for(const p of walk)c.lineTo(...p);c.stroke();c.setLineDash([])}
 for(const [k,x,z] of garden){c.beginPath();c.arc(x,z,large?.61:.45,0,Math.PI*2);c.fillStyle=decor[k][1];c.fill();c.lineWidth=.13;c.strokeStyle='#845b35';c.stroke()}
 if(large&&!editing){
  c.font='bold 1.76px sans-serif';c.textAlign='center';c.textBaseline='middle';
  for(let p of [...places,...activities]){
   const a=p.x,b=p.z+(p.label?2.49:p.id==='pier'?-5.5:0),text=p.name;
   const r=c.measureText(text).width+1.38;c.fillStyle='#fff8dd';c.beginPath();c.roundRect(a-r/2,b-1.13,r,2.26,1);c.fill();c.fillStyle='#5c3925';c.fillText(text,a,b+.06);
  }
 }
 c.translate(pos.x,pos.z);c.rotate(-yaw);c.scale(large?.67:1,large?.67:1);
 c.fillStyle='#f6593f';c.strokeStyle='#fff';c.lineWidth=.52;c.lineJoin='round';c.beginPath();c.moveTo(0,-2.58);c.lineTo(1.71,1.65);c.lineTo(0,1.15);c.lineTo(-1.71,1.65);c.closePath();c.fill();c.stroke();c.restore()
}
export function content(key,state,inside=false){
 const p=byId[key],done=state.stamps.length,found=state.books.length;
 const go=(id,title,cls='secondary')=>button(title,'data-show="'+id+'"',cls);
 function row(p,extra='前往'){return visit(p.id,icon(p.label?p.id:'map')+'<span>'+p.name+(p.label?'<small>'+p.label+'</small>':'')+'</span><em>'+extra+' ›</em>','line')}
 let text='',title=p?.label||p?.name,sign=key,where=p?.name||'星海旅岛';
 switch(key){
  case 'about':
   text='<h2>你好，我是'+me.name+'。</h2><p>'+me.intro+'</p><p>'+me.story+'</p><p>'+me.interests+'</p><div class="actions">'+go('projects','看看项目')+link(me.web+'resume.pdf','完整简历')+'</div>';break;
  case 'experience':
   text=me.education.map(x=>item(...x)).join('')+'<h2>一路上的里程碑</h2>'+me.milestones.map(x=>item(...x)).join('');break;
  case 'skills':
   text=me.skills.map(([title,a])=>'<h2>'+title+'</h2>'+chips(a)).join('')+'<h2>产品设计 · UniPlan 大学计</h2><p>我通过 150 份问卷了解同学管理校园通知的难点，用 KANO 模型梳理需求，再把五个模块做成交互原型。</p>'+link(me.web+'uniplan-report.pdf','查看设计报告');break;
  case 'projects':
   text='<p class="sub">七段项目经历，展开可查看我的分工。</p>'+me.projects.map((x,i)=>'<details '+(!i?'open':'')+'><summary>'+x.title+'<small>'+x.badge+'</small></summary><p>'+x.intro+'</p><b>我负责的部分</b><ul>'+x.work.map(t=>'<li>'+t+'</li>').join('')+'</ul>'+chips(x.tags)+'</details>').join('');break;
  case 'contact':
   text='<p>我在寻找运营、产品和数据交叉领域的机会。如果你对岛上的项目感兴趣，欢迎写信给我。</p>'+item('邮箱',me.email)+'<div class="actions">'+link(me.github,'GitHub')+link(me.web,'个人主页')+link(me.web+'resume.pdf','完整简历')+'</div>'+go('mail','给闭涛写信','primary');break;
  case 'mail':
   sign='contact';title='给闭涛写信';text='<form id="letter"><label>你的称呼<input name="sender" type="text" maxlength="32" required></label><label>想说的话<textarea name="note" rows="5" maxlength="600" required></textarea></label><p class="sub">将打开本机邮件应用，收件人为 '+me.email+'。是否发送由你决定。</p><button class="primary">打开邮件草稿</button></form>';break;
  case 'journal':
   title='集章手册';text='<h2>岛屿印章　'+done+' / 5</h2><div class="stamps" role="group" aria-label="点印章前往对应建筑">'+places.map(p=>button(icon(p.id),'data-go="'+p.id+'" aria-label="前往'+p.name+(state.stamps.includes(p.id)?'，已集章':'，待集章')+'"',state.stamps.includes(p.id)?'inked':'')).join('')+'</div><p class="sub">'+(done===5?'集齐了！星海纪念章已点亮。':'点上方图标前往建筑，走到门前阅读简历即可盖章。')+'</p>'+places.map(p=>row(p,state.stamps.includes(p.id)?'已集章':'去集章')).join('')+
    '<h2>岛主的两本课本　'+found+' / 2</h2>'+(state.quest?Object.entries(books).map(([k,v])=>state.books.includes(k)?go(k+'Book','翻阅《'+v.title+'》','line'):visit(k,v.hint+'  ›','line')).join(''):row(byId.host,'找他聊聊'))+(found===2?go('host','和岛主分享好消息','primary'):'');break;
  case 'host':
   sign='island';title='岛主 · 闭涛';where='星愿广场';
   text=found===2?'<p>两本课本都找齐了！谢谢你替我跑这一趟。书页里夹着我做过的项目，随时可以回手册翻看。</p>'+go('journal','翻开集章手册','primary'):
   '<p>我把《数据分析》和《数据库》落在岛上了。'+(found?'已经找回了一本，能帮我再去看看吗？':'能帮我找回来吗？我读完书就在花树下休息，后来又去坐了旋转木马。')+'</p>'+(!state.quest?button('接下寻书任务','data-accept','primary'):Object.entries(books).filter(([k])=>!state.books.includes(k)).map(([k,v])=>visit(k,v.hint)).join(''));break;
  case 'benchBook':case 'carouselBook':{
   const book=books[key.replace('Book','')];title='《'+book.title+'》';where='找回课本 · '+found+' / 2';sign='experience';text='<img class="cover" alt="课本封面" src="'+book.file+'"><p>'+book.copy+'</p><div class="actions">'+go(book.link,'相关简历')+go('journal','回到手册')+'</div>';break}
  case 'edit':
   sign='map';title='布置小岛';text='<p class="sub" id="editHint" role="status">选一种装饰，再点地图上的空地。布置只保存到本机。</p><div class="actions">'+Object.entries(decor).map(([k,v])=>choice('<i style="background:'+v[1]+'"></i>'+v[0],'plant',k,k==='daisy')).join('')+'</div><canvas style="margin-top:12px" id="atlas" width="840" height="840" aria-label="点草地放置装饰"></canvas><div class="actions">'+button('撤销上一步','data-undo','secondary')+button('回岛查看','data-done','secondary')+'</div>';break;
  case 'map':
   sign='map';title='全岛地图';text='<div class="row"><span class="sub">点地点出发，箭头表示朝向。</span>'+go('edit','布置小岛')+'</div><canvas id="atlas" width="840" height="840" aria-label="点选目的地"></canvas>'+places.concat(activities).map(p=>row(p)).join('');break;
  case 'time':
   title='岛上时间';sign=state.hour>=6&&state.hour<19?'sun':'moon';
   text='<div class="timeFace"><b id="readout">'+timeString(state.hour)+'</b><input aria-label="岛上小时" id="hour" type="range" min="0" max="23.75" step=".25" value="'+state.hour+'"></div>'+
    '<div class="presets">'+['晨光','晴昼','落日','星夜'].map((s,i)=>choice(s,'hour',[6.5,11,18,22][i],!state.local&&!state.auto&&state.hour===[6.5,11,18,22][i])).join('')+'</div>'+
    '<div class="actions">'+choice('跟随本地时间','local',1,state.local)+choice(state.auto?'暂停时间':'自动昼夜','auto',1,state.auto)+'</div>';break;
  case 'outfits':
   title='旅行衣橱';text='<div class="actions">'+styles.map(([s,c],i)=>choice('<i style="background:#'+c.toString(16).padStart(6,'0')+'"></i>'+s,'outfit',i,state.outfit===i)).join('')+'</div><h2>配饰</h2><div class="actions">'+Object.entries({straw:'草帽',beret:'贝雷帽',glasses:'圆眼镜',flower:'花朵',none:'摘下'}).map(([k,v])=>choice(v,'acc',k,state.acc===k)).join('')+'</div><h2>自选颜色</h2><div class="colors">'+['上衣','短裤','鞋子','领巾'].map((s,i)=>'<label>'+s+'<input type="color" data-color="'+i+'" value="#'+state.palette[i].toString(16).padStart(6,'0')+'"></label>').join('')+'</div>';break;
  case 'photo':
   title='风景明信片';sign='island';text='<img id="card" alt="星海旅岛当前风景" style="border:6px solid white;width:100%;max-height:47dvh;object-fit:contain;display:block;background:white"><a class="primary" id="download" download="星海旅岛-明信片.png">保存图片</a><p class="sub">手机上也可以长按图片保存。</p>';break;
  case 'help':
   title='怎么玩';text='<p>点地面走动，点建筑或地图自动寻路。凑近岛主、喷泉和游乐设施，按提示互动。</p>'+item('电脑','WASD 或方向键移动，空格跳跃，E 互动。拖动转向，滚轮缩放。')+item('手机','左手摇杆，右侧跳跃。单指转动视角，双指缩放。')+item('集章与寻书','底部图标可速览简历。到访五座建筑能集章，在广场找戴眼镜的岛主接任务。')+item('快捷键','M 地图，J 手册，Q 换装，R 回码头，1–4 切换光照，Esc 返回。')+button('保存风景明信片','data-photo','primary')+button('回到南岸码头','data-reset','primary');break;
 }
 if(p?.label)text+=inside?'<div class="line">'+icon('check')+'已盖上「'+p.name+'」印章</div>':visit(p.id);
 return {title,where,sign,text}
}
