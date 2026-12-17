import {PALETTE} from './palette.js';
// Nominal dimensions in 1×, including roof equipment. Proposed for art audit.
export const LOT1_DEFS=Object.freeze([
 {id:'arena_luta_grande',name:'Arena de lutas',district:'D03',floors:2,w:360,h:208,fn:'arena',description:'Arena monumental com ventilação industrial, entrada de público, bilheteria e visada do ringue.'},
 {id:'academia_treino',name:'Academia de treinamento',district:'D03',floors:1,w:252,h:138,fn:'academia',description:'Sala de treino de pé-direito alto, banco, pesos e sacos de pancada animados.'},
 {id:'cine_teatro_baixa',name:'Cine-teatro da Baixa',district:'D04',floors:2,w:300,h:186,fn:'cine',description:'Cinema e palco de bairro, marquise iluminada, bilheteria e cartazes gráficos sem texto fixo.'},
 {id:'bar_coletores',name:'Bar dos Coletores',district:'D03',floors:1,w:224,h:126,fn:'bar',description:'Bar industrial de encontro dos coletores, metal oxidado, balcão de madeira e iluminação âmbar.'},
 {id:'boteco_familiar_d04',name:'Boteco familiar',district:'D04',floors:1,w:216,h:128,fn:'boteco',description:'Boteco de bairro com toldo, azulejos, janelas iluminadas e cultivo ornamental artificial irrigado.'}
]);

