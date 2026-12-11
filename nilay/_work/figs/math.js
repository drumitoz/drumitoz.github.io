const {T:T0,L,P,C,E,R,H,A,U,F,FA,G,S,org,fa,r1}=require('./kit.js');
const T=(x,y,s,{c,...o}={})=>T0(x,y,s,c?{...o,st:`fill:var(--${c.slice(1)})`}:o);
const M=module.exports={};
const m=s=>`\u200e${s}\u200e`;                       // a formula inside Persian text: left-to-right marks work in Safari too (isolates do not)
const N=(x,y,s,o={})=>T(x,y,s,{...o,en:1});           // pure formula / number / Latin letters
const pts=a=>'M'+a.map(p=>r1(p[0])+' '+r1(p[1])).join('L'), poly=(a,c,w=1.6,x='')=>P(pts(a)+'Z',c,w,x);
const rad=d=>d*Math.PI/180, pol=(x,y,r,d)=>[x+r*Math.cos(rad(d)),y-r*Math.sin(rad(d))]; // d: degrees, counter-clockwise, y up
const sector=(x,y,r,a,b,c,w=1.4)=>{const p=pol(x,y,r,a),q=pol(x,y,r,b);return P(`M${r1(x)} ${r1(y)}L${r1(p[0])} ${r1(p[1])}A${r} ${r} 0 ${b-a>180?1:0} 0 ${r1(q[0])} ${r1(q[1])}Z`,c,w)};
const rightA=(v,a,b,z=9,c='F0 Si')=>{const u=p=>{const d=Math.hypot(p[0]-v[0],p[1]-v[1]);return[(p[0]-v[0])/d*z,(p[1]-v[1])/d*z]},p=u(a),q=u(b);return P(pts([[v[0]+p[0],v[1]+p[1]],[v[0]+p[0]+q[0],v[1]+p[1]+q[1]],[v[0]+q[0],v[1]+q[1]]]),c,1.4)};
const mid=(a,b,t=.5)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
// true orthographic view of a point of space: turned by az, seen from above by el
const view=(ox,oy,s,az,el)=>(x,y,z)=>{const X=x*Math.cos(rad(az))-y*Math.sin(rad(az)),Y=x*Math.sin(rad(az))+y*Math.cos(rad(az));return[ox+s*X,oy-s*(Y*Math.sin(rad(el))+z*Math.cos(rad(el)))]};
// standing prism on a base polygon; side i joins base point i and i+1. Returns the pieces, hidden or not by the sign of the area on the page
const prism=(base,h,v)=>{const n=base.length,b=base.map(p=>v(p[0],p[1],0)),t=base.map(p=>v(p[0],p[1],h)),ar=a=>a.reduce((s,p,i)=>{const q=a[(i+1)%a.length];return s+p[0]*q[1]-q[0]*p[1]},0),o=Math.sign(ar(t));
 const faces=base.map((_,i)=>[b[i],b[(i+1)%n],t[(i+1)%n],t[i]]),vis=faces.map(f=>Math.sign(ar(f))==o);
 const be=base.map((_,i)=>[b[i],b[(i+1)%n],vis[i]]),te=base.map((_,i)=>[t[i],t[(i+1)%n],true]),se=base.map((_,i)=>[b[i],t[i],vis[i]||vis[(i+n-1)%n]]);return{b,t,faces,vis,be,te,se}};
const edges=(l,c='F0',w=1.8)=>P(l.filter(e=>e[2]).map(e=>pts([e[0],e[1]])).join(''),c,w)+(l.some(e=>!e[2])?P(l.filter(e=>!e[2]).map(e=>pts([e[0],e[1]])).join(''),c,w*.75,"stroke-dasharray='4 4' opacity='.6'"):'');
const grid=(x,y,w,h,c)=>R(x,y,w*c,h*c,'Fp',1.2,0)+P(Array.from({length:w-1},(_,i)=>`M${r1(x+(i+1)*c)} ${r1(y)}v${r1(h*c)}`).join('')+Array.from({length:h-1},(_,i)=>`M${r1(x)} ${r1(y+(i+1)*c)}h${r1(w*c)}`).join(''),'F0 Sks',1);
const flower=(x,y,c='Fm')=>P(`M${x} ${y}v14`,'F0 Sg',2)+[0,1,2,3,4].map(i=>{const p=pol(x,y,4.2,90+i*72);return C(p[0],p[1],3.1,c,.8)}).join('')+C(x,y,2.4,'Fy',.8);

/* ---- 1-1b the snail in the 10 m well ---- */
{
const u=27,y=h=>356-u*h,x0=66,x1=334,w=(x1-x0)/4,up=d=>x1-w*(d+.5)+15,dn=d=>x1-w*(d+.5)-15;
const days=[0,1,2,3].map(d=>({from:2*d,to:2*d+4}));
const snail=`${P('M-15 11C-20 10 -20 1 -15 -1C-13 4 -9 5 -4 5H13C18 6 20 10 16 11Z','Fsk',1.5)}${P('M-16 0L-20 -9M-13 0L-13 -9','F0',1.5)}${C(-20,-10,1.6,'Fi',0)}${C(-13,-10,1.6,'Fi',0)}${C(3,-3,10,'Fm',1.6)}${P('M3 -3C5 -6 9 -3 6 1C2 5 -4 1 -3 -4C-2 -9 5 -11 9 -8','F0',1.5)}${P('M-17 6C-15 8 -13 8 -12 6','F0',1.1)}`;
let path=`M${up(0)} ${y(0)}`;days.forEach((d,i)=>{path+=`V${y(d.to)}`;if(i<3)path+=`H${dn(i)}V${y(d.to-2)}H${up(i+1)}`});
M['1-1b']=S(360,420,'حلزون در چاه ۱۰ متری: روزها ۴ متر بالا و شب‌ها ۲ متر پایین؛ روز چهارم به لبهٔ چاه می‌رسد',
 R(0,y(10),360,u*10+46,'Fes',1.6,6)+P(`M0 ${y(10)}H${x0-8}M${x1+8} ${y(10)}H360`,'F0 Sg',8)+
 R(x0,y(10),x1-x0,u*10,'Fws',0)+R(x0-8,y(10)-10,8,u*10+10,'Fks',1.3,2)+R(x1,y(10)-10,8,u*10+10,'Fks',1.3,2)+P(Array.from({length:9},(_,i)=>`M${x0-8} ${y(i+1)}h8M${x1} ${y(i+.5)}h8`).join(''),'F0',1)+
 P([2,4,6,8].map(h=>`M${x0} ${y(h)}H${x1}`).join(''),'F0 Sk',1,"stroke-dasharray='2 5'")+P(`M${x0} ${y(10)}H${x1}`,'F0 Sr',2,"stroke-dasharray='7 5'")+P(`M${x0} ${y(0)}H${x1}`,'F0',2)+
 R(16,y(10),36,u*10,'Fys',1.4,3)+Array.from({length:11},(_,h)=>P(`M52 ${y(h)}h-${h%2?6:10}`,'F0',1.4)+N(h==10?28:30,y(h)+(h==0?-3:h==10?13:5),fa(h),{z:12.5,nh:1,b:h==10})).join('')+
 days.map((d,i)=>A(up(i),y(d.from),up(i),y(d.to),'Fg',3.4,9)+N(up(i)-5,y(d.from+(i?1:2.2))+5,'+۴',{a:'r',z:13,b:1,c:'Fg'})+(i<3?A(dn(i),y(d.to),dn(i),y(d.to-2),'Fb',3.4,9)+N(dn(i)-5,y(d.to-1)+5,'−۲',{a:'r',z:13,b:1,c:'Fb'})+P(`M${up(i)-4} ${y(d.to)}H${dn(i)}`,'F0 Sk',1.6)+P(`M${dn(i)} ${y(d.to-2)}H${up(i+1)}`,'F0 Sk',1.6,"stroke-dasharray='3 4'"):'')+T((up(i)+dn(i))/2,y(0)+20,'روز '+fa(i+1),{z:13.5,b:1,nh:1})).join('')+
 T(34,y(0)+20,'متر',{z:12.5,nh:1})+
 flower(352,y(10)-17)+flower(10,y(10)-16,'Fo')+
 // sky: day and night
 C(330,26,10,'Fy',1.5)+P([0,45,90,135,180,225,270,315].map(a=>pts([pol(330,26,13,a),pol(330,26,17,a)])).join(''),'F0 So',2)+T(308,31,'روز: ۴ متر بالا',{a:'r',z:13})+
 P('M170 16A11 11 0 1 0 180 31A9 9 0 0 1 170 16Z','Fb',1.4)+T(152,31,'شب: ۲ متر پایین',{a:'r',z:13})+
 T(up(3)+8,y(10)-18,'لبهٔ چاه: روز چهارم بیرون است!',{a:'l',z:13.5,b:1,c:'Fr'})+
 `<g class='run' style="--t:16s;offset-rotate:0deg;offset-path:path('${path}')"><g transform='translate(0 -12)'>${snail}</g></g>`,'0 2 360 402');
}

