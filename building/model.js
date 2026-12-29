import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {units,walls,outline} from './plan.js';
export {units};
// furniture is placed in plan-drawing units (px), converted here to metres
const K=.51873,S=.034549,X=y=>(y*K-132)*S,Z=x=>(1085.03-x*K)*S,U=1/(K*S);
const CUT=1.5;
let sd=3;const rn=()=>(sd=sd*16807%2147483647)/2147483647;
function tx(w,h,f,mx,my){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(1/mx,1/my);t.colorSpace=T.SRGBColorSpace;return t}
const wood=()=>tx(512,512,(g,w,h)=>{for(let i=0;i<8;i++)for(let j=0;j<3;j++){const v=rn();g.fillStyle=`hsl(${30+v*4},${34+v*8}%,${56+v*10}%)`;g.fillRect(i*64,((j+(i%2)*.5)*h/2)%(h*1.5)-h/4,63,h/2-1);}g.fillStyle='rgba(70,45,25,.35)';for(let i=0;i<8;i++)g.fillRect(i*64,0,1.5,h);for(let i=0;i<900;i++){g.fillStyle='rgba(80,50,25,.06)';g.fillRect(rn()*w,rn()*h,1.5,20+rn()*80)}},1.6,1.6);
const marble=()=>tx(512,512,(g,w,h)=>{g.fillStyle='#ece5d8';g.fillRect(0,0,w,h);for(let i=0;i<26;i++){g.strokeStyle=`rgba(165,145,115,${.05+rn()*.12})`;g.lineWidth=1+rn()*3;g.beginPath();let x=rn()*w,y=rn()*h;g.moveTo(x,y);for(let k=0;k<6;k++)g.lineTo(x+=rn()*90-30,y+=rn()*90-30);g.stroke()}g.strokeStyle='rgba(150,132,105,.5)';g.lineWidth=2;g.strokeRect(0,0,w/2,h/2);g.strokeRect(w/2,h/2,w/2,h/2);g.strokeRect(0,0,w,h)},2,2);
const tile=()=>tx(256,256,(g,w)=>{g.fillStyle='#c9c5bb';g.fillRect(0,0,w,w);g.strokeStyle='#a9a498';g.lineWidth=5;g.strokeRect(0,0,w,w)},.45,.45);
const rug=()=>tx(256,256,(g,w)=>{g.fillStyle='#b7a27c';g.fillRect(0,0,w,w);g.strokeStyle='#9a845d';g.lineWidth=4;for(let i=-w;i<w*2;i+=32){g.beginPath();g.moveTo(i,0);g.lineTo(i+w,w);g.moveTo(i+w,0);g.lineTo(i,w);g.stroke()}},.9,.9);
const m=(color,roughness=.85,o={})=>new T.MeshStandardMaterial({color,roughness,...o});
const MT={};
function mats(){Object.assign(MT,{wall:m('#f3eee4'),cap:m('#8b7f6a'),marble:m('#fff',.45,{map:marble()}),wood:m('#fff',.6,{map:wood()}),tile:m('#fff',.4,{map:tile()}),rug:m('#fff',1,{map:rug()}),
 sofa:m('#cdbfa6',1),cush:m('#8f7a3c',1),linen:m('#f7f3ea',1),throw:m('#8d8a78',1),oak:m('#8a6444',.6),dark:m('#3a2f27',.6),stone:m('#ddd6ca',.3),white:m('#ffffff',.3),glass:m('#9fc0cc',.1,{transparent:true,opacity:.35,depthWrite:false}),gold:m('#a29337',.35,{metalness:.7}),slab:m('#cfc7b8'),conc:m('#c9c1b3'),
 asphalt:m('#8d8b8c',.95),line:m('#f3eee4'),tyre:m('#1f1e1e'),...Object.fromEntries(Object.entries({carA:'#f1efe9',carB:'#0d0e11',carC:'#5d6168',carD:'#1a2740',carE:'#8d7a5c'}).map(([k,c])=>[k,new T.MeshPhysicalMaterial({color:c,metalness:k==='carA'?.1:.45,roughness:.28,clearcoat:1,clearcoatRoughness:.04,side:T.DoubleSide,envMapIntensity:1.3})])),
 cglass:m('#11161c',.05,{metalness:.7,side:T.DoubleSide,envMapIntensity:1.3}),chrome:m('#dfe1e4',.16,{metalness:.95}),lamp:m('#ffffff',.2,{emissive:'#f4f7ff',emissiveIntensity:.9}),tail:m('#a01218',.25,{emissive:'#d0141c',emissiveIntensity:.6}),
 leaf:m('#7d8445',.9,{side:T.DoubleSide}),leafd:m('#5b6636',.9,{side:T.DoubleSide}),bark:m('#6b5038')})}
