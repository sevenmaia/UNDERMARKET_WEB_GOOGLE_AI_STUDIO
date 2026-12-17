import {PALETTE} from './palette.js';
// Dimensions proposed for visual audit; all in logical pixels (1×).
export const LOT4A_DEFS=Object.freeze([
 {id:'servico_publico_cofre',name:'Serviço Público e Cofre',district:'D03',floors:2,w:304,h:196,fn:'cofre',description:'Centro público de atendimento e setor blindado do cofre, com iluminação de reserva visual independente.'},
 {id:'consultorio_publico',name:'Consultório público',district:'D04',floors:1,w:240,h:144,fn:'consultorio',description:'Consultório de bairro, recepção visível, vidro fosco e entrada ampla.'},
 {id:'escola_nova_liberdade',name:'Escola Nova Liberdade',district:'D04',floors:2,w:324,h:188,fn:'escola',description:'Escola comunitária simples, salas de aula, pátio coberto e acesso principal; fora do D03.'},
 {id:'estacao_minitrem',name:'Estação do mini-trem',district:'D03',districts:['D03','D04'],floors:2,w:380,h:180,fn:'estacao',description:'Estação de trem adaptado de mineração, plataforma elevada ao fundo, acesso amplo e informação de destino.'},
 {id:'torre_elevador_d1_d7',name:'Torre de elevadores D1–D7',district:'D03',districts:['D01','D02','D03','D04','D05','D06','D07'],floors:6,w:194,h:396,fn:'torre',description:'Estrutura vertical reutilizável, poço mecânico visível e terminal de acesso, sem representar distância real entre distritos.'}
]);

