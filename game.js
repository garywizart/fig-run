{
const cv=document.getElementById('c'),g=cv.getContext('2d');
const W=960,H=540,GROUND=448,PX=250,GOAL=1500;
const INK='#2a1a12';
const ZONES=[
 {name:'La Boqueria',from:0,sky:['#ffcf7a','#f59a52'],wall:'#8a4b2c',far:'#c9764a'},
 {name:'La Rambla',from:450,sky:['#ffe2a1','#f7b25c'],wall:'#c98a52',far:'#e0a565'},
 {name:'Gothic Quarter',from:1000,sky:['#ffd9a0','#e98f5a'],wall:'#a8743f',far:'#c89058'}];
const zoneAt=d=>{const m=((d%GOAL)+GOAL)%GOAL;return m>=ZONES[2].from?2:m>=ZONES[1].from?1:0};

const META={"boy": {"run0": [0, 0, 231, 340, 135, 340], "run1": [235, 0, 152, 332, 86, 332], "run2": [391, 0, 147, 341, 82, 341], "run3": [542, 0, 229, 341, 134, 341], "run4": [775, 0, 231, 339, 135, 339], "run5": [1010, 0, 150, 331, 84, 331], "run6": [1164, 0, 147, 340, 82, 340], "run7": [1315, 0, 230, 341, 135, 341], "takeoff": [1549, 0, 196, 318, 108, 318], "rise": [1749, 0, 240, 353, 119, 353], "tuck": [1993, 0, 192, 245, 118, 245], "fall": [2189, 0, 248, 338, 127, 338], "slide0": [2441, 0, 274, 272, 94, 272], "slide": [2719, 0, 334, 211, 133, 211], "hit": [3057, 0, 240, 339, 104, 339], "recover": [3301, 0, 210, 340, 108, 340], "taunt0": [3515, 0, 253, 340, 143, 340], "taunt1": [3772, 0, 253, 340, 143, 340], "taunt2": [4029, 0, 255, 340, 145, 340], "eat": [4288, 0, 229, 316, 106, 316], "sqeat": [4521, 0, 180, 228, 92, 228], "share": [4705, 0, 327, 314, 123, 314]}, "bike": {"hover0": [0, 0, 441, 391, 220, 391], "hover1": [445, 0, 440, 408, 220, 408], "hover2": [889, 0, 436, 370, 218, 370], "charge": [1329, 0, 479, 389, 227, 389], "fire": [1812, 0, 586, 391, 220, 391], "knock": [2402, 0, 449, 375, 225, 375]}, "props": {"crate": [0, 0, 168, 138, 84, 138], "stall": [172, 0, 280, 280, 140, 280], "basket": [456, 0, 172, 244, 86, 244], "fig": [632, 0, 60, 69, 30, 69], "bench": [696, 0, 232, 170, 116, 170], "tram": [932, 0, 480, 265, 240, 265], "lamp": [1416, 0, 140, 268, 70, 268], "orange": [1560, 0, 56, 57, 28, 57], "laundry": [1620, 0, 340, 186, 170, 186], "arch": [1964, 0, 280, 224, 140, 224], "barrel": [2248, 0, 124, 163, 62, 163], "goggles": [2376, 0, 80, 37, 40, 37]}};
const IMG={};let READY=0;
for(const k of ['boy','bike','props']){const i=new Image();i.onload=()=>{READY++};i.src='sprites/'+k+'.webp';IMG[k]=i}
const ready=()=>READY===3;
const BG={};let BGN=0;const BGLIST=['bg_sky.jpg','bg_boq.jpg','bg_ram.webp','bg_got.webp','fl0.jpg','fl1.jpg','fl2.jpg'];
for(const f of BGLIST){const i=new Image();i.onload=()=>{BGN++};i.src='sprites/'+f;BG[f.split('.')[0]]=i}
const bgReady=()=>BGN===BGLIST.length;
const COVER=new Image();COVER.src='sprites/cover.jpg';
const ICON=new Image();ICON.src='sprites/icons.webp';
const POT=new Image();POT.src='sprites/pot.webp';
const FGA=new Image();FGA.src='sprites/fg.webp';
const FGM={"cart":[0,0,226,243,0],"crates":[230,0,286,200,0],"greens":[520,0,181,162,0],"chalk":[705,0,260,262,0],"column":[969,0,314,550,1],"sack":[1287,0,139,162,0],"flowers":[0,554,248,243,0],"olive":[252,554,312,462,1],"cafe":[568,554,273,224,0],"trunk":[845,554,519,600,1],"rack":[1368,554,196,250,0],"bike":[1568,554,336,243,0],"pots":[0,1158,191,168,0],"wheel":[195,1158,300,243,0],"barrels":[499,1158,292,237,0],"fountain":[795,1158,270,231,0],"wall":[1069,1158,408,425,1],"cat":[1481,1158,196,181,0]},FGZ=[["cart","crates","greens","chalk","column","sack"],["flowers","olive","cafe","trunk","rack","bike"],["pots","wheel","barrels","fountain","wall","cat"]],FGX=1.25;
/* type matches garywizart.com: Bricolage Grotesque for headings and buttons, Figtree for body, Caveat for handwritten notes.
   Dela Gothic One stays for the HUNGRY DAWN logo only. All fonts are bundled in fonts/ (no Google requests). */
const FONT='"Bricolage Grotesque",system-ui,sans-serif',BODY='"Figtree",system-ui,sans-serif',LOGO='"Dela Gothic One","Bricolage Grotesque",sans-serif',HAND='"Caveat",cursive';
const SUB=['Mercat de Sant Josep','Les Rambles','Barri Gòtic'];
// film grain + vignette, rendered once
const GRAIN=document.createElement('canvas');GRAIN.width=GRAIN.height=256;
{const x=GRAIN.getContext('2d'),d=x.createImageData(256,256);for(let i=0;i<d.data.length;i+=4){const v=Math.random()*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=Math.random()*34}x.putImageData(d,0,0)}
const VIG=document.createElement('canvas');VIG.width=W;VIG.height=H;
{const x=VIG.getContext('2d'),r=x.createRadialGradient(W/2,H*.45,H*.35,W/2,H*.5,W*.62);r.addColorStop(0,'#0000');r.addColorStop(1,'#1a0c06aa');x.fillStyle=r;x.fillRect(0,0,W,H)}
function otext(t,x,y,size,fill='#fff6e6',align='left',lw){g.font=`800 ${size}px ${FONT}`;g.textAlign=align;g.lineJoin='round';
 g.lineWidth=lw??Math.max(4,size/5);g.strokeStyle=INK;g.strokeText(t,x,y);g.fillStyle=fill;g.fillText(t,x,y);g.textAlign='left'}
function btext(t,x,y,size,fill=INK,align='left',wt=700){g.font=`${wt} ${size}px ${BODY}`;g.textAlign=align;g.fillStyle=fill;g.fillText(t,x,y);g.textAlign='left'}
function icon(i,x,y,s=44){if(ICON.complete&&ICON.naturalWidth)g.drawImage(ICON,i*96,0,96,96,x-s/2,y-s/2,s,s)}
function rays(cx,cy,c1,c2,n=18,rot=0){g.save();g.translate(cx,cy);g.rotate(rot);g.fillStyle=c1;g.fillRect(-W,-W,2*W,2*W);g.fillStyle=c2;
 for(let i=0;i<n;i++){const a=i/n*Math.PI*2;g.beginPath();g.moveTo(0,0);g.arc(0,0,1200,a,a+Math.PI/n);g.fill()}g.restore()}
const LAYER=[['bg_boq','fl0'],['bg_ram','fl1'],['bg_got','fl2']];
function tile(img,off,y,h){const w=img.width*h/img.height;let x=-(((off%w)+w)%w);for(;x<W;x+=w)g.drawImage(img,x,y,w+.5,h)}
function skyImg(prog){layer(.1);const im=BG.bg_sky,h=620,w=im.width*h/im.height;g.drawImage(im,-prog*(w-W),-277,w,h)}
/* ---- perspective floor: one ground plane seen from a camera at chest height ----
   Each 2-px row of the floor scrolls at its own speed (far rows slower), so the
   street recedes toward the facades instead of sliding as a flat strip. */
const YH=330,YT=GROUND-44,DG=GROUND-YH,FK=[3.2,4,3.4],FF=.5;  // horizon, facade base, texture px per screen px at the player's line, foreshortening
const sAt=y=>(y-YH)/DG, ST=sAt(YT);
/* ---- 2.5D camera ----
   Every layer sits at a depth d (1 = the running plane, <1 farther, >1 nearer the lens).
   Zoom and vertical lift act on each layer in proportion to d, so the street moves like a space,
   and the floor is re-projected row by row so feet stay planted at d=1. */
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches?.3:1;
const CAM={z:1.06,rot:0,lift:0,kick:0,kd:1,sx:0,sy:0,px:PX,py:GROUND-90};
function layer(d){const c=1.03+1.9*Math.abs(CAM.rot),sc=c+(CAM.z-1)*d;
 g.setTransform(1,0,0,1,CAM.sx,CAM.sy);g.translate(CAM.px,CAM.py);g.rotate(CAM.rot);g.scale(sc,sc);g.translate(-CAM.px,-CAM.py+CAM.lift*d)}
const screen=()=>g.setTransform(1,0,0,1,0,0);
function camUpdate(dt){if(!S)return;const k=Math.min(1,dt*5),run=state==='run'||state==='pause';
 const f=Math.min(1,Math.max(0,(S.speed-300)/260));let tz=1.07-.07*f,tr=0;   // close at the start, wider as speed builds
 if(run){if(S.beam&&S.beam.t<S.beam.warn){tz+=.025;tr=(S.beam.high?-1:1)*.016}   // dutch angle while the laser charges
  if(S.bubble>0)tz+=.06;if(S.fade>0)tz+=.09*S.fade;if(S.chase<30)tz+=.03}
 if(state==='caught')tz=1.12;
 CAM.kick=Math.max(0,CAM.kick-dt*3.2);
 CAM.z+=(tz+.1*CAM.kick*CAM.kick-CAM.z)*k*RM+(1-RM)*0;
 CAM.rot+=((tr+.035*CAM.kick*CAM.kick*CAM.kd)*RM-CAM.rot)*k;
 const tl=run?(GROUND-S.y)*.2*RM:0;CAM.lift+=(tl-CAM.lift)*Math.min(1,dt*6);
 const sh=S.shake>0&&state!=='pause'?RM:0;CAM.sx=(Math.random()-.5)*10*sh;CAM.sy=(Math.random()-.5)*7*sh}
FK[1]=1.6;   // Rambla floor = the background's own wavy pavement, same scale where they meet
const FLOOR=[];
function buildFloor(i){const im=BG['fl'+i],w=im.width,h=im.height,lv=[];
 for(let L=0;L<3;L++){const sc=2**L,c=document.createElement('canvas');c.width=Math.ceil(w/sc);c.height=Math.ceil(2*h/sc);const x=c.getContext('2d');x.imageSmoothingQuality='high';
  x.drawImage(im,0,0,c.width,h/sc);x.save();x.translate(0,2*h/sc);x.scale(1,-1);x.drawImage(im,0,0,c.width,h/sc);x.restore();lv.push(c)}
 const k=FK[i],A=k/FF*DG*DG,rows=[];
 for(let y=YT;y<H;y+=2){const r0=A*(1/(YT-YH)-1/(y-YH)),r1=A*(1/(YT-YH)-1/(y+2-YH)),sm=sAt(y+1);rows.push([y,sm,r0,r1])}
 FLOOR[i]={lv,w,h,k,rows}}
function floor(i,alpha){if(!FLOOR[i])buildFloor(i);const F=FLOOR[i],uc=scroll*F.k;g.globalAlpha=alpha;
 for(const[y,sm,r0,r1]of F.rows){const L=Math.max(0,Math.min(2,Math.floor(Math.log2(F.k/sm)))),sc=2**L,tex=F.lv[L],per=tex.height;
  let a=(r0/sc)%per,hh=Math.max(1,(r1-r0)/sc);if(a+hh>per)hh=per-a;
  const tw=F.w*sm/F.k;let x=W/2+(Math.floor((uc-W/2*F.k/sm)/F.w)*F.w-uc)*sm/F.k;
  layer(sm);for(;x<W+40;x+=tw)g.drawImage(tex,0,a,tex.width,hh,x,y,tw+.6,3.2)}
 // haze and contact shadow where the street meets the facades
 layer(ST);const hz=g.createLinearGradient(0,YT,0,YT+46);hz.addColorStop(0,'rgba(70,40,22,.5)');hz.addColorStop(1,'rgba(70,40,22,0)');g.fillStyle=hz;g.fillRect(-60,YT,W+120,46);
 if(i===1){for(const[ry,c]of[[YT+9,'#3b3330'],[YT+17,'#3b3330']]){layer(sAt(ry));g.fillStyle=c;g.fillRect(-60,ry,W+120,2.5);g.fillStyle='#d9d2c8aa';g.fillRect(-60,ry,W+120,1)}}
 g.globalAlpha=1}
function paintedZone(z,alpha){g.globalAlpha=alpha;const[b]=LAYER[z],im=BG[b],h=im.height/1.5;
 layer(ST);tile(im,scroll*ST,YT+2-h,h);g.fillStyle='rgba(60,34,20,.2)';g.fillRect(-80,-200,W+160,YT+202);
 // aerial haze: the far wall is paler than the street in front of it
 const ah=g.createLinearGradient(0,YT-160,0,YT+2);ah.addColorStop(0,'rgba(255,214,160,0)');ah.addColorStop(1,'rgba(255,214,160,.16)');g.fillStyle=ah;g.fillRect(-80,YT-160,W+160,162);
 g.globalAlpha=1;floor(z,alpha);decals(z,alpha);shafts(z,alpha)}
/* sun shafts between the wall and the running plane: they slide at their own depth */
function shafts(z,alpha){if(z===1)return;layer(.82);g.globalCompositeOperation='lighter';
 const C=520,u=scroll*.82,t=performance.now()/1000;
 for(let n=Math.floor((u-300)/C);n<=Math.floor((u+W+300)/C);n++){if(rnd(n,z+60)>.55)continue;
  const x=n*C+rnd(n,z+61)*C-u,w=60+rnd(n,z+62)*90,a=(.05+.03*Math.sin(t*.7+n))*alpha;
  const gr=g.createLinearGradient(x,-20,x+150,GROUND);gr.addColorStop(0,`rgba(255,226,160,${a*1.6})`);gr.addColorStop(1,'rgba(255,226,160,0)');
  g.fillStyle=gr;g.beginPath();g.moveTo(x,-40);g.lineTo(x+w,-40);g.lineTo(x+w+190,GROUND+30);g.lineTo(x+150,GROUND+30);g.closePath();g.fill()}
 g.globalCompositeOperation='source-over'}
const rnd=(n,k)=>{const x=Math.sin(n*127.1+k*311.7)*43758.5453;return x-Math.floor(x)};
const GLASS=['255,90,60','255,180,60','60,210,180','76,140,255','255,224,90'];
/* light and shade on the street, pinned to the ground plane (same perspective as the floor) */
function decals(z,alpha){const C=230;layer(ST);g.save();g.beginPath();g.rect(-200,YT+4,W+400,H);g.clip();
 const n0=Math.floor((scroll-W/2/ST)/C)-1,n1=Math.floor((scroll+W/2/ST)/C)+1;
 for(let n=n0;n<=n1;n++){if(rnd(n,z)>(z===1?.8:.62))continue;
  const y=YT+14+Math.pow(rnd(n,z+7),.8)*(H-YT-20),sm=sAt(y),x=W/2+(n*C+rnd(n,z+3)*C-scroll)*sm;if(x<-260||x>W+260)continue;
  if(z===0){g.globalCompositeOperation='lighter';g.globalAlpha=alpha*.2;const c=GLASS[Math.floor(rnd(n,9)*5)];
   const r=(60+rnd(n,4)*70)*sm,gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,`rgba(${c},1)`);gr.addColorStop(1,`rgba(${c},0)`);
   g.fillStyle=gr;layer(sm);g.transform(1,0,0,.28,0,y*.72);g.beginPath();g.arc(x,y,r,0,7);g.fill();layer(sm)}
  else if(z===1){g.globalCompositeOperation='source-over';g.globalAlpha=alpha*.3;   // dappled plane-tree shade: one soft pool with light holes
   const r=(120+rnd(n,4)*80)*sm,gr=g.createRadialGradient(x,y,r*.2,x,y,r);gr.addColorStop(0,'rgba(40,34,22,.9)');gr.addColorStop(.7,'rgba(40,34,22,.5)');gr.addColorStop(1,'rgba(40,34,22,0)');
   layer(sm);g.transform(1,0,0,.24,0,y*.76);g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,7);g.fill();
   g.globalCompositeOperation='lighter';g.globalAlpha=alpha*.18;g.fillStyle='rgb(255,220,150)';
   for(let j=0;j<7;j++){const bx=x+(rnd(n,20+j)-.5)*1.4*r,by=y+(rnd(n,30+j)-.5)*1.2*r,rr=(8+rnd(n,40+j)*14)*sm;g.beginPath();g.arc(bx,by,rr,0,7);g.fill()}
   layer(sm)}
  else{g.globalCompositeOperation='lighter';g.globalAlpha=alpha*.14;const r=(90+rnd(n,4)*90)*sm,gr=g.createRadialGradient(x,y,0,x,y,r);  // sun between the old buildings
   gr.addColorStop(0,'rgba(255,190,110,1)');gr.addColorStop(1,'rgba(255,190,110,0)');g.fillStyle=gr;layer(sm);g.transform(1,0,0,.26,0,y*.74);g.beginPath();g.arc(x,y,r,0,7);g.fill();layer(sm)}}
 g.restore();g.globalAlpha=1;g.globalCompositeOperation='source-over'}