class Kit{constructor(){this.l={}}
 put(k,g){g=g.index?g.toNonIndexed():g;(this.l[k]??=[]).push(g);return g}
 b(k,x0,x1,z0,z1,y0,y1){if(x0>x1)[x0,x1]=[x1,x0];if(z0>z1)[z0,z1]=[z1,z0];const g=new T.BoxGeometry(x1-x0,y1-y0,z1-z0);this.put(k,g.translate((x0+x1)/2,(y0+y1)/2,(z0+z1)/2))}
 poly(k,P,y0,y1,holes=[],kc){const f=a=>a.map(([x,z])=>new T.Vector2(x,-z)),s=new T.Shape(f(P));for(const h of holes)s.holes.push(new T.Path(f(h)));
  const up=g=>g.rotateX(-Math.PI/2);if(kc){const c=new T.ShapeGeometry(s);c.translate(0,0,y1+.002);this.put(kc,up(c))}this.put(k,up(new T.ExtrudeGeometry(s,{depth:y1-y0,bevelEnabled:false}).translate(0,0,y0)))}
 cyl(k,x,z,r,y0,y1,n=14){this.put(k,new T.CylinderGeometry(r,r,y1-y0,n).translate(x,(y0+y1)/2,z))}
 done(name){const G=new T.Group;G.name=name;for(const k in this.l){const M=new T.Mesh(mergeGeometries(this.l[k]),MT[k]);M.name=k;if(k==='glass')M.userData.nosh=1;G.add(M)}return G}}
