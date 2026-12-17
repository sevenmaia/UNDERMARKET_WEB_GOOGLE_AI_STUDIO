import {PALETTE} from './palette.js';
export const PRODUCTIVE_DEFS=Object.freeze([
 {id:'fazenda_terracos_d01',name:'Fazenda de Terraços',district:'D01',floors:3,w:376,h:236,fn:'terraces',description:'Cultivo intensivo de hortaliças e raízes, terraços suspensos, irrigação e iluminação artificial.'},
 {id:'fazenda_cogumelos_d01',name:'Fazenda de Cogumelos',district:'D01',floors:2,w:320,h:194,fn:'fungi',description:'Cultivo em salas de umidade e temperatura controladas, bandejas e dutos de ventilação.'},
 {id:'reservatorio_peixes_d01',name:'Reservatório de Peixes',district:'D01',floors:2,w:380,h:232,fn:'fishReservoir',description:'Reservatório de grande capacidade de água recirculante, aeração e áreas de peixes.'},
 {id:'galpao_carga_d01',name:'Galpão de Carga Geral',district:'D01',floors:2,w:368,h:196,fn:'cargo',description:'Galpão alto de mercadorias diversas, prateleiras, doca fechada e ponte de movimentação.'},
 {id:'galpao_frigorifico_d01',name:'Armazém Frigorífico',district:'D01',floors:2,w:344,h:210,fn:'coldStorage',description:'Câmaras frigoríficas isoladas, serpentinas visuais, condensadores e porta de carregamento.'},
 {id:'galpao_materiais_d01',name:'Galpão de Materiais',district:'D01',floors:2,w:350,h:208,fn:'materials',description:'Estoque de sucata, vigas, tubos, chapas e caixas de peças, com estrutura metálica reforçada.'},
 {id:'fabrica_eletronicos_d05',name:'Fábrica de Eletrônicos',district:'D05',floors:3,w:344,h:250,fn:'electronics',description:'Sala de montagem de equipamentos eletrônicos, monitores, racks, ventilação e indicadores.'},
 {id:'fabrica_armas_d05',name:'Fábrica de Armamentos',district:'D05',floors:3,w:362,h:234,fn:'armory',description:'Instalação ficcional de acesso controlado, portas blindadas, guaritas e câmaras opacas; fachada decorativa sem representação de fabricação real.'},
 {id:'fabrica_veiculos_d05',name:'Fábrica de Veículos',district:'D05',floors:2,w:380,h:224,fn:'vehicles',description:'Montagem visual de veículos de carga subterrâneos, elevadores hidráulicos e portão amplo.'},
 {id:'fabrica_pecas_d05',name:'Fábrica de Peças',district:'D05',floors:3,w:354,h:252,fn:'parts',description:'Oficina metalúrgica, tornos estilizados, prensas decorativas, ventilação e estoque de componentes.'},
 {id:'fabrica_fios_d05',name:'Fábrica de Fios e Cabos',district:'D05',floors:2,w:348,h:210,fn:'cables',description:'Galpão de bobinas, rolos de cabo e linhas de expedição, sem cabos expostos ao céu.'},
 {id:'fabrica_paineis_solares_d05',name:'Fábrica de Painéis Solares',district:'D05',floors:3,w:360,h:246,fn:'solar',description:'Produção e armazenamento de módulos fotovoltaicos destinados à superfície; sem geração solar no subsolo.'}
]);

