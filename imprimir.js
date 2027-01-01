// NUEVO: apartado de impresión. Arma hojas a escala (en milímetros), con vista previa, y las imprime o las guarda en PDF.
const PAPEL={carta:[216,279],oficio:[216,330],a4:[210,297],a3:[297,420]};
// ppm: puntos del dibujo por cada metro real; con eso sale la escala
const HOJAS={b:{t:'Plano arquitectónico',m:'b',ppm:51,i:0},g:{t:'Cuarto con medidas de cada mueble y del baño',m:'b',ppm:100,i:1,dt:'bm',esc:[25,40,50,75],sl:1},c:{t:'Cuarto con medidas para caminar',m:'b',ppm:100,i:2,dt:'bc',esc:[25,50,75],sl:1},t:{t:'Techo de calamina: planta y corte',m:'b',ppm:51,i:3,dt:'bt',sl:1},y:{t:'Terreno completo con el patio',m:'b',ppm:30,i:4,dt:'bp',sl:1},v:{t:'Vista 3D: fachada',m:'b',vista:1},
 // instalaciones eléctrica y sanitaria
 e2:{t:'Plano eléctrico',m:'g',ppm:62,i:0},e3:{t:'Instalación eléctrica de un cuarto',m:'g',ppm:110,i:1,dt:'gp',esc:[25,40,50,75],sl:1},e4:{t:'Tabla de carga y diagrama',m:'g',i:2,dt:'gx',sl:1,libre:1},e5:{t:'Propuesta eléctrica',m:'g',i:3,dt:'gx',sl:1,libre:1},f2:{t:'Plano sanitario',m:'h',ppm:43,i:0},d2:{t:'Detalle de baños y lavaplatos',m:'h',ppm:96,i:1},f3:{t:'Propuesta sanitaria',m:'h',i:2,dt:'gx',sl:1,libre:1}};
const ESCALAS=[20,25,50,75,100,125,150,200,250],TRAZO={toma:'7 4',ilum:'2 4',ducha:'10 4 2 4',coc:'1 3',hm:'12 3',bomba:'3 3',ven:'2 2',agua:'8 4'};
let fotos={},paginas=[];
// CAMBIO v37: la fachada vista de frente desde el patio, a la altura de los ojos: completa y de cerca. n: nombres que se agregan, [texto, x, y, alto]
const FACHADA={bf:{a:0,e:.06,r:8.9,t:[0,1.95,4.9],n:[['Depósito',1.35,-.05,1.45],['6 medidores',4.95,-.1,2.06],['Entrada',6.2,-.05,2.2],['Cuarto 4',8.5,-.05,1.75],['Tubo de agua',8.3,-.45,0]],p:'Fachada completa'},bc:{a:.1,e:.11,r:5.8,t:[.1,1.72,4.9],p:'Medidores, puerta del depósito y entrada del pasillo'}};
const esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
$('imp-hojas').innerHTML=Object.entries(HOJAS).map(([k,h])=>`<label class="ck"><input type="checkbox" id="imp-h-${k}" checked> ${h.t}</label>`).join('');

