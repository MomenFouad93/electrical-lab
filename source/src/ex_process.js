/* Engineer examples: process and pharma water (plant only). Hand values in the tasks come from
   the same models the app uses (pump curve H = 1.25·Hbep − 0.25·Hbep·(Q/Qbep)², Darcy f = 0.02 + 50 % for fittings,
   Torricelli, Q = m·cp·ΔT). test/ex_process.js checks them against the simulator. */
(function (g) {
  const EL = g.EL;
  const E = (en, ar) => [en, ar];
  if (!EL || !EL.projects || !EL.projects.addEx) return;

  /* ---------- 1. Pump selection: transfer pump, two tanks, one DN pipe ---------- */
  EL.projects.addEx('ex_pumpsel', {
    view: 'plant', icon: '🌀', eng: ['Process engineer', 'مهندس عمليات'],
    name: E('Pump selection: find the real duty point', 'اختيار طلمبة: لاقي نقطة التشغيل الحقيقية'),
    desc: E('A transfer pump (duty point 2 m³/h at 15 m) lifts water from a floor tank (level 1.0 m) into the top of a 6 m high storage tank through 30 m of DN20 stainless tube. The pump runs where its curve H = 18.75 − 0.94·Q² (m, Q in m³/h) meets the system curve H = 5 m static + 1.80·Q² friction. Work it out on paper first, then read the app.', 'طلمبة نقل (نقطة تشغيلها 2 م³/س على 15 م) بترفع مية من تانك أرضي (مستواه 1.0 م) لفوق تانك تخزين ارتفاعه 6 م في 30 م ماسورة ستانلس DN20. الطلمبة بتشتغل عند النقطة اللي منحنى الطلمبة H = 18.75 − 0.94·Q² (متر، Q بالمتر المكعب في الساعة) بيقابل فيها منحنى الشبكة H = 5 م رفع ثابت + 1.80·Q² احتكاك. احسبها على الورق الأول وبعدين اقرا البرنامج.'),
    tasks: [
      E('The plant runs as soon as it opens (Test mode). Tap P1: flow about 2.24 m³/h and pressure rise about 1.38 bar (14.0 m). That is 112 % of the duty flow: a good selection (keep it between 80 and 120 %).', 'المحطة بتشتغل أول ما تتفتح (وضع الاختبار). دوس على P1: التصرف حوالي 2.24 م³/س وفرق الضغط حوالي 1.38 بار (14.0 م). ده 112٪ من تصرف التشغيل: اختيار كويس (خليه بين 80 و120٪).'),
      E('Tap the long pipe FI1 → T2 (28.5 m DN20): velocity about 1.98 m/s, Reynolds about 39,600 (turbulent), pressure drop about 0.84 bar. Check: v = Q / A = (2.24 / 3600) / (π × 0.020² / 4).', 'دوس على الماسورة الطويلة FI1 ← T2 (28.5 م DN20): السرعة حوالي 1.98 م/ث، رينولدز حوالي 39,600 (مضطرب)، وفقد الضغط حوالي 0.84 بار. اتأكد: v = Q ÷ A = (2.24 ÷ 3600) ÷ (π × 0.020² ÷ 4).'),
      E('Shaft power: P = ρ·g·Q·H / η = 1000 × 9.81 × (2.24 / 3600) × 14.0 / 0.55 ≈ 0.16 kW. Compare with "Shaft power" on P1.', 'قدرة العمود: P = ρ·g·Q·H ÷ η = 1000 × 9.81 × (2.24 ÷ 3600) × 14.0 ÷ 0.55 ≈ 0.16 ك.و. قارنها بـ"قدرة العمود" على P1.'),
      E('Tap the long pipe and set its size to DN25: the friction falls, so the pump runs out on its curve: about 3.0 m³/h at 10.1 m (150 % of duty: more noise and wear, and a real pump may cavitate). A bigger pipe is not free for the pump.', 'دوس على الماسورة الطويلة وخلي مقاسها DN25: الاحتكاك بيقل، فالطلمبة بتجري لآخر المنحنى: حوالي 3.0 م³/س على 10.1 م (150٪ من التشغيل: صوت وتآكل أكتر، والطلمبة الحقيقية ممكن تعمل كافيتيشن). الماسورة الأكبر مش ببلاش على الطلمبة.'),
      E('Put the pipe back to DN20 and set P1 VFD speed to 80 %. The affinity law says Q × 0.8 = 1.79 m³/h, but the 5 m static lift does not shrink with speed: the real flow is about 1.60 m³/h (−29 %). At 60 % it falls to about 0.80 m³/h.', 'رجّع الماسورة DN20 وخلي سرعة انفرتر P1 ‏80٪. قانون التشابه بيقول Q × 0.8 = 1.79 م³/س، بس الرفع الثابت 5 م مش بيصغر مع السرعة: التصرف الحقيقي حوالي 1.60 م³/س (−29٪). وعلى 60٪ بينزل لحوالي 0.80 م³/س.'),
      E('Speed back to 100 %, then tap V1 to close it: no flow and the pressure rise climbs to the shut-off head 1.25 × 15 = 18.75 m (1.84 bar). The app warns "dead head": a pump left like this heats its water and its seal.', 'رجّع السرعة 100٪ ودوس على V1 تقفله: التصرف يبقى صفر وفرق الضغط يطلع لضغط القفل 1.25 × 15 = 18.75 م (1.84 بار). البرنامج بيحذّر "ديد هيد": الطلمبة لو فضلت كده بتسخّن الميه والسيل بتاعها.'),
    ],
    plant: {
      units: [
        ['T1', 'TANK', 0, 60, { vol: 20000, hgt: 2, lvl0: 50, sw: [] }],
        ['P1', 'PUMP', 260, 216, { flip: true, local: true, qbep: 2, hbep: 15, eta: 0.55 }],
        ['PI1', 'PG', 380, 100, { range: 4 }],
        ['V1', 'VALVE', 480, 120, { dn: 20, vt: 'ball' }],
        ['FI1', 'FM', 600, 120, {}],
        ['T2', 'TANK', 800, 60, { vol: 20000, hgt: 6, lvl0: 10, sw: [] }],
      ],
      pipes: [
        ['T1.out1', 'P1.in', { dn: 40, mat: 'ss', len: 2 }],
        ['P1.out', 'PI1.a', { dn: 20, mat: 'ss', len: 0.5 }], ['PI1.b', 'V1.a', { dn: 20, mat: 'ss', len: 0.5 }], ['V1.b', 'FI1.a', { dn: 20, mat: 'ss', len: 0.5 }],
        ['FI1.b', 'T2.inA', { dn: 20, mat: 'ss', len: 28.5 }],
      ],
    },
  });

  /* ---------- 2. Hot water tank: loop velocity, heat-up, hold, cool-down, gravity drain (Cycles on the HMI) ---------- */
  EL.projects.addEx('ex_hottank', {
    view: 'plant', icon: '♨️', eng: ['Process engineer', 'مهندس عمليات'],
    name: E('Hot water tank: heat-up, cool-down and drain times', 'تانك مية سخنة: أزمنة التسخين والتبريد والتصفية'),
    desc: E('An insulated 2000 L tank holds 1500 L of purified water. Pump P1 (duty point 6 m³/h at 20 m) circulates it through the loop exchanger E1 (60 kW steam, 40 kW chilled water) and an 80 m DN32 loop. The HMI runs two cycles: hot sanitisation of the tank and loop, and a gravity drain through V2. Work every time out by hand (Q = m·cp·ΔT, Torricelli), then compare with the estimate and the timer in the Cycles panel.', 'تانك معزول 2000 لتر فيه 1500 لتر مية منقاة. الطلمبة P1 (نقطة تشغيلها 6 م³/س على 20 م) بتلفها على مبادل اللوب E1 (بخار 60 ك.و، مية متلجة 40 ك.و) ولوب DN32 طوله 80 م. الـHMI بيشغّل دورتين: تعقيم سخن للتانك واللوب، وتصفية بالجاذبية من V2. احسب كل زمن بإيدك (Q = m·cp·ΔT، تورشيللي)، وبعدين قارنه بالتقدير والتايمر في لوحة الدورات.'),
    tasks: [
      E('The plant runs as soon as it opens (Test mode). Tap P1: loop flow about 6.3 m³/h (1.76 L/s, 106 % of duty). Tap the 80 m loop pipe E1 → T1: velocity about 2.2 m/s (keep at least 1 m/s in a PW loop), Reynolds about 70,000 at 20 °C.', 'المحطة بتشتغل أول ما تتفتح (وضع الاختبار). دوس على P1: تصرف اللوب حوالي 6.3 م³/س (1.76 لتر/ث، 106٪ من التشغيل). دوس على ماسورة اللوب E1 ← T1 ‏(80 م): السرعة حوالي 2.2 م/ث (لازم 1 م/ث على الأقل في لوب PW)، ورينولدز حوالي 70,000 على 20 درجة.'),
      E('Open Cycles > "Hot sanitisation of the PW tank and loop" and run at 300x. E1 gives 60 kW, so the water warms ΔT = 60 / (4.186 × 1.76) ≈ 8.1 K on each pass. Hand estimate 20 → 75 °C: m·cp·ΔT / P = 1500 × 4.186 × 55 / 60 ≈ 96 min. The app takes about 98 min: above 72 °C E1 cannot push its outlet past 80 °C, so the last degrees come slower.', 'افتح الدورات > "تعقيم سخن لتانك الـPW واللوب" وشغّل على 300x. الـE1 بيدّي 60 ك.و، فالمية بتسخن ΔT = 60 ÷ (4.186 × 1.76) ≈ 8.1 درجة في كل لفة. التقدير باليد من 20 لـ75 درجة: m·cp·ΔT ÷ P = 1500 × 4.186 × 55 ÷ 60 ≈ 96 دقيقة. البرنامج بياخد حوالي 98 دقيقة: فوق 72 درجة الـE1 مايقدرش يطلّع مخرجه فوق 80، فآخر الدرجات بتيجي أبطأ.'),
      E('Check the steam energy in the cycle report: 1500 kg × 4.186 × 55 K = 345 MJ = 96 kWh for the heat-up, plus what the 30 min hold uses.', 'اتأكد من طاقة البخار في تقرير الدورة: 1500 كجم × 4.186 × 55 درجة = 345 ميجا جول = 96 ك.و.س للتسخين، زائد اللي بيصرفه التثبيت 30 دقيقة.'),
      E('After the 30 min hold E1 cools with 40 kW chilled water: about 78 → 30 °C takes 1500 × 4.186 × 48 / 40 ≈ 126 min. The insulated tank itself loses less than 1 °C per hour.', 'بعد التثبيت 30 دقيقة الـE1 بيبرّد بمية متلجة 40 ك.و: من حوالي 78 لـ30 درجة بياخد 1500 × 4.186 × 48 ÷ 40 ≈ 126 دقيقة. التانك المعزول نفسه بيخسر أقل من درجة في الساعة.'),
      E('Run "Drain the PW tank and loop only" (it waits until the tank is below 60 °C: scalding, PVC drain lines). The first drain flow is about 3.6 L/s, so the tank readout says "Falls to 10 % in" about 5-6 min. Torricelli says about 11.5 min to 2 %: the flow falls with √h as the level drops, so that readout is always too short for a gravity drain.', 'شغّل "تصفية تانك الـPW واللوب بس" (بتستنى لحد ما التانك يبقى تحت 60 درجة: حروق، ومواسير الصرف PVC). أول تصرف صرف حوالي 3.6 لتر/ث، فالتانك بيقول "ينزل لـ10٪ في" حوالي 5-6 دقايق. تورشيللي بيقول حوالي 11.5 دقيقة لحد 2٪: التصرف بيقل مع √h والمستوى بينزل، فالقراية دي دايمًا أقصر من الحقيقة في التصفية بالجاذبية.'),
      E('Torricelli by hand: t = 2·A / (a·√(2g / K)) × (√h0 − √h1), with A = 1.11 m² (tank), a = 0.00113 m² (DN40), K = 1 + 0.03 × L / D = 2.6, h0 = 1.35 m, h1 = 0.036 m. Then tap T1, press "Reset level" (back to 75 %), set both drain pipes to DN25 and run the drain again: Torricelli about 28 min (the app about 26).', 'تورشيللي باليد: t = 2·A ÷ (a·√(2g ÷ K)) × (√h0 − √h1)، وA = 1.11 م² (التانك)، a = 0.00113 م² (DN40)، K = 1 + 0.03 × L ÷ D = 2.6، h0 = 1.35 م، h1 = 0.036 م. وبعدين دوس على T1 واضغط "رجّع المستوى" (يرجع 75٪)، وخلي ماسورتين الصرف DN25 وشغّل التصفية تاني: تورشيللي حوالي 28 دقيقة (البرنامج حوالي 26).'),
    ],
    plant: {
      units: [
        ['HMI', 'CTRL', 360, -250, { prod: false, sanit: false, dist: true, ptank: 'T1', lhold: 30 }],
        ['T1', 'TANK', 0, 60, { vol: 2000, hgt: 1.8, lvl0: 75, q0: 'pw', ins: true, sw: [] }],
        ['P1', 'PUMP', 260, 216, { flip: true, local: true, grp: 'dist', qbep: 6, hbep: 20, eta: 0.6 }],
        ['E1', 'TEMP', 420, -40, { mode: 'loop', set: 25, san: 80, kwh: 60, kwc: 40 }],
        ['V2', 'VALVE', -40, 340, { dn: 40, vt: 'ball', open: false }],
        ['D1', 'DRAIN', 100, 420, {}],
      ],
      pipes: [
        ['T1.out1', 'P1.in', { dn: 40, mat: 'ss', len: 2 }],
        ['P1.out', 'E1.a', { dn: 32, mat: 'ss', len: 2, loop: true }], ['E1.b', 'T1.inA', { dn: 32, mat: 'ss', len: 80, loop: true }],
        ['T1.out2', 'V2.a', { dn: 40, mat: 'ss', len: 1 }], ['V2.b', 'D1.in', { dn: 40, mat: 'ss', len: 1 }],
      ],
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
