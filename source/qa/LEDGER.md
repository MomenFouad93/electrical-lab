# Test ledger: what was tested, where we stopped

Read this at the start of every session. Retest only what changed since the commit in each row:
`cd <repo> && git diff --stat <commit>..HEAD -- source/src` tells you which areas moved.
One regression command for everything: `node test/run_all.js` (about 5 min; `--slow` adds t_stilmas and t_cycles; `--only=water,plant` for a subset; `--ui` adds the UI suites). Needs `node build.js && node tools/pwa.js` first.

Known old failures (not regressions, same on the 28b6954 source): t_core.js (stale test), t_inst.js (1 megger line).

LOTO practice board layout option (Auto / Wide / Tall, key `ellab.loto.orient`) guarded by test/ui_loto_rot.js (in run_all --ui).
LOTO practice board on tablets (2026-12-16): tablet portrait (and Tall on a laptop) = tall board fitted to the screen height with the task panel, kit and log beside it (CSS only, `@media (min-width:640px) and (min-height:700px)` on `.pr-wrap.compact`); phones keep the bottom kit dock; iPad Pro 12.9 portrait now counts as portrait; re-layout after rotation is debounced (resize + orientationchange + visualViewport, checked at 120 and 450 ms) and ends a kit drag in flight; touch drag from the side kit works in any direction (before: only vertical, so iPad landscape drag failed). Guarded by test/ui_loto_ipad.js "<device>" <lang> (6 rotations with touch: layout, no overflow, zoom 1, board fits, tap a switch, touch-drag a tag, rotation mid-drag; in run_all --ui for iPad Pro 11 en + ar). Checked by hand on iPad Mini, iPad gen 7, iPad gen 11, Galaxy Tab S9, iPhone 13, laptop 1366/1920.
Updates (2026-12-16): SW registered with updateViaCache 'none', page fetch no-store; version.json checked 3 s after load, on visibility, focus, online and every 20 min; a newer build reloads by itself when the user is idle (no tap/key for 90 s, no field focused, no dialog), else the "Update now" bar; one automatic reload per build (sessionStorage `ellab.updTry`); controllerchange re-checks version.json. Version label at the bottom of the language menu (`v<build>`). Proven with two real builds served on one port: bar path, idle auto-reload path, offline reload, no loop. App label is now "Electrical & Mechanical Lab" (manifest name, short name E&M Lab; URL and repo unchanged).

Assistant mic (src/ui/assistant.js, 2026-12-08): keeps listening through pauses (new session at once, no limit; stops after 20 s with no speech), words shown live in the box, command runs 2.5 s after the last word or on a second tap; press and hold = talk while held, runs on release; friendly messages instead of raw error codes; key `ellab.micOk` (mic allowed once, so later presses start on touch-down). Guarded by test/ui_voice.js (fake SpeechRecognition; in run_all --ui). Real iPhone/Android not tested from the sandbox. Full run_all 2026-12-08: 38 pass, 1 known, 0 fail.

## Areas
| Area | Last full test (commit / build) | Guarded by | Engineer notes | Status |
|---|---|---|---|---|
| Bench: power, motors, protection, cables, explain mode | 4f0392f / 20261128.2134 | t_elec t_dol t_tpl t_wire t_diag* | qa/eng_electrical.md | engineer round 1 + QA 2026-11-28 |
| PLC: ladder, S7-1200, SCL/TIA export | 4f0392f / 20261128.2134 | t_auto t_s7 t_scl t_filling | qa/eng_plc.md | engineer round 1 + QA 2026-11-28 |
| Plant, pharma water, cycles, whole plant | 4f0392f / 20261128.2134 | t_plant t_water t_proj (t_stilmas t_cycles slow) | qa/eng_process.md | engineer round 1 + QA 2026-11-28 |
| Packaging line, bottle conveyor | 4f0392f / 20261128.2134 | t_line t_bottle | qa/eng_line.md | engineer round 1 + QA 2026-11-28 |
| Mechanical 3D, LOTO, PCB, Inspect, Guide | LOTO board tablets/rotation 2026-12-16 / 20261216; rest 4f0392f / 20261128.2134 | tools/mech_shot.js --check, t_loto_det t_pcb*, ui_loto_rot, ui_loto_ipad | qa/eng_mech.md | engineer round 1 + QA 2026-11-28 |
| AI drawing import | 28b6954 / 20261128.1531 | t_ai_import ui_ai_import | - | mock-tested only (sandbox cannot reach the API) |
| PWA, security, languages | 2026-12-16 / 20261216 (update flow proven v(N)->v(N+1); 9-language sweep of every tab) | e2e_pwa_security qa_lang qa_mobile | - | pass |

