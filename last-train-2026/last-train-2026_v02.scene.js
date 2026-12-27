/* LAST TRAIN 2026. 30 s, 24 fps, 9:16. One camera, four hidden cuts: 3.3 sash, 8.0 leaf, 14.0 linen, 23.0 fogged glass.
   AXES  train runs along x, front = +x, rear end = -9. Carriage floor y=0. Side walls z=+-1.4. Train stays still, the world slides toward -x.
   H     camera heading in degrees: 0 looks to the front (+x), 90 looks to +z, 180 looks to the rear, -90 looks to -z.
   COLOUR blue = the woman, orange = her coat, green = autumn self, yellow = summer self, purple = winter self,
          red = leaf, white = linen and snowflake, black = headphones. Everything grey is set. */

// ================= 1. NUMBERS: change timing, camera and staging here =================
const F=1/24, CUT=[79*F,8,14,23], WORLD_SPEED=12;                 // 79/24 = 3.29 s, the frame the sash covers
const HUES={woman:0x2f6fd0,coat:0xf07a1a,autumn:0x2fa653,summer:0xf2c91d,winter:0x8a4fd0,leaf:0xd11f1f,linen:0xf6f3ec,fog:0xd3d6d9,sash:0x17191c,black:0x0b0b0c};
const XE=2, XF=4, XG=-6, DOOR=-7.6;                               // autumn bay, floor length window, sleeping girl's bay, open door

const CAMS={
 // A  night water. pz runs at an even 2.75 m/s all the way through the window.  B  autumn aisle, arc, out after the leaf
 B:{px:[[3.2,XE-.06],[3.3,XE-.1],[3.6,XE-.27],[3.9,XE-.37],[4.15,XE-.4],[4.5,XE-.3],[5.5,XE+.1],[5.85,XE+.17],[6.3,XE+.08],[6.7,XE-.08],[7.0,XE-.13],[7.35,XE-.05],[8,XE+.27],[8.2,XE+.36]],
    pz:[[3.2,-1.72],[3.3,-1.45],[3.5,-.98],[3.7,-.62],[3.95,-.3],[4.3,-.09],[4.8,0],[5.3,-.03],[5.7,-.22],[6.1,-.62],[6.5,-.97],[6.85,-1.08],[7.1,-.98],[7.4,-.55],[7.7,.32],[8,1.45],[8.2,2.2]],
    py:[[3.2,1.4],[4.2,1.45],[8.2,1.45]],
    H:[[3.2,116],[3.3,121],[3.7,145],[4.1,167],[4.5,178],[4.95,180],[5.4,174],[6,146],[6.6,114],[7,98],[7.4,85],[8,60],[8.2,51]],
    pitch:[[3.2,0],[4.2,-2],[5.5,-4],[6.4,-12],[7,-8],[7.6,-1],[8.2,0]],lens:[[3.2,24],[3.8,24.5],[4.6,35],[6.8,35],[7.5,50],[8.2,50]],roll:0},
 // C  beside the train, in through the floor length window, up to her face height, almost still
 C:{px:[[7.8,XF-13.9],[8,XF-13.7],[8.3,XF-12.75],[8.6,XF-11.35],[8.9,XF-9.6],[9.3,XF-7.2],[9.7,XF-4.8],[10.05,XF-2.75],[10.4,XF-1.2],[10.75,XF-.42],[11.1,XF-.14],[11.5,XF-.07],[14.2,XF-.08]],
    pz:[[7.8,1.02],[8,1.74],[8.3,2.68],[8.65,3.45],[9.05,3.92],[9.5,4],[9.95,3.97],[10.35,3.6],[10.75,2.75],[11.1,1.92],[11.45,1.42],[11.9,1.16],[12.5,1.08],[14.2,1.05]],
    py:[[7.8,1.45],[8.2,1.4],[8.8,.98],[9.4,.6],[9.9,.52],[11.15,.52],[11.6,.82],[12.1,1.36],[12.5,1.45],[14.2,1.45]],
    H:[[7.8,69],[8,60],[8.6,31],[9.2,8],[9.6,0],[10,-11],[10.4,-32],[10.8,-54],[11.2,-69],[11.8,-81],[12.4,-83],[14.2,-83]],
    pitch:[[7.8,0],[9,-2],[10.6,-3],[11.4,1],[12.3,-4],[13,-6],[14.2,-6]],lens:[[7.8,24],[9.9,24],[11.1,35],[14.2,35]],roll:0},
 // D1 fall through the skylight. D2 is the orbit, D3 the drift back
 FALL:{px:[[13.8,XG-.32],[15.4,XG-.32],[16.1,XG-.37],[16.5,XG-.38]],pz:[[13.8,-.12],[15.2,-.28],[15.8,-.42],[16.5,-.6]],
    py:[[13.8,7.78],[14,7],[14.4,5.53],[14.8,4.22],[15.1,3.35],[15.4,2.6],[15.7,2],[16,1.52],[16.25,1.2],[16.5,.98]],
    H:[[13.8,-60],[14.2,-59],[15.2,-34],[16,-8],[16.5,0]],pitch:[[13.8,-86],[14.6,-84],[15.1,-74],[15.6,-54],[16.1,-32],[16.5,-20]],lens:[[13.8,24],[15.4,24],[16.4,50]]},
 ORBIT:{x:[[16.5,-5.48],[17,-5.56],[17.8,-5.88],[20,-5.9]],y:[[16.5,.62],[16.85,.68],[17.4,1.16],[18,1.15],[19.2,1.08],[20,1.03]],z:[[16.5,-.6],[17.8,-.58],[20,-.56]],r:[[16.5,.9],[17.3,1.1],[20,1.1]],h:.9},
 BACK:{px:[[20,-5.9],[20.8,-5.77],[23.2,-5.77]],py:[[20,.9],[21,1.02],[22.4,1.27],[23.2,1.33]],pz:[[20,.54],[20.6,.66],[22.6,1.34],[23.2,1.54]],
    tx:[[20,-5.9],[21,-5.76],[23.2,-5.66]],ty:[[20,1.03],[21,.97],[22,.9],[23.2,.88]],tz:-.55},
 // E  platform. Stops at 25.5 and never moves again
 E:{px:[[22.8,-5.97],[23,-5.98],[23.4,-6.12],[24.1,-6.62],[24.8,-7],[25.5,-7.11],[31,-7.11]],
    pz:[[22.8,1.35],[23,1.62],[23.3,2.2],[23.7,3.35],[24.1,4.72],[24.5,5.95],[24.9,6.9],[25.2,7.34],[25.5,7.5],[31,7.5]]}
};

/* v02. BEAT 1 THE COAT, 16.5 to 23.0, and BEAT 2 THE GOODBYE, 23.0 to 30.0. Everything before 16.5 is v01, untouched. */
CAMS.COAT={pivot:[-5.44,-.52],H:[[16.5,-2],[20,-42]],r:[[16.5,.95],[18.2,1.3],[20,1.3]],y:[[16.5,.9],[20.8,.9],[22.75,1.04],[23.3,1.06]],  // one 40 degree arc
  line:{x:[[20,-6.406],[22.75,-6.33],[23.4,-6.32]],z:[[20,.35],[22.75,1.37],[23.4,1.6]]},                     // then one straight line back
  low:.6,lens:50,join:[16.5,17.55]};                                                                             // low = how far below centre the girl's face sits
CAMS.BYE={x:[[22.8,-6.02],[23.3,-6.06],[23.8,-6.22],[24.4,-6.38],[24.76,-6.388],[31,-6.388]],z:[[22.8,1.3],[23,1.62],[23.3,2.08],[23.7,3.05],[24.1,4.02],[24.45,4.72],[24.76,5],[31,5]]};
const GIRL={face:[-5.42,.655,-.5]},DOOR2=-7.5,REAR=-8,GO=26.6,ACC=1.6;                                          // rear end 2 m behind her window

// ================= 2. CAMERA =================
const RAW={
 A(t){const u=clamp(t/2.45),py=mix(.2,-3.8,u*u*(3-2*u)),pz=10.5-2.75*t,aim=mix(-3.25,-3.8,ease(t,.2,2.2)),v=clamp(t/2.5);
   return{p:[0,py,pz],H:-90,pitch:Math.atan2(aim-py,pz+2.5)/D,roll:90*v*v*(3-2*v)+90*ease(v,0,1),lens:24}},
 B:t=>chan(CAMS.B,t),C:t=>chan(CAMS.C,t),
 D(t){if(t<16.5)return{...chan(CAMS.FALL,t),roll:0};
   if(t<20){const o=CAMS.ORBIT,H=-90*(t-16.5)/3.5,r=ev(o.r,t),y=ev(o.y,t);return{p:[ev(o.x,t)-r*Math.cos(H*D),o.h+.08*(1-ease(t,16.4,17.2)),ev(o.z,t)-r*Math.sin(H*D)],H,pitch:Math.atan2(y-o.h-.08*(1-ease(t,16.4,17.2)),r)/D,roll:0,lens:50}}
   const c=CAMS.BACK,p=[ev(c.px,t),ev(c.py,t),ev(c.pz,t)],d=[ev(c.tx,t)-p[0],ev(c.ty,t)-p[1],c.tz-p[2]];
   return{p,H:Math.atan2(d[2],d[0])/D,pitch:Math.atan2(d[1],Math.hypot(d[0],d[2]))/D,roll:0,lens:50}},
 D2(t){const o=CAMS.COAT,H=ev(o.H,t),r=ev(o.r,t),y=ev(o.y,t),u=ease(t,19.75,20.35),a=[o.pivot[0]-r*Math.cos(H*D),o.pivot[1]-r*Math.sin(H*D)],b=[ev(o.line.x,t),ev(o.line.z,t)],p=[mix(a[0],b[0],u),y,mix(a[1],b[1],u)],F=GIRL.face,dx=F[0]+.04-p[0],dz=F[2]-.04-p[2],d=Math.hypot(dx,dz);
   return{p,H:Math.atan2(dz,dx)/D+2.4*ease(t,18.4,20)*(1-ease(t,21.4,22.5)),pitch:Math.atan2(F[1]-y,d)/D+Math.atan(o.low*18/o.lens)/D,roll:0,lens:o.lens}},
 E:t=>({p:[ev(CAMS.BYE.x,t),mix(1.4,1.5,ease(t,23,24.7)),ev(CAMS.BYE.z,t)],H:-90,pitch:0,roll:0,lens:35})};