// CAMBIO v8: dos hojas del cuarto: medidas de muebles y anchos para caminar
// Foto de la maqueta para cada plano: usa la misma maqueta y luego deja todo como estaba
function sacarFotos(ms){const ids=['mob','etq','med'],rs=['tr','ch','cz','cx','ex'],g={mode,room,solo,cam:{...cam,t:cam.t.clone()},c:ids.map(i=>$(i).checked),r:rs.map(i=>$(i).value)},W=1800,z=1.7;R.setPixelRatio(1);
 // CAMBIO v28: 'bt' es la casa con el techo puesto; la 'b' sale sin techo, para que se vea adentro
 const c0=cieloDe.a;for(const m of ms){const fa=FACHADA[m],te=m=='bt'||fa,H=fa?900:1240;R.setSize(W,H,false);C.aspect=W/H;C.updateProjectionMatrix();mode=te?'b':m;cieloDe.a=te?2:Math.min(1,c0);solo=false;const a=mode=='b';ids.forEach(i=>$(i).checked=true);$('med').checked=false;$('mob').checked=a;/* CAMBIO v24: las vistas 3D van sin medidas */$('tr').value=a?0:.8;$('ch').value=a&&!hayCielo()?1.6:2.6;/* CAMBIO v26: el cielo falso sale como esté en la maqueta */$('cz').value=0;$('cx').value=10;$('ex').value=0;
  cam.a=-.5;cam.e=.95;build();focus(m=='b'?'casa':'all');cam.r=m=='h'?43:m=='bt'?39:24.5;if(m=='b')groups.patio.visible=false;/* v29: la vista de adentro va sin patio */if(fa){Object.assign(cam,{a:fa.a,e:fa.e,r:fa.r});cam.t.set(...fa.t);for(const q of fa.n||[])tag(...q)}draw();
  const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.fillStyle=fa?'#e6eef7':'#fff';x.fillRect(0,0,W,H);x.drawImage(R.domElement,0,0,W,H);
  x.textAlign='center';x.textBaseline='middle';x.font=`700 ${13*z}px Arial,sans-serif`;
  for(const q of etiquetas(W,H,z)){const w=q.a*2,h=(q.t.cota?17:22)*z;x.fillStyle=q.t.cota?'#14263f':'#fff';x.fillRect(q.x-w/2,q.y-h/2,w,h);if(!q.t.cota){x.strokeStyle='#1f3864';x.lineWidth=2;x.strokeRect(q.x-w/2,q.y-h/2,w,h)}x.fillStyle=q.t.cota?'#fff':'#14263f';x.fillText(q.t.e.textContent,q.x,q.y)}
  fotos[m]={c,url:c.toDataURL('image/jpeg',.9),r:H/W}}
 cieloDe.a=c0;mode=g.mode;solo=g.solo;ids.forEach((i,k)=>$(i).checked=g.c[k]);rs.forEach((i,k)=>$(i).value=g.r[k]);R.setPixelRatio(Math.min(devicePixelRatio,2));R.setSize(V.clientWidth,V.clientHeight);C.aspect=V.clientWidth/V.clientHeight||1;C.updateProjectionMatrix();
 build();focus(g.room);Object.assign(cam,g.cam);draw()}

const T=(t,x,y,s,o='')=>`<text x="${x}" y="${y}" font-size="${s}" fill="#14263f" ${o}>${esc(t)}</text>`;
function partir(t,n){const o=[''];for(const p of t.split(' ')){if((o[o.length-1]+' '+p).trim().length>n)o.push(p);else o[o.length-1]=(o[o.length-1]+' '+p).trim()}return o}
// Tabla de datos y pendientes en dos columnas; devuelve el dibujo y su alto
function bloque(m,x,y,w){const d=DATOS[m],c=(w-8)/2,F=3,L=4.6;let a=T(d.t,x,y+4,3.6,'font-weight="700"'),h=9;
 for(const [k,v0,rj] of d.f){const v=v0+(rj?', angosto':''),p=partir(v,Math.floor(c*.52/F/.5));a+=T(k,x,y+h+1,F);p.forEach((q,i)=>a+=T(q,x+c,y+h+1+i*3.8,F,'text-anchor="end"'));h+=L+(p.length-1)*3.8;a+=`<path d="M${x} ${y+h-2}h${c}" stroke="#b9c8da" stroke-width=".2"/>`}
 let h2=0;if(d.l){const X=x+c+8;a+=T(d.p,X,y+4,3.6,'font-weight="700"');h2=9;for(const q of d.l){partir(q,Math.floor(c/F/.5)-3).forEach((r,i)=>{a+=T((i?'   ':'• ')+r,X,y+h2+1,F,'xml:space="preserve"');h2+=4});h2+=1}}
 return {a,h:Math.max(h,h2)}}

