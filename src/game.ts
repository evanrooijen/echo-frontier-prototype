// @ts-nocheck
// Prototype migration: preserve existing gameplay before introducing strict types.

const c=document.querySelector('canvas'),g=c.getContext('2d'),hud=document.querySelector('#hud'),keys={},prev={},walls=[[-10,9,3,7,3],[10,12,4,5,4],[-14,25,5,5,5],[14,27,5,8,4],[-6,34,4,3,3],[7,38,3,5,5],[-19,43,5,7,6],[19,43,5,7,6],[-15,5,2,2,6],[15,5,2,2,6]],dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),angle=a=>Math.atan2(Math.sin(a),Math.cos(a));let p,d,en,cores,bul,yaw,pitch,lock,paused,over,old=[],time=0,last=0,cam;
function reset(){p={x:0,z:0,y:0,vy:0,face:0,hp:100,st:100,atk:0,dodge:0,kills:0};d={x:2,z:-2,y:2.25,cd:0,kills:0,face:0,state:'FOLLOWING'};en=[[-5,14],[7,23],[-9,29],[4,41],[-3,44]].map(([x,z])=>({x,z,hp:100,cd:0,wind:0,face:0}));cores=[[-8,20],[10,32],[0,47]].map(([x,z])=>({x,z,taken:false}));bul=[];yaw=0;pitch=.36;lock=paused=false;over='';}reset();
document.querySelector('#restart').onclick=reset;document.querySelector('#pause').onclick=()=>paused=!paused;
const touchKeys = new Set<string>();
let joy={x:0,y:0}, stickPointer=null, cameraPointer=null, lastX=0,lastY=0;
const stick=document.querySelector('#stick'), knob=document.querySelector('#knob');
function releaseStick(){stickPointer=null;joy={x:0,y:0};knob.style.transform='translate(-50%,-50%)'}
function clearInput(){Object.keys(keys).forEach(k=>keys[k]=false);touchKeys.clear();releaseStick();cameraPointer=null}
window.addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;if([' ','arrowleft','arrowright'].includes(e.key.toLowerCase()))e.preventDefault()});
window.addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
window.addEventListener('blur',clearInput);
document.addEventListener('visibilitychange',()=>{if(document.hidden)clearInput()});
document.querySelectorAll('[data-k]').forEach(b=>{b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);touchKeys.add(b.dataset.k)};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>touchKeys.delete(b.dataset.k)});
function moveStick(e){let r=stick.getBoundingClientRect(),radius=r.width*.32,x=(e.clientX-r.left-r.width/2)/radius,y=(e.clientY-r.top-r.height/2)/radius,n=Math.max(1,Math.hypot(x,y));joy={x:x/n,y:y/n};knob.style.transform='translate(-50%,-50%) translate('+joy.x*radius+'px,'+joy.y*radius+'px)'}
stick.onpointerdown=e=>{if(stickPointer!==null)return;stickPointer=e.pointerId;stick.setPointerCapture(e.pointerId);moveStick(e)};
stick.onpointermove=e=>{if(e.pointerId===stickPointer)moveStick(e)};
stick.onpointerup=stick.onpointercancel=stick.onlostpointercapture=e=>{if(e.pointerId===stickPointer)releaseStick()};
c.onpointerdown=e=>{if(cameraPointer!==null)return;cameraPointer=e.pointerId;lastX=e.clientX;lastY=e.clientY;c.setPointerCapture(e.pointerId);aimPointer(e)};
function aimPointer(e){if(lock||p.atk)return;let r=c.getBoundingClientRect(),x=(e.clientX-r.left)*960/r.width-480,z=300-(e.clientY-r.top)*600/r.height;if(Math.hypot(x,z)>8)p.face=Math.atan2(x,z)}
c.onpointermove=e=>{if(e.pointerId===cameraPointer)aimPointer(e)};
c.onpointerup=c.onpointercancel=c.onlostpointercapture=e=>{if(e.pointerId===cameraPointer)cameraPointer=null};
document.querySelector('#toggle').onclick=()=>{let el=document.querySelector('#controls');el.hidden=!el.hidden;clearInput();document.querySelector('#toggle').textContent=el.hidden?'Show controls':'Hide controls'};

