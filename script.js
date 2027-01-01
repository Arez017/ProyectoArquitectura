const $=id=>document.getElementById(id),V=$('v');
const R=new THREE.WebGLRenderer({antialias:true,alpha:true});R.setPixelRatio(Math.min(devicePixelRatio,2));V.prepend(R.domElement);
const S=new THREE.Scene(),C=new THREE.PerspectiveCamera(40,1,.1,200);
S.add(new THREE.HemisphereLight(0xffffff,0x8a8f98,.72));const dl=new THREE.DirectionalLight(0xffffff,.38);dl.position.set(5,12,8);S.add(dl);S.children.forEach(l=>l.layers.enable(1));// CAMBIO v25: la capa 1 es la puerta del depósito, que se dibuja aparte
const ROOMS={u1:{n:'Cuarto 1',r:[2.5,5,5.5,10]},u2:{n:'Cuarto 2',r:[7,5,10,10]},u3:{n:'Cuarto 3',r:[2.5,0,5.5,5]},u4:{n:'Cuarto 4',r:[7,0,10,5]},p:{n:'Pasillo',r:[5.5,0,7,10]},d:{n:'Depósito',r:[0,0,2.5,10]},patio:{n:'Patio',r:[0,-15,10,0]},casa:{n:'Casa',r:[0,0,10,10]},all:{n:'Todo',r:[0,0,10,10]}};
// Hacia dónde se aparta cada ambiente al separar en piezas
const EX={u1:[-.6,1],u2:[1,1],u3:[-.6,-1],u4:[1,-1],p:[.2,0],d:[-1.6,0],patio:[0,-1.4]};
// CAMBIO v39: queda una sola distribución, con el depósito a la izquierda. cx = cuánto están corridos los cuartos y el pasillo por el depósito
const cx=2.5,sinMed=()=>!$('med').checked;
const cortesX=()=>[2.5,5.5,7];
// Los tres planos. Modos internos: b (arquitectónico), g (eléctrico) y h (sanitario)
const MODES={b:'Plano arquitectónico',g:'Plano eléctrico',h:'Plano sanitario'},PLAN={b:'Arquitectónico',g:'Eléctrico',h:'Sanitario'},HASH={b:'arquitectonico',g:'electrico',h:'sanitario'},SUBS={b:['General','Muebles','Para caminar','Techo','Terreno'],g:['General','Un cuarto','Tabla de carga','Propuesta'],h:['General','Baños y lavaplatos','Propuesta']};
// CAMBIO: capas de conexiones con el color que se usa en la maqueta y en el plano
const CAPAS={h:{agua:['Agua potable (naranja)','#f07a1a'],des:['Desagüe (azul)','#2f6fd0'],ven:['Ventilación de 3 pulgadas (verde)','#3f8f5b']}};
// CAMBIO: datos tal como los pasaron los especialistas, y lo que falta confirmar
const DATOS={
 b:{t:'Medidas',f:[['Baño','1,8 × 1,2 m'],['Dormitorio','2,3 × 3 m'],['Dormitorio del Cuarto 3','1,78 × 3 m'],['Dormitorio del Cuarto 4','2,18 × 3 m'],['Cocina comedor','1,80 × 2,25 m'],['Ventana del Cuarto 4','2,50 × 2 m, cuadros de 30 cm'],['Corrediza del depósito','3,00 m, una hoja'],['Paso del depósito','2,07 m'],['Puerta chica del depósito','0,90 × 2,10 m'],['Corrediza de cada baño','0,63 m de paso'],['Columnas','8 de 30 × 30 cm'],['Libre entre columnas','2,93, 3,23 y 2,63 m'],['Encadenado, de 2,50 a 2,90 m','30 × 40 cm'],['Cielo falso, menos en el depósito','a 2,50 m'],['Tragaluces en el pasillo','4 de 0,60 × 1,20 m']],p:'Por confirmar',l:['Un ingeniero civil tiene que revisar las columnas y los fierros del encadenado: a los costados hay 9,40 m entre columna y columna.','La casa mide 10 × 10 m por fuera, con muros y columnas al ras. Por eso el dormitorio del Cuarto 3 queda de 1,78 m, con una esquina en diagonal.','La columna del pasillo va sobre el muro del Cuarto 4: la entrada queda de 1,27 m.','La corrediza del depósito es una sola hoja de 3 m, de fierro con vidrio y 2,40 m de alto. Al abrir topa con el muro del pasillo: deja 2,07 m de paso.','Las corredizas de los baños son de 2 hojas y tienen que ser delgadas: quedan 4 cm hasta el lavamanos. Falta definir el material.','La cantidad y la medida de los tragaluces son supuestas. La luz les llega por la calamina plástica del techo.']}};
// CAMBIO v7: medidas de muebles y baño. Son aproximadas: salen del dibujo del arquitecto
DATOS.bm={t:'Muebles y baño (largo × ancho × alto)',f:[['Baño','1,80 × 1,20 m'],['Ducha','0,82 × 0,62 m'],['Inodoro','0,74 × 0,40 × 0,78 m'],['Lavamanos','0,40 × 0,36 × 0,82 m'],['Lavaplatos','1,05 × 0,42 × 0,87 m'],['Mesón','1,92 × 0,42 × 0,90 m'],['Cama','1,83 × 1,50 × 0,60 m'],['Cómoda','1,48 × 0,50 × 0,85 m'],['Velador 1','0,40 × 0,33 × 0,50 m'],['Velador 2','0,38 × 0,38 × 0,50 m'],['Sillas','0,40 × 0,40 × 0,90 m']],p:'Notas',l:['Las medidas de muebles y artefactos son aproximadas: salen del dibujo del arquitecto.','Los altos son los de la maqueta 3D: no figuran en los datos.','Los cuartos 1, 2 y 3 llevan los mismos muebles, sin la ventana del frente. El dormitorio del Cuarto 3 mide 1,78 m y tiene una esquina en diagonal.']};
// CAMBIO v8: anchos libres para caminar, calculados del modelo (planos.js)
DATOS.bc={t:'Ancho libre para caminar',f:CAMINAR.map(([n,c])=>[n,c+' cm',c<60]),p:'Notas',l:['Espacio libre entre muros y muebles, con los muebles donde los dibujó el arquitecto.','En rojo, los angostos: menos de 60 cm se siente apretado. Con menos de 44 cm la persona pasa de costado.','Los cuartos 1 y 2 tienen los mismos anchos, pero entre la cama y el muro del fondo quedan 54 cm. En el Cuarto 1, la columna del fondo deja 36 cm. En el Cuarto 3 los muebles van en otro orden, por el muro diagonal: quedan 57 cm entre la cama y las sillas.']};
let sub=0,zm=1;
// instalaciones eléctrica y sanitaria
// CAMBIO v33: circuitos independientes, uno por color
CAPAS.g={acom:['Cables desde los medidores: cuartos # 6, depósito # 10','#c00000'],ilum:['C1, D1 y D2 · Luces, cable 14 AWG','#e68a00'],toma:['C2 y D3 · Tomas y tele, cable 12 AWG','#0068b8'],coc:['C3 · Cocina de 2 hornillas, cable 12 AWG','#7a3fc4'],hm:['C4 · Hervidor y microondas, cable 12 AWG','#0a8f8f'],ducha:['C5 · Ducha, cable 10 AWG','#c2187a'],bomba:['D4 · Bomba de agua, cable 12 AWG','#64748b']};
// CAMBIO v28
DATOS.bt={t:'Techo',f:[['Alto atrás','4,90 m'],['Alto adelante, sobre el encadenado','2,90 m'],['Pendiente','20 %'],['Calamina metálica','87 m²'],['Calamina plástica, 1,50 m de ancho','15 m²'],['Canaleta','10 m, de 15 × 12 cm'],['Bajadas de agua','2, de 4 pulgadas'],['Muro nuevo sobre el encadenado','39 m²']],p:'Por confirmar',l:['La pendiente de 20 % es para calamina ondulada con uniones. Con planchas enteras, sin uniones, bastaría 10 %: 3,90 m atrás.','En cada unión, la plancha de arriba va encima de la de abajo, 20 cm como mínimo.','El ingeniero define la estructura del techo y cómo se sostiene el muro de atrás, que sube 2 m sobre el encadenado.','Atrás quedan 2 m entre el cielo falso y el techo: cada tragaluz necesita un cajón claro que baje la luz.','Los muros de 12 cm son supuestos. Las superficies no cuentan traslapes.']};
// CAMBIO v29
DATOS.bp={t:'Patio',f:[['Medida','10 × 15 m'],['Asfalto','150 m²'],['Terreno completo','10 × 25 m'],['Tanque de agua','1200 litros, a la derecha'],['Bomba','½ HP, al lado del tanque'],['Tubo de agua','sobre el piso, junto al muro derecho'],['Cajas de paso','2, de 70 × 70 cm'],['Muros de los costados','2,40 m de alto']],p:'Por confirmar',l:['La altura de los muros es supuesta. La forma se tomó de la foto.','El lado de la calle quedó abierto: falta saber si lleva portón.','Propuesta para la lluvia: el asfalto cae 1 % hacia la rejilla de la entrada, 15 cm en los 15 m.','Si entran autos, las tapas de las cajas de paso tienen que aguantar ese peso.']};
// CAMBIO v31: 3 focos por cuarto
// CAMBIO v33: los números salen de los circuitos del modelo
{const D=MODEL.B,W=c=>c.a.reduce((s,a)=>s+D.watts[a],0),T=D.circuitos.reduce((s,c)=>s+W(c),0),f=v=>String(Math.round(v)).replace(/(\d)(?=(\d{3})$)/,'$1 ')+' W',A=v=>(v/220).toFixed(1).replace('.',',')+' A';
 DATOS.g={t:'Tabla de carga de un cuarto (220 V)',f:[...D.circuitos.map(c=>[c.c+' · '+c.n+', cable '+c.cable+', térmico '+c.lim+' A',f(W(c))+', '+A(W(c))]),['Total instalado',f(T)+', '+A(T)],['Demanda según la NB 777, cable '+D.principal.cable+', térmico '+D.principal.lim+' A',f(D.demanda)+', '+A(D.demanda)]],p:'Propuesta',l:['5 circuitos por cuarto, cada uno con su cable y su térmico. Si uno salta, los demás siguen.','Cable principal # 6 con térmico de 50 A. Con todo prendido a la vez son 50,9 A y puede saltar; con los factores de la NB 777 son 48,6. La ducha no debe pasar de 5400 W.','Baño: interruptor y toma en una sola placa, junto al lavamanos y a 93 cm de la ducha.','2 diferenciales de 30 mA por cuarto: uno para la ducha y otro para las tomas y la cocina.','Una varilla de tierra junto a los medidores y cable verde en todos los circuitos.','Tablero propio en el depósito, con 4 tomas. También alimenta el pasillo y la bomba de agua.','El detalle y los materiales están en la pestaña «Propuesta» del plano 2D. Un electricista tiene que revisarla antes de la obra.']};}
