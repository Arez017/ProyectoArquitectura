// NUEVO v7: una persona camina por el cuarto elegido. CAMBIO v40: también por el depósito, entrando por la puerta chica.
// Busca el camino más cómodo esquivando muros y muebles (donde estén ahora), y mide los pasos angostos.
const CUERPO=.22,COSTADO=.13,COMODO=.6,VEL=1,PASO=.05;
let cam1='u4',ruta=null,sAct=0,espera=0,iPar=0,pausa=true,verComo='seguir',hum=null,hojasP=[],extras=[],angCuerpo=0,angCam=0,tAnt=0,fase=0;
SC.add(new THREE.HemisphereLight(0xffffff,0x8a8f98,.85));{const l=new THREE.DirectionalLight(0xffffff,.45);l.position.set(5,12,8);SC.add(l)}
const ART={cama:'la cama',ropero:'el ropero',comoda:'la cómoda',mesa:'la mesa',silla:'la silla',cocina:'el mesón',sofa:'el sofá',refri:'el refrigerador',tv:'la TV',velador:'el velador'};

// Todo lo que estorba, como rectángulos en metros. Las puertas no cuentan: se abren al pasar
// CAMBIO v40: en el depósito la puerta grande está cerrada y estorba; la chica queda abierta a 135°. A 90° deja solo 37 cm hasta el muro diagonal
const CHICA=.75*Math.PI,enDeposito=k=>k=='d'&&data().porton;
function estorbos(k){const D=data(),o=[],t=.06;
 if(enDeposito(k)){const p=D.porton,[a,b]=p.chica,y=(p.y0+p.y1)/2;o.push([p.x0,p.y0,a,p.y1,'la puerta grande'],[b,p.y0,p.x1,p.y1,'la puerta grande']);for(let i=1;i<=30;i++){const r=(b-a)*i/30,x=a+r*Math.cos(CHICA),v=y+r*Math.sin(CHICA);o.push([x-.025,v-.025,x+.025,v+.025,'la puerta chica'])}}
 for(const [x0,y0,x1,y1,op] of D.walls){const h=x0!=x1,a=Math.min(h?x0:y0,h?x1:y1)-(h?t:0),b=Math.max(h?x0:y0,h?x1:y1)+(h?t:0);let q=a;
  const m=(s,e)=>{if(e-s>.001)o.push(h?[s,y0-t,e,y0+t,'el muro']:[x0-t,s,x0+t,e,'el muro'])};
  for(const [s,e,z0] of op.filter(p=>p[2]==0).sort((m,n)=>m[0]-n[0])){m(q,s);q=e}m(q,b)}
 if(D.diagonal)for(let q=0;q<25;q++){const x=3.41-.97*q/24,y=.46+.97*q/24;o.push([x-.0425,y-.0425,x+.0425,y+.0425,'el muro'])}// CAMBIO v23: muro diagonal
 for(const c of D.columnas||[])o.push([...c,'la columna']);// CAMBIO v15
 for(const f of D.fix){if(f.n=='lavaplatos')o.push([...f.r,'el lavaplatos']);
  if(f.c){const r=[f.c[0]-f.rx,f.c[1]-f.ry,f.c[0]+f.rx,f.c[1]+f.ry],k=f.tank||r;o.push([Math.min(r[0],k[0]),Math.min(r[1],k[1]),Math.max(r[2],k[2]),Math.max(r[3],k[3]),'el '+f.n])}}
 for(const f of furn){let w=f.w||KIT[f.type][1],d=f.d||KIT[f.type][3];if(f.r%2)[w,d]=[d,w];o.push([f.x-w/2,f.y-d/2,f.x+w/2,f.y+d/2,ART[f.type]||'un mueble'])}
 return o}
