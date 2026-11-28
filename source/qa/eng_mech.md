# Engineer round: mechanical maintenance and safety (mech)

Scope: Mechanical tab (63 + 2 power 3D items, quizzes, assemble game, workshop builds), LOTO tab, PCB, Inspect, Guide.
Method: dumped every technical text and quiz of src/mech_*.js and the LOTO detail texts with node (/tmp/eng_mech/dump.js, lotodump.js), read them as a mechanical/reliability engineer, checked numbers EN vs AR (nums.js: no number mismatches), checked the LOTO trainer logic in src/ui/loto.js.

## Hand checks of numbers in the texts
| Item | Formula | Mine | App | Verdict |
|---|---|---|---|---|
| Cylinder bore 50 at 6 bar | F = p·πd²/4 = 0.6 MPa · 1963 mm² | 1178 N | ≈1.2 kN | ok |
| 4-pole motor 50 Hz | n = 120f/p · (1-s) | 1500 sync, ~1450 | 1450 | ok |
| V-belt 100/200 mm, 1450 rpm | n2 = n1·d1/d2 | 725 | 725 | ok |
| Worm 1 start / 40 teeth | i = z2/z1 | 40:1 | 40:1 | ok |
| Helical 3:1 × 4:1 | i = i1·i2 | 12:1 | 12:1 | ok |
| Dial -3 to +5 lines, 0.01 mm | TIR = max-min | 0.08 mm | 0.08 | ok |
| Micrometer 7 + half + 35 | 7+0.5+0.35 | 7.85 | 7.85 | ok |
| Vernier 25 + line 4 | 25 + 4·0.1 | 25.4 | 25.4 | ok |
| M12 8.8 torque (μ≈0.14) | VDI 2230 tables | 79-86 N·m | ~80 | ok |
| 8.8 yield | 0.8·800 | 640 MPa | 640 | ok |
| Torque wrench calibration | ISO 6789-2: ±4 %, 12 months / 5000 cycles | | same | ok |
| Flange star order 8 bolts | ASME PCC-1 legacy | 1-5-3-7-2-6-4-8, 30/60/100 % | same | ok |
| Chain replace | 3 % (2 % big sprockets) | 2-3 % | 2-3 % | ok |
| Gland packing leak | 40-60 drops/min typical | | 40-60 | ok |
| DC bus 400 V | 400·√2 | 566 V | ~560 | ok |

## Findings
| # | Where | Finding | Verdict | Action |
|---|---|---|---|---|
| 1 | mech_transmission.js jaw_coupling pm | Says "align with laser or dial gauge" but gives no tolerance and no soft-foot step: a technician cannot judge the result. | misleading (missing step) | fixed: soft foot < 0.05 mm, 1500 rpm offset and angularity ≈0.05 mm (0.1 mm upper), 3000 rpm half; new quiz question (catalogue limit vs machine limit) |
| 2 | mech_pumps.js centrifugal_pump pm | "laser-align after every job" without values | missing step | fixed: soft foot first, ≈0.05 mm at 1500 rpm |
| 3 | mech_seals.js mech_seal_single pm | No shaft checks before fitting a seal (run-out, end play, burrs, cover keyways) and no "do not touch lapped faces" | missing step | fixed: run-out < ~0.05 mm, end play < ~0.1 mm, cover keyways, no fingers on faces |
| 4 | mech_bearings.js deep_groove_bearing pm | No bearing fit rule (which ring is tight) | missing step | fixed: rotating ring tight; motor shaft k5, housing H7 |
| 5 | loto_det_c.js ram lock steps | Order was "isolate and lock air, then raise the ram if needed and insert the block": you cannot raise it after the air is locked, and venting first drops the ram | wrong / unsafe order | fixed: ram at bottom if possible; else lock power, slide block in by its handle while air holds the ram, then isolate and vent air |
| 6 | loto.js release() press scenario | Trainer accepted venting the air before the gravity block (ram would fall) without any remark | unsafe (logic) | fixed: venting pneumatic energy while a gravity energy is not yet blocked = "bad" feedback, 6 points penalty; step 4 hint now says block raised parts first |
| 7 | loto_data.js rules "six steps" + "Verification" | Try-start step did not say to put the controls back to OFF afterwards (OSHA 1910.147(d)(6) note); the run feedback did say it | missing step | fixed in both rule texts |
| 8 | loto_det_c.js ball valve std | Cited ISO 5211 (actuator mounting flanges): irrelevant to LOTO | wrong reference | fixed: OSHA 1910.147 / site procedure |
| 9 | loto_det_c.js hot pipe std | EN 563 is withdrawn (replaced by EN ISO 13732-1) | outdated | fixed |
| 10 | all other mech texts (bearings, fasteners, seals, valves, pumps, tools, transmission, process, power) | Read in full; facts and numbers right (see table) | useful | none |
| 11 | ui/guide.js | Guide had no section for the Mechanical tab; LOTO section did not say "controls back to OFF" nor "block raised loads before venting" | missing | fixed: new section "Mechanical tab: 3D parts, workshop, quiz" (button names match the UI: Explode, Cutaway, Operate, Names); LOTO lines extended |
| 12 | PCB repair texts (pcb.js, pcb_more.js, pcbparts.js) | Read all fault cases: method (look, measure input, follow signal, power off for ohms, find the cause before the fuse) is right | useful | none |
| 13 | Inspect bearing / air-gap references (inspect_ill.js) | Correct | useful | none |