// one apartment's furniture; f mirrors the drawing for the twin apartment
function plan(kit,f){const q=(k,a,b,c,d,y0,y1)=>kit.b(k,X(f(b)),X(f(d)),Z(a),Z(c),y0,y1),P=(k,L,y0,y1)=>kit.poly(k,(f(0)?[...L].reverse():L).map(([a,b])=>[X(f(b)),Z(a)]),y0,y1);
 const floor=(k,a,b,c,d)=>q(k,a,b,c,d,.012,.02),rugs=(a,b,c,d)=>q('rug',a,b,c,d,.02,.04);
 // side = where the back / headboard sits, in drawing directions
 const sofa=(a,b,c,d,s)=>{q('sofa',a,b,c,d,.08,.42);const t=11;if(s==='t')q('sofa',a,b,c,b+t,.42,.78);if(s==='b')q('sofa',a,d-t,c,d,.42,.78);if(s==='l')q('sofa',a,b,a+t,d,.42,.78);if(s==='r')q('sofa',c-t,b,c,d,.42,.78);
  const long=c-a>d-b,L=long?c-a:d-b,n=Math.max(2,Math.round(L/45));for(let i=0;i<n;i++){const p=(i+.5)*L/n;if(long){const y=s==='t'?b+t:d-t-7;q(i%2?'cush':'linen',a+p-10,y,a+p+10,y+7,.44,.72)}else{const x=s==='l'?a+t:c-t-7;q(i%2?'cush':'linen',x,b+p-10,x+7,b+p+10,.44,.72)}}};
 const bed=(a,b,c,d,s)=>{const h=s==='r'||s==='l';q('oak',a,b,c,d,.05,.28);q('linen',a+2,b+2,c-2,d-2,.28,.52);
  if(s==='r'){q('oak',c-4,b-4,c+1,d+4,.05,1.05);q('throw',a+1,b+1,a+42,d-1,.3,.555);for(const y of[b+(d-b)*.27,b+(d-b)*.73])q('white',c-30,y-18,c-8,y+18,.52,.64)}
  if(s==='t'){q('oak',a-4,b-1,c+4,b+4,.05,1.05);q('throw',a+1,d-42,c-1,d-1,.3,.555);for(const x of[a+(c-a)*.27,a+(c-a)*.73])q('white',x-18,b+8,x+18,b+30,.52,.64)}
  const n=h?[[c-24,b-27,c-1,b-7],[c-24,d+7,c-1,d+27]]:[[a-27,b+1,a-7,b+24],[c+7,b+1,c+27,b+24]];for(const r of n){q('oak',...r,.05,.48);const x=(r[0]+r[2])/2,y=(r[1]+r[3])/2;kit.cyl('linen',X(f(y)),Z(x),.12,.55,.8)}};
 const wc=(x,y,s)=>{const v=s==='t'||s==='b',g=s==='t'||s==='l'?1:-1;if(v){q('white',x-10,y,x+10,y+g*10,0,.8);q('white',x-9,y+g*10,x+9,y+g*34,0,.42)}else{q('white',x,y-10,x+g*10,y+10,0,.8);q('white',x+g*10,y-9,x+g*34,y+9,0,.42)}};
 const basin=(a,b,c,d)=>{q('oak',a,b,c,d,.25,.8);q('stone',a,b,c,d,.8,.86);q('white',a+4,b+4,c-4,d-4,.86,.95)};
 const shower=(a,b,c,d,s)=>{q('stone',a,b,c,d,.02,.07);if(s==='r')q('glass',c,b,c+1.5,d,.07,1.45);else if(s==='l')q('glass',a-1.5,b,a,d,.07,1.45);else q('glass',a,b-1.5,c,b,.07,1.45)};
 const ward=(a,b,c,d)=>{q('oak',a,b,c,d,0,1.46);const L=c-a>d-b;const n=Math.max(2,Math.round(Math.max(c-a,d-b)/35));for(let i=1;i<n;i++)L?q('dark',a+(c-a)*i/n-.4,b-.4,a+(c-a)*i/n+.4,d+.4,.05,1.461):q('dark',a-.4,b+(d-b)*i/n-.4,c+.4,b+(d-b)*i/n+.4,.05,1.461)};
 const table=(a,b,c,d)=>{q('oak',a,b,c,d,.34,.4);q('dark',a+5,b+5,c-5,d-5,.02,.34);q('gold',(a+c)/2-5,(b+d)/2-5,(a+c)/2+5,(b+d)/2+5,.4,.48)};
 const counter=L=>{P('oak',L,.05,.86);P('stone',L,.86,.92)},hob=(a,b,c,d)=>q('dark',a,b,c,d,.92,.935),sink=(a,b,c,d)=>q('tyre',a,b,c,d,.92,.93);
 return{q,floor,rugs,sofa,bed,wc,basin,shower,ward,table,counter,hob,sink,cyl:(k,x,y,r,a,b)=>kit.cyl(k,X(f(y)),Z(x),r,a,b)}}