export function createLot1Architecture(core){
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
 function barbell(x,y,w=37,h=14){
  rect(x,y+Math.floor(h/2)-1,w,3,C.steelDark);rect(x+1,y+Math.floor(h/2)-1,w-2,1,C.steel);
  for(const px of [x+3,x+w-10]){box(px,y,7,h,C.steelDark,C.steel);rect(px+2,y+2,2,h-4,C.metal)}
 }
 function boxingIcon(x,y,w=38,h=27){ // Two original pixel-art boxing gloves with rounded knuckles, thumb, cuff.
  within(x,y,w,h,()=>{
   const glove=(px,py,mirror)=>{
    const r=(xx,yy,ww,hh,c)=>rect(px+(mirror?17-xx-ww:xx),py+yy,ww,hh,c);
    r(4,0,9,2,C.o);r(2,2,13,3,C.o);r(1,5,14,8,C.o);r(3,13,12,3,C.o);
    r(5,16,9,8,C.o);r(5,18,10,6,C.o);
    r(4,2,9,3,P.brick[1]);r(3,4,10,9,P.awning[0]);r(4,4,8,2,P.brick[4]);r(3,6,2,5,P.brick[4]);
    r(12,7,3,5,P.awning[1]);r(13,9,3,3,C.o);r(12,8,2,4,P.brick[1]);
    r(5,13,9,3,P.awning[1]);r(6,17,7,6,P.awning[0]);r(6,17,7,2,P.plaster[1]);r(6,22,7,1,P.awning[1]);
   };
   glove(x+1,y+1,false);glove(x+20,y+3,true);
   rect(x+10,y,1,2,C.steel);rect(x+28,y,1,4,C.steel)
  })
 }
 function ringSilhouette(x,y,w,h){
  within(x,y,w,h,()=>{
   // Low bleachers on the rear wall, safely behind the ring ropes.
   for(let row=0;row<2;row++){rect(x+9,y+row*6,w-18,4,C.steelDark);for(let k=10;k<w-10;k+=8)rect(x+k,y+row*6+1,5,2,C.metal)}
   rect(x+2,y+h-10,w-4,7,C.blue);rect(x+3,y+h-10,w-6,2,C.blueHi);
   for(const px of [x+4,x+w-7]){rect(px,y+3,3,h-11,C.steel);rect(px-1,y+4,5,4,P.plaster[1])}
   for(let j=7;j<h-12;j+=7){rect(x+7,y+j,w-14,1,P.plaster[1]);rect(x+7,y+j+1,w-14,1,P.awning[0])}
   rect(x+4,y+h-3,w-8,1,C.metal)
  })
 }
 function ticketWindow(x,y,w,h){
  showRoom(x,y,w,h,()=>{
   rect(x+9,y+13,w-18,24,state.lights?P.wood[1]:C.steelDark);
   rect(x+10,y+h-17,w-20,9,P.wood[2]);rect(x+8,y+h-18,w-16,2,P.wood[7]);
   box(x+13,y+h-29,18,11,C.steelDark,C.steel);rect(x+16,y+h-27,12,6,state.lights?C.cyan:C.steelDark);
   rect(x+w-24,y+h-23,12,3,P.tile[0]);
  },{mullions:[Math.floor(w/2)]})
 }
 function bench(x,y,w,h){
  rect(x+3,y+3,3,h-3,C.steelDark);rect(x+w-6,y+3,3,h-3,C.steelDark);
  box(x,y,w,5,P.wood[2],P.wood[7]);rect(x+1,y+1,w-2,1,P.wood[4]);
  rect(x+2,y+h-1,w-4,1,C.steel);
 }
 function bottleRack(x,y,w,h,bright){
  within(x,y,w,h,()=>{
   box(x,y,w,h,P.wood[0],P.wood[7]);
   for(let r=0;r<2;r++){
    const yy=y+Math.floor((r+1)*h/2)-3;
    for(let k=4;k<w-5;k+=7){
     const hh=6+(k+r)%4,cl=pick([P.greenPanel[1],P.wood[5],P.tank[2],P.plaster[1],P.brick[1]]);
     rect(x+k+1,yy-hh,2,2,bright?P.tile[1]:C.steelDark);
     rect(x+k,yy-hh+2,4,hh-2,cl);rect(x+k,yy-3,4,1,bright?P.tile[0]:P.wood[4]);
    }
    rect(x+2,yy,w-4,2,P.wood[7]);rect(x+2,yy+2,w-4,1,P.wood[1]);
   }
  })
 }
 function poster(x,y,w,h,variant){ // Original geometric poster, no logos or fixed text.
  box(x,y,w,h,P.wood[1],P.bronze[1]);rect(x+3,y+3,w-6,h-6,C.slate);
  within(x+4,y+4,w-8,h-8,()=>{
   rect(x+4,y+4,w-8,h-8,variant===0?P.awning[1]:P.tank[0]);
   if(variant===0){
    // Original dramatic theatre mask and stage lighting.
    const cx=x+Math.floor(w/2);
    for(let j=0;j<15;j++){const off=j<3?3-j:j>9?Math.floor((j-8)/2):0;rect(cx-9+off,y+10+j,18-off*2,1,j<4?P.amber[3]:P.plaster[2])}
    rect(cx-6,y+15,4,2,C.d);rect(cx+2,y+15,4,2,C.d);rect(cx-1,y+17,2,3,P.wood[4]);
    rect(cx-4,y+21,8,1,C.d);rect(cx-3,y+22,6,1,C.d);
    rect(x+7,y+h-14,w-14,7,C.d);rect(x+9,y+h-15,w-18,1,P.bronze[0]);
   }else{
    // Original film-strip graphic, with three tiny geometric frames.
    rect(x+8,y+8,w-16,h-21,C.d);rect(x+11,y+10,w-22,h-25,P.tank[1]);
    for(let j=0;j<3;j++){
      rect(x+12,y+11+j*10,w-24,8,j===1?P.bronze[0]:P.tank[2]);
      rect(x+13,y+12+j*10,w-26,5,j===1?P.brick[1]:C.blue);
    }
    for(let j=10;j<h-14;j+=5){rect(x+9,y+j,1,2,P.plaster[1]);rect(x+w-10,y+j,1,2,P.plaster[1])}
    rect(x+8,y+h-14,w-16,4,P.bronze[0])
   }
   rect(x+5,y+h-7,w-10,1,P.wood[7])
  })
 }
 function awningBand(x,y,w,h,base=P.awning[0],alt=P.awning[2],shade=P.awning[1]){
  within(x,y,w,h+2,()=>{for(let k=0;k<w;k+=9){const ww=Math.min(9,w-k),odd=(k/9)%2;rect(x+k,y,ww,h,odd?alt:base);rect(x+k,y,ww,1,odd?P.plaster[2]:P.brick[4]);rect(x+k,y+h-3,ww,3,odd?P.awning[3]:shade);rect(x+k,y+h-4,1,4,odd?P.awning[3]:shade)}rect(x,y+h,w,2,C.o)})
 }
 // 01 · ARENA — 360×208. Monumental frame, high ceiling and clear main access.
 function arena(x,y){const W=360,H=208;
  body(x,y+24,W,H-24,C.slate);seamPanel(x+7,y+29,W-14,83,C.blue,C.blueHi);
  // stepped roof, massive ventilation shafts and a horizontal header truss.
  beam(x+3,y+20,W-6,12,C.blue);tank(x+26,y+2,52,18);grille(x+95,y+3,57,17);fanHousing(x+166,y+1,20);grille(x+204,y+4,57,16);tank(x+282,y+2,53,18);
  for(const px of [9,343])metalBrace(x+px,y+32,8,H-32);
  for(const px of [21,290]){box(x+px,y+38,49,49,C.steelDark,C.steel);fanHousing(x+px+4,y+42,41)}
  // Central upper plaque, distinct logo and visible high-level technical windows.
  box(x+102,y+37,156,63,C.steelDark,C.steel);
  for(const px of [x+106,x+245]){rect(px,y+41,9,56,P.awning[1]);rect(px+1,y+41,1,56,P.brick[1]);for(let j=45;j<94;j+=12)rect(px+4,y+j,2,2,P.bronze[0])}
  boxingIcon(x+161,y+41,38,27);plate(x+115,y+73,130,'ARENA DE LUTAS',18);
  for(const [px,off] of [[80,0],[264,1]]){window(x+px,y+45,18,40,{style:'plain',lit:!off,split:1,frameColor:C.steel});}
  duct(x+22,y+96,316,7);
  beam(x+3,y+108,W-6,9,C.blue);
  // Ground bays and frame lines; canopy never overlays the entrance rect.
  seamPanel(x+7,y+118,W-14,H-118,C.slate,C.steel);
  metalBrace(x+115,y+121,10,H-121);metalBrace(x+235,y+121,10,H-121);
  plate(x+23,y+123,81,'BILHETERIA',14);ticketWindow(x+19,y+144,91,52);
  rect(x+17,y+196,95,5,C.concrete);
  beam(x+128,y+118,104,8,C.blue);litStrip(x+144,y+123,72);
  portal(x+133,y+130,94,78,C.blue);
  showRoom(x+250,y+130,91,68,()=>{ringSilhouette(x+259,y+145,73,44)},{warm:false,mullions:[45]});
  rect(x+249,y+198,93,5,C.concrete);
  smallLight(x+119,y+130,5,12);smallLight(x+237,y+130,5,12);
  for(const px of [20,250]){rect(x+px,y+H-4,91,3,C.steelDark);for(let k=0;k<91;k+=12)rect(x+px+k,y+H-4,5,1,P.bronze[0])}
 }
 // 02 · ACADEMIA — 252×138, visible equipment differentiated from arena.
 function academia(x,y){const W=252,H=138;
  body(x,y+19,W,H-19,C.slate);seamPanel(x+5,y+24,W-10,H-24,C.blue,C.blueHi);
  beam(x+1,y+16,W-2,10,C.blue);tank(x+13,y+2,44,14);grille(x+72,y+3,42,13);fanHousing(x+136,y+1,15);grille(x+166,y+3,30,13);chimney(x+223,y+7,9);
  plate(x+60,y+31,130,'ACADEMIA DE TREINO',17);barbell(x+14,y+32,34,13);barbell(x+203,y+32,34,13);
  duct(x+10,y+53,W-20,6);rect(x+12,y+62,W-24,2,C.steelDark);
  showRoom(x+11,y+67,91,65,()=>{
   for(let k=0;k<3;k++)rect(x+16,y+80+k*14,81,1,C.steelDark);
   rect(x+20,y+81,3,42,C.steel);rect(x+86,y+81,3,42,C.steel);
   rect(x+20,y+82,69,2,C.steel);barbell(x+27,y+94,54,18);
   bench(x+36,y+116,39,11);barbell(x+19,y+121,21,8);barbell(x+76,y+119,15,8);
  },{warm:false,mullions:[]});
  showRoom(x+111,y+67,84,65,()=>{
   rect(x+118,y+80,72,3,C.metal);rect(x+118,y+113,72,2,C.steelDark);rect(x+118,y+122,72,3,C.blue);
   // Small dynamic pendulums are in separate nonoverlapping display slots.
  },{warm:false,mullions:[]});
  // slot dimensions include chain and displacement, safely inside the glass room
  motion('punchBag',x+119,y+83,32,43,{bagW:16,bagH:28,chain:10,phase:0.6,speed:1.3});
  motion('punchBag',x+154,y+83,32,43,{bagW:16,bagH:28,chain:10,phase:2.1,speed:1.0});
  column(x+104,y+64,5,H-64,C.concrete);column(x+197,y+64,5,H-64,C.concrete);
  wideDoor(x+205,y+H-64,38,64,true);smallLight(x+218,y+61,10,9);
  rect(x+10,y+132,92,6,C.concrete);rect(x+111,y+132,84,6,C.concrete);
  column(x+1,y+26,7,H-26,C.blue);column(x+245,y+26,6,H-26,C.blue);
 }
 // 03 · CINE-TEATRO — Brazilian below-ground art-deco neighborhood venue.
 function cine(x,y){const W=300,H=186;
  body(x,y+26,W,H-26,C.cream);plaster(x+5,y+34,W-10,H-34);
  // Stepped parapet with equipment instead of skyline.
  body(x+74,y+15,152,25,C.cream);beam(x+72,y+13,156,7);
  beam(x+2,y+24,W-4,9);tank(x+15,y+5,40,18);grille(x+247,y+7,40,17);fanHousing(x+141,y+1,17);
  for(const px of [8,282]){column(x+px,y+33,10,H-33,C.concrete);rect(x+px+2,y+40,2,H-51,P.bronze[0]);}
  for(const px of [25,227]){bricks(x+px,y+38,48,53);window(x+px+7,y+44,34,34,{style:'curtain',split:2,frameColor:P.wood[7]});}
  box(x+86,y+35,128,38,P.wood[2],P.bronze[1]);rect(x+90,y+39,120,30,C.steelDark);
  // An abstract projector motif in the recessed upper level (no fixed film artwork).
  // A recognisable projection booth graphic with two reel drums and lens.
  box(x+130,y+49,35,15,C.steelDark,C.steel);rect(x+135,y+53,23,7,C.blue);rect(x+165,y+54,9,5,C.metal);rect(x+174,y+55,2,3,P.bronze[1]);
  for(const cx of [x+139,x+155]){for(let j=-6;j<=6;j++){let k=Math.floor(Math.sqrt(36-j*j));rect(cx-k,y+44+j,2*k+1,1,C.steelDark);if(k>2)rect(cx-k+1,y+44+j,2*k-1,1,C.metal)}rect(cx-1,y+43,3,3,C.steel);for(const dy of [-4,3])rect(cx-1,y+44+dy,2,2,C.d)}
  for(const px of [x+112,x+178]){rect(px,y+46,10,3,P.bronze[0]);rect(px+2,y+50,6,7,P.bronze[1]);}
  beam(x+75,y+75,150,6);plate(x+85,y+85,130,'CINE-TEATRO DA BAIXA',18);
  // Marquee, continuous undersurface and small warm bulbs; dynamic lights only.
  box(x+78,y+108,144,12,P.awning[1],P.brick[4]);rect(x+81,y+110,138,2,P.bronze[1]);
  for(let k=5;k<140;k+=9){rect(x+78+k,y+116,3,2,state.lights?C.filament:C.metal)}
  motion('marqueeBulbs',x+83,y+116,138,2,{step:9});
  if(state.lights){glow(x+105,y+118,26,.18);glow(x+150,y+118,31,.18);glow(x+195,y+118,26,.18)}
  tileBand(x+18,y+H-15,W-36,14);
  poster(x+28,y+112,40,54,0);poster(x+232,y+112,40,54,1);
  rect(x+23,y+169,50,3,P.concrete[1]);rect(x+227,y+169,50,3,P.concrete[1]);
  column(x+79,y+121,9,H-121,C.concrete);column(x+212,y+121,9,H-121,C.concrete);
  portal(x+92,y+124,116,62,P.wood[2]);
  smallLight(x+81,y+129,5,12);smallLight(x+215,y+129,5,12);
  rect(x+18,y+H-4,74,4,C.concrete);rect(x+208,y+H-4,74,4,C.concrete);
 }
 // 04 · BAR — copper and industrial surfaces, dense yet readable.
 function bar(x,y){const W=224,H=126;
  body(x,y+18,W,H-18,C.slate);bricks(x+5,y+25,W-10,H-25);seamPanel(x+5,y+25,W-10,42,P.greenPanel[0],P.greenPanel[1]);
  beam(x+2,y+15,W-4,10,C.blue);tank(x+13,y+2,42,13);grille(x+74,y+3,42,12);fanHousing(x+131,y+1,15);chimney(x+185,y+6,9);
  plate(x+47,y+31,130,'BAR DOS COLETORES',17);
  // Copper utility line with shutoff, kept above sign/doors.
  rect(x+10,y+53,W-20,4,P.copper[0]);rect(x+11,y+53,W-22,1,P.copper[2]);for(let k=20;k<W-20;k+=28){rect(x+k,y+52,4,6,C.metal)}
  showRoom(x+62,y+64,89,56,()=>{
   bottleRack(x+68,y+77,76,28,state.lights);
   rect(x+67,y+109,79,7,P.wood[1]);rect(x+66,y+108,81,2,P.wood[7]);
   for(const px of [x+79,x+116]){rect(px,y+103,5,5,P.tile[1]);rect(px+1,y+103,3,1,C.filament)}
  },{frame:P.wood[7],mullions:[44]});
  showRoom(x+158,y+64,48,56,()=>{
   rect(x+163,y+90,38,3,P.wood[7]);bench(x+164,y+104,36,11);
   rect(x+174,y+80,9,9,C.steelDark);rect(x+176,y+81,5,4,P.tank[2]);
  },{frame:P.wood[7]});
  awningBand(x+60,y+59,148,10,P.awning[4],P.awning[2],P.awning[5]); // over window only
  wideDoor(x+12,y+H-62,38,62,true);
  smallLight(x+53,y+78,6,13);
  column(x+2,y+26,7,H-26,C.concrete);pipe(x+215,y+26,H-26);
  rect(x+60,y+120,148,6,C.concrete);
 }
 // 05 · BOTECO FAMILIAR — warmer residential D04 plate, glazed tile and shutters.
 function boteco(x,y){const W=216,H=128;
  body(x,y+19,W,H-19,C.cream);plaster(x+4,y+25,W-8,H-25);bricks(x+4,y+89,W-8,H-89);
  beam(x+1,y+15,W-2,10);tank(x+14,y+2,42,13);grille(x+69,y+4,38,11);fanHousing(x+123,y+1,15);chimney(x+182,y+6,9);
  plate(x+43,y+31,130,'BOTECO FAMILIAR',17);
  // Narrow copper irrigation route powers the small cultivated window planter.
  rect(x+9,y+56,W-18,3,P.copper[2]);rect(x+10,y+56,W-20,1,P.bronze[0]);
  tileBand(x+4,y+H-14,W-8,13);
  showRoom(x+11,y+67,94,53,()=>{
   bottleRack(x+18,y+77,36,25,state.lights);
   rect(x+58,y+79,34,2,P.wood[7]);for(const px of [x+61,x+72,x+83]){rect(px,y+81,7,2,P.tile[1]);rect(px+2,y+83,3,2,P.tile[0])}
   rect(x+58,y+98,34,3,P.wood[7]);rect(x+72,y+101,4,12,P.wood[1]);rect(x+67,y+113,14,1,C.metal);
   for(const px of [x+58,x+86]){rect(px,y+105,7,3,P.wood[5]);rect(px+1,y+108,2,8,P.wood[1]);rect(px+4,y+108,2,8,P.wood[1])}
   rect(x+17,y+106,37,8,P.wood[1]);rect(x+16,y+104,39,2,P.wood[7]);
  },{frame:P.wood[2],mullions:[47]});
  showRoom(x+112,y+67,44,34,()=>{
   rect(x+118,y+81,32,3,P.wood[7]);rect(x+122,y+83,24,13,P.wood[1]);rect(x+127,y+79,11,3,P.tile[1]);
  },{frame:P.wood[2]});
  awningBand(x+9,y+59,149,10,P.awning[0],P.awning[2],P.awning[1]);
  // Captive artificial planter below the small window, with grow lamp and its irrigation pipe.
  box(x+112,y+101,44,20,C.steelDark,C.steel);
  rect(x+114,y+103,40,2,state.lights?P.hydro[0]:C.metal);
  rect(x+115,y+106,38,2,P.tank[1]);rect(x+115,y+107,1,8,P.tank[2]);
  for(let k=0;k<6;k++){const px=x+118+k*6;rect(px,y+111,4,5,P.hydro[3]);rect(px+1,y+109+(k%2),3,5,P.hydro[1]);rect(px+1,y+109+(k%2),2,1,P.hydro[2]);}
  rect(x+114,y+116,40,3,P.wood[4]);rect(x+115,y+116,38,1,P.wood[7]);
  motion('growGlow',x+134,y+103,20,17,{radius:17});motion('irrigation',x+117,y+108,34,4,{step:6});
  wideDoor(x+166,y+H-62,38,62,false);smallLight(x+160,y+78,5,12);
  column(x+2,y+26,6,H-26,C.concrete);pipe(x+209,y+26,H-26);
  rect(x+10,y+120,147,8,C.concrete);
 }
 return {arena,academia,cine,bar,boteco};
}
