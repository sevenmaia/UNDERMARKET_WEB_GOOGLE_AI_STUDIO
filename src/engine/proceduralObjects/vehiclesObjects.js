import {PALETTE as P} from './palette.js';
// All bounds are logical 1×. Four views for world vehicles, inventory icons are lateral.
export const OBJECT_DEFS=Object.freeze([
 {id:'motoneta_urbana',name:'Motoneta elétrica',group:'urbano',w:72,h:45,frontW:26,fn:'scooter',description:'Transporte individual compacto, carenagem arredondada, bateria e farol, para ruas estreitas.'},
 {id:'tuktuk_passageiros',name:'Tuk-tuk de passageiros',group:'urbano',w:99,h:61,frontW:43,fn:'tuk',description:'Triciclo fechado com cabine e assentos de passageiros; transporte urbano de curta distância.'},
 {id:'tuktuk_carga',name:'Tuk-tuk de carga',group:'urbano',w:108,h:58,frontW:44,fn:'cargoTuk',description:'Triciclo utilitário, cabine de motorista e caçamba aberta reforçada.'},
 {id:'moto_cacamba',name:'Motocarga com caçamba',group:'urbano',w:103,h:47,frontW:43,fn:'cargoMoto',description:'Motocicleta utilitária com caixa de transporte e chassi robusto.'},
 {id:'minitrem_d03_d04',name:'Mini-trem de passageiros',group:'trilhos',w:186,h:76,frontW:60,fn:'miniTrain',description:'Automotora original do UNDERMARKET, adaptada de transporte mineiro; portas e janelas iluminadas.'},
 {id:'locomotiva_mina',name:'Locomotiva de mina',group:'trilhos',w:113,h:65,frontW:42,fn:'mineLoco',description:'Locomotiva industrial compacta, para vagões de minério e mantimentos.'},
 {id:'vagao_minerio',name:'Vagão de minério',group:'trilhos',w:92,h:42,frontW:39,fn:'hopper',description:'Vagonete basculante de minério com carga visual e engates.'},
 {id:'empilhadeira_eletrica',name:'Empilhadeira elétrica',group:'mineracao',w:105,h:78,frontW:46,fn:'forklift',description:'Veículo de movimentação de caixas nos armazéns e plataformas de carga.'},
 {id:'escavadeira_esteiras',name:'Escavadeira de esteiras',group:'mineracao',w:164,h:102,frontW:67,fn:'excavator',description:'Escavadeira compacta articulada para obras dentro das galerias.'},
 {id:'perfuradeira_mineracao',name:'Perfuradeira de mineração',group:'mineracao',w:168,h:79,frontW:59,fn:'drill',description:'Perfuratriz móvel de rochas, com estrutura baixa, braço e ferramenta decorativa.'},
 {id:'tuneladora_grande',name:'Tuneladora de galeria',group:'mineracao',w:238,h:120,frontW:104,fn:'borer',description:'Máquina pesada reaproveitada para expandir a infraestrutura de Nova Liberdade.'},
 {id:'arma_curta_ficticia',name:'Arma curta fictícia',group:'inventario',w:27,h:19,fn:'shortIcon',description:'Silhueta genérica de iconografia de inventário; sem representação funcional.'},
 {id:'arma_longa_ficticia',name:'Arma longa fictícia',group:'inventario',w:50,h:18,fn:'longIcon',description:'Silhueta fictícia de inventário, sem modelo real ou detalhes operacionais.'},
 {id:'bastao_industrial',name:'Bastão industrial',group:'inventario',w:34,h:12,fn:'batonIcon',description:'Objeto portátil estilizado de inventário.'},
 {id:'maleta_ferramentas',name:'Maleta de ferramentas',group:'inventario',w:27,h:21,fn:'caseIcon',description:'Maleta de transporte e manutenção.'}
]);

