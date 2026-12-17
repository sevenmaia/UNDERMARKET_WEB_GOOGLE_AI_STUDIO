import {PALETTE} from './palette.js';

/** Dimensões NOMINAIS do bitmap 1×, incluindo platibanda e equipamentos. */
export const LOT3_DEFS=Object.freeze([
 {id:'reparos_carvalhos_box07',name:'Reparos e Consertos dos Carvalhos · Box 07',district:'D03',floors:1,w:192,h:116,fn:'boxCarvalhos',description:'Ponto comercial compacto da família Carvalho. A vitrine do jogador permanece vazia, conforme o estado inicial do jogo.'},
 {id:'ferro_velho',name:'Ferro-velho',district:'D03',floors:1,w:264,h:118,fn:'ferroVelho',description:'Comércio de sucata com materiais recuperados, grade, portão de carga e entrada frontal; sem corredor lateral.'},
 {id:'mercado_abobada',name:'Mercado da Abóbada',district:'D03',floors:2,w:300,h:148,fn:'mercadoAbobada',description:'Mercado amplo de abastecimento com arcadas, mezanino técnico, bancas de mantimentos e verduras cultivadas.'},
 {id:'barracas_comida',name:'Barracas de comida subterrâneas',district:'D03',floors:1,w:228,h:90,fn:'barracasComida',description:'Três lanchonetes de calçada com balcões de atendimento, toldos diferentes e pequena entrada de serviço.'},
 {id:'filtros_trajes',name:'Filtros e trajes de proteção',district:'D03',floors:1,w:176,h:100,fn:'filtrosTrajes',description:'Estabelecimento especializado em filtros, equipamentos de superfície, capacetes e peças de proteção.'},
 {id:'sebo',name:'Sebo subterrâneo',district:'D03',floors:1,w:140,h:96,fn:'sebo',description:'Livros e revistas recuperados, organizados em prateleiras de madeira; pequeno comércio cultural.'},
 {id:'farmacia',name:'Farmácia',district:'D03',floors:1,w:156,h:96,fn:'farmacia',description:'Comércio organizado de remédios e filtros de saúde, com vidros claros, armários e controle técnico.'}
]);