/* ---- 1-20 translation, reflection, rotation ---- */
{
const c=21,LL=[[0,0],[2,0],[2,1],[1,1],[1,3],[0,3]],at=(a,x,y)=>a.map(p=>[p[0]+x,p[1]+y]);
const frame=(x,y,w,h)=>{const f=(a,b)=>[x+a*c,y+(h-b)*c];f.g=grid(x,y,w,h,c);f.p=(a,cl,e='')=>poly(a.map(p=>f(...p)),cl,2.2,e);return f};
const dot=(p,cl='Fr',r=3.6)=>C(p[0],p[1],r,cl,1.2);
const t1=24,f1=frame(12,t1+8,16,5),o1=at(LL,4,1),i1=at(LL,9,1);
const t2=t1+146,f2=frame(12,t2+8,16,5),o2=at(LL,4,1),i2=o2.map(p=>[16-p[0],p[1]]);
const t3=t2+146,f3=frame(12,t3+8,16,6),O=[8,1],rel=at(LL,-4,1),o3=at(rel,...O),i3=rel.map(p=>[p[1]+O[0],-p[0]+O[1]]); // clockwise 90: (x,y) -> (y,-x)
const a=f1(4,4),b=f1(9,4),q=f2(6,2),k=f2(10,2),mm=f2(8,2),v=f3(...o3[1]),v2=f3(...i3[1]),o=f3(...O),rr=r1(Math.hypot(v[0]-o[0],v[1]-o[1]));
const head=(y,n,s)=>C(340,y-5,11,'Frs',0)+N(340,y,fa(n),{z:13,b:1,nh:1})+T(324,y,s,{a:'r',b:1,z:14});
const side=(f,x1,x2,y)=>T(f(x1,0)[0]-5,f(0,y)[1],'شکل اصلی',{a:'r',z:12.5})+T(f(x2,0)[0]+5,f(0,y)[1],'تصویر',{a:'l',z:12.5});
M['1-20']=S(360,470,'سه تبدیل روی کاغذ شطرنجی: انتقال ۵ خانه به راست، تقارن نسبت به خط، و دوران ۹۰ درجه در جهت عقربه‌های ساعت دور O',
 head(t1,1,'انتقال: ۵ خانه به راست')+f1.g+f1.p(o1,'Fbs Sb')+f1.p(i1,'Frs Sr')+
 `<g class='run' style="--t:4s;offset-rotate:0deg;offset-path:path('M0 0H${5*c}')">${f1.p(o1,'Fb',"fill-opacity='.25' stroke-opacity='.5'")}</g>`+
 A(...a,...b,'Fg',3,9)+dot(a)+dot(b)+side(f1,4,11,2.2)+T((a[0]+b[0])/2+6,a[1]-7,'۵ خانه',{z:12.5,b:1})+
 head(t2,2,'تقارن: مثل آینه')+f2.g+f2.p(o2,'Fbs Sb')+f2.p(i2,'Frs Sr')+P(pts([f2(8,5.4),f2(8,-.25)]),'F0 Sg',2.8,"stroke-dasharray='9 5'")+
 P(pts([q,k]),'F0 Si',1.8)+rightA(mm,k,f2(8,4),8)+dot(q)+dot(k)+N((q[0]+mm[0])/2,q[1]-5,'۲',{z:13,b:1})+N((k[0]+mm[0])/2+3,q[1]-5+(0),'۲',{z:13,b:1})+
 T(f2(8,0)[0]-6,f2(0,4.35)[1],'خط تقارن',{a:'r',z:12.5,c:'Fg',b:1})+side(f2,4,12,2.2)+
 head(t3,3,'دوران ۹۰° در جهت عقربه‌های ساعت')+f3.g+f3.p(o3,'Fbs Sb')+f3.p(i3,'Frs Sr')+
 G(f3.p(o3,'Fb',"fill-opacity='.25' stroke-opacity='.5'"),`class='swing' ${org(...o,'--a0:0deg;--a1:90deg;animation-duration:2.8s')}`)+
 P(pts([v,o,v2]),'F0 Si',1.5,"stroke-dasharray='4 3'")+rightA(o,v,v2,9)+
 (()=>{const a1=Math.atan2(o[1]-v[1],v[0]-o[0])*180/Math.PI,e=a1-90+9,p=pol(...o,rr,a1-7),w=pol(...o,rr,e);return P(`M${r1(p[0])} ${r1(p[1])}A${rr} ${rr} 0 0 1 ${r1(w[0])} ${r1(w[1])}`,'F0 Sg',3)+H(...pol(...o,rr,e-4),90-(e-4)+2,'Fg',9)})()+
 dot(v)+dot(v2)+dot(o,'Fi',4)+N(o[0]+10,o[1]+15,'O',{z:14,b:1})+T(o[0]-8,o[1]+15,'مرکز دوران',{a:'r',z:12.5})+side(f3,4,12,3.4),'4 4 352 448');
}

