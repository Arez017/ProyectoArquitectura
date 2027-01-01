// NUEVO v32: aparatos de la cocina y del dormitorio, y simulador de consumo del plano eléctrico.
// Cada aparato va sobre su mueble (mesón o cómoda) y lo sigue si lo mueves. Se prende desde el panel o tocándolo en la maqueta.
// Nombre, potencia en watts y de qué circuito cuelga. Las potencias son típicas y se pueden cambiar en el panel
// CAMBIO v33: potencias y circuitos salen de MODEL.B (watts, circuitos y principal), igual que la tabla de carga
const APAR=Object.fromEntries(Object.entries({cocina:'Cocina de 2 hornillas',hervidor:'Hervidor',micro:'Microondas',tele:'Tele',otros:'Cargadores y lámparas',bano:'Toma del baño',libre:'Toma libre de la cocina',ducha:'Ducha eléctrica',l1:'Foco del dormitorio',l2:'Foco de la cocina',l3:'Foco del baño',ld:'Luces del depósito',lp:'Luces del pasillo',td:'Tomas del depósito',bomba:'Bomba de agua'}).map(([k,n])=>[k,[n,MODEL.B.watts[k]??MODEL.B.wattsD[k]]]));
// CAMBIO v35: bano es la toma con interruptor del baño (T8, en C2) y libre la segunda toma de C3 (T7)
// CAMBIO v34: el depósito es otra zona, con su tablero. Alimenta también el pasillo y la bomba
const esD=a=>a in MODEL.B.wattsD,DE=c=>Object.keys(APAR).filter(a=>esD(a)==(c=='d'));
const VOLT=220,CUARTOS=['u1','u2','u3','u4'],sim={c:'u4',W:Object.fromEntries(Object.entries(APAR).map(([k,v])=>[k,v[1]])),on:{u1:{},u2:{},u3:{},u4:{},d:{}}},ZONAS=[...CUARTOS,'d'];
const simActiva=()=>mode=='g'&&ZONAS.some(k=>Object.values(sim.on[k]).some(Boolean));
// Cuánto lleva cada circuito de un cuarto y cuánto aguanta su cable: 14 AWG 15 A, 12 AWG 20 A, 10 AWG 30 A, 6 AWG 50 A
function circuitos(k){const P=k=='d'?MODEL.B.principalD:MODEL.B.principal,c={},g={n:k=='d'?'Todo el depósito':'Todo el cuarto',cable:'cable '+P.cable,lim:P.lim,W:0};
 for(const q of k=='d'?MODEL.B.circuitosD:MODEL.B.circuitos){const W=q.a.reduce((s,a)=>s+(sim.on[k][a]?sim.W[a]:0),0),A=W/VOLT;c[q.k]={n:q.c+' · '+q.n,cable:'cable '+q.cable,lim:q.lim,a:q.a,W,A,salta:A>q.lim};if(A<=q.lim)g.W+=W}
 g.A=g.W/VOLT;g.salta=g.A>g.lim;return {c,g}}
// ¿este aparato está prendido y con corriente?
function prendido(k,a){if(!sim.on[k][a])return false;const {c,g}=circuitos(k);return !g.salta&&!Object.values(c).find(q=>q.a.includes(a)).salta}
// ¿corre electricidad por este cable?
function corre(o){if(!simActiva())return true;if(!o.k)return false;const {c,g}=circuitos(o.k);if(g.salta)return false;if(o.capa=='acom')return g.W>0;const q=c[o.q];return !!q&&q.W>0&&!q.salta}

