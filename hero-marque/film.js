/* Marketing+ : le film d'accueil dessiné en direct avec le nom du visiteur. Chargé seulement quand il s'en sert. */
(()=>{
const BASE=(document.currentScript&&document.currentScript.src||'').replace(/[^/]*$/,'');
let g,LTR=0,U=1,NOM='',NOMC='';const F='"Plus Jakarta Sans","Segoe UI",Tahoma,system-ui,sans-serif',AR=/[\u0590-\u08FF]/;
const I={};const load=(n,f)=>new Promise((r,x)=>{const i=new Image;i.onload=()=>{I[n]=i;r()};i.onerror=x;i.src=BASE+f});
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),L=(a,b,k)=>a+(b-a)*k,P=(t,a,b)=>cl((t-a)/(b-a));
const oE=k=>1-Math.pow(1-k,4),iE=k=>k*k*k,io=k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2,bk=k=>k<=0?0:1+2.4*Math.pow(k-1,3)+1.4*Math.pow(k-1,2);
let sd=7;const R=()=>(sd=(sd*16807)%2147483647)/2147483647;
const GOLD='#C9901A',AMB='#F59E0B',LG='#FDE68A';
function rr(x,y,w,h,r){g.beginPath();g.roundRect(x,y,w,h,r)}
function txt(s,x,y,sz,col,wt=800,al='center',ls=0){g.font=`${wt} ${sz}px ${F}`;g.direction=AR.test(s)&&!LTR?'rtl':'ltr';if(AR.test(s))ls=0;g.letterSpacing=ls+'px';g.textAlign=al;g.textBaseline='middle';g.fillStyle=col;g.fillText(s,x,y);g.letterSpacing='0px'}
function fit(s,x,y,sz,max,col,wt=800,al='center',ls=0,min=.62){const w=z=>{g.font=`${wt} ${z}px ${F}`;g.letterSpacing=(AR.test(s)?0:ls)+'px';return g.measureText(s).width};let z=Math.min(sz,sz*max/w(sz));
 if(z<sz*min&&s.includes(' ')){const m=s.split(' ');let b=1,d=1e9;for(let i=1;i<m.length;i++){const e=Math.abs(m.slice(0,i).join(' ').length-m.slice(i).join(' ').length);if(e<d){d=e;b=i}}const q=sz*.72;fit(m.slice(0,b).join(' '),x,y-q*.52,q,max,col,wt,al,ls,0);fit(m.slice(b).join(' '),x,y+q*.56,q,max,col,wt,al,ls,0);return}
 txt(s,x,y,z,col,wt,al,ls*z/sz)}
function mix(gray,col,k){const h=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));const a=h(gray),b=h(col);return`rgb(${a.map((v,i)=>Math.round(L(v,b[i],k))).join()})`}
// ---- croix du logo en vectoriel (repère image 900 ; centre 547,313)
function cross(x,y,s,rot,a=1){g.save();g.globalAlpha*=a;g.translate(x,y);g.rotate(rot);g.scale(s,s);g.translate(-547.5,-312.5);
 g.lineJoin='round';const cr=()=>{g.beginPath();[[519,229],[576,229],[576,287],[635,287],[635,340],[576,340],[576,397],[519,397],[519,340],[460,340],[460,287],[519,287]].forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath()};
 cr();g.strokeStyle='#fff';g.lineWidth=13;g.stroke();
 // contour doré côté gauche et bas
 g.save();g.beginPath();[[440,270],[519,270],[540,287],[582,397],[590,415],[440,415]].forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.clip();cr();g.strokeStyle='#B57A12';g.lineWidth=13;g.stroke();g.restore();
 cr();const q=g.createLinearGradient(519,229,620,397);q.addColorStop(0,'#B88014');q.addColorStop(.5,'#CF9620');q.addColorStop(1,'#A86F0C');g.fillStyle=q;g.fill();
 g.beginPath();[[463,286],[533,286],[575,395],[521,395],[521,336],[463,336]].forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();g.fillStyle='#000';g.fill();g.restore()}
