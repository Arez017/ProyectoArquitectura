const $=id=>document.getElementById(id),V=$('v');
const R=new THREE.WebGLRenderer({antialias:true,alpha:true});R.setPixelRatio(Math.min(devicePixelRatio,2));V.prepend(R.domElement);
const S=new THREE.Scene(),C=new THREE.PerspectiveCamera(40,1,.1,200);
S.add(new THREE.HemisphereLight(0xffffff,0x667788,.85));const dl=new THREE.DirectionalLight(0xffffff,.45);dl.position.set(5,12,8);S.add(dl);
const ROOMS={u1:{n:'Cuarto 1',r:[0,5,3,10]},u2:{n:'Cuarto 2',r:[4.5,5,7.5,10]},u3:{n:'Cuarto 3',r:[0,0,3,5]},u4:{n:'Cuarto 4',r:[4.5,0,7.5,5]},p:{n:'Pasillo',r:[3,0,4.5,10]},d:{n:'Depósito',r:[7.5,0,10,10]},patio:{n:'Patio',r:[0,-13,10,0]},all:{n:'Todo',r:[0,0,10,10]}};
const EX={u1:[-1,1],u2:[.6,1],u3:[-1,-1],u4:[.6,-1],p:[-.2,0],d:[1.6,0],patio:[0,-1.4]};
const MODES={a:'Distribución 2,90',b:'Distribución 2,30',e:'Eléctrico',f:'Fontanería'};
const KIT={cama:['Cama',1.5,.6,1.9,0x5b93d6],ropero:['Ropero',.5,1.8,1.5,0xf0a81e],mesa:['Mesa',.7,.72,.7,0x9c6b43],silla:['Silla',.4,.9,.4,0x8d949c],cocina:['Cocina',.5,.9,1.2,0xf2d675],sofa:['Sofá',1.4,.75,.7,0x4f9a7a],refri:['Refrigerador',.65,1.7,.65,0xdfe6ec],tv:['TV',1,1.1,.25,0x22262c]};
let mode='a',room='all',solo=false,sel=null,groups={},furn=[],meshes=[];
const mats={};const M=c=>mats[c]||(mats[c]=new THREE.MeshLambertMaterial({color:c,side:THREE.DoubleSide}));
function box(g,x0,y0,x1,y1,z0,z1,c){const m=new THREE.Mesh(new THREE.BoxGeometry(x1-x0,z1-z0,y1-y0),M(c));m.position.set((x0+x1)/2-5,(z0+z1)/2,5-(y0+y1)/2);g.add(m);return m}
function defaults(){const a=[],bd=mode=='b'?1.8:1.2;
 for(const k of ['u1','u2','u3','u4']){const l=k=='u1'||k=='u3',t=k<'u3';const X=u=>l?u:7.5-u,Y=v=>t?10-v:v;
  const f=(type,u,v,r=0)=>a.push({type,x:X(u),y:Y(v),r});
  f('cama',1.05,.95,1);f('ropero',2.65,.95);f('cocina',.35,(2.1+Math.max(5-bd-.15,2.8))/2);f('mesa',1.5,2.5);f('silla',2.2,2.55,1)}
 return a}