/* near-camera foreground: dark, soft props sliding past at the bottom edge, like anime framing */
const FS=1.85;
/* each prop: [sink below the frame bottom (fraction of its height), scale] */
const FGSINK={cart:.34,crates:.3,greens:.32,chalk:.28,column:.2,sack:.3,flowers:.32,olive:.26,cafe:.34,trunk:.18,rack:.3,bike:.32,pots:.24,wheel:.3,barrels:.3,fountain:.34,wall:.22,cat:.3};
function foreground(){if(!FGA.complete||!FGA.naturalWidth||S.dist<8)return;const C=430,u=scroll*FS;layer(FS);
 const bg=g.createLinearGradient(0,H-110,0,H);bg.addColorStop(0,'rgba(28,14,8,0)');bg.addColorStop(1,'rgba(28,14,8,.45)');g.fillStyle=bg;g.fillRect(0,H-110,W,110);
 for(let n=Math.floor((u-560)/C);n<=Math.floor((u+W+200)/C);n++){if(rnd(n,51)>.52)continue;
  const wd=((n*C/FS)-S.s0)/22;if(wd<20)continue;const z=zoneAt(wd),pool=FGZ[z];
  let name=pool[Math.floor(rnd(n,52)*pool.length)];const m=FGM[name];
  if(m[4]&&rnd(n,53)>.4)name=pool.find(p=>!FGM[p][4]);   // tall props (columns, trees) stay rare
  const[sx,sy,w,h,tall]=FGM[name],sc=1/FGX*1.0,dw=w*sc,dh=h*sc,x=n*C+rnd(n,54)*(C-dw*.6)-u;
  if(x>W||x+dw<0)continue;
  const cx=x+dw/2,near=Math.abs(cx-PX)-dw/2;            // fade where it crosses the hero
  g.globalAlpha=Math.min(tall?.62:1,Math.max(tall?.28:.42,near/160+.42));
  const flip=rnd(n,55)<.5&&name!=='cafe'&&name!=='rack';
  const y=H-dh*(1-FGSINK[name]);
  if(flip){g.save();g.translate(x+dw,0);g.scale(-1,1);g.drawImage(FGA,sx,sy,w,h,0,y,dw,dh);g.restore()}
  else g.drawImage(FGA,sx,sy,w,h,x,y,dw,dh);g.globalAlpha=1}}
function shadow(x,y,w,a=.32){g.fillStyle=`rgba(25,12,6,${a})`;g.beginPath();g.ellipse(x,y,w/2,Math.min(12,Math.max(3,w/9)),0,0,7);g.fill()}
/* full-scale tram that rolls past on the far rails of La Rambla */
const TRAM=new Image();TRAM.src='sprites/tram.webp';   // side-view solar hover-tram (600x252, hover pads at the bottom)
function tramDraw(){if(!S.tram||!ready())return;const lane=YT+18,sl=sAt(lane);layer(sl);
 if(!(TRAM.complete&&TRAM.naturalWidth)){const sc=340*sl/265;shadow(S.tram.x,lane+2,480*sc*.95,.3);spr('props','tram',S.tram.x,lane+3,sc);return}
 const sc=300*sl/TRAM.height,w=TRAM.width*sc,h=TRAM.height*sc,bob=Math.sin(S.t*3)*2*sl;
 shadow(S.tram.x,lane+2,w*.9,.22);g.drawImage(TRAM,S.tram.x-w/2,lane+3-h+bob,w,h)}
function spr(sheet,name,x,y,sc=.5,alpha=1){const m=META[sheet][name];if(!m)return;const[sx,sy,w,h,ax,ay]=m;
 g.globalAlpha=alpha;g.drawImage(sheet==='boy'?boyImg():IMG[sheet],sx,sy,w,h,x-ax*sc,y-ay*sc,w*sc,h*sc);g.globalAlpha=1}
let endAt=0;
const SAVE_KEY='figrun-save';
let SV={best:0,bestScore:0,bestEndless:0,bank:0,owned:['j0','t0'],jacket:'j0',trail:'t0',mis:{active:[],done:[],cum:{oranges:0}},tut:false,muted:false};
try{const o=JSON.parse(localStorage.getItem(SAVE_KEY)||'null');
 if(o){SV=Object.assign(SV,o);SV.mis=Object.assign({active:[],done:[],cum:{oranges:0}},o.mis||{})}
 else{SV.best=+localStorage.getItem('figrun-best')||0;SV.bestScore=+localStorage.getItem('figrun-bestscore')||0;if(SV.best>0)SV.tut=true}}catch(e){}
function save(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(SV))}catch(e){}}
/* missions: [id, text, value(run, cumulative), target, reward in oranges] */
const MIS=[
 ['figs10','Eat 10 figs in one run',r=>r.figs,10,80],
 ['dist800','Run 800 m in one run',r=>r.dist,800,60],
 ['over15','Jump over 15 obstacles in one run',r=>r.over,15,80],
 ['taunt2','Fire the squirrel twice in one run',r=>r.taunts,2,100],
 ['nohitR','Reach La Rambla without a hit',r=>r.hits?0:r.dist,450,100],
 ['under8','Slide under 8 obstacles in one run',r=>r.under,8,100],
 ['laser5','Dodge 5 lasers in one run',r=>r.lasers,5,100],
 ['escape','Escape to the rooftop',r=>r.win?1:0,1,150],
 ['or150','Collect 150 oranges in total',(r,c)=>c.oranges+r.oranges,150,120],
 ['figs25','Eat 25 figs in one run',r=>r.figs,25,150],
 ['end2k','Run 2,000 m in Endless',r=>r.endless?r.dist:0,2000,200],
 ['nohitG','Reach the Gothic Quarter without a hit',r=>r.hits?0:r.dist,1000,200],
 ['taunt5','Fire the squirrel 5 times in one run',r=>r.taunts,5,200],
 ['rankS','Earn rank S on the Story run',r=>r.rankS?1:0,1,250],
 ['or600','Collect 600 oranges in total',(r,c)=>c.oranges+r.oranges,600,250],
 ['end4k','Run 4,000 m in Endless',r=>r.endless?r.dist:0,4000,300],
 ['over60','Jump over 60 obstacles in one run',r=>r.over,60,300]];
const misById=id=>MIS.find(m=>m[0]===id);
function fillMis(){SV.mis.active=SV.mis.active.filter(misById);while(SV.mis.active.length<3){const m=MIS.find(m=>!SV.mis.done.includes(m[0])&&!SV.mis.active.includes(m[0]));if(!m)break;SV.mis.active.push(m[0])}}
fillMis();
const runStats=()=>S?{figs:S.figs,oranges:S.oranges,dist:Math.floor(S.dist),over:S.over,under:S.under,lasers:S.lasers,taunts:S.taunts,hits:S.hits,win:S.won,endless:S.endless,rankS:S.won&&!S.endless&&S.rank==='S'}:{figs:0,oranges:0,dist:0,over:0,under:0,lasers:0,taunts:0,hits:0};
function checkMis(){if(!S||!S.R)return;const r=runStats();
 for(const id of [...SV.mis.active]){const m=misById(id);if(m[2](r,SV.mis.cum)>=m[3]){SV.mis.active.splice(SV.mis.active.indexOf(id),1);SV.mis.done.push(id);SV.bank+=m[4];S.R.misDone.push(m);toast('MISSION  ✓  '+m[1],'+'+m[4]);SFX.mission();fillMis();save()}}}
function misLine(id){const m=misById(id),v=Math.min(m[3],Math.floor(m[2](runStats(),SV.mis.cum)));return[m[1],m[3]>1?`${v.toLocaleString('en')}/${m[3].toLocaleString('en')}`:'',m[4]]}
/* shop: jacket recolours (hue, saturation ×, value ×) and run trails */
const JACKETS=[['j0','Olive',0,null],['j1','Terracotta',150,[12,1.12,1]],['j2','Teal',300,[176,1,1]],['j3','Ultramarine',450,[224,1.05,.95]],['j4','Plum',600,[296,.85,.9]],['j5','Saffron',800,[42,1.35,1.12]],['j6','Midnight',1000,[218,.4,.48]]];
const TRAILS=[['t0','Street dust',0],['t1','Petals',200],['t2','Stained glass',400],['t3','Neon wake',700]];
const SHOP=[...JACKETS.map(j=>['j',...j]),...TRAILS.map(t=>['t',...t])];
const VAR={};
function recolor(spec,src,sx,sy,w,h){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.drawImage(src,sx,sy,w,h,0,0,w,h);
 let d;try{d=x.getImageData(0,0,w,h)}catch(e){return null}
 const a=d.data,[H0,sm,vm]=spec;
 for(let i=0;i<a.length;i+=4){if(a[i+3]<8)continue;const r=a[i]/255,gg=a[i+1]/255,b=a[i+2]/255,mx=Math.max(r,gg,b),mn=Math.min(r,gg,b),dl=mx-mn;if(dl<.05||mx<.06)continue;
  let hh=mx===r?((gg-b)/dl)%6:mx===gg?(b-r)/dl+2:(r-gg)/dl+4;hh*=60;if(hh<0)hh+=360;if(hh<36||hh>100)continue;const sat=dl/mx;if(sat<.15)continue;
  const wgt=Math.min(1,(hh-36)/8,(100-hh)/8,(sat-.15)/.1);
  const nh=((H0+(hh-62)*.6)%360+360)%360,ns=Math.min(1,sat*sm),nv=Math.min(1,mx*vm),C=nv*ns,X=C*(1-Math.abs((nh/60)%2-1)),m=nv-C,k=Math.floor(nh/60)%6;
  const[R,G,B]=k===0?[C,X,0]:k===1?[X,C,0]:k===2?[0,C,X]:k===3?[0,X,C]:k===4?[X,0,C]:[C,0,X];
  a[i]+=((R+m)*255-a[i])*wgt;a[i+1]+=((G+m)*255-a[i+1])*wgt;a[i+2]+=((B+m)*255-a[i+2])*wgt}
 x.putImageData(d,0,0);return c}
