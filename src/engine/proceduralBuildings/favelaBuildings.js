import {PALETTE} from './palette.js';
export const FAVELA_DEFS=Object.freeze([
 {id:'abrigo_fenda_d07',name:'Abrigo na Fenda',district:'D07',floors:1,w:118,h:106,fn:'fenda',description:'Abrigo escavado em rocha irregular, reforços de madeira, porta remendada e luminária improvisada.'},
 {id:'moradia_gruta_dupla_d07',name:'Gruta das Duas Famílias',district:'D07',floors:1,w:191,h:122,fn:'gruta',description:'Duas casas inseridas na mesma cavidade, com divisória de tijolos, tábuas e pontos de luz locais.'},
 {id:'caverna_aberta_d07',name:'Caverna Habitada Aberta',district:'D07',floors:1,w:148,h:111,fn:'grutaAberta',description:'Abrigo natural sem fachada fechada: abertura na rocha, rede improvisada, caixotes e ponto de luz.'},
 {id:'conteiner_moradia_d06',name:'Contêiner Reaproveitado',district:'D06',floors:1,w:146,h:90,fn:'container',description:'Módulo de carga convertido em moradia; chapa corrugada, ferrugem discreta, janela e entrada lateral.'},
 {id:'barraco_madeira_d06',name:'Barraco de Tábuas',district:'D06',floors:1,w:102,h:93,fn:'woodShack',description:'Tábuas reaproveitadas, telhado de chapas desalinhadas e janela com cortina.'},
 {id:'barraco_chapa_d06',name:'Barraco de Chapas',district:'D06',floors:1,w:112,h:96,fn:'metalShack',description:'Chapas de cores diferentes, remendos aparafusados, cobertura baixa e portão de metal.'},
 {id:'casa_tijolo_cru_d06',name:'Casa de Tijolo sem Reboco',district:'D06',floors:1,w:136,h:103,fn:'brickShack',description:'Alvenaria aparente com pequenos reparos de argamassa, laje baixa e esquadrias recuperadas.'},
 {id:'moradias_conteiner_empilhado_d06',name:'Contêineres Empilhados',district:'D06',floors:2,w:265,h:169,fn:'stack',description:'Moradias de contêineres sobrepostos, pequena galeria de acesso e escada técnica decorativa.'},
 {id:'beco_favela_rocha_d07',name:'Beco da Rocha',district:'D07',floors:2,w:292,h:185,fn:'alley',description:'Conjunto irregular de casas sobrepostas contra a rocha, chapas, madeira, alvenaria e varal compartilhado.'},
 {id:'tenda_lona_d07',name:'Tenda de Lona',district:'D07',floors:1,w:128,h:100,fn:'tent',description:'Tenda baixa de tecido reaproveitado, entrada aberta, cordas de fixação e uma luz doméstica.'},
 {id:'abrigo_lona_misto_d06',name:'Abrigo de Lona e Sucata',district:'D06',floors:1,w:160,h:104,fn:'tarpShelter',description:'Lona assimétrica estendida sobre suportes, com proteção de chapa, cortina e entrada livre.'},
 {id:'acampamento_tendas_d07',name:'Acampamento de Tendas',district:'D07',floors:1,w:252,h:114,fn:'camp',description:'Duas tendas independentes de tecido e materiais reaproveitados, com varal e abrigo compartilhado.'}
]);
export function createFavelaArchitecture(core){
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
 // Natural cavities are rendered in a single raster pass: rock surface, carved rim
 // and recessed interior share the same irregular mask. No anti-aliased paths.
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
 // Individual entrances follow irregular stepped silhouettes. The openings extend
 // to the floor, so the lower threshold is part of the same facade.
 function rockFenda(x,y){rockRaster(x,y,118,106,
 [[0,106],[0,91],[5,91],[5,75],[9,68],[9,48],[14,42],[14,30],[22,25],[22,18],[34,14],[39,6],[55,6],[61,2],[77,7],[89,7],[93,14],[103,18],[103,31],[111,37],[112,57],[117,64],[118,106]],
 [[18,106],[18,79],[22,71],[22,54],[27,44],[28,36],[36,31],[45,25],[60,23],[73,26],[85,29],[91,39],[96,52],[99,72],[99,106]],1)}
 function rockGruta(x,y){rockRaster(x,y,191,122,
 [[0,122],[0,97],[6,93],[6,75],[13,63],[16,47],[25,43],[26,27],[39,23],[43,15],[55,13],[61,6],[80,6],[87,2],[108,6],[120,3],[134,9],[143,10],[149,19],[162,21],[169,36],[181,43],[181,66],[187,78],[190,94],[191,122]],
 [[16,122],[16,100],[21,83],[22,60],[28,49],[29,41],[40,33],[54,30],[63,24],[83,26],[97,22],[112,27],[128,29],[145,33],[151,40],[164,48],[167,66],[173,83],[175,122]],2)}
 function rockAberta(x,y){rockRaster(x,y,148,111,
 [[0,111],[0,92],[5,88],[5,72],[13,64],[16,49],[22,44],[26,28],[37,22],[43,17],[47,8],[66,6],[73,2],[94,6],[109,9],[113,17],[124,24],[133,36],[136,50],[143,65],[147,85],[148,111]],
 [[17,111],[17,91],[23,79],[24,65],[30,53],[31,43],[38,36],[49,30],[57,24],[76,22],[93,26],[106,32],[113,41],[120,55],[125,73],[129,91],[129,111]],3)}
 function post(x,y,h){box(x,y,6,h,C.woodD,C.woodHi);rect(x+2,y+4,1,h-6,C.wood);for(let i=9;i<h-5;i+=26)bolt(x+2,y+i)}
 function cargoFrame(x,y,w,h,base=C.blue,hi=C.blueHi){
  corrugate(x,y,w,h,base,hi,true);box(x,y,w,5,C.d,C.hi);box(x,y+h-5,w,5,C.d,C.hi);
  box(x,y,6,h,C.iron,C.hi);box(x+w-6,y,6,h,C.iron,C.hi);for(const xx of [x+2,x+w-4])for(const yy of [y+2,y+h-4])bolt(xx,yy)
 }
 function slab(x,y,w,h=8){box(x,y,w,h,C.stone,C.stoneHi);rect(x+2,y+h-3,w-4,1,C.o);for(let i=7;i<w-3;i+=19)rect(x+i,y+2,2,h-5,C.stoneHi)}
 function fenda(x,y){const H=106;rockFenda(x,y);
  // Individual facade sits behind the jagged aperture; roof beams follow its lip.
  at(x,y,[[27,106],[27,57],[31,43],[43,36],[72,34],[84,40],[92,50],[94,106]],C.deep);
  timber(x+30,y+47,61,59);post(x+28,y+48,58);post(x+87,y+48,58);
  roof(x+27,y+40,66,[[0,6],[14,3],[36,1],[51,3],[66,8]]);
  door(x+35,y+H-60,39,60,'wood',{pane:false});window(x+78,y+66,11,19,{split:1,shade:'slat',edge:C.woodHi});
  plate(x+42,y+34,18,'07',8);lamp(x+24,y+60);cable([[x+21,y+49],[x+24,y+54],[x+24,y+60]]);
  bucket(x+7,y+H-14);rubble(x+99,y+H,13);
 }
 function gruta(x,y){const H=122;rockGruta(x,y);
  // Two uneven infill walls follow the opening, with a visible dark recess at the top.
  at(x,y,[[25,122],[25,58],[36,45],[60,42],[85,47],[85,122]],C.deep);timber(x+28,y+53,57,69);
  bricks(x+84,y+49,35,73);corrugate(x+119,y+53,44,69,C.green,C.greenHi,true);
  post(x+24,y+55,67);post(x+164,y+54,68);
  roof(x+25,y+46,62,[[0,7],[22,3],[43,1],[62,6]]);roof(x+116,y+46,50,[[0,5],[21,1],[49,8]]);
  door(x+32,y+H-60,38,60,'wood');door(x+122,y+H-60,39,60,'metal',{glass:false,color:C.green,hi:C.greenHi});
  window(x+86,y+69,29,24,{shade:'curtain',edge:C.woodHi});plate(x+38,y+52,18,'09');plate(x+130,y+52,18,'10');
  lamp(x+76,y+69);lamp(x+170,y+66);meter(x+93,y+H-18,11,14);
  cable([[x+24,y+46],[x+63,y+44],[x+98,y+42],[x+159,y+45]]);
  crate(x+7,y+H-13,14,13);rubble(x+175,y+H,13)
 }
 function grutaAberta(x,y){const H=111;rockAberta(x,y);
  // Deep natural alcove. Uneven supports avoid a squared-off black interior.
  state.doorRects.push({id:'door_'+(state.doorRects.length+1),x:x+36,y:y+H-60,w:39,h:60,kind:'passage',clearW:33,clearH:55});
  post(x+27,y+53,58);post(x+121,y+53,58);
  line(x+29,y+52,x+46,y+39,C.woodD,4);line(x+30,y+50,x+46,y+38,C.woodHi,1);line(x+105,y+39,x+124,y+55,C.woodD,4);line(x+105,y+38,x+121,y+51,C.woodHi,1);
  // Cloth sling, low bed platform and rear shelf only on the right of the walk-through.
  line(x+81,y+69,x+90,y+81,C.woodHi);line(x+90,y+81,x+105,y+81,C.woodHi);line(x+105,y+81,x+116,y+67,C.woodHi);
  at(x+81,y+69,[[0,0],[10,10],[25,10],[35,0],[26,15],[15,19],[6,11]],P.plaster[1]);rect(x+92,y+80,11,2,C.cloth);
  beam(x+89,y+54,27,4,C.woodD);box(x+92,y+48,7,6,C.green,C.greenHi);box(x+103,y+47,9,7,C.wood,C.woodHi);
  crate(x+85,y+H-15,20,15);bucket(x+109,y+H-14);lamp(x+80,y+49);
  cable([[x+32,y+53],[x+45,y+41],[x+62,y+38],[x+79,y+45],[x+80,y+49]]);
  rubble(x+5,y+H,18);rubble(x+130,y+H,15)
 }
 function container(x,y){const W=146,H=90;
  cargoFrame(x+3,y+16,W-6,H-16,C.blue,C.blueHi);rect(x+9,y+19,W-18,2,C.rust);patch(x+100,y+28,33,22,C.green,C.greenHi);patch(x+110,y+57,22,16,C.rust,C.rustHi);
  door(x+12,y+H-60,39,60,'metal',{color:C.d,hi:C.hi});window(x+61,y+42,43,30,{shade:'curtain',edge:C.hi});roof(x+56,y+33,54,[[0,3],[28,1],[54,3]]);plate(x+17,y+20,22,'C12',8);
  vent(x+113,y+23,18,8);meter(x+114,y+H-16,12,13);lamp(x+56,y+38);cable([[x+9,y+18],[x+57,y+18],[x+113,y+20],[x+113,y+72]]);
  // inexpensive small rooftop repurposed air vent; no rooftop garden or elaborate tank
  fan(x+113,y+1,15);box(x+14,y+8,20,8,C.d,C.hi);rect(x+18,y+10,12,1,C.rustHi)
 }
 function woodShack(x,y){const W=102,H=93;timber(x+4,y+28,W-9,H-28);post(x+4,y+29,H-29);post(x+91,y+24,H-24);
  at(x,y,[[4,28],[4,27],[28,21],[49,17],[77,20],[96,26],[96,30]],C.woodD);line(x+17,y+27,x+38,y+22,C.woodHi);line(x+58,y+22,x+83,y+25,C.woodHi);patch(x+58,y+28,35,12,C.blue,C.blueHi);patch(x+62,y+77,28,14,C.rust,C.rustHi);roof(x+1,y+14,W-2,[[0,13],[27,7],[48,3],[76,6],[100,12]]);
  door(x+12,y+H-60,38,60,'wood',{pane:false});window(x+58,y+47,31,26,{shade:'curtain',edge:C.woodHi});
  lamp(x+54,y+36);cable([[x+5,y+35],[x+27,y+29],[x+50,y+31],[x+55,y+40]]);bucket(x+74,y+H-14);rect(x+6,y+H-2,W-12,2,C.d)
 }
 function metalShack(x,y){const W=112,H=96;corrugate(x+4,y+25,W-9,H-25,C.green,C.greenHi,true);corrugate(x+62,y+28,45,H-28,C.blue,C.blueHi,true);
  at(x,y,[[4,28],[4,26],[27,23],[58,18],[85,15],[107,13],[107,30]],C.green);for(let i=10;i<107;i+=8){const yy=27-Math.floor(i*.12);rect(x+i,y+yy,2,29-yy,C.d);rect(x+i+2,y+yy,1,29-yy,C.greenHi)}patch(x+72,y+29,33,13,C.rust,C.rustHi);patch(x+6,y+63,10,29,C.rust,C.rustHi);patch(x+58,y+78,35,15,C.iron,C.hi);roof(x+1,y+12,W-2,[[0,14],[26,11],[57,6],[84,3],[110,1]]);
  door(x+18,y+H-60,38,60,'metal',{color:C.blue,hi:C.blueHi,glass:false});window(x+64,y+52,36,23,{shade:'slat',edge:C.hi});vent(x+78,y+40,18,9);meter(x+94,y+H-16,10,13);lamp(x+61,y+39);cable([[x+9,y+30],[x+54,y+30],[x+100,y+37],[x+100,y+79]])
 }
 function brickShack(x,y){const W=136,H=103;rect(x+3,y+24,W-6,H-24,C.o);bricks(x+5,y+26,W-10,H-26);plaster(x+9,y+66,21,33);plaster(x+83,y+27,42,36);
  // unfinished slab: uneven front edge and short, purely visual rebar stubs
  slab(x+1,y+18,W-2,9);rect(x+18,y+7,2,11,C.iron);rect(x+25,y+10,2,8,C.d);rect(x+111,y+4,2,14,C.iron);rect(x+119,y+9,2,9,C.d);
  door(x+29,y+H-60,39,60,'wood');window(x+79,y+50,40,31,{shade:'slat',edge:C.woodHi});roof(x+75,y+42,50,[[0,3],[31,1],[50,5]]);
  plate(x+35,y+30,20,'24',8);lamp(x+72,y+53);meter(x+8,y+H-17,11,14);cable([[x+7,y+27],[x+46,y+28],[x+71,y+27],[x+127,y+36]]);crate(x+109,y+H-14,19,14)
 }
 function stack(x,y){const W=265,H=169;
  // lower modules at different colors and joined, upper box off-centre
  cargoFrame(x+2,y+92,125,H-92,C.rust,C.rustHi);cargoFrame(x+127,y+88,136,H-88,C.green,C.greenHi);
  cargoFrame(x+56,y+16,161,70,C.blue,C.blueHi);patch(x+169,y+23,37,21,C.rust,C.rustHi);
  window(x+71,y+36,40,29,{shade:'slat'});window(x+133,y+35,49,31,{shade:'curtain',lit:false});vent(x+191,y+49,18,18);plate(x+73,y+23,21,'C21',8);
  // upper access gallery and ladder are decorative, no upper interactive door.
  box(x+50,y+81,174,8,C.iron,C.hi);box(x+57,y+88,7,7,C.d,C.hi);box(x+119,y+88,8,7,C.d,C.hi);box(x+205,y+88,7,5,C.d,C.hi);rails(x+53,y+65,167,17);laundry(x+121,y+66,58);
  for(let p=0;p<10;p++){rect(x+225+Math.round(p*2.5),y+80+Math.round(p*9.5),15,3,C.iron);rect(x+225+Math.round(p*2.5),y+81+Math.round(p*9.5),15,1,C.hi)}line(x+226,y+75,x+249,y+167,C.d,2);line(x+239,y+75,x+262,y+167,C.d,2);
  door(x+12,y+H-60,38,60,'metal',{color:C.rust,hi:C.rustHi,glass:false});window(x+62,y+116,48,29,{shade:'curtain',edge:C.hi});door(x+137,y+H-60,38,60,'metal',{color:C.green,hi:C.greenHi});window(x+187,y+114,38,28,{shade:'slat',edge:C.hi});
  plate(x+15,y+99,19,'C18');plate(x+140,y+99,20,'C19');lamp(x+56,y+116);lamp(x+182,y+111);meter(x+108,y+H-16,11,13);meter(x+210,y+H-16,10,13);
  cable([[x+7,y+94],[x+52,y+96],[x+126,y+94],[x+182,y+96]]);fan(x+177,y+1,15);box(x+67,y+7,33,7,C.iron,C.hi);crate(x+230,y+H-13,12,13)
 }
 function alley(x,y){const W=292,H=185;
  rockRaster(x,y,W,H,[[0,H],[0,102],[8,91],[14,76],[23,63],[38,54],[43,36],[57,29],[70,19],[82,11],[105,10],[117,5],[136,2],[153,9],[174,8],[184,23],[199,26],[209,37],[229,41],[243,56],[250,74],[270,86],[282,103],[291,129],[292,H]],null,4);
  // Main lower dwellings: wood, brick and container-like salvaged wall.
  timber(x+7,y+106,97,H-106);roof(x+4,y+94,102,[[0,11],[23,6],[68,3],[102,8]]);
  rect(x+104,y+91,96,H-91,C.o);bricks(x+106,y+93,92,H-93);slab(x+102,y+88,100,6);corrugate(x+201,y+107,86,H-107,C.blue,C.blueHi,true);patch(x+250,y+109,33,18,C.rust,C.rustHi);roof(x+198,y+99,90,[[0,6],[29,1],[54,5],[90,8]]);
  // Smaller upper dwellings with stepped roofs; windows only.
  corrugate(x+74,y+26,87,65,C.green,C.greenHi,true);roof(x+71,y+19,94,[[0,6],[26,1],[70,5],[94,8]]);window(x+86,y+44,32,28,{edge:C.hi});window(x+126,y+43,24,29,{lit:false,split:1});patch(x+119,y+28,33,10,C.rust,C.rustHi);
  timber(x+161,y+52,73,55);roof(x+158,y+42,80,[[0,9],[35,3],[80,11]]);window(x+171,y+65,38,25,{shade:'curtain'});vent(x+215,y+70,12,16);
  box(x+69,y+87,169,6,C.iron,C.hi);box(x+76,y+92,6,10,C.d,C.hi);box(x+225,y+92,6,10,C.d,C.hi);rails(x+72,y+76,161,13);laundry(x+139,y+74,66);
  door(x+12,y+H-60,38,60,'wood',{pane:false});window(x+61,y+125,32,26,{shade:'curtain'});door(x+110,y+H-60,39,60,'open');window(x+159,y+119,32,28,{shade:'slat'});door(x+205,y+H-60,38,60,'metal',{color:C.blue,hi:C.blueHi,glass:false});window(x+252,y+127,29,23,{lit:false,shade:'slat'});
  plate(x+116,y+113,21,'B03',8);lamp(x+55,y+128);lamp(x+154,y+126);lamp(x+247,y+129);meter(x+272,y+H-17,11,14);
  cable([[x+6,y+105],[x+67,y+113],[x+109,y+105],[x+188,y+108],[x+206,y+118],[x+278,y+114]]);crate(x+67,y+H-12,15,12);bucket(x+176,y+H-14);rubble(x+2,y+H,8)
 }
 // Lona reutilizada: seams, patched fabric and tensioned folds. Open fabric
 // entrances retain their full nominal passage without artificial door panels.
 function fabricPatch(x,y,w,h,c,edge){poly([[x,y+2],[x+w-2,y],[x+w,y+h-2],[x+1,y+h]],C.o);poly([[x+1,y+3],[x+w-3,y+1],[x+w-1,y+h-3],[x+2,y+h-1]],c);for(let i=3;i<w-3;i+=4)rect(x+i,y+2,1,1,edge)}
 function passage(x,y,w,h){state.doorRects.push({id:'door_'+(state.doorRects.length+1),x,y,w,h,kind:'passage',clearW:w-6,clearH:h-5})}
 function tentUnit(x,y,w,h,{base=P.awning[3],hi=P.awning[2],shadow=P.wood[4],patchCol=P.bluePanel[0],slant=0}={}){
  const mid=Math.floor(w/2)+slant, entryX=Math.floor(w/2)-21,entryW=42,entryY=h-60,peak=7;
  // Cabin tent: gabled canopy over sloping fabric walls. The silhouette contains
  // the entire opening, including the folded upper flap.
  const eaveY=entryY-10, l=20, rr=w-19;
  at(x,y,[[2,h],[l-3,eaveY+3],[mid-9,peak+3],[mid,peak],[mid+9,peak+4],[rr+3,eaveY+4],[w-2,h]],C.o);
  at(x,y,[[5,h-2],[l,eaveY+4],[mid,peak+3],[rr,eaveY+5],[w-5,h-2]],base);
  // Roof and vertical seams, with cloth under tension between the supports.
  at(x,y,[[l,eaveY+4],[mid,peak+3],[mid+4,peak+6],[entryX+entryW+8,eaveY+4],[entryX-7,eaveY+3]],hi);
  at(x,y,[[mid+4,peak+6],[rr,eaveY+5],[entryX+entryW+8,eaveY+4]],shadow);
  at(x,y,[[l,eaveY+4],[entryX-7,eaveY+3],[entryX-11,h-2],[5,h-2]],shadow);
  at(x,y,[[entryX+entryW+7,eaveY+4],[rr,eaveY+5],[w-5,h-2],[entryX+entryW+11,h-2]],base);
  line(x+mid,y+peak+3,x+l,y+eaveY+4,hi,2);line(x+mid+3,y+peak+5,x+rr,y+eaveY+5,shadow,2);
  line(x+l,y+eaveY+5,x+7,y+h-3,hi);line(x+rr,y+eaveY+5,x+w-7,y+h-3,shadow,2);
  line(x+entryX-8,y+eaveY+6,x+entryX-10,y+h-4,hi);line(x+entryX+entryW+8,y+eaveY+6,x+entryX+entryW+9,y+h-4,shadow);
  for(let i=14;i<w-14;i+=9){if(i<entryX-8||i>entryX+entryW+5)rect(x+i,y+h-4,3,1,hi)}
  // The canopy is continuous above the opening. Tied flaps stay outside the
  // unobstructed 42x60 passage; threshold is a low fabric hem.
  at(x,y,[[entryX-3,h],[entryX-3,entryY-3],[entryX+4,entryY-8],[entryX+entryW-4,entryY-8],[entryX+entryW+3,entryY-3],[entryX+entryW+3,h]],C.o);
  at(x,y,[[entryX,h],[entryX,entryY-1],[entryX+5,entryY-5],[entryX+entryW-5,entryY-5],[entryX+entryW,entryY-1],[entryX+entryW,h]],C.deep);
  // Subtle rear lining inside, rather than a single flat black rectangle.
  at(x,y,[[entryX+3,h-6],[entryX+3,entryY+8],[entryX+8,entryY+3],[entryX+entryW-8,entryY+3],[entryX+entryW-3,entryY+9],[entryX+entryW-3,h-6]],P.cavern);
  rect(x+entryX+3,y+h-6,entryW-6,5,C.rockDark);
  line(x+entryX+4,y+entryY-5,x+entryX+entryW-4,y+entryY-5,shadow,2);
  at(x,y,[[entryX-8,entryY-2],[entryX-1,entryY-4],[entryX-1,h-2],[entryX-9,h-4]],hi);
  at(x,y,[[entryX+entryW+1,entryY-4],[entryX+entryW+8,entryY-2],[entryX+entryW+10,h-4],[entryX+entryW+1,h-2]],shadow);
  rect(x+entryX-8,y+entryY+15,7,2,C.woodD);rect(x+entryX+entryW+1,y+entryY+15,7,2,C.woodD);
  passage(x+entryX,y+entryY,entryW,60);
  // stakes and fabric repairs, rather than outdoor vegetation or sky.
  line(x+l,y+eaveY+4,x+3,y+h-4,C.d);line(x+rr,y+eaveY+5,x+w-2,y+h-2,C.d);rect(x+3,y+h-5,2,4,C.iron);rect(x+w-3,y+h-5,2,4,C.iron);
  if(entryX>24)fabricPatch(x+13,y+h-26,15,12,patchCol,hi);
  if(w-entryX-entryW>23)fabricPatch(x+w-27,y+h-30,15,12,patchCol,hi);
  lamp(x+entryX-12,y+entryY+15);
 }
 function tent(x,y){tentUnit(x,y,128,100,{base:P.awning[3],hi:P.awning[2],shadow:P.wood[4],patchCol:C.blue,slant:-4});bucket(x+6,y+86);crate(x+108,y+87,14,13)}
 function tarpShelter(x,y){const W=160,H=104;
  // ad-hoc lean-to tied to upright scrap timbers; one tall end, one very low edge
  at(x,y,[[1,H],[3,33],[11,23],[39,18],[66,10],[102,17],[150,32],[158,41],[158,H]],C.o);
  at(x,y,[[4,H-2],[5,35],[13,26],[40,21],[66,13],[101,20],[148,35],[155,42],[155,H-2]],P.awning[4]);
  at(x,y,[[9,31],[40,22],[66,13],[102,21],[149,35],[152,45],[65,28],[10,43]],C.greenHi);
  line(x+10,y+40,x+65,y+25,P.awning[3]);line(x+65,y+25,x+150,y+44,C.d,2);line(x+67,y+15,x+90,y+68,C.greenHi);line(x+122,y+30,x+137,y+H-5,C.d);
  // bottom wall in mismatched sheet metal; tarp tucked behind the structure
  corrugate(x+100,y+68,54,34,C.blue,C.blueHi,true);patch(x+133,y+73,16,20,C.rust,C.rustHi);
  post(x+5,y+33,H-33);post(x+92,y+31,H-31);post(x+151,y+40,H-40);
  at(x,y,[[15,H],[15,40],[26,32],[61,32],[78,45],[78,H]],C.o);
  at(x,y,[[19,H],[19,43],[29,36],[59,36],[74,47],[74,H]],C.deep);
  rect(x+23,y+H-7,46,5,C.rockDark);
  at(x,y,[[13,40],[22,34],[20,H-2],[9,H-5]],P.awning[3]);at(x,y,[[64,35],[79,42],[81,H-4],[74,H-1],[71,53]],C.greenHi);
  passage(x+24,y+H-60,42,60);
  fabricPatch(x+110,y+49,26,16,P.awning[3],P.awning[2]);rect(x+14,y+61,6,2,C.woodD);rect(x+75,y+65,5,2,C.woodD);
  lamp(x+86,y+55);meter(x+141,y+H-16,10,13);bucket(x+107,y+H-14);crate(x+84,y+H-13,15,13);
  cable([[x+8,y+31],[x+37,y+23],[x+68,y+18],[x+92,y+31],[x+86,y+55]])
 }
 function camp(x,y){const H=114;
  // two different tents, one taller; shared cords do not cover either access.
  tentUnit(x+2,y+12,119,102,{base:P.awning[4],hi:C.greenHi,shadow:P.awning[5],patchCol:P.awning[3],slant:1});
  tentUnit(x+125,y,124,H,{base:P.awning[3],hi:P.awning[2],shadow:C.wood,patchCol:C.blue,slant:-3});
  // a higher clothesline and shared utility post at the gap between tarps
  post(x+119,y+25,89);laundry(x+81,y+31,74);box(x+113,y+H-15,11,15,C.iron,C.hi);bucket(x+6,y+H-14);crate(x+231,y+H-13,17,13)
 }
 return {fenda,gruta,grutaAberta,container,woodShack,metalShack,brickShack,stack,alley,tent,tarpShelter,camp};
}
