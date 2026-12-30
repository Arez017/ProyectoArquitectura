const $=id=>document.getElementById(id),V=$('v');
const R=new THREE.WebGLRenderer({antialias:true,alpha:true});R.setPixelRatio(Math.min(devicePixelRatio,2));V.prepend(R.domElement);
const S=new THREE.Scene(),C=new THREE.PerspectiveCamera(40,1,.1,200);
S.add(new THREE.HemisphereLight(0xffffff,0x8a8f98,.72));const dl=new THREE.DirectionalLight(0xffffff,.38);dl.position.set(5,12,8);S.add(dl);
const ROOMS={u1:{n:'Cuarto 1',r:[0,5,3,10]},u2:{n:'Cuarto 2',r:[4.5,5,7.5,10]},u3:{n:'Cuarto 3',r:[0,0,3,5]},u4:{n:'Cuarto 4',r:[4.5,0,7.5,5]},p:{n:'Pasillo',r:[3,0,4.5,10]},d:{n:'Depósito',r:[7.5,0,10,10]},patio:{n:'Patio',r:[0,-13,10,0]},all:{n:'Todo',r:[0,0,10,10]}};
const EX={u1:[-1,1],u2:[.6,1],u3:[-1,-1],u4:[.6,-1],p:[-.2,0],d:[1.6,0],patio:[0,-1.4]};
// CAMBIO: nombres de los tres planos. Los modos internos siguen siendo a, b (distribuciones), e (eléctrico) y f (sanitario)
const MODES={a:'Plano arquitectónico 2,90',b:'Plano arquitectónico 2,30',e:'Plano eléctrico',f:'Plano sanitario'};
const DIST={a:'Dormitorio 2,90',b:'Dormitorio 2,30'},PLAN={a:'Arquitectónico',e:'Eléctrico',f:'Sanitario'},HASH={a:'arquitectonico',e:'electrico',f:'sanitario'};
// CAMBIO: capas de conexiones con el color que se usa en la maqueta y en el plano
const CAPAS={e:{acom:['Acometida, cable # 8 AWG','#c00000'],toma:['Tomacorrientes, cable 12 AWG','#0068b8'],ilum:['Iluminación, cable 14 AWG','#e68a00'],ducha:['Ducha, calibre por definir','#c2187a']},
 f:{agua:['Agua potable (naranja)','#f07a1a'],des:['Desagüe (azul)','#2f6fd0']}};
// CAMBIO: datos tal como los pasaron los especialistas, y lo que falta confirmar
const DATOS={a:{t:'Medidas',f:[['Baño','1,2 × 1,8 m'],['Dormitorio','2,9 × 3 m'],['Cocina comedor','1,2 × 2,1 m'],['Lavaplatos (aprox.)','0,98 × 0,42 m'],['Altura aproximada','2,50 m']]},
 b:{t:'Medidas',f:[['Baño','1,8 × 1,2 m'],['Dormitorio','2,3 × 3 m'],['Cocina comedor','0,70 × 3 m'],['Lavaplatos (aprox.)','1,05 × 0,42 m'],['Altura aproximada','2,50 m']],p:'Por confirmar con el arquitecto',l:['La lista dice dormitorio de 2,5 y la cota dice 2,30. Se dibujó con 2,30, que es la que suma los 5 m.']},
 e:{t:'Carga por monoambiente (220 V, 50 Hz)',f:[['Ducha eléctrica','5400 W'],['Hervidor','600 W'],['Tomacorriente 5','600 W'],['Iluminación 4','100 W'],['Cable acometida # 8 AWG','100 m'],['Cable tomacorrientes 12 AWG','300 m'],['Cable iluminación 14 AWG','200 m'],['Medidores','6']],p:'Por confirmar con el electricista',l:['El recorrido de los cables y el lugar de los tableros son referenciales.','Falta el calibre del cable de la ducha de 5400 W.','La lista pide 5 tomacorrientes y 4 luces por cuarto; el dibujo tiene 4 y 2.','El interruptor del dormitorio queda detrás del ropero.','El interruptor del pasillo se movió 0,5 m porque caía sobre una ventana.']},
 f:{t:'Recorrido',f:[['Agua potable','Red de EPSAS, 2 tanques, baños y lavaplatos'],['Desagüe','Baños y lavaplatos, 3 cajas, calle'],['Inodoro y lavamanos','4 juegos'],['Duchas eléctricas','4'],['Lavaplatos','4']],p:'Por confirmar con el plomero',l:['El largo del patio y los ramales a cada artefacto son referenciales.','El agua y el desagüe de los lavaplatos son referenciales: el plomero no los dibujó.','Falta el diámetro de los tubos.']}};