function boyImg(){const j=SV.jacket,spec=(JACKETS.find(x=>x[0]===j)||[])[3];if(!spec||!ready())return IMG.boy;
 if(!(j in VAR))VAR[j]=recolor(spec,IMG.boy,0,0,IMG.boy.width,IMG.boy.height)||IMG.boy;return VAR[j]}
const PREV={};
function jacketPreview(j){if(PREV[j])return PREV[j];const spec=(JACKETS.find(x=>x[0]===j)||[])[3],m=META.boy.run3;
 return PREV[j]=spec?(recolor(spec,IMG.boy,m[0],m[1],m[2],m[3])||null):null}
let S,state='loading',last=0,muted=!!SV.muted,touchUI=matchMedia('(pointer:coarse)').matches,BTN=[],KEYS={},shopSel=0,shopMsg=null,TOASTS=[];

function reset(endless=false){
 S={endless,won:false,over:0,under:0,lasers:0,taunts:0,hits:0,R:{misDone:[]},trail:[],tt:0,ts:1,tut:null,mt:0,banked:0,dist:0,speed:300,t:0,y:GROUND,vy:0,jumps:0,slide:0,inv:0,figs:0,charge:0,oranges:0,
    score:0,rank:'C',newBest:false,goT:1.3,chase:70,jt:1,knock:0,bx:-200,flash:0,nextMin:0,obs:[],items:[],fx:[],beam:null,beamT:3.5,next:500,bubble:0,shake:0,zone:0,zoneT:2.5,bell:0,tram:null,tramT:3,s0:0};S.zoneT=3.9;
}
reset();

/* ---------- audio: tiny amapiano-ish loop + effects ---------- */
let ac=null,beat=0,nextBeat=0;
function audio(){ if(ac)return; try{ac=new (window.AudioContext||window.webkitAudioContext)()}catch(e){} }
function tone(f,d,type='sine',vol=.2,slide=0,at=0){ if(!ac||muted)return;
 const t=ac.currentTime+at,o=ac.createOscillator(),v=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);
 if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+d);v.gain.setValueAtTime(vol,t);v.gain.exponentialRampToValueAtTime(.001,t+d);
 o.connect(v).connect(ac.destination);o.start(t);o.stop(t+d+.02)}
function noise(d,vol=.15,hp=2000,at=0){ if(!ac||muted)return;
 const t=ac.currentTime+at,b=ac.createBuffer(1,ac.sampleRate*d,ac.sampleRate),a=b.getChannelData(0);
 for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
 const s=ac.createBufferSource(),f=ac.createBiquadFilter(),v=ac.createGain();s.buffer=b;f.type='highpass';f.frequency.value=hp;
 v.gain.setValueAtTime(vol,t);v.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(f).connect(v).connect(ac.destination);s.start(t)}
const SFX={
 jump:()=>{noise(.18,.12,1200);tone(320,.15,'triangle',.08,640)},
 fig:()=>{tone(880,.08,'square',.06);tone(1320,.1,'square',.05,0,.06)},
 orange:()=>tone(660,.08,'triangle',.07),
 hit:()=>{tone(120,.3,'sawtooth',.18,50);noise(.25,.2,300)},
 bell:()=>{tone(1568,.5,'sine',.12);tone(1568,.5,'sine',.1,0,.25)},
 laser:()=>tone(1400,.35,'sawtooth',.06,200),
 taunt:()=>{noise(.45,.18,400);tone(90,.45,'square',.08,60)},
 win:()=>[523,659,784,1047].forEach((f,i)=>tone(f,.3,'triangle',.12,0,i*.13)),
 mission:()=>[784,988,1319].forEach((f,i)=>tone(f,.18,'square',.05,0,i*.08)),
 buy:()=>{tone(660,.1,'triangle',.08);tone(990,.18,'triangle',.08,0,.08)},
 nope:()=>tone(160,.18,'square',.06,120),
 click:()=>tone(520,.05,'triangle',.06)};
/* iOS and some Androids suspend or interrupt the AudioContext; resume it on every gesture */
function wake(){audio();if(ac&&ac.state!=='running')ac.resume?.().catch?.(()=>{});if(!musicUnlocked){musicUnlocked=true;musicTick(.05)}}
function toggleMute(){wake();muted=!muted;SV.muted=muted;save();musicTick(0)}
/* ---- music tracks: menu loop (title, shop, results) and run loop; the synth beat below is the fallback if a file is missing ---- */
const MUS={run:{src:'audio/run.mp3',vol:.55},menu:{src:'audio/menu.mp3',vol:.4}};
for(const k in MUS){const m=MUS[k],a=new Audio();a.loop=true;a.preload='auto';a.volume=0;a.addEventListener('error',()=>m.bad=true);a.src=m.src;m.a=a;m.v=0}
let musicUnlocked=false,lastState=null;
function musicTick(dt){if(!musicUnlocked)return;
 if(state==='run'&&lastState!=='run'&&lastState!=='pause'){try{MUS.run.a.currentTime=0}catch(e){}}lastState=state;
 const want=muted||document.hidden||state==='loading'?null:(state==='run'||state==='pause')?'run':'menu';
 for(const k in MUS){const m=MUS[k];if(m.bad)continue;const tv=k===want?m.vol*(state==='pause'?.3:1):0;
  m.v+=Math.sign(tv-m.v)*Math.min(Math.abs(tv-m.v),dt*1.2);m.a.volume=Math.max(0,Math.min(1,m.v));
  if(m.v>0.001&&m.a.paused)m.a.play().catch(()=>{});else if(m.v<=0.001&&!m.a.paused)m.a.pause()}}
function music(){ if(!ac||muted||state!=='run'||!MUS.run.bad)return;
 const spb=60/112/2; if(nextBeat<ac.currentTime)nextBeat=ac.currentTime+.05;
 while(nextBeat<ac.currentTime+.2){const at=nextBeat-ac.currentTime,s=beat%16;
  if(s%4===0)tone(55,.25,'sine',.35,40,at);                 // kick
  if(s===3||s===6||s===11||s===14)tone([82,98,73,110][(beat>>4)%4],.32,'sine',.28,0,at); // log drum
  noise(.05,s%2?.04:.07,6000,at);                             // shaker
  if(s===4||s===12)noise(.12,.09,1500,at);                    // clap
  beat++;nextBeat+=spb}}

/* ---------- spawning ---------- */
const KIND={
 crate:{w:60,h:50,z:[0,1,2]}, stack:{w:62,h:100,z:[0,1,2]}, basket:{w:74,h:60,y:-122,high:true,z:[0]},
 bench:{w:104,h:56,z:[1]}, laundry:{w:156,h:60,y:-122,high:true,z:[2]},
 pot:{w:56,h:58,y:-122,high:true,z:[1,2]}, barrel:{w:54,h:76,z:[2]}};
const LOW=[['crate','bench','barrel'],[0,1,2]];
function lowKinds(z){return Object.keys(KIND).filter(k=>!KIND[k].high&&k!=='stack'&&KIND[k].z.includes(z))}
function highKinds(z){return Object.keys(KIND).filter(k=>KIND[k].high&&KIND[k].z.includes(z))}
const pick=a=>a[Math.floor(Math.random()*a.length)];
function place(k,x,items=true){const K=KIND[k],o={k,x,w:K.w,h:K.h,high:!!K.high};o.y=K.y!==undefined?GROUND+K.y:GROUND-K.h;S.obs.push(o);
 if(items){const n=3+Math.floor(Math.random()*3),fig=Math.random()<.45;
  for(let i=0;i<n;i++)S.items.push({x:x+(K.high?-30:-10)+i*34-n*17+K.w/2,y:K.high?GROUND-40:GROUND-K.h-70-Math.sin(i/(n-1||1)*Math.PI)*50,fig:fig&&i===Math.floor(n/2),got:0})}
 return o}
/* patterns: spacing in units of the ground covered during one jump, tuned so every one is clearable */
const PATTERNS=[
 {n:'hop2',min:120,seq:z=>[[pick(lowKinds(z)),0],[pick(lowKinds(z)),1.12]]},
 {n:'underOver',min:200,seq:z=>[[pick(highKinds(z)),0],[pick(lowKinds(z)),.78]]},
 {n:'overUnder',min:260,seq:z=>[[pick(lowKinds(z)),0],[pick(highKinds(z)),1.1]]},
 {n:'stair',min:400,seq:z=>[['crate',0],['stack',1.22]]},
 {n:'hop3',min:900,seq:z=>[[pick(lowKinds(z)),0],[pick(lowKinds(z)),1.12],[pick(lowKinds(z)),1.12]]}];
const TUT=['crate','basket','stack'];
function spawn(){
 const z=zoneAt(S.dist),air=S.speed*.82,x=W+40;
 if(S.tut&&S.tut.step<3){S.tut.o=place(TUT[S.tut.step],x,S.tut.step!==2);S.next=1e9;return}
 const pats=PATTERNS.filter(p=>S.dist>p.min);
 if(pats.length&&Math.random()<(S.endless&&S.dist>GOAL?.42:.3)){
  const p=pick(pats);let px=x,last=null;
  for(const[k,gap]of p.seq(z)){px+=gap?gap*air+(last?last.w:0):0;last=place(k,px,!last||Math.random()<.5)}
  S.next=(px-x)+Math.max(300,air*1.05)+Math.random()*200;S.nextMin=air+40;return}
 const pool=Object.keys(KIND).filter(k=>KIND[k].z.includes(z)&&(k!=='stack'||Math.random()<.6));
 let k=pick(pool);
 const prev=S.obs[S.obs.length-1];   // no slide-under right after a jump-over: the player would still be airborne
 if(prev&&!prev.high&&KIND[k].high&&x-prev.x<S.nextMin)k=pool.find(p=>!KIND[p].high)||k;
 place(k,x);
 S.next=Math.max(260,520-Math.min(S.dist,1500)*.12,air*.75)+Math.random()*240+(k==='stack'?90:0);S.nextMin=air+40;
}

/* ---------- input ---------- */
function tutClear(kinds){if(S.tut&&S.tut.wait&&kinds.includes(S.tut.wait))S.tut.wait=null}
function jump(){ if(state!=='run')return;
 if(S.jumps<2){tutClear(S.jumps?['jump2','laser']:['jump','laser']);S.vy=S.jumps?-760:-880;S.jumps++;S.jt=0;S.slide=0;SFX.jump();S.fx.push({k:'dust',x:PX,y:GROUND,t:0})}}
function slide(){ if(state!=='run')return; tutClear(['slide']); if(S.y<GROUND){S.vy=Math.max(S.vy,700)} S.slide=.65}
function taunt(){ if(state!=='run'||S.charge<5)return; S.charge=0;S.taunts++;S.chase=Math.min(100,S.chase+38);S.beam=null;S.beamT=4;S.bubble=1.1;S.knock=.7;SFX.taunt()}
const portal=(f)=>{try{window.PORTAL?.[f]?.()}catch(e){}};
/* ---- end-of-run call to action (email sign-up lives on the host page; the game itself collects no data) ----
   CTA_URL: opened in a new tab when no host page has introduced itself. null = no button (current live behaviour).
   HOST_ORIGINS: pages allowed to embed the game and receive figrun:join / figrun:escaped. Set from a real test on the Wix page. */
const CTA_URL=null,CTA_LABEL='JOIN THE CREW';
const HOST_ORIGINS=[/^https:\/\/(www\.)?garywizart\.com$/,/^https:\/\/[a-z0-9-]+\.wixsite\.com$/];
const ON_CG=/crazygames/.test(location.hostname)||/crazygames/.test(document.referrer);
let HOST=null,sentEscape=false;
addEventListener('message',e=>{if(ON_CG||!e.data||e.data.type!=='figrun:host'||!HOST_ORIGINS.some(r=>r.test(e.origin)))return;HOST={win:e.source,origin:e.origin}});
const ctaOn=()=>!ON_CG&&!!(HOST||CTA_URL);
function hostSend(m){if(HOST)try{HOST.win.postMessage(m,HOST.origin)}catch(e){}}
function ctaGo(){if(!S)return;SFX.click();
 if(HOST)hostSend({type:'figrun:join',escaped:!!(S.won&&!S.endless),score:S.score|0});
 else if(CTA_URL)window.open(CTA_URL,'_blank','noopener')}
function start(endless=false){ wake(); reset(endless); S.s0=scroll; state='run'; beat=0; if(!endless&&!SV.tut)S.tut={step:0,o:null,wait:null};
 portal('start')}
function pauseGame(focusLoss){if(state!=='run')return;state='pause';S.focusPause=!!focusLoss;if(!focusLoss)portal('stop')}
function resume(){if(state!=='pause')return;state='run';if(!S.focusPause)portal('start');S.focusPause=false}
function toMenu(){if(state==='run'||state==='pause')portal('stop');state='title';SFX.click()}
const GAMEKEY={Space:jump,ArrowUp:jump,KeyW:jump,ArrowDown:slide,KeyS:slide,KeyX:taunt,KeyE:taunt};
addEventListener('keydown',e=>{wake();const c=e.code;
 if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(c))e.preventDefault();
 if(c==='KeyM'){toggleMute();return}
 if(state==='run'){if(GAMEKEY[c]){if(!(e.repeat&&GAMEKEY[c]===jump))GAMEKEY[c]()}else if(c==='KeyP'||c==='Escape')pauseGame();return}
 if(e.repeat)return;const k=KEYS[c];if(k)k()});
function cpos(e){const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height]}
const inR=(p,b)=>p[0]>=b.x&&p[0]<=b.x+b.w&&p[1]>=b.y&&p[1]<=b.y+b.h;
let ty=null;
cv.addEventListener('pointerdown',e=>{e.preventDefault();wake();if(e.pointerType==='touch')touchUI=true;const p=cpos(e),b=BTN.find(b=>inR(p,b));
 if(b){PRESS={id:b.id,t:performance.now()};if(b.up)UPB=b;else b.act();return}
 if(state==='run'){ty=e.clientY;if(touchUI&&p[0]<W*.42){slide();ty=null}else jump()}});