const lejos=(o,x,y)=>{let m=9;for(const r of o){const a=Math.max(r[0]-x,0,x-r[2]),b=Math.max(r[1]-y,0,y-r[3]),d=Math.hypot(a,b);if(d<m)m=d}return m};
// Distancia en línea recta hasta el primer estorbo
function rayo(o,x,y,a){const c=Math.cos(a),s=Math.sin(a);let m=2,n='';for(const r of o){let t0=0,t1=m,ok=1;for(const [p,d,l,h] of [[x,c,r[0],r[2]],[y,s,r[1],r[3]]]){if(Math.abs(d)<1e-9){if(p<l||p>h)ok=0;continue}let u=(l-p)/d,v=(h-p)/d;if(u>v)[u,v]=[v,u];t0=Math.max(t0,u);t1=Math.min(t1,v)}if(ok&&t0<=t1&&t0<m){m=t0;n=r[4]}}return [m,n]}

// Recorrido: paradas dentro del cuarto, medidas desde su muro exterior (u) y desde su fondo (v)
function paradas(k){
 // CAMBIO v40: vuelta por el depósito: la luz, su tablero y las 4 tomas, hasta el fondo
 if(enDeposito(k)){const E=(t,n)=>data().elec.find(e=>e.room=='Depósito'&&e.t==t&&(!n||e.n==n)).p,f=(n,[x,y],p=1.1)=>({n,x:x>1.25?x-.55:x+.55,y,mx:x,my:y,p}),c=data().porton.chica,m=(c[0]+c[1])/2;
  return [{n:'Entra por la puerta chica',x:m-.15,y:.85,p:0},f('Interruptor de la luz',E('interruptor'),.8),f('Tablero del depósito',E('tablero')),f('Toma T3',E('toma','T3')),f('Fondo, toma T4',E('toma','T4')),f('Toma T2',E('toma','T2')),f('Toma T1',E('toma','T1')),{n:'Sale por la puerta chica',x:m,y:-.5,p:.6}]}
 const l=k=='u1'||k=='u3',t=k=='u1'||k=='u2',U=u=>cx+(l?u:7.5-u),W=v=>t?10-v:v,p=(n,u,v,mu,mv)=>({n,x:U(u),y:W(v),mx:U(mu),my:W(mv),p:1.3});
 return [{n:'Entra por el pasillo',x:3.51+cx,y:.7,p:0},{...p('Entra al cuarto',2.3,2.72,1,2.72),p:.5},k=='u3'&&data().diagonal?p('Dormitorio, junto a la cómoda',.815,2.2,.3,2.2):p('Dormitorio, junto a la cómoda',2.18,1,2.7,1),p('Mesón de cocina',.73,3.55,.2,3.55),p('Lavaplatos',1,4.3,1,4.8),p('Baño: lavamanos',2.22,3.5,2.8,3.5),p('Ducha',2.5,4.6,2.5,4),{n:'Sale',x:3.51+cx,y:-.5,p:.6}]}

