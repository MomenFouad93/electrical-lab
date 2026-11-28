# Process / pharma water engineer notes (2026-11-28)

Scope: Plant view units, pharma water units, pipe friction, tank ETA, Cycles (Stilmas-style station), Whole plant + Documents.
Baseline: t_plant, t_water, t_proj ALL OK before any change.

## Hand checks (formula, mine, app, error)
Scratch scripts: /tmp/eng_process/hc1..hc4.js (plain Node on test/load.js).

1. Pump duty point, curve H = 1.25·Hbep − 0.25·Hbep·(Q/Qbep)², system = lift + Darcy (f 0.02 ×1.5) — bisection by hand vs sim:
| case | hand Q m³/h | app Q | err |
|---|---|---|---|
| DN25 30 m, 3 m³/h @30 m, lift 2 m | 5.193 | 5.174 | −0.4 % |
| DN32 30 m, same pump | 5.944 | 5.921 | −0.4 % |
| DN20 50 m, 2 m³/h @45 m, lift 7 m | 2.914 | 2.909 | −0.1 % |
Verdict: useful (tangent linearisation of the curve, affinity law H0·s² − kQ² is right).

2. Pipe velocity / Re / Darcy dp per 100 m (my f = Swamee-Jain, ε 0.015 mm, 20 °C):
| pipe, flow | v hand/app | Re hand/app | dp hand (f) | dp app |
|---|---|---|---|---|
| DN25 2 m³/h | 1.05/1.05 | 27206/27206 | 0.537 bar (0.0255) | 0.632 |
| DN25 6 m³/h | 3.14/3.14 | 81618/81618 | 4.03 (0.0213) | 5.69 |
| DN40 6 m³/h | 1.47/1.47 | 55844/55844 | 0.620 (0.0218) | 0.852 |
| DN50 6 m³/h | 0.85/0.85 | 42441/42441 | 0.163 (0.0226) | 0.216 |
Verdict: useful. v and Re exact. dp is 5-40 % above straight pipe because the app uses f 0.02 + 50 % for fittings (fixed, not Re-dependent): a fair equivalent-length allowance.

3. Gravity drain 60 % -> 2 % (Torricelli t = 2A/(a·√(2g/K))·(√h0 − √h1)), before fixes:
| tank, drain | sim | app estimate (K) | mine (K incl. entry 0.5, exit 1, valve from Kv) | sim vs mine |
|---|---|---|---|---|
| 3000 L 2 m, DN40 2 m + ball | 18.2 min | 14.3 (2.58) | 14.9 (2.79) | +22 % |
| 300 L 1 m, DN25 | 6.7 | 4.9 | 5.0 | +34 % |
| 1000 L 1.3 m, DN40 | 8.5 | 5.9 | 6.2 | +39 % |
| 3000 L 2 m, DN25 20 m | 105 | 93 | 82 | +28 % |
Cause (hc3): DN40 ball valve drops 0.0235 bar at 3.5 L/s; Kv 160 gives (12.6/160)² = 0.006 bar. W.valveG linearises at q0 ≥ 0.3·k (13 L/s here), so a big valve at low flow acts as a linear resistance and the tank tail drains exponentially, not like Torricelli. Verdict: wrong (numbers), fix below.