cv.addEventListener('pointermove',e=>{if(ty!==null&&e.clientY-ty>40){slide();ty=null}});
let UPB=null;
addEventListener('pointerup',e=>{ty=null;if(UPB&&e.target===cv){const p=cpos(e),b=BTN.find(b=>b.id===UPB.id);if(b&&inR(p,b))b.act()}UPB=null});
cv.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('blur',()=>pauseGame(true));
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseGame(true)});

/* ---------- update ---------- */
function hit(amount){ if(S.inv>0)return; CAM.kick=1;CAM.kd=Math.random()<.5?-1:1; S.hits++;if(S.beam)S.beam.hit=1; S.chase-=amount;S.inv=1.1;S.shake=.35;S.flash=.09;S.speed=Math.max(280,S.speed-60);SFX.hit();
 if(S.chase<=0){state='caught';done(false)}}
function done(win){for(let i=TOASTS.length-1;i>=0;i--)if(!TOASTS[i].t.startsWith('MISSION'))TOASTS.splice(i,1);   // run-only notices don't follow you to the results
const d=S.endless?Math.floor(S.dist):Math.min(GOAL,Math.floor(S.dist));endAt=performance.now();S.won=win;
 S.score=d+S.figs*30+S.oranges*10+(win?500:0);S.rank=S.score>=3300?'S':S.score>=2500?'A':S.score>=1600?'B':'C';
 if(S.endless){S.newBest=d>SV.bestEndless;if(S.newBest)SV.bestEndless=d}
 else{S.newBest=S.score>SV.bestScore;if(d>SV.best)SV.best=d;if(S.newBest)SV.bestScore=S.score}
 if(S.tut&&S.tut.step>=3)SV.tut=true;
 checkMis();SV.mis.cum.oranges+=S.oranges;SV.bank+=S.oranges;S.banked=S.oranges;
 if(win&&!S.endless&&!sentEscape){sentEscape=true;hostSend({type:'figrun:escaped'})}
 if(S.newBest&&(S.endless?d>500:true))portal('happy');
 portal('stop');save()}
/* true if an obstacle reaches the hero during the shot (fires after `warn` s) or just before it */
const clash=warn=>S.obs.some(o=>o.x+o.w>PX-60+S.speed*(warn-.55)&&o.x<PX+60+S.speed*(warn+.45));
function tutUpdate(){const T=S.tut;if(!T)return;
 if(T.step<3&&T.o){const d=T.o.x-PX;
  if(!T.wait){
   if(T.step===0&&!T.did&&d<S.speed*.36&&d>20&&S.y>=GROUND){T.wait='jump';T.did=1}
   if(T.step===1&&!T.did&&d<S.speed*.27&&d>10&&!(S.slide>0)){T.wait='slide';T.did=1}
   if(T.step===2){if(!T.did&&d<S.speed*.36&&d>20&&S.y>=GROUND){T.wait='jump';T.did=1}
    else if(T.did===1&&S.jumps===1&&S.vy>-250){T.wait='jump2';T.did=2}}}
  if(T.o.x+T.o.w<PX-80){T.step++;T.o=null;T.wait=null;T.did=0;S.next=T.step<3?260:99999;if(T.step===3)S.beamT=.8}}
 if(T.step===3){if(!S.beam&&S.beamT<=0){S.beam={high:false,t:0,warn:.9};SFX.laser()}
  if(S.beam&&!T.did&&S.beam.t>.45&&S.y>=GROUND){T.wait='laser';T.did=1}}
 S.ts+=((T.wait?.1:1)-S.ts)*.25}
function update(dt){
 const cap=S.endless?560+Math.min(220,Math.max(0,S.dist-GOAL)*.1):560;
 S.t+=dt;S.speed=Math.min(cap,S.speed+dt*9);const dx=S.speed*dt;S.dist+=dx/22;scroll+=dx;
 const z=zoneAt(S.dist);if(z!==S.zone){S.prevZone=S.zone;S.zone=z;S.zoneT=2.5;S.fade=1}
 S.fade=Math.max(0,(S.fade||0)-dt*1.2);
 S.zoneT-=dt;S.goT-=dt;S.bell-=dt;S.jt+=dt;S.knock-=dt;S.inv-=dt;S.bubble-=dt;S.shake-=dt;S.slide-=dt;
 if(!S.tut)S.chase=Math.min(100,S.chase+dt*3.2);else S.chase=Math.max(S.chase,60);
 const tbx=PX-235-S.chase*2.4;          // bike front stays >=110 px behind the hero; off screen at full gap
 S.bx+=(tbx-S.bx)*Math.min(1,dt*(S.knock>0?2:4));
 S.flash-=dt;
 if(S.zone===1){S.tramT-=dt;if(!S.tram&&S.tramT<=0){S.tram={x:W+320};S.bell=1.4;SFX.bell();toast('Ding ding! Tram on the Rambla')}}
 if(S.tram){S.tram.x-=(S.speed*sAt(YT+18)+280)*dt;if(S.tram.x<-340){S.tram=null;S.tramT=7+Math.random()*6}}
 // player physics (sub-stepped by the caller, so the jump arc is the same at 30, 60 or 165 Hz)
 S.vy+=2300*dt;S.y+=S.vy*dt;if(S.y>=GROUND){if(S.vy>500)S.fx.push({k:'dust',x:PX+10,y:GROUND,t:0},{k:'dust',x:PX+40,y:GROUND,t:.1});S.y=GROUND;S.vy=0;S.jumps=0}
 // spawn
 S.next-=dx;if(S.next<=0&&(S.endless||S.dist<GOAL-30)&&!S.hold&&!S.beam)spawn();
 const sliding=S.slide>0&&S.y>=GROUND,ph=sliding?52:104,pTop=S.y-ph,pL=PX-20,pR=PX+20;
 for(const o of S.obs){o.x-=dx;
  if(!o.done&&o.x<pR&&o.x+o.w>pL){
   const top=o.y,bot=o.y+o.h;if(S.y>top+6&&pTop<bot-6){hit(22);o.done=1}}
  if(!o.passed&&o.x+o.w<pL){o.passed=1;if(!o.done){if(o.high)S.under++;else S.over++}}}
 S.obs=S.obs.filter(o=>o.x>-200);
 for(const it of S.items){it.x-=dx;
  if(!it.got&&Math.abs(it.x-PX)<30&&it.y>pTop-14&&it.y<S.y+10){it.got=1;
   if(it.fig){S.figs++;S.charge=Math.min(5,S.charge+1);SFX.fig();if(S.charge===5&&!SV.taughtX){SV.taughtX=1;S.xHint=4}}else{S.oranges++;SFX.orange()}
   S.fx.push({k:'pop',x:it.x,y:it.y,t:0,fig:it.fig})}}
 S.items=S.items.filter(i=>i.x>-40&&!i.got);
 // trail cosmetics
 for(const p of S.trail){p.x+=p.vx*dt-dx;p.y+=p.vy*dt;p.t+=dt;p.r+=dt*4}S.trail=S.trail.filter(p=>p.t<.8);
 if(SV.trail!=='t0'){S.tt-=dt;if(S.tt<=0){S.tt=SV.trail==='t3'?.02:.06;const lo=S.slide>0&&S.y>=GROUND;
  S.trail.push({x:PX-16,y:S.y-(lo?26:50+Math.random()*60),vx:-30-Math.random()*50,vy:(SV.trail==='t1'?20:0)+(Math.random()-.5)*30,t:0,c:Math.floor(Math.random()*5),r:Math.random()*6.3})}}
 // scanner beam (telegraph `warn` seconds, then a 0.25 s shot)
 S.beamT-=dt;S.xHint=(S.xHint||0)-dt;
 if(!S.tut&&!S.beam&&S.beamT<=0&&S.dist>60&&(S.endless||S.dist<GOAL-60)){
  const busy=clash(.9);   // never fire while an obstacle will be at the hero
  if(busy){S.beamT=.15;S.hold=1}else{S.hold=0;S.beam={high:Math.random()<.5,t:0,warn:.9,twin:S.dist>600&&Math.random()<(S.endless?.4:.25)};SFX.laser()}}
 if(S.beam){const B=S.beam;B.t+=dt;
  if(B.t>B.warn&&B.t<B.warn+.25){const by=B.high?GROUND-78:GROUND-22;if(S.y>by&&pTop<by)hit(18)}
  if(B.t>B.warn+.35){if(!B.hit)S.lasers++;S.beam=null;
   if(S.tut&&S.tut.step===3){S.tut=null;SV.tut=true;save();S.next=300;S.beamT=3;toast('TUTORIAL DONE','GO!')}
   else if(B.twin&&!clash(.5)){S.beam={high:!B.high,t:.25,warn:.75};SFX.laser()}
   else S.beamT=Math.max(S.endless&&S.dist>GOAL?1.3:1.8,5-S.dist/400)+Math.random()*2}}
 for(const f of S.fx)f.t+=dt;S.fx=S.fx.filter(f=>f.t<.6);
 S.mt-=dt;if(S.mt<=0){S.mt=.25;checkMis()}
 if(!S.endless&&S.dist>=GOAL){state='win';done(true);SFX.win()}
}

/* ---------- drawing helpers ---------- */
function ink(w=3){g.lineWidth=w;g.strokeStyle=INK;g.lineJoin='round';g.lineCap='round'}
function poly(pts,fill){g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();if(fill){g.fillStyle=fill;g.fill()}g.stroke()}
function ell(x,y,rx,ry,fill,r=0){g.beginPath();g.ellipse(x,y,rx,ry,r,0,Math.PI*2);if(fill){g.fillStyle=fill;g.fill()}g.stroke()}
function rr(x,y,w,h,r,fill){g.beginPath();g.roundRect(x,y,w,h,r);if(fill){g.fillStyle=fill;g.fill()}g.stroke()}

let scroll=0;
const OBS_SPR={crate:[GROUND+2,.4],stack:[GROUND+2,.4],bench:[GROUND+2,.5],barrel:[GROUND+2,.5],
 basket:[GROUND-58,.5],laundry:[GROUND-58,.5],pot:[0,0]};
function drawObs(o){
 if(ready()){const[by,sc]=OBS_SPR[o.k];
  if(o.k==='pot'){const cx=o.x+o.w/2,hy=GROUND-127;g.strokeStyle='#2a1a12';g.lineWidth=2.5;g.beginPath();g.moveTo(cx,-10);g.lineTo(cx,hy+3);g.stroke();
   if(POT.complete)g.drawImage(POT,cx-59*.55,hy,POT.width*.55,POT.height*.55);return}
  if(o.k==='stack'){spr('props','crate',o.x+o.w/2,by,sc);spr('props','crate',o.x+o.w/2+5,by-50,sc);return}
  spr('props',o.k,o.x+o.w/2,by,sc);return}
 const {x,y,w,h}=o;ink(3);
 switch(o.k){
  case'crate':rr(x,y,w,h,3,'#b97a3f');g.beginPath();g.moveTo(x,y);g.lineTo(x+w,y+h);g.stroke();
   ['#f28c1e','#f28c1e','#e9472f'].forEach((c,i)=>ell(x+12+i*17,y-6,9,9,c));break;
  case'stall':rr(x,y+22,w,h-22,3,'#8a5a32');poly([[x-8,y+24],[x+w/2,y],[x+w+8,y+24]],'#e9472f');
   for(let i=0;i<4;i++){g.fillStyle=i%2?'#fff6e6':'#e9472f';g.fillRect(x+i*w/4,y+18,w/4,8)}g.strokeRect(x,y+18,w,8);
   ['#7b4fa3','#f28c1e','#6fae3c','#7b4fa3'].forEach((c,i)=>ell(x+14+i*22,y+36,9,8,c));break;
  case'basket':g.beginPath();g.moveTo(x+w/2,y-90);g.lineTo(x+w/2,y);g.stroke();ell(x+w/2,y+h/2,w/2,h/2,'#c08a4a');
   ['#f28c1e','#7b4fa3','#e9472f'].forEach((c,i)=>ell(x+18+i*17,y+6,9,8,c));break;
  case'bench':rr(x,y,w,10,3,'#3f6e5e');rr(x+6,y+10,8,h-10,2,'#2a1a12');rr(x+w-14,y+10,8,h-10,2,'#2a1a12');break;
  case'tram':rr(x,y,w,h,18,'#2aa198');g.fillStyle='#e8f4f0';g.fillRect(x+10,y+72,w-20,14);
   for(let i=0;i<3;i++)rr(x+14+i*44,y+18,34,40,6,'#bfe6ef');ell(x+w-14,y+h-20,6,6,'#ffe27a');
   g.fillStyle=INK;g.fillRect(x-10,GROUND-4,w+20,4);break;
  case'laundry':g.beginPath();g.moveTo(x-20,y-30);g.quadraticCurveTo(x+w/2,y-10,x+w+20,y-30);g.stroke();
   ['#fff6e6','#f0d7a8','#fff6e6'].forEach((c,i)=>poly([[x+i*40,y-20],[x+i*40+34,y-18],[x+i*40+32,y+h],[x+i*40+2,y+h-4]],c));break;
  case'arch':g.fillStyle='#9a7246';g.beginPath();g.moveTo(x-10,0);g.lineTo(x+w+10,0);g.lineTo(x+w+10,y+h);g.quadraticCurveTo(x+w/2,y+h-30,x-10,y+h);g.closePath();g.fill();g.stroke();
   g.strokeStyle='#00000030';g.lineWidth=2;for(let r=1;r<6;r++){g.beginPath();g.moveTo(x-10,y+h-r*34);g.lineTo(x+w+10,y+h-r*34);g.stroke()}break;
  case'barrel':rr(x,y,w,h,10,'#8a5a32');g.beginPath();g.moveTo(x,y+14);g.lineTo(x+w,y+14);g.moveTo(x,y+h-14);g.lineTo(x+w,y+h-14);g.stroke();break;
 }}

