const $=id=>document.getElementById(id),V=$('v');
const R=new THREE.WebGLRenderer({antialias:true,alpha:true});R.setPixelRatio(Math.min(devicePixelRatio,2));V.prepend(R.domElement);
const S=new THREE.Scene(),C=new THREE.PerspectiveCamera(40,1,.1,200);
S.add(new THREE.HemisphereLight(0xffffff,0x8a8f98,.72));const dl=new THREE.DirectionalLight(0xffffff,.38);dl.position.set(5,12,8);S.add(dl);
const ROOMS={u1:{n:'Cuarto 1',r:[0,5,3,10]},u2:{n:'Cuarto 2',r:[4.5,5,7.5,10]},u3:{n:'Cuarto 3',r:[0,0,3,5]},u4:{n:'Cuarto 4',r:[4.5,0,7.5,5]},p:{n:'Pasillo',r:[3,0,4.5,10]},d:{n:'Depósito',r:[7.5,0,10,10]},patio:{n:'Patio',r:[0,-13,10,0]},all:{n:'Todo',r:[0,0,10,10]}};
// CAMBIO v4: en la distribución de 2,30 el depósito va a la izquierda. cx = cuánto se corren cuartos y pasillo; dep = dónde empieza el depósito
const EX={u1:[-1,1],u2:[.6,1],u3:[-1,-1],u4:[.6,-1],p:[-.2,0],d:[1.6,0],patio:[0,-1.4]};
let cx=0,dep=7.5;
// CAMBIO v13: la de 2,30 también tiene plano eléctrico (g) y sanitario (h)
const z23=()=>'bgh'.includes(mode);
function situar(){const z=z23();cx=z?2.5:0;dep=z?0:7.5;
 const R0={u1:[0,3],u2:[4.5,7.5],u3:[0,3],u4:[4.5,7.5],p:[3,4.5]};for(const k in R0){ROOMS[k].r[0]=R0[k][0]+cx;ROOMS[k].r[2]=R0[k][1]+cx}
 ROOMS.d.r[0]=dep;ROOMS.d.r[2]=dep+2.5;
 const e=z?{u1:-.6,u2:1,u3:-.6,u4:1,p:.2,d:-1.6}:{u1:-1,u2:.6,u3:-1,u4:.6,p:-.2,d:1.6};for(const k in e)EX[k][0]=e[k]}
const cortesX=()=>cx?[2.5,5.5,7]:[3,4.5,7.5];
// CAMBIO: nombres de los tres planos. Los modos internos siguen siendo a, b (distribuciones), e (eléctrico) y f (sanitario)
const MODES={a:'Plano arquitectónico 2,90',b:'Plano arquitectónico 2,30',e:'Plano eléctrico',f:'Plano sanitario',g:'Plano eléctrico 2,30',h:'Plano sanitario 2,30'};
const DIST={a:'Dormitorio 2,90',b:'Dormitorio 2,30'},PLAN={a:'Arquitectónico',e:'Eléctrico',f:'Sanitario'},HASH={a:'arquitectonico',b:'arquitectonico-230',e:'electrico',g:'electrico-230',f:'sanitario',h:'sanitario-230'},GRUPO={a:['a','b'],e:['e','g'],f:['f','h']},SUBS={b:['General','Muebles','Para caminar'],g:['General','Un cuarto'],h:['General','Baños y lavaplatos']};
// CAMBIO: capas de conexiones con el color que se usa en la maqueta y en el plano
const CAPAS={e:{acom:['Acometida, cable # 8 AWG','#c00000'],toma:['Tomacorrientes, cable 12 AWG','#0068b8'],ilum:['Iluminación, cable 14 AWG','#e68a00'],ducha:['Ducha, calibre por definir','#c2187a']},
 f:{agua:['Agua potable (naranja)','#f07a1a'],des:['Desagüe (azul)','#2f6fd0']}};
// CAMBIO: datos tal como los pasaron los especialistas, y lo que falta confirmar
const DATOS={a:{t:'Medidas',f:[['Baño','1,2 × 1,8 m'],['Dormitorio','2,9 × 3 m'],['Cocina comedor','1,2 × 2,1 m'],['Lavaplatos (aprox.)','0,98 × 0,42 m'],['Altura aproximada','2,50 m']]},
 b:{t:'Medidas',f:[['Baño','1,8 × 1,2 m'],['Dormitorio','2,3 × 3 m'],['Dormitorio del Cuarto 3','2,08 × 3 m'],['Cocina comedor','1,80 × 2,25 m'],['Lavaplatos (aprox.)','1,05 × 0,42 m'],['Ventana del Cuarto 4','2,50 × 2 m'],['Corrediza del depósito','2,50 m'],['Puerta chica del depósito','0,90 × 2,10 m'],['Hueco para guardarla','10 cm'],['Corrediza de cada baño','0,63 m de paso'],['Altura aproximada','2,50 m']],p:'Por confirmar',l:['La corrediza del depósito es de fierro con vidrio. Se dibujó de 2,40 m de alto.','Las corredizas de los baños son de 2 hojas: el muro donde se guardan mide 45 cm, y una sola hoja dejaría apenas 43 cm de paso. Falta definir el material.','Entre ese muro y el lavamanos hay 4 cm: las hojas tienen que ser delgadas, o se corre el lavamanos.']},
 e:{t:'Carga por monoambiente (220 V, 50 Hz)',f:[['Ducha eléctrica','5400 W'],['Hervidor','600 W'],['Tomacorriente 5','600 W'],['Iluminación 4','100 W'],['Cable acometida # 8 AWG','100 m'],['Cable tomacorrientes 12 AWG','300 m'],['Cable iluminación 14 AWG','200 m'],['Medidores','6']],p:'Por confirmar con el electricista',l:['El recorrido de los cables y el lugar de los tableros son referenciales.','Falta el calibre del cable de la ducha de 5400 W.','La lista pide 5 tomacorrientes y 4 luces por cuarto; el dibujo tiene 4 y 2.','El interruptor del dormitorio queda detrás del ropero.','El interruptor del pasillo se movió 0,5 m porque caía sobre una ventana.']},
 f:{t:'Recorrido',f:[['Agua potable','Red de EPSAS, 2 tanques, baños y lavaplatos'],['Desagüe','Baños y lavaplatos, 3 cajas, calle'],['Inodoro y lavamanos','4 juegos'],['Duchas eléctricas','4'],['Lavaplatos','4']],p:'Por confirmar con el plomero',l:['El largo del patio y los ramales a cada artefacto son referenciales.','El agua y el desagüe de los lavaplatos son referenciales: el plomero no los dibujó.','Falta el diámetro de los tubos.']}};