export function createLot4AArchitecture(core){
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
 function stonePier(x,y,w,h){
  within(x,y,w,h,()=>{box(x,y,w,h,C.concrete,P.concrete[1]);rect(x+2,y+3,2,h-6,P.concrete[1]);
   for(let j=19;j<h-5;j+=23){rect(x+1,y+j,w-2,1,P.concrete[2]);rect(x+w-3,y+j,1,2,P.concrete[3])}
   rect(x+1,y+h-6,w-2,4,P.concrete[2]);rect(x+1,y+h-6,w-2,1,P.concrete[1]);
  })
 }
 function ductElbow(x,y,w,h){
  rect(x,y,w,6,C.steelDark);rect(x,y+1,w,3,C.metal);rect(x,y+1,w,1,C.steel);
  rect(x+w-6,y,6,h,C.steelDark);rect(x+w-5,y+1,3,h-1,C.metal);rect(x+w-5,y+1,1,h-1,C.steel);
  for(let k=12;k<w-8;k+=28){rect(x+k,y-1,3,8,C.steelDark);rect(x+k+1,y-1,1,8,C.steel)}
 }
 function classroom(x,y,w,h,lit=true){
  showRoom(x,y,w,h,()=>{
   // Blank chalk board, two inanimate desk rows. No people or fixed lettering.
   box(x+9,y+12,w-18,13,P.greenPanel[0],P.wood[7]);rect(x+12,y+14,w-24,8,P.hydro[3]);rect(x+14,y+23,w-28,1,P.wood[4]);
   for(let k=0;k<2;k++){const px=x+9+k*Math.floor((w-16)/2);sturdyDesk(px,y+h-18,Math.floor((w-22)/2),12)}
  },{frame:P.wood[7],warm:lit,mullions:[Math.floor(w/2)]})
 }
 function openBook(x,y,w,h){
  // stepped book pictogram, drawn in original pixel art
  within(x,y,w,h,()=>{
   rect(x+1,y+2,w-2,h-3,C.o);
   const half=Math.floor(w/2);
   for(let k=2;k<half;k++){const yy=y+3+Math.floor(k/5);rect(x+k,yy,1,h-yy+y-3,P.plaster[2]);rect(x+w-1-k,yy,1,h-yy+y-3,P.tile[0])}
   rect(x+half-1,y+4,2,h-6,P.wood[4]);for(let row=0;row<2;row++){rect(x+4,y+7+row*3,half-7,1,P.plaster[3]);rect(x+half+3,y+7+row*3,half-7,1,P.plaster[3])}
  })
 }
 function lightReserve(x,y,r,color,alpha=.18){state.lightSlots.push({x,y,r,color,alpha,alwaysOn:true})}
 // 01 · Civic office and vault. Public access and armored sector are visually distinct.
 function cofre(x,y){const W=304,H=196;
  body(x,y+22,W,H-22,C.slate);plaster(x+4,y+29,174,H-29);seamPanel(x+181,y+28,118,H-28,C.blue,C.blueHi);
  beam(x+2,y+18,W-4,11,C.blue);tank(x+17,y+2,45,16);grille(x+76,y+4,45,14);fanHousing(x+145,y+1,18);grille(x+206,y+3,38,15);fanHousing(x+264,y+1,18);
  // Institutional office: civic seal, two office windows, concrete piers.
  box(x+15,y+37,148,53,P.concrete[2],P.concrete[1]);shield(x+27,y+47,27,31);
  window(x+67,y+46,36,32,{style:'office',split:2,frameColor:C.steel});window(x+112,y+46,36,32,{style:'office',split:2,frameColor:C.steel});
  stonePier(x+3,y+29,10,H-29);stonePier(x+166,y+29,12,H-29);
  beam(x+13,y+94,153,6);plate(x+23,y+104,130,'SERVIÇO PÚBLICO',15);
  showRoom(x+16,y+131,91,57,()=>{
   cabinet(x+24,y+144,21,32);sturdyDesk(x+48,y+171,49,12,true);
  },{frame:C.metal,mullions:[43]});
  wideDoor(x+118,y+H-64,40,64,true);smallLight(x+131,y+123,12,8);
  rect(x+14,y+188,95,8,C.concrete);
  // Vault area is a sealed technical frontage. It is not a second public passage.
  metalBrace(x+181,y+29,9,H-29);metalBrace(x+290,y+29,9,H-29);
  serverRack(x+197,y+43,38,39,true);serverRack(x+244,y+43,38,39,true);
  plate(x+203,y+92,72,'COFRE',16);
  box(x+197,y+117,86,71,C.steelDark,C.steel);
  // Reinforced door with round lock symbol: a decorative closed panel, no doorRect.
  box(x+202,y+121,76,62,C.metal,C.steel);rect(x+205,y+125,70,52,C.blue);rect(x+205,y+125,70,1,C.steel);
  const cx=x+240,cy=y+152,r=18;
  for(let j=-r;j<=r;j++){let k=Math.floor(Math.sqrt(r*r-j*j));rect(cx-k,cy+j,k*2+1,1,C.steelDark);if(k>2)rect(cx-k+2,cy+j,k*2-3,1,C.metal)}
  rect(cx-2,cy-13,4,26,C.steel);rect(cx-13,cy-2,26,4,C.steel);rect(cx-4,cy-4,8,8,C.steelDark);rect(cx-2,cy-2,4,4,P.bronze[1]);
  for(const px of [x+208,x+270])for(const py of [y+130,y+172]){rect(px,py,3,3,C.steelDark);rect(px,py,1,1,C.steel)}
  // Dedicated backup indicators are present even in the general outage preview.
  box(x+267,y+111,13,6,C.steelDark,C.steel);rect(x+269,y+113,3,2,P.hydro[0]);rect(x+275,y+113,3,2,P.cyan[0]);
  lightReserve(x+216,y+52,24,P.cyan[0],.16);lightReserve(x+264,y+52,24,P.cyan[0],.16);lightReserve(x+274,y+114,15,P.hydro[0],.12);
  rect(x+195,y+189,90,4,C.steelDark);for(let j=0;j<88;j+=12)rect(x+196+j,y+190,5,1,P.bronze[0]);
 }
 // 02 · Neighborhood clinic. Privacy glazing and clean structural base.
 function consultorio(x,y){const W=240,H=144;
  body(x,y+20,W,H-20,C.pale);plaster(x+5,y+27,W-10,H-27);
  beam(x+2,y+16,W-4,12);grille(x+12,y+4,43,12);tank(x+70,y+2,42,14);fanHousing(x+137,y+1,16);grille(x+172,y+4,53,12);
  seamlessClinic();
  function seamlessClinic(){
   rect(x+6,y+32,W-12,31,P.greenPanel[0]);rect(x+6,y+32,W-12,2,P.greenPanel[1]);
   crossIcon(x+14,y+35,23,P.cyan[0]);plate(x+55,y+36,130,'CONSULTÓRIO PÚBLICO',17);
   rect(x+199,y+42,26,2,C.steelDark);rect(x+199,y+42,11,2,state.lights?P.cyan[0]:C.steel);
   beam(x+5,y+63,W-10,7);
  }
  tileBand(x+5,y+H-14,W-10,13);
  // Two disjoint bays, open reception and private frosted pane.
  showRoom(x+12,y+76,83,60,()=>{
   cabinet(x+19,y+90,24,34,C.blue);sturdyDesk(x+49,y+118,39,14,true);
   rect(x+51,y+96,25,2,P.plaster[1]);
  },{frame:C.metal,mullions:[40],warm:false});
  const dX=x+100;wideDoor(dX,y+H-64,40,64,true);smallLight(x+113,y+72,13,6,P.cyan[2]);
  frosted(x+146,y+76,82,60);
  stonePier(x+2,y+71,7,H-71);stonePier(x+233,y+71,6,H-71);
  rect(x+10,y+136,87,8,C.concrete);rect(x+145,y+136,85,8,C.concrete);
 }
 // 03 · Simple community school. Plaster, brick, chalkboards, and a covered access.
 function escola(x,y){const W=324,H=188;
  body(x,y+18,W,H-18,C.cream);bricks(x+5,y+25,W-10,62);plaster(x+5,y+87,W-10,H-87);
  beam(x+2,y+15,W-4,10);tank(x+15,y+2,45,13);grille(x+84,y+4,45,11);fanHousing(x+151,y+1,16);tank(x+220,y+2,43,13);grille(x+278,y+4,36,11);
  for(const [px,lit] of [[16,true],[92,true],[169,false],[245,true]]){
   stonePier(x+px-6,y+29,6,55);window(x+px,y+35,62,40,{style:'curtain',lit,split:3,frameColor:P.wood[7]});
   rect(x+px-2,y+76,66,3,P.concrete[1]);
  }
  beam(x+4,y+83,W-8,7);
  plate(x+97,y+94,130,'ESCOLA NOVA LIBERDADE',17);
  openBook(x+29,y+94,32,18);openBook(x+263,y+94,32,18);
  rect(x+12,y+114,W-24,3,P.greenPanel[0]);rect(x+12,y+115,W-24,1,P.greenPanel[1]);
  tileBand(x+6,y+H-13,W-12,12);
  classroom(x+16,y+122,99,58,true);classroom(x+209,y+122,99,58,true);
  stonePier(x+119,y+119,8,H-119);stonePier(x+197,y+119,8,H-119);
  portal(x+133,y+124,58,64,P.wood[2]);
  smallLight(x+121,y+123,5,12);smallLight(x+199,y+123,5,12);
  rect(x+14,y+180,103,8,C.concrete);rect(x+207,y+180,103,8,C.concrete);stonePier(x+2,y+28,8,H-28);stonePier(x+314,y+28,8,H-28);
 }
 // 04 · Station. Elevated distant train is dynamic and constrained to the track slot.
 function estacao(x,y){const W=380,H=180;
  body(x,y+19,W,H-19,C.slate);seamPanel(x+5,y+24,W-10,H-24,C.blue,C.blueHi);
  beam(x+2,y+15,W-4,11,C.blue);tank(x+18,y+2,53,13);grille(x+94,y+3,54,12);fanHousing(x+178,y+1,16);grille(x+228,y+3,58,12);tank(x+316,y+2,44,13);
  // Steel framed station platform. Rail and car are not in the playable walking plane.
  box(x+10,y+31,W-20,54,C.steelDark,C.steel);rect(x+14,y+35,W-28,46,C.d);
  for(let px=20;px<W-25;px+=68){rect(x+px,y+35,4,46,C.steelDark);rect(x+px+1,y+35,1,46,C.metal)}
  rect(x+15,y+38,W-30,3,C.steelDark);
  for(let px=26;px<W-30;px+=60)rect(x+px,y+39,28,1,state.lights?C.filament:C.metal);
  // Car animation is clipped to x14..366 y45..77; rail/pillars below stay static.
  motion('miniTrain',x+14,y+45,W-28,31,{speed:30});
  rect(x+13,y+77,W-26,3,C.metal);rect(x+13,y+77,W-26,1,C.steel);
  for(let px=22;px<W-20;px+=16){rect(x+px,y+80,5,2,C.steelDark)}
  beam(x+4,y+86,W-8,8,C.blue);
  plate(x+125,y+98,130,'ESTAÇÃO MINI-TREM',16);
  plate(x+23,y+98,80,'D03 · D04',14);
  plate(x+278,y+98,77,'PLATAFORMA',14);
  metalBrace(x+3,y+27,8,H-27);metalBrace(x+369,y+27,8,H-27);
  showRoom(x+17,y+121,103,51,()=>{
   sturdyDesk(x+25,y+156,77,12,true);rect(x+85,y+142,25,10,C.steelDark);rect(x+88,y+145,19,2,state.lights?P.cyan[0]:C.metal);
  },{warm:false,frame:C.metal,mullions:[51]});
  metalBrace(x+124,y+116,10,H-116);metalBrace(x+246,y+116,10,H-116);
  portal(x+139,y+116,102,64,C.blue);smallLight(x+126,y+120,5,12);smallLight(x+248,y+120,5,12);
  showRoom(x+260,y+121,103,51,()=>{
   rect(x+270,y+136,82,6,C.steelDark);for(let k=0;k<3;k++)rect(x+276+k*24,y+137,15,1,state.lights?P.cyan[0]:C.metal);
   rect(x+270,y+154,82,3,P.wood[7]);for(let k=0;k<3;k++){rect(x+273+k*27,y+157,3,10,C.steelDark);rect(x+294+k*27,y+157,3,10,C.steelDark)}
  },{warm:false,frame:C.metal,mullions:[51]});
  rect(x+15,y+172,107,8,C.concrete);rect(x+258,y+172,107,8,C.concrete);
 }
 // 05 · Elevator tower. Six visual mechanical sections, not literal seven districts.
 function torre(x,y){const W=194,H=396;
  body(x,y+16,W,H-16,C.slate);
  seamPanel(x+6,y+22,34,H-22,C.blue,C.blueHi);seamPanel(x+154,y+22,34,H-22,C.blue,C.blueHi);
  beam(x+1,y+13,W-2,10,C.blue);grille(x+12,y+2,36,11);fanHousing(x+88,y+1,13);grille(x+146,y+2,35,11);
  metalBrace(x+2,y+24,10,H-24);metalBrace(x+182,y+24,10,H-24);
  // Central mechanical shaft with dark recess and rails. No open sky.
  box(x+42,y+25,110,270,C.steelDark,C.steel);
  rect(x+46,y+29,102,261,C.d);
  for(let j=44;j<286;j+=42){rect(x+47,y+j,100,3,C.steelDark);rect(x+47,y+j,100,1,C.metal)}
  // Moving cabin in a clipped upper slot, with foreground rails repainted by the dynamic renderer.
  motion('liftCar',x+49,y+34,96,250,{speed:.55});
  rect(x+45,y+29,3,261,C.steel);rect(x+146,y+29,3,261,C.steel);
  for(const px of [15,161]){ductElbow(x+px,y+35,17,250);for(let j=58;j<280;j+=42){box(x+px,y+j,17,19,C.steelDark,C.steel);rect(x+px+4,y+j+5,8,7,state.lights?C.slate:C.steelDark);rect(x+px+4,y+j+5,8,1,C.metal)}}
  beam(x+7,y+295,W-14,8,C.blue);
  plate(x+32,y+307,130,'ELEVADOR D1–D7',16);
  // Bottom terminal: separately editable current floor and seven segment indicators.
  const doorX=x+55;wideLift();
  function wideLift(){
   const dy=y+H-68,w=84,h=68;
   state.doorRects.push({id:'door_'+(state.doorRects.length+1),x:doorX,y:dy,w,h,kind:'lift',clearW:w-8,clearH:h-6});
   box(doorX,dy,w,h,C.blue,C.steel);rect(doorX+4,dy+4,w-8,h-6,C.steelDark);
   rect(doorX+5,dy+5,(w-12)/2,h-8,C.blue);rect(doorX+Math.floor(w/2)+1,dy+5,(w-12)/2,h-8,C.blue);
   for(let k=0;k<2;k++){const px=doorX+5+k*Math.floor(w/2);rect(px,dy+6,2,h-10,C.steel);rect(px+3,dy+8,4,h-13,C.blueHi)}
   rect(doorX+Math.floor(w/2)-1,dy+4,2,h-6,C.o);rect(doorX+4,dy+h-2,w-8,1,C.concrete);
   rect(doorX+7,dy+7,w-14,2,state.lights?C.filament:C.metal);
  }
  box(x+15,y+334,32,52,C.steelDark,C.steel);
  rect(x+18,y+337,26,15,C.d);signSlot(x+18,y+337,26,15,'D03',P.cyan[0]);
  for(let k=0;k<7;k++){const px=x+20+(k%2)*12,py=y+356+Math.floor(k/2)*7;rect(px,py,7,4,C.metal)}
  motion('liftIndicators',x+20,y+356,19,25,{});
  box(x+147,y+347,27,34,C.steelDark,C.steel);
  rect(x+151,y+351,19,10,C.d);rect(x+153,y+353,15,2,state.lights?P.cyan[0]:C.steelDark);
  for(const py of [y+366,y+373]){rect(x+156,py,8,4,C.metal);rect(x+157,py,6,1,C.steel)}
  smallLight(x+47,y+343,5,14);smallLight(x+142,y+343,5,14);
  if(state.lights)glow(x+97,y+337,31,.2);
  rect(x+10,y+H-5,43,5,C.concrete);rect(x+141,y+H-5,42,5,C.concrete);
 }
 return {cofre,consultorio,escola,estacao,torre};
}
