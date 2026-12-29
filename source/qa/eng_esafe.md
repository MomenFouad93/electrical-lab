# Engineer notes: electrical safety (esafe), machine safety (msafe), cases safe_*

Written 2026-12-29. Checks: `node test/t_learn.js esafe`, `msafe`, and without an id (cases). Pictures looked at in light and dark.

## Numbers and where they come from
| Number | Source | State |
|---|---|---|
| Disconnection times 0.4 / 0.2 s, 5 / 1 s, whole table | IEC 60364-4-41 table 41.1, via viox.com and electrical-installation.org (TT part) | two sources agree for TT |
| 32 A fixed / 63 A with sockets | BS 7671 411.3.2.2 (same scope as IEC 2017) flashcards | secondary source |
| RA x IΔn ≤ 50 V, 166 Ω at 300 mA, 7.7 A / 154 V example | electrical-installation.org, TT principle | ok |
| RCD 300 / 150 / 40 ms; type A up to 6 mA DC, F 10 mA, B for drives | ABB white paper 9AKK108466A8987 | ok |
| Zones: ≤ 1 kV no contact, 300 mm | ESTI 407 (quotes EN 50110-1:2013). Another maker document has the two columns swapped | 2023 edition not seen |
| Gloves 00 / 0: 500 / 1000 V, tests 2.5 / 5 kV | maker data sheet, RS docs | ok |
| 6-month retest | OSHA, labelled as OSHA in the lesson | ok |
| Tools 1000 V AC, 10 kV test | Klein Tools; 1500 V DC from the title of IEC 60900 | ok |
| APC 1 / 2: 4 / 7 kA, 0.5 s, 168 / 320 kJ; kP, kT, (a/300)² | DGUV 203-077 on arbeitssicherheit.de and dguv.de | ok, clothing choice stays with the risk assessment |
| Let-go 5 - 10 mA, 0.5 mA felt | emf-portal (5 mA), usual teaching value 10 mA | IEC table itself not seen |
| PE ≤ 0.3 Ω, 1 / 2 MΩ | EN 50699 via Sonel (page prints "0.3 mΩ", a typing error) | ok |
| Reel 720 / 3120 W | RS data sheet, 25 m, 1.25 mm² | one example, labelled so |
| Drive PE 10 mm² above 3.5 mA | SEW, EN 61800-5-1 | ok |
| CPR 100 - 120, 5 - 6 cm, 30:2 | Resuscitation Council UK 2025 | ok |
| Burn 20 min | St John Australia | ok |
| High voltage distance | sources say 6 m, 18 m, 25 m: no number printed | on purpose |
| S = K T + DDS + Z, 2000 / 1600, min 100 / 500 | Pilz, ISO 13855:2024 | ok |
| DDS 8 (d - 14), two-hand 550 mm (was 250) | Leuze and IBF agree on 550 | standard itself not seen |
| Openings and gaps | Pilz booklet, ISO 13857 / 13854 | ok |
| Interlock types 1 - 5, coding levels | ISO 14119:2024 preview | ok |
| 1.3 factor, 700 / 1100 N | Pilz white paper on guard locking | ok |
| Risk graph and PFH bands | safeli.ch and instrumentationblog.in agree | ok |
| E-stop category 0 / 1 only; PL c | controldesign.com; IDEC | ok |
| Bypass 27 %, 63 / 52 / 51 % | DGUV / IFA survey 2020 - 2022 | ok |

From trade knowledge, not looked up: leakage below 30 % of the RCD rating, 25 / 12 V AC touch limits for wet places (electrical-installation.org agrees for ELV), movable guard when opened more than about weekly (ISO 14120), monthly switching of the exhaust valve, orange wires for foreign voltage, PL d as the common level for packaging doors.

## Hand checks
C16: 0.95 x 230 / 160 = 1.37 Ω. TT 20 + 10 Ω: 230 / 30 = 7.7 A, 153 V. 5 conductors: 10 pairs. 11 mA of 30 mA = 37 %. Arc 10 kA, 0.1 s, 30 mm: 0.229 x 1.732 x 400 x 10 x 0.1 = 159 kJ. Curtain 30 mm, 235 ms, 20 mm: 1600 x 0.235 + 128 + 20 = 524 mm. Tingle case: 230 V over 50 kΩ + 1 kΩ = 4.5 mA.

## Open
- An own standard copy (EN 50110-1:2023, ISO 13855:2024) should confirm the zone and the two-hand value.
- Arabic not read by a second person.
