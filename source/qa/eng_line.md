# Packaging line engineer: test notes (2026-11-28)

Scope: Bench > Line designer (src/line.js, src/ui/line_ui.js) and the BOTTLE filler/capper unit (src/plant.js, BOTTLE code only).
Scratch scripts: /tmp/eng_line/h*.js (not in the repo).

## Hand calcs vs app (carton 120x60x25 mm, flat-across unless noted)
| Check | Formula | Hand | App | Err |
|---|---|---|---|---|
| Pitch at CW, 100/min, 40 m/min | v*1000/rate | 400 mm | 400 mm (measured centre to centre) | 0 % |
| Transit SRC 0.5 + C 2 m @30, CW 1 + R 0.5 + C 1 m @40, EXIT 0.5 m | sum L/v | 9.69 s (EXIT runs at the hidden default 30 m/min) | 9.65 s | 0.4 % |
| Buffer 3 m to 80 % with the CP stopped, 120/min in, 40 m/min | (0.8*3000/60 - 3000/(40000/120)) / 2 per s | 15.5 s | 15.5 s | 0 % |
| CW dwell, pan 300, 45 / 90 / 100 m/min | (pan - al)/v | 320 / 160 / 144 ms | warn only at 100 (144 ms < 150) | 0 % |
| Two on the pan, 120/min, 34 m/min | pitch 283 < 300 | false rejects | check bad + 5 pan rejects then stop | ok |
| Same at 37 m/min | pitch 308 >= 300 | clean | no rejects | ok |
| Turner gap, 120/min | pitch >= diag 134 + 20 = 154 -> v >= 18.5 m/min | bad at 18 | check bad at 18, but sim runs clean (sim only jams when gap < 10 mm) | mismatch |
| SER mingap 40, 150/min, 12 m/min | gap = 80 - 60 = 20 < 40 | print rejects | sim: 5 print rejects, stop; static check silent | missing check |
| CP maxcpm 120, cartoner 150 | output = 120 | 120/min, buffer cycling | check bad, sim delivers 150/min, no stops | not simulated |
| Twist fa -> end (h 120 on 60 x 25) | h/al = 2, h/ac = 4.8 | | check: "tips over" (h/min = 4.8) at every element; sim uses h/al = 2 -> no tip | inconsistent |
| BOTTLE belt speed 6 m/min | v/60 | 0.100 m/s | 0.0991 m/s | 0.9 % (motor slip) |
| BOTTLE fill 4.05 s at 7.51 L/min (filling project) | q*t | 0.507 L (0.5 L bottle full) | 0.500 L + small overflow | ok |
| Fill volume drift as the hopper level falls | q falls 7.51 -> 7.27 L/min | 0.49 L at 4 s | 0.495 L | ok (realistic time-pressure filler) |

More checks
- Ready 'line' project run 600 s with 96-carton case changes and a 30 s CP stop: dt 0.05 / 0.25 s fine; **dt 1 s (300x speed, which the bench offers for projects with no panel parts) jams at once in C2** (cartons jump over the 0.5 m turner, keep the flat-across orientation, too wide for the 65 mm guides). Fixed (see F1).
- After a buffer hold, the cartoner restarted with a burst (acc capped at 1.5 -> 2 cartons 0.25 s apart) -> 1-2 false "two on the pan" rejects per restart. Fixed (F2).
- Count balance made = good + sum(rej) + on line: holds (0 at dt 0.05/0.25/1). Clear jam removed jammed cartons without counting them: now counted as rej.hand (F6).
- BOTTLE mass balance (filling project, 200 s): litres through the nozzle 12.010 = in bottles 6.000 on belt + 11 x ~0.5 out + spill 0.526 (diff -0.016 L = bottles out a little under 0.5 L). Spill explained: (a) the PLC fill timer is 4 s; when the hopper is high q reaches 8.2 L/min, the bottle is full in 3.7 s and the rest (~40 mL) overflows; (b) 5 mL tail each fill while YV2 closes. Realistic for a time-pressure filler, not a bug.
- BOTTLE bottles fed = ok + bad + on belt: 29 = 11 + 0 + 18. ok.