// CAMBIO v7: medidas de muebles y baño, solo en la de 2,30. Son aproximadas: salen del dibujo del arquitecto
DATOS.bm={t:'Muebles y baño (largo × ancho × alto)',f:[['Baño','1,80 × 1,20 m'],['Ducha','0,82 × 0,62 m'],['Inodoro','0,74 × 0,40 × 0,78 m'],['Lavamanos','0,40 × 0,36 × 0,82 m'],['Lavaplatos','1,05 × 0,42 × 0,87 m'],['Mesón','1,92 × 0,42 × 0,90 m'],['Cama','1,83 × 1,50 × 0,60 m'],['Cómoda','1,48 × 0,50 × 0,85 m'],['Velador 1','0,40 × 0,33 × 0,50 m'],['Velador 2','0,38 × 0,38 × 0,50 m'],['Sillas','0,40 × 0,40 × 0,90 m']],p:'Notas',l:['Las medidas de muebles y artefactos son aproximadas: salen del dibujo del arquitecto.','Los altos son los de la maqueta 3D: no figuran en los datos.','Los cuartos 1, 2 y 3 llevan los mismos muebles, sin la ventana del frente. El dormitorio del Cuarto 3 mide 2,08 m.']};
// CAMBIO v8: anchos libres para caminar, calculados del modelo (planos.js)
DATOS.bc={t:'Ancho libre para caminar',f:CAMINAR.map(([n,c])=>[n,c+' cm',c<60]),p:'Notas',l:['Espacio libre entre muros y muebles, con los muebles donde los dibujó el arquitecto.','En rojo, los angostos: menos de 60 cm se siente apretado. Con menos de 44 cm la persona pasa de costado.','Los cuartos 1 y 2 tienen los mismos anchos. En el Cuarto 3, por el muro nuevo, entre la cama y las sillas quedan 68 cm y entre el velador y la silla, 54 cm.']};
let sub=0,zm=1;
// CAMBIO v13: instalaciones sobre la de 2,30
CAPAS.g=CAPAS.e;CAPAS.h=CAPAS.f;
DATOS.g={t:'Carga por monoambiente (220 V, 50 Hz)',f:[['Ducha eléctrica','5400 W'],['Hervidor','600 W'],['5 tomacorrientes','600 W'],['4 luces','100 W'],['Total','6700 W']],p:'Para revisar con el electricista',l:['Es una propuesta: él dibujó su plano sobre la de 2,90. Aquí se acomodó a la de 2,30 y tiene que aprobarla.','Se pusieron las 5 tomas y 4 luces por cuarto que pide su lista.','La ducha de 5400 W consume unos 25 A: lleva su propio circuito. Falta que defina el calibre del cable.','Consúltale por un interruptor diferencial para la ducha y las tomas de la cocina.','Los recorridos de los cables son referenciales.']};
DATOS.gp={t:'Puntos eléctricos',f:[['Tomacorrientes','5 por cuarto, 20'],['Focos en los cuartos','4 por cuarto, 16'],['Focos en el pasillo','3'],['Focos en el depósito','3'],['Interruptores','2 por cuarto, 10 en total'],['Tableros de cuarto','4'],['Duchas eléctricas','4'],['Medidores','6']]};
DATOS.h={t:'Recorrido',f:[['Agua potable','Red de EPSAS, 2 tanques, pasillo, cuartos'],['Desagüe','Cuartos, pasillo, 3 cajas, calle'],['Inodoros','4'],['Lavamanos','4'],['Duchas','4'],['Lavaplatos','4']],p:'Para revisar con el plomero',l:['Es una propuesta: él dibujó su plano sobre la de 2,90. Aquí se acomodó a la de 2,30 y tiene que aprobarla.','Los tubos van juntos a los dos lados del muro del medio, salen al pasillo y de ahí al patio.','Falta el diámetro de los tubos y la pendiente del desagüe.','El largo del patio y el lugar de los tanques y cajas son referenciales.']};
const KIT={cama:['Cama',1.5,.6,1.9,0x5b93d6],ropero:['Ropero',.5,1.8,1.5,0xf0a81e],mesa:['Mesa',.7,.72,.7,0x9c6b43],silla:['Silla',.4,.9,.4,0x8d949c],cocina:['Cocina',.5,.9,1.2,0xf2d675],sofa:['Sofá',1.4,.75,.7,0x4f9a7a],refri:['Refrigerador',.65,1.7,.65,0xdfe6ec],tv:['TV',1,1.1,.25,0x22262c],velador:['Velador',.45,.5,.4,0xb98a5a],comoda:['Cómoda',1.48,.85,.5,0xd08a3a]};
let mode='a',room='all',solo=false,sel=null,groups={},furn=[],meshes=[],tags=[],puntos=[],paths=[],dots=[],muros=[],vista='m',fluye=false;
const capaOn={acom:1,toma:1,ilum:1,ducha:1,agua:1,des:1};
const mats={};const M=c=>mats[c]||(mats[c]=new THREE.MeshLambertMaterial({color:c,side:THREE.DoubleSide}));
function box(g,x0,y0,x1,y1,z0,z1,c){const m=new THREE.Mesh(new THREE.BoxGeometry(x1-x0,z1-z0,y1-y0),M(c));m.position.set((x0+x1)/2-5,(z0+z1)/2,5-(y0+y1)/2);g.add(m);return m}
// CAMBIO: los muebles salen del plano del arquitecto (modelo.js), con su tamaño y orientación
const data=()=>MODEL[z23()?'B':'A'];
const TIPO={Cama:'cama',velador:'velador',Ropero:'ropero','Cómoda':'comoda','Mesón':'cocina',silla:'silla'};
function defaults(){const a=[];for(const q of data().furn){const t=TIPO[q.n];if(!t)continue;
 const [x0,y0,x1,y1]=q.r,x=(x0+x1)/2,y=(y0+y1)/2,W=x1-x0,D=y1-y0,l=x<3.7+cx,top=y>5;let r=0;
 if(t=='cama')r=W>D?(l?1:3):(top?0:2);
 if(q.mira)r=q.mira>0?1:3;// CAMBIO v14: hacia dónde miran cómodas y sillas, en la de 2,30
 a.push(r%2?{type:t,x,y,r,w:D,d:W}:{type:t,x,y,r,w:W,d:D})}
 return a}
// CAMBIO v7: enganches para la caminata (caminar.js)
let andando=false,ojos=null,aviso='',alConstruir=null,alMover=null;
// CAMBIO v4: lo que ya habías movido en la de 2,30 se corre junto con su cuarto
const key=()=>z23()?'mono3d-v14-b':'mono3d-v2-a';
// CAMBIO v10: lo que habías movido en el Cuarto 3 se corre 22 cm para dar lugar al muro nuevo
const corre3=a=>a.map(f=>f.x>2.5&&f.x<5.5&&f.y<2.45?{...f,y:+(f.y+.22).toFixed(3)}:f);
// CAMBIO v14: los roperos que habías movido pasan a ser cómodas en el mismo sitio, y las sillas miran al mesón
const a14=a=>a.map(f=>{const iz=f.x<6.2;if(f.type=='silla'&&!f.r)return {...f,r:iz?3:1};if(f.type!='ropero')return f;let W=f.w||.5,D=f.d||1.5;if(f.r%2)[W,D]=[D,W];return W<D?{...f,type:'comoda',r:iz?3:1,w:D,d:W}:{...f,type:'comoda',r:(f.y>5?f.y>7.5:f.y>2.5)?0:2,w:W,d:D}});
function load(){const a=load0();return z23()?a14(a):a}
function load0(){try{if(z23()&&!localStorage.getItem(key())){const w=JSON.parse(localStorage.getItem('mono3d-v10-b'));if(Array.isArray(w))return w.filter(f=>KIT[f.type]);const u=JSON.parse(localStorage.getItem('mono3d-v4-b'));if(Array.isArray(u))return corre3(u.filter(f=>KIT[f.type]));const v=JSON.parse(localStorage.getItem('mono3d-v2-b'));if(Array.isArray(v))return corre3(v.filter(f=>KIT[f.type]).map(f=>({...f,x:f.x>=7.5?f.x-7.5:f.x+2.5})))}
 const s=JSON.parse(localStorage.getItem(key()));if(Array.isArray(s))return s.filter(f=>KIT[f.type])}catch(e){}return defaults()}
