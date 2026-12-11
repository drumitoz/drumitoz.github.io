#!/usr/bin/env python3
"""Merge course packets into nilay/data/index.js + nilay/data/cN.js
usage: python3 -I merge.py <packets dir> <existing courses json dir> <nilay dir>"""
import json,sys,pathlib,re
P,X,OUT=map(pathlib.Path,sys.argv[1:4])
(OUT/'data').mkdir(exist_ok=True)
LAB={'1-2':'numberline','1-3':'balance','1-4':'angle','1-6':'volume','1-9':'probability','2-3':'molecule','2-6':'water','2-10':'heat','2-11':'cell','12-1':'palette'}
ORDER=[1,2,3,4,5,6,7,8,9,10,15,11,17,12,13,14,16]
def key(p): return [int(t) if t.isdigit() else t for t in re.split(r'(\d+)',p.stem)]
idx=[]; tot=[0,0]
for cid in ORDER:
    ex=json.loads((X/f'c{cid}.json').read_text(encoding='utf8'))
    parts=sorted((P/f'c{cid}').glob('*.json'),key=key)
    ds=[json.loads(p.read_text(encoding='utf8')) for p in parts]
    lessons=[l for d in ds for l in d['lessons']]
    lessons.sort(key=lambda l:(l['source']['pdfPages'][0],)) if False else None
    units=[u for d in ds for u in d['sourceUnits']]
    for l in lessons:
        if l['id'] in LAB: l['lab']=LAB[l['id']]
    if not lessons: continue
    c=dict(id=cid,title=ex['title'],tag=ex['tag'],description=ex['description'],icon=ex['icon'],color=ex['color'],
           sourceBook=ds[0]['sourceBook'],sourceEdition=ds[0].get('sourceEdition'),
           lessons=[dict(id=l['id'],title=l['title'],chapter=l['chapter'],n=len(l['exercises'])) for l in lessons])
    idx.append(c); tot[0]+=len(lessons); tot[1]+=sum(len(l['exercises']) for l in lessons)
    full=dict(id=cid,units=units,lessons=lessons)
    s=json.dumps(full,ensure_ascii=False,separators=(',',':')).replace('</','<\\/').replace(' ','\\u2028')
    (OUT/'data'/f'c{cid}.js').write_text(f'(window.NILAY_FULL=window.NILAY_FULL||{{}})[{cid}]={s};\n',encoding='utf8')
s=json.dumps(idx,ensure_ascii=False,separators=(',',':'))
(OUT/'data'/'index.js').write_text('window.NILAY_INDEX='+s+';\n',encoding='utf8')
print('courses',len(idx),'lessons',tot[0],'exercises',tot[1])