const KIT={cama:['Cama',1.5,.6,1.9,0x5b93d6],ropero:['Ropero',.5,1.8,1.5,0xf0a81e],mesa:['Mesa',.7,.72,.7,0x9c6b43],silla:['Silla',.4,.9,.4,0x8d949c],cocina:['Cocina',.5,.9,1.2,0xf2d675],sofa:['Sofá',1.4,.75,.7,0x4f9a7a],refri:['Refrigerador',.65,1.7,.65,0xdfe6ec],tv:['TV',1,1.1,.25,0x22262c],velador:['Velador',.45,.5,.4,0xb98a5a]};
let mode='a',room='all',solo=false,sel=null,groups={},furn=[],meshes=[],tags=[],puntos=[],paths=[],dots=[],muros=[],vista='m',fluye=false;
const capaOn={acom:1,toma:1,ilum:1,ducha:1,agua:1,des:1};
const mats={};const M=c=>mats[c]||(mats[c]=new THREE.MeshLambertMaterial({color:c,side:THREE.DoubleSide}));
function box(g,x0,y0,x1,y1,z0,z1,c){const m=new THREE.Mesh(new THREE.BoxGeometry(x1-x0,z1-z0,y1-y0),M(c));m.position.set((x0+x1)/2-5,(z0+z1)/2,5-(y0+y1)/2);g.add(m);return m}
// CAMBIO: los muebles salen del plano del arquitecto (modelo.js), con su tamaño y orientación
const data=()=>MODEL[mode=='b'?'B':'A'];
const TIPO={Cama:'cama',velador:'velador',Ropero:'ropero','Mesón':'cocina',silla:'silla'};
function defaults(){const a=[];for(const q of data().furn){const t=TIPO[q.n];if(!t)continue;
 const [x0,y0,x1,y1]=q.r,x=(x0+x1)/2,y=(y0+y1)/2,W=x1-x0,D=y1-y0,l=x<3.7,top=y>5;let r=0;
 if(t=='cama')r=W>D?(l?1:3):(top?0:2);
 a.push(r%2?{type:t,x,y,r,w:D,d:W}:{type:t,x,y,r,w:W,d:D})}
 return a}
const key=()=>'mono3d-v2-'+(mode=='b'?'b':'a');
function load(){try{const s=JSON.parse(localStorage.getItem(key()));if(Array.isArray(s))return s.filter(f=>KIT[f.type])}catch(e){}return defaults()}
function save(){try{localStorage.setItem(key(),JSON.stringify(furn))}catch(e){}}
function roomAt(x,y){if(y<0)return 'patio';if(x>=7.5)return 'd';if(x>=3&&x<4.5)return 'p';return y>=5?(x<3?'u1':'u2'):(x<3?'u3':'u4')}
// CAMBIO: la construcción usa modelo.js; cada pieza cae en el grupo de su ambiente para poder separarla
const m2=v=>v.toFixed(2).replace('.',',');
const G=(x,y)=>groups[roomAt(Math.min(9.99,Math.max(.01,x)),y<0?y:Math.min(9.99,y))];
function put(g,m,capa,txt){if(capa)m.userData.capa=capa;if(txt){m.userData.txt=txt;puntos.push(m)}g.add(m);return m}
function bx(g,x0,y0,x1,y1,z0,z1,mat,capa,txt){if(x1-x0<.001||y1-y0<.001||z1-z0<.001)return;const m=new THREE.Mesh(new THREE.BoxGeometry(x1-x0,z1-z0,y1-y0),mat);m.position.set((x0+x1)/2-5,(z0+z1)/2,5-(y0+y1)/2);return put(g,m,capa,txt)}
function cy(g,x,y,z0,z1,rx,ry,mat,capa,txt){const m=new THREE.Mesh(new THREE.CylinderGeometry(1,1,z1-z0,28),mat);m.scale.set(rx,1,ry);m.position.set(x-5,(z0+z1)/2,5-y);return put(g,m,capa,txt)}
const esfera=new THREE.SphereGeometry(1,12,9);
function tubo(p,r,color,capa,txt){const mt=new THREE.MeshLambertMaterial({color,emissive:color,emissiveIntensity:.25});
 const V=q=>new THREE.Vector3(q[0]-5,q[2],5-q[1]);
 p.forEach((q,i)=>{const s=new THREE.Mesh(esfera,mt);s.scale.setScalar(r);s.position.copy(V(q));put(G(q[0],q[1]),s,capa);
  if(!i)return;const a=p[i-1],c=[0,1];for(const [k,cs] of [[0,[3,4.5,7.5]],[1,[0,5]]])for(const v of cs){const t=(v-a[k])/(q[k]-a[k]);if(t>0&&t<1)c.push(t)}
  c.sort((m,n)=>m-n);for(let j=1;j<c.length;j++){const at=t=>a.map((v,k)=>v+(q[k]-v)*t),A=at(c[j-1]),B=at(c[j]),va=V(A),vb=V(B),d=vb.clone().sub(va),L=d.length();if(L<.001)continue;
   const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,L,10),mt);m.position.copy(va).add(vb).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());put(G((A[0]+B[0])/2,(A[1]+B[1])/2),m,capa,txt)}});
 paths.push({p,capa,r})}