function save(){try{localStorage.setItem(key(),JSON.stringify(furn))}catch(e){}if(alMover)alMover()}
function roomAt(x,y){if(y<0)return 'patio';if(x>=dep&&(!cx||x<2.5))return 'd';x-=cx;if(x>=3&&x<4.5)return 'p';return y>=5?(x<3?'u1':'u2'):(x<3?'u3':'u4')}
// CAMBIO v11: puerta del depósito, de fierro y vidrio. abre: 0 = cerrada, 1 = guardada en el hueco. chica: la puerta de 0,90 que lleva adentro
let porton=null,hojita=null,abre=0,meta=0,chica=0,metaC=0;
function moverPorton(){if(porton){porton.position.x=abre*data().porton.corre;hojita.rotation.y=-chica*Math.PI/2}
 $('por').textContent=meta?'Cerrar puerta del depósito':'Abrir puerta del depósito';$('chi').textContent=metaC?'Cerrar puerta chica':'Abrir puerta chica'}
// La corrediza solo se mueve con la chica cerrada, y la chica solo se abre con la corrediza cerrada
function animaPorton(){const ir=(a,b,v)=>Math.abs(b-a)<=v?b:a+Math.sign(b-a)*v;
 if(abre!=meta){if(chica>0)chica=ir(chica,0,.03);else abre=ir(abre,meta,.012)}else chica=ir(chica,metaC,.03);
 moverPorton();draw();if(abre!=meta||chica!=metaC)requestAnimationFrame(animaPorton)}
function armarPorton(D){const p=D.porton,fe=new THREE.MeshLambertMaterial({color:0x2b2f36}),vi=new THREE.MeshLambertMaterial({color:0x9fd4ea,transparent:true,opacity:.42,depthWrite:false}),[a,b,z0,z1]=p.chica,t=.05,m=.75,T='Puerta corrediza del depósito: 2,50 m, fierro y vidrio',C='Puerta chica: 0,90 × 2,10 m';
 porton=new THREE.Group();groups.d.add(porton);const B=(x0,x1,u0,u1,mt=fe)=>bx(porton,x0,p.y0+(mt==vi?.02:0),x1,p.y1-(mt==vi?.02:0),u0,u1,mt,0,T);
 // CAMBIO v12: la puerta chica va a la derecha, mirando desde la calle
 B(p.x0,p.x0+t,.01,p.z);B(m,m+t,.01,p.z);B(a-t,a,.01,p.z);B(b,p.x1,.01,p.z);B(a,b,z1,z1+t);B(p.x0,p.x1,p.z-t,p.z);B(p.x0,p.x1,.01,z0);B(p.x0,a,1.05,1.1);
 B(a,b,z1+t,p.z-t,vi);for(const [x,y] of [[p.x0+t,m],[m+t,a-t]]){B(x,y,z0,1.05,vi);B(x,y,1.1,p.z-t,vi)}
 // la chica gira sobre su costado derecho, hacia adentro, y queda contra el muro del Cuarto 3
 hojita=new THREE.Group();hojita.position.set(b-5,0,5-(p.y0+p.y1)/2);porton.add(hojita);const w=b-a,H=(x0,x1,u0,u1,mt=fe,g=.045)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(x1-x0,u1-u0,g),mt);q.position.set(-(x0+x1)/2,(u0+u1)/2,0);put(hojita,q,0,C)};
 H(.005,t,z0,z1);H(w-t,w-.005,z0,z1);H(t,w-t,z0,z0+t);H(t,w-t,z1-t,z1);H(t,w-t,1.05,1.1);H(t,w-t,z0+t,1.05,vi,.01);H(t,w-t,1.1,z1-t,vi,.01);H(w-.13,w-.07,1.0,1.03,new THREE.MeshLambertMaterial({color:0xd8dde3}),.06);// manija embutida: si sobresale, choca con el muro
 moverPorton()}
// CAMBIO v14: corredizas de los baños, de 2 hojas que se guardan una sobre otra. aB: 0 = cerradas, 1 = abiertas
let banos=[],aB=0,metaB=0;
function abreBano(q,f){q.h[0].position.x=q.sg*f*(q.paso+.02);q.h[1].position.x=q.sg*f*q.L;q.f=f}
function moverBanos(){for(const q of banos)abreBano(q,aB);$('ban').textContent=metaB?'Cerrar puertas de los baños':'Abrir puertas de los baños'}
function animaBanos(){aB=Math.abs(metaB-aB)<=.03?metaB:aB+Math.sign(metaB-aB)*.03;moverBanos();draw();if(aB!=metaB)requestAnimationFrame(animaBanos)}
function puertaBano(d){const [x0,x1]=d.paso,y=d.a[1],s=d.adentro,sg=x1>x0?1:-1,L=d.hoja,g=G((x0+x1)/2,y+s*.1),ma=new THREE.MeshLambertMaterial({color:0x0e7490}),pa=new THREE.MeshLambertMaterial({color:0xd6edf3}),ri=new THREE.MeshLambertMaterial({color:0x2b2f36}),T='Puerta corrediza del baño: 2 hojas, paso de 0,63 m';
 const B=(p,a,b,v,e,z0,z1,m)=>bx(p,Math.min(a,b),y+s*v-e/2,Math.max(a,b),y+s*v+e/2,z0,z1,m,0,T),fin=x1+sg*(.03+L);
 B(g,x0,fin,.08,.036,2.03,2.08,ri);B(g,x0,fin,.08,.036,.012,.022,ri);
 const h=[x0,x1+sg*(.02-L)].map((u,i)=>{const p=new THREE.Group(),v=i?.09:.07,e=.016,w=u+sg*L;g.add(p);
  B(p,u,u+sg*.045,v,e,.025,2.03,ma);B(p,w-sg*.045,w,v,e,.025,2.03,ma);for(const [a,b] of [[.025,.11],[.98,1.04],[1.96,2.03]])B(p,u+sg*.045,w-sg*.045,v,e,a,b,ma);for(const [a,b] of [[.11,.98],[1.04,1.96]])B(p,u+sg*.045,w-sg*.045,v,e*.5,a,b,pa);
  if(!i)B(p,u+sg*.012,u+sg*.033,v,e+.002,.9,1.12,ri);return p});// jaladera embutida
 banos.push({h,sg,L,paso:Math.abs(x1-x0),x:(x0+x1)/2,y,f:0,k:roomAt((x0+x1)/2,y+s*.1)})}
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
  if(!i)return;const a=p[i-1],c=[0,1];for(const [k,cs] of [[0,cortesX()],[1,[0,5]]])for(const v of cs){const t=(v-a[k])/(q[k]-a[k]);if(t>0&&t<1)c.push(t)}
  c.sort((m,n)=>m-n);for(let j=1;j<c.length;j++){const at=t=>a.map((v,k)=>v+(q[k]-v)*t),A=at(c[j-1]),B=at(c[j]),va=V(A),vb=V(B),d=vb.clone().sub(va),L=d.length();if(L<.001)continue;
   const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,L,10),mt);m.position.copy(va).add(vb).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());put(G((A[0]+B[0])/2,(A[1]+B[1])/2),m,capa,txt)}});
 paths.push({p,capa,r})}
