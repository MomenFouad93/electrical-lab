# Common rules for learning-topic writers (temporary task note)
Work in /home/claude/lab (a symlink to the repo's source folder). Read tools/LEARN_FORMAT.md, then src/learn_water.js, src/learn_art.js and src/learn_art_water.js before writing.
- You own ONLY the files named in your task: src/learn_<id>.js and src/learn_art_<id>.js. Do not edit any other file, do not run build.js, do not commit, push or deploy. Other agents write other topics at the same time.
- If the engine or the checker looks wrong, do not change it: tell me in your report.
- Depth: comparable to the water topic. Per topic: 10-22 cards, options that change the map (types and configurations), journey with gauges, 5-8 operating modes including at least 2 fault or emergency scenarios, 3-6 formula simulators, 3-4 tables, 18+ questions (6+ per level), faults on every main item.
- Look numbers and regulatory statements up with WebSearch when you are not certain; put the sources in refs. Never invent a clause number.
- Finish only when `node test/t_learn.js <id>` prints 0 problems, and you have looked at /tmp/art_<id>/sheet.png and fixed the drawings. Because several agents render at once, run `ART_OUT=/tmp/art_<id> node tools/art_sheet.js learn_art_<id>.js`.
- Report back briefly: what is in each topic, sources used for the key limits, anything you are not sure about (list the exact statements), and any engine problem.
