import {PALETTE} from './palette.js';
// Nominal dimensions 1×, proposed for visual approval.
export const LOT4B_DEFS=Object.freeze([
 {id:'conselho_administrativo',name:'Conselho Administrativo',district:'D02',floors:4,w:344,h:282,fn:'conselho',description:'Sede cívica alta dos distritos superiores, concreto claro, esquadrias de latão e salão central.'},
 {id:'hospital_distrito5',name:'Hospital do Distrito 5',district:'D05',floors:4,w:360,h:296,fn:'hospital',description:'Hospital de grande porte com recepção, ala privativa e entrada de emergência independente.'},
 {id:'delegacia_seguranca_d5',name:'Delegacia de Segurança',district:'D05',floors:3,w:300,h:224,fn:'delegacia',description:'Posto de segurança distrital, estrutura reforçada, recepção e ala de serviço fechada.'},
 {id:'central_rede_d5',name:'Central de Rede Local',district:'D05',floors:2,w:330,h:250,fn:'centralRede',description:'Centro visual de distribuição da intranet subterrânea, torres de rádio internas, cabos suspensos e monitores.'},
 {id:'edificio_servidores_d5',name:'Centro de Servidores',district:'D05',floors:3,w:320,h:226,fn:'servidores',description:'Edifício dedicado a computação, refrigeração e racks de servidores.'},
 {id:'laboratorio_pesquisa_d5',name:'Laboratório de Pesquisa Aplicada',district:'D05',floors:2,w:292,h:208,fn:'labAplicada',description:'Pesquisa de materiais e energia, equipamentos inanimados de bancada, controles e câmaras de ensaio.'},
 {id:'laboratorio_bioagua_d5',name:'Laboratório de Água e Biologia',district:'D05',floors:2,w:304,h:190,fn:'labBioagua',description:'Pesquisa ambiental e de alimentos com cultivo controlado, iluminação artificial, irrigação e reservatórios de água.'}
]);