function tag(t,x,y,z,capa,c){const e=document.createElement('span');e.textContent=t;if(c)e.style.setProperty('--c',c);$('tags').append(e);const q={e,x,y,z,capa};tags.push(q);return q}
function pared([x0,y0,x1,y1,op],mt,vid){const h=x0!=x1,t=.06,a=h?Math.min(x0,x1):Math.min(y0,y1),b=h?Math.max(x0,x1):Math.max(y0,y1),H=2.5;
 const trozo=(s,e,z0,z1,m)=>{if(e-s<.001||z1<=z0)return;const cs=[s,...(h?cortesX():cx&&x0==0?[]:[5]).filter(v=>v>s&&v<e),e];
  for(let i=1;i<cs.length;i++){const p=cs[i-1],q=cs[i],c=Math.min(9.99,Math.max(.01,(p+q)/2)),ins=v=>v>0&&v<10,k=d=>{const x=h?c:x0+d,y=h?y0+d:c;return ins(x)&&ins(y)?roomAt(x,y):null},m1=k(-.15),m2=k(.15);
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
 const f=fam()=='f'?1:-1,Y=f<0?0:10,z=.02;
 for(const [a,b] of (cx?[[0,2.5],[2.5,5.5],[5.5,7],[7,10]]:[[0,3],[3,4.5],[4.5,7.5],[7.5,10]]))cota('fuera','all',[a,Y+f*.5,z],[b,Y+f*.5,z],m2(b-a)+' m');
 cota('fuera','all',[0,Y+f*1.15,z],[10,Y+f*1.15,z],'10,00 m');
 const c=[0,D.D,D.D+.9,5,5+D.bd,5+D.bd+.9,10];for(let i=1;i<7;i++)cota('fuera','all',[-.7,c[i-1],z],[-.7,c[i],z],m2(c[i]-c[i-1])+' m');
 cota('fuera','all',[-1.9,0,z],[-1.9,10,z],'10,00 m');cota('fuera','all',[10.35,Y,0],[10.35,Y,2.5],'Alto 2,50 m');
 // sobre los muros de cada ambiente: z=0 aquí es el borde de arriba del corte
 [['u1',1,1],['u2',0,1],['u3',1,0],['u4',0,0]].forEach(([k,l,t])=>{const U=u=>cx+(l?u:7.5-u),W=v=>t?10-v:v,h=.06,n=(u0,v0,u1,v1)=>cota('dentro',k,[U(u0),W(v0),h],[U(u1),W(v1),h],m2(Math.abs(u1-u0)+Math.abs(v1-v0))+' m');
  const q=z23()&&k=='u3'?.22:0;// CAMBIO v10: el Cuarto 3 empieza en el muro nuevo
  n(0,q,3,q);n(0,q,0,D.D);n(0,D.D,0,D.D+.9);n(0,5-D.bd,0,5);n(0,4.95,3-D.bw,4.95);n(3-D.bw,4.95,3,4.95);n(3,q,3,5)});
 cota('dentro','p',[3+cx,0,.06],[4.5+cx,0,.06],'1,50 m');cota('dentro','p',[3.02+cx,0,.06],[3.02+cx,10,.06],'10,00 m');cota('dentro','d',[dep,0,.06],[dep+2.5,0,.06],'2,50 m');cota('dentro','d',[dep+2.45,0,.06],[dep+2.45,10,.06],'10,00 m')}
// qué medidas tocan: por fuera en la vista completa, por dentro al acercarse a un cuarto o separar las piezas
const altoCorte=()=>Math.min(2.5,+$('ch').value);
function verCota(tipo,k){if(!$('med').checked||andando)return false;const sep=+$('ex').value>0,uno=room!='all'&&room!='patio';return tipo=='fuera'?!sep&&!uno:(!uno&&sep)||(uno&&k==room)}
function build(){
 if(alConstruir)alConstruir();situar();
 Object.values(groups).forEach(g=>S.remove(g));dots.forEach(d=>S.remove(d.m));groups={};meshes=[];sel=null;tags=[];puntos=[];paths=[];dots=[];$('tags').textContent='';
 for(const k in EX){groups[k]=new THREE.Group();S.add(groups[k])}
 const D=data(),A=['u1','u2','u3','u4'].map(k=>ROOMS[k].r),suelo=c=>new THREE.MeshLambertMaterial({color:c,transparent:fam()=='f',opacity:fam()=='f'?.45:1,depthWrite:fam()!='f'}),sf=suelo(0xead9bd);
 ['u1','u2','u3','u4'].forEach((k,i)=>bx(groups[k],...A[i],-.08,0,sf));
 bx(groups.p,3+cx,0,4.5+cx,10,-.08,0,suelo(0xcfcfcf));bx(groups.d,dep,0,dep+2.5,10,-.08,0,suelo(0xbfc5ca));
 const agua=suelo(0xaedbe8);for(const r of D.rects){const [a,b,c,d]=r.bath;bx(G((a+c)/2,(b+d)/2),a,b,c,d,0,.012,agua)}
 const mt=new THREE.MeshLambertMaterial({color:0x9fb0cc}),vid=new THREE.MeshLambertMaterial({color:0xffd500,transparent:true,opacity:.75});muros=[mt];
 for(const w of D.walls)pared(w,mt,vid);
 const mad=new THREE.MeshLambertMaterial({color:0x9a6a3c});muros.push(mad);banos=[];
 for(const d of D.doors){if(d.t=='batiente'){const x0=Math.min(d.hx,d.ox),x1=Math.max(d.hx,d.ox),y0=Math.min(d.hy,d.oy),y1=Math.max(d.hy,d.oy);bx(G((x0+x1)/2,(y0+y1)/2),x0-.02,y0-.02,x1+.02,y1+.02,.01,2.03,mad)}
  else if(d.paso)puertaBano(d);
  else{const a=Math.min(d.a[0],d.b[0]),w=Math.abs(d.a[0]-d.b[0]),y=d.a[1],s=y>5?-1:1;bx(G(a+w/2,y),a,y+s*.09-.015,a+w*.45,y+s*.09+.015,.01,2.03,mad)}}
 moverBanos();
 const bl=M(0xffffff),ce=M(0x8fc7da);
 for(const f of D.fix){const x=f.c?f.c[0]:(f.r[0]+f.r[2])/2,y=f.c?f.c[1]:(f.r[1]+f.r[3])/2,g=G(x,y);
  if(f.n=='ducha'){const [a,b,c,d]=f.r;bx(g,a,b,c,d,.01,.1,bl,0,'Ducha');bx(g,a+.05,b+.05,c-.05,d-.05,.1,.105,ce)}
  // CAMBIO: lavaplatos al lado de cada baño
  if(f.n=='lavaplatos'){const [a,b,c,d]=f.r,[e,h,i,j]=f.pila,ac=M(0xc3cbd4),t='Lavaplatos: '+m2(c-a)+' × '+m2(d-b)+' m aprox.',s=y>5?1:-1,gx=(e+i)/2,gy=y+s*.17;
   bx(g,a,b,c,d,.01,.82,M(0xe9e4da),0,t);bx(g,a-.01,b-.01,c+.01,d+.01,.82,.87,ac,0,t);bx(g,e,h,i,j,.87,.878,M(0x5f6b78),0,t);bx(g,gx-.015,gy-.015,gx+.015,gy+.015,.87,1.1,ac);bx(g,gx-.015,Math.min(gy,gy-s*.14),gx+.015,Math.max(gy,gy-s*.14),1.08,1.11,ac)}
  if(f.n=='inodoro'){bx(g,...f.tank,.35,.78,bl,0,'Inodoro');cy(g,x,y,.01,.4,f.rx,f.ry,bl,0,'Inodoro');cy(g,x,y,.4,.41,f.rx*.7,f.ry*.7,ce)}
  if(f.n=='lavamanos'){cy(g,x,y,.01,.7,.07,.07,bl);cy(g,x,y,.7,.82,f.rx,f.ry,bl,0,'Lavamanos');cy(g,x,y,.82,.825,f.rx*.7,f.ry*.7,ce)}}
 [['Cuarto 1',1.4,8.6],['Cuarto 2',6.1,8.6],['Cuarto 3',1.4,1.4],['Cuarto 4',6.1,1.4],['Pasillo',3.75,8.8],['Depósito',dep+1.5-cx,6.2]].forEach(([t,x,y])=>tag(t,x+cx,y,.7));
 // CAMBIO v10: puerta corrediza del depósito y muro nuevo del Cuarto 3
 porton=hojita=null;if(D.porton){armarPorton(D);if(mode!='b'){}else{tag('Puerta corrediza 2,50 m',.75,.11,1.35,0,'#2b2f36').pri=1;tag('Puerta chica 0,90 × 2,10',1.94,.11,.55,0,'#2b2f36').pri=1;tag('Muro nuevo, hueco 10 cm',4,.22,1.5,0,'#8a5a2b').pri=1}}
 // CAMBIO v5: ventana nueva del Cuarto 4, solo en la de 2,30
 if(mode=='b'){tag('Ventana 2,50 × 2 m',8.5,0,1.2,0,'#b38f00');tags[tags.length-1].pri=1}
 // CAMBIO v7: medidas del baño y de sus artefactos
 if(mode=='b'){const D1=(t,x,y,z,o)=>Object.assign(tag(t,x,y,z,0,'#0b7285'),o);
  for(const q of banos)D1('Puerta corrediza del baño',q.x,q.y,1.35,{det:1});
  for(const r of D.rects){const [a,b,c,d]=r.bath;D1('Baño 1,80 × 1,20 m',(a+c)/2,(b+d)/2,1.75,{ban:1})}
  for(const f of D.fix){if(f.n=='ducha')D1('Ducha 0,82 × 0,62',(f.r[0]+f.r[2])/2,(f.r[1]+f.r[3])/2,.15,{det:1});if(f.n=='inodoro')D1('Inodoro 0,74 × 0,40',...f.c,.5,{det:1});if(f.n=='lavamanos')D1('Lavamanos 0,40 × 0,36',...f.c,.95,{det:1});if(f.n=='lavaplatos')D1('Lavaplatos 1,05 × 0,42',(f.r[0]+f.r[2])/2,(f.r[1]+f.r[3])/2,1.1,{det:1})}}
 const tl=tag('Lavaplatos',.76+cx,5.29,1.25,fam()=='f'?'agua':0,fam()=='f'?'#f07a1a':0);if(mode=='b')tl.todo=1;
 if(fam()=='e'){const K=CAPAS.e,osc=M(0x2b3140),R0={acom:.03,ducha:.03,toma:.022,ilum:.022};
  for(const c of D.cab)tubo(c.p,R0[c.t],K[c.t][1],c.t,K[c.t][0]);
  for(const e of D.elec){const [x,y,z]=e.p,g=G(x,y);
   if(e.t=='foco'){const m=new THREE.Mesh(esfera,new THREE.MeshBasicMaterial({color:0xffe14d}));m.scale.setScalar(.15);m.position.set(x-5,z-.1,5-y);put(g,m,'ilum','Foco · '+e.room+' · cable 14 AWG')}
   if(e.t=='toma')bx(g,x-.1,y-.1,x+.1,y+.1,z-.12,z+.1,M(0x0068b8),'toma','Tomacorriente · '+e.room+' · cable 12 AWG');
   if(e.t=='interruptor')bx(g,x-.07,y-.07,x+.07,y+.07,z-.1,z+.1,osc,'ilum','Interruptor · '+e.room);
   if(e.t=='tablero')bx(g,x-(e.giro?.06:.16),y-(e.giro?.15:.06),x+(e.giro?.06:.16),y+(e.giro?.15:.06),z-.22,z+.22,osc,'acom','Tablero de distribución · '+e.room);
   if(e.t=='ducha')cy(g,x,y,z-.1,z+.1,.15,.15,M(0xc2187a),'ducha','Ducha eléctrica · '+e.room+' · 5400 W');
   if(e.t=='medidores'&&e.giro!==undefined||e.t=='medidores'&&z23()){bx(g,x-.07,y-.22,x+.07,y+.24,.8,1.6,osc,'acom','Tablero de 6 medidores');for(let i=0;i<6;i++){const a=y-.19+(i%3)*.14,b=.86+Math.floor(i/3)*.37;bx(g,x-.11,a,x-.05,a+.11,b,b+.29,bl,'acom','Medidor')}
    tubo([[x,y,.8],[x,y,-.25]],.02,'#1b8a3a','acom','Punto a tierra');paths.pop()}else if(e.t=='medidores'){bx(g,4.3,.06,4.44,.52,.8,1.6,osc,'acom','Tablero de 6 medidores');for(let i=0;i<6;i++){const a=.09+(i%3)*.14,b=.86+Math.floor(i/3)*.37;bx(g,4.26,a,4.32,a+.11,b,b+.29,bl,'acom','Medidor')}
    tubo([[4.37,.28,.8],[4.37,.28,-.25]],.02,'#1b8a3a','acom','Punto a tierra');paths.pop()}}
  // CAMBIO v13: en la de 2,30 cada punto lleva su nombre y su altura al acercarse a un cuarto
  if(z23()){for(const e of D.elec)if(e.n)Object.assign(tag(e.n=='D'?'Ducha 5400 W':e.n=='TD'?'Tablero':e.n[0]=='L'?e.n:e.n+', a '+m2(e.p[2])+' m',e.p[0],e.p[1],e.p[2]+.16,e.c,K[e.c][1]),{det:1});
   const q=(t,n,r)=>D.elec.find(e=>e.t==t&&(!n||e.n==n&&e.room==r)).p,T=(x,p,c,d=.25)=>tag(x,p[0],p[1],p[2]+d,c,K[c][1]).todo=1;T('6 medidores',q('medidores'),'acom',.5);T('Tablero del cuarto',q('tablero','TD','Cuarto 3'),'acom');T('Foco',q('foco','L1','Cuarto 1'),'ilum');T('Toma',q('toma','T1','Cuarto 1'),'toma');T('Ducha',q('ducha','D','Cuarto 2'),'ducha')}else{
  tag('6 medidores',4.3,.1,1.75,'acom','#c00000');tag('Tablero del cuarto',2.1,3.7,1.95,'acom','#c00000');tag('Foco',1.45,2.1,2.6,'ilum','#e68a00');tag('Toma',.12,.5,.7,'toma','#0068b8');tag('Ducha',5.0,4.5,2.4,'ducha','#c2187a')}}
 if(fam()=='f'){const K=CAPAS.f,q=groups.patio,O='#f07a1a',B='#2f6fd0';
  bx(q,-.2,-8,10.2,-.06,-.12,-.06,new THREE.MeshLambertMaterial({color:0xbfd4a8,transparent:true,opacity:.6,depthWrite:false}));bx(q,-.2,-12.2,10.2,-8,-.12,-.06,new THREE.MeshLambertMaterial({color:0xbcc0c4,transparent:true,opacity:.6,depthWrite:false}));
  for(const c of D.pipes)tubo(c.p,c.t=='des'?.075:.05,K[c.t][1],c.t,c.t=='des'?'Tubo de desagüe':'Tubo de agua potable');
  const cj=new THREE.MeshLambertMaterial({color:0x7a7f88,transparent:true,opacity:.7});
  for(const [x,y] of D.cajas){bx(q,x-.35,y-.35,x+.35,y+.35,-.75,.03,cj,'des','Caja de alcantarilla');tag('Caja de alcantarilla',x-.3,y,.1,'des',B)}
  for(const [x,y] of D.tanques){cy(q,x,y,0,1.6,.85,.85,M(0x3c6ec8),'agua','Tanque de agua');cy(q,x,y,1.6,1.78,.4,.4,M(0x2c559e),'agua','Tanque de agua');tag('Tanque de agua',x,y,2.1,'agua',O)}
  tag('Red de EPSAS',z23()?7.2:5,-11.4,.3,'agua',O);tag('Alcantarilla a la calle',z23()?5.9:3.4,-12,.2,'des',B);tag('Patio, largo sin medida',1.5,-3.6,0);tag('Hacia la calle',1.2,-10.4,0)}
 medidas(D);
 if(!groups.patio.children.length&&room=='patio')room='all';
 furn=load();furn.forEach(addMesh);
 // CAMBIO: bolitas que recorren cables y tubos en el sentido real
 for(const o of paths){let L=0;o.l=[0];for(let i=1;i<o.p.length;i++){L+=Math.hypot(...o.p[i].map((v,k)=>v-o.p[i-1][k]));o.l.push(L)}o.L=L;const n=Math.max(1,Math.round(L/1.3));
  const mt=new THREE.MeshBasicMaterial({color:fam()=='e'?0xffffff:o.capa=='agua'?0xffe9d2:0xd9e8ff});for(let i=0;i<n;i++){const m=new THREE.Mesh(esfera,mt);m.scale.setScalar(o.r*1.55);m.userData.capa=o.capa;dots.push({m,o,s:i*L/n})}}
 ui();apply()}
// CAMBIO v14: en la de 2,30 las sillas y las cómodas tienen forma. El bloque queda invisible y sirve para tocarlas y moverlas. El frente es +z
function vestir(m,f,w,h,d){const L=c=>new THREE.MeshLambertMaterial({color:c}),lin=new THREE.LineBasicMaterial({color:0x222233}),ps=[],P=(x0,x1,y0,y1,z0,z1,mt,bo)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0),mt);q.position.set((x0+x1)/2,(y0+y1)/2-h/2,(z0+z1)/2);m.add(q);if(bo)q.add(new THREE.LineSegments(new THREE.EdgesGeometry(q.geometry),lin));if(!ps.includes(mt))ps.push(mt)},a=w/2,b=d/2;
 m.material.visible=false;
 if(f.type=='silla'){const pa=L(0x6b4423),ve=L(0x2fa36b),t=.036;
  P(-a,-a+t,0,.43,b-t,b,pa);P(a-t,a,0,.43,b-t,b,pa);P(-a,-a+t,0,h,-b,-b+t,pa,1);P(a-t,a,0,h,-b,-b+t,pa,1);
  P(-a,a,.41,.44,-b,b,pa,1);P(-a+.02,a-.02,.44,.48,-b+.045,b-.01,ve,1);P(-a+t,a-t,.64,h-.03,-b+.005,-b+.03,ve,1);P(-a+t,a-t,.2,.225,-b+.008,-b+.028,pa);P(-a+t,a-t,.2,.225,b-.028,b-.008,pa)}
 else{const cu=L(0xa8692a),fr=L(0xe0a050),ja=L(0x2b2f36),z=b-.035,n=3,y0=.08,al=(h-.03-y0)/n;
  P(-a+.02,a-.02,0,y0,-b+.02,z-.04,ja);P(-a+.01,a-.01,y0,h-.03,-b,z,cu,1);P(-a,a,h-.03,h,-b,b,cu,1);
  for(let i=0;i<n;i++)for(const [p,q] of [[-a+.025,-.008],[.008,a-.025]]){const v=y0+i*al;P(p,q,v+.01,v+al-.01,z,z+.018,fr,1);const c=(p+q)/2;P(c-.08,c+.08,v+al*.58,v+al*.58+.018,z+.018,b,ja)}}
 m.userData.piel=ps}