function drawItem(it){const b=Math.sin(S.t*6+it.x*.05)*3;ink(2);
 if(ready()){const r=it.fig?30:24,gl=g.createRadialGradient(it.x,it.y+b,2,it.x,it.y+b,r);gl.addColorStop(0,it.fig?'#fff2ffcc':'#fff6d6bb');gl.addColorStop(1,'#fff6d600');
  g.fillStyle=gl;g.beginPath();g.arc(it.x,it.y+b,r,0,7);g.fill();
  spr('props',it.fig?'fig':'orange',it.x,it.y+b+(it.fig?17:14),it.fig?.55:.5);return}
 if(it.fig){ell(it.x,it.y+b,11,13,'#7b3f8f');g.fillStyle='#5f8a37';poly([[it.x-3,it.y-12+b],[it.x+5,it.y-20+b],[it.x+4,it.y-11+b]],'#5f8a37')}
 else{ell(it.x,it.y+b,10,10,'#f28c1e');g.fillStyle='#fff3';g.beginPath();g.arc(it.x-3,it.y-3+b,3,0,7);g.fill()}}

function squirrel(x,y,lean,face){ // on the shoulder
 ink(2.5);
 g.save();g.translate(x,y);g.rotate(lean);
 g.fillStyle='#d9641e';g.beginPath();g.moveTo(-6,6);g.bezierCurveTo(-34,0,-40,-40,-14,-44);g.bezierCurveTo(-24,-30,-14,-12,0,0);g.fill();g.stroke(); // tail
 ell(0,-2,11,12,'#e0702a');ell(9,-16,10,9,'#e0702a');
 poly([[4,-23],[6,-34],[11,-24]],'#e0702a');poly([[11,-24],[16,-33],[16,-21]],'#e0702a');
 ell(12,-17,5,4.5,'#c9a24a');ell(12,-17,2.5,2.5,'#2a1a12'); // goggle eye
 g.fillStyle='#8fc3e8';poly([[-2,-8],[16,-9],[-20,-3+Math.sin(S.t*14)*3],[-24,-9+Math.sin(S.t*14)*3]],'#8fc3e8'); // scarf
 if(face==='taunt'){g.fillStyle='#e85a7a';ell(20,-13,5,3,'#e85a7a')}
 g.restore();}

function boyFrame(){
 const sliding=S.slide>0&&S.y>=GROUND,air=S.y<GROUND;
 if(S.inv>.75)return'hit';
 if(sliding)return S.slide>.55?'slide0':'slide';
 if(air){if(S.jt<.07)return'takeoff';if(S.jumps===2&&S.vy<250)return'tuck';return S.vy<120?'rise':'fall'}
 if(S.inv>.6)return'recover';
 if(S.bubble>0)return'taunt'+Math.min(2,Math.floor((1.1-S.bubble)*6));
 return'run'+(Math.floor(S.t*(9+S.speed/45))%8);
}
function player(){
 if(ready()){const f=boyFrame();
  if(S.inv>0&&S.inv<.6&&Math.floor(S.t*20)%2)return;
  spr('boy',f,PX,S.y+(f.startsWith('run')||f==='recover'||f.startsWith('taunt')?4:2),.5);
  if(S.bubble>0){ink(3);rr(PX+40,S.y-206,120,44,20,'#fff6e6');g.fillStyle=INK;g.font='22px "Dela Gothic One",sans-serif';g.fillText('PFFFT!',PX+54,S.y-176)}
  return}
 const sliding=S.slide>0&&S.y>=GROUND,air=S.y<GROUND,x=PX,y=S.y,run=S.t*16;
 if(S.inv>0&&Math.floor(S.t*20)%2)return;
 g.save();if(sliding){g.translate(x,y);g.rotate(-1.2);g.translate(-x,-y+4)}
 ink(3);
 const legA=air?.7:Math.sin(run)*.9,legB=air?-.3:-Math.sin(run)*.9;
 const leg=(a,c)=>{g.save();g.translate(x,y-50);g.rotate(a);rr(-7,0,14,30,5,c);g.translate(0,26);g.rotate(Math.max(0,-a)*1.2+.2);rr(-7,0,13,26,5,c);ell(4,28,11,6,'#f2eee6');g.restore()};
 leg(legB,'#26221f');leg(legA,'#302a26');
 // satchel strap + body
 rr(x-20,y-104,38,58,12,'#5b6b2e');
 g.beginPath();g.moveTo(x-16,y-100);g.lineTo(x+14,y-54);g.stroke();rr(x+6,y-64,22,18,4,'#8a5426');
 // arms
 const armA=air?-1.8:Math.sin(run+Math.PI)*.9;
 g.save();g.translate(x-4,y-96);g.rotate(armA);rr(-6,0,12,40,6,'#55652a');ell(0,42,6,6,'#2a1a12');g.restore();
 squirrel(x-12,y-100,air?-.2:Math.sin(run)*.05,S.bubble>0?'taunt':'');
 // head
 ell(x+4,y-120,16,17,'#a8673e');
 g.fillStyle='#3a2416';g.beginPath();g.ellipse(x-2,y-130,16,9,-.2,Math.PI,0);g.fill();g.stroke();
 for(let i=0;i<5;i++){const a=-2.6+i*.18+Math.sin(S.t*12+i)*.12;g.beginPath();g.moveTo(x-6,y-134);g.quadraticCurveTo(x-20+Math.cos(a)*10,y-150,x-6+Math.cos(a)*34,y-140+Math.sin(a)*-18);g.lineWidth=7;g.strokeStyle='#3a2416';g.stroke()}
 ink(2.5);g.fillStyle=INK;g.beginPath();g.arc(x+12,y-122,2.4,0,7);g.fill();g.beginPath();g.moveTo(x+6,y-129);g.lineTo(x+17,y-127);g.stroke();
 g.beginPath();g.moveTo(x+10,y-112);g.lineTo(x+17,y-113);g.stroke();
 g.restore();
 if(S.bubble>0){ink(3);rr(x+30,y-196,120,44,20,'#fff6e6');g.fillStyle=INK;g.font='22px "Dela Gothic One",sans-serif';g.fillText('PFFFT!',x+44,y-166)}
}

function bike(){
 if(ready()){const cx=S.bx;if(cx<-120)return;
  let f='hover'+(Math.floor(S.t*8)%3);
  if(S.knock>0)f='knock';else if(S.beam&&S.beam.t<S.beam.warn)f=Math.floor(S.beam.t*10)%2?'charge':f;else if(S.beam)f='fire';
  spr('bike',f,cx,GROUND+6+Math.sin(S.t*5)*5,.44);return}
 const bx=PX-150-S.chase*2.4,by=GROUND-110+Math.sin(S.t*5)*6;
 if(bx<-160)return;
 ink(3);
 ell(bx+20,by+80,34,8,'#43e0e0');ell(bx+90,by+80,34,8,'#43e0e0');g.fillStyle='#43e0e055';g.fillRect(bx-10,by+80,140,24);
 poly([[bx-20,by+60],[bx+10,by+30],[bx+100,by+26],[bx+140,by+48],[bx+120,by+76],[bx,by+78]],'#eef2f5');
 poly([[bx+30,by+40],[bx+100,by+36],[bx+110,by+56],[bx+40,by+62]],'#2f6fb8');
 ell(bx+128,by+52,9,9,'#ff3b30');g.fillStyle='#ff3b3055';g.beginPath();g.arc(bx+128,by+52,18,0,7);g.fill();
 // rider
 rr(bx+40,by-14,40,46,12,'#dfe5ea');ell(bx+66,by-26,18,17,'#e9eef2');rr(bx+66,by-34,18,12,5,'#1b2633');
 g.fillStyle='#ff3b30';g.fillRect(bx+70,by-30,10,3);
}

function beamDraw(){ if(!S.beam)return;const by=S.beam.high?GROUND-78:GROUND-22,t=S.beam.t,wn=S.beam.warn;
 const ex=Math.max(0,S.bx+95);
 if(t<wn){const on=Math.floor(t*14)%2;g.strokeStyle=on?'#ff5b3a':'#ff3b3088';g.lineWidth=on?3:2;g.setLineDash([12,8]);g.lineDashOffset=-t*200;g.beginPath();g.moveTo(ex,by);g.lineTo(W,by);g.stroke();g.setLineDash([]);
  otext(S.beam.high?'SLIDE!':'JUMP!',560,by-12,24,'#ff5b3a','center',5)}
 else if(t<wn+.25){g.fillStyle='#ff3b3055';g.fillRect(ex,by-12,W,24);g.fillStyle='#ff3b30dd';g.fillRect(ex,by-6,W,12);g.fillStyle='#fff';g.fillRect(ex,by-2,W,4)}}

function trailDraw(){if(!S.trail.length)return;const tr=SV.trail;
 for(const p of S.trail){const a=1-p.t/.8;
  if(tr==='t1'){g.globalAlpha=a;g.fillStyle=['#ffb3c1','#ffd1a8','#ff8fab','#fff0f3','#ffc4d6'][p.c];g.save();g.translate(p.x,p.y);g.rotate(p.r);g.beginPath();g.ellipse(0,0,6,3.4,0,0,7);g.fill();g.restore()}
  else if(tr==='t2'){g.globalCompositeOperation='lighter';g.globalAlpha=a*.9;g.fillStyle=`rgb(${GLASS[p.c]})`;g.save();g.translate(p.x,p.y);g.rotate(p.r);g.fillRect(-4,-4,8,8);g.restore()}
  else{g.globalCompositeOperation='lighter';g.globalAlpha=a*.7;g.strokeStyle='#43e0e0';g.lineWidth=5*a+1;g.beginPath();g.moveTo(p.x,p.y);g.lineTo(p.x+22,p.y);g.stroke()}}
 g.globalAlpha=1;g.globalCompositeOperation='source-over'}
function film(){g.drawImage(VIG,0,0);g.globalAlpha=.9;const ox=Math.random()*256|0,oy=Math.random()*256|0;
 for(let y=-oy;y<H;y+=256)for(let x=-ox;x<W;x+=256)g.drawImage(GRAIN,x,y);g.globalAlpha=1}
/* ================= UI: clean mobile-game style =================
   Translucent dark glass panels for information, chunky bevelled buttons for actions,
   one display face with a soft outline, generous spacing. */
const UI={gold:['#FFE38C','#FFB51F','#E89A0C','#2A1710'],teal:['#8AF3E6','#22B3A4','#1A9387'],coral:['#FFB0A0','#FF5E4D','#E04636'],
 plum:['#EBC4FF','#8E4BBE','#7B3FA8'],slate:['#7D706A','#4A3F3A','#3A302B'],cream:'#FFF8EC',dim:'rgba(255,248,236,.62)',edge:'#2A1710'};
let PRESS={id:null,t:0};
const rrp=(x,y,w,h,r)=>{g.beginPath();g.roundRect(x,y,w,h,r)};
function glass(x,y,w,h,r=18,a=.72){g.save();g.shadowColor='rgba(0,0,0,.4)';g.shadowBlur=22;g.shadowOffsetY=8;g.fillStyle=`rgba(20,13,10,${a})`;rrp(x,y,w,h,r);g.fill();g.restore();
 const hl=g.createLinearGradient(0,y,0,y+Math.min(h,120));hl.addColorStop(0,'rgba(255,240,215,.09)');hl.addColorStop(1,'rgba(255,240,215,0)');g.fillStyle=hl;rrp(x,y,w,h,r);g.fill();
 g.lineWidth=1.5;g.strokeStyle='rgba(255,230,190,.22)';rrp(x+.75,y+.75,w-1.5,h-1.5,r);g.stroke()}
function label(t,x,y,size,fill=UI.cream,align='left',face=FONT){if(touchUI)size=Math.max(size,16);g.font=`${face===FONT?'800 ':''}${size}px ${face}`;g.textAlign=align;g.lineJoin='round';
 g.fillStyle='rgba(0,0,0,.4)';g.fillText(t,x,y+Math.max(2,size*.08));g.lineWidth=Math.max(3,size/7);g.strokeStyle=UI.edge;g.strokeText(t,x,y);g.fillStyle=fill;g.fillText(t,x,y);g.textAlign='left'}
function txt(t,x,y,size,fill=UI.cream,align='left',wt=800){if(touchUI)size=Math.max(size,15);g.font=`${wt} ${size}px ${BODY}`;g.textAlign=align;g.fillStyle=fill;g.fillText(t,x,y);g.textAlign='left'}
const tw=(t,size,f=FONT,wt=f===FONT?'800':'')=>{if(touchUI)size=Math.max(size,f===FONT?16:15);g.font=`${wt} ${size}px ${f}`;return g.measureText(t).width};   // same size floor as label()/txt()
function hand(t,x,y,size,fill='#FFC23A',rot=-.05,align='left'){if(touchUI)size=Math.max(size,20);g.save();g.translate(x,y);g.rotate(rot);g.font=`700 ${size}px ${HAND}`;g.textAlign=align;g.fillStyle='rgba(0,0,0,.45)';g.fillText(t,1,2);g.fillStyle=fill;g.fillText(t,0,0);g.restore()}
function keychip(k,x,y){if(touchUI)return;g.font=`900 13px ${BODY}`;const w=Math.max(26,g.measureText(k).width+14);
 g.fillStyle='rgba(20,13,10,.85)';rrp(x-w/2,y-11,w,22,7);g.fill();g.lineWidth=1.5;g.strokeStyle='rgba(255,230,190,.4)';g.stroke();txt(k,x,y+5,13,UI.cream,'center',900)}