const key=()=>'mono3d-'+(mode=='b'?'b':'a');
function load(){try{const s=JSON.parse(localStorage.getItem(key()));if(Array.isArray(s))return s}catch(e){}return defaults()}
function save(){try{localStorage.setItem(key(),JSON.stringify(furn))}catch(e){}}
function roomAt(x,y){if(y<0)return 'patio';if(x>=7.5)return 'd';if(x>=3&&x<4.5)return 'p';return y>=5?(x<3?'u1':'u2'):(x<3?'u3':'u4')}
function build(){
 Object.values(groups).forEach(g=>S.remove(g));groups={};meshes=[];sel=null;
 for(const k in EX){groups[k]=new THREE.Group();S.add(groups[k])}
 const bd=mode=='b'?1.8:1.2,bw=mode=='b'?1.2:1.8,H=2.5,t=.06,W=0x9fb0cc,W2=0x7787a8;
 for(const k of ['u1','u2','u3','u4','p','d']){const g=groups[k],[x0,y0,x1,y1]=ROOMS[k].r;
  box(g,x0,y0,x1,y1,-.08,0,k=='p'?0xcfcfcf:k=='d'?0xbfc5ca:0xead9bd);
  const wx=(y,a,b)=>box(g,a,y-t,b,y+t,0,H,W),wy=(x,a,b)=>box(g,x-t,a,x+t,b,0,H,W);
  if(k=='p'){wx(10-t,3,4.5);continue}
  if(k=='d'){wx(10-t,7.5,10);wx(t,7.5,8);wx(t,9.6,10);wy(7.5+t,0,10);wy(10-t,0,10);continue}
  const l=x0==0,top=y0==5,outer=l?t:7.5-t,inner=l?3-t:4.5+t;
  wy(outer,y0,y1);wx(y0+t,x0,x1);wx(y1-t,x0,x1);
  const d0=top?6.6:2.6;wy(inner,y0,d0);wy(inner,d0+.8,y1);
  box(g,inner-.08,top?8:1,inner+.08,top?9:2,.9,1.8,0xffd500);
  if(!top)box(g,x0+.9,-.02,x0+2.1,.14,.9,1.8,0xffd500);
  const X=u=>l?u:7.5-u,Y=v=>top?10-v:v,b=(u0,u1,v0,v1,z0,z1,c)=>box(g,Math.min(X(u0),X(u1)),Math.min(Y(v0),Y(v1)),Math.max(X(u0),X(u1)),Math.max(Y(v0),Y(v1)),z0,z1,c);
  const u=3-bw,v=5-bd;
  b(u,3,v,5,0,.012,0xaedbe8);b(u-.05,u+.05,v,5,0,H,W2);b(u+.75,3,v-.05,v+.05,0,H,W2);
  b(u+.12,u+.52,4.45,4.9,0,.45,0xffffff);b(u+.12,u+.52,4.8,4.94,.45,.85,0xeeeeee);b(2.5,2.9,4.45,4.9,.65,.82,0xffffff);b(2.5,2.65,v+.2,v+.35,2.05,2.2,0x666b75);
  if(mode=='e'){const cx=X(1.5),cy=top?8.4:1.6;
   for(const [px,py] of [[cx,cy],[X(2.1),top?5.9:4.1]]){box(g,px-.14,py-.14,px+.14,py+.14,2.32,2.55,0xffe128);box(g,Math.min(px,l?3:4.5),py-.02,Math.max(px,l?3:4.5),py+.02,2.52,2.56,0xf08214)}
   for(const vv of [.8,2.4])box(g,outer-.09,Y(vv)-.12,outer+.09,Y(vv)+.12,.3,.55,0x1c1c1c);
   box(g,inner-.1,top?6.0:3.6,inner+.1,top?6.35:3.95,.9,1.5,0xcc2a2a)}
  if(mode=='f'){const e=l?3:4.5;for(const [o,c] of [[.12,0x1e64dc],[-.12,0xf08214]]){const y=top?5.15+o:4.85+o;box(g,Math.min(X(1.4),e),y-.04,Math.max(X(1.4),e),y+.04,.08,.16,c)}}}
 if(mode=='e'){const p=groups.p,d=groups.d;box(p,3.73,.2,3.77,9.5,2.52,2.56,0xf08214);
  for(const y of [2.3,5,7.7])box(p,3.6,y-.15,3.9,y+.15,2.32,2.55,0xffe128);
  box(p,4.05,.05,4.45,.2,.8,1.7,0x333333);box(d,8.73,1.5,8.77,9.5,2.52,2.56,0xf08214);
  for(const y of [2,5,8])box(d,8.6,y-.15,8.9,y+.15,2.32,2.55,0xffe128)}
 if(mode=='f'){const q=groups.patio,p=groups.p,pipe=(g,a,b,c,d,col)=>box(g,a-.05,b-.05,c+.05,d+.05,.08,.18,col),B=0x1e64dc,O=0xf08214;
  pipe(p,3.6,0,3.6,5.3,B);pipe(p,3.95,0,3.95,5.3,O);
  box(q,0,-10,10,0,-.08,0,0xbfd4a8);box(q,-.5,-13.2,10.5,-10,-.08,0,0xc4c4c4);
  pipe(q,3.6,-11,3.6,0,B);pipe(q,3.95,-6,3.95,0,O);pipe(q,3.95,-6,7,-6,O);pipe(q,7.8,-10.6,7.8,-6.8,O);pipe(q,3.6,-12.6,8.6,-12.6,O);pipe(q,8.6,-12.6,8.6,-11.4,O);
  for(const y of [-2,-7,-11])box(q,3.25,y-.35,3.95,y+.35,0,.14,0x77777d);
  for(const y of [-6,-11.4]){const c=new THREE.Mesh(new THREE.CylinderGeometry(.9,.9,1.6,32),M(0x3c6ec8));c.position.set(2.8,.8,5-y);q.add(c)}}
 if(!groups.patio.children.length&&room=='patio')room='all';
 furn=load();furn.forEach(addMesh);ui();apply()}