function addMesh(f){const [,w0,h,d0,c]=KIT[f.type],w=f.w||w0,d=f.d||d0,m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshLambertMaterial({color:c}));
 const conForma=z23()&&(f.type=='silla'||f.type=='comoda');
 if(!conForma){const edge=new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry),new THREE.LineBasicMaterial({color:0x222233}));m.add(edge)}
 if(f.type=='cama'){const p=new THREE.Mesh(new THREE.BoxGeometry(w-.2,.12,.4),M(0xffffff));p.position.set(0,h/2+.05,-d/2+.3);m.add(p)}
 m.userData={f,h};if(conForma)vestir(m,f,w,h,d);meshes.push(m);place(m);
 // CAMBIO v7: medida de cada mueble; lo sigue si lo mueves
 if(mode=='b')Object.assign(tag(`${f.type=='cocina'?'Mesón':KIT[f.type][0]} ${m2(Math.max(w,d))} × ${m2(Math.min(w,d))}`,f.x,f.y,Math.min(h,1.5)+.12,0,'#8a5a00'),{m,det:1});
 return m}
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
 cam.r=k=='all'?24:k=='patio'?21:k=='p'||k=='d'?15:9;if(fam()=='f'&&k=='all'){cam.t.z=5.5;cam.r=37}ui();apply()}
