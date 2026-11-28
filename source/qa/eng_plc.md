# PLC / automation engineer test round (2026-11-28)

Scope: ladder runtime (src/ladder.js), S7CPU / PLC24 / PLC24R, LD.check / LD.why, SCL + tag table export (src/plc_scl.js), Programming tab.

## Measured (probe scripts in /tmp/eng_plc)
| # | Test | Hand / real S7-1200 | Lab | Verdict |
|---|---|---|---|---|
| 1 | SET latch in M0.0 drives Q0.0, 24 V off then on | warm restart: non-retain M cleared, Q0.0 = 0, motor stays off | Q0.0 = 1, restarts by itself | WRONG (unexpected restart, IEC 60204-1 7.5) |
| 2 | same, STOP -> RUN | warm restart, Q0.0 = 0 | Q0.0 = 1 | WRONG |
| 3 | TON PT 5 s at 50 ms scan | Q after 100 scans = 5.00 s | 101 scans = 5.05 s (0.05 summed 100x < 5) | minor (one scan late) |
| 4 | DIV Int 7/2, -7/2 | LAD DIV Int truncates: 3, -3 | 4, -3 (Math.round) | WRONG vs TIA LAD (export is consistent with the lab) |
| 5 | ADD 30000+30000, MUL 300*300 (Int) | overflow: ENO = 0 | 32767, ENO = 1 | minor |
| 6 | TOF 2 s off delay | 2.00 s | 2.00 s | ok |
| 7 | P edge contact in a parallel branch -> CTU | 3 counts for 3 rising edges | 3 | ok |
| 8 | SCALE IW64 at 3.3 V, 0..100 / -50..150 | raw 9124 -> 33.0 / 16.0 | 33 / 16 | ok |
| 9 | SCL of SET, TON, compare on T1, DIV, MOVE C1, CTU | compiles (by reading) | R_TRIG / TON_TIME / CTU_INT multi-instances, IF #rung for S/R and boxes | ok |

(continued below as work goes on)
| 10 | NC stop button (PB_NC) read with an NC contact | classic double-NC mistake | LD.check silent; LD.why only "I0.1 = 1, NC open" | missing hint (fixed) |
| 11 | E-stop wired only into a standard PLC input | not allowed as the only means (IEC 60204-1 9.2.3.4, ISO 13850) | silent | missing hint (fixed, info) |
| 12 | PNP 3-wire PROX on a sinking input, target present | input ON | I0.2 = 1 | ok |
| 13 | NPN PROX on the same input type | never ON | I0.4 = 0 | ok |
| 14 | 4-20 mA TX + 500 Ω shunt on AI0 (100 kΩ input), 50 % | 12 mA, 5.97 V, 16506, 49.6 -> 50 % | 12.00 mA, 5.97 V, 50 % | ok |
| 15 | locked rotor 1.5 kW, OL set 3.2 A | ~6x Ir, class 10 ~10 s | 19.2 A, trips 10.9 s | ok |
| 16 | 6 A C MCB ahead of the OL on a locked rotor | MCB may trip before the OL | MCB trips first, PLC sees nothing | useful (used as a task) |
| 17 | self-resetting 1 s TON as run-time counter | period PT + 1 scan = 1.05 s, 60 s -> 57 | 57 | ok (used as a task) |