function front(kit,f){const o=plan(kit,f);
 o.floor('wood',885,263,1089,510);o.floor('wood',1091,263,1298,510);o.floor('tile',855,511,998,601);o.floor('tile',1155,511,1298,601);o.floor('tile',1305,586,1387,748);o.floor('wood',1305,380,1543,579);o.floor('tile',1461,581,1543,720);
 o.bed(975,335,1086,437,'r');o.ward(895,267,1080,299);o.bed(1184,335,1295,437,'r');o.ward(1100,267,1290,299);o.q('oak',1096,360,1122,440,.68,.74);o.cyl('sofa',1138,400,.24,.0,.5);
 o.shower(858,514,903,598,'r');o.wc(938,515,'t');o.basin(918,574,968,598);o.shower(1250,514,1295,598,'l');o.wc(1222,515,'t');o.basin(1190,574,1238,598);
 o.rugs(912,652,1050,805);o.sofa(862,607,1052,645,'t');o.sofa(862,645,900,775,'l');o.table(945,692,1012,742);o.q('dark',915,832,1065,845,.2,.5);o.q('tyre',945,842,1035,845.5,.6,1.35);
 for(const y of[640,672,704]){o.cyl('dark',1117,y,.03,0,.62);o.cyl('sofa',1117,y,.17,.62,.7)}
 o.counter([[1133,606],[1133,722],[1187,777],[1229,777],[1229,743],[1200,743],[1165,708],[1165,638],[1301,638],[1301,606]]);o.hob(1215,612,1255,634);o.sink(1138,650,1160,695);
 o.counter([[1268,688],[1301,688],[1301,740],[1268,740]]);o.q('stone',1268,741,1301,776,0,1.45);
 o.q('white',1311,706,1344,744,0,.86);o.ward(1364,592,1384,742);
 o.rugs(1355,430,1493,560);o.sofa(1309,384,1539,421,'t');o.sofa(1309,421,1346,560,'l');o.sofa(1502,421,1539,560,'r');o.table(1390,460,1458,505);
 o.wc(1500,585,'t');o.basin(1516,676,1540,706)}
function back(kit){const o=plan(kit,y=>y);
 o.floor('wood',1700,380,1890,606);o.floor('wood',1892,380,2082,606);o.floor('tile',1700,608,1818,709);o.floor('tile',1953,608,2082,709);o.floor('tile',1628,811,1725,915);o.floor('wood',1800,923,2082,1127);o.floor('wood',1800,1129,2082,1329);o.floor('tile',1700,1192,1798,1329);
 o.bed(1760,384,1858,496,'t');o.ward(1704,400,1734,590);o.bed(1966,440,2077,540,'r');o.ward(1900,384,2070,414);
 o.shower(1703,611,1745,706,'r');o.wc(1772,612,'t');o.basin(1755,682,1800,706);o.shower(2036,611,2079,706,'l');o.wc(2005,612,'t');o.basin(1980,682,2025,706);
 o.rugs(1775,760,1905,875);o.sofa(1732,716,1770,880,'l');o.sofa(1770,716,1885,753,'t');o.table(1808,790,1862,840);o.q('dark',1810,898,1940,911,.2,.5);o.q('tyre',1835,908,1915,911.5,.6,1.35);
 o.counter([[1963,714],[1963,863],[1996,863],[1996,746],[2046,746],[2046,883],[2079,883],[2079,714]]);o.hob(2050,790,2076,830);o.sink(1968,770,1991,815);o.q('stone',2044,884,2079,912,0,1.45);for(const y of[745,785,825]){o.cyl('dark',1948,y,.03,0,.62);o.cyl('sofa',1948,y,.16,.62,.7)}
 o.wc(1702,815,'t');o.basin(1632,862,1654,898);o.q('white',1634,816,1666,850,0,.86);
 o.rugs(1855,975,2020,1075);o.sofa(1860,927,2078,964,'t');o.sofa(2041,964,2078,1086,'r');o.sofa(1860,1086,2078,1123,'b');o.table(1910,1000,1980,1048);
 o.ward(1703,1010,1729,1187);o.shower(1703,1282,1795,1325,'t');o.wc(1704,1222,'l');o.basin(1772,1225,1794,1270);
 o.bed(1966,1172,2077,1272,'r');o.ward(1812,1296,1960,1325)}