function calcular(k){const dep=enDeposito(k),o=estorbos(k),r=ROOMS[k].r,p=dep?[0,0,3.25,10]:ROOMS.p.r,X0=Math.min(r[0],p[0]),Y0=-.8,nx=Math.round((Math.max(r[2],p[2])-X0)/PASO)+1,ny=Math.round((10-Y0)/PASO)+1,N=nx*ny,dist=new Float32Array(N);
 const px=i=>X0+(i%nx)*PASO,py=i=>Y0+Math.floor(i/nx)*PASO;for(let i=0;i<N;i++)dist[i]=lejos(o,px(i),py(i));
 const cerca=(x,y)=>{let b=-1,m=9;for(let i=0;i<N;i++)if(dist[i]>=COSTADO){const d=Math.hypot(px(i)-x,py(i)-y);if(d<m){m=d;b=i}}return b};
 // Dijkstra: pasar apretado cuesta mucho más que dar la vuelta
 function desde(s){const g=new Float64Array(N).fill(1e9),de=new Int32Array(N).fill(-1),H=[[0,s]];g[s]=0;
  const sube=v=>{H.push(v);let i=H.length-1;while(i){const q=i-1>>1;if(H[q][0]<=H[i][0])break;[H[q],H[i]]=[H[i],H[q]];i=q}},baja=()=>{const a=H[0],z=H.pop();if(H.length){H[0]=z;let i=0;for(;;){let m=i,l=2*i+1;if(l<H.length&&H[l][0]<H[m][0])m=l;if(l+1<H.length&&H[l+1][0]<H[m][0])m=l+1;if(m==i)break;[H[m],H[i]]=[H[i],H[m]];i=m}}return a};
  while(H.length){const [c,i]=baja();if(c>g[i])continue;const ix=i%nx;for(let dy=-1;dy<2;dy++)for(let dx=-1;dx<2;dx++){if(!dx&&!dy||ix+dx<0||ix+dx>=nx)continue;const j=i+dx+dy*nx;if(j<0||j>=N||dist[j]<COSTADO)continue;
   const d=dist[j],n=c+Math.hypot(dx,dy)*PASO*(1+(d<CUERPO?8:0)+Math.max(0,.4-d)*5);if(n<g[j]){g[j]=n;de[j]=i;sube([n,j])}}}
  return {g,de}}
 let s=cerca(dep?(dep.chica[0]+dep.chica[1])/2:3.51+cx,-.5),P=[[px(s),py(s)]];const hitos=[],faltan=[];
 for(const q of paradas(k)){const {g,de}=desde(s);let b=-1,m=.35;for(let i=0;i<N;i++)if(g[i]<1e9){const d=Math.hypot(px(i)-q.x,py(i)-q.y);if(d<m){m=d;b=i}}
  if(b<0){faltan.push(q.n);continue}const c=[];for(let i=b;i>=0&&i!=s;i=de[i])c.push([px(i),py(i)]);c.reverse();
  // suaviza las esquinas sin meterse en los muebles
  const t=[P[P.length-1],...c],u=t.map((_,i)=>{if(!i||i==t.length-1)return t[i];const w=Math.min(4,i,t.length-1-i);let x=0,y=0;for(let j=-w;j<=w;j++){x+=t[i+j][0];y+=t[i+j][1]}x/=2*w+1;y/=2*w+1;return lejos(o,x,y)>=Math.min(CUERPO,lejos(o,...t[i]))-.005?[x,y]:t[i]});
  P.push(...u.slice(1));hitos.push({...q,i:P.length-1});s=b}
 const L=[0];for(let i=1;i<P.length;i++)L.push(L[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));hitos.forEach(h=>h.s=L[h.i]);
 // ancho libre en cada punto, de lado a lado del camino
 const ancho=P.map(([x,y],i)=>{if(y<.1||lejos(o,x,y)>COMODO/2+.02)return [9];const a=P[Math.max(0,i-2)],b=P[Math.min(P.length-1,i+2)],h=Math.atan2(b[1]-a[1],b[0]-a[0]);let m=[9];
  for(let g=-40;g<=40;g+=10){const t=h+Math.PI/2+g*Math.PI/180,l=rayo(o,x,y,t),r=rayo(o,x,y,t+Math.PI),w=l[0]+r[0];if(w<m[0]&&l[1]!=r[1])m=[w,l[1],r[1]]}return m});
 const ang={};ancho.forEach((a,i)=>{if(a[0]>=COMODO)return;const k=[a[1],a[2]].sort().join(' y ');if(!ang[k]||a[0]<ang[k].w)ang[k]={w:a[0],x:P[i][0],y:P[i][1]}});
 return {k,P,L,hitos,faltan,ancho:ancho.map(a=>a[0]),ang:Object.entries(ang).sort((a,b)=>a[1].w-b[1].w),largo:L[L.length-1],o}}