function tag(t,x,y,z,capa,c){const e=document.createElement('span');e.textContent=t;if(c)e.style.setProperty('--c',c);$('tags').append(e);tags.push({e,x,y,z,capa})}
function pared([x0,y0,x1,y1,op],mt,vid){const h=x0!=x1,t=.06,a=h?Math.min(x0,x1):Math.min(y0,y1),b=h?Math.max(x0,x1):Math.max(y0,y1),H=2.5;
 const trozo=(s,e,z0,z1,m)=>{if(e-s<.001||z1<=z0)return;const cs=[s,...(h?[3,4.5,7.5]:[5]).filter(v=>v>s&&v<e),e];
  for(let i=1;i<cs.length;i++){const p=cs[i-1],q=cs[i],c=(p+q)/2,ins=v=>v>0&&v<10,k=d=>{const x=h?c:x0+d,y=h?y0+d:c;return ins(x)&&ins(y)?roomAt(x,y):null},m1=k(-.15),m2=k(.15);
   const caja=(g,l,r)=>h?bx(groups[g],p,y0+l,q,y0+r,z0,z1,m):bx(groups[g],x0+l,p,x0+r,q,z0,z1,m);
   if(!m1||!m2||m1==m2)caja(m1||m2,-t,t);else{caja(m1,-t,0);caja(m2,0,t)}}};
 let q=a-(h?t:0);for(const [s,e,z0,z1,ty] of [...op].sort((m,n)=>m[0]-n[0])){trozo(q,s,0,H,mt);trozo(s,e,0,z0,mt);trozo(s,e,z1,H,mt);if(ty=='ventana')trozo(s,e,z0,z1,vid);q=e}
 trozo(q,b+(h?t:0),0,H,mt)}
// CAMBIO: medidas en la maqueta. Van en una escena aparte para que los cortes no las recorten
const SC=new THREE.Scene();let gc={},cotas=[];const mc=new THREE.MeshBasicMaterial({color:0x14263f}),cono=new THREE.ConeGeometry(.055,.16,10),palo=new THREE.CylinderGeometry(.014,.014,1,6);
function cota(tipo,k,a,b,txt){const g=gc[tipo+k]||(gc[tipo+k]=new THREE.Group());g.userData={tipo,k};SC.add(g);
 const V=q=>new THREE.Vector3(q[0]-5,q[2],5-q[1]),va=V(a),vb=V(b),d=vb.clone().sub(va),L=d.length(),q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().normalize());
 const p=new THREE.Mesh(palo,mc);const gr=tipo=='dentro'?.6:1;p.scale.set(gr,L,gr);p.position.copy(va).add(vb).multiplyScalar(.5);p.quaternion.copy(q);g.add(p);
 for(const [v,s] of [[va,-1],[vb,1]]){const c=new THREE.Mesh(cono,mc);c.scale.setScalar(gr);c.position.copy(v).addScaledVector(d,-s*.08*gr/L);c.quaternion.copy(q);if(s<0)c.rotateX(Math.PI);g.add(c)}
 const e=document.createElement('span');e.className='m';e.textContent=txt;$('tags').append(e);tags.push({e,x:(a[0]+b[0])/2,y:(a[1]+b[1])/2,z:(a[2]+b[2])/2,cota:tipo,k})}
function medidas(D){Object.values(gc).forEach(g=>SC.remove(g));gc={};
 // por fuera de la casa
 const f=mode=='f'?1:-1,Y=f<0?0:10,z=.02;
 for(const [a,b] of [[0,3],[3,4.5],[4.5,7.5],[7.5,10]])cota('fuera','all',[a,Y+f*.5,z],[b,Y+f*.5,z],m2(b-a)+' m');
 cota('fuera','all',[0,Y+f*1.15,z],[10,Y+f*1.15,z],'10,00 m');
 const c=[0,D.D,D.D+.9,5,5+D.bd,5+D.bd+.9,10];for(let i=1;i<7;i++)cota('fuera','all',[-.7,c[i-1],z],[-.7,c[i],z],m2(c[i]-c[i-1])+' m');
 cota('fuera','all',[-1.9,0,z],[-1.9,10,z],'10,00 m');cota('fuera','all',[10.35,Y,0],[10.35,Y,2.5],'Alto 2,50 m');
 // sobre los muros de cada ambiente: z=0 aquí es el borde de arriba del corte
 [['u1',1,1],['u2',0,1],['u3',1,0],['u4',0,0]].forEach(([k,l,t])=>{const U=u=>l?u:7.5-u,W=v=>t?10-v:v,h=.06,n=(u0,v0,u1,v1)=>cota('dentro',k,[U(u0),W(v0),h],[U(u1),W(v1),h],m2(Math.abs(u1-u0)+Math.abs(v1-v0))+' m');
  n(0,0,3,0);n(0,0,0,D.D);n(0,D.D,0,D.D+.9);n(0,5-D.bd,0,5);n(0,4.95,3-D.bw,4.95);n(3-D.bw,4.95,3,4.95);n(3,0,3,5)});
 cota('dentro','p',[3,0,.06],[4.5,0,.06],'1,50 m');cota('dentro','p',[3.02,0,.06],[3.02,10,.06],'10,00 m');cota('dentro','d',[7.5,0,.06],[10,0,.06],'2,50 m');cota('dentro','d',[9.95,0,.06],[9.95,10,.06],'10,00 m')}