// CAMBIO v7: «desde sus ojos» usa otra cámara
function draw(){const fv=ojos?68:40;if(C.fov!=fv){C.fov=fv;C.updateProjectionMatrix()}
 const s=Math.sin(cam.e),k=Math.max(1,1.1/C.aspect);C.position.set(cam.t.x+cam.r*k*Math.cos(cam.e)*Math.sin(cam.a),cam.t.y+cam.r*k*s,cam.t.z+cam.r*k*Math.cos(cam.e)*Math.cos(cam.a));
 C.lookAt(cam.t);if(ojos){C.position.set(ojos.x-5,1.58,5-ojos.y);C.lookAt(ojos.x-5+Math.cos(ojos.a)*3,1.2,5-ojos.y-Math.sin(ojos.a)*3)}
 meshes.forEach(m=>{for(const q of m.userData.piel||[m.material])q.emissive.set(m==sel?0x884400:0)});pintar();
 const [x0,y0,x1,y1]=ROOMS[room].r,n=v=>String(+v.toFixed(1)).replace('.',',');
 // CAMBIO: la barra muestra también la pieza tocada; el patio no lleva medida porque no figura en los datos
 $('info').hidden=vista=='i';$('info').textContent=vista=='p'?MODES[mode]+(sub?' · '+SUBS[mode][sub].toLowerCase():''):aviso||tocado||(MODES[mode]+(room=='all'||room=='patio'?'':` · ${ROOMS[room].n}: ${n(x1-x0)} × ${z23()&&room=='u3'?'4,78':n(y1-y0)} m`+(mode=='b'&&room[0]=='u'?` · dormitorio ${room=='u3'?'2,08':'2,3'} × 3 m · comedor 1,8 × 2,25 m`:''))+(sel?` · ${KIT[sel.userData.f.type][0]}: ${['width','depth','height'].map(q=>m2(sel.geometry.parameters[q])).join(' × ')} m`:''));
 const vis=vista=='m'&&$('etq').checked,L=new Map(etiquetas(V.clientWidth,V.clientHeight,innerWidth<=760?.85:1).map(q=>[q.t,q]));
 for(const t of tags){const q=L.get(t),on=vista=='m'&&q&&(vis||t.cota);t.e.hidden=!on;if(on)t.e.style.transform=`translate(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px) translate(-50%,-50%)`}}