export function createObjectArt(ctx,state){
 const C={o:P.outline,black:P.cavern,d:P.steel[3],dark:P.steel[2],steel:P.steel[0],hi:P.steel[1],blue:P.bluePanel[0],blueHi:P.bluePanel[1],glass:P.tank[0],glassHi:P.tank[2],green:P.greenPanel[0],greenHi:P.greenPanel[1],yellow:P.bronze[0],gold:P.bronze[2],amber:P.amber[1],light:P.amber[2],red:P.coral[0],white:P.tile[0],copper:P.copper[2]};
 function rect(x,y,w,h,col){if(w<=0||h<=0)return;ctx.fillStyle=col;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
 // Integer span fill. No Canvas anti-aliased path strokes in cached sprites.
 function poly(points,c){
  let xs=points.map(q=>q[0]),ys=points.map(q=>q[1]);let minX=Math.floor(Math.min(...xs)),maxX=Math.ceil(Math.max(...xs)),minY=Math.floor(Math.min(...ys)),maxY=Math.ceil(Math.max(...ys));
  for(let y=minY;y<maxY;y++){
   let a=[];let sy=y+.5;
   for(let i=0,j=points.length-1;i<points.length;j=i++){
    let [x1,y1]=points[j],[x2,y2]=points[i];if((y1>sy)!=(y2>sy))a.push(x1+(sy-y1)*(x2-x1)/(y2-y1))
   }
   a.sort((a,b)=>a-b);for(let k=0;k+1<a.length;k+=2){let l=Math.ceil(a[k]-.5),r=Math.ceil(a[k+1]-.5);rect(l,y,r-l,1,c)}
  }
 }
 function line(x0,y0,x1,y1,c,t=1){
  x0=Math.round(x0);y0=Math.round(y0);x1=Math.round(x1);y1=Math.round(y1);let dx=Math.abs(x1-x0),sx=x0<x1?1:-1,dy=-Math.abs(y1-y0),sy=y0<y1?1:-1,err=dx+dy;
  while(true){rect(x0-Math.floor(t/2),y0-Math.floor(t/2),t,t,c);if(x0===x1&&y0===y1)break;const e=err*2;if(e>=dy){err+=dy;x0+=sx}if(e<=dx){err+=dx;y0+=sy}}
 }
 function box(x,y,w,h,c,hi=C.hi){
  rect(x,y,w,h,C.o);rect(x+1,y+1,w-2,h-2,c);rect(x+1,y+1,w-2,1,hi);rect(x+1,y+1,1,h-2,hi);rect(x+w-2,y+2,1,h-3,C.dark);rect(x+2,y+h-2,w-3,1,C.dark)
 }
 function disk(cx,cy,r,c){
  for(let y=-r;y<=r;y++){let xx=Math.floor(Math.sqrt(Math.max(0,r*r-y*y)));rect(cx-xx,cy+y,2*xx+1,1,c)}
 }
 function motion(kind,x,y,w,h,more={}){state.motionSlots.push({kind,x,y,w,h,...more})}
 function light(x,y,w,h,color=C.light){rect(x-1,y-1,w+2,h+2,C.o);rect(x,y,w,h,state.lights?color:C.steel);rect(x,y,w,1,state.lights?C.white:C.dark);state.lightSlots.push({x,y,w,h,color})}
 function sign(x,y,w,h,label){box(x-1,y-1,w+2,h+2,C.dark,C.steel);rect(x,y,w,h,C.black);state.signRects.push({id:'sign_'+(state.signRects.length+1),x,y,w,h,defaultText:label,textColor:C.light})}
 function flagBR(x,y,w=11,h=7){
  // Simplified Brazilian livery decal, using the official game palette. Odd width and
  // horizontal micro-band remain correctly legible in either mirrored profile.
  rect(x,y,w,h,P.hydro[1]);rect(x,y,w,1,P.hydro[0]);
  const cx=x+(w-1)/2,cy=y+(h-1)/2,dx=Math.floor(w/2)-1,dy=Math.floor(h/2)-1;
  for(let j=0;j<h;j++){const a=Math.floor(dx*Math.max(0,1-Math.abs(y+j-cy)/Math.max(1,dy)));if(Math.abs(y+j-cy)<=dy)rect(cx-a,y+j,a*2+1,1,P.amber[1])}
  disk(cx,cy,Math.max(1,Math.floor(h/4)),P.tank[0]);
  rect(cx-1,cy,3,1,P.amber[2]);
  state.decalSlots.push({id:'br_'+(state.decalSlots.length+1),kind:'flag_BR',x,y,w,h});
 }
 function nameplate(x,y,w,h,label){
  // Physical plaque is part of cached body; the text remains exclusively dynamic.
  sign(x,y,w,h,label);
  if(w>15){rect(x-1,y,1,1,C.hi);rect(x+w,y,1,1,C.hi);rect(x-1,y+h-1,1,1,C.hi);rect(x+w,y+h-1,1,1,C.hi)}
 }
 function rivets(x,y,w,h,color=C.hi){
  for(const [a,b] of [[x,y],[x+w-1,y],[x,y+h-1],[x+w-1,y+h-1]])rect(a,b,1,1,color)
 }
 function wearLine(x,y,w,color=C.blueHi){
  rect(x,y,w,1,color);rect(x+2,y+1,Math.max(1,Math.floor(w/3)),1,C.dark)
 }
 function seat(x,y,w,h,role='driver'){state.mountSlots.push({id:'seat_'+(state.mountSlots.length+1),x,y,w,h,role,anchor:{x:x+Math.floor(w/2),y:y+h}})}
 function tire(cx,cy,r=8,rail=false){
  disk(cx,cy,r,C.o);disk(cx,cy,r-1,C.dark);disk(cx,cy,r-3,rail?C.steel:C.d);disk(cx,cy,Math.max(3,r-4),C.steel);disk(cx,cy,Math.max(2,r-5),C.blue);
  // Tread/rim silhouette and static hub. Movement is only in the center, safe behind fenders.
  for(let i=0;i<8;i++){const a=i*Math.PI/4;rect(cx+Math.round(Math.cos(a)*(r-2)),cy+Math.round(Math.sin(a)*(r-2)),1,1,i%2?C.d:C.steel)}
  disk(cx,cy,2,C.hi);rect(cx-1,cy-1,1,1,P.tile[1]);rect(cx,cy,1,1,C.dark);
  let rr=Math.max(2,r-4);motion('wheelHub',cx-rr,cy-rr,rr*2+1,rr*2+1,{cx,cy,r:rr,speed:1});
 }
 function tread(x,y,w,h){
  // Rounded tracked undercarriage drawn as stepped octagonal silhouette.
  const k=Math.min(8,Math.floor(h/2)-1);
  poly([[x+k,y],[x+w-k,y],[x+w,y+k],[x+w,y+h-k],[x+w-k,y+h],[x+k,y+h],[x,y+h-k],[x,y+k]],C.o);
  poly([[x+k,y+2],[x+w-k,y+2],[x+w-2,y+k],[x+w-2,y+h-k],[x+w-k,y+h-2],[x+k,y+h-2],[x+2,y+h-k],[x+2,y+k]],C.dark);
  for(let cx=x+11;cx<=x+w-10;cx+=16){disk(cx,y+Math.floor(h/2),Math.floor(h/2)-5,C.d);disk(cx,y+Math.floor(h/2),Math.floor(h/2)-7,C.steel);rect(cx-1,y+Math.floor(h/2)-1,3,3,C.hi)}
  for(let k=6;k<w-4;k+=6){rect(x+k,y+2,3,2,C.steel);rect(x+k,y+h-4,3,2,C.steel);rect(x+k+1,y+2,1,1,C.hi);rect(x+k+1,y+h-3,1,1,C.hi)}
  motion('tread',x+6,y+h-4,w-12,2,{speed:1});motion('tread',x+8,y+2,w-16,2,{speed:-1});
 }
 function endTire(cx,cy,w,h){
  const x=cx-Math.floor(w/2),y=cy-Math.floor(h/2);
  poly([[x+2,y],[x+w-2,y],[x+w,y+3],[x+w,y+h-3],[x+w-2,y+h],[x+2,y+h],[x,y+h-3],[x,y+3]],C.o);
  rect(x+1,y+2,w-2,h-4,C.dark);rect(x+2,y+3,w-4,h-6,C.d);
  for(let j=3;j<h-2;j+=4)rect(x+2,y+j,w-4,1,C.steel);
  motion('tread',x+2,y+3,w-4,h-6,{speed:1,vertical:true});
 }
 function trackEnd(x,y,w,h){
  poly([[x+3,y],[x+w-3,y],[x+w,y+4],[x+w,y+h-4],[x+w-3,y+h],[x+3,y+h],[x,y+h-4],[x,y+4]],C.o);
  rect(x+2,y+3,w-4,h-6,C.dark);
  for(let j=3;j<h-3;j+=4){rect(x+2,y+j,w-4,2,C.steel);rect(x+3,y+j,w-6,1,C.hi)}
  motion('tread',x+3,y+4,w-6,h-8,{speed:.9,vertical:true});
 }
 function glass(x,y,w,h){
  box(x,y,w,h,C.glass,C.steel);rect(x+2,y+2,w-4,1,C.glassHi);rect(x+2,y+3,1,h-5,C.glassHi);
  if(w>=14){line(x+7,y+2,x+3,y+h-3,P.tank[1],1);line(x+w-5,y+3,x+w-8,y+8,P.tank[1],1)}if(h>6)rect(x+3,y+h-3,w-6,1,C.dark);
 }
 function cabWindow(points,inner){poly(points,C.o);poly(inner,C.glass);let a=inner[0],b=inner[1];line(a[0],a[1],b[0]-1,b[1],C.glassHi,1)}
 function panel(x,y,w,h,c=C.blue,hi=C.blueHi){
  box(x,y,w,h,c,hi);
  for(let k=5;k<w-4;k+=13){rect(x+k,y+3,1,1,C.hi);rect(x+k,y+h-4,1,1,C.dark)}
 }
 function grille(x,y,w,h,t=C.steel){
  box(x,y,w,h,C.dark,t);for(let j=3;j<h-2;j+=3){rect(x+2,y+j,w-4,1,t);rect(x+2,y+j+1,w-4,1,C.o)}
 }
 function stripe(x,y,w,h=4){
  rect(x,y,w,h,C.dark);for(let j=0;j<h;j++)for(let k=0;k<w;k++)if((k+j)%10<5)rect(x+k,y+j,1,1,C.gold)
 }
 function crate(x,y,w,h){
  box(x,y,w,h,P.wood[4],P.wood[7]);rect(x+3,y+3,w-6,h-6,P.wood[1]);line(x+3,y+3,x+w-4,y+h-4,P.wood[7],2);rect(x+2,y+2,2,h-4,P.wood[7]);rect(x+w-4,y+2,2,h-4,P.wood[7])
 }
 function mirrorLight(x,y,tail=false){light(x,y,4,3,tail?C.red:C.light)}
 function scooter(){
  // Right-facing original retro electric scooter. Overall length 72, height 45.
  tire(15,36,8);tire(57,36,8);
  // rear body, stepped curves and saddle
  poly([[5,28],[8,18],[14,15],[28,15],[34,20],[36,29],[31,35],[20,36],[19,31],[9,31]],C.o);
  poly([[8,27],[10,19],[15,17],[27,17],[32,21],[33,29],[29,32],[22,33],[20,29],[10,29]],C.green);
  line(11,19,25,19,C.greenHi,2);rect(13,23,15,1,C.greenHi);rect(13,25,9,1,C.dark);
  box(15,12,23,5,P.wood[4],P.wood[7]);rect(18,13,19,2,P.wood[7]);
  // low footboard, neck and front fender
  poly([[28,29],[41,29],[47,12],[49,9],[55,10],[53,20],[50,30],[44,35],[31,35]],C.o);
  poly([[31,30],[42,30],[48,13],[52,12],[51,20],[47,30],[43,33],[31,33]],C.green);
  line(35,31,43,31,C.greenHi,1);line(49,22,58,33,C.hi,3);
  poly([[49,29],[53,26],[61,26],[66,30],[67,35],[64,35],[61,31],[55,30],[51,33]],C.o);
  poly([[51,29],[54,27],[61,27],[65,30],[65,32],[61,29],[55,29]],C.greenHi);
  line(50,13,51,7,C.steel,3);line(47,6,59,6,C.o,3);line(48,5,58,5,C.hi,1);
  line(48,5,44,1,C.dark,1);box(41,0,5,3,C.steel,C.hi);
  light(57,9,5,4,C.light);light(7,22,3,4,C.red);
  box(24,22,5,7,C.blue,C.greenHi);rect(25,23,3,2,state.lights?P.cyan[1]:C.steel);
  // Curved fenders/seat trim and battery service line.
  rect(18,14,17,1,P.wood[1]);rect(31,30,10,1,C.steel);line(52,28,62,28,C.greenHi);flagBR(12,19,11,7);
  nameplate(12,27,14,4,'E-01');seat(19,5,18,10);
 }
 function scooterEnd(rear=false){
  // Narrow end-on silhouette; both front and rear fit 26px.
  endTire(13,36,9,16);box(10,25,6,14,C.steel,C.hi);
  poly([[5,13],[9,9],[17,9],[21,13],[23,27],[19,33],[7,33],[3,27]],C.o);
  poly([[6,14],[10,11],[16,11],[20,14],[21,26],[18,30],[8,30],[5,26]],C.green);
  rect(8,15,10,3,C.greenHi);rect(10,24,6,2,C.dark);
  line(4,7,22,7,C.o,3);line(5,6,21,6,C.hi,1);line(5,7,3,2,C.dark);line(22,7,24,2,C.dark);box(0,1,5,4,C.steel,C.hi);box(21,1,5,4,C.steel,C.hi);
  if(rear){box(7,10,12,7,P.wood[4],P.wood[7]);light(9,20,8,4,C.red);rect(9,27,8,2,C.steel)}
  else{light(8,8,10,6);box(10,18,6,8,C.blue,C.greenHi)}
  flagBR(8,rear?25:15,11,5);
 }
 function tukCab(x,y,w,h,c=C.green){
  // Right-facing rounded windshield, opaque lower nose, roof support.
  poly([[x,y+h],[x+1,y+12],[x+8,y+2],[x+w-8,y],[x+w-2,y+6],[x+w,y+24],[x+w-2,y+h]],C.o);
  poly([[x+2,y+h-2],[x+3,y+13],[x+9,y+4],[x+w-9,y+2],[x+w-4,y+8],[x+w-2,y+24],[x+w-4,y+h-2]],c);
  cabWindow([[x+8,y+6],[x+w-9,y+4],[x+w-5,y+9],[x+w-4,y+24],[x+6,y+24]],[[x+9,y+7],[x+w-10,y+6],[x+w-7,y+10],[x+w-6,y+22],[x+8,y+22]]);
  line(x+6,y+26,x+w-4,y+26,C.gold,2);
  rect(x+5,y+30,w-10,5,C.dark);rect(x+7,y+31,w-14,1,C.steel);
  light(x+w-5,y+28,3,4);box(x+2,y+13,3,6,C.dark,C.hi);
 }
 function tuk(cargo=false){
  const H=cargo?58:61,W=cargo?108:99;
  tire(18,H-10,9);tire(W-18,H-10,9);
  // chassis base with wheel cut-outs and rear suspension
  box(6,H-23,W-12,11,C.dark,C.steel);rect(27,H-13,W-55,3,C.steel);
  if(cargo){
   // the rear bed carries crates; side panels are distinct from passenger cabin.
   box(5,26,58,20,C.blue,C.blueHi);rect(8,30,52,2,C.blueHi);rect(8,39,52,2,C.dark);
   for(let k=11;k<60;k+=14){rect(k,28,2,15,C.blueHi);rect(k+2,29,1,12,C.dark)}
   crate(10,14,22,14);crate(34,18,23,10);
   tukCab(64,5,40,39,C.blue);
   light(6,39,4,4,C.red);seat(72,24,14,16);
  }else{
   // Open passenger silhouette; high roof, rear panel and rail posts.
   poly([[6,15],[10,6],[18,1],[68,1],[78,5],[86,13],[86,18],[8,18]],C.o);
   poly([[9,14],[12,8],[19,3],[67,3],[77,6],[82,13],[82,15],[11,15]],C.dark);
   rect(19,4,44,2,C.steel);rect(11,15,69,2,C.steel);
   rect(11,17,6,31,C.o);rect(13,18,3,27,C.greenHi);
   rect(51,16,5,33,C.o);rect(52,17,2,27,C.steel);
   box(8,32,38,16,C.green,C.greenHi);rect(11,36,31,3,C.greenHi);rect(12,42,30,1,C.dark);
   box(19,27,29,7,P.wood[4],P.wood[7]);box(19,19,7,13,P.wood[4],P.wood[7]);
   seat(22,18,23,15,'passenger');
   tukCab(57,6,38,40,C.green);seat(62,25,13,16);
   light(7,35,4,4,C.red);
  }
  // fenders rise around wheels, keep hub clear.
  for(let cx of [18,W-18]){
   poly([[cx-12,H-16],[cx-9,H-21],[cx-5,H-24],[cx+5,H-24],[cx+10,H-20],[cx+12,H-16],[cx+9,H-16],[cx+6,H-21],[cx-5,H-21],[cx-9,H-16]],C.o);
   line(cx-6,H-22,cx+6,H-22,cargo?C.blueHi:C.greenHi,1);
  }
  if(cargo){flagBR(11,27,11,7);nameplate(30,30,28,7,'TUK-CARGA');rivets(29,39,28,4,C.hi)}
  else{flagBR(32,35,11,7);nameplate(22,7,41,7,'TUK URBANO');rect(18,30,28,1,P.wood[7]);rivets(38,38,5,7,C.greenHi)}
 }
 function tukEnd(cargo=false,rear=false){
  const H=cargo?58:61,W=cargo?44:43,body=cargo?C.blue:C.green,bodyHi=cargo?C.blueHi:C.greenHi;
  endTire(8,H-9,8,16);endTire(W-9,H-9,8,16);if(!rear)endTire(Math.floor(W/2),H-9,8,16);
  box(3,H-25,W-6,15,C.dark,C.steel);
  if(rear&&cargo){box(3,22,W-6,H-32,body,bodyHi);for(let x=7;x<W-6;x+=9){rect(x,25,2,H-39,bodyHi)}rect(5,24,W-10,3,C.dark);light(5,H-20,5,5,C.red);light(W-10,H-20,5,5,C.red);rect(W/2-5,H-14,10,2,C.steel);flagBR(7,26,11,7);nameplate(21,26,17,6,'CARGA');return}
  // body silhouette and roof
  poly([[3,16],[5,7],[12,2],[W-12,2],[W-5,7],[W-3,16],[W-1,H-20],[W-6,H-12],[6,H-12],[1,H-20]],C.o);
  poly([[5,16],[7,9],[13,4],[W-13,4],[W-7,9],[W-5,16],[W-3,H-21],[W-7,H-14],[7,H-14],[3,H-21]],body);
  rect(8,6,W-16,3,C.dark);
  if(rear){glass(9,13,W-18,17);grille(10,34,W-20,11);light(5,H-23,5,5,C.red);light(W-10,H-23,5,5,C.red)}
  else{glass(7,13,W-14,22);line(9,32,W-10,20,C.dark);rect(6,36,W-12,3,C.gold);light(6,42,7,5);light(W-13,42,7,5);grille(Math.floor(W/2)-5,42,10,7)}
  box(0,19,4,6,C.dark,C.hi);box(W-4,19,4,6,C.dark,C.hi);
  nameplate(9,7,W-18,5,cargo?'TUK-CARGA':'TUK URB.');flagBR(Math.floor(W/2)-5,rear?31:35,11,6);
 }
 function cargoMoto(){
  tire(16,37,9);tire(86,37,9);
  box(4,23,53,15,C.green,C.greenHi);rect(7,25,47,2,C.gold);
  for(let k=11;k<52;k+=13){rect(k,26,2,9,C.greenHi);rect(k+2,27,1,8,C.dark)}
  crate(8,12,24,12);crate(33,15,20,9);
  line(48,29,67,31,C.dark,5);box(61,25,15,10,C.steel,C.hi);grille(63,27,11,6);
  poly([[50,24],[56,16],[70,16],[78,21],[77,25],[58,27]],C.o);
  poly([[53,23],[57,18],[70,18],[75,22],[75,24],[58,25]],C.green);
  box(51,13,19,5,P.wood[4],P.wood[7]);line(77,22,84,37,C.hi,3);line(76,21,79,10,C.dark,3);
  line(73,8,87,8,C.o,3);line(74,7,86,7,C.hi);line(76,8,73,2,C.dark);box(69,1,5,4,C.steel,C.hi);
  poly([[76,30],[80,26],[90,26],[95,30],[97,35],[93,34],[90,29],[82,29],[79,33]],C.o);line(81,27,90,27,C.greenHi,2);
  light(84,11,6,5);light(5,30,3,4,C.red);flagBR(34,28,11,7);nameplate(11,25,20,6,'CARGA');rect(62,29,8,1,C.hi);seat(53,6,15,10);
 }
 function cargoMotoEnd(rear=false){
  const W=43,H=47;
  endTire(7,H-9,8,16);endTire(W-8,H-9,8,16);box(2,23,W-4,16,C.green,C.greenHi);rect(5,25,W-10,2,C.gold);
  if(rear){crate(7,12,29,13);light(4,30,5,4,C.red);light(W-9,30,5,4,C.red)}
  else{endTire(21,H-9,8,16);box(17,25,9,14,C.steel,C.hi);poly([[12,13],[17,10],[26,10],[31,13],[32,25],[26,30],[17,30],[11,25]],C.green);light(16,12,11,6);line(8,7,35,7,C.o,3);line(9,6,34,6,C.hi);box(5,0,5,4,C.steel,C.hi);box(33,0,5,4,C.steel,C.hi)}
  flagBR(rear?15:4,24,11,6);
 }
 function railChassis(w,h,wheels){
  box(8,h-19,w-16,12,C.dark,C.steel);
  rect(4,h-13,12,3,C.steel);rect(w-16,h-13,12,3,C.steel);
  for(const x of wheels)tire(x,h-8,7,true);
  for(let x=20;x<w-17;x+=29)box(x,h-18,15,5,C.steel,C.hi);
  rect(0,h-14,6,4,C.dark);rect(w-6,h-14,6,4,C.dark);
 }
 function miniTrain(){
  const w=186,h=76;railChassis(w,h,[24,55,130,161]);
  // Broad car with two rounded corners and original copper stripe.
  poly([[5,16],[9,9],[21,4],[165,4],[177,9],[182,18],[182,57],[177,64],[9,64],[5,57]],C.o);
  poly([[7,17],[11,11],[22,6],[164,6],[175,11],[180,18],[180,56],[175,62],[11,62],[7,56]],C.blue);
  rect(13,8,160,4,C.blueHi);rect(10,14,166,1,C.steel);rect(9,49,169,4,P.amber[0]);rect(9,53,169,2,P.coral[0]);
  // Distinct cabin, passenger windows and center doors.
  glass(13,20,22,23);glass(39,20,29,23);glass(118,20,29,23);glass(151,20,22,23);
  for(const x of [39,118]){rect(x+3,34,23,5,state.lights?P.wood[4]:C.dark);rect(x+5,32,4,5,C.dark);rect(x+18,32,4,5,C.dark);}
  box(74,15,38,50,C.dark,C.steel);box(77,19,15,40,C.blue,C.blueHi);box(94,19,15,40,C.blue,C.blueHi);glass(79,22,11,19);glass(96,22,11,19);rect(89,44,2,6,C.gold);rect(96,44,2,6,C.gold);
  state.doorRects.push({id:'door_1',x:74,y:15,w:38,h:50,kind:'train_door',clearW:32,clearH:44,visualOnly:true});
  sign(66,7,55,6,'D03 · D04');light(10,45,7,4,C.red);light(172,45,6,4);
  for(let x=17;x<173;x+=24){rect(x,58,8,2,C.dark);rect(x+1,58,6,1,C.blueHi)}
  panel(30,1,27,5,C.steel,C.hi);panel(130,1,27,5,C.steel,C.hi);
  // Car body seams, painted fleet band and Brazilian operator decal.
  rect(35,17,1,27,C.dark);rect(150,17,1,27,C.dark);rect(12,55,52,1,C.blueHi);rect(119,55,54,1,C.blueHi);
  flagBR(22,55,13,7);nameplate(127,8,42,6,'MINI-TREM');rivets(40,56,24,5,C.hi);rivets(121,56,44,5,C.hi);seat(16,26,16,15);
 }
 function railEnd(w,h,type,rear=false){
  // Right and left rails shown only as vehicle wheel silhouettes; no background track baked.
  for(const x of [10,w-11])endTire(x,h-8,7,14);
  if(type==='hopper'){
   poly([[3,7],[w-3,7],[w-8,h-14],[8,h-14]],C.o);poly([[5,9],[w-5,9],[w-9,h-16],[10,h-16]],C.green);
   rect(7,10,w-14,3,C.greenHi);for(let x=10;x<w-7;x+=9){line(x,13,x, h-17,C.dark,2)};box(3,h-18,w-6,6,C.steel,C.hi);flagBR(14,12,11,7);nameplate(10,20,19,5,'MINA');return
  }
  poly([[3,13],[8,5],[w-8,5],[w-3,13],[w-2,h-19],[w-6,h-13],[6,h-13],[2,h-19]],C.o);
  poly([[5,14],[9,7],[w-9,7],[w-5,14],[w-4,h-20],[w-7,h-15],[7,h-15],[4,h-20]],type==='mine'?C.green:C.blue);
  glass(8,18,w-16,22);rect(Math.floor(w/2)-1,19,2,20,C.dark);rect(6,42,w-12,3,C.gold);
  if(type==='mine'){grille(12,46,w-24,9);stripe(5,h-22,w-10,5)}
  else{sign(13,10,w-26,7,'D03 · D04');panel(12,46,w-24,10,C.blue,C.blueHi);rect(5,45,w-10,2,P.coral[0])}
  light(7,h-29,6,4,rear?C.red:C.light);light(w-13,h-29,6,4,rear?C.red:C.light);
  box(7,h-14,w-14,5,C.dark,C.steel);rect(Math.floor(w/2)-4,h-11,8,4,C.steel);
  if(type==='mine'){nameplate(9,10,w-18,6,'LOCO-MINA');flagBR(Math.floor(w/2)-5,41,11,7)}
  else{flagBR(11,56,11,7);nameplate(26,56,24,6,'MINI-TREM')}
 }
 function mineLoco(){
  const w=113,h=65;railChassis(w,h,[20,40,75,95]);
  box(5,34,103,18,C.green,C.greenHi);stripe(6,49,101,4);
  // Low hood and raised operator cabin, heavy vents.
  poly([[8,24],[13,18],[56,18],[62,26],[62,40],[8,40]],C.o);
  poly([[10,25],[14,20],[55,20],[60,27],[60,38],[10,38]],C.green);
  grille(13,25,33,11);panel(46,24,14,14,C.green,C.greenHi);
  box(65,9,35,39,C.green,C.greenHi);glass(70,14,24,18);rect(67,33,31,3,C.gold);box(63,6,39,4,C.dark,C.hi);
  rect(78,40,7,3,C.dark);light(99,36,5,5);light(7,30,4,4,C.red);
  panel(18,15,18,4,C.steel,C.hi);flagBR(47,25,11,7);nameplate(13,37,39,7,'LOCOMOTIVA');rivets(7,45,52,3,C.greenHi);seat(75,26,14,12);
 }
 function hopper(){
  const w=92,h=42;railChassis(w,h,[19,72]);
  // Loaded wagon with angled sides and irregular mineral silhouettes.
  poly([[4,13],[9,9],[16,11],[22,5],[39,8],[46,3],[62,8],[69,5],[87,11],[89,17],[4,17]],C.o);
  poly([[7,14],[12,11],[19,13],[24,7],[39,10],[47,5],[61,10],[70,7],[85,13],[86,16],[7,16]],P.rock[3]);
  for(let k=12;k<83;k+=9){rect(k,12+(k%5),4,2,P.concrete[2]);rect(k+2,10+(k%4),3,1,P.concrete[0])}
  poly([[4,15],[88,15],[79,33],[13,33]],C.o);
  poly([[6,17],[86,17],[78,31],[14,31]],C.green);
  rect(6,17,80,2,C.greenHi);for(let x=16;x<78;x+=14){line(x,20,x+3,29,C.dark,2);line(x+1,20,x+4,28,C.greenHi)}
  box(13,30,66,4,C.steel,C.hi);flagBR(17,21,11,7);nameplate(33,21,39,7,'VAGÃO MINA');
 }
 function articulated(x1,y1,x2,y2,t,col=C.yellow){
  line(x1,y1,x2,y2,C.o,t+2);line(x1,y1,x2,y2,col,t);line(x1-1,y1-1,x2-1,y2-1,C.gold,2);
  disk(x1,y1,4,C.o);disk(x1,y1,2,C.steel);disk(x2,y2,4,C.o);disk(x2,y2,2,C.steel)
 }
 function forklift(){
  const h=78;tire(19,68,9);tire(54,66,11);
  poly([[5,47],[15,40],[38,40],[48,48],[66,48],[70,59],[61,63],[9,63]],C.o);
  poly([[7,48],[16,42],[38,42],[48,50],[64,50],[67,58],[60,61],[10,61]],C.yellow);
  rect(12,44,25,2,C.gold);grille(12,49,19,8);
  // operator safety cage with open seat region
  line(29,42,29,14,C.o,5);line(29,41,29,15,C.hi,2);line(61,48,61,14,C.o,5);line(61,47,61,15,C.hi,2);
  box(24,10,43,7,C.dark,C.hi);box(37,34,15,6,P.wood[4],P.wood[7]);box(37,23,6,16,P.wood[4],P.wood[7]);
  line(57,31,63,27,C.dark,2);line(57,27,64,27,C.hi,2);seat(38,20,17,19);
  box(69,2,9,66,C.dark,C.hi);box(80,2,7,66,C.dark,C.steel);rect(72,5,2,57,C.hi);stripe(70,9,16,5);
  box(67,49,22,12,C.steel,C.hi);rect(81,58,22,5,C.dark);rect(81,58,21,1,C.hi);
  light(65,47,4,4);light(7,49,4,4,C.red);motion('terminalBlink',31,45,3,2,{color:P.cyan[0]});
  flagBR(43,51,11,7);nameplate(28,11,34,5,'EMPILHADEIRA');rect(11,58,24,1,C.gold);rivets(13,49,16,7,C.hi)
 }
 function forkliftEnd(rear=false){
  const w=46,h=78;endTire(9,67,12,20);endTire(w-10,67,12,20);
  box(5,44,w-10,19,C.yellow,C.gold);line(7,43,7,16,C.o,4);line(w-7,43,w-7,16,C.o,4);box(3,11,w-6,6,C.dark,C.hi);
  box(15,33,16,7,P.wood[4],P.wood[7]);if(rear){grille(10,49,w-20,10);light(6,45,5,4,C.red);light(w-11,45,5,4,C.red)}
  else{box(10,1,7,69,C.dark,C.hi);box(w-17,1,7,69,C.dark,C.hi);stripe(10,8,w-20,5);box(9,51,w-18,9,C.steel,C.hi);rect(8,69,7,5,C.steel);rect(w-15,69,7,5,C.steel);light(5,46,4,4);light(w-9,46,4,4)}
  if(rear){flagBR(18,44,11,7);nameplate(11,52,24,5,'EMPILHA')}else{flagBR(18,43,11,7);nameplate(12,53,22,6,'EMP-01')}
 }
 function excavator(){
  const h=102;
  tread(5,80,108,21);box(22,70,77,12,C.dark,C.steel);box(40,67,40,7,C.steel,C.hi);
  // engine housing and elevated cab
  poly([[7,61],[13,44],[45,42],[58,49],[67,52],[67,72],[11,72]],C.o);
  poly([[10,60],[15,46],[44,44],[57,51],[65,54],[65,70],[13,70]],C.yellow);
  grille(14,55,29,8,C.gold);rect(12,65,52,2,C.dark);panel(47,53,15,13,C.yellow,C.gold);
  box(64,29,34,43,C.yellow,C.gold);glass(69,34,24,22);rect(70,58,22,5,C.dark);box(62,25,38,5,C.dark,C.hi);seat(74,47,15,15);
  // Bent heavy boom and bucket silhouettes. No engineering specifications.
  articulated(94,55,115,16,10);articulated(115,16,143,52,8);line(91,55,112,29,C.steel,4);line(112,29,118,23,C.hi,2);
  articulated(143,52,153,71,6);line(134,47,149,63,C.steel,3);
  poly([[145,68],[158,72],[164,84],[163,96],[148,96],[139,88],[139,78]],C.o);
  poly([[146,70],[156,74],[162,84],[161,93],[149,93],[141,87],[141,79]],C.steel);
  rect(151,91,10,2,C.hi);rect(146,94,4,4,C.dark);rect(154,94,4,4,C.dark);
  light(93,31,4,4);light(8,62,4,3,C.red);stripe(10,70,55,4);
  nameplate(16,45,38,7,'ESCAVADEIRA');flagBR(47,56,13,7);rivets(17,64,26,4,C.gold);
  line(116,25,139,52,C.dark,1);line(145,72,156,76,C.hi,1);rect(145,88,14,2,C.dark);rect(149,92,10,1,C.hi);
 }
 function rigEnd(w,h,type,rear=false){
  const tw=12;trackEnd(3,h-23,tw+6,22);trackEnd(w-tw-9,h-23,tw+6,22);
  box(16,h-32,w-32,13,C.dark,C.steel);
  box(7,h-65,w-14,42,C.yellow,C.gold);rect(10,h-60,w-20,2,C.gold);
  if(rear){grille(12,h-56,w-24,19);stripe(9,h-30,w-18,6);light(8,h-36,5,4,C.red);light(w-13,h-36,5,4,C.red)}
  else{
   glass(11,h-60,w-22,21);light(8,h-37,5,4);light(w-13,h-37,5,4);
   const cx=Math.floor(w/2);
   if(type==='excavator'){articulated(cx,h-45,cx+4,9,10);articulated(cx+4,9,cx+6,h-35,8);poly([[cx-5,h-35],[cx+15,h-35],[cx+17,h-17],[cx-7,h-17]],C.o);poly([[cx-3,h-33],[cx+13,h-33],[cx+14,h-19],[cx-5,h-19]],C.steel)}
   else{box(cx-7,9,14,h-35,C.steel,C.hi);stripe(cx-8,h-42,16,5);disk(cx,15,9,C.dark);disk(cx,15,6,C.steel);disk(cx,15,2,C.hi)}
  }
  if(rear){nameplate(12,h-63,w-24,6,type==='excavator'?'ESCAVADEIRA':'PERFURATRIZ');flagBR(Math.floor(w/2)-6,h-40,13,8)}
  else{flagBR(10,h-31,11,7)}
 }
 function drill(){
  const h=79;tread(4,59,119,20);box(12,48,103,12,C.dark,C.steel);
  box(10,23,47,29,C.yellow,C.gold);grille(15,34,27,11,C.gold);stripe(12,47,41,4);
  box(57,10,34,43,C.yellow,C.gold);glass(62,15,24,22);box(55,7,38,4,C.dark,C.hi);seat(66,29,15,15);
  // Industrial drilling rig boom faces right; decorative equipment only.
  articulated(87,45,111,27,9);articulated(111,27,132,31,7);
  box(107,23,50,15,C.steel,C.hi);stripe(109,25,15,5);box(124,27,33,7,C.dark,C.steel);
  poly([[150,24],[158,24],[167,30],[167,33],[158,39],[150,39]],C.o);
  poly([[151,26],[158,26],[165,31],[158,37],[152,37]],C.steel);line(152,28,160,31,C.hi,2);
  motion('drillStripe',127,28,27,5,{speed:1});light(86,14,4,4);light(11,34,4,4,C.red);nameplate(15,25,36,7,'PERFURATRIZ');flagBR(44,35,11,7);rivets(15,45,27,2,C.gold);line(116,24,150,24,C.hi);
 }
 function borer(){
  const w=238,h=120;
  tread(6,95,176,24);box(13,80,175,17,C.dark,C.steel);
  // Massive low tunnels and segmented cylinder.
  poly([[6,54],[14,37],[33,25],[139,24],[166,33],[185,48],[185,83],[168,94],[14,94],[6,83]],C.o);
  poly([[8,55],[16,39],[34,27],[139,26],[164,35],[183,49],[183,82],[167,92],[16,92],[8,82]],C.blue);
  for(const x of [34,65,96,127,158]){rect(x,31,4,59,C.dark);rect(x+1,32,1,56,C.blueHi)}
  rect(15,50,157,2,C.blueHi);rect(17,70,154,2,C.dark);stripe(12,89,158,5);
  panel(17,45,30,28,C.yellow,C.gold);grille(19,50,26,13);glass(53,36,32,21);seat(59,46,16,14);
  panel(92,52,29,23,C.steel,C.hi);grille(130,52,29,20);
  box(172,29,34,66,C.steel,C.hi);for(let j=34;j<91;j+=12){rect(178,j,22,2,C.dark);rect(178,j,22,1,C.hi)}
  // Large, stylized circular cutting shield shown from the side as thick toothed ring.
  poly([[200,6],[217,6],[227,14],[227,28],[236,32],[236,89],[226,93],[226,105],[216,114],[200,114]],C.o);
  poly([[203,9],[216,9],[224,16],[224,30],[233,34],[233,87],[223,91],[223,103],[215,111],[203,111]],C.steel);
  rect(207,13,5,95,C.blueHi);rect(219,27,5,66,C.dark);rect(224,36,5,49,C.hi);
  for(let y=19;y<104;y+=12){rect(228,y,8,4,C.dark);rect(228,y,6,1,C.hi)}
  stripe(195,17,8,83);motion('drillStripe',219,36,5,49,{speed:.5,vertical:true});
  light(190,22,5,5);light(190,99,5,5);light(10,65,4,5,C.red);
  nameplate(96,38,64,9,'TUNELADORA');flagBR(19,64,15,9);
  // service panel bevels, subtle rivets and brushed strips.
  for(const xx of [33,64,95,126,157]){rect(xx,34,1,2,C.hi);rect(xx,85,1,2,C.hi)}
  rivets(94,54,25,19,C.hi);wearLine(18,76,17,C.blueHi);wearLine(97,78,23,C.blueHi);line(208,17,208,103,C.blueHi,2);
 }
 function borerEnd(rear=false){
  const w=104,h=120;const cx=52,cy=54;
  trackEnd(6,97,34,22);trackEnd(64,97,34,22);
  // Fully original shield silhouette. No construction dimensions or working diagram.
  disk(cx,cy,51,C.o);disk(cx,cy,49,C.dark);disk(cx,cy,44,C.steel);disk(cx,cy,39,C.blue);disk(cx,cy,10,C.dark);
  for(let i=0;i<12;i++){let a=i*Math.PI/6;let x=cx+Math.round(Math.cos(a)*45),y=cy+Math.round(Math.sin(a)*45);disk(x,y,3,C.gold);disk(x,y,1,C.steel)}
  if(rear){grille(27,23,50,45);box(30,74,44,15,C.dark,C.steel);light(13,83,7,5,C.red);light(84,83,7,5,C.red)}
  else{
   for(let i=0;i<6;i++){const a=i*Math.PI/3;line(cx+Math.round(Math.cos(a)*9),cy+Math.round(Math.sin(a)*9),cx+Math.round(Math.cos(a)*34),cy+Math.round(Math.sin(a)*34),C.steel,8);disk(cx+Math.round(Math.cos(a)*32),cy+Math.round(Math.sin(a)*32),5,C.dark);disk(cx+Math.round(Math.cos(a)*32),cy+Math.round(Math.sin(a)*32),3,C.hi)}
   disk(cx,cy,11,C.dark);disk(cx,cy,7,C.steel);motion('shieldSpin',cx-34,cy-34,69,69,{cx,cy,r:29,speed:.3});light(12,87,6,5);light(86,87,6,5)
  }
  if(rear){nameplate(34,77,36,8,'TUNELADORA');flagBR(45,94,15,9)}
  else{nameplate(32,11,40,7,'TUNELADORA');flagBR(45,94,15,9)}
 }
 // Inventory silhouettes, intentionally fictional, nonoperational and without real model detail.
 function shortIcon(){
  poly([[1,2],[23,2],[26,5],[26,9],[17,9],[14,17],[7,17],[8,9],[2,9]],C.o);
  poly([[3,3],[22,3],[24,5],[24,7],[15,7],[12,15],[9,15],[10,7],[4,7]],C.blue);
  rect(5,3,17,1,C.blueHi);rect(10,11,3,3,C.dark);
 }
 function longIcon(){
  poly([[1,5],[10,5],[14,2],[31,2],[33,4],[49,4],[49,8],[34,8],[31,10],[26,10],[23,16],[17,16],[18,10],[11,10],[7,14],[1,14]],C.o);
  poly([[2,6],[11,6],[15,3],[30,3],[32,5],[47,5],[47,7],[33,7],[30,8],[24,8],[21,14],[19,14],[20,8],[10,8],[6,12],[2,12]],C.blue);
  rect(15,3,14,1,C.blueHi);rect(2,8,5,3,P.wood[4]);rect(35,5,11,1,C.steel)
 }
 function batonIcon(){poly([[0,4],[5,2],[27,2],[33,4],[33,7],[27,9],[5,9],[0,7]],C.o);rect(3,4,28,3,C.steel);rect(5,3,9,5,C.dark);for(let x=6;x<14;x+=3)rect(x,4,1,3,C.hi);rect(15,4,13,1,C.hi)}
 function caseIcon(){box(1,6,25,14,C.green,C.greenHi);box(8,1,11,6,C.dark,C.steel);rect(11,3,5,2,C.black);rect(3,11,21,2,C.dark);rect(6,10,3,4,C.gold);rect(18,10,3,4,C.gold);rect(3,16,21,1,C.greenHi)}
 return {
  scooter:(view)=>view==='front'||view==='rear'?scooterEnd(view==='rear'):scooter(),
  tuk:(view)=>view==='front'||view==='rear'?tukEnd(false,view==='rear'):tuk(false),
  cargoTuk:(view)=>view==='front'||view==='rear'?tukEnd(true,view==='rear'):tuk(true),
  cargoMoto:(view)=>view==='front'||view==='rear'?cargoMotoEnd(view==='rear'):cargoMoto(),
  miniTrain:(view)=>view==='front'||view==='rear'?railEnd(60,76,'train',view==='rear'):miniTrain(),
  mineLoco:(view)=>view==='front'||view==='rear'?railEnd(42,65,'mine',view==='rear'):mineLoco(),
  hopper:(view)=>view==='front'||view==='rear'?railEnd(39,42,'hopper',view==='rear'):hopper(),
  forklift:(view)=>view==='front'||view==='rear'?forkliftEnd(view==='rear'):forklift(),
  excavator:(view)=>view==='front'||view==='rear'?rigEnd(67,102,'excavator',view==='rear'):excavator(),
  drill:(view)=>view==='front'||view==='rear'?rigEnd(59,79,'drill',view==='rear'):drill(),
  borer:(view)=>view==='front'||view==='rear'?borerEnd(view==='rear'):borer(),
  shortIcon,longIcon,batonIcon,caseIcon
 };
}