/* ---- 1-19b line, ray, segment ---- */
{
const row=(y,s,d)=>T(350,y,s,{a:'r',b:1,z:15})+T(350,y+20,d,{a:'r',z:13});
const dot=(x,y,l)=>C(x,y,5,'Fr',1.4)+N(x,y-13,l,{b:1,z:15});
const u=36,a=110,y3=318;
M['1-19b']=S(360,370,'فرق خط، نیم‌خط و پاره‌خط: خط بی‌سر است، نیم‌خط یک سر دارد و پاره‌خط دو سر',
 row(22,'خط AB (یا خط d)','سر ندارد؛ از دو طرف تا بی‌نهایت ادامه دارد.')+
 FA('M100 84H14','Sb',3)+FA('M260 84H346','Sb',3)+P('M22 84H338','F0 Sb',3.4)+H(352,84,0,'Fb',11)+H(8,84,180,'Fb',11)+dot(110,84,'A')+dot(250,84,'B')+N(306,75,'d',{z:15,b:1,c:'Fb'})+
 P('M0 108H360','F0 Sks',1.4)+row(136,'نیم‌خط AB','سر آن A است؛ از طرف B ادامه دارد.')+
 // torch: the light starts at A and goes on
 P(`M${a} 200L356 182V218Z`,'Fys',0)+G(R(34,190,44,20,'Fm',1.6,5)+P(`M78 190L96 184V216L78 210Z`,'Fv',1.6)+R(50,186,12,5,'Fr',1.2,2)+P(`M96 184C104 190 104 210 96 216Z`,'Fy',1.4))+
 FA(`M${a} 200H346`,'So',3)+P(`M${a} 200H340`,'F0 So',3.4)+H(354,200,0,'Fo',11)+dot(a,200,'A')+dot(250,200,'B')+
 P('M0 232H360','F0 Sks',1.4)+row(260,'پاره‌خط AB','دو سر دارد؛ طولش را با خط‌کش اندازه می‌گیریم.')+
 P(`M60 ${y3}H${60+6*u}`,'F0 Sg',4)+dot(60,y3,'A')+dot(60+6*u,y3,'B')+N(60+3*u,y3-10,'AB = ۶ cm',{z:14,b:1,c:'Fg'})+
 R(46,y3+12,7*u+28,30,'Fys',1.5,4)+Array.from({length:8},(_,i)=>P(`M${60+i*u} ${y3+12}v9`+(i<7?`M${60+(i+.5)*u} ${y3+12}v5`:''),'F0',1.3)+N(60+i*u-(i==7?3:0),y3+36,fa(i),{z:12.5,nh:1})).join(''),'0 4 360 360');
}

/* ---- 1-4b complementary, supplementary, triangle sum ---- */
{
const O=[232,134],r=96,V=[96,134],q=78;
const ray=(p,r,d,c='F0',w=2.6)=>P(pts([p,pol(...p,r,d)]),c,w);
// triangle with the true angles 40, 75, 65: side lengths from the law of sines
const s=62/Math.sin(rad(65)),ab=s*Math.sin(rad(65))*2.5,B=[22,320],Cc=[B[0]+ab,320],A0=pol(...B,ab*Math.sin(rad(75))/Math.sin(rad(65)),40);
const D=[272,320],z=30,lab=(p,r,d,t,o={})=>{const g=pol(...p,r,d);return N(g[0],g[1]+5,t,{z:13.5,b:1,nh:1,...o})};
const piece=(p,a,b,c)=>sector(...p,z,a,b,c);
M['1-4b']=S(360,390,'دو زاویهٔ متمم، دو زاویهٔ مکمل، و مجموع زاویه‌های مثلث که با چیدن سه گوشه‌اش یک نیم‌صفحه می‌سازد',
 T(290,24,'متمم: جمع ۹۰°',{b:1,z:15})+T(96,24,'مکمل: جمع ۱۸۰°',{b:1,z:15})+
 sector(...O,58,0,35,'Fys')+sector(...O,58,35,90,'Frs')+ray(O,r,0)+ray(O,r,90)+ray(O,r,35,'F0 Sr')+lab(O,40,17.5,'۳۵°')+lab(O,37,62.5,'۵۵°')+rightA(O,[O[0]+1,O[1]],[O[0],O[1]-1],12)+C(...O,3,'Fi',0)+
 N(286,160,'۳۵° + ۵۵° = ۹۰°',{z:14})+
 sector(...V,54,0,35,'Fys')+sector(...V,54,35,180,'Fbs')+ray(V,q+4,0)+ray(V,q+4,180)+ray(V,q+10,35,'F0 Sr')+lab(V,40,14,'۳۵°')+lab(V,32,107,'۱۴۵°')+C(...V,3,'Fi',0)+
 N(96,160,'۳۵° + ۱۴۵° = ۱۸۰°',{z:14})+P('M4 176H356','F0 Sks',1.4)+
 T(180,200,'سه گوشهٔ مثلث کنار هم یک نیم‌صفحه می‌سازند',{b:1,z:14})+
 poly([B,Cc,A0],'Fp',2.4)+piece(B,0,40,'Fgs')+piece(Cc,105,180,'Frs')+piece(A0,220,285,'Fvs')+poly([B,Cc,A0],'F0',2.4)+
 N(B[0]+46,B[1]-10,'۴۰°',{z:13.5,b:1})+N(Cc[0]-41,B[1]-22,'۷۵°',{z:13.5,b:1})+N(A0[0]-9,A0[1]+48,'۶۵°',{z:13.5,b:1})+
 A(192,294,216,294,'Fk',2.6,9)+
 sector(...D,50,0,75,'Frs')+sector(...D,50,75,140,'Fvs')+sector(...D,50,140,180,'Fgs')+P(`M${D[0]-62} ${D[1]}H${D[0]+62}`,'F0',2.6)+lab(D,33,37,'۷۵°')+lab(D,34,107,'۶۵°')+lab(D,31,163,'۴۰°')+
 N(180,350,'۴۰° + ۷۵° + ۶۵° = ۱۸۰°',{z:15,b:1})+T(180,373,'در هر مثلث همین است.',{z:13}),'0 6 360 374');
}

/* ---- 1-50b line chart and pictogram ---- */
{
const X=h=>52+(h-6)*23.5,Y=t=>216-t*6.6,d=[[6,10],[9,15],[12,20],[15,22],[18,17]],p=d.map(([h,t])=>[X(h),Y(t)]);
const man=(x,y)=>C(x,y-37,8,'Fsk',1.5)+P(`M${x-11} ${y-11}V${y-21}C${x-11} ${y-30} ${x+11} ${y-30} ${x+11} ${y-21}V${y-11}H${x+6}V${y+3}H${x+1}V${y-6}H${x-1}V${y+3}H${x-6}V${y-11}Z`,'Fm',1.5);
M['1-50b']=S(360,400,'نمودار خط شکستهٔ دمای یک روز و نمودار تصویری جمعیت با آدمک',
 T(352,22,'خط شکسته: تغییر دما در یک روز',{a:'r',b:1,z:15})+T(8,38,'دما (درجه)',{a:'l',z:12.5})+
 P([5,10,15,20,25].map(t=>`M52 ${r1(Y(t))}H346`).join(''),'F0 Sks',1.2)+[0,5,10,15,20,25].map(t=>N(44,Y(t)+5,fa(t),{a:'r',z:13})).join('')+
 P(`M52 ${Y(26)}V${Y(0)}H350`,'F0',2)+p.map((q,i)=>P(`M${r1(q[0])} ${r1(q[1])}V${Y(0)}`,'F0 Sk',1.1,"stroke-dasharray='3 4'")+N(q[0]+(i?0:4),Y(0)+18,fa(d[i][0]),{z:13})).join('')+
 P(pts(p),'F0 Sr',3.4)+p.map((q,i)=>C(...q,5,'Fy',1.8)+N(q[0]+(i?0:17),q[1]+(i?-11:17),fa(d[i][1]),{z:14,b:1,c:'Fr'})).join('')+
 T(200,Y(0)+36,'ساعت',{z:13})+
 `<circle r='4' class='Fr run' style="--t:7s;offset-path:path('${pts(p)}')"/>`+
 P('M0 266H360','F0 Sks',1.4)+T(352,290,'تصویری: جمعیت یک استان',{a:'r',b:1,z:15})+
 `<defs><clipPath id='m50h'><rect x='142' y='300' width='30' height='70'/></clipPath></defs>`+
 [304,252,200].map(x=>man(x,356)).join('')+G(man(142,356),"opacity='.18'")+G(man(142,356),"clip-path='url(#m50h)'")+
 [304,252,200].map(x=>N(x,378,'۲',{z:13.5,b:1})).join('')+N(150,378,'۱',{z:13.5,b:1})+[278,226,174].map(x=>N(x,378,'+',{z:13.5})).join('')+
 T(112,378,'= ۷ میلیون نفر',{a:'r',z:13.5,b:1})+
 R(4,306,116,40,'Fys',1.2,10)+G(man(0,0),"transform='translate(106 339) scale(.58)'")+T(95,331,'= ۲ میلیون نفر',{a:'r',z:12.5,nh:1}),'0 6 360 380');
}

