import {PALETTE} from './palette.js';
export function createInfraArchitecture(core){
 const P=PALETTE,{ctx,state,rect,box,bricks,plaster,flecks,rails,glow,signSlot,R,pick}=core;
 const C={o:P.outline,deep:P.cavern,d:P.steel[2],iron:P.steel[0],hi:P.steel[1],slate:P.industrial[2],slateHi:P.industrial[3],rock:P.rock[3],rockDark:P.rock[1],stone:P.concrete[2],stoneHi:P.concrete[0],rust:P.brick[1],rustHi:P.brick[4],brick:P.brick[0],wood:P.wood[4],woodHi:P.wood[7],woodD:P.wood[1],blue:P.bluePanel[0],blueHi:P.bluePanel[1],green:P.greenPanel[0],greenHi:P.greenPanel[1],gold:P.bronze[2],amber:P.amber[1],cream:P.amber[2],cyan:P.cyan[0],teal:P.cyan[1],cloth:P.plaster[2]};
 function poly(pts,col){const ys=pts.map(p=>p[1]);for(let y=Math.floor(Math.min(...ys));y<Math.ceil(Math.max(...ys));y++){const a=[];for(let i=0,j=pts.length-1;i<pts.length;j=i++){const [x1,y1]=pts[j],[x2,y2]=pts[i];if((y1>y+.5)!=(y2>y+.5))a.push(x1+(y+.5-y1)*(x2-x1)/(y2-y1))}a.sort((a,b)=>a-b);for(let k=0;k+1<a.length;k+=2){let l=Math.ceil(a[k]-.5),r=Math.ceil(a[k+1]-.5);rect(l,y,r-l,1,col)}}}
 function at(x,y,points,c){poly(points.map(([a,b])=>[x+a,y+b]),c)}
 function line(x,y,x1,y1,col,w=1){x=Math.round(x);y=Math.round(y);x1=Math.round(x1);y1=Math.round(y1);let dx=Math.abs(x1-x),sx=x<x1?1:-1,dy=-Math.abs(y1-y),sy=y<y1?1:-1,err=dx+dy;for(;;){rect(x-Math.floor(w/2),y-Math.floor(w/2),w,w,col);if(x===x1&&y===y1)break;const e=err*2;if(e>=dy){err+=dy;x+=sx}if(e<=dx){err+=dx;y+=sy}}}
 function clip(x,y,w,h,fn){ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();fn();ctx.restore()}
 function bolt(x,y){rect(x,y,2,2,C.o);rect(x,y,1,1,C.hi)}
 function plate(x,y,w,label,h=8){box(x-1,y-1,w+2,h+2,C.d,C.hi);rect(x,y,w,h,C.deep);signSlot(x,y,w,h,label,P.tile[0])}
 function corrugate(x,y,w,h,base=C.blue,hi=C.blueHi,wear=true){
  box(x,y,w,h,base,hi);for(let k=5;k<w-3;k+=8){rect(x+k,y+2,2,h-4,C.d);rect(x+k+2,y+2,1,h-4,hi)}
  if(wear)clip(x+2,y+2,w-4,h-4,()=>{for(let i=0;i<Math.max(4,Math.floor(w*h/640));i++){const px=x+3+Math.floor(R()*(w-7)),py=y+3+Math.floor(R()*(h-6));rect(px,py,2+Math.floor(R()*5),1+Math.floor(R()*3),pick([C.rust,C.iron,C.rock,C.woodD]));if(R()>.6)rect(px,py+2,1,3,C.brick)}})
 }
 function timber(x,y,w,h){rect(x,y,w,h,C.o);clip(x+1,y+1,w-2,h-2,()=>{for(let k=0;k<w;k+=7){const px=x+1+k,c=pick([P.wood[1],P.wood[4],P.wood[5],P.wood[6]]);rect(px,y+1,6,h-2,c);rect(px,y+2,1,h-4,C.woodHi);rect(px+5,y+2,1,h-4,C.woodD);for(let j=0;j<4;j++){const yy=y+4+Math.floor(R()*Math.max(1,h-10));rect(px+2,yy,1,Math.min(6,h-yy+y-2),C.woodD)}if(k%14===0)bolt(px+2,y+4)}})}
 function patch(x,y,w,h,base=C.blue,hi=C.blueHi){box(x,y,w,h,base,hi);bolt(x+2,y+2);bolt(x+w-4,y+h-4);rect(x+3,y+h-3,w-6,1,C.d)}
 function beam(x,y,w,h,col=C.d){box(x,y,w,h,col??C.d,C.hi);rect(x+2,y+h-2,w-4,1,C.o)}
 function roof(x,y,w,segments){ // stepped metal silhouette, no sky
  const pts=[];for(let i=0;i<segments.length;i++){const [xx,yy]=segments[i];pts.push([x+xx,y+yy])}for(let i=segments.length-1;i>=0;i--)pts.push([x+segments[i][0],y+segments[i][1]+6]);poly(pts,C.o);
  for(let i=0;i<segments.length-1;i++){const [a,b]=segments[i],[c,d]=segments[i+1];line(x+a,y+b+1,x+c,y+d+1,pick([C.iron,C.rustHi,C.blueHi]),2);line(x+a,y+b+3,x+c,y+d+3,C.d,3);for(let j=a+4;j<c-2;j+=9){const yy=y+b+(d-b)*(j-a)/Math.max(1,c-a);rect(x+j,yy+1,2,4,C.iron)}}
 }
 function meter(x,y,w=11,h=14){box(x,y,w,h,C.d,C.hi);rect(x+2,y+3,w-4,4,state.lights?C.teal:C.iron);rect(x+3,y+4,w-6,1,state.lights?C.cyan:C.hi);rect(x+3,y+h-4,2,2,C.rust);state.motionSlots.push({kind:'terminalBlink',x:x+2,y:y+3,w:w-4,h:4,color:C.cyan,speed:.8})}
 function lamp(x,y){rect(x-1,y-5,2,5,C.d);box(x-3,y,6,9,C.woodD,C.iron);rect(x-2,y+1,4,6,state.lights?P.amber[5]:C.d);rect(x-1,y+2,2,4,state.lights?P.amber[3]:C.iron);if(state.lights)glow(x,y+4,19,.19);state.motionSlots.push({kind:'terminalBlink',x:x-2,y:y+1,w:4,h:6,color:C.cream,speed:.75})}
 function cable(pts){for(let i=0;i<pts.length-1;i++)line(...pts[i],...pts[i+1],C.o);for(const [x,y] of pts)rect(x,y,2,2,C.iron)}
 function vent(x,y,w,h){box(x,y,w,h,C.d,C.hi);for(let k=3;k<h-3;k+=3)rect(x+2,y+k,w-4,1,C.iron)}
 function fan(x,y,n=16){box(x,y,n,n,C.deep,C.hi);const rad=Math.floor(n/2)-3,z=Math.floor(n/2);for(let j=-rad;j<=rad;j++){const q=Math.floor(Math.sqrt(rad*rad-j*j));rect(x+z-q,y+z+j,q*2+1,1,C.slate)}state.motionSlots.push({kind:'fan',x:x+2,y:y+2,w:n-4,h:n-4,speed:.6})}
 function laundry(x,y,w){rect(x,y,w,1,C.hi);const garments=[];for(let i=0;i<Math.floor((w-4)/12);i++)garments.push({x:3+i*12,w:8,h:9+(i%3)*3,color:pick([C.cloth,P.tile[1],P.coral[1],C.blueHi])});state.motionSlots.push({kind:'laundry',x,y:y+1,w,h:15,garments})}
 function crate(x,y,w=15,h=13){box(x,y,w,h,C.wood,C.woodHi);rect(x+3,y+3,w-6,h-6,C.woodD);line(x+3,y+h-4,x+w-4,y+3,C.woodHi);rect(x+3,y+2,2,h-4,C.woodHi)}
 function bucket(x,y){at(x,y,[[0,2],[13,2],[11,14],[3,14]],C.o);at(x,y,[[1,3],[12,3],[10,13],[4,13]],C.blue);rect(x+2,y+3,9,1,C.hi);rect(x+4,y+5,1,5,C.blueHi);rect(x+3,y,7,1,C.iron)}
 function rubble(x,y,w){for(let k=0;k<w;k+=9){const n=4+Math.floor(R()*7),h=2+Math.floor(R()*4);at(x+k,y-h,[[0,h],[2,1],[n-1,0],[n,h]],pick([C.rock,C.stone,C.slate,C.iron]));rect(x+k+2,y-h+1,Math.min(3,n-2),1,C.stoneHi)}}
 function door(x,y,w=38,h=60,style='wood',options={}){
  state.doorRects.push({id:'door_'+(state.doorRects.length+1),x,y,w,h,kind:style==='open'?'passage':'door',clearW:w-6,clearH:h-5});
  rect(x-1,y-1,w+2,h+1,C.o);
  if(style==='open'){box(x,y,w,h,C.woodD,C.woodHi);rect(x+3,y+3,w-6,h-4,C.deep);rect(x+5,y+5,w-10,h-7,C.rockDark);rect(x+6,y+5,w-12,2,state.lights?P.amber[5]:C.d);rect(x+6,y+h-9,w-12,7,C.rock);rect(x+3,y+h-3,w-6,2,C.o);return}
  box(x,y,w,h,style==='metal'?C.iron:C.woodD,style==='metal'?C.hi:C.woodHi);
  if(style==='metal'){
   corrugate(x+3,y+3,w-6,h-6,options.color??C.green,options.hi??C.greenHi,false);rect(x+4,y+h-14,w-8,8,C.d);
   if(options.glass!==false)window(x+7,y+7,w-14,15,{lit:options.lit!==false,shade:'slat',edge:C.hi});
   rect(x+w-8,y+h-27,2,4,C.gold);
  }else{
   timber(x+3,y+3,w-6,h-6);const pane=options.pane!==false;
   if(pane)window(x+7,y+6,w-14,19,{lit:options.lit!==false,shade:'curtain',edge:C.woodHi,split:options.split??2});
   rect(x+4,y+h-17,w-8,3,C.woodD);rect(x+4,y+h-17,w-8,1,C.woodHi);
   if(!pane)line(x+5,y+5,x+w-6,y+h-12,C.woodD,2);rect(x+w-8,y+h-24,2,4,C.gold);
  }
  rect(x+2,y+h-3,w-4,2,C.o)
 }
 function window(x,y,w,h,{lit=true,shade='curtain',edge=C.hi,split=2}={}){
  rect(x-1,y-1,w+2,h+2,C.o);box(x,y,w,h,edge,C.iron);let light=lit&&state.lights;rect(x+2,y+2,w-4,h-4,light?P.amber[5]:C.d);
  for(let i=0;i<split;i++){const px=x+2+Math.floor((w-4)*i/split),pw=Math.floor((w-4)/split)-1;const tint=pick([P.amber[4],P.amber[3],P.amber[5]]);rect(px,y+2,pw,h-4,light?tint:C.blue);rect(px,y+2,1,h-4,C.o);
   if(shade==='slat'){for(let j=4;j<h-3;j+=4){rect(px+1,y+j,pw-2,1,light?P.amber[5]:C.d);rect(px+1,y+j+1,pw-2,1,light?P.amber[3]:C.blueHi)}}else if(shade==='curtain'){rect(px+1,y+3,2,h-6,light?C.cloth:C.slate);rect(px+pw-3,y+3,2,h-6,light?P.plaster[1]:C.slate);rect(px+2,y+h-7,pw-4,3,light?C.woodD:C.d)}else{rect(px+2,y+3,1,h-6,light?P.amber[3]:C.blueHi)}
  }
  rect(x+2,y+2,w-4,1,light?C.cream:C.hi);rect(x-1,y+h,w+2,2,C.o);rect(x,y+h,w,1,edge);
 }
 function post(x,y,h){box(x,y,6,h,C.woodD,C.woodHi);rect(x+2,y+4,1,h-6,C.wood);for(let i=9;i<h-5;i+=26)bolt(x+2,y+i)}
 function cargoFrame(x,y,w,h,base=C.blue,hi=C.blueHi){
  corrugate(x,y,w,h,base,hi,true);box(x,y,w,5,C.d,C.hi);box(x,y+h-5,w,5,C.d,C.hi);
  box(x,y,6,h,C.iron,C.hi);box(x+w-6,y,6,h,C.iron,C.hi);for(const xx of [x+2,x+w-4])for(const yy of [y+2,y+h-4])bolt(xx,yy)
 }
 function slab(x,y,w,h=8){box(x,y,w,h,C.stone,C.stoneHi);rect(x+2,y+h-3,w-4,1,C.o);for(let i=7;i<w-3;i+=19)rect(x+i,y+2,2,h-5,C.stoneHi)}
 // Shared facade assemblies. Masonry follows floor heights, all entrances are usable at 1×.
 const WARM=P.amber[5],T=P.tile[0],D=P.rock[1],B=P.brick[1],G=P.greenPanel[0],BL=P.bluePanel[0];
 const shadeBlue=C.blueHi;
 function lintel(x,y,w){beam(x,y,w,5,C.d);rect(x+2,y+1,w-4,1,C.hi)}
 function facadePanel(x,y,w,h,style){
  if(style==='brick') {rect(x,y,w,h,C.o);bricks(x+2,y+2,w-4,h-2);}
  else if(style==='lime'){rect(x,y,w,h,C.o);plaster(x+2,y+2,w-4,h-2);bricks(x+3,y+h-17,Math.min(24,w-6),13)}
  else if(style==='metal')corrugate(x,y,w,h,C.green,C.greenHi,true);
  else timber(x,y,w,h);
 }
 function wallUnit(x,ground,w,h,style,{floors=2,id='01',windowLit=true,roofType='slab',upperBalcony=false}={}){
  const top=ground-h;
  facadePanel(x+1,top+4,w-2,h-4,style);
  // masonry/metal party-wall pillars and parapet, no floating floor slabs
  beam(x+1,top+5,5,h-5,style==='brick'?C.stone:C.d);
  beam(x+w-6,top+5,5,h-5,style==='lime'?C.stone:C.d);
  if(roofType==='slab')slab(x,top,w,8);
  else roof(x,top-3,w,[[0,6],[Math.floor(w*.38),1],[w-1,5]]);
  const firstFloor=ground-83;
  lintel(x+3,firstFloor,w-6);
  door(x+10,ground-60,38,60,style==='metal'?'metal':'wood',{color:style==='metal'?C.green:C.blue,hi:C.greenHi,pane:style!=='metal'});
  const winW=w-60;
  if(winW>=22){window(x+55,ground-51,winW,29,{lit:windowLit,shade:'slat',edge:style==='brick'?C.woodHi:C.hi}); if(style==='lime')patch(x+57,ground-17,Math.min(15,winW-3),12,C.blue,C.blueHi);}
  plate(x+12,ground-74,25,id,8);
  lamp(x+51,ground-53);
  if(w>88)meter(x+w-18,ground-16,10,13);
  for(let i=1;i<floors;i++){
   const floorY=firstFloor-63*i,wy=floorY+15;
   if(floorY<top+4)continue;
   lintel(x+3,floorY,w-6);
   const a=Math.floor((w-24)/2),b=w-25-a;
   window(x+10,wy,a,28,{lit:i%2===1?windowLit:!windowLit,shade:i%2?'curtain':'slat',edge:C.hi});
   window(x+14+a,wy,b,28,{lit:i%2===0,shade:'curtain',edge:C.hi});
   if(upperBalcony){beam(x+4,wy+35,w-8,5,C.d);rails(x+5,wy+23,w-10,13);}
   else {rect(x+8,wy+33,w-16,3,C.stone);rect(x+8,wy+33,w-16,1,C.stoneHi);}
  }
  // Extra height above the upper rooms is a service plenum or storage loft.
  const highest=firstFloor-63*(floors-1),extra=highest-top;
  if(extra>23){
   const yy=top+11,hh=Math.min(16,extra-15);
   if(hh>=8){vent(x+12,yy,Math.min(29,w-26),hh);vent(x+w-42,yy,29,hh);if(w>100)pipeRun([[x+46,yy+hh+3],[x+w-48,yy+hh+3]],4,'water')}
  }
  // top floor detail under parapet
  if(style==='brick') patch(x+w-29,top+10,20,9,C.d,C.hi);
  if(style==='metal') vent(x+w-29,top+11,18,7);
 }
 function streetBlocks(x,y){
  const H=190; wallUnit(x+2,y+H,102,153,'brick',{id:'18',upperBalcony:true});
  wallUnit(x+103,y+H,115,180,'lime',{floors:2,id:'20',windowLit:false,upperBalcony:false});
  wallUnit(x+217,y+H,107,150,'metal',{id:'22',roofType:'sheet',upperBalcony:true});
  // Upper service boxes and low exhausts on separate roof elevations
  box(x+21,y+26,28,11,C.iron,C.hi);vent(x+25,y+28,20,7);
  box(x+139,y+2,35,8,C.iron,C.hi);rect(x+145,y+4,23,2,C.blueHi);
  pipeRun([[x+95,y+37],[x+95,y+113]],6,'water');
  pipeRun([[x+212,y+11],[x+212,y+74],[x+227,y+74]],7,'air');
  cable([[x+7,y+111],[x+96,y+105],[x+140,y+111],[x+216,y+110],[x+321,y+110]]);
  laundry(x+12,y+73,76); // upper balcony only
 }
 function courtyard(x,y){
  const H=235;
  wallUnit(x+2,y+H,91,215,'brick',{floors:3,id:'A1',upperBalcony:false});
  wallUnit(x+92,y+H,104,225,'metal',{floors:3,id:'A2',upperBalcony:true,windowLit:false});
  wallUnit(x+195,y+H,91,189,'wood',{floors:2,id:'A3',roofType:'sheet',upperBalcony:false});
  // Two party walls carry the shared plumbing and cable harness.
  pipeRun([[x+86,y+22],[x+86,y+112],[x+99,y+112]],7,'sewer');
  pipeRun([[x+190,y+13],[x+190,y+142]],6,'water');
  beam(x+5,y+145,277,5,C.iron);
  rails(x+6,y+133,276,13);laundry(x+102,y+132,75);
  cable([[x+7,y+149],[x+84,y+149],[x+193,y+152],[x+279,y+150]]);
  box(x+110,y+2,26,8,C.iron,C.hi);fan(x+260,y+31,15);
 }
 function marketGoods(x,y,w,h,label){
  const rows=Math.floor(h/13),kind=label==='HORTA LOCAL'?'produce':label==='PEIXE & GELO'?'fish':label==='SECO & GRÃOS'?'sacks':label==='COMIDA'?'food':'stock';
  box(x,y,w,h,C.woodD,C.woodHi);
  for(let j=0;j<rows;j++){
   const yy=y+3+j*13;rect(x+2,yy+9,w-4,2,C.woodHi);
   if(kind==='sacks'){
    for(let k=3;k<w-8;k+=11){at(x+k,yy,[[1,3],[3,1],[7,1],[9,3],[10,8],[0,8]],pick([P.plaster[0],P.plaster[1],P.wood[6]]));rect(x+k+3,yy+2,4,1,C.woodD);rect(x+k+1,yy+5,2,3,P.plaster[2]);}
   }else if(kind==='produce'){
    for(let k=3;k<w-8;k+=11){rect(x+k,yy+4,10,5,C.wood);rect(x+k+1,yy+5,8,1,C.woodHi);for(let z=0;z<4;z++){const px=x+k+1+2*z;disc(px,yy+3+(z%2),2,pick([P.hydro[1],P.hydro[2],P.hydro[3],P.brick[2]]))}}
   }else if(kind==='fish'){
    for(let k=3;k<w-11;k+=14){rect(x+k,yy+4,13,5,P.tank[1]);rect(x+k+1,yy+3,11,2,P.tile[1]);rect(x+k+2,yy+3,6,2,P.bluePanel[1]);rect(x+k+8,yy+2,2,4,C.blueHi);rect(x+k+3,yy+3,1,1,C.o);rect(x+k+1,yy+7,11,1,P.cyan[1]);}
   }else if(kind==='food'){
    for(let k=3;k<w-8;k+=11){rect(x+k,yy+7,9,2,C.iron);rect(x+k+1,yy+4,7,3,pick([P.brick[2],P.wood[6],P.plaster[2]]));rect(x+k+2,yy+3,5,1,P.plaster[2])}
   }else for(let k=3;k<w-7;k+=8){const col=pick([P.hydro[1],P.plaster[2],P.brick[2],P.bronze[1],P.tile[1]]);rect(x+k,yy+3,6,6,C.o);rect(x+k+1,yy+4,4,4,col);rect(x+k+1,yy+4,4,1,P.plaster[0]);}
  }
 }
 function marketBay(x,y,w,h,style,label,accent){
  const gy=y+h,side=w-58;
  facadePanel(x,y,w,h,style);lintel(x+2,y+8,w-4);
  box(x+5,y+13,w-10,20,C.d,C.hi);rect(x+8,y+16,w-16,14,C.deep);signSlot(x+9,y+17,w-18,12,label,P.amber[2]);
  for(let k=3;k<w-3;k+=10){rect(x+k,y+37,Math.min(10,w-3-k),8,k%20===3?accent:P.awning[3]);rect(x+k,y+43,Math.min(10,w-3-k),2,C.woodD)}
  // Open stall entrance is at the side; shelves and counter remain clear of it.
  const dx=x+8;door(dx,gy-60,42,60,'open');
  marketGoods(x+56,gy-59,Math.max(18,w-63),40,label);
  box(x+55,gy-17,w-61,17,C.wood,C.woodHi);
  lamp(x+54,gy-65);
  beam(x,gy-86,5,86,C.d);beam(x+w-5,gy-86,5,86,C.d);
 }
 function marketLower(x,y){
  const H=136; const top=y+17;
  rect(x+2,top,340,119,C.o);bricks(x+4,top+1,336,30);
  slab(x+1,y+12,342,8);
  marketBay(x+4,y+36,110,100,'brick','SECO & GRÃOS',P.awning[0]);
  marketBay(x+114,y+36,111,100,'metal','HORTA LOCAL',P.awning[4]);
  marketBay(x+225,y+36,115,100,'lime','PEIXE & GELO',P.tank[1]);
  // Separate overhead fascia and requisition board (all text external).
  box(x+101,y+22,142,14,C.d,C.hi);rect(x+105,y+25,134,8,C.deep);signSlot(x+106,y+25,132,8,'MERCADO DO FUNDO');
  beam(x+27,y+8,6,5);beam(x+73,y+8,6,5);beam(x+263,y+9,6,4);beam(x+315,y+9,6,4);pipeRun([[x+20,y+7],[x+83,y+7]],6,'water');pipeRun([[x+255,y+7],[x+325,y+7]],8,'air');
  cable([[x+7,y+34],[x+95,y+34],[x+245,y+34],[x+337,y+34]]);
 }
 function marketHall(x,y){
  const H=198;
  facadePanel(x+2,y+16,306,H-16,'brick');slab(x+1,y+9,308,9);
  // Mixed upper rooms: shared deck, occupied and empty windows.
  for(let i=0;i<5;i++){const xx=x+14+i*58;window(xx,y+30,40,29,{lit:i!==2,shade:i%2?'slat':'curtain',edge:C.woodHi});}
  beam(x+4,y+65,302,5,C.d);rails(x+5,y+56,300,14);laundry(x+128,y+54,80);
  // Passage under the old housing, flanked by two fully detailed market bays.
  marketBay(x+3,y+99,108,99,'metal','REVENDA',P.awning[4]);
  marketBay(x+199,y+99,108,99,'lime','COMIDA',P.awning[0]);
  box(x+114,y+99,82,99,C.d,C.hi);rect(x+119,y+111,72,87,C.deep);
  at(x+119,y+111,[[0,0],[72,0],[72,87],[0,87]],C.deep);
  rect(x+124,y+124,62,74,C.rockDark);rect(x+131,y+132,48,66,C.deep);
  passage(x+133,y+138,44,60);rect(x+126,y+192,58,6,C.slate);
  for(let i=0;i<3;i++){rect(x+125+i*2,y+128+i*3,62-i*4,2,C.d)}
  lamp(x+123,y+119);lamp(x+188,y+119);
  box(x+55,y+73,201,21,C.d,C.hi);rect(x+59,y+77,193,13,C.deep);signSlot(x+60,y+78,191,11,'GALERIA DO NÍVEL -6');
  pipeRun([[x+19,y+5],[x+89,y+5]],7,'air');box(x+252,y+1,37,9,C.iron,C.hi);vent(x+257,y+3,27,5);
 }
 function passage(x,y,w,h){state.doorRects.push({id:'door_'+(state.doorRects.length+1),x,y,w,h,kind:'passage',clearW:w-6,clearH:h-5})}
 // Modular utility pipes. The cross section is evaluated on integer coordinates
 // and follows the same orientation at the edge of every compatible connector.
 const NET={
  water:{diam:14,colors:[P.outline,P.tank[0],P.tank[1],P.tank[2],P.bluePanel[1],P.tank[1],P.steel[2]],band:P.cyan[0],brace:P.tank[0],name:'ÁGUA'},
  sewer:{diam:22,colors:[P.outline,P.wood[1],P.concrete[2],P.concrete[0],P.concrete[1],P.concrete[2],P.wood[3]],band:P.brick[4],brace:P.wood[1],name:'ESGOTO'},
  air:{diam:34,colors:[P.outline,P.steel[3],P.steel[0],P.steel[1],P.bluePanel[1],P.steel[0],P.steel[2]],band:P.bronze[1],brace:P.steel[2],name:'AR'}
 };
 function pipeRun(points,diam,net){
  const pal=NET[net].colors,r=diam/2;
  let minX=Math.floor(Math.min(...points.map(p=>p[0]))-r),maxX=Math.ceil(Math.max(...points.map(p=>p[0]))+r);
  let minY=Math.floor(Math.min(...points.map(p=>p[1]))-r),maxY=Math.ceil(Math.max(...points.map(p=>p[1]))+r);
  for(let yy=minY;yy<maxY;yy++)for(let xx=minX;xx<maxX;xx++){
   let best=1e9,side=0;
   for(let i=1;i<points.length;i++){const [ax,ay]=points[i-1],[bx,by]=points[i],dx=bx-ax,dy=by-ay,L=Math.hypot(dx,dy)||1;let t=Math.max(0,Math.min(1,((xx+.5-ax)*dx+(yy+.5-ay)*dy)/(L*L)));let vx=xx+.5-ax-t*dx,vy=yy+.5-ay-t*dy,dist=vx*vx+vy*vy;if(dist<best){best=dist;side=(-dy*vx+dx*vy)/L}}
   if(best>r*r)continue;
   const q=(side/r+1)/2;let c= q<.10||q>.92?pal[0]:q<.19?pal[1]:q<.30?pal[2]:q<.39?pal[3]:q<.58?pal[4]:q<.77?pal[5]:pal[6];
   if(best>(r-1)**2)c=pal[0];rect(xx,yy,1,1,c);
  }
 }
 function flange(x,y,net,orient='h'){const {diam,brace,band}=NET[net];const r=diam/2;
  if(orient==='h'){box(x-3,y-r-3,7,diam+6,brace,C.hi);rect(x-2,y-r-1,2,diam+2,band);bolt(x-1,y-r-2);bolt(x-1,y+r-1)}
  else {box(x-r-3,y-3,diam+6,7,brace,C.hi);rect(x-r-1,y-2,diam+2,2,band);bolt(x-r-2,y-1);bolt(x+r-1,y-1)}
 }
 function bracket(x,y,net,orient='h'){const r=NET[net].diam/2; if(orient==='h'){beam(x-7,y-r-11,14,7);beam(x-7,y+r+4,14,7);rect(x-3,y-r-4,6,4,C.d);rect(x-3,y+r,6,4,C.d);}else{beam(x-r-11,y-7,7,14);beam(x+r+4,y-7,7,14);rect(x-r-4,y-3,4,6,C.d);rect(x+r,y-3,4,6,C.d)}}
 function handValve(x,y,net){const c=net==='water'?P.cyan[1]:P.brick[2];beam(x-4,y-12,8,16,C.d);disc(x,y-16,9,C.o);disc(x,y-16,7,c);disc(x,y-16,4,C.o);rect(x-1,y-23,2,14,C.hi);rect(x-7,y-17,14,2,c);disc(x,y-16,2,C.hi)}
 function disc(cx,cy,r,col){for(let j=-r;j<=r;j++){const q=Math.floor(Math.sqrt(Math.max(0,r*r-j*j)));rect(cx-q,cy+j,q*2+1,1,col)}}
 function segment(net,shape,x,y){
  const {diam}=NET[net];let points;
  if(shape==='h'){
   points=[[x-30,y+32],[x+142,y+32]];
   bracket(x+35,y+32,net);bracket(x+78,y+32,net);pipeRun(points,diam,net);
   flange(x+6,y+32,net);flange(x+105,y+32,net);rect(x+33,y+32-diam/2,4,diam,C.d);rect(x+76,y+32-diam/2,4,diam,C.d);
   if(net==='water')handValve(x+56,y+32,net);
   if(net==='sewer'){flange(x+56,y+32,net);rect(x+48,y+30,16,4,C.rust);bolt(x+54,y+29)}
   if(net==='air'){flange(x+56,y+32,net);rect(x+44,y+20,8,3,C.d);rect(x+61,y+20,8,3,C.d)}
  }else if(shape==='v'){
   bracket(x+32,y+35,net,'v');bracket(x+32,y+77,net,'v');pipeRun([[x+32,y-30],[x+32,y+142]],diam,net);
   flange(x+32,y+6,net,'v');flange(x+32,y+105,net,'v');rect(x+32-diam/2,y+33,diam,4,C.d);rect(x+32-diam/2,y+75,diam,4,C.d);flange(x+32,y+56,net,'v');
   if(net==='water'){beam(x+35,y+54,13,6,C.d);disc(x+48,y+57,6,C.o);disc(x+48,y+57,4,P.cyan[1]);rect(x+47,y+51,2,12,C.hi)}
  }else{
   points=[[x-30,y+32],[x+56,y+32]];
   for(let a=1;a<=12;a++){let t=-Math.PI/2+a*Math.PI/24;points.push([x+56+24*Math.cos(t),y+56+24*Math.sin(t)])}
   points.push([x+80,y+142]);
   bracket(x+30,y+32,net);bracket(x+80,y+83,net,'v');pipeRun(points,diam,net);
   flange(x+6,y+32,net);flange(x+80,y+105,net,'v');rect(x+28,y+32-diam/2,4,diam,C.d);rect(x+80-diam/2,y+81,diam,4,C.d);
   if(net==='sewer')flange(x+80,y+77,net,'v');
  }
 }
 function waterH(x,y){segment('water','h',x,y)}function waterV(x,y){segment('water','v',x,y)}function waterE(x,y){segment('water','e',x,y)}
 function sewerH(x,y){segment('sewer','h',x,y)}function sewerV(x,y){segment('sewer','v',x,y)}function sewerE(x,y){segment('sewer','e',x,y)}
 function airH(x,y){segment('air','h',x,y)}function airV(x,y){segment('air','v',x,y)}function airE(x,y){segment('air','e',x,y)}
 function hazard(x,y,w){box(x,y,w,8,C.d,C.hi);for(let i=4;i<w-4;i+=10)for(let j=0;j<4;j++)rect(x+i-j,y+2+j,5,1,P.amber[0])}
 function rotorHousing(x,y,size,panel){
  // Industrial cast frame, dark bore and beveled rim. Rotor drawn dynamically.
  box(x,y,size,size,panel,C.hi);box(x+5,y+5,size-10,size-10,C.d,C.blueHi);
  const r=Math.floor(size/2)-9,cx=x+Math.floor(size/2),cy=y+Math.floor(size/2);
  disc(cx,cy,r+4,C.o);disc(cx,cy,r+2,C.iron);disc(cx,cy,r,C.deep);
  for(const [a,b,dx,dy] of [[x+5,y+5,1,1],[x+size-6,y+5,-1,1],[x+5,y+size-6,1,-1],[x+size-6,y+size-6,-1,-1]]){
   poly([[a,b],[a+dx*18,b],[a,b+dy*18]],C.iron);line(a+dx*2,b+dy*2,a+dx*12,b+dy*2,C.hi);bolt(a+dx*3,b+dy*3)
  }
  for(let i=0;i<8;i++){const a=i*Math.PI/4,xx=Math.round(cx+Math.cos(a)*(r+2)),yy=Math.round(cy+Math.sin(a)*(r+2));bolt(xx,yy)}
  const sz=r*2-2;
  state.motionSlots.push({kind:'fan',x:cx-r+1,y:cy-r+1,w:sz,h:sz,speed:.43,guard:true});
  for(const [xx,yy] of [[x+4,y+4],[x+size-7,y+4],[x+4,y+size-7],[x+size-7,y+size-7]])bolt(xx,yy);
 }
 function equipmentPanel(x,y,w,h,label){
  box(x,y,w,h,C.d,C.hi);rect(x+3,y+3,w-6,10,C.deep);signSlot(x+4,y+4,w-8,8,label);
  rect(x+5,y+18,w-10,h-23,C.iron);rect(x+7,y+20,w-14,9,C.deep);
  rect(x+9,y+22,w-18,5,state.lights?P.cyan[1]:C.d);state.motionSlots.push({kind:'terminalBlink',x:x+9,y:y+22,w:w-18,h:5,color:P.cyan[0],speed:.6});
  for(let j=0;j<3;j++)rect(x+8+j*7,y+h-9,3,3,state.lights?pick([P.hydro[0],P.amber[1],P.coral[1]]):C.d);
 }
 function giantFan(x,y){
  const W=180,H=178;beam(x+8,y+H-12,W-16,12,C.d);box(x+4,y+14,W-8,152,C.iron,C.hi);beam(x+15,y+160,14,9,C.d);beam(x+148,y+160,14,9,C.d);
  rotorHousing(x+11,y+21,132,C.blue);equipmentPanel(x+145,y+76,26,49,'V01');
  vent(x+145,y+135,26,20);hazard(x+12,y+153,150);lamp(x+157,y+49);
  pipeRun([[x+145,y+15],[x+145,y+39],[x+169,y+39]],9,'air');
 }
 function twinFan(x,y){
  const W=294,H=166;beam(x+4,y+H-12,W-8,12,C.d);box(x+4,y+12,W-8,142,C.iron,C.hi);
  rotorHousing(x+9,y+26,118,C.green);rotorHousing(x+166,y+26,118,C.blue);
  box(x+119,y+16,55,128,C.d,C.hi);equipmentPanel(x+130,y+49,34,49,'V02');
  vent(x+130,y+107,32,22);lamp(x+147,y+35);hazard(x+10,y+144,274);
  // Top manifold is capped with metal hoods.
  box(x+31,y+4,66,10,C.d,C.hi);box(x+191,y+4,66,10,C.d,C.hi);rect(x+34,y+6,60,2,C.iron);rect(x+194,y+6,60,2,C.iron);
 }
 function tankUnit(x,y,w,h,kind){
  // Rounded end caps with darker shoulders, bands and a fluid inspection slit.
  const col=kind==='water'?P.tank[1]:P.concrete[2],hi=kind==='water'?P.tank[2]:P.concrete[1];
  at(x,y,[[0,10],[6,2],[w-6,2],[w,10],[w,h-7],[w-7,h],[7,h],[0,h-7]],C.o);
  at(x,y,[[2,11],[8,4],[w-8,4],[w-2,11],[w-2,h-8],[w-9,h-2],[9,h-2],[2,h-8]],col);
  rect(x+5,y+13,5,h-26,hi);rect(x+w-10,y+13,5,h-26,C.d);rect(x+8,y+9,w-16,3,hi);rect(x+8,y+h-9,w-16,3,C.d);
  for(const yy of [y+19,y+h-20]){rect(x,yy,w,5,C.d);rect(x+2,yy+1,w-4,1,C.hi)}
  box(x+w-21,y+32,12,h-64,C.d,C.hi);rect(x+w-18,y+35,6,h-70,kind==='water'?P.tank[1]:P.greenPanel[0]);rect(x+w-18,y+38,6,3,kind==='water'?P.cyan[1]:P.hydro[1]);
  if(kind==='water')state.motionSlots.push({kind:'waterBubbles',x:x+w-18,y:y+35,w:6,h:h-70,speed:.48});
  box(x+Math.floor(w/2)-12,y-5,24,9,C.iron,C.hi);
  beam(x+8,y+h,8,8,C.d);beam(x+w-16,y+h,8,8,C.d);
 }
 function pumpStation(x,y){
  const W=286,H=165;beam(x+3,y+H-10,W-6,10,C.d);
  // Water and sewage separation; no traversal openings.
  box(x+6,y+22,274,131,C.d,C.hi);corrugate(x+8,y+24,270,127,C.d,C.iron,false);
  pipeRun([[x-30,y+105],[x+39,y+105],[x+39,y+48],[x+89,y+48]],22,'sewer');
  pipeRun([[x+198,y+38],[x+248,y+38],[x+248,y+105],[x+316,y+105]],14,'water');
  flange(x+6,y+105,'sewer');flange(x+280,y+105,'water');handValve(x+247,y+105,'water');
  tankUnit(x+48,y+44,72,99,'sewer');tankUnit(x+170,y+44,72,99,'water');
  equipmentPanel(x+128,y+76,34,62,'P01');lamp(x+145,y+62);
  box(x+61,y+28,164,14,C.d,C.hi);rect(x+64,y+31,158,8,C.deep);signSlot(x+65,y+31,156,8,'BOMBAS / TRATAMENTO');
  hazard(x+49,y+151,191);
  // Overpressure vent plume sits within clear overhead headroom.
  beam(x+36,y+20,9,24,C.iron);vent(x+33,y+17,15,8);state.motionSlots.push({kind:'vapor',x:x+30,y:y+1,w:22,h:15,speed:.35,powered:true});
 }
 function cell(x,y,w,h,label=null){
  box(x,y,w,h,C.d,C.hi);box(x+3,y+3,w-6,h-6,C.blue,C.blueHi);
  rect(x+8,y+6,w-16,5,C.iron);rect(x+7,y+12,5,h-22,C.iron);
  for(let j=16;j<h-13;j+=7)rect(x+14,y+j,w-25,3,C.d);
  box(x+6,y-5,9,7,P.coral[1],C.hi);box(x+w-15,y-5,9,7,C.iron,C.hi);
  rect(x+w-15,y+13,8,h-24,C.deep);
  for(let j=0;j<4;j++)rect(x+w-13,y+17+j*5,4,3,state.lights?(j<3?P.hydro[0]:P.amber[1]):C.d);
  state.motionSlots.push({kind:'terminalBlink',x:x+w-13,y:y+17,w:4,h:3,color:P.cyan[3],speed:.55});
  if(label){rect(x+5,y+h-12,w-10,8,C.deep);signSlot(x+6,y+h-12,w-12,8,label);}
 }
 function batteryRack(x,y){
  const W=216,H=128;beam(x+5,y+H-12,W-10,12,C.d);box(x+4,y+9,W-8,105,C.iron,C.hi);
  for(let i=0;i<4;i++){cell(x+12+i*48,y+39,44,65,'B'+(i+1));}
  box(x+12,y+17,192,15,C.d,C.hi);rect(x+15,y+20,186,9,C.deep);signSlot(x+16,y+20,184,9,'BANCO DE BATERIAS');
  cable([[x+22,y+38],[x+22,y+33],[x+176,y+33],[x+176,y+38]]);
  for(let i=0;i<4;i++){const xx=x+22+i*48;line(xx,y+34,xx,y+38,P.coral[1],2);line(xx+24,y+34,xx+24,y+38,C.d,2);bolt(xx+1,y+40)}
  for(let i=0;i<3;i++)beam(x+8+i*96,y+104,8,10,C.d);
  rect(x+5,y+24,6,8,state.lights?P.amber[0]:C.d);hazard(x+14,y+112,188);
 }
 function batteryCabinet(x,y){
  const W=106,H=104;beam(x+5,y+H-7,W-10,7,C.d);box(x+5,y+11,W-10,86,C.iron,C.hi);
  cell(x+11,y+37,44,54,'B-12');equipmentPanel(x+61,y+38,33,46,'12V');
  box(x+12,y+16,82,15,C.d,C.hi);rect(x+15,y+19,76,9,C.deep);signSlot(x+16,y+19,74,9,'ENERGIA AUX.');
  cable([[x+21,y+35],[x+21,y+32],[x+78,y+32],[x+78,y+38]]);vent(x+62,y+87,32,8);
 }
 return {streetBlocks,courtyard,marketLower,marketHall,waterH,waterV,waterE,sewerH,sewerV,sewerE,airH,airV,airE,giantFan,twinFan,pumpStation,batteryRack,batteryCabinet};
}
function connector(net,side,x,y,diameter){return {network:net,side,x,y,diameter}}
const pipeDefs=[['water','agua','Água',14],['sewer','esgoto','Esgoto',22],['air','ar','Ventilação',34]].flatMap(([net,slug,label,diam])=>[
 {id:'tubo_'+slug+'_horizontal',name:label+' · trecho horizontal',category:'tubulação',district:'D06/D07',floors:0,w:112,h:64,fn:net+'H',description:'Trecho reto modular com flanges e suportes.',connectors:[connector(net,'left',0,32,diam),connector(net,'right',112,32,diam)]},
 {id:'tubo_'+slug+'_vertical',name:label+' · trecho vertical',category:'tubulação',district:'D06/D07',floors:0,w:64,h:112,fn:net+'V',description:'Prumada modular com juntas e suportes.',connectors:[connector(net,'top',32,0,diam),connector(net,'bottom',32,112,diam)]},
 {id:'tubo_'+slug+'_curva',name:label+' · curva 90°',category:'tubulação',district:'D06/D07',floors:0,w:112,h:112,fn:net+'E',description:'Curva modular conectável ao trecho horizontal e à prumada.',connectors:[connector(net,'left',0,32,diam),connector(net,'bottom',80,112,diam)]}
]);
export const INFRA_DEFS=Object.freeze([
 {id:'rua_geminada_operaria_d06',name:'Rua Geminada Operária',category:'habitação',district:'D06',floors:2,w:326,h:190,fn:'streetBlocks',description:'Três fachadas coladas, em tijolos, reboco e chapas, com redes de serviço e moradias superiores.'},
 {id:'cortico_subterraneo_d07',name:'Cortiço das Prumadas',category:'habitação',district:'D07',floors:3,w:288,h:235,fn:'courtyard',description:'Conjunto contínuo de habitações simples em três níveis, instalações expostas e galeria compartilhada.'},
 {id:'mercado_do_fundo_d07',name:'Mercado do Fundo',category:'comércio',district:'D07',floors:1,w:344,h:136,fn:'marketLower',description:'Feira popular de três boxes: grãos, horta subterrânea e peixe. Três acessos livres.'},
 {id:'galeria_mercado_d06',name:'Galeria Popular',category:'comércio',district:'D06',floors:2,w:310,h:198,fn:'marketHall',description:'Galeria de passagem com dois comércios e habitações superiores.'},
 ...pipeDefs,
 {id:'ventilador_gigante_d07',name:'Ventilador de Exaustão',category:'ventilação',district:'D07',floors:0,w:180,h:178,fn:'giantFan',description:'Exaustor industrial de grande porte, rotor dinâmico, proteção e painel.'},
 {id:'estacao_ventilacao_dupla_d06',name:'Estação de Ventilação Dupla',category:'ventilação',district:'D06',floors:0,w:294,h:166,fn:'twinFan',description:'Dois rotores independentes, estrutura de aço e quadro de controle.'},
 {id:'central_bombas_d07',name:'Central de Bombas e Tratamento',category:'saneamento',district:'D07',floors:0,w:286,h:165,fn:'pumpStation',description:'Reservatórios segregados de água e esgoto, tubulações, inspeção e painel.',connectors:[connector('sewer','left',0,105,22),connector('water','right',286,105,14)]},
 {id:'banco_baterias_d06',name:'Banco de Baterias Estacionárias',category:'energia',district:'D06',floors:0,w:216,h:128,fn:'batteryRack',description:'Quatro células industriais com indicadores de carga e barramento.'},
 {id:'bateria_energia_aux_d07',name:'Armário de Energia Auxiliar',category:'energia',district:'D07',floors:0,w:106,h:104,fn:'batteryCabinet',description:'Bateria e conversor protegidos em armário técnico, com luzes dinâmicas.'}
]);