const cmt=w=>Math.round(w*100)+' cm';
function persona(){const g=new THREE.Group(),m=c=>new THREE.MeshLambertMaterial({color:c}),pz=(geo,c,x,y,z,sx=1,sy=1,sz=1,p=g)=>{const q=new THREE.Mesh(geo,m(c));q.position.set(x,y,z);q.scale.set(sx,sy,sz);p.add(q);return q},E=new THREE.SphereGeometry(1,20,16),B=new THREE.BoxGeometry(1,1,1);
 pz(E,0xd1342f,0,1.16,0,.125,.31,.2);pz(E,0x22324d,0,.9,0,.12,.14,.17);pz(E,0xc68b5f,.01,1.57,0,.1,.125,.095);pz(E,0x2a1c14,-.02,1.61,0,.105,.105,.1);
 pz(E,0xd1342f,0,1.38,0,.1,.08,.24);
 const miembro=(y,z,l,r,c,pie)=>{const q=new THREE.Group();q.position.set(0,y,z);pz(new THREE.CylinderGeometry(r,r*.8,l,12),c,0,-l/2,0,1,1,1,q);if(pie)pz(B,0x1b1b1b,.05,-l+.03,0,.24,.08,.09,q);else pz(E,0xc68b5f,0,-l,0,.045,.05,.04,q);g.add(q);return q};
 g.userData={p:[miembro(.86,.085,.82,.07,0x22324d,1),miembro(.86,-.085,.82,.07,0x22324d,1)],b:[miembro(1.38,.215,.55,.045,0xd1342f),miembro(1.38,-.215,.55,.045,0xd1342f)]};
 const s=new THREE.Mesh(new THREE.CircleGeometry(.26,24),new THREE.MeshBasicMaterial({color:0,transparent:true,opacity:.25,depthWrite:false}));s.rotation.x=-Math.PI/2;s.position.y=.025;g.add(s);return g}

// Huellas en el piso, puertas que se abren y carteles de los pasos angostos
function montar(){const q=new THREE.CircleGeometry(.045,12),a=new THREE.MeshBasicMaterial({color:0x1553b7}),b=new THREE.MeshBasicMaterial({color:0xc0392b});let u=-1;
 ruta.P.forEach((p,i)=>{if(ruta.L[i]-u<.2)return;u=ruta.L[i];const m=new THREE.Mesh(q,ruta.ancho[i]<COMODO?b:a);m.rotation.x=-Math.PI/2;m.position.set(p[0]-5,.03,5-p[1]);S.add(m);extras.push(m)});
 for(const [n,g] of ruta.ang){const t=tag('Paso de '+cmt(g.w),g.x,g.y,.05,0);t.cam=1;t.e.classList.add('ang')}
 const mad=muros[1];for(const g of Object.values(groups))g.children.forEach(m=>{if(m.material==mad)m.visible=false});
 for(const d of data().doors){if(d.t=='batiente'){const g=new THREE.Group(),L=Math.hypot(d.ex-d.hx,d.ey-d.hy),h=new THREE.Mesh(new THREE.BoxGeometry(L,2.02,.04),mad);h.position.set(L/2,1.02,0);g.add(h);g.position.set(d.hx-5,0,5-d.hy);S.add(g);extras.push(g);
   const c=Math.atan2(d.ey-d.hy,d.ex-d.hx);let v=Math.atan2(d.oy-d.hy,d.ox-d.hx)-c;v=(v+3*Math.PI)%(2*Math.PI)-Math.PI;const mx=(d.hx+d.ex)/2,my=(d.hy+d.ey)/2,cr=[];ruta.P.forEach((p,i)=>{if(Math.hypot(p[0]-mx,p[1]-my)<.3)cr.push(ruta.L[i])});hojasP.push({g,c,v,f:0,cr})}
  }
 // CAMBIO v14: la corrediza del baño se abre al llegar y se cierra al pasar
 for(const q of banos){q.cr=[];ruta.P.forEach((p,i)=>{if(Math.hypot(p[0]-q.x,p[1]-q.y)<.3)q.cr.push(ruta.L[i])});abreBano(q,0)}
 // CAMBIO v40: la puerta chica se abre al llegar y se cierra cuando la persona ya está lejos de la hoja. La grande queda cerrada
 chicaCr=null;const dp=enDeposito(ruta.k);if(dp){abre=meta=chica=metaC=0;moverPorton();chicaCr=[];ruta.P.forEach((p,i)=>{if(Math.abs(p[1]-(dp.y0+dp.y1)/2)<.06)chicaCr.push(ruta.L[i])});chicaF=0;
  // el tablero, el interruptor y las tomas se ven con su nombre mientras dura la caminata
  const F={tablero:[.1,.44,.3,0x2b3140,'Tablero'],toma:[.05,.17,.13,0x0068b8,'Toma '],interruptor:[.05,.13,.09,0xf4f6f8,'Interruptor']};
  for(const e of data().elec)if(e.room=='Depósito'&&F[e.t]){const [a,h,w,c,n]=F[e.t],[x,y,z]=e.p,m=new THREE.Mesh(new THREE.BoxGeometry(a,h,w),M(c));m.position.set(x-5,z,5-y);S.add(m);extras.push(m);const t=tag(n+(e.t=='toma'?e.n:''),x,y,z+h/2+.1,0);t.cam=t.fijo=1}}
 hum=persona();SC.add(hum)}