// ---- aparatos en la maqueta ----
let electro=[],focos={},chorros={};
function armarAparatos(D){electro=[];if(!D.aparatos||fam()=='f')return;
 const L=(c,o={})=>new THREE.MeshLambertMaterial({color:c,...o}),de=zona;
 for(const k of CUARTOS)for(const [host,tipo] of [['Mesón','cocina'],['Cómoda','comoda']]){
  const m=meshes.find(m=>m.userData.f.type==tipo&&roomAt(m.userData.f.x,m.userData.f.y)==k),q=D.furn.find(f=>f.n==host&&roomAt((f.r[0]+f.r[2])/2,(f.r[1]+f.r[3])/2)==k);if(!m||!q)continue;
  const g=new THREE.Group(),hx=(q.r[0]+q.r[2])/2,hy=(q.r[1]+q.r[3])/2,e={g,host:m,r0:q.mira?(q.mira>0?1:3):0,t:[],luz:{}};m.parent.add(g);electro.push(e);
  // en el eléctrico los muebles están apagados: queda su silueta, para que nada flote
  const s=new THREE.Mesh(new THREE.BoxGeometry(q.r[2]-q.r[0],m.userData.h,q.r[3]-q.r[1]),L(0x9a7b4f,{transparent:true,opacity:.22,depthWrite:false}));s.position.y=-m.userData.h/2;g.add(s);e.sombra=s;
  for(const a of D.aparatos.filter(a=>de(a.room)==k&&a.host==host)){const [x0,y0,x1,y1]=a.r,cx0=(x0+x1)/2-hx,cz=hy-(y0+y1)/2,w=x1-x0,d=y1-y0,f=a.mira,txt=APAR[a.a][0]+' · '+sim.W[a.a]+' W';
   const P=(geo,x,y,z,mt)=>{const p=new THREE.Mesh(geo,mt);p.position.set(cx0+x,y,cz+z);p.userData={ap:{k,a:a.a}};g.add(p);return p},B=(bw,bh,bd,x,y,z,mt)=>P(new THREE.BoxGeometry(bw,bh,bd),x,y,z,mt),C=(r,h,x,y,z,mt,r2)=>P(new THREE.CylinderGeometry(r2??r,r,h,24),x,y,z,mt);
   if(a.a=='micro'){const lu=L(0x20262e);B(w,a.h,d,0,a.h/2,0,L(0xe3e6ea));B(.012,a.h-.07,d*.66,f*w/2,a.h/2,f*d*.13,lu);B(.014,a.h-.05,.02,f*(w/2+.008),a.h/2,-f*d*.24,L(0x8b929b));B(.012,.05,d*.14,f*w/2,a.h*.72,-f*d*.37,L(0x2b3140));e.luz.micro=[lu,0x20262e,0xffc14a]}
   if(a.a=='hervidor'){const lu=L(0x3a4350);C(.085,.025,0,.0125,0,lu);C(.08,a.h-.05,0,.025+(a.h-.05)/2,0,L(0xcfd6dd),.065);C(.062,.02,0,a.h-.015,0,L(0x2b3140));B(.02,a.h*.6,.025,0,a.h*.5,.1,L(0x2b3140));e.luz.hervidor=[lu,0x3a4350,0x2aa7ff];
    e.vapor=[0,1,2].map(i=>{const v=P(new THREE.SphereGeometry(.035+.015*i,10,8),0,a.h+.06+.09*i,-.02*i,L(0xffffff,{transparent:true,opacity:.55-.13*i,depthWrite:false}));v.visible=false;return v})}
   if(a.a=='cocina'){const lu=L(0x3b2f2f);B(w,a.h,d,0,a.h/2,0,L(0xd9dde2));for(const s of [-1,1]){C(.095,.014,0,a.h+.005,s*d*.25,L(0x23272e));C(.075,.018,0,a.h+.008,s*d*.25,lu);C(.018,.02,f*(w/2-.02),a.h*.5,s*d*.12,L(0x23272e)).rotation.z=Math.PI/2}e.luz.cocina=[lu,0x3b2f2f,0xff3b12]}
   if(a.a=='tele'){const lu=L(0x0d1117);B(.16,.015,.26,0,.0075,0,L(0x23272e));B(.03,.06,.06,0,.04,0,L(0x23272e));B(.035,a.h-.06,d,0,.06+(a.h-.06)/2,0,L(0x15181d));B(.008,a.h-.09,d-.03,f*.019,.06+(a.h-.06)/2,0,lu);e.luz.tele=[lu,0x0d1117,0x4db8ff];e.brillo=B(.34,a.h-.12,d-.08,f*.2,.06+(a.h-.06)/2,0,L(0x7fd0ff,{transparent:true,opacity:.28,depthWrite:false,emissive:0x7fd0ff}));e.brillo.visible=false}
   e.t.push(Object.assign(tag(fam()=='e'?APAR[a.a][0]+' '+sim.W[a.a]+' W':APAR[a.a][0],(x0+x1)/2,(y0+y1)/2,m.userData.h+a.h+.14,0,'#5b3fa0'),{ap:e,lx:cx0,lz:cz,a:a.a}))}}
 // chorro de la ducha, y el aviso de que saltó el térmico
 chorros={};if(fam()=='e')for(const e of D.elec){if(e.t=='ducha'){const m=new THREE.Mesh(new THREE.CylinderGeometry(.07,.26,1.75,20,1,true),L(0x5db7ff,{transparent:true,opacity:.35,side:THREE.DoubleSide,depthWrite:false}));m.position.set(e.p[0]-5,1.07,5-e.p[1]);m.visible=false;G(e.p[0],e.p[1]).add(m);chorros[de(e.room)]=m}
  if(e.t=='tablero')tag('⚡ Saltó el térmico',e.p[0],e.p[1],e.p[2]+.5,0,'#c0392b').sim=de(e.room)}
 pegarAparatos();pintarSim()}