function chan(c,t){const e=n=>ev(c[n]??0,t);return{p:[e('px'),e('py'),e('pz')],H:e('H'),pitch:e('pitch'),roll:e('roll'),lens:e('lens')}}
/* smoothing pass over the keys, so no key can be felt as a bump. Width in seconds. */
function smooth(f,t,s){const n=10,o={p:[0,0,0],H:0,pitch:0,roll:0,lens:0};let w=0;for(let i=-n;i<=n;i++){const u=i/n*2.4,g=Math.exp(-u*u/2),q=f(t+u*s);w+=g;for(let a=0;a<3;a++)o.p[a]+=g*q.p[a];for(const m of['H','pitch','roll','lens'])o[m]+=g*(q[m]||0)}
 for(let a=0;a<3;a++)o.p[a]/=w;for(const m of['H','pitch','roll','lens'])o[m]/=w;return o}
const segOf=t=>t<CUT[0]-1e-6?'A':t<CUT[1]-1e-6?'B':t<CUT[2]-1e-6?'C':t<CUT[3]-1e-6?'D':'E';
function camAt(t,seg=segOf(t)){let q;if(seg==='A')q=RAW.A(t);else if(seg==='E'){q=t>=25?RAW.E(26):smooth(T=>RAW.E(T),t,.09)}else q=smooth(RAW[seg],t,seg==='D'?.17:.13);
 if(seg==='D'&&t>16.5){const q0=smooth(RAW.D,16.5,.17),q1=smooth(RAW.D,16.5-F,.17),g=.4*(1-Math.exp(-(t-16.5)/.4))/F,on=(a,b)=>a+(a-b)*g;q={p:q0.p.map((v,i)=>on(v,q1.p[i])),H:on(q0.H,q1.H),pitch:on(q0.pitch,q1.pitch),roll:0,lens:50};   // leaves the approved move at its own speed, then settles into the new one
  const e=ease(t,...CAMS.COAT.join),n=smooth(RAW.D2,t,.14),m=(a,b)=>mix(a,b,e);q={p:q.p.map((v,i)=>m(v,n.p[i])),H:m(q.H,n.H),pitch:m(q.pitch,n.pitch),roll:0,lens:m(q.lens,n.lens)}}
 return{p:q.p,yaw:-90-q.H,pitch:q.pitch,roll:q.roll,lens:q.lens}}

// ================= 3. HELPERS =================
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z), UP=V(0,1,0), E3=(a=[0,0,0])=>a.isQuaternion?a.clone():new THREE.Quaternion().setFromEuler(new THREE.Euler(a[0]*D,a[1]*D,a[2]*D,'YXZ'));
const basisQ=(x,y,z)=>new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(...x).normalize(),V(...y).normalize(),V(...z).normalize()));
const ev3=(k,t)=>[1,2,3].map(i=>ev(k.map(a=>[a[0],a[i]]),t));
const camQ=c=>new THREE.Quaternion().setFromEuler(new THREE.Euler(c.pitch*D,c.yaw*D,c.roll*D,'YXZ'));
const toWorld=(c,l)=>V(...l).applyQuaternion(camQ(c)).add(V(...c.p));
const hash=i=>{const s=Math.sin(i*127.1+11.7)*43758.5453;return s-Math.floor(s)};
const wrap=(x,span)=>((x+span/2)%span+span)%span-span/2;

/* footsteps from a path. S(t)=[x,z], yaw(t) degrees, times = landings. Right foot takes even ones. Planted feet never move. */
function steps(S,yaw,times,first=0,lat=.075){const out=[[],[]];times.forEach((t,n)=>{const i=(n+first)%2,nx=times[n+1]??t+.6,p=S(t+(nx-t)/2),y=yaw(t+.1)*D,s=i?1:-1;out[i].push({t,x:p[0]+Math.cos(y)*lat*s,z:p[1]-Math.sin(y)*lat*s,yaw:yaw(t+.1)})});return out}

/* posable figure, 1.70 m. Everything in root space. Index 0 = right side, 1 = left side.
   o={pel:[x,y,z],pq,cq:[pitch,yaw,roll] or quaternion,look:[x,y,z],lookAmt,hq,drop, feet:[{p,q,pole}],hands:[{p,pole,dir}]} */
function figure(k,name,hue,par){
 const root=k.group(name,par),m=k.color(hue),dk=k.color(new THREE.Color(hue).multiplyScalar(.5).getHex()),lt=k.color(new THREE.Color(hue).lerp(new THREE.Color(0xffffff),.22).getHex());
 const add=(g,mt,p,q=root)=>k.add(q,g,mt,...(p||[0,0,0]));
 const seg=(a,b,L)=>{const g=k.group('limb',root);add(new THREE.CylinderGeometry(b,a,L,20),m,[0,L/2,0],g);add(new THREE.SphereGeometry(a,18,14),m,null,g);add(new THREE.SphereGeometry(b,18,14),m,[0,L,0],g);g.L=L;return g};
 const put=(g,a,b)=>{const d=b.clone().sub(a);g.position.copy(a);g.scale.y=d.length()/g.L;g.quaternion.setFromUnitVectors(UP,d.normalize())};
 const ik=(a,b,l1,l2,pole)=>{const d=b.clone().sub(a);let L=d.length();const mx=(l1+l2)*.999,mn=Math.abs(l1-l2)+.05;if(L>mx){b=a.clone().addScaledVector(d,mx/L);L=mx}else if(L<mn){L=mn}d.normalize();const x=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(Math.max(0,l1*l1-x*x)),p=pole.clone().addScaledVector(d,-pole.dot(d)).normalize();return[a.clone().addScaledVector(d,x).addScaledVector(p,h),b]};
 const pelvis=k.group('pelvis',root),chest=k.group('chest',root),head=k.group('head',root),belly=add(new THREE.SphereGeometry(1,24,18),m);belly.scale.set(.142,.12,.105);
 add(new THREE.SphereGeometry(1,24,18),m,null,pelvis).scale.set(.16,.135,.112);
 k.lathe(chest,[[0,-.06],[.1,-.05],[.115,.02],[.112,.08],[.122,.17],[.133,.26],[.12,.34],[.075,.395],[.04,.42],[0,.425]],m).scale.set(1.2,1,.84);
 const yoke=add(new THREE.CapsuleGeometry(.055,.24,6,18),m,[0,.355,0],chest);yoke.rotation.z=Math.PI/2;add(new THREE.CylinderGeometry(.042,.05,.13,18),lt,[0,.45,.004],chest);
 add(new THREE.SphereGeometry(1,28,22),lt,null,head).scale.set(.074,.11,.09);add(new THREE.ConeGeometry(.017,.05,10),lt,[0,-.012,.09],head).rotation.x=-.25;
 const hg=k.group('hair',head);hg.position.set(0,.01,-.012);hg.scale.set(.0845,.111,.098);add(new THREE.SphereGeometry(1,28,22,0,Math.PI*2,0,1.6),dk,null,hg).rotation.x=-.62;add(new THREE.SphereGeometry(.045,16,12),dk,[0,.0,-.115],head);
 const TH=.41,SH=.40,UA=.275,FA=.25,legs=[0,1].map(()=>{const f=k.group('foot',root);add(new THREE.RoundedBoxGeometry(.08,.07,.235,3,.03),dk,[0,-.04,.05],f);return{t:seg(.075,.05,TH),s:seg(.05,.036,SH),f}}),
  arms=[0,1].map(i=>{const h=k.group('hand',root);add(new THREE.RoundedBoxGeometry(.075,.026,.15,3,.012),lt,[0,0,.06],h);add(new THREE.CapsuleGeometry(.011,.05,4,8),lt,[i?-.045:.045,0,.05],h).rotation.x=1.2;return{u:seg(.045,.036,UA),f:seg(.035,.026,FA),h}});
 root.pose=o=>{const pel=V(...o.pel),Qp=E3(o.pq),Qc=E3(o.cq||o.pq),X=(q,x,y,z)=>V(x,y,z).applyQuaternion(q),C=pel.clone().add(X(Qp,0,.085,0));
  pelvis.position.copy(pel);pelvis.quaternion.copy(Qp);chest.position.copy(C);chest.quaternion.copy(Qc);belly.position.copy(pel).add(C).multiplyScalar(.5);belly.quaternion.copy(Qp).slerp(Qc,.5);
  const dr=o.drop||0;yoke.position.y=.355-dr;const N=C.clone().add(X(Qc,0,.5-dr*.35,.012)),sh=[-1,1].map(s=>C.clone().add(X(Qc,s*.165,.352-dr,0)));
  let Qh;if(o.hq)Qh=E3(o.hq);else{const ahead=X(Qc,0,0,1);if(!o.keepPitch)ahead.y=0;ahead.normalize();const hp=N.clone().add(V(0,.1,0));if(o.look)ahead.lerp(V(...o.look).sub(hp).normalize(),o.lookAmt??1).normalize();Qh=new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.asin(clamp(ahead.y,-.85,.6)),Math.atan2(ahead.x,ahead.z),(o.tilt||0)*D,'YXZ'))}
  head.quaternion.copy(Qh);head.position.copy(N).add(X(Qh,0,.095,.012));
  const J={pel,Qp,C,Qc,N,Qh,head:head.position.clone(),sh,hip:[],kn:[],an:[],el:[],wr:[],hand:[],err:[]};
  [0,1].forEach(i=>{const s=i?1:-1,h=pel.clone().add(X(Qp,s*.085,-.03,0)),f=o.feet[i],[kn,e]=ik(h,V(...f.p),TH,SH,V(...f.pole));put(legs[i].t,h,kn);put(legs[i].s,kn,e);legs[i].f.position.copy(e);legs[i].f.quaternion.copy(E3(f.q));J.hip[i]=h;J.kn[i]=kn;J.an[i]=e;J.err[i]=e.distanceTo(V(...f.p))});
  [0,1].forEach(i=>{const a=o.hands[i],pole=V(...a.pole),palm=V(...a.p);let w=palm.clone(),r;for(let n=0;n<4;n++){r=ik(sh[i],w,UA,FA,pole);const d=a.dir?V(...a.dir).normalize():r[1].clone().sub(r[0]).normalize();w=palm.clone().addScaledVector(d,-.07);J.d=d}
   const[el,wr]=ik(sh[i],w,UA,FA,pole),d=J.d;put(arms[i].u,sh[i],el);put(arms[i].f,el,wr);arms[i].h.position.copy(wr);const side=V().crossVectors(UP,d);if(side.lengthSq()<.02)side.set(1,0,0).applyQuaternion(Qc);side.normalize();arms[i].h.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(side,V().crossVectors(d,side),d));J.el[i]=el;J.wr[i]=wr;J.hand[i]=wr.clone().addScaledVector(d,.07);J.err[i+2]=wr.distanceTo(w)});
  root.J=J;return J};
 return root}

