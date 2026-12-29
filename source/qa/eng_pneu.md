# Engineer notes: pneumatics lesson and three mechanical cases (2026-12-29)

Files: src/learn_pneu.js, src/learn_art_pneu.js, src/learn_cases_mech.js. Check: `node test/t_learn.js pneu`, then `node test/t_learn.js` for the cases.

## Numbers and where they come from
| What | Value in the app | Source / check |
|---|---|---|
| Force at 6 bar, bore 32 to 125 | 483/415 ... 7363/6881 N | calculated; equals the force table of an ISO 15552 cylinder data sheet: https://ftp.festo.com/public/PNEUMATIC/SOFTWARE_SERVICE/Documentation/2006/EN/DNC_EN.PDF |
| Ports and pilots: 12 joins 1-2, 14 joins 1-4 | valves | ISO 11727: https://standards.iteh.ai/catalog/standards/iso/9eb5850d-b2f0-4ff5-85b9-0c2fa8b498e0/iso-11727-1999 |
| 5/3 centres, single / double pilot behaviour | table, cards | https://www.festo.com/gb/en/e/blog/in-practice/pneumatic-valves-id_1517691 |
| Closed centre keeps stored energy and drifts | cards, change mode | https://industrialmonitordirect.com/blogs/knowledgebase/pneumatic-stop-category-0-vs-1-closed-center-valve-selection |
| Soft start opens at about 50 % | soft | data sheet of one type: https://ftp.festo.com/public/PNEUMATIC/SOFTWARE_SERVICE/Documentation/2021/US/MFHE3-INCH_ENUS.PDF |
| Meter-out for double acting, meter-in for single acting | fc | https://ai.motion.com/how-flow-control-will-fix-your-stuttering-pneumatic-cylinder/ |
| Suction cup formulas, factor 1.5 / 2, friction | simCup | https://www.schmalz.com/en/vacuum-knowledge/the-vacuum-system-and-its-components/system-design-calculation-example/theoretical-holding-force-of-a-suction-cup |
| Ejector best vacuum 86 to 93 % at 3.5 to 6 bar, by type | "about 85 to 90 %", "often 4 to 6 bar" | https://ftp.festo.com/public/PNEUMATIC/SOFTWARE_SERVICE/Documentation/2018/EN/VN_EN.PDF |
| Gripper safety 2 / 3 / 4 | simGrip | https://tameson.com/pages/pneumatic-gripper |
| Tube sizes, bend radius, pressure | tube | https://static.smc.eu/pdf/Tubing.pdf |
| Reed or electronic sensor | reed | https://www.festo.com/gb/en/e/blog/perspectives/cylinder-sensors-reed-or-solid-state-id_1402189 |
| Silencers clog and give back pressure | sil, case mech_cyl | https://www.hse.gov.uk/NOISE/casestudies/pneumaticex.htm |
| V-belt alignment 0.5 degree = 8.7 mm per m | case mech_belt | https://www.pumpsandsystems.com/sites/default/files/images/whitepapers/Ludeca%200912/A%20Practical%20Guide%20to%20Pulley%20Alignment.pdf |
| Too much oil = gearbox too hot | case mech_gear | https://download.sew-eurodrive.com/download/html/31981496/en-EN/25440305419.html |

## Models
- Leak: sonic hole, coefficient 0.65, 7 kW per m³/min, the same as learn_air.js. 1 mm at 6 bar = 42.6 L/min. The machine test uses exponential pressure decay.
- Air per cycle: Boyle, p + 1.013; the tubes only count p.
- Piston speed: steady balance of filling and emptying with C and b (b = 0.3 assumed), restrictions in series added as 1/C². Tube: C = 0.029 d² / sqrt(L / d^1.25 + 510). This formula was not found in a readable source; it was compared with a compressible pipe friction calculation (Fanno, smooth pipe) for 2.5 to 8 mm and 1 to 5 m and is 9 to 12 % lower. So the app calls it a teaching model.

## From general trade knowledge, not looked up in a source here
Pilot pressure 2 to 3 bar; smooth range 50 to 500 mm/s (one data sheet gives 50 mm/s or less as lowest speed); load 60 to 70 % of the force; spring takes about 10 %; vacuum 0.2 to 0.4 bar on porous carton; EU noise action values 80 / 85 dB(A) (Directive 2003/10/EC); ISO 4414 is named without clause numbers because the text was not available. Quantities in the cases are examples.
