import {PALETTE} from './palette.js';
// Proposed dimensions include all overhead apparatus. All geometry is drawn in logical pixels.
export const LOT6_DEFS=Object.freeze([
 {id:'fazenda_vertical_d01',name:'Fazenda Vertical',district:'D01',floors:4,w:328,h:282,fn:'verticalFarm',description:'Hortas suspensas em quatro níveis, passarelas técnicas, reservatórios e irrigação recirculante.'},
 {id:'estufa_hidroponica_d01',name:'Estufa Hidropônica UV',district:'D01',floors:2,w:352,h:190,fn:'greenhouse',description:'Estufa de cultivo em ambiente fechado, luminárias artificiais, tubulações e canteiros de produção.'},
 {id:'aviario_subterraneo_d01',name:'Aviário Subterrâneo',district:'D01',floors:2,w:340,h:182,fn:'aviary',description:'Módulos de postura, aquecimento, água e ração; corredores de manejo e espaços para galinhas e pintinhos do Lote 7.'},
 {id:'celeiro_silos_d01',name:'Celeiro & Silos de Grãos',district:'D01',floors:2,w:360,h:254,fn:'granary',description:'Armazenamento de grãos em silos metálicos, elevador de carga e área de recebimento.'},
 {id:'tanques_lago_verde_d01',name:'Tanques de Lago Verde',district:'D01',floors:2,w:332,h:178,fn:'fishStation',description:'Recebimento e conservação dos peixes trazidos de Lago Verde; tanques, filtros e aeração.'},
 {id:'criatorio_insetos_d01',name:'Criatório de Insetos',district:'D01',floors:3,w:294,h:226,fn:'insectHatchery',description:'Módulos fechados de reprodução de insetos para proteína alimentar, temperatura e umidade controladas.'}
]);