DATOS.gp={t:'Puntos eléctricos',f:[['Tomas de los cuartos','7 por cuarto, 28'],['Interruptor con toma, en el baño','1 por cuarto, 4'],['Tomas del depósito','4'],['Focos en los cuartos','3 por cuarto, 12'],['Focos en el pasillo','3'],['Focos en el depósito','3'],['Interruptores','2 por cuarto, 10 en total'],['Térmicos','6 por cuarto y 5 del depósito, 29'],['Diferenciales de 30 mA','2 por cuarto y 1 del depósito, 9'],['Tableros de distribución','5'],['Duchas eléctricas','4'],['Medidores','5 y 1 de reserva']]};
DATOS.gm={t:'Los 6 medidores',f:[['M1 a M4 · Cuartos 1 a 4, cada uno','11 205 W, demanda 48,6 A'],['M5 · Depósito, pasillo y bomba','1 500 W, 6,8 A'],['M6 · Reserva','libre'],['Total instalado','46 320 W']],p:'Notas',l:['El total instalado supone todo prendido a la vez. Con 2 duchas y 2 cocinas a la vez serían unos 17 kW: es una estimación, la demanda la calcula el electricista con DELAPAZ.']};
DATOS.h={t:'Recorrido',f:[['Agua potable','Red de EPSAS, tanque, bomba, pasillo, cuartos'],['Desagüe','Cuartos, pasillo, 2 cajas de paso, calle'],['Ventilación','2 tubos de 3 pulg. hasta encima del techo'],['Tanque','1200 litros'],['Bomba','½ HP con presurizador'],['Inodoros, lavamanos, duchas','4 de cada uno'],['Lavaplatos','4']],p:'Propuesta',l:['Agua: 1 pulgada hasta el pasillo, ¾ a cada cuarto y ½ a cada artefacto.','De la bomba a la casa, el tubo va sobre el piso, pegado al muro derecho y a la fachada. Lleva aislante contra la helada.','Desagüe: 4 pulgadas en el tubo principal y los inodoros, 3 en el lavaplatos y 2 en ducha y lavamanos. Caída de 2 %.','La bomba sube la presión para las duchas. Se conecta al tablero del depósito.','La lluvia va aparte: el patio cae hacia la rejilla de la entrada y de ahí a la calle, nunca a las cajas del desagüe.','El detalle y los materiales están en la pestaña «Propuesta» del plano 2D. Un plomero tiene que revisarla antes de la obra.']};
const KIT={cama:['Cama',1.5,.6,1.9,0x5b93d6],ropero:['Ropero',.5,1.8,1.5,0xf0a81e],mesa:['Mesa',.7,.72,.7,0x9c6b43],silla:['Silla',.4,.9,.4,0x8d949c],cocina:['Cocina',.5,.9,1.2,0xf2d675],sofa:['Sofá',1.4,.75,.7,0x4f9a7a],refri:['Refrigerador',.65,1.7,.65,0xdfe6ec],tv:['TV',1,1.1,.25,0x22262c],velador:['Velador',.45,.5,.4,0xb98a5a],comoda:['Cómoda',1.48,.85,.5,0xd08a3a]};
let mode='b',room='all',solo=false,sel=null,groups={},furn=[],meshes=[],tags=[],puntos=[],paths=[],dots=[],muros=[],vista='m',fluye=false;
const capaOn={acom:1,toma:1,ilum:1,ducha:1,coc:1,hm:1,bomba:1,ven:1,agua:1,des:1};
const mats={};const M=c=>mats[c]||(mats[c]=new THREE.MeshLambertMaterial({color:c,side:THREE.DoubleSide}));
function box(g,x0,y0,x1,y1,z0,z1,c){const m=new THREE.Mesh(new THREE.BoxGeometry(x1-x0,z1-z0,y1-y0),M(c));m.position.set((x0+x1)/2-5,(z0+z1)/2,5-(y0+y1)/2);g.add(m);return m}
// CAMBIO: los muebles salen del plano del arquitecto (modelo.js), con su tamaño y orientación
const data=()=>MODEL.B;
const TIPO={Cama:'cama',velador:'velador','Cómoda':'comoda','Mesón':'cocina',silla:'silla'};
function defaults(){const a=[];for(const q of data().furn){const t=TIPO[q.n];if(!t)continue;
 const [x0,y0,x1,y1]=q.r,x=(x0+x1)/2,y=(y0+y1)/2,W=x1-x0,D=y1-y0,l=x<3.7+cx,top=y>5;let r=0;
 if(t=='cama')r=W>D?(l?1:3):(top?0:2);
 if(q.mira)r=q.mira>0?1:3;// CAMBIO v14: hacia dónde miran cómodas y sillas
 a.push(r%2?{type:t,x,y,r,w:D,d:W}:{type:t,x,y,r,w:W,d:D})}
 return a}
// CAMBIO v7: enganches para la caminata (caminar.js)
let andando=false,ojos=null,aviso='',alConstruir=null,alMover=null;
// CAMBIO v4: lo que ya habías movido se corre junto con su cuarto
const KEY='mono3d-v14-b';
// CAMBIO v10: lo que habías movido en el Cuarto 3 se corre 22 cm para dar lugar al muro nuevo
const corre3=a=>a.map(f=>f.x>2.5&&f.x<5.5&&f.y<2.45?{...f,y:+(f.y+.22).toFixed(3)}:f);
// CAMBIO v14: los roperos que habías movido pasan a ser cómodas en el mismo sitio, y las sillas miran al mesón
// CAMBIO v20: muebles guardados en su sitio de antes: pasan al nuevo, para dejar lugar a las columnas y al muro. [tipo, x, y de antes, x, y nuevos, giro nuevo]
const SITIOS=[['velador',9.715,9.68,9.595,9.68],['velador',9.715,9.6,9.595,9.68],['velador',2.905,9.68,2.785,9.68],['velador',9.715,0.32,9.595,0.39],['ropero',7.33,0.86,7.33,1.11],['comoda',7.33,0.86,7.33,1.11],['comoda',7.33,0.94,7.33,1.11],['ropero',7.33,9.14,7.33,9.01],['comoda',7.33,9.14,7.33,9.01],['cama',3.535,1.57,4.3,1.515,2],['cama',3.535,1.77,4.3,1.515,2],['velador',2.785,0.54,5.235,0.82,0],['velador',2.785,0.8,5.235,0.82,0],['velador',2.81,2.58,3.34,1.01,0],['velador',2.81,2.74,3.34,1.01,0],['comoda',5.17,1.08,2.83,2.18,1],['comoda',5.17,1.34,2.83,2.18,1],['ropero',5.17,1.08,2.83,2.18,1],['ropero',5.17,1.34,2.83,2.18,1]];
const a14=a=>a.map(f=>{const iz=f.x<6.2;for(const [t,x,y,u,v,g] of SITIOS)if(f.type==t&&Math.abs(f.x-x)<.02&&Math.abs(f.y-y)<.02){if(t=='ropero'&&g!=null)return {...f,type:'comoda',x:u,y:v,r:g,w:1.48,d:.5};f={...f,x:u,y:v,r:g??f.r};break}if(f.type=='silla'&&!f.r)return {...f,r:iz?3:1};if(f.type!='ropero')return f;let W=f.w||.5,D=f.d||1.5;if(f.r%2)[W,D]=[D,W];return W<D?{...f,type:'comoda',r:iz?3:1,w:D,d:W}:{...f,type:'comoda',r:(f.y>5?f.y>7.5:f.y>2.5)?0:2,w:W,d:D}});
function load(){return a14(load0())}
function load0(){try{if(!localStorage.getItem(KEY)){const w=JSON.parse(localStorage.getItem('mono3d-v10-b'));if(Array.isArray(w))return w.filter(f=>KIT[f.type]);const u=JSON.parse(localStorage.getItem('mono3d-v4-b'));if(Array.isArray(u))return corre3(u.filter(f=>KIT[f.type]));const v=JSON.parse(localStorage.getItem('mono3d-v2-b'));if(Array.isArray(v))return corre3(v.filter(f=>KIT[f.type]).map(f=>({...f,x:f.x>=7.5?f.x-7.5:f.x+2.5})))}
 const s=JSON.parse(localStorage.getItem(KEY));if(Array.isArray(s))return s.filter(f=>KIT[f.type])}catch(e){}return defaults()}
function save(){try{localStorage.setItem(KEY,JSON.stringify(furn))}catch(e){}if(alMover)alMover()}
function roomAt(x,y){if(y<0)return 'patio';if(x<2.5)return 'd';x-=cx;if(x>=3&&x<4.5)return 'p';return y>=5?(x<3?'u1':'u2'):(x<3?'u3':'u4')}
// CAMBIO v11: puerta del depósito, de fierro y vidrio. abre: 0 = cerrada, 1 = guardada en el hueco. chica: la puerta de 0,90 que lleva adentro
let porton=null,hojita=null,abre=0,meta=0,chica=0,metaC=0;
function moverPorton(){if(porton){porton.position.x=abre*data().porton.corre;hojita.rotation.y=chica*Math.PI/2}
 $('por').textContent=meta?'Cerrar puerta del depósito':'Abrir puerta del depósito';$('chi').textContent=metaC?'Cerrar puerta chica':'Abrir puerta chica'}
// La corrediza solo se mueve con la chica cerrada, y la chica solo se abre con la corrediza cerrada
function animaPorton(){const ir=(a,b,v)=>Math.abs(b-a)<=v?b:a+Math.sign(b-a)*v;
 if(abre!=meta){if(chica>0)chica=ir(chica,0,.03);else abre=ir(abre,meta,.012)}else chica=ir(chica,metaC,.03);
 moverPorton();draw();if(abre!=meta||chica!=metaC)requestAnimationFrame(animaPorton)}