// qué medidas tocan: por fuera en la vista completa, por dentro al acercarse a un cuarto o separar las piezas
const altoCorte=()=>Math.min(2.5,+$('ch').value);
function verCota(tipo,k){if(!$('med').checked)return false;const sep=+$('ex').value>0,uno=room!='all'&&room!='patio';return tipo=='fuera'?!sep&&!uno:(!uno&&sep)||(uno&&k==room)}
function build(){
 Object.values(groups).forEach(g=>S.remove(g));dots.forEach(d=>S.remove(d.m));groups={};meshes=[];sel=null;tags=[];puntos=[];paths=[];dots=[];$('tags').textContent='';
 for(const k in EX){groups[k]=new THREE.Group();S.add(groups[k])}
 const D=data(),A=[[0,5,3,10],[4.5,5,7.5,10],[0,0,3,5],[4.5,0,7.5,5]],suelo=c=>new THREE.MeshLambertMaterial({color:c,transparent:mode=='f',opacity:mode=='f'?.45:1,depthWrite:mode!='f'}),sf=suelo(0xead9bd);
 ['u1','u2','u3','u4'].forEach((k,i)=>bx(groups[k],...A[i],-.08,0,sf));
 bx(groups.p,3,0,4.5,10,-.08,0,suelo(0xcfcfcf));bx(groups.d,7.5,0,10,10,-.08,0,suelo(0xbfc5ca));
 const agua=suelo(0xaedbe8);for(const r of D.rects){const [a,b,c,d]=r.bath;bx(G((a+c)/2,(b+d)/2),a,b,c,d,0,.012,agua)}
 const mt=new THREE.MeshLambertMaterial({color:0x9fb0cc}),vid=new THREE.MeshLambertMaterial({color:0xffd500,transparent:true,opacity:.75});muros=[mt];
 for(const w of D.walls)pared(w,mt,vid);
 const mad=new THREE.MeshLambertMaterial({color:0x9a6a3c});muros.push(mad);
 for(const d of D.doors){if(d.t=='batiente'){const x0=Math.min(d.hx,d.ox),x1=Math.max(d.hx,d.ox),y0=Math.min(d.hy,d.oy),y1=Math.max(d.hy,d.oy);bx(G((x0+x1)/2,(y0+y1)/2),x0-.02,y0-.02,x1+.02,y1+.02,.01,2.03,mad)}
  else{const a=Math.min(d.a[0],d.b[0]),w=Math.abs(d.a[0]-d.b[0]),y=d.a[1],s=y>5?-1:1;bx(G(a+w/2,y),a,y+s*.09-.015,a+w*.45,y+s*.09+.015,.01,2.03,mad)}}
 const bl=M(0xffffff),ce=M(0x8fc7da);
 for(const f of D.fix){const x=f.c?f.c[0]:(f.r[0]+f.r[2])/2,y=f.c?f.c[1]:(f.r[1]+f.r[3])/2,g=G(x,y);
  if(f.n=='ducha'){const [a,b,c,d]=f.r;bx(g,a,b,c,d,.01,.1,bl,0,'Ducha');bx(g,a+.05,b+.05,c-.05,d-.05,.1,.105,ce)}
  // CAMBIO: lavaplatos al lado de cada baño
  if(f.n=='lavaplatos'){const [a,b,c,d]=f.r,[e,h,i,j]=f.pila,ac=M(0xc3cbd4),t='Lavaplatos: '+m2(c-a)+' × '+m2(d-b)+' m aprox.',s=y>5?1:-1,gx=(e+i)/2,gy=y+s*.17;
   bx(g,a,b,c,d,.01,.82,M(0xe9e4da),0,t);bx(g,a-.01,b-.01,c+.01,d+.01,.82,.87,ac,0,t);bx(g,e,h,i,j,.87,.878,M(0x5f6b78),0,t);bx(g,gx-.015,gy-.015,gx+.015,gy+.015,.87,1.1,ac);bx(g,gx-.015,Math.min(gy,gy-s*.14),gx+.015,Math.max(gy,gy-s*.14),1.08,1.11,ac)}
  if(f.n=='inodoro'){bx(g,...f.tank,.35,.78,bl,0,'Inodoro');cy(g,x,y,.01,.4,f.rx,f.ry,bl,0,'Inodoro');cy(g,x,y,.4,.41,f.rx*.7,f.ry*.7,ce)}
  if(f.n=='lavamanos'){cy(g,x,y,.01,.7,.07,.07,bl);cy(g,x,y,.7,.82,f.rx,f.ry,bl,0,'Lavamanos');cy(g,x,y,.82,.825,f.rx*.7,f.ry*.7,ce)}}
 [['Cuarto 1',1.4,8.6],['Cuarto 2',6.1,8.6],['Cuarto 3',1.4,1.4],['Cuarto 4',6.1,1.4],['Pasillo',3.75,8.8],['Depósito',9,6.2]].forEach(([t,x,y])=>tag(t,x,y,.7));
 tag('Lavaplatos',.76,5.29,1.25,mode=='f'?'agua':0,mode=='f'?'#f07a1a':0);
 if(mode=='e'){const K=CAPAS.e,osc=M(0x2b3140),R0={acom:.03,ducha:.03,toma:.022,ilum:.022};
  for(const c of D.cab)tubo(c.p,R0[c.t],K[c.t][1],c.t,K[c.t][0]);
  for(const e of D.elec){const [x,y,z]=e.p,g=G(x,y);
   if(e.t=='foco'){const m=new THREE.Mesh(esfera,new THREE.MeshBasicMaterial({color:0xffe14d}));m.scale.setScalar(.15);m.position.set(x-5,z-.1,5-y);put(g,m,'ilum','Foco · '+e.room+' · cable 14 AWG')}
   if(e.t=='toma')bx(g,x-.1,y-.1,x+.1,y+.1,z-.12,z+.1,M(0x0068b8),'toma','Tomacorriente · '+e.room+' · cable 12 AWG');
   if(e.t=='interruptor')bx(g,x-.07,y-.07,x+.07,y+.07,z-.1,z+.1,osc,'ilum','Interruptor · '+e.room);
   if(e.t=='tablero')bx(g,x-.16,y-.06,x+.16,y+.06,z-.22,z+.22,osc,'acom','Tablero de distribución · '+e.room);
   if(e.t=='ducha')cy(g,x,y,z-.1,z+.1,.15,.15,M(0xc2187a),'ducha','Ducha eléctrica · '+e.room+' · 5400 W');
   if(e.t=='medidores'){bx(g,4.3,.06,4.44,.52,.8,1.6,osc,'acom','Tablero de 6 medidores');for(let i=0;i<6;i++){const a=.09+(i%3)*.14,b=.86+Math.floor(i/3)*.37;bx(g,4.26,a,4.32,a+.11,b,b+.29,bl,'acom','Medidor')}
    tubo([[4.37,.28,.8],[4.37,.28,-.25]],.02,'#1b8a3a','acom','Punto a tierra');paths.pop()}}
  tag('6 medidores',4.3,.1,1.75,'acom','#c00000');tag('Tablero del cuarto',2.1,3.7,1.95,'acom','#c00000');tag('Foco',1.45,2.1,2.6,'ilum','#e68a00');tag('Toma',.12,.5,.7,'toma','#0068b8');tag('Ducha',5.0,4.5,2.4,'ducha','#c2187a')}
 if(mode=='f'){const K=CAPAS.f,q=groups.patio,O='#f07a1a',B='#2f6fd0';
  bx(q,-.2,-8,10.2,-.06,-.12,-.06,new THREE.MeshLambertMaterial({color:0xbfd4a8,transparent:true,opacity:.6,depthWrite:false}));bx(q,-.2,-12.2,10.2,-8,-.12,-.06,new THREE.MeshLambertMaterial({color:0xbcc0c4,transparent:true,opacity:.6,depthWrite:false}));
  for(const c of D.pipes)tubo(c.p,c.t=='des'?.075:.05,K[c.t][1],c.t,c.t=='des'?'Tubo de desagüe':'Tubo de agua potable');
  const cj=new THREE.MeshLambertMaterial({color:0x7a7f88,transparent:true,opacity:.7});
  for(const [x,y] of D.cajas){bx(q,x-.35,y-.35,x+.35,y+.35,-.75,.03,cj,'des','Caja de alcantarilla');tag('Caja de alcantarilla',x-.3,y,.1,'des',B)}
  for(const [x,y] of D.tanques){cy(q,x,y,0,1.6,.85,.85,M(0x3c6ec8),'agua','Tanque de agua');cy(q,x,y,1.6,1.78,.4,.4,M(0x2c559e),'agua','Tanque de agua');tag('Tanque de agua',x,y,2.1,'agua',O)}
  tag('Red de EPSAS',5,-11.4,.3,'agua',O);tag('Alcantarilla a la calle',3.4,-12,.2,'des',B);tag('Patio, largo sin medida',1.5,-3.6,0);tag('Hacia la calle',1.2,-10.4,0)}
 medidas(D);
 if(!groups.patio.children.length&&room=='patio')room='all';
 furn=load();furn.forEach(addMesh);
 // CAMBIO: bolitas que recorren cables y tubos en el sentido real
 for(const o of paths){let L=0;o.l=[0];for(let i=1;i<o.p.length;i++){L+=Math.hypot(...o.p[i].map((v,k)=>v-o.p[i-1][k]));o.l.push(L)}o.L=L;const n=Math.max(1,Math.round(L/1.3));
  const mt=new THREE.MeshBasicMaterial({color:mode=='e'?0xffffff:o.capa=='agua'?0xffe9d2:0xd9e8ff});for(let i=0;i<n;i++){const m=new THREE.Mesh(esfera,mt);m.scale.setScalar(o.r*1.55);m.userData.capa=o.capa;dots.push({m,o,s:i*L/n})}}
 ui();apply()}
