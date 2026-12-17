import {PALETTE as P} from './palette.js';
// UNDERMARKET: números exclusivos para balanceamento de RPG. Não são medidas físicas.
// id : [ HP ao acertar, intervalo em ms do jogo, alcance em células, efeito, duração visual, impacto visual, ponto de emissão X/Y, status ]
const tuning={
 arma_curta_ficticia:       [17,470,5,'flash',420,210,31,7],
 pistola_ferrugem:          [21,630,5,'flash',520,240,34,7],
 pistola_vigia:             [14,380,4,'flash',350,175,29,7],
 revolver_carvoeiro:        [26,780,6,'flash',610,265,38,8],
 arma_longa_ficticia:       [22,490,8,'flash',420,200,59,10],
 rifle_carvalho:            [31,850,8,'flash',650,290,68,7],
 carabina_galeria:          [18,400,6,'flash',360,180,51,11],
 rifle_cinza:               [35,1050,10,'flash',720,350,69,12],
 escopeta_oficina:          [29,900,3,'scatter',650,265,54,8],
 metralhadora_titan:        [28,700,7,'heavy',610,300,74,12],
 canhao_arco:               [34,1000,6,'arc',760,390,79,15,{kind:'stun',ms:500}],
 lancador_bastiao:          [42,1350,6,'burst',850,430,77,11],
 arma_rotativa_orbita:      [32,1050,6,'heavy',790,390,82,15],
 faca_utilitaria:           [13,370,1,'slash',340,160,34,6],
 faca_explorador:           [18,510,1,'slash',460,215,40,6],
 canivete_tunel:            [10,300,1,'slash',280,130,29,6],
 facao_dos_dutos:           [23,620,1,'slash',550,260,49,7],
 taser_vigia:               [8,750,2,'electric',650,270,29,7,{kind:'stun',ms:900}],
 taser_guarda:              [11,850,3,'electric',700,300,34,9,{kind:'stun',ms:1100}],
 bastao_industrial:         [12,510,1,'shockSlash',450,215,38,6,{kind:'stun',ms:600}],
 bastao_arco_duplo:         [17,680,1,'shockSlash',600,280,48,8,{kind:'stun',ms:850}],
 lanca_chamas_brasa:        [12,950,3,'flame',760,320,53,11,{kind:'burn',ticks:2,hp:4,intervalMs:350}],
 lanca_chamas_fornalha:     [16,1150,3,'flame',900,400,69,13,{kind:'burn',ticks:2,hp:5,intervalMs:400}],
 lanca_chamas_caldeira:     [20,1350,4,'flame',1000,480,78,16,{kind:'burn',ticks:2,hp:6,intervalMs:450}]
};
export const EFFECT_LABELS=Object.freeze({flash:'Clarão e rastro',scatter:'Rajada estilizada',heavy:'Pulso pesado',arc:'Pulso de energia',burst:'Explosão em pixels',slash:'Corte em arco',electric:'Arco elétrico',shockSlash:'Golpe eletrificado',flame:'Chamas e brasas'});
export const COMBAT_STATS=Object.freeze(Object.fromEntries(Object.entries(tuning).map(([id,[damage,cooldownMs,reachCells,effect,durationMs,impactMs,x,y,status]])=>[id,Object.freeze({
 id,damage,cooldownMs,reachCells,effect,durationMs,impactMs,emit:Object.freeze({x,y}),damageType:effect==='flame'?'térmico':['arc','electric','shockSlash'].includes(effect)?'elétrico':effect==='slash'?'corte':effect==='burst'?'explosivo':'impacto',status:status?Object.freeze({...status}):null
})])));
export function getCombatStats(id){const stat=COMBAT_STATS[id];if(!stat)throw Error('Item desconhecido: '+id);return stat}
export function damageEvents(id){
 const s=getCombatStats(id),events=[{atMs:s.impactMs,hp:s.damage,type:s.damageType}];
 if(s.status?.kind==='burn')for(let i=1;i<=s.status.ticks;i++)events.push({atMs:s.impactMs+i*s.status.intervalMs,hp:s.status.hp,type:'térmico'});
 return events;
}
export function totalDamage(id){return damageEvents(id).reduce((n,e)=>n+e.hp,0)}
export function attackEndMs(id){const s=getCombatStats(id),events=damageEvents(id);return Math.max(s.durationMs,events.at(-1).atMs+(s.status?.kind==='burn'?180:0),s.impactMs+(s.status?.kind==='stun'?s.status.ms:0))}
export function attackFrame(id,elapsedMs){
 const s=getCombatStats(id),t=Math.max(0,elapsedMs),u=Math.min(1,t/s.durationMs),active=t<s.durationMs;
 // These are cosmetic screen-space offsets only, no physics or weapon simulation.
 let shift=0,dy=0;
 if(active){if(s.effect==='slash'||s.effect==='shockSlash'){shift=Math.round(Math.sin(u*Math.PI)*9);dy=Math.round(-Math.sin(u*Math.PI)*3)}
 else {const strength=['heavy','burst'].includes(s.effect)?4:s.effect==='flame'?1:2;shift=-Math.round(Math.max(0,1-t/Math.min(180,s.durationMs*.45))*strength);dy=shift<0?-1:0;}}
 return {active,t,u,shift,dy,impact:t>=s.impactMs&&t<s.impactMs+180,stunned:s.status?.kind==='stun'&&t>=s.impactMs&&t<s.impactMs+s.status.ms,burning:s.status?.kind==='burn'&&t>=s.impactMs&&t<=attackEndMs(id)};
}
function pixelPainter(g,s){
 const r=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x)*s,Math.round(y)*s,Math.max(0,Math.round(w))*s,Math.max(0,Math.round(h))*s)};
 const line=(x,y,x1,y1,c,w=1)=>{x=Math.round(x);y=Math.round(y);x1=Math.round(x1);y1=Math.round(y1);let dx=Math.abs(x1-x),sx=x<x1?1:-1,dy=-Math.abs(y1-y),sy=y<y1?1:-1,err=dx+dy;for(;;){r(x-Math.floor(w/2),y-Math.floor(w/2),w,w,c);if(x===x1&&y===y1)break;let e=err*2;if(e>=dy){err+=dy;x+=sx}if(e<=dx){err+=dx;y+=sy}}};
 const disk=(cx,cy,rad,c)=>{for(let j=-rad;j<=rad;j++){const k=Math.floor(Math.sqrt(rad*rad-j*j));r(cx-k,cy+j,2*k+1,1,c)}};
 const burst=(x,y,rad,c,core)=>{disk(x,y,rad,c);r(x-rad-2,y-1,rad*2+5,3,c);r(x-1,y-rad-2,3,rad*2+5,c);disk(x,y,Math.max(1,rad-2),core)};
 return {r,line,disk,burst};
}
export function drawAttackFrame(g,art,id,x,groundY,{elapsedMs=0,view='side-right',scale=2,lights=true,targetX,targetY,hit=true,drawWeapon=true}={}){
 if(!Number.isInteger(scale)||scale<1)throw Error('Use escala inteira');
 const a=getCombatStats(id),e=art.prepareAsset(id,{view,lights}),f=attackFrame(id,elapsedMs),dir=view==='side-left'?-1:1;
 const mx=x+(dir===1?a.emit.x:e.w-a.emit.x)+f.shift*dir,my=groundY-e.h+a.emit.y+f.dy;
 const tx=targetX??mx+dir*(a.effect==='slash'||a.effect==='shockSlash'?12:48),ty=targetY??my;
 const {r,line,disk,burst}=pixelPainter(g,scale);
 g.save();g.imageSmoothingEnabled=false;
 if(drawWeapon)art.drawAsset(g,id,x+f.shift*dir,groundY+f.dy,{view,scale,lights,time:elapsedMs/1000,animate:f.active});
 if(f.active){
  const t=f.t,u=f.u,travel=Math.min(1,t/a.impactMs),lerp=(p,q,k)=>p+(q-p)*k;
  const warm=P.amber[1],white=P.amber[2],orange=P.coral[0],dark=P.bronze[0],blue=P.cyan[0],ice=P.cyan[3];
  if(['flash','heavy','scatter','burst'].includes(a.effect)){
   if(t<150){const radius=Math.max(1,Math.round((1-t/150)*(a.effect==='heavy'||a.effect==='burst'?6:4)));burst(mx+dir*3,my,radius,warm,white);r(mx+dir*8-1,my-1,3,2,white)}
   if(travel<1){const px=lerp(mx,tx,travel),py=lerp(my,ty,travel);const offsets=a.effect==='scatter'?[-5,0,5]:a.effect==='heavy'?[-2,2]:[0];
    for(const off of offsets){line(px-dir*7,py+off*travel,px,py+off*travel,warm,a.effect==='burst'?3:1);r(px,py+off*travel,2,2,white)}
   }
   if(t>100&&t<340){for(let i=0;i<3;i++){const k=(t-100)/240;disk(mx+dir*(5+i*3+k*7),my-3-i*2-k*4,Math.max(1,Math.round(2-k)),P.steel[0])}}
  }else if(a.effect==='electric'||a.effect==='arc'){
   const p=Math.min(1,t/a.impactMs),end=lerp(mx,tx,p),ey=lerp(my,ty,p),steps=8;
   if(t<a.impactMs+180){let xx=mx,yy=my;for(let i=1;i<=steps;i++){const k=i/steps,nx=lerp(mx,end,k),ny=lerp(my,ey,k)+(i===steps?0:Math.sin(i*2.2+t/35)*5);line(xx,yy,nx,ny,P.tank[3],3);line(xx,yy,nx,ny,blue,1);if(i%2===0)r(nx,ny,2,1,ice);xx=nx;yy=ny}burst(mx,my,3,blue,ice)}
  }else if(a.effect==='slash'||a.effect==='shockSlash'){
   const shock=a.effect==='shockSlash',col=shock?blue:P.steel[1],edge=shock?ice:white;const angle=(u*2.3-1.2);const rad=11+Math.round(Math.sin(u*Math.PI)*5);
   let px=mx+dir*Math.cos(angle-0.7)*rad,py=my+Math.sin(angle-0.7)*rad;
   for(let i=1;i<=9;i++){const q=angle-0.7+i*.14,nx=mx+dir*Math.cos(q)*rad,ny=my+Math.sin(q)*rad;line(px,py,nx,ny,col,3);line(px,py-1,nx,ny-1,edge,1);px=nx;py=ny}
  }else if(a.effect==='flame'){
   const grow=Math.min(1,t/(a.impactMs*.8)),shrink=Math.max(0,Math.min(1,(1-u)*3));const length=(tx-mx)*grow;
   for(let i=0;i<12;i++){let k=i/11;const cx=mx+length*k,cy=my+(ty-my)*k+Math.sin(k*15+t/45)*3*k;const rad=Math.max(1,Math.round((2+k*6)*shrink));disk(cx,cy,rad+1,P.copper[1]);disk(cx,cy,rad,orange);disk(cx-dir,cy,Math.max(1,rad-2),warm);if(i<8)r(cx,cy,2,2,white)}
   for(let i=0;i<5;i++){const k=((t/700+i*.21)%1);r(mx+length*k,my-3-k*10+Math.sin(i*3)*4,2,1,warm)}
  }
 }
 // Impact decorations are only drawn for confirmed hits supplied by the game.
 if(hit&&f.impact){const p=(f.t-a.impactMs)/180;const electric=a.damageType==='elétrico',color=electric?P.cyan[0]:a.damageType==='térmico'?P.coral[0]:P.amber[1];const core=electric?P.cyan[3]:P.amber[2];let radius=Math.max(1,Math.round((1-p)*(a.effect==='burst'?11:5)));burst(tx,ty,radius,color,core);for(let i=0;i<8;i++){const angle=i*Math.PI/4;const rr=2+p*(a.effect==='burst'?19:10);r(tx+Math.cos(angle)*rr,ty+Math.sin(angle)*rr,2,2,color)}}
 if(hit&&f.stunned){for(let i=0;i<3;i++){const yy=ty-13-i*4,xx=tx+Math.round(Math.sin(f.t/35+i*2)*9);line(xx,yy,xx+3,yy+2,P.cyan[0]);line(xx+3,yy+2,xx+1,yy+5,P.cyan[3])}}
 if(hit&&f.burning){for(let i=0;i<4;i++){const k=(f.t/250+i*.23)%1;disk(tx-5+i*3,ty-5-k*12,Math.max(1,Math.round((1-k)*3)),i%2?P.amber[1]:P.coral[0])}}
 g.restore();return {...f,emit:{x:mx,y:my},target:{x:tx,y:ty}};
}
