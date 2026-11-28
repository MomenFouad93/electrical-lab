# Electrical engineer test round (power, motors, protection, cables)

Electrical round, 2026-11-28. Scripts used for the hand checks: /tmp/eng_el/c*.js (not in the repo).

## Hand calcs vs app (before fixes)
| Check | Formula | Hand | App | Err | Verdict |
|---|---|---|---|---|---|
| FLC 0.37 ... 11 kW 4P IE3 400 V Δ | P/(√3·U·cosφ·η) | 11 kW: 20.44 A | 20.41 A | -0.1 % (all sizes < 0.3 %) | useful |
| DOL inrush | ~6-7 x In | 6 x | 5.74-5.80 x | ok | useful |
| Star inrush / delta inrush (11 kW) | 1/3 | 0.333 | 40.3 / 117.4 = 0.343 | +3 % | useful |
| Star running current (400 V Δ winding) | In/3 | 6.8 A | 7.1 A (load 0.6) | +4 % | useful |
| Running current vs load (11 kW) | ~0.45 In at 30 %, In at 100 % | 0.45 / 0.7 / 1.0 In | 20.41 A at every load | - | misleading |
| Voltage drop 11 kW, CAB4 2.5 mm² 50 m | √3·I·R·cosφ | 10.3 V | 10.7 V | +4 % | useful |
| Same, 150 m 2.5 / 4 mm² | " | 29.3 / 18.8 V | 29.4 / 19.1 V | < 2 % | useful |
| RCD 30 mA | trips ≤ IΔn, not at ≤ 0.5 IΔn | 11.5 / 25.6 mA no, 30.3 mA yes | same | - | useful |
| MCB C16 thermal 1.2 / 1.45 x | IEC 60898: no trip 1.13 x 1 h, trip < 1 h at 1.45 x | | 579 s / 230 s | in band | useful |
| MCB B10 magnetic | 3-5 x | | 5.5 x instant, 4.5 x 13 s | upper limit used | ok |
| C16 MCB on 1.5 mm² (In = Iz) at 4 x | device must trip before the wire burns (IEC 60364-4-43) | trip | wire BURNT at 10 s, MCB still on | - | wrong |
| Transformer primary current | (8 VA + S_sec/0.9) / 400 V | 0.02 A no load, 0.155 A at 50 W | 0.25 A constant, also with secondary short (80 A = 1920 VA from 100 VA) | - | wrong |
| VFD DC bus | √2 · 400 | 566 V | 566 V | 0 % | useful |
| VFD 11 kW at 50 Hz, input line current | P/0.96/(√3·400) | 16.7 A | 1.15 A (input capped at 0.8 kW by Rin >= 200 Ω) -> 16.8 A after fix | | wrong (fixed) |
| VFD ramp 0.5 s on 11 kW | over-current trip | trip | OVERCURRENT at 59 A (2.7 x) | | useful |
| VFD 25 Hz pump | ~1/8 power, current near magnetising | ~0.4 In | 11.9 A (0.58 In) | | misleading (same as load proposal) |
| Lost phase on a running 7.5 kW motor | line current rises ~1.7 x, OL trips | trip | current stays 14.1 A, no trip | - | wrong (open issue) |

## Findings (verdicts)
- useful: FLC, inrush, star/delta ratio, voltage drop, RCD, MCB thermal band, OL in the winding branch (diag uses In/√3).
- wrong (fixed for MCB / fuse, and for OL / MPCB with Ir <= 0.9 Iz; open at Ir = Iz): protection vs wire coordination. Sweep (device In = Iz, 1.5-9 x, every size): before the fix 22 of 36 quick cases burnt the wire first
  (C16 on 1.5 mm² at 4 x: wire burnt at 10 s; MPCB / OL class 10 at Ir = Iz on 1.5 and 2.5 mm²: always). Cause: wire tau 26 s (half the adiabatic value)
  and MCB thermal K = 250 (slow edge of IEC 60898), MPCB / OL K = 508 (10 s at 7.2 x, slow edge of class 10).