/* pill button, as on garywizart.com (fully round, flat fill, no border), in the film's dawn palette; keys are keyboard shortcuts */
function btn(x,y,w,h,t,act,{c=UI.gold,sub='',keys=[],cap='',size=26,dim=false,ico=null,id=t,outline=false}={}){
 const pr=PRESS.id===id&&performance.now()-PRESS.t<150,s=pr?.96:1,r=h/2,ink=c[3]||UI.cream;
 g.save();g.translate(x+w/2,y+h/2+(pr?1:0));g.scale(s,s);g.translate(-w/2,-h/2);g.globalAlpha=dim?.5:1;
 if(outline){g.fillStyle='rgba(20,13,10,.35)';rrp(0,0,w,h,r);g.fill();g.lineWidth=2.5;g.strokeStyle=c[1];rrp(1.25,1.25,w-2.5,h-2.5,r);g.stroke()}
 else{g.save();g.shadowColor='rgba(0,0,0,.38)';g.shadowBlur=pr?6:16;g.shadowOffsetY=pr?2:6;g.fillStyle=pr?c[2]:c[1];rrp(0,0,w,h,r);g.fill();g.restore()}
 const fg=outline?c[1]:ink,cy=h/2,ix=ico?28:0;
 if(ico)ico(w/2-tw(t,size)/2-6,sub?cy-10:cy,size*.9,fg);
 g.font=`800 ${touchUI?Math.max(size,16):size}px ${FONT}`;g.textAlign='center';g.fillStyle=fg;g.fillText(t,w/2+ix/2,sub?cy+size*.12-6:cy+size*.36);g.textAlign='left';
 if(sub)txt(sub,w/2,cy+size*.12+16,14,outline?UI.dim:(ink===UI.cream?'rgba(255,248,236,.85)':'rgba(42,23,16,.78)'),'center',700);
 g.restore();if(cap)keychip(cap,x+w-14,y+2);
 BTN.push({x,y,w,h,act,id,up:arguments[6]?.up});for(const k of keys)KEYS[k]=act}
function circleBtn(x,y,r,draw,act,{a=.72,c=null,id}={}){g.save();g.shadowColor='rgba(0,0,0,.4)';g.shadowBlur=12;g.shadowOffsetY=4;
 if(c){const gr=g.createLinearGradient(0,y-r,0,y+r);gr.addColorStop(0,c[0]);gr.addColorStop(1,c[1]);g.fillStyle=gr}else g.fillStyle=`rgba(20,13,10,${a})`;
 g.beginPath();g.arc(x,y,r,0,7);g.fill();g.restore();if(!c){g.lineWidth=1.5;g.strokeStyle='rgba(255,230,190,.3)';g.beginPath();g.arc(x,y,r,0,7);g.stroke()}
 draw&&draw(x,y,r);if(act)BTN.push({x:x-r-8,y:y-r-8,w:2*r+16,h:2*r+16,act,id})}
/* vector icons */
const I={
 pause:(x,y,r)=>{g.fillStyle=UI.cream;rrp(x-r*.32,y-r*.36,r*.22,r*.72,3);g.fill();rrp(x+r*.1,y-r*.36,r*.22,r*.72,3);g.fill()},
 play:(x,y,s)=>{g.fillStyle=UI.cream;g.strokeStyle=UI.edge;g.lineWidth=3;g.beginPath();g.moveTo(x-s*.28,y-s*.36);g.lineTo(x+s*.36,y);g.lineTo(x-s*.28,y+s*.36);g.closePath();g.stroke();g.fill()},
 back:(x,y,r)=>{g.strokeStyle=UI.cream;g.lineWidth=4;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(x+r*.25,y-r*.38);g.lineTo(x-r*.2,y);g.lineTo(x+r*.25,y+r*.38);g.stroke()},
 sound:(x,y,r)=>{g.fillStyle=UI.cream;g.beginPath();g.moveTo(x-r*.45,y-r*.16);g.lineTo(x-r*.22,y-r*.16);g.lineTo(x+r*.05,y-r*.4);g.lineTo(x+r*.05,y+r*.4);g.lineTo(x-r*.22,y+r*.16);g.lineTo(x-r*.45,y+r*.16);g.fill();
  g.strokeStyle=UI.cream;g.lineWidth=2.5;g.lineCap='round';if(muted){g.beginPath();g.moveTo(x+r*.18,y-r*.18);g.lineTo(x+r*.48,y+r*.18);g.moveTo(x+r*.48,y-r*.18);g.lineTo(x+r*.18,y+r*.18);g.stroke()}
  else{g.beginPath();g.arc(x+r*.08,y,r*.26,-.9,.9);g.stroke();g.beginPath();g.arc(x+r*.08,y,r*.46,-.9,.9);g.stroke()}},
 up:(x,y,r)=>{g.strokeStyle=UI.cream;g.lineWidth=6;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(x-r*.32,y+r*.12);g.lineTo(x,y-r*.22);g.lineTo(x+r*.32,y+r*.12);g.stroke()},
 down:(x,y,r)=>{g.strokeStyle=UI.cream;g.lineWidth=6;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(x-r*.32,y-r*.12);g.lineTo(x,y+r*.22);g.lineTo(x+r*.32,y-r*.12);g.stroke()},
 lock:(x,y,s)=>{g.strokeStyle=UI.cream;g.lineWidth=3;g.beginPath();g.arc(x,y-s*.12,s*.2,Math.PI,0);g.stroke();g.fillStyle=UI.cream;rrp(x-s*.3,y-s*.12,s*.6,s*.46,4);g.fill()},
 check:(x,y,r)=>{g.strokeStyle=UI.cream;g.lineWidth=3.5;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(x-r*.4,y);g.lineTo(x-r*.1,y+r*.3);g.lineTo(x+r*.42,y-r*.32);g.stroke()},
 bag:(x,y,s)=>{g.fillStyle=UI.cream;g.strokeStyle=UI.edge;g.lineWidth=2.5;rrp(x-s*.32,y-s*.16,s*.64,s*.52,6);g.fill();g.stroke();g.strokeStyle=UI.cream;g.lineWidth=3;g.beginPath();g.arc(x,y-s*.16,s*.16,Math.PI,0);g.stroke()},
 orange:(x,y,s)=>{if(ready())spr('props','orange',x,y+s*.48,s/57*1.05)},
 fig:(x,y,s,a=1)=>{if(ready())spr('props','fig',x,y+s*.5,s/69*1.05,a)}};
function chip(x,y,w,h,ico,val,{c='rgba(20,13,10,.72)'}={}){g.fillStyle=c;rrp(x,y,w,h,h/2);g.fill();g.lineWidth=1.5;g.strokeStyle='rgba(255,230,190,.25)';g.stroke();
 ico(x+h/2+2,y+h/2,h*.82);label(val,x+h+8,y+h/2+h*.2,h*.5,UI.cream,'left')}
function bar(x,y,w,h,p,c=UI.gold,bg='rgba(0,0,0,.45)'){g.fillStyle=bg;rrp(x,y,w,h,h/2);g.fill();if(p>0){const gr=g.createLinearGradient(0,y,0,y+h);gr.addColorStop(0,c[0]);gr.addColorStop(1,c[1]);g.fillStyle=gr;rrp(x,y,Math.max(h,w*Math.min(1,p)),h,h/2);g.fill()}}
function banner(t,y,c=UI.teal,sub){const w=tw(t,18)+44+(sub?tw(sub,18)+70:0),x=W/2-w/2;g.save();g.shadowColor='rgba(0,0,0,.4)';g.shadowBlur=14;g.shadowOffsetY=5;
 const gr=g.createLinearGradient(0,y,0,y+42);gr.addColorStop(0,c[1]);gr.addColorStop(1,c[2]);g.fillStyle=gr;rrp(x,y,w,42,21);g.fill();g.restore();g.lineWidth=2.5;g.strokeStyle=UI.edge;rrp(x,y,w,42,21);g.stroke();
 label(t,x+22,y+28,18,UI.cream);if(sub){const sx=x+w-tw(sub,18)-46;g.fillStyle='rgba(20,13,10,.45)';rrp(sx-8,y+6,tw(sub,18)+46,30,15);g.fill();label(sub,sx,y+28,18,'#FFE38C');I.orange(sx+tw(sub,18)+18,y+21,24)}}
const fmt=n=>Math.floor(n).toLocaleString('en');

/* ---------- loading ---------- */
let fontsOK=false;
(document.fonts?Promise.race([Promise.all([document.fonts.load(`40px "Dela Gothic One"`),document.fonts.load(`800 16px "Bricolage Grotesque"`),document.fonts.load(`700 16px "Figtree"`),document.fonts.load(`700 20px "Caveat"`)]),new Promise(r=>setTimeout(r,3000))]):Promise.resolve()).then(()=>fontsOK=true,()=>fontsOK=true);
const IMGS=()=>[...Object.values(IMG),...Object.values(BG),COVER,ICON,POT,FGA,TRAM];
const loadP=()=>{const a=IMGS();return(a.filter(i=>i.complete&&i.naturalWidth).length+(fontsOK?1:0))/(a.length+1)};
let shown=0;
function loadingScreen(dt){const p=loadP();shown+=(p-shown)*Math.min(1,dt*8);
 const bg=g.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#3A1D12');bg.addColorStop(1,'#120A07');g.fillStyle=bg;g.fillRect(0,0,W,H);
 const rg=g.createRadialGradient(W/2,H*.42,10,W/2,H*.42,420);rg.addColorStop(0,'rgba(255,180,90,.22)');rg.addColorStop(1,'rgba(255,180,90,0)');g.fillStyle=rg;g.fillRect(0,0,W,H);
 label('HUNGRY DAWN',W/2,228,64,'#FFC23A','center',LOGO);hand('The Fig Run',W/2,270,30,UI.cream,-.04,'center');
 bar(W/2-180,318,360,14,shown);txt(Math.round(shown*100)+'%',W/2,358,15,UI.dim,'center',900);
 txt('Waking up La Boqueria…',W/2,500,14,'rgba(255,248,236,.4)','center',700)}

/* ---------- HUD ---------- */
function hud(){
 const tg=g.createLinearGradient(0,0,0,130);tg.addColorStop(0,'rgba(15,9,6,.55)');tg.addColorStop(1,'rgba(15,9,6,0)');g.fillStyle=tg;g.fillRect(0,0,W,130);
 const D=Math.floor(S.dist),pts=fmt(S.figs*30+S.oranges*10+D);label(pts,22,56,40);label('PTS',30+tw(pts,40),56,18,'#FFC23A');
 txt(S.endless?`ENDLESS · LAP ${Math.floor(S.dist/GOAL)+1}`:'STORY RUN',24,78,14,UI.dim,'left',900);
 // patrol gap
 const p=Math.max(0,Math.min(1,S.chase/100)),danger=S.chase<30,py=92,t0=50,t1=204,by=py+38,bxm=t1-26-p*(t1-t0-26);
 glass(18,py,214,58,22,danger?.78:.6);if(danger){g.save();g.globalAlpha=.55+.35*Math.sin(S.t*10);g.lineWidth=3;g.strokeStyle='#FF5E4D';rrp(17,py-1,216,60,23);g.stroke();g.restore()}
 txt('PATROL',36,py+20,12,danger?'#FF8A7A':UI.dim,'left',900);txt(danger?'CLOSE!':p>.7?'SAFE':'GAINING',214,py+20,12,danger?'#FF8A7A':p>.7?'#8AF3E6':'#FFC23A','right',900);
 bar(t0,by-4,t1-t0,8,0,UI.gold,'rgba(255,255,255,.12)');
 const gr=g.createLinearGradient(bxm,0,t1,0);gr.addColorStop(0,danger?'#FF5E4D':'rgba(255,94,77,.35)');gr.addColorStop(1,danger?'#FF9A8A':'rgba(255,248,236,.35)');g.fillStyle=gr;rrp(bxm,by-4,t1-bxm,8,4);g.fill();
 icon(2,bxm,by,danger?40:34);icon(0,t1,by,34);
 // route
 const r0=330,r1=630,ry=26,lp=S.endless?(S.dist%GOAL)/GOAL:Math.min(1,S.dist/GOAL),px=r0+(r1-r0)*lp;
 bar(r0,ry-4,r1-r0,8,lp,UI.gold,'rgba(255,255,255,.16)');
 const names=['BOQUERIA','RAMBLA','GÒTIC'],edges=[0,ZONES[1].from,ZONES[2].from,GOAL];
 for(let i=0;i<3;i++){const a=r0+(r1-r0)*edges[i]/GOAL,b=r0+(r1-r0)*edges[i+1]/GOAL;
  if(i){g.fillStyle=S.dist%GOAL>=edges[i]||(!S.endless&&S.dist>=edges[i])?'#FFC23A':'rgba(255,248,236,.5)';g.beginPath();g.arc(a,ry,5,0,7);g.fill()}
  txt(names[i],(a+b)/2,ry+25,14,S.zone===i?'#FFC23A':'rgba(255,248,236,.55)','center',900)}
 if(!S.endless)I.fig(r1+14,ry,26);
 g.save();g.shadowColor='rgba(0,0,0,.5)';g.shadowBlur=8;icon(0,px,ry,30);g.restore();
 txt(S.endless?fmt(D)+' m':`${fmt(Math.min(D,GOAL))} / ${fmt(GOAL)} m`,(r0+r1)/2,ry+46,15,UI.cream,'center',900);
 // squirrel charge
 const full=S.charge>=5,cx=W-232;glass(cx,16,214,52,26,full?.82:.6);
 if(full){g.save();g.globalAlpha=.5+.3*Math.sin(S.t*8);g.lineWidth=3;g.strokeStyle='#D9A0FF';rrp(cx-2,14,218,56,28);g.stroke();g.restore()}
 icon(1,cx+26,42,full?46+Math.sin(S.t*10)*3:40);
 for(let i=0;i<5;i++)I.fig(cx+66+i*30,38,26,i<S.charge?1:.22);
 if(full)keychip('X',cx+204,18);
 // pause
 circleBtn(W-40,100,22,I.pause,()=>pauseGame(),{id:'pause'});
 if(S.xHint>0&&!(S.zoneT>0&&S.zoneT<2.5)&&!(S.tut&&S.tut.wait))banner(touchUI?'Tap the squirrel to fire!':'5 figs! Press X to fire the squirrel',150,UI.plum);
}
function touchDraw(){if(!touchUI)return;
 g.save();g.globalAlpha=.75;
 circleBtn(54,H-56,40,(x,y,r)=>I.down(x,y,r*1.15),null,{a:.3});
 circleBtn(W-56,H-56,42,(x,y,r)=>I.up(x,y,r*1.15),null,{a:.3});g.restore();
 const full=S.charge>=5,pz=full?1+Math.sin(S.t*10)*.05:1;
 if(full)circleBtn(W-56,H-152,32*pz,(x,y)=>icon(1,x,y,48*pz),taunt,{c:UI.plum,id:'sq'});
 else{g.save();g.globalAlpha=.35;circleBtn(W-56,H-152,28,(x,y)=>icon(1,x,y,40),taunt,{a:.35,id:'sq'});g.restore()}}