/* ---- 1-42b two cylinders from one 20 x 5 sheet, one scale ---- */
{
const u=9,k=.3,r1c=20/(2*Math.PI)*u,r2c=5/(2*Math.PI)*u;
const sx=90,sy=44,by=336,xs=242,xt=74,h1=5*u,h2=20*u,fill=h1/4;
const rice=(x,y,r,h)=>P(`M${r1(x-r)} ${r1(y-h)}V${r1(y)}A${r1(r)} ${r1(r*k)} 0 0 0 ${r1(x+r)} ${r1(y)}V${r1(y-h)}A${r1(r)} ${r1(r*k)} 0 0 0 ${r1(x-r)} ${r1(y-h)}Z`,'Fy',0)+E(x,y-h,r,r*k,'Fys',1.2);
const can=(x,y,r,h,lvl)=>P(`M${r1(x-r)} ${r1(y)}A${r1(r)} ${r1(r*k)} 0 0 1 ${r1(x+r)} ${r1(y)}`,'F0',1.2,"stroke-dasharray='4 4' opacity='.6'")+rice(x,y,r,lvl)+P(`M${r1(x-r)} ${r1(y-h)}V${r1(y)}A${r1(r)} ${r1(r*k)} 0 0 0 ${r1(x+r)} ${r1(y)}V${r1(y-h)}`,'Fos',2,"fill-opacity='.45'")+E(x,y-h,r,r*k,'F0',2);
const dim=(x,y0,y1)=>P(`M${x-4} ${r1(y0)}h8M${x-4} ${r1(y1)}h8M${x} ${r1(y0)}V${r1(y1)}`,'F0',1.4);
const info=(x,y,t,a,b,v)=>T(x,y,t,{b:1,z:14})+T(x,y+20,'محیط قاعده = '+a,{z:13})+T(x,y+39,'ارتفاع = '+b,{z:13})+T(x,y+59,'حجم ≈ '+v,{z:14,b:1,c:'Fr'});
M['1-42b']=S(360,440,'یک مقوای ۲۰ در ۵ به دو شکل لوله شده است: استوانهٔ کوتاه و پهن چهار برابر استوانهٔ بلند و باریک جا دارد',
 T(180,17,'یک مقوا، دو استوانه (همه به یک مقیاس)',{b:1,z:14.5})+R(sx,sy,20*u,h1,'Fos',2,0)+N(180,sy+28,'۲۰ × ۵',{b:1,z:15,nh:1})+N(180,sy-5,'۲۰',{z:13.5})+N(sx+20*u+7,sy+28,'۵',{a:'l',z:13.5})+
 P(`M${sx+20*u+26} ${sy+24}C318 78 322 130 ${xs+24} 186`,'F0 So',2.6)+H(xs+18,194,128,'Fo',10)+P(`M${sx-8} ${sy+24}C50 70 34 84 48 110`,'F0 So',2.6)+H(53,118,55,'Fo',10)+
 T(212,130,'ضلع ۲۰ دور می‌پیچد',{z:13})+T(76,108,'ضلع ۵ دور می‌پیچد',{a:'l',z:13})+
 can(xs,by,r1c,h1,fill)+dim(xs+r1c+14,by-h1,by)+N(xs+r1c+21,by-h1/2+5,'۵',{a:'l',z:13.5})+
 can(xt,by,r2c,h2,h2)+dim(xt+r2c+14,by-h2,by)+N(xt+r2c+21,by-h2/2+5,'۲۰',{a:'l',z:13.5})+
 T(xs,232,'برنجِ استوانهٔ بلند',{z:13})+T(xs,250,'فقط ¼ این را پر می‌کند.',{z:13})+L(xs-2,258,xs-6,by-fill)+
 info(xs+4,by+34,'کوتاه و پهن','۲۰','۵','۱۶۶٫۷')+info(xt,by+34,'بلند و باریک','۵','۲۰','۴۱٫۷')+T(180,by+116,'با '+m('π = ۳')+'، حجم اول ۴ برابر حجم دوم است.',{z:13}),'0 4 360 456');
}

/* ---- 1-41b net of the 3-4-5 prism, height 10 ---- */
{
const u=14.6,x0=12,y0=90,h=10*u,W=[3,4,5],x=[0,3,7,12].map(v=>x0+v*u),col=['Fbs','Frs','Fgs'],y1=y0+h;
const pr=prism([[0,0],[4,0],[0,3]],10,view(290,252,12.5,40,24)); // right angle at the front edge; sides: 4, 5, 3
const folds=`M${r1(x[1])} ${y0}v${h}M${r1(x[2])} ${y0}v${h}M${r1(x[1])} ${y0}H${r1(x[2])}M${r1(x[1])} ${y1}H${r1(x[2])}`;
M['1-41b']=S(360,372,'گستردهٔ منشور سه‌پهلو با قاعدهٔ ۳، ۴، ۵ و ارتفاع ۱۰: سه مستطیل کنار هم و دو مثلث قائم‌الزاویه، و همان منشور پس از تا شدن',
 T(x0+6*u,24,'گسترده (باز شده)',{b:1,z:14.5})+T(292,24,'منشور (تا شده)',{b:1,z:14.5})+
 W.map((w,i)=>R(x[i],y0,w*u,h,col[i],0)+N(x[i]+w*u/2,y0+20,fa(w),{b:1,z:15,nh:1})).join('')+
 poly([[x[1],y0],[x[2],y0],[x[1],y0-3*u]],'Fys',2)+poly([[x[1],y1],[x[2],y1],[x[1],y1+3*u]],'Fys',2)+
 R(x0,y0,12*u,h,'F0',2)+P(folds,'F0 Sp',3)+P(folds,'F0',1.6,"stroke-dasharray='6 4'")+rightA([x[1],y0],[x[2],y0],[x[1],0],8)+rightA([x[1],y1],[x[2],y1],[x[1],999],8)+
 T(x[2]+6,y0-22,'قاعده',{a:'l',z:13.5})+L(x[2]+4,y0-27,x[1]+1.25*u,y0-.9*u)+T(x[2]+6,y1+31,'قاعده',{a:'l',z:13.5})+L(x[2]+4,y1+26,x[1]+1.25*u,y1+.9*u)+
 P(`M${r1(x[3]+7)} ${y0}h8m-4 0v${h}m-4 0h8`,'F0',1.4)+N(x[3]+17,y0+h/2+5,'۱۰',{a:'l',z:14,b:1})+
 P(`M${x0} ${y1+6}V${y1+60}m0 -5H${r1(x[3])}m0 5V${y1+6}`,'F0 Sk',1.4)+
 [[pr.faces[2],'Fbs'],[pr.faces[0],'Frs'],[pr.t,'Fys']].map(([f,c])=>poly(f,c,0)).join('')+edges([...pr.be,...pr.te,...pr.se])+
 N(...(q=>[q[0]-10,q[1]+13])(mid(pr.b[0],pr.b[2])),'۳',{z:14,b:1})+N(...(q=>[q[0]+10,q[1]+13])(mid(pr.b[0],pr.b[1])),'۴',{z:14,b:1})+N(...(q=>[q[0]+3,q[1]-6])(mid(pr.t[1],pr.t[2])),'۵',{z:14,b:1})+N(pr.t[1][0]+8,(pr.t[1][1]+pr.b[1][1])/2+5,'۱۰',{a:'l',z:14,b:1})+
 T(180,y1+82,'محیط قاعده = طول مستطیل بزرگ: '+m('۳ + ۴ + ۵ = ۱۲'),{z:13.5})+T(180,y1+108,'مساحت جانبی = محیط قاعده × ارتفاع: '+m('۱۲ × ۱۰ = ۱۲۰'),{z:13.5,b:1})+T(180,y1+130,'خط‌چین‌ها جای تا زدن‌اند.',{z:12.5}),'0 6 360 368');
}