// CAMBIO v24: una sola hoja de 3 m, de fierro con vidrio, con la puerta chica adentro
// CAMBIO v25: la puerta chica va del piso a 2,10 m. El fierro de abajo de la hoja grande se corta ahí, así no hay grada
function armarPorton(D){const p=D.porton,fe=new THREE.MeshLambertMaterial({color:0x2b2f36}),vi=new THREE.MeshLambertMaterial({color:0x9fd4ea,transparent:true,opacity:.42,depthWrite:false}),[a,b,z0,z1]=p.chica,t=.05,Z=p.z,T='Puerta corrediza del depósito: 3,00 m en una sola hoja, fierro y vidrio',C='Puerta chica: 0,90 × 2,10 m';
 porton=new THREE.Group();groups.d.add(porton);const B=(x0,x1,u0,u1,mt=fe)=>bx(porton,x0,p.y0+(mt==vi?.02:0),x1,p.y1-(mt==vi?.02:0),u0,u1,mt,0,T),panel=(x0,x1)=>{B(x0,x1,1.05,1.1);B(x0,x1,t,1.05,vi);B(x0,x1,1.1,Z-t,vi)},br=[p.x0,.88,1.44,a-t];
 B(p.x0,a,.01,t);B(b,p.x1,.01,t);B(p.x0,p.x1,Z-t,Z);for(const x of [...br,b,p.x1-t])B(x,x+t,.01,Z);B(a,b,z1,z1+t);B(a,b,z1+t,Z-t,vi);for(let i=1;i<br.length;i++)panel(br[i-1]+t,br[i]);panel(b+t,p.x1-t);
 // la chica gira sobre su costado izquierdo, hacia adentro. La manija queda a la derecha
 hojita=new THREE.Group();hojita.position.set(a-5,0,5-(p.y0+p.y1)/2);porton.add(hojita);const w=b-a,H=(x0,x1,u0,u1,mt=fe,g=.045)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(x1-x0,u1-u0,g),mt);q.position.set((x0+x1)/2,(u0+u1)/2,0);put(hojita,q,0,C)};
 H(.005,t,z0,z1);H(w-t,w-.005,z0,z1);H(t,w-t,z0,z0+t);H(t,w-t,z1-t,z1);H(t,w-t,1.05,1.1);H(t,w-t,z0+t,1.05,vi,.01);H(t,w-t,1.1,z1-t,vi,.01);H(w-.13,w-.07,1.0,1.03,new THREE.MeshLambertMaterial({color:0xd8dde3}),.06);// manija embutida: si sobresale, choca al correr
 porton.traverse(o=>o.layers.set(1));moverPorton()}
// CAMBIO v26: cielo falso a 2,50 m en los cuartos, los baños y el pasillo, con tragaluces en el pasillo. El depósito va sin cielo.
// Desde arriba se ve transparente, para no tapar los cuartos; desde adentro se ve entero. Va en la capa 1, como la puerta del depósito
// Con el cielo puesto los muros se ven enteros, hasta los 2,50 m; al quitarlo vuelve el corte a 1,60 m
// CAMBIO v28: tres vistas. 2 = con techo, 1 = solo cielo falso, 0 = abierto
let cielos=[];const cieloDe={a:2,e:0,f:0},hayCielo=()=>cieloDe[fam()]>0,hayTecho=()=>cieloDe[fam()]==2;
function ponerCielo(v){v=+v;cieloDe[fam()]=v;if(fam()=='a')$('ch').value=v?2.6:1.6;tocado='';ui();apply()}
function armarCielo(D){cielos=[];if(!D.cielo)return;const z=D.cielo.z,T=D.cielo.tragaluz,f=D.frente||0,g='Cielo falso a '+m2(z)+' m del piso',c=document.createElement('canvas');c.width=c.height=128;
 const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,128,128);x.strokeStyle='#8d99ab';x.lineWidth=5;x.strokeRect(0,0,128,128);const tx=new THREE.CanvasTexture(c);tx.wrapS=tx.wrapT=THREE.RepeatWrapping;tx.repeat.set(1/.6,1/.6);tx.anisotropy=8;
 const arr=new THREE.MeshBasicMaterial({map:tx,transparent:true,opacity:.3,depthWrite:false}),aba=new THREE.MeshBasicMaterial({map:tx,color:0xf1efe9,side:THREE.BackSide}),mar=new THREE.MeshLambertMaterial({color:0xffffff}),vi=new THREE.MeshBasicMaterial({color:0x8fd3ff,transparent:true,opacity:.8}),
  V=([a,b])=>new THREE.Vector2(a-5,b-5),caja=(a,b,c,d)=>[[a,b],[c,b],[c,d],[a,d]],pon=(k,m,t)=>{m.userData.cielo=t;m.layers.set(1);groups[k].add(m);cielos.push(m)};
 const placa=(k,p,h=[])=>{const s=new THREE.Shape(p.map(V));for(const q of h)s.holes.push(new THREE.Path(caja(...q).map(V)));for(const [mt,dz] of [[aba,-.004],[arr,.02]]){const q=new THREE.ShapeGeometry(s);q.rotateX(-Math.PI/2);const m=new THREE.Mesh(q,mt);m.position.y=z+dz;pon(k,m,g)}};
 for(const k of ['u1','u2','u3','u4','p']){const r=ROOMS[k].r;placa(k,k=='u3'&&D.piso3?D.piso3:caja(r[0],Math.max(f,r[1]),r[2],r[3]),k=='p'?T:[])}
 for(const [a,b,c,d] of T){const t='Tragaluz de '+m2(c-a)+' × '+m2(d-b)+' m',e=.04,B=(x0,y0,x1,y1,z0,z1,mt)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(x1-x0,z1-z0,y1-y0),mt);m.position.set((x0+x1)/2-5,(z0+z1)/2,5-(y0+y1)/2);pon('p',m,t)},h=z+.004;
  B(a-e,b-e,a,d+e,h,z+.14,mar);B(c,b-e,c+e,d+e,h,z+.14,mar);B(a,b-e,c,b,h,z+.14,mar);B(a,d,c,d+e,h,z+.14,mar);B(a,b,c,d,z+.1,z+.12,vi)}}
// CAMBIO v27: encadenado de 30 × 40 cm sobre todo el muro perimetral. Se parte por cuarto para que siga a las piezas.
// Solo se ve con los muros enteros: si cortas en altura, se corta también. El cielo falso va 4 mm abajo para que no se mezclen
let cadena=[];const muroEntero=()=>+$('ch').value>=2.5||!!ojos;
function armarCadena(D){cadena=[];const q=D.encadenado;if(!q)return;const mt=new THREE.MeshLambertMaterial({color:0xc9c2b2}),[a,b,c,d]=q.fuera,e=q.ancho,t='Encadenado: '+Math.round(e*100)+' cm de ancho × '+Math.round(q.alto*100)+' cm de alto, de '+m2(q.z)+' a '+m2(q.z+q.alto)+' m';muros.push(mt);
 const pon=(x0,y0,x1,y1)=>{const m=bx(groups[roomAt(Math.min(9.9,Math.max(.1,(x0+x1)/2)),Math.min(9.9,Math.max(.1,(y0+y1)/2)))],x0,y0,x1,y1,q.z,q.z+q.alto,mt,0,t);m.layers.set(1);cadena.push(m)},
  tira=(l,f)=>{for(let i=1;i<l.length;i++)f(l[i-1],l[i])};
 tira([a,...cortesX(),c],(i,j)=>{pon(i,b,j,b+e);pon(i,d-e,j,d)});pon(a,b+e,a+e,d-e);tira([b+e,5,d-e],(i,j)=>pon(c-e,i,c,j))}
// CAMBIO v28: techo de calamina de una sola caída, de D.techo.fondo atrás a D.techo.frente adelante, sobre el encadenado. Sobre el pasillo es plástica.
// El muro de atrás y los de los costados suben desde el encadenado hasta la calamina. Va por pedazos, para que siga a las piezas
let techo=[];
function armarTecho(D,mt){techo=[];const q=D.techo;if(!q)return;const [a,b,c,d]=D.encadenado.fuera,Z=y=>q.frente+(y-b)/(d-b)*(q.fondo-q.frente),e=.12,[p0,p1]=q.plastico,zb=q.frente,
  me=new THREE.MeshPhongMaterial({color:0xaab4bd,specular:0x555555,shininess:40,side:THREE.DoubleSide}),pl=new THREE.MeshPhongMaterial({color:0xbfe6ff,specular:0x666666,shininess:60,transparent:true,opacity:.5,side:THREE.DoubleSide,depthWrite:false}),
  pon=(k,m,t)=>{put(groups[k],m,0);m.userData.txt=t;m.layers.set(1);techo.push(m)},T='Muro sobre el encadenado, sube hasta el techo',
  chapa=(k,x0,y0,x1,y1,mat,t)=>{const o=.2,n=Math.ceil((x1-x0)/o*10),v=[],ix=[];for(let i=0;i<=n;i++)for(const y of [y0,y1]){const x=x0+(x1-x0)*i/n;v.push(x-5,Z(y)+.032+.024*Math.cos(x/o*2*Math.PI),5-y)}
   for(let i=0;i<n;i++){const s=i*2;ix.push(s,s+2,s+1,s+1,s+2,s+3)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();pon(k,new THREE.Mesh(g,mat),t)},
  cm='Calamina metálica, pendiente '+Math.round((q.fondo-q.frente)/(d-b)*100)+' %',cp='Calamina plástica sobre el pasillo, '+m2(p1-p0)+' m de ancho',
  // CAMBIO v30: el muro de atrás también se corta con la pendiente
  lado=(k,x,y0,y1,e)=>{const s=new THREE.Shape([[y0,zb],[y1,zb],[y1,Z(y1)],[y0,Z(y0)+.001]].map(([y,z])=>new THREE.Vector2(5-y,z))),g=new THREE.ExtrudeGeometry(s,{depth:e,bevelEnabled:false});g.rotateY(-Math.PI/2);const m=new THREE.Mesh(g,mt);m.position.x=x+e-5;pon(k,m,T)};
 const v=b-(q.vuelo||0);chapa('d',a,v,2.5,d,me,cm);chapa('u3',2.5,v,p0,5,me,cm);chapa('u1',2.5,5,p0,d,me,cm);chapa('p',p0,v,p1,d,pl,cp);chapa('u4',p1,v,c,5,me,cm);chapa('u2',p1,5,c,d,me,cm);
 lado('d',a,b,d-e,e);lado('u4',c-e,b,5,e);lado('u2',c-e,5,d-e,e);
 for(const [k,x0,x1] of [['d',a,2.5],['u1',2.5,p0],['p',p0,p1],['u2',p1,c]])lado(k,x0,d-e,d,x1-x0);
 // CAMBIO v30: canaleta al borde de adelante y sus bajadas hasta el patio
 const cn=q.canaleta;if(!cn)return;const ca=new THREE.MeshLambertMaterial({color:0x8796a5,side:THREE.DoubleSide}),y1=b-.004,y0=y1-cn.ancho,z1=q.frente-.03,z0=z1-cn.alto,t='Canaleta de '+Math.round(cn.ancho*100)+' × '+Math.round(cn.alto*100)+' cm',caja=(k,u0,v0,u1,v1,w0,w1,s)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(u1-u0,w1-w0,v1-v0),ca);m.position.set((u0+u1)/2-5,(w0+w1)/2,5-(v0+v1)/2);pon(k,m,s)};
 for(const [k,x0,x1] of [['d',a,2.5],['u3',2.5,p0],['p',p0,p1],['u4',p1,c]]){caja(k,x0,y0,x1,y1,z0,z0+.01,t);caja(k,x0,y0,x1,y0+.01,z0,z1,t);caja(k,x0,y1-.01,x1,y1,z0,z1,t)}
 cn.bajadas.forEach((x,i)=>{const k=i?'u4':'u3',y=(y0+y1)/2,s='Bajada de agua de 4 pulgadas',m=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,z0-.1,16),ca);m.position.set(x-5,(z0+.1)/2,5-y);pon(k,m,s);const c2=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,.16,16),ca);c2.rotation.x=Math.PI/2;c2.position.set(x-5,.09,5-y+.06);pon(k,c2,s)})}
