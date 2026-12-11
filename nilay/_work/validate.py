#!/usr/bin/env python3
"""Validate Nilay course packet files.

Usage:
  python3 -I tools/validate.py packets/c1            # every *.json part in a course folder
  python3 -I tools/validate.py packets/c1/part-a.json
Exit code 0 = no errors (warnings may still print).
"""
import json, re, sys, pathlib, collections

LEVELS = ['آسان', 'متوسط', 'چالش']
KINDS = {'flow', 'compare', 'table', 'cycle', 'parts'}
TAG = re.compile(r'<\s*/?\s*[a-zA-Z][^>]*>')
errors, warns = [], []

def E(where, msg): errors.append(f'ERROR {where}: {msg}')
def W(where, msg): warns.append(f'warn  {where}: {msg}')

def text(where, v, name, min_len=2):
    if not isinstance(v, str) or len(v.strip()) < min_len:
        E(where, f'{name} missing/too short'); return
    if TAG.search(v):
        E(where, f'{name} contains HTML-like tag: {TAG.search(v).group(0)[:40]}')

def norm(s):
    s = str(s).strip().lower()
    s = s.translate(str.maketrans('۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩', '01234567890123456789'))
    s = s.replace('‌', '').replace('ي', 'ی').replace('ك', 'ک')
    s = re.sub(r'\s+', ' ', s)
    return s.strip(' .،,!؟?')

def check_svg(where, svg):
    if not isinstance(svg, str) or not svg.lstrip().startswith('<svg'):
        E(where, 'visualSVG must start with <svg'); return
    if 'viewBox' not in svg: E(where, 'visualSVG needs viewBox')
    if '<title' not in svg: E(where, 'visualSVG needs <title>')
    low = svg.lower()
    for bad in ('<script', 'javascript:', '<foreignobject', '<image', '<iframe', '@import', 'url(http'):
        if bad in low: E(where, f'visualSVG contains forbidden {bad}')
    if re.search(r'\son[a-z]+\s*=', low): E(where, 'visualSVG has event handler attribute')
    if re.search(r'href\s*=\s*["\']?(https?:|//)', low): E(where, 'visualSVG has external link')
    if len(svg) > 14000: W(where, f'visualSVG is large ({len(svg)} chars)')
    if svg.count('<') != svg.count('>'): W(where, 'visualSVG < and > counts differ')

def check_lesson(cid, l, seen_ids):
    lid = l.get('id', '?')
    w = f'{cid}/{lid}'
    if not re.fullmatch(rf'{cid}-\d+', str(lid)): E(w, f'id must look like {cid}-N')
    if lid in seen_ids: E(w, 'duplicate lesson id')
    seen_ids.add(lid)
    for k in ('title', 'chapter', 'goal', 'hook'): text(w, l.get(k), k)
    body = l.get('body')
    if not isinstance(body, list) or not 4 <= len(body) <= 9: E(w, 'body must be a list of 4-9 paragraphs')
    else:
        for i, p in enumerate(body): text(w, p, f'body[{i}]', 25)
    we = l.get('workedExamples')
    if not isinstance(we, list) or not we: E(w, 'workedExamples needs at least 1')
    else:
        for i, x in enumerate(we):
            text(w, x.get('title'), f'workedExamples[{i}].title')
            st = x.get('steps')
            if not isinstance(st, list) or not 2 <= len(st) <= 7: E(w, f'workedExamples[{i}].steps must have 2-7 steps')
            else:
                for s in st: text(w, s, f'workedExamples[{i}].step')
            text(w, x.get('answer'), f'workedExamples[{i}].answer', 1)
    ex = l.get('exercises')
    if not isinstance(ex, list) or not 4 <= len(ex) <= 8: E(w, 'exercises must have 4-8 items')
    else:
        ids, prompts, lv = set(), set(), []
        for i, q in enumerate(ex):
            qw = f'{w}/{q.get("id", i)}'
            if q.get('id') != f'q{i+1}': E(qw, f'exercise id must be q{i+1}')
            if q.get('level') not in LEVELS: E(qw, 'level must be آسان/متوسط/چالش')
            else: lv.append(LEVELS.index(q['level']))
            text(qw, q.get('prompt'), 'prompt', 5)
            p = norm(q.get('prompt', ''))
            if p in prompts: E(qw, 'duplicate prompt in lesson')
            prompts.add(p)
            text(qw, q.get('hint'), 'hint', 5)
            text(qw, q.get('explanation'), 'explanation', 8)
            t = q.get('type')
            if t == 'choice':
                o = q.get('options')
                if not isinstance(o, list) or not 3 <= len(o) <= 4: E(qw, 'choice needs 3-4 options')
                else:
                    for s in o: text(qw, s, 'option', 1)
                    if len({norm(s) for s in o}) != len(o): E(qw, 'options not distinct')
                    c = q.get('correct')
                    if not isinstance(c, int) or isinstance(c, bool) or not 0 <= c < len(o): E(qw, 'correct index out of range')
            elif t == 'input':
                a = q.get('answers')
                if not isinstance(a, list) or not a or not all(isinstance(s, str) and s.strip() for s in a): E(qw, 'input needs answers list')
                elif any(len(s) > 40 for s in a): W(qw, 'long input answer; input answers must be short and unambiguous')
            else:
                E(qw, 'type must be choice or input')
        if lv and (lv[0] != 0 or lv[-1] != 2): E(w, 'first exercise must be آسان and last چالش')
        if lv and any(b < a for a, b in zip(lv, lv[1:])): E(w, 'levels must not go down')
        if not any(q.get('type') == 'input' for q in ex): W(w, 'no input exercise')
    text(w, l.get('task'), 'task', 10)
    text(w, l.get('modelAnswer'), 'modelAnswer', 10)
    m = l.get('misconception')
    if not isinstance(m, dict): E(w, 'misconception missing')
    else:
        for k in ('wrong', 'why', 'right'): text(w, m.get(k), f'misconception.{k}')
    v, svg = l.get('visual'), l.get('visualSVG')
    if svg: check_svg(w, svg)
    if v is not None:
        if not isinstance(v, dict) or v.get('kind') not in KINDS: E(w, 'visual.kind invalid')
        else:
            text(w, v.get('title'), 'visual.title')
            it = v.get('items')
            if not isinstance(it, list) or not 2 <= len(it) <= 10: E(w, 'visual.items must have 2-10 items')
            else:
                labels = [x.get('label') for x in it]
                if len(set(labels)) != len(labels): E(w, 'visual labels not distinct')
                for x in it:
                    text(w, x.get('label'), 'visual.label', 1); text(w, x.get('text'), 'visual.text', 2)
            if v.get('caption') is not None: text(w, v.get('caption'), 'visual.caption')
    if not svg and not v: E(w, 'needs visual or visualSVG')
    s = l.get('source')
    if not isinstance(s, dict): E(w, 'source missing')
    else:
        for k in ('pdfPages', 'bookPages'):
            pp = s.get(k)
            if not (isinstance(pp, list) and len(pp) == 2 and all(isinstance(n, int) for n in pp) and pp[0] <= pp[1]):
                E(w, f'source.{k} must be [start,end] ints')
        text(w, s.get('unit'), 'source.unit')
    return ex or []

