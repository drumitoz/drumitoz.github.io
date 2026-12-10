from pathlib import Path
p=Path('nilay-site/nilay/app.js')
s=p.read_text()
s=s.replace("version:1,name:","version:2,exerciseAnswers:{},legacyCompleted:[],name:")
s=s.replace("raw.version!==1","![1,2].includes(raw.version)")
s=s.replace("function validate(raw)","function validateBase(raw)")
pos=s.index('try{const saved=localStorage')
s=s[:pos]+'''function exerciseKey(l,q){return JSON.stringify([l.id,q.id,q.prompt,q.options||q.answers,q.correct]);}
function validate(raw){const s=validateBase(raw);s.legacyCompleted=[...new Set([...(Array.isArray(raw.legacyCompleted)?raw.legacyCompleted:[]),...(raw.version===1?s.completed:[])])].filter(x=>typeof x==='string');for(const [id,n] of Object.entries(raw.notes||{})){if(typeof n==='string'&&/^\\d+-\\d+$/.test(id))s.notes[id]=n.slice(0,100000);}for(const l of LESSONS){for(const q of l.exercises||[]){const a=raw.exerciseAnswers?.[l.id]?.[q.id];if(a&&a.key===exerciseKey(l,q)){s.exerciseAnswers[l.id]??={};s.exerciseAnswers[l.id][q.id]={key:a.key,value:typeof a.value==='string'?a.value.slice(0,200):Number.isInteger(a.value)?a.value:null,solved:a.solved===true,attempts:Math.min(10000,Math.max(0,Number(a.attempts)||0)),checked:a.checked===true};}}}s.completed=LESSONS.filter(l=>l.exercises?.length?l.exercises.every(q=>s.exerciseAnswers[l.id]?.[q.id]?.solved):s.completed.includes(l.id)).map(l=>l.id);return s;}
''' +s[pos:]
s=s.replace('href="#course/${c.id}/1"','href="#${lessonRoute(c.lessons[0].id)}"')
s=s.replace('این نسخه ۵۸ جلسهٔ همراه کتاب دارد. فهرست کامل سرفصل‌های هر کتاب داخل کلاس است؛ همهٔ جزئیات و تمرین‌های چاپی کتاب هنوز به جلسهٔ مستقل تبدیل نشده‌اند.','${fa(LESSONS.length)} جلسه با آموزش مستقل، مثال حل‌شده و ${fa(LESSONS.reduce((n,l)=>n+(l.exercises?.length||1),0))} تمرین. این آموزش همراه کتاب است؛ تمرین‌های چاپی کتاب و فعالیت‌های کلاسی را هم با معلم انجام بده.')
s=s.replace('۱۷ کتاب، ۱۵۰ عنوان در فهرست و ۵۸ جلسهٔ همراه کتاب.','${fa(COURSES.length)} کتاب و ${fa(LESSONS.length)} جلسهٔ آموزشی با تمرین‌های مرحله‌ای.')
s=s.replace('کامل شدن هر جلسه یعنی تمرین آن را درست پاسخ داده‌ای.','کامل شدن هر جلسه یعنی همهٔ تمرین‌های چهارگانهٔ آن را درست پاسخ داده‌ای. پاسخ‌های نسخهٔ قدیمی و یادداشت‌هایت محفوظ‌اند؛ تمرین‌های تازه جداگانه ثبت می‌شوند.')
s=s.replace('با پاسخ درست به تمرین، این جلسه کامل می‌شود.','با حل درست همهٔ تمرین‌ها، این جلسه کامل می‌شود.')
s=s.replace('<ol>${c.syllabus.map(x=>`<li>${e(x)}</li>`).join(\'\')}</ol>', '${sourceMap(c)}')
s=s.replace('فهرست مرجع کتاب؛ جلسه‌های آموزشیِ آماده در بالای این بخش قرار دارند.','هر بخش را باز کن و آموزش مربوط به آن را ببین.')
s=s.replace("function lessonPanel(l)","function legacyLessonPanel(l)")
s=s.replace("function quizHTML(l)","function legacyQuizHTML(l)")
s=s.replace("function notebook(){", "function notebook(){")
s=s.replace("${marks.map(l=>", "${orphanNotes()}${marks.map(l=>")
s=s.replace(".slice(0,15000);}", ";}") if False else s
s=s.replace("(state.notes[l.id]+'\\n\\n— یادداشت نسخهٔ پشتیبان —\\n'+text).slice(0,15000)","(state.notes[l.id]+'\\n\\n— یادداشت نسخهٔ پشتیبان —\\n'+text)")
s=s.replace("save();backup=null;render();toast('پیشرفت", "mergeExercises(backup);save();backup=null;render();toast('پیشرفت")
s=s.replace("f.size>2*1024*1024","f.size>10*1024*1024").replace('کوچک‌تر از ۲ مگابایت','کوچک‌تر از ۱۰ مگابایت')
p.write_text(s)
