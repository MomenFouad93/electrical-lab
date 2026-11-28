/* Engineer examples, PLC and automation: S7-1200 style CPU programs a technician meets on site. */
(function (g) {
  const EL = g.EL;
  if (!EL.projects || !EL.projects.addEx) return;
  const E = (en, ar) => [en, ar];
  const ENG = ['PLC / automation engineer', 'مهندس PLC وأوتوميشن'];
  const NO = (a) => ({ t: 'NO', a }), NC = (a) => ({ t: 'NC', a }), P = (a) => ({ t: 'P', a }), CMP = (a, op, b) => ({ t: 'CMP', op, a, b }), PAR = (...br) => ({ t: 'PAR', br });
  const COIL = (a) => ({ t: 'COIL', a }), SET = (a) => ({ t: 'SET', a }), RST = (a) => ({ t: 'RST', a });

  /* ---------- 1. Tank level: 4-20 mA transmitter on a 0-10 V input, live zero, hysteresis, wire break ---------- */
  EL.projects.addEx('ex_plc_level', {
    eng: ENG, icon: '📶', view: 'all',
    name: E('Tank level: 4-20 mA, scaling and hysteresis (S7-1200)', 'مستوى تانك: 4-20 ملي والتحويل والهيسترسيس (S7-1200)'),
    desc: E('A pump fills a 200 L tank that a consumer valve empties. The 2-wire level transmitter B1 (4-20 mA) is read by the 0-10 V input AI0 through a 500 Ω shunt R1, so 4-20 mA becomes 2-10 V. The ladder scales it with a live zero (SCALE -25..100 %), runs the pump between 30 % and 80 % (hysteresis), catches a broken loop below 3.6 mA, and has a hard-wired high-high float and overload. After a power cut nothing restarts until Start.', 'طلمبة بتملا تانك 200 لتر ومحبس استهلاك بيفضيه. ترانسميتر المستوى B1 (2 سلك 4-20 ملي) بيتقري على مدخل 0-10 فولت AI0 من خلال مقاومة 500 أوم R1، فالـ4-20 ملي بتبقى 2-10 فولت. اللادر بيحوّلها بصفر حي (SCALE من -25 لـ100%)، ويشغل الطلمبة بين 30% و80% (هيسترسيس)، ويمسك قطع اللوب تحت 3.6 ملي، وفيه عوامة high-high وأوفرلود متوصلين سلك. بعد قطع الكهربا مفيش حاجة بتشتغل لوحدها غير لما تدوس Start.'),
    tasks: [
      E('Switch on Q1 and F1, press S1 (Start). Hand calc at 50 %: I = 4 + 16 × 0.5 = 12 mA; AI0 = 12 mA × 497.5 Ω (500 Ω parallel to the 100 kΩ input) = 5.97 V; IW64 = 5.97 / 10 × 27648 = 16506; MW10 = -25 + 16506 / 27648 × 125 = 49.6 → 50 %. Measure AI0 to M with the meter and compare with the watch table.', 'شغّل Q1 وF1 ودوس S1 (Start). حساب باليد عند 50%: التيار = 4 + 16 × 0.5 = 12 ملي؛ AI0 = 12 ملي × 497.5 أوم (500 أوم على التوازي مع 100 كيلو بتاعة المدخل) = 5.97 فولت؛ IW64 = 5.97 / 10 × 27648 = 16506؛ MW10 = -25 + 16506 / 27648 × 125 = 49.6 → 50%. قيس AI0 مع M بالميتر وقارن بجدول المراقبة.'),
      E('Why -25..100 in SCALE? 4 mA = 2 V = 5530 counts must be 0 %: (100 - lo) × 5530 / 27648 = -lo gives lo = -25. At 20 mA the display shows 99 %, not 100 %: the 100 kΩ input in parallel makes the shunt 497.5 Ω (0.5 % low). What shunt value would give exactly 10 V?', 'ليه -25 لـ100 في SCALE؟ 4 ملي = 2 فولت = 5530 عدّة لازم تبقى 0%: (100 - lo) × 5530 / 27648 = -lo يعني lo = -25. عند 20 ملي الشاشة بتقول 99% مش 100%: المدخل 100 كيلو على التوازي بيخلي المقاومة 497.5 أوم (0.5% أقل). أنهي مقاومة تدي 10 فولت بالظبط؟'),
      E('Hysteresis: let it run. The pump starts at 30 % or below and stops at 80 % or above; between them it keeps what it was doing (SET / RESET of M0.2). Write down the start and stop levels: expect MW10 = 30 % and 80 %, while the tank drawing shows about 30.8 % and 80.1 % (the shunt reads 0.5 % low and MW10 is rounded to whole %). What happens to the contactor if start and stop were the same level?', 'الهيسترسيس: سيبه شغال. الطلمبة بتبدأ عند 30% أو أقل وبتقف عند 80% أو أكتر؛ وما بينهم بتفضل على حالها (SET / RESET لـM0.2). اكتب مستوى البداية والوقوف: المتوقع MW10 = 30% و80%، والتانك في الرسمة بيبان حوالي 30.8% و80.1% (المقاومة بتقرا أقل 0.5% وMW10 متقرّب لرقم صحيح). إيه اللي يحصل للكونتاكتور لو البداية والوقوف على نفس المستوى؟'),
      E('Broken loop: give B1 the fault "Dead (0 mA)". 0 mA reads -25 %: without the check the pump would see "tank empty" and fill until LSHH. Expect: MW10 = -25, after 1 s the fault latches (M0.1), the pump stops and H2 lights. Then try "Stuck at 3.8 mA": MW10 = -1 %, no fault (NAMUR NE 43: only below 3.6 mA is a failure).', 'قطع اللوب: ادّي B1 عطل "ميت (0 ملي)". 0 ملي بتتقري -25%: من غير الفحص الطلمبة هتفتكر "التانك فاضي" وتملا لحد LSHH. المتوقع: MW10 = -25، وبعد ثانية العطل يتمسك (M0.1)، والطلمبة تقف وH2 تنوّر. بعدين جرّب "ثابت على 3.8 ملي": MW10 = -1%، مفيش عطل (NAMUR NE 43: تحت 3.6 ملي بس يبقى عطل).'),
      E('Repair B1 (fault None), press S1 once: the fault resets (H2 off). Press S1 again: the pump runs again. Why two presses? Read networks 4 and 6 in the ladder.', 'صلّح B1 (العطل سليم)، ودوس S1 مرة: العطل يتمسح (H2 تطفى). دوس S1 تاني: الطلمبة ترجع تشتغل. ليه ضغطتين؟ اقرا نتورك 4 و6 في اللادر.'),
      E('Power cut: with the pump running switch F1 off for 2 s and on again. Expect: the CPU makes a warm restart, the M bits are cleared, the pump stays off and H1 is off until you press S1 (no unexpected restart, IEC 60204-1).', 'قطع الكهربا: والطلمبة شغالة اقفل F1 ثانيتين وارجع شغّله. المتوقع: الـCPU بيعمل warm restart، بتات M بتتمسح، والطلمبة تفضل واقفة وH1 مطفية لحد ما تدوس S1 (مفيش تشغيل مفاجئ، IEC 60204-1).'),
      E('Hard-wired protection: close V1 and set the pump running from a low level. If the PLC kept the pump on, the float LSHH1 (NC, wired to I0.3) opens at 95 %; here the program stops it at 80 %. Give LSHH1 a broken wire (delete the wire to I0.3): the fault latches at once (fail-safe NC).', 'الحماية بالسلك: اقفل V1 وخلي الطلمبة تشتغل من مستوى واطي. لو الـPLC فضل مشغل الطلمبة، العوامة LSHH1 (NC على I0.3) بتفتح عند 95%؛ هنا البرنامج بيوقفها عند 80%. اقطع سلك LSHH1 (امسح السلك على I0.3): العطل بيتمسك على طول (NC أمان).'),
      E('Programming tab: press "S7-1200 code". Find NORM_X / SCALE_X with MIN -25.0 and the R_TRIG of the Start button. Download the tag table: MW10 is an Int at %MW10.', 'تاب البرمجة: دوس "S7-1200 code". دوّر على NORM_X / SCALE_X بـMIN -25.0 وعلى R_TRIG بتاع زرار Start. نزّل جدول التاجات: MW10 نوعه Int على %MW10.'),
    ],
    circuit: {
      parts: [
        ['G1', 'SRC3', 40, 0], ['Q1', 'MCB3', 40, 140, { rating: 6, curve: 'C' }], ['KM1', 'CONT3', 30, 300, { coil: '24VDC' }],
        ['F2', 'OL', 40, 560, { set: 3.2 }], ['M1', 'MOT3', 40, 760, { kw: 1.5, conn: 'delta', load: 0.6 }],
        ['F1', 'MCB1', 360, 140, { rating: 6 }], ['G2', 'PSU', 460, 140],
        ['KF1', 'S7CPU', 560, 520],
        ['S1', 'PB_NO', 600, 360], ['S2', 'PB_NC', 650, 360], ['LSHH1', 'FLOAT', 720, 360],
        ['B1', 'TX', 860, 300, { proc: 40 }], ['R1', 'RES', 980, 330, { r: 500 }],
        ['H1', 'LAMP', 760, 780, { volt: '24VDC', color: 'green' }], ['H2', 'LAMP', 820, 780, { volt: '24VDC', color: 'red' }], ['H3', 'LAMP', 880, 780, { volt: '24VDC', color: 'amber' }],
      ],
      wires: [
        ['G1.L1', 'Q1.1'], ['G1.L2', 'Q1.3'], ['G1.L3', 'Q1.5'],
        ['Q1.2', 'KM1.1'], ['Q1.4', 'KM1.3'], ['Q1.6', 'KM1.5'], ['KM1.2', 'F2.1'], ['KM1.4', 'F2.3'], ['KM1.6', 'F2.5'],
        ['F2.2', 'M1.U1'], ['F2.4', 'M1.V1'], ['F2.6', 'M1.W1'], ['G1.PE', 'M1.PE'],
        ['G1.L1', 'F1.1'], ['F1.2', 'G2.L'], ['G1.N', 'G2.N'], ['G1.PE', 'G2.PE'],
        ['G2.pos', 'KF1.LP'], ['G2.neg', 'KF1.M'],
        ['G2.pos', 'S1.3'], ['S1.4', 'KF1.I0'], ['G2.pos', 'S2.1'], ['S2.2', 'KF1.I1'],
        ['G2.pos', 'LSHH1.11'], ['LSHH1.12', 'KF1.I3'],
        ['G2.pos', 'F2.97'], ['F2.98', 'KF1.I4'], ['G2.pos', 'KM1.13'], ['KM1.14', 'KF1.I5'],
        // 2-wire loop: +24 V -> B1 -> AI0, shunt R1 from AI0 to M (4-20 mA -> 2-10 V)
        ['G2.pos', 'B1.pos'], ['B1.neg', 'KF1.AI0'], ['KF1.AI0', 'R1.A'], ['R1.B', 'G2.neg'],
        ['KF1.Q0', 'F2.95'], ['F2.96', 'KM1.A1'], ['KM1.A2', 'G2.neg'],
        ['KF1.Q1', 'H1.X1'], ['H1.X2', 'G2.neg'], ['KF1.Q2', 'H2.X1'], ['H2.X2', 'G2.neg'], ['KF1.Q3', 'H3.X1'], ['H3.X2', 'G2.neg'],
      ],
      on: [],
    },
    plant: {
      units: [
        ['S0', 'SUPPLY', 0, 400, { bar: 0.05, temp: 20 }],
        ['P1', 'PUMP', 150, 354, { motor: 'M1', head: 12, qmax: 150, flip: true }],
        ['T1', 'TANK', 420, 80, { vol: 200, hgt: 1.2, lvl0: 40, lt: 'B1', sw: [{ n: 'LSHH1', l: 95, t: 'LSHH1' }] }],
        ['V1', 'VALVE', 660, 258, { open: true, kv: 400 }],
        ['D1', 'DRAIN', 800, 278],
      ],
      pipes: [['S0.out', 'P1.in'], ['P1.out', 'T1.inA'], ['T1.out1', 'V1.a'], ['V1.b', 'D1.in']],
    },
    plc: 'KF1',
    ladder: {
      sym: { 'I0.0': 'Start S1', 'I0.1': 'Stop S2 (NC)', 'I0.3': 'LSHH1 OK (NC)', 'I0.4': 'Overload F2', 'I0.5': 'KM1 feedback', 'IW64': 'LT1 raw', 'MW10': 'Level %',
        'M0.0': 'Automatic', 'M0.1': 'Fault latched', 'M0.2': 'Fill demand', 'Q0.0': 'Pump KM1', 'Q0.1': 'Running H1', 'Q0.2': 'Fault H2', 'Q0.3': 'High level H3', 'T1': 'Loop break delay', 'T2': 'KM1 check' },
      nets: [
        { c: '4-20 mA on 0-10 V via 500 ohm = 2-10 V. Live zero: 0-27648 = -25..100 %, so 4 mA = 0 %', s: [], o: [{ t: 'SCALE', in: 'IW64', lo: -25, hi: 100, out: 'MW10' }] },
        { c: 'Loop broken or transmitter dead: below -3 % (about 3.6 mA, NAMUR NE 43) for 1 s', s: [CMP('MW10', '<', '-3')], o: [{ t: 'TON', a: 'T1', pt: 1 }] },
        { c: 'KM1 must confirm within 1 s after Q0.0 (coil, overload contact or wiring)', s: [NO('Q0.0'), NC('I0.5')], o: [{ t: 'TON', a: 'T2', pt: 1 }] },
        { c: 'Latch a fault: LSHH1 open (high-high or broken wire), overload, KM1 check, loop break', s: [PAR([NC('I0.3')], [NO('I0.4')], [NO('T2')], [NO('T1')])], o: [SET('M0.1')] },
        { c: 'Automatic: Start (rising edge) latches it, Stop or a fault drops it', s: [PAR([P('I0.0')], [NO('M0.0')]), NO('I0.1'), NC('M0.1')], o: [COIL('M0.0')] },
        { c: 'Start resets the fault once every cause is gone (a second press starts)', s: [P('I0.0'), NO('I0.3'), NC('I0.4'), CMP('MW10', '>=', '-3')], o: [RST('M0.1')] },
        { c: 'Hysteresis: demand ON at 30 % or below', s: [CMP('MW10', '<=', '30')], o: [SET('M0.2')] },
        { c: 'Hysteresis: demand OFF at 80 % or above', s: [CMP('MW10', '>=', '80')], o: [RST('M0.2')] },
        { c: 'Pump', s: [NO('M0.0'), NO('M0.2'), NC('M0.1')], o: [COIL('Q0.0')] },
        { c: 'Running lamp from the KM1 auxiliary contact (what really happens)', s: [NO('I0.5')], o: [COIL('Q0.1')] },
        { c: 'Fault lamp', s: [NO('M0.1')], o: [COIL('Q0.2')] },
        { c: 'High level warning at 90 %', s: [CMP('MW10', '>=', '90')], o: [COIL('Q0.3')] },
      ],
    },
  });
  /* ---------- 2. Duty / standby pumps: run-time equalisation, changeover on fault, retentive run time ---------- */
  EL.projects.addEx('ex_plc_duty', {
    eng: ENG, icon: '🔁', view: 'panel',
    name: E('Duty / standby pumps: alternation and changeover (S7-1200)', 'طلمبتين دوتي / ستاندباي: تبادل وتحويل عند العطل (S7-1200)'),
    desc: E('Two identical 1.5 kW pumps, one duty and one standby, run on a demand signal (S3, like a pressure switch). On each new demand the CPU picks the pump with less run time, so both wear the same. If the running pump trips (overload) or its contactor does not confirm, the standby takes over at once and the fault lamp lights. The run time is counted in seconds in retentive memory, so a power cut does not lose it.', 'طلمبتين زي بعض 1.5 كيلووات، واحدة شغالة وواحدة احتياطي، بيشتغلوا على إشارة طلب (S3، زي بريشر سويتش). مع كل طلب جديد الـCPU بيختار الطلمبة اللي ساعات تشغيلها أقل، عشان الاتنين يستهلكوا زي بعض. لو الطلمبة الشغالة فصلت (أوفرلود) أو الكونتاكتور بتاعها ما أكدش، الاحتياطي بيستلم على طول ولمبة العطل بتنوّر. وقت التشغيل بيتعد بالثواني في ذاكرة ريتين، فقطع الكهربا مش بيضيّعه.'),
    tasks: [
      E('Switch on Q1, Q2 and F1, press S1 (Start), turn S3 (Demand) on. Both run times are 0 and 0 <= 0, so P1 (KM1, H1) starts.', 'شغّل Q1 وQ2 وF1، ودوس S1 (Start)، ولف S3 (الطلب) على تشغيل. وقت التشغيل للاتنين 0، و0 <= 0، فالطلمبة P1 (KM1 وH1) هي اللي تبدأ.'),
      E('Let P1 run 60 s and read MW0 in the watch table. Expect 57, not 60: the 1 s timer resets itself one scan later, so one count takes 1 s + 50 ms (60 / 1.05 = 57). On a real CPU count with the 1 Hz clock memory bit (rising edge) and the error is gone.', 'سيب P1 شغالة 60 ثانية واقرا MW0 في جدول المراقبة. المتوقع 57 مش 60: التايمر بتاع الثانية بيعمل ريست لنفسه بعد سكان، فكل عدّة بتاخد ثانية + 50 ملي ثانية (60 / 1.05 = 57). في CPU حقيقي عدّ بـبت الـclock memory بتاع 1 هرتز (rising edge) والغلط يختفي.'),
      E('Turn S3 off, then on again. MW0 = 57 > MW2 = 0, so this time P2 (KM2, H2) starts. Run it 60 s (MW2 = 57), then a new demand starts P1 again (57 <= 57).', 'اقفل S3 وافتحه تاني. MW0 = 57 أكبر من MW2 = 0، فالمرة دي P2 (KM2 وH2) هي اللي تبدأ. شغّلها 60 ثانية (MW2 = 57)، وبعدين طلب جديد يرجّع P1 (57 <= 57).'),
      E('Changeover on overload: while P1 runs give M1 the fault "Rotor seized". The locked rotor draws about 19 A, 6 x the 3.2 A setting of F2: a class 10 overload trips in about 10 s and 97-98 closes I0.3. Expect within one scan: KM1 off, KM2 on, H3 (fault) on. Clear the fault, reset F2 (click it), press S1: H3 goes off. Why are Q1 / Q2 10 A? A 6 A MCB trips first on 19 A, and the PLC sees nothing (no auxiliary contact): on site use an MPCB with an aux contact on an input.', 'تحويل عند الأوفرلود: وP1 شغالة ادّي M1 عطل "الموتور محبوس". الروتور المحبوس بيسحب حوالي 19 أمبير، يعني 6 مرات ضبط F2 (3.2 أمبير): أوفرلود كلاس 10 بيفصل في حوالي 10 ثواني، و97-98 بيقفل على I0.3. المتوقع خلال سكان واحد: KM1 يفصل وKM2 يلقط وH3 (عطل) تنوّر. شيل العطل واعمل ريست لـF2 (اضغط عليه) ودوس S1: H3 تطفى. ليه Q1 / Q2 بـ10 أمبير؟ الـMCB بتاع 6 أمبير بيفصل الأول على 19 أمبير، والـPLC مش بيحس بحاجة (مفيش كونتاكت مساعد): في الموقع استخدم MPCB بكونتاكت مساعد على مدخل.'),
      E('Changeover on a dead contactor: give KM1 the fault "Coil open circuit" and start a new demand with P1 as lead. Q0.0 is on but KM1 13-14 never confirms: after 1 s (T3) P1 is faulted and P2 starts, about 1 s after the demand.', 'تحويل عند كونتاكتور ميت: ادّي KM1 عطل "الكويل مقطوع" وابدأ طلب جديد وP1 عليها الدور. Q0.0 شغال لكن 13-14 بتاع KM1 مش بيأكد أبدا: بعد ثانية (T3) P1 تتعلّم عطل وP2 تبدأ، حوالي ثانية بعد الطلب.'),
      E('Power cut: switch F1 off for 2 s and on again. The run times MW0 / MW2 stay (retentive MB0-MB3, like the S7-1200 Retain setting); Automatic M10.0 is cleared, so no pump starts until you press S1.', 'قطع الكهربا: اقفل F1 ثانيتين وارجع شغّله. أوقات التشغيل MW0 / MW2 بتفضل (ريتين MB0-MB3 زي إعداد Retain في الـS7-1200)؛ وبت الأوتوماتيك M10.0 بيتمسح، فمفيش طلمبة تشتغل غير لما تدوس S1.'),
      E('Programming tab, "S7-1200 code" and "TIA Portal": find the conversion note about Retain (memory bytes from MB0 = 4) and the CTU-free run-time count with ADD. Why is Int (max 32767 s = 9 h) too small for real run hours, and what would you use (DInt, or count hours)?', 'تاب البرمجة، "S7-1200 code" و"TIA Portal": دوّر على ملاحظة الـRetain (memory bytes from MB0 = 4) وعلى عدّ وقت التشغيل بـADD. ليه الـInt (أقصاه 32767 ثانية = 9 ساعات) صغير على ساعات التشغيل الحقيقية، وتستخدم إيه بداله (DInt، أو تعد ساعات)؟'),
    ],
    circuit: {
      parts: [
        ['G1', 'SRC3', 40, 0],
        ['Q1', 'MCB3', 40, 140, { rating: 10, curve: 'C' }], ['KM1', 'CONT3', 30, 300, { coil: '24VDC' }], ['F2', 'OL', 40, 560, { set: 3.2 }], ['M1', 'MOT3', 40, 760, { kw: 1.5, conn: 'delta', load: 0.6 }],
        ['Q2', 'MCB3', 300, 140, { rating: 10, curve: 'C' }], ['KM2', 'CONT3', 290, 300, { coil: '24VDC' }], ['F3', 'OL', 300, 560, { set: 3.2 }], ['M2', 'MOT3', 300, 760, { kw: 1.5, conn: 'delta', load: 0.6 }],
        ['F1', 'MCB1', 580, 140, { rating: 6 }], ['G2', 'PSU', 680, 140],
        ['KF1', 'S7CPU', 620, 520],
        ['S1', 'PB_NO', 660, 360], ['S2', 'PB_NC', 710, 360], ['S3', 'SEL2', 760, 360],
        ['H1', 'LAMP', 820, 780, { volt: '24VDC', color: 'green' }], ['H2', 'LAMP', 880, 780, { volt: '24VDC', color: 'green' }], ['H3', 'LAMP', 940, 780, { volt: '24VDC', color: 'red' }],
      ],
      wires: [
        ['G1.L1', 'Q1.1'], ['G1.L2', 'Q1.3'], ['G1.L3', 'Q1.5'], ['G1.L1', 'Q2.1'], ['G1.L2', 'Q2.3'], ['G1.L3', 'Q2.5'],
        ['Q1.2', 'KM1.1'], ['Q1.4', 'KM1.3'], ['Q1.6', 'KM1.5'], ['KM1.2', 'F2.1'], ['KM1.4', 'F2.3'], ['KM1.6', 'F2.5'],
        ['F2.2', 'M1.U1'], ['F2.4', 'M1.V1'], ['F2.6', 'M1.W1'], ['G1.PE', 'M1.PE'],
        ['Q2.2', 'KM2.1'], ['Q2.4', 'KM2.3'], ['Q2.6', 'KM2.5'], ['KM2.2', 'F3.1'], ['KM2.4', 'F3.3'], ['KM2.6', 'F3.5'],
        ['F3.2', 'M2.U1'], ['F3.4', 'M2.V1'], ['F3.6', 'M2.W1'], ['G1.PE', 'M2.PE'],
        ['G1.L1', 'F1.1'], ['F1.2', 'G2.L'], ['G1.N', 'G2.N'], ['G1.PE', 'G2.PE'],
        ['G2.pos', 'KF1.LP'], ['G2.neg', 'KF1.M'],
        ['G2.pos', 'S1.3'], ['S1.4', 'KF1.I0'], ['G2.pos', 'S2.1'], ['S2.2', 'KF1.I1'], ['G2.pos', 'S3.3'], ['S3.4', 'KF1.I2'],
        ['G2.pos', 'F2.97'], ['F2.98', 'KF1.I3'], ['G2.pos', 'F3.97'], ['F3.98', 'KF1.I4'],
        ['G2.pos', 'KM1.13'], ['KM1.14', 'KF1.I5'], ['G2.pos', 'KM2.13'], ['KM2.14', 'KF1.I6'],
        ['KF1.Q0', 'F2.95'], ['F2.96', 'KM1.A1'], ['KM1.A2', 'G2.neg'],
        ['KF1.Q1', 'F3.95'], ['F3.96', 'KM2.A1'], ['KM2.A2', 'G2.neg'],
        ['KF1.Q2', 'H1.X1'], ['H1.X2', 'G2.neg'], ['KF1.Q3', 'H2.X1'], ['H2.X2', 'G2.neg'], ['KF1.Q4', 'H3.X1'], ['H3.X2', 'G2.neg'],
      ],
      on: [],
    },
    plc: 'KF1',
    ladder: {
      ret: 4,
      sym: { 'I0.0': 'Start S1', 'I0.1': 'Stop S2 (NC)', 'I0.2': 'Demand S3', 'I0.3': 'P1 overload F2', 'I0.4': 'P2 overload F3', 'I0.5': 'KM1 feedback', 'I0.6': 'KM2 feedback',
        'Q0.0': 'Pump 1 KM1', 'Q0.1': 'Pump 2 KM2', 'Q0.2': 'P1 running H1', 'Q0.3': 'P2 running H2', 'Q0.4': 'Fault H3',
        'MW0': 'P1 run time s', 'MW2': 'P2 run time s', 'M10.0': 'Automatic', 'M10.1': 'P2 is lead', 'M11.0': 'P1 fault', 'M11.1': 'P2 fault',
        'T1': 'P1 second', 'T2': 'P2 second', 'T3': 'KM1 check', 'T4': 'KM2 check' },
      nets: [
        { c: 'Automatic: Start (rising edge) latches, Stop (NC button, read as NO) drops it', s: [PAR([P('I0.0')], [NO('M10.0')]), NO('I0.1')], o: [COIL('M10.0')] },
        { c: 'KM1 must confirm within 1 s after Q0.0', s: [NO('Q0.0'), NC('I0.5')], o: [{ t: 'TON', a: 'T3', pt: 1 }] },
        { c: 'KM2 must confirm within 1 s after Q0.1', s: [NO('Q0.1'), NC('I0.6')], o: [{ t: 'TON', a: 'T4', pt: 1 }] },
        { c: 'P1 fault: overload F2 or no KM1 feedback', s: [PAR([NO('I0.3')], [NO('T3')])], o: [SET('M11.0')] },
        { c: 'P2 fault: overload F3 or no KM2 feedback', s: [PAR([NO('I0.4')], [NO('T4')])], o: [SET('M11.1')] },
        { c: 'Start resets a pump fault once its overload is reset', s: [P('I0.0'), NC('I0.3')], o: [RST('M11.0')] },
        { c: 'Start resets a pump fault once its overload is reset', s: [P('I0.0'), NC('I0.4')], o: [RST('M11.1')] },
        { c: 'New demand (rising edge): the pump with less run time leads. Equal: P1', s: [P('I0.2'), CMP('MW0', '<=', 'MW2')], o: [RST('M10.1')] },
        { c: 'New demand (rising edge): P2 has less run time, so P2 leads', s: [P('I0.2'), CMP('MW0', '>', 'MW2')], o: [SET('M10.1')] },
        { c: 'Pump 1: lead and healthy, or standby for a faulted P2', s: [NO('M10.0'), NO('I0.2'), NC('M11.0'), PAR([NC('M10.1')], [NO('M11.1')])], o: [COIL('Q0.0')] },
        { c: 'Pump 2: lead and healthy, or standby for a faulted P1', s: [NO('M10.0'), NO('I0.2'), NC('M11.1'), PAR([NO('M10.1')], [NO('M11.0')])], o: [COIL('Q0.1')] },
        { c: 'P1 run time: a 1 s timer that resets itself (one scan longer: 1.05 s)', s: [NO('I0.5'), NC('T1')], o: [{ t: 'TON', a: 'T1', pt: 1 }] },
        { c: 'P1 run time + 1 s (retentive MW0)', s: [NO('T1'), CMP('MW0', '<', '32000')], o: [{ t: 'ADD', a: 'MW0', b: '1', out: 'MW0' }] },
        { c: 'P2 run time: a 1 s timer that resets itself', s: [NO('I0.6'), NC('T2')], o: [{ t: 'TON', a: 'T2', pt: 1 }] },
        { c: 'P2 run time + 1 s (retentive MW2)', s: [NO('T2'), CMP('MW2', '<', '32000')], o: [{ t: 'ADD', a: 'MW2', b: '1', out: 'MW2' }] },
        { c: 'Running lamps from the contactor feedback', s: [NO('I0.5')], o: [COIL('Q0.2')] },
        { c: 'Running lamps from the contactor feedback', s: [NO('I0.6')], o: [COIL('Q0.3')] },
        { c: 'Fault lamp', s: [PAR([NO('M11.0')], [NO('M11.1')])], o: [COIL('Q0.4')] },
      ],
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
