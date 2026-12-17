// Cores oficiais do GUIA_VISUAL (grupos 3.1 a 3.4 + sinalização distrital).
export const PALETTE={
 outline:'#141013',characterOutline:'#141017',cavern:'#17131E',deep:'#10131a',
 rock:['#1a1d25','#21242c','#25262e','#2c2c34'],
 pavement:['#1c1a24','#221f2d','#15171f'],
 industrial:['#2b2833','#2e2938','#3e3a4a','#4b4859'], concrete:['#716b60','#a39a84','#565048','#343038'],
 brick:['#79463a','#9d5743','#a85e47','#874737','#c37c59','#483934'],
 plaster:['#b3a084','#a59077','#c3af8e','#9f8971','#8b5a49'],
 tile:['#c0b9a0','#a9ac99','#455978','#687a94'],
 greenPanel:['#445346','#69735d'],bluePanel:['#465663','#687783'],
 wood:['#4a2e1f','#63402c','#704025','#38292b','#886448','#8c5a38','#a77b4e','#aa8157'],
 bronze:['#a37b36','#b5934e','#d3ac60'],copper:['#5c361c','#78350f','#805637'],
 tank:['#294e78','#2f536d','#6786a0','#426d97'],steel:['#4b5158','#80838a','#31333d','#26252b'],
 amber:['#E29A3C','#f5b041','#FEF3C7','#ffd47f','#d9933d','#b8762e'],
 cyan:['#50C8C2','#3c848e','#67c4cb','#99d7c8'],
 hydro:['#7cc447','#587236','#78924a','#374b28'],
 coral:['#f05d4e','#bd6757','#dc8473'],
 awning:['#8f2d28','#661c18','#d5b899','#a58c74','#245257','#17363a'],
 alarm:'#DC2626'
};
const colors=[...new Set(Object.values(PALETTE).flat().map(c=>c.toLowerCase()))];
const rgb=c=>[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)];
const table=colors.map(c=>({c,rgb:rgb(c)}));const memo=new Map();
export function officialColor(value){
 if(typeof value!=='string'||!/^#[0-9a-f]{6}$/i.test(value))return value;
 const c=value.toLowerCase();if(colors.includes(c))return c;if(memo.has(c))return memo.get(c);
 const [r,g,b]=rgb(c);let best=table[0].c,dist=Infinity;
 for(const row of table){const [rr,gg,bb]=row.rgb;const d=2*(r-rr)**2+4*(g-gg)**2+3*(b-bb)**2;if(d<dist){best=row.c;dist=d}}
 memo.set(c,best);return best;
}