## Fixes (src/ladder.js)
- LD.run / LD.restart: warm restart after power-up or STOP -> RUN (gap in circuit.time > 1.5 dt): M, MW, timers, counters, edge memory cleared; st.boots counts restarts. Tank and filling run with boots = 0 (no spurious restart).
- Retentive memory bytes: program field `ret` (0-16) = MB0..MB(ret-1) survive the restart (like S7-1200 PLC tags > Retain). sanitize keeps it; SCL export adds an info note + header line (src/plc_scl.js).
- TON / TOF / TP: 1e-9 tolerance, so PT 5 s at 50 ms = 100 scans (t_filling dose now exactly 4.00 s: spill 0.25 L vs 0.32 L before).
- ADD / SUB / MUL Int overflow: ENO = 0 (value still clamped to 32767 / -32768).
- LD.check: warn when an input wired to a PB_NC / ESTOP / ESTOP2 is read only with NC contacts (never NO: so filling's "hold Stop and press Start" rung is not flagged; check findings of every ready project are identical before / after); info when an E-stop goes straight into a PLC input. LD.why: double-NC hint on that rung. (t_s7 PB_NC latch: still no findings.)

## Not fixed (other files or test-locked)
- DIV Int: lab rounds (Math.round: 7/2 = 4), TIA LAD DIV Int truncates (3). The SCL export uses REAL_TO_INT(a / b) so it matches the lab, not TIA LAD. Proposed: ladder.js `r = Math.trunc(x / y)` and plc_scl.js `d := a / b` for Int/Int; needs test/t_scl.js:136 regex changed (`REAL_TO_INT\(INT_TO_REAL...` -> `:= "x" / "y";`). Left for the parent to decide. Examples avoid DIV.
- parts_e.js (not mine): cleaner restart = a boot flag set when st.sup or st.run goes 0 -> 1, instead of the time gap. DI input 3.5 kΩ = 6.9 mA at 24 V (1214C datasheet: 4 mA). AI clamps at 10.0 V; a real 1214C reads up to 11.76 V (32511) so 21 mA (NE 43 high failure) could be detected.
- TIA syntax not verified on a real TIA Portal: untyped NORM_X / SCALE_X with INT literals in SCL, OB "Main" source without the Initial_Call / Remanence inputs.
- t_filling failed for a while ("running lamp on": conveyor OL F3 tripped) with the original ladder.js too, during parallel edits by other areas; it passes again at the end of the round.
- Text-mode PLC programs (EL.logic, parts_e.js / logic.js) still keep their memory through a power cut: only the ladder mode does a warm restart.
- New strings in ladder.js / plc_scl.js need i18n extraction (not run, per the rules).
- `ret` (retentive bytes) has no field in the ladder editor yet; it is kept by load, save / open and Download (tested).

## Examples (src/ex_plc.js, test/ex_plc.js)
- ex_plc_level: 4-20 mA TX on a 0-10 V input through 500 Ω, live-zero SCALE -25..100 %, hysteresis 30/80 %, NE 43 loop-break detection, NC high-high float, KM1 feedback, warm restart after a power cut.
- ex_plc_duty: duty / standby pumps, lead = less run time on each new demand, changeover on overload or missing contactor feedback, run time in retentive MW0 / MW2 (ret: 4).

## UI (own build /tmp/eng_plc.html, screenshots /tmp/eng_plc_shots/)
- Both examples open from Projects (desktop 1366x768 and phone 390x844, EN and AR), ladder renders (Programming tab), no page errors. ex_plc_level opens in Whole plant, ex_plc_duty on the Panel.
- test/ui_scl.js (pointed at the own build): ALL OK.
- test/qa_ladder.js and test/ui_prog.js fail ("NO POWER" on the tank project PLC, S1 does not start the pump). Same failures with the ORIGINAL ladder.js + plc_scl.js built in a copy, so not caused by this round; the tests probably need the tank supplies switched on (projects.js / app opens on own bench). Left for the owner.

## Test results
- node test/ex_plc.js: ALL OK (level + duty, 54 checks).
- t_auto, t_s7, t_scl, t_filling, t_proj, t_diag2, t_ai_import: ALL OK. ui_scl (own build): ALL OK.
- Browser (desktop + phone): ex_plc_level runs 40 s incl. 5x speed with boots = 0; RUN -> STOP -> RUN buttons give exactly one warm restart; Check program with an E-stop on I0.7 shows the info finding (no N0 label). ui/ladder_ui.js: findings with ni = -1 show without a network label.