/* ---- 1-6 families of solids ---- */
{
const card=(x,y,w,h,c,t)=>R(x,y,w,h,c,0,18)+T(x+w-12,y+21,t,{a:'r',b:1,z:14.5,nh:1});
const nm=(x,y,t,z=12.5)=>T(x,y,t,{z,nh:1});
const cubo=prism([[0,0],[1.5,0],[1.5,1],[0,1]],.9,view(286,108,34,35,24)),tri=prism([[0,0],[1,0],[.5,.87]],1.55,view(176,108,38,28,24)),
 pv=view(292,234,38,32,24),pb=[[0,0],[1,0],[1,1],[0,1]].map(p=>pv(...p,0)),ap=pv(.5,.5,1.25);
const solid=(p,cs)=>p.faces.map((f,i)=>p.vis[i]?poly(f,cs[i%cs.length],0):'').join('')+poly(p.t,cs[2],0);
const cone=(x,y,r,h,c)=>P(`M${x-r} ${y}L${x} ${y-h}L${x+r} ${y}A${r} ${r1(r*.3)} 0 0 1 ${x-r} ${y}Z`,c,1.8)+P(`M${x-r} ${y}A${r} ${r1(r*.3)} 0 0 1 ${x+r} ${y}`,'F0',1.2,"stroke-dasharray='4 4' opacity='.6'");
const px=196,py=327,sd=11; // pencil: the six-sided body shows three faces, 1:2:1
M['1-6']=S(360,390,'سه خانوادهٔ حجم‌های هندسی، منشوری و هرمی و کروی، و دو حجم ترکیبی: مداد و بستنی قیفی',
 card(4,8,352,124,'Fbs','خانوادهٔ منشوری')+
 solid(cubo,['Fm','Frs','Fp'])+edges([...cubo.be,...cubo.te,...cubo.se])+nm(296,124,'مکعب‌مستطیل')+
 solid(tri,['Fy','Fys','Fp'])+edges([...tri.be,...tri.te,...tri.se])+nm(186,124,'منشور سه‌پهلو')+
 P('M44 46V98A24 8 0 0 0 92 98V46','Fw',1.8)+P('M44 58A24 8 0 0 0 92 58V86A24 8 0 0 1 44 86Z','Fp',1.2)+C(68,79,6.5,'Fr',1.2)+P('M68 73Q69 69 72 68','F0 Sg',2)+E(68,46,24,8,'Fks',1.8)+P('M44 98A24 8 0 0 1 92 98','F0',1,"stroke-dasharray='4 4' opacity='.5'")+nm(68,124,'استوانه')+
 card(130,140,226,124,'Frs','خانوادهٔ هرمی')+
 poly([pb[0],pb[1],ap],'Fy',0)+poly([pb[0],pb[3],ap],'Fys',0)+P(pts([pb[3],pb[0],pb[1],ap,pb[3]])+pts([pb[0],ap]),'F0',1.8)+P(pts([pb[3],pb[2],pb[1]])+pts([pb[2],ap]),'F0',1.3,"stroke-dasharray='4 4' opacity='.6'")+nm(300,256,'هرم')+
 cone(184,230,25,62,'Fvs')+[[184,192],[176,208],[193,212],[183,226],[166,229],[201,229]].map(([a,b],i)=>C(a,b,3,['Fy','Fr','Fw'][i%3],0)).join('')+C(184,166,5,'Fm',1.4)+nm(184,256,'مخروط')+
 card(4,140,118,124,'Fgs','کروی')+C(62,204,29,'Fp',1.8)+P('M62 175C40 182 40 226 62 233C50 222 50 186 62 175Z','Fr',1.2)+P('M62 175C84 182 84 226 62 233C74 222 74 186 62 175Z','Fw',1.2)+C(62,204,29,'F0',1.8)+nm(62,256,'کره')+
 card(4,272,352,124,'Fys','ترکیبی')+
 R(px,py-2*sd,130,4*sd,'Fm',0)+R(px,py-sd,130,2*sd,'Fr',0)+P(`M${px+2} ${py-2*sd}L${px-58} ${py}L${px+2} ${py+2*sd}Z`,'Fes',1.6)+
 P(`M${px+130} ${py-2*sd}H${px}Q${px-9} ${py-1.5*sd} ${px} ${py-sd}Q${px-16} ${py} ${px} ${py+sd}Q${px-9} ${py+1.5*sd} ${px} ${py+2*sd}H${px+130}Z`,'Fm',1.6)+P(`M${px+130} ${py-sd}H${px}Q${px-16} ${py} ${px} ${py+sd}H${px+130}Z`,'Fr',1.4)+P(`M${px-58} ${py}L${px-41} ${py-6.2}Q${px-44} ${py} ${px-41} ${py+6.2}Z`,'Fi',1)+
 nm(262,py+38,'منشور شش‌پهلو')+nm(172,py+38,'+ مخروط')+nm(214,py+58,'مداد تراشیده',13)+
 P('M34 318L58 366L82 318Z','Fe',1.8)+P('M42 334L66 350M50 318L75 332M74 334L50 350M66 318L41 332','F0',1,"opacity='.6'")+P('M32 318A26 26 0 0 1 84 318A26 7 0 0 1 32 318Z','Fm',1.8)+P('M44 304l5 3M60 300l5 -2M66 310l4 3M52 312l-3 4','F0 Sy',2.6)+
 T(92,308,'نیم‌کره',{a:'l',z:12.5,nh:1})+T(80,350,'+ مخروط',{a:'l',z:12.5,nh:1})+nm(62,386,'بستنی قیفی',13),'0 4 360 396');
}

