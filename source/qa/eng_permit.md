# Engineer notes: lessons `permit` and `chem` (2026-12-29)

Files: `src/learn_permit.js`, `src/learn_art_permit.js`, `src/learn_chem.js`, `src/learn_art_chem.js`. Check: `node test/t_learn.js permit` / `chem`.

## Numbers and where they were read
| Number | Source |
|---|---|
| O2 19.5 - 23.5 %, LEL 10 %, order O2 / flammable / toxic, yearly rescue practice, permit kept 1 year | OSHA 1910.146 |
| Fire watch 30 min; combustibles 35 ft | OSHA 1910.252(a)(2) |
| Fire watch 60 min (2019 edition; 30 min in 2014) | blog.ansi.org on NFPA 51B |
| CO 20 / 100 ppm, H2S 5 / 10 ppm, CO2 5000 / 15000 ppm, IPA 400, ethanol 1000, acetone 500 ppm; dust 10 / 4 mg/m3 | HSE EH40/2005 (2018 edition read; the 2020 edition was not opened) |
| CO 50 ppm, H2S ceiling 20 ppm; IDLH CO 1200, H2S 100, CO2 40000 ppm | OSHA values as listed in the NIOSH Pocket Guide |
| H2S smell lost at about 100 ppm | OSHA hydrogen sulfide page |
| Permit roles, copies, suspension, hand-back | HSE HSG250 |
| Fall: 2.0 + 1.75 + 1.8 + 1.0 = 6.55 m | SpanSet fall clearance sheet |
| Free fall 1.8 m, 8 kN, anchor 22.2 kN; trigger height 1.2 m | OSHA 1910.140, 1910.28 |
| Absorber 6 kN, opening 1.75 m | EN 355 as quoted by Petzl |
| Suspension: can be fatal in under 30 min | OSHA bulletin SHIB 03-24-2004 |
| Ladder 75 deg, 30 min, 1 m above landing | Ladder Association LA455 |
| Scaffold: 7 days (UK), each shift (OSHA 1926.451(f)(3)) | HSE, eCFR |
| Slings 6 months, cranes 12 (6 for people) | HSE LOLER page |
| Forklift driving rules | HSA Ireland leaflet |
| Shower 76 L/min, eye wash 1.5 L/min, 15 min, 10 s, 16 - 38 C, weekly | ANSI/ISEA Z358.1 summaries (oag.ca.gov, NIH) |
| Shower 60, eye wash 6 L/min | EN 15154 summary (prevor.com) |
| Cylinder shoulder colours | BCGA TIS 6 (EN 1089-3) |
| O2 effects 19.5 / 18 / 12 / 10 %, 1 L LN2 = 680 L | University of Cambridge HSD053C |
| Filter letters, UK protection factors, 1 h wear | HSE HSG53 |
| Noise 80 / 85 / 87; minus 4 dB; not below 70 dB; OSHA 90 dB table | HSE noise pages, OSHA 1910.95 |
| Flash points and LEL | NIOSH Pocket Guide, NOAA CAMEO |
| Glove type A and letters | EN ISO 374-1 summary (ATG) |
| Zones | HSE ATEX definitions |
| Burn threshold 51 C at 1 min | CENELEC Guide 29 |
| 20 min cool water | NHS |

## Simulators
- Sling: load / (n sin a); 4 legs counted as 3 (gives the EN factor 2.1 at 45 deg). Angle from the horizontal, said on screen.
- Ventilation, nitrogen leak: well-mixed dilution. Mixing factors 1 / 0.5 / 0.2 are teaching values.
- Acid dilution: integral heats of solution of H2SO4 and a linear heat capacity. The heat table is from memory of a handbook table (no open source found) and was checked against two published mixing examples (Veolia sulfuric acid sheet): 98 % at 28 C + water 20 C to 70 %: 160 C published, 154 C here; 93 % to 20 %: 41 C published, 44 C here.
- Forklift: braking 2.5 / 1.2 m/s2 are assumed, said on screen.

## Not fully confirmed
- Manual handling zones: the HSE picture has no readable text; all 20 values agree with the table on virtual-college.co.uk. Another page (mastermover.com) gives about 20 kg at knuckle height at arm length; the lower HSE figure is used.
- Arabic word for a lifting sling: written as حبل الرفع (السلنج); not confirmed with an Egyptian rigger.
- The bund rule 110 %, insurers asking for 60 min, and "5 % or 0 % LEL for hot work" are common practice, not one clause.
- Exposure bands (OEB) differ by company; the table says so.
- No ISO standard for shower flow was found: the lesson names ANSI/ISEA Z358.1 and EN 15154.
- Egyptian legal limits were not looked up; the lesson sends the reader to HSE.
