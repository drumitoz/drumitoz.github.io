// tiny drawing kit. All text is Persian (rtl) unless en:1. a: 'm' centre, 'r' right edge at x, 'l' left edge at x
const r1=n=>Math.round(n*10)/10;
const T=(x,y,s,o={})=>{const rtl=!o.en;const a=o.a||'m';const an=a=='m'?'middle':(a=='r')==rtl?'start':'end';
 return `<text x='${r1(x)}' y='${r1(y)}' font-size='${o.z||14}' text-anchor='${an}'${rtl?" direction='rtl'":''}${o.b?" font-weight='700'":''} class='${o.nh?'':'lb '}${o.c||'Fi'}'${o.st?` style='${o.st}'`:''}>${s}</text>`};
const L=(x1,y1,x2,y2)=>`<path class='ld' d='M${r1(x1)} ${r1(y1)}L${r1(x2)} ${r1(y2)}'/><circle class='Fi' cx='${r1(x2)}' cy='${r1(y2)}' r='1.8'/>`;
const P=(d,c='F0',w=1.6,x='')=>`<path d='${d}' class='${c}'${/(^| )S/.test(c)||w===0?'':" stroke='currentColor'"}${w?` stroke-width='${w}'`:''} stroke-linejoin='round' stroke-linecap='round' ${x}/>`;
const C=(x,y,r,c='F0',w=1.6,x2='')=>`<circle cx='${r1(x)}' cy='${r1(y)}' r='${r1(r)}' class='${c}'${w?`${/(^| )S/.test(c)?'':" stroke='currentColor'"} stroke-width='${w}'`:''} ${x2}/>`;
const E=(x,y,a,b,c='F0',w=1.6,x2='')=>`<ellipse cx='${r1(x)}' cy='${r1(y)}' rx='${r1(a)}' ry='${r1(b)}' class='${c}'${w?`${/(^| )S/.test(c)?'':" stroke='currentColor'"} stroke-width='${w}'`:''} ${x2}/>`;
const R=(x,y,w,h,c='F0',s=1.6,rx=0,x2='')=>`<rect x='${r1(x)}' y='${r1(y)}' width='${r1(w)}' height='${r1(h)}' rx='${rx}' class='${c}'${s?`${/(^| )S/.test(c)?'':" stroke='currentColor'"} stroke-width='${s}'`:''} ${x2}/>`;
// arrowhead at (x,y) pointing along angle (deg)
const H=(x,y,deg,c='Fi',z=8)=>{const t=deg*Math.PI/180,p=(a,b)=>`${r1(x+a*Math.cos(t)-b*Math.sin(t))},${r1(y+a*Math.sin(t)+b*Math.cos(t))}`;return `<polygon points='${p(0,0)} ${p(-z*1.25,z*.6)} ${p(-z*.95,0)} ${p(-z*1.25,-z*.6)}' class='${c}'/>`};
const st=c=>c=='Fi'?'Si':c.replace('F','S');
const A=(x1,y1,x2,y2,c='Fi',w=2,z=8,cls='')=>{const d=Math.atan2(y2-y1,x2-x1);const k=z*.8;return P(`M${r1(x1)} ${r1(y1)}L${r1(x2-k*Math.cos(d))} ${r1(y2-k*Math.sin(d))}`,`F0 ${st(c)} ${cls}`,w)+H(x2,y2,d*180/Math.PI,c,z)};
// tube: outline + fill
const U=(d,w,f,o,cap='butt')=>`<path d='${d}' class='F0 ${o}' stroke-width='${+w+3}' stroke-linecap='${cap}' stroke-linejoin='round'/><path d='${d}' class='F0 ${f}' stroke-width='${w}' stroke-linecap='${cap}' stroke-linejoin='round'/>`;
const F=(d,c,w=4,x='')=>`<path d='${d}' class='fd ${c}' stroke-width='${w}' ${x}/>`; // moving dots
const FA=(d,c,w=2.4,x='')=>`<path d='${d}' class='fa ${c}' stroke-width='${w}' ${x}/>`; // moving dashes
const G=(s,x='')=>`<g ${x}>${s}</g>`;
const S=(w,h,title,s,vb)=>`<svg viewBox='${vb||`0 0 ${w} ${h}`}' role='img'><title>${title}</title>${s}</svg>`;
const org=(x,y,more='')=>`style='transform-origin:${r1(x)}px ${r1(y)}px;${more}'`;
const fa=n=>String(n).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]).replace('.','٫').replace('-','−');
module.exports={T,L,P,C,E,R,H,A,U,F,FA,G,S,org,fa,r1};