function addMesh(f){const [,w0,h,d0,c]=KIT[f.type],w=f.w||w0,d=f.d||d0,m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshLambertMaterial({color:c}));
 const edge=new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry),new THREE.LineBasicMaterial({color:0x222233}));m.add(edge);
 if(f.type=='cama'){const p=new THREE.Mesh(new THREE.BoxGeometry(w-.2,.12,.4),M(0xffffff));p.position.set(0,h/2+.05,-d/2+.3);m.add(p)}
 m.userData={f,h};meshes.push(m);place(m);return m}
function off(k){const e=+$('ex').value,o=EX[k]||[0,0];return [o[0]*e,o[1]*e]}
function place(m){const f=m.userData.f,k=roomAt(f.x,f.y),o=off(k);groups[k].add(m);
 m.position.set(f.x-5,m.userData.h/2+.02,5-f.y);m.rotation.y=(f.r||0)*Math.PI/2}
function apply(){
 for(const k in groups){const o=off(k);groups[k].position.set(o[0],0,-o[1]);groups[k].visible=!(solo&&room!='all')||k==room;
  groups[k].children.forEach(m=>{if(m.userData.capa)m.visible=!!capaOn[m.userData.capa]})}
 // CAMBIO: muros transparentes, muebles y capas
 const op=1-+$('tr').value;for(const m of muros){m.opacity=op;m.transparent=op<1;m.depthWrite=op>=1;m.needsUpdate=true}
 meshes.forEach(m=>m.visible=$('mob').checked);
 document.querySelectorAll('#hoja [data-l],#papel [data-l]').forEach(e=>e.style.display=capaOn[e.dataset.l]?'':'none');
 R.clippingPlanes=[new THREE.Plane(new THREE.Vector3(0,-1,0),+$('ch').value),new THREE.Plane(new THREE.Vector3(0,0,-1),+$('cz').value==0?99:5-+$('cz').value),new THREE.Plane(new THREE.Vector3(-1,0,0),+$('cx').value==10?99:+$('cx').value-5)];draw()}