// ---- particules
const PT=[];function burst(t0,x,y,n,v,sz){for(let i=0;i<n;i++){const a=R()*6.283,s=v*(.15+Math.pow(R(),1.8));const o=Math.pow(R(),.6)*70;PT.push({t0:t0+R()*.07,x:x+Math.cos(a)*o,y:y+Math.sin(a)*o,a,s,z:sz*(.3+R()*R()*2),l:.5+R()*1.1,c:R()<.25?LG:R()<.5?AMB:GOLD,g:60+R()*160})}}
function parts(t){g.save();g.globalCompositeOperation='lighter';for(const p of PT){const d=t-p.t0;if(d<0||d>p.l)continue;const k=d/p.l,e=(1-Math.exp(-3.2*d))/3.2*3;const x=p.x+Math.cos(p.a)*p.s*e,y=p.y+Math.sin(p.a)*p.s*e+p.g*d*d;g.globalAlpha=(1-k)*.9;g.fillStyle=p.c;const st=Math.exp(-3*d)*p.s*.05;g.save();g.translate(x,y);g.rotate(p.a);g.beginPath();g.ellipse(0,0,p.z+st,p.z,0,0,7);g.fill();g.restore()}g.restore()}
function powder(x,y,s,rot,a){if(a<=0)return;g.save();g.globalCompositeOperation='lighter';g.globalAlpha=a;g.translate(x,y);g.rotate(rot);g.scale(s,s);g.drawImage(I.powder,-450,-450,900,900);g.restore()}
// ---- objets de contenu (tous métiers)
const PAL=[['#2a1c06','#C9901A'],['#3a2a12','#E7B24A'],['#17130c','#F59E0B'],['#4a3414','#FDE68A'],['#0f0f12','#C9901A'],['#33240c','#D9A441']];
function icon(i,x,y,s,c){g.save();g.translate(x,y);g.scale(s,s);g.fillStyle=c;g.strokeStyle=c;g.lineWidth=5;g.lineCap=g.lineJoin='round';
 if(i==0){rr(-11,-14,22,38,6);g.fill();rr(-6,-28,12,11,3);g.fill()}                        // flacon
 if(i==1){g.beginPath();g.arc(-15,0,11,0,7);g.moveTo(26,0);g.arc(15,0,11,0,7);g.moveTo(-4,-2);g.quadraticCurveTo(0,-7,4,-2);g.stroke()} // lunettes
 if(i==2){g.beginPath();g.arc(0,0,20,0,7);g.stroke();g.beginPath();g.arc(0,0,9,0,7);g.fill()} // assiette
 if(i==3){rr(-27,-4,54,17,6);g.fill();g.beginPath();g.moveTo(-17,-4);g.lineTo(-9,-17);g.lineTo(11,-17);g.lineTo(19,-4);g.fill();g.beginPath();g.arc(-14,14,7,0,7);g.arc(14,14,7,0,7);g.fill()} // voiture
 if(i==4){rr(-18,-9,36,32,5);g.fill();g.beginPath();g.arc(0,-9,10,3.14,0);g.stroke()}       // sac
 if(i==5){g.beginPath();g.moveTo(0,20);g.bezierCurveTo(-38,-6,-17,-29,0,-11);g.bezierCurveTo(17,-29,38,-6,0,20);g.fill()} // coeur
 g.restore()}