## Findings (verdict)
| # | Finding | Verdict | Action |
|---|---|---|---|
| 1 | 300x speed (dt 1 s) jumps cartons over short elements: ready line jams at once | wrong | F1 fixed |
| 2 | Cartoner restart burst after a buffer hold -> false pan rejects | wrong | F2 fixed |
| 3 | Serialization min gap not in the static check (sim rejects every carton, check silent) | misleading | F3 fixed |
| 4 | Machine maxcpm only in the check; sim ran 150/min through a 120/min case packer | misleading | F4 fixed: machines take at most maxcpm (schedule, keeps sub-tick accuracy) |
| 5 | Tipping: check h/min(al,ac), sim h/al -> check "tips over" where the sim runs | misleading | F5: one formula LN.tip (along flow; sideways only when guides are loose or absent) |
| 6 | Clear jam drops jammed cartons uncounted | wrong (count) | F6 counted as "removed by hand at a jam" |
| 7 | CW info text said pitch >= pan + carton; check and sim use pitch >= pan (correct: one carton on the pan during the weighing window) | misleading | F7 text fixed |
| 8 | Turner rule: static check bad below pitch diag+20, sim only jams when the gap < 10 mm | misleading (minor) | logged, not changed (the machine throttle now meters cartons into the turner) |
| 9 | CP and EXIT have no speed prop: they run at a hidden 30 m/min (not in the V-curve check) | minor | logged |
| 10 | Pitch, transit, buffer fill, CW dwell, CW pan pitch, BOTTLE speed, fill volume, counters | useful, correct | - |

## Fixes (src/line.js unless noted; line numbers at 2026-11-28 end of session)
- F1 line.js:205-208 LN.step splits ticks > 0.05 s into 0.05 s sub-steps (stepOne). 300x on the ready line: no more instant jam.
- F2 line.js:233 held cartoner: acc reset to 1 (no restart burst, no false pan rejects).
- F3 line.js:179 LN.checks: SER gap = v*1000/rate - length along < mingap -> bad.
- F4 line.js:248-254 machines take at most maxcpm: the next carton waits at the infeed until st.nx = max(st.nx, t - dt) + 60/maxcpm.
- F5 line.js:27 LN.tip(f, guide) (along the flow; sideways only with loose or no guides), used at 167 (check) and 280 (sim); a TWIST holds the carton between its belts (guide 0 = no sideways tip).
- F6 line.js:318-321 LN.clearJam counts jammed cartons as stats.rej.hand ("removed by hand at a jam").
- F7 line.js:43 CW info text: pitch >= pan length, >= 150 ms fully on the pan.
- F8 plant.js:124,428-432 (BOTTLE only) new prop screw (default false = old behaviour): an infeed timing screw driven by the belt, one bottle per speed/rate metres of belt travel (fixed pitch, no bunching while the belt stands).
- F9 plant.js:423 (BOTTLE only) jam alarm as an {k, n} pair, so it shows in Arabic too (was English only).
New / changed English strings for the i18n pass: CW info; "Gap between cartons N mm < M mm: the camera trigger sees two cartons as one, codes are not printed. Speed up the serialization belt."; "removed by hand at a jam"; "Conveyor jammed" / "the belt moved while the capping cylinder was down". New BOTTLE prop key `screw` has no label in plant_ui PROPLAB (shows raw "screw"): proposal ['Infeed screw driven by the belt (fixed pitch = speed / rate)', 'بريمة دخول متحركة من السير (مسافة ثابتة = السرعة ÷ المعدل)'].