// CAMBIO v29: patio asfaltado de 10 × 15 m al frente, con muro de ladrillo a los dos costados, como en la foto.
// En el sanitario el asfalto es transparente, para ver los tubos que van por debajo
function ladrillo(l,h){const c=document.createElement('canvas');c.width=128;c.height=64;const x=c.getContext('2d');x.fillStyle='#d9cabb';x.fillRect(0,0,128,64);['#dc8257','#e48d62','#cf7549','#e8966c'].forEach((k,i)=>{x.fillStyle=k;const f=i>>1,o=(i%2)*64-(f?32:0);for(const d of f?[0,128]:[0])x.fillRect(o+d+2,f*32+2,60,28)});
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(l/.5,h/.34);t.anisotropy=8;return new THREE.MeshLambertMaterial({map:t})}
function armarPatio(D){const P=D.patio,q=groups.patio,[a,b,c,d]=P.r,s=fam()=='f',e=P.muro,H=P.alto,L=ladrillo(d-b,H-.1),ho=new THREE.MeshLambertMaterial({color:0xcfc9bb}),t='Muro del patio: ladrillo, '+m2(H)+' m de alto';muros.push(L,ho);
 bx(q,a,b,c,(D.frente||0),-.08,0,new THREE.MeshLambertMaterial({color:0x5c6066,transparent:s,opacity:s?.5:1,depthWrite:!s}),0,'Patio asfaltado: '+m2(c-a)+' × '+m2(d-b)+' m');
 if(s)bx(q,a,P.calle,c,b,-.12,-.06,new THREE.MeshLambertMaterial({color:0xbcc0c4,transparent:true,opacity:.6,depthWrite:false}));
 for(const [x0,x1,x2] of [[a,a+e,a+.2],[c-e,c,c-.2]]){const g=(m0,m1,y0,y1,z0,z1,m)=>bx(q,Math.min(m0,m1),y0,Math.max(m0,m1),y1,z0,z1,m,0,t),o=x0==a?a:c;g(x0,x1,b,d-.001,0,H-.1,L);g(o,x2,b,d-.001,H-.1,H,ho);for(const y of P.columnas)g(o,x2+(o==a?.02:-.02),y-.1,y+.1,0,H-.1,ho)}
 if(P.rejilla){const [u,v,w,z]=P.rejilla,rj='Rejilla para el agua de lluvia';bx(q,u,v,w,z,-.05,.006,M(0x23272e),0,rj);for(let i=u+.08;i<w;i+=.16)bx(q,i,v+.02,i+.05,z-.02,.006,.014,M(0xaab2bb),0,rj)}
 tag('Patio',3.4,-7.5,.1);if(s)return;
 for(const [x,y] of D.cajas){bx(q,x-.35,y-.35,x+.35,y+.35,-.07,.03,M(0xb9bdc4),0,'Caja de paso del desagüe: 70 × 70 cm');bx(q,x-.27,y-.27,x+.27,y+.27,.03,.04,M(0x8b9098),0,'Caja de paso del desagüe: 70 × 70 cm');tag('Caja de paso',x-1.5,y,.1)}
 for(const [x,y] of D.tanques)tanque(q,x,y,0);if(D.bomba)bomba(q,...D.bomba,0);
 // CAMBIO v36: el tubo de agua que va a la vista, sobre el piso, también se ve en el arquitectónico
 const v=D.pipes.find(p=>p.dn=='1');if(v){tubo(v.p.filter(p=>p[2]>0),.045,'#dfe3e8',0,'Tubo de agua de 1 pulgada con aislante, sobre el piso');paths.pop()}}
// CAMBIO v34: tanque de 1200 litros con bomba al lado
function tanque(q,x,y,capa,c){const D=data(),r=D.tanqueR,h=D.tanqueH,t='Tanque de agua de 1200 litros';cy(q,x,y,0,h,r,r,M(0x3c6ec8),capa,t);cy(q,x,y,h,h+.16,.28,.28,M(0x2c559e),capa,t);tag('Tanque de agua',x,y,h+.5,capa,c)}
function bomba(q,x,y,capa,c){const t='Bomba de ½ HP con presurizador automático';bx(q,x-.2,y-.14,x+.2,y+.14,0,.05,M(0x9aa3ad),capa,t);const m=cy(q,x-.04,y,.05,.33,.1,.1,M(0x1f9d6b),capa,t);m.rotation.z=Math.PI/2;m.position.y=.17;cy(q,x+.12,y,.05,.42,.06,.06,M(0x2b3140),capa,t);tag('Bomba',x+.1,y+.2,.55,capa,c)}
// CAMBIO v34: a qué zona pertenece un ambiente
const zona=n=>n=='Depósito'||n=='Pasillo'?'d':'u'+n.slice(-1);
// CAMBIO v34: tablero de 6 medidores en la fachada, al lado de la entrada: 4 cuartos, depósito y uno de reserva
function armarMedidores(D,x,g,cables){const t='Tablero de 6 medidores',cp=cables?'acom':0;bx(g,x-.5,-.06,x+.5,.058,.95,1.85,M(0x8f99a6),cp,t);
 const c=document.createElement('canvas');c.width=600;c.height=540;const k=c.getContext('2d');k.fillStyle='#c9d0d8';k.fillRect(0,0,600,540);k.textAlign='center';
 D.medidores.forEach(([m,n],i)=>{const a=12+(i%3)*196,b=12+(i/3|0)*262,r=n=='Reserva';k.fillStyle=r?'#e5e8ec':'#fff';k.fillRect(a,b,184,250);k.strokeStyle='#4b5563';k.lineWidth=4;k.strokeRect(a,b,184,250);k.fillStyle=r?'#9aa3ad':'#1f2937';k.fillRect(a+30,b+18,124,92);if(!r){k.fillStyle='#b9f2c8';k.font='700 34px Arial';k.fillText('00000',a+92,b+76)}k.fillStyle=r?'#6b7280':'#14263f';k.font='800 58px Arial';k.fillText(m,a+92,b+172);k.font='700 36px Arial';k.fillText(n,a+92,b+222)});
 const tx=new THREE.CanvasTexture(c);tx.anisotropy=8;const p=new THREE.Mesh(new THREE.PlaneGeometry(.96,.86),new THREE.MeshBasicMaterial({map:tx}));p.position.set(x-5,1.4,5.062);put(g,p,cp,t+': '+D.medidores.map(q=>q.join(' ')).join(', '));
 if(cables){tubo([[x-.56,0,1.2],[x-.56,0,-.3]],.014,'#1b8a3a','acom','Cable de tierra');paths.pop();tubo([[x-.56,0,-.3],[x-.56,0,-1.5]],.022,'#b87333','acom','Varilla de tierra de cobre, 5/8 de pulgada por 2,40 m');paths.pop()}}
// Piezas que no son rectas: pisos recortados y el muro diagonal
function poli(g,pts,z0,z1,mat,capa,txt){const s=new THREE.Shape(pts.map(([x,y])=>new THREE.Vector2(x-5,y-5))),q=new THREE.ExtrudeGeometry(s,{depth:z1-z0,bevelEnabled:false});q.rotateX(-Math.PI/2);const m=new THREE.Mesh(q,mat);m.position.y=z0;return put(g,m,capa,txt)}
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
 paths.push({p,capa,r,mt,color})}
function tag(t,x,y,z,capa,c){const e=document.createElement('span');e.textContent=t;if(c)e.style.setProperty('--c',c);$('tags').append(e);const q={e,x,y,z,capa};tags.push(q);return q}
function pared([x0,y0,x1,y1,op],mt,vid){const h=x0!=x1,t=.06,a=h?Math.min(x0,x1):Math.min(y0,y1),b=h?Math.max(x0,x1):Math.max(y0,y1),H=2.5;
 const trozo=(s,e,z0,z1,m)=>{if(e-s<.001||z1<=z0)return;const cs=[s,...(h?cortesX():x0<1?[]:[5]).filter(v=>v>s&&v<e),e];
  for(let i=1;i<cs.length;i++){const p=cs[i-1],q=cs[i],c=Math.min(9.99,Math.max(.01,(p+q)/2)),ins=v=>v>0&&v<10,k=d=>{const x=h?c:x0+d,y=h?(y0<0?.05:y0+d):c;return ins(x)&&ins(y)?roomAt(x,y):null},m1=k(-.15),m2=k(.15);
   const caja=(g,l,r)=>h?bx(groups[g],p,y0+l,q,y0+r,z0,z1,m):bx(groups[g],x0+l,p,x0+r,q,z0,z1,m);
   if(!m1||!m2||m1==m2)caja(m1||m2,-t,t);else{caja(m1,-t,0);caja(m2,0,t)}}};
 let q=a-(h?t:0);for(const [s,e,z0,z1,ty] of [...op].sort((m,n)=>m[0]-n[0])){trozo(q,s,0,H,mt);trozo(s,e,0,z0,mt);trozo(s,e,z1,H,mt);if(ty=='ventana'&&!(h&&data().ventanal?.x0==s))trozo(s,e,z0,z1,vid);q=e}
 trozo(q,b+(h?t:0),0,H,mt)}
