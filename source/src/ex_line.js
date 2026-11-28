/* Engineer examples: packaging lines (secondary packaging, filling and capping).
   Hand values in the tasks: pitch = v·1000 / rate, time on the weigh pan = (pan − carton length) / v,
   buffer capacity = length × high level / carton length, case packer rate = 60·n / (n·60/max + change),
   fill time = V / q. test/ex_line.js checks them against the simulator. */
(function (g) {
  const EL = g.EL;
  const E = (en, ar) => [en, ar];
  if (!EL || !EL.projects || !EL.projects.addEx) return;

  /* ---------- 1. Cartoner to case packer, sized for 150 cartons/min ---------- */
  EL.projects.addEx('ex_line_cp', {
    view: 'line', icon: '📦', eng: ['Packaging engineer', 'مهندس تعبئة وتغليف'],
    name: E('Size a carton line for 150 per minute', 'تصميم خط علب على 150 في الدقيقة'),
    desc: E('A blister cartoner makes 150 cartons a minute (140 × 75 × 35 mm, 55 g, lying flat with the long side across). They pass a checkweigher with a 300 mm pan, serialization, a tamper-evident labeler and a reject station with a locked bin, turn on a curve, wait in a 4 m buffer, get turned long side along and packed 60 to a case. Every speed was chosen with the formulas in the tasks: check them yourself.', 'كارتونر بليستر بيطلع 150 علبة في الدقيقة (140 × 75 × 35 مم، 55 جرام، نايمة وطولها بالعرض). بتعدي على ميزان بكفة 300 مم، وسيريالايزيشن، وليبلر قفل، ومحطة رفض بصندوق مقفول، وتلف في كيرف، وتستنى في بافر 4 متر، وتتلف بالطول وتتعبى 60 في الكرتونة. كل سرعة متحسبة بالمعادلات اللي في المهام: احسبها انت كمان.'),
    tasks: [
      E('Read the line check: nothing red. Pitch at CW1 = 48 m/min × 1000 / 150 = 320 mm, more than the 300 mm pan, so only one carton is weighed at a time. Time fully on the pan = (300 − 75) mm / 800 mm/s = 0.28 s (needs ≥ 0.15 s).', 'اقرا فحص الخط: مفيش أحمر. المسافة عند CW1 = 48 متر/د × 1000 ÷ 150 = 320 مم، أكبر من الكفة 300 مم، فبتتوزن علبة واحدة بس كل مرة. وقت العلبة كلها على الكفة = (300 − 75) مم ÷ 800 مم/ث = 0.28 ث (محتاج ≥ 0.15 ث).'),
      E('Press "Empty the line" and run 4 minutes: about 550 good cartons and 9 full cases (the first carton needs about 18 s to arrive). After that every minute gives 150, but the Output reading (last 60 s) swings between about 142 and 156 with the case changes. Transit time about 17-19 s: pure travel is 17.3 s (each length ÷ its speed), the case changes add a little.', 'اضغط "فضّي الخط" وشغّل 4 دقايق: حوالي 550 علبة سليمة و9 كراتين مقفولة (أول علبة بتاخد حوالي 18 ث عشان توصل). بعد كده كل دقيقة بتدي 150، بس قراية الإنتاج (آخر 60 ث) بتتأرجح بين حوالي 142 و156 مع تغيير الكرتونة. زمن الرحلة حوالي 17-19 ث: المشي بس 17.3 ث (كل طول ÷ سرعته)، وتغيير الكرتونة بيزوّد شوية.'),
      E('Slow CW1 to 44 m/min: pitch 44000 / 150 = 293 mm < 300 mm. The check turns red, two cartons sit on the pan, good cartons are rejected and the line stops after 5 rejects in a row.', 'هدّي CW1 لـ 44 متر/د: المسافة 44000 ÷ 150 = 293 مم أقل من 300. الفحص يحمر، علبتين يقعدوا على الكفة، علب سليمة تترفض والخط يقف بعد 5 رفض ورا بعض.'),
      E('Put CW1 back to 48. In Test mode tap the case packer to stop it: the cartoner is held after about 18 s. At the high level the buffer holds 4000 mm × 80 % ÷ 75 mm = 43 cartons and the conveyors after it about 25: 68. About 22 are already there (12 in the buffer, 10 after it), so 46 more at 150 ÷ 60 = 2.5 cartons/s = 18.4 s.', 'رجّع CW1 لـ 48. في وضع الاختبار دوس على الكيس باكر توقفه: الكارتونر يقف بعد حوالي 18 ث. عند المستوى العالي البافر بيشيل 4000 مم × 80٪ ÷ 75 مم = 43 علبة والسيور اللي بعده حوالي 25: يعني 68. فيه حوالي 22 موجودين أصلا (12 في البافر و10 بعده)، فناقص 46 بمعدل 150 ÷ 60 = 2.5 علبة/ث = 18.4 ث.'),
      E('Case packer rate = 60 × 60 / (60 × 60 / 180 + change) cartons/min. With the 3 s case change: 3600 / 23 = 156.5 > 150, fine. Set CP1 "Case change time (s)" to 6: 3600 / 26 = 138.5 < 150. The buffer fills, the cartoner is held every couple of minutes and the output falls to about 136-138 a minute.', 'معدل الكيس باكر = 60 × 60 ÷ (60 × 60 ÷ 180 + زمن التغيير) علبة/د. مع تغيير 3 ث: 3600 ÷ 23 = 156.5 أكبر من 150، تمام. خلي "زمن تغيير الكرتونة" في CP1 على 6: 3600 ÷ 26 = 138.5 أقل من 150. البافر يتملى والكارتونر يقف كل دقيقتين تقريبا، والإنتاج ينزل لحوالي 136-138 في الدقيقة.'),
      E('Raise the cartoner to 180 a minute: the pitch at CW1 becomes 267 mm (red) and TU1 and CP1 run at 100 % of the cartoner (need 110-130 %). CW1 needs at least 300 × 180 / 1000 = 54 m/min.', 'علّي الكارتونر لـ 180 في الدقيقة: المسافة عند CW1 تبقى 267 مم (أحمر)، وTU1 وCP1 شغالين 100٪ من الكارتونر (محتاجين 110-130٪). CW1 محتاج على الأقل 300 × 180 ÷ 1000 = 54 متر/د.'),
      E('Back to 150. Make the carton 58 g (recipe 55 ± 2 g) and switch the R1 air off: the first heavy carton is not blown out, the reject is not confirmed and the line stops. Nothing bad reaches the case.', 'رجّع 150. خلي وزن العلبة 58 جرام (الوصفة 55 ± 2) واقفل هوا R1: أول علبة تقيلة مش بتتنفخ، الرفض ما بيتأكدش والخط يقف. مفيش علبة غلط بتوصل للكرتونة.'),
    ],
    line: {
      carton: { L: 140, W: 75, H: 35, g: 55 },
      els: [
        ['SRC', { rate: 150, speed: 30, ori: 'fa' }],
        ['CONV', { len: 3, speed: 34, guide: 144 }],
        ['CW', { speed: 48, guide: 144, nom: 55, tol: 2 }],
        ['SER', { speed: 48, guide: 144 }],
        ['TE', { speed: 48, guide: 144 }],
        ['REJ', { speed: 48, guide: 144 }],
        ['CURVE', { left: true, speed: 48, guide: 144, ri: 500 }],
        ['BUF', { len: 8, speed: 50, guide: 144 }],
        ['GAP', { speed: 70, guide: 144 }],
        ['TURN', { speed: 70, guide: 144, maxcpm: 180 }],
        ['CONV', { len: 2, speed: 70, chain: 82.5, guide: 79 }],
        ['CP', { per: 60, maxcpm: 180, need: 'fl', change: 3 }],
      ],
    },
  });

  /* ---------- 2. Bottle filling and capping, hardwired (no PLC) ---------- */
  EL.projects.addEx('ex_line_fill', {
    view: 'all', icon: '🍶', eng: ['Packaging engineer', 'مهندس تعبئة وتغليف'],
    name: E('Fill and cap bottles with relays and a timer', 'تعبئة وغلق زجاجات بريليهات وتايمر'),
    desc: E('A belt (0.37 kW brake gear motor, In 0.99 A, motor breaker QM1 set to 1.0 A, 5 m/min) carries 0.5 L bottles under a time-pressure filler and a capping cylinder. An infeed timing screw driven by the belt sets one bottle every 5 ÷ 6 = 0.833 m, the same as the distance from the filler to the capper (0.835 m), so a bottle stands under each station at the same time. No PLC: hardwired logic. S1 runs the belt through the NC contacts of KA1 and KA2, so the belt stops by itself when photo eye B1 sees a bottle under the nozzle (H1) or B2 sees one under the capper (H2). S4 (Advance) bypasses both stops. S2 starts a dose: the on-delay timer KT1 holds the fill valve YV1 open for its set time. S3 pushes the capping cylinder down (YV2). The header tank T1 keeps a constant pressure, so the flow on FI1 is steady.', 'سير (موتور جير بفرامل 0.37 ك.و، In 0.99 أمبير، بريكر الموتور QM1 مظبوط على 1.0 أمبير، 5 متر/د) بيشيل زجاجات 0.5 لتر تحت فيلر بالزمن والضغط وسلندر غطا. بريمة الدخول (تايمنج سكرو) متحركة من السير بتحط زجاجة كل 5 ÷ 6 = 0.833 م، نفس المسافة من الفيلر للكابس (0.835 م)، فبتقف زجاجة تحت كل محطة في نفس الوقت. مفيش PLC: لوجيك بالسلك. S1 بيشغل السير من خلال كونتاكتات NC بتاعة KA1 وKA2، فالسير بيقف لوحده لما عين الفوتو B1 تشوف زجاجة تحت البزبوز (H1) أو B2 تشوف واحدة تحت الكابس (H2). S4 (تقديم) بيعدّي الوقفتين. S2 بيبدأ جرعة: التايمر On-delay KT1 بيسيب محبس التعبئة YV1 مفتوح للزمن المظبوط. S3 بينزّل سلندر الغطا (YV2). تانك الهيدر T1 ضغطه ثابت، فالتصرف على FI1 ثابت.'),
    tasks: [
      E('Switch on QM1 and QF2, turn S1 (Belt) on. The first bottle travels 0.774 m to the eye B1: 0.774 ÷ (5 ÷ 60) m/s = 9.3 s, plus 1 to 1.5 s for the contactor and the motor to run up (about 10.5 s in all). H1 lights and KA1 stops the belt by itself: the brake holds the bottle under the nozzle. Take your time now: nothing moves while the belt stands.', 'شغّل QM1 وQF2 ولف S1 (السير). أول زجاجة بتمشي 0.774 م لحد العين B1: 0.774 ÷ (5 ÷ 60) م/ث = 9.3 ث، زائد 1 لـ 1.5 ث للكونتاكتور والموتور (حوالي 10.5 ث كلها). H1 تنوّر وKA1 يوقف السير لوحده: الفرامل تمسك الزجاجة تحت البزبوز. خد وقتك: مفيش حاجة بتتحرك والسير واقف.'),
      E('Turn S2 on: YV1 opens, read FI1 (about 5.5 L/min). KT1 is set to 3 s, so the valve closes after 3 s with only 5.55 ÷ 60 × 3 = 0.28 L in the bottle (56 %). Turn S2 off (resets the timer).', 'لف S2: YV1 يفتح، اقرا FI1 (حوالي 5.5 لتر/د). KT1 مظبوط على 3 ث، فالمحبس يقفل بعد 3 ث والزجاجة فيها 5.55 ÷ 60 × 3 = 0.28 لتر بس (56٪). اقفل S2 (بيصفّر التايمر).'),
      E('Work out the dose time: 0.5 L ÷ (5.55 ÷ 60) L/s = 5.4 s. A bottle counts good at ≥ 95 % = 0.475 L, that is ≥ 5.14 s. The timer steps 0.5 s: 5.0 s gives 0.46 L (bad), so round up to 5.5 s (0.5 L full, about 8 mL spill). Open the Panel view, tap KT1 and set its Delay to 5.5 s (Test mode is fine), then go back to Whole plant.', 'احسب زمن الجرعة: 0.5 لتر ÷ (5.55 ÷ 60) لتر/ث = 5.4 ث. الزجاجة بتتحسب سليمة لو ≥ 95٪ = 0.475 لتر، يعني ≥ 5.14 ث. التايمر بيزيد 0.5 ث: 5.0 ث تدي 0.46 لتر (بايظة)، فقرّب لفوق 5.5 ث (0.5 لتر مليانة وحوالي 8 مل تقع). افتح شاشة اللوحة ودوس على KT1 وخلي الزمن 5.5 ث (عادي في وضع الاختبار)، وبعدين ارجع للمصنع كله.'),
      E('Turn S4 (Advance) on until H1 goes out, then off. The belt runs 0.82 m (9.8 s) and stops with the first bottle under the capper (H2) and the next one under the filler (H1). Each stop: fill at B1 (S2 on, wait for the valve to close, S2 off) and cap at B2 (S3 on: the cylinder is down in 0.6 s, then S3 off), then Advance.', 'لف S4 (تقديم) لحد ما H1 تطفى وبعدين اقفله. السير بيمشي 0.82 م (9.8 ث) ويقف والزجاجة الأولى تحت الكابس (H2) واللي بعدها تحت الفيلر (H1). في كل وقفة: املا عند B1 (S2 شغال، استنى المحبس يقفل، اقفل S2) واقفل عند B2 (S3 شغال: السلندر بينزل في 0.6 ث، وبعدين اقفل S3)، وبعدين قدّم.'),
      E('Count at the outfeed: the 3 s bottle leaves as BAD, the 5.5 s capped bottles as OK. Check the balance: bottles fed = OK + BAD + bottles on the belt.', 'عد عند الخروج: زجاجة الـ3 ث تطلع BAD، والزجاجات اللي اتملت 5.5 ث واتقفلت تطلع OK. راجع الحسبة: الزجاجات اللي دخلت = OK + BAD + اللي على السير.'),
      E('Machine design: tap CV1 and set "Bottles fed per minute" to 7 (Clear belt and counters, then start again). The pitch becomes 5 ÷ 7 = 0.71 m: the next bottle reaches the filler while the first one is still about 11 cm before the capper. The stations no longer line up and every bottle needs two stops. Station spacing must be a whole number of pitches.', 'تصميم ماكينة: دوس على CV1 وخلي "زجاجات داخلة في الدقيقة" 7 (فضّي السير والعدادات وابدأ تاني). المسافة بين الزجاجات تبقى 5 ÷ 7 = 0.71 م: الزجاجة اللي بعدها توصل للفيلر والأولى لسه قبل الكابس بحوالي 11 سم. المحطات مش بتتظبط مع بعض وكل زجاجة محتاجة وقفتين. المسافة بين المحطات لازم تبقى عدد صحيح من المسافة بين الزجاجات.'),
      E('Now do it wrong: turn S4 on while S3 still holds the cylinder down. The conveyor jams (a real line breaks the bottle or the head). Turn S4 and S3 off, then press "Reset jam" on CV1. The interlock that is missing: a cylinder-up sensor in series with the belt contactor.', 'دلوقتي اعملها غلط: لف S4 وS3 لسه نازل بالسلندر. السير يزرجن (في الحقيقة الزجاجة أو الراس بتتكسر). اقفل S4 وS3 واضغط "ريست الزرجنة" على CV1. الانترلوك الناقص: حساس سلندر فوق على التوالي مع كونتاكتور السير.'),
    ],
    circuit: {
      parts: [
        ['G1', 'SRC3', 40, 0], ['QM1', 'MPCB', 40, 140, { set: 1 }], ['KM1', 'CONT3', 40, 300, { coil: '24VDC' }], ['M1', 'MOT3', 40, 560, { kw: 0.37, conn: 'delta' }],
        ['G2', 'DC24', 340, 0], ['QF2', 'MCB1', 340, 140, { rating: 6 }],
        ['S1', 'SEL2', 420, 300], ['S4', 'SEL2', 520, 300], ['S2', 'SEL2', 620, 300], ['S3', 'SEL2', 720, 300],
        ['KA1', 'RLY2', 900, 300], ['KA2', 'RLY2', 1060, 300], ['KT1', 'TON', 600, 460, { time: 3 }],
        ['YV1', 'SOL', 720, 620], ['YV2', 'SOL', 840, 620],
        ['B1', 'PHOTO', 900, 120], ['B2', 'PHOTO', 1060, 120],
        ['H1', 'LAMP', 1220, 320, { volt: '24VDC', color: 'green' }], ['H2', 'LAMP', 1290, 320, { volt: '24VDC', color: 'amber' }],
      ],
      wires: [
        ['G1.L1', 'QM1.1'], ['G1.L2', 'QM1.3'], ['G1.L3', 'QM1.5'], ['QM1.2', 'KM1.1'], ['QM1.4', 'KM1.3'], ['QM1.6', 'KM1.5'],
        ['KM1.2', 'M1.U1'], ['KM1.4', 'M1.V1'], ['KM1.6', 'M1.W1'], ['G1.PE', 'M1.PE'],
        ['G2.pos', 'QF2.1'],
        // belt: S1 through the NC contacts of the two eye relays; S4 bypasses them
        ['QF2.2', 'S1.3'], ['S1.4', 'KA1.11'], ['KA1.12', 'KA2.11'], ['KA2.12', 'KM1.A1'], ['KM1.A2', 'G2.neg'],
        ['S1.4', 'S4.3'], ['S4.4', 'KM1.A1'],
        // eyes: PNP output drives the relay coil only; the lamp hangs on the relay's second contact (21-24)
        ['QF2.2', 'B1.BN'], ['B1.BU', 'G2.neg'], ['B1.BK', 'KA1.A1'], ['KA1.A2', 'G2.neg'], ['QF2.2', 'KA1.21'], ['KA1.24', 'H1.X1'], ['H1.X2', 'G2.neg'],
        ['QF2.2', 'B2.BN'], ['B2.BU', 'G2.neg'], ['B2.BK', 'KA2.A1'], ['KA2.A2', 'G2.neg'], ['QF2.2', 'KA2.21'], ['KA2.24', 'H2.X1'], ['H2.X2', 'G2.neg'],
        // dose: S2 starts KT1; YV1 is fed through the timer NC contact 15-16 until the time is up
        ['QF2.2', 'S2.3'], ['S2.4', 'KT1.A1'], ['KT1.A2', 'G2.neg'], ['S2.4', 'KT1.15'], ['KT1.16', 'YV1.pos'], ['YV1.neg', 'G2.neg'],
        // capper
        ['QF2.2', 'S3.3'], ['S3.4', 'YV2.pos'], ['YV2.neg', 'G2.neg'],
      ],
      on: [],
    },
    plant: {
      units: [
        ['T1', 'SUPPLY', 40, 20, { bar: 0.3 }],
        ['YV1', 'SOLV', 200, 20, { sol: 'YV1', kv: 20 }],
        ['FI1', 'FM', 340, 30, {}],
        ['CV1', 'BOTTLE', 200, 220, { motor: 'M1', s1: 'B1', s2: 'B2', cyl: 'YV2', bvol: 0.5, rate: 6, speed: 5, screw: true }],
      ],
      pipes: [['T1.out', 'YV1.a'], ['YV1.b', 'FI1.a'], ['FI1.b', 'CV1.fill']],
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