const M=y=>1705-y;
function core(kit){for(const f of[y=>y,M]){const o=plan(kit,f);o.floor('slab',1552,446,1691,707);
  for(let i=0;i<9;i++){const y=640-i*14.8,h=.09*(i+1);o.q('stone',1553,y-14.8,1613,y,.02,h)}o.q('stone',1553,447,1690,507,.6,.84);for(let i=0;i<9;i++){const y=507+i*14.8;o.q('stone',1630,y,1690,y+14.8,.7,.84+.08*(i+1))}o.q('gold',1613,507,1616,640,.8,1.5)}
 const o=plan(kit,y=>y);o.q('dark',1634,722,1715,798,.02,.06);o.q('glass',1634,722,1715,798,.06,1.4);o.q('gold',1626,732,1629,784,.02,1.42)}
function wallset(kit,W){for(const w of W)kit.poly('wall',w.o,0,CUT,w.h,'cap')}
const COL=[[.35,20.2],[4.5,20.2],[10.72,20.7],[16.95,20.2],[21.1,20.2],[.35,14.4],[4.5,14.2],[10.72,14.2],[16.95,14.2],[21.1,14.4],[2.4,10.2],[19.1,10.2],[2.4,5.6],[7.4,5.2],[14,5.2],[19.1,5.6],[2.4,.4],[7.4,.4],[14,.4],[19.1,.4]];
const coreWalls=[[1541,435,1702,446],[1541,446,1552,707],[1691,446,1702,707],[1619,707,1730,718],[1719,718,1730,813],[1619,803,1719,813],[1619,718,1630,730],[1619,785,1630,803]];
function lower(kit,cap){for(const[a,b,c,d]of coreWalls)for(const f of a===1541||a===1691?[y=>y,M]:[y=>y]){kit.b('wall',X(f(b)),X(f(d)),Z(a),Z(c),0,CUT);kit.b('cap',X(f(b)),X(f(d)),Z(a),Z(c),CUT,CUT+.01)}
 for(const[x,z]of COL){kit.b('wall',x-.25,x+.25,z-.25,z+.25,0,CUT);kit.b('cap',x-.25,x+.25,z-.25,z+.25,CUT,CUT+.01)}}
export const setback=outline.map(([x,z])=>[x,z>21.9?21.11:z>20?20.55:z]);
// unbranded luxury sedan or SUV, lofted from cross sections. +x is the nose
const lerp=(P,x)=>{let i=1;while(i<P.length-1&&x<P[i][0])i++;const[a,p]=P[i-1],[b,q]=P[i],t=Math.min(1,Math.max(0,(a-x)/(a-b))),e=t*t*(3-2*t)*.5+t*.5;return p+(q-p)*e};
function loft(rings,caps){const n=rings[0].length,p=[],ix=[];for(const r of rings)for(const v of r)p.push(...v);for(let i=0;i<rings.length-1;i++)for(let k=0;k<n-1;k++){const a=i*n+k;ix.push(a,a+1,a+n,a+1,a+n+1,a+n)}
 if(caps)for(const i of[0,rings.length-1]){const r=rings[i],c=p.length/3;for(const v of r)p.push(...v);p.push(r[0][0]+(i?-.03:.03),(r[0][1]+r[n>>1][1])/2,0);for(let k=0;k<n;k++){const e=(k+1)%n;i?ix.push(c+k,c+e,c+n):ix.push(c+e,c+k,c+n)}}
 const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(p.length/3*2),2));g.setIndex(ix);g.computeVertexNormals();return g}