// CAMBIO v38: ventana del Cuarto 4: vidrio transparente y marcos de fierro que lo parten en cuadros de 30 × 30 cm, medidos al eje
function armarVentanal(D){const v=D.ventanal,g=groups.u4,c=v.cuadro,p=v.perfil/2,t='Ventana del Cuarto 4: 2,50 × 2 m, vidrio claro en cuadros de 30 × 30 cm',
  fe=new THREE.MeshLambertMaterial({color:0x2b2f36}),vi=new THREE.MeshPhongMaterial({color:0xd8eef7,transparent:true,opacity:.16,shininess:90,specular:0xffffff,depthWrite:false}),
  mx=(v.x1-v.x0-v.cols*c)/2,mz=(v.z1-v.z0-v.filas*c)/2,X=i=>v.x0+mx+i*c,Z=j=>v.z0+mz+j*c,f=(x0,x1,z0,z1,d=.015)=>bx(g,x0,v.y-d,x1,v.y+d,z0,z1,fe,0,t);
 bx(g,v.x0,v.y-.003,v.x1,v.y+.003,v.z0,v.z1,vi,0,t);
 f(v.x0,X(0)+p,v.z0,v.z1,.02);f(X(v.cols)-p,v.x1,v.z0,v.z1,.02);f(X(0)+p,X(v.cols)-p,v.z0,Z(0)+p,.02);f(X(0)+p,X(v.cols)-p,Z(v.filas)-p,v.z1,.02);
 for(let i=1;i<v.cols;i++)f(X(i)-p,X(i)+p,Z(0)+p,Z(v.filas)-p);for(let j=1;j<v.filas;j++)f(X(0)+p,X(v.cols)-p,Z(j)-p,Z(j)+p,.014)}
// CAMBIO: medidas en la maqueta. Van en una escena aparte para que los cortes no las recorten
const SC=new THREE.Scene();let gc={},cotas=[];const mc=new THREE.MeshBasicMaterial({color:0x14263f}),cono=new THREE.ConeGeometry(.055,.16,10),palo=new THREE.CylinderGeometry(.014,.014,1,6);
function cota(tipo,k,a,b,txt){const g=gc[tipo+k]||(gc[tipo+k]=new THREE.Group());g.userData={tipo,k};SC.add(g);
 const V=q=>new THREE.Vector3(q[0]-5,q[2],5-q[1]),va=V(a),vb=V(b),d=vb.clone().sub(va),L=d.length(),q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().normalize());
 const p=new THREE.Mesh(palo,mc);const gr=tipo=='dentro'?.6:1;p.scale.set(gr,L,gr);p.position.copy(va).add(vb).multiplyScalar(.5);p.quaternion.copy(q);g.add(p);
 for(const [v,s] of [[va,-1],[vb,1]]){const c=new THREE.Mesh(cono,mc);c.scale.setScalar(gr);c.position.copy(v).addScaledVector(d,-s*.08*gr/L);c.quaternion.copy(q);if(s<0)c.rotateX(Math.PI);g.add(c)}
 const e=document.createElement('span');e.className='m';e.textContent=txt;$('tags').append(e);tags.push({e,x:(a[0]+b[0])/2,y:(a[1]+b[1])/2,z:(a[2]+b[2])/2,cota:tipo,k})}
function medidas(D){Object.values(gc).forEach(g=>SC.remove(g));gc={};
 // por fuera de la casa
 const fr=D.frente||0,iz=D.izq||0,f=fam()=='f'?1:-1,Y=f<0?0:10,z=.02,ec=mode=='b'?.75:0;
 if(ec){const q=D.columnas;for(let i=1;i<4;i++)cota('fuera','all',[q[i-1][2],-.5,z],[q[i][0],-.5,z],'Libre '+m2(q[i][0]-q[i-1][2])+' m')}// CAMBIO v17: espacio libre entre columnas
 for(const [a,b] of [[iz,2.5],[2.5,5.5],[5.5,7],[7,10]])cota('fuera','all',[a,Y+f*(.5+ec),z],[b,Y+f*(.5+ec),z],m2(b-a)+' m');
 cota('fuera','all',[iz-.06,Y+f*(1.15+ec),z],[10.06,Y+f*(1.15+ec),z],'10,00 m');
 const c=[fr,D.D,D.D+.9,5,5+D.bd,5+D.bd+.9,10];for(let i=1;i<7;i++)cota('fuera','all',[-.7,c[i-1],z],[-.7,c[i],z],m2(c[i]-c[i-1])+' m');
 cota('fuera','all',[-1.9,fr-.06,z],[-1.9,10.06,z],'10,00 m');cota('fuera','all',[10.35,Y,0],[10.35,Y,2.5],'Alto 2,50 m');if(D.encadenado)cota('fuera','all',[10.35,Y,2.5],[10.35,Y,2.9],m2(D.encadenado.alto)+' m');if(D.patio&&mode=='b'){const [pa,pb,pc,pd]=D.patio.r;cota('fuera','all',[-.7,pb,z],[-.7,pd,z],m2(pd-pb)+' m');cota('fuera','all',[pa,pb-.6,z],[pc,pb-.6,z],'Patio '+m2(pc-pa)+' m')}if(D.techo)cota('techo','all',[10.35,10.06,0],[10.35,10.06,D.techo.fondo],'Alto atrás '+m2(D.techo.fondo)+' m');
 if(D.porton){const q=D.porton.chica,x=(q[0]+q[1])/2;cota('fuera','all',[x,.3,q[2]],[x,.3,q[3]],'Alto '+m2(q[3]-q[2])+' m')}// CAMBIO v25
 // sobre los muros de cada ambiente: z=0 aquí es el borde de arriba del corte
 [['u1',1,1],['u2',0,1],['u3',1,0],['u4',0,0]].forEach(([k,l,t])=>{const U=u=>cx+(l?u:7.5-u),W=v=>t?10-v:v,h=.06,n=(u0,v0,u1,v1)=>cota('dentro',k,[U(u0),W(v0),h],[U(u1),W(v1),h],m2(Math.abs(u1-u0)+Math.abs(v1-v0))+' m');
  const q=k=='u3'?.52:k=='u4'?fr:0;// el Cuarto 3 empieza en el muro nuevo; el 4, en el muro del frente
  if(k=='u3'&&D.diagonal){cota('dentro',k,[3.35,.52,h],[5.5,.52,h],'2,15 m');cota('dentro',k,[2.5,1.37,h],[2.5,D.D,h],'0,93 m');cota('dentro',k,[3.35,.52,h],[2.5,1.37,h],'1,20 m')}else{n(0,q,3,q);n(0,q,0,D.D)}n(0,D.D,0,D.D+.9);n(0,5-D.bd,0,5);n(0,4.95,3-D.bw,4.95);n(3-D.bw,4.95,3,4.95);n(3,q,3,5)});
 cota('dentro','p',[3+cx,fr,.06],[4.5+cx,fr,.06],'1,50 m');cota('dentro','p',[3.02+cx,fr,.06],[3.02+cx,10,.06],m2(10-fr)+' m');cota('dentro','d',[.36,fr,.06],[3.293,fr,.06],'2,93 m');cota('dentro','d',[iz,9.6,.06],[2.5,9.6,.06],'2,38 m');cota('dentro','d',[2.45,fr,.06],[2.45,10,.06],m2(10-fr)+' m')}