function desmontar(){extras.forEach(m=>S.remove(m));extras=[];hojasP=[];if(hum)SC.remove(hum);hum=null;moverBanos();if(chicaCr){chicaCr=null;moverPorton()}tags=tags.filter(t=>!t.cam||(t.e.remove(),false));for(const g of Object.values(groups))g.children.forEach(m=>{if(m.material==muros[1])m.visible=true})}

let chicaCr=null,chicaF=0;
let cieloAntes=0;// CAMBIO v26: al caminar se quita el cielo para ver a la persona; desde sus ojos se ve siempre
function parar(limpio){if(!andando)return;andando=false;if(cieloAntes){cieloDe.a=limpio?cieloAntes:1;cieloAntes=0;/* v28: al terminar se queda mirando el cuarto, sin el techo encima */if(mode=='b')$('ch').value=2.6}ojos=null;aviso='';desmontar();pausa=true;botones();if(!limpio){focus(cam1)}}
function resumen(){const r=ruta;if(!r){$('and-l').innerHTML=$('and-a').innerHTML='';return}
 $('and-l').innerHTML=paradas(r.k).map(p=>`<li${r.faltan.includes(p.n)?' class="no"':''}>${p.n}</li>`).join('');
 $('and-msg').textContent=r.faltan.length?`No llega a: ${r.faltan.join(', ')}. Algo le tapa el paso; mueve el mueble y se calcula de nuevo.`:`Recorre ${r.largo.toFixed(1).replace('.',',')} m y llega a todo.`;
 $('and-a').innerHTML=r.ang.length?`<div class="pend"><b>Pasos angostos, menos de 60 cm</b><ul>${r.ang.map(([n,g])=>`<li>Entre ${n}: ${cmt(g.w)}${g.w<2*CUERPO?', pasa de costado':''}</li>`).join('')}</ul></div>`:''}
function botones(){$('and-ir').textContent=!andando?'Empezar a caminar':pausa?'Seguir':'Pausar';$('and-ir').classList.toggle('on',!andando||pausa);$('and-fin').hidden=!andando;$('por').disabled=$('chi').disabled=andando&&cam1=='d';
 for(const [id,v] of [['and-c',cam1],['and-v',verComo]])for(const b of $(id).children){b.classList.toggle('on',b.dataset.k==v);b.setAttribute('aria-pressed',b.dataset.k==v)}}
function empezar(){if(andando)desmontar();if(hayCielo()){const v=cieloDe.a;ponerCielo(0);cieloAntes=v}if(+$('ex').value){$('ex').value=0;meshes.forEach(place)}solo=false;sel=null;tocado='';room='all';andando=true;pausa=false;ruta=calcular(cam1);sAct=espera=iPar=fase=0;angCuerpo=angCam=Math.PI/2;
 apply();montar();resumen();ui();botones();mirar();tAnt=0;requestAnimationFrame(andar)}
function mirar(){if(!andando)return;ojos=verComo=='ojos'?{x:0,y:0,a:angCam}:null;if(verComo=='todo'){cam.t.set(0,.5,0);cam.r=21;cam.e=1.1}else if(verComo=='seguir'){cam.r=8;cam.e=1}colocar(0)}