function car(kit,x0,z0,c,s=1,suv=false){const put=(k,g)=>{g.rotateY(Math.PI/2*s);g.translate(x0,0,z0);kit.put(k,g)},bx=(k,a,b,y0,y1,z1,z2)=>put(k,new T.BoxGeometry(b-a,y1-y0,z2-z1).translate((a+b)/2,(y0+y1)/2,(z1+z2)/2)),two=f=>{f(1);f(-1)};
 const L=2.56,R=suv?.4:.365,A=R+.055,WX=[1.56,-1.5],lo=suv?.34:.21;
 const top=suv?[[2.56,.98],[2.4,1.1],[1.2,1.19],[.95,1.2],[-2.3,1.22],[-2.56,1.12]]:[[2.56,.7],[2.4,.8],[1.3,.955],[1,.98],[-1.6,1.03],[-2.35,1.02],[-2.56,.92]];
 const hw=x=>{const t=Math.abs(x)/L;return(suv?.98:.955)*(1-.17*t**7)};
 const bot=x=>{let y=lo+(Math.abs(x)>2.2?.06*(Math.abs(x)-2.2)/.36:0);for(const w of WX){const d=Math.abs(x-w);if(d<A)y=Math.max(y,R+Math.sqrt(A*A-d*d))}return y};
 const sideZ=(x,y)=>hw(x)*(.95+.05*Math.sin(Math.PI*Math.min(1,Math.max(0,(y-lo)/(lerp(top,x)-.12-lo))*.95+.02))),line=(k,P,rad,q)=>put(k,new T.TubeGeometry(new T.CatmullRomCurve3(P.map(([x,y])=>new T.Vector3(x,y,q*sideZ(x,y)))),24,rad,5));
 const X=[];for(let i=0;i<=110;i++)X.push(L*(1-2*i/110));
 put(c,loft(X.map(x=>{const w=hw(x),yt=lerp(top,x),yb=bot(x),ys=yt-.12,h=[];for(let k=0;k<=8;k++){const t=k/8,y=yb+(ys-yb)*t,u=(y-lo)/(ys-lo);h.push([x,y,sideZ(x,y)])}for(let k=1;k<=6;k++){const a=k/6*Math.PI/2;h.push([x,ys+.12*Math.sin(a),w*.95-.2*(1-Math.cos(a))])}for(const f of[.6,.3])h.push([x,yt+.025*(1-f),w*.8*f]);return[...h,[x,yt+.028,0],...h.slice().reverse().map(([a,b,d])=>[a,b,-d])]}),true));
 bx('tyre',-2.35,2.35,lo+.02,R*2-.02,-.7,.7);
 // greenhouse, roof skin and pillars
 const F=suv?[[.98,1.18],[.3,1.66],[-.4,1.74],[-1.7,1.71],[-2.02,1.6],[-2.42,1.2]]:[[1.05,.96],[.25,1.36],[-.35,1.43],[-.95,1.4],[-1.75,1.12],[-2.05,1.01]],x1=F[0][0],x2=F.at(-1)[0],G=[];for(let i=0;i<=36;i++)G.push(x1+(x2-x1)*i/36);
 const wb=.86,wt=.64,yb=suv?1.15:.93,ring=(x,o=0)=>{const y=lerp(F,x)+o,f=(y-yb)/((suv?1.74:1.43)-yb),w=wb-(wb-wt)*f,h=[[x,yb,wb+o],[x,yb+(y-yb)*.5,(wb+w)/2+.012+o],[x,y-.05*f,w+o],[x,y-.015*f,w-.04],[x,y,w-.12],[x,y+.012,w*.4]];return[...h,[x,y+.016,0],...h.slice().reverse().map(([a,b,d])=>[a,b,-d])]};
 put('cglass',loft(G.map(x=>ring(x)),false));
 const r0=suv?.3:.18,r1=suv?-2:-.98,Q=[];for(let i=0;i<=18;i++)Q.push(r0+(r1-r0)*i/18);put(c,loft(Q.map(x=>ring(x,.012).slice(2,-2)),false));
 two(q=>{const e=G.map(x=>{const r=ring(x,.006)[2];return new T.Vector3(r[0],r[1],r[2]*q)});put(c,new T.TubeGeometry(new T.CatmullRomCurve3(e),40,.034,7));
  put('chrome',new T.TubeGeometry(new T.CatmullRomCurve3([x1-.12,.3,-.6,x2+.25].map(x=>new T.Vector3(x,yb+.075,(wb+.015)*q))),20,.014,6));
  const pb=suv?-.42:-.38,yt=lerp(F,pb);put('tyre',new T.CylinderGeometry(.034,.034,yt-yb-.04,6).rotateX(-q*Math.atan((wb-wt)/(yt-yb))).translate(pb,(yt+yb)/2,q*(wb+wt+.06)/2));
  // mirror, handles, sill, door cuts
  put(c,new T.SphereGeometry(.1,12,8).scale(.75,.62,1.1).translate(.72,yb+.14,q*1.02));const seq=(a,b,n,f)=>Array.from({length:n+1},(_,i)=>f(a+(b-a)*i/n));for(const h of[.05,-.98])line('chrome',seq(h-.1,h+.1,4,x=>[x,yb-.19]),.013,q);
  line('chrome',seq(-.98,1.04,12,x=>[x,lo+.09]),.012,q);line(c,seq(-2.2,2.1,20,x=>[x,yb-.27+x*-.012]),.011,q);for(const d of[.8,-.36,-1.04])line('tyre',seq(lo+.14,lerp(top,d)-.13,6,y=>[d+(d<-1?(.5-(y-lo))*-.12:0),Math.max(y,bot(d)+.02)]),.005,q);
  // slim lamps
  const ly=suv?.93:.655;put('lamp',new T.BoxGeometry(.16,.055,.4).rotateY(q*.32).translate(2.47,ly,q*.6));put('tyre',new T.BoxGeometry(.13,.1,.42).rotateY(q*.32).translate(2.475,ly-.02,q*.6));
  put('tail',new T.BoxGeometry(.14,.065,.5).rotateY(-q*.25).translate(-2.47,suv?1:.83,q*.55));bx('chrome',-2.6,-2.5,lo+.1,lo+.16,q*.55-.1,q*.55+.1);
  for(const w of WX){const at=(k,r,a,b,n=36)=>put(k,new T.CylinderGeometry(r,r,b-a,n).rotateX(Math.PI/2).translate(w,R,q*(a+b)/2)),Z=hw(w)*.955;at('tyre',R,Z-.24,Z);at('chrome',R*.78,Z-.03,Z+.004);at('tyre',R*.72,Z-.02,Z+.008);at('chrome',R*.17,Z,Z+.028,16);
   for(let k=0;k<10;k++){const g=new T.BoxGeometry(R*.62,.034,.022);g.translate(R*.42,0,0);g.rotateZ(k*Math.PI/5);g.translate(w,R,q*(Z+.013));put('chrome',g)}}});
 // upright grille with fine vertical bars, lower intake, rear light bar and plate panels
 const g0=suv?.62:.4,g1=suv?.98:.69;bx('chrome',2.5,2.6,g0,g1,-.36,.36);bx('tyre',2.52,2.606,g0+.03,g1-.03,-.33,.33);for(let k=-7;k<=7;k++)bx('chrome',2.52,2.616,g0+.03,g1-.03,k*.043-.007,k*.043+.007);
 bx('tyre',2.48,2.585,lo+.06,lo+.15,-.62,.62);bx('tail',-2.6,-2.5,suv?.985:.815,suv?1.01:.84,-.5,.5);bx('white',-2.6,-2.5,.55,.66,-.24,.24);bx('tyre',-2.585,-2.45,lo+.07,lo+.18,-.45,.45);
 if(suv)two(q=>put('chrome',new T.TubeGeometry(new T.CatmullRomCurve3([.1,-.8,-1.7].map(x=>new T.Vector3(x,lerp(F,x)+.05,q*.56))),16,.016,6)))}