- wrong (fixed): control transformer primary drew a constant 100 W, whatever the secondary did; secondary short 80 A (24 V) and 767 A (230 V secondary, 0.3 Ω fixed): primary fuse never saw it.
- misleading (proposal, not changed): running current = In at any mechanical load (fan 0.3 / pump 0.6 / heavy 1.0 all 20.4 A on 11 kW).
- wrong (proposal, not changed): a running motor that loses one phase keeps the same current (14.1 A on 7.5 kW), so the overload never trips on single phasing.
- wrong (proposal): pump-linked motors (`st.pl`) start with only 0.65 x the expected inrush (tank project: star start 4.0 A instead of 6.2 A), because `lf` applies at every slip.
- observation: Diagnosis run while a sealed-in starter is running reports info `always_on` for the motor (it does not press the stop button in its scenarios).

## Fixes (my files)
- src/circuit.js:54-58 `WS.tau`: 95 s for every size (was 0.5 x adiabatic, 15-90 s; 1.5 mm² was 26 s). Physical adiabatic tau of 1.5 mm² is 52 s (bare copper; insulation and conduit make it slower).
  95 is the largest value that keeps t_wire's "alarm after 25 s at 2.2 x Iz".
- src/parts_a.js:167-173 MCB thermal: t = 60/(x²-1) + 900·e^(-3(x-1.13)) (1.13 x no trip, 1.2 x 14.5 min, 1.45 x 6.7 min, 2.55 x 24 s, 4 x 4.2 s, 5 x 2.5 s: inside IEC 60898; was 250/(x²-1), the slow edge).
  MPCB unchanged (508/(x²-1), 10 s at 7.2 x).
- src/parts_b.js OL: unchanged (K = 508). I tried K = 400 (class 10 8 s): the `filling` project's conveyor overload F3 then trips at 530 s (original: no trip in 30 min, peak heat 0.82), so I put it back.
- src/parts_a.js TRAFO: primary = no-load 8 VA + secondary VA / 0.9 (one tick lag, state.sl); secondary impedance uk ≈ 5 % of 100 VA (0.3 Ω at 24 V unchanged, 6.3 Ω at 110 V, 27.5 Ω at 230 V). 50 W on 24 V: primary 0.155 A (hand 0.155); secondary short: primary 5.35 A, a 2 A primary fuse now blows.
- src/parts_a.js VFD `elements`: input resistance from the input power without the 200 Ω floor (it limited the input to 0.8 kW: an 11 kW drive drew 1.15 A, now 16.8 A, hand 16.7 A); capped at 1.6 x the drive size. `update`: input power back to 25 W (standby) on a fault or a low bus.
  booster project and vfd template: same frequency, output current, no trips, same Diagnosis codes as before; booster input 1.28 A (hand 1.26 A, was 1.15 capped).