| 14 | ui/loto_master.js ram answer | "Air isolated and vented, safety block under the ram": vent-before-block order | misleading | fixed: block first, then isolate and vent |
| 15 | ui/loto_pr.js motor demo step 8 | Try START without "controls back to OFF" | missing step | fixed |
| 16 | mech_builds.js pump skid done | "Running. Align the coupling..." put alignment after the start | misleading | fixed: aligned before first start, soft foot first |
| 17 | 3D renders viewed (cutaway + operate): gate, globe, swing check, safety valve, rack-and-pinion actuator, 5/2 valve, cartridge seal, centrifugal pump (/tmp/eng_mech_shots/mont_c.png, mont_d.png) | Sections show the right internals (S-path of the globe, spring-return pistons, rising stem, double seal faces) | useful | none. Other 57 items only format-checked (--check), not viewed |

Verdict count: 17 findings: wrong or unsafe 4 (5, 6, 8, 14), outdated 1 (9), missing step or misleading 8 (1-4, 7, 11, 15, 16), useful as is 4 (10, 12, 13, 17).

## Fix locations (file:line)
- src/mech_transmission.js:53 jaw coupling pm (alignment tolerances, soft foot); :71 new quiz question
- src/mech_pumps.js:31 centrifugal pump pm (alignment values per 100 mm)
- src/mech_seals.js:43 single seal pm (shaft checks before fitting)
- src/mech_bearings.js:47 deep groove pm (bearing fits)
- src/mech_builds.js:61 pump skid done text
- src/ui/loto_det_c.js:45 ball valve std; :282 ram lock order; :335 hot pipe std
- src/ui/loto.js:74-75 vent-before-block check; :327 step-4 hint
- src/ui/loto_data.js:143 gravity energy listed before pneumatic (press); :224 and :230 rule texts
- src/ui/loto_master.js:48; src/ui/loto_pr.js:270
- src/ui/guide.js:40, :42 LOTO lines; :48 new Mechanical section
- src/ui/mech_ui.js:326 renders optional build `checks`

## LOTO logic check (Playwright, /tmp/eng_mech/press.js)
Press scenario, all points isolated and locked: block -> vent gives no mistake; vent -> block gives `ventbeforeblock` (bad, -6). The gravity energy is now listed before the pneumatic one, so the buttons appear in the safe order.

## Example kept: workshop build `ex_fan` (src/ex_mech.js)
"AHU fan belt drive": frame, fan scroll, wheel and shaft drawn; slots motor (induction motor), drive (V-belt ok; timing belt ok with caveat; chain, jaw and gear coupling wrong with reasons), two bearings (pillow block ok; spherical roller ok in a plummer block; bare deep groove, bronze bush, needle wrong), holding-down bolts (bolt set ok, locking methods ok, dowels and circlips wrong).
Slot positions are computed from each item's bounding sphere so the pulleys sit exactly on the motor shaft (y 19.1) and the fan shaft (y 49.1), also for the timing belt and chain options (screenshots /tmp/eng_mech_shots/zoom2-4.png).
New optional build field `checks` (list of [en, ar]) rendered by mech_ui.js under "Measure on the real machine". Hand calcs (test asserts them):
| Check | Formula | Value |
|---|---|---|
| Fan speed | n2 = 1450·100/200 | 725 rpm |
| Belt speed | v = π·0.1·1450/60 | 7.59 m/s |
| Belt length, C = 300 | 2C + π(D+d)/2 + (D−d)²/4C | 1079.6 mm |
| Span | √(300² − 50²) | 295.8 mm |
| Deflection | 16 mm/m · span | 4.73 mm |
| Pulley alignment 0.5° | tan 0.5° · 300 | 2.62 mm |
| Pulley 100 → 112 mm | power ∝ n³ | ×1.405 |

Note: the slot positions in ex_mech.js and the sphere-centre constant in test/ex_mech.js were measured in the browser (/tmp/eng_mech/geo.js) and copied by hand. If the geometry of v_belt_drive, timing_belt_drive, chain_drive, induction_motor or the bearing items changes, the build can look misaligned without the test failing; re-run geo.js and the zoom screenshots.

test/ex_mech.js: node only; validates the build (ids, pairs, every option exists in the library, every needed slot has a right answer, base parts pass EL.mech.check, place overrides numeric, EN/AR numbers equal) and the hand calcs, and that the V-belt slot lands the fan pulley on the fan shaft. Prints ALL OK.

## Tests run
node test/ex_mech.js ALL OK; tools/mech_shot.js --check: 65 components, no errors; t_loto_det ALL OK; t_pcb exit 0; t_pcb_more ALL OK; ui_loto, ui_loto_review, ui_loto_extra: no errors (ui_loto_extra needs the fixture /tmp/claude-0/shots/testphoto.png, missing in this sandbox; any PNG works). Screenshots of the build: desktop 1366x768 and phone 390x844, EN and AR (/tmp/eng_mech_shots/).

## Open issues (files not owned)
- tools/mech_shot.js loads only mech_*.js, so `--check` and renders do not cover ex_*.js builds or items. Proposed: also load src/ex_mech.js after the mech files, and a `--build <id>` option.
- tools/MECH_FORMAT.md: document the optional build fields `checks` (list of [en, ar] shown under "Measure on the real machine") and slot `place` overrides.
- qa/LEDGER.md: add `ex_fan` (Workshop) to the engineer examples list.

## Strings changed (for the i18n pass)
mech_transmission.js jaw_coupling pm + new quiz; mech_pumps.js centrifugal_pump pm; mech_seals.js mech_seal_single pm; mech_bearings.js deep_groove_bearing pm; loto_det_c.js ram lock steps 1-2, ballvalve std, hotpipe std; loto_data.js rules "The six steps" and "Verification"; loto.js step-4 hint and new feedback "The ram drops when you vent the air!..."; guide.js new section "mech" (title + 2 lines) and 2 LOTO lines; mech_ui.js "Measure on the real machine"; loto_master.js ram answer; loto_pr.js demo step 8; mech_builds.js pump skid done; all strings of src/ex_mech.js.
