# Nilay site: state of the work (2026-12-11, evening)
Live: https://omidkheirkhah.com/nilay/ (GitHub Pages, `main`, folder `nilay/`) shows the version BEFORE this accuracy and figure pass.
Branch `nilay-curriculum-work` holds the newer version (asset version `?v=20261212`). It is ready to publish; it was not pushed.

## Done in this pass
- Accuracy audit of all 17 courses, line by line; all 1975 exercises solved again. Every change is in `ACCURACY.fa.md`
  (what was wrong, before, after), with the open points for a teacher marked «برای معلم یا کتاب چاپی».
- `app.js`: coordinate pairs such as (۲ ، −۳) were shown reversed in RTL; fixed in the `PAIR`/`RUN` pattern.
- 84 new or redrawn figures, many with gentle motion. Source: `figs/*.js` (kit in `figs/kit.js`), written into the data files by
  `node nilay/_work/figs/build.js`. Field `visualSVG` = picture near the top of a lesson, `visualSVG2` = second picture near the end
  (id with suffix `b` in the figs files). Colours and motion classes: block "drawings" in `styles.css`; motion stops for prefers-reduced-motion.
- Checks: validator 0 errors; all lessons × 4 tabs at 390 px and all course pages at 390 and 1280 px have no sideways overflow;
  no overlapping or cut text in the 258 drawings (measured at 370 px); light and dark looked at.

## Files
- `data/index.js` course list; `data/cN.js` lessons of one course, one lesson per line. These files are the source of the text.
  NEVER run `merge.py` again: it would rebuild them from the old packets and lose all fixes.
- After any change raise the `?v=` number in `index.html` (it also versions the data files).
- Helper tools outside the repo: `~/nilay-site/tools/` (`dump.js` readable text of all lessons, `fix.js` apply JSON fixes,
  `acc.js` builds ACCURACY.fa.md from `~/nilay-site/fixes/*.json`, `val.js` + `validate.py`, `gallery.html?ids=2-14,2-15&w=370` all drawings).

## To publish
Merge only `nilay/` (without `_work/` if wanted) into `main` from the clean clone `~/nilay-site/pub`, push, then look at the live page once.

## Left for people
- Teacher points listed in ACCURACY.fa.md (19): mainly food-energy table 2-34, Quran/religion wording 9-17, 9-18, 9-19, 10-17, 15-17, 15-21,
  Arabic 6-18, 6-31, 6-33, pen angle 12-21. The textbook sites refused the connection from here, so the printed book was not reopened.
- A parent should read lessons 16-12 and 16-17 (war topics) and course 14 first.
- Maps are hand-drawn and simplified (borders, climate and basin edges approximate).
- Possible next figures: 2-9, 2-12, 2-34, 2-56, 9-19, calligraphy lessons 12-22 to 12-25 (need real letter samples).
No book PDFs or extracts are in the repo.