export function createLot4BArchitecture(core){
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
 // — Additional district-specific building components —
 function bronzeLine(x,y,w){rect(x,y,w,3,C.steelDark);rect(x+1,y+1,w-2,1,P.bronze[1])}
 function longSign(x,y,w,text1,text2){
  // A single frame, two independently editable and uniformly blank fields.
  box(x-2,y-2,w+4,35,C.steelDark,C.steel);
  rect(x,y,w,15,C.d);rect(x,y+16,w,14,C.d);rect(x,y+15,w,1,C.steelDark);
  for(const px of [x-1,x+w])for(const py of [y-1,y+30])rect(px,py,1,1,P.bronze[1]);
  signSlot(x,y,w,15,text1,P.amber[2]);signSlot(x,y+16,w,14,text2,P.amber[2])
 }
 function glassOffice(x,y,w,h,mode='office',lit=true){
  window(x,y,w,h,{style:mode,lit,split:Math.max(2,Math.floor(w/25)),frameColor:P.bronze[1]})
 }
 function windowBand(x,y,w,h,lit=true){
  within(x,y,w,h,()=>{
   box(x,y,w,h,C.blue,C.steel);rect(x+3,y+3,w-6,h-6,lit&&state.lights?P.tile[1]:C.slate);
   rect(x+4,y+4,w-8,2,lit&&state.lights?P.plaster[2]:C.steelDark);
   const span=Math.floor((w-7)/3);
   for(let k=0;k<3;k++){const px=x+4+k*span;rect(px,y+8,span-2,h-14,lit&&state.lights?P.tile[0]:C.blue);rect(px+2,y+8,2,h-14,lit&&state.lights?P.plaster[1]:C.slate);rect(px+span-2,y+3,2,h-6,C.steelDark)}
   rect(x+3,y+h-4,w-6,2,C.blue);
  })
 }
 function cable(x1,y1,x2,y2,sag=8,col=P.steel[3],thick=2){
  const n=Math.max(1,Math.abs(x2-x1),Math.abs(y2-y1));
  for(let i=0;i<=n;i++){const t=i/n,xx=Math.round(x1+(x2-x1)*t),yy=Math.round(y1+(y2-y1)*t+Math.sin(Math.PI*t)*sag);rect(xx,yy,1,thick,col)}
 }
 function commMast(x,y,w,h){
  // Repeater lattice wholly inside the subterranean gallery. No exterior sky.
  within(x,y,w,h,()=>{
   rect(x+2,y+2,3,h-5,C.steelDark);rect(x+w-5,y+2,3,h-5,C.steelDark);
   rect(x+3,y+3,1,h-7,C.steel);rect(x+w-4,y+3,1,h-7,C.steel);
   for(let j=6;j<h-6;j+=14){
    rect(x+2,y+j,w-4,2,C.metal);
    for(let k=0;k<w-8;k++){const py=y+j+3+Math.round(k*10/Math.max(1,w-9));rect(x+4+k,py,1,2,C.steelDark);rect(x+4+k,py,1,1,C.steel)}
   }
   rect(x,y+h-4,w,4,C.steelDark);rect(x+1,y+h-4,w-2,1,C.steel);
   rect(x+Math.floor(w/2)-2,y,4,7,C.steelDark);rect(x+Math.floor(w/2)-1,y+1,2,3,state.lights?P.coral[0]:C.metal);
  });
  motion('terminalBlink',x+Math.floor(w/2)-1,y+1,2,3,{speed:1.1,color:P.coral[0]});
 }
 function antennaPanel(x,y,w,h){box(x,y,w,h,C.steelDark,C.steel);rect(x+3,y+3,w-6,h-6,C.blue);for(let j=4;j<h-4;j+=5)rect(x+4,y+j,w-8,1,C.steel);rect(x+2,y+h-3,w-4,1,C.steelDark)}
 function monitorPanel(x,y,w,h){
  box(x,y,w,h,C.steelDark,C.steel);rect(x+3,y+3,w-6,h-6,state.lights?P.tank[1]:C.slate);
  rect(x+4,y+4,w-8,1,state.lights?P.cyan[2]:C.metal);
  for(let j=8;j<h-3;j+=5){rect(x+5,y+j,Math.min(w-10,6+(j*3)%Math.max(1,w-10)),1,state.lights?P.cyan[0]:C.metal)}
  motion('terminalBlink',x+4,y+4,w-8,1,{speed:.8,color:P.cyan[3]})
 }
 function labContents(x,y,w,h,mode){
  within(x,y,w,h,()=>{
   const top=y+10,foot=y+h-13;
   // Bench and transparent generic equipment silhouettes; no real procedures.
   sturdyDesk(x+4,foot,w-8,12);
   if(mode==='materials'){
    box(x+7,foot-21,28,20,C.steelDark,C.steel);rect(x+11,foot-18,20,11,C.blue);rect(x+14,foot-16,10,6,state.lights?C.cyan:C.slate);
    for(let k=0;k<3;k++){const px=x+41+k*13;box(px,foot-12,10,11,C.metal,C.steel);rect(px+2,foot-10,6,3,P.bronze[1])}
   }else{
    for(let k=0;k<4;k++){const px=x+9+k*13,hh=9+(k%3)*3;rect(px+3,foot-hh-2,4,3,C.steelDark);box(px+1,foot-hh,8,hh,P.tank[1],P.tank[2]);rect(px+3,foot-hh+Math.floor(hh*.55),4,Math.floor(hh*.45)-1,k%2?P.hydro[1]:P.cyan[1]);rect(px+2,foot-hh+2,1,6,P.tile[0])}
    box(x+w-22,foot-19,15,17,C.steelDark,C.steel);rect(x+w-19,foot-16,9,8,state.lights?P.cyan[0]:C.steelDark)
   }
   rect(x+6,top,w-12,2,C.steelDark);rect(x+8,top+1,w-16,1,state.lights?C.filament:C.metal);
  })
 }
 function cultivation(x,y,w,h){
  within(x,y,w,h,()=>{
   box(x,y,w,h,C.steelDark,C.steel);rect(x+3,y+3,w-6,h-6,C.d);
   const bands=2,span=Math.floor((h-8)/bands);
   for(let row=0;row<bands;row++){
    const yy=y+4+row*span;
    rect(x+5,yy,w-10,2,state.lights?P.cyan[2]:C.metal);
    rect(x+5,yy+4,w-10,2,P.tank[1]);
    for(let k=7;k<w-10;k+=9){
     const py=yy+span-6;
     rect(x+k,py-6,7,7,P.hydro[3]);rect(x+k+2,py-9+(k%3),4,9,P.hydro[1]);rect(x+k+1,py-6,2,3,P.hydro[2]);rect(x+k+4,py-8,2,3,P.hydro[2]);
     rect(x+k-1,py,9,3,P.wood[4]);rect(x+k,py,7,1,P.wood[7])
    }
    rect(x+4,yy+span-2,w-8,2,C.steel);
    motion('irrigation',x+7,yy+6,w-14,4,{step:9});
    if(state.lights)state.lightSlots.push({x:x+Math.floor(w/2),y:yy+4,r:Math.min(30,Math.floor(w/2)),color:P.cyan[2],alpha:.16})
   }
   rect(x+Math.floor(w/2)-1,y+3,2,h-6,C.steelDark);
  })
 }
 function waterTank(x,y,w,h){
  box(x,y,w,h,C.steelDark,C.steel);
  rect(x+4,y+4,w-8,h-8,P.tank[0]);rect(x+5,y+Math.floor(h/3),w-10,2,P.tank[2]);rect(x+5,y+Math.floor(h/3)+2,w-10,h-Math.floor(h/3)-7,P.tank[1]);
  rect(x+6,y+5,1,h-10,P.tank[2]);rect(x+w-8,y+6,1,h-12,C.steel);
  motion('waterBubbles',x+7,y+Math.floor(h/3)+3,w-14,h-Math.floor(h/3)-9,{speed:.55});
  rect(x+3,y+h-5,w-6,2,C.metal);if(state.lights)glow(x+Math.floor(w/2),y+8,19,.13)
 }
 // 01 · Council in D02, tall formal stone facade with brass and a civic entrance.
 function conselho(x,y){const W=344,H=282;
  body(x,y+22,W,H-22,C.cream);plaster(x+6,y+30,W-12,H-30);
  // Crown, inner roof, and technical equipment; never a skyline.
  body(x+101,y+13,142,25,P.concrete[1]);beam(x+99,y+11,146,8);
  beam(x+2,y+22,W-4,11);tank(x+17,y+4,49,18);grille(x+82,y+7,32,14);fanHousing(x+163,y+1,16);grille(x+237,y+4,34,17);tank(x+278,y+4,49,18);
  // Tall stone pilasters articulate the upper storeys.
  for(const px of [7,71,135,203,267,327])stonePier(x+px,y+35,10,153);
  for(let floor=0;floor<3;floor++){
   const yy=y+38+floor*50;
   for(const [i,px] of [21,85,149,217,281].entries()){
    glassOffice(x+px,yy,42,35,floor===1?'office':'curtain',!(i===3&&floor===2));
    rect(x+px-2,yy+36,46,2,P.concrete[1]);bronzeLine(x+px,yy+39,42);
   }
   beam(x+6,yy+43,W-12,5);
  }
  // Public lobby floor, laid out symmetrically around its central passage.
  stonePier(x+4,y+190,10,H-190);stonePier(x+330,y+190,10,H-190);
  shield(x+30,y+192,24,27);shield(x+289,y+192,24,27);
  plate(x+107,y+192,130,'CONSELHO ADMINISTRATIVO',17);
  tileBand(x+14,y+H-10,W-28,9);
  showRoom(x+18,y+223,99,51,()=>{sturdyDesk(x+27,y+257,79,13,true)},{frame:P.bronze[1],mullions:[49]});
  showRoom(x+227,y+223,99,51,()=>{sturdyDesk(x+237,y+257,79,13,false)},{frame:P.bronze[1],mullions:[49]});
  stonePier(x+119,y+217,9,H-217);stonePier(x+216,y+217,9,H-217);
  portal(x+130,y+H-69,84,69,P.wood[2]);
  smallLight(x+121,y+221,5,14);smallLight(x+219,y+221,5,14);
  rect(x+17,y+274,101,8,C.concrete);rect(x+226,y+274,101,8,C.concrete);
 }
 // 02 · Hospital, two access points. Privacy windows and broad treatment block.
 function hospital(x,y){const W=360,H=296;
  body(x,y+22,W,H-22,C.pale);plaster(x+5,y+30,W-10,H-30);
  beam(x+2,y+20,W-4,10);grille(x+16,y+4,61,16);tank(x+94,y+3,50,17);fanHousing(x+173,y+1,19);grille(x+214,y+4,58,16);tank(x+291,y+3,51,17);
  for(const px of [6,120,232,347])stonePier(x+px,y+31,7,166);
  for(let floor=0;floor<3;floor++){
   const yy=y+37+floor*53;
   for(const [i,px] of [18,72,132,186,244,298].entries())windowBand(x+px,yy,44,34,!(floor===1&&i===4));
   rect(x+13,yy+37,W-26,4,P.greenPanel[0]);rect(x+14,yy+37,W-28,1,P.greenPanel[1]);beam(x+5,yy+44,W-10,6);
  }
  rect(x+5,y+194,W-10,31,P.greenPanel[0]);rect(x+5,y+194,W-10,2,P.greenPanel[1]);
  crossIcon(x+17,y+199,19,P.cyan[0]);plate(x+96,y+199,130,'HOSPITAL D05',18);plate(x+265,y+200,80,'EMERGÊNCIA',15);
  beam(x+6,y+225,W-12,5);
  showRoom(x+14,y+234,94,54,()=>{cabinet(x+21,y+245,22,33);sturdyDesk(x+48,y+275,50,11,true)},{warm:false,frame:C.metal,mullions:[45]});
  portal(x+119,y+H-66,104,66,C.blue);
  frosted(x+237,y+236,28,53);wideDoor(x+280,y+H-64,46,64,true);
  smallLight(x+111,y+238,5,13,P.cyan[2]);smallLight(x+271,y+237,6,13,P.coral[0]);
  tileBand(x+13,y+H-7,96,6);tileBand(x+232,y+H-7,36,6);
  stonePier(x+2,y+231,8,H-231);stonePier(x+351,y+231,7,H-231);rect(x+14,y+288,94,8,C.concrete);
  rect(x+330,y+234,20,62,C.concrete);grille(x+333,y+246,14,33);
 }
 // 03 · D05 security post, visually fortified but no real security procedure or equipment.
 function delegacia(x,y){const W=300,H=224;
  body(x,y+20,W,H-20,C.slate);seamPanel(x+6,y+27,W-12,H-27,C.blue,C.blueHi);
  beam(x+2,y+16,W-4,11,C.blue);grille(x+12,y+3,45,13);fanHousing(x+75,y+1,15);tank(x+112,y+2,43,14);grille(x+182,y+4,39,12);fanHousing(x+255,y+1,15);
  for(const px of [4,92,200,287])metalBrace(x+px,y+30,9,107);
  for(let i=0;i<2;i++){
   const yy=y+38+i*49;
   for(const px of [19,107,163,216]){box(x+px,yy,45,30,C.steelDark,C.steel);window(x+px+4,yy+3,37,24,{lit:i===0&&px!==163,style:'office',split:2,frameColor:C.steel});}
   beam(x+12,yy+35,W-24,5,C.blue)
  }
  shield(x+22,y+140,24,22);plate(x+85,y+140,130,'DELEGACIA DE SEGURANÇA',17);
  showRoom(x+14,y+166,79,51,()=>{cabinet(x+21,y+177,21,33);sturdyDesk(x+46,y+202,39,12,true)},{warm:false,mullions:[38]});
  metalBrace(x+95,y+163,9,H-163);metalBrace(x+195,y+163,9,H-163);
  portal(x+111,y+H-64,78,64,C.blue);
  // An intentionally closed service panel, not registered as a pedestrian entry.
  box(x+211,y+164,75,56,C.steelDark,C.steel);
  for(let j=5;j<53;j+=5){rect(x+215,y+164+j,67,3,C.blue);rect(x+215,y+164+j,67,1,C.steel)}
  rect(x+240,y+208,18,3,C.metal);
  smallLight(x+96,y+169,6,13);smallLight(x+197,y+169,5,13);
  for(let n=0;n<74;n+=12){rect(x+211+n,y+H-3,5,1,P.bronze[0]);rect(x+212+n,y+H-2,5,1,P.bronze[0])}
  rect(x+13,y+217,81,7,C.concrete);column(x+2,y+139,9,H-139,C.blue);column(x+289,y+139,9,H-139,C.blue);
 }
 // 04 · Network distribution. Visible repeater towers and bundled overhead cable.
 function centralRede(x,y){const W=330,H=250;
  body(x,y+83,W,H-83,C.slate);seamPanel(x+5,y+90,W-10,H-90,C.blue,C.blueHi);
  // Roof platforms, two lattice masts and interconnected cable runs.
  beam(x+2,y+79,W-4,12,C.blue);
  metalBrace(x+24,y+66,62,13);metalBrace(x+241,y+66,64,13);
  commMast(x+37,y+3,33,75);commMast(x+256,y+10,30,68);
  antennaPanel(x+20,y+18,24,19);antennaPanel(x+279,y+24,24,20);
  rect(x+29,y+37,4,27,C.steelDark);rect(x+294,y+44,4,20,C.steelDark);
  cable(x+55,y+15,x+270,y+22,19,P.steel[3],2);
  cable(x+54,y+21,x+271,y+28,21,P.copper[2],2);
  cable(x+68,y+42,x+257,y+45,12,P.steel[1],1);
  // Junction equipment in the roof recess, with cable routes terminating on the facade.
  box(x+119,y+57,90,22,C.steelDark,C.steel);grille(x+123,y+60,40,16);fanHousing(x+178,y+58,19);
  cable(x+53,y+43,x+137,y+60,10,P.steel[3],2);cable(x+271,y+47,x+192,y+60,8,P.copper[2],2);
  duct(x+13,y+91,W-26,6);
  // Network operations room is different from the dedicated computation racks.
  for(const px of [16,116,216]){
   showRoom(x+px,y+104,95,53,()=>{
    for(let k=0;k<3;k++)monitorPanel(x+px+7+k*27,y+119,23,15);
    sturdyDesk(x+px+8,y+140,79,10)
   },{warm:false,frame:C.metal,mullions:[46]})
  }
  beam(x+5,y+159,W-10,6,C.blue);
  plate(x+100,y+169,130,'CENTRAL DE REDE LOCAL',17);
  showRoom(x+15,y+193,97,51,()=>{monitorPanel(x+25,y+209,42,20);cabinet(x+75,y+206,25,28)},{frame:C.metal,warm:false});
  portal(x+125,y+H-62,80,62,C.blue);
  showRoom(x+218,y+193,97,51,()=>{cabinet(x+226,y+207,33,27);monitorPanel(x+271,y+209,34,19)},{frame:C.metal,warm:false});
  metalBrace(x+114,y+188,8,H-188);metalBrace(x+208,y+188,8,H-188);rect(x+14,y+244,99,6,C.concrete);rect(x+217,y+244,99,6,C.concrete);
  column(x+2,y+93,9,H-93,C.blue);column(x+319,y+93,9,H-93,C.blue);
 }
 // 05 · Dedicated server building: active cooling, high visible rack density.
 function servidores(x,y){const W=320,H=226;
  body(x,y+27,W,H-27,C.slate);seamPanel(x+5,y+32,W-10,H-32,C.blue,C.blueHi);
  beam(x+2,y+22,W-4,11,C.blue);
  // oversized rooftop cooling assemblies, matching subterranean mechanical vocabulary
  box(x+13,y+2,80,20,C.steelDark,C.steel);grille(x+17,y+5,72,15);
  fanHousing(x+111,y+1,21);fanHousing(x+184,y+1,21);
  box(x+226,y+2,80,20,C.steelDark,C.steel);grille(x+230,y+5,72,15);
  for(const px of [13,251]){box(x+px,y+42,56,56,C.steelDark,C.steel);fanHousing(x+px+5,y+47,46)}
  // Thick copper return lines, all in the building silhouette.
  ductElbow(x+75,y+42,28,60);ductElbow(x+217,y+42,25,60);
  box(x+111,y+42,98,56,C.steelDark,C.steel);for(let j=5;j<50;j+=5){rect(x+116,y+42+j,88,2,C.metal);rect(x+117,y+42+j,86,1,C.steel)}
  beam(x+5,y+103,W-10,7,C.blue);
  // Upper equipment bays: rack units with independent LED animation.
  for(const px of [15,91,167,243]){
   box(x+px,y+113,62,28,C.steelDark,C.steel);
   serverRack(x+px+4,y+116,24,22);serverRack(x+px+33,y+116,24,22);
  }
  plate(x+95,y+145,130,'CENTRO DE SERVIDORES',16);
  showRoom(x+13,y+184,104,36,()=>{for(let k=0;k<3;k++)serverRack(x+19+k*31,y+193,25,22)},{warm:false,mullions:[51]});
  portal(x+130,y+H-62,60,62,C.blue);
  showRoom(x+203,y+184,104,36,()=>{for(let k=0;k<3;k++)serverRack(x+209+k*31,y+193,25,22)},{warm:false,mullions:[51]});
  metalBrace(x+119,y+181,8,H-181);metalBrace(x+193,y+181,8,H-181);rect(x+13,y+220,104,6,C.concrete);rect(x+203,y+220,104,6,C.concrete);
  column(x+2,y+33,8,H-33,C.blue);column(x+310,y+33,8,H-33,C.blue);
 }
 // 06 · Applied research: industrial materials and energy (non-operational visual equipment).
 function labAplicada(x,y){const W=292,H=208;
  body(x,y+23,W,H-23,C.slate);seamPanel(x+5,y+29,W-10,H-29,C.blue,C.blueHi);
  beam(x+2,y+18,W-4,11,C.blue);tank(x+16,y+2,43,16);grille(x+76,y+4,40,14);fanHousing(x+135,y+1,17);grille(x+172,y+4,44,14);tank(x+238,y+2,40,16);
  showRoom(x+12,y+38,130,67,()=>{labContents(x+19,y+44,116,55,'materials')},{warm:false,mullions:[64]});
  showRoom(x+150,y+38,130,67,()=>{labContents(x+157,y+44,116,55,'materials')},{warm:false,mullions:[64]});
  beam(x+4,y+110,W-8,7,C.blue);
  plate(x+81,y+122,130,'LAB. PESQUISA APLICADA',17);
  showRoom(x+12,y+148,104,54,()=>{labContents(x+18,y+151,92,47,'materials')},{warm:false,frame:C.metal});
  wideDoor(x+125,y+H-64,42,64,true);smallLight(x+140,y+139,12,4,P.cyan[0]);
  showRoom(x+176,y+148,104,54,()=>{labContents(x+181,y+151,92,47,'samples')},{warm:false,frame:C.metal});
  metalBrace(x+118,y+144,5,H-144);metalBrace(x+169,y+144,5,H-144);
  rect(x+10,y+202,108,6,C.concrete);rect(x+174,y+202,108,6,C.concrete);column(x+2,y+31,8,H-31,C.blue);column(x+282,y+31,8,H-31,C.blue);
 }
 // 07 · Water and food research. Indoor artificially lit, irrigated cultivation.
 function labBioagua(x,y){const W=304,H=190;
  body(x,y+20,W,H-20,C.slate);seamPanel(x+5,y+26,W-10,H-26,P.greenPanel[0],P.greenPanel[1]);
  beam(x+2,y+16,W-4,11,C.blue);tank(x+15,y+2,49,14);grille(x+80,y+4,48,12);fanHousing(x+148,y+1,15);tank(x+182,y+2,48,14);grille(x+251,y+4,41,12);
  cultivation(x+13,y+34,134,69);cultivation(x+157,y+34,134,69);
  duct(x+12,y+104,W-24,5);
  plate(x+87,y+111,130,'LAB. ÁGUA E BIOLOGIA',15);
  // Two enclosed research displays at sides; main opening remains clear.
  waterTank(x+13,y+135,49,49);waterTank(x+68,y+135,45,49);
  wideDoor(x+130,y+H-62,44,62,true);smallLight(x+117,y+145,7,14,P.cyan[2]);
  showRoom(x+184,y+135,107,49,()=>{labContents(x+190,y+138,95,42,'samples')},{warm:false,frame:C.metal});
  rect(x+12,y+184,103,6,C.concrete);rect(x+183,y+184,109,6,C.concrete);
  column(x+2,y+28,8,H-28,C.blue);column(x+294,y+28,8,H-28,C.blue);
 }
 return {conselho,hospital,delegacia,centralRede,servidores,labAplicada,labBioagua};
}