export function createLot6Architecture(core){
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
 // Shared purpose-built details; widths measured at the interior jamb, not the glass alone.
 function wideDoor(x,y,w=38,h=62,metal=false){
  state.doorRects.push({id:'door_'+(state.doorRects.length+1),x,y,w,h,kind:'door',clearW:w-6,clearH:h-6});
  const mat=metal?C.blue:P.wood[2],hi=metal?C.steel:P.wood[7];
  box(x,y,w,h,mat,hi);rect(x+2,y+2,w-4,h-4,C.steelDark);
  rect(x+3,y+3,w-6,h-6,mat);rect(x+5,y+6,w-10,h-18,state.lights?P.amber[5]:C.slate);
  rect(x+5,y+6,w-10,2,state.lights?C.filament:C.steel);
  rect(x+5,y+8,w-10,4,state.lights?P.amber[4]:C.metal);
  rect(x+7,y+12,2,15,state.lights?P.amber[3]:C.metal);
  rect(x+7,y+29,2,5,state.lights?P.plaster[1]:C.metal);
  rect(x+5,y+h-11,w-10,7,metal?C.blue:P.wood[1]);rect(x+5,y+h-11,w-10,1,hi);
  rect(x+w-8,y+Math.floor(h*.56),3,7,C.steelDark);rect(x+w-7,y+Math.floor(h*.56)+1,4,2,P.bronze[2]);
  for(const j of [12,h-13])rect(x+1,y+j,2,4,hi);
  rect(x+2,y+h-2,w-4,1,hi);if(state.lights)glow(x+Math.floor(w/2),y+8,19,.14);
 }
 function portal(x,y,w,h,material=C.blue){
  state.doorRects.push({id:'door_'+(state.doorRects.length+1),x,y,w,h,kind:'portal',clearW:w-8,clearH:h-7});
  box(x,y,w,h,material,C.steel);rect(x+4,y+5,w-8,h-5,C.d);
  rect(x+4,y+5,w-8,4,C.steelDark);rect(x+10,y+9,w-20,2,state.lights?C.filament:C.metal);
  rect(x+8,y+11,5,h-12,C.slate);rect(x+w-13,y+11,5,h-12,C.slate);
  // Receding entrance, no barrier across the walking corridor.
  rect(x+15,y+16,w-30,h-17,P.steel[3]);rect(x+19,y+20,w-38,h-21,C.d);
  rect(x+22,y+21,w-44,2,state.lights?P.amber[5]:C.steelDark);
  const rearX=x+Math.floor(w/2)-14;rect(rearX,y+32,28,h-42,C.steelDark);rect(rearX+3,y+35,22,h-45,C.d);rect(rearX+6,y+35,16,1,state.lights?P.amber[4]:C.metal);
  for(const px of [x+14,x+w-20]){rect(px,y+33,6,14,material);rect(px+1,y+35,4,3,state.lights?P.cyan[1]:C.metal)}
  for(const xx of [x+21,x+w-24]){rect(xx,y+27,3,h-30,C.steelDark);rect(xx,y+28,2,3,state.lights?P.amber[4]:C.metal)}
  rect(x+4,y+h-10,w-8,9,C.steelDark);rect(x+4,y+h-10,w-8,1,C.metal);
  for(let k=10;k<w-9;k+=15)rect(x+k,y+h-5,7,1,C.metal);
  rect(x+3,y+h-1,w-6,1,C.concrete);
  if(state.lights)glow(x+Math.floor(w/2),y+10,34,.24);
 }
 function metalBrace(x,y,w,h,base=C.blue){
  within(x,y,w,h,()=>{
   box(x,y,w,h,base,C.steel);
   for(let j=4;j<h-4;j+=22){
    rect(x+2,y+j,w-4,2,C.steelDark);rect(x+2,y+j,w-4,1,C.steel);
    for(let i=0;i<w-4;i++){const yy=Math.floor(i*15/Math.max(1,w-5));rect(x+2+i,y+j+3+yy,1,2,C.steelDark);rect(x+2+i,y+j+3+yy,1,1,C.steel)}
    rect(x+2,y+j+2,2,2,P.bronze[0]);rect(x+w-4,y+j+2,2,2,P.bronze[0]);
   }
  })
 }
 function smallLight(x,y,w=5,h=11,color=P.amber[3]){
  box(x,y,w,h,C.steelDark,C.steel);rect(x+1,y+2,w-2,h-4,state.lights?color:C.metal);
  if(state.lights){rect(x+Math.floor(w/2),y+3,1,h-6,C.filament);glow(x+Math.floor(w/2),y+Math.floor(h/2),18,.15)}
 }
 function litStrip(x,y,w){rect(x,y,w,3,C.steelDark);rect(x+2,y+1,w-4,1,state.lights?C.filament:C.metal);if(state.lights)glow(x+Math.floor(w/2),y+2,24,.15)}
 function showRoom(x,y,w,h,inside,{frame=C.metal,warm=true,mullions=[]}={}){
  // Closed display/window, not a walkable opening. All content clipped to its recess.
  within(x,y,w,h,()=>{
   box(x,y,w,h,frame,C.steel);rect(x+3,y+3,w-6,h-6,C.d);
   rect(x+4,y+4,w-8,h-8,state.lights?(warm?P.wood[0]:C.slate):C.steelDark);
   rect(x+4,y+4,w-8,3,state.lights?(warm?P.wood[4]:C.blue):C.slate);
   rect(x+5,y+7,w-10,1,state.lights?C.filament:C.metal);
   rect(x+4,y+h-9,w-8,5,C.steelDark);
   within(x+4,y+8,w-8,h-12,inside);
   for(const mx of mullions){rect(x+mx,y+3,2,h-6,C.steelDark);rect(x+mx,y+3,1,h-6,C.steel)}
   rect(x+5,y+10,1,8,state.lights?P.plaster[2]:C.metal);
   rect(x+5,y+19,1,4,state.lights?P.plaster[1]:C.metal);
   rect(x+1,y+h-3,w-2,2,frame);
   if(state.lights)glow(x+Math.floor(w/2),y+7,Math.min(31,Math.floor(w/2)),.15)
  })
 }
 function cabinet(x,y,w,h,color=C.blue){
  box(x,y,w,h,color,C.steel);
  rect(x+3,y+3,w-6,h-6,C.steelDark);
  for(let j=5;j<h-5;j+=11){rect(x+3,y+j,w-6,8,color);rect(x+4,y+j,w-8,1,C.steel);rect(x+Math.floor(w/2)-3,y+j+3,6,2,P.bronze[1])}
 }
 function serverRack(x,y,w,h,backup=false){
  box(x,y,w,h,C.steelDark,C.steel);
  for(let j=5;j<h-5;j+=9){rect(x+3,y+j,w-6,6,C.blue);rect(x+4,y+j,w-8,1,C.steel);rect(x+5,y+j+2,w-13,2,C.steelDark);rect(x+w-6,y+j+2,2,2,backup||state.lights?P.cyan[0]:C.metal)}
  motion('terminalBlink',x+w-6,y+7,2,2,{speed:.8,alwaysOn:backup,color:P.cyan[3]});
 }
 function crossIcon(x,y,s,color){box(x,y,s,s,C.steelDark,C.steel);const q=Math.floor(s/3),mid=Math.floor((s-q)/2);rect(x+mid,y+3,q,s-6,color);rect(x+3,y+mid,s-6,q,color)}
 function shield(x,y,w,h){ // generic civic seal; no text or trademark
  within(x,y,w,h,()=>{
   for(let row=0;row<h;row++){let inset=row<h*.55?1:Math.floor((row-h*.55)*.55)+1;rect(x+inset,y+row,w-2*inset,1,C.steelDark);if(w-2*inset>4)rect(x+inset+2,y+row,w-2*inset-4,1,P.bronze[0])}
   rect(x+5,y+4,w-10,3,P.bronze[2]);rect(x+Math.floor(w/2)-1,y+7,3,h-12,C.steelDark)
  })
 }
 function frosted(x,y,w,h){
  within(x,y,w,h,()=>{
   box(x,y,w,h,C.blue,C.steel);rect(x+3,y+3,w-6,h-6,state.lights?P.tile[1]:C.slate);
   rect(x+4,y+4,w-8,2,state.lights?P.tile[0]:C.steelDark);
   for(let j=9;j<h-5;j+=5)rect(x+4,y+j,w-8,1,state.lights?P.plaster[1]:C.steelDark);
   for(let k=1;k<3;k++){const px=x+Math.floor(k*w/3);rect(px,y+3,2,h-6,C.steelDark)}
   rect(x+5,y+6,2,10,state.lights?P.plaster[2]:C.metal);rect(x+1,y+h-2,w-2,1,C.concrete);
  })
 }
 function sturdyDesk(x,y,w,h,tech=false){
  box(x,y,w,h,P.wood[1],P.wood[7]);rect(x,y,w,3,P.wood[7]);
  for(const p of [x+4,x+w-9]){rect(p,y+4,5,h-5,P.wood[4]);rect(p+1,y+5,1,h-7,P.wood[7])}
  if(tech){box(x+7,y-13,21,12,C.steelDark,C.steel);rect(x+10,y-11,15,7,state.lights?C.cyan:C.steelDark);rect(x+15,y-1,5,2,C.steelDark)}
 }
 // Two-stage grow lighting: the lamp is static, the irrigation and glow run on the dynamic layer.
 function animalSlot(kind,x,y,w,h,extra={}){
  state.animalSlots.push({id:'animal_'+(state.animalSlots.length+1),kind,x,y,w,h,anchor:'bottom-left',groundY:y+h,...extra})
 }
 function plantingLamp(x,y,w,color=P.cyan[0]){
  rect(x,y,w,4,C.steelDark);rect(x+2,y+1,w-4,2,state.lights?color:C.metal);
  if(state.lights){rect(x+3,y+1,w-6,1,P.cyan[3]);glow(x+Math.floor(w/2),y+3,23,.10);}
 }
 function lettuce(x,y,type=0){ // y is soil surface; foliage is carefully clustered, not a tree.
  let green=state.lights?P.hydro:[P.greenPanel[1],P.hydro[3],P.hydro[3],P.greenPanel[0]];
  const a=green[1],b=green[2],l=green[0],d=green[3];
  const h=type===2?12:8+Math.floor(R()*4);
  rect(x+3,y-h,3,h,d);rect(x+4,y-h+1,1,h-1,b);
  if(type===1){
   rect(x+1,y-6,8,5,d);rect(x,y-7,5,5,a);rect(x+5,y-10,4,7,b);
   rect(x+1,y-8,3,3,l);rect(x+6,y-9,2,3,l);rect(x+4,y-4,5,3,a);
  }else{
   rect(x+1,y-h+2,3,5,b);rect(x+5,y-h+3,4,5,a);rect(x+2,y-h,3,2,l);
   rect(x,y-4,5,3,b);rect(x+6,y-5,3,3,l);rect(x+3,y-3,4,3,d);
   if(type===2){rect(x+6,y-6,2,2,state.lights?P.coral[1]:P.wood[4]);rect(x+1,y-8,2,2,state.lights?P.coral[2]:P.wood[4]);}
  }
 }
 function cropRow(x,y,w,h=28,type=0){
  // h includes lamp, air gap, crops and basin; water motion never overlaps crops or frame.
  plantingLamp(x+2,y,w-4,type===2?P.cyan[2]:P.cyan[0]);
  rect(x+4,y+5,w-8,1,C.metal);
  motion('irrigation',x+5,y+6,w-10,Math.max(2,h-22),{step:16});
  rect(x,y+h-9,w,9,C.o);rect(x+1,y+h-8,w-2,6,P.greenPanel[0]);rect(x+2,y+h-8,w-4,2,P.greenPanel[1]);
  rect(x+3,y+h-5,w-6,2,P.tank[1]);rect(x+2,y+h-2,w-4,1,C.steel);
  const spacing=type===2?13:11;
  for(let k=4;k<w-10;k+=spacing)lettuce(x+k,y+h-9,type===0?Math.floor(R()*2):type);
  for(let k=14;k<w-4;k+=38){rect(x+k,y+h-8,2,7,C.steelDark);rect(x+k,y+h-8,1,6,C.steel);}
 }
 function glassBay(x,y,w,h,fn){
  box(x,y,w,h,C.blue,C.steel);
  rect(x+3,y+3,w-6,h-6,state.lights?P.greenPanel[0]:C.steelDark);
  rect(x+4,y+4,w-8,h-8,state.lights?P.hydro[3]:C.d);
  within(x+4,y+4,w-8,h-8,fn);
  rect(x+3,y+3,w-6,1,C.steel);rect(x+3,y+h-4,w-6,1,C.steelDark);
  rect(x+5,y+5,1,8,P.bluePanel[1]);
 }
 function crate(x,y,w=24,h=22,kind='wood'){
  const c=kind==='wood'?P.wood[4]:P.greenPanel[0],hi=kind==='wood'?P.wood[7]:P.greenPanel[1];
  box(x,y,w,h,c,hi);rect(x+3,y+3,w-6,h-6,kind==='wood'?P.wood[1]:P.hydro[3]);
  for(let k=5;k<h-4;k+=6)rect(x+4,y+k,w-8,2,c);
  rect(x+2,y+2,3,h-4,hi);rect(x+w-5,y+2,3,h-4,hi);
  if(kind==='wood'){for(let i=0;i<w-6;i++){const py=Math.floor(i*(h-7)/Math.max(1,w-7));rect(x+3+i,y+3+py,1,2,hi)}}
 }
 function sack(x,y,w=17,h=19){
  for(let j=0;j<h;j++){const inset=j<4?3:j>h-5?2:0;rect(x+inset,y+j,w-inset*2,1,C.o);if(j>0&&j<h-1)rect(x+inset+1,y+j,w-inset*2-2,1,j<5?P.plaster[1]:P.plaster[0])}
  rect(x+4,y+2,w-8,2,P.concrete[2]);rect(x+2,y+6,2,h-10,P.plaster[2]);rect(x+w-5,y+7,2,h-12,P.plaster[1]);rect(x+5,y+9,w-10,3,P.wood[4]);
 }
 function roofDuct(x,y,w,h=12){grille(x,y,w,h);rect(x+3,y-2,w-6,2,C.metal);}
 function thermalLamp(x,y,w=20){
  rect(x+Math.floor(w/2)-1,y-4,2,5,C.steelDark);rect(x+3,y,w-6,3,C.steelDark);rect(x,y+3,w,3,C.metal);
  rect(x+3,y+5,w-6,2,state.lights?P.amber[1]:C.steelDark);
  if(state.lights){rect(x+5,y+5,w-10,1,P.amber[2]);glow(x+Math.floor(w/2),y+7,25,.20)}
 }
 function ventStack(x,y,w=38,h=23){
  grille(x,y,w,h);rect(x+2,y-2,w-4,2,C.steelDark);rect(x+5,y-1,w-10,1,C.steel);
 }
 function stepRoof(x,y,w,h){
  // Gable-shaped metal cover inside cavern; glass is not skylight. Pixel-row silhouette.
  const mid=Math.floor(w/2);
  for(let j=0;j<h;j++){
    const half=Math.floor((j+1)*(mid-1)/h);
    rect(x+mid-half,y+j,half*2+1,1,j%4===0?C.blueHi:C.blue);
    rect(x+mid-half,y+j,3,1,C.steel);rect(x+mid+half-2,y+j,3,1,C.steelDark);
    if(j>3)rect(x+mid-1,y+j,3,1,C.steelDark);
  }
  rect(x,y+h-1,w,3,C.steelDark);rect(x+3,y+h-1,w-6,1,C.steel)
 }
 function lowerEntry(x,y,w,h,material=P.greenPanel[0]){
  // Flush walkable entrance, no tiny door hidden behind facade sign.
  wideDoor(x,y,w,h,true);
  rect(x+3,y+3,w-6,2,material);
 }
 function controlBox(x,y,w=20,h=30){
  box(x,y,w,h,C.blue,C.steel);rect(x+3,y+4,w-6,9,C.steelDark);rect(x+5,y+6,w-10,5,state.lights?P.cyan[1]:C.d);
  for(let j=17;j<h-3;j+=5){rect(x+4,y+j,3,2,state.lights?P.amber[1]:C.metal);rect(x+10,y+j,3,2,state.lights?P.cyan[0]:C.metal)}
  motion('terminalBlink',x+5,y+6,w-10,5,{speed:.8});
 }
 function verticalFarm(x,y){
  const w=328,h=282;
  // Flat reinforced steel roof, rooftop irrigation tanks and air return.
  tank(18,6,72,30);tank(236,12,68,24);ventStack(113,13,42,21);fanHousing(168,7,29);duct(64,26,173,8);
  seamPanel(5,34,w-10,h-34,P.greenPanel[0],P.greenPanel[1]);
  beam(2,34,w-4,9,C.blue);
  // Exposed supply lines descend inside structural uprights.
  for(const a of [12,305]){rect(a,43,10,h-43,C.o);rect(a+2,43,6,h-43,P.tank[1]);rect(a+3,43,2,h-43,P.tank[2]);for(let j=47;j<h-8;j+=23)rect(a+1,j,8,3,C.steel)}
  for(let floor=0;floor<3;floor++){
   const yy=49+floor*49;
   for(const xx of [25,120,215]){
    glassBay(xx,yy,88,43,()=>{cropRow(xx+7,yy+5,74,32,(floor+Math.floor(xx/95))%3)});
    rect(xx+4,yy+4,2,35,C.steelDark);
   }
   beam(7,yy+43,w-14,6,C.blue);
  }
  plate(75,200,178,'FAZENDA VERTICAL',15);beam(2,218,w-4,5,C.blue);
  // Ground access and two working bays, clearly separate from planting areas.
  showRoom(26,230,92,47,()=>{crate(34,250,28,20,'green');crate(65,253,23,17);crate(88,247,22,23,'green')},{warm:false});
  showRoom(214,230,87,47,()=>{controlBox(222,241,23,29);tank(254,245,31,23)},{warm:false});
  lowerEntry(140,220,48,62);
  smallLight(126,233,8,15,P.cyan[0]);smallLight(193,233,8,15,P.cyan[0]);
  column(5,43,6,h-43);column(317,43,6,h-43);
 }
 function greenhouse(x,y){
  const w=352,h=190;
  // Two stepped industrial roof sheds underneath the cave ceiling.
  stepRoof(5,13,170,31);stepRoof(177,13,170,31);
  // Small plinths and braces support equipment at the inclined roof heights.
  beam(22,25,54,15,C.blue);beam(129,28,30,11,C.blue);beam(262,33,30,9,C.blue);beam(299,36,37,6,C.blue);
  tank(22,3,54,22);ventStack(129,10,30,18);fanHousing(262,3,30);tank(299,14,37,22);
  seamPanel(3,43,w-6,h-43,P.greenPanel[0],P.greenPanel[1]);
  beam(1,43,w-2,8,C.blue);
  // Upper continuous grow racks; lower greenhouse bays have artificial light and irrigation.
  for(const xx of [14,124,234]){
    glassBay(xx,56,104,40,()=>{cropRow(xx+7,61,90,30,xx===124?2:1)});
  }
  beam(3,97,w-6,6,C.blue);
  plate(83,105,186,'ESTUFA HIDROPÔNICA',16);
  for(const xx of [15,223]){
   glassBay(xx,128,114,57,()=>{cropRow(xx+7,133,100,34,2);rect(xx+8,169,98,7,P.greenPanel[0]);for(let k=10;k<104;k+=16)rect(xx+k,170,7,5,P.tank[1]);});
  }
  lowerEntry(151,128,50,62);metalBrace(136,123,11,67,P.greenPanel[0]);metalBrace(205,123,11,67,P.greenPanel[0]);
  smallLight(140,128,6,11,P.cyan[0]);smallLight(206,128,6,11,P.cyan[0]);
  column(4,51,7,h-51);column(341,51,7,h-51);
 }
 function nesting(x,y,w,h,kind='hen'){
  // Nests and feeding equipment only. Live animals belong to the separate Lote 7.
  box(x,y,w,h,P.wood[1],P.concrete[1]);rect(x+3,y+3,w-6,h-6,C.d);
  rect(x+4,y+4,w-8,h-8,state.lights?P.wood[0]:C.steelDark);
  // Service plumbing and recessed horizontal braces behind the future animals.
  rect(x+4,y+4,w-8,2,P.steel[2]);
  rect(x+4,y+15,w-8,2,P.wood[1]);rect(x+5,y+15,w-10,1,P.wood[4]);
  rect(x+5,y+7,3,h-14,P.tank[1]);rect(x+5,y+8,1,h-15,P.tank[2]);
  rect(x+w-9,y+6,3,h-13,P.tank[1]);rect(x+w-8,y+6,1,h-13,P.tank[2]);
  thermalLamp(x+Math.floor(w/2)-10,y+8,20);
  for(let q=0;q<3;q++){
   let xx=x+6+q*Math.floor((w-12)/3),ww=Math.floor((w-12)/3)-2;
   box(xx,y+h-18,ww,13,P.wood[2],P.wood[7]);rect(xx+2,y+h-16,ww-4,8,C.d);
   rect(xx+3,y+h-15,ww-6,2,P.wood[1]);rect(xx+3,y+h-10,ww-6,2,P.bronze[0]);
   rect(xx+2,y+h-7,ww-4,1,P.wood[7]);
   for(let z=1;z<ww-3;z+=3)rect(xx+z+1,y+h-10-z%3,1,2,P.bronze[1])
  }
  // Water bowls at both sides, low front lip and visible floor strip.
  for(const a of [x+6,x+w-16]){box(a,y+h-24,10,5,P.tank[1],C.steel);rect(a+2,y+h-23,6,1,state.lights?P.cyan[1]:C.metal)}
  rect(x+4,y+h-4,w-8,2,C.steelDark);
  animalSlot(kind,x+5,y+19,w-10,h-24,{maxCount:kind==='chick'?4:3,layer:'in_front_of_nests'});
 }
 function aviary(x,y){
  const w=340,h=182;
  tank(17,7,58,23);ventStack(91,5,49,25);fanHousing(153,2,33);fanHousing(197,2,33);ventStack(247,5,72,25);
  seamPanel(4,31,w-8,h-31,P.wood[4],P.wood[7]);
  beam(1,31,w-2,8,C.blue);
  // Sheet-metal upper bay with thermal light and modular nesting stations.
  for(const [xx,kind] of [[14,'hen'],[120,'hen'],[226,'chick']]){
    nesting(xx,44,100,50,kind); 
  }
  beam(3,96,w-6,7,C.blue);
  plate(89,102,162,'AVIÁRIO SUBTERRÂNEO',15);
  // Two double-width pens and a normal-height worker door.
  for(const [xx,kind] of [[15,'hen'],[217,'chick']]){
    nesting(xx,125,108,52,kind);
    rect(xx+5,174,98,2,P.wood[7]);
  }
  lowerEntry(148,120,44,62);
  smallLight(134,130,7,13,P.amber[3]);smallLight(200,130,7,13,P.amber[3]);
  column(4,39,7,h-39);column(329,39,7,h-39);
 }
 function silo(x,y,w,h){
  // Large cylindrical grain vessel, rendered by discrete bands: no antialiasing or external image.
  const cap=20,cone=24;
  for(let j=0;j<cap;j++){
    const inset=Math.max(2,Math.floor((cap-j)*(w*.40)/cap));
    rect(x+inset,y+j,w-2*inset,1,C.o);rect(x+inset+1,y+j,w-2*inset-2,1,j%4===0?C.steel:C.metal);
  }
  rect(x,y+cap,w,h-cap-cone,C.o);
  const bands=[[2,6,C.steelDark],[6,10,C.blue],[10,19,C.blueHi],[19,w-14,C.metal],[w-14,w-5,C.blue],[w-5,w-2,C.steelDark]];
  for(const [a,b,c] of bands)if(b>a)rect(x+a,y+cap,b-a,h-cap-cone,c);
  for(let j=y+cap+2;j<y+h-cone;j+=14){
    rect(x+1,j,w-2,2,C.steelDark);rect(x+3,j,w-6,1,C.steel);
    for(let k=8;k<w-4;k+=17)rect(x+k,j+4,2,1,C.steelDark);
  }
  for(let j=0;j<cone;j++){let inset=Math.floor(j*(w-22)/(2*cone));rect(x+inset,y+h-cone+j,w-2*inset,1,C.o);if(w-2*inset>4)rect(x+inset+2,y+h-cone+j,w-2*inset-4,1,j%5===0?C.steel:C.metal)}
  rect(x+Math.floor(w/2)-9,y+h-1,18,16,C.o);rect(x+Math.floor(w/2)-7,y+h-1,14,15,C.blue);rect(x+Math.floor(w/2)-6,y+h-1,2,15,C.blueHi);
  for(const xx of [x+7,x+w-12]){rect(xx,y+h-cone,6,cone+19,C.steelDark);rect(xx+1,y+h-cone,2,cone+19,C.steel)}
 }
 function granary(x,y){
  const w=360,h=254;
  // Long conveyor across silos with overhead pipes, all inside the cavern.
  for(const xx of [12,112,212])silo(xx,20,87,161);
  seamPanel(310,37,44,157,C.blue,C.blueHi);metalBrace(311,41,12,151);
  fanHousing(320,43,30);grille(320,83,28,60);
  beam(3,11,354,13,C.blue);for(let k=16;k<347;k+=37){rect(k,14,16,6,C.steelDark);rect(k+2,15,12,1,C.steel)}
  duct(38,1,278,9);controlBox(326,147,22,31);
  // Foreground loading dock and storage below silos.
  seamPanel(3,195,w-6,59,P.greenPanel[0],P.greenPanel[1]);
  beam(1,190,w-2,9,C.blue);
  plate(96,169,166,'CELEIRO E SILOS',16);
  // Place a large portal at floor, sign entirely above opening.
  portal(132,191,96,63,C.blue);
  showRoom(15,202,111,47,()=>{sack(25,225,20,20);sack(47,223,20,22);sack(70,226,18,19);crate(92,223,27,23)},{warm:true});
  showRoom(236,202,110,47,()=>{crate(245,227,25,19);crate(271,225,25,21);sack(301,224,18,22);sack(321,228,18,18)},{warm:true});
  column(3,199,7,h-199);column(350,199,7,h-199);
  smallLight(122,199,6,12);smallLight(232,199,6,12);
 }
 function aquarium(x,y,w,h){
  box(x,y,w,h,C.blue,C.steel);rect(x+3,y+3,w-6,h-6,C.d);
  rect(x+4,y+5,w-8,h-10,state.lights?P.tank[1]:P.tank[0]);
  rect(x+4,y+5,w-8,2,state.lights?P.cyan[2]:C.blueHi);
  rect(x+5,y+8,w-10,1,state.lights?P.tank[2]:P.tank[1]);
  for(let j=14;j<h-7;j+=15)rect(x+7,y+j,w-14,1,P.tank[0]);
  rect(x+4,y+h-8,w-8,3,P.tank[0]);
  for(let i=10;i<w-9;i+=18){rect(x+i,y+h-7,8,1,P.tank[2]);rect(x+i+2,y+h-6,5,1,P.tank[0]);}
  rect(x+5,y+10,2,h-19,P.tank[2]);
  rect(x+w-8,y+9,3,h-18,P.tank[0]);
  motion('waterBubbles',x+9,y+11,w-18,h-21,{speed:.51});
  animalSlot('fish',x+8,y+10,w-16,h-20,{maxCount:4,layer:'inside_water'});
 }
 function fishStation(x,y){
  const w=332,h=178;
  // Top-mounted filtration and pressure tank; water exchange pipe above all tanks.
  tank(13,9,58,25);tank(79,4,53,30);ventStack(148,10,42,24);fanHousing(210,4,30);tank(258,8,56,26);
  seamPanel(3,35,w-6,h-35,C.blue,C.blueHi);beam(1,35,w-2,8,C.blue);
  duct(11,47,310,8);
  for(const xx of [16,119,222]){
   aquarium(xx,58,94,38);
   rect(xx+8,52,4,8,P.tank[2]);rect(xx+80,52,4,8,P.tank[2]);
  }
  beam(3,97,w-6,4,C.blue);plate(87,102,158,'TANQUES LAGO VERDE',12);
  // Large bottom-level display tanks beside staff entrance.
  aquarium(12,134,115,39);aquarium(205,134,115,39);
  lowerEntry(145,116,42,62);
  column(3,43,7,h-43);column(322,43,7,h-43);
 }
 function insectRack(x,y,w,h){
  box(x,y,w,h,C.steelDark,C.steel);rect(x+3,y+3,w-6,h-6,P.wood[0]);
  for(let j=5;j<=h-14;j+=12){
   for(let k=5;k<w-11;k+=16){
    box(x+k,y+j,14,12,P.greenPanel[0],P.greenPanel[1]);rect(x+k+2,y+j+2,10,8,state.lights?P.wood[4]:C.steelDark);
    rect(x+k+3,y+j+4,8,1,P.concrete[2]);rect(x+k+3,y+j+6,8,1,P.concrete[2]);rect(x+k+6,y+j+2,1,8,P.wood[7]); 
   }
  }
  rect(x+3,y+h-5,w-6,2,C.steel);
 }
 function insectHatchery(x,y){
  const w=294,h=226;
  tank(21,8,64,25);fanHousing(105,3,31);ventStack(148,6,54,28);tank(221,12,57,22);
  seamPanel(4,35,w-8,h-35,P.wood[4],P.wood[7]);beam(1,35,w-2,8,C.blue);
  for(let i=0;i<2;i++){
    const yy=48+i*53;
    for(const xx of [14,110,206]){
      showRoom(xx,yy,74,44,()=>{insectRack(xx+5,yy+9,64,31)}, {warm:true});
    }
    beam(4,yy+44,w-8,6,C.blue);
  }
  plate(61,148,172,'CRIATÓRIO DE INSETOS',13);
  // Ground entrance h=62, sign rect must not touch entrance.
  lowerEntry(125,164,44,62);
  showRoom(14,177,103,44,()=>{crate(22,197,26,19);crate(49,195,26,21);controlBox(84,187,22,29)},{warm:true});
  showRoom(177,177,103,44,()=>{insectRack(187,187,80,30)},{warm:true});
  animalSlot('insect',193,193,68,15,{maxCount:5,layer:'inside_enclosure'});
  smallLight(118,177,5,12);smallLight(171,177,5,12);
  column(4,43,7,h-43);column(283,43,7,h-43);
 }
 return {verticalFarm,greenhouse,aviary,granary,fishStation,insectHatchery};
}