function hojas(){const [W,H]=PAPEL[$('imp-papel').value],bn=$('imp-bn').checked,con3d=$('imp-3d').checked,M=10,PIE=24,w=W-2*M,fin=H-M-PIE-3,sel=Object.keys(HOJAS).filter(k=>$('imp-h-'+k).checked);
 const ms=[...new Set(sel.filter(k=>!HOJAS[k].vista).map(k=>HOJAS[k].m))];
 if(con3d){const f=[...ms,...($('imp-h-t').checked?['bt']:[]),...($('imp-h-v').checked?['bf','bc']:[])].filter(m=>!fotos[m]);if(f.length)sacarFotos(f)}
 paginas=[];const datosDe={bp:1,gx:1};// los datos del patio ya van escritos en su hoja

 for(const k of sel){if(HOJAS[k].vista)continue;const h=HOJAS[k],s=PLANOS[h.m][h.i],vb=s.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number),mw=vb[2]/(h.ppm||1),mh=vb[3]/(h.ppm||1);
  const ls=PLANOS['l'+h.m][0],lv=ls.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number),lw=Math.min(w,lv[2]*.28),lh=h.sl?0:lw*lv[3]/lv[2],top=M+12;
  const E=(h.esc||ESCALAS).find(e=>mw*1000/e<=w&&mh*1000/e<=fin-top-lh-4)||300,/* CAMBIO v33: la tabla de carga no lleva escala, ocupa el ancho de la hoja */kl=Math.min(w/mw,(fin-top-2)/mh),pw=h.libre?mw*kl:mw*1000/E,ph=h.libre?mh*kl:mh*1000/E;
  let a=T(h.t,M,M+6,5.5,'font-weight="700"')+s.replace('<svg ',`<svg x="${(W-pw)/2}" y="${top}" width="${pw}" height="${ph}" `)+(h.sl?'':ls.replace('<svg ',`<svg x="${(W-lw)/2}" y="${top+ph+3}" width="${lw}" height="${lh}" `)),y=top+ph+lh+9;
  const dt=h.dt||h.m;if(!datosDe[dt]){const b=bloque(dt,M,y,w);if(y+b.h<=fin){a+=b.a;datosDe[dt]=1}}
  paginas.push({t:h.t,E:h.libre?0:E,a,m:h.m})}
 // vista 3D, con los datos debajo si no entraron en la hoja del plano
 for(const m of ms){const p={t:'Vista 3D: '+MODES[m].toLowerCase(),a:'',m};if(con3d){const h=w*fotos[m].r;p.foto={x:M,y:M+12,w,h,m};p.a=T(p.t,M,M+6,5.5,'font-weight="700"')}
  if(!datosDe[m]){if(!con3d){p.t='Datos: '+MODES[m].toLowerCase();p.a=T(p.t,M,M+6,5.5,'font-weight="700"')}p.a+=bloque(m,M,con3d?M+12+w*fotos[m].r+8:M+12,w).a}
  if(p.a){let i=-1;paginas.forEach((q,j)=>{if(q.m==m)i=j});paginas.splice(i+1,0,p)}
  // CAMBIO v28: vista con techo y sus datos
  if(m=='b'&&$('imp-h-t').checked&&(con3d||!datosDe.bt)){const q={t:con3d?'Vista 3D: con techo y patio':'Datos: techo',m};q.a=T(q.t,M,M+6,5.5,'font-weight="700"');if(con3d)q.foto={x:M,y:M+12,w,h:w*fotos.bt.r,m:'bt'};if(!datosDe.bt)q.a+=bloque('bt',M,con3d?M+12+w*fotos.bt.r+8:M+12,w).a;let i=-1;paginas.forEach((z,j)=>{if(z.m==m)i=j});paginas.splice(i+1,0,q)}}
 // CAMBIO v37: hoja de la fachada, con las dos vistas de frente
 if(con3d&&$('imp-h-v').checked){const h=w/2,pa=(fin-M-12-2*h-14)/2,q={t:HOJAS.v.t,m:'b',a:T(HOJAS.v.t,M,M+6,5.5,'font-weight="700"'),foto:{x:M,y:M+17,w,h,m:'bf'},foto2:{x:M,y:M+17+h+Math.min(pa,10)+6,w,h,m:'bc'}};for(const f of [q.foto,q.foto2])q.a+=T(FACHADA[f.m].p,M,f.y-2,3.6,'font-weight="700"');let i=-1;paginas.forEach((z,j)=>{if(z.m=='b')i=j});paginas.splice(i+1,0,q)}
 const hoy=new Date(),fe=[hoy.getDate(),hoy.getMonth()+1,hoy.getFullYear()].join('/'),pr=$('imp-prop').value.trim(),di=$('imp-dir').value.trim();
 paginas.forEach((p,i)=>{const y=H-M-PIE,c=[0,.36,.6,.82,1].map(v=>M+w*v),cel=(j,t,v,yy=y)=>T(t,c[j]+2,yy+4,2.4,'fill-opacity=".7"')+T(v,c[j]+2,yy+9,3.4,'font-weight="700"');
  p.a+=`<path d="M${M} ${y}h${w}v${PIE}h${-w}zM${M} ${y+12}h${w}M${c[1]} ${y}v${PIE}M${c[2]} ${y}v${PIE}M${c[3]} ${y}v${PIE}" fill="none" stroke="#14263f" stroke-width=".35"/>`
   +cel(0,'Proyecto','Monoambientes')+cel(1,'Terreno construido','10 × 10 m')+cel(2,'Escala',p.E?'1:'+p.E:'Sin escala')+cel(3,'Hoja',`${i+1} de ${paginas.length}`)
   +cel(0,'Propietario',pr.slice(0,34)||' ',y+12)+cel(1,'Dirección',di.slice(0,24)||' ',y+12)+cel(3,'Fecha',fe,y+12);
  // regla para comprobar que la impresora respetó la escala
  if(p.E){const u=[5,4,3,2,1].find(n=>n*1000/p.E<=c[3]-c[2]-10),d=1000/p.E;p.a+=Array.from({length:u},(_,q)=>`<rect x="${c[2]+3+q*d}" y="${y+18}" width="${d}" height="2" fill="${q%2?'#fff':'#14263f'}" stroke="#14263f" stroke-width=".2"/>`).join('')+T('0',c[2]+2.5,y+16.8,2.5)+T(`${u} m = ${(u*d/10).toFixed(1).replace('.',',')} cm`,c[2]+3+u*d,y+16.8,2.5,'text-anchor="end"')}
  p.W=W;p.H=H});
 let st=$('pg');if(!st){st=document.createElement('style');st.id='pg';document.head.append(st)}st.textContent=`@page{size:${W}mm ${H}mm;margin:0}`;
 $('papel').innerHTML=paginas.map(p=>`<div class="pag${bn?' bn':''}" style="--w:${W}mm;--h:${H-.2}mm"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" font-family="Arial,Helvetica,sans-serif"><rect width="${W}" height="${H}" fill="#fff"/>${p.a}${[p.foto,p.foto2].filter(Boolean).map(f=>`<image class="foto" x="${f.x}" y="${f.y}" width="${f.w}" height="${f.h}" href="${fotos[f.m].url}"/>`).join('')}</svg></div>`).join('')||'<p>Elige al menos una hoja.</p>';
 // en blanco y negro cada capa lleva un trazo distinto para no confundirlas
 document.querySelectorAll('#papel [data-l]').forEach(e=>{e.style.display=capaOn[e.dataset.l]?'':'none';if(bn&&TRAZO[e.dataset.l]&&e.getAttribute('fill')=='none'&&+e.getAttribute('stroke-width')>=1.75){e.setAttribute('stroke-dasharray',TRAZO[e.dataset.l]);e.setAttribute('stroke-linecap','butt')}});
 $('imp-pdf').disabled=$('imp-ya').disabled=!paginas.length;
 try{localStorage.setItem('mono3d-imp',JSON.stringify({papel:$('imp-papel').value,prop:$('imp-prop').value,dir:$('imp-dir').value}))}catch(e){}}

