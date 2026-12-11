# Nilay site: state of the work (2026-12-11)
Destination: https://omidkheirkhah.com/nilay/ (GitHub Pages, `main`, folder `nilay/`). `main` still holds the FIRST version.
Branch `nilay-curriculum-work` holds the complete new version. It is ready; it waits for Omid's approval before it goes to `main`.

## Done
- All 17 courses from the 1405 textbooks: 363 lessons, 1975 exercises, 207 SVG drawings. `audit/cN.md` lists pages read and gaps per course.
- `validate.py`: 0 errors, 0 warnings. A second, blind pass solved all 1975 exercises without seeing the key; every mismatch was checked and fixed or confirmed.
- New design (pink, light and dark, little moon friend), lesson steps, practice room, review of wrong answers, notebook, backup file.
- Browser QA: all 1452 lesson screens at 360 px have no sideways overflow; all drawings checked for overlapping or cut labels.

## Files
- `data/index.js` course list; `data/cN.js` lessons of one course, loaded only when opened. These files are the source of the content now.
- `app.js`, `icons.js`, `labs.js`, `styles.css`. Old links `#course/1/2` still work. After any change raise the `?v=` number in `index.html` (it also versions the data files).
- `merge.py` built the data files from working packets (`~/nilay-site/packets`, not in the repo).

## To publish (only after Omid says yes)
Merge only `nilay/` from this branch into `main` (leave `_work/` out if wanted) and push. Check the live page once.

## Left for people
- A Quran teacher should look once at the word meanings in course 9 that the book leaves as blanks.
- A parent should read lessons 16-12 and 16-17 (war topics) and course 14 first.
- Pronunciation, handwriting, singing and drawing cannot be graded by the site.
No book PDFs or extracts are in the repo.