function tile(i,x,y,w,h,k,r=8){g.save();rr(x,y,w,h,r);g.clip();const p=PAL[i%6];const q=g.createLinearGradient(x,y,x+w,y+h);q.addColorStop(0,mix('#2b2b2f',p[0],k));q.addColorStop(1,mix('#242428',i%2?'#7a5512':'#3b2a0c',k));g.fillStyle=q;g.fillRect(x,y,w,h);if(k>0){g.globalAlpha*=k;icon(i%6,x+w/2,y+h/2,Math.min(w,h)/70,p[1])}g.restore()}
// ---- boutique
function shop(x,y,s,k,a,t){if(a<=0)return;g.save();g.globalAlpha*=a;g.translate(x,y);g.scale(s,s);
 if(k>0){const q=g.createRadialGradient(0,-120,20,0,-120,330);q.addColorStop(0,`rgba(245,158,11,${.28*k})`);q.addColorStop(1,'rgba(245,158,11,0)');g.fillStyle=q;g.fillRect(-340,-460,680,680)}
 g.fillStyle=mix('#2f2f35','#1d1710',k);rr(-200,-330,400,330,10);g.fill();
 g.fillStyle=mix('#44444c','#0c0a07',k);rr(-184,-314,368,58,8);g.fill();g.strokeStyle=mix('#45454c',GOLD,k);g.lineWidth=2.5;g.stroke();
 g.save();if(k>0){g.shadowColor='rgba(245,158,11,.9)';g.shadowBlur=22*k}fit(NOMC||'VOTRE MARQUE',0,-284,NOMC?34:29,336,mix('#a9a9b3',LG,k),800,'center',NOMC?2.5:4);g.restore();
 for(let i=0;i<8;i++){g.fillStyle=i%2?mix('#4a4a51','#F3EBDD',k):mix('#34343a',GOLD,k);g.beginPath();const u=-200+i*50;g.moveTo(u,-246);g.lineTo(u+50,-246);g.lineTo(u+50,-206);g.arc(u+25,-206,25,0,3.14159);g.closePath();g.fill()}
 g.fillStyle=mix('#1c1c20','#5a3f10',k);rr(-178,-168,214,132,6);g.fill();if(k>0){const q=g.createLinearGradient(0,-168,0,-36);q.addColorStop(0,`rgba(253,230,138,${.75*k})`);q.addColorStop(1,`rgba(201,144,26,${.2*k})`);g.fillStyle=q;g.fill()}
 for(let i=0;i<3;i++)icon([0,4,0][i],-128+i*57,-72,1.05,mix('#43434a','#2a1c06',k));g.fillStyle=mix('#2c2c31','#2a1c06',k);g.fillRect(-178,-46,214,6);
 g.fillStyle=mix('#18181b','#6b4b14',k);rr(62,-168,108,168,6);g.fill();g.fillStyle=mix('#303036',LG,k*.75);rr(74,-156,84,96,4);g.fill();
 g.fillStyle=mix('#5c5c63',LG,k);g.beginPath();g.arc(82,-40,5,0,7);g.fill();
 g.fillStyle=mix('#2a2a2e','#3b2a0c',k);g.fillRect(-222,-3,444,6);g.restore()}
// ---- téléphone ; mode 0 vide/grille, 1 reel, 2 pub
function frame(w,h,r){rr(-w/2-9,-h/2-9,w+18,h+18,r+9);g.fillStyle='#050506';g.fill();g.lineWidth=2.5;g.strokeStyle='#55555d';g.stroke();rr(-w/2,-h/2,w,h,r);g.clip();g.fillStyle='#111114';g.fillRect(-w/2,-h/2,w,h)}
function gridS(w,h,t,k){const x0=-w/2,y0=-h/2;g.fillStyle=mix('#3a3a40',GOLD,k);g.beginPath();g.arc(x0+42,y0+56,23,0,7);g.fill();if(k>.02){g.save();g.globalAlpha=k;txt('+',x0+42,y0+54,34,'#000');g.restore()}
 g.fillStyle=mix('#36363b','#ffffff',k);if(k>.5&&NOM){g.save();g.globalAlpha*=(k-.5)*2;fit(NOM,x0+76,y0+46,17,w-122,'#fff',800,'left',0,.7);g.restore()}else{rr(x0+78,y0+40,104,11,5);g.fill()}g.fillStyle='#36363b';rr(x0+78,y0+60,76,9,4);g.fill();
 const s=(w-20)/3;for(let i=0;i<12;i++){const c=i%3,r=i/3|0,x=x0+6+c*(s+4),y=y0+98+r*(s+4);const q=k>0?P(t,T1+.04+i*.045,T1+.3+i*.045):0;
  if(q<=0){rr(x,y,s,s,7);g.strokeStyle='#2c2c31';g.lineWidth=2;g.stroke()}else{const z=bk(q);g.save();g.translate(x+s/2,y+s/2);g.scale(z,z);tile([0,1,4,2,3,5,4,0,1,3,2,0][i],-s/2,-s/2,s,s,1,7);g.restore()}}}