// qué medidas tocan: por fuera en la vista completa, por dentro al acercarse a un cuarto o separar las piezas
const altoCorte=()=>Math.min(2.5,+$('ch').value);
function verCota(tipo,k){if(!$('med').checked||andando)return false;const sep=+$('ex').value>0,uno=room!='all'&&room!='patio';if(tipo=='techo')return hayTecho()&&!sep&&!uno;return tipo=='fuera'?!sep&&!uno:(!uno&&sep)||(uno&&k==room)}
function build(){
 if(alConstruir)alConstruir();
 Object.values(groups).forEach(g=>S.remove(g));dots.forEach(d=>S.remove(d.m));groups={};meshes=[];sel=null;tags=[];puntos=[];paths=[];dots=[];$('tags').textContent='';
 for(const k in EX){groups[k]=new THREE.Group();S.add(groups[k])}
 const D=data(),A=['u1','u2','u3','u4'].map(k=>ROOMS[k].r),suelo=c=>new THREE.MeshLambertMaterial({color:c,transparent:fam()=='f',opacity:fam()=='f'?.45:1,depthWrite:fam()!='f'}),sf=suelo(0xead9bd);
 const fr=D.frente||0;// CAMBIO v18: el piso llega hasta el muro del frente
 ['u1','u2','u3','u4'].forEach((k,i)=>k=='u3'&&D.piso3?poli(groups.u3,D.piso3,-.08,0,sf):bx(groups[k],A[i][0],i>1?fr:A[i][1],A[i][2],A[i][3],-.08,0,sf));
 bx(groups.p,3+cx,fr,4.5+cx,10,-.08,0,suelo(0xcfcfcf));D.pisod?poli(groups.d,D.pisod,-.08,0,suelo(0xbfc5ca)):bx(groups.d,0,0,2.5,10,-.08,0,suelo(0xbfc5ca));
 const agua=suelo(0xaedbe8);for(const r of D.rects){const [a,b,c,d]=r.bath;bx(G((a+c)/2,(b+d)/2),a,b,c,d,0,.012,agua)}
 const mt=new THREE.MeshLambertMaterial({color:0x9fb0cc}),vid=new THREE.MeshLambertMaterial({color:0xffd500,transparent:true,opacity:.75});muros=[mt];
 for(const w of D.walls)pared(w,mt,vid);
 if(D.diagonal)poli(groups.u3,D.diagonal,0,2.5,mt,0,'Muro diagonal: deja abrir la puerta chica');// CAMBIO v23
 // CAMBIO v21: la columna del pasillo va sobre el muro del Cuarto 4. Columnas de 30 × 30 y muros al ras, todo dentro de 10 × 10 m por fuera. D.frente y D.izq son los ejes de esos dos muros. Van 2 mm más grandes que el muro para que no se mezclen los colores
 if(D.columnas){const co=new THREE.MeshLambertMaterial({color:0xe3ddcf}),e=.002;muros.push(co);
  for(const [a,b,c,d] of D.columnas)bx(G((a+c)/2,Math.max(.05,(b+d)/2)),a-e,b-e,c+e,d+e,0,2.5+e,co,0,'Columna de 30 × 30 cm')}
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
 [['Cuarto 1',1.4,8.6],['Cuarto 2',6.1,8.6],['Cuarto 3',1.4,1.4],['Cuarto 4',6.1,1.4],['Pasillo',3.75,8.8],['Depósito',1.5-cx,6.2]].forEach(([t,x,y])=>tag(t,x+cx,y,.7));
 // CAMBIO v10: puerta corrediza del depósito y muro nuevo del Cuarto 3
 porton=hojita=null;if(D.porton){armarPorton(D);if(mode=='b'){tag('Puerta corrediza 3,00 m',1.1,.39,1.35,0,'#2b2f36').pri=1;tag('Puerta chica 0,90 × 2,10',2.5,.43,.55,0,'#2b2f36').pri=1;tag('Muro nuevo, hueco 10 cm',4.5,.52,1.5,0,'#8a5a2b').pri=1;tag('Muro diagonal',2.95,.95,2,0,'#8a5a2b').pri=1}}
 armarTecho(D,mt);if(D.techo)for(const [t,x,y] of [['Calamina',1.9,4.5],['Calamina plástica',6.25,7.6],['Canaleta',5.2,-.05]])Object.assign(tag(t,x,y,D.techo.frente+(D.techo.fondo-D.techo.frente)/10*Math.max(0,y)+(y<0?-.1:.2)),{tec:1});// CAMBIO v28
 armarCadena(D);if(D.encadenado&&mode=='b')Object.assign(tag('Encadenado 30 × 40 cm',.2,7.6,2.95,0,'#6b5d3e'),{pri:1,alta:1});// CAMBIO v27
 armarCielo(D);if(D.cielo&&mode=='b')for(const [t,x,y] of [['Cielo falso a 2,50 m',8.5,7.3],['Tragaluz 0,60 × 1,20 m',6.25,6]])Object.assign(tag(t,x,y,2.6,0,'#0b6fa4'),{pri:1,cie:1});// CAMBIO v26
 // CAMBIO v38: el vidrio de esa ventana es claro y va en cuadros de 30 × 30 cm con fierro. Ver armarVentanal
 if(D.ventanal)armarVentanal(D);
 // CAMBIO v5: ventana nueva del Cuarto 4
 if(mode=='b'){tag('Columna 30 × 30 cm',.125,9.9,1.45,0,'#1f2937').pri=1;tag('Ventana 2,50 × 2 m',8.5,fr,1.2,0,'#b38f00');tags[tags.length-1].pri=1}
 // CAMBIO v7: medidas del baño y de sus artefactos
 if(mode=='b'){const D1=(t,x,y,z,o)=>Object.assign(tag(t,x,y,z,0,'#0b7285'),o);
  for(const q of banos)D1('Puerta corrediza del baño',q.x,q.y,1.35,{det:1});
  for(const r of D.rects){const [a,b,c,d]=r.bath;D1('Baño 1,80 × 1,20 m',(a+c)/2,(b+d)/2,1.75,{ban:1})}
  for(const f of D.fix){if(f.n=='ducha')D1('Ducha 0,82 × 0,62',(f.r[0]+f.r[2])/2,(f.r[1]+f.r[3])/2,.15,{det:1});if(f.n=='inodoro')D1('Inodoro 0,74 × 0,40',...f.c,.5,{det:1});if(f.n=='lavamanos')D1('Lavamanos 0,40 × 0,36',...f.c,.95,{det:1});if(f.n=='lavaplatos')D1('Lavaplatos 1,05 × 0,42',(f.r[0]+f.r[2])/2,(f.r[1]+f.r[3])/2,1.1,{det:1})}}
 const tl=tag('Lavaplatos',.76+cx,5.29,1.25,fam()=='f'?'agua':0,fam()=='f'?'#f07a1a':0);if(mode=='b')tl.todo=1;
 if(fam()=='e'){const K=CAPAS[mode],osc=M(0x2b3140),R0={acom:.03,ducha:.03,toma:.022,ilum:.022,coc:.024,hm:.024,bomba:.024};
  focos={};for(const c of D.cab){tubo(c.p,R0[c.t],K[c.t][1],c.t,K[c.t][0]);if(c.room)Object.assign(paths[paths.length-1],{k:zona(c.room),q:c.cir||c.t})}
  for(const e of D.elec){const [x,y,z]=e.p,g=G(x,y);
   if(e.t=='foco'){const m=new THREE.Mesh(esfera,new THREE.MeshBasicMaterial({color:0xffe14d}));m.scale.setScalar(.15);m.position.set(x-5,z-.1,5-y);put(g,m,'ilum','Foco · '+e.room+' · cable 14 AWG');const k=e.n?zona(e.room):'d',a=e.n?e.n.toLowerCase():e.room=='Pasillo'?'lp':'ld';m.userData.ap={k,a};focos[k+'-'+a+'-'+Object.keys(focos).length]=m}
   if(e.t=='toma')bx(g,x-.1,y-.1,x+.1,y+.1,z-.12,z+.1,M(new THREE.Color(K[e.c][1]).getHex()),e.c,'Tomacorriente · '+e.room+' · '+K[e.c][0]);if(e.t=='toma'&&e.room=='Depósito')puntos[puntos.length-1].userData.ap={k:'d',a:'td'};
   // CAMBIO v35: placa del baño con interruptor arriba (negro) y toma abajo (azul). Tocarla prende lo que esté enchufado
   if(e.t=='mixto'){const t='Interruptor con toma · '+e.room+' · baño, al lado del lavamanos';bx(g,x-.03,y-.1,x+.03,y+.1,z-.17,z+.17,M(0xffffff),'toma',t);bx(g,x-.07,y-.07,x+.07,y+.07,z-.14,z-.01,M(new THREE.Color(K.toma[1]).getHex()),'toma',t);puntos[puntos.length-1].userData.ap={k:zona(e.room),a:'bano'};bx(g,x-.07,y-.07,x+.07,y+.07,z+.03,z+.14,osc,'toma',t)}
   if(e.t=='toma'&&e.n=='T7')puntos[puntos.length-1].userData.ap={k:zona(e.room),a:'libre'};
   if(e.t=='interruptor')bx(g,x-.07,y-.07,x+.07,y+.07,z-.1,z+.1,osc,'ilum','Interruptor · '+e.room);
   if(e.t=='tablero')bx(g,x-(e.giro?.06:.16),y-(e.giro?.15:.06),x+(e.giro?.06:.16),y+(e.giro?.15:.06),z-.22,z+.22,osc,'acom','Tablero de distribución · '+e.room);
   if(e.t=='ducha')cy(g,x,y,z-.1,z+.1,.15,.15,M(0xc2187a),'ducha','Ducha eléctrica · '+e.room+' · 5400 W');if(e.t=='ducha')puntos[puntos.length-1].userData.ap={k:'u'+e.room.slice(-1),a:'ducha'};
   if(e.t=='medidores')armarMedidores(D,x,g,1)}// CAMBIO v34
  // CAMBIO v13: cada punto lleva su nombre y su altura al acercarse a un cuarto
  for(const e of D.elec)if(e.n)Object.assign(tag(e.n=='D'?'Ducha 5400 W':e.n=='TD'?'Tablero':e.n[0]=='L'?e.n:e.n+(e.t=='mixto'?' con interruptor':'')+', a '+m2(e.p[2])+' m',e.p[0],e.p[1],e.p[2]+.16,e.c,K[e.c][1]),{det:1});
   const q=(t,n,r)=>D.elec.find(e=>e.t==t&&(!n||e.n==n&&e.room==r)).p,T=(x,p,c,d=.25)=>tag(x,p[0],p[1],p[2]+d,c,K[c][1]).todo=1;T('6 medidores',q('medidores'),'acom',.62);tag('A la bomba del patio',2.0,-1.1,-.1,'bomba','#64748b');T('Tablero del cuarto',q('tablero','TD','Cuarto 3'),'acom');T('Foco',q('foco','L1','Cuarto 1'),'ilum');T('Toma',q('toma','T1','Cuarto 1'),'toma');T('Ducha',q('ducha','D','Cuarto 2'),'ducha')}
 if(fam()=='f'){const K=CAPAS[mode],q=groups.patio,O='#f07a1a',B='#2f6fd0';
  // CAMBIO v34: grosor según el diámetro
  const Rd={'4':.07,'3':.055,'2':.042,'1':.05,'3/4':.042,'1/2':.034};for(const c of D.pipes)tubo(c.p,Rd[c.dn]||(c.t=='des'?.075:.05),K[c.t][1],c.t,(c.t=='des'?'Tubo de desagüe':c.t=='ven'?'Ventilación':'Tubo de agua potable')+(c.dn?' de '+c.dn.replace('1/2','½').replace('3/4','¾')+' pulg.':''));if(D.bomba)bomba(q,...D.bomba,'agua',O);
  const cn='Caja de paso',cj=new THREE.MeshLambertMaterial({color:0x7a7f88,transparent:true,opacity:.7});
  for(const [x,y] of D.cajas){bx(q,x-.35,y-.35,x+.35,y+.35,-.75,.03,cj,'des',cn);tag(cn,x-1.5,y,.1,'des',B)}
  for(const [x,y] of D.tanques)tanque(q,x,y,'agua',O);
  tag('Red de EPSAS',8.9,-16.9,.3,'agua',O);tag('Alcantarilla a la calle',5.6,-17.2,.2,'des',B);tag('Hacia la calle',1.6,-16.2,0)}
 if(D.patio&&fam()!='e')armarPatio(D);// CAMBIO v29
 if(mode=='b')armarMedidores(D,D.elec.find(e=>e.t=='medidores').p[0],groups.u3);// CAMBIO v34
 medidas(D);
 if(!groups.patio.children.length&&room=='patio')room='all';
 furn=load();furn.forEach(addMesh);armarAparatos(D);// CAMBIO v32
 // CAMBIO: bolitas que recorren cables y tubos en el sentido real
 for(const o of paths){let L=0;o.l=[0];for(let i=1;i<o.p.length;i++){L+=Math.hypot(...o.p[i].map((v,k)=>v-o.p[i-1][k]));o.l.push(L)}o.L=L;const n=Math.max(1,Math.round(L/1.3));
  const mt=new THREE.MeshBasicMaterial({color:fam()=='e'?0xffffff:o.capa=='agua'?0xffe9d2:0xd9e8ff});for(let i=0;i<n;i++){const m=new THREE.Mesh(esfera,mt);m.scale.setScalar(o.r*1.55);m.userData.capa=o.capa;dots.push({m,o,s:i*L/n})}}
 ui();apply()}
