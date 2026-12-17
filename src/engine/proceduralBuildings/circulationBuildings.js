import {PALETTE} from './palette.js';
export function createCirculationArchitecture(core){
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
 function bridge(x,y){
  const W=184,H=154,deck=62;
  // Two grounded steel trestles and diagonal stiffening, transparent middle.
  steelColumn(x+27,y+deck+8,H-deck-13,12);steelColumn(x+145,y+deck+8,H-deck-13,12);
  crossBrace(x+38,y+deck+11,x+76,y+H-5);crossBrace(x+145,y+deck+11,x+108,y+H-5);
  columnFoot(x+21,y+H,23);columnFoot(x+139,y+H,23);columnFoot(x+67,y+H,18);columnFoot(x+101,y+H,18);
  railing(x,y+deck-26,W,26);grating(x,y+deck,W,10);lamp(x+14,y+deck+16);lamp(x+170,y+deck+16);
  rect(x+6,y+deck+8,20,1,C.rust);rect(x+91,y+deck+5,25,2,C.rust);
 }
 function landing(x,y){const W=104,H=154,Y=62;steelColumn(x+13,y+Y+7,H-Y-13,15);steelColumn(x+76,y+Y+7,H-Y-13,15);crossBrace(x+28,y+Y+10,x+76,y+H-8);crossBrace(x+76,y+Y+10,x+28,y+H-8);columnFoot(x+7,y+H,27);columnFoot(x+70,y+H,27);railing(x,y+Y-26,W,26);grating(x,y+Y,W,10);hazard(x+32,y+Y+10,40);lamp(x+52,y+Y+21)}
 function truss(x,y){
  const W=272,H=170,Y=104;
  // Suspended spans: bolts and hangers are anchored to the ceiling, no fake floor supports.
  for(const xx of [21,251]){box(x+xx-10,y,20,9,C.d,C.hi);steelColumn(x+xx-4,y+9,Y-18,9);bolt(x+xx-8,y+2);bolt(x+xx+6,y+2)}
  for(let xx=12;xx<W-12;xx+=43){line(x+xx,y+Y-55,x+Math.min(xx+43,W-12),y+Y-4,C.o,5);line(x+xx,y+Y-55,x+Math.min(xx+43,W-12),y+Y-4,C.iron,3);line(x+xx,y+Y-4,x+Math.min(xx+43,W-12),y+Y-55,C.d,3)}
  beam(x+3,y+Y-58,W-6,7);railing(x,y+Y-25,W,25);grating(x,y+Y,W,10);
  for(const xx of [36,136,236]){beam(x+xx-3,y+Y+10,6,13);lamp(x+xx,y+Y+22)}
  beam(x+100,y+Y+10,3,25);beam(x+169,y+Y+10,3,25);signBoard(x+94,y+Y+34,84,15,'PASSARELA 04');
 }
 function woodBridge(x,y){
  const W=218,H=112,Y=58;
  // Reused timbers and steel cleats supported by posts; rope rails are taut.
  for(const xx of [11,102,201]){post(x+xx,y+Y+7,H-Y-13);columnFoot(x+xx-5,y+H,16)}
  crossBrace(x+17,y+Y+8,x+71,y+H-5);crossBrace(x+108,y+Y+8,x+153,y+H-5);columnFoot(x+63,y+H,16);columnFoot(x+145,y+H,16);
  for(let i=2;i<W-2;i+=25){post(x+i,y+Y-29,34);bolt(x+i+2,y+Y-25)}
  line(x,y+Y-24,x+W-1,y+Y-24,C.woodHi,2);line(x,y+Y-12,x+W-1,y+Y-12,C.woodD,2);
  rect(x,y+Y,W,9,C.o);rect(x,y+Y,W,2,C.woodHi);for(let i=0;i<W;i+=9){rect(x+i+1,y+Y+2,Math.min(7,W-i-1),5,pick([C.wood,P.wood[5],P.wood[6]]));if(i<W-5)bolt(x+i+2,y+Y+5)}
  rect(x,y+Y+8,W,2,C.woodD);lamp(x+42,y+Y+15);lamp(x+179,y+Y+15);
 }
 const ST={w:184,h:154,low:146,high:62,left:22,right:160,steps:14};
 function stairPoints(){const {low,high,left,right,steps}=ST;return Array.from({length:steps+1},(_,i)=>[Math.round(left+(right-left)*i/steps),Math.round(low+(high-low)*i/steps)])}
 function metalStair(x,y,flip=false){
  const {w,h,low,high,left,right}=ST,pts=stairPoints();
  ctx.save();if(flip){ctx.translate(x+w,y);ctx.scale(-1,1);x=0;y=0}
  // Two beams beneath the treads, column and grounded diagonal brace.
  crossBrace(x+left,y+low+4,x+right,y+high+5);steelColumn(x+right+8,y+high+8,h-high-13,11);columnFoot(x+right+3,y+h,22);crossBrace(x+right+8,y+h-5,x+107,y+102);rect(x+104,y+98,9,6,C.d);bolt(x+107,y+99);
  grating(x,y+low,left+1,8);grating(x+right,y+high,w-right,10);
  for(let i=0;i<pts.length-1;i++){const [a,b]=pts[i],[c,d]=pts[i+1];rect(x+a,y+d,c-a+1,7,C.o);rect(x+a,y+d,c-a+1,2,C.hi);rect(x+a+1,y+d+2,c-a,3,C.iron);rect(x+a+1,y+d+5,c-a,1,C.d)}
  // Rail stays above the entire pitch; every post rests on a tread.
  for(let i=0;i<pts.length;i+=2){const [a,b]=pts[i];rect(x+a,y+b-30,3,30,C.o);rect(x+a+1,y+b-29,1,28,C.hi)}
  line(x+left,y+low-30,x+right,y+high-30,C.o,3);line(x+left,y+low-31,x+right,y+high-31,C.hi);
  line(x+left,y+low-16,x+right,y+high-16,C.d,2);railing(x,y+low-26,left,26);railing(x+right,y+high-26,w-right,26);
  hazard(x+right+2,y+high+9,w-right-4,6);
  ctx.restore();
 }
 function stairRight(x,y){metalStair(x,y)}function stairLeft(x,y){metalStair(x,y,true)}
 function masonryStair(x,y){
  const W=190,H=154,Y=146,top=62,left=24,right=164,n=14;
  const pts=Array.from({length:n+1},(_,i)=>[Math.round(left+(right-left)*i/n),Math.round(Y+(top-Y)*i/n)]);
  // Stair block with a rough cast-concrete stepped silhouette.
  const stepped=[[0,H],[0,Y],[left,Y]];
  for(let i=0;i<n;i++){stepped.push([pts[i][0],pts[i+1][1]],[pts[i+1][0],pts[i+1][1]])}
  stepped.push([W,top],[W,H]);at(x,y,stepped,C.o);
  ctx.save();ctx.beginPath();ctx.moveTo(x+stepped[0][0],y+stepped[0][1]);for(const [a,b] of stepped.slice(1))ctx.lineTo(x+a,y+b);ctx.closePath();ctx.clip();
  rect(x,y+top,W,H-top,C.stone);plaster(x,y+top,W,H-top);for(let i=0;i<n;i++){const [a,b]=pts[i],[c,d]=pts[i+1];rect(x+a,y+d,c-a,3,C.stoneHi);rect(x+a,y+d+3,c-a,2,C.stone)}
  for(let k=36;k<W;k+=34){rect(x+k,y+top,1,H-top,C.stone);rect(x+k+1,y+top,1,H-top,C.stoneHi)}
  ctx.restore();
  rect(x,y+Y,left,2,C.stoneHi);rect(x+right,y+top,W-right,2,C.stoneHi);
  for(let i=0;i<pts.length;i+=2){const [a,b]=pts[i];steelColumn(x+a,y+b-29,29,4)}
  line(x+left,y+Y-30,x+right,y+top-30,C.o,3);line(x+left,y+Y-31,x+right,y+top-31,C.hi);
  railing(x,y+Y-26,left,26);railing(x+right,y+top-26,W-right,26);
  // Cast side wall plates and low warning beacon.
  plate(x+107,y+123,40,'NÍVEL -7',8);lamp(x+153,y+109);rubble(x+6,y+H,20);
 }
 function ladder(x,y){const W=68,H=192;beam(x+7,y+9,54,8);beam(x+7,y+181,54,8);
  for(let j=20;j<H-12;j+=29){beam(x+7,y+j,11,8);beam(x+50,y+j,11,8)}
  steelColumn(x+17,y+4,H-4,6);steelColumn(x+45,y+4,H-4,6);
  for(let j=10;j<H-5;j+=11){rect(x+22,y+j,23,4,C.o);rect(x+22,y+j,23,1,C.hi);rect(x+22,y+j+1,23,2,C.iron)}
  // Side fall protection loops are projected in the frontal silhouette, open middle.
  for(const yy of [43,85,127,169]){line(x+13,y+yy-4,x+55,y+yy-4,C.d,2);bolt(x+12,y+yy-4);bolt(x+54,y+yy-4)}
  rect(x+17,y+4,1,H-5,C.hi);rect(x+50,y+4,1,H-5,C.d);
 }
 function serviceLift(x,y){
  const W=146,H=220,top=78,bottom=205;
  // Large overhead hoist, steel tracks, platform moving in open void.
  steelColumn(x+8,y+21,H-21,15);steelColumn(x+123,y+21,H-21,15);
  crossBrace(x+23,y+33,x+36,y+61);crossBrace(x+123,y+33,x+110,y+61);
  beam(x+4,y+16,W-8,17);box(x+57,y+2,34,20,C.iron,C.hi);vent(x+63,y+5,22,12);
  rect(x+28,y+34,3,H-45,C.hi);rect(x+115,y+34,3,H-45,C.hi);rect(x+72,y+31,2,5,C.d);
  for(const yy of [top,bottom]){grating(x,y+yy,31,9);grating(x+115,y+yy,W-115,9);hazard(x+3,y+yy+9,25,6);hazard(x+118,y+yy+9,25,6)}
  signBoard(x+34,y+36,78,16,'CARGA 07');
  lamp(x+17,y+54);lamp(x+130,y+54);panel(x+6,y+139,20,40,'LIFT');indicator(x+130,y+185,P.amber[5]);
  // Deck and cage rails are rendered as a dynamic assembly; motion slot includes full travel.
  state.motionSlots.push({kind:'liftDeck',x:31,y:top-29,w:84,h:bottom-top+39,top,bottom,deckX:31,deckW:84,control:'liftPosition'});
 }
 function gateFrame(x,y,w,h,style,label){
  const gy=y+h,apX=x+Math.floor(w*.33),apW=Math.floor(w*.44),apY=gy-84;
  // Closed side service booths and frame; the aperture stays as a real opening.
  box(x+3,y+18,w-6,h-18,C.d,C.hi);
  corrugate(x+5,y+20,apX-x-7,h-20,style==='steel'?C.blue:C.green,style==='steel'?C.blueHi:C.greenHi,true);
  corrugate(apX+apW+2,y+20,x+w-5-(apX+apW+2),h-20,C.blue,C.blueHi,true);
  rect(apX-4,apY-5,apW+8,89,C.o);rect(apX,apY,apW,84,C.deep);
  steelColumn(apX-6,apY-7,91,6);steelColumn(apX+apW,apY-7,91,6);
  beam(apX-6,apY-9,apW+12,8);hazard(apX-6,apY-9,apW+12,7);
  rect(apX,gy-4,apW,4,C.rockDark);
  signBoard(x+Math.floor(w*.19),y+26,Math.floor(w*.62),17,label);
  const controlX=x+w-39;panel(controlX,gy-56,30,43,'CONTROLE');lamp(apX-10,apY+7);lamp(apX+apW+10,apY+7);
  // Opening is conditioned on dynamic gate state; actual movement is external.
  passage(apX,apY,apW,84,'controlled-passage','gateOpen>=0.95');
  state.motionSlots.push({kind:'slidingGate',x:apX,y:apY,w:apW,h:80,style,control:'gateOpen'});
 }
 function securityGate(x,y){gateFrame(x,y,210,142,'bars','POSTO DE CONTROLE');window(x+13,y+84,38,27,{shade:'slat',edge:C.hi,lit:true});indicator(x+18,y+67);indicator(x+48,y+67,P.amber[5]);beam(x+7,y+5,196,13);vent(x+12,y+7,32,8);vent(x+166,y+7,30,8)}
 function airlock(x,y){
  gateFrame(x,y,184,150,'steel','COMPORTA / D07');beam(x+4,y+6,176,13);vent(x+12,y+8,36,9);vent(x+133,y+8,35,9);plate(x+12,y+66,29,'SEL 07',8);indicator(x+20,y+82,P.cyan[1]);rect(x+11,y+89,31,31,C.d);vent(x+14,y+93,25,22);
 }
 function hash(ix,iy,s=0){let n=Math.imul(ix+31,374761393)^Math.imul(iy+87,668265263)^Math.imul(s+11,1274126177);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296}
 function noise(x,y,s){let ix=Math.floor(x),iy=Math.floor(y),u=x-ix,v=y-iy;u=u*u*(3-2*u);v=v*v*(3-2*v);const a=hash(ix,iy,s),b=hash(ix+1,iy,s),c=hash(ix,iy+1,s),d=hash(ix+1,iy+1,s);return (a+(b-a)*u)*(1-v)+(c+(d-c)*u)*v}
 function inside(px,py,pts){let ok=false;for(let i=0,j=pts.length-1;i<pts.length;j=i++){let [a,b]=pts[i],[c,d]=pts[j];if((b>py)!=(d>py)&&px<(c-a)*(py-b)/(d-b)+a)ok=!ok}return ok}
 function edgeDistance(px,py,pts){let d2=Infinity;for(let i=0,j=pts.length-1;i<pts.length;j=i++){const [a,b]=pts[j],[c,d]=pts[i],dx=c-a,dy=d-b,t=Math.max(0,Math.min(1,((px-a)*dx+(py-b)*dy)/Math.max(1,dx*dx+dy*dy)));d2=Math.min(d2,(px-a-t*dx)**2+(py-b-t*dy)**2)}return Math.sqrt(d2)}
 function rockRaster(x,y,w,h,outer,opening=null,variant=0){
  const seed=(state.seed%100003)+variant*701,shade=[P.rock[0],P.rock[1],P.rock[2],P.rock[3],P.industrial[2],P.steel[0],P.concrete[2],P.industrial[3]],innerShade=[P.cavern,P.rock[0],P.rock[1],P.rock[2],P.rock[3]];
  const colors=[...shade,...innerShade,P.outline,P.steel[2],P.concrete[0]].map(c=>[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)]);
  const rgb=new Map([...shade,...innerShade,P.outline,P.steel[2],P.concrete[0]].map((c,i)=>[c,colors[i]]));
  const out=ctx.createImageData(w,h),data=out.data;
  for(let yy=0;yy<h;yy++)for(let xx=0;xx<w;xx++){
   const px=xx+.5,py=yy+.5;if(!inside(px,py,outer))continue;
   const inC=opening&&inside(px,py,opening),outerD=edgeDistance(px,py,outer),caveD=opening?edgeDistance(px,py,opening):999;
   const qx=Math.floor(xx/2)*2,qy=Math.floor(yy/2)*2;
   const coarse=noise(qx/24,qy/19,seed),fine=noise(qx/8,qy/6,seed+1),grain=hash(Math.floor(xx/2),Math.floor(yy/2),seed+2);
   const stratum=Math.sin((qy+qx*.30+9*noise(qx/33,qy/22,seed+3))/8);
   // Voronoi-like elongated fractures, broken up by strata rather than a regular grid.
   let bx=Math.floor(qx/25),by=Math.floor(qy/18),best=1e9,second=1e9,idX=0,idY=0;
   for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const cx=bx+a,cy=by+b,fx=(cx+.12+hash(cx,cy,seed+4)*.76)*25,fy=(cy+.12+hash(cx,cy,seed+5)*.76)*18,dd=(qx-fx)**2+(qy-fy)**2;if(dd<best){second=best;best=dd;idX=cx;idY=cy}else if(dd<second)second=dd}
   const seam=Math.sqrt(second)-Math.sqrt(best),facet=hash(idX,idY,seed+6);
   let col;
   if(inC){
    if(py>h-3)col=P.rock[1];
    else if(caveD<1.6)col=P.outline;
    else if(caveD<6){const n=Math.min(4,2+Math.floor((coarse+fine)*1.2));col=innerShade[n]}
    else {const v=coarse*.65+fine*.35;col=innerShade[v>.75?2:v>.46?1:0]}
    if(py>h-9&&caveD>2)col=fine>.52?P.rock[2]:P.rock[1];
   }else{
    if(outerD<1.1&&py<h-1)col=P.outline;
    else{
     let level=Math.floor(1.1+coarse*2.5+fine*1.35+facet*1.1+(stratum>.48?.65:0));
     if(seam<1.8&&facet<.8)level-=2;else if(seam<3.8&&facet>.35)level+=.7;
     if(grain>.94)level+=.55;else if(grain<.055)level-=.5;
     level+=py<h*.32?0.4:-.1;
     if(caveD<1.7)level=0;
     else if(caveD<4.4)level+=((py< h*.55 || xx<w*.36)?1.1:.4);
     else if(caveD<8.5)level+=.25;
     if(outerD<3&&py<h-2)level-=.9;
     col=shade[Math.max(0,Math.min(shade.length-1,Math.floor(level)))];
    }
   }
   const c=rgb.get(col),i=(yy*w+xx)*4;data[i]=c[0];data[i+1]=c[1];data[i+2]=c[2];data[i+3]=255;
  }
  ctx.putImageData(out,x,y);
 }
 function tunnel(x,y){
  const W=214,H=152;
  // Large arched rock portal, with irregular surrounding stone and reinforced concrete collar.
  const outer=[[0,H],[0,91],[10,65],[18,45],[36,26],[45,14],[72,7],[91,3],[121,5],[145,8],[174,22],[193,45],[207,74],[214,H]];
  const inside=[[47,H],[47,80],[53,60],[66,46],[82,37],[107,32],[132,37],[148,46],[161,60],[167,80],[167,H]];
  rockRaster(x,y,W,H,outer,null,37);
  // Collar and dark aperture share the same stepped arch geometry.
  at(x,y,[[36,H],[36,78],[43,54],[58,38],[79,25],[107,20],[135,25],[156,38],[171,54],[178,78],[178,H]],C.stone);
  at(x,y,[[39,H],[39,79],[46,56],[61,41],[82,29],[107,24],[132,29],[153,41],[168,56],[175,79],[175,H]],C.stoneHi);
  at(x,y,inside,C.deep);
  for(const a of [[40,77,48,80],[46,54,54,60],[60,40,67,47],[81,29,83,38],[107,24,107,32],[134,29,131,38],[154,40,147,47],[168,54,160,60],[175,77,166,80]])line(x+a[0],y+a[1],x+a[2],y+a[3],C.d,2);
  // Recessed inner bands leave the actual passage transparent to the game layer.
  at(x,y,[[50,148],[50,81],[56,62],[68,48],[82,40],[107,35],[131,40],[146,48],[158,62],[164,81],[164,148],[159,148],[159,82],[153,65],[142,52],[129,45],[107,40],[85,45],[72,52],[61,65],[55,82],[55,148]],C.rockDark);
  at(x,y,[[61,148],[61,88],[69,70],[81,57],[107,49],[133,57],[145,70],[153,88],[153,148],[149,148],[149,89],[141,73],[130,61],[107,54],[84,61],[73,73],[65,89],[65,148]],P.rock[0]);
  rect(x+50,y+143,114,5,P.rock[0]);rect(x+49,y+H-4,116,4,C.rockDark);
  rect(x+103,y+53,8,3,C.d);rect(x+104,y+54,6,1,state.lights?P.amber[5]:C.iron);if(state.lights)glow(x+107,y+55,11,.08);passage(x+65,y+H-84,84,84);
  signBoard(x+67,y+9,80,14,'TÚNEL 07');lamp(x+30,y+89);lamp(x+184,y+89);hazard(x+11,y+H-9,26);hazard(x+177,y+H-9,26);
 }
 function loadingDock(x,y){
  const W=232,H=130,deck=62,low=122;
  // Loading platform with ramp from ground, braced undercarriage and guard.
  steelColumn(x+82,y+deck+10,H-deck-16,14);steelColumn(x+204,y+deck+10,H-deck-16,14);columnFoot(x+76,y+H,26);columnFoot(x+198,y+H,26);
  crossBrace(x+96,y+deck+11,x+135,y+H-7);crossBrace(x+204,y+deck+11,x+165,y+H-7);
  columnFoot(x+126,y+H,18);columnFoot(x+157,y+H,18);
  at(x,y,[[0,low],[64,deck],[78,deck],[11,130],[0,130]],C.o);line(x+1,y+low,x+65,y+deck,C.hi,2);line(x+7,y+low+3,x+69,y+deck+4,C.iron,3);
  for(let i=0;i<7;i++){let xx=8+i*9,yy=low-Math.round(xx*(low-deck)/64);rect(x+xx,y+yy,6,2,C.d)}
  for(let i=0;i<5;i++){let xx=i*16,yy=low-Math.round(xx*(low-deck)/64);rect(x+xx,y+yy-24,3,24,C.d);rect(x+xx+1,y+yy-23,1,22,C.hi)}line(x,y+low-24,x+64,y+deck-24,C.o,3);line(x,y+low-25,x+64,y+deck-25,C.hi);
  railing(x+64,y+deck-26,W-64,26);grating(x+64,y+deck,W-64,10);hazard(x+68,y+deck+10,W-72);lamp(x+196,y+deck+21);
  signBoard(x+103,y+deck+30,76,16,'DOCAS / CARGA');crate(x+183,y+H-17,17,17);crate(x+210,y+H-19,19,19);
 }
 return {bridge,landing,truss,woodBridge,stairRight,stairLeft,masonryStair,ladder,serviceLift,securityGate,airlock,tunnel,loadingDock};
}
const port=(id,side,x,y,type='foot')=>({id,side,x,y,type});
const route=(id,points,type='walk',extra={})=>({id,points,type,...extra});
const def=(id,name,category,w,h,fn,description,walkPaths=[],walkPorts=[],extra={})=>({id,name,category,district:'D06/D07',floors:0,w,h,fn,description,walkPaths,walkPorts,...extra});
const stairs=[[0,146],[22,146],...[...Array(14)].flatMap((_,i)=>{const a=Math.round(22+138*i/14),b=Math.round(22+138*(i+1)/14),y=146-6*(i+1);return [[a,y],[b,y]]}),[184,62]];
const mirror=pts=>pts.map(([x,y])=>[184-x,y]).reverse();
const concrete=[[0,146],[24,146],...[...Array(14)].flatMap((_,i)=>[[24+10*i,146-6*(i+1)],[34+10*i,146-6*(i+1)]]),[190,62]];
export const CIRCULATION_DEFS=Object.freeze([
 def('passarela_aco_d06','Passarela de Aço','passarelas',184,154,'bridge','Passarela apoiada em cavaletes de aço, com guarda-corpo e piso modular.',[route('deck',[[0,62],[184,62]])],[port('left','left',0,62),port('right','right',184,62)]),
 def('patamar_intermediario_d06','Patamar de Ligação','passarelas',104,154,'landing','Peça curta de ligação entre passarelas e escadarias.',[route('deck',[[0,62],[104,62]])],[port('left','left',0,62),port('right','right',104,62)]),
 def('ponte_suspensa_travessia_d07','Ponte Suspensa em Aço','passarelas',272,170,'truss','Treliça suspensa para transpor poços; fixação no teto e iluminação sob o deck.',[route('deck',[[0,104],[272,104]])],[port('left','left',0,104),port('right','right',272,104)]),
 def('ponte_madeira_reuso_d07','Ponte de Madeira Reaproveitada','passarelas',218,112,'woodBridge','Travessia improvisada com madeira, cordas e reforços metálicos.',[route('deck',[[0,58],[218,58]])],[port('left','left',0,58),port('right','right',218,58)]),
 def('escada_metal_sobe_direita','Escada Metálica · Sobe à Direita','escadas',184,154,'stairRight','Escadaria aberta com 14 degraus, corrimão e patamares.',[route('stairs',stairs,'stairs')],[port('left','left',0,146),port('right','right',184,62)]),
 def('escada_metal_sobe_esquerda','Escada Metálica · Sobe à Esquerda','escadas',184,154,'stairLeft','Versão espelhada para retorno e acessos opostos.',[route('stairs',mirror(stairs),'stairs')],[port('left','left',0,62),port('right','right',184,146)]),
 def('escadaria_concreto_d07','Escadaria de Concreto','escadas',190,154,'masonryStair','Acesso permanente em concreto gasto dos níveis inferiores.',[route('stairs',concrete,'stairs')],[port('left','left',0,146),port('right','right',190,62)]),
 def('escada_vertical_servico','Escada Vertical de Serviço','escadas',68,192,'ladder','Prumada de acesso técnico; pontos de entrada e saída para lógica de escalada.',[route('climb',[[34,192],[34,4]],'climb')],[port('top','top',34,4,'climb'),port('bottom','bottom',34,192,'climb')]),
 def('elevador_carga_aberto_d07','Elevador de Carga Aberto','acessos',146,220,'serviceLift','Plataforma de carga em trilhos com controle de posição e dois patamares.',[route('lowerLeft',[[0,205],[31,205]]),route('lowerRight',[[115,205],[146,205]]),route('upperLeft',[[0,78],[31,78]]),route('upperRight',[[115,78],[146,78]])],[port('lowerLeft','left',0,205),port('lowerRight','right',146,205),port('upperLeft','left',0,78),port('upperRight','right',146,78)],{movingPlatform:{x:31,w:84,topY:78,bottomY:205,control:'liftPosition'}}),
 def('posto_controle_grade_d06','Posto de Controle com Grade','acessos',210,142,'securityGate','Acesso com grade retrátil em duas folhas e cabine técnica.',[route('threshold',[[69,142],[161,142]],'walk',{condition:'gateOpen>=0.95'}),route('leftApproach',[[0,142],[69,142]]),route('rightApproach',[[161,142],[210,142]])],[port('left','left',0,142),port('right','right',210,142)],{controls:['gateOpen']}),
 def('comporta_estanque_d07','Comporta Estanque','acessos',184,150,'airlock','Porta industrial deslizante, placas e sinais de operação.',[route('threshold',[[60,150],[140,150]],'walk',{condition:'gateOpen>=0.95'}),route('leftApproach',[[0,150],[60,150]]),route('rightApproach',[[140,150],[184,150]])],[port('left','left',0,150),port('right','right',184,150)],{controls:['gateOpen']}),
 def('portal_tunel_d07','Portal de Túnel Escavado','acessos',214,152,'tunnel','Arco de concreto reforçado integrado à rocha; passagem profunda.',[route('threshold',[[65,152],[149,152]])],[port('entrance','face',107,152,'portal')]),
 def('rampa_doca_carga_d06','Rampa e Doca de Carga','passarelas',232,130,'loadingDock','Plataforma logística com rampa de acesso, guarda-corpo e caixotes.',[route('ramp',[[0,122],[64,62],[232,62]],'ramp')],[port('left','left',0,122),port('right','right',232,62)])
]);