function addMesh(f){const [,w,h,d,c]=KIT[f.type],m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshLambertMaterial({color:c}));
 const edge=new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry),new THREE.LineBasicMaterial({color:0x222233}));m.add(edge);
 if(f.type=='cama'){const p=new THREE.Mesh(new THREE.BoxGeometry(w-.2,.12,.4),M(0xffffff));p.position.set(0,h/2+.05,-d/2+.3);m.add(p)}
 m.userData={f,h};meshes.push(m);place(m);return m}
function off(k){const e=+$('ex').value,o=EX[k]||[0,0];return [o[0]*e,o[1]*e]}
function place(m){const f=m.userData.f,k=roomAt(f.x,f.y),o=off(k);groups[k].add(m);
 m.position.set(f.x-5,m.userData.h/2+.02,5-f.y);m.rotation.y=(f.r||0)*Math.PI/2}
function apply(){
 for(const k in groups){const o=off(k);groups[k].position.set(o[0],0,-o[1]);groups[k].visible=!(solo&&room!='all')||k==room}
 R.clippingPlanes=[new THREE.Plane(new THREE.Vector3(0,-1,0),+$('ch').value),new THREE.Plane(new THREE.Vector3(0,0,-1),+$('cz').value==0?99:5-+$('cz').value),new THREE.Plane(new THREE.Vector3(-1,0,0),+$('cx').value==10?99:+$('cx').value-5)];draw()}
const cam={t:new THREE.Vector3(),r:19,a:.5,e:.95};
function focus(k){room=k;const [x0,y0,x1,y1]=ROOMS[k].r,o=off(k);cam.t.set((x0+x1)/2-5+o[0],.5,5-(y0+y1)/2-o[1]);
 cam.r=k=='all'?19:k=='patio'?21:k=='p'||k=='d'?15:9;if(mode=='f'&&k=='all'){cam.t.z=6;cam.r=33}ui();apply()}
function draw(){const s=Math.sin(cam.e),k=Math.max(1,1.1/C.aspect);C.position.set(cam.t.x+cam.r*k*Math.cos(cam.e)*Math.sin(cam.a),cam.t.y+cam.r*k*s,cam.t.z+cam.r*k*Math.cos(cam.e)*Math.cos(cam.a));
 C.lookAt(cam.t);meshes.forEach(m=>m.material.emissive.set(m==sel?0x884400:0));R.render(S,C);
 const [x0,y0,x1,y1]=ROOMS[room].r,n=v=>String(+v.toFixed(1)).replace('.',',');
 $('info').textContent=`${MODES[mode]} · ${ROOMS[room].n}: ${n(x1-x0)} × ${n(y1-y0)} m`+(sel?` · elegido: ${KIT[sel.userData.f.type][0]}`:'')}