// CAMBIO v14: las sillas y las cómodas tienen forma. El bloque queda invisible y sirve para tocarlas y moverlas. El frente es +z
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
 const conForma=f.type=='silla'||f.type=='comoda';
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
let cerca=false;// CAMBIO v29: «Casa» acerca a la casa sola; «Todo» muestra también el patio
function focus(k){if(k=='casa'){cerca=true;k='all'}else if(k=='all')cerca=false;room=k;tocado='';const [x0,y0,x1,y1]=ROOMS[k].r,o=off(k);cam.t.set((x0+x1)/2-5+o[0],.5,5-(y0+y1)/2-o[1]);
 cam.r=k=='all'?24:k=='patio'?21:k=='p'||k=='d'?15:9;
 if(fam()!='e'){if(k=='patio')cam.r=25;if(k=='all'){cam.t.z=cerca?0:7.8;cam.r=cerca?24:42}}ui();apply()}
// CAMBIO v7: «desde sus ojos» usa otra cámara
function draw(){const fv=ojos?68:40;if(C.fov!=fv){C.fov=fv;C.updateProjectionMatrix()}
 const s=Math.sin(cam.e),k=Math.max(1,1.1/C.aspect);C.position.set(cam.t.x+cam.r*k*Math.cos(cam.e)*Math.sin(cam.a),cam.t.y+cam.r*k*s,cam.t.z+cam.r*k*Math.cos(cam.e)*Math.cos(cam.a));
 C.lookAt(cam.t);if(ojos){C.position.set(ojos.x-5,1.58,5-ojos.y);C.lookAt(ojos.x-5+Math.cos(ojos.a)*3,1.2,5-ojos.y-Math.sin(ojos.a)*3)}
 meshes.forEach(m=>{for(const q of m.userData.piel||[m.material])q.emissive.set(m==sel?0x884400:0)});pegarAparatos();pintar();
 const [x0,y0,x1,y1]=ROOMS[room].r,n=v=>String(+v.toFixed(1)).replace('.',',');
 // CAMBIO: la barra muestra también la pieza tocada; el patio no lleva medida porque no figura en los datos
 $('info').hidden=vista=='i';$('info').textContent=vista=='p'?MODES[mode]+(sub?' · '+SUBS[mode][sub].toLowerCase():''):aviso||tocado||textoSim()||(MODES[mode]+(room=='all'||room=='patio'?'':sinMed()?` · ${ROOMS[room].n}`:` · ${ROOMS[room].n}: ${room=='d'?'2,38':n(x1-x0)} × ${{u3:'4,48',u4:'4,88',p:'9,88',d:'9,88'}[room]||n(y1-y0)} m`+(mode=='b'&&room[0]=='u'?` · dormitorio ${{u3:'1,78',u4:'2,18'}[room]||'2,3'} × 3 m · comedor 1,8 × 2,25 m`:''))+(sel?` · ${KIT[sel.userData.f.type][0]}: ${['width','depth','height'].map(q=>m2(sel.geometry.parameters[q])).join(' × ')} m`:''));
 const vis=vista=='m'&&$('etq').checked,L=new Map(etiquetas(V.clientWidth,V.clientHeight,innerWidth<=760?.85:1).map(q=>[q.t,q]));
 for(const t of tags){const q=L.get(t),on=vista=='m'&&q&&(vis||t.cota);t.e.hidden=!on;if(on)t.e.style.transform=`translate(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px) translate(-50%,-50%)`}}
// CAMBIO: la maqueta y encima las medidas, sin que los cortes las toquen
function pintar(){cielos.forEach(m=>m.visible=hayCielo()||!!ojos);cadena.forEach(m=>m.visible=muroEntero());techo.forEach(m=>m.visible=hayTecho()||!!ojos);for(const g of Object.values(gc)){const {tipo,k}=g.userData,o=k=='all'?[0,0]:off(k);g.visible=verCota(tipo,k);g.position.set(o[0],tipo=='dentro'?altoCorte():0,-o[1])}
 const cl=R.clippingPlanes;if(ojos)R.clippingPlanes=[];R.autoClear=true;R.render(S,C);R.autoClear=false;
 // CAMBIO v25: la puerta del depósito se ve con su alto completo aunque los muros estén cortados a 1,60 m. Solo se corta si bajas más el corte
 if(porton){if(!ojos&&+$('ch').value>=1.6)R.clippingPlanes=cl.slice(1);C.layers.set(1);R.render(S,C);C.layers.set(0)}
 R.clippingPlanes=[];R.render(SC,C);R.clippingPlanes=cl;R.autoClear=true}
