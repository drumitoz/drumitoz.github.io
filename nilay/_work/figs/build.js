// node build.js        puts every drawing of figs/*.js into data/cN.js (visualSVG, or visualSVG2 for ids ending in "b")
const fs=require('fs'),path=require('path');const D=path.join(__dirname,'../../data/');const by={};let n=0;
for(const f of fs.readdirSync(__dirname).filter(f=>f.endsWith('.js')&&!['kit.js','build.js'].includes(f))){delete require.cache[path.join(__dirname,f)];const m=require('./'+f);for(const id in m){const [c]=id.split('-');(by[c]=by[c]||{})[id]=m[id];n++}}
for(const c in by){const p=D+`c${c}.js`,s=fs.readFileSync(p,'utf8'),i=s.indexOf(']={')+2,e=s.lastIndexOf('}')+1;const o=JSON.parse(s.slice(i,e));
 for(const id in by[c]){const b=id.endsWith('b'),l=o.lessons.find(l=>l.id==id.replace(/b$/,''));if(!l){console.log('NO LESSON',id);continue}const v=by[c][id].replace(/ +\/>/g,'/>').replace(/ class=''/g,'');if(/NaN|undefined/.test(v))console.log('BAD',id);if(v.split('<').length!=v.split('>').length)console.log('TAGS',id);l[b?'visualSVG2':'visualSVG']=v}
 const{lessons,...r}=o;const esc=t=>t.replace(/<\//g,'<\\/').split(String.fromCharCode(8232)).join('\\u2028');
 fs.writeFileSync(p,s.slice(0,i)+esc(JSON.stringify(r).slice(0,-1)+',"lessons":[\n'+lessons.map(l=>JSON.stringify(l)).join(',\n')+'\n]}')+s.slice(e))}
console.log('figures',n,Object.keys(by).map(c=>c+':'+Object.keys(by[c]).length).join(' '));