function toast(t,r){TOASTS.push({t,r,a:0})}
function toastDraw(dt){if(state==='title'||state==='shop'){TOASTS.length=0;return}
 const T=TOASTS[0],inRun=state==='run'||state==='pause';if(!T||(inRun&&S.zoneT>0&&S.zoneT<2.5))return;if(state!=='pause')T.a+=dt;if(T.a>(inRun?2.2:3)){TOASTS.shift();return}
 const len=inRun?2.2:3,k=Math.min(1,T.a*5,(len-T.a)*3),e=1-Math.pow(1-Math.max(0,k),3);g.save();g.globalAlpha=Math.max(0,k);g.translate(0,(e-1)*(inRun?-16:40));
 miniToast(T,inRun?84:12,!inRun);g.restore()}
/* during a run: a small chip under the route bar, so the play area stays clear (full text shows on the results screen) */
function miniToast(T,y,full){const head=full?T.t.replace('MISSION  ✓  ',''):T.t.startsWith('MISSION')?'MISSION':T.t,w=tw(head,15)+(T.r?tw(T.r,15)+64:40),x=W/2-w/2;
 g.save();g.shadowColor='rgba(0,0,0,.4)';g.shadowBlur=10;g.shadowOffsetY=3;g.fillStyle='rgba(14,107,98,.92)';rrp(x,y,w,30,15);g.fill();g.restore();
 g.lineWidth=2;g.strokeStyle=UI.edge;rrp(x,y,w,30,15);g.stroke();const ck=T.t.startsWith('MISSION')||T.r;if(ck)I.check(x+18,y+15,13);label(head,ck?x+32:x+20,y+21,15,UI.cream);
 if(T.r){const rx=x+32+tw(head,15)+8;label(T.r,rx,y+21,15,'#FFE38C');I.orange(rx+tw(T.r,15)+12,y+14,18)}}
function tutDraw(){const T=S.tut;if(!T||!T.wait)return;
 const msg={jump:['Jump the crate',touchUI?'Tap the right side':'Press SPACE'],slide:['Slide under the basket',touchUI?'Tap the left side':'Press ↓'],
  jump2:['Double jump!',touchUI?'Tap again in the air':'SPACE again in the air'],laser:['Jump the low laser',touchUI?'Tap the right side':'Press SPACE']}[T.wait];
 const x=W/2+40,y=150,w=Math.max(tw(msg[0],26),tw(msg[1],16,BODY,900))+80;glass(x-w/2,y,w,92,24,.8);
 txt(`TUTORIAL ${Math.min(4,T.step+1)}/4`,x,y+24,12,'#FFC23A','center',900);label(msg[0],x,y+56,26,UI.cream,'center');
 const pz=1+Math.sin(performance.now()/130)*.05;g.save();g.translate(x,y+78);g.scale(pz,pz);txt(msg[1],0,0,16,'#8AF3E6','center',900);g.restore();
 if(T.o){const ox=T.o.x+T.o.w/2,oy=T.o.high?GROUND-150:GROUND-T.o.h-36,b=Math.sin(performance.now()/110)*6;layer(1);
  g.fillStyle='#FFC23A';g.strokeStyle=UI.edge;g.lineWidth=3;g.beginPath();g.moveTo(ox-14,oy-30+b);g.lineTo(ox+14,oy-30+b);g.lineTo(ox,oy-8+b);g.closePath();g.fill();g.stroke();screen()}}
function zoneCard(){if(S.zoneT<=0||S.zoneT>2.5||(S.tut&&S.tut.wait))return;const t=2.5-S.zoneT,a=Math.min(1,t/.3,(2.5-t)/.5),e=1-Math.pow(1-Math.min(1,t/.6),3);
 g.save();g.globalAlpha=a;const y=210,len=260*e;
 const sh=g.createLinearGradient(0,y-70,0,y+40);sh.addColorStop(0,'rgba(15,9,6,0)');sh.addColorStop(.5,'rgba(15,9,6,.55)');sh.addColorStop(1,'rgba(15,9,6,0)');g.fillStyle=sh;g.fillRect(0,y-70,W,110);
 txt(`ZONE ${S.zone+1}  ·  ${SUB[S.zone].toUpperCase()}`,W/2,y-36,14,'#FFC23A','center',900);
 label(ZONES[S.zone].name.toUpperCase(),W/2,y+12,48,UI.cream,'center');
 g.strokeStyle='rgba(255,194,58,.8)';g.lineWidth=2;g.beginPath();g.moveTo(W/2-len,y+30);g.lineTo(W/2+len,y+30);g.stroke();
 g.fillStyle='#FFC23A';g.save();g.translate(W/2,y+30);g.rotate(Math.PI/4);g.fillRect(-5,-5,10,10);g.restore();g.restore()}
function goSplash(){if(S.goT<=0)return;const t=1.3-S.goT;
 if(t<.55){const s=1+Math.max(0,.2-t)*2;g.save();g.translate(W/2,H/2-30);g.scale(s,s);label('READY',0,0,60,UI.cream,'center');g.restore()}
 else{const s=1+(t-.55)*.5,a=Math.min(1,(1.3-t)*3);g.globalAlpha=a;g.save();g.translate(W/2,H/2-20);g.scale(s,s);label('GO!',0,0,104,'#FFC23A','center');g.restore();g.globalAlpha=1}}

/* ---------- screens ---------- */
function dimBg(a=.55){g.fillStyle=`rgba(12,7,5,${a})`;g.fillRect(0,0,W,H)}
function topBar(){chip(W-226,18,150,40,I.orange,fmt(SV.bank));circleBtn(W-40,38,20,I.sound,toggleMute,{id:'snd'});KEYS.KeyM=toggleMute}
function titleScreen(){dimBg(.5);
 const v=g.createLinearGradient(0,0,W,0);v.addColorStop(0,'rgba(12,7,5,.2)');v.addColorStop(.42,'rgba(12,7,5,.25)');v.addColorStop(1,'rgba(12,7,5,.7)');g.fillStyle=v;g.fillRect(0,0,W,H);
 if(COVER.complete&&COVER.naturalWidth){const h=452,w=COVER.naturalWidth*h/COVER.naturalHeight,x=36,y=44;
  g.save();g.shadowColor='rgba(0,0,0,.55)';g.shadowBlur=30;g.shadowOffsetY=12;g.fillStyle='#000';rrp(x,y,w,h,24);g.fill();g.restore();
  g.save();rrp(x,y,w,h,24);g.clip();g.drawImage(COVER,x,y,w,h);const sh=g.createLinearGradient(0,y+h*.6,0,y+h);sh.addColorStop(0,'rgba(0,0,0,0)');sh.addColorStop(1,'rgba(0,0,0,.55)');g.fillStyle=sh;g.fillRect(x,y,w,h);g.restore();
  g.lineWidth=2;g.strokeStyle='rgba(255,230,190,.35)';rrp(x,y,w,h,24);g.stroke();
  txt('BASED ON THE SHORT FILM',x+w/2,y+h-42,11,UI.dim,'center',800);hand('by Gary WizArt',x+w/2,y+h-14,30,'#FFC23A',-.05,'center')}
 topBar();
 label('HUNGRY DAWN',414,124,58,'#FFC23A','left',LOGO);hand('The Fig Run · Barcelona, 2094',420,158,28,UI.cream,-.04);
 const eOpen=SV.best>=ZONES[2].from,fresh=!SV.best&&!SV.tut;
 if(fresh){btn(414,184,510,112,'PLAY',()=>start(false),{sub:'Story · 1,500 m to the rooftop',keys:['Enter','Space'],cap:'ENTER',size:44});
  btn(414,318,248,64,'SHOP',()=>{state='shop';shopSel=0;SFX.click()},{c:UI.plum,keys:['KeyS'],cap:'S',size:22,ico:I.bag});
  btn(676,318,248,64,'ENDLESS',()=>{SFX.nope();shopMsg={t:'Reach the Gothic Quarter in Story to unlock',a:0}},{c:UI.slate,keys:['KeyE'],cap:'E',size:22,ico:I.lock,dim:true});
  txt(touchUI?'Tap right: jump · Tap left: slide':'SPACE jump ×2 · ↓ slide · X squirrel · P pause · M sound',669,420,touchUI?16:14,UI.dim,'center',800);
  if(shopMsg){shopMsg.a+=1/60;if(shopMsg.a>2.5)shopMsg=null;else banner(shopMsg.t,436,UI.coral)}return}
 btn(414,176,300,88,'PLAY',()=>start(false),{sub:SV.bestScore?`Story · best ${fmt(SV.bestScore)}`:'Story · 1,500 m to the rooftop',keys:['Enter','Space'],cap:'ENTER',size:34});
 btn(726,176,198,88,'ENDLESS',()=>{if(eOpen)start(true);else{SFX.nope();shopMsg={t:'Reach the Gothic Quarter in Story to unlock',a:0}}},
  {c:eOpen?UI.teal:UI.slate,sub:eOpen?(SV.bestEndless?`Best ${fmt(SV.bestEndless)} m`:'How far?'):'Reach Gòtic',keys:['KeyE'],cap:'E',size:24,ico:eOpen?null:I.lock,dim:!eOpen});
 glass(414,284,510,166,22);label('MISSIONS',436,316,20,UI.cream);txt(`${SV.mis.done.length}/${MIS.length} DONE`,902,314,13,UI.dim,'right',900);
 if(!SV.mis.active.length)txt('Every mission complete. Respect.',436,360,16,UI.cream,'left',800);
 SV.mis.active.forEach((id,i)=>{const m=misById(id),v=Math.min(m[3],Math.floor(m[2](runStats(),SV.mis.cum))),y=346+i*36;
  txt(m[1],436,y,15,UI.cream,'left',800);bar(436,y+9,330,6,v/m[3],UI.teal,'rgba(255,255,255,.12)');
  if(m[3]>1)txt(`${fmt(v)}/${fmt(m[3])}`,770,y,12,UI.dim,'right',900);
  chip(790,y-14,112,30,I.orange,'+'+m[4],{c:'rgba(255,181,31,.18)'})});
 btn(414,462,170,58,'SHOP',()=>{state='shop';shopSel=0;SFX.click()},{c:UI.plum,keys:['KeyS'],cap:'S',size:24,ico:I.bag});
 txt(touchUI?'Tap right: jump · Tap left: slide · Tap squirrel: fire':'SPACE jump ×2 · ↓ slide · X squirrel · P pause · M sound',600,497,13,UI.dim,'left',800);
 if(shopMsg){shopMsg.a+=1/60;if(shopMsg.a>2.5)shopMsg=null;else banner(shopMsg.t,436,UI.coral)}}
function tierOf(price){return price>=800?UI.gold:price>=450?UI.plum:price>=150?UI.teal:UI.slate}
function shopScreen(){dimBg(.72);
 circleBtn(44,40,22,I.back,toMenu,{id:'back'});KEYS.Escape=KEYS.Backspace=toMenu;label('SHOP',80,52,36,UI.cream);topBar();
 const act=i=>{const[type,id,name,price]=SHOP[i];shopSel=i;const owned=SV.owned.includes(id);
  if(owned){SV[type==='j'?'jacket':'trail']=id;SFX.click();save();return}
  if(SV.bank>=price){SV.bank-=price;SV.owned.push(id);SV[type==='j'?'jacket':'trail']=id;SFX.buy();save();shopMsg={t:name+' unlocked!',a:0,ok:1}}
  else{SFX.nope();shopMsg={t:`Need ${fmt(price-SV.bank)} more oranges`,a:0}}};
 KEYS.ArrowRight=()=>{shopSel=(shopSel+1)%SHOP.length;SFX.click()};KEYS.ArrowLeft=()=>{shopSel=(shopSel+SHOP.length-1)%SHOP.length;SFX.click()};
 KEYS.ArrowDown=()=>{shopSel=shopSel<7?Math.min(SHOP.length-1,7+Math.floor(shopSel*4/7)):shopSel};KEYS.ArrowUp=()=>{shopSel=shopSel>=7?Math.round((shopSel-7)*7/4):shopSel};
 KEYS.Enter=KEYS.Space=()=>act(shopSel);
 txt('JACKETS',40,98,13,'#FFC23A','left',900);txt('TRAILS',40,352,13,'#FFC23A','left',900);
 SHOP.forEach(([type,id,name,price],i)=>{const jt=type==='j',x=jt?36+i*127:36+(i-7)*223,y=jt?108:362,w=jt?119:215;let h=228;
  const owned=SV.owned.includes(id),on=SV[jt?'jacket':'trail']===id,sel=i===shopSel&&!touchUI,c=tierOf(price);if(!jt)h=146;
  g.save();g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=16;g.shadowOffsetY=6;const cg=g.createLinearGradient(0,y,0,y+h);cg.addColorStop(0,c[1]);cg.addColorStop(1,c[2]);g.fillStyle=cg;rrp(x,y,w,h,18);g.fill();g.restore();
  const rg=g.createRadialGradient(x+w/2,y+h*.35,4,x+w/2,y+h*.35,w*.8);rg.addColorStop(0,'rgba(255,255,255,.28)');rg.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=rg;rrp(x,y,w,h,18);g.fill();
  g.lineWidth=sel||on?3.5:2.5;g.strokeStyle=on?'#FFF8EC':sel?'#FFC23A':UI.edge;rrp(x,y,w,h,18);g.stroke();
  if(jt){const pv=id==='j0'?null:jacketPreview(id),m=META.boy.run3,sc=.43;
   if(ready())g.drawImage(pv||IMG.boy,pv?0:m[0],pv?0:m[1],m[2],m[3],x+w/2-m[4]*sc,y+156-m[5]*sc,m[2]*sc,m[3]*sc);
   label(name,x+w/2,y+180,15,UI.cream,'center')}
  else{g.save();rrp(x+8,y+8,w-16,62,12);g.clip();g.fillStyle='rgba(20,13,10,.7)';g.fillRect(x+8,y+8,w-16,62);
   for(let k=0;k<14;k++){const px=x+24+k*13,py=y+40+Math.sin(k*1.7+performance.now()/300)*10,a=k/14;
    if(id==='t0'){g.fillStyle=`rgba(255,246,230,${a*.5})`;g.beginPath();g.ellipse(px,y+56,6+k,3,0,0,7);g.fill()}
    else if(id==='t1'){g.fillStyle=['#ffb3c1','#ffd1a8','#ff8fab'][k%3];g.globalAlpha=a;g.beginPath();g.ellipse(px,py,6,3.4,k,0,7);g.fill()}
    else if(id==='t2'){g.globalCompositeOperation='lighter';g.globalAlpha=a;g.fillStyle=`rgb(${GLASS[k%5]})`;g.fillRect(px-4,py-4,8,8)}
    else{g.globalCompositeOperation='lighter';g.globalAlpha=a*.8;g.strokeStyle='#43e0e0';g.lineWidth=2+k*.3;g.beginPath();g.moveTo(px,y+40);g.lineTo(px+14,y+40);g.stroke()}
    g.globalAlpha=1;g.globalCompositeOperation='source-over'}g.restore();label(name,x+w/2,y+92,16,UI.cream,'center')}
  const by=y+h-38,bw=w-20,bx=x+10;
  if(on){g.fillStyle='rgba(20,13,10,.45)';rrp(bx,by,bw,28,14);g.fill();if(bw>120){I.check(bx+22,by+14,14);txt('EQUIPPED',bx+bw/2+10,by+19,12,UI.cream,'center',900)}else txt('EQUIPPED',bx+bw/2,by+19,12,UI.cream,'center',900)}
  else if(owned){g.fillStyle='rgba(255,248,236,.9)';rrp(bx,by,bw,28,14);g.fill();txt('USE',bx+bw/2,by+19,13,UI.edge,'center',900)}
  else{const can=SV.bank>=price,pt=fmt(price);g.fillStyle=can?'#FFB51F':'rgba(20,13,10,.55)';rrp(bx,by,bw,28,14);g.fill();g.lineWidth=2;g.strokeStyle=UI.edge;g.stroke();
   const ww=tw(pt,16)+26;I.orange(bx+bw/2-ww/2+9,by+14,20);label(pt,bx+bw/2-ww/2+24,by+20,16,can?UI.cream:'#FF9A8A')}
  BTN.push({x,y,w,h,act:()=>act(i)})});
 if(shopMsg){shopMsg.a+=1/60;if(shopMsg.a>2.2)shopMsg=null;else banner(shopMsg.t,494,shopMsg.ok?UI.teal:UI.coral)}}
