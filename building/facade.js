import * as T from 'three';
import {outline} from './plan.js';
import {setback} from './model.js';
// ---------- textures ----------
function cv(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c}
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
function tex(c,mx,my){const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(1/mx,1/my);t.anisotropy=8;t.colorSpace=T.SRGBColorSpace;return t}
const plaster=()=>cv(1024,1024,(g,w,h)=>{g.fillStyle='#f1ebe2';g.fillRect(0,0,w,h);for(let i=0;i<26000;i++){g.fillStyle=`rgba(${rnd()>.5?'255,255,255':'150,130,110'},.05)`;const s=1+rnd()*5;g.fillRect(rnd()*w,rnd()*h,s,s)}});
const stone=()=>cv(1024,1024,(g,w,h)=>{g.fillStyle='#857a70';g.fillRect(0,0,w,h);const rh=h/8,bw=w/6;for(let r=0;r<8;r++)for(let k=-1;k<7;k++){const v=rnd(),x=k*bw+(r%2)*bw/2;g.fillStyle=`rgba(${v>.5?'172,160,146':'62,55,50'},${Math.abs(v-.5)*.5})`;g.fillRect(x,r*rh,bw,rh);g.fillStyle='rgba(45,39,35,.65)';g.fillRect(x,r*rh,3,rh);g.fillRect(x,r*rh,bw,3)}
 for(let i=0;i<20000;i++){g.fillStyle=`rgba(${rnd()>.5?'205,192,175':'35,30,27'},.07)`;g.fillRect(rnd()*w,rnd()*h,1+rnd()*7,1+rnd()*3)}});
const petals=()=>cv(256,256,(g,w)=>{g.fillStyle='#1c1410';g.fillRect(0,0,w,w);g.strokeStyle='#a97848';g.lineWidth=17;for(const[x,y]of[[0,0],[w,0],[0,w],[w,w],[w/2,w/2]]){g.beginPath();g.arc(x,y,w/2,0,7);g.stroke()}});
const slats=()=>cv(64,256,(g,w,h)=>{g.fillStyle='#1d140f';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=32){g.fillStyle='#7a5638';g.fillRect(0,y,w,16);g.fillStyle='#9a7048';g.fillRect(0,y,w,4)}});
// carved timber: diagonal battens that meet in a chevron at mid height
const chevron=flip=>cv(256,2048,(g,w,h)=>{g.fillStyle='#22160f';g.fillRect(0,0,w,h);const C=['#8a5f3c','#6d4a2f','#a37349','#59402c'];const mid=h*.52;for(const s of[1,-1]){g.save();g.beginPath();g.rect(0,s>0?mid:0,w,s>0?h-mid:mid);g.clip();for(let i=-30;i<90;i++){g.strokeStyle=C[Math.floor(rnd()*4)];g.lineWidth=15;const y=mid+s*(i*29);g.beginPath();g.moveTo(flip?w:0,y);g.lineTo(flip?0:w,y+s*w*.75);g.stroke()}g.restore()}});
export const M={};
function materials(){const S=o=>new T.MeshStandardMaterial(o);
 M.white=S({map:tex(plaster(),4,4),roughness:.92});M.stone=S({map:tex(stone(),3.6,2.8),roughness:.85});
 M.glass=S({color:'#7c8798',metalness:.92,roughness:.06});M.dglass=S({color:'#4a4541',metalness:.88,roughness:.1});
 M.bronze=S({color:'#4a3526',metalness:.5,roughness:.45});M.slat=S({map:tex(slats(),.5,.9),roughness:.65});M.mesh=S({map:tex(petals(),.55,.55),roughness:.65});
 M.chevL=S({map:tex(chevron(false),1,1),roughness:.65});M.chevR=S({map:tex(chevron(true),1,1),roughness:.65});
 M.dark=S({color:'#2a211b',roughness:.9});M.roof=S({color:'#cfc6b8',roughness:.95});M.concrete=S({color:'#ded6ca',roughness:.9})}
