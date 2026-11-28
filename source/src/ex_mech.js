/* Engineer example (mechanical): workshop build "AHU fan belt drive".
   Base drawn here (frame, fan scroll, wheel, shaft); library items go on the slots. Slot positions are worked out
   from each item's bounding sphere (mech3d V.add centres the item on it and scales it to `size`), so the placed
   pulleys sit on the motor shaft (y = YM) and on the fan shaft (y = YF), both at x = 0.
   checks: numbers a technician measures on the real drive; hand calculation in test/ex_mech.js. */
(function (g) {
  const EL = g.EL, M = EL.mech;
  if (!M || !M.addBuild) return;
  const nm = (en, ar) => [en, ar];
  const YM = 19.1, YF = 49.1; // motor shaft and fan shaft height (cm); centre distance 30 cm like the V-belt item
  const BA = -7, BB = -38; // bearing positions along the fan shaft (x)
  const post = (x, z) => ({ t: 'box', w: 3, h: 33, d: 3, p: [x, 22.5, z] });
  // bearing options: pillow block is the slot default; the others are scaled to a 35 mm shaft
  const brg = (x) => ({
    pillow_block: { ok: true, why: nm('Ready unit in the size for this shaft: the spherical outside of the insert takes the small misalignment between two separate pedestals. Lock the set screws with thread locker.', 'وحدة جاهزة بمقاس العمود ده: الشكل الكروي من بره للبلية بياخد الانحراف البسيط بين قاعدتين منفصلين. ثبّت مسامير الزنق بثريد لوكر.') },
    spherical_roller_bearing: { ok: true, why: nm('Right for big fans (in the size for the shaft), but only inside a split plummer block housing on an adapter sleeve; it self-aligns too.', 'صح للمراوح الكبيرة (بمقاس العمود)، بس جوه هاوسنج بلامر بلوك مقسوم على جلبة تثبيت؛ وهي كمان بتظبط نفسها.'), place: { p: [x, YF, 0], size: 9.1 } },
    deep_groove_bearing: { ok: false, why: nm('A bare bearing needs a housing, and it does not self-align: two separate pedestals are never perfectly in line, so it runs hot.', 'البلية لوحدها محتاجة هاوسنج، ومش بتظبط نفسها: قاعدتين منفصلين عمرهم ما يبقوا على خط واحد بالظبط، فهتسخن.'), place: { p: [x, YF, 0], size: 10.5 } },
    plain_bushing: { ok: false, why: nm('A bronze bush is for slow or swinging pins. At fan speed all day it runs hot and wears oval.', 'الجلبة البرونز للبنوز البطيئة أو اللي بتتأرجح. على سرعة المروحة طول اليوم هتسخن وتدوب بيضاوي.'), place: { p: [x + 0.2, YF - 2.14, 0], size: 15 } },
    needle_bearing: { ok: false, why: nm('Needles need a hardened shaft, take no axial load and no misalignment: wrong for a fan shaft.', 'الإبر محتاجة عمود مقسّى ومبتشيلش حمل محوري ولا انحراف: غلط لعمود مروحة.'), place: { p: [x, YF, 0], size: 19 } },
  });

  M.addBuild({
    id: 'ex_fan', name: nm('AHU fan belt drive', 'تشغيل مروحة وحدة تكييف بالسيور'),
    eng: nm('Mechanical engineer', 'مهندس ميكانيكا'),
    intro: nm('An air handling unit fan: the motor on slide rails drives the fan shaft through belts; the fan shaft runs in two bearings on the frame. Fit the motor, the drive, both bearings and the motor bolts, then check and run.',
      'مروحة وحدة تكييف (AHU): الموتور على قضبان سحب بيلف عمود المروحة بالسيور، وعمود المروحة شايلاه بليتين على الشاسيه. ركّب الموتور والإدارة والبليتين ومسامير الموتور، وبعدين افحص وشغّل.'),
    done: nm('Running. Belts tensioned, pulleys in line, guard back on. Now measure speed, tension and current: see "Measure on the real machine".', 'شغالة. السيور مشدودة والطارات على خط واحد والجارد رجع مكانه. دلوقتي قيس السرعة والشد والتيار: شوف «قيس على الماكينة الحقيقية».'),
    checks: [
      nm('Fan speed: motor 1450 rpm, pulleys 100 mm and 200 mm, so the fan turns about 1450 × 100 / 200 = 725 rpm (1-2 % less from belt slip). Check with a tachometer.', 'سرعة المروحة: الموتور 1450 لفة والطارات 100 مم و200 مم، يعني المروحة حوالي 1450 × 100 / 200 = 725 لفة (أقل 1-2 % من تفويت السير). اتأكد بالتاكوميتر.'),
      nm('Belt speed: v = π × 0.100 m × 1450 / 60 ≈ 7.6 m/s.', 'سرعة السير: v = π × 0.100 م × 1450 / 60 ≈ 7.6 م/ث.'),
      nm('Belt length for 300 mm centres: L = 2C + π(D + d)/2 + (D − d)²/4C ≈ 600 + 471 + 8 ≈ 1080 mm. Order the nearest standard pitch length, all belts from one matched set.', 'طول السير لمسافة محاور 300 مم: L = 2C + π(D + d)/2 + (D − d)²/4C ≈ 600 + 471 + 8 ≈ 1080 مم. اطلب أقرب طول قياسي، وكل السيور طقم واحد متطابق.'),
      nm('Tension: span ≈ √(300² − 50²) ≈ 296 mm. With the gauge force at mid-span the belt should deflect 16 mm per metre of span ≈ 4.7 mm. Re-check new belts after the first hours.', 'الشد: طول البحر ≈ √(300² − 50²) ≈ 296 مم. بقوة جهاز الشد في نص البحر السير ينزل 16 مم لكل متر بحر ≈ 4.7 مم. راجع السيور الجديدة بعد أول كام ساعة.'),
      nm('Alignment: straight edge across both pulley faces, angle under 0.5°: about 2.6 mm over the 300 mm centres. Slide the motor on its rails, do not bend the belts into line.', 'الاستعدال: مسطرة على وش الطارتين، الزاوية أقل من 0.5°: حوالي 2.6 مم على مسافة 300 مم. حرّك الموتور على القضبان، متعوّجش السيور.'),
      nm('Before you change pulleys: motor pulley 100 → 112 mm gives +12 % speed and airflow but about 1.12³ = 1.4 times the power. Check the motor current against the nameplate first.', 'قبل ما تغيّر الطارات: طارة الموتور من 100 لـ 112 مم بتزوّد السرعة والهوا 12 % بس القدرة بتبقى حوالي 1.12³ = 1.4 مرة. قارن تيار الموتور بالليبل الأول.'),
    ],
    anim: { mode: 'spin', parts: { wheel: { rot: [1, 0, 0], speed: 0.5 }, shaft: { rot: [1, 0, 0], speed: 0.5 } } },
    base: [
      { id: 'frame', name: nm('Fan frame and base', 'شاسيه المروحة'), role: nm('Steel base channels, two posts and a cross beam under each bearing; the slide rails carry the motor.', 'كمرات قاعدة حديد، وعمودين وكمرة عرضية تحت كل بلية؛ وقضبان السحب شايلة الموتور.'), mat: 'blue',
        s: [{ t: 'box', w: 112, h: 6, d: 5, p: [-30, 3, 16] }, { t: 'box', w: 112, h: 6, d: 5, p: [-30, 3, -16] },
          { t: 'box', w: 5, h: 6, d: 27, p: [-84, 3, 0] }, { t: 'box', w: 5, h: 6, d: 27, p: [24, 3, 0] },
          post(BA, 16), post(BA, -16), post(BB, 16), post(BB, -16),
          { t: 'box', w: 7, h: 3.4, d: 36, p: [BA, 40.7, 0] }, { t: 'box', w: 7, h: 3.4, d: 36, p: [BB, 40.7, 0] },
          { t: 'box', w: 4, h: 6, d: 27, p: [-36, 3, 0] }, { t: 'box', w: 4, h: 6, d: 27, p: [2, 3, 0] }] },
      { id: 'rails', name: nm('Motor slide rails', 'قضبان سحب الموتور'), role: nm('Slotted rails with a push screw: the motor slides to set belt tension and alignment.', 'قضبان بمجاري ومسمار دفع: الموتور بيتزحلق عليهم لضبط شد السير والاستعدال.'), mat: 'grey',
        s: [{ t: 'box', w: 44, h: 3, d: 3, p: [-17, 7.5, 7.5] }, { t: 'box', w: 44, h: 3, d: 3, p: [-17, 7.5, -7.5] },
          { t: 'cyl', ax: 'x', r: 0.6, h: 10, p: [8, 7.5, 7.5] }, { t: 'hex', ax: 'x', r: 1.2, h: 1, p: [5.6, 7.5, 7.5] }] },
      { id: 'scroll', name: nm('Fan scroll (volute)', 'حلزون المروحة (الكيسينج)'), role: nm('Collects the air thrown out by the wheel and turns it into pressure at the outlet.', 'بيلم الهوا اللي الريشة بترميه ويحوّله لضغط عند المخرج.'), mat: 'grey',
        s: [{ t: 'cyl', ax: 'x', r: 26, ri: 25, h: 22, p: [-60, YF, 0] }, { t: 'flange', ax: 'x', r: 26, ri: 2.6, h: 1, holes: 0, p: [-48.5, YF, 0] },
          { t: 'flange', ax: 'x', r: 26, ri: 10, h: 1, holes: 0, p: [-71.5, YF, 0] }, { t: 'cyl', ax: 'x', r: 10, ri: 9, h: 6, p: [-75, YF, 0] },
          { t: 'box', w: 22, h: 14, d: 18, p: [-60, YF + 30, -9] }, { t: 'box', w: 20, h: 18, d: 3, p: [-60, 15, 12] }, { t: 'box', w: 20, h: 18, d: 3, p: [-60, 15, -12] }] },
      { id: 'wheel', name: nm('Fan wheel (impeller)', 'ريشة المروحة'), role: nm('Backward-curved blades between a back plate and a shroud; keyed on the shaft end.', 'ريش مايلة لورا بين صاج خلفي وحلقة أمامية؛ متركبة بخابور على طرف العمود.'), mat: 'alu', o: [-60, YF, 0], cut: false,
        s: [{ t: 'cyl', ax: 'x', r: 22, h: 1, p: [6, 0, 0] }, { t: 'vanes', ax: 'x', n: 10, r1: 11, r2: 22, h: 9, curve: -35, thick: 0.6, p: [1, 0, 0] },
          { t: 'cyl', ax: 'x', r: 22, ri: 11, h: 1, p: [-4, 0, 0] }, { t: 'cyl', ax: 'x', r: 4, h: 7, p: [7, 0, 0], m: 'steel' }] },
      { id: 'shaft', name: nm('Fan shaft', 'عمود المروحة'), role: nm('35 mm shaft: the wheel on one end, the pulley on the other, two bearings between.', 'عمود 35 مم: الريشة على طرف والطارة على الطرف التاني والبليتين في النص.'), mat: 'steel', o: [0, YF, 0], cut: false,
        s: [{ t: 'cyl', ax: 'x', r: 1.75, h: 62, p: [-41, 0, 0] }] },
    ],
    slots: [
      { id: 'motor', name: nm('Drive motor', 'موتور التشغيل'), p: [-17.45, YM + 1.26, 0], size: 48.33, need: true, lp: [-30, 34, 34],
        opts: { induction_motor: { ok: true, why: nm('Foot-mounted TEFC motor on the slide rails, shaft toward the pulley. Right.', 'موتور مقفول بمروحة على رجول فوق قضبان السحب، وعموده ناحية الطارة. صح.') } } },
      { id: 'drive', name: nm('Motor to fan drive', 'الإدارة من الموتور للمروحة'), p: [-5.05, YF - 12.75, 0], rot: [90, 0, 0], size: 50.84, need: true, lp: [12, 28, 20],
        hint: nm('The motor is below the fan shaft, not in line with it. What joins two parallel shafts 30 cm apart?', 'الموتور تحت عمود المروحة مش على نفس الخط. إيه اللي يوصّل عمودين متوازيين بينهم 30 سم؟'),
        miss: nm('Without a drive the fan does not turn.', 'من غير إدارة المروحة مش هتلف.'),
        opts: {
          v_belt_drive: { ok: true, why: nm('V-belts: the classic fan drive. Speed is set by the pulley sizes and the belts slip instead of breaking something on a jam.', 'سيور V: الإدارة المعروفة للمراوح. السرعة بتتظبط بمقاس الطارات، والسيور بتفوّت بدل ما تكسر حاجة لو حصل زنقة.') },
          timing_belt_drive: { ok: true, why: nm('Works and saves a few % energy (no slip), but needs exact alignment and tension and is noisier. Not needed for a fan.', 'ينفع وبيوفر كام % طاقة (مفيش تفويت)، بس محتاج استعدال وشد مظبوطين وصوته أعلى. المروحة مش محتاجاه.'), place: { p: [-4.4, YF - 13.16, -3.35], size: 52.17 } },
          chain_drive: { ok: false, why: nm('A chain needs oil that is thrown into the supply air, and it is noisy at fan speed: never in an AHU.', 'الجنزير محتاج زيت بيترمي في هوا التكييف، وصوته عالي على سرعة المروحة: ممنوع في الـAHU.'), place: { p: [-4.77, YF - 13.2, -2.07], size: 48.8 } },
          jaw_coupling: { ok: false, why: nm('A coupling joins two shafts on the same axis. Here the motor sits below the fan shaft.', 'الكوبلنج بيوصّل عمودين على نفس المحور. هنا الموتور تحت عمود المروحة.'), place: { p: [12, YF, 0], rot: [0, 0, 0], size: 29.4 } },
          gear_coupling: { ok: false, why: nm('Same as any coupling: it needs the shafts in line, and it needs grease.', 'زي أي كوبلنج: محتاج العمودين على خط واحد، ومحتاج شحم.'), place: { p: [12, YF, 0], rot: [0, 0, 0], size: 30 } },
        } },
      { id: 'brg_a', name: nm('Bearing, drive end', 'البلية ناحية الطارة'), p: [BA, YF, 0], size: 28.47, need: true, lp: [BA + 8, 62, 26],
        hint: nm('Two separate pedestals on a welded frame are never exactly in line.', 'قاعدتين منفصلين على شاسيه ملحوم عمرهم ما يبقوا على خط واحد بالظبط.'),
        miss: nm('The shaft needs a bearing next to the pulley: it carries the belt pull.', 'العمود محتاج بلية جنب الطارة: هي اللي شايلة شد السير.'), opts: brg(BA) },
      { id: 'brg_b', name: nm('Bearing, fan end', 'البلية ناحية الريشة'), p: [BB, YF, 0], size: 28.47, need: true, lp: [BB - 16, 74, 8],
        miss: nm('One bearing cannot carry an overhung fan wheel.', 'بلية واحدة متقدرش تشيل ريشة مروحة طالعة بره.'), opts: brg(BB) },
      { id: 'bolts', name: nm('Motor holding-down bolts', 'مسامير تثبيت الموتور'), p: [-4, 10, 14], size: 8, need: true, lp: [6, 12, 26],
        hint: nm('The motor must clamp hard but still slide on the rails to set the belt tension.', 'الموتور لازم يتربط جامد بس يفضل يتزحلق على القضبان عشان شد السير.'),
        opts: {
          bolt_nut_washer: { ok: true, why: nm('Bolts through the rail slots, torqued (M12 8.8 about 80 N·m) after tensioning the belts.', 'مسامير في مجاري القضبان، تتربط بالعزم (M12 8.8 حوالي 80 نيوتن·متر) بعد شد السيور.') },
          lock_methods: { ok: true, why: nm('Good on a vibrating frame: nyloc nuts or thread locker on the hold-down bolts.', 'كويس على شاسيه بيرعش: صواميل نايلون أو ثريد لوكر على مسامير التثبيت.') },
          dowel_pin_joint: { ok: false, why: nm('Dowels only locate and would stop the motor sliding for belt tension; they do not clamp.', 'البنوز بتحدد المكان بس، وهتمنع الموتور يتزحلق لشد السير؛ ومش بتربط.') },
          circlip_retaining: { ok: false, why: nm('A circlip holds parts on a shaft, it cannot hold a motor down.', 'السيركلبس بيمسك القطع على عمود، مش بيثبت موتور.') },
        } },
    ],
  });
})(typeof window !== 'undefined' ? window : globalThis);