function valid(x,z,r=.48){return x>-23+r&&x<23-r&&z>-8+r&&z<55-r&&!walls.some(([a,b,w,l])=>Math.abs(x-a)<w/2+r&&Math.abs(z-b)<l/2+r)}
function move(o,x,z,r=.48){if(valid(x,o.z,r))o.x=x;if(valid(o.x,z,r))o.z=z}
function clear(a,b){let n=Math.ceil(dist(a,b)/.2);for(let i=1;i<=n;i++)if(!valid(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n,.03))return false;return true}
function damage(e,n,who){if(e.hp>0){e.hp-=n;if(e.hp<=0)who.kills++}}
const controllerStatus=document.querySelector('#controller-status');
let lastControllerStatus='';
function readController(){
  let pad=null, unavailable=false;
  try {
    if(typeof navigator.getGamepads!=='function') unavailable=true;
    else pad=Array.from(navigator.getGamepads()).find(p=>p?.connected)||null;
  } catch { unavailable=true }
  const state=pad?'connected':unavailable?'unsupported':'disconnected';
  const label=pad?'Controller connected'+(pad.mapping==='standard'?'':' (non-standard mapping)'):unavailable?'Controller API unavailable':'No controller detected — press a controller button';
  const detail=pad?.id||'';
  const signature=state+label+detail;
  if(signature!==lastControllerStatus){
    lastControllerStatus=signature;
    controllerStatus.dataset.state=state;
    controllerStatus.querySelector('span').textContent=label;
    controllerStatus.title=detail;
  }
  return pad;
}
function update(dt){let pad=readController(),b=i=>!!pad?.buttons[i]?.pressed,edge=i=>b(i)&&!old[i],axis=i=>Math.abs(pad?.axes[i]||0)>.16?pad.axes[i]:0,k=s=>!!keys[s]||touchKeys.has(s),tap=s=>k(s)&&!prev[s];if(edge(9)||tap('escape'))paused=!paused;if(over&&edge(0))reset();
if(!paused&&!over){time+=dt;if(edge(11)||tap('r'))lock=!lock;let aimX=axis(2),aimZ=-axis(3);if(Math.hypot(aimX,aimZ)>.2&&!lock&&!p.atk)p.face=Math.atan2(aimX,aimZ);let target=en.filter(e=>e.hp>0).sort((a,b)=>dist(a,p)-dist(b,p))[0];if(lock&&target&&dist(target,p)<18){p.face=Math.atan2(target.x-p.x,target.z-p.z);}
let x=axis(0)+joy.x+Number(k('d'))-Number(k('a')),z=-axis(1)-joy.y+Number(k('w'))-Number(k('s')),m=Math.max(1,Math.hypot(x,z));x/=m;z/=m;let dx=x*Math.cos(yaw)+z*Math.sin(yaw),dz=z*Math.cos(yaw)-x*Math.sin(yaw);p.atk=Math.max(0,p.atk-dt);p.dodge=Math.max(0,p.dodge-dt);let block=b(6)||k('q'),sprint=(b(10)||k('control'))&&p.st>1,speed=block?2.3:sprint?8:5.2;if(Math.hypot(dx,dz)>.08&&!lock&&!p.atk&&!p.dodge&&Math.hypot(aimX,aimZ)<.2&&cameraPointer===null)p.face=Math.atan2(dx,dz);if((edge(1)||tap('shift'))&&p.st>=22&&!p.dodge){p.dodge=.32;p.st-=22;p.atk=0}if((edge(0)||tap(' '))&&p.y===0)p.vy=5.8;p.vy-=15*dt;p.y=Math.max(0,p.y+p.vy*dt);if(!p.y)p.vy=0;if(p.dodge){dx=Math.sin(p.face);dz=Math.cos(p.face);speed=12}else if(p.atk)speed*=.25;move(p,p.x+dx*speed*dt,p.z+dz*speed*dt);p.st=Math.max(0,Math.min(100,p.st+(sprint?-16:block?0:23)*dt));
let heavy=edge(7)||tap('k');if((heavy||edge(5)||tap('j'))&&!p.atk&&!p.dodge&&p.st>=(heavy?28:12)){p.st-=heavy?28:12;p.atk=heavy?.58:.32;for(let e of en)if(e.hp>0&&dist(e,p)<(heavy?3.5:2.8)&&Math.abs(angle(Math.atan2(e.x-p.x,e.z-p.z)-p.face))<1.5&&clear(p,e)){damage(e,heavy?60:34,p);e.wind=0;e.cd=.7}}
let near=en.filter(e=>e.hp>0&&dist(e,p)<12&&dist(e,d)<15).sort((a,b)=>dist(a,p)-dist(b,p)),e=lock&&near.includes(target)?target:near[0],a=p.face,anchor={x:p.x+Math.cos(a)*2.1-Math.sin(a)*1.6,z:p.z-Math.sin(a)*2.1-Math.cos(a)*1.6};if(!valid(anchor.x,anchor.z,.35))anchor=p;let l=dist(d,anchor);if(l>20){d.x=p.x;d.z=p.z}else if(l>.18){let a=Math.atan2(anchor.x-d.x,anchor.z-d.z),step=Math.min(l,(l>5?11:6.5)*dt);for(let off of [0,.6,-.6,1.2,-1.2,1.9,-1.9]){let x=d.x+Math.sin(a+off)*step,z=d.z+Math.cos(a+off)*step;if(valid(x,z,.35)){d.x=x;d.z=z;break}}}d.y=2.25+Math.sin(time*3.8)*.16+p.y*.3;d.cd-=dt;d.state=dist(d,p)>7?'RETURNING':e?'ENGAGING':'FOLLOWING';if(e&&dist(d,p)<7){d.face=Math.atan2(e.x-d.x,e.z-d.z);if(d.cd<=0&&clear(d,e)){let dx=e.x-d.x,dz=e.z-d.z,dy=1.1-d.y,n=Math.hypot(dx,dy,dz);bul.push({x:d.x,y:d.y,z:d.z,vx:dx/n*28,vy:dy/n*28,vz:dz/n*28,t:.9});d.cd=.5}}for(let b of bul){let old={x:b.x,z:b.z};b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;b.t-=dt;if(!clear(old,b)){b.t=0;continue}for(let e of en)if(e.hp>0&&dist(b,e)<.65&&b.y>.2&&b.y<2.1){damage(e,10,d);b.t=0;break}}bul=bul.filter(b=>b.t>0);
for(let e of en){if(e.hp<=0)continue;e.cd-=dt;let l=dist(e,p);e.face=Math.atan2(p.x-e.x,p.z-e.z);if(e.wind>0){e.wind-=dt;if(e.wind<=0){e.cd=1.5;if(l<2.8&&!p.dodge&&p.y<.8&&clear(e,p)){if(block&&p.st>=10)p.st-=10;else p.hp-=18}}}else if(l<2.3&&e.cd<=0)e.wind=.65;else if(l<12&&l>1.8)move(e,e.x+Math.sin(e.face)*dt*2.3,e.z+Math.cos(e.face)*dt*2.3)}
for(let a of cores)if(dist(a,p)<1.5)a.taken=true;if(p.hp<=0)over='SIGNAL LOST';else if(cores.every(a=>a.taken)&&dist(p,{x:0,z:52})<2.8)over='MISSION COMPLETE'}
old=Array.from({length:17},(_,i)=>b(i));Object.keys(prev).forEach(k=>prev[k]=false);Object.assign(prev,keys);touchKeys.forEach(k=>prev[k]=true);hud.textContent='ECHO FRONTIER | HP '+Math.max(0,Math.round(p.hp))+' | Stamina '+Math.round(p.st)+' | Cores '+cores.filter(a=>a.taken).length+'/3 | ECHO-01 '+d.state+' | Kills '+p.kills+'/'+d.kills+(lock?' | LOCKED':'')}
function project(x,y,z){let dx=x-cam.x,dz=z-cam.z;return {x:480+dx*24,y:300-dz*24-y*8,s:24}}
function poly(v,color,stroke){let q=v.map(a=>project(...a));if(q.some(a=>!a))return;g.beginPath();q.forEach((a,i)=>i?g.lineTo(a.x,a.y):g.moveTo(a.x,a.y));g.closePath();g.fillStyle=color;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=1;g.stroke()}}
function line(a,b,color,w=1){let u=project(...a),v=project(...b);if(!u||!v)return;g.strokeStyle=color;g.lineWidth=w;g.beginPath();g.moveTo(u.x,u.y);g.lineTo(v.x,v.y);g.stroke()}
function cube(x,y,z,w,h,l,col,rot=0){let v=[[-w/2,0,-l/2],[w/2,0,-l/2],[w/2,0,l/2],[-w/2,0,l/2],[-w/2,h,-l/2],[w/2,h,-l/2],[w/2,h,l/2],[-w/2,h,l/2]].map(([a,b,c])=>[x+a*Math.cos(rot)+c*Math.sin(rot),y+b,z+c*Math.cos(rot)-a*Math.sin(rot)]);[[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7],[4,5,6,7]].map((f,i)=>({f,i,depth:f.reduce((s,j)=>s+v[j][0]*Math.sin(yaw)+v[j][2]*Math.cos(yaw),0)})).sort((a,b)=>b.depth-a.depth).forEach(o=>poly(o.f.map(j=>v[j]),col[o.i%col.length]))}
function glow(x,y,z,color,r){let q=project(x,y,z);if(!q)return;let rad=Math.min(400,Math.max(1,q.s*r)),gr=g.createRadialGradient(q.x,q.y,0,q.x,q.y,rad);gr.addColorStop(0,color);gr.addColorStop(1,'transparent');g.fillStyle=gr;g.fillRect(q.x-rad,q.y-rad,rad*2,rad*2)}
const steel=['#426777','#294657','#395869','#263f52','#7798a2'];
function robot(o,enemy){let y=o.y||0,a=o.face,col=enemy?[o.wind>0?'#e89b59':'#a34f59','#442e40','#a34f59','#442e40','#ffab70']:['#398da0','#223e59','#398da0','#223e59','#b2eee5'];for(let side of [-1,1]){cube(o.x+Math.cos(a)*side*.24,y,o.z-Math.sin(a)*side*.24,.31,.7,.34,col,a);cube(o.x+Math.cos(a)*side*.61,y+.72,o.z-Math.sin(a)*side*.61,.28,.76,.3,col,a)}cube(o.x,y+.7,o.z,.88,.83,.52,col,a);cube(o.x,y+1.53,o.z,.58,.47,.54,col,a);glow(o.x,y+1.78,o.z,enemy?'#ff673c':'#64fff3',.28);if(!enemy){let t=a+(p.atk?Math.sin(p.atk*7)*2:.7),x=o.x+Math.cos(a)*.65,z=o.z-Math.sin(a)*.65;line([x,y+1,z],[x+Math.sin(t)*1.5,y+1.6,z+Math.cos(t)*1.5],'#43e4df',8)}else{let q=project(o.x,2.4,o.z);if(q){g.fillStyle='#ed7779';g.fillRect(q.x-20,q.y,40*o.hp/100,4)}}}
function draw(){cam={x:p.x,z:p.z,y:0};g.fillStyle='#263e4a';g.fillRect(0,0,960,600);for(let x=-28;x<28;x+=4)for(let z=-12;z<60;z+=4)poly([[x,0,z],[x+4,0,z],[x+4,0,z+4],[x,0,z+4]],((x+z)/4)%2===0?'#3d5965':'#405e69','#526c77');let objects=walls.map(w=>({x:w[0],z:w[1],draw:()=>cube(w[0],0,w[1],w[2],w[4],w[3],steel)}));for(let e of en)if(e.hp>0)objects.push({...e,draw:()=>robot(e,true)});for(let a of cores)if(!a.taken)objects.push({...a,draw:()=>{cube(a.x,0,a.z,1.3,.35,1.3,steel);glow(a.x,1.3,a.z,'#38ffe6',.8);cube(a.x,1,a.z,.45,.6,.45,['#a4fff2'],time)}});objects.push({...p,draw:()=>robot(p,false)},{...d,draw:()=>{cube(d.x,d.y-.25,d.z,.78,.5,.75,steel,d.face);for(let side of [-1,1]){let x=d.x+Math.cos(d.face)*side*.56,z=d.z-Math.sin(d.face)*side*.56;cube(x,d.y-.16,z,.32,.28,.8,steel,d.face);glow(x,d.y-.25,z,'#4bffe4aa',.4)}glow(d.x,d.y,d.z,'#5affdf',.3)}},{x:0,z:52,draw:()=>{for(let side of [-1,1])cube(side*2.5,0,52,.9,5,1.2,steel);cube(0,4.7,52,5.9,.7,1.2,steel);line([-2,4.4,51.3],[2,4.4,51.3],cores.every(a=>a.taken)?'#5affcf':'#f2a35d',5)}});objects.sort((a,b)=>b.z-a.z).forEach(o=>o.draw());for(let b of bul)line([b.x,b.y,b.z],[b.x-b.vx*.028,b.y-b.vy*.028,b.z-b.vz*.028],'#ffd47d',3);g.fillStyle='#071522bb';g.fillRect(810,8,130,140);function dot(o,color){g.fillStyle=color;g.beginPath();g.arc(875+o.x*2,128-o.z*2,3,0,7);g.fill()}en.filter(e=>e.hp>0).forEach(e=>dot(e,'#ff857b'));cores.filter(a=>!a.taken).forEach(a=>dot(a,'#67ffdc'));dot(d,'#70c8ff');dot(p,'white');dot({x:0,z:52},'#e9b264');if(over||paused){g.fillStyle='#081522cc';g.fillRect(0,0,960,600);g.fillStyle='white';g.font='bold 36px system-ui';g.textAlign='center';g.fillText(over||'PAUSED',480,300);g.textAlign='left'}}
function loop(t){let dt=Math.min(.04,(t-last)/1000||.016);last=t;update(dt);draw();requestAnimationFrame(loop)}requestAnimationFrame(loop);