// los aparatos siguen a su mueble
function pegarAparatos(){for(const e of electro){const m=e.host,f=m.userData.f,k=roomAt(f.x,f.y),h=m.userData.h+.02,an=((f.r||0)-e.r0)*Math.PI/2,co=Math.cos(an),si=Math.sin(an);if(e.g.parent!=groups[k])groups[k].add(e.g);
  e.g.position.set(m.position.x,h,m.position.z);e.g.rotation.y=an;e.g.visible=meshes.includes(m)&&(fam()=='e'||$('mob').checked);e.sombra.visible=!$('mob').checked;for(const t of e.t){t.x=f.x+t.lx*co+t.lz*si;t.y=f.y+t.lx*si-t.lz*co}}}
// colores según lo que esté prendido
function pintarSim(){const act=simActiva();
 for(const e of electro){const k=roomAt(e.host.userData.f.x,e.host.userData.f.y),s=e.k||(e.k=k);for(const [a,[mt,no,si]] of Object.entries(e.luz)){const on=mode=='g'&&prendido(s,a);mt.color.set(on?si:no);mt.emissive.set(on?si:0);mt.emissiveIntensity=.75}if(e.vapor)e.vapor.forEach(v=>v.visible=mode=='g'&&prendido(s,'hervidor'));if(e.brillo)e.brillo.visible=mode=='g'&&prendido(s,'tele')}
 for(const [q,m] of Object.entries(focos)){const [k,a]=q.split('-'),on=!act||prendido(k,a);m.material.color.set(on?0xffe14d:0x8c96a3);m.scale.setScalar(act&&on?.2:.15)}
 for(const k in chorros)chorros[k].visible=act&&prendido(k,'ducha');
 for(const o of paths)if(o.mt&&o.k){const {c,g}=circuitos(o.k),mal=act&&(g.salta||o.capa!='acom'&&c[o.q]?.salta);o.mt.color.set(mal?'#ff1a1a':o.color);o.mt.emissive.set(mal?'#ff1a1a':o.color);o.mt.emissiveIntensity=mal?.9:.25}}
const salto=k=>{const {c,g}=circuitos(k);return g.salta||Object.values(c).some(q=>q.salta)};

// resumen para la barra de arriba
function textoSim(){if(!simActiva())return '';const k=ZONAS.includes(room)?room:room=='p'?'d':sim.c=='all'?'':sim.c;if(!k){const T=CUARTOS.reduce((s,k)=>{const {g}=circuitos(k);return s+(g.salta?0:g.W)},0);return 'Los 4 cuartos · '+nW(T)+' · '+nA(T/VOLT)+(CUARTOS.some(salto)?' · ⚡ saltó el térmico':'')}
 const {g}=circuitos(k);return ROOMS[k].n+' · '+nW(g.salta?0:g.W)+' · '+nA(g.salta?0:g.A)+(salto(k)?' · ⚡ saltó el térmico':'')}

// ---- panel ----
const nA=v=>v.toFixed(1).replace('.',',')+' A',nW=v=>Math.round(v).toLocaleString('es-BO').replace(/\./g,' ')+' W';
function iniciarSimulador(){buttons('sim-c',{u1:'Cuarto 1',u2:'Cuarto 2',u3:'Cuarto 3',u4:'Cuarto 4',all:'Los 4',d:'Depósito'},k=>{sim.c=k;focus(k);verSim()});
 $('sim-l').innerHTML=Object.entries(APAR).map(([k,v])=>`<div id="simf-${k}"><label class="ck"><input type="checkbox" id="sim-${k}"> ${v[0]}</label><span><input type="number" id="simw-${k}" min="0" max="9000" step="5" value="${v[1]}" aria-label="Watts de ${v[0]}"> W</span></div>`).join('');
 for(const k in APAR){$('sim-'+k).onchange=e=>cambiar(k,e.target.checked);$('simw-'+k).oninput=e=>{sim.W[k]=Math.min(9000,Math.max(0,+e.target.value||0));for(const q of electro)for(const t of q.t)if(t.a==k)t.e.textContent=APAR[k][0]+(fam()=='e'?' '+sim.W[k]+' W':'');verSim()}}
 $('sim-todo').onclick=()=>{for(const k of DE(sim.c))poner(k,true);tras()};$('sim-nada').onclick=()=>{for(const k of ZONAS)sim.on[k]={};tras()};
 verSim()}