// PDF hecho a mano, sin librerías: una imagen por hoja, al tamaño real del papel
async function pdf(){const bn=$('imp-bn').checked,dpi=220,im=[];
 for(const [i,n] of [...document.querySelectorAll('#papel .pag>svg')].entries()){const p=paginas[i],c=document.createElement('canvas');c.width=Math.round(p.W/25.4*dpi);c.height=Math.round(p.H/25.4*dpi);
  const q=n.cloneNode(true);q.querySelectorAll('.foto').forEach(e=>e.remove());q.setAttribute('width',c.width);q.setAttribute('height',c.height);
  const g=new Image();g.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(q));await g.decode();
  const x=c.getContext('2d'),k=c.width/p.W;x.drawImage(g,0,0,c.width,c.height);for(const f of [p.foto,p.foto2])if(f)x.drawImage(fotos[f.m].c,f.x*k,f.y*k,f.w*k,f.h*k);
  if(bn){const d=x.getImageData(0,0,c.width,c.height),a=d.data;for(let j=0;j<a.length;j+=4)a[j]=a[j+1]=a[j+2]=a[j]*.299+a[j+1]*.587+a[j+2]*.114;x.putImageData(d,0,0)}
  im.push({b:new Uint8Array(await (await new Promise(r=>c.toBlob(r,'image/jpeg',.9))).arrayBuffer()),w:c.width,h:c.height,W:(p.W*72/25.4).toFixed(2),H:(p.H*72/25.4).toFixed(2)})}
 const te=new TextEncoder(),o=[],pos=[];let L=0;const w=d=>{const b=typeof d=='string'?te.encode(d):d;o.push(b);L+=b.length},obj=(n,d)=>{pos[n]=L;w(n+' 0 obj\n');[].concat(d).forEach(w);w('\nendobj\n')};
 w('%PDF-1.4\n');obj(1,'<</Type/Catalog/Pages 2 0 R>>');obj(2,`<</Type/Pages/Count ${im.length}/Kids[${im.map((_,i)=>3+i*3+' 0 R').join(' ')}]>>`);
 im.forEach((p,i)=>{const n=3+i*3,s=`q ${p.W} 0 0 ${p.H} 0 0 cm /I Do Q`;obj(n,`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${p.W} ${p.H}]/Resources<</XObject<</I ${n+2} 0 R>>>>/Contents ${n+1} 0 R>>`);obj(n+1,`<</Length ${s.length}>>\nstream\n${s}\nendstream`);obj(n+2,[`<</Type/XObject/Subtype/Image/Width ${p.w}/Height ${p.h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${p.b.length}>>\nstream\n`,p.b,'\nendstream'])});
 const x=L,N=pos.length;w(`xref\n0 ${N}\n0000000000 65535 f \n`+pos.slice(1).map(p=>String(p).padStart(10,'0')+' 00000 n \n').join('')+`trailer\n<</Size ${N}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);
 return new Blob(o,{type:'application/pdf'})}

// Dentro del enlace de Claude el navegador no deja imprimir: ahí se usa el PDF
const enMarco=window.self!==window.top;$('imp-ya').hidden=enMarco;
$('imp-ya').onclick=()=>window.print();
$('imp-pdf').onclick=async()=>{const b=$('imp-pdf'),m=t=>$('imp-msg').textContent=t;b.disabled=true;m('Armando el PDF…');
 try{const d=await pdf(),filename='planos-monoambientes.pdf';
  if(enMarco){const s=window.claude&&await window.claude.use('downloads');if(!s)throw Error('sin descargas');await s.save({filename,data:d})}
  else{const a=document.createElement('a');a.href=URL.createObjectURL(d);a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}
  m('PDF listo. Ábrelo e imprímelo al 100 %.')}
 catch(e){m('No se guardó el PDF. Vuelve a intentarlo, o abre la página desde el .zip en tu computadora.')}b.disabled=false};
try{const g=JSON.parse(localStorage.getItem('mono3d-imp'))||{};if(PAPEL[g.papel])$('imp-papel').value=g.papel;$('imp-prop').value=g.prop||'';$('imp-dir').value=g.dir||''}catch(e){}
document.querySelectorAll('#impop input,#impop select').forEach(e=>e.onchange=hojas);
// elegir de un toque todas las hojas o ninguna
for(const [id,v] of [['imp-todo',true],['imp-nada',false]])$(id).onclick=()=>{for(const k in HOJAS)$('imp-h-'+k).checked=v;hojas()};
