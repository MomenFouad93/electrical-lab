/* Engineer examples, electrical (power, motors, protection, cables): a starter sized from the motor nameplate. */
(function (g) {
  const EL = g.EL;
  if (!EL.projects || !EL.projects.addEx) return;
  const E = (en, ar) => [en, ar];
  const ENG = ['Electrical engineer', 'مهندس كهرباء'];
  const W4 = { mm2: 4 }, W25 = { mm2: 2.5 }, W1 = { mm2: 1 };

  /* ---------- 1. 11 kW pump, star-delta, sized from the nameplate ----------
     Nameplate (IE3, 4 pole, 400 V Δ): In = 11000 / (√3 · 400 · 0.85 · 0.914) = 20.4 A, phase current In / √3 = 11.8 A.
     QM1 (MPCB) Ir 22 A: Ib 20.4 <= Ir 22 <= Iz 30 (4 mm², B2); it carries the whole line current, so Ir is near In (allowed 0.9-1.15 x). FR1 sits in the winding branch (after KM1, on U1 V1 W1) and is set to 11.8 A.
     Control on 24 V AC from a 400/24 V transformer, secondary fused and earthed. */
  EL.projects.addEx('ex_el_stardelta', {
    eng: ENG, icon: '⚡', view: 'panel',
    name: E('11 kW pump: star-delta starter sized from the nameplate', 'طلمبة 11 ك.وات: ستار-دلتا متظبط من لوحة الموتور'),
    desc: E('An 11 kW, 4-pole, 400 V Δ pump motor started star-delta. Everything is sized from the nameplate: the motor breaker QM1 (Ir 22 A) protects the 4 mm² feeder, the overload FR1 sits in the winding branch (U1 V1 W1) so it is set to the phase current In / √3, KT1 gives 12 s of star. The control runs on 24 V AC from TC1, tapped from the incoming feed (fuses FU1 FU2 on the primary, FU3 on the secondary, 0 V earthed). Measure with the clamp meter and compare with your own calculation.',
      'موتور طلمبة 11 ك.وات، 4 أقطاب، 400 فولت دلتا، بيقوم ستار-دلتا. كل حاجة متحسبة من لوحة الموتور: بريكر الموتور QM1 (Ir ‏22 أمبير) بيحمي كابل التغذية 4 مم²، والأوفرلود FR1 في فرع الملفات (U1 V1 W1) فبيتظبط على تيار الفاز In / √3، وKT1 بيدي 12 ثانية ستار. الكنترول على 24 فولت AC من الترانس TC1 متاخد من التغذية الداخلة (فيوزات FU1 وFU2 على الابتدائي وFU3 على الثانوي والـ0 فولت متوصل بالأرضي). قيس بالكلامب وقارن بحسابك.'),
    tasks: [
      E('Nameplate first (Part panel of M1): In = P / (√3 · U · cosφ · η) = 11000 / (1.732 × 400 × 0.85 × 0.914) = 20.4 A. FR1 carries only one winding, so set it to In / √3 = 11.8 A (it is). Run Diagnosis: no warning about FR1, QM1 or the wire sizes.',
        'ابدأ بلوحة الموتور (خانة الجهاز لـM1): In = P / (√3 × U × cosφ × η) = 11000 / (1.732 × 400 × 0.85 × 0.914) = 20.4 أمبير. FR1 بيشيل ملف واحد بس، فاضبطه على In / √3 = 11.8 أمبير (وهو مضبوط). شغّل التشخيص: مفيش تحذير على FR1 ولا QM1 ولا مقاسات السلك.'),
      E('Cable check (select a wire, Wire size): feeder 4 mm² = Iz 30 A. Rule Ib ≤ In ≤ Iz: 20.4 ≤ 22 ≤ 30, OK. Change the wire QM1:2 – KM1:1 to 1.5 mm² (Iz 16 A) and run Diagnosis: warning "In must not be above Iz". 2.5 mm² (Iz 23 A) passes on paper, but with three loaded conductors the table gives only 20 A, so 4 mm² is the safe choice. Put it back to 4 mm².',
        'مراجعة الكابل (اختار سلك، مقاس السلك): التغذية 4 مم² = تحمّل 30 أمبير. القاعدة Ib ≤ In ≤ Iz: ‏20.4 ≤ 22 ≤ 30 تمام. غيّر السلك QM1:2 – KM1:1 لـ1.5 مم² (تحمّل 16) وشغّل التشخيص: تحذير "In لازم ميزيدش عن Iz". الـ2.5 مم² (تحمّل 23) بتعدي على الورق، لكن مع 3 موصلات محمّلة الجدول بيدي 20 أمبير بس، فالـ4 مم² هو الأمان. رجّعه 4 مم².'),
      E('Press SB2. In star the clamp on wire U1 reads about 40 A at the first moment: a direct start would take about 5.8 x 20.4 = 118 A, star takes one third (each winding gets 230 V instead of 400 V). The current falls to about 5 A as the pump comes up to speed.',
        'دوس SB2. في الستار الكلامب على سلك U1 بيقرا حوالي 40 أمبير في أول لحظة: التشغيل المباشر كان هياخد حوالي 5.8 × 20.4 = 118 أمبير، والستار بياخد التلت (كل ملف بياخد 230 بدل 400). التيار بينزل لحوالي 5 أمبير لما الطلمبة توصل سرعتها.'),
      E('After 12 s KT1 changes to delta. Clamp the feeder (QM1 output, L1): about 13.8 A, not 20.4 A, because this pump loads the motor to only about 60 %. Clamp wire U1 (one winding): about 8 A = 13.8 / 1.73. At full load they would be 20.4 A and 11.8 A. FR1 is set from the nameplate (11.8 A), never from what the clamp reads today.',
        'بعد 12 ثانية KT1 بيحوّل دلتا. حط الكلامب على التغذية (خرج QM1، ‏L1): حوالي 13.8 أمبير مش 20.4، لأن الطلمبة دي بتحمّل الموتور حوالي 60% بس. وعلى سلك U1 (ملف واحد): حوالي 8 أمبير = 13.8 ÷ 1.73. على الحمل الكامل هيبقوا 20.4 و11.8. الـFR1 بيتظبط من لوحة الموتور (11.8)، مش من قراية الكلامب النهارده.'),
      E('Common mistake: set FR1 to 20.4 A (the line current) and run Diagnosis. Expect the warning that FR1 is above 1.15 x 11.8 = 13.6 A: the windings can overheat without a trip. Put it back to 11.8 A.',
        'غلطة مشهورة: اضبط FR1 على 20.4 (تيار الخط) وشغّل التشخيص. هتلاقي تحذير إن FR1 أعلى من 1.15 × 11.8 = 13.6 أمبير: الملفات ممكن تسخن من غير ما يفصل. رجّعه 11.8.'),
      E('Star time too short: stop, set KT1 to 2 s and start again. The pump is only at about 30 % speed when it goes to delta, so the clamp on L1 jumps to about 90 A (4.4 x In) instead of about 19 A with 12 s. Put KT1 back to 12 s.',
        'زمن ستار قصير: وقّف، اضبط KT1 على 2 ثانية وشغّل تاني. الطلمبة بتكون على حوالي 30% من سرعتها لما تحوّل دلتا، فالكلامب على L1 بينط لحوالي 90 أمبير (4.4 أضعاف In) بدل حوالي 19 أمبير مع الـ12 ثانية. رجّع KT1 على 12 ثانية.'),
      E('Seized pump: give M1 the fault "Rotor seized" and press SB2. In star each winding takes about 40 A (3.4 x 11.8 A), in delta about 68 A (5.8 x 11.8 A). FR1 (class 10) trips about 23 s after the start (12 s of star, then about 11 s in delta), KM1 drops out and HL2 goes off. The feeder warms up (about 120 A on 4 mm²: "Wire overloaded" warning) but no wire burns: the protection clears it first because its setting is below the wire Iz.',
        'طلمبة محشورة: ادّي M1 العطل "الموتور محبوس" ودوس SB2. في الستار كل ملف بياخد حوالي 40 أمبير (3.4 × 11.8)، وفي الدلتا حوالي 68 أمبير (5.8 × 11.8). FR1 (كلاس 10) بيفصل بعد حوالي 23 ثانية من التشغيل (12 ثانية ستار وبعدها حوالي 11 في الدلتا)، وKM1 بيفصل وHL2 تطفي. كابل التغذية بيسخن (حوالي 120 أمبير على 4 مم²: تحذير "السلك عليه حمل زيادة") لكن ولا سلك بيتحرق: الحماية بتفصل الأول لأن ضبطها أقل من تحمّل السلك.'),
      E('Control transformer: with the motor running clamp the secondary of TC1 (about 0.7 A at 24 V = 16 VA for KM1, KM3, KT1 and HL2) and the primary (about 0.065 A at 400 V = (8 VA no-load + 16 VA / 0.9) / 400 V). Then think: why is TC1 S2 (0 V) wired to PE? (An earth fault on the 24 V side then blows FU3 instead of starting the motor by itself, IEC 60204-1 §9.4.3.)',
        'ترانس الكنترول: والموتور شغال قيس ثانوي TC1 (حوالي 0.7 أمبير على 24 فولت = 16 فولت أمبير لـKM1 وKM3 وKT1 وHL2) والابتدائي (حوالي 0.065 أمبير على 400 فولت = (8 فولت أمبير بدون حمل + 16 ÷ 0.9) ÷ 400). وفكّر: ليه S2 بتاع TC1 (الـ0 فولت) متوصل بالأرضي؟ (لأن أي قصر للأرضي في دايرة الـ24 فولت بيضرب FU3 بدل ما يشغّل الموتور لوحده، IEC 60204-1 بند 9.4.3.)'),
    ],
    circuit: {
      parts: [
        ['G1', 'SRC3', 40, 20], ['QM1', 'MPCB', 40, 150, { set: 22 }],
        ['KM1', 'CONT3', 40, 320, { coil: '24VAC' }],
        ['FR1', 'OL', 40, 590, { set: 11.8, cls: 10 }],
        ['KM3', 'CONT3', 340, 590, { coil: '24VAC' }],
        ['KM2', 'CONT3', 340, 860, { coil: '24VAC' }],
        ['M1', 'MOT3', 30, 860, { kw: 11, poles: 4, volt: '400D', conn: '6wire', load: 0.6 }],
        ['FU1', 'FUSE', 660, 150, { rating: 2 }], ['FU2', 'FUSE', 760, 150, { rating: 2 }],
        ['TC1', 'TRAFO', 660, 290, { pri: 400, sec: 24 }], ['FU3', 'FUSE', 660, 450, { rating: 4 }],
        ['SB1', 'PB_NC', 720, 450], ['SB2', 'PB_NO', 800, 450],
        ['KT1', 'SDT', 660, 590, { time: 12 }],
        ['HL1', 'LAMP', 860, 600, { volt: '24VAC', color: 'amber' }], ['HL2', 'LAMP', 950, 600, { volt: '24VAC', color: 'green' }],
      ],
      wires: [
        // power: feeder 4 mm², motor wires 4 mm² (the delta contactor KM3 is fed from the line side, before FR1)
        ['G1.L1', 'QM1.1', W4], ['G1.L2', 'QM1.3', W4], ['G1.L3', 'QM1.5', W4],
        ['QM1.2', 'KM1.1', W4], ['QM1.4', 'KM1.3', W4], ['QM1.6', 'KM1.5', W4],
        ['KM1.2', 'FR1.1', W4], ['KM1.4', 'FR1.3', W4], ['KM1.6', 'FR1.5', W4],
        ['FR1.2', 'M1.U1', W4], ['FR1.4', 'M1.V1', W4], ['FR1.6', 'M1.W1', W4],
        ['KM1.2', 'KM3.1', W4], ['KM1.4', 'KM3.3', W4], ['KM1.6', 'KM3.5', W4],
        ['KM3.2', 'M1.W2', W4], ['KM3.4', 'M1.U2', W4], ['KM3.6', 'M1.V2', W4],
        ['KM2.1', 'M1.W2', W4], ['KM2.3', 'M1.U2', W4], ['KM2.5', 'M1.V2', W4],
        ['KM2.2', 'KM2.4', W25], ['KM2.4', 'KM2.6', W25],
        ['G1.PE', 'M1.PE', W4],
        // control transformer 400 / 24 V, tapped from the incoming feed: both primary lines fused, secondary fused, 0 V earthed
        ['G1.L1', 'FU1.1', W1], ['G1.L2', 'FU2.1', W1], ['FU1.2', 'TC1.P1', W1], ['FU2.2', 'TC1.P2', W1],
        ['TC1.S1', 'FU3.1'], ['TC1.S2', 'G1.PE'],
        ['FU3.2', 'FR1.95'], ['FR1.96', 'SB1.1'], ['SB1.2', 'SB2.3'], ['SB1.2', 'KM1.13'],
        ['SB2.4', 'KM1.14'], ['SB2.4', 'KM1.A1'], ['SB2.4', 'KT1.A1'], ['SB2.4', 'KT1.17'], ['SB2.4', 'KT1.27'],
        ['KT1.18', 'KM3.31'], ['KM3.32', 'KM2.A1'],
        ['KT1.28', 'KM2.31'], ['KM2.32', 'KM3.A1'],
        ['KM1.A2', 'TC1.S2'], ['KM2.A2', 'TC1.S2'], ['KM3.A2', 'TC1.S2'], ['KT1.A2', 'TC1.S2'],
        ['SB2.4', 'KM2.13'], ['KM2.14', 'HL1.X1'], ['HL1.X2', 'TC1.S2'],
        ['SB2.4', 'KM3.13'], ['KM3.14', 'HL2.X1'], ['HL2.X2', 'TC1.S2'],
      ],
      on: ['QM1'],
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