const cam={t:new THREE.Vector3(),r:19,a:-.5,e:.95};
function focus(k){room=k;tocado='';const [x0,y0,x1,y1]=ROOMS[k].r,o=off(k);cam.t.set((x0+x1)/2-5+o[0],.5,5-(y0+y1)/2-o[1]);
 cam.r=k=='all'?24:k=='patio'?21:k=='p'||k=='d'?15:9;if(mode=='f'&&k=='all'){cam.t.z=5.5;cam.r=37}ui();apply()}
function draw(){const s=Math.sin(cam.e),k=Math.max(1,1.1/C.aspect);C.position.set(cam.t.x+cam.r*k*Math.cos(cam.e)*Math.sin(cam.a),cam.t.y+cam.r*k*s,cam.t.z+cam.r*k*Math.cos(cam.e)*Math.cos(cam.a));
 C.lookAt(cam.t);meshes.forEach(m=>m.material.emissive.set(m==sel?0x884400:0));pintar();
 const [x0,y0,x1,y1]=ROOMS[room].r,n=v=>String(+v.toFixed(1)).replace('.',',');
 // CAMBIO: la barra muestra también la pieza tocada; el patio no lleva medida porque no figura en los datos
 $('info').hidden=vista=='i';$('info').textContent=vista=='p'?MODES[mode]:tocado||(MODES[mode]+(room=='all'||room=='patio'?'':` · ${ROOMS[room].n}: ${n(x1-x0)} × ${n(y1-y0)} m`)+(sel?` · ${KIT[sel.userData.f.type][0]}: ${['width','depth','height'].map(q=>m2(sel.geometry.parameters[q])).join(' × ')} m`:''));
 const vis=vista=='m'&&$('etq').checked,L=new Map(etiquetas(V.clientWidth,V.clientHeight,innerWidth<=760?.85:1).map(q=>[q.t,q]));
 for(const t of tags){const q=L.get(t),on=vista=='m'&&q&&(vis||t.cota);t.e.hidden=!on;if(on)t.e.style.transform=`translate(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px) translate(-50%,-50%)`}}
// CAMBIO: la maqueta y encima las medidas, sin que los cortes las toquen
function pintar(){for(const g of Object.values(gc)){const {tipo,k}=g.userData,o=k=='all'?[0,0]:off(k);g.visible=verCota(tipo,k);g.position.set(o[0],tipo=='dentro'?altoCorte():0,-o[1])}
 const cl=R.clippingPlanes;R.autoClear=true;R.render(S,C);R.autoClear=false;R.clippingPlanes=[];R.render(SC,C);R.clippingPlanes=cl;R.autoClear=true}