- Coordination after the fixes (sweep /tmp/eng_el/sweep.js, 0.75-16 mm², 1.5-9 x): MCB B/C/D and fuse with In <= Iz: 0 wire burns (was 22 of 36 in the quick sweep).
  MPCB / OL class 10 with Ir <= 0.9 Iz: 0 burns. Still open: MPCB / OL at exactly Ir = Iz burn the wire from 6 x (7.2 x: wire 10.1 s, relay 10.3 s). Needs K < ~430 (affects `filling`) or tau > 99 s (breaks t_wire's 25 s alarm assertion).
- New test test/t_coord.js guards the above (not yet in run_all.js / the ledger: I cannot edit them).
- Long runs, before vs after: `filling` 30 min: F3 peak heat 0.82 both, no trip. `ex_line_fill` 20 min with S1 held: QM1 0.02, no trip.

## Examples
- `ex_el_stardelta` (src/ex_electrical.js, test/ex_electrical.js ALL OK): 11 kW 4P pump star-delta. Hand calcs: In 20.44 A (app 20.44), phase 11.8 A (FR1 setting),
  star inrush U1 39.8 A = 0.336 x DOL 5.8 In, end of star 7.25 A at 96 % speed, delta L1 20.39 A / U1 11.77 A, KT1 2 s -> 90.6 A transition,
  seized rotor -> FR1 trips at 23.1 s (12 s star + 11 s delta; no wire burnt, QM1 holds), FR1 at 20.4 A -> ol_high, 1.5 mm² feeder -> in_gt_iz, TC1 secondary 0.68 A / primary 0.065 A (hand (8 + 16.3/0.9)/400 = 0.065).

## Proposals for my area, not done (blast radius: t_wire asserts running current = nameplate, t_filling and ex_line changed)
- src/parts_c.js MOT3 `elements` ~line 72: load-dependent running current, tried and reverted:
  `ld = st.pl ?? load·(0.1 + 0.9·w²)`, `gate = clamp(1 - (slip - 0.03)/0.07, 0, 1)`, `lf = 1 + (max(0.5, 0.4 + 0.6·ld) - 1)·gate`.
  Gave 11 kW: fan 13.4 A (0.65 In), pump 16.6 A (0.81 In), heavy 20.1 A; tank star start 6.1 A (was 4.0, hand 6.2). Needs t_wire's "running current ~ nameplate" changed to load 1.0
  and the filling / ex_line owners to re-check their conveyor motors (F3 trips on the jog duty).
- Single phasing: divide the load term by the available torque factor (`st.tq`, which already includes the unbalance) so a 2-phase motor draws ~1.7 x and the OL trips.

## Open issues
- `filling` project (src/projects.js, not mine): conveyor M2 (0.75 kW) is jogged ~720 starts/h and rarely reaches speed (w 0.4-0.6, mean current 2.7 x In); F3 runs at 82 % heat. Any faster (more realistic) class 10 curve trips it. Proposal for its owner: run the belt continuously between stations or slow the cycle.
- OL / MPCB class 10 sit at the slow edge of the IEC band (10 s at 7.2 x; t_coord measures 10.3 s at the 7.1 x the rig really draws).
- Diagnosis, run while a sealed-in starter is running, gives info `always_on` for the motor (src/diag.js:661): it never presses the NC stop button in its scenarios. Low priority.
- MPCB info text says "like a GV2" (brand product name, public repo).
- MOT3 max 11 kW, VFD max 11 kW, wire table max 16 mm²: a 15 kW motor is not possible.
- Wire Iz table (EL.WIRE) uses B2 *2 loaded conductors* also for 3-phase circuits (3 loaded: 1.5 = 15, 2.5 = 20, 4 = 27, 6 = 34 A). The info text says so, but the checks use the higher value.
- CAB3 info: English says 1.5 mm² 16 A, Arabic says 18 A; table AMPACITY (method C) gives 18.

## UI check
- Build /tmp/eng_electrical.html (flock). Screenshots /tmp/eng_electrical_shots/: card + open + running after 16 s, desktop 1366x768 EN/AR and phone 390x844 EN/AR, symbol look. No console errors.
  Example opens in Panel view (`view: 'panel'`), KM3 in after 12 s, M1 at 1482 rpm, U1 11.8 A. Explain texts checked on FR1 95/2, M1 W2, KT1 17, TC1 S2, QM1 1, KM3 31: all correct.

## Test results (after all fixes)
t_elec t_dol t_tpl t_wire t_diag t_diag2 t_ts t_coord (new) ex_electrical: pass. Also pass: t_proj t_filling t_auto t_plant t_parts_g t_bottle t_s7 t_water t_line, ex_line ex_plc ex_process ex_mech.
Not run: UI suites (qa_*), t_stilmas, t_cycles.

## Strings
- No existing English string edited (translations kept). New strings only in src/ex_electrical.js.
- Brand name left in an existing string: MPCB info "like a GV2" (src/parts_a.js breaker info). Proposal for the i18n pass: "(motor circuit breaker, class 10)".
