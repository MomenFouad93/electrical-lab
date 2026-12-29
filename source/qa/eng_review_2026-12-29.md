# Independent HSE and maintenance review, 2026-12-29

Read in both languages: learn_esafe, learn_msafe, learn_permit, learn_chem, learn_pneu, learn_cases_safe, learn_cases_mech, ui/mech_tools.
"Practice" in the source column = reviewer's trade knowledge, no document opened.

## Changes
| File, place | Was | Now | Why | Source |
|---|---|---|---|---|
| chem, dose, "Tank steams after filling" | "let the mixer run" although one cause is "mixer off" | Running: leave on. Standing: do not start, call the supervisor | Starting it mixes the acid layer at once and the tank can throw acid | AIChE Process Safety Beacon 11/2023 and 8/2018 (general agitator restart, no acid example) |
| chem, eye splash and shower | 15 min; nothing on dry powder | 15 min is the least, caustic until medical help takes over; brush dry powder off first | Alkali needs much longer | ASE eye sheet; healthdirect.gov.au (20 min, brush powder off) |
| chem, cylinder change | "Look into the outlet" | Check from the side, face never in front | 200 bar outlet | Practice |
| chem, oxygen specs and table | "Nobody enters" stood only at 18 % | Stands at 19.5 % | Could be read as entry allowed between 18 and 19.5 % | OSHA 1910.146 limit |
| permit, gas test and tank entry | Only 19.5 % as limit | Below 20.9 % find the reason first | 0.9 % less oxygen can be about 4 % of another gas | ishn.com article 102912; calculated 0.9 / 20.9 |
| permit, tank entry | Meter only before entry | Meter goes in and measures all the time | Air changes during work | OSHA 4490 (before and during entry) |
| permit, tank ventilation | Any fan | Explosion-proof and earthed if vapour is possible | Ignition source | OSHA shipyard eTool, ventilation |
| permit, hot work (run, step, closing) | Closing text implied sprinklers were switched off | Sprinklers stay in service, only nearest heads covered | No fire protection during hot work | GSA hot work precautions; Univ. of Michigan permit 2025 |
| esafe, RCD keeps tripping | Insulation test without isolation | Isolate, lock, prove dead; discharge after the test | Missing isolation | Practice; same rule as the LOTO lesson |
| esafe, proving dead at a drive | DC terminals measured with no wait | Wait the label time, often 5 to 15 min, then measure | Charged capacitors | SEW manual (10 min); LOTO and motors lessons |
| esafe, work beside live circuits | No PPE at the prove-dead step | Gloves and visor | Neighbours are live | Practice; the next step already said "still in gloves" |
| msafe, finger in a stopped belt | Slacken and turn by hand | Emergency stop, isolate and lock first | Start-up with a hand in the nip | Practice |
| msafe, after changing a safety part | Wires opened, no isolation named | Panel isolated and proved dead for each wire | Live panel | Practice |
| pneu, cylinder fault | English "Hold the rod at one end with air on" (Arabic said "leave it") | Let it stand, guards closed, hands out | English could be read as holding by hand | Language check |
| pneu, sensor setting | By hand or override, sensor fixed at the same time | Air locked out, cylinder empty, 24 V only; no override with a hand inside | Rod moves at full force | Practice |
| pneu, test without silencer | Ear protection | Also eyes, nobody in front of the port, isolate before the new one | Oil and dirt from the open port | Practice |
| pneu, quiz on the clamp valve | 3/2 with spring clamp was also a right answer | Question says "double acting clamp" | Two right answers | The lesson's own clamp text |
| cases_mech, LOTO finding and gearbox fix | "Nothing hot, safe to open" with oil at 92 C | Hot parts still need time to cool; drain when locked and cool | Burn | Contradiction inside the case |
| mech_tools, bearing fault | Zone B "fit for long running" with no comment | Do not judge a bearing by the zone alone | Overall is 2.75 mm/s = zone B in the simulation | Calculated |

learn_cases_safe.js: nothing changed.

## Checked and right
- Every simulator `out` run at one to three points and compared by hand, among them: Zs 1.38 ohm / 158 A, TT 7.7 A / 153 V, arc 159 kJ, curtain 524 and 400 mm, sling 577 and 1000 kg, fall 5.05 m, purge 20.7 % after 15 min, acid to 10 % 43 C and to 50 % 126 C, IPA 131 % LEL, noise 400 %, cylinder 1178 / 990 N, leak 10.65 L/min.
- Alignment: offset, angle and both foot corrections with signs bring three test positions to zero; drawing direction agrees.
- Vibration: outer race 3.064x, inner race 4.936x, 100 Hz = 4.054x. Group 2 rigid zones 1.4 / 2.8 / 4.5 agree with vibromera.eu (2022 edition).
- Quiz answers read one by one; only the clamp question had a second right answer.
- Two-hand 550 mm (was 250): IBF Solutions. Curtain K 2000 / 1600, minimum 100 / 500 mm: Pilz.
- Machinery Regulation date 20 January 2027: Law Society of Ireland, May 2026.

## Still uncertain
- ISO 20816-3 has a second edition (October 2026). The preview lists new group 3 zones and removed trip advice, but shows no values for group 2: compare with the full text.
- Shaft alignment table by speed: matches the usual table from trade knowledge; no readable source was found.
- EN 50110-1:2023, ISO 13855:2024 (door terms, 8 (d - 14)) and ISO 14119 (700 / 1100 N) not seen in the original.
- Four-leg slings counted as three legs: for a stiff load only two legs may carry; the site lifting rule decides.
- Fall simulator says "the rope stops you" also when the free fall is above 1.8 m; the free fall line is red then.
- Egyptian legal limits, the voltage allowed for lamps in tanks and the site rescue arrangements: HSE department.
- Arabic checked for meaning by the reviewer, not by a native technician.