## Engineer examples kept (src/ex_*.js, Projects > "Engineer examples")
Each one stays only while its test/ex_*.js passes.
| id | Area | What the trainee does | Test |
|---|---|---|---|
| ex_el_stardelta | electrical | 11 kW pump star-delta sized from the nameplate: FLC 20.4 A, star inrush, winding current 11.8 A, MPCB 22 A, 4 mm² cable, seized-rotor trip | test/ex_electrical.js, t_coord.js |
| ex_plc_level | PLC | 4-20 mA level via 500 Ω, scaling, 30/80 % start/stop, broken wire < 3.6 mA, warm restart | test/ex_plc.js |
| ex_plc_duty | PLC | duty/standby pumps, run-hour sharing, changeover on overload or dead contactor, retentive hours | test/ex_plc.js |
| ex_pumpsel | process | predict the pump duty point, then bigger pipe, VFD speed, throttled valve | test/ex_process.js |
| ex_hottank | process | loop velocity, heat-up / hold / cool-down / gravity-drain times vs hand values via Cycles | test/ex_process.js |
| ex_line_cp | line | carton line for 150/min: pitch, time on the checkweigher pan, buffer hold, case packer rate, reject without air | test/ex_line.js |
| ex_line_fill | line | relay/timer bottle fill and cap: dose time V/q, bottle spacing vs stations, jam lesson | test/ex_line.js |
| ex_fan (workshop build, Mechanical tab) | mechanical | AHU fan belt drive: right parts, fan rpm, belt speed and length, deflection, alignment | test/ex_mech.js |

## Open issues and ideas
- Explain mode stays on when the tab or project changes.
- ACB rack-out animation does not close the safety shutters.
- AI import: PLC programs are not read from drawings; never tried against the real API.
- Electrical (qa/eng_electrical.md): a motor that loses a phase keeps the same current (overload never trips); motor current = nameplate at any load and at 25 Hz on a VFD; pump-linked motors start at 0.65 x inrush; overload/MPCB set exactly at wire Iz lets the wire burn from 6 x; diag.js:661 reports a sealed-in running starter as "always on"; filling conveyor M2 jogs ~720/h (F3 at 82 % heat); CAB3 1.5 mm² rating differs EN/AR.
- PLC (qa/eng_plc.md): integer DIV rounds (7/2 = 4) where TIA truncates (3), SCL export matches the lab (patch in notes, needs t_scl.js:136); PLC input draws 6.9 mA (real 4 mA); AI stops at 10 V; text-mode PLC keeps memory over a power cut; NORM_X/SCALE_X types and OB Main inputs not checked in real TIA; no editor field for retentive bytes `ret`.
- Process (qa/eng_process.md): uninsulated tanks cool ~25x too fast (t_water relies on it); RO osmotic term ~10x high for tap water; the station project name carries the supplier brand (Momen asked for it on the live link).
- Line (qa/eng_line.md): turner rule stricter than the sim; case packer/exit run at a hidden 30 m/min; no serialization-gap step in the 10 design rules; PNP sensor output too weak for relay + lamp (parts_c.js:308, 18.4 V); phone: second tap on the Part dock button does not close the sheet.
- UI QA round 1 (left as design choices): Arabic task texts show number-only formulas mirrored (needs an Arabic reviewer); "Open" and "Open the panel" do the same on panel-only cards; on phones a tap on a short wire next to a terminal places a probe; pump selection values drift ~2 % in the first seconds; the opening toast covers the line on phones for ~6 s.
- Mechanical (qa/eng_mech.md): only 8 of 65 3D items reviewed as renders; tools/mech_shot.js does not load ex_*.js; MECH_FORMAT.md lacks the new `checks` field and per-option `place`.