const poner=(a,v)=>{for(const k of sim.c=='all'?CUARTOS:[sim.c])sim.on[k][a]=v};
function cambiar(a,v){poner(a,v);tras()}
// al prender algo se acerca a ese cuarto y se ve correr la electricidad; al apagar todo, se detiene
function tras(){if(vista=='m'&&simActiva()&&sim.c!='all'&&room!=sim.c)focus(sim.c);const a=simActiva();if(a&&!fluye){fluye=true;ui();requestAnimationFrame(paso)}else if(!a&&fluye){fluye=false;ui()}verSim()}
function verSim(){const S=sim.c=='all'?CUARTOS:[sim.c];for(const b of $('sim-c').children){b.classList.toggle('on',b.dataset.k==sim.c);b.setAttribute('aria-pressed',b.dataset.k==sim.c)}
 for(const a in APAR){$('simf-'+a).hidden=esD(a)!=(sim.c=='d');const n=S.filter(k=>sim.on[k][a]).length;$('sim-'+a).checked=n==S.length;$('sim-'+a).indeterminate=n>0&&n<S.length}
 const k=[...S].sort((p,q)=>{const w=r=>Object.keys(APAR).reduce((s,a)=>s+(sim.on[r][a]?sim.W[a]:0),0);return w(q)-w(p)})[0],{c,g}=circuitos(k),L=[...Object.values(c),g];
 $('sim-r').innerHTML=L.map(q=>{const p=q.A/q.lim,e=q.salta?'mal':p>.8?'casi':'bien';return `<div class="cir ${e}"><div><b>${q.n}</b><span>${nW(q.W)} · ${nA(q.A)} de ${q.lim} A</span></div><div class="bar"><i style="width:${Math.min(100,p*100).toFixed(1)}%"></i></div><small>${q.cable}${q.salta?' · saltó el térmico':p>.8?' · cerca del límite':''}</small></div>`}).join('');
 const mal=Object.values(c).filter(q=>q.salta),nom=q=>q.a.filter(a=>sim.on[k][a]&&sim.W[a]>=300).map(a=>APAR[a][0].toLowerCase()).join(', ').replace(/, ([^,]*)$/,' y $1');let t='';
 if(!S.some(k=>Object.values(sim.on[k]).some(Boolean)))t='Prende los aparatos aquí o tócalos en la maqueta.';
 else if(g.salta)t=`Se cortó ${k=='d'?'todo el depósito':'todo el cuarto'}: pide ${nA(g.A)} y su ${g.cable} aguanta ${g.lim} A. ${k=='d'?'Apaga algo.':'Apaga la ducha o la cocina.'}`;
 else if(mal.length)t=mal.map(q=>`Saltó ${q.n}: ${nom(q)||'sus aparatos'} ${q.a.length>1?'piden':'pide'} ${nA(q.A)} y el ${q.cable} aguanta ${q.lim} A. Lo demás sigue funcionando.`).join(' ');
 else if(L.some(q=>q.A/q.lim>.8))t='Aguanta, pero está cerca del límite.';else t='Aguanta bien.';
 $('sim-msg').textContent=t;$('sim-msg').className=g.salta||mal.length?'mal':'';
 const T=ZONAS.reduce((s,k)=>{const {g}=circuitos(k);return s+(g.salta?0:g.W)},0);$('sim-t').textContent=`Toda la casa ahora: ${nW(T)}, ${nA(T/VOLT)}.`;pintarSim();draw()}
// tocar un aparato, un foco o la ducha
function apuntar(){const l=[];for(const e of electro)if(e.g.visible&&e.g.parent.visible)e.g.children.forEach(m=>m.userData.ap&&m.visible&&l.push(m));for(const q in focos)if(focos[q].visible&&focos[q].parent.visible)l.push(focos[q]);for(const m of puntos)if(m.userData.ap&&m.visible&&m.parent.visible&&!l.includes(m))l.push(m);return ray.intersectObjects(l)[0]}
function tocarAparato({k,a}){if(mode!='g'){tocado=APAR[a][0]+' · '+sim.W[a]+' W. Se prende en el plano eléctrico';return draw()}
 sim.on[k][a]=!sim.on[k][a];sim.c=k;tras();tocado=APAR[a][0]+(sim.on[k][a]?(prendido(k,a)?' · prendido':' · sin corriente, saltó el térmico'):' · apagado');draw()}