/* standing and walking body for the woman. hands override: {p,pole,dir,w} with w 0..1 */
function walkPose(fig,{t,gait,at,yaw,walk=1,lean=0,look,lookAmt=0,tilt=0,drop=0,hands=[{},{}],pelY,feet,twist=0,roll=0,armOut=.06,cap=.9}){
 const y=yaw*D,fw=V(Math.sin(y),0,Math.cos(y)),rt=V(-Math.cos(y),0,Math.sin(y)),ft=feet||[0,1].map(i=>{const f=gait.foot(i,t);return{p:[f.p.x,f.p.y+Math.max(0,f.pitch)*.09,f.p.z],q:[f.pitch/D,f.yaw/D,0],pole:[Math.sin(f.yaw),.05,Math.cos(f.yaw)]}});
 const fwd=i=>(ft[i].p[0]-at[0])*fw.x+(ft[i].p[2]-at[1])*fw.z,rel=[fwd(0),fwd(1)],reach=i=>{const s=i?1:-1,hx=at[0]-rt.x*s*.085,hz=at[1]-rt.z*s*.085,h=Math.hypot(ft[i].p[0]-hx,ft[i].p[2]-hz);return ft[i].p[1]+Math.sqrt(Math.max(.01,.8*.8-h*h))+.03};
 const a=reach(0),b=reach(1),soft=-Math.log(Math.exp(-a*130)+Math.exp(-b*130)+Math.exp(-cap*130))/130,py=Math.min(pelY??9,soft),tw=clamp((rel[1]-rel[0])*20,-7,7)*walk;
 const pq=[lean*.4,yaw+tw,0],cq=[lean+2.5*walk,yaw-tw+twist,roll],C=V(at[0],py,at[1]).add(V(0,.085,0).applyQuaternion(E3(pq))),Q=E3(cq);
 const hs=[0,1].map(i=>{const s=i?1:-1,sh=C.clone().add(V(s*.165,.352-drop,0).applyQuaternion(Q)),free=sh.clone().add(V(0,-.55,0)).addScaledVector(fw,.05+clamp(rel[1-i],-.35,.35)*.5*walk).addScaledVector(rt,-s*armOut),o=hands[i]||{},w=o.w||0,p0=fw.clone().multiplyScalar(-1).add(V(0,-.15,0)).addScaledVector(rt,-s*.25);
  if(!w)return{p:free.toArray(),pole:p0.toArray()};const p=free.lerp(V(...o.p),w).addScaledVector(fw,.1*Math.sin(Math.PI*w)*(o.arc??1));const pl=p0.lerp(V(...(o.pole||[0,-1,0])),w);return{p:p.toArray(),pole:pl.toArray()}});
 return fig.pose({pel:[at[0],py,at[1]],pq,cq,look,lookAmt,tilt,drop,feet:ft,hands:hs})}

// ================= 4. TRAIN =================
/* one carriage. 18 x 2.8 x 2.5 m inside. Same layout in every season. */
function carriage(k,par,x0,M,{skylight,floorWin,openDoor,solids,rear=-9,door=DOOR}={}){
 const g=k.group('carriage',par);g.position.x=x0;const B=(mat,x0,x1,y0,y1,z0,z1,tag)=>{if(x1-x0<1e-4||y1-y0<1e-4||z1-z0<1e-4)return;k.box(g,x1-x0,y1-y0,z1-z0,mat,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2);if(solids&&tag)solids.push([tag,x0,x1,y0,y1,z0,z1])};
 B(M.floor,rear,9,-.1,0,-1.5,1.5,'floor');B(M.ext,rear,9,-.55,-.1,-1.42,1.42);for(const x of[-7,-5.6,5.6,7])for(const z of[-1.1,1.1]){const w=k.cyl(g,.36,.36,.14,M.dark,x,-.82,z,24);w.rotation.x=Math.PI/2}
 for(const s of[-1,1]){const W=(x0,x1,y0,y1)=>{const a=s>0?[1.4,1.45]:[-1.45,-1.4],b=s>0?[1.45,1.5]:[-1.5,-1.45];B(M.int,x0,x1,y0,y1,...a,'wall');B(M.ext,x0,x1,y0,y1,...b,'wall')};
  const op=[[door,door===DOOR?.9:.8,0,2,'door'],...[-6,-4,-2,0,2,4,6].map(x=>s>0&&x===floorWin?[x,.9,0,2,'fwin']:[x,1.1,.9,1.9,'win']),[-DOOR,.9,0,2,'door']];let c=rear;
  for(const[x,w,y0,y1,kind]of op){W(c,x-w/2,0,2.5);W(x-w/2,x+w/2,0,y0);W(x-w/2,x+w/2,y1,2.5);c=x+w/2;
   if(kind==='door'&&!(openDoor&&s>0&&x===door))B(M.dark,x-w/2,x+w/2,y0,y1,s>0?1.42:-1.48,s>0?1.48:-1.42,'wall');
   const z=s*1.505,q=.045;for(const[a,b,e,f]of[[x-w/2-q,x-w/2,y0-(y0?q:0),y1+q],[x+w/2,x+w/2+q,y0-(y0?q:0),y1+q],[x-w/2,x+w/2,y1,y1+q],...(y0?[[x-w/2,x+w/2,y0-q,y0]]:[])])B(M.dark,a,b,e,f,z-.01,z+.01)}
  W(c,9,0,2.5);
  for(const x of[-7,-5,-3,-1,1,3,5,7]){B(M.back,x-.05,x+.05,0,1.1,s>0?.4:-1.39,s>0?1.39:-.4,'back');}
  for(const x of[-6,-4,-2,0,2,4,6])for(const e of[-1,1]){const a=x+e*.45,b=x+e*.95;B(M.seat,Math.min(a,b),Math.max(a,b),.36,.45,s>0?.4:-1.39,s>0?1.39:-.4,'seat');B(M.dark,x+e*.8-.06,x+e*.8+.06,0,.36,s*.9-.35,s*.9+.35,'leg')}}
 if(skylight){const[x,z,w]=skylight;B(M.roof,-9,x-w/2,2.5,2.6,-1.5,1.5,'roof');B(M.roof,x+w/2,9,2.5,2.6,-1.5,1.5,'roof');B(M.roof,x-w/2,x+w/2,2.5,2.6,-1.5,z-w/2,'roof');B(M.roof,x-w/2,x+w/2,2.5,2.6,z+w/2,1.5,'roof');
  for(const[a,b,c,d]of[[x-w/2-.06,x-w/2,z-w/2-.06,z+w/2+.06],[x+w/2,x+w/2+.06,z-w/2-.06,z+w/2+.06],[x-w/2,x+w/2,z-w/2-.06,z-w/2],[x-w/2,x+w/2,z+w/2,z+w/2+.06]])B(M.dark,a,b,2.6,2.63,c,d)}
 else B(M.roof,rear,9,2.5,2.6,-1.5,1.5,'roof');
 for(const s of[-1,1]){const a=s>0?8.95:rear,b=s>0?9:rear+.05;B(M.int,a,b,0,2.5,-1.4,-.42,'wall');B(M.int,a,b,0,2.5,.42,1.4,'wall');B(M.int,a,b,2.05,2.5,-.42,.42,'wall');B(M.dark,s>0?8.96:rear+.01,s>0?8.99:rear+.04,0,2.05,-.42,.42,'wall')}
 return g}