/* ---- 1-6b parts of a five-sided prism, counted ---- */
{
const five=Array.from({length:5},(_,i)=>[Math.cos(rad(i*72+12)),Math.sin(rad(i*72+12))]);
const big=prism(five,2.1,view(176,200,64,0,26)),sm=x=>prism(five,2.1,view(x,358,27,0,26)),e=p=>[...p.be,...p.te,...p.se];
const sh=['Fbs','Fb','Frs','Fbs','Fvs'],dots=(a,c,r)=>a.map(p=>C(...p,r,c,1.2)).join('');
const a=sm(300),b=sm(180),c=sm(60),fv=big.vis.map((v,i)=>v?i:-1).filter(i=>i>=0);
const f=big.faces[fv[1]],fc=mid(f[0],f[2]),ev=[big.se[fv[1]],big.se[(fv[1]+1)%5]].sort((p,q)=>p[0][0]-q[0][0])[0],em=mid(ev[0],ev[1],.5);
M['1-6b']=S(360,440,'اجزای منشور پنج‌پهلو: قاعده، وجه جانبی، یال و رأس، و شمردن ۵ وجه جانبی و ۱۰ رأس و ۱۵ یال',
 T(180,24,'منشور پنج‌پهلو',{b:1,z:15})+
 poly(big.b,'Fy',0)+fv.map((i,k)=>poly(big.faces[i],['Fbs','Fvs','Fbs'][k%3],0,"fill-opacity='.62'")).join('')+poly(big.t,'Fys',0)+edges(e(big),'F0',2.2)+P(pts([ev[0],ev[1]]),'F0 Sr',4.5)+dots([...big.t,...big.b],'Fp',3.6)+C(...big.t[fv[0]],5,'Fr',1.4)+
 'LABELS'+P('M0 262H360','F0 Sks',1.4)+
 a.faces.map(g=>poly(g,'Fb',0,"fill-opacity='.28'")).join('')+edges(e(a),'F0',1.5)+T(300,406,'۵ وجه جانبی',{b:1,z:14})+T(300,426,'به تعداد ضلع قاعده',{z:12.5})+
 edges(e(b),'F0',1.3)+dots(b.t,'Fr',4.2)+dots(b.b,'Fb',4.2)+T(180,406,'۱۰ رأس',{b:1,z:14})+N(180,426,'۵ + ۵',{z:13.5})+
 edges(c.be,'F0 Sb',2.6)+edges(c.se,'F0 Sg',2.6)+edges(c.te,'F0 Sr',2.6)+T(60,406,'۱۵ یال',{b:1,z:14})+N(60,426,'۵ + ۵ + ۵',{z:13.5}),'0 6 360 430')
 .replace('LABELS',T(296,70,'قاعدهٔ بالا',{a:'l',z:13.5})+L(294,65,big.t.reduce((s,p)=>s+p[0]/5,0)+16,big.t.reduce((s,p)=>s+p[1]/5,0))+T(296,236,'قاعدهٔ پایین',{a:'l',z:13.5})+L(294,231,180,206)+T(296,150,'وجه جانبی',{a:'l',z:13.5})+L(294,145,...fc)+T(66,150,'یال',{a:'r',z:13.5})+L(68,145,...em)+T(66,80,'رأس',{a:'r',z:13.5})+L(68,75,...big.t[fv[0]]));
}

/* ---- 1-49b tally table ---- */
{
const D={a:`${P('M0 -8C-5 -14 -15 -11 -14 0C-13 10 -6 15 0 12C6 15 13 10 14 0C15 -11 5 -14 0 -8Z','Fr',1.5)}${P('M0 -8Q0 -14 4 -17','F0 Se',2.4)}${P('M3 -13Q10 -19 14 -13Q8 -9 3 -13Z','Fg',1)}`,
 b:`${P('M-13 -12C-14 6 0 14 15 9L16 5C4 6 -5 0 -8 -13Z','Fy',1.5)}${P('M-13 -12L-12 -16L-8 -16L-8 -13Z','Fe',1.2)}`,
 c:`${[[-8,-6],[0,-6],[8,-6],[-4,1],[4,1],[0,8]].map(([x,y])=>C(x,y,5,'Fv',1.1)).join('')}${P('M0 -11V-17','F0 Se',2.4)}${P('M1 -13Q8 -19 13 -14Q7 -9 1 -13Z','Fg',1)}`,
 d:`${C(0,0,13,'Fo',1.5)}${P('M2 -13C-6 -6 -6 5 0 13','F0',1.3)}${P('M2 -13Q10 -19 15 -13Q8 -8 2 -13Z','Fg',1)}`};
const use=(k,x,y,s=1)=>`<use href='#m49${k}' transform='translate(${x} ${y}) scale(${s})'/>`;
const list='abacbadbaacb'.split(''),rows=[['a','سیب'],['b','موز'],['c','انگور'],['d','هلو']].map(([k,n])=>[k,n,list.filter(x=>x==k).length]);
const tally=(x,y,n)=>{let s='';for(let i=0;i<n;i++){const g=Math.floor(i/5),j=i%5,X=x-g*62;s+=j<4?P(`M${X-j*11} ${y-13}v26`,'F0 Sb',3.4):P(`M${X+7} ${y-9}L${X-40} ${y+9}`,'F0 Sr',3.4)}return s};
const y0=112,rh=44,tot=rows.reduce((s,r)=>s+r[2],0);
M['1-49b']=S(360,360,'از فهرست ۱۲ پاسخ تا جدول چوب‌خط میوه‌ها: سیب ۵، موز ۴، انگور ۲، هلو ۱',
 `<defs>${Object.keys(D).map(k=>`<g id='m49${k}'>${D[k]}</g>`).join('')}</defs>`+
 T(352,22,'پاسخ ۱۲ نفر: «میوهٔ محبوبت چیست؟»',{a:'r',b:1,z:14.5})+list.map((k,i)=>use(k,342-i*29.5,50,.82)).join('')+
 A(180,68,180,86,'Fk',3,9)+
 R(6,y0-20,348,28+rh*4+36,'Fp',1.8,12)+P(`M6 ${y0+8}V${y0-8}Q6 ${y0-20} 18 ${y0-20}H342Q354 ${y0-20} 354 ${y0-8}V${y0+8}Z`,'Frs',1.8)+P(`M238 ${y0-20}V${y0+8+rh*4}M86 ${y0-20}V${y0+8+rh*4+36}`+[1,2,3,4].map(i=>`M6 ${y0+8+rh*i}H354`).join(''),'F0',1.2)+
 T(296,y0,'پاسخ',{b:1,z:13.5,nh:1})+T(162,y0,'چوب‌خط',{b:1,z:13.5,nh:1})+T(46,y0,'تعداد',{b:1,z:13.5,nh:1})+
 rows.map(([k,n,c],i)=>{const y=y0+8+rh*(i+.5);return use(k,332,y+1)+T(306,y+5,n,{a:'r',z:14.5})+tally(186,y,c)+N(46,y+6,fa(c),{z:17,b:1})}).join('')+
 T(220,y0+8+rh*4+24,'جمع = تعداد همهٔ پاسخ‌ها',{z:13.5})+N(46,y0+8+rh*4+25,fa(tot),{z:17,b:1,c:'Fr'})+
 T(180,y0+rh*4+68,'هر پنج خط یک دسته: چهار خط ایستاده و یک خط مورب',{z:13}),'0 4 360 358');
}