## History
- 2026-12-16 (2): independent QA found the "Q1 ISOLATOR" label crossed by the motor wire; all board labels checked by test/ui_loto_labels.js (every text vs every painted shape, wide + tall, power off + on; it found 37 clashes on the previous build): Q1 wire moved right of the label, centre screws off the "0" mark, gauge readings beside the dial with a halo (were on the receiver, the FRL and the water pipe), dump-valve and drain-valve texts clear of the lever and pipe, CYL / E-STOP lamp texts off the trunking groove, wall plug labels hidden while that plug is plugged in. Whole-plant splitter tooltip follows a language switch. Final pass by hand: filling line run on iPad landscape by touch (QS1/Q1/Q2/F1, S3 reset, S0 Auto, S1 start: good bottles, no bad), Stilmas start-up cycle at 300x with step timer, 9-language sweep of every tab (no leftovers apart from technical names and quoted commands).
- 2026-12-16 (demo prep for the GM presentation): LOTO practice board fitted for laptop + iPad with smooth rotation (see top), update flow per the common brief, version label, assistant labels follow a language switch, engineer-example texts in 7 languages name the translated buttons/cycles, AI import without a key: message sits above the key box and scrolls into view. deploy.sh made safe when source/ is inside the repo (it used to rm -rf it). Demo tour on laptop 1366, iPad Pro 11 portrait/landscape, iPad Mini, iPhone 13: every tab, projects (filling line whole plant + documents, Stilmas cycles, pharma water), Programming, Mechanical (library, workshop, quiz), LOTO 5 sub-tabs rotated in en/ar, PCB, Inspect, Guide, Explain mode, AI import without key: no overflow, no console errors. Tests need /home/claude/lab (35 tests hard-code it): `ln -s <repo>/source /home/claude/lab`. qa_ladder can time out when the machine is busy (passes alone). Full `run_all --ui` on the final build: 55 pass, 1 known (t_core), 0 fail.
- 2026-12-08: Assistant mic rework (continuous listening, live words, auto-run after a pause, hold to talk), i18n keys 7405-7410 (c51.txt), test/ui_voice.js.
- 2026-11-28: ledger started; run_all.js added.
- 2026-11-28 (engineer round 1): 5 discipline engineers tested their areas against hand calculations; 31 bugs fixed (wire vs breaker coordination, MCB curve, transformer primary, VFD input current; PLC warm restart, timer accuracy, overflow ENO, double-NC check; valve low-flow resistance, HX duty, insulated tank losses, cycle heat-up estimates, cycles shown only when they apply; line speed-up jam, restart burst, jam counts, serialization gap check, max rates simulated; LOTO press block-before-vent, alignment/seal/bearing-fit texts, Guide Mechanical section). 8 examples kept (table above). UI QA: whole-plant side panel card, meter probes on PLC/contactor terminals at any zoom, wire select in Test mode, workshop 'Check my build' result, 'Open the program' keeps the project view; LOTO vent-before-block now costs 35 points. run_all: 37 pass, 1 known, 0 fail. Then: stale UI tests fixed and added under `run_all --ui` (51 pass); PLC warm restart checked in the browser (tabs, hidden page, speed, Build/Test, save/reload: no false restarts); fixed a missed restart after loading a file saved with the PLC off (parts_e.js, ladder.js, test t_restart.js); MPCB text brand removed.