// ---------- helpers: x along the street, y up, z outward ----------
const rect=(a,b,c,d)=>new T.Path([[a,c],[b,c],[b,d],[a,d]].map(p=>new T.Vector2(...p))),rs=(a,b,c,d)=>new T.Shape(rect(a,b,c,d).getPoints()),V=p=>p.map(([x,y])=>new T.Vector2(x,y));
function arch(a,b,y0,sp,ap){const w=(b-a)/2,h=ap-sp,p=[[a,y0],[b,y0]],R=(w*w+h*h)/(2*w),th=Math.asin(Math.min(1,h/R)),N=16;for(let i=0;i<=N;i++){const t=th*i/N;p.push([b-R+R*Math.cos(t),sp+R*Math.sin(t)])}for(let i=N-1;i>=0;i--){const t=th*i/N;p.push([a+R-R*Math.cos(t),sp+R*Math.sin(t)])}return p}
// surround with the ogee tip of the render
function ogee(a,b,y0,sp,ap){const m=(a+b)/2,w=(b-a)/2,h=ap-sp,c=new T.CurvePath,v=(x,y)=>new T.Vector2(x*w,sp+y*h);c.add(new T.CubicBezierCurve(v(1,0),v(1,.42),v(.72,.62),v(.38,.76)));c.add(new T.CubicBezierCurve(v(.38,.76),v(.2,.83),v(.07,.9),v(0,1)));const q=c.getPoints(14);return[[a,y0],[b,y0],...q.map(p=>[m+p.x,p.y]),...q.slice(0,-1).reverse().map(p=>[m-p.x,p.y])]}
export function build(){materials();const shell=new T.Group;
 const add=(g,m)=>{const q=new T.Mesh(g,m);q.castShadow=q.receiveShadow=true;shell.add(q);return q};
 const ext=(s,z0,z1,m)=>add(new T.ExtrudeGeometry(s,{depth:z1-z0,bevelEnabled:false,curveSegments:12}).translate(0,0,z0),m),box=(a,b,c,d,z0,z1,m)=>ext(rs(a,b,c,d),z0,z1,m);
 const wall=(a,b,c,d,z,holes,m=M.white,th=1.2)=>{const s=rs(a,b,c,d);for(const h of holes)s.holes.push(h);return ext(s,z-th,z,m)};
 const bars=(a,b,c,d,z,vs,hs,f=.07)=>{for(const[p,q]of[[a,a+f],[b-f,b]])box(p,q,c,d,z,z+.09,M.bronze);for(const[p,q]of[[c,c+f],[d-f,d]])box(a+f,b-f,p,q,z,z+.09,M.bronze);for(const x of vs)box(x-.025,x+.025,c+f,d-f,z,z+.06,M.bronze);for(const y of hs)box(a+f,b-f,y-.025,y+.025,z,z+.06,M.bronze)};
 const W=21.44,ZW=21.79,ZC=22.35,B=6.3;
 for(const side of[0,1]){const X=(a,b)=>side?[W-b,W-a]:[a,b];
  // outer wing with the pointed window
  const[a,b]=X(1.3,3.15),m=(a+b)/2,P=arch(a,b,7.6,17.9,19.75);
  wall(...X(0,4.44),B,22.1,ZW,[new T.Path(V(P))],M.white,.9);
  const o=new T.Shape(V(ogee(a-.42,b+.42,7.1,17.75,20.75)));o.holes.push(new T.Path(V(P)));ext(o,ZW,ZW+.22,M.white);
  const o2=new T.Shape(V(ogee(a-.2,b+.2,7.36,17.8,20.3)));o2.holes.push(new T.Path(V(P)));ext(o2,ZW+.22,ZW+.34,M.white);
  ext(new T.Shape(V(P)),ZW-.42,ZW-.36,M.glass);const fr=new T.Shape(V(P));fr.holes.push(new T.Path(V(arch(a+.09,b-.09,7.7,17.9,19.6))));ext(fr,ZW-.36,ZW-.24,M.bronze);
  for(const x of[a+(b-a)/3,a+(b-a)*2/3])box(x-.025,x+.025,7.6,18.9,ZW-.36,ZW-.29,M.bronze);for(let y=9.3;y<18.2;y+=1.74)box(a+.05,b-.05,y-.025,y+.025,ZW-.36,ZW-.29,M.bronze);
  // recessed bay with the timber louvre
  const s=X(4.44,6.52),l=X(5.2,5.95);wall(...s,B,22.7,ZC-.06,[rect(...l,8.2,20.1)]);box(...l,8.2,20.1,ZC-.5,ZC-.36,M.slat);bars(...l,8.2,20.1,ZC-.36,[],[],.06);
  // ground floor: stone pier, lattice, narrow window
  const g=X(0,4.9),q=X(.95,4.05),zg=20.75;wall(...g,2.75,B,zg,[rect(...q,3.1,5.95)],M.stone,.6);box(...q,3.1,5.95,zg-.36,zg-.3,M.mesh);bars(...q,3.1,5.95,zg-.3,[],[],.08);box(...X(4.05,4.9),0,3,zg-.7,zg,M.stone);box(...X(0,.5),0,3,zg-.6,zg-.02,M.stone);
  const n=X(4.9,6.6),nw=X(5.4,6.05);wall(...n,2.75,B,zg-.12,[rect(...nw,3.9,5.95)],M.white,.5);box(...nw,3.9,5.95,zg-.4,zg-.35,M.dglass);bars(...nw,3.9,5.95,zg-.35,[(nw[0]+nw[1])/2],[5.2],.05);
  const c=X(7.75,9.75);{const s=rs(c[0]-.14,c[1]+.14,3.35,6.0);s.holes.push(rect(...c,3.5,5.86));ext(s,21.1,21.25,M.white)}
  box(...c,3.5,5.86,20.75,20.8,M.dglass);bars(...c,3.5,5.86,20.8,[(c[0]+c[1])/2],[],.05);box(...c,3.5,4.6,20.92,20.98,M.slat);box(...c,4.58,4.66,20.88,21.02,M.bronze)}
 wall(6.6,14.84,2.75,B,21.11,[[7.75,9.75],[11.69,13.69]].map(c=>rect(...c,3.5,5.86)),M.stone,.6);box(10.5,10.94,0,2.75,20.3,20.75,M.white);
 // projecting centre
 const a=7.4,b=14.04,zc=ZC+.32,y0=7.45,y1=20,g0=8.85,g1=12.59,N=[8.2,10.42,12.64];wall(6.52,14.92,B,23.5,zc,[rect(a,b,y0,y1),...N.map(x=>rect(x,x+.6,21,22.4))],M.white,1.5);
 for(const x of N)box(x,x+.6,21,22.4,zc-.35,zc-.3,M.concrete);
 box(g0,g1,y0,y1,zc-.6,zc-.55,M.glass);const hs=[];for(let i=1;i<7;i++)hs.push(y0+(y1-y0)*i/7+(i===1?-.35:0));bars(g0,g1,y0,y1,zc-.55,[g0+(g1-g0)/3,g0+(g1-g0)*2/3],hs);
 for(const[p,q,m]of[[a,g0,M.chevL],[g1,b,M.chevR]]){add(new T.PlaneGeometry(q-p,y1-y0).translate((p+q)/2,(y0+y1)/2,zc-.36),m);box(p,q,y0,y1,zc-.6,zc-.38,M.dark);bars(p,q,y0,y1,zc-.38,[],[],.06)}
 // plain body behind the front, and the roof
 const flat=(P,y0,y1,m,m2,hole)=>{const s=new T.Shape(P.map(([x,z])=>new T.Vector2(x,-z)));if(hole)s.holes.push(new T.Path(hole.map(([x,z])=>new T.Vector2(x,-z))));const g=new T.ExtrudeGeometry(s,{depth:y1-y0,bevelEnabled:false});g.rotateX(-Math.PI/2);g.translate(0,y0,0);return add(g,[m2,m])};
 const back=outline.map(([x,z])=>[x,Math.min(z,21)]).filter((p,i,A)=>{const q=A[(i+1)%A.length];return Math.hypot(p[0]-q[0],p[1]-q[1])>.02});
 flat(back,B,20.7,M.white,M.roof);flat(setback.map(([x,z])=>[x,Math.min(z,20.1)]),2.75,B,M.white,M.concrete);
 for(let i=0;i<back.length;i++){const p=back[i],q=back[(i+1)%back.length];if(p[1]>20.5&&q[1]>20.5)continue;const x0=Math.min(p[0],q[0]),x1=Math.max(p[0],q[0]),z0=Math.min(p[1],q[1]),z1=Math.max(p[1],q[1]),v=x1-x0<z1-z0;const mx=(x0+x1)/2;
  const X0=v?(mx<10.7?mx:mx-.2):x0,Z0=v?z0:(z0<1?z0:z0);add(new T.BoxGeometry(v?.2:x1-x0,1.4,v?z1-z0:.2).translate(v?X0+.1:mx,21.4,v?(z0+z1)/2:Z0+.1),M.concrete)}
 return shell}