// CAMBIO: la maqueta y encima las medidas, sin que los cortes las toquen
function pintar(){for(const g of Object.values(gc)){const {tipo,k}=g.userData,o=k=='all'?[0,0]:off(k);g.visible=verCota(tipo,k);g.position.set(o[0],tipo=='dentro'?altoCorte():0,-o[1])}
 const cl=R.clippingPlanes;if(ojos)R.clippingPlanes=[];R.autoClear=true;R.render(S,C);R.autoClear=false;R.clippingPlanes=[];R.render(SC,C);R.clippingPlanes=cl;R.autoClear=true}
// CAMBIO: posición de cada etiqueta; si dos chocan queda la primera y al acercarse aparecen las demás
function etiquetas(w,h,esc){const u=[],sal=[],et=$('etq').checked,ord=t=>t.pri?-1:t.cota?0:t.ban?.5:t.det?1.5:t.capa?1:2;if(ojos)return sal;
 for(const t of [...tags].sort((a,b)=>ord(a)-ord(b))){if(!t.cota&&!et)continue;
  // CAMBIO v7: al caminar solo se ven los pasos angostos; las medidas de muebles salen al acercarse a un cuarto
  if(andando?!t.cam||t.oc:t.cam)continue;if(t.m){t.x=t.m.userData.f.x;t.y=t.m.userData.f.y;if(!t.m.visible)continue}
  if((t.det||t.ban)&&!$('mub').checked||t.det&&room!=roomAt(t.x,t.y)||t.todo&&room!='all')continue;
 const k=t.cota?t.k:roomAt(t.x,t.y),o=k=='all'?[0,0]:off(k);
  if(t.cota?!verCota(t.cota,t.k):!groups[k].visible||(t.capa&&!capaOn[t.capa]))continue;
  const p=new THREE.Vector3(t.x-5+o[0],t.z+(t.cota=='dentro'?altoCorte():0),5-t.y-o[1]).project(C);if(p.z>=1)continue;
  const x=(p.x+1)/2*w,y=(1-p.y)/2*h,a=(t.e.textContent.length*7.4+(t.cota?8:20))*esc/2;
  if(u.some(q=>Math.abs(q[0]-x)<q[2]+a+2&&Math.abs(q[1]-y)<(t.cota?20:24)*esc))continue;u.push([x,y,a]);sal.push({t,x,y,a})}
 return sal}
let tocado='';
function buttons(id,obj,fn){for(const k in obj){const b=document.createElement('button');b.textContent=obj[k];b.dataset.k=k;b.onclick=()=>fn(k);$(id).append(b)}}
// CAMBIO: interfaz de los tres planos, vista 3D o plano, capas y datos
const fam=()=>({b:'a',g:'e',h:'f'})[mode]||mode;
function ui(){for(const [id,v] of [['modes',z23()?'b':'a'],['rooms',room],['planos',fam()],['vista',vista]])for(const b of $(id).children){b.classList.toggle('on',b.dataset.k==v);b.setAttribute('aria-pressed',b.dataset.k==v)}
 $('rooms').querySelector('[data-k=patio]').hidden=fam()!='f';$('solo').classList.toggle('on',solo);$('solo').setAttribute('aria-pressed',solo);
 $('distri').hidden=false;$('mub-l').hidden=mode!='b';$('por').hidden=$('chi').hidden=$('ban').hidden=mode!='b'||vista!='m';for(const [k,v] of [['ropero',z23()],['comoda',!z23()]])$('add').querySelector(`[data-k=${k}]`).hidden=v;$('sub2').hidden=$('zoom').hidden=!z23()||vista!='p';for(const b of $('sub2').children){b.classList.toggle('on',+b.dataset.k==sub);b.setAttribute('aria-pressed',+b.dataset.k==sub)}$('andar').hidden=mode!='b'||vista!='m';$('con').hidden=!CAPAS[mode];$('muebles').hidden=!$('mob').checked;$('solo3d').hidden=vista!='m';$('hoja').hidden=vista!='p';$('flujo').hidden=vista!='m';
 // CAMBIO: apartado de impresión
 const im=vista=='i';$('papel').hidden=$('impop').hidden=!im;$('planos').hidden=$('datos').hidden=im;if(im)$('con').hidden=$('distri').hidden=true;$('flujo').classList.toggle('on',fluye);$('flujo').setAttribute('aria-pressed',fluye)}