const gira=(a,b,k)=>{let d=(b-a+3*Math.PI)%(2*Math.PI)-Math.PI;return a+d*k};
// Pone a la persona en el punto sAct del camino
function colocar(dt){const r=ruta;let i=1;while(i<r.L.length-1&&r.L[i]<sAct)i++;const a=r.P[i-1],b=r.P[i],f=Math.min(1,Math.max(0,(sAct-r.L[i-1])/((r.L[i]-r.L[i-1])||1))),x=a[0]+(b[0]-a[0])*f,y=a[1]+(b[1]-a[1])*f;
 const q=r.P[Math.min(r.P.length-1,i+4)],p=r.P[Math.max(0,i-2)],h=r.hitos[iPar],quieta=espera>0&&h,rumbo=quieta&&h.mx!=null?Math.atan2(h.my-y,h.mx-x):Math.atan2(q[1]-p[1],q[0]-p[0]),justo=!quieta&&r.ancho[i]<2*CUERPO;
 const k=1-Math.exp(-dt*7);angCam=gira(angCam,rumbo,1-Math.exp(-dt*3.5));angCuerpo=gira(angCuerpo,rumbo+(justo?Math.PI/2:0),k);
 hum.position.set(x-5,0,5-y);hum.rotation.y=angCuerpo;hum.visible=!ojos;
 const am=(quieta||pausa)?0:justo?.22:.5,s=Math.sin(fase)*am,u=hum.userData;u.p[0].rotation.z=s;u.p[1].rotation.z=-s;u.b[0].rotation.z=-s*.8;u.b[1].rotation.z=s*.8;
 for(const d of hojasP){const ab=d.cr.some(c=>sAct-c>-.95&&sAct-c<.75);d.f+=((ab?1:0)-d.f)*(1-Math.exp(-dt*6));d.g.rotation.y=d.c+d.v*d.f}
 for(const d of banos){const ab=d.cr.some(c=>sAct-c>-.95&&sAct-c<.6);abreBano(d,d.f+((ab?1:0)-d.f)*(1-Math.exp(-dt*6)))}
 if(chicaCr){const ab=chicaCr.some(c=>Math.abs(sAct-c)<2.2);chicaF+=((ab?1:0)-chicaF)*(1-Math.exp(-dt*6));hojita.rotation.y=CHICA*chicaF}
 if(ojos)ojos={x,y,a:angCam};else if(verComo=='seguir'){const v=dt?1-Math.exp(-dt*4):1;cam.t.x+=(x-5-cam.t.x)*v;cam.t.z+=(5-y-cam.t.z)*v;cam.t.y=.6}
 for(const t of tags)if(t.cam)t.oc=!t.fijo&&Math.hypot(t.x-x,t.y-y)<.7;
 const n=r.hitos[Math.min(iPar,r.hitos.length-1)];aviso=(pausa?'En pausa: ':'Caminando: ')+n.n[0].toLowerCase()+n.n.slice(1)+(justo?` · paso de ${cmt(r.ancho[i])}, va de costado`:'');
 const li=[...$('and-l').children],nombres=paradas(r.k).map(p=>p.n);li.forEach((e,j)=>e.classList.toggle('on',nombres[j]==n.n));draw()}
function andar(t){if(!andando)return;const dt=Math.min(.05,Math.max(0,(t-tAnt)/1000||0));tAnt=t;
 if(!pausa&&!drag){const h=ruta.hitos[iPar];if(espera>0){espera-=dt;if(espera<=0){iPar++;if(iPar>=ruta.hitos.length){parar();return}}}
  else if(h&&sAct>=h.s-.001){if(h.p)espera=h.p;else iPar++;if(iPar>=ruta.hitos.length){parar();return}}
  else{let i=1;while(i<ruta.L.length-1&&ruta.L[i]<sAct)i++;const v=VEL*(ruta.ancho[i]<2*CUERPO?.55:1);sAct=Math.min(h?h.s:ruta.largo,sAct+dt*v);fase+=dt*v*6.5}}
 colocar(dt);requestAnimationFrame(andar)}

buttons('and-c',{u1:'Cuarto 1',u2:'Cuarto 2',u3:'Cuarto 3',u4:'Cuarto 4',d:'Depósito'},k=>{cam1=k;if(andando)empezar();else{ruta=null;$('and-msg').textContent='';resumen();botones()}});
buttons('and-v',{seguir:'Seguirla',ojos:'Desde sus ojos',todo:'Ver todo'},k=>{verComo=k;botones();mirar()});
$('and-ir').onclick=()=>{if(!andando)return empezar();pausa=!pausa;botones()};
$('and-fin').onclick=()=>parar();
// Si cambias de plano o de vista se termina; si mueves un mueble, se calcula de nuevo
alConstruir=()=>parar(1);alMover=()=>{if(andando)empezar()};
botones();
