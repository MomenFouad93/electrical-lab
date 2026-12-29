# Learning topic format

One topic = `src/learn_<id>.js` (data) + optional `src/learn_art_<id>.js` (drawings). Both are picked up by `build.js` automatically.
Read first: `src/learn_water.js` (the model topic), `src/learn_art.js` (drawing kit), `src/learn_art_water.js` (how drawings should look).
Check: `node test/t_learn.js <id>` must print 0 problems. Drawings: `node tools/art_sheet.js learn_art_<id>.js` then look at `/tmp/art/sheet.png`.

## Reader and language
- Reader: a maintenance / production technician or engineer in a pharma plant. Practical, plain, correct.
- Every text is `[English, Egyptian Arabic]`. Arabic is spoken Egyptian (بيشتغل، عشان، لازم), technical words as people say them on site (كومبرسور، بليد، تراب). Not formal Arabic, not a word-for-word translation.
- Short sentences. No long dashes, no emojis, no sales words. `98 - 99 %` with a normal hyphen.
- Public repo: no company, site, supplier or person names. Say "common practice", never "our site".
- Every number must be right and usual in the trade. If not sure, look it up (WebSearch) or leave it out. Limits from standards: name the standard in `refs`.

## Topic object
```js
LN.add({ id, branch, order, art, t, d, intro, optName, walkName, walkGo, opts, fixOpts, nodes, pipes, items, journey, modes, tables, sims, quiz, gauges, gaugeNote, links, runLinks, refs })
```
- `branch`: water util hvac elec mech auto prod safe. `art`: cover picture id. `t` title, `d` one line, `intro` 1-2 sentences.
- `opts`: `[{id, t, v:[[value,[en,ar]],...], d:default}]`; without `v` it is a With / Without switch with `d:true|false`. `h` small hint, `note(o)` toast after a change. First option is often a type or preset. `fixOpts(o, changedId)` repairs impossible mixes. Every mix the user can reach must still give a sensible map.
- `nodes` (cards on the map): `{id, item, g:[col,row], t?, when?:o=>bool}`. `g` cell on a wide screen: at most 5 columns, fractions allowed for rows (empty rows close up), may be a function of o. List the nodes in the order of the flow: on phones they snake in 2 columns by themselves.
- `pipes`: list or function of o: `{a, b, m, id?, as?:'r|b|l|t', bs?}`; `m` = medium id from `LN.media` in `src/learn.js` (also use lv, mv, dc for electric lines, prod for product). Pipes route themselves. A card must have at least one pipe in every option mix.
- `items` (what a card opens): `{art, t, what, how, sim?, specs:[[label,value]], mat:[...], run:[...], clean:[...], faults:[[symptom,cause,action]], eu, eg, photo:'key'|[keys], ps:'english search words', links:[{t, go}], noquiz}`. `what`, `how`, `specs`, `faults`, `run`, `clean` may be functions of o. Give at least what, how, specs, faults and ps; `run`/`clean` where they mean something. Several cards may share one item (give the card its own `t`), but do not leave an item without a card.
  - `photo` keys: see `src/learn_photos.js`. `ps` = words for the "more real photos" search.
  - `go` targets: `proj:<tank|booster|ro|filling|line|water|stilmas>`, `mech:<3D item id>`, `build:<tank|pump>`, `learn:<topic>`, `loto:<practice|board|trainer>`, `bench`, `circuits`, `prog`, `pcb`, `inspect`. The check fails on a wrong one. 3D ids: `grep -o "^    id: '[a-z_0-9]*'" src/mech_*.js`.
- `sim` / `sims[]`: `{t?, in:[{id,t,u,min,max,step,v} or {id,t,v,o:[[value,label],...]}], out:(v)=>[{t, v:number|text|[en,ar], u, s:'ok|warn|bad', n:[en,ar]}], note}`. Real engineering formulas, SI units, finite for every slider position. At least 3 useful ones per topic (this is the "operate it and see" part). `sims` (topic level) show in the Operate tab.
- `gauges`: `[{id,t,u,min,max,log?,c:'#hex',lt?,fmt?}]` 4-8 values that travel with the flow. `journey`: `[{n:nodeId, d, why?, t?, v:{gaugeId:number}, when?}]`; only write values that change. `v` and `d` may be functions of o. If there is no flow to walk (rare) leave journey and gauges out. `noNext:true` if "what comes after" questions make no sense.
- `modes` (Operate): start-up, normal running, shutdown, cleaning, change-over, emergency, main fault scenarios ... at least 4. `{id, t, d, when?, use:[materials], steps:[{t, d, on:[nodeIds lit], at:nodeId in focus, min:minutes?, v:[[label,value]], warn?, when?}]}`. Order of the steps = the order a good operator does it.
- `tables` (Compare and limits): `{t, d?, cols, rows, note?}`: types side by side (when to choose which), limits, Europe / Egypt practice where it is really different.
- `quiz`: `{lv:1|2|3, q, a:[right, wrong, wrong, wrong], ok:0, why}`; 6 or more per level, right answer first (the app shuffles), answers of similar length, no "all of the above". Level 1 what is it, 2 operating it, 3 engineering and fault finding.
- `refs`: `[[text, url]]` standards and good public sources.

## Drawings
- `LN.addArt(id, { draw: (o) => svgText, pts: [[x, y, [name], [what it does]], ...] })`, box 200 x 170, no `<svg>` tag. Prefix ids with the topic (e.g. `st_trap`) except the ones named in your task. Reuse existing ones where they fit: cpump hxplate hxshell qa panel drain dosing cartridge pwtank wfitank mmf softener ozone uv ... (list: `grep -o "A('[a-z_0-9]*'" src/learn_art_*.js`).
- Use the kit (`K.vessel, K.cavity, K.hvessel, K.pipe, K.motor, K.gauge, K.panel, K.flow, K.spin, K.bub, K.drops, K.legs, K.skid, K.valve, K.beads` ...) and gradients `laSS laWH laBL laGR laRD laOR laYL laCU laDK laGY laBR` (add `h` for horizontal parts), `laW laWh laWr` liquids, `laST` steam, `laFL` flame. Cut the equipment open so the inside is seen, with the parts in the right place and proportion. Something must move when it runs (class a-flow, a-spin, a-bub, a-drop, a-pulse, a-pump).
- `pts` 3-6 callouts on the real part. No brand logos or real product fronts. Text inside a drawing: short, Latin or numbers only, no English sentences.
- Look at the rendered sheet and fix what looks wrong: floating parts, wrong connection, label over label, flow in the wrong direction.