function tree(kit,x,z,h,r,y0=.25){for(let i=0;i<5;i++){const a=i*1.26,g=new T.CylinderGeometry(.02,.045,h*.7,5);g.translate(0,h*.35,0);g.rotateX(Math.sin(a)*.2);g.rotateZ(Math.cos(a)*.2);g.translate(x,y0,z);kit.put('bark',g)}
 for(let i=0;i<750;i++){const t=rn(),a=rn()*6.28,k=Math.sin(Math.min(1,t*1.15+.12)*Math.PI*.92),R=r*Math.sqrt(rn())*k,g=new T.PlaneGeometry(.17,.1);g.rotateX(rn()*3);g.rotateY(rn()*6);g.rotateZ(rn()*3);g.translate(x+Math.cos(a)*R,y0+h*(.25+t*.8),z+Math.sin(a)*R);kit.put(i%3?'leaf':'leafd',g)}}
export function loadModel(){mats();
 // parking level
 let k=new Kit;const lot=[[0,-1.89],[21.44,-1.89],[21.44,28.02],[1.98,28.02],[1.98,23.06],[0,23.06]];k.poly('asphalt',lot,-.5,0);lower(k);core(k);
 k.poly('slab',[[2.1,.0],[19.44,0],[19.44,12],[2.1,12]],0,.03);
 const slots=[[.9,4.1],[5.0,7.7],[7.8,10.4],[11.05,13.65],[13.75,16.45],[17.35,20.55]];slots.forEach(([a,b],i)=>{for(const x of[a,b])k.b('line',x-.05,x+.05,15.4,20.6,0,.012);car(k,(a+b)/2,18.05,['carA','carB','carD','carA','carC','carB'][i],i===2||i===4?1:-1,i===1||i===3)});
 for(const[a,b]of[[2.3,5.2],[16.2,19.6]]){k.b('stone',a,b,24.2,26.4,0,.28);k.b('bark',a+.12,b-.12,24.32,26.28,.2,.3);tree(k,a+.9,25.3,2.7,.85);tree(k,b-.8,25.2,3.3,1)}
 for(const q of[[-.02,.13,-1.89,13.9],[21.3,21.46,-1.89,13.9],[0,21.44,-1.89,-1.74]]){k.b('conc',...q,0,1.2);k.b('slab',...q,1.2,1.24)}
 const ground=k.done('ground');
 // ground floor: outline, structure and stairs only, its layout is not drawn yet
 k=new Kit;k.poly('slab',setback,-.25,0);k.poly('marble',setback,0,.012);const inn=(d)=>{const n=setback.length,A=setback.reduce((s,p,i)=>{const q=setback[(i+1)%n];return s+p[0]*q[1]-q[0]*p[1]},0)>0?1:-1;return setback.map((p,i)=>{const a=setback[(i+n-1)%n],b=setback[(i+1)%n],u=(p0,p1)=>{const x=p1[0]-p0[0],y=p1[1]-p0[1],l=Math.hypot(x,y);return[-y/l*A,x/l*A]},s=u(a,p),t=u(p,b);const c=1+s[0]*t[0]+s[1]*t[1];return[p[0]+(s[0]+t[0])*d/c,p[1]+(s[1]+t[1])*d/c]})};
 k.poly('wall',setback,0,CUT,[inn(.2)],'cap');lower(k);core(k);const first=k.done('first');
 // typical floor
 k=new Kit;k.poly('slab',outline,-.25,0);k.poly('marble',outline,0,.012);wallset(k,walls);front(k,y=>y);front(k,M);back(k);core(k);
 for(const[a,b,z]of[[1.3,3.15,21.69],[18.29,20.14,21.69],[7.4,10.5,22.24],[10.94,14.04,22.24],[5.2,5.95,22.24],[15.49,16.24,22.24]]){k.b('wall',a,b,z-.1,z+.1,0,.3);k.b('glass',a,b,z-.015,z+.015,.3,CUT);k.b('gold',a,b,z-.04,z+.04,CUT-.05,CUT)}
 const typ=k.done('typ');
 return{ground,first,typ,tallParts:['wall','cap'].map(n=>ground.getObjectByName(n)),lot}}