function panel(){const c=CAPAS[mode]||{},d=DATOS[mode];
 $('capas').innerHTML=Object.entries(c).map(([k,[t,h]])=>`<label class="ck"><input type="checkbox" id="capa-${k}" ${capaOn[k]?'checked':''}><i style="background:${h}"></i>${t}</label>`).join('');
 for(const k in c)$('capa-'+k).onchange=e=>{capaOn[k]=e.target.checked;apply()};
 const tabla=d=>`<h2>${d.t}</h2><table>${d.f.map(([a,b,r])=>`<tr${r?' class="rojo"':''}><td>${a}</td><td>${b}</td></tr>`).join('')}</table>`+(d.l?`<div class="pend"><b>${d.p}</b><ul>${d.l.map(x=>`<li>${x}</li>`).join('')}</ul></div>`:'');
 // CAMBIO v8: en la de 2,30 la tabla acompaña al plano que se está viendo
 $('datos').classList.toggle('b','bg'.includes(mode));$('datos').innerHTML=mode=='g'?tabla(d)+tabla(DATOS.gp):mode!='b'?tabla(d):vista=='p'?tabla([d,DATOS.bm,DATOS.bc][sub]):tabla(d)+tabla(DATOS.bm);
 // pestañas del plano 2D según lo que se está viendo
 $('sub2').replaceChildren();if(SUBS[mode])buttons('sub2',Object.fromEntries(SUBS[mode].map((t,i)=>[i,t])),k=>{sub=+k;panel();ui();apply()});const ley=!sub||mode=='h';
 $('hoja').classList.toggle('b',z23());$('hoja').innerHTML=z23()?PLANOS[mode][sub]+(ley?PLANOS['l'+mode][0]:''):PLANOS[mode].join('')+PLANOS['l'+fam()][0];[...$('hoja').children].forEach((e,i,l)=>{const b=e.viewBox.baseVal;e.style.setProperty('--r',b.width/b.height);if(i==l.length-1&&ley)e.classList.add('ley');else if(i||sub)e.classList.add('det')});lupa(1)}
// CAMBIO v8: lupa del plano 2D. Mantiene quieto el punto que estás mirando
function lupa(z,px,py){const h=$('hoja'),s=h.firstElementChild;if(!s)return;const r=h.getBoundingClientRect();px=px??r.left+r.width/2;py=py??r.top+r.height/2;const a=s.getBoundingClientRect(),fx=(px-a.left)/(a.width||1),fy=(py-a.top)/(a.height||1);
 zm=Math.min(6,Math.max(1,z));h.style.setProperty('--z',zm);const b=s.getBoundingClientRect();if(zm==1){h.scrollTo(0,0)}else{h.scrollLeft+=b.left+fx*b.width-px;h.scrollTop+=b.top+fy*b.height-py}
 $('z-m').disabled=zm<=1;$('z-p').disabled=zm>=6;$('z-a').textContent=zm==1?'Ajustado':Math.round(zm*100)+' %'}

function irA(k){const antes=mode,f0=fam();mode=k;const cambia=f0!=fam();tocado='';if(antes!=k)sub=0;
 if(cambia){const a=fam()=='a';$('mob').checked=a;$('tr').value=a?0:.8;$('ch').value=a?1.6:2.6}
 panel();build();if(cambia)room='all';focus(room);if(antes!=mode)try{history.replaceState(null,'','#'+HASH[mode])}catch(e){}}
// CAMBIO v13: al cambiar de plano se conserva la distribución, y al revés
buttons('planos',PLAN,k=>irA(GRUPO[k][z23()?1:0]));buttons('modes',DIST,k=>irA(GRUPO[fam()][k=='b'?1:0]));
buttons('vista',{m:'Maqueta 3D',p:'Plano 2D',i:'Imprimir'},k=>{vista=k;if(k!='m'&&alConstruir)alConstruir();if(k=='i'){fotos={};hojas()}panel();ui();apply()});
// CAMBIO v8: pestañas y lupa del plano de 2,30
$('z-p').onclick=()=>lupa(zm*1.5);$('z-m').onclick=()=>lupa(zm/1.5);$('z-a').onclick=()=>lupa(1);
{const h=$('hoja');let pan=null,pz=0;
 h.addEventListener('pointerdown',e=>{if(!z23()||e.pointerType!='mouse'||e.button)return;pan=[e.clientX,e.clientY,h.scrollLeft,h.scrollTop];h.setPointerCapture(e.pointerId);h.classList.add('agarra')});
 h.addEventListener('pointermove',e=>{if(pan){h.scrollLeft=pan[2]-e.clientX+pan[0];h.scrollTop=pan[3]-e.clientY+pan[1]}});
 const fin=()=>{pan=null;h.classList.remove('agarra')};h.addEventListener('pointerup',fin);h.addEventListener('pointercancel',fin);
 h.addEventListener('dblclick',e=>{if(z23())lupa(zm>=3?1:zm*2,e.clientX,e.clientY)});
 h.addEventListener('wheel',e=>{if(!z23()||!e.ctrlKey)return;e.preventDefault();lupa(zm*(e.deltaY>0?.85:1.18),e.clientX,e.clientY)},{passive:false});
 const dd=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);
 h.addEventListener('touchstart',e=>{pz=z23()&&e.touches.length==2?dd(e.touches)/zm:0},{passive:true});
 h.addEventListener('touchmove',e=>{if(!pz||e.touches.length!=2)return;e.preventDefault();const t=e.touches;lupa(dd(t)/pz,(t[0].clientX+t[1].clientX)/2,(t[0].clientY+t[1].clientY)/2)},{passive:false})}
const mueve=f=>()=>{const q=abre==meta&&chica==metaC;f();moverPorton();if(q)requestAnimationFrame(animaPorton)};
$('por').onclick=mueve(()=>{metaC=0;meta=meta?0:1});$('chi').onclick=mueve(()=>{if(metaC)metaC=0;else{meta=0;metaC=1}});
$('ban').onclick=()=>{const q=aB==metaB;metaB=metaB?0:1;moverBanos();if(q)requestAnimationFrame(animaBanos)};
$('etq').onchange=$('med').onchange=$('mub').onchange=draw;$('mob').onchange=()=>{if(!$('mob').checked)sel=null;ui();apply()};$('tr').oninput=apply;
// CAMBIO: animación de lo que circula por cables y tubos
let t0=0;
function paso(t){if(!fluye||vista!='m'){dots.forEach(d=>d.m.parent&&d.m.parent.remove(d.m));draw();if(fluye)requestAnimationFrame(paso);return}
 const dt=Math.min(.05,(t-t0)/1000||0);t0=t;
 for(const d of dots){const o=d.o;d.s=(d.s+dt*(fam()=='e'?1.8:1))%o.L;let i=1;while(i<o.l.length-1&&o.l[i]<d.s)i++;const a=o.p[i-1],b=o.p[i],f=(d.s-o.l[i-1])/((o.l[i]-o.l[i-1])||1),q=a.map((v,k)=>v+(b[k]-v)*f);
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
$('del').onclick=()=>{if(!sel)return;furn.splice(furn.indexOf(sel.userData.f),1);meshes.splice(meshes.indexOf(sel),1);tags=tags.filter(t=>t.m!=sel||(t.e.remove(),false));sel.parent.remove(sel);sel=null;save();draw()};
$('res').onclick=()=>{furn=defaults();save();build()};
const el=R.domElement,ray=new THREE.Raycaster(),P=new Map();let drag=null,pinch=0;
function cast(e){const b=el.getBoundingClientRect();ray.setFromCamera({x:(e.clientX-b.left)/b.width*2-1,y:1-(e.clientY-b.top)/b.height*2},C)}
function floor(){const v=new THREE.Vector3();return ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,1,0),0),v)}
el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);P.set(e.pointerId,[e.clientX,e.clientY]);pinch=0;
 if(P.size>1||ojos){drag=null;return}cast(e);tocado='';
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
addEventListener('hashchange',()=>{if(ini()!=mode)irA(ini())});