/* ---- 1-47b regular hexagon: equal and opposite vectors ---- */
{
const s=94,cx=180,cy=176,v=Object.fromEntries('ABCDEF'.split('').map((l,i)=>[l,pol(cx,cy,s,240+60*i)]));
const vec=(x,y,t,c)=>N(x,y,t,{z:15,b:1,c})+A(x-11,y-15,x+12,y-15,c,1.6,5),dh=r1(v.A[1]-v.E[1]),up=20;
const lt=(k,dx,dy)=>N(v[k][0]+dx,v[k][1]+dy,k,{z:15,b:1});
M['1-47b']=S(360,340,'شش‌ضلعی منتظم ABCDEF: بردارهای AB و ED مساوی‌اند و بردار DE قرینهٔ AB است',
 poly(Object.values(v),'Fys',2)+
 // bee
 G(E(-5,-15,9,14,'Fws',1.3,"transform='rotate(-24 -5 -15)'")+E(8,-15,9,14,'Fws',1.3,"transform='rotate(24 8 -15)'")+E(0,0,20,13,'Fy',1.6)+P('M-5 -12.500V12.500M4 -12.500V12.500M12 -10V10','F0 Si',3.6)+C(-19,-1,8,'Fy',1.6)+C(-22,-2,1.6,'Fi',0)+P('M-24 3Q-21 6 -18 4M-22 -8Q-26 -14 -30 -13M-18 -9Q-19 -15 -23 -17','F0',1.3),`transform='translate(${cx} ${cy+4})'`)+
 `<g class='bob' style='--dy:${dh}px;animation-duration:3.4s'>${A(...v.E,...v.D,'Fg',4,11).replace(/<path /,"<path opacity='.4' ").replace(/<polygon /,"<polygon opacity='.4' ")}</g>`+
 A(...v.A,...v.B,'Fg',4,12)+A(...v.E,...v.D,'Fg',4,12)+A(v.D[0],v.D[1]-up,v.E[0],v.E[1]-up,'Fr',4,12)+P(`M${r1(v.D[0])} ${r1(v.D[1])}v${-up}M${r1(v.E[0])} ${r1(v.E[1])}v${-up}`,'F0',1.2,"stroke-dasharray='2 4'")+
 Object.values(v).map(p=>C(...p,3.6,'Fp',1.6)).join('')+
 vec(cx,v.A[1]+30,'AB','Fg')+vec(cx,v.E[1]+33,'ED','Fg')+vec(cx,v.E[1]-up-10,'DE','Fr')+
 lt('A',-12,16)+lt('B',12,16)+lt('C',14,5)+lt('D',15,2)+lt('E',-15,2)+lt('F',-14,5)+
 T(180,318,'بردار AB و بردار ED مساوی‌اند: هم‌راستا، هم‌جهت، هم‌اندازه.',{z:12.5,c:'Fg',b:1})+T(180,342,'بردار DE قرینهٔ بردار AB است: جهتش مخالف است.',{z:12.5,c:'Fr',b:1}),'0 20 360 332');
}

/* ---- 1-46b treasure map ---- */
{
const c=40,ox=62+2*c,oy=40+3*c,g=(x,y)=>[ox+x*c,oy-y*c],w=[[0,0],[3,0],[3,2],[-1,2],[-1,-2]],q=w.map(p=>g(...p)),Aa=q[0],B=q[4];
const tree=(x,y)=>P(`M${x} ${y}V${y-14}`,'F0 Se',4)+P(`M${x-13} ${y-12}L${x} ${y-38}L${x+13} ${y-12}Z`,'Fg',1.4);
M['1-46b']=S(360,370,'نقشهٔ گنج: از A سه واحد شرق، دو واحد شمال، چهار واحد غرب و چهار واحد جنوب تا B؛ بردار AB یک واحد غرب و دو واحد جنوب است',
 P(`M46 28Q70 20 100 26T170 24T240 27T318 26Q326 60 320 100T322 180T320 250T318 298Q280 304 240 298T160 301T90 298T46 298Q38 260 44 220T42 130T46 28Z`,'Fes',2)+
 P(Array.from({length:7},(_,i)=>`M${62+i*c} 40v${6*c}M62 ${40+i*c}h${6*c}`).join(''),'F0 Se',1,"opacity='.55'")+
 P(`M196 232C206 218 236 220 250 230C268 242 262 264 240 266C216 270 186 256 196 232Z`,'Fw',1.4)+P('M212 240q6 -5 12 0t12 0M222 252q6 -5 12 0t12 0','F0 Sp',1.8)+tree(168,260)+tree(184,272)+tree(280,276)+
 w.slice(1).map((_,i)=>A(...q[i],...q[i+1],'Fb',3.2,10)).join('')+FA(pts(q),'Sp',1.6)+
 A(...Aa,...B,'Fr',5,14)+
 G(P('M-14 0H14V13H-14Z','Fe',1.5)+P('M-14 0C-14 -11 14 -11 14 0Z','Fo',1.5)+R(-3.5,-3,7,7,'Fy',1.2,1),`transform='translate(${B[0]} ${B[1]+16})'`)+
 C(...Aa,5.5,'Fy',1.8)+N(Aa[0]+4,Aa[1]-11,'A',{z:16,b:1})+N(B[0]-13,B[1]+4,'B',{z:16,b:1})+
 T(...(p=>[p[0]+4,p[1]+18])(g(1.6,0)),'۳ واحد شرق',{z:13})+T(g(3,1)[0]-6,g(3,1)[1]+5,'۲ واحد شمال',{a:'r',z:13})+T(g(1,2)[0],g(1,2)[1]-9,'۴ واحد غرب',{z:13})+T(g(-1,0)[0]-5,g(0,.9)[1]-4,'۴ واحد',{a:'r',z:13})+T(g(-1,0)[0]-5,g(0,.9)[1]+13,'جنوب',{a:'r',z:13})+
 `<circle r='5' class='Fy Si run' stroke-width='1.6' style="--t:13s;offset-path:path('${pts(q)}')"/>`+
 T(222,326,'بردار AB یعنی ۱ واحد غرب و ۲ واحد جنوب',{z:14.5,b:1,c:'Fr'})+T(222,348,'شرق و غرب: '+m('۴ − ۳ = ۱')+'؛ شمال و جنوب: '+m('۴ − ۲ = ۲'),{z:13}),'COMPASS');
// compass rose: north is up, east is right
M['1-46b']=M['1-46b'].replace("viewBox='COMPASS'","viewBox='34 16 384 342'").replace('</svg>',C(372,74,21,'Fp',1.4)+poly([[372,50],[377,74],[367,74]],'Fr',1.2)+poly([[372,98],[377,74],[367,74]],'Fks',1.2)+P('M353 74H359M385 74H391','F0',1.6)+T(372,44,'شمال',{z:12.5})+T(372,114,'جنوب',{z:12.5})+T(405,79,'شرق',{z:12.5})+T(339,79,'غرب',{z:12.5})+'</svg>');
}