export function createLot3Architecture(core){
 const P=PALETTE;
 const {ctx,state,rect,box,bricks,plaster,flecks,concrete,pipe,rails,ac,glow,lamp,wallLamp,signSlot,awning,tileBand,planter,leaf,shelf,R,pick}=core;
 const C={o:P.outline,d:P.cavern,metal:P.steel[0],steel:P.steel[1],slate:P.industrial[2],steelDark:P.steel[2],concrete:P.concrete[0],cream:P.plaster[0],pale:P.plaster[2],brick:P.brick[1],amber:P.amber[0],amberWarm:P.amber[3],filament:P.amber[2],cyan:P.cyan[0],green:P.hydro[1],leaf:P.hydro[2],blue:P.bluePanel[0],blueHi:P.bluePanel[1],bronze:P.bronze[1]};
 function motion(kind,x,y,w,h,extra={}){state.motionSlots?.push({kind,x,y,w,h,...extra})}
 function within(x,y,w,h,fn){ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();fn();ctx.restore()}
 function body(x,y,w,h,color){rect(x,y,w,h,C.o);rect(x+2,y+2,w-4,h-4,color)}
 function seamPanel(x,y,w,h,base=C.blue,hi=C.blueHi){within(x,y,w,h,()=>{
  box(x,y,w,h,base,hi);
  for(let j=12;j<h-3;j+=14){
   rect(x+2,y+j,w-4,1,C.steelDark);rect(x+2,y+j+1,w-4,1,hi);
   for(let k=5;k<w-4;k+=28){rect(x+k,y+j-3,2,2,C.steelDark);rect(x+k,y+j-3,1,1,hi)}
   for(let k=16+(j%3)*5;k<w-5;k+=41){
     rect(x+k,y+j-8,4,1,hi);rect(x+k+1,y+j-7,2,1,C.steelDark);
     rect(x+k+13,y+j-2,3,1,C.metal);
   }
  }
 })}
 function beam(x,y,w,h=6,color=C.concrete){
 within(x,y,w,h,()=>{box(x,y,w,h,color,color===C.blue?C.steel:C.pale);
  if(h>=5&&w>=6){rect(x+2,y+h-2,w-4,1,C.o);if(w>16){
   for(let k=30;k<w-3;k+=38){rect(x+k,y+2,1,h-4,P.concrete[2]);rect(x+k+1,y+2,1,2,color===C.blue?C.blueHi:P.concrete[1])}
   for(let k=13;k<w-4;k+=53)rect(x+k,y+h-3,3,1,color===C.blue?C.steelDark:P.concrete[2])
  }}
 })
 }
 function column(x,y,w,h,color=C.blue){within(x,y,w,h,()=>{
  box(x,y,w,h,color,C.steel);
  if(w>=5)rect(x+2,y+3,1,h-6,C.steel);
  for(let j=14;j<h-5;j+=26){rect(x+1,y+j,w-2,2,C.steelDark);rect(x+1,y+j+3,Math.min(2,w-2),1,C.steel)}
  if(w>=6){rect(x+1,y+h-5,w-2,3,C.steelDark);rect(x+2,y+h-5,w-4,1,C.steel)}
 })}
 function grille(x,y,w,h){box(x,y,w,h,C.steelDark,C.steel);for(let j=4;j<h-4;j+=4){rect(x+3,y+j,w-6,1,C.steel);rect(x+3,y+j+1,w-6,1,C.o)}}
 function duct(x,y,w,h=6){box(x,y,w,h,C.metal,C.steel);for(let j=12;j<w-4;j+=34){rect(x+j,y-1,3,h+2,C.steelDark);rect(x+j+1,y-1,1,h+2,C.steel)}}
 function tank(x,y,w=40,h=16){
 box(x+2,y+1,w-4,h-1,P.tank[0],P.tank[2]);
 rect(x,y+1,w,3,P.tank[3]);rect(x+3,y+1,w-6,1,P.tank[2]);rect(x+4,y+4,w-8,1,P.tank[1]);
 rect(x+5,y+4,2,h-7,P.tank[2]);rect(x+w-8,y+4,4,h-7,P.tank[1]);rect(x+3,y+h-3,w-6,1,P.tank[3]);
 rect(x+2,y+h-2,4,2,C.steelDark);rect(x+w-6,y+h-2,4,2,C.steelDark);
 rect(x+w-2,y+h-6,6,4,C.metal);rect(x+w-1,y+h-6,5,1,C.steel);rect(x+w+2,y+h-3,2,3,C.steelDark)
 }
 function fanHousing(x,y,s=26){box(x,y,s,s,C.steelDark,C.steel);
  const dim=s-6,c=(dim-1)/2,r=dim/2;
  for(let j=0;j<dim;j++)for(let k=0;k<dim;k++){let d=Math.hypot(k-c,j-c);if(d<r)rect(x+3+k,y+3+j,1,1,d>r-1.15?C.metal:C.d)}
  for(const [i,j] of [[2,2],[s-3,2],[2,s-3],[s-3,s-3]])rect(x+i,y+j,1,1,C.steel);
  motion('fan',x+3,y+3,s-6,s-6,{speed:.8});}
 function chimney(x,y,h=14){box(x,y,9,h,C.metal,C.steel);rect(x-2,y,13,3,C.steelDark);rect(x+2,y+4,2,h-5,C.steel);motion('vapor',x-9,Math.max(0,y-12),27,Math.min(12,y),{speed:.45})}
 function plate(x,y,w,label,h=15){ // usable signRects exactly w × h. No text rasterization.
  box(x-2,y-2,w+4,h+4,C.steelDark,C.steel);rect(x,y,w,h,C.d);
  for(const a of [-1,w])for(const b of [-1,h])rect(x+a,y+b,1,1,P.bronze[1]);
  rect(x+4,y-1,Math.min(8,w-8),1,state.lights?P.bronze[2]:C.steelDark);rect(x+w-12,y-1,8,1,state.lights?P.bronze[2]:C.steelDark);
  signSlot(x,y,w,h,label,P.amber[2]);}
 function numberPlate(x,y,label){box(x,y,15,11,C.steelDark,C.steel);rect(x+1,y+1,13,9,C.d);signSlot(x+1,y+1,13,9,label,P.tile[0])}
 function entry(x,y,w=28,h=50,metal=false){ // nominal passage, never shorter than 48 px.
  state.doorRects?.push({id:'door_'+(state.doorRects.length+1),x,y,w,h,kind:'door'});
  box(x,y,w,h,metal?C.blue:P.wood[2],metal?C.steel:P.wood[7]);
  rect(x+3,y+4,w-6,h-16,C.d);
  rect(x+4,y+5,w-8,h-18,state.lights?P.amber[5]:C.slate);
  rect(x+5,y+6,w-10,2,state.lights?C.filament:C.steelDark);
  rect(x+5,y+8,w-10,3,state.lights?P.amber[4]:C.steelDark);
  rect(x+5,y+11,1,h-23,state.lights?P.amber[3]:C.steel);
  rect(x+w-6,y+10,1,10,state.lights?P.plaster[2]:C.metal);
  rect(x+w-8,y+20,2,1,state.lights?P.plaster[2]:C.metal);
  rect(x+Math.floor(w/2)-1,y+5,2,h-17,C.steelDark);
  rect(x+4,y+h-11,w-8,1,metal?C.steel:P.wood[7]);
  rect(x+4,y+h-10,w-8,7,metal?C.blue:P.wood[1]);rect(x+5,y+h-8,w-10,1,metal?C.blueHi:P.wood[4]);
  rect(x+w-7,y+h-21,3,1,P.bronze[0]);rect(x+w-6,y+h-20,2,3,P.bronze[2]);
  for(let j of [10,h-14])rect(x+1,y+j,2,4,metal?C.steel:P.bronze[0]);
  rect(x+1,y+h-2,w-2,1,metal?C.metal:P.wood[0]);
  if(state.lights)glow(x+Math.floor(w/2),y+8,Math.floor(w/2),.12);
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
 // ----- Componentes de comércio, em projeção lateral/frontal e mesma grade 1× -----
 function displayEmpty(x,y,w,h){
  rect(x-2,y-2,w+4,h+4,C.o);box(x,y,w,h,P.wood[1],C.steel);
  rect(x+3,y+3,w-6,h-6,state.lights?P.amber[5]:C.steelDark);
  rect(x+4,y+3,w-8,2,state.lights?C.filament:C.steel);
  // Vitrine inicial não exibe itens falsos: somente divisões e superfícies vazias.
  rect(x+4,y+5,w-8,4,state.lights?P.amber[4]:C.slate);
  rect(x+4,y+h-13,w-8,2,state.lights?P.wood[7]:C.steelDark);
  rect(x+4,y+h-11,w-8,2,state.lights?P.wood[4]:C.metal);
  rect(x+4,y+h-9,w-8,5,P.wood[0]);rect(x+Math.floor(w/2),y+3,2,h-6,C.o);
  for(const px of [x+6,x+Math.floor(w/2)+4]){
   rect(px,y+6,1,9,state.lights?P.tile[0]:C.blue);
   rect(px,y+16,1,3,state.lights?P.tile[1]:C.blue);
   rect(px+1,y+6,4,1,state.lights?P.amber[3]:C.metal);
  }
  if(state.lights)glow(x+Math.floor(w/2),y+5,24,.12);
 }
 function screenCRT(x,y,w=17,h=13){box(x,y,w,h,C.steelDark,C.steel);rect(x+3,y+3,w-6,h-6,state.lights?P.cyan[1]:C.d);rect(x+4,y+4,w-8,1,state.lights?P.cyan[2]:C.steelDark);rect(x+Math.floor(w/2)-2,y+h,5,2,C.steelDark);motion('terminalBlink',x+4,y+4,w-8,h-7,{speed:1.4})}
 function crate(x,y,w=19,h=14){box(x,y,w,h,P.wood[4],P.wood[7]);for(let j=4;j<h-3;j+=4)rect(x+2,y+j,w-4,1,P.wood[1]);rect(x+3,y+2,2,h-4,P.wood[7]);rect(x+w-5,y+2,2,h-4,P.wood[7]);for(let j=1;j<w-6;j++)rect(x+3+j,y+h-3-Math.floor(j*(h-7)/(w-6)),2,1,P.wood[2])}
 function metalCrate(x,y,w,h){box(x,y,w,h,C.steelDark,C.steel);rect(x+3,y+3,w-6,h-6,C.blue);rect(x+4,y+5,w-8,1,C.steel);rect(x+w/2-4,y+2,8,2,P.bronze[1]);rect(x+4,y+h-4,w-8,1,C.steel)}
 function wheel(x,y,s){let r=s/2;for(let j=0;j<s;j++)for(let k=0;k<s;k++){let dist=Math.hypot(k-r+.5,j-r+.5);if(dist<r)rect(x+k,y+j,1,1,dist>r-3?C.o:dist>r/2?C.steelDark:C.metal)}rect(x+s/2-1,y+s/2-1,2,2,C.steel)}
 function scrap(x,y,w,h){within(x,y,w,h,()=>{
  rect(x,y,w,h,C.d);rect(x+2,y+h-5,w-4,5,C.slate);
  for(let i=0;i<4;i++){let px=x+4+i*Math.floor((w-9)/4),ww=13+Math.floor(R()*7);metalCrate(px,y+h-19,ww,15);if(i%2===0)crate(px+1,y+h-29,ww-2,10)}
  wheel(x+6,y+h-29,17);wheel(x+w-24,y+h-23,18);
  box(x+27,y+10,22,17,C.blue,C.steel);grille(x+31,y+14,14,8);
  rect(x+w-21,y+7,4,25,P.copper[2]);rect(x+w-33,y+7,16,4,P.copper[2]);
  for(let i=0;i<5;i++)rect(x+5+i*4,y+7+i,2,12,C.steel);
 })}
 function mesh(x,y,w,h){within(x,y,w,h,()=>{
  for(let k=4;k<w-2;k+=9)rect(x+k,y,1,h,P.steel[3]);
  for(let j=5;j<h-2;j+=9)rect(x,y+j,w,1,P.steel[3]);
  for(let k=4;k<w-2;k+=18)for(let j=5;j<h-2;j+=18)rect(x+k,y+j,1,1,C.metal);
  box(x,y,4,h,C.metal,C.steel);box(x+w-4,y,4,h,C.metal,C.steel);
  rect(x,y,w,2,C.steelDark);rect(x+2,y,w-4,1,C.steel);rect(x,y+h-2,w,2,C.steelDark)
 })}
 function arch(x,y,w,h,material=C.concrete){ // stepped structural span in frontal view
  for(let i=0;i< Math.floor(w/2);i++){const t=i/(w/2),rise=Math.round((Math.sqrt(1-(1-t)**2))*14),yy=y+14-rise;rect(x+i,yy,2,5,material);rect(x+w-i-2,yy,2,5,material);rect(x+i,yy,2,1,P.plaster[2]);rect(x+w-i-2,yy,2,1,P.plaster[2])}
  beam(x-1,y+14,4,h-14,material);beam(x+w-3,y+14,4,h-14,material);
 }
 function foodBay(x,y,w,h,kind){
  const cY=y+h-13,lit=state.lights;
  within(x,y,w,h,()=>{
   rect(x,y,w,h,C.o);rect(x+2,y+2,w-4,h-4,lit?P.amber[5]:C.steelDark);
   rect(x+3,y+3,w-6,2,lit?C.filament:C.steelDark);
   rect(x+3,y+5,w-6,3,lit?P.amber[4]:C.slate);
   rect(x+3,cY-3,w-6,3,lit?P.wood[2]:C.steelDark);
   if(kind==='sopa'){
    // Lidded stock pot with handles, rim and base clearly above the counter.
    box(x+8,cY-16,25,14,C.metal,C.steel);rect(x+10,cY-13,3,10,C.steel);
    rect(x+5,cY-15,4,3,C.metal);rect(x+33,cY-15,4,3,C.metal);
    rect(x+7,cY-17,27,2,C.steel);rect(x+12,cY-19,17,2,C.metal);rect(x+18,cY-21,5,2,C.steelDark);
    rect(x+9,cY-3,24,2,C.steelDark);
    for(let i=0;i<3;i++){rect(x+42+i,cY-3-i*2,13-i*2,2,lit?P.tile[0]:C.metal)}
    motion('vapor',x+11,cY-25,18,8,{speed:.6,powered:true})
   }
   if(kind==='espeto'){
    box(x+6,cY-12,37,10,C.steelDark,C.steel);rect(x+9,cY-10,31,6,lit?P.copper[1]:C.d);
    for(let n=0;n<6;n++){let px=x+10+n*5;rect(px,cY-18,1,13,C.steel);rect(px-1,cY-16,3,3,lit?P.brick[4]:P.wood[2]);rect(px-1,cY-12,3,3,lit?P.wood[5]:P.wood[2]);}
    rect(x+9,cY-3,31,2,lit?P.amber[0]:C.metal);box(x+46,cY-11,8,9,P.wood[2],P.wood[7]);
    motion('vapor',x+13,cY-25,24,9,{speed:.55,powered:true})
   }
   if(kind==='lanche'){
    box(x+6,cY-19,w-12,17,C.steelDark,C.steel);
    rect(x+9,cY-17,w-18,13,lit?P.amber[5]:C.slate);
    rect(x+9,cY-11,w-18,1,P.wood[4]);
    for(let i=0;i<5;i++){let px=x+11+i*8;rect(px,cY-15,5,3,lit?P.plaster[2]:P.wood[4]);rect(px,cY-9,6,4,lit?P.wood[6]:P.wood[2]);rect(px+1,cY-8,4,1,lit?P.brick[4]:P.wood[0])}
    rect(x+9,cY-17,1,13,lit?P.amber[3]:C.steel);
    rect(x+Math.floor(w/2),cY-17,1,13,C.steelDark)
   }
   box(x+1,cY,w-2,13,P.wood[1],P.wood[7]);rect(x,cY,w,3,P.wood[7]);
   rect(x+1,cY+3,w-2,1,P.wood[0]);
   for(let p=5;p<w-4;p+=12){box(x+p,cY+5,9,6,P.wood[4],P.wood[6]);rect(x+p+2,cY+6,5,1,P.wood[7])}
   if(lit)glow(x+Math.floor(w/2),y+3,23,.13)
  })
 }
 function awningColors(x,y,w,h,base,alt,shade){within(x,y,w,h+2,()=>{
 for(let k=0;k<w;k+=9){let ww=Math.min(9,w-k),odd=(k/9)%2;
  rect(x+k,y,ww,h,odd?alt:base);rect(x+k,y+h-3,ww,3,odd?P.awning[3]:shade);
  rect(x+k,y,ww,1,odd?P.plaster[2]:base===P.awning[4]?P.bluePanel[1]:base===P.awning[2]?P.plaster[2]:P.brick[4]);
  rect(x+k,y+h-4,1,4,odd?P.awning[3]:shade);
  if(ww>2)rect(x+k+1,y+h-1,ww-2,1,odd?P.awning[3]:shade)
 }
 rect(x,y+h,w,2,C.o)
 })}
 function produce(x,y,w,h){
  box(x,y,w,h,P.wood[4],P.wood[7]);rect(x+2,y+2,w-4,h-5,P.wood[0]);
  for(let i=3;i<w-3;i+=5){for(let j=3;j<h-4;j+=4){let col=pick([P.hydro[1],P.hydro[2],P.hydro[3],P.brick[1],P.plaster[2]]);rect(x+i,y+j,4,3,col);rect(x+i,y+j,2,1,col===P.hydro[3]?P.hydro[2]:P.plaster[2])}}
  rect(x+1,y+h-3,w-2,2,P.wood[7]);
 }
 function books(x,y,w,h){within(x,y,w,h,()=>{
  box(x,y,w,h,P.wood[0],P.wood[7]);
  for(let row=0;row<3;row++){
   const yy=y+Math.floor((row+1)*h/3)-3;
   rect(x+2,yy,w-4,2,P.wood[7]);rect(x+2,yy+2,w-4,1,P.wood[1]);
   let px=x+4;
   while(px<x+w-5){let ww=Math.min(2+Math.floor(R()*4),x+w-3-px),bh=5+Math.floor(R()*5),col=pick([P.brick[0],P.bluePanel[1],P.plaster[1],P.hydro[1],P.wood[6],P.tank[0]]);
    rect(px,yy-bh,ww,bh,col);rect(px,yy-bh,ww,1,P.plaster[2]);
    if(ww>=3){rect(px+1,yy-bh+2,1,1,P.tile[0]);rect(px,yy-2,ww,1,P.wood[0])}
    px+=ww+1
   }
  }
 })}
 function protectiveDisplay(x,y,w,h){box(x,y,w,h,C.steelDark,C.steel);rect(x+3,y+3,w-6,h-6,state.lights?P.amber[5]:C.slate);rect(x+5,y+5,w-10,2,state.lights?C.filament:C.steel);
  // Helmets and filter canisters are inanimate items, not mannequins or NPCs.
  for(let i=0;i<3;i++){let px=x+7+i*18;rect(px+3,y+9,8,1,C.o);rect(px+1,y+10,12,2,C.steelDark);rect(px,y+12,14,7,C.o);rect(px+2,y+11,10,2,C.steel);rect(px+2,y+13,10,3,P.tank[1]);rect(px+3,y+13,7,1,P.tank[2]);rect(px+2,y+17,3,3,C.metal);rect(px+9,y+17,3,3,C.metal);rect(px+5,y+16,4,4,C.steelDark);rect(px+6,y+17,2,1,C.steel)}
  rect(x+4,y+23,w-8,2,C.o);
  for(let j=0;j<4;j++){let px=x+6+j*13;box(px,y+27,9,11,C.metal,C.steel);for(let z=3;z<9;z+=2)rect(px+2,y+27+z,5,1,C.steelDark)}
  rect(x+4,y+h-4,w-8,2,C.steel);
  rect(x+4,y+5,1,8,state.lights?P.amber[3]:C.steel);if(state.lights)glow(x+Math.floor(w/2),y+6,23,.10);
 }
 function medicine(x,y,w,h){within(x,y,w,h,()=>{
  box(x,y,w,h,P.plaster[1],P.plaster[2]);rect(x+3,y+3,w-6,h-6,state.lights?C.blue:C.steelDark);
  rect(x+4,y+4,w-8,2,state.lights?P.tile[0]:C.metal);
  for(let row=0;row<3;row++){
   let yy=y+15+row*12;
   rect(x+3,yy,w-6,2,P.tile[1]);rect(x+3,yy+2,w-6,1,C.steelDark);
   for(let k=5;k<w-6;k+=6){
    let hh=5+Math.floor(R()*6),color=pick([P.plaster[2],P.tile[1],P.bluePanel[1],P.hydro[1],P.tank[2]]);
    if((k+row)%3===0){rect(x+k+1,yy-hh,3,2,C.steel);rect(x+k,yy-hh+2,4,hh-2,color)}
    else{rect(x+k,yy-hh,4,hh,color);rect(x+k,yy-hh,4,1,P.tile[0])}
    rect(x+k+1,yy-3,2,1,P.tile[0]);
   }
  }
  rect(x+Math.floor(w/2)-1,y+3,2,h-6,C.steelDark);
  for(let xx of [x+5,x+Math.floor(w/2)+3]){rect(xx,y+5,1,6,state.lights?P.tile[0]:C.metal);rect(xx,y+12,1,2,state.lights?P.tile[1]:C.metal)}
  rect(x+4,y+h-5,w-8,2,P.tile[1]);
  if(state.lights)state.lightSlots.push({x:x+Math.floor(w/2),y:y+5,r:28,alpha:.12,color:P.cyan[3]})
 })}
 // ----- 01 Box 07: pequena oficina comercial da família Carvalho -----
 function boxCarvalhos(x,y){const W=192,H=116;
  body(x,y+16,W,H-16,C.slate);
  bricks(x+5,y+22,W-10,H-22);
  seamPanel(x+5,y+24,W-10,35,C.blue,C.blueHi);
  // Wider 192×116 silhouette with grounded storefront and rooftop equipment.
  beam(x+2,y+14,W-4,9);
  tank(x+12,y+1,42,13);grille(x+71,y+3,39,11);fanHousing(x+127,y+1,15);chimney(x+168,y+7,7);
  // One unified signboard with two individually editable text fields.
  // Keep the legacy sign_1 (main), sign_2 (box number), sign_3 (family name).
  box(x+53,y+26,128,34,C.steelDark,C.steel);
  rect(x+55,y+28,124,15,C.d);rect(x+55,y+44,124,14,C.d);
  rect(x+55,y+43,124,1,C.steelDark);
  for(const [px,py] of [[54,27],[179,27],[54,58],[179,58]])rect(x+px,y+py,1,1,P.bronze[2]);
  rect(x+56,y+27,122,1,P.bronze[0]);
  signSlot(x+55,y+28,124,15,'REPAROS E CONSERTOS',P.amber[2]);
  box(x+14,y+30,28,19,C.steelDark,C.steel);
  rect(x+16,y+32,24,15,C.d);signSlot(x+16,y+32,24,15,'07',P.tile[0]);
  signSlot(x+55,y+44,124,14,'DOS CARVALHOS',P.amber[2]);
  // A single door leaf with a visibly clear 32 px wide inner span. Logical
  // entrance 38×62 (76×124 at render 2×), left as in the canonical shop.
  const dx=x+9,dy=y+H-62,dw=38,dh=62;
  state.doorRects.push({id:'door_'+(state.doorRects.length+1),x:dx,y:dy,w:dw,h:dh,kind:'door'});
  box(dx,dy,dw,dh,C.blue,C.steel);
  rect(dx+2,dy+2,dw-4,dh-4,C.steelDark);
  rect(dx+3,dy+3,dw-6,dh-6,P.bluePanel[0]); // actual leaf, 32 logical px
  rect(dx+5,dy+6,dw-10,dh-18,state.lights?P.amber[5]:C.slate);
  rect(dx+5,dy+6,dw-10,2,state.lights?C.filament:C.steel);
  rect(dx+5,dy+8,dw-10,4,state.lights?P.amber[4]:C.metal);
  rect(dx+7,dy+11,2,16,state.lights?P.amber[3]:C.metal);
  rect(dx+7,dy+28,2,5,state.lights?P.plaster[1]:C.metal);
  rect(dx+8,dy+dh-15,dw-16,1,state.lights?P.wood[7]:C.steelDark);
  rect(dx+5,dy+dh-11,dw-10,7,C.blue);
  rect(dx+5,dy+dh-11,dw-10,1,C.steel);
  // One handle and hinges, no central divider that visually halves the passage.
  rect(dx+dw-8,dy+34,3,7,C.steelDark);rect(dx+dw-7,dy+35,4,2,P.bronze[2]);
  for(const j of [11,dh-13])rect(dx+1,dy+j,2,4,C.steel);
  rect(dx+2,dy+dh-2,dw-4,1,C.steel);
  if(state.lights)glow(dx+Math.floor(dw/2),dy+8,19,.14);
  // Larger empty merchandise window: only glass, divisions and display surface.
  displayEmpty(x+55,y+65,85,48);
  rect(x+53,y+113,89,3,C.concrete);rect(x+56,y+113,83,1,P.concrete[1]);
  // A distinct technical counter with CRT, cable routing and a closed cabinet.
  box(x+147,y+65,35,48,P.wood[0],C.steel);
  screenCRT(x+153,y+73,23,18);
  rect(x+149,y+99,31,2,P.wood[7]);
  rect(x+151,y+101,27,10,P.wood[2]);rect(x+152,y+102,25,1,P.wood[5]);
  rect(x+161,y+105,5,1,P.bronze[2]);rect(x+164,y+93,2,5,C.steelDark);
  rect(x+151,y+67,26,1,P.wood[7]);
  // Narrow pillar and lamp between the left door and the glass; neither intrudes.
  column(x+48,y+60,5,H-60,C.concrete);
  box(x+48,y+73,5,15,C.steelDark,C.steel);rect(x+49,y+76,3,9,state.lights?P.amber[3]:C.metal);rect(x+50,y+77,1,7,state.lights?C.filament:C.steel);if(state.lights)glow(x+50,y+80,23,.18);pipe(x+184,y+24,H-25);
  rect(x+142,y+H-4,40,4,C.concrete);
 }
 // ----- 02 Ferro-velho: acesso frontal único, pátio visual e doca -----
 function ferroVelho(x,y){const W=264,H=118;
  body(x,y+20,W,H-20,C.slate);seamPanel(x+4,y+24,W-8,H-24,C.blue,C.blueHi);
  column(x+2,y+23,11,H-23);column(x+250,y+23,11,H-23);
  beam(x+2,y+17,W-4,11,C.blue);grille(x+15,y+4,47,13);tank(x+77,y+1,42,16);fanHousing(x+145,y+1,17);chimney(x+211,y+10,7);grille(x+228,y+4,23,13);
  plate(x+65,y+32,130,'FERRO-VELHO');duct(x+12,y+53,W-24,5);
  box(x+27,y+32,19,15,C.steelDark,C.steel);rect(x+30,y+35,12,5,C.metal);rect(x+32,y+36,8,2,state.lights?P.cyan[1]:C.steelDark);rect(x+31,y+43,3,1,state.lights?P.amber[0]:C.metal);rect(x+38,y+43,3,1,C.steel);
  rect(x+46,y+38,11,2,P.copper[2]);rect(x+55,y+38,2,15,P.copper[2]);
  for(let k=0;k<4;k++){rect(x+214+k*5,y+42,3,1,P.copper[2]);rect(x+215+k*5,y+43,2,1,P.steel[3])}
  scrap(x+15,y+63,87,54);mesh(x+15,y+63,87,54);
  state.doorRects.push({id:'door_'+(state.doorRects.length+1),x:x+107,y:y+H-50,w:66,h:50,kind:'serviceBay'});
  box(x+107,y+H-50,66,50,C.steelDark,C.steel);rect(x+110,y+H-47,60,45,C.d);rect(x+112,y+H-45,56,2,C.steel);rect(x+112,y+H-43,5,40,C.slate);rect(x+163,y+H-43,5,40,C.slate);grille(x+115,y+H-42,19,16);metalCrate(x+115,y+H-18,15,14);wheel(x+153,y+H-22,14);rect(x+131,y+H-4,24,2,C.steelDark);
  // Side of building is solid and the visible bays are on the same frontal plane.
  shutter(x+181,y+H-50,41,50);entry(x+228,y+H-50,26,50,true);
  wallLamp(x+104,y+62);wallLamp(x+177,y+62);pipe(x+9,y+26,H-26);
  rect(x+108,y+H-3,112,2,P.bronze[0]);for(let n=0;n<110;n+=12){rect(x+108+n,y+H-3,5,1,C.o);rect(x+109+n,y+H-2,5,1,C.o)}
  if(state.lights)glow(x+140,y+H-44,32,.14);
 }
 // ----- 03 Mercado da Abóbada: pavilhão largo, nível de serviços e arcadas -----
 // Abertura real em arco abatido: o fundo escuro segue a curva interna, não um
 // retângulo que invade o tijolo. A moldura e as juntas são limitadas ao vão.
 function marketArch(x,y,w,h){
  within(x,y,w,h,()=>{
   const spring=14,c=(w-1)/2,thick=4;
   for(let i=0;i<w;i++){
    const t=(i-c)/c,top=Math.round(spring*(1-Math.sqrt(Math.max(0,1-t*t))));
    const jamb=i<thick||i>=w-thick,shade=Math.abs(i-c)<3?P.plaster[1]:C.concrete;
    rect(x+i,y+top,1,h-top,shade);
    rect(x+i,y+top,1,1,P.plaster[2]);
    if(!jamb){
     rect(x+i,y+top+thick,1,h-top-thick,C.d);
     rect(x+i,y+top+thick-1,1,1,P.concrete[2]);
     if((i-3)%9===0)rect(x+i,y+top+1,1,thick-2,P.concrete[2]);
    }else if(i===1||i===w-2){rect(x+i,y+spring,1,h-spring-2,P.concrete[1])}
   }
   rect(x,y+h-3,w,3,P.concrete[2]);rect(x+4,y+h-3,w-8,1,P.concrete[1]);
  })
 }
 function marketStall(x,y,w,h,side){ // independent display bay, never a passage
  within(x,y,w,h,()=>{
   box(x,y,w,h,P.wood[1],P.wood[7]);
   rect(x+3,y+3,w-6,h-6,C.d);
   rect(x+4,y+5,w-8,1,state.lights?C.filament:C.metal);
   // Recessed shelves, with crates supported by continuous wooden slats.
   rect(x+5,y+8,w-10,26,state.lights?P.wood[0]:C.steelDark);
   for(let row=0;row<2;row++){
    const yy=y+18+row*12;
    rect(x+5,yy,w-10,2,P.wood[7]);rect(x+5,yy+2,w-10,1,P.wood[1]);
    for(let k=0;k<3;k++){
     const px=x+7+k*11,colors=side===0?[P.hydro[1],P.hydro[2],P.brick[1]]:[P.brick[4],P.wood[6],P.hydro[2]];
     rect(px,yy-8,10,8,P.wood[4]);rect(px+1,yy-8,8,6,P.wood[0]);
     for(let i=0;i<3;i++)for(let j=0;j<2;j++){
      const cx=px+1+i*3,cy=yy-7+j*3,col=colors[(k+row)%colors.length];
      rect(cx,cy,2,2,col);
      if((i+j)%2===0)rect(cx,cy,1,1,side===0?P.hydro[2]:P.plaster[2])
     }
     rect(px,yy-2,10,2,P.wood[4]);rect(px+1,yy-2,8,1,P.wood[7]);
    }
   }
   // Solid counter at ground level, flush to the facade (no floating boxes).
   rect(x+2,y+h-11,w-4,10,P.wood[1]);rect(x+2,y+h-11,w-4,2,P.wood[7]);
   for(const px of [x+5,x+Math.floor(w/2)+1])box(px,y+h-8,Math.floor(w/2)-7,5,P.wood[4],P.wood[6]);
   rect(x+1,y+h-2,w-2,1,P.wood[0]);
   if(state.lights)glow(x+Math.floor(w/2),y+6,22,.15);
  })
 }
 function mercadoAbobada(x,y){const W=300,H=148,G=68;
  body(x,y+18,W,H-18,C.cream);bricks(x+6,y+23,W-12,G-23);plaster(x+6,y+G,W-12,H-G);
  beam(x+2,y+14,W-4,10);tank(x+15,y+1,42,13);grille(x+79,y+3,45,12);fanHousing(x+145,y+1,16);tank(x+210,y+1,41,14);grille(x+258,y+3,30,12);
  // Four intact masonry arches and recessed windows, with the spandrels in brick.
  for(let i=0;i<4;i++){
   const sx=x+12+i*72;
   marketArch(sx,y+24,63,39);
   window(sx+13,y+35,37,21,{style:i===1?'curtain':'office',lit:i!==2});
  }
  beam(x+3,y+G-6,W-6,7);plate(x+85,y+G+3,130,'MERCADO DA ABÓBADA');
  // Solid piers separate the three spans; the side awnings shelter only the displays.
  tileBand(x+8,y+H-13,W-16,12);
  column(x+2,y+24,7,H-24,C.concrete);column(x+291,y+24,7,H-24,C.concrete);
  for(const px of [98,192]){
   column(x+px,y+91,9,H-91,C.concrete);
   rect(x+px-1,y+91,11,3,P.concrete[1]);rect(x+px-1,y+H-5,11,5,P.concrete[2]);
  }
  // Left display and entrance retain door_1 at (67,98,26,50).
  marketStall(x+13,y+99,49,49,0);
  awningColors(x+11,y+87,53,10,P.awning[0],P.awning[2],P.awning[1]);
  entry(x+67,y+H-50,26,50);
  wallLamp(x+79,y+87);
  // Main aisle: a visible open passage, NOT a closed window at the registered door.
  // The clear span is 70 logical px, exactly as in revisions 1.0 and 1.1.
  beam(x+110,y+91,80,7,C.blue);
  box(x+110,y+97,80,51,C.concrete,C.pale);
  state.doorRects.push({id:'door_'+(state.doorRects.length+1),x:x+115,y:y+H-50,w:70,h:50,kind:'serviceBay'});
  rect(x+115,y+98,70,50,C.d);
  within(x+115,y+98,70,50,()=>{
   // Recessed ceiling and wall strips suggest depth without putting a barrier in the opening.
   rect(x+115,y+98,70,4,C.steelDark);rect(x+122,y+101,56,2,state.lights?C.filament:C.metal);
   rect(x+115,y+103,4,44,C.blue);rect(x+181,y+103,4,44,C.blue);
   rect(x+119,y+106,2,35,C.steelDark);rect(x+179,y+106,2,35,C.steelDark);
   // A short, dimly lit interior gallery with shelves to either side.
   // The central 32 px walking corridor remains visually open all the way to the floor.
   rect(x+132,y+109,36,30,P.steel[3]);rect(x+135,y+111,30,28,C.d);
   rect(x+139,y+112,22,2,state.lights?P.amber[5]:C.metal);
   rect(x+136,y+114,2,25,C.steelDark);rect(x+162,y+114,2,25,C.steelDark);
   for(const px of [x+121,x+168]){
    rect(px,y+111,11,27,P.wood[0]);rect(px,y+111,11,1,P.wood[4]);
    for(let row=0;row<3;row++){
     const yy=y+119+row*8;
     rect(px+1,yy,9,1,P.wood[4]);
     for(let k=0;k<2;k++)rect(px+2+k*4,yy-4,3,4,state.lights?(row%2?P.hydro[1]:P.wood[4]):C.steelDark);
    }
   }
   // A contiguous floor plane, never a railing or shutter across the opening.
   rect(x+119,y+139,62,8,C.steelDark);
   rect(x+119,y+139,62,1,C.metal);
   for(let k=0;k<4;k++)rect(x+124+k*15,y+144,8,1,C.metal);
   rect(x+115,y+147,70,1,C.concrete);
  });
  if(state.lights)glow(x+150,y+103,32,.22);
  // Right display: same baseline and height; final door_3 is unchanged.
  marketStall(x+205,y+99,49,49,1);
  awningColors(x+203,y+87,53,10,P.awning[0],P.awning[2],P.awning[1]);
  entry(x+259,y+H-50,26,50);wallLamp(x+272,y+87);
  pipe(x+5,y+24,H-24);
 }
 // ----- 04 Barracas: três bancadas de serviço, materiais reaproveitados e vapor -----
 function barracasComida(x,y){const W=228,H=90;
  body(x,y+14,W,H-14,C.slate);seamPanel(x+3,y+17,W-6,H-17,C.blue,C.blueHi);
  beam(x+1,y+11,W-2,8);duct(x+6,y+4,W-12,5);grille(x+10,y+1,28,10);fanHousing(x+104,y+1,12);box(x+157,y+1,32,10,C.metal,C.steel);grille(x+160,y+3,26,7);chimney(x+207,y+6,6);
  const stalls=[{x:4,w:60,name:'CALDO',kind:'sopa',base:P.awning[0],shade:P.awning[1]},{x:67,w:60,name:'ESPETOS',kind:'espeto',base:P.awning[4],shade:P.awning[5]},{x:130,w:60,name:'LANCHES',kind:'lanche',base:P.awning[3],shade:P.wood[4]}];
  for(const px of [1,64,127,190,225])column(x+px,y+18,3,H-18);
  for(const s of stalls){plate(x+s.x,y+22,s.w,s.name,14);awningColors(x+s.x,y+39,s.w,10,s.base,P.awning[2],s.shade);foodBay(x+s.x,y+50,s.w,H-50,s.kind)}
  seamPanel(x+193,y+21,33,H-21,C.steelDark,C.steel);numberPlate(x+201,y+24,'S');entry(x+198,y+H-50,26,50,true);wallLamp(x+196,y+41);
 }
 // ----- 05 Filtros e trajes: equipamentos sem manequins -----
 function filtrosTrajes(x,y){const W=176,H=100;
  body(x,y+16,W,H-16,C.slate);seamPanel(x+4,y+21,W-8,H-21,C.blue,C.blueHi);
  beam(x+1,y+13,W-2,9,C.blue);grille(x+9,y+3,33,11);tank(x+52,y+1,39,12);fanHousing(x+103,y+1,13);grille(x+133,y+3,35,10);
  plate(x+19,y+26,130,'FILTROS E TRAJES');duct(x+7,y+44,W-14,5);
  protectiveDisplay(x+9,y+53,61,43);
  box(x+75,y+53,61,43,C.steelDark,C.steel);rect(x+78,y+56,55,37,state.lights?P.amber[5]:C.steelDark);
  // Folded cloth, cases and spare cartridge boxes; no human shapes.
  for(let j=0;j<3;j++){box(x+82,y+60+j*10,22,8,P.bluePanel[0],P.bluePanel[1]);rect(x+85,y+62+j*10,15,1,P.tile[1]);box(x+110,y+60+j*10,18,8,P.wood[4],P.wood[7]);rect(x+113,y+62+j*10,12,2,P.tile[1])}
  entry(x+141,y+H-50,28,50,true);column(x+1,y+22,6,H-22);column(x+169,y+22,6,H-22);wallLamp(x+140,y+57);
 }
 // ----- 06 Sebo: prateleiras, reboco e esquadrias reaproveitadas -----
 function sebo(x,y){const W=140,H=96;
  body(x,y+16,W,H-16,C.cream);plaster(x+4,y+22,W-8,H-22);bricks(x+4,y+69,W-8,H-69);tileBand(x+4,y+H-10,W-8,9);
  beam(x+2,y+13,W-4,9);tank(x+12,y+1,36,12);grille(x+61,y+3,23,10);fanHousing(x+96,y+1,12);chimney(x+121,y+6,7);
  plate(x+17,y+25,103,'SEBO E REVISTAS');awningColors(x+5,y+43,89,10,P.awning[0],P.awning[2],P.awning[1]);
  rect(x+10,y+54,84,42,C.d);books(x+12,y+57,41,36);books(x+55,y+57,37,36);rect(x+10,y+H-5,84,3,P.wood[7]);rect(x+12,y+55,80,1,P.wood[4]);if(state.lights)glow(x+52,y+57,27,.14);
  entry(x+101,y+H-50,28,50);wallLamp(x+97,y+60);pipe(x+134,y+23,H-24);
 }
 // ----- 07 Farmácia: clara, organizada, técnica; sinalização editável -----
 function farmacia(x,y){const W=156,H=96;
  body(x,y+16,W,H-16,C.pale);plaster(x+4,y+22,W-8,H-22);tileBand(x+4,y+H-14,W-8,13);
  beam(x+1,y+14,W-2,8,P.plaster[2]);grille(x+11,y+3,38,11);fanHousing(x+72,y+1,14);box(x+103,y+1,36,13,C.steelDark,C.steel);grille(x+107,y+4,28,8);
  plate(x+18,y+25,120,'FARMÁCIA');
  // Functional green status indicator (no branded mark).
  box(x+6,y+43,14,14,C.steelDark,C.steel);rect(x+11,y+46,4,8,state.lights?P.hydro[0]:C.metal);rect(x+9,y+48,8,4,state.lights?P.hydro[0]:C.metal);motion('terminalBlink',x+11,y+46,4,8,{speed:.8,color:P.hydro[0]});
  medicine(x+26,y+44,89,48);entry(x+122,y+H-50,28,50,true);wallLamp(x+118,y+52);
  rect(x+5,y+65,15,25,C.steelDark);grille(x+6,y+66,13,23);
  column(x+1,y+22,4,H-22,C.blue);column(x+151,y+22,4,H-22,C.blue);
 }
 return {boxCarvalhos,ferroVelho,mercadoAbobada,barracasComida,filtrosTrajes,sebo,farmacia};
}