## Examples kept (src/ex_line.js; test/ex_line.js: 52 checks, ALL OK)
- `ex_line_cp` (view line): 150/min carton line, carton 140x75x35 mm 55 g. Asserted: pitch at CW 320 mm, 0.28 s on the pan; after "Empty the line" 4 min = 550 good + 9 cases, then 600 per 4 min; Output (last 60 s) swings 142-156; pure travel 17.3 s (18.5 with case changes); CW 44 m/min -> pitch 293, pan rejects, stop after 5; CP stopped -> held after 18.4 s = (43 + 25 at the hold - 12 - 10 at the stop) / 2.5 per s, counts asserted; case packer 3600/(20 + change): 3 s -> 150, never held; 6 s -> 136.3 vs 138.5 hand (-1.6 %); 180/min -> CW pitch 267 red, TU1/CP1 flagged, CW needs 54 m/min; heavy carton + air off -> not confirmed, stop, nothing escapes; 1 s ticks clean, count balance.
- `ex_line_fill` (view all, hardwired, no PLC): belt S1 through the NC contacts of eye relays KA1/KA2 (stops itself at the filler and the capper), S4 Advance bypass, S2 + on-delay timer KT1 doses through YV1, S3 capper, FI1 flow meter, infeed screw: pitch 5/6 = 0.833 m = station spacing 0.835 m, so a bottle stands at each station together. Test plays a trainee: 0.8 s late on every action, 90 s reading before S1, 150 s parked, 30-40 s before each later action. Asserted: belt travel 9.15 s to B1 (hand 9.3) + run-up 1.45 s; parked 150 s with no bottle queued; FI1 5.55 L/min; KT1 3 s -> 0.28 L (bad); dose 5.4 s, 95 % at 5.14 s, 5.0 s = 0.46 L, 5.5 s full with 4-8 mL spill; after Advance bottle 1 under the capper and bottle 2 under the filler; cylinder 0.6 s; OK 3 / BAD 1; Advance with the cylinder down -> jam, reset; rate 7 -> pitch 0.71 m, first bottle stops 11.2 cm before the capper (hand 11).
  Design history: the first draft (stop the belt by hand within 0.39 s; open the valve 5.14-5.41 s by hand; time-based infeed that bunches bottles at 0.13 m while the belt stands) was not reachable by a person; hence relays, timer and the screw infeed.
- UI (build /tmp/eng_line.html, screenshots /tmp/eng_line_shots/final_*): opened from the Projects card on desktop 1366x768 and phone 390x844, EN and AR; real mouse / touch taps on QM1, QF2, S1, S2, S3, S4 in Whole plant; KT1 Delay set to 5.5 in the inspector in Test mode (desktop side panel, phone bottom sheet via the Part dock button); belt stops itself at B1, 5.5 s dose fills 0.50 L, Advance stops with a bottle at each station, S3 caps, Advance with S3 on jams; no page errors. In Whole plant on desktop the task bubble covers KT1, so task 3 says to use the Panel view.

## Test results (final run)
- test/ex_line.js 52/52, t_line, t_bottle, t_filling, t_plant, t_proj: ALL OK.
- t_filling failed once mid-session ("running lamp on") while other engineers were editing ladder.js / parts / plant.js; restoring my line.js did not change it, and it passes on the current files (transient, not from line.js or BOTTLE).
- ui_line.js d: all ok except "line kept after reload" = stale test. It builds the line on a ready-project visit; since 2026-11-24 a reload opens the own bench. The committed build in /home/claude/electrical-lab fails the same line. As a user: a line built on My bench survives a reload (3 elements kept).

## Bugs for files I do not own
- src/parts_c.js:308 PROX/PHOTO PNP output = 60 ohm from BN to BK: a 24 V relay coil (~34 mA) plus a 24 V pilot lamp in parallel leaves 18.4 V and the relay does not pull in. A real PNP sensor sources 100-200 mA at about Ub - 2 V. Proposal: ~10 ohm. Workaround in ex_line_fill: lamp on the relay's 21-24 contact.
- src/ui/plant_ui.js PROPLAB: label for BOTTLE `screw` (above).
- test/ui_line.js:53 stale (see above): rebuild the line on the own bench before asserting.
- Phone: the part bottom sheet does not close on a second tap of the Part dock button (closes on a tap on the canvas).

## Open issues (not changed)
- Turner: static rule pitch >= diagonal + 20 mm vs sim jam only when cartons touch (< 10 mm gap). Proposal: in enter() for TURN, flag the carton (skew / 'turn' reject) when the gap to the leader is below diag + 20 - al.
- CP and EXIT run at a hidden 30 m/min (no speed prop, not in the V-curve check). Proposal: give sinks the speed of the element before them.
- Design rules list (line_ui GUIDE, 10 steps, guarded by ui_line.js) has no serialization-gap rule; add as an 11th step when the test is updated.
- BOTTLE: time-pressure filler dose follows the hopper head (realistic). A level-compensated or flow-meter (volumetric) filler option would be a good next exercise.