// CAMBIO: posición de cada etiqueta; si dos chocan queda la primera y al acercarse aparecen las demás
// CAMBIO v24: la maqueta empieza sin medidas: solo los nombres. Vuelven con la casilla «Medidas»
function etiquetas(w,h,esc){const sin=sinMed();const u=[],sal=[],et=$('etq').checked,ord=t=>t.sim?-2:t.pri?-1:t.ap?-.5:t.cota?0:t.ban?.5:t.det?1.5:t.capa?1:2;if(ojos)return sal;
 for(const t of [...tags].sort((a,b)=>ord(a)-ord(b))){if(!t.cota&&!et&&!t.sim||t.sim&&(!simActiva()||!salto(t.sim))||t.ap&&(room!=roomAt(t.x,t.y)||andando||!t.ap.g.visible)||t.cie&&!hayCielo()||t.alta&&!muroEntero()||t.tec&&!hayTecho())continue;
  // CAMBIO v28: con el techo puesto solo quedan los nombres de lo que se ve por fuera
  if(hayTecho()&&!ojos&&!t.tec&&!t.cota&&!t.cam&&t.y>0&&!/^(Puerta c|Ventana|Columna|Encadenado)/.test(t.e.textContent))continue;if(sin&&(t.pri||t.ban||(t.det||t.todo)&&mode=='b'))continue;
  if(!t.cota){t.todoTxt??=t.e.textContent;t.e.textContent=sin?t.todoTxt.replace(/, a [\d,]+ m$/,''):t.todoTxt}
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
const fam=()=>({b:'a',g:'e',h:'f'})[mode];// clase de plano: a arquitectónico, e eléctrico, f sanitario
function ui(){for(const [id,v] of [['rooms',room=='all'&&cerca&&!$('rooms').querySelector('[data-k=casa]').hidden?'casa':room],['planos',mode],['vista',vista]])for(const b of $(id).children){b.classList.toggle('on',b.dataset.k==v);b.setAttribute('aria-pressed',b.dataset.k==v)}
 $('rooms').querySelector('[data-k=patio]').hidden=fam()=='e';$('rooms').querySelector('[data-k=casa]').hidden=fam()=='e';$('solo').classList.toggle('on',solo);$('solo').setAttribute('aria-pressed',solo);
 $('mub-l').hidden=mode!='b'||!$('med').checked;$('por').hidden=$('chi').hidden=$('ban').hidden=mode!='b'||vista!='m';$('cubre').hidden=vista!='m';for(const b of $('cub').children){const s=b.dataset.k=='v'+cieloDe[fam()];b.classList.toggle('on',s);b.setAttribute('aria-pressed',s)}$('sim').hidden=mode!='g'||vista=='i';$('sub2').hidden=$('zoom').hidden=vista!='p';for(const b of $('sub2').children){b.classList.toggle('on',+b.dataset.k==sub);b.setAttribute('aria-pressed',+b.dataset.k==sub)}$('andar').hidden=mode!='b'||vista!='m';$('con').hidden=!CAPAS[mode];$('muebles').hidden=!$('mob').checked;$('solo3d').hidden=vista!='m';$('hoja').hidden=vista!='p';$('flujo').hidden=vista!='m';
 // CAMBIO: apartado de impresión
 const im=vista=='i';$('papel').hidden=$('impop').hidden=!im;$('planos').hidden=$('datos').hidden=im;if(im)$('con').hidden=true;$('flujo').classList.toggle('on',fluye);$('flujo').setAttribute('aria-pressed',fluye)}
function panel(){const c=CAPAS[mode]||{},d=DATOS[mode];
 $('capas').innerHTML=Object.entries(c).map(([k,[t,h]])=>`<label class="ck"><input type="checkbox" id="capa-${k}" ${capaOn[k]?'checked':''}><i style="background:${h}"></i>${t}</label>`).join('');
 for(const k in c)$('capa-'+k).onchange=e=>{capaOn[k]=e.target.checked;apply()};
 const tabla=d=>`<h2>${d.t}</h2><table>${d.f.map(([a,b,r])=>`<tr${r?' class="rojo"':''}><td>${a}</td><td>${b}</td></tr>`).join('')}</table>`+(d.l?`<div class="pend"><b>${d.p}</b><ul>${d.l.map(x=>`<li>${x}</li>`).join('')}</ul></div>`:'');
 // CAMBIO v8: la tabla acompaña al plano que se está viendo
 $('datos').classList.toggle('b','bg'.includes(mode));$('datos').innerHTML=mode=='g'?tabla(d)+tabla(DATOS.gm)+tabla(DATOS.gp):mode!='b'?tabla(d):vista=='p'?tabla([d,DATOS.bm,DATOS.bc,DATOS.bt,DATOS.bp][sub]):tabla(d)+tabla(DATOS.bt)+tabla(DATOS.bp)+tabla(DATOS.bm);
 // pestañas del plano 2D según lo que se está viendo
 $('sub2').replaceChildren();if(SUBS[mode])buttons('sub2',Object.fromEntries(SUBS[mode].map((t,i)=>[i,t])),k=>{sub=+k;panel();ui();apply()});const ley=!sub||mode=='h'&&sub<2;
 $('hoja').innerHTML=PLANOS[mode][sub]+(ley?PLANOS['l'+mode][0]:'');[...$('hoja').children].forEach((e,i,l)=>{const b=e.viewBox.baseVal;e.style.setProperty('--r',b.width/b.height);if(i==l.length-1&&ley)e.classList.add('ley');else if(i||sub)e.classList.add('det')});lupa(1)}
// CAMBIO v8: lupa del plano 2D. Mantiene quieto el punto que estás mirando
function lupa(z,px,py){const h=$('hoja'),s=h.firstElementChild;if(!s)return;const r=h.getBoundingClientRect();px=px??r.left+r.width/2;py=py??r.top+r.height/2;const a=s.getBoundingClientRect(),fx=(px-a.left)/(a.width||1),fy=(py-a.top)/(a.height||1);
 zm=Math.min(6,Math.max(1,z));h.style.setProperty('--z',zm);const b=s.getBoundingClientRect();if(zm==1){h.scrollTo(0,0)}else{h.scrollLeft+=b.left+fx*b.width-px;h.scrollTop+=b.top+fy*b.height-py}
 $('z-m').disabled=zm<=1;$('z-p').disabled=zm>=6;$('z-a').textContent=zm==1?'Ajustado':Math.round(zm*100)+' %'}

function irA(k){const antes=mode,f0=fam();mode=k;const cambia=f0!=fam();tocado='';if(antes!=k)sub=0;
 if(cambia){const a=fam()=='a';$('mob').checked=a;$('tr').value=a?0:.8;$('ch').value=a?1.6:2.6}
 if(antes!=k&&fam()=='a')$('ch').value=hayCielo()?2.6:1.6;// CAMBIO v26
 panel();build();if(cambia)room='all';focus(room);if(antes!=mode)try{history.replaceState(null,'','#'+HASH[mode])}catch(e){}}
buttons('planos',PLAN,irA);
buttons('vista',{m:'Maqueta 3D',p:'Plano 2D',i:'Imprimir'},k=>{vista=k;if(k!='m'&&alConstruir)alConstruir();if(k=='i'){fotos={};hojas()}panel();ui();apply()});
// CAMBIO v8: pestañas y lupa del plano 2D
$('z-p').onclick=()=>lupa(zm*1.5);$('z-m').onclick=()=>lupa(zm/1.5);$('z-a').onclick=()=>lupa(1);
{const h=$('hoja');let pan=null,pz=0;
 h.addEventListener('pointerdown',e=>{if(e.pointerType!='mouse'||e.button)return;pan=[e.clientX,e.clientY,h.scrollLeft,h.scrollTop];h.setPointerCapture(e.pointerId);h.classList.add('agarra')});
 h.addEventListener('pointermove',e=>{if(pan){h.scrollLeft=pan[2]-e.clientX+pan[0];h.scrollTop=pan[3]-e.clientY+pan[1]}});
 const fin=()=>{pan=null;h.classList.remove('agarra')};h.addEventListener('pointerup',fin);h.addEventListener('pointercancel',fin);
 h.addEventListener('dblclick',e=>lupa(zm>=3?1:zm*2,e.clientX,e.clientY));
 h.addEventListener('wheel',e=>{if(!e.ctrlKey)return;e.preventDefault();lupa(zm*(e.deltaY>0?.85:1.18),e.clientX,e.clientY)},{passive:false});
 const dd=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);
 h.addEventListener('touchstart',e=>{pz=e.touches.length==2?dd(e.touches)/zm:0},{passive:true});
 h.addEventListener('touchmove',e=>{if(!pz||e.touches.length!=2)return;e.preventDefault();const t=e.touches;lupa(dd(t)/pz,(t[0].clientX+t[1].clientX)/2,(t[0].clientY+t[1].clientY)/2)},{passive:false})}
const mueve=f=>()=>{const q=abre==meta&&chica==metaC;f();moverPorton();if(q)requestAnimationFrame(animaPorton)};
$('por').onclick=mueve(()=>{metaC=0;meta=meta?0:1});$('chi').onclick=mueve(()=>{if(metaC)metaC=0;else{meta=0;metaC=1}});
$('ban').onclick=()=>{const q=aB==metaB;metaB=metaB?0:1;moverBanos();if(q)requestAnimationFrame(animaBanos)};
buttons('cub',{v2:'Con techo',v1:'Cielo falso',v0:'Abierto'},k=>ponerCielo(k[1]));// CAMBIO v28
$('etq').onchange=$('mub').onchange=draw;$('med').onchange=()=>{ui();draw()};$('mob').onchange=()=>{if(!$('mob').checked)sel=null;ui();apply()};$('tr').oninput=apply;
// CAMBIO: animación de lo que circula por cables y tubos
let t0=0;
function paso(t){if(!fluye||vista!='m'){dots.forEach(d=>d.m.parent&&d.m.parent.remove(d.m));draw();if(fluye)requestAnimationFrame(paso);return}
 const dt=Math.min(.05,(t-t0)/1000||0);t0=t;
 for(const d of dots){const o=d.o;d.s=(d.s+dt*(fam()=='e'?1.8:1))%o.L;let i=1;while(i<o.l.length-1&&o.l[i]<d.s)i++;const a=o.p[i-1],b=o.p[i],f=(d.s-o.l[i-1])/((o.l[i]-o.l[i-1])||1),q=a.map((v,k)=>v+(b[k]-v)*f);
  if(!d.m.parent)S.add(d.m);const k=roomAt(q[0],q[1]),e=off(k);d.m.position.set(q[0]-5+e[0],q[2],5-q[1]-e[1]);d.m.visible=groups[k].visible&&!!capaOn[o.capa]&&corre(o)}
 draw();requestAnimationFrame(paso)}
$('flujo').onclick=()=>{fluye=!fluye;ui();if(fluye)requestAnimationFrame(paso)};
buttons('rooms',Object.fromEntries(Object.entries(ROOMS).map(([k,v])=>[k,v.n])),k=>{if(ROOMS[k]&&k!='all'&&k!='casa'&&k!='patio'&&hayTecho())ponerCielo(1);focus(k)});// CAMBIO v28: para mirar un cuarto se levanta el techo
buttons('add',Object.fromEntries(Object.entries(KIT).filter(([k])=>k!='ropero').map(([k,v])=>[k,v[0]])),type=>{if(hayTecho())ponerCielo(1);const [x0,y0,x1,y1]=ROOMS[room=='all'?'u1':room].r,f={type,x:(x0+x1)/2,y:(y0+y1)/2,r:0};furn.push(f);sel=addMesh(f);save();draw()});
$('solo').onclick=()=>{solo=!solo;ui();apply()};
for(const i of ['cz','cx'])$(i).oninput=apply;
$('ch').oninput=()=>{if(hayCielo()&&+$('ch').value<2.5){cieloDe[fam()]=0;ui()}apply()};// CAMBIO v26: al cortar en altura se quita el cielo
$('ex').oninput=()=>{meshes.forEach(place);focus(room)};
$('top').onclick=()=>{cam.a=0;cam.e=1.55;draw()};$('iso').onclick=()=>{cam.a=-.5;cam.e=.95;draw()};
$('rot').onclick=()=>{if(!sel)return;const f=sel.userData.f;f.r=((f.r||0)+1)%4;place(sel);save();draw()};
$('del').onclick=()=>{if(!sel)return;furn.splice(furn.indexOf(sel.userData.f),1);meshes.splice(meshes.indexOf(sel),1);tags=tags.filter(t=>t.m!=sel||(t.e.remove(),false));sel.parent.remove(sel);sel=null;save();draw()};
$('res').onclick=()=>{furn=defaults();save();build()};
const el=R.domElement,ray=new THREE.Raycaster(),_c=ray.layers.enable(1),P=new Map();let drag=null,pinch=0,toque=null;
function cast(e){const b=el.getBoundingClientRect();ray.setFromCamera({x:(e.clientX-b.left)/b.width*2-1,y:1-(e.clientY-b.top)/b.height*2},C)}
function floor(){const v=new THREE.Vector3();return ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,1,0),0),v)}
el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);P.set(e.pointerId,[e.clientX,e.clientY]);pinch=0;
 toque=null;if(P.size>1||ojos){drag=null;return}cast(e);tocado='';
 const h=hayTecho()?0:ray.intersectObjects(meshes.filter(m=>m.visible&&m.parent.visible))[0];// CAMBIO v28: con el techo puesto no se agarran los muebles de adentro
 // CAMBIO v32: tocar un aparato lo prende o lo apaga. Espera a soltar, por si solo estás girando la vista
 const ap=hayTecho()?0:apuntar();if(ap&&(!h||ap.distance<h.distance)){toque={ap:ap.object.userData.ap,x:e.clientX,y:e.clientY};sel=drag=null;return}
 if(h){sel=drag=h.object;draw()}else{sel=null;
  // CAMBIO: al tocar un foco, un tubo o una caja se dice qué es
  const c=ray.intersectObjects([...puntos,...techo].filter(m=>m.visible&&m.parent.visible))[0];if(c)tocado=c.object.userData.txt;else{const q=ray.intersectObjects(cielos.filter(m=>m.visible&&m.parent.visible))[0];if(q)tocado=q.object.userData.cielo}draw()}};
el.onpointermove=e=>{const p=P.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];P.set(e.pointerId,[e.clientX,e.clientY]);
 if(P.size>1){const [a,b]=[...P.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)cam.r=Math.min(45,Math.max(3,cam.r*pinch/d));pinch=d}
 else if(drag){cast(e);const v=floor();if(v){const f=drag.userData.f,o=off(roomAt(f.x,f.y)),s=n=>Math.round(n*10)/10;
   f.x=Math.min(9.8,Math.max(.2,s(v.x+5-o[0])));f.y=Math.min(9.8,Math.max(.2,s(5-v.z-o[1])));place(drag)}}
 else{cam.a-=dx*.008;cam.e=Math.min(1.55,Math.max(.1,cam.e+dy*.006))}draw()};
el.onpointerup=el.onpointercancel=e=>{P.delete(e.pointerId);if(toque&&e.type=='pointerup'&&Math.hypot(e.clientX-toque.x,e.clientY-toque.y)<7){const t=toque.ap;toque=null;tocarAparato(t);return}toque=null;if(drag)save();drag=null;pinch=0;draw()};
el.addEventListener('wheel',e=>{e.preventDefault();cam.r=Math.min(45,Math.max(3,cam.r*(e.deltaY>0?1.1:.9)));draw()},{passive:false});
new ResizeObserver(()=>{R.setSize(V.clientWidth,V.clientHeight);C.aspect=V.clientWidth/V.clientHeight||1;C.updateProjectionMatrix();draw()}).observe(V);
// CAMBIO: arranca en el plano que diga el enlace (#electrico, #sanitario) o en el arquitectónico
const ini=()=>Object.keys(HASH).find(k=>'#'+HASH[k]==location.hash.replace(/-230$/,''))||'b';// los enlaces viejos terminados en -230 siguen sirviendo
iniciarSimulador();// CAMBIO v32
if(ini()=='b'){panel();build();focus('all')}else irA(ini());
addEventListener('hashchange',()=>{if(ini()!=mode)irA(ini())});