// CAMBIO: posición de cada etiqueta; si dos chocan queda la primera y al acercarse aparecen las demás
function etiquetas(w,h,esc){const u=[],sal=[],et=$('etq').checked,ord=t=>t.cota?0:t.capa?1:2;
 for(const t of [...tags].sort((a,b)=>ord(a)-ord(b))){if(!t.cota&&!et)continue;const k=t.cota?t.k:roomAt(t.x,t.y),o=k=='all'?[0,0]:off(k);
  if(t.cota?!verCota(t.cota,t.k):!groups[k].visible||(t.capa&&!capaOn[t.capa]))continue;
  const p=new THREE.Vector3(t.x-5+o[0],t.z+(t.cota=='dentro'?altoCorte():0),5-t.y-o[1]).project(C);if(p.z>=1)continue;
  const x=(p.x+1)/2*w,y=(1-p.y)/2*h,a=(t.e.textContent.length*7.4+(t.cota?8:20))*esc/2;
  if(u.some(q=>Math.abs(q[0]-x)<q[2]+a+2&&Math.abs(q[1]-y)<(t.cota?20:24)*esc))continue;u.push([x,y,a]);sal.push({t,x,y,a})}
 return sal}
let tocado='';
function buttons(id,obj,fn){for(const k in obj){const b=document.createElement('button');b.textContent=obj[k];b.dataset.k=k;b.onclick=()=>fn(k);$(id).append(b)}}
// CAMBIO: interfaz de los tres planos, vista 3D o plano, capas y datos
const fam=()=>mode=='b'?'a':mode;
function ui(){for(const [id,v] of [['modes',mode],['rooms',room],['planos',fam()],['vista',vista]])for(const b of $(id).children){b.classList.toggle('on',b.dataset.k==v);b.setAttribute('aria-pressed',b.dataset.k==v)}
 $('rooms').querySelector('[data-k=patio]').hidden=mode!='f';$('solo').classList.toggle('on',solo);$('solo').setAttribute('aria-pressed',solo);
 $('distri').hidden=fam()!='a';$('con').hidden=!CAPAS[mode];$('muebles').hidden=!$('mob').checked;$('solo3d').hidden=vista!='m';$('hoja').hidden=vista!='p';$('flujo').hidden=vista!='m';
 // CAMBIO: apartado de impresión
 const im=vista=='i';$('papel').hidden=$('impop').hidden=!im;$('planos').hidden=$('datos').hidden=im;if(im)$('con').hidden=$('distri').hidden=true;$('flujo').classList.toggle('on',fluye);$('flujo').setAttribute('aria-pressed',fluye)}
function panel(){const c=CAPAS[mode]||{},d=DATOS[mode];
 $('capas').innerHTML=Object.entries(c).map(([k,[t,h]])=>`<label class="ck"><input type="checkbox" id="capa-${k}" ${capaOn[k]?'checked':''}><i style="background:${h}"></i>${t}</label>`).join('');
 for(const k in c)$('capa-'+k).onchange=e=>{capaOn[k]=e.target.checked;apply()};
 $('datos').innerHTML=`<h2>${d.t}</h2><table>${d.f.map(([a,b])=>`<tr><td>${a}</td><td>${b}</td></tr>`).join('')}</table>`+(d.l?`<div class="pend"><b>${d.p}</b><ul>${d.l.map(x=>`<li>${x}</li>`).join('')}</ul></div>`:'');
 $('hoja').innerHTML=PLANOS[mode].join('')+PLANOS['l'+fam()][0];[...$('hoja').children].forEach((e,i,l)=>{const b=e.viewBox.baseVal;e.style.setProperty('--r',b.width/b.height);if(i==l.length-1)e.classList.add('ley');else if(i)e.classList.add('det')})}
function irA(k){const cambia=(k=='b'?'a':k)!=fam();mode=k;tocado='';
 if(cambia){const a=k=='a'||k=='b';$('mob').checked=a;$('tr').value=a?0:.8;$('ch').value=a?1.6:2.6}
 panel();build();if(cambia)room='all';focus(room);if(cambia)try{history.replaceState(null,'','#'+HASH[fam()])}catch(e){}}
