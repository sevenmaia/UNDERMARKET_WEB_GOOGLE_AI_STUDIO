import {PALETTE} from './palette.js';

/** Dimensões NOMINAIS do bitmap 1×, incluindo platibanda e equipamentos. */
export const LOT2_DEFS=Object.freeze([
 {id:'galeria_comercial_popular',name:'Galeria comercial popular',district:'D03',floors:3,w:310,h:220,fn:'galeriaComercial',description:'Três pavimentos de comércio popular, acesso central, lojas envidraçadas, toldos, dutos e vitrines.'},
 {id:'edificio_comercial_misto',name:'Edifício comercial misto',district:'D03',floors:4,w:280,h:280,fn:'edificioMisto',description:'Térreo de serviços, escritórios/oficinas nos três níveis superiores, núcleo vertical de circulação e ventilação.'},
 {id:'condominio_residencial',name:'Condomínio residencial',district:'D04',floors:4,w:300,h:282,fn:'condominio',description:'Bloco residencial de tijolo, reboco e azulejo com terraços cultivados, varanda compartilhada e entrada central.'},
 {id:'residencial_alto_padrao',name:'Residencial de alto padrão',district:'D02',floors:5,w:290,h:344,fn:'residencialElite',description:'Concreto claro polido, pilastras verticais, esquadrias de latão, jardins artificiais irrigados e lobby protegido.'},
 {id:'conjunto_habitacional_operario',name:'Conjunto habitacional operário',district:'D06',floors:5,w:256,h:344,fn:'conjuntoOperario',description:'Moradias de baixo custo em dois blocos, painéis reparados, varais, tubos aparentes e cantina no térreo.'},
 {id:'torre_residencial_compacta',name:'Torre residencial compacta',district:'D06',floors:6,w:128,h:388,fn:'torreCompacta',description:'Torre estreita de seis pavimentos, escada técnica, reservatório e corredor de circulação vertical.'}
]);

