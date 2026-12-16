# Content spec: Nayab Subba (Lok Sewa, Nepal) study site

Reader: a Nepali candidate with about 7 weeks to the Paper I MCQ. Write in natural, correct Nepali (Devanagari,
Devanagari digits), with the English term in brackets where the exam uses it. Short, exam-focused, no filler.
Official syllabus: lok sewa Paper I, II and III PDFs, approved 2081/03/20 (not in this repo).
and g2-1.jpg, g2-2.jpg (Paper II).

One JSON file per lesson: ~/Downloads/nasu_study/content/<id>.json

{
 "id":"g01", "unit":"1.1", "n":"Nepali title", "en":"English title",
 "sum":"one-sentence takeaway",
 "asof":"2083-09 (only if the lesson has facts that change)",
 "src":["https://... pages actually opened to verify facts"],
 "cards":[ {
   "t":"card title", "en":"English",
   "facts":[["label","value"], ...],          // 4-10 rows: the facts to memorise
   "pts":["short explanatory point", ...],    // 2-5
   "tip":"memory trick or common confusion",  // a real one, or ""
   "q":[ {"q":"question","o":["opt","opt","opt","opt"],"a":0,"x":"why, one sentence","lv":1} ]
 } ]
}
Rules for q: exactly 4 distinct options; "a" = index 0-3, spread evenly; one defensible answer only; plausible distractors;
lv 1 = plain recall, lv 2 = statement-type / match-the-pairs with codes / order the events / odd-one-out / cause-effect
(about 40% lv 2, as in the official syllabus). No "all of the above". Never write "option A" in x (options get shuffled).
Every answer must be supported by that card's facts/pts or by x.

Accuracy matters more than volume: a wrong key teaches a wrong answer in a real exam.
- Verify anything that changes or is disputed (office holders, plan, budget, census, heights, areas, counts of parks/
  local levels/heritage sites, awards, treaties, laws) on the web; prefer Nepal government and official bodies.
  Nepal changed a lot in 2025-26, so never rely on memory for current facts. Today is 2026-12-16 = 2083 Poush 1.
- If you can't verify a fact or sources conflict, leave it out.
- Use BS dates for Nepal's events, with AD if useful, only when sure of both.

Run `python3 ~/Downloads/nasu_study/tools/check.py <your files>` until clean. Touch only your own files; no git.
Finish with a short report: files, question count, and facts you dropped or still doubt.