function rankBadge(r,x,y){const c={S:UI.gold,A:UI.plum,B:UI.teal,C:UI.slate}[r];g.save();g.translate(x,y);g.rotate(.08);
 g.shadowColor='rgba(0,0,0,.5)';g.shadowBlur=16;g.shadowOffsetY=6;g.beginPath();for(let i=0;i<6;i++){const a=i/6*Math.PI*2-Math.PI/2;g.lineTo(Math.cos(a)*50,Math.sin(a)*50)}g.closePath();
 const gr=g.createLinearGradient(0,-50,0,50);gr.addColorStop(0,c[0]);gr.addColorStop(.6,c[1]);gr.addColorStop(1,c[2]);g.fillStyle=gr;g.fill();g.shadowColor='transparent';g.lineWidth=3.5;g.strokeStyle=UI.edge;g.stroke();
 label(r,0,22,58,UI.cream,'center');txt('RANK',0,-28,11,'rgba(42,23,16,.8)','center',900);g.restore()}
function results(win){
 if(win){rays(250,330,'#F6C25D','#F9D98A',20,performance.now()/6000);g.drawImage(VIG,0,0);dimBg(.15)}else dimBg(.62);
 if(ready()){if(win)spr('boy','share',240,478,.85);else{g.save();g.translate(210,450);g.rotate(-.08);spr('boy','hit',0,0,.8);g.restore()}}
 {const t=win?'BREAKFAST SHARED!':S.endless?'CAUGHT!':'BUSTED!',fs=Math.min(win?44:58,Math.floor((win?44:58)*456/tw(t,win?44:58)));label(t,694,82,fs,win?'#FFC23A':'#FF6A5A','center')}
 const rows=[['Distance',fmt(S.endless?S.dist:Math.min(GOAL,S.dist))+' m'],['Figs × 30','+'+fmt(S.figs*30)],['Oranges × 10','+'+fmt(S.oranges*10)]];
 if(win)rows.push(['Escape bonus','+500']);if(S.endless)rows.push(['Laps',String(Math.floor(S.dist/GOAL)+1)]);
 const px=470,pw=448,ph=112+rows.length*30;glass(px,104,pw,ph,24,.78);
 rows.forEach(([k,v],i)=>{const y=142+i*30;txt(k,px+28,y,16,UI.dim,'left',800);txt(v,px+pw-140,y,17,UI.cream,'right',900)});
 const sy=142+rows.length*30+28;g.strokeStyle='rgba(255,230,190,.18)';g.lineWidth=1;g.beginPath();g.moveTo(px+28,sy-30);g.lineTo(px+pw-130,sy-30);g.stroke();
 txt('SCORE',px+28,sy,14,UI.dim,'left',900);label(fmt(S.score),px+pw-140,sy+6,36,'#FFC23A','right');
 rankBadge(S.rank,px+pw-62,160);
 if(S.newBest){g.save();g.translate(px+pw-62,232);g.rotate(-.05);const t=S.endless?'NEW BEST!':'NEW BEST!';const w=tw(t,15)+24;g.fillStyle='#FF5E4D';rrp(-w/2,-14,w,28,14);g.fill();g.lineWidth=2.5;g.strokeStyle=UI.edge;g.stroke();label(t,0,6,15,UI.cream,'center');g.restore()}
 else txt(S.endless?`Best ${fmt(SV.bestEndless)} m`:`Best ${fmt(SV.bestScore)}`,px+pw-62,236,13,UI.dim,'center',900);
 const ly=104+ph+16;chip(px,ly,170,36,I.orange,'+'+S.banked);
 if(S.R.misDone.length){const t=`${S.R.misDone.length} mission${S.R.misDone.length>1?'s':''} done`;g.fillStyle='rgba(34,179,164,.85)';rrp(px+182,ly,tw(t,14,BODY,'900')+52,36,18);g.fill();I.check(px+202,ly+18,14);txt(t,px+222,ly+23,14,UI.cream,'left',900)}
 const ok=performance.now()-endAt>900,by=Math.min(H-78,ly+52);
 btn(px,by,250,66,'AGAIN',()=>{if(performance.now()-endAt>900)start(S.endless)},{keys:['Enter','Space'],cap:'ENTER',dim:!ok,size:28,ico:(x,y,s)=>I.play(x,y,s*.9)});
 btn(px+264,by,184,66,'HOME',toMenu,{c:UI.slate,keys:['Escape'],cap:'ESC',size:24});
 if(ctaOn())btn(40,H-66,380,56,CTA_LABEL,ctaGo,{c:UI.teal,size:22,id:'cta',up:true})}
function pauseScreen(){dimBg(.6);glass(W/2-200,120,400,300,28,.82);label('PAUSED',W/2,182,44,UI.cream,'center');
 txt(`${fmt(S.dist)} m  ·  ${S.figs} fig${S.figs===1?'':'s'}  ·  ${S.oranges} orange${S.oranges===1?'':'s'}`,W/2,214,14,UI.dim,'center',800);
 btn(W/2-150,240,300,72,'RESUME',resume,{keys:['Enter','Space','KeyP'],cap:'P',size:30,ico:(x,y,s)=>I.play(x,y,s*.9)});
 btn(W/2-150,330,200,58,'HOME',toMenu,{c:UI.slate,keys:['Escape'],cap:'ESC',size:22});
 circleBtn(W/2+118,356,29,I.sound,toggleMute,{id:'snd2'});KEYS.KeyM=toggleMute}

const portrait=()=>touchUI&&innerHeight>innerWidth*1.05;
function rotateScreen(){g.fillStyle='rgba(12,7,5,.9)';g.fillRect(0,0,W,H);const t=performance.now()/1000,a=Math.sin(t*2.4)>0?-Math.PI/2:0;
 g.save();g.translate(W/2,H/2-60);g.rotate(a*Math.min(1,Math.abs(Math.sin(t*2.4))*2));g.lineWidth=7;g.strokeStyle=UI.cream;rrp(-48,-80,96,160,16);g.stroke();g.fillStyle=UI.cream;g.beginPath();g.arc(0,62,6,0,7);g.fill();g.restore();
 label('TURN YOUR PHONE',W/2,H/2+100,48,'#FFC23A','center');txt('Hungry Dawn plays sideways',W/2,H/2+140,26,UI.cream,'center',800)}
function draw(dt){
 BTN=[];KEYS={};if(state!=='loading'&&portrait()){if(state==='run')pauseGame(true);screen();rotateScreen();return}if(state==='loading'){screen();loadingScreen(dt);if(loadP()>=1&&shown>.985){state='title';portal('loadStop')}return}
 camUpdate(dt);
 if(state==='win'){screen();results(true);film();toastDraw(dt);return}
 if(bgReady()){const p=S.dist/GOAL,tri=S.endless?(Math.floor(p)%2?1-p%1:p%1):Math.min(1,p);skyImg(tri);
  if(S.fade>0&&S.prevZone!==undefined)paintedZone(S.prevZone,1);
  paintedZone(S.zone,S.fade>0?1-S.fade:1);}

 if(bgReady()){tramDraw();layer(1);
  for(const o of S.obs)shadow(o.x+o.w/2,GROUND+3,o.w*(o.high?.5:.9),o.high?.12:.34);
  if(S.bx>-120)shadow(S.bx+6,GROUND+5,150,.28);
  shadow(PX,GROUND+3,56*Math.max(.35,1-(GROUND-S.y)/320),.34*Math.max(.35,1-(GROUND-S.y)/320));}
 layer(1);S.items.forEach(drawItem);S.obs.forEach(drawObs);
 bike();trailDraw();player();
 for(const f of S.fx){g.globalAlpha=1-f.t/.6;if(f.k==='pop'){otext(f.fig?'+30 FIG':'+10',f.x,f.y-14-f.t*70,f.fig?22:18,f.fig?'#d79cf0':'#ffcf6a','center',5)}
  else{g.fillStyle='#fff6e6';ell(f.x-20-f.t*40,f.y-4,10+f.t*20,4,'#fff6e688')}g.globalAlpha=1}
 if(bgReady()&&state!=='title'&&state!=='shop')foreground();
 layer(1);beamDraw();screen();
 if(S.speed>420){g.strokeStyle='#fff6e655';g.lineWidth=2;for(let i=0;i<6;i++){const y=(i*97+S.t*400)%GROUND;g.beginPath();g.moveTo(W-((S.t*1600+i*300)%W),y);g.lineTo(W-((S.t*1600+i*300)%W)+120,y);g.stroke()}}
 if(state==='run'&&S.chase<35){const v=g.createLinearGradient(0,0,180,0);v.addColorStop(0,`rgba(255,40,30,${(.35-S.chase/100)*(.75+.25*Math.sin(S.t*10))})`);v.addColorStop(1,'rgba(255,40,30,0)');g.fillStyle=v;g.fillRect(0,0,180,H)}
 if(S.flash>0){g.fillStyle='#fff';g.fillRect(0,0,W,H);layer(1);g.fillStyle=INK;      // manga impact frame, as in the film
  for(let i=0;i<28;i++){const a=i/28*Math.PI*2+.1,cy=S.y-60;g.beginPath();g.moveTo(PX+Math.cos(a)*70,cy+Math.sin(a)*70);
   g.lineTo(PX+Math.cos(a+.06)*900,cy+Math.sin(a+.06)*900);g.lineTo(PX+Math.cos(a-.06)*900,cy+Math.sin(a-.06)*900);g.fill()}
  if(ready()){g.save();g.filter='grayscale(1) contrast(4)';spr('boy','hit',PX,S.y+2,.5);g.restore()}}
 screen();film();
 if(state==='run'||state==='pause'){zoneCard();hud();goSplash();touchDraw();tutDraw()}
 if(state==='title')titleScreen();
 if(state==='shop')shopScreen();
 if(state==='caught')results(false);
 if(state==='pause')pauseScreen();
 toastDraw(dt);
}
let loaded=false;portal('loadStart');
function frame(ts){
 const dt=Math.min(.05,(ts-last)/1000||0);last=ts;
 if(state==='run'){const n=Math.max(1,Math.ceil(dt*240)),h=dt/n;   // fixed-size physics sub-steps, independent of the screen's refresh rate
  for(let i=0;i<n&&state==='run';i++){tutUpdate();update(h*S.ts)}music()}
 else if(state==='title'||state==='shop')scroll+=120*dt;
 musicTick(dt);draw(dt);
 requestAnimationFrame(frame);
}
window.claude?.hot?.snapshot?.(()=>({sv:SV}));
const boot=d=>{if(d&&d.sv&&d.sv.bank!==undefined){SV=Object.assign(SV,d.sv);muted=!!SV.muted;fillMis()}requestAnimationFrame(frame)};
window.claude?.hot?.ready?window.claude.hot.ready(boot):boot(window.claude?.hot?.data??{});
if(location.protocol==='file:')window.__fr={get S(){return S},get SV(){return SV},set SV(v){SV=v},get state(){return state},set state(v){state=v},get BTN(){return BTN},start,jump,slide,taunt,toMenu,MUS,toggleMute,pauseGame,set touch(v){touchUI=v}};
}