export function createLot2Architecture(core){
 const P=PALETTE;
 const {ctx,state,rect,box,bricks,plaster,flecks,concrete,pipe,rails,ac,glow,lamp,wallLamp,signSlot,awning,tileBand,planter,leaf,shelf,R,pick}=core;
 const C={o:P.outline,d:P.cavern,metal:P.steel[0],steel:P.steel[1],slate:P.industrial[2],steelDark:P.steel[2],concrete:P.concrete[0],cream:P.plaster[0],pale:P.plaster[2],brick:P.brick[1],amber:P.amber[0],amberWarm:P.amber[3],filament:P.amber[2],cyan:P.cyan[0],green:P.hydro[1],leaf:P.hydro[2],blue:P.bluePanel[0],blueHi:P.bluePanel[1],bronze:P.bronze[1]};
 function motion(kind,x,y,w,h,extra={}){state.motionSlots?.push({kind,x,y,w,h,...extra})}
 function within(x,y,w,h,fn){ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();fn();ctx.restore()}
 function body(x,y,w,h,color){rect(x,y,w,h,C.o);rect(x+2,y+2,w-4,h-4,color)}
 function seamPanel(x,y,w,h,base=C.blue,hi=C.blueHi){within(x,y,w,h,()=>{box(x,y,w,h,base,hi);for(let j=12;j<h-3;j+=14){rect(x+2,y+j,w-4,1,C.steelDark);rect(x+2,y+j+1,w-4,1,hi);for(let k=5;k<w-4;k+=28){rect(x+k,y+j-3,2,2,C.steelDark);rect(x+k,y+j-3,1,1,hi)}}})}
 function beam(x,y,w,h=6,color=C.concrete){box(x,y,w,h,color,C.pale);if(h>=5)rect(x+2,y+h-2,w-4,1,C.o)}
 function column(x,y,w,h,color=C.blue){box(x,y,w,h,color,C.steel);rect(x+2,y+3,1,h-6,C.steel);for(let j=14;j<h-3;j+=26){rect(x+1,y+j,w-2,2,C.steelDark);rect(x+2,y+j+3,2,2,C.steel)}}
 function grille(x,y,w,h){box(x,y,w,h,C.steelDark,C.steel);for(let j=4;j<h-4;j+=4){rect(x+3,y+j,w-6,1,C.steel);rect(x+3,y+j+1,w-6,1,C.o)}}
 function duct(x,y,w,h=6){box(x,y,w,h,C.metal,C.steel);for(let j=12;j<w-4;j+=34){rect(x+j,y-1,3,h+2,C.steelDark);rect(x+j+1,y-1,1,h+2,C.steel)}}
 function tank(x,y,w=40,h=16){box(x+2,y,w-4,h,P.tank[0],P.tank[2]);rect(x,y+1,w,3,P.tank[3]);rect(x+4,y+5,w-8,2,P.tank[1]);rect(x+5,y+3,2,h-6,P.tank[2]);rect(x+2,y+h-3,w-4,2,C.o);rect(x+w-1,y+h-6,7,4,C.metal)}
 function fanHousing(x,y,s=26){box(x,y,s,s,C.steelDark,C.steel);const c=Math.floor(s/2);for(let j=-c+3;j<=c-3;j++){const k=Math.floor(Math.sqrt((c-3)**2-j*j));rect(x+c-k,y+c+j,k*2+1,1,C.slate)}for(const [i,j] of [[3,3],[s-4,3],[3,s-4],[s-4,s-4]])rect(x+i,y+j,1,1,C.steel);
  motion('fan',x+3,y+3,s-6,s-6,{speed:.8});}
 function chimney(x,y,h=14){box(x,y,9,h,C.metal,C.steel);rect(x-2,y,13,3,C.steelDark);rect(x+2,y+4,2,h-5,C.steel);motion('vapor',x-9,Math.max(0,y-12),27,Math.min(12,y),{speed:.45})}
 function plate(x,y,w,label,h=15){ // usable signRects exactly w × h. No text rasterization.
  box(x-2,y-2,w+4,h+4,C.steelDark,C.steel);rect(x,y,w,h,C.d);
  for(const a of [-1,w])for(const b of [-1,h])rect(x+a,y+b,1,1,C.steel);
  signSlot(x,y,w,h,label,P.amber[2]);}
 function numberPlate(x,y,label){box(x,y,15,11,C.steelDark,C.steel);rect(x+1,y+1,13,9,C.d);signSlot(x+1,y+1,13,9,label,P.tile[0])}
 function entry(x,y,w=28,h=50,metal=false){ // nominal passage, never shorter than 48 px.
  state.doorRects?.push({id:'door_'+(state.doorRects.length+1),x,y,w,h,kind:'door'});
  box(x,y,w,h,metal?C.blue:P.wood[2],metal?C.steel:P.wood[7]);
  rect(x+3,y+4,w-6,h-16,C.d);
  rect(x+4,y+5,w-8,h-18,state.lights?P.amber[5]:C.slate);
  rect(x+5,y+6,w-10,2,state.lights?C.filament:C.steelDark);
  rect(x+5,y+10,2,h-23,C.steelDark);
  rect(x+Math.floor(w/2),y+5,2,h-17,C.steelDark);
  rect(x+4,y+h-10,w-8,7,metal?C.blue:P.wood[1]);rect(x+w-6,y+h-21,2,4,P.bronze[2]);
  rect(x+1,y+h-2,w-2,1,C.o);
 }
 function shutter(x,y,w,h){state.doorRects?.push({id:'door_'+(state.doorRects.length+1),x,y,w,h,kind:'shutter'});box(x,y,w,h,C.steelDark,C.steel);for(let j=3;j<h-4;j+=4){rect(x+3,y+j,w-6,3,C.blue);rect(x+3,y+j,w-6,1,C.steel)}rect(x+w/2-6,y+h-9,12,2,P.bronze[1])}
 function window(x,y,w,h,{lit=true,style='plain',frameColor=P.wood[7],split=2}={}){
  rect(x-2,y-2,w+4,h+4,C.o);box(x,y,w,h,frameColor,C.steel);
  const bright=state.lights&&lit;
  rect(x+3,y+3,w-6,h-6,bright?P.amber[5]:C.steelDark);
  // Layered backlit curtains/interior furniture, not a flat opaque rectangle.
  for(let i=0;i<split;i++){
    const px=x+3+Math.floor((w-6)*i/split),pw=Math.floor((w-6)/split)-1,shade=pick([P.amber[4],P.amber[3],P.amber[5]]);
    rect(px,y+3,pw,h-6,bright?shade:C.slate);
    if(style==='curtain'){rect(px,y+4,Math.max(2,Math.floor(pw/3)),h-9,bright?P.plaster[2]:C.blue);rect(px+pw-3,y+4,3,h-9,bright?P.plaster[1]:C.blue);rect(px+2,y+h-10,pw-4,5,bright?P.wood[2]:C.steelDark)}
    else if(style==='office'){rect(px+2,y+h-11,pw-4,6,bright?P.wood[1]:C.steelDark);rect(px+5,y+h-18,Math.max(3,pw-10),6,bright?C.steelDark:C.d);rect(px+6,y+h-17,Math.max(2,pw-12),3,bright?C.cyan:C.slate)}
    else for(let j=7;j<h-4;j+=5)rect(px+1,y+j,pw-2,1,bright?P.amber[5]:C.steelDark);
    rect(px,y+3,1,h-6,C.o);
  }
  rect(x+3,y+3,w-6,1,bright?C.filament:C.steel);rect(x-3,y+h,w+6,3,C.o);rect(x-2,y+h,w+4,1,frameColor);
 }
 function shopWindow(x,y,w,h,kind='goods'){ // opaque silhouettes on a backlit retail window
  rect(x-2,y-2,w+4,h+4,C.o);box(x,y,w,h,P.wood[1],C.steel);
  rect(x+3,y+3,w-6,h-6,state.lights?P.amber[5]:C.steelDark);
  rect(x+5,y+5,w-10,2,state.lights?C.filament:C.steelDark);
  for(let row=0;row<2;row++){
    let yy=y+Math.floor(h/2)+row*15-8;
    rect(x+4,yy,w-8,3,P.wood[0]);rect(x+4,yy,w-8,1,P.wood[7]);
    for(let i=7;i<w-8;i+=6){let hh=4+Math.floor(R()*8);let col=pick([P.brick[1],P.wood[4],P.plaster[2],P.greenPanel[0],P.steel[0],P.tank[0]]);rect(x+i,yy-hh,4,hh,state.lights?col:C.steelDark);rect(x+i,yy-hh,4,1,state.lights?P.plaster[2]:C.steelDark)}
  }
  if(kind==='tech'){box(x+6,y+12,19,13,C.steelDark,C.steel);rect(x+8,y+14,15,8,state.lights?P.cyan[1]:C.slate);rect(x+10,y+16,10,1,state.lights?P.cyan[2]:C.steelDark)}
  rect(x+w/2-1,y+3,2,h-6,C.o);rect(x+3,y+h-5,w-6,3,P.wood[1])
 }
 function balcony(x,y,w,h=19,bronze=false){rect(x,y,w,2,C.o);rect(x,y,w,1,bronze?P.bronze[2]:C.steel);for(let a=1;a<w;a+=7){rect(x+a,y+2,2,h-2,C.o);rect(x+a,y+2,1,h-2,bronze?P.bronze[0]:C.steel)}rect(x,y+h-3,w,3,C.o);beam(x-2,y+h,w+4,5,bronze?P.plaster[1]:C.concrete)}
 function hydro(x,y,w,h=23){ // all foliage contained in planter, under grow illumination and irrigated via pipe.
  within(x,y,w,h,()=>{
   rect(x,y,w,3,C.steelDark);rect(x+3,y+1,w-6,1,state.lights?P.hydro[0]:C.metal);
   motion('growGlow',x+Math.floor(w/2),y+2,w,h,{radius:Math.min(22,w/2)});
   rect(x+2,y+3,1,h-8,C.metal);rect(x+w-3,y+3,1,h-8,C.metal);
   duct(x+3,y+5,w-6,3);
   for(let j=4;j<w-4;j+=6){rect(x+j,y+8,1,3,P.cyan[1]);rect(x+j+1,y+8,2,1,P.cyan[1])}
   motion("irrigation",x+4,y+9,w-8,5,{step:6});
   planter(x+3,y+10,w-6,h-10);
  });
 }
 function laundry(x,y,w){rect(x,y,w,1,P.steel[1]);const garments=[];for(let j=0;j<3;j++){let px=5+j*Math.floor(w/3),h=11+j%2*4;garments.push({x:px,w:9,h,color:pick([P.tile[1],P.plaster[2],P.bluePanel[1]])})}motion('laundry',x,y+1,w,16,{garments})}
 function culturedBase(x,y,w){hydro(x,y,w,24)}
 function frameShell(x,y,w,h,material){body(x,y,w,h,material);column(x+2,y+4,9,h-5);column(x+w-11,y+4,9,h-5)}
 // ----- D03 · galeria popular, fachada horizontal de 3 pavimentos -----
 function galeriaComercial(x,y){const W=310,H=220,G=145;
  frameShell(x,y+17,W,H-17,C.slate);
  within(x+11,y+25,W-22,G-25,()=>{bricks(x+11,y+25,W-22,G-25);plaster(x+111,y+25,88,G-25)});
  // 2 pavimentos superiores. Módulos de tamanhos diferentes e galerias abertas.
  for(let f=0;f<2;f++){const fy=y+24+f*60;
   seamPanel(x+15,fy+4,89,46,C.blue,C.blueHi);window(x+24,fy+9,31,28,{style:'office'});window(x+63,fy+9,32,28,{lit:f===0,style:'office'});
   rect(x+115,fy+6,80,45,C.d);duct(x+119,fy+9,72,5);window(x+126,fy+17,26,25,{lit:true,split:1});window(x+165,fy+17,20,25,{lit:false,split:1});
   rails(x+113,fy+43,84,10);
   window(x+209,fy+9,36,29,{style:'curtain'});window(x+258,fy+9,30,29,{lit:f===1,style:'office'});
   beam(x+12,fy+53,286,6);ac(x+278,fy+38,17,13);wallLamp(x+109,fy+20);wallLamp(x+202,fy+20);
  }
  plaster(x+11,y+G,W-22,H-G);tileBand(x+11,y+H-12,W-22,10);
  plate(x+17,y+G+4,83,'MERCADINHO');plate(x+116,y+G+4,78,'GALERIA');plate(x+211,y+G+4,83,'LANCHES');
  awning(x+14,y+G+21,58,10);awning(x+208,y+G+21,60,10);
  shopWindow(x+18,y+G+33,53,40);entry(x+74,y+H-50,26,50);
  rect(x+116,y+G+26,78,49,C.d);entry(x+140,y+H-50,29,50,true);grille(x+120,y+G+30,15,42);grille(x+174,y+G+30,15,42);
  shopWindow(x+213,y+G+33,55,40);entry(x+270,y+H-50,25,50);
  beam(x+105,y+G+1,6,H-G-1);beam(x+199,y+G+1,6,H-G-1);
  pipe(x+7,y+22,H-25);pipe(x+299,y+26,H-29);duct(x+15,y+G-4,280,5);
  beam(x+2,y+14,W-4,10);tank(x+19,y+1,45,14);grille(x+86,y+3,33,11);fanHousing(x+141,y+1,15);chimney(x+235,y+9,8);tank(x+261,y+2,34,13);
  wallLamp(x+110,y+G+32);wallLamp(x+201,y+G+32);
 }
 // ----- D03 · uso misto, 4 pavimentos, núcleo técnico exposto -----
 function edificioMisto(x,y){const W=280,H=280,G=202;
  body(x,y+18,W,H-18,C.slate);
  seamPanel(x+3,y+22,109,G-22,C.blue,C.blueHi);bricks(x+157,y+22,119,G-22);
  rect(x+113,y+18,43,H-18,C.o);seamPanel(x+116,y+22,37,H-22,C.steelDark,C.steel);
  for(let f=0;f<3;f++){const fy=y+20+f*61;
    window(x+13,fy+9,40,34,{style:'office',split:2});window(x+64,fy+9,40,34,{style:'office',lit:f!==1});
    window(x+166,fy+9,47,32,{style:'curtain',lit:f!==2});window(x+224,fy+9,42,32,{style:'office',lit:f===2});
    if(f!==1){balcony(x+161,fy+39,111,12)}else{beam(x+164,fy+44,104,5);ac(x+245,fy+48,22,13)}
    if(f===1)fanHousing(x+121,fy+9,28);else grille(x+124,fy+12,22,24);rect(x+120,fy+40,30,3,C.steel);rect(x+132,fy+5,6,2,state.lights?C.cyan:C.steelDark);
    beam(x+3,fy+54,109,6,C.blue);beam(x+157,fy+54,119,6);wallLamp(x+111,fy+22);
  }
  seamPanel(x+3,y+G,109,H-G,C.steelDark,C.steel);plaster(x+157,y+G,119,H-G);
  plate(x+15,y+G+4,84,'REPAROS');plate(x+171,y+G+4,92,'SERVIÇOS');
  rect(x+8,y+G+25,100,53,C.d);shopWindow(x+11,y+G+28,63,47,'tech');entry(x+80,y+H-50,28,50,true);
  numberPlate(x+126,y+G+4,'B');entry(x+120,y+H-50,29,50,true);
  shutter(x+162,y+H-50,71,50);entry(x+244,y+H-50,27,50);
  wallLamp(x+156,y+G+27);duct(x+4,y+G-4,272,6);column(x+1,y+22,7,H-22);column(x+272,y+22,7,H-22);
  beam(x+2,y+15,W-4,9,C.blue);tank(x+14,y+1,47,15);grille(x+71,y+3,29,12);fanHousing(x+123,y+1,15);chimney(x+201,y+10,6);tank(x+231,y+2,33,13);
 }
 // ----- D04 · residências de tijolo com terraços cultivados -----
 function condominio(x,y){const W=300,H=282,G=204;
  body(x,y+19,W,H-19,C.cream);bricks(x+6,y+23,132,G-23);bricks(x+163,y+23,131,G-23);plaster(x+138,y+23,25,H-23);
  for(let f=0;f<3;f++){let fy=y+22+f*61;
    const off=f===1?4:0;
    plaster(x+9,fy+3,125,50);plaster(x+166,fy+3,125,50);
    bricks(x+9,fy+3,24,50);bricks(x+266,fy+3,25,50);
    window(x+18,fy+10,40,33,{style:'curtain',lit:f!==1});window(x+80,fy+10,37,33,{style:'curtain',lit:f!==0});
    window(x+177,fy+10,37,33,{style:'curtain',lit:f!==2});window(x+241,fy+10,39,33,{style:'curtain'});
    window(x+142,fy+6,17,32,{lit:false,split:1,frameColor:C.blue});rect(x+140,fy+40,21,3,C.concrete);
    balcony(x+12+off,fy+34,116-off,15);balcony(x+172,fy+34,116-off,15);
    hydro(x+61,fy+20,25,22);hydro(x+216,fy+20,24,22);
    beam(x+5,fy+56,290,5);
  }
  plaster(x+5,y+G,W-10,H-G);tileBand(x+5,y+G+46,W-10,30);
  plate(x+108,y+G+5,84,'RESIDENCIAL');wallLamp(x+126,y+G+31);wallLamp(x+174,y+G+31);
  rect(x+121,y+G+25,58,53,C.d);entry(x+136,y+H-50,28,50,true);
  window(x+21,y+G+23,80,39,{style:'curtain',split:3});balcony(x+18,y+G+45,87,12);
  window(x+199,y+G+23,80,39,{style:'curtain',split:3});balcony(x+196,y+G+45,87,12);
  culturedBase(x+22,y+H-25,69);culturedBase(x+209,y+H-25,69);
  column(x+1,y+22,8,H-22,C.concrete);column(x+291,y+22,8,H-22,C.concrete);
  pipe(x+7,y+24,H-25);pipe(x+286,y+24,H-25);
  beam(x+2,y+16,W-4,8);tank(x+29,y+1,53,16);grille(x+119,y+4,23,11);fanHousing(x+148,y+1,16);tank(x+221,y+1,43,16);chimney(x+270,y+9,7);
 }
 // ----- D02 · alto padrão: concreto polido, vidros quentes, bronze e eixo vertical -----
 function residencialElite(x,y){const W=290,H=344,G=268;
  body(x,y+20,W,H-20,C.pale);
  for(let i=7;i<W-7;i+=20){rect(x+i,y+23,1,H-23,P.plaster[1])}
  seamPanel(x+116,y+21,58,G-21,C.blue,C.blueHi);
  for(let f=0;f<4;f++){const fy=y+21+f*62;
   rect(x+11,fy+4,103,51,P.plaster[0]);rect(x+176,fy+4,103,51,P.plaster[0]);
   window(x+17,fy+8,91,36,{style:'curtain',lit:f!==2,frameColor:P.bronze[0],split:3});window(x+182,fy+8,91,36,{style:'curtain',lit:f!==1,frameColor:P.bronze[0],split:3});
   window(x+126,fy+8,38,42,{style:'plain',lit:false,frameColor:C.steel,split:2});
   if(f%2===0){balcony(x+12,fy+34,101,15,true);balcony(x+177,fy+34,101,15,true);hydro(x+34,fy+24,45,21);hydro(x+211,fy+24,45,21)}
   else{beam(x+14,fy+48,96,6,P.plaster[2]);beam(x+180,fy+48,96,6,P.plaster[2])}
   beam(x+4,fy+55,282,6,P.plaster[1]);rect(x+119,fy+52,52,2,P.bronze[0]);
  }
  // Slender uninterrupted pilasters with small bronze collars.
  for(let px of [3,110,175,280]){box(x+px,y+21,7,G-21,P.plaster[1],P.plaster[2]);for(let f=0;f<4;f++)rect(x+px,y+73+62*f,7,3,P.bronze[0])}
  plaster(x+3,y+G,W-6,H-G);rect(x+87,y+G+3,116,H-G-3,C.steelDark);plate(x+95,y+G+5,100,'RESIDENCIAL');
  window(x+13,y+G+14,63,42,{lit:true,style:'curtain',split:3,frameColor:P.bronze[0]});window(x+214,y+G+14,63,42,{lit:true,style:'curtain',split:3,frameColor:P.bronze[0]});
  entry(x+111,y+H-50,28,50,true);entry(x+152,y+H-50,28,50,true);wallLamp(x+96,y+G+33);wallLamp(x+195,y+G+33);
  culturedBase(x+17,y+H-24,54);culturedBase(x+219,y+H-24,54);
  beam(x+2,y+17,W-4,8,P.plaster[2]);tank(x+123,y+1,45,16);grille(x+50,y+4,41,12);fanHousing(x+199,y+1,16);grille(x+238,y+4,30,12);
 }
 // ----- D06 · duas alas remendadas, serviços compartilhados, varais e tubulação -----
 function conjuntoOperario(x,y){const W=256,H=344,G=267;
  body(x,y+18,W,H-18,C.cream);plaster(x+3,y+22,110,G-22);bricks(x+146,y+22,107,G-22);
  seamPanel(x+113,y+19,33,H-19,C.steelDark,C.steel);
  for(let f=0;f<4;f++){const fy=y+20+f*62;
   // patchwork with panels, housing niches and irregular windows
   if(f===1||f===3)seamPanel(x+6,fy+4,101,48,C.blue,C.blueHi);
   if(f===2)plaster(x+150,fy+1,96,52);
   window(x+12,fy+10,34,32,{style:'curtain',lit:f%3!==1});window(x+65,fy+13,31,28,{lit:f%2===0,style:'plain'});
   window(x+153,fy+9,37,34,{style:'curtain',lit:f%3===1});window(x+205,fy+9,35,34,{style:'curtain',lit:true});
   window(x+121,fy+9,17,31,{lit:false,split:1,frameColor:C.steel});
   if(f%2===0){balcony(x+7,fy+39,101,11);laundry(x+18,fy+30,52);ac(x+92,fy+37,14,11)}else{beam(x+7,fy+47,101,6);grille(x+50,fy+12,12,30)}
   if(f!==2){balcony(x+150,fy+39,98,11);laundry(x+181,fy+28,61)}else hydro(x+171,fy+29,46,23);
   duct(x+150,fy+4,97,4);beam(x+3,fy+55,250,5);
   rect(x+116,fy+49,25,2,C.steel);rect(x+132,fy+11,3,34,C.metal);
  }
  seamPanel(x+3,y+G,107,H-G,C.blue,C.blueHi);plaster(x+146,y+G,107,H-G);tileBand(x+146,y+H-12,107,11);
  plate(x+12,y+G+4,90,'CANTINA');awning(x+8,y+G+22,69,10);shopWindow(x+12,y+G+34,63,41);entry(x+81,y+H-50,25,50);
  numberPlate(x+123,y+G+7,'06');entry(x+116,y+H-50,28,50,true);
  plate(x+153,y+G+4,88,'MORADIAS');window(x+154,y+G+26,61,40,{style:'curtain',lit:true});entry(x+224,y+H-50,25,50,true);
  pipe(x+4,y+23,H-24);pipe(x+249,y+23,H-24);duct(x+8,y+G-5,240,5);
  beam(x+2,y+15,W-4,8);tank(x+12,y+1,49,14);tank(x+180,y+1,47,14);fanHousing(x+121,y+1,15);chimney(x+86,y+9,7);
  wallLamp(x+110,y+G+31);wallLamp(x+145,y+G+31);
 }
 // ----- D06 · torre compacta de seis pavimentos, escada técnica frontal -----
 function torreCompacta(x,y){const W=128,H=388,G=310;
  body(x,y+20,W,H-20,C.slate);bricks(x+4,y+23,77,G-23);seamPanel(x+82,y+22,42,G-22,C.blue,C.blueHi);
  for(let f=0;f<5;f++){let fy=y+20+58*f;
   if(f===2||f===4)plaster(x+7,fy+2,73,51);
   window(x+10,fy+10,29,33,{style:'curtain',lit:f!==3});window(x+47,fy+10,27,33,{lit:f%2===0,style:'curtain'});
   balcony(x+6,fy+39,73,10);if(f===1||f===3)laundry(x+15,fy+31,56);
   // ladder is in the recessed technical shaft, straight frontal view.
   rect(x+87,fy+4,32,50,C.d);rect(x+91,fy+4,2,51,C.steel);rect(x+112,fy+4,2,51,C.steel);
   for(let j=6;j<51;j+=7)rect(x+92,fy+j,21,2,C.metal);
   beam(x+5,fy+52,118,6,C.blue);
   if(f%2===0)ac(x+72,fy+13,15,12);
  }
  seamPanel(x+3,y+G,121,H-G,C.blue,C.blueHi);
  plate(x+18,y+G+4,92,'MORADIAS');
  window(x+9,y+G+28,48,42,{lit:true,style:'curtain'});entry(x+70,y+H-50,28,50,true);wallLamp(x+105,y+G+31);
  column(x+1,y+22,5,H-22,C.steelDark);column(x+123,y+22,5,H-22,C.steelDark);
  pipe(x+78,y+22,G-29);duct(x+6,y+G-5,116,5);
  beam(x+2,y+17,W-4,8);tank(x+10,y+1,43,16);fanHousing(x+81,y+1,16);chimney(x+106,y+9,8);
 }
 return {galeriaComercial,edificioMisto,condominio,residencialElite,conjuntoOperario,torreCompacta};
}
