# नासु तयारी
Study site for the Nayab Subba (Lok Sewa) exam. Static files, no build tools: open `index.html` or host the folder.

- `content/*.json`: lessons. `g01`–`g17` = Paper I general knowledge, `s01`–`s11` = Paper II. Format in `tools/SPEC.md`.
- After editing content: `python3 tools/check.py content/*.json && python3 tools/build.py` (writes `data/content.js`), and raise the version in `sw.js`.
- `iq.js`: generated IQ questions. Test with `node tools/iqtest.js`.
- Update before the exam: `g16` (Nepal current affairs), `g17` (world), `g15` (UN Secretary-General from January 2027).