buttons('planos',PLAN,irA);buttons('modes',DIST,irA);
buttons('vista',{m:'Maqueta 3D',p:'Plano 2D',i:'Imprimir'},k=>{vista=k;if(k=='i'){fotos={};hojas()}ui();apply()});
$('etq').onchange=$('med').onchange=draw;$('mob').onchange=()=>{if(!$('mob').checked)sel=null;ui();apply()};$('tr').oninput=apply;
// CAMBIO: animación de lo que circula por cables y tubos
let t0=0;
function paso(t){if(!fluye||vista!='m'){dots.forEach(d=>d.m.parent&&d.m.parent.remove(d.m));draw();if(fluye)requestAnimationFrame(paso);return}
 const dt=Math.min(.05,(t-t0)/1000||0);t0=t;
 for(const d of dots){const o=d.o;d.s=(d.s+dt*(mode=='e'?1.8:1))%o.L;let i=1;while(i<o.l.length-1&&o.l[i]<d.s)i++;const a=o.p[i-1],b=o.p[i],f=(d.s-o.l[i-1])/((o.l[i]-o.l[i-1])||1),q=a.map((v,k)=>v+(b[k]-v)*f);
  if(!d.m.parent)S.add(d.m);const k=roomAt(q[0],q[1]),e=off(k);d.m.position.set(q[0]-5+e[0],q[2],5-q[1]-e[1]);d.m.visible=groups[k].visible&&!!capaOn[o.capa]}
 draw();requestAnimationFrame(paso)}
$('flujo').onclick=()=>{fluye=!fluye;ui();if(fluye)requestAnimationFrame(paso)};
buttons('rooms',Object.fromEntries(Object.entries(ROOMS).map(([k,v])=>[k,v.n])),focus);
buttons('add',Object.fromEntries(Object.entries(KIT).map(([k,v])=>[k,v[0]])),type=>{const [x0,y0,x1,y1]=ROOMS[room=='all'?'u1':room].r,f={type,x:(x0+x1)/2,y:(y0+y1)/2,r:0};furn.push(f);sel=addMesh(f);save();draw()});
$('solo').onclick=()=>{solo=!solo;ui();apply()};
for(const i of ['ch','cz','cx'])$(i).oninput=apply;
$('ex').oninput=()=>{meshes.forEach(place);focus(room)};
$('top').onclick=()=>{cam.a=0;cam.e=1.55;draw()};$('iso').onclick=()=>{cam.a=-.5;cam.e=.95;draw()};
$('rot').onclick=()=>{if(!sel)return;const f=sel.userData.f;f.r=((f.r||0)+1)%4;place(sel);save();draw()};
$('del').onclick=()=>{if(!sel)return;furn.splice(furn.indexOf(sel.userData.f),1);meshes.splice(meshes.indexOf(sel),1);sel.parent.remove(sel);sel=null;save();draw()};
$('res').onclick=()=>{furn=defaults();save();build()};
const el=R.domElement,ray=new THREE.Raycaster(),P=new Map();let drag=null,pinch=0;
function cast(e){const b=el.getBoundingClientRect();ray.setFromCamera({x:(e.clientX-b.left)/b.width*2-1,y:1-(e.clientY-b.top)/b.height*2},C)}
function floor(){const v=new THREE.Vector3();return ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,1,0),0),v)}
el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);P.set(e.pointerId,[e.clientX,e.clientY]);pinch=0;
 if(P.size>1){drag=null;return}cast(e);tocado='';
 const h=ray.intersectObjects(meshes.filter(m=>m.visible&&m.parent.visible))[0];
 if(h){sel=drag=h.object;draw()}else{sel=null;
  // CAMBIO: al tocar un foco, un tubo o una caja se dice qué es
  const c=ray.intersectObjects(puntos.filter(m=>m.visible&&m.parent.visible))[0];if(c)tocado=c.object.userData.txt;draw()}};
el.onpointermove=e=>{const p=P.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];P.set(e.pointerId,[e.clientX,e.clientY]);
 if(P.size>1){const [a,b]=[...P.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)cam.r=Math.min(45,Math.max(3,cam.r*pinch/d));pinch=d}
 else if(drag){cast(e);const v=floor();if(v){const f=drag.userData.f,o=off(roomAt(f.x,f.y)),s=n=>Math.round(n*10)/10;
   f.x=Math.min(9.8,Math.max(.2,s(v.x+5-o[0])));f.y=Math.min(9.8,Math.max(.2,s(5-v.z-o[1])));place(drag)}}
 else{cam.a-=dx*.008;cam.e=Math.min(1.55,Math.max(.1,cam.e+dy*.006))}draw()};
el.onpointerup=el.onpointercancel=e=>{P.delete(e.pointerId);if(drag)save();drag=null;pinch=0;draw()};
el.addEventListener('wheel',e=>{e.preventDefault();cam.r=Math.min(45,Math.max(3,cam.r*(e.deltaY>0?1.1:.9)));draw()},{passive:false});
new ResizeObserver(()=>{R.setSize(V.clientWidth,V.clientHeight);C.aspect=V.clientWidth/V.clientHeight||1;C.updateProjectionMatrix();draw()}).observe(V);
// CAMBIO: arranca en el plano que diga el enlace (#electrico, #sanitario) o en el arquitectónico
const ini=()=>Object.keys(HASH).find(k=>'#'+HASH[k]==location.hash)||'a';
if(ini()=='a'){panel();build();focus('all')}else irA(ini());
addEventListener('hashchange',()=>{if(ini()!=fam())irA(ini())});