export function createProductiveArchitecture(core){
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
 // Architectural primitives for the expansion.
 function shell(w,h,y,base=C.blue,hi=C.blueHi){
  seamPanel(4,y,w-8,h-y,base,hi);
  beam(1,y,w-2,8,C.blue);column(4,y+8,8,h-y-8);column(w-12,y+8,8,h-y-8);
 }
 function tread(x,y,w,h=5){
  rect(x,y,w,h,C.steelDark);rect(x,y,w,1,C.steel);
  for(let k=0;k<w;k++){for(let j=1;j<h-1;j++)if((k+j)%12<5)rect(x+k,y+j,1,1,P.bronze[2])}
 }
 function rail(x,y,w){
  rect(x,y,w,2,C.steelDark);rect(x+1,y,w-2,1,C.steel);
  for(let k=4;k<w-3;k+=19){rect(x+k,y+2,2,8,C.steelDark);rect(x+k,y+2,1,8,C.steel)}
  rect(x,y+10,w,1,C.steelDark);
 }
 function verticalDuct(x,y,w,h,color=P.tank[1]){
  rect(x,y,w,h,C.o);rect(x+2,y,w-4,h,color);rect(x+3,y,2,h,P.tank[2]);
  for(let i=9;i<h-4;i+=26){rect(x-1,y+i,w+2,3,C.steelDark);rect(x,y+i,w,1,C.steel)}
 }
 function smallMachine(x,y,w,h,tint=C.blue){
  box(x,y,w,h,tint,C.steel);rect(x+4,y+4,w-8,11,C.steelDark);
  rect(x+6,y+6,w-12,7,state.lights?P.cyan[1]:C.d);
  for(let i=5;i<w-5;i+=7){rect(x+i,y+19,3,3,state.lights?P.amber[3]:C.metal)}
  rect(x+3,y+h-5,w-6,2,C.steelDark);
  motion('terminalBlink',x+6,y+6,w-12,7,{speed:.9});
 }
 function closedGate(x,y,w,h,tint=C.blue,{registered=true}={}){
  if(registered)state.doorRects.push({id:'door_'+(state.doorRects.length+1),x,y,w,h,kind:'shutter',clearW:w-10,clearH:h-7});
  box(x,y,w,h,tint,C.steel);
  rect(x+4,y+3,w-8,h-6,C.steelDark);
  for(let j=6;j<h-5;j+=5){rect(x+5,y+j,w-10,3,tint);rect(x+5,y+j,w-10,1,C.steel)}
  rect(x+3,y+3,3,h-6,C.steelDark);rect(x+w-6,y+3,3,h-6,C.steelDark);
  tread(x+5,y+h-5,w-10,4);
  rect(x+Math.floor(w/2)-6,y+h-13,12,4,C.steelDark);
 }
 function doubleGate(x,y,w,h){
  state.doorRects.push({id:'door_'+(state.doorRects.length+1),x,y,w,h,kind:'double_door',clearW:w-10,clearH:h-8});
  box(x,y,w,h,C.blue,C.steel);rect(x+4,y+4,w-8,h-6,C.steelDark);
  const mid=Math.floor(w/2);
  for(const xx of [x+6,x+mid+2]){
   const ww=mid-8;box(xx,y+5,ww,h-10,C.blue,C.steel);rect(xx+3,y+7,ww-6,h-14,C.blue);
   rect(xx+4,y+7,ww-8,1,C.steel);rect(xx+4,y+15,ww-8,13,C.steelDark);
   rect(xx+5,y+16,ww-10,10,P.tank[0]);rect(xx+7,y+17,2,8,C.blueHi);
   rect(xx+ww-5,y+Math.floor(h/2),3,9,P.bronze[2]);rect(xx+2,y+h-17,ww-4,2,C.steelDark);
  }
  tread(x+5,y+h-5,w-10,4)
 }
 function storRack(x,y,w,h,{type='crate',rows=2}={}){
  const hh=Math.floor((h-5)/rows);
  rect(x,y,w,h,C.steelDark);rect(x+2,y+2,w-4,h-4,C.d);
  for(let r=0;r<rows;r++){
   const yy=y+3+r*hh;
   for(let k=6;k<w-18;k+=26){
    if(type==='sacks')sack(x+k,yy+3,17,hh-6);
    else crate(x+k,yy+2,22,hh-5,(r+Math.floor(k/26))%2?'green':'wood');
   }
   rect(x+1,yy+hh-2,w-2,3,C.blueHi);rect(x+1,yy+hh,w-2,1,C.steelDark);
  }
  for(let k=1;k<w;k+=Math.floor(w/2)){rect(x+k,y,3,h,C.steelDark);rect(x+k,y,1,h,C.steel)}
 }
 function stackedPipes(x,y,w,h){
  box(x,y,w,h,C.steelDark,C.steel);
  const sz=11;
  for(let iy=5;iy<h-sz-1;iy+=12)for(let ix=5;ix<w-sz-1;ix+=12){
   for(let a=0;a<sz;a++)for(let b=0;b<sz;b++){
    const d=Math.hypot(a-5,b-5);if(d<5.6)rect(x+ix+a,y+iy+b,1,1,d>4.1?C.steel:d>3.1?C.blue:C.d)
   }
  }
  rect(x+2,y+h-4,w-4,2,C.steel);
 }
 function bulb(x,y,color=P.amber[1]){
  box(x,y,8,8,C.steelDark,C.steel);rect(x+2,y+2,4,4,state.lights?P.steel[2]:C.metal);
  motion('terminalBlink',x+2,y+2,4,4,{speed:.7,color});
  if(state.lights)glow(x+4,y+4,14,.13)
 }
 function growShelf(x,y,w,h,type){
  glassBay(x,y,w,h,()=>{cropRow(x+6,y+5,w-12,h-10,type)});
 }
 function terraces(){
  const w=376,h=236;
  // Stepped silhouette, not a conventional flat front: left wing two levels; right wing three.
  seamPanel(5,59,116,h-59,P.greenPanel[0],P.greenPanel[1]);beam(3,59,120,9,C.blue);
  seamPanel(123,32,248,h-32,P.greenPanel[0],P.greenPanel[1]);beam(120,32,253,9,C.blue);
  tank(18,34,60,25);ventStack(85,37,30,22);tank(140,6,74,27);fanHousing(231,2,30);tank(275,7,74,25);
  verticalDuct(112,68,10,h-68);verticalDuct(357,42,10,h-42);
  for(const xx of [134,243])growShelf(xx,47,103,43,2);
  beam(125,91,244,6,C.blue);rail(130,91,233);
  glassBay(14,73,92,76,()=>{cropRow(20,78,80,33,1);cropRow(20,113,80,30,2)});
  for(const xx of [134,243])growShelf(xx,105,103,48,xx===134?1:2);
  // continuous heavy floor with hanging irrigation pipe
  beam(3,154,w-6,7,C.blue);plate(85,157,206,'FAZENDA DE TERRAÇOS',13);
  showRoom(14,185,133,46,()=>{storRack(21,195,116,31,{rows:1})},{warm:false});
  showRoom(229,185,129,46,()=>{cropRow(236,190,115,31,1)},{warm:false});
  lowerEntry(163,174,50,62);smallLight(150,185,7,14,P.cyan[0]);smallLight(218,185,7,14,P.cyan[0]);
  column(5,68,7,h-68);column(365,41,7,h-41);
 }
 function mushroom(x,y,type=0){
  const col=state.lights?(type===0?P.plaster[2]:P.plaster[0]):P.concrete[0];
  rect(x+3,y-7,2,7,state.lights?P.plaster[1]:P.concrete[2]);
  rect(x+1,y-9,6,2,col);rect(x,y-7,8,2,col);
  rect(x+1,y-5,6,1,P.wood[4]);rect(x+2,y-8,2,1,state.lights?P.tile[0]:P.concrete[1]);
 }
 function fungiBay(x,y,w,h){
  showRoom(x,y,w,h,()=>{
   // Low light and humid substrate beds; no plants exposed to natural daylight.
   for(let j=0;j<2;j++){
    const yy=y+24+j*19;
    rect(x+7,yy,w-14,5,P.wood[1]);rect(x+7,yy,w-14,1,P.concrete[1]);
    for(let k=12;k<w-10;k+=13)mushroom(x+k,yy,Math.floor(k/13)%2)
   }
   rect(x+7,y+10,w-14,3,C.steelDark);rect(x+9,y+11,w-18,1,state.lights?P.amber[3]:C.metal);
   motion('irrigation',x+10,y+14,w-20,4,{step:21});
  },{warm:true});
 }
 function fungi(){
  const w=320,h=194;
  duct(7,17,306,9);fanHousing(23,1,31);tank(76,1,65,32);ventStack(154,9,61,22);fanHousing(244,1,31);
  shell(w,h,34,P.wood[4],P.wood[7]);
  for(const xx of [15,113,211])fungiBay(xx,48,94,59);
  beam(3,108,w-6,7,C.blue);plate(66,115,188,'FAZENDA DE COGUMELOS',13);
  showRoom(15,139,116,50,()=>{storRack(22,150,101,32,{rows:1})},{warm:true});
  showRoom(189,139,116,50,()=>{controlBox(197,151,24,33);tank(235,155,51,27)},{warm:false});
  lowerEntry(139,132,42,62);smallLight(132,142,6,10);smallLight(182,142,6,10);
 }
 function massiveTank(x,y,w,h){
  // Cylindrical reservoir frame, front inspection glass with a spacious habitat.
  box(x,y,w,h,C.blue,C.steel);
  rect(x+4,y+5,w-8,h-10,C.steelDark);
  rect(x+8,y+9,w-16,h-18,state.lights?P.tank[1]:P.tank[0]);
  rect(x+8,y+10,w-16,3,state.lights?P.cyan[2]:C.blueHi);
  for(let j=24;j<h-13;j+=17)rect(x+10,y+j,w-20,1,P.tank[0]);
  rect(x+10,y+h-24,w-20,7,P.tank[0]);
  for(let k=21;k<w-20;k+=23)rect(x+k,y+h-20,11,1,P.tank[1]);
  rect(x+9,y+h-16,w-18,5,P.tank[0]);rect(x+12,y+h-16,w-24,1,P.tank[2]);
  rect(x+11,y+16,3,h-33,P.tank[2]);rect(x+w-14,y+16,3,h-33,P.tank[0]);
  for(let k=12;k<w-12;k+=26){rect(x+k,y+4,3,2,C.steel);rect(x+k,y+h-6,3,2,C.steel)}
  motion('waterBubbles',x+15,y+17,w-30,h-33,{speed:.46});
  animalSlot('fish',x+14,y+16,w-28,h-30,{maxCount:8,layer:'inside_water'});
 }
 function fishReservoir(){
  const w=380,h=232;
  tank(17,2,90,35);tank(125,3,84,34);ventStack(230,15,44,22);fanHousing(290,4,32);tank(335,17,32,20);
  shell(w,h,38,C.blue,C.blueHi);
  duct(13,49,w-26,9);
  massiveTank(18,63,165,83);massiveTank(197,63,165,83);
  for(const xx of [30,163,210,343]){verticalDuct(xx,57,8,6);}
  beam(3,165,w-6,5,C.blue);
  plate(89,150,202,'RESERVATÓRIO DE PEIXES',13);
  // Lower service bays and independent pedestrian entrance to filtration room.
  showRoom(15,191,130,36,()=>{controlBox(22,198,22,24);tank(55,200,75,21)},{warm:false});
  showRoom(235,191,130,36,()=>{grille(245,199,43,22);controlBox(321,198,24,24)},{warm:false});
  lowerEntry(166,170,48,62);
  smallLight(154,194,7,12,P.cyan[0]);smallLight(219,194,7,12,P.cyan[0]);
 }
 function cargo(){
  const w=368,h=196;
  // Low industrial stepped roof with suspended cargo beam.
  stepRoof(5,5,178,33);stepRoof(185,5,178,33);beam(1,38,w-2,8,C.blue);
  seamPanel(4,46,w-8,h-46,P.wood[4],P.wood[7]);
  box(14,52,340,58,C.blue,C.steel);
  for(const xx of [22,135,248])storRack(xx,61,98,43,{rows:2});
  beam(3,111,w-6,7,C.blue);plate(87,120,194,'GALPÃO DE CARGA GERAL',13);
  // Central wide loading portal, flanked by stockrooms.
  showRoom(15,144,100,46,()=>{crate(23,163,28,23);crate(55,165,24,21);crate(81,159,24,27)},{warm:true});
  showRoom(252,144,100,46,()=>{crate(263,161,27,24,'green');crate(295,163,23,22);sack(321,166,17,19)},{warm:true});
  portal(127,134,114,62,C.blue);smallLight(118,145,7,12);smallLight(244,145,6,12);
  // Roof equipment placed on flat beam at eaves.
  column(4,46,8,h-46);column(356,46,8,h-46);
  // Animate status indicator away from doors and signs.
  bulb(15,122,P.cyan[0]);bulb(345,122,P.cyan[0]);
 }
 function coldStorage(){
  const w=344,h=210;
  // Large visibly mechanical condensers rather than ordinary windows.
  tank(21,9,56,30);ventStack(88,9,56,30);fanHousing(171,1,39);fanHousing(219,1,39);ventStack(272,10,59,29);
  shell(w,h,40,P.concrete[0],P.concrete[1]);
  // Insulated light metal panels with cooling apparatus.
  for(const xx of [16,127,238]){
   box(xx,53,92,60,C.blue,C.steel);grille(xx+5,58,82,38);
   rect(xx+5,100,82,5,C.steelDark);rect(xx+7,101,78,2,state.lights?P.cyan[2]:C.metal);
   motion('terminalBlink',xx+7,101,78,2,{color:P.cyan[2],speed:.45});
  }
  beam(3,117,w-6,8,C.blue);plate(86,129,172,'ARMAZÉM FRIGORÍFICO',14);
  // Sealed loading doors + separate staff access.
  doubleGate(21,148,108,62);doubleGate(215,148,108,62);lowerEntry(151,148,42,62);
  smallLight(138,158,7,13,P.cyan[0]);smallLight(200,158,7,13,P.cyan[0]);
  tread(14,143,316,4);
 }
 function flatStock(x,y,w,h,type='sheets'){
  box(x,y,w,h,C.steelDark,C.steel);
  if(type==='sheets'){
   for(let j=7;j<h-5;j+=8){rect(x+6,y+j,w-12,5,C.blue);rect(x+7,y+j,w-14,1,C.steel);rect(x+10,y+j+2,w-20,1,C.blueHi)}
   for(const xx of [x+11,x+w-15])rect(xx,y+5,3,h-10,C.steelDark)
  }else{
   for(let k=6;k<w-7;k+=10){rect(x+k,y+6,7,h-12,C.blueHi);rect(x+k+1,y+6,2,h-12,C.steelDark);rect(x+k+5,y+6,2,h-12,C.steel)}
   rect(x+5,y+11,w-10,3,P.wood[4]);rect(x+5,y+h-11,w-10,3,P.wood[4]);
  }
 }
 function materials(){
  const w=350,h=208;
  // Warehouse clad in dark steel with exposed braces and overhead lifting beam.
  ventStack(18,8,40,25);fanHousing(83,3,31);duct(125,9,198,9);ventStack(258,14,63,19);for(const xx of [138,198,245]){box(xx,18,6,16,C.blue,C.steel);}
  shell(w,h,34,P.greenPanel[0],P.greenPanel[1]);
  beam(13,48,324,8,C.blue);
  stackedPipes(17,60,83,56);flatStock(134,60,83,56,'sheets');flatStock(251,60,83,56,'beams');
  beam(3,121,w-6,8,C.blue);plate(81,132,188,'GALPÃO DE MATERIAIS',13);
  showRoom(15,153,112,50,()=>{stackedPipes(24,164,66,34);crate(96,176,23,21)},{warm:false});
  showRoom(223,153,112,50,()=>{crate(232,173,26,25);crate(260,170,26,28,'green');stackedPipes(291,166,37,32)},{warm:false});
  portal(141,146,68,62,C.blue);metalBrace(128,146,9,62);metalBrace(211,146,9,62);
 }
 function panelModule(x,y,w,h){
  box(x,y,w,h,C.steelDark,C.steel);
  rect(x+3,y+3,w-6,h-6,P.tank[0]);
  for(let j=4;j<h-3;j+=6)for(let k=4;k<w-3;k+=7){
   const ww=Math.min(6,w-3-k),hh=Math.min(5,h-3-j);
   rect(x+k,y+j,ww,hh,P.tank[1]);rect(x+k,y+j,ww,1,P.tank[2]);
   rect(x+k,y+j,1,hh,C.blueHi);
  }
  rect(x+3,y+3,w-6,1,P.tank[2])
 }
 function benchElectro(x,y,w,h){
  box(x,y,w,h,C.steelDark,C.steel);rect(x+2,y+2,w-4,3,C.steel);
  for(let k=5;k<w-15;k+=21){
   box(x+k,y+8,15,13,P.greenPanel[0],P.greenPanel[1]);
   rect(x+k+3,y+10,9,3,C.steelDark);rect(x+k+5,y+15,3,3,state.lights?P.cyan[0]:C.metal);
   rect(x+k+2,y+14,2,2,P.bronze[2]);rect(x+k+10,y+16,3,2,P.bronze[2]);
  }
  rect(x+2,y+h-4,w-4,2,P.wood[4])
 }
 function electronics(){
  const w=344,h=250;
  // Cool technical facade, flat roof with ventilation and tanks.
  tank(16,6,72,29);fanHousing(110,2,33);fanHousing(155,2,33);duct(206,8,122,10);ventStack(254,15,70,20);for(const xx of [218,239])box(xx,18,7,18,C.blue,C.steel);
  shell(w,h,36,C.blue,C.blueHi);
  for(const xx of [15,123,231]){
   showRoom(xx,50,98,47,()=>{benchElectro(xx+8,61,82,29)},{warm:false});
   showRoom(xx,108,98,47,()=>{serverRack(xx+8,117,23,31);serverRack(xx+35,117,23,31);serverRack(xx+62,117,23,31)},{warm:false});
  }
  beam(3,98,w-6,7,C.blue);beam(3,156,w-6,7,C.blue);
  plate(79,167,186,'FÁBRICA DE ELETRÔNICOS',15);
  showRoom(14,196,115,48,()=>{benchElectro(21,207,99,28)},{warm:false});
  showRoom(215,196,115,48,()=>{smallMachine(222,207,40,29);crate(270,219,23,19,'green');crate(296,216,24,22)},{warm:false});
  portal(139,188,66,62,C.blue);smallLight(130,200,7,12,P.cyan[0]);smallLight(208,200,6,12,P.cyan[0]);
 }
 function reinforcedWall(x,y,w,h){
  seamPanel(x,y,w,h,C.steelDark,C.metal);
  for(let k=16;k<w-10;k+=29)rect(x+k,y+3,3,h-6,C.blue);
  for(let j=9;j<h-4;j+=19){rect(x+3,y+j,w-6,2,C.d);rect(x+3,y+j,w-6,1,C.metal)}
 }
 function armory(){
  const w=362,h=234;
  // Purely fictional fortified facility exterior: no weapon designs, tools or production processes.
  seamPanel(4,32,w-8,h-32,C.blue,C.blueHi);
  reinforcedWall(5,42,w-10,104);beam(1,32,w-2,10,C.blue);
  // Raised interior-cavern guard structures and roof ventilation.
  box(9,10,53,32,C.steelDark,C.steel);box(300,10,53,32,C.steelDark,C.steel);
  for(const xx of [15,306]){rect(xx,16,41,10,P.tank[0]);rect(xx+2,17,37,2,C.blueHi);rect(xx+11,16,2,10,C.steelDark);rect(xx+28,16,2,10,C.steelDark)}
  fanHousing(83,3,31);ventStack(128,6,100,26);fanHousing(247,3,31);
  for(const xx of [21,124,227]){grille(xx,55,92,28);box(xx,92,92,38,C.blue,C.steel);rect(xx+5,97,82,28,C.steelDark);rect(xx+9,101,74,7,P.tank[0]);rect(xx+12,102,68,1,C.blueHi);rect(xx+41,97,2,28,C.steelDark)}
  tread(5,134,w-10,6);beam(3,141,w-6,5,C.blue);
  plate(83,150,196,'FÁBRICA DE ARMAMENTOS',14);
  closedGate(104,170,154,64,C.steelDark);lowerEntry(22,172,44,62);
  // Service gate is a noninteractive decorative shutter, not a second clearance constraint.
  closedGate(278,173,57,61,C.blue,{registered:false});
  metalBrace(75,167,19,67);metalBrace(263,167,12,67);
  bulb(16,151,P.alarm);bulb(335,151,P.alarm);smallLight(68,178,6,14,P.alarm);smallLight(337,180,7,14,P.alarm);
 }
 function wheel(x,y,s=12){
  const r=s/2;
  for(let j=0;j<s;j++)for(let k=0;k<s;k++){let d=Math.hypot(k-r+.5,j-r+.5);if(d<r){rect(x+k,y+j,1,1,d>r-2?C.d:d>r*.42?C.steelDark:C.steel)}}
 }
 function utilityTruck(x,y,w=64,h=35){
  // Decorative front-facing compact cargo vehicle silhouette only.
  wheel(x+4,y+h-12,13);wheel(x+w-17,y+h-12,13);
  box(x+2,y+13,w-4,h-19,C.green,C.steel);box(x+13,y,w-26,17,C.blue,C.steel);
  rect(x+16,y+3,w-32,10,P.tank[0]);rect(x+18,y+4,w-36,2,C.blueHi);rect(x+Math.floor(w/2)-1,y+3,2,11,C.steelDark);
  rect(x+5,y+17,w-10,8,C.green);rect(x+8,y+19,9,5,state.lights?P.amber[2]:C.metal);rect(x+w-17,y+19,9,5,state.lights?P.amber[2]:C.metal);
  grille(x+22,y+18,w-44,9);rect(x+6,y+h-12,w-12,3,C.steelDark);rect(x+8,y+h-11,w-16,1,C.steel);rect(x+Math.floor(w/2)-7,y+h-16,14,3,C.blueHi);
 }
 function vehicles(){
  const w=380,h=224;
  // Twin roof bays with roof trusses and a central exhaust gallery.
  stepRoof(4,8,183,35);stepRoof(193,8,183,35);
  beam(78,28,52,15,C.blue);fanHousing(89,1,30);beam(247,29,60,14,C.blue);ventStack(253,12,49,17);
  shell(w,h,43,C.blue,C.blueHi);
  for(const xx of [16,144,272]){showRoom(xx,57,92,48,()=>{sturdyDesk(xx+8,84,76,13,true)},{warm:false})}
  beam(3,107,w-6,8,C.blue);plate(90,119,200,'FÁBRICA DE VEÍCULOS',16);
  // Three distinct access bays. The side displays show vehicles separated from the main door.
  showRoom(14,150,108,69,()=>{utilityTruck(34,168,68,41);rect(21,157,94,3,C.steelDark);rect(28,158,80,1,state.lights?P.amber[2]:C.steel)},{warm:true});
  portal(136,145,108,79,C.blue);
  showRoom(258,150,108,69,()=>{utilityTruck(276,168,68,41);rect(265,157,94,3,C.steelDark);rect(272,158,80,1,state.lights?P.amber[2]:C.steel)},{warm:false});
  metalBrace(123,144,11,80);metalBrace(246,144,11,80);smallLight(125,149,7,13);smallLight(248,149,7,13);
  bulb(19,123,P.cyan[0]);bulb(354,123,P.cyan[0]);
 }
 function gear(x,y,s){
  const r=s/2;
  for(let j=0;j<s;j++)for(let k=0;k<s;k++){
   let dx=k-r+.5,dy=j-r+.5,d=Math.hypot(dx,dy),angle=Math.atan2(dy,dx);
   let tooth=Math.cos(angle*10)>.15;
   if(d<r-3||(d<r&&tooth)){if(d>r*.36)rect(x+k,y+j,1,1,d>r-5?C.steel:C.blueHi);else if(d>r*.25)rect(x+k,y+j,1,1,C.steelDark)}
  }
 }
 function machineBay(x,y,w,h,type){
  showRoom(x,y,w,h,()=>{
   // Decorative industrial machinery, not a functioning mechanical diagram.
   box(x+8,y+12,w-16,h-22,C.blue,C.steel);
   if(type===0){
    const gs=Math.min(24,h-22);gear(x+12,y+14,gs);gear(x+w-35,y+15,Math.min(18,h-23));
    rect(x+10,y+h-6,w-20,2,C.steelDark);
   }else{
    const len=Math.min(11,h-31);rect(x+13,y+15,w-26,6,C.steelDark);rect(x+18,y+21,w-36,len,C.steel);
    rect(x+Math.floor(w/2)-4,y+21+len,8,Math.max(2,Math.min(7,h-25-len)),C.blueHi);rect(x+14,y+h-15,w-28,3,C.steelDark);
   }
  },{warm:false});
 }
 function parts(){
  const w=354,h=252;
  // Taller metalworking plant, with exhausts and visible fan housing.
  chimney(25,22,25);chimney(52,18,29);fanHousing(103,10,37);tank(166,15,64,32);ventStack(254,19,78,28);
  shell(w,h,48,C.blue,C.blueHi);
  for(const [xx,kind] of [[14,0],[124,1],[234,0]])machineBay(xx,61,106,59,kind);
  beam(3,121,w-6,8,C.blue);
  for(const [xx,kind] of [[14,1],[124,0],[234,1]])machineBay(xx,132,106,42,kind);
  beam(3,175,w-6,5,C.blue);plate(89,175,176,'FÁBRICA DE PEÇAS',12);
  showRoom(14,201,119,46,()=>{crate(22,224,27,19);gear(53,214,28);crate(90,220,30,23,'green')},{warm:true});
  showRoom(222,201,118,46,()=>{stackedPipes(229,213,51,29);crate(286,220,38,22)},{warm:false});
  portal(142,190,70,62,C.blue);smallLight(134,204,6,13);smallLight(215,204,6,13);
 }
 function reel(x,y,s,color=P.copper[2]){
  const r=s/2;
  for(let j=0;j<s;j++)for(let k=0;k<s;k++){
   const dx=k-r+.5,dy=j-r+.5,d=Math.hypot(dx,dy);
   if(d<r){
    let c=d>r-2?C.steelDark:d>r-5?C.steel:d>r*.31?((Math.floor(d)%3===0)?C.steelDark:color):d>r*.17?C.steelDark:C.d;
    rect(x+k,y+j,1,1,c)
   }
  }
  rect(x+Math.floor(r)-1,y+2,2,3,C.steel);rect(x+Math.floor(r)-1,y+s-5,2,3,C.steel);
  motion('reelSpin',x,y,s,s,{speed:.6,color:P.bronze[2]});
 }
 function cables(){
  const w=348,h=210;
  tank(18,7,56,26);ventStack(88,8,77,25);fanHousing(179,2,31);duct(224,10,94,11);ventStack(286,17,41,16);for(const xx of [231,269])box(xx,21,6,13,C.blue,C.steel);
  shell(w,h,34,P.greenPanel[0],P.greenPanel[1]);
  // Long exhibition bays with large bobbins; suspended overhead cable trays.
  duct(13,48,w-26,7);
  for(const xx of [16,126,236]){
   showRoom(xx,61,96,59,()=>{reel(xx+10,73,41,P.copper[2]);reel(xx+52,83,29,P.steel[1]);rect(xx+5,111,86,3,C.steelDark)},{warm:true});
  }
  beam(3,121,w-6,8,C.blue);plate(66,132,216,'FÁBRICA DE FIOS E CABOS',13);
  showRoom(16,153,108,52,()=>{reel(24,162,37,P.copper[2]);reel(66,167,32,P.steel[1])},{warm:true});
  showRoom(224,153,108,52,()=>{reel(230,162,37,P.copper[1]);reel(275,166,33,C.blueHi)},{warm:true});
  portal(138,148,72,62,C.blue);smallLight(128,161,7,13);smallLight(215,161,7,13);
  bulb(20,137,P.cyan[0]);bulb(320,137,P.cyan[0]);
 }
 function solar(){
  const w=360,h=246;
  // Factory manufactures modules; rooftop is entirely mechanical and closed, not a solar farm.
  tank(19,5,66,28);ventStack(101,9,60,24);fanHousing(182,2,31);fanHousing(227,2,31);tank(284,11,57,22);
  shell(w,h,34,C.blue,C.blueHi);
  // Display racks with distinct photovoltaic module shapes and cell matrix.
  for(const xx of [15,126,237]){
   showRoom(xx,49,108,67,()=>{panelModule(xx+10,60,40,45);panelModule(xx+58,60,40,45)},{warm:false});
   showRoom(xx,127,108,37,()=>{panelModule(xx+7,136,41,20);panelModule(xx+58,136,41,20)},{warm:false});
  }
  beam(3,117,w-6,7,C.blue);beam(3,165,w-6,5,C.blue);
  plate(71,167,218,'FÁBRICA DE PAINÉIS SOLARES',14);
  showRoom(15,201,115,40,()=>{panelModule(23,210,44,25);panelModule(72,210,45,25)},{warm:false});
  showRoom(230,201,115,40,()=>{crate(237,218,24,16);panelModule(269,210,64,25)},{warm:false});
  lowerEntry(156,184,48,62);smallLight(142,205,8,14,P.cyan[0]);smallLight(210,205,8,14,P.cyan[0]);
 }
 return {terraces,fungi,fishReservoir,cargo,coldStorage,materials,electronics,armory,vehicles,parts,cables,solar};
}
