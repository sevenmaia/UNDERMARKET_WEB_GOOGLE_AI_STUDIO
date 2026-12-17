import {PALETTE} from './palette.js';
export const HOUSING_DEFS=Object.freeze([
 {id:'vila_geminada_d04',name:'Vila das Oficinas',district:'D04',tier:'popular',floors:1,w:336,h:110,fn:'vila',description:'Três moradias térreas independentes, reboco pigmentado, telhados técnicos, entradas familiares e hidrômetro coletivo.'},
 {id:'cortico_passagem_d06',name:'Cortiço da Passagem',district:'D06',tier:'popular',floors:2,w:282,h:160,fn:'cortico',description:'Prédio reaproveitado, corredor comum, tijolos expostos, varais, ventilação compartilhada e caixas de manutenção.'},
 {id:'pensao_operaria_d06',name:'Pensão dos Mineiros',district:'D06',tier:'popular',floors:3,w:220,h:222,fn:'pensao',description:'Alojamento operário de três níveis, esquadrias remendadas, cantina e galeria de circulação.'},
 {id:'moradias_terracos_d04',name:'Moradias em Terraços',district:'D04',tier:'intermediaria',floors:3,w:322,h:244,fn:'terracos',description:'Conjunto escalonado com casas empilhadas, passarelas, estufas domésticas e núcleo de escada.'},
 {id:'bloco_varandas_d04',name:'Residencial das Varandas',district:'D04',tier:'intermediaria',floors:4,w:304,h:284,fn:'varandas',description:'Apartamentos organizados, varandas privadas, núcleo de circulação envidraçado e entrada condominial.'},
 {id:'residencial_jardim_artificial_d02',name:'Residencial Jardim da Abóbada',district:'D02',tier:'alta',floors:5,w:350,h:340,fn:'jardim',description:'Residência privilegiada de fachada larga, jardins artificiais internos, vidro, pedra clara e bronze.'},
 {id:'torre_residencial_bronze_d02',name:'Torre de Bronze',district:'D02',tier:'alta',floors:6,w:184,h:388,fn:'torre',description:'Torre residencial compacta de seis níveis, vãos altos, ventilação integrada, iluminação dourada e materiais nobres.'}
]);
export function createHousingArchitecture(core){
 const P=PALETTE,{ctx,state,rect,box,bricks,plaster,flecks,pipe,rails,ac,glow,wallLamp,signSlot,awning,tileBand,planter,R,pick}=core;
 const C={o:P.outline,deep:P.cavern,slate:P.industrial[2],dark:P.steel[2],steel:P.steel[0],hi:P.steel[1],stone:P.plaster[0],pale:P.plaster[2],concrete:P.concrete[0],blue:P.bluePanel[0],blueHi:P.bluePanel[1],green:P.greenPanel[0],greenHi:P.greenPanel[1],bronze:P.bronze[0],gold:P.bronze[2],wood:P.wood[4],woodHi:P.wood[7],cyan:P.cyan[0],teal:P.cyan[1],amber:P.amber[1],cream:P.amber[2],rust:P.brick[1],rustHi:P.brick[4]};
 function clip(x,y,w,h,fn){ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();fn();ctx.restore()}
 function beam(x,y,w,h=6,b=C.concrete,hi=C.pale){box(x,y,w,h,b,hi);rect(x+2,y+h-2,w-4,1,C.dark)}
 function panel(x,y,w,h,col=C.blue,hi=C.blueHi){box(x,y,w,h,col,hi);for(let j=13;j<h-3;j+=14){rect(x+2,y+j,w-4,1,C.dark);rect(x+2,y+j+1,w-4,1,hi);for(let k=7;k<w-4;k+=24)rect(x+k,y+j-3,1,1,C.dark)}}
 function smoothStone(x,y,w,h){box(x,y,w,h,P.plaster[1],C.pale);for(let j=16;j<h-3;j+=18){rect(x+2,y+j,w-4,1,P.concrete[0]);rect(x+2,y+j+1,w-4,1,C.pale)}}
 function col(x,y,w,h,col=C.concrete,hi=C.pale){box(x,y,w,h,col,hi);for(let j=24;j<h-4;j+=31){rect(x+1,y+j,w-2,2,C.dark);rect(x+2,y+j+2,w-4,1,hi)}}
 function plate(x,y,w,label,h=13,elite=false){box(x-2,y-2,w+4,h+4,C.dark,elite?C.gold:C.hi);rect(x,y,w,h,C.deep);for(const px of [x-1,x+w])for(const py of [y-1,y+h])rect(px,py,1,1,elite?C.gold:C.hi);signSlot(x,y,w,h,label,elite?P.amber[2]:P.tile[0])}
 function grille(x,y,w,h){box(x,y,w,h,C.dark,C.hi);for(let j=3;j<h-3;j+=4){rect(x+3,y+j,w-6,1,C.steel);rect(x+3,y+j+1,w-6,1,C.o)}}
 function tank(x,y,w,h=16){box(x+2,y,w-4,h,P.tank[0],P.tank[2]);rect(x,y+2,w,3,P.tank[3]);rect(x+4,y+5,w-8,1,P.tank[2]);rect(x+6,y+6,2,h-10,P.tank[2]);rect(x+2,y+h-2,w-4,2,C.dark);rect(x+w-2,y+h-6,5,3,C.steel)}
 function duct(x,y,w,h=5){box(x,y,w,h,C.steel,C.hi);for(let j=13;j<w-4;j+=26){rect(x+j,y,3,h,C.dark);rect(x+j+1,y,1,h,C.hi)}}
 function fan(x,y,size=17){box(x,y,size,size,C.dark,C.hi);const r=Math.floor(size/2)-3,c=Math.floor(size/2);for(let j=-r;j<=r;j++){let k=Math.floor(Math.sqrt(r*r-j*j));rect(x+c-k,y+c+j,k*2+1,1,C.slate)}state.motionSlots.push({kind:'fan',x:x+2,y:y+2,w:size-4,h:size-4,speed:.55});for(const [i,j] of [[2,2],[size-3,2],[2,size-3],[size-3,size-3]])rect(x+i,y+j,1,1,C.hi)}
 function ventStack(x,y,h=21){box(x,y,10,h,C.steel,C.hi);rect(x-2,y,14,3,C.dark);if(y>6)state.motionSlots.push({kind:'vapor',x:x-3,y:1,w:20,h:y-1,speed:.42,powered:true})}
 function rain(x,y,w,h){clip(x,y,w,h,()=>{for(let j=0;j<9;j++){let px=x+Math.floor(R()*w),py=y+Math.floor(R()*h);rect(px,py,1,3+Math.floor(R()*9),pick([P.plaster[1],P.concrete[0],P.brick[0]]));if(R()>.65)rect(px+1,py,2,1,P.concrete[0])}})}
 function cable(x,y,w){rect(x,y,w,1,C.o);rect(x+1,y+1,w-2,1,C.dark);for(let i=7;i<w;i+=32)rect(x+i,y-1,2,4,C.hi)}
 function lampBar(x,y,w){box(x,y,w,4,C.dark,C.hi);rect(x+2,y+1,w-4,1,state.lights?P.amber[3]:C.steel);if(state.lights)glow(x+w/2,y+2,Math.min(21,w/2),.12)}
 function terminal(x,y,w=11,h=14){box(x,y,w,h,C.blue,C.hi);rect(x+2,y+3,w-4,4,state.lights?C.teal:C.dark);rect(x+3,y+4,w-6,1,state.lights?C.cyan:C.steel);rect(x+3,y+h-4,2,2,C.rust);state.motionSlots.push({kind:'terminalBlink',x:x+2,y:y+3,w:w-4,h:4,color:C.cyan,speed:.8})}
 function doorUnit(x,y,w=42,h=62,{color=C.wood,edge=C.woodHi,kind='door',double=false,lit=true}={}){
  state.doorRects.push({id:'door_'+(state.doorRects.length+1),x,y,w,h,kind,clearW:w-6,clearH:h-5});
  rect(x-2,y-2,w+4,h+2,C.o);box(x,y,w,h,color,edge);rect(x+3,y+3,w-6,h-6,C.dark);rect(x+5,y+5,w-10,h-10,color);
  const ww=double?Math.floor((w-14)/2):w-12;
  for(let i=0;i<(double?2:1);i++){let xx=x+6+i*(ww+2);box(xx,y+7,ww,h-26,lit&&state.lights?P.amber[5]:C.dark,edge);rect(xx+2,y+9,ww-4,2,lit&&state.lights?P.amber[3]:C.steel);rect(xx+2,y+12,ww-4,h-32,lit&&state.lights?P.amber[4]:C.slate);rect(xx+Math.floor(ww/2),y+9,2,h-30,C.dark);rect(xx+3,y+8,2,h-31,lit&&state.lights?P.amber[3]:C.steel);box(xx,y+h-17,ww,12,color,edge)}
  if(double)rect(x+Math.floor(w/2),y+4,2,h-8,C.o);
  rect(x+w-9,y+h-26,3,4,C.gold);rect(x+2,y+h-3,w-4,2,C.dark)
 }
 function window(x,y,w,h,{lit=true,shade='curtain',edge=C.woodHi,split=2}={}){
  rect(x-2,y-2,w+4,h+4,C.o);box(x,y,w,h,edge,C.hi);const bright=lit&&state.lights;
  rect(x+3,y+3,w-6,h-6,bright?P.amber[5]:C.dark);
  for(let i=0;i<split;i++){const px=x+3+Math.floor((w-6)*i/split),pw=Math.floor((w-6)/split)-1,shadeCol=pick([P.amber[4],P.amber[3],P.amber[5]]);rect(px,y+3,pw,h-6,bright?shadeCol:C.blue);
   if(shade==='curtain'){rect(px+1,y+4,3,h-9,bright?P.plaster[2]:C.slate);rect(px+pw-4,y+4,3,h-10,bright?P.plaster[1]:C.slate);rect(px+4,y+h-11,Math.max(2,pw-8),7,bright?P.wood[1]:C.dark);rect(px+1,y+h-9,pw-2,1,bright?C.gold:C.steel)}
   else if(shade==='slat'){for(let j=6;j<h-6;j+=4){rect(px+1,y+j,pw-2,1,bright?P.amber[5]:C.dark);rect(px+1,y+j+1,pw-2,1,bright?P.amber[3]:C.blueHi)}}
   else {rect(px+2,y+4,2,h-9,bright?P.amber[3]:P.tank[2]);rect(px+3,y+h-10,pw-5,6,bright?P.wood[1]:C.dark);rect(px+4,y+h-13,4,4,bright?P.plaster[2]:C.steel)}
   rect(px,y+3,1,h-6,C.o)}
  rect(x+3,y+3,w-6,1,bright?C.cream:C.hi);beam(x-3,y+h,w+6,4,edge,C.hi);
 }
 function balcony(x,y,w,h=15,elite=false){
  rect(x,y,w,2,C.o);rect(x,y,w,1,elite?C.gold:C.hi);
  for(let a=2;a<w-1;a+=6){rect(x+a,y+2,2,h-2,C.o);rect(x+a,y+2,1,h-2,elite?C.bronze:C.hi)}
  rect(x,y+h-2,w,2,C.dark);beam(x-2,y+h,w+4,5,elite?C.stone:C.concrete,elite?C.pale:C.hi)
 }
 function laundry(x,y,w){rect(x,y,w,1,C.hi);const garments=[];for(let j=0;j<Math.floor((w-5)/13);j++){const px=4+j*13;garments.push({x:px,w:8,h:8+(j%3)*3,color:pick([P.tile[1],P.plaster[2],P.bluePanel[1],P.coral[1]])})}state.motionSlots.push({kind:'laundry',x,y:y+1,w,h:17,garments})}
 function garden(x,y,w,h=31,elite=false){clip(x,y,w,h,()=>{
   box(x,y,w,h,C.dark,elite?C.gold:C.hi);rect(x+3,y+4,w-6,h-8,C.green);rect(x+3,y+3,w-6,2,state.lights?P.hydro[0]:C.steel);rect(x+4,y+7,w-8,1,C.teal);for(let k=6;k<w-6;k+=8){rect(x+k,y+8,1,3,C.teal)}
   planter(x+4,y+12,w-8,h-16);rect(x+2,y+h-4,w-4,2,C.steel);
   state.motionSlots.push({kind:'irrigation',x:x+5,y:y+9,w:w-10,h:5,step:8});
   state.motionSlots.push({kind:'growGlow',x:x+Math.floor(w/2),y:y+4,w:1,h:1,radius:Math.min(22,w/2)})
  })}
 function strata(x,y,w,h,material='plaster'){rect(x,y,w,h,C.o);if(material==='brick')bricks(x+2,y+2,w-4,h-4);else if(material==='panel')panel(x+2,y+2,w-4,h-4,C.blue,C.blueHi);else plaster(x+2,y+2,w-4,h-4)}
 function villaUnit(x,y,w,H,kind){const fy=y+H-82;strata(x,fy,w,82,kind==='red'?'brick':'plaster');
  if(kind==='green'){rect(x+3,fy+3,w-6,42,C.green);flecks(x+3,fy+3,w-6,42,[C.greenHi,C.green,C.concrete],50,3)}
  if(kind==='blue'){rect(x+3,fy+3,w-6,42,C.blue);flecks(x+3,fy+3,w-6,42,[C.blueHi,C.blue,C.concrete],55,3)}
  tileBand(x+3,y+H-13,w-6,11);beam(x+1,fy-4,w-2,8,kind==='red'?C.rust:C.concrete,kind==='red'?C.rustHi:C.hi);
  plate(x+10,fy+6,w-20,kind==='red'?'CASA 12':kind==='green'?'CASA 14':'CASA 16',9);
  window(x+48,fy+30,w-56,29,{lit:kind!=='blue',shade:kind==='blue'?'slat':'curtain',edge:kind==='green'?C.greenHi:C.woodHi,split:2});if(kind==='green'){awning(x+47,fy+23,w-54,5)}else if(kind==='red'){beam(x+46,fy+24,w-52,5,C.rust,C.rustHi)}else{duct(x+48,fy+24,w-58,4)}
  doorUnit(x+5,y+H-60,38,60,{color:kind==='red'?P.wood[2]:kind==='green'?C.green:C.blue,edge:kind==='red'?C.woodHi:C.hi});
  // Narrow lamps and meters are set away from door & sign slots.
  terminal(x+51,y+H-16,11,13);wallLamp(x+46,fy+33);pipe(x+w-4,fy+5,71);if(kind!=='green')ac(x+w-28,fy+66,18,12);else {box(x+w-27,fy+66,15,12,C.green,C.greenHi);rect(x+w-23,fy+69,6,1,C.gold)}
 }
 function vila(x,y){const H=110;
  villaUnit(x+2,y,110,H,'red');villaUnit(x+112,y,112,H,'green');villaUnit(x+224,y,110,H,'blue');
  // low corrugated technical roofs and rooftop cisterns; arrangements vary
  tank(x+12,y+10,42,15);grille(x+70,y+14,27,10);tank(x+141,y+4,46,20);fan(x+197,y+8,17);ventStack(x+267,y+12,13);grille(x+285,y+8,34,15);duct(x+13,y+25,304,4)
 }
 function cortico(x,y){const W=282,H=160,G=86;
  strata(x+2,y+19,W-4,H-19,'brick');plaster(x+6,y+22,100,G-22);panel(x+118,y+20,48,H-20,C.blue,C.blueHi);plaster(x+173,y+22,99,G-22);rain(x+7,y+22,110,64);
  window(x+15,y+32,39,33,{shade:'slat'});window(x+67,y+34,38,31,{lit:false,edge:C.hi});window(x+179,y+31,39,34,{shade:'curtain'});window(x+228,y+34,41,30,{lit:true,edge:C.hi});
  window(x+127,y+24,29,31,{lit:false,edge:C.hi,split:1});grille(x+127,y+62,29,18);
  balcony(x+8,y+62,102,15);balcony(x+174,y+62,100,15);laundry(x+17,y+53,79);laundry(x+187,y+52,75);
  beam(x+4,y+80,W-8,7);plaster(x+7,y+G,104,H-G);bricks(x+170,y+G,105,H-G);tileBand(x+7,y+H-10,104,9);
  plate(x+12,y+G+1,96,'QUARTOS',9);plate(x+174,y+G+1,96,'PASSAGEM',9);
  doorUnit(x+11,y+H-60,42,60,{color:C.blue,edge:C.hi});window(x+61,y+G+27,46,32,{shade:'slat'});
  doorUnit(x+122,y+H-62,40,62,{color:C.dark,edge:C.hi,lit:false});doorUnit(x+231,y+H-60,40,60,{color:P.wood[2],edge:C.woodHi});window(x+175,y+G+27,46,29,{lit:true});
  terminal(x+185,y+H-16,12,13);pipe(x+5,y+26,H-26);pipe(x+274,y+26,H-26);duct(x+6,y+18,270,4);cable(x+13,y+25,94);wallLamp(x+113,y+G+34);wallLamp(x+167,y+G+34);
  beam(x+2,y+16,W-4,7);tank(x+18,y+1,47,15);fan(x+132,y+1,15);grille(x+177,y+3,30,13);tank(x+230,y+2,37,13);ventStack(x+84,y+8,8)
 }
 function pensao(x,y){const W=220,H=222,G=147;
  strata(x+2,y+21,W-4,H-21,'plaster');bricks(x+5,y+25,42,G-25);panel(x+162,y+23,51,H-23,C.blue,C.blueHi);
  for(let f=0;f<2;f++){let fy=y+24+f*59;
   // central corridor recessed into the old frame
   rect(x+47,fy+1,113,51,C.deep);window(x+54,fy+8,43,31,{shade:'slat',lit:f!==1});window(x+110,fy+8,42,31,{lit:true});
   window(x+12,fy+11,28,28,{lit:f===1,edge:C.hi,split:1});window(x+172,fy+8,30,31,{lit:f===0,edge:C.hi,split:1});
   balcony(x+47,fy+37,113,13);laundry(x+69,fy+30,68);beam(x+5,fy+53,208,5);wallLamp(x+43,fy+19);ac(x+194,fy+39,16,12)
  }
  plaster(x+5,y+G,W-10,H-G);tileBand(x+5,y+H-12,W-10,10);
  plate(x+15,y+G+1,119,'PENSÃO DOS MINEIROS',10);plate(x+149,y+G+1,61,'COPA',10);
  doorUnit(x+11,y+H-60,42,60,{color:P.wood[2],edge:C.woodHi});window(x+61,y+G+29,69,31,{shade:'plain',split:3});
  doorUnit(x+164,y+H-60,43,60,{color:C.blue,edge:C.hi});awning(x+64,y+G+17,66,7);terminal(x+139,y+H-22,13,17);
  pipe(x+5,y+26,H-26);pipe(x+213,y+24,H-24);duct(x+9,y+20,202,5);beam(x+2,y+17,W-4,8);tank(x+12,y+1,48,16);fan(x+109,y+1,17);grille(x+147,y+4,27,12);tank(x+186,y+3,22,12);wallLamp(x+149,y+G+32)
 }
 function terraceWing(x,y,w,h,top,mat){strata(x,y+top,w,h-top,mat);beam(x,y+top,w,7,mat==='brick'?C.rust:C.concrete,mat==='brick'?C.rustHi:C.hi);pipe(x+4,y+top+8,h-top-8);col(x+w-7,y+top+7,6,h-top-7,C.concrete,C.hi)}
 function terracos(x,y){const W=322,H=244,G=169;
  // Uneven silhouette: left 2 floors, tall service core, right 3 and upper garden.
  terraceWing(x+2,y,102,H,85,'brick');terraceWing(x+104,y,56,H,24,'panel');terraceWing(x+160,y,160,H,18,'plaster');
  window(x+16,y+105,33,36,{edge:C.hi});window(x+61,y+108,32,33,{lit:false});balcony(x+12,y+139,83,15);garden(x+48,y+84,47,24);
  window(x+118,y+38,26,35,{lit:false,edge:C.hi,split:1});window(x+118,y+91,26,37,{lit:true,edge:C.hi,split:1});window(x+118,y+142,26,20,{lit:false,edge:C.hi,split:1});duct(x+113,y+78,42,5);
  for(let f=0;f<2;f++){const fy=y+32+f*64;
   window(x+172,fy+9,53,36,{shade:'curtain',lit:f===0});window(x+251,fy+9,54,36,{shade:'plain',lit:true});
   balcony(x+168,fy+40,144,12);garden(x+226,fy+21,25,24);beam(x+166,fy+57,148,5);if(f===1)laundry(x+174,fy+34,44)
  }
  plaster(x+8,y+G,93,H-G);plaster(x+166,y+G,148,H-G);tileBand(x+8,y+H-11,93,10);tileBand(x+166,y+H-11,148,10);
  plate(x+12,y+G+1,83,'CASA 21',10);plate(x+172,y+G+1,134,'TERRAÇOS',10);
  doorUnit(x+12,y+H-60,38,60);window(x+58,y+G+27,36,31,{split:1});doorUnit(x+112,y+H-62,40,62,{color:C.blue,edge:C.hi,double:true});
  doorUnit(x+174,y+H-60,42,60,{color:C.green,edge:C.greenHi});window(x+225,y+G+24,80,36,{shade:'curtain',split:3});garden(x+221,y+H-19,90,19);
  tank(x+14,y+67,44,17);ventStack(x+74,y+74,11);fan(x+123,y+8,16);tank(x+175,y+1,45,16);grille(x+231,y+6,30,12);tank(x+275,y+3,35,14);wallLamp(x+104,y+G+35);wallLamp(x+162,y+G+35);
 }
 function varandas(x,y){const W=304,H=284,G=207;
  strata(x+2,y+19,W-4,H-19,'plaster');panel(x+126,y+21,52,H-21,C.blue,C.blueHi);bricks(x+5,y+24,117,G-24,'sand');bricks(x+182,y+24,116,G-24,'sand');
  for(let f=0;f<3;f++){const fy=y+24+f*60;
   for(const a of [7,183]){rect(x+a,fy+3,113,51,C.stone);rect(x+a+1,fy+4,111,48,P.plaster[1]);window(x+a+6,fy+8,44,34,{lit:(f+a)%3!==0,shade:'curtain'});window(x+a+59,fy+8,46,34,{lit:f!==1,shade:'plain'});balcony(x+a+3,fy+38,106,13);garden(x+a+44,fy+29,21,21);}
   window(x+139,fy+4,26,44,{lit:f===1,shade:'plain',edge:C.hi,split:1});rect(x+134,fy+50,36,2,C.hi);beam(x+5,fy+55,294,5);
  }
  plaster(x+5,y+G,W-10,H-G);tileBand(x+5,y+H-15,W-10,14);
  plate(x+101,y+G+1,102,'RES. VARANDAS',12);doorUnit(x+126,y+H-62,52,62,{color:C.blue,edge:C.hi,double:true});terminal(x+185,y+H-32,12,17);
  window(x+16,y+G+24,86,37,{shade:'curtain',split:3});window(x+213,y+G+24,75,37,{shade:'plain',split:3});garden(x+15,y+H-23,88,23);garden(x+209,y+H-23,80,23);
  col(x+2,y+22,7,H-22,C.concrete,C.hi);col(x+295,y+22,7,H-22,C.concrete,C.hi);wallLamp(x+118,y+G+36);wallLamp(x+185,y+G+36);
  beam(x+2,y+16,W-4,8);tank(x+22,y+1,56,15);grille(x+99,y+4,28,12);fan(x+144,y+1,16);tank(x+228,y+1,44,16);grille(x+278,y+4,20,12)
 }
 function deluxeBay(x,y,w,h,f,lit=true){smoothStone(x,y,w,h);window(x+8,y+6,w-16,h-17,{lit,shade:'plain',edge:C.bronze,split:3});balcony(x+5,y+h-17,w-10,12,true)}
 function jardim(x,y){const W=350,H=340,G=263;
  strata(x+2,y+20,W-4,H-20,'plaster');smoothStone(x+5,y+24,340,H-24);panel(x+141,y+23,68,G-23,C.blue,C.blueHi);
  for(let f=0;f<4;f++){let fy=y+24+f*59;
   deluxeBay(x+12,fy+2,123,54,f,f!==2);deluxeBay(x+215,fy+2,123,54,f,f!==1);window(x+151,fy+5,48,43,{lit:f===0||f===3,shade:'plain',edge:C.bronze,split:2});
   if(f===1||f===3){garden(x+20,fy+30,41,24,true);garden(x+276,fy+30,47,24,true)}else {garden(x+89,fy+30,35,24,true);garden(x+221,fy+30,41,24,true)}
   beam(x+7,fy+55,336,5,C.stone,C.pale);rect(x+144,fy+52,62,1,C.gold);
  }
  for(const px of [6,137,209,337]){col(x+px,y+24,7,G-24,C.stone,C.pale);for(let f=0;f<4;f++)rect(x+px,y+78+f*59,7,2,C.gold)}
  smoothStone(x+5,y+G,340,H-G);rect(x+119,y+G+2,112,H-G-2,C.deep);plate(x+126,y+G+1,98,'JARDIM DA ABÓBADA',12,true);
  doorUnit(x+143,y+H-62,64,62,{color:C.blue,edge:C.gold,double:true});terminal(x+215,y+H-32,12,16);
  window(x+16,y+G+25,90,29,{shade:'plain',edge:C.bronze,split:3});window(x+244,y+G+25,90,29,{shade:'plain',edge:C.bronze,split:3});garden(x+13,y+H-26,99,26,true);garden(x+238,y+H-26,99,26,true);
  wallLamp(x+116,y+G+36);wallLamp(x+234,y+G+36);beam(x+2,y+17,W-4,9,C.stone,C.pale);tank(x+24,y+1,46,16);grille(x+86,y+4,35,13);fan(x+167,y+1,17);grille(x+225,y+4,35,13);tank(x+292,y+2,40,15);
 }
 function torre(x,y){const W=184,H=388,G=311;
  // Slim six-floor structure, vertical bronze fins and recesses.
  strata(x+4,y+19,W-8,H-19,'panel');smoothStone(x+7,y+22,W-14,H-22);
  panel(x+49,y+22,86,G-22,C.blue,C.blueHi);
  for(let f=0;f<5;f++){const fy=y+23+f*57;
    window(x+15,fy+8,27,35,{lit:f!==2,shade:'slat',edge:C.bronze,split:1});window(x+56,fy+4,72,43,{lit:f!==1,shade:'plain',edge:C.bronze,split:3});window(x+143,fy+8,26,35,{lit:f%2===0,edge:C.bronze,split:1});
    if(f%2===0){balcony(x+54,fy+35,76,14,true);garden(x+75,fy+25,34,23,true)}else beam(x+53,fy+45,78,7,C.stone,C.pale);
    beam(x+8,fy+53,W-16,4,C.stone,C.pale);
  }
  for(const px of [8,44,134,168]){col(x+px,y+23,5,G-23,C.bronze,C.gold)}
  smoothStone(x+7,y+G,W-14,H-G);plate(x+40,y+G+1,104,'TORRE DE BRONZE',12,true);rect(x+55,y+G+21,74,56,C.deep);
  doorUnit(x+66,y+H-60,52,60,{color:C.blue,edge:C.gold,double:true});terminal(x+120,y+H-36,13,17);garden(x+13,y+H-26,39,26,true);garden(x+133,y+H-26,38,26,true);
  wallLamp(x+58,y+G+37);wallLamp(x+126,y+G+37);beam(x+4,y+16,W-8,8,C.stone,C.pale);grille(x+15,y+2,33,13);tank(x+70,y+1,45,15);fan(x+144,y+1,15);
 }
 return {vila,cortico,pensao,terracos,varandas,jardim,torre};
}