def check_file(path, seen_ids, correct_counter):
    try:
        d = json.loads(pathlib.Path(path).read_text(encoding='utf8'))
    except Exception as e:
        E(str(path), f'invalid JSON: {e}'); return
    cid = d.get('course')
    if not isinstance(cid, int): E(str(path), 'course (int id) missing'); return
    for k in ('sourceBook', 'sourceFile', 'sourceNotes'): text(str(path), d.get(k), k)
    units = d.get('sourceUnits')
    lids = {l.get('id') for l in d.get('lessons', [])}
    if not isinstance(units, list) or not units: E(str(path), 'sourceUnits missing')
    else:
        covered = set()
        for u in units:
            text(str(path), u.get('title'), 'unit.title')
            for k in ('pdfPages', 'bookPages'):
                pp = u.get(k)
                if not (isinstance(pp, list) and len(pp) == 2 and all(isinstance(n, int) for n in pp)):
                    E(str(path), f'unit {u.get("title")} {k} must be [start,end]')
            for x in u.get('lessonIds', []):
                if x not in lids: E(str(path), f'unit {u.get("title")} points to unknown lesson {x}')
                covered.add(x)
            if not u.get('lessonIds'): W(str(path), f'unit {u.get("title")} has no lessons')
        for x in lids - covered: W(str(path), f'lesson {x} not listed in any sourceUnit')
    for l in d.get('lessons', []):
        for q in check_lesson(cid, l, seen_ids):
            if q.get('type') == 'choice' and isinstance(q.get('correct'), int):
                correct_counter[(len(q.get('options', [])), q['correct'])] += 1
    return d

def main():
    paths = []
    for a in sys.argv[1:]:
        p = pathlib.Path(a)
        paths += sorted(p.glob('*.json')) if p.is_dir() else [p]
    seen, cc, n = set(), collections.Counter(), 0
    for p in paths:
        if p.name.endswith('-audit.json'): continue
        d = check_file(p, seen, cc)
        if d: n += len(d.get('lessons', []))
    for k in (3, 4):
        tot = sum(v for (m, i), v in cc.items() if m == k)
        if tot >= 8:
            for i in range(k):
                share = cc[(k, i)] / tot
                if share > 0.55 or share < 0.12:
                    W('answer-balance', f'{k}-option questions: index {i} is correct in {share:.0%} of {tot}')
    print('\n'.join(warns[:80]))
    print('\n'.join(errors[:120]))
    print(f'files={len(paths)} lessons={n} errors={len(errors)} warnings={len(warns)}')
    sys.exit(1 if errors else 0)

main()
