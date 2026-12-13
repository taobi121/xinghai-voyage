// 坐标单位为米，X 向东，Z 向南。世界、地图、碰撞与自动寻路共用这一份数据。
// x,z 是建筑中心，door 是实际到达点。path 为广场通往各地的弯道控制点。
export const places=[
 {id:'about',label:'关于我',name:'海风小屋',x:-7.7,z:-3.1,rot:.38,r:2.8,door:[-6.35,.44],path:[[-2,2],[-4.8,2.1]],color:'#dc6d49',h:5.9},
 {id:'experience',label:'学习档案',name:'时光学堂',x:-.65,z:-15.6,rot:.06,r:3.3,door:[-.38,-11.75],path:[[-1,-2],[-.28,-5.8]],color:'#329e89',h:8.5},
 {id:'skills',label:'技能工坊',name:'观星工坊',x:7.95,z:-3.85,rot:-.41,r:3,door:[6.46,-.42],path:[[2,1],[4.6,1.12]],color:'#508dc0',h:6.4},
 {id:'projects',label:'项目展馆',name:'风车展馆',x:-16.3,z:11.8,rot:2.02,r:2.65,door:[-12.9,10.1],path:[[-1.8,4.4],[-5.35,7.7]],color:'#da9339',h:7.9},
 {id:'contact',label:'联系我',name:'灯塔邮局',x:20.6,z:6.5,rot:-1.52,r:2.35,door:[17.45,6.65],path:[[2.2,3.9],[7,6.6]],color:'#d45353',h:8.8}
];
export const activities=[
 {id:'host',name:'岛主闭涛',x:3.75,z:5.35,r:.58,door:[3.1,6.48],h:2.55},
 {id:'bench',name:'花树长椅',x:-5.6,z:4.7,r:1.08,door:[-4.82,5.98],rot:.48,h:1.3},
 {id:'carousel',name:'旋转木马',x:9.4,z:17.6,r:2.42,door:[7.88,15.36],h:5.12},
 {id:'bike',name:'海风单车',x:-2.6,z:19.4,r:.86,door:[-1.35,19.7],h:1.6},
 {id:'mail',name:'留言箱',x:15.53,z:4.4,r:.48,door:[14.53,5.05],h:1.85},
 {id:'wish',name:'星愿喷泉',x:0,z:0,r:2.32,door:[0,3.22],h:3.4},
 {id:'pier',name:'南岸栈桥',x:0,z:30.95,r:0,door:[0,30.95],h:1}
];
export const byId=Object.fromEntries([...places,...activities].map(p=>[p.id,p]));
export const mapSpan=68, dockZ=28.7, spawn=[0,dockZ+.38];
export const pond=[-18.1,1.1,3.65,4.68],campSite={x:15.5,z:-13.8,r:1.84};
const {about,experience,skills,projects,contact,carousel,mail}=byId;
export const roads=[...places.map(p=>[...p.path,p.door]),
 [[0,2],[0,7.5],[.65,12.1],[0,18],[0,26.6]],
 [[.4,12],[4.9,13.7],carousel.door],
 [about.door,[-10.9,1.9],[-11.3,5.6],projects.door],
 [skills.door,[11,1.5],mail.door,contact.door],
 [skills.door,[3.36,-3.6],[3.65,-8.8],experience.door],
 [about.door,[-4,-3.45],[-4.2,-8.8],experience.door],
 // The outer trail passes the windmill, lily pond, ridge, campsite and lighthouse.
 [[0,22.5],[-7,20],[-12.4,15.8],projects.door,[-19,8],[-23.7,2],[-21,-7],[-14,-14],[-8,-19],[0,-21],[8,-18],[13.6,-11.6],[19,-7],[21,.5],contact.door,[16,12],[14,18],[9,21.6],[0,22.5]],
 [[-4.2,-8.8],[-8.5,-12],[-14,-14]],[[11,1.5],[15,-5],[13.6,-11.6]]
];
export function coast(a){return 28.3+Math.sin(a*3+.65)*1.37+Math.sin(a*5+1.5)*.82+Math.cos(a*8+.24)*.55+Math.sin(13*a)*.21}
export const trees=[
 [-8.5,4.4,.92,1],[-13.1,-3.8,1.01,0],[-8.7,-8.8,1.1,2],[-5.7,-14.45,.95,1],
 [6.4,-11.4,1,1],[11.9,-6.4,1.06,2],[14.5,-1.4,.89,0],[10.5,4.1,.85,1],
 [-7.24,11.54,.88,0],[6.9,10.93,.86,0],[-9.64,16.15,1,2],[-6,22.6,.89,1],
 [-21,11.65,1.08,0],[-17.4,-6.7,.92,2],[-16,-16.6,1.1,2],[-10,-21.2,1,0],[-3,-23.6,1,2],
 [5.9,-22,.88,0],[10.7,-15.3,1.1,2],[17.1,-17.6,.98,1],[21.4,-10,1.16,2],
 [23.3,-.75,1.09,0],[19.6,12.4,.91,2],[13,14.7,.85,1],[5.55,23.6,.9,0],[-4.7,15,.76,2]
];
