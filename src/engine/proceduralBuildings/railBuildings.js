import {PALETTE} from './palette.js';
export function createRailArchitecture(core){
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
 // All walking coordinates use top-left logical pixels (the physical deck top).
 function hazard(x,y,w,h=7){box(x,y,w,h,C.d,C.hi);for(let i=4;i<w-3;i+=10)for(let j=0;j<h-3;j++)rect(x+i-j,y+1+j,Math.min(5,w-i),1,P.amber[0])}
 function steelColumn(x,y,h,w=12){if(h<=0)return;box(x,y,w,h,C.d,C.hi);rect(x+3,y+2,w-6,h-4,C.iron);rect(x+4,y+2,1,h-4,C.blueHi);for(let j=8;j<h-7;j+=24){rect(x+1,y+j,w-2,3,C.d);bolt(x+2,y+j)}}
 function crossBrace(x1,y1,x2,y2){line(x1,y1,x2,y2,C.o,6);line(x1,y1,x2,y2,C.iron,3);line(x1,y1-1,x2,y2-1,C.hi,1);bolt(x1,y1);bolt(x2,y2)}
 function railing(x,y,w,h=26,tint=C.iron){for(let i=1;i<w-1;i+=14){rect(x+i,y,3,h,C.o);rect(x+i+1,y+1,1,h-1,tint)}rect(x,y,w,3,C.o);rect(x,y,w,1,C.hi);rect(x,y+12,w,2,C.d);rect(x,y+h-3,w,2,C.d)}
 function grating(x,y,w,h=10,edge=true){
  // Ends have an identical cross section for modular seam alignment.
  rect(x,y,w,h,C.o);rect(x,y,w,2,C.hi);rect(x,y+2,w,h-3,C.d);rect(x,y+h-2,w,1,C.iron);
  for(let i=5;i<w-5;i+=9){rect(x+i,y+3,4,2,C.iron);rect(x+i,y+5,4,2,C.o)}
  if(edge){for(let i=7;i<w-5;i+=28)bolt(x+i,y+6)}
 }
 function columnFoot(x,y,w=23){box(x,y-7,w,7,C.d,C.hi);bolt(x+2,y-5);bolt(x+w-4,y-5)}
 function indicator(x,y,color=P.hydro[0]){box(x-2,y-2,7,7,C.o,C.hi);rect(x,y,3,3,state.lights?color:C.iron);state.motionSlots.push({kind:'terminalBlink',x,y,w:3,h:3,color:P.amber[2],speed:1.1})}
 function panel(x,y,w,h,label){box(x,y,w,h,C.d,C.hi);rect(x+3,y+3,w-6,9,C.deep);signSlot(x+4,y+4,w-8,7,label);rect(x+4,y+17,w-8,8,C.o);rect(x+6,y+19,w-12,4,state.lights?C.teal:C.iron);state.motionSlots.push({kind:'terminalBlink',x:x+6,y:y+19,w:w-12,h:4,color:P.cyan[3],speed:.9});for(let i=0;i<3;i++)rect(x+5+i*6,y+h-7,3,3,i%2?C.rust:C.gold)}
 function passage(x,y,w,h,kind='passage',condition){state.doorRects.push({id:'door_'+(state.doorRects.length+1),x,y,w,h,kind,clearW:w-6,clearH:h-5,...(condition?{condition}: {})})}
 function signBoard(x,y,w,h,label){box(x,y,w,h,C.d,C.hi);rect(x+3,y+3,w-6,h-6,C.cavern??C.deep);signSlot(x+4,y+3,w-8,h-6,label)}
 // Railroad visual datum: all main-line running surfaces meet at the very same Y.
 // The 8 px cross section at endpoints is identical across modules. No baked train.
 function railBed(x,y,w){
  rect(x,y,w,2,C.hi);rect(x,y+2,w,2,C.iron);rect(x,y+4,w,1,C.o);rect(x,y+5,w,3,C.d);
  for(let i=6;i<w-6;i+=12){rect(x+i,y+5,6,3,C.woodD);rect(x+i,y+5,6,1,C.stoneHi);rect(x+i+2,y+6,2,1,C.iron)}
 }
 function deck(x,y,w,base=C.d){rect(x,y+8,w,15,C.o);rect(x,y+8,w,2,C.iron);rect(x,y+10,w,10,base);rect(x,y+20,w,2,C.hi);rect(x,y+22,w,1,C.o);
  for(let i=9;i<w-6;i+=20){rect(x+i,y+12,10,5,C.d);rect(x+i+1,y+13,8,1,C.iron);bolt(x+i+3,y+16)}
  railBed(x,y,w);
 }
 function girder(x,y,w,h=36){box(x,y,w,h,C.d,C.hi);rect(x+4,y+5,w-8,h-10,C.deep);for(let xx=7;xx<w-15;xx+=34){const end=Math.min(xx+34,w-6);crossBrace(x+xx,y+6,x+end,y+h-5);crossBrace(x+xx,y+h-5,x+end,y+6);rect(x+xx,y+5,3,h-10,C.iron)}
  beam(x+1,y+1,w-2,5,C.iron);beam(x+1,y+h-5,w-2,5,C.iron);
 }
 function signal(x,y){ // x/y = upper-left housing; visual only
  steelColumn(x+5,y+29,26,5);box(x,y,14,30,C.d,C.hi);
  for(let j=0;j<3;j++){box(x+3,y+3+j*8,8,7,C.o,C.iron);rect(x+5,y+5+j*8,4,3,C.rockDark)}
  state.motionSlots.push({kind:'railSignal',id:'signal_'+(state.motionSlots.filter(s=>s.kind==='railSignal').length+1),x:x+4,y:y+4,w:6,h:24});
 }
 function concretePier(x,y,w,h){
  const head=10;
  at(x,y,[[0,0],[w,0],[w,h],[0,h]],C.o);
  at(x,y,[[2,2],[w-2,2],[w-2,h-1],[2,h-1]],P.concrete[2]);
  rect(x+3,y+3,Math.max(2,w-9),h-5,P.concrete[0]);rect(x+4,y+3,3,h-5,P.concrete[1]);rect(x+w-7,y+4,4,h-5,C.stone);
  for(let j=15;j<h-4;j+=24){rect(x+2,y+j,w-4,2,C.stone);rect(x+3,y+j+2,w-6,1,C.stoneHi)}
  flecks(x+4,y+head,w-12,h-15,[P.plaster[1],P.concrete[2],P.wood[3]],Math.max(5,h/7),3);
  slab(x-7,y-5,w+14,10);slab(x-5,y+h-7,w+10,7);
 }
 function metalSupport(x,y,h,w=17){steelColumn(x,y+12,h-17,w);beam(x-10,y,w+20,13,C.iron);columnFoot(x-5,y+h,w+10);}
 function serviceCable(x,y,w){line(x+4,y,x+w-5,y,C.d,2);for(let i=16;i<w-8;i+=36){rect(x+i,y-3,3,7,C.iron);bolt(x+i,y-1)}}
 function bareSegment(x,y){deck(x,y+110,128,C.d);for(const xx of [20,107]){rect(x+xx-3,y+133,6,10,C.iron);bolt(x+xx-1,y+138)}}
 function steelViaduct(x,y){
  const W=256,H=240,Y=110;
  metalSupport(x+33,y+Y+20,H-Y-20,19);metalSupport(x+204,y+Y+20,H-Y-20,19);
  // V-braces connect the deck to footing; clear street arcade below the track.
  crossBrace(x+43,y+Y+31,x+93,y+H-5);crossBrace(x+213,y+Y+31,x+163,y+H-5);
  columnFoot(x+83,y+H,21);columnFoot(x+153,y+H,21);
  girder(x+4,y+Y+22,W-8,28);deck(x,y+Y,W,C.blue);
  serviceCable(x,y+Y+52,W);
  lamp(x+16,y+Y+57);lamp(x+240,y+Y+57);
  signBoard(x+88,y+Y+56,80,17,'VIA ELEVADA');
  beam(x+98,y+Y+48,4,8,C.iron);beam(x+154,y+Y+48,4,8,C.iron);
  // Signal positioned just before rail, not part of a vehicle or train clearance.
  signal(x+232,y+Y-55);
 }
 function concreteViaduct(x,y){
  const W=284,H=240,Y=110;
  // Two wide concrete piers with tapered capitals, supporting full-length deck.
  for(const xx of [22,230]){concretePier(x+xx,y+Y+33,32,H-Y-33);at(x+xx-12,y+Y+22,[[0,0],[56,0],[43,16],[13,16]],C.stone);line(x+xx-10,y+Y+23,x+xx+42,y+Y+23,C.stoneHi,2)}
  slab(x+1,y+Y+22,W-2,19);
  for(let k=18;k<W-10;k+=36){rect(x+k,y+Y+25,2,13,C.stone);rect(x+k+1,y+Y+26,1,10,C.stoneHi)}
  deck(x,y+Y,W,P.concrete[2]);serviceCable(x,y+Y+44,W);
  lamp(x+100,y+Y+49);lamp(x+184,y+Y+49);
  for(const xx of [28,236]){hazard(x+xx,y+H-16,20,8);rect(x+xx+1,y+H-34,4,12,C.rust)}
  // Maintenance niche, no door slot because it's a technical hatch.
  box(x+123,y+Y+44,38,22,C.iron,C.hi);vent(x+127,y+Y+48,30,14);
 }
 function trussViaduct(x,y){
  const W=336,H=240,Y=110;
  for(const xx of [22,297]){metalSupport(x+xx,y+Y+63,H-Y-63,17)}
  // Deep open lattice below the rails, no cross beams in the train envelope.
  girder(x+2,y+Y+22,W-4,45);
  deck(x,y+Y,W,C.blue);for(const xx of [32,302]){hazard(x+xx-12,y+Y+67,24,7)}
  serviceCable(x,y+Y+69,W);lamp(x+83,y+Y+77);lamp(x+253,y+Y+77);
  beam(x+143,y+Y+62,4,12);beam(x+189,y+Y+62,4,12);signBoard(x+136,y+Y+74,64,14,'PONTE 06');
 }
 function suspendedViaduct(x,y){
  const W=256,Y=110;
  // A suspended cassette: ceiling fixtures above and vertical suspension rods behind train.
  for(const xx of [17,239]){box(x+xx-11,y+1,22,10,C.d,C.hi);bolt(x+xx-8,y+3);bolt(x+xx+7,y+3);steelColumn(x+xx-4,y+11,108,8);beam(x+xx-8,y+Y+11,16,12,C.iron)}
  // Upper spine behind, never inside the wheel path layer.
  beam(x+5,y+14,W-10,8,C.iron);for(let k=21;k<W-15;k+=32){rect(x+k,y+22,2,11,C.d);rect(x+k,y+28,4,3,C.iron)}
  girder(x+2,y+Y+22,W-4,32);deck(x,y+Y,W,C.green);
  for(const xx of [18,128,238]){beam(x+xx-3,y+Y+54,6,5);lamp(x+xx,y+Y+63)}
  signBoard(x+87,y+Y+38,82,11,'VIA SUSPENSA');
 }
 function station(x,y){
  const W=360,H=240,Y=110;
  // Spacious elevated rear platform. Door sill of the existing 76px train: Y-11 = 99.
  for(const xx of [18,326])concretePier(x+xx,y+Y+25,22,H-Y-25);
  box(x+6,y+15,W-12,84,C.d,C.hi);corrugate(x+8,y+17,W-16,80,C.blue,C.blueHi,false);
  beam(x+5,y+15,W-10,10,C.iron);beam(x+5,y+95,W-10,7,C.iron);
  for(let i=0;i<6;i++){const xx=x+15+i*55;window(xx,y+40,46,30,{lit:i!==2,edge:C.hi,shade:'slat'});}
  for(const xx of [7,126,234,348])steelColumn(x+xx,y+22,78,6);
  // Roof fascia and illuminated platform sign. No sign text in static cache.
  slab(x+2,y+9,W-4,8);signBoard(x+111,y+23,138,15,'ESTAÇÃO ELEVADA');
  for(const xx of [40,180,320])lamp(x+xx,y+74);
  // Passenger platform in a rear layer, with waiting benches and route sign.
  for(const xx of [38,279]){box(x+xx,y+85,42,5,C.wood,C.woodHi);beam(x+xx+3,y+90,4,9);beam(x+xx+35,y+90,4,9)}
  rect(x+6,y+98,W-12,4,C.stoneHi);rect(x+6,y+102,W-12,2,C.gold);
  for(let k=10;k<W-10;k+=14)rect(x+k,y+104,8,2,C.o);
  // Standard rail line is in front of the waiting area. Ground-level access underneath.
  slab(x+2,y+Y+22,W-4,10);deck(x,y+Y,W,C.blue);
  facadeService(x+125,y+Y+45,110,H-Y-45);signBoard(x+136,y+Y+46,88,14,'ACESSO À PLATAFORMA');
  lamp(x+112,y+Y+77);lamp(x+249,y+Y+77);hazard(x+126,y+H-8,7);hazard(x+173,y+H-8,61);
  signal(x+338,y+Y-55);
 }
 function facadeService(x,y,w,h){
  corrugate(x,y,w,h,C.green,C.greenHi,true);
  door(x+8,y+h-60,40,60,'metal',{color:C.blue,hi:C.blueHi,pane:false});
  window(x+56,y+h-55,44,30,{edge:C.hi,shade:'slat'});meter(x+89,y+h-18,12,14);
 }
 function doubleViaduct(x,y){
  const W=324,H=348,Y=110,Y2=230;
  for(const xx of [19,287]){concretePier(x+xx,y+Y2+31,18,H-Y2-31);metalSupport(x+xx,y+Y+23,Y2-Y-23,18)}
  // Two separate horizontal lines with headroom for the existing 76-px passenger car.
  girder(x+3,y+Y+22,W-6,17);deck(x,y+Y,W,C.blue);
  girder(x+3,y+Y2+22,W-6,29);deck(x,y+Y2,W,C.green);
  for(const xx of [32,292]){lamp(x+xx,y+Y+42);lamp(x+xx,y+Y2+57)}
  beam(x+122,y+Y+39,3,5);beam(x+199,y+Y+39,3,5);signBoard(x+114,y+Y+42,96,13,'VIA SUPERIOR');
  beam(x+122,y+Y2+51,3,9);beam(x+199,y+Y2+51,3,9);signBoard(x+114,y+Y2+58,96,13,'VIA INFERIOR');
  // Route signals for both levels. Independent controls via motion slot id.
  signal(x+305,y+Y-55);signal(x+305,y+Y2-55);
 }
 function mineViaduct(x,y){
  const W=256,H=206,Y=92;
  for(const xx of [19,221]){concretePier(x+xx,y+Y+30,16,H-Y-30)}
  // Brown mine deck with lower but sturdy steel lattice.
  girder(x+2,y+Y+22,W-4,25);deck(x,y+Y,W,C.woodD);
  for(let i=15;i<W-9;i+=18){rect(x+i,y+Y+11,8,4,C.rust);rect(x+i+1,y+Y+11,7,1,C.rustHi)}
  lamp(x+53,y+Y+53);lamp(x+203,y+Y+53);signBoard(x+87,y+Y+52,82,14,'LINHA DA MINA');
  beam(x+95,y+Y+47,4,6);beam(x+159,y+Y+47,4,6);
  hazard(x+20,y+H-15,14);hazard(x+222,y+H-15,14);
  signal(x+235,y+Y-55);
 }
 function terminal(x,y){
  const W=184,H=240,Y=110;
  concretePier(x+18,y+Y+30,24,H-Y-30);concretePier(x+142,y+Y+30,24,H-Y-30);
  girder(x+2,y+Y+22,W-4,20);deck(x,y+Y,W,C.d);
  // Track stops before a heavy bumper and service wall (right endpoint capped).
  rect(x+150,y+Y,W-150,8,C.d);rect(x+150,y+Y,W-150,2,C.iron);
  steelColumn(x+164,y+Y-27,49,12);crossBrace(x+169,y+Y-25,x+147,y+Y+7);hazard(x+149,y+Y-21,31,9);
  beam(x+176,y+Y-62,8,85,C.iron);beam(x+77,y+Y-32,5,32,C.iron);signBoard(x+48,y+Y-48,66,18,'FIM DA VIA');
  lamp(x+38,y+Y+47);lamp(x+146,y+Y+47);
  signal(x+120,y+Y-55);
 }
 return {bareSegment,steelViaduct,concreteViaduct,trussViaduct,suspendedViaduct,station,doubleViaduct,mineViaduct,terminal};
}
const lineDef=(id,network,y,x1,x2,boardingY=null)=>({id,network,y,x1,x2,trainClearance:network==='mine'?65:76,...(boardingY==null?{}:{boardingY})});
const port=(id,side,x,y,network,line)=>({id,side,x,y,network,line});
function straight(id,name,category,w,h,fn,description,y=110,network='metro',extra={}){
 return {id,name,category,district:network==='mine'?'D07':'D03/D04/D06',floors:0,w,h,fn,description,railLines:[lineDef('main',network,y,0,w)],railPorts:[port('left','left',0,y,network,'main'),port('right','right',w,y,network,'main')],...extra};
}
export const RAIL_DEFS=Object.freeze([
 straight('trilho_elevado_modular','Trilho Elevado · Trecho Modular','vias',128,150,'bareSegment','Cassete de trilhos e longarina sem pilares, para sobrepor estruturas existentes.'),
 straight('viaduto_aco_d06','Viaduto Metálico','vias',256,240,'steelViaduct','Via elevada com cavaletes, travessas, sinal e iluminação inferior.'),
 straight('viaduto_concreto_d03','Viaduto de Concreto','vias',284,240,'concreteViaduct','Pilares largos de concreto e viga contínua para circulação urbana.'),
 straight('ponte_ferroviaria_trelica','Ponte Ferroviária Treliçada','vias',336,240,'trussViaduct','Vão industrial com treliça abaixo dos trilhos e apoios nas extremidades.'),
 straight('via_ferroviaria_suspensa','Via Suspensa no Teto','vias',256,240,'suspendedViaduct','Trecho suspenso por pendurais, deixando o piso inferior livre.'),
 straight('estacao_elevada_d03_d04','Estação Elevada','estação',360,240,'station','Plataforma de embarque no plano traseiro e acesso no térreo.',110,'metro',{railLines:[lineDef('main','metro',110,0,360,99)],boardingZones:[{line:'main',x:14,y:99,w:332,trainDoorSillOffset:11}],doorRects:[]}),
 straight('viaduto_ferroviario_duplo','Viaduto Ferroviário Duplo','vias',324,348,'doubleViaduct','Dois níveis independentes de circulação ferroviária.',110,'metro',{railLines:[lineDef('upper','metro',110,0,324),lineDef('lower','metro',230,0,324)],railPorts:[port('upper-left','left',0,110,'metro','upper'),port('upper-right','right',324,110,'metro','upper'),port('lower-left','left',0,230,'metro','lower'),port('lower-right','right',324,230,'metro','lower')]}),
 straight('via_mina_elevada_d07','Via Elevada de Mineração','mineração',256,206,'mineViaduct','Via compacta para a locomotiva de mina e vagões.',92,'mine'),
 straight('terminal_fim_de_via','Terminal com Batente','estação',184,240,'terminal','Trecho final com batente, limite de movimento e sinal.',110,'metro',{railLines:[lineDef('main','metro',110,0,145)],railPorts:[port('left','left',0,110,'metro','main')],endStop:145})
]);