function buttons(id,obj,fn){for(const k in obj){const b=document.createElement('button');b.textContent=obj[k];b.dataset.k=k;b.onclick=()=>fn(k);$(id).append(b)}}
function ui(){for(const [id,v] of [['modes',mode],['rooms',room]])for(const b of $(id).children)b.classList.toggle('on',b.dataset.k==v);
 $('rooms').querySelector('[data-k=patio]').hidden=mode!='f';$('solo').classList.toggle('on',solo)}
buttons('modes',MODES,k=>{mode=k;build();focus(room)});
buttons('rooms',Object.fromEntries(Object.entries(ROOMS).map(([k,v])=>[k,v.n])),focus);
buttons('add',Object.fromEntries(Object.entries(KIT).map(([k,v])=>[k,v[0]])),type=>{const [x0,y0,x1,y1]=ROOMS[room=='all'?'u1':room].r,f={type,x:(x0+x1)/2,y:(y0+y1)/2,r:0};furn.push(f);sel=addMesh(f);save();draw()});
$('solo').onclick=()=>{solo=!solo;ui();apply()};
for(const i of ['ch','cz','cx'])$(i).oninput=apply;
$('ex').oninput=()=>{meshes.forEach(place);focus(room)};
$('top').onclick=()=>{cam.a=0;cam.e=1.55;draw()};$('iso').onclick=()=>{cam.a=.5;cam.e=.95;draw()};
$('rot').onclick=()=>{if(!sel)return;const f=sel.userData.f;f.r=((f.r||0)+1)%4;place(sel);save();draw()};
$('del').onclick=()=>{if(!sel)return;furn.splice(furn.indexOf(sel.userData.f),1);meshes.splice(meshes.indexOf(sel),1);sel.parent.remove(sel);sel=null;save();draw()};
$('res').onclick=()=>{furn=defaults();save();build()};
const el=R.domElement,ray=new THREE.Raycaster(),P=new Map();let drag=null,pinch=0;
function cast(e){const b=el.getBoundingClientRect();ray.setFromCamera({x:(e.clientX-b.left)/b.width*2-1,y:1-(e.clientY-b.top)/b.height*2},C)}
function floor(){const v=new THREE.Vector3();return ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,1,0),0),v)}
el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);P.set(e.pointerId,[e.clientX,e.clientY]);pinch=0;
 if(P.size>1){drag=null;return}cast(e);const h=ray.intersectObjects(meshes.filter(m=>m.parent.visible))[0];
 if(h){sel=drag=h.object;draw()}else sel=null};
el.onpointermove=e=>{const p=P.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];P.set(e.pointerId,[e.clientX,e.clientY]);
 if(P.size>1){const [a,b]=[...P.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)cam.r=Math.min(45,Math.max(3,cam.r*pinch/d));pinch=d}
 else if(drag){cast(e);const v=floor();if(v){const f=drag.userData.f,o=off(roomAt(f.x,f.y)),s=n=>Math.round(n*10)/10;
   f.x=Math.min(9.8,Math.max(.2,s(v.x+5-o[0])));f.y=Math.min(9.8,Math.max(.2,s(5-v.z-o[1])));place(drag)}}
 else{cam.a-=dx*.008;cam.e=Math.min(1.55,Math.max(.1,cam.e+dy*.006))}draw()};
el.onpointerup=el.onpointercancel=e=>{P.delete(e.pointerId);if(drag)save();drag=null;pinch=0;draw()};
el.addEventListener('wheel',e=>{e.preventDefault();cam.r=Math.min(45,Math.max(3,cam.r*(e.deltaY>0?1.1:.9)));draw()},{passive:false});
new ResizeObserver(()=>{R.setSize(V.clientWidth,V.clientHeight);C.aspect=V.clientWidth/V.clientHeight||1;C.updateProjectionMatrix();draw()}).observe(V);
build();focus('all');