4. Loop hot sanitisation heat-up 20 -> 80 °C, TEMP mode loop 60 kW, 80 % full tank, hand = m·cp·ΔT/P:
| tank | sim | hand | err |
|---|---|---|---|
| 1000 L uninsulated | 300 min (never reaches 80) | 55.8 | n/a |
| 3000 L uninsulated | 300 min (never) | 167 | n/a |
| 1000 L insulated | 68.9 | 55.8 | +23 % |
| 3000 L insulated | 223 | 167 | +33 % |
Energy: 59 kWh in 68.9 min = 51 kW from a 60 kW exchanger: X.TEMP.net limits dT to kwh/(4.186·q·1.15), so only 87 % of the rated duty is delivered (wrong). Tank losses: 1000 L at 80 °C, no flow: uninsulated 80 -> 42.9 °C in 1 h, insulated 80 -> 74.5 °C (real: about 2 °C/h and 0.2-0.5 °C/h). Losses are about 20-30x real (misleading; pinned by t_water #5, WFI tank below 70 °C in 900 s, so not changed: propose to label it a training speed-up).

5. RO (water project, 200 s run, /tmp/eng_process/ro3.js):
| | feed bar | feed = perm + rej m³/h | recovery app / hand | permeate salt µS/cm app / hand C·ln(CF)/R·(1−rej) | model offset / real π_avg |
|---|---|---|---|---|---|
| RO1 | 13.3 | 3.901 = 2.824 + 1.076 | 72.4 / 72.4 % | 12.36 / 12.36 (feed 463.5, rej 98.5 %) | 4.6 / 0.38 bar |
| RO2 | 10.3 | 2.824 = 2.361 + 0.464 | 83.6 / 83.6 % | 1.142 / 1.142 (feed 17.6) | 7.1 / 0.02 bar |
Mass balance and the log-mean concentration salt passage are exact; permeate flow = G·(Pfeed − offset − Pperm) checks to 3 decimals. Model "osmotic" back-pressure = 1 + 1/(1 − r) bar = 2 bar at r 0, 5 bar at r 0.75, same for pass 2. Hand: TDS ≈ 0.65 × 450 = 290 mg/L, π ≈ 0.7 bar per 1000 mg/L → 0.2 bar feed, 0.8 bar brine at CF 4, log-mean CF ln4/0.75 = 1.85 → π_avg ≈ 0.4 bar. So the term is a lumped "osmotic + feed-channel loss + permeate back-pressure", 10x the real osmotic pressure of tap water, and pass 2 (feed about 10 µS/cm, π ≈ 0) gets the same 2-5 bar. Resulting pressures/recoveries are typical of real brackish RO skids (10-15 bar), so: numbers useful, the info text "osmotic pressure (about 2 bar)" misleading. Not retuned (t_water pins RO1 pressure/recovery). Proposal: reword the RO info, or make the offset 0.5 + 0.0007 × TDS × CF_lm + channel ΔP and recalibrate the perm conductance with t_water.
6. Tank ETA (W.tankETA): linear at today's net flow (fill to 90 %, empty to 10 %). Correct for a pump fill; for a gravity drain it is always too short (flow falls with √h): ex_hottank shows 5.1 min readout vs 12.3 min real. Useful once the trainee knows why (task 5 of ex_hottank says so).
7. Pump shut-off head: tangent linearisation at q0 ≥ 0.3·Qbep gives 1.25·Hbep + k·q0² at zero flow: 19.09 m instead of 18.75 m for a 15 m pump (+1.8 %). Minor, left.
8. Quality limits (W.spec): USP <645> Stage 1 table (5 °C steps, 0.6 at 0 °C ... 1.3 at 25 °C ... 3.1 at 100 °C), Ph. Eur. PW table interpolated (5.1 µS/cm at 25 °C), TOC 500 ppb, PW bacteria 100 CFU/mL action, WFI 10 CFU/100 mL, endotoxin < 0.25 EU/mL, WFI hot loop ≥ 70 °C as a control limit: all match the monographs / common practice. Note: Stage 1 uses floor(T/5) (the lower 5 °C step), which is what USP asks (use the next lower temperature). Useful.

## Findings
| # | Finding | Verdict |
|---|---|---|
| 1 | Pump duty point vs H0 − kQ² and system curve: < 0.5 % | useful |
| 2 | Pipe v, Re exact; Darcy with fixed f 0.02 + 50 % fittings: 5-40 % above straight-pipe Colebrook | useful (fair allowance) |
| 3 | Gravity drains 22-39 % slower than Torricelli: valve linearised at q ≥ 0.3·Kv flow | wrong -> fixed |
| 4 | Exchanger (TEMP) gave only 1/1.15 = 87 % of its rated kW | wrong -> fixed |
| 5 | Insulated tank lost about 5 °C/h at 80 °C (1000 L); 3000 L heat-up 33 % over m·cp·ΔT/P | wrong -> fixed |
| 6 | Bare tank loses heat about 25x real (80 -> 43 °C in 1 h, 1000 L); a 60 kW exchanger can never heat a bare 1000 L tank to 80 °C | misleading, kept (t_water #5 needs it), now labelled a training speed-up in the code comment |
| 7 | Hot-sanitisation estimates added 50 kg (RO) / 30 kg (loop) of water the model does not heat: RO heat-up estimate 87 min vs 74 min real after fix 4 | wrong -> fixed |
| 8 | RO "osmotic pressure about 2 bar" for tap water (real 0.2-0.4 bar) | misleading, not changed (see 5) |
| 9 | Tank "falls to 10 % in" assumes constant flow: short for gravity drains | useful, explained in ex_hottank |
| 10 | Cycles panel offered "Hot sanitisation of the RO" (and RO flush/fill/wash) on plants without an RO, and "Flush the PW loop" without points of use | wrong -> fixed |
| 11 | Shut-off head +1.8 % (tangent point) | minor, left |
| 12 | Quality limits (USP/Ph. Eur./WFI) | useful |
| 13 | HMI "Hot sanit" latched ON (alarm "heating") on a plant with no break tank / RO exchanger, nothing heated; "Production" toggled with no production pumps | wrong -> fixed |
| 14 | Gravity drain with DN25 pipes and a DN40 valve: app 25.9 min vs its own Torricelli estimate 27.8 (−7 %), against the cycle text "real time a little longer" | minor, left (the sim has no velocity-head exit loss; the linear tank/drain conductances make up for it on DN40 but not on DN25; G_OUT left alone, other projects are calibrated on it) |
Counts: useful 4, misleading 2, wrong (fixed) 6, minor 2.

## Fixes (my files)
- src/water.js:43 W.valveG: linearisation floor 0.3·k -> 0.02·k. A DN40 ball valve now loses (q/Kv)² at drain flows. Drain 3000 L DN40: 18.2 -> 15.3 min (Torricelli 14.9). Stilmas full drain (t_cycles): 18.4 min vs estimate 14.5 (+27 %) -> 15.6 vs 14.5 (+8 %).
- src/water.js:193 X.TEMP.net: removed the 1.15 factor on the duty limit (60 kW exchanger now delivers 59.9 kW, was 52.1).
- src/cycles.js:56 hxT: same 1.15 removed so the estimate uses the same duty.
- src/plant.js:491 insulated tank loss 4e-5 -> 4e-6 /s (at 300 L): 1000 L insulated 80 °C tank loses 0.6 °C/h. Heat-up 3000 L insulated: +33 % -> +4 % vs m·cp·ΔT/P. Bare tanks unchanged (comment now says it is a training speed-up).
- src/cycles.js:93,109 hot-sanitisation estimate mass = tank water only (was +50 kg RO, +30 kg loop). Stilmas RO heat-up: before 103 min vs estimate 87 (+18 %); after fix 4 74 vs 87 (−15 %); now 73.6 vs 72.5 (+1.5 %).
- src/cycles.js:233 W.cycAvail: RO cycles (fill, flushro, washall, sanro, sanall) need an RO unit; flushloop needs a POU.
- src/ui/cycles_ui.js:51 the Cycles button and panel only show when the HMI has at least one cycle to offer.
Tried and reverted: entry 0.5 / exit 1.0 velocity heads on pipes at tank outlets and drains (drains then 20-38 % slower than Torricelli because the linear tank/drain conductances already add loss).
- src/water.js W.ctrlAct (+ src/ui/plant_ui.js call passes the plant): "Hot sanit" is refused with a pointer to Cycles when the HMI has no break tank or RO-side exchanger; "Production" is refused when there are no production pumps.
- src/ui/docs.js: two new sheets in the Documents dialog (Whole plant > Documents): "Process equipment list" (tag, unit, size/duty, linked panel devices incl. tank switches) and "Line list (pipes)" (from/to, DN and ID, material, loop, length, live flow, velocity). A plant-only project opens on the equipment list (the panel sheets are empty there). New strings, not yet in i18n (fall back to English in the other 7 languages).

## Examples (src/ex_process.js, test/ex_process.js ALL OK)
- ex_pumpsel "Pump selection: find the real duty point": tank to 6 m high tank, 30 m DN20, pump 2 m³/h @ 15 m local VFD. Hand vs app: duty 2.24 / 2.22 m³/h, 14.0 / 14.1 m; pipe v 1.98 / 1.96 m/s, Re 39600 / 39200, dp 0.84 / 0.82 bar; shaft 0.16 / 0.155 kW; DN25 3.04 / 2.99 m³/h; 80 % speed 1.60 / 1.58 (affinity alone 1.79); 60 % 0.80 / 0.78; shut-off 1.84 / 1.87 bar + dead-head warning.
- ex_hottank "Hot water tank: heat-up, cool-down and drain times": insulated 2000 L tank, 1500 L, loop pump 6 m³/h @ 20 m, loop exchanger 60/40 kW, 80 m DN32 loop, drain V2 DN40. Uses the HMI Cycles (only "loop hot sanitisation" and "drain PW tank" are offered). Hand / app estimate / app actual: heat-up 20 -> 75 °C 96 / 97.4 / 98.2 min; hold 30 / 30; cool to 30 °C 126 / 129 / 127.7 min; ΔT per pass 8.1 / 8.25 K; loop v 2.2 / 2.16 m/s; drain DN40 Torricelli 11.5 / 11.5 / 12.3 min, tank readout 5-6 / 5.1 min; drain DN25 27.9 / 27.8 / 25.9 min.

## UI check
Build /tmp/eng_process.html (under the lock). Screenshots /tmp/eng_process_shots/: both examples, project cards, Whole plant + Documents (line list, equipment list), desktop 1366x768 and phone 390x844, English and Arabic. No console errors. Cycles button: shown on ex_hottank and the station project, hidden on ex_pumpsel. Click-through of every control the tasks name, real taps/clicks, 4 combos (desktop/phone x en/ar), /tmp/eng_process/ui3.js ALL OK: P1 VFD speed input, long pipe size select (DN25), tap V1 closes (dead head), HMI Hot sanit refused with the Cycles pointer, Cycles > Sanitisation > start at 300x (60 kW heating), Cycles > Drain from the panel, T1 "Reset level".

## Not tested this round
HX (plate exchanger) duty, filter ΔP growth and backwash, PT/PS/FS/TT links to panel devices, pump-fill ETA on a level-controlled tank, softener/EDI/UV/still beyond what t_water covers, the station start-up cycle beyond t_cycles.

## Tests
t_plant, t_water, t_proj, t_filling, t_bottle ALL OK; t_cycles ALL OK (drain 15.6 vs est 14.5, RO heat-up 74 vs est 73, PW fill 131 vs 132); t_stilmas ALL OK; ui_cycles d ALL OK; qa_plant: only the known "P1 number#5 / UV1 number#0 no effect" note; all test/ex_*.js ALL OK.

## Open issues / proposals (not done)
- RO osmotic term (see hand check 5): reword the RO info text or make the offset depend on feed TDS and recalibrate t_water.
- Bare-tank heat loss is a training speed-up (25x): say so in the tank info text, or add a "fast cooling (training)" note in the UI.
- Pipes and RO vessels hold no water in the model (no transport delay, no mass to heat): fine for training, but real heat-up times are a little longer than the app.
- The HMI "Production" and "Hot sanit" buttons in ex_hottank do nothing useful (no production pumps, no RO-side exchanger); the tasks send the trainee to Cycles. A CTRL option to hide unused buttons would be cleaner (water_art.js).
- The station project name and desc in src/projects.js contain a supplier brand name (not my file; the CLAUDE.md says company names stay out of the public repo).
- Shut-off head +1.8 % from the tangent point (W.pumpBranch q0 floor 0.3·Qbep): could use a smaller floor when the pump branch carries no flow.