// ================= 5. SCENE =================
defineScene({name:'last-train-2026_v02',width:720,height:1280,duration:30,lens:24,cuts:CUT,hiddenCuts:CUT,clearance:.1,fog:[14,60],
 track:['WOMAN','COAT','AUTUMN_SELF','SUMMER_SELF','WINTER_SELF','LEAF','LINEN','SNOWFLAKE','HEADPHONES'],
build(k){
 const scene=k.group('ALL').parent;let hemi,sun;scene.traverse(o=>{if(o.isHemisphereLight)hemi=o;if(o.isDirectionalLight)sun=o});
 const flat=(c,o={})=>new THREE.MeshBasicMaterial({color:c,fog:false,side:THREE.DoubleSide,...o}),basic=c=>new THREE.MeshBasicMaterial({color:c}),noSh=g=>{g.traverse(o=>{o.castShadow=false;o.receiveShadow=false});return g};
 // season tints. Kept close to grey on purpose
 const tint=(ext,int,floor,seat,back,dark,roof)=>({ext:k.color(ext),int:k.color(int),floor:k.color(floor),seat:k.color(seat),back:k.color(back),dark:k.color(dark),roof:k.color(roof)});
 const LOOK={A:{bg:0x3a4048,fog:[12,46],hemi:.95,sun:.5},B:{bg:0xc4bbae,fog:[16,52],hemi:1.9,sun:1.9},C:{bg:0xd6c9a6,fog:[18,62],hemi:1.9,sun:2.2},D:{bg:0xb9c1cb,fog:[14,50],hemi:1.9,sun:1.5},E:{bg:0xcbc2c6,fog:[24,90],hemi:1.7,sun:2.1}};
 const sets=Object.fromEntries('ABCDE'.split('').map(n=>[n,k.group('SET_'+n)])),solids={A:[],B:[],C:[],D:[],E:[]},movers={A:[],B:[],C:[],D:[],E:[]};
 const slide=(s,o,x,span)=>movers[s].push([o,x,span]);

 // A. night. The bright train is the reflection. The real one fades up from the night as we roll, so only the reflection reads first
 const glow=(c,e)=>{const m=k.color(c);m.emissive=new THREE.Color(e);return m},MA={ext:k.color(0x6a727d),int:glow(0xc9bfa8,0x8f8263),floor:glow(0x8d8a84,0x3c382f),seat:glow(0x98938a,0x3c382f),back:glow(0x8c877e,0x38342c),dark:k.color(0x2a2e34),roof:k.color(0x565d67)};
 const refl=k.group('REFLECTION',sets.A);refl.scale.y=-1;refl.position.y=-2.4;for(const x of[-18.4,0,18.4])carriage(k,refl,x,MA);noSh(refl);
 const nightC=new THREE.Color(LOOK.A.bg),MR=Object.fromEntries(['ext','int','floor','seat','back','dark','roof'].map(n=>[n,basic(LOOK.A.bg)])),realTo={ext:0x4c545f,int:0x8d8776,floor:0x6d6a62,seat:0x706c62,back:0x6a665c,dark:0x23272d,roof:0x434a54};
 const real=k.group('REAL_TRAIN',sets.A);for(const x of[-18.4,0,18.4])carriage(k,real,x,MR);noSh(real);
 const nightWater=k.floor(sets.A,140,140,new THREE.MeshBasicMaterial({color:0x525d6a,transparent:true,opacity:.3,side:THREE.DoubleSide,depthWrite:false}));nightWater.position.y=-1.2;
 for(let i=0;i<46;i++){const z=[-22,-15,-11,-8,-6,-4.6,-3.3,2.4,3,3.7,4.5,5.3][i%12]+hash(i)*.5,o=k.add(sets.A,new THREE.PlaneGeometry(1+hash(i+50)*2.2,.035+.02*hash(i+9)),basic(0x8290a0),0,-1.2,z,false);o.rotation.x=-Math.PI/2;o.material.side=THREE.DoubleSide;slide('A',o,hash(i+99)*60,60)}
 for(let i=0;i<7;i++)for(const s of[1,-1]){const g=k.group('post',sets.A);k.box(g,.16,6,.16,basic(s>0?0x555e69:0x68727e),0,-1.2+s*3,-5.5,false);k.box(g,1.4,.1,.1,basic(s>0?0x555e69:0x68727e),0,-1.2+s*5.4,-5.5,false);slide('A',g,i*9,63)}

 // B. autumn
 const MB=tint(0x9d968b,0xb8b0a4,0x8f8a82,0xa39b8f,0x958d82,0x58544d,0xa9a297);carriage(k,sets.B,0,MB,{solids:solids.B});
 k.floor(sets.B,200,120,k.color(0xa89d8b)).position.y=-1.2;
 for(let i=0;i<36;i++){const s=i%2?1:-1,z=s*(6.5+hash(i)*13),h=4+hash(i+7)*3,g=k.group('tree',sets.B);g.position.z=z;k.box(g,.28,h,.28,k.mat.mid,0,h/2-1.2,0,false);k.rbox(g,2+hash(i+3)*1.6,2.2+hash(i+5)*1.4,2,k.color(i%3?0xa8977f:0x9b8d79),0,h-.6,0,.4);slide('B',g,i*3.1,90)}
 const dull=[0x9c8b73,0x8f7f6a,0xa89a83].map(c=>flat(c,{fog:true})),leafCards=[];for(let i=0;i<46;i++){const o=k.add(sets.B,new THREE.PlaneGeometry(.09,.07),dull[i%3],0,0,0,false);leafCards.push(o)}

 // C. gold sea, water .12 above the floor inside and out
 const MC=tint(0xa8a08c,0xbdb49d,0x999079,0xaea48c,0xa0967f,0x625c4e,0xb3aa94);carriage(k,sets.C,0,MC,{floorWin:XF,solids:solids.C});for(const x of[-18.4,18.4,36.8])carriage(k,sets.C,x,MC);
 const sea=k.floor(sets.C,220,220,new THREE.MeshStandardMaterial({color:0xc2b07f,roughness:.5,transparent:true,opacity:.72,depthWrite:false}));sea.position.y=.12;k.floor(sets.C,220,220,k.color(0x9c916f)).position.y=-1.2;
 for(let i=0;i<90;i++){const z=(i%2?1:-1)*(1.9+Math.pow(hash(i),1.6)*22),o=k.add(sets.C,new THREE.PlaneGeometry(.8+hash(i+50)*2,.03+.03*hash(i+9)),basic(i%3?0xe3d5a8:0xa99a6e),0,.125,z,false);o.rotation.x=-Math.PI/2;slide('C',o,hash(i+99)*80,80)}
 for(let i=0;i<8;i++)for(const s of[-1,1]){const g=k.group('post',sets.C);k.box(g,.18,6,.18,k.mat.mid,0,2.6,s*9,false);k.box(g,.1,.1,1.5,k.mat.mid,0,5.2,s*9,false);slide('C',g,i*11+(s>0?4:0),88)}

 // D. winter
 const SKY=[XG-.3,-.2,1.2],MD=tint(0x929aa4,0xaeb5be,0x868d96,0x9aa2ac,0x8c949e,0x4f565f,0xc6cdd6);carriage(k,sets.D,0,MD,{skylight:SKY,solids:solids.D});for(const x of[-18.4,18.4])carriage(k,sets.D,x,MD);
 k.floor(sets.D,200,120,k.color(0xc4cbd3)).position.y=-1.2;
 for(let i=0;i<14;i++)k.rbox(sets.D,.7+hash(i)*1.2,.05,.5+hash(i+4)*.6,k.color(0xd8dee5),[-8.2,-7.6,-5,-4.4,-3.2,-2.4,-1,0,1.4,2.6,-8.4,-5.1,-4,-7.7][i],2.61,[-.9,.7,-.8,.8,-.2,.9,-.7,.5,-.3,.4,.1,1,.2,-1.1][i],.02);
 for(let i=0;i<70;i++){const s=i%2?1:-1,z=s*(2.6+hash(i)*14),o=k.box(sets.D,.5+hash(i+3)*2.4,.06+hash(i+8)*.25,.2+hash(i+6)*.7,k.color(i%4?0xadb5bf:0xd5dbe2),0,-1.17,z,false);slide('D',o,hash(i+20)*70,70)}
 for(let i=0;i<24;i++){const s=i%2?1:-1,h=3.4+hash(i)*2.5,g=k.group('tree',sets.D);g.position.z=s*(5.5+hash(i+4)*10);k.box(g,.2,h,.2,k.mat.mid,0,h/2-1.2,0,false);k.box(g,1.5,.1,.1,k.mat.mid,0,h-2,0,false);slide('D',g,i*3.7,90)}
 const flakeMat=flat(0xe9eef4,{fog:true}),snow=[];for(let i=0;i<150;i++)snow.push(k.add(sets.D,new THREE.CircleGeometry(.007+.007*hash(i+2),8),flakeMat,0,0,0,false));

 // E. dawn platform. The train is a group so it can leave
 const trainE=k.group('TRAIN_E',sets.E),ME=tint(0x938d92,0xaea7aa,0x857f83,0x9c9599,0x8f888c,0x4f4a4e,0xaaa3a7);carriage(k,trainE,0,ME,{openDoor:true,solids:solids.E,rear:REAR,door:DOOR2});carriage(k,trainE,18.4,ME);
 k.box(sets.E,80,1.2,26,k.color(0xa9a2a4),0,-.6,1.58+13);k.box(sets.E,80,.012,.3,k.color(0xc3bcbd),0,.004,2.1,false);for(let i=-16;i<=16;i++)k.box(sets.E,.02,.006,24,k.color(0x958e91),i*2.4+.5,.002,13.6,false);
 k.floor(sets.E,240,160,k.color(0x9f989c),0,-60).position.y=-1.25;for(const z of[-.72,.72])k.box(sets.E,80,.1,.08,k.mat.deep,0,-1.2,z,false);for(let i=0;i<50;i++)k.box(sets.E,.22,.06,2.3,k.mat.mid,-30+i*1.2,-1.24,0,false);
 const pane=k.add(trainE,new THREE.PlaneGeometry(1.1,1),flat(HUES.fog,{transparent:true}),XG,1.4,1.45,false);pane.receiveShadow=false;pane.name='FOGGED_PANE';

 // ---------- people ----------
 const wG=k.group('WINTER_ROOT'),woman=figure(k,'WOMAN',HUES.woman),autumn=figure(k,'AUTUMN_SELF',HUES.autumn),summer=figure(k,'SUMMER_SELF',HUES.summer),winter=figure(k,'WINTER_SELF',HUES.winter,wG);
 {const x=XE-.6;autumn.pose({pel:[x,.565,1.06],pq:[-8,90,9],cq:[-3,86,17],hq:[8,72,25],feet:[{p:[x+.43,.08,.98],q:[0,90,0],pole:[1,.6,0]},{p:[x+.38,.08,1.18],q:[0,90,0],pole:[1,.6,0]}],hands:[{p:[x+.3,.64,1.0],pole:[-1,-.4,-.6]},{p:[x+.27,.64,1.14],pole:[-1,-.4,.3]}]})}
 {const x=XF+.7;summer.pose({pel:[x,.565,-1.13],pq:[-14,0,0],cq:[-6,-6,0],hq:[4,-58,0],feet:[{p:[x-.09,.525,-.6],q:[0,-4,0],pole:[-.12,1,.1]},{p:[x+.09,.525,-.64],q:[0,4,0],pole:[.12,1,.1]}],hands:[{p:[x-.05,.76,-.7],pole:[-1,-.5,0]},{p:[x+.06,.75,-.7],pole:[1,-.5,0]}]})}
 const faceOf=(f,hue)=>{const h=f.children.find(o=>o.name==='head'),m=basic(hue),g=k.group('face',h),lids=k.group('lids',g),eyes=k.group('eyes',g);for(const q of[-1,1]){const a=k.box(lids,.03,.006,.006,m,q*.031,.008,.0845,false);a.rotation.set(0,q*.38,q*-.18);k.add(eyes,new THREE.SphereGeometry(.0105,14,10),m,q*.031,.012,.0815,false);const b=k.box(eyes,.03,.005,.006,m,q*.032,.036,.0815,false);b.rotation.set(0,q*.38,q*-.1)}k.box(g,.03,.006,.006,m,0,-.052,.0785,false);return{g,lids,eyes}},faceW=faceOf(woman,0x142a55),faceG=faceOf(winter,0x2e1550);
 // sleeping self: on her side on the bench, head at the aisle end, face to -x
 const SL={pel:[-5.27,.65,-1.13],Yp:[.3,.12,.95],Yc:[-.36,-.02,.93]},frame=(Y,up)=>{const y=V(...Y).normalize(),x=V(...up).negate();x.addScaledVector(y,-x.dot(y)).normalize();return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,V().crossVectors(x,y)))};
 const sleepQ={p:frame(SL.Yp,[.12,1,0]),c:frame(SL.Yc,[.1,1,0]),h:frame([-.42,-.24,.88],[.12,1,0])},sleepFeet=[{p:[-5.36,.66,-1.28],q:frame([-.2,0,-.98],[0,1,0]),pole:[-1,.1,.5]},{p:[-5.42,.52,-1.31],q:frame([-.2,0,-.98],[0,1,0]),pole:[-1,-.05,.45]}];
 const sleep=(r,look)=>{ // r 0 asleep, 1 pushed up on one arm and looking out
  const up=ease(r,0,1),cq=sleepQ.c.clone().slerp(E3([6,-24,17]),up),pq=sleepQ.p.clone().slerp(E3([-4,-50,6]),up*.8),hqAwake=()=>{const h=winter.J.head,d=V(...look).sub(h).normalize();return new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.asin(clamp(d.y,-.5,.5)),Math.atan2(d.x,d.z),0,'YXZ'))};
  const o={pel:[mix(-5.27,-5.33,up),mix(.65,.585,up),mix(-1.13,-1.0,up)],pq,cq,hq:sleepQ.h,feet:sleepFeet,hands:[{p:V(-5.6,.53,-.8).lerp(V(-5.4,.93,-.78),up).toArray(),pole:[-.25,.1,-1]},{p:V(-5.49,.495,-.57).lerp(V(-5.24,.5,-.62),up).toArray(),pole:[-.9,-.1,-.4],dir:r>0?undefined:[.1,.02,1]}]};
  winter.pose(o);if(r>0){const c=winter.J;o.hands[0].p=V(...o.hands[0].p).lerp(V(-.02,.27,.17).applyQuaternion(c.Qc).add(c.C),up).toArray();o.hq=sleepQ.h.clone().slerp(E3([8,-20,-6]),ease(r,0,.75)).slerp(hqAwake(),ease(r,.3,1));winter.pose(o)}return winter.J};
 const J0=sleep(0,[0,0,0]),turnQ=(()=>{const Y=V(.45,.16,.87).normalize(),Z=V(-.84,.26,.42);Z.addScaledVector(Y,-Z.dot(Y)).normalize();return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V().crossVectors(Y,Z),Y,Z))})();
 const settle=t=>{const e=ease(t,16.5,18.1);winter.pose({pel:SL.pel,pq:sleepQ.p,cq:sleepQ.c,hq:sleepQ.h.clone().slerp(turnQ,e),feet:sleepFeet,hands:[{p:[-5.6,.53,-.8],pole:[-.25,.1,-1]},{p:[-5.49,mix(.495,.5,e),-.57],pole:[-.9,-.1,-.4],dir:[.1,.02,1]}]});return winter.J};
 // beat 2: r 0 asleep against the window, 1 sitting up. Local to the train
 const atGlass=(r,look,gaze)=>{const u=ease(r,0,1),o={pel:[-5.62,.56,mix(.86,.93,u)],pq:[mix(12,2,u),mix(-25,-48,u),4],cq:[mix(43,8,u),mix(-14,-34,u),mix(12,9,u)],feet:[{p:[-5.98,.08,.8],q:[0,-80,0],pole:[-1,.5,0]},{p:[-5.98,.08,1.0],q:[0,-80,0],pole:[-1,.5,0]}],hands:[{p:[-5.7,.95,1.27],pole:[-.3,-1,0]},{p:[-5.86,.93,1.29],pole:[.2,-1,0]}]};
  const slumpQ=E3([14,-8,58]);o.hq=slumpQ;winter.pose(o);const c=winter.J,at=(x,y,z)=>V(x,y,z).applyQuaternion(c.Qc).add(c.C);o.hands[0].p=V(...o.hands[0].p).lerp(at(-.03,.24,.18),u).toArray();o.hands[1].p=V(...o.hands[1].p).lerp(at(.03,.14,.18),u).toArray();o.hq=slumpQ.slerp(E3([4,-34,4]),u);
  const d=V(...look).sub(c.head).normalize(),aw=new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.asin(clamp(d.y,-.5,.5)),Math.atan2(d.x,d.z),0,'YXZ'));o.hq=o.hq.clone().slerp(aw,gaze);winter.pose(o);return winter.J};
 // surface the laid coat rests on: highest point of her body, softened
 const balls=[];{const L=(a,b,r1,r2)=>{for(let i=0;i<=10;i++){const p=a.clone().lerp(b,i/10);balls.push([p.x,p.y,p.z,mix(r1,r2,i/10)])}};L(J0.pel,J0.C.clone().add(V(0,.1,0).applyQuaternion(J0.Qc)),.17,.15);L(J0.C,J0.C.clone().add(V(0,.35,0).applyQuaternion(J0.Qc)),.15,.12);L(J0.sh[0],J0.sh[1],.07,.07);L(J0.C.clone().add(V(0,.38,0).applyQuaternion(J0.Qc)),J0.N,.07,.05);for(const i of[0,1]){L(J0.hip[i],J0.kn[i],.09,.065);L(J0.kn[i],J0.an[i],.065,.05);L(J0.sh[i],J0.el[i],.075,.07);L(J0.el[i],J0.wr[i],.07,.055)}}
 const top=(x,z)=>{let h=.45;for(const[a,b,c,r]of balls){const q=r*r-(x-a)**2-(z-c)**2;if(q>0)h=Math.max(h,b+Math.sqrt(q))}return h},NX=44,NZ=48,HM=[];for(let j=0;j<=NZ;j++)for(let i=0;i<=NX;i++)HM.push(top(-5.85+i*.02,-1.45+j*.02));
 for(let n=0;n<3;n++){const c=HM.slice();for(let j=1;j<NZ;j++)for(let i=1;i<NX;i++){const q=j*(NX+1)+i;HM[q]=Math.max(top(-5.85+i*.02,-1.45+j*.02),(c[q]*2+c[q-1]+c[q+1]+c[q-NX-1]+c[q+NX+1])/6)}}
 const hm=(x,z)=>{const a=clamp((x+5.85)/.02,0,NX-.001),b=clamp((z+1.45)/.02,0,NZ-.001),i=Math.floor(a),j=Math.floor(b),f=a-i,g=b-j,q=j*(NX+1)+i;return mix(mix(HM[q],HM[q+1],f),mix(HM[q+NX+1],HM[q+NX+2],f),g)};

 // ---------- coat ----------
 const coatG=k.group('COAT'),cm=k.color(HUES.coat),NU=44,NVv=34,body=k.sheet('coat_body',{nu:NU,nv:NVv,mat:cm,par:coatG}),sleeves=[0,1].map(i=>k.sheet('coat_sleeve'+i,{nu:16,nv:24,mat:cm,par:coatG})),collar=k.sheet('coat_collar',{nu:30,nv:3,mat:k.color(0xc85f0e),par:coatG});
 const button=k.add(k.group('coat_button',coatG),new THREE.SphereGeometry(.016,12,10),k.color(0x7a3a08));
 /* worn coat: rings round chest, hips and legs. open 0 closed .. 1 lapels apart */
 const worn=(J,yaw,open,fl=.014,wide=1)=>{const fw=V(Math.sin(yaw*D),0,Math.cos(yaw*D)),lf=V(Math.cos(yaw*D),0,-Math.sin(yaw*D));
  const ring=[[0,.44,.07,.068],[.035,.425,.11,.082],[.075,.405,.175,.1],[.12,.35,.205,.122],[.19,.26,.192,.144],[.28,.15,.176,.142],[.4,.02,.172,.138]];
  const legAt=y=>{let a=9,b=-9,l=0;for(const i of[0,1]){const P=[J.hip[i],J.kn[i],J.an[i]];for(let q=0;q<2;q++){const A=P[q],B=P[q+1],hi=Math.max(A.y,B.y),lo=Math.min(A.y,B.y);if(y<=hi&&y>=lo&&hi-lo>1e-4){const p=A.clone().lerp(B,(A.y-y)/(A.y-B.y)).sub(J.pel),f=p.dot(fw);a=Math.min(a,f);b=Math.max(b,f);l=Math.max(l,Math.abs(p.dot(lf)))}}}return a>5?[0,0,.1]:[Math.max(a,-.2),b,l]};
  const S=[];for(let i=0;i<=10;i++){const s=i/10,y=J.pel.y+.02-s*.58,q=legAt(Math.max(y,.07));S.push({y:Math.max(fl,y),f:(q[0]+q[1])/2,b:Math.max(.142+.035*s,(q[1]-q[0])/2+.125),a:Math.max(.18+.05*s,q[2]+.1)})}
  for(let n=0;n<2;n++)for(let i=1;i<10;i++)for(const m of['f','b','a'])S[i][m]=(S[i-1][m]+2*S[i][m]+S[i+1][m])/4;
  return(u,v)=>{const gap=mix(-.012,.16,open),ph=(u-.5)*2*Math.PI*(1-gap),sx=Math.sin(ph),cz=-Math.cos(ph),out=1+.10*open;
   const up=w=>{let i=0;while(i<ring.length-2&&w>ring[i+1][0])i++;const A=ring[i],B=ring[i+1],e=clamp((w-A[0])/(B[0]-A[0])),h=mix(A[1],B[1],e),a=mix(A[2],B[2],e)*out*mix(1,wide,clamp(w/.1)),b=mix(A[3],B[3],e)*out*mix(1,wide,.75*clamp(w/.1));return V(sx*a,h,cz*b).applyQuaternion(J.Qc).add(J.C)};
   const dn=s=>{const w=clamp(s)*10,i=Math.min(9,Math.floor(w)),e=w-i,A=S[i],B=S[i+1],f=mix(A.f,B.f,e),b=mix(A.b,B.b,e)*out,a=mix(A.a,B.a,e)*out*wide;return J.pel.clone().setY(mix(A.y,B.y,e)).addScaledVector(fw,f+cz*b).addScaledVector(lf,sx*a)};
   const w=ease(v,.36,.5);return w<=0?up(v):w>=1?dn((v-.4)/.6):up(Math.min(v,.42)).lerp(dn((v-.4)/.6),w)}};
 const laid=(u,v)=>{const s=u*1.0,hang=.17;let x,y;const z=mix(-.615,-1.36,v)+.015*Math.sin(u*9)*v,x0=-5.6-.16*Math.exp(-(((z+.98)/.17)**2));if(s<hang){x=x0-.02*Math.sin(s*14);y=hm(x0+.02,z)-.02-(hang-s)*mix(.45,1,ease(v,0,.35))}else{x=mix(x0,-5.085,Math.pow((s-hang)/(1-hang),.93));y=hm(x,z)}y=Math.max(mix(Math.min(y,.7),y,ease(v,0,.09)),s<hang?0:top(x,z)+.012);return V(x,y+.022+.006*Math.sin(u*31+v*7),z-.3*ease(u,.5,.85)*(1-ease(v,0,.35)))};
 const AX=[-6.0,-.58],GR=[.2,.03],GL=[.66,.03];      // grip points on the coat, right and left hand
 const held=(u,v)=>{const R=V(-5.64,.95,-.38),L=V(-5.4,.98,-.74),w=(u-GR[0])/(GL[0]-GR[0]),p=R.clone().lerp(L,mix(w,w*w*.35+w*.65,.5));p.y-=.09*Math.sin(Math.PI*clamp(w))+.18*Math.max(0,w-1)+.12*Math.max(0,-w)*3;return p.add(V(.16*v,-.3*v*v-.02+.05*Math.sin(v*5+u*6)*v,-.5*v))};
 const grip=(f,uv,to,w)=>{if(!w)return f;const d=to.clone().sub(f(...uv)).multiplyScalar(w);return(u,v)=>f(u,v).addScaledVector(d,Math.exp(-((u-uv[0])**2/.03+(v-uv[1])**2/.06)))};
 const offBlend=(W,t)=>(u,v)=>{const e0=clamp((t-20.28-.08*(1-u))/(.82-.02*(1-u)+.05*v)),e=e0*e0*(3-2*e0);if(e<=0)return W(u,v);const M=held(u,v);if(e>=1)return M;const w=W(u,v),aW=u*360*D,rW=Math.hypot(w.x-AX[0],w.z-AX[1]),dx=M.x-AX[0],dz=M.z-AX[1],aM=Math.atan2(dz,dx),rM=Math.hypot(dx,dz);
   const aReal=Math.atan2(w.z-AX[1],w.x-AX[0]);let aU=aReal;while(aU<aW-Math.PI)aU+=2*Math.PI;while(aU>aW+Math.PI)aU-=2*Math.PI;const a=mix(aU,aM,e),r=mix(rW,rM,e)+(.12+.14*ease(u,.1,.5))*Math.sin(Math.PI*e);return V(AX[0]+Math.cos(a)*r,mix(w.y,M.y,e)+.05*Math.sin(Math.PI*e),AX[1]+Math.sin(a)*r)};

 // v02: she stands on her knees on the seat behind, coat goes round her far side, over the seat back and down
 const KX=[-4.7,-.85],HL=[.42,.04],HR=[.42,.6],HA=[.12,.05],overBack=p=>{if(p.x>-5.09&&p.x<-4.9&&p.y<1.125&&p.z<-.37)p.y=1.125;return p};
 const held2=(u,v)=>{const q=(HL[0]-u),z=mix(-.625,-1.36,v),w=.018*Math.sin(v*16+u*4);return u<HL[0]?V(-5.33-.13*Math.sin(q*3.4)+w,1.27-q*.92-.03*Math.sin(Math.PI*v),z):V(mix(-5.33,-5.095,-q/.58)+w*.4,1.27-.1*Math.pow(-q/.58,2)-.03*Math.sin(Math.PI*v),z)};
 const off2=(W,t)=>(u,v)=>{const e0=clamp((t-20.3-.06*(1-u))/(.76+.04*v)),e=e0*e0*(3-2*e0);if(e<=0)return W(u,v);const M=held2(u,v);if(e>=1)return M;const w=W(u,v),aW=(180+u*360)*D,near=(a,b)=>{while(a<b-Math.PI)a+=2*Math.PI;while(a>b+Math.PI)a-=2*Math.PI;return a};
   const a0=near(Math.atan2(w.z-KX[1],w.x-KX[0]),aW),a1=near(Math.atan2(M.z-KX[1],M.x-KX[0]),Math.PI),rW=Math.hypot(w.x-KX[0],w.z-KX[1]),rM=Math.hypot(M.x-KX[0],M.z-KX[1]),b=Math.sin(Math.PI*e),a=mix(a0,a1,e),rr=mix(rW,rM,e)+(.08+.12*ease(u,.1,.5)+.09*(1-ease(v,0,.3)))*b;const o=V(KX[0]+Math.cos(a)*rr,mix(w.y,M.y,e)+(.0+.36*v)*b,KX[1]+Math.sin(a)*rr);if(o.x<-4.9)o.y=Math.max(o.y,mix(1.13,M.y,ease(e,.75,1)));return overBack(o)};
 const lay2=t=>(u,v)=>{const e=ease(t,21.12+.1*v,22+.12*v),M=held2(u,v);if(e<=0)return M;const L=laid(u,v);return e>=1?L:M.lerp(L,e).add(V(0,.05*Math.sin(Math.PI*e)*v,0))};
 const layBlend=t=>(u,v)=>{const e=ease(t,21.15+.12*(1-v),22+.14*(1-v)),M=held(u,v);if(e<=0)return M;const L=laid(u,v);return e>=1?L:M.lerp(L,e).add(V(0,.07*Math.sin(Math.PI*e),0))};
 const sleeveWorn=(J,i,s,a)=>{const A=J.sh[i],B=J.el[i],C=J.wr[i],q=clamp((s-.18)/.82),dU=B.clone().sub(A).normalize(),cap=s<.18?s/.18*Math.PI/2:0,p=s<.18?A.clone().addScaledVector(dU,-.076*Math.cos(cap)):q<.5?A.clone().lerp(B,q*2):B.clone().lerp(C,(q-.5)*1.84),d=q<.5?dU:C.clone().sub(B).normalize(),x=V().crossVectors(d,Math.abs(d.y)>.93?V(1,0,0):UP).normalize(),y=V().crossVectors(d,x),r=s<.18?.076*Math.sin(cap):mix(.076,.054,q);return p.addScaledVector(x,Math.cos(a)*r).addScaledVector(y,Math.sin(a)*r)};
 const setCoat=(f,J,sl,tuck)=>{const ax=[J.C.x,J.C.z];body.shape((u,v)=>f(u,v).toArray());
  collar.shape((u,c)=>{const uu=mix(.03,.97,u),p=f(uu,0),q=f(uu,.07),out=q.clone().sub(p);const n=V(p.x-ax[0],0,p.z-ax[1]).normalize();return p.clone().addScaledVector(out,c*1.05).addScaledVector(n,.016*(1-tuck)).add(V(0,mix(.012,.02+.05*c,tuck),0)).toArray()});
  const mid=f(.5,.3);sleeves.forEach((s,i)=>s.shape((a,b)=>{const an=a*2*Math.PI,U=i?.75:.25,limp=f(U+(i?-.07:.07)*b+.035*Math.cos(an),.12+.55*b),n=limp.clone().sub(mid).setY(0);if(sl>0){n.normalize().multiplyScalar(.3);n.y=sl;n.normalize()}limp.addScaledVector(n,.012+.012*Math.sin(an));return(sl<=0?sleeveWorn(J,i,b,an):sl>=1?limp:sleeveWorn(J,i,b,an).lerp(limp,sl)).toArray()}));
  button.position.copy(f(.004,.3))};
 const elbows=[0,1].map(()=>k.add(coatG,new THREE.SphereGeometry(.071,24,18),cm));

 // ---------- small tracked objects ----------
 const leaf=k.group('LEAF'),ls=new THREE.Shape();ls.moveTo(0,.1);ls.bezierCurveTo(.055,.092,.078,.05,.075,0);ls.bezierCurveTo(.073,-.05,.045,-.09,0,-.1);ls.bezierCurveTo(-.045,-.09,-.073,-.05,-.075,0);ls.bezierCurveTo(-.078,.05,-.055,.092,0,.1);k.add(leaf,new THREE.ShapeGeometry(ls,16),flat(HUES.leaf),0,0,0,false).receiveShadow=false;
 const linen=k.sheet('LINEN',{nu:60,nv:12,mat:flat(HUES.linen)});linen.traverse(o=>{o.castShadow=o.receiveShadow=false});
 const flake=k.group('SNOWFLAKE');for(let i=0;i<3;i++){const g=k.group('arm',flake);g.rotation.z=i*60*D;k.box(g,.012,.12,.003,flat(0xffffff),0,0,0,false);for(const s of[-1,1])for(const q of[-1,1]){const b=k.box(g,.007,.03,.003,flat(0xffffff),q*.011,s*.04,0,false);b.rotation.z=-q*s*45*D}}
 const phones=k.group('HEADPHONES');{const bm=k.color(HUES.black),t=k.add(phones,new THREE.TorusGeometry(.098,.0085,10,30,Math.PI),bm,0,.02,0);t.scale.y=1.12;for(const s of[-1,1]){const c=k.cyl(phones,.034,.034,.032,bm,s*.09,0,0,24);c.rotation.z=Math.PI/2}}
 const camCard=(name,hue,w,h,o)=>{const m=k.add(k.group(name),new THREE.PlaneGeometry(w,h),flat(hue,o),0,0,0,false);m.receiveShadow=false;return m.parent};
 const sash=camCard('SASH',HUES.sash,.25,.4),fogCard=camCard('FOG_CARD',HUES.fog,.4,.4,{transparent:true,depthTest:false});fogCard.children[0].renderOrder=9;
 const stick=(o,t,l,rot=[0,0,0])=>{const c=camAt(t);o.position.copy(toWorld(c,l));o.quaternion.copy(camQ(c)).multiply(E3(rot))};

 // ================= 6. ACTION =================
 // woman's paths
 const wB=t=>[ev([[2,XE-4.6],[4,XE-2.8],[5.5,XE-1.45],[5.8,XE-1.19],[6.2,XE-.95],[6.6,XE-.82],[7,XE-.72],[8,XE-.5],[9,XE-.28]],t),mix(0,.08,ease(t,5,6.4))],gB=makeGait(steps(wB,()=>90,[2.2,2.82,3.44,4.06,4.68,5.3,5.92,6.6,7.35,8.1]),.44);
 const wC=t=>[ev([[6,XF+4.89],[9,XF+2.79],[12.2,XF+.55],[12.7,XF+.2],[13.1,XF+.03],[13.6,XF-.05],[14,XF-.08],[15,XF-.08]],t),-.06],gC=makeGait(steps(wC,()=>-90,[7.1,7.8,8.5,9.2,9.9,10.6,11.3,12,12.7,13.45,14.2]),.5);
 const wE=t=>[ev([[22,DOOR2],[23.85,DOOR2],[24.1,DOOR2+.1],[24.38,-7.08],[24.6,-6.85],[24.74,-6.8]],t),ev([[22.2,.1],[23.1,1.35],[23.8,2.3],[24.1,2.65],[24.4,2.79],[24.7,2.8]],t)],yE=t=>ev([[23.6,0],[24.1,80],[24.33,95],[24.56,145],[24.8,180]],t),gE=(()=>{const q=steps(wE,yE,[22.3,22.7,23.1,23.45,23.78,24.08,24.34,24.57,24.79]);return makeGait(q,.28)})();
 // winter: stands in the aisle, steps in, kneels
 const wD=t=>[ev([[16.55,-5.4],[16.9,-5.6],[17.3,-5.92],[17.6,-6.0]],t),ev([[16.55,.1],[16.9,-.04],[17.25,-.4],[17.6,-.58]],t)],yD=t=>mix(200,66,ease(t,16.5,17.6)),
  gD=makeGait([[{t:16,x:-5.33,z:.13,yaw:200},{t:16.95,x:-5.64,z:.04,yaw:160},{t:17.4,x:-6.41,z:-.66,yaw:66}],[{t:16,x:-5.47,z:.08,yaw:200},{t:16.75,x:-5.62,z:-.12,yaw:178},{t:17.18,x:-5.95,z:-.5,yaw:105},{t:17.68,x:-6.33,z:-.83,yaw:66}]],.34);
 const wN=t=>[ev([[15.9,-5.42],[16.2,-5.25],[16.5,-4.86],[16.9,-4.3],[17.15,-4.08],[17.4,-4.14],[17.8,-4.56],[20,-4.56],[20.6,-4.7],[24,-4.7]],t),ev([[15.9,.08],[16.4,.16],[16.85,.02],[17.15,-.42],[17.4,-.78],[17.8,-.85]],t)],yN=t=>ev([[15.9,200],[16.3,96],[16.8,96],[17.15,172],[17.5,258],[17.8,270]],t),
  gN=(()=>{const q=steps(wN,yN,[16.2,16.5,16.78,17.02,17.24,17.44],1);q[0].unshift({t:15,x:-5.33,z:.13,yaw:200});q[1].unshift({t:15,x:-5.47,z:.08,yaw:200});return makeGait(q,.27)})();
 const phoneOnHead=J=>({p:J.head.clone().add(V(0,-.005,-.004).applyQuaternion(J.Qh)),q:J.Qh.clone()}),phoneOnNeck=J=>({p:J.C.clone().add(V(0,.415,.075).applyQuaternion(J.Qc)),q:J.Qc.clone().multiply(E3([-100,0,0]))});
 const setPhones=h=>{phones.position.copy(h.p);phones.quaternion.copy(h.q)};
 const trainX=t=>t<GO?0:ACC/2*(t-GO)**2;

 const womanAt=t=>{const s=segOf(t);
  if(s==='B'){const look=[XE-.6,1.2,1.25],J=walkPose(woman,{t,gait:gB,at:wB(t),yaw:90,walk:mix(1,.45,ease(t,5.8,6.6)),look,lookAmt:ease(t,5.7,6.45)*.95,twist:-14*ease(t,5.8,6.8)});setCoat(worn(J,90,0),J,0,0);setPhones(phoneOnHead(J));return}
  if(s==='C'){const at=wC(t),lift=ease(t,10.8,11.8),h=[at[0]-.12,.76,at[1]+.27],J=walkPose(woman,{t,gait:gC,at,yaw:-90,walk:mix(1,.2,ease(t,12.6,13.4)),look:[XF+.68,1,-1.1],lookAmt:.45*ease(t,10.9,11.6)*(1-ease(t,12,12.9)),hands:[{},{p:h,pole:[.6,-.6,.8],w:lift,arc:0}]});
   const W=worn(J,-90,0);setCoat(grip(W,[.8,.9],J.hand[1],lift),J,0,0);setPhones(phoneOnHead(J));return}
  if(s==='D'&&t>16.5){const at=wN(t),y=yN(t),FA=winter.J.head,st=[[17.36,17.62],[17.52,17.8]],kf=i=>{const f=gN.foot(i,t),q=ease(t,...st[i]);return{p:[mix(f.p.x,-4.44,q),mix(f.p.y+Math.max(0,f.pitch)*.09,.57,q)+.12*Math.sin(Math.PI*q),mix(f.p.z,i?-.75:-.95,q)],q:[mix(f.pitch/D,170,q),f.yaw/D,0],pole:[mix(Math.sin(f.yaw),-1,q),mix(.05,-.5,q),mix(Math.cos(f.yaw),0,q)]}};
   const pelY=ev([[17.2,.89],[17.5,.88],[17.8,.84],[19.9,.84],[20.5,.92],[21.3,.935],[24,.935]],t),leanA=ev([[17.3,4],[17.8,12],[19.8,13],[20.4,8],[21,20],[21.5,40],[22.05,51],[23.3,51]],t),rollA=ev([[21.5,0],[22.1,-14],[22.5,-22],[23.3,-22]],t);
   const base=hands=>{const o={t,feet:[kf(0),kf(1)],at,yaw:y,walk:1-ease(t,17,17.5),lean:leanA,look:[FA.x,FA.y,FA.z],lookAmt:.92*ease(t,16.9,17.6)-.12*ease(t,18,18.4),pelY,hands,roll:rollA,cap:mix(.9,.95,ease(t,17.2,20.5))};return walkPose(woman,o)};
   let J=base([{},{}]);const L2=(x,yy,z)=>V(x,yy,z).applyQuaternion(J.Qc).add(J.C),tk=ease(t,18.45,19.1),onH=phoneOnHead(J),onN=phoneOnNeck(J),ph={p:onH.p.clone().lerp(onN.p,tk).add(V(-.09*Math.sin(Math.PI*tk),.03*Math.sin(Math.PI*tk),0)),q:onH.q.clone().slerp(onN.q,ease(t,18.55,19.1))};setPhones(ph);
   const cup=q=>V(q*.1,-.01,0).applyQuaternion(ph.q).add(ph.p),W0=worn(J,y,ease(t,20,20.3),ev([[17.2,.014],[17.7,.47]],t)),fOff=t<20.3?W0:t<21.12?off2(W0,t):lay2(t);
   const P=q=>fOff(...q),chain=arr=>{let p=arr[0].clone();for(const[a,b,q]of arr.slice(1))p.lerp(q,ease(t,a,b));return p.toArray()},tuck=laid(.36,.0).add(V(.01,.045,0));
   const rp=chain([cup(-1),[19.15,19.6,L2(-.01,.15,.17)],[20,20.2,P(HA)],[21.1,21.42,P(HR)],[22.2,22.6,V(-5.01,1.17,-1.12)]]),lp=chain([cup(1),[19.2,19.9,W0(.985,.12)],[20.28,20.5,L2(.3,-.08,-.1)],[20.72,21.05,P(HL)],[22.18,22.45,tuck]]);
   const rw=ease(t,17.85,18.35),lw=ease(t,17.9,18.35);const up=ease(t,20.7,21.15);J=base([{p:rp,pole:[.25,mix(-.9,.25,up),mix(-.5,-1,up)],w:rw,arc:.3},{p:lp,pole:[.25,mix(-.9,.25,up),mix(.5,1,up)],w:lw,arc:.3}]);
   const rel=1-ease(t,22.05,22.18),f1=t>=20.15&&t<21.12?grip(fOff,HA,J.hand[0],ease(t,20.15,20.25)):t>=21.12&&t<22.18?grip(fOff,HR,J.hand[0],ease(t,21.3,21.45)*rel):fOff,f2=t>=21&&t<22.18?grip(f1,HL,J.hand[1],ease(t,21,21.1)*rel):f1;
   setCoat(f2,J,ease(t,20.3,20.8),ease(t,22.3,22.68));woman.userData.grab=[t<21.12?J.hand[0].distanceTo(P(HA)):J.hand[0].distanceTo(P(HR)),J.hand[1].distanceTo(P(HL))];return}
  if(s==='D'){const kn=ease(t,16.95,17.8),leanA=ev([[17.6,0],[18.4,5],[20.9,6],[21.5,30],[22.1,42],[22.8,40],[23.2,38]],t),at=wD(t),face=[-5.5,.62,-.55],kf=i=>{const f=gD.foot(i,t),q=ease(t,i?17.35:17.1,i?17.75:17.5);return{p:[f.p.x,mix(f.p.y,.055,q),f.p.z],q:[mix(f.pitch/D,170,q),f.yaw/D,0],pole:[mix(Math.sin(f.yaw),.45,q),mix(.05,-1,q),mix(Math.cos(f.yaw),.2,q)]}};
   const pelY=t<16.9?undefined:mix(.9,.492,kn),base=hands=>walkPose(woman,{t,feet:[kf(0),kf(1)],at,yaw:yD(t),walk:0,lean:leanA,look:face,lookAmt:mix(.75,.95,kn)-.62*ease(t,17.7,18.4)+.35*ease(t,20.9,21.6),pelY,hands,twist:0});
   let J=base([{},{}]);
   // right hand: headphones 18.2-19.2, then the button 19.6, then the lapel and collar until 22.2, tuck until 22.8
   const L2=(J,x,y,z)=>V(x,y,z).applyQuaternion(J.Qc).add(J.C),tk=ease(t,18.45,19.1),onH=phoneOnHead(J),onN=phoneOnNeck(J),ph={p:onH.p.clone().lerp(onN.p,tk).add(V(.07*Math.sin(Math.PI*tk),.05*Math.sin(Math.PI*tk),.02*Math.sin(Math.PI*tk))),q:onH.q.clone().slerp(onN.q,ease(t,18.55,19.1))};setPhones(ph);
   const cup=s=>V(s*.1,-.01,0).applyQuaternion(ph.q).add(ph.p),btn=L2(J,-.01,.15,.17),W0=worn(J,yD(t),ease(t,20,20.32)),fOff=t<20.3?W0:t<21.27?offBlend(W0,t):layBlend(t);
   const gripR=fOff(...GR),gripL=fOff(...GL),lapL=W0(.985,.12),cuffL=L2(J,.27,-.12,-.12),tuckP=fOff(.42,0).add(V(-.02,.04,.03));
   const chain=(arr)=>{let p=V(...arr[0][2]);for(const[a,b,q]of arr.slice(1))p=p.lerp(V(...q),ease(t,a,b));return p.toArray()};
   const rp=chain([[0,0,cup(-1).toArray()],[19.15,19.6,btn.toArray()],[20.0,20.2,gripR.toArray()],[22.2,22.4,tuckP.toArray()]]),lp=chain([[0,0,cup(1).toArray()],[19.2,19.9,lapL.toArray()],[20.32,20.62,cuffL.toArray()],[20.75,21.2,gripL.toArray()]]);
   const rest=[L2(J,-.1,-.05,.24),L2(J,.1,-.05,.24)],rw=ease(t,17.9,18.4),lw=ease(t,17.95,18.4),out=ease(t,22.2,22.6);
   J=base([{p:rp,pole:[-.35,-.75,.75],w:rw,arc:.4},{p:V(...lp).lerp(V(-5.62,.9,-.86),out).toArray(),pole:[-.35,-.75,-.75],w:lw,arc:.4}]);
   const f2=t>=20.2&&t<22.2?grip(fOff,GR,J.hand[0],ease(t,20.1,20.25)*(1-ease(t,22.05,22.2))):fOff,f3=t>=21.1&&t<22.2?grip(f2,GL,J.hand[1],ease(t,21.1,21.25)*(1-ease(t,22.05,22.2))):f2;
   setCoat(f3,J,ease(t,20.3,20.85),ease(t,22.35,22.8));woman.userData.grab=[J.hand[0].distanceTo(gripR),J.hand[1].distanceTo(gripL)];return}
  if(s==='E'){const dx=trainX(t),g=[clamp(-5.95+dx,-6.2,-3.6),1.25,1.15],J=walkPose(woman,{t,gait:gE,at:wE(t),yaw:yE(t),walk:1-ease(t,24.2,24.8),look:g,lookAmt:.9*ease(t,24.3,25)*(1-.7*ease(t,28.1,28.9)),armOut:.015,drop:.04*ease(t,29,29.5),lean:4*ease(t,29,29.5)});setPhones(phoneOnNeck(J))}};

 const api={
 update(t){const s=segOf(t),L=LOOK[s];for(const n in sets)sets[n].visible=n===s;scene.background.set(L.bg);scene.fog.color.set(L.bg);scene.fog.near=L.fog[0];scene.fog.far=L.fog[1];hemi.intensity=L.hemi;sun.intensity=L.sun;
  if(s!=='E')for(const[o,x,span]of movers[s])o.position.x=wrap(x-WORLD_SPEED*t,span);
  if(s==='A'){const u=ease(t,.7,2.3);for(const n in MR)MR[n].color.copy(nightC).lerp(new THREE.Color(realTo[n]),u);nightWater.material.opacity=.34*ease(Math.abs(camAt(t).p[1]+1.2),.05,1)}
  if(s==='B')leafCards.forEach((o,i)=>{const a=hash(i)*6.28,z=mix(-1.25,1.25,hash(i+31));o.position.set(wrap(hash(i+60)*18-.35*t,17.6),.06+.32*hash(i+15)*(.6+.4*Math.sin(t*.9+a)),z);o.rotation.set(-1.3+.5*Math.sin(t*1.1+a),a+t*.4,.4*Math.sin(t*.8+a));o.visible=!(Math.abs(z)>.38&&o.position.y<.47&&hash(i+77)<.35)});
  if(s==='D'){const c=V(...camAt(t).p);snow.forEach((o,i)=>{const inside=i<26,x=inside?SKY[0]+(hash(i)-.5)*1.1:XG+(hash(i)-.5)*13,z=inside?SKY[1]+(hash(i+40)-.5)*1.1:(hash(i+40)-.5)*12,hi=inside?2.6:7.5,lo=inside?.5:2.75,sp=hi-lo;o.position.set(x+.12*Math.sin(t*.7+i),lo+(((hash(i+80)*sp-.55*t)%sp)+sp)%sp,z+.1*Math.cos(t*.6+i));if(!inside&&Math.abs(z)>1.7)o.position.y-=3;o.quaternion.copy(camQ(camAt(t)));o.scale.setScalar(clamp((o.position.distanceTo(c)-.7)/.6,.001,1));if(t>16.5){const h=V(...GIRL.face),d=h.clone().sub(c),q=o.position.clone().sub(c),n=q.clone().addScaledVector(d,-clamp(q.dot(d)/d.lengthSq())).length(),b=ease(t,16.5,17);o.scale.multiplyScalar(mix(1,clamp((n-.14)/.08,.001,1),b))}})}
  // people on stage
  woman.visible=phones.visible=s!=='A';coatG.visible=s!=='A';autumn.visible=s==='B';summer.visible=s==='C';wG.visible=s==='D'||s==='E';
  if(s!=='A')womanAt(t);elbows.forEach((o,i)=>{o.visible=s==='D'&&t>16.5&&t<20.35;if(o.visible)o.position.copy(woman.J.el[i])});
  const dx=s==='E'?trainX(t):0;wG.position.x=dx;coatG.position.x=dx;trainE.position.x=dx;
  if(s==='D')settle(t);faceW.g.visible=t>=16.5&&t<30;faceG.g.visible=t>=16.5;faceG.g.scale.setScalar(mix(.2,1,ease(t,16.5,16.9)));{const wake=ease(t,25.25,25.6)>.5;faceG.eyes.visible=s==='E'&&wake;faceG.lids.visible=!faceG.eyes.visible;faceW.lids.visible=s==='D';faceW.eyes.visible=s==='E'}
  if(s==='E'){const r=clamp((t-25.2)/.65),W=woman.J.head,J=atGlass(r,[W.x-dx,W.y,W.z],ease(t,25.4,25.88));const f0=worn(J,mix(-18,-38,ease(r,0,1)),.35,.47,1.32);
   const f1=grip(f0,[.03,.17],J.hand[0],.75*ease(r,.4,1)),f=(u,v)=>{const p=f1(u,v);p.z=Math.min(p.z,1.33);return p};setCoat(f,J,1,0);
   pane.material.opacity=mix(1,.04,ease(t,23.32,23.8))}
  // leaf
  leaf.visible=t>=6.35&&t<11.2;if(leaf.visible){const K=[[6.35,.06,-.85,-.95],[6.6,.05,-.44,-.95],[7,-.03,-.06,-1],[7.35,.03,.04,-.95],[7.65,.01,.01,-.62],[7.8,.0,.0,-.25],[7.88,0,0,-.095],[8.12,0,0,-.09],[8.4,.02,.02,-.55],[8.8,.03,-.04,-1.2],[9.6,.02,-.1,-1.2],[10.2,-.02,-.3,-1.2]],f=1-ease(Math.abs(t-7.99),.16,.5);
   const w=1-f;if(t<10.2){stick(leaf,t,ev3(K,t),[w*(35*Math.sin(t*3.1)-20),w*40*Math.sin(t*2.3+1),w*50*Math.sin(t*1.7)+12]);if(s==='C')leaf.position.y=mix(Math.max(.24,leaf.position.y),.135,ease(t,9.85,10.2));const e=ease(t,9.9,10.2);if(e)leaf.quaternion.slerp(E3([-90,30,0]),e)}
   else{const p=toWorld(camAt(10.2),ev3(K,10.2)),d=t-10.2;leaf.position.set(p.x+6*d*(1-ease(d,0,.35))-WORLD_SPEED*(d>.35?d-.175:d*d/.7),.135,p.z);leaf.quaternion.copy(E3([-90,30,0]))}}
  // linen: path runs from the next window, past the lens, out of frame left
  linen.visible=t>=12.6&&t<14.6;if(linen.visible){const lead=ev([[12.6,2.9],[13.1,1.5],[13.3,.75],[13.5,.26],[13.7,.0],[13.87,-.27],[14.1,-1.83],[14.33,-2.25],[14.6,-2.9]],t),cC=camAt(14-1e-3,'C'),R=camQ(cC),inv=R.clone().invert(),now=t>=14?camAt(t):null;
   linen.shape((u,v)=>{const q=lead+u*2,xs=q<1.45?q:1.45+(q-1.45)*Math.exp(-(q-1.45)*.35)*.62,z=.62+(q>1?1.05*ease(q,.95,2.6)+Math.max(0,q-2.4)*.5:0)+.035*Math.sin(q*5-t*4)*(1-ease(t,13.6,13.8)*(1-ease(t,14.2,14.4))),sq=mix(1,.8,ease(q,1.2,2)),y=mix(1.62,1.42,ease(q,.8,1.6))+(v-.5)*1.2*sq+.03*Math.sin(q*4-t*5);
    const p=V(XF+xs,y,z);if(!now)return p.toArray();const l=p.sub(V(...cC.p)).applyQuaternion(inv);l.multiplyScalar(.6);l.x*=35/24;l.y*=35/24;return toWorld(now,l.toArray()).toArray()})}
  // snowflake: .4 m ahead of the lens, lands on her cheek at 16.4
  flake.visible=t>=14&&t<17.9;if(flake.visible){const c=camAt(t),ch=t<=16.5?J0.head.clone().add(V(-.072,.052,.02)):V(-.072,.052,.02).applyQuaternion(J0.Qh.clone().invert()).applyQuaternion(winter.J.Qh).add(winter.J.head),n=V(-.72,.66,.1).normalize(),qc=new THREE.Quaternion().setFromUnitVectors(V(0,0,1),n),e=ease(t,15.85,16.4),l=[.035*Math.sin(t*2.2),.02*Math.cos(t*1.7)+.015,-.4];flake.position.copy(toWorld(c,l)).lerp(ch,e);flake.quaternion.copy(camQ(c)).multiply(E3([0,18*Math.sin(t*1.5),70*(t-14)*(1-.5*ease(t,15.5,16.4))])).slerp(qc,e);if(t>=16.4){flake.position.copy(ch);flake.quaternion.copy(qc)}flake.scale.setScalar(mix(.75,.42,e)*(t<=16.5?1:1-ease(t,16.7,17.7)*.9999))}
  // sash and fog
  sash.visible=t>=3.05&&t<3.6;if(sash.visible)stick(sash,t,[(t-CUT[0]+F/2)*.65,0,-.12]);
  fogCard.visible=t>=22.45&&t<23;if(fogCard.visible){stick(fogCard,t,[0,0,-.06]);fogCard.children[0].material.opacity=ease(t,22.71,22.79)}
 },
 camera:t=>camAt(t),
 sun(t){const s=segOf(t),c=camAt(t).p;return s==='A'?{target:[0,0,0],from:[4,10,7],size:12}:s==='B'?{target:[XE-1.5,.6,0],from:[3,6,7],size:5.5}:s==='C'?{target:[clamp(c[0]+2.5,-9,XF),.5,0],from:[4,5,8],size:7}:s==='D'?{target:[XG+.3,.8,-.2],from:[-2.5,9,3],size:t<15.6?5:2.6}:{target:[-7,.4,3],from:[-9,6,1.2],size:7}}};
 Object.assign(k.group('DEBUG').userData,{solids,figs:{woman,autumn,summer,winter},coatG,wG,camAt,segOf,trainX,gaits:{B:gB,C:gC,E:gE}});window.DBG=scene.getObjectByName('DEBUG').userData;
 return api}});