function reelS(w,h,t){const u=t-T2,x0=-w/2,y0=-h/2;const q=g.createLinearGradient(0,y0,0,-y0);q.addColorStop(0,'#3a2608');q.addColorStop(.55,'#C9901A');q.addColorStop(1,'#1a1206');g.fillStyle=q;g.fillRect(x0,y0,w,h);
 g.save();g.globalAlpha=.35;g.fillStyle=LG;for(let i=0;i<5;i++){g.beginPath();g.arc(Math.cos(i*2+u*1.6)*w*.36,Math.sin(i*1.7+u*1.3)*h*.3,10+i*7,0,7);g.fill()}g.restore();
 const z=1+.12*Math.sin(u*6);g.save();g.translate(0,12);g.rotate(Math.sin(u*4)*.12);icon(0,0,0,3.3*z,'#0b0b0d');g.fillStyle=LG;rr(-25,2,50,24,4);g.fill();g.restore();
 g.save();const pk=P(u,0,.45);g.globalAlpha=1-pk;g.fillStyle='rgba(0,0,0,.55)';g.beginPath();g.arc(0,0,44+pk*40,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.moveTo(-13,-20);g.lineTo(22,0);g.lineTo(-13,20);g.fill();g.restore();
 for(let i=0;i<3;i++){const f=(u*.9+i*.33)%1;if(u>.25){g.save();g.globalAlpha=Math.sin(f*3.14)*.95;icon(5,w/2-34+Math.sin(f*7+i)*9,h/2-70-f*190,.62,'#fff');g.restore()}}
 g.fillStyle='rgba(255,255,255,.3)';g.fillRect(x0+14,-y0-22,w-28,5);g.fillStyle='#fff';g.fillRect(x0+14,-y0-22,(w-28)*cl(u/1.1),5)}
function adS(w,h,t){const u=t-T3,x0=-w/2,y0=-h/2;g.fillStyle='#17140e';g.fillRect(x0,y0,w,h);g.strokeStyle='#352a15';g.lineWidth=9;g.lineCap='round';
 [[[-150,-120],[150,-60]],[[-150,60],[150,20]],[[-60,-260],[-30,260]],[[70,-260],[40,260]],[[-150,190],[150,120]]].forEach(l=>{g.beginPath();g.moveTo(...l[0]);g.lineTo(...l[1]);g.stroke()});
 for(let i=0;i<3;i++){const f=cl((u-.05-i*.22)/.95);if(f>0&&f<1){g.strokeStyle=AMB;g.globalAlpha=1-f;g.lineWidth=4;g.beginPath();g.arc(0,-34,20+f*170,0,7);g.stroke()}}g.globalAlpha=1;
 [[-72,-128],[66,-110],[84,12],[-84,18],[-30,-176],[30,74]].forEach((p,i)=>{const z=bk(P(u,.18+i*.07,.42+i*.07));if(z>0){g.save();g.translate(...p);g.scale(z,z);g.fillStyle='#F3EBDD';g.beginPath();g.arc(0,-6,8,0,7);g.fill();g.beginPath();g.arc(0,14,14,3.14,0);g.fill();g.restore()}});
 const z=bk(P(u,0,.28));g.save();g.translate(0,-18);g.scale(z,z);g.fillStyle=AMB;g.beginPath();g.moveTo(0,14);g.bezierCurveTo(-42,-30,-25,-62,0,-62);g.bezierCurveTo(25,-62,42,-30,0,14);g.fill();g.fillStyle='#111';g.beginPath();g.arc(0,-35,10,0,7);g.fill();g.restore();
 const c=oE(P(u,.22,.55));g.save();g.translate(0,(1-c)*150);rr(x0+12,h/2-112,w-24,98,14);g.fillStyle='#fff';g.fill();tile(4,x0+22,h/2-102,60,78,1,9);fit(NOM||'Votre offre',x0+94,h/2-82,19,w-122,'#111',800,'left',0,.7);rr(x0+94,h/2-62,w-128,34,9);g.fillStyle=GOLD;g.fill();txt('Découvrir',x0+94+(w-128)/2,h/2-44,17,'#000',800);g.restore()}
function siteS(w,h,t){const u=t-T4,x0=-w/2,y0=-h/2;g.fillStyle='#FAF6EE';g.fillRect(x0,y0,w,h);g.fillStyle='#1b1b1f';g.fillRect(x0,y0,w,44);['#55555d','#55555d',GOLD].forEach((c,i)=>{g.fillStyle=c;g.beginPath();g.arc(x0+24+i*20,y0+22,6,0,7);g.fill()});rr(x0+96,y0+10,w-130,24,12);g.fillStyle='#303036';g.fill();fit(NOM||'Votre marque',x0+112,y0+23,15,w-170,'#E5E5EA',600,'left',0,0);
 g.save();g.beginPath();g.rect(x0,y0+44,w,h-44);g.clip();if(!NOM)g.translate(0,-70*io(P(u,.62,1.1)));const e=i=>oE(P(u,.12+i*.07,.45+i*.07));
 g.save();g.globalAlpha=e(0);fit(NOMC||'VOTRE MARQUE',x0+30,y0+78,21,w-270,'#111',800,'left',1,0);[0,1,2].forEach(i=>{rr(x0+w-210+i*62,y0+73,46,9,4);g.fillStyle='#c9c2b4';g.fill()});g.restore();
 g.save();g.globalAlpha=e(1);g.translate((1-e(1))*-40,0);txt('Enfin visible.',x0+30,y0+150,43,'#111',800,'left');rr(x0+30,y0+192,220,10,5);g.fillStyle='#c9c2b4';g.fill();rr(x0+30,y0+212,170,10,5);g.fill();rr(x0+30,y0+240,158,42,12);g.fillStyle=GOLD;g.fill();txt('Réserver',x0+109,y0+262,19,'#000');g.restore();
 g.save();g.globalAlpha=e(2);g.translate((1-e(2))*50,0);tile(0,x0+w-232,y0+108,200,186,1,16);g.restore();
 for(let i=0;i<4;i++){const z=e(3+i);g.save();g.globalAlpha=z;g.translate(0,(1-z)*40);tile([1,2,3,4][i],x0+30+i*((w-60+14)/4),y0+322,(w-60+14)/4-14,120,1,12);g.restore()}g.restore()}
// ---- temps forts
const TI=3.75;let D=0,T1,T2,T3,T4,TS,TL,TE; // D : arrêt sur l'enseigne allumée
function regler(d){D=d;T1=3.75+d;T2=4.95+d;T3=6.15+d;T4=7.35+d;TS=8.65+d;TL=9.2+d;TE=10.45+d;PT.length=0;sd=7;burst(TI,400,330,340,620,3.2);[T2,T3,T4].forEach((t,i)=>burst(t,[545,545,690][i],[150,150,165][i],90,330,2.5));burst(TL,424,186,300,640,3);}
regler(1.35);
const LS=.8*800/900,LX=400-450*LS,LY=-62+ (800-720*1)/2-4; // logo final
const lx=x=>LX+x*LS,ly=y=>LY+y*LS;
function endCard(k,pk,gl){ // k: apparition M, pk: poudre
 g.save();g.globalAlpha=pk;const z=LS*L(.45,1,oE(pk));const cx=lx(450),cy=ly(450);g.drawImage(I.card,cx-450*z,cy-450*z,900*z,900*z);g.restore()}
function lockup(a,dy){if(a<=0)return;g.save();g.globalAlpha=a;g.translate(0,dy);g.font='800 '+(NOM?46:66)+'px '+F;g.letterSpacing='-1.5px';const w1=g.measureText('Marketing').width,w2=g.measureText('+').width;g.letterSpacing='0px';const x=400-(w1+w2)/2;txt('Marketing',x,NOM?572:604,NOM?46:66,'#fff',800,'left',-1.5);txt('+',x+w1,NOM?572:604,NOM?46:66,GOLD,800,'left');if(!NOM)txt('MOROCCAN DIGITAL AGENCY',403,658,25,LG,700,'center',5.6);
 if(NOM){LTR=1;fit('\u2068'+NOM+'\u2069 a la marque.',400,650,50,730,'#fff',800,'center',0,0);LTR=0;txt('On a le plus.',400,722,66,AMB)}else{g.font='800 35px '+F;const a1=g.measureText('Vous avez la marque. ').width,a2=g.measureText('On a le plus.').width;const q=400-(a1+a2)/2;txt('Vous avez la marque. ',q,722,35,'#fff',800,'left');txt('On a le plus.',q+a1,722,35,AMB,800,'left')}g.restore()}
function word(s,t,a,b,col,sz=66){const i=P(t,a,a+.28),o=P(t,b-.18,b);if(i<=0||o>=1)return;g.save();g.beginPath();g.rect(0,650,800,120);g.clip();txt(s,400,712+(1-oE(i))*90-iE(o)*90,sz,col);g.restore()}
function render(ctx,t,nom){g=ctx;U=g.canvas.width/800;if(nom!==undefined){NOM=nom;NOMC=nom.toLocaleUpperCase('fr')}g.setTransform(U,0,0,U,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.fillStyle='#000';g.fillRect(0,0,800,800);
 const bob=Math.sin(t*Math.PI*2/6);
 // logo début
 const out=P(t,1.0,1.65);
 if(t<1.7){g.save();g.globalAlpha=1-io(out);const z=1-.06*out;g.translate(400,330);g.scale(z,z);g.translate(-400,-330);endCard(1,1);g.restore();lockup(1-P(t,.95,1.3),0)}
 // caméra / secousse
 const sh=d=>d>0&&d<.45?Math.exp(-9*d)*16:0;const q=sh(t-TI)+sh(t-TL)*.6;g.save();g.translate(Math.sin(t*95)*q,Math.cos(t*83)*q);
 const suck=iE(P(t,TS,TL));const SX=L(400,lx(547.5),suck),SY=L(330,ly(312.5),suck);
 if(t>1.45&&t<TL){const a=P(t,1.45,2.0),k=oE(P(t,TI,TI+.45));const foc=io(P(t,TI+.1+D,TI+.75+D));
  g.save();if(suck>0){g.translate(SX,SY);g.scale(1-suck*.98,1-suck*.98);g.rotate(suck*.9);g.translate(-400,-330)}
  if(t>=TI){const d=t-TI;powder(400,330,L(.35,1.12,oE(P(d,0,.9)))+d*.012,d*.015,.95*L(1,.5,P(d,.5,1.6)))}
  const s0=L(.94,1,oE(P(t,1.45,2.3)));const toSite=io(P(t,T4-.12,T4+.32));
  shop(L(300,235,foc),L(598,585,foc),s0*L(1.08,.98,foc),k,a*L(1,.6,foc)*(1-toSite),t);
  // téléphone → site
  const ph=oE(P(t,1.75,2.45));if(ph>0){const w=L(L(204,268,foc),640,toSite),h=L(L(392,510,foc),462,toSite);g.save();g.globalAlpha*=cl(ph*1.5);g.translate(L(L(628,400,foc),400,toSite),L(418,338,foc)+(1-ph)*160+bob*4);g.rotate(L(.07,0,foc)+.02*Math.sin(t*2)*(1-toSite));
   const puls=1+[T2,T3].reduce((v,b)=>v+(t>b?Math.exp(-9*(t-b))*.05:0),0);g.scale(puls,puls);
   if(k>0){g.shadowColor=`rgba(245,158,11,${.55*k})`;g.shadowBlur=45}rr(-w/2-9,-h/2-9,w+18,h+18,L(34,22,toSite));g.fillStyle='#050506';g.fill();g.shadowBlur=0;g.shadowColor='transparent';frame(w,h,L(26,14,toSite));
   const sw=(b)=>io(P(t,b-.1,b+.2));const s2=sw(T2),s3=sw(T3);
   if(t<T4+.1){const pane=(f,i)=>{const o=(i-(s2+s3))*h;if(Math.abs(o)<h){g.save();g.translate(0,o);g.beginPath();g.rect(-w/2,-h/2,w,h);g.clip();f();g.restore()}};
    pane(()=>{const z=w/204;g.scale(z,z);gridS(204,h/z,t,k)},0);pane(()=>reelS(w,h,Math.max(t,T2)),1);pane(()=>adS(w,h,Math.max(t,T3)),2)}
   if(t>T4-.12){g.save();g.globalAlpha=P(t,T4-.05,T4+.2);siteS(w,h,Math.max(t,T4));g.restore()}
   g.restore()}
  g.restore()}
 // poudre + logo fin
 if(t>=TL){const d=t-TL;const pk=oE(P(d,0,.75));powder(lx(450),ly(450),LS*L(.3,1.15,pk),.1*(1-pk),.9*(1-P(d,.15,.9)));
  g.save();const mk=P(d,.02,.5);const z=L(1.18,1,oE(mk));g.globalAlpha=mk;g.translate(lx(547.5),ly(312.5));g.scale(z,z);g.translate(-lx(547.5),-ly(312.5));g.drawImage(I.M,LX,LY,900*LS,900*LS);g.restore();
  endCard(1,P(d,.2,.95));}
 // la croix
 const px=547.5,py=312.5;
 if(t>=TI-.36&&t<TL+.95){let x,y,s,r,a=1;
  if(t<TI){const f=iE(P(t,TI-.36,TI));x=400;y=L(-190,330,f);s=L(1.9,1.5,f);r=L(-1.6,0,f);for(let i=3;i>0;i--){cross(x,y-i*46*f,s,r-.12*i,.16)}}
  else{const n=[T2,T3,T4].reduce((v,b)=>v+bk(P(t,b-.12,b+.3)),0);const go=io(P(t,TI+.12,TI+.62));const site=io(P(t,T4-.1,T4+.3));x=L(L(400,545,go),690,site);y=L(L(330,150,go),150,site)+bob*4;s=L(1.5,.62,go)*(1+.35*[T2,T3,T4].reduce((v,b)=>v+(t>b-.05?Math.exp(-8*(t-b+.05)):0),0));r=n*Math.PI*2*.25*4/4*1;r=n*Math.PI*2;
   const f=io(P(t,TS,TL));x=L(x,lx(px),f);y=L(y,ly(py),f);s=L(s,LS,f)*(1+.9*Math.sin(Math.PI*f));r+=f*Math.PI*2;if(t>=TL){x=lx(px);y=ly(py);s=LS;r=0;a=1-P(t,TL+.55,TL+.95)}}
  g.save();g.shadowColor='rgba(245,158,11,.75)';g.shadowBlur=30*a;cross(x,y,s,r,a);g.restore()}
 parts(t);
 const fl=d=>d>=0&&d<.25?Math.pow(1-d/.25,2):0;const F=fl(t-TI)*.8+fl(t-TL)*.5;if(F>0){const x=t<TL?400:lx(px),y=t<TL?330:ly(py);const w=g.createRadialGradient(x,y,0,x,y,560);w.addColorStop(0,`rgba(255,244,210,${F})`);w.addColorStop(1,'rgba(245,158,11,0)');g.fillStyle=w;g.fillRect(-40,-40,880,880)}
 g.restore();
 // textes
 if(t>1.7&&t<TE){const v=g.createLinearGradient(0,620,0,800);const a=t<TS?P(t,1.7,2.2):1;v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(.35,`rgba(0,0,0,${.88*a})`);v.addColorStop(1,`rgba(0,0,0,${a})`);g.fillStyle=v;g.fillRect(0,620,800,180)}
 word('Vous avez la marque.',t,1.9,TI+.05,'#fff',70);
 if(NOM&&t>TI+.1&&t<T1+.25){const a=oE(P(t,TI+.1,TI+.45))*(1-P(t,T1+.02,T1+.22));g.save();g.globalAlpha=a;g.shadowColor='rgba(245,158,11,.8)';g.shadowBlur=26;fit(NOM,400,706+(1-a)*20,78,720,LG,800,'center',-1,.5);g.restore()}
 word('Réseaux sociaux.',t,T1+.2,T2+.02,'#fff',70);word('Vidéo.',t,T2+.02,T3+.02,'#fff',70);word('Publicité.',t,T3+.02,T4+.02,'#fff',70);word('Site web.',t,T4+.02,TS+.05,'#fff',70);
 word('On a le plus.',t,TL+.02,TE,AMB,86);
 lockup(oE(P(t,TE-.05,TE+.4)),(1-oE(P(t,TE-.05,TE+.5)))*26);
}
window.mpFilm={DUREE:13.35,DEBUT:2.55,render,pret:Promise.all([load('card','logo.webp'),load('M','m.webp'),load('powder','poudre.webp'),...[600,700,800].map(w=>document.fonts.load(w+' 40px "Plus Jakarta Sans"','éM+').catch(()=>{}))])};
})();