/* ---- 1-40b right-triangle prism 3, 4, height 6 as six layers ---- */
{
const V=view(112,262,25,40,24),pr=prism([[0,0],[4,0],[0,3]],6,V),lay=i=>[V(0,3,i),V(0,0,i),V(4,0,i),V(4,0,i+1),V(0,0,i+1),V(0,3,i+1)];
const [b0,b4,b3]=pr.b,tx=236,ty=128,u=24;
M['1-40b']=S(360,372,'منشور سه‌پهلو با قاعدهٔ قائم‌الزاویهٔ ۳ و ۴ سانتی‌متر و ارتفاع ۶ سانتی‌متر، مثل کیک شش‌لایه؛ حجم ۳۶ سانتی‌متر مکعب',
 [0,1,2,3,4,5].map(i=>poly(lay(i),i%2?'Fys':'Frs',1.2)).join('')+poly(pr.t,'Fm',0)+edges([...pr.be,...pr.te,...pr.se],'F0',2.2)+rightA(pr.t[0],pr.t[1],pr.t[2],9)+
 (p=>P(`M${r1(p[0]-16)} ${r1(p[1])}h8m-4 0V${r1(pr.t[2][1])}m-4 0h8`,'F0',1.5))(pr.b[2])+N(pr.b[2][0]-20,(pr.b[2][1]+pr.t[2][1])/2+5,'۶',{a:'r',z:16,b:1})+
 T(8,44,'ارتفاع منشور = ۶',{a:'l',z:13.5,b:1,c:'Fb'})+L(30,50,pr.b[2][0]-12,pr.t[2][1]+28)+
 N(...(p=>[p[0]+12,p[1]+15])(mid(b0,b4)),'۴',{z:15,b:1})+N(...(p=>[p[0]-11,p[1]+14])(mid(b0,b3)),'۳',{z:15,b:1})+
 T(tx+50,44,'قاعده از بالا',{b:1,z:14})+P(Array.from({length:5},(_,i)=>`M${tx+i*u} ${ty-3*u}v${3*u}`).join('')+Array.from({length:4},(_,i)=>`M${tx} ${ty-i*u}h${4*u}`).join(''),'F0 Sk',1,"stroke-dasharray='3 3'")+poly([[tx,ty],[tx+4*u,ty],[tx,ty-3*u]],'Fm',2.2)+rightA([tx,ty],[tx+9,ty],[tx,ty-9],9)+N(tx+2*u,ty+18,'۴',{z:15,b:1})+N(tx-9,ty-1.5*u+5,'۳',{z:15,b:1})+
 T(tx+46,ty+38,'ارتفاع مثلث = ۳',{z:13,c:'Fr',b:1})+T(tx+46,ty+64,'مساحت قاعده:',{z:13.5})+N(tx+46,ty+84,'۳ × ۴ ÷ ۲ = ۶',{z:14,b:1})+T(tx+46,ty+110,'۶ لایه، حجم هر لایه ۶',{z:13})+
 T(180,310,'حجم = مساحت قاعده × ارتفاع منشور',{z:14})+T(180,334,m('۶ × ۶ = ۳۶')+' سانتی‌متر مکعب',{z:15.5,b:1,c:'Fr'}),'0 20 360 326');
}

const frog=`${E(0,-7,15,10,'Fg',1.6)}${P('M-12 -2C-22 -4 -20 8 -8 4M12 -2C22 -4 20 8 8 4','Fg',1.5)}${C(-7,-17,5.4,'Fg',1.4)}${C(7,-17,5.4,'Fg',1.4)}${C(-7,-17,2.2,'Fi',0)}${C(7,-17,2.2,'Fi',0)}${P('M-7 -7Q0 -2 7 -7','F0',1.5)}${C(-11,-8,2,'Fm',0)}${C(11,-8,2,'Fm',0)}`;
/* ---- 1-2b two hops of a frog: (+4) + (-2) = +2 ---- */
{
const u=39,X=n=>102+n*u,y=170,hop=(a,b,h)=>`M${X(a)} ${y-12}Q${(X(a)+X(b))/2} ${y-12-h} ${X(b)} ${y-12}`;
const path=`M${X(0)} ${y-4}C${X(.8)} ${y-124} ${X(3.2)} ${y-124} ${X(4)} ${y-4}C${X(3.6)} ${y-74} ${X(2.4)} ${y-74} ${X(2)} ${y-4}`;
M['1-2b']=S(360,290,'قورباغه روی محور از صفر ۴ واحد به راست و بعد ۲ واحد به چپ می‌پرد و روی مثبت ۲ می‌نشیند',
 R(0,y-8,360,40,'Fws',0,12)+P('M6 '+(y+4)+'H354','F0',2)+H(358,y+4,0,'Fi',9)+H(2,y+4,180,'Fi',9)+
 Array.from({length:8},(_,i)=>i-2).map(n=>E(X(n),y+4,14,5.5,n==2?'Fy':'Fgs',1.4)+N(X(n)-(n?3:0),y+28,n>0?'+'+fa(n):fa(n),{z:14,b:n==0||n==2||n==4,nh:1})).join('')+
 P(`M${X(0)} ${y-30}C${X(.8)} ${y-124} ${X(3.2)} ${y-124} ${X(4)-3} ${y-22}`,'F0 Sg',3)+H(X(4)-1,y-12,76,'Fg',11)+P(`M${X(4)+3} ${y-12}C${X(3.6)} ${y-70} ${X(2.4)} ${y-70} ${X(2)+4} ${y-21}`,'F0 Sr',3)+H(X(2)+1,y-11,106,'Fr',11)+
 T(X(2),y-104,'۴ واحد به راست: '+m('+۴'),{z:13.5,b:1,c:'Fg'})+T(X(4)+14,y-62,'۲ واحد',{a:'l',z:13.5,b:1,c:'Fr'})+T(X(4)+14,y-43,'به چپ: '+m('−۲'),{a:'l',z:13.5,b:1,c:'Fr'})+
 T(X(0)-18,y-40,'شروع',{a:'r',z:13})+L(X(0)-16,y-38,X(0)-10,y-26)+
 `<g class='run' style="--t:5s;offset-rotate:0deg;offset-path:path('${path}')">${frog}</g>`+
 N(180,y+66,'(+۴) + (−۲) = +۲',{z:18,b:1})+T(180,y+92,'راست یعنی مثبت، چپ یعنی منفی.',{z:13}),'0 50 360 222');
}

/* ---- 1-15 four hops of three to the left: (+4) x (-3) = -12 ---- */
{
const u=25,X=n=>332+n*u,y=150,hops=[0,-3,-6,-9],arc=(a,b,d)=>`C${X(a)-12} ${y-86} ${X(b)+12} ${y-86} ${X(b)+d} `;
let path=`M${X(0)} ${y-4}`;hops.forEach(n=>path+=`${arc(n,n-3,0)}${y-4}`);
M['1-15']=S(360,250,'قورباغه از صفر چهار پرش سه‌واحدی به چپ روی محور می‌کند و به منفی ۱۲ می‌رسد',
 T(180,48,'۴ پرش، هر پرش ۳ واحد به چپ',{z:15,b:1})+R(0,y-8,360,42,'Fws',0,12)+P(`M8 ${y+4}H354`,'F0',2)+H(358,y+4,0,'Fi',9)+H(2,y+4,180,'Fi',9)+
 Array.from({length:13},(_,i)=>-i).map(n=>n%3?C(X(n),y+4,3,'Fgs',1.2):E(X(n),y+4,14,5.5,n==-12?'Fy':'Fgs',1.4)+N(X(n)-(n?3:0),y+28,fa(n),{z:14,b:1,nh:1})).join('')+
 hops.map((n,i)=>P(`M${X(n)-(i?5:8)} ${y-(i?12:26)}${arc(n,n-3,6)}${y-20}`,'F0 Sr',3)+H(X(n-3)+4,y-11,102,'Fr',10)+N(X(n-1.5),y-76,'−۳',{z:14,b:1,c:'Fr'})).join('')+
 `<g class='run' style="--t:8s;offset-rotate:0deg;offset-path:path('${path}')">${frog}</g>`+
 N(180,y+66,'(+۴) × (−۳) = −۱۲',{z:18,b:1}),'0 28 360 196');
}
