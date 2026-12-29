import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {build,M} from './facade.js';
import {loadModel,units} from './model.js';
const $=i=>document.getElementById(i),stage=$('stage'),still=matchMedia('(prefers-reduced-motion:reduce)').matches,phone=matchMedia('(max-width:760px)').matches;
const FL=[['all','المبنى'],['ground','المواقف'],['first','الأرضي'],['typ','المتكرر']];
const TXT={all:['مكونات المبنى','مواقف، ودور أرضي، وأربعة أدوار متكررة تضم 12 شقة. اختر دورًا لاستعراضه.'],ground:['المواقف','مواقف سيارات أسفل المبنى، مع مدخل ومصعد وسلّمين.'],first:['الدور الأرضي','تقسيم هذا الدور يُضاف لاحقًا.'],typ:['الأدوار المتكررة','أربعة أدوار، 3 شقق في كل دور: شقتان أماميتان متماثلتان وشقة خلفية.']};
const DESC={b:'غرفتا نوم، ومجلس، وصالة، ومطبخ بمستودع، و3 دورات مياه.',p:'3 غرف نوم إحداها رئيسية، ومجلس، وصالة، ومطبخ، و4 دورات مياه.'};DESC.y=DESC.b;
let cur='all',sel=null,spin=false,top=false,fly=null,stg=0,tour=null,ready=false;
let R;try{R=new T.WebGLRenderer({antialias:true})}catch(e){$('load').textContent='هذا المتصفح لا يدعم العرض ثلاثي الأبعاد. حدّث المتصفح أو افتح الرابط من جهاز آخر.';throw e}R.setPixelRatio(Math.min(devicePixelRatio,phone?1.5:2));
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;R.toneMapping=T.NeutralToneMapping;R.toneMappingExposure=.92;stage.prepend(R.domElement);
const S=new T.Scene,cam=new T.PerspectiveCamera(32,1,2,900),oc=new OrbitControls(cam,R.domElement);
oc.enableDamping=true;oc.minDistance=8;oc.maxDistance=190;oc.autoRotateSpeed=.7;
const C=new T.Vector3(10.72,0,11.2),plain=new T.Color('#f1ebdf');
const sun=new T.DirectionalLight('#fff0de',3.2);sun.castShadow=true;sun.shadow.mapSize.setScalar(phone?2048:4096);sun.shadow.bias=-.0004;sun.shadow.normalBias=.04;S.add(sun,sun.target);
const site=new T.Group;S.add(site);
const box=(x0,x1,z0,z1,y,c)=>{const m=new T.Mesh(new T.PlaneGeometry(x1-x0,z1-z0),new T.MeshStandardMaterial({color:c,roughness:.95}));m.rotation.x=-Math.PI/2;m.position.set((x0+x1)/2,y,(z0+z1)/2);m.receiveShadow=true;site.add(m)};
box(-500,500,-500,500,-.7,'#d6cfc4');box(-500,500,30.6,43,-.56,'#7c7a7e');
for(let i=-30;i<30;i++)box(i*7,i*7+3,36.7,36.9,-.5,'#e9e2d4');
box(-500,500,28.02,30.5,-.52,'#b9ada0');
const fog=new T.Fog('#f7e6d0',130,380);
const shade=new T.Mesh(new T.BufferGeometry,new T.MeshBasicMaterial({color:plain,transparent:true,opacity:.78,depthWrite:false,toneMapped:false,side:T.DoubleSide}));shade.visible=false;S.add(shade);
let ground,first,typs=[],floors=[],gw=[],shell,sky,nsky;const FD=new T.Color('#f7e6d0'),FN=new T.Color('#343a4d'),SD=new T.Color('#fff0de'),SN=new T.Color('#9fb4e6'),SI=new T.Color('#ffd3a0'),uN={value:0};
// warm uplights grazing the facade at night, as in the project's night render
function uplight(m,k){m.onBeforeCompile=q=>{q.uniforms.uN=uN;q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 wP,wN;').replace('#include <project_vertex>','#include <project_vertex>\nwP=(modelMatrix*vec4(transformed,1.)).xyz;wN=normalize(mat3(modelMatrix)*objectNormal);');
 q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 wP,wN;uniform float uN;float cone(float d,float h){float w=.35+h*.16;return exp(-d*d/(w*w));}').replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 if(uN>0.){float h=max(0.,wP.y-6.3),g=0.;bool e=wN.z>.5;float u=e?wP.x:wP.z;
 for(int i=0;i<8;i++){float p=e?float[8](.65,3.8,4.8,6.95,14.5,16.6,17.65,20.8)[i]:float(i)*5.2+1.;g+=cone(u-p,h);}if(!e)g*=.35;
 float v=h>0.?exp(-h/7.5):.28*exp(-(6.3-wP.y)/2.4);totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.62,.3)*uN*${k}*v*(.12+g*.9);}`)}}const BASE=[3,6.6,10.1,13.6,17.1];
// facade layer: exterior rendered to its own target, then blended over the interior
const rt=new T.WebGLRenderTarget(4,4,{samples:4,type:T.HalfFloatType});
const qs=new T.Scene,qc=new T.OrthographicCamera(-1,1,1,-1,0,1),qm=new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:{t:{value:rt.texture},m:{value:0},g:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 u;uniform sampler2D t;uniform float m,g;void main(){gl_FragColor=vec4(texture2D(t,u).rgb,mix(1.,g,smoothstep(m-.13,m+.13,u.y)));\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'});
{const q=new T.Mesh(new T.PlaneGeometry(2,2),qm);q.frustumCulled=false;qs.add(q)}
const X=new T.Scene,zm=new T.MeshBasicMaterial({colorWrite:false,polygonOffset:true,polygonOffsetFactor:1.5,polygonOffsetUnits:4}),lm=new T.LineBasicMaterial({color:'#8d7a1e',transparent:true,toneMapped:false});
const SH=[0,1].map(()=>({map:null,key:'',mat:new T.Matrix4}));
const A={x:0,e:0,n:0},G={x:0,e:0,n:0}; // current and goal: x-ray, separation
const ss=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)};
const gap=()=>2+$('ex').value/100*7;
const lift=i=>(i+1)*gap()*ss(A.e*2.2-(4-i)*.3);
const tall=()=>17+(cur==='all'?5*gap()*G.e:0);
function size(){const w=stage.clientWidth,h=stage.clientHeight;R.setSize(w,h);const p=R.getPixelRatio();rt.setSize(w*p,h*p);cam.aspect=w/h;cam.updateProjectionMatrix();if(ready)render()}
function pass(on){const all=cur==='all';shell.visible=on;ground.visible=all||cur==='ground';floors.forEach((f,i)=>{f.visible=!on&&(all||cur===(i?'typ':'first')&&i<2);f.position.y=all?BASE[i]+lift(i):0});gw.forEach(m=>m.scale.y=on?1.83:1);
 site.visible=all;S.background=all?(A.n>.5?nsky:sky):plain;S.fog=all?fog:null;const n=all?A.n:0;uN.value=n;fog.color.lerpColors(FD,FN,n);sun.color.lerpColors(SD,on?SN:SI,n);sun.intensity=3.2*(1-n)+(on?.35:1.9)*n;for(const k of['glass','dglass'])if(M[k]){M[k].emissiveIntensity=n*(k==='glass'?.55:.38);M[k].envMapIntensity=(k==='glass'?1.7:1.2)*(1-.8*n)}
 const L=SH[on?0:1],top=all&&!on?17+lift(4):on?17:0,mid=all?(top+8)/2:0,span=all?Math.max(34,26+top*.55):30,key=on?'c':cur+floors.map(f=>f.position.y.toFixed(3));
 sun.shadow.intensity=on?1:1-.45*A.e;sun.target.position.set(C.x,mid*.8,C.z);sun.position.set(C.x+62,mid*.8+68,C.z+78);sun.target.updateMatrixWorld();sun.updateMatrixWorld();sun.shadow.map=L.map;
 if(key!==L.key){Object.assign(sun.shadow.camera,{left:-span,right:span,top:span,bottom:-span,near:10,far:240});sun.shadow.camera.updateProjectionMatrix();R.shadowMap.needsUpdate=true}else sun.shadow.matrix.copy(L.mat);
 S.environmentIntensity=all?(on?.75-.62*n:.95+.25*A.e-.45*n):1.35;R.toneMappingExposure=all?.92:1.08;R.render(S,cam);L.map=sun.shadow.map;L.key=key;L.mat.copy(sun.shadow.matrix)}
const v=new T.Vector3;
function render(){R.autoClear=true;R.setRenderTarget(null);
 if(cur!=='all'||A.x>=1&&A.e>.45){pass(false);return}
 if(A.x<=0){pass(true);return}
 const gh=.2*(1-ss(A.e/.4));R.setRenderTarget(rt);pass(true);R.setRenderTarget(null);pass(false);R.autoClear=false;
 v.set(C.x,24.5,C.z).project(cam);const a=v.y*.5+.75;v.set(C.x,0,C.z).project(cam);const b=v.y*.5+.21;qm.uniforms.m.value=a+(b-a)*ss(A.x);qm.uniforms.g.value=gh;R.render(qs,qc);
 lm.opacity=.8*ss(A.x*2-.6)*(1-ss(A.e/.4));if(lm.opacity>.01){R.clearDepth();R.render(X,cam)}R.autoClear=true}
function view(tgt,dist,az,el,t0){dist*=Math.max(1,1.3/cam.aspect);const now=still||!cam.position.lengthSq(),o=cam.position.clone().sub(oc.target);
 let a0=Math.atan2(o.x,o.z),d=az-a0;d=Math.atan2(Math.sin(d),Math.cos(d));
 fly={a0,d,e0:Math.asin(T.MathUtils.clamp(o.y/(o.length()||1),-1,1)),e1:el,r0:o.length(),r1:dist,c:oc.target.clone(),g:tgt.clone(),t:now?1:0,k:t0||1.6}}
function home(k){const all=cur==='all',t=C.clone();if(cur==='ground')t.z=13.5;if(!all)return view(t,cur==='ground'?66:56,top?0:-.45,top?1.5:.98,k);
 if(stg===0){t.y=11.6;view(t,56,top?0:.42,top?1.5:.03,k)}else if(stg===1){t.y=11;view(t,64,top?0:.75,top?1.5:.3,k)}else{t.y=tall()/2-1;view(t,44+tall()*1.25,top?0:.6,top?1.5:.42,k)}}
function setStage(n,k){stg=n;G.x=n?1:0;G.e=n===2?1:0;home(k);draw()}
function stopTour(){tour=null;$('tour').setAttribute('aria-pressed',false);$('tour').textContent='تشغيل الجولة'}
$('tour').onclick=()=>{if(tour)return stopTour();if(cur!=='all')floor('all');top=false;$('top').setAttribute('aria-pressed',false);tour={t:0,i:-1};setSpin(true);$('tour').setAttribute('aria-pressed',true);$('tour').textContent='إيقاف الجولة'};
const STEPS=[[0,0],[6,1],[11,2],[27,1],[33,0]];
function ctr(u){const b=new T.Box2;u.p.forEach(([x,y])=>b.expandByPoint(new T.Vector2(x,y)));const c=b.getCenter(new T.Vector2),s=b.getSize(new T.Vector2);return{x:c.x,z:c.y,r:Math.max(s.x,s.y)}}
function pick(u){sel=u;shade.visible=!!u;
 if(u){const s=new T.Shape([[-1,-1],[22.5,-1],[22.5,23.6],[-1,23.6]].map(([x,y])=>new T.Vector2(x,y)));s.holes.push(new T.Path(u.p.map(([x,y])=>new T.Vector2(x,y))));shade.geometry.dispose();shade.geometry=new T.ShapeGeometry(s);shade.geometry.rotateX(Math.PI/2);shade.position.y=1.56;setSpin(false);
  const c=ctr(u);view(new T.Vector3(c.x,0,c.z),c.r*2.35,top?0:-.38,top?1.5:1.02)}else home();draw()}
function floor(k){if(tour)stopTour();cur=k;sel=null;shade.visible=false;oc.maxPolarAngle=k==='all'?1.6:1.45;home();draw()}
function setSpin(x){spin=x;$('spin').setAttribute('aria-pressed',x)}
const m2=a=>a.toLocaleString('en',{minimumFractionDigits:2})+' م²';
function draw(){[...$('floors').children].forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===cur));[...$('stages').children].forEach(b=>b.setAttribute('aria-pressed',+b.dataset.s===stg));
 $('stbox').hidden=cur!=='all';$('exbox').hidden=cur!=='all'||stg!==2;const L=units.filter(u=>u.f===cur);$('ubox').hidden=!L.length;
 $('units').replaceChildren(...L.map(u=>{const b=document.createElement('button'),s=document.createElement('span'),a=document.createElement('b');s.textContent=u.n;s.style.setProperty('--c',u.c);a.textContent=m2(u.a);b.append(s,a);b.setAttribute('aria-pressed',u===sel);b.onclick=()=>pick(u===sel?null:u);return b}));
 const st=document.createElement('strong'),p=document.createElement('p');
 if(sel){st.textContent=m2(sel.a);p.textContent=sel.n+'. '+DESC[sel.id]+' تتكرر في 4 أدوار.'}else{st.textContent=TXT[cur][0];p.textContent=TXT[cur][1]}$('info').replaceChildren(st,p)}
FL.forEach(([k,n])=>{const b=document.createElement('button');b.textContent=n;b.dataset.k=k;b.onclick=()=>floor(k);$('floors').append(b)});
[...$('stages').children].forEach(b=>b.onclick=()=>{if(tour)stopTour();setStage(+b.dataset.s)});
export function setNight(n){G.n=n?1:0;for(const b of $('light').children)b.setAttribute('aria-pressed',+b.dataset.n===G.n)}
for(const b of $('light').children)b.onclick=()=>setNight(+b.dataset.n);
$('ex').oninput=()=>{if(!fly)oc.target.y=tall()/2-1};
$('spin').onclick=()=>setSpin(!spin);
$('top').onclick=()=>{if(tour)stopTour();top=!top;$('top').setAttribute('aria-pressed',top);if(top)setSpin(false);sel?pick(sel):home()};
$('reset').onclick=()=>{top=false;$('top').setAttribute('aria-pressed',false);sel=null;stg=0;G.x=G.e=0;floor(cur)};
oc.addEventListener('start',()=>{fly=null;if(tour)stopTour();setSpin(false)});
// sky, ambient light and glass reflections are painted here, so the page needs no image files
function skyTexture(kind){const W=1024,H=512,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),im=x.createImageData(W,H),d=im.data;let sd=11;const rn=()=>(sd=sd*16807%2147483647)/2147483647,N=256,tb=Float32Array.from({length:N*N},rn);
 const ns=(u,w,p)=>{const a=Math.floor(u),b=Math.floor(w),f=ss(u-a),g=ss(w-b),q=(i,j)=>tb[(j&255)*N+((i%p+p)%p)];return(q(a,b)*(1-f)+q(a+1,b)*f)*(1-g)+(q(a,b+1)*(1-f)+q(a+1,b+1)*f)*g};
 const fb=(u,w,p,o)=>{let v=0,a=1,t=0;for(let i=0;i<o;i++){v+=a*ns(u*p,w*p*1.4,p);t+=a;a*=.55;p=Math.min(256,p*2)}return v/t};
 const HX={},hx=h=>HX[h]??=[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)),st=[[0,'f7e6d0'],[.03,'ecdfd2'],[.08,'bcd2e4'],[.2,'7fb0dc'],[.45,'5f97d0'],[1,'3f78b8']].map(([a,b])=>[a,hx(b)]),mix=(a,b,k)=>a.map((q,i)=>q+(b[i]-q)*k),NT=[[0,'3a3f52'],[.05,'29314a'],[.2,'151d36'],[.5,'0c1226'],[1,'070b18']].map(([a,b])=>[a,hx(b)]);if(kind==='night')st.splice(0,9,...NT);
 for(let j=0;j<H;j++){const e=Math.max(0,1-2*(j+.5)/H);let n=1;while(n<st.length-1&&e>st[n][0])n++;const base=mix(st[n-1][1],st[n][1],Math.min(1,(e-st[n-1][0])/(st[n][0]-st[n-1][0])));
  for(let i=0;i<W;i++){let q;const u=i/W,w=j/H;if(kind==='glass'){q=j>=H/2?hx('c9b196'):mix(hx('6f7f96'),hx('ffdcae'),ss((fb(u,w,24,4)-.44)/.16)).map(z=>z*(.55+.45*Math.min(1,e*4)))}
   else{const k=j>=H/2?0:ss((fb(u,w,8,6)-.53)/.16)*Math.min(1,Math.max(0,e/.05-.3))*Math.min(1,Math.max(0,(.8-e)/.35))*.8;q=mix(base,hx(kind==='night'?'4a5068':'fff3e6'),kind==='night'?k*.55:k);if(kind==='night'&&e>.12&&k<.1&&rn()>.9985)q=mix(q,hx('dfe6ff'),.35+rn()*.6);if(kind==='env'){const g=(q[0]+q[1]+q[2])/3;q=[q[0]*.45+g*.567,q[1]*.45+g*.55,q[2]*.45+g*.523]}}
   const o=(j*W+i)*4;d[o]=q[0];d[o+1]=q[1];d[o+2]=q[2];d[o+3]=255}}
 x.putImageData(im,0,0);const t=new T.CanvasTexture(c);t.mapping=T.EquirectangularReflectionMapping;t.colorSpace=T.SRGBColorSpace;t.generateMipmaps=false;t.minFilter=T.LinearFilter;return t}
const tags=[];let last=0;
function step(dt){if(tour){tour.t+=dt;const n=STEPS.filter(s=>s[0]<=tour.t).length-1;if(n!==tour.i){tour.i=n;setStage(STEPS[n][1],3.2)}if(tour.t>40)stopTour()}
 // open: facade first, then floors. close: floors first, then facade
 const mv=(k,to,s)=>{const d=to-A[k];A[k]=still?to:Math.abs(d)<=s*dt?to:A[k]+Math.sign(d)*s*dt};
 mv('n',G.n,1.4);if(G.x)mv('x',1,.42);if(A.x>=1||!G.e)mv('e',G.e,.3);if(!G.x&&A.e<=0)mv('x',0,.42);
 if(fly){fly.t=Math.min(1,fly.t+dt/fly.k);const e=ss(fly.t),q=(a,b)=>a+(b-a)*e,az=fly.a0+fly.d*e,el=q(fly.e0,fly.e1),r=q(fly.r0,fly.r1);oc.target.lerpVectors(fly.c,fly.g,e);cam.position.set(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)).multiplyScalar(r).add(oc.target);if(fly.t===1)fly=null}
 oc.autoRotate=spin&&!fly;oc.autoRotateSpeed=tour&&stg===2?-1.9:-.7;oc.update(dt);if(cur==='all'&&cam.position.y<1.5)cam.position.y=1.5}
function tick(now){if(document.getElementById('root')?.inert)return;const dt=Math.min(.05,(now-last)/1000||0);last=now;step(dt);render();const w=stage.clientWidth,h=stage.clientHeight;
 for(const{u,el,c}of tags){const on=u.f===cur&&!sel;el.hidden=!on;if(on){v.set(c.x,1.6,c.z).project(cam);el.style.transform=`translate(${(v.x+1)/2*w}px,${(1-v.y)/2*h}px) translate(-50%,-50%)`}}}
async function boot(){
 for(const u of units){const el=document.createElement('button');el.className='tag';el.textContent=m2(u.a);el.style.setProperty('--c',u.c);el.hidden=true;el.onclick=()=>pick(u);stage.append(el);let a=0,x=0,y=0;u.p.forEach(([p,q],i)=>{const[r,s]=u.p[(i+1)%u.p.length],k=p*s-r*q;a+=k;x+=(p+r)*k;y+=(q+s)*k});tags.push({u,el,c:{x:x/3/a,z:y/3/a}})}
 draw();const pm=new T.PMREMGenerator(R);sky=skyTexture('sky');nsky=skyTexture('night');S.environment=pm.fromEquirectangular(skyTexture('env')).texture;const g0=skyTexture('glass');S.backgroundRotation.y=S.environmentRotation.y=2.2;
 const {ground:g1,first:f1,typ:t0,tallParts}=loadModel();ground=g1;first=f1;gw=tallParts;
 for(const g of[ground,first,t0])g.traverse(o=>{if(o.isMesh){o.castShadow=!o.userData.nosh;o.receiveShadow=true;if(o.material.map)o.material.map.anisotropy=8}});
 S.add(ground);floors=[first,t0,t0.clone(),t0.clone(),t0.clone()];floors.forEach(f=>S.add(f));
 shell=build();const ge=pm.fromEquirectangular(g0).texture;for(const k of['glass','dglass']){M[k].envMap=ge;M[k].emissive=new T.Color('#ffa95c');M[k].envMapIntensity=k==='glass'?1.7:1.2}uplight(M.white,1.15);uplight(M.stone,1.5);uplight(M.mesh,1.2);uplight(M.chevL,1.3);uplight(M.chevR,1.3);uplight(M.slat,1.3);S.add(shell);
 shell.updateMatrixWorld(true);const gs=[],ls=[];shell.traverse(o=>{if(!o.isMesh)return;const q=(o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()).applyMatrix4(o.matrixWorld);for(const k of['uv','normal'])q.deleteAttribute(k);q.clearGroups();gs.push(q);if(!o.userData.rail)ls.push(new T.EdgesGeometry(o.geometry,28).applyMatrix4(o.matrixWorld))});
 const z=new T.Mesh(mergeGeometries(gs),zm);z.renderOrder=-1;X.add(z,new T.LineSegments(mergeGeometries(ls),lm));
 $('load').remove();size();new ResizeObserver(size).observe(stage);setNight(window.__startNight?1:0);setStage(0);ready=true;window.__setNight=setNight;window.__v={A,G,step,render,setStage,floor,pick,units,tick,R,cam:(a,b,c,d,e,f)=>{fly=null;cam.position.set(a,b,c);oc.target.set(d,e,f);cam.lookAt(d,e,f)}};
 if(!location.hash.includes('test'))R.setAnimationLoop(tick);window.__ok=1}
boot().catch(e=>{console.error(e);const l=$('load');if(l)l.textContent='تعذر تحميل النموذج. حدّث الصفحة وجرّب مرة أخرى.'});
