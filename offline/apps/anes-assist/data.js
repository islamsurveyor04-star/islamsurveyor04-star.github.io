/* بيانات مساعد التخدير والعناية المركزة
   كل رقم هنا مأخوذ من مصدر مذكور في SOURCES، ومكتوب جنبه نص المصدر (quote).
   ممنوع إضافة رقم من غير مصدر. */
window.SOURCES = {
  propofol: {
    t: 'DailyMed — Propofol injectable emulsion (FDA label)',
    u: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=9ba70032-40c2-41c5-9f99-d1f94032d3dc',
    q: '«Most adult patients under 65 years of age and classified as ASA-PS I or II require 2 mg/kg to 2.5 mg/kg… elderly, debilitated, or ASA-PS III or IV patients require approximately 1 mg/kg to 1.5 mg/kg»'
  },
  ketamine: {
    t: 'DailyMed — Ketalar (ketamine HCl injection) label',
    u: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=14e8f864-8b8a-4e7e-8439-e510d3107063',
    q: '«The initial dose … intravenously may range from 1 mg/kg to 4.5 mg/kg. The average amount … is 2 mg/kg. Administer … slowly (i.e., over a period of 60 seconds)»'
  },
  fentanyl: {
    t: 'DailyMed — Fentanyl citrate injection label',
    u: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=58dcd3f7-e3d8-4929-a186-8f680a51ff11',
    q: '«Low Dose 2 mcg/kg … Moderate Dose 2 mcg/kg to 20 mcg/kg … High dose 20 mcg/kg to 50 mcg/kg»'
  },
  morphine: {
    t: 'DailyMed — Morphine sulfate injection label',
    u: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=be420e8b-bcb0-49b5-bb4d-1df8b9959809',
    q: '«Adults: Initiate treatment in a dosing range of 0.1 mg to 0.2 mg per kg every 4 hours as needed to manage pain. Administer the injection slowly»'
  },
  midazolam: {
    t: 'DailyMed — Midazolam hydrochloride injection label',
    u: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=7b42059c-16ad-4826-829b-83b42a39435b',
    q: '«If a loading dose is necessary to rapidly initiate sedation, 0.01 mg/kg to 0.05 mg/kg … may be given slowly … repeated at 10 to 15 minute intervals … maintenance … 0.02 mg/kg/hr to 0.10 mg/kg/hr»'
  },
  rocuronium: {
    t: 'Rocuronium bromide injection — US prescribing information (Pfizer)',
    u: 'https://labeling.pfizer.com/ShowLabeling.aspx?format=PDF&id=4592',
    q: '«The recommended initial dose … is 0.6 mg/kg … A lower dose of 0.45 mg/kg may be used … A large bolus dose of 0.9 or 1.2 mg/kg can be administered … Rapid Sequence Intubation: 0.6 to 1.2 mg/kg»'
  },
  sux: {
    t: 'DailyMed — Succinylcholine chloride injection label',
    u: 'https://dailymed.nlm.nih.gov/dailymed/lookup.cfm?setid=f4d496fb-588f-459d-b218-0fc0ffa2715f',
    q: '«The average dose required … is 0.6 mg/kg … may be from 0.3 mg/kg to 1.1 mg/kg for adults. Following … neuromuscular blockade develops in about 1 minute»'
  },
  atracurium: {
    t: 'DailyMed — Atracurium besylate injection label',
    u: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=de1c2dcd-295b-47ce-b7a1-a8be59939a54',
    q: '«An atracurium besylate dose of 0.4 to 0.5 mg/kg … is the recommended initial dose for most patients … maintenance 0.08 to 0.10 mg/kg»'
  },
  lidocaine: {
    t: 'StatPearls (NCBI Bookshelf) — Lidocaine',
    u: 'https://www.ncbi.nlm.nih.gov/books/NBK539881/',
    q: '«The FDA-approved label states a maximum dose of 4.5 mg/kg (maximum 300 mg) for plain formulations and 7 mg/kg (maximum 500 mg) when used with epinephrine»'
  },
  adrenArrest: {
    t: 'AHA — Adult Cardiac Arrest Algorithm (2020 ACLS)',
    u: 'https://cpr.heart.org/-/media/CPR-Files/CPR-Guidelines-Files/Algorithms/AlgorithmACLS_CA_200402.pdf',
    q: '«Epinephrine IV/IO dose: 1 mg every 3-5 minutes»'
  },
  adrenInf: {
    t: 'NCBI Bookshelf — Medications used in cardiogenic shock (table 18.1)',
    u: 'https://www.ncbi.nlm.nih.gov/books/NBK543582/table/ch18.Tab1/',
    q: '«Epinephrine … 0.01–0.5 μg/kg/min»'
  },
  norad: {
    t: 'CorePendium (EMRAP) — Approach to Vasoactive Medications',
    u: 'https://www.emrap.org/corependium/chapter/recI39eBsbNCMXLEz/Approach-to-Vasoactive-Medications',
    q: '«We recommend an initial weight-based dose: 0.01-0.1 μg/kg/minute, and titrate every 2-5 minutes … No maximum infusion rate has been established»'
  },
  dopamine: {
    t: 'DailyMed — Dopamine hydrochloride injection label',
    u: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=1f306ad2-3606-4525-5a8a-ce78f426c1a2',
    q: '«starting dosage … 2 to 5 mcg/kg/minute … Titrate in 5 to 10 mcg/kg/minute increments … do not exceed 50 mcg/kg/minute»'
  },
  airway: {
    t: 'StatPearls (NCBI Bookshelf) — Airway Monitoring / airway examination',
    u: 'https://www.statpearls.com/point-of-care/17315',
    q: '«mouth opening of fewer than 3 fingers … short thyromental distance of fewer than 3 fingerbreadths, Mallampati 3 or 4, or limited neck extension should alert the clinician to a possible difficult airway»'
  },
  asa: {
    t: 'ASA — Statement on ASA Physical Status Classification System',
    u: 'https://author.asahq.org/standards-and-practice-parameters/statement-on-asa-physical-status-classification-system',
    q: '«ASA I: A normal healthy patient … ASA II: A patient with mild systemic disease … ASA III: A patient with severe systemic disease … ASA IV: A patient with severe systemic disease that is a constant threat to life … ASA V: A moribund patient»'
  },
  fasting: {
    t: 'ASA 2017 preoperative fasting guideline (summary) + 2023 modular update',
    u: 'https://www.guidelinecentral.com/guideline/8706/',
    q: '«Clear liquids … up to 2 h … Breast milk … up to 4 h … A light meal or nonhuman milk … up to 6 h … Additional fasting time (e.g., 8 or more hours) may be needed in cases of … fried foods, fatty foods, or meat»',
    u2: 'https://journals.lww.com/anesthesiology/fulltext/10.1097/aln.0000000000004381~2023-american-society-of-anesthesiologists-practice'
  },
  abg: {
    t: 'UCSF Hospital Handbook — Algorithm for Acid-Base Disorders',
    u: 'https://hospitalhandbook.ucsf.edu/content/01-algorithm-acid-base-disorders',
    q: '«Anion gap (AG) = [Na] – [Cl] – [HCO3]. Normal AG = 8-12 mEq/L … Winter’s formula: Expected pCO2 = [(1.5 x serum HCO3) + 8] ± 2 … metabolic alkalosis: Expected pCO2 = 0.7([HCO3] - 24) + 40 ± 2»'
  },
  alveolar: {
    t: 'StatPearls (NCBI Bookshelf) — Alveolar Gas Equation',
    u: 'https://www.ncbi.nlm.nih.gov/books/NBK482268/',
    q: '«P A O 2 = [(760 − 47) 0.21] − (40/0.8) = 99.7 mm Hg … Normal A-a gradient = (Age in years + 10) / 4»'
  },
  berlin: {
    t: 'MSD Manual Professional — Berlin Definition of ARDS',
    u: 'https://www.msdmanuals.com/professional/multimedia/table/berlin-definition-of-ards',
    q: '«Mild: 200 mm Hg < PaO2/FIO2 ≤ 300 mm Hg with PEEP or CPAP ≥ 5 cm H2O … Moderate: 100 < PaO2/FIO2 ≤ 200 … Severe: PaO2/FIO2 ≤ 100»'
  },
  sofa: {
    t: 'MSD Manual Professional — Sequential Organ Failure Assessment (SOFA) Score',
    u: 'https://www.msdmanuals.com/professional/multimedia/table/sequential-organ-failure-assessment-sofa-score',
    q: '«PaO2/FIO2 … Platelets … Bilirubin … Cardiovascular … Glasgow Coma Scale score … Creatinine … Urine output»'
  },
  gcs: {
    t: 'StatPearls (NCBI Bookshelf) — Glasgow Coma Scale',
    u: 'https://www.ncbi.nlm.nih.gov/books/NBK513298/',
    q: '«scored from 1 (no response) up to normal values of 4 (eye-opening response), 5 (verbal response), and 6 (motor response) … total GCS score ranges from 3 to 15»'
  },
  ardsnet: {
    t: 'ARDSNet — Ventilator Protocol (2008)',
    u: 'https://www.ardsnet.org/files/ventilator_protocol_2008-07.pdf',
    q: '«PBW Males = 50 + 2.3 [height (inches) - 60] Females = 45.5 + 2.3 [height (inches) -60] … initial VT = 8 ml/kg PBW … Reduce VT by 1 ml/kg … until VT = 6ml/kg PBW»'
  },
  fluids: {
    t: 'StatPearls (NCBI Bookshelf) — Fluid Management',
    u: 'https://www.ncbi.nlm.nih.gov/books/NBK532305/',
    q: '«4-2-1 rule … First 10 kilograms: 4 mL/kg/h … Next 10 to 20 kg: 2 mL/kg/h … Remaining: 1 mL/kg/h … sepsis … 30 mL/kg»'
  },
  mabl: {
    t: 'OpenAnesthesia — Maximum Allowable Blood Loss',
    u: 'https://www.openanesthesia.org/keywords/maximum-allowable-blood-loss/',
    q: '«MABL = EBV · (HCTi – HCTf) / HCTi»'
  },
  ebv: {
    t: 'ATLS classification of hypovolemic shock — total blood volume ≈ 7% of body weight',
    u: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7181451/',
    q: '«Relative blood loss is part of the classification system, where 7% of body weight is assumed for TBV»'
  }
};

/* kind: bolus (mg/kg أو mcg/kg) | infusion (mcg/kg/min) | fixed (جرعة ثابتة) */
window.DRUGS = [
  {
    id: 'propofol', kind: 'bolus', en: 'Propofol', ar: 'تحريض التخدير',
    cls: 'منوّم', unit: 'mg', perKg: true,
    min: 2, max: 2.5, conc: 10, concUnit: 'mg/mL',
    maxPerKg: 2.5, maxTotal: null,
    note: 'في المسنين أو الضعاف أو ASA III–IV: 1–1.5 mg/kg. الجرعة تُعاير على الاستجابة.',
    src: 'propofol'
  },
  {
    id: 'ketamine', kind: 'bolus', en: 'Ketamine', ar: 'تحريض / مسكّن',
    cls: 'منوّم', unit: 'mg', perKg: true,
    min: 1, max: 4.5, conc: 50, concUnit: 'mg/mL',
    maxPerKg: 4.5, maxTotal: null,
    note: 'المتوسط 2 mg/kg. تُعطى ببطء على 60 ثانية. تركيز 100 mg/mL لازم يُخفَّف قبل الوريد.',
    src: 'ketamine'
  },
  {
    id: 'fentanyl', kind: 'bolus', en: 'Fentanyl', ar: 'مسكّن أفيوني',
    cls: 'أفيوني', unit: 'mcg', perKg: true,
    min: 2, max: 20, conc: 50, concUnit: 'mcg/mL',
    maxPerKg: 20, maxTotal: null,
    note: 'الجرعة المنخفضة 2 mcg/kg، المتوسطة 2–20، العالية 20–50 (جراحات القلب). فوق 20 mcg/kg متوقع احتياج تهوية صناعية بعد العملية.',
    src: 'fentanyl'
  },
  {
    id: 'morphine', kind: 'bolus', en: 'Morphine', ar: 'مسكّن أفيوني',
    cls: 'أفيوني', unit: 'mg', perKg: true,
    min: 0.1, max: 0.2, conc: 10, concUnit: 'mg/mL',
    maxPerKg: 0.2, maxTotal: null,
    note: 'كل 4 ساعات حسب الألم، وتُعطى ببطء.',
    src: 'morphine'
  },
  {
    id: 'midazolam', kind: 'bolus', en: 'Midazolam', ar: 'مهدّئ / قبل التخدير',
    cls: 'بنزوديازيبين', unit: 'mg', perKg: true,
    min: 0.01, max: 0.05, conc: 5, concUnit: 'mg/mL',
    maxPerKg: 0.05, maxTotal: null,
    note: 'جرعة تحميل للتهدئة فقط، تُكرَّر كل 10–15 دقيقة حسب الحاجة. في العناية: تسريب 0.02–0.10 mg/kg/ساعة.',
    src: 'midazolam'
  },
  {
    id: 'rocuronium', kind: 'bolus', en: 'Rocuronium', ar: 'مرخٍ عضلي غير مزيل',
    cls: 'مرخٍ عضلي', unit: 'mg', perKg: true,
    min: 0.6, max: 1.2, conc: 10, concUnit: 'mg/mL',
    maxPerKg: 1.2, maxTotal: null,
    note: '0.6 mg/kg الجرعة المعتادة، و0.45 أقل، و0.9–1.2 جرعة كبيرة. في التسريع (RSI): 0.6–1.2 mg/kg.',
    src: 'rocuronium'
  },
  {
    id: 'sux', kind: 'bolus', en: 'Suxamethonium (Succinylcholine)', ar: 'مرخٍ عضلي مزيل',
    cls: 'مرخٍ عضلي', unit: 'mg', perKg: true,
    min: 0.3, max: 1.1, conc: 20, concUnit: 'mg/mL',
    maxPerKg: 1.1, maxTotal: null,
    note: 'المتوسط 0.6 mg/kg، والمدى في النشرة 0.3–1.1. بعض بروتوكولات التسريع تستخدم جرعات أعلى — التزم ببروتوكول قسمك.',
    src: 'sux'
  },
  {
    id: 'atracurium', kind: 'bolus', en: 'Atracurium', ar: 'مرخٍ عضلي غير مزيل',
    cls: 'مرخٍ عضلي', unit: 'mg', perKg: true,
    min: 0.4, max: 0.5, conc: 10, concUnit: 'mg/mL',
    maxPerKg: 0.5, maxTotal: null,
    note: 'جرعة أولى للتنبيب. الصيانة 0.08–0.10 mg/kg.',
    src: 'atracurium'
  },
  {
    id: 'lidocaine', kind: 'bolus', en: 'Lidocaine', ar: 'مخدّر موضعي / وريدي',
    cls: 'مخدّر موضعي', unit: 'mg', perKg: true,
    min: 1, max: 4.5, conc: 10, concUnit: 'mg/mL',
    maxPerKg: 4.5, maxTotal: 300,
    note: 'الحد الأقصى في النشرة: 4.5 mg/kg (وبحد أقصى 300 mg) بدون أدرينالين، و7 mg/kg (بحد أقصى 500 mg) مع الأدرينالين. القيمة الافتراضية هنا مجرد بداية للعرض، عدّلها.',
    src: 'lidocaine'
  },
  {
    id: 'adren-arrest', kind: 'fixed', en: 'Adrenaline — cardiac arrest', ar: 'في توقف القلب',
    cls: 'مقوٍّ للقلب', unit: 'mg', perKg: false,
    fixed: 1, everyMin: '3–5',
    note: '1 mg وريد/داخل العظم كل 3–5 دقائق أثناء الإنعاش. الجرعة ثابتة، مش حسب الوزن.',
    src: 'adrenArrest'
  },
  {
    id: 'adren-inf', kind: 'infusion', en: 'Adrenaline (infusion)', ar: 'تسريب في الصدمة',
    cls: 'مقوٍّ للقلب', unit: 'mcg',
    min: 0.01, max: 0.5, bagAmount: 1, bagAmountUnit: 'mg', bagVolume: 50,
    note: 'يبدأ من الحد الأدنى ويُعاير على ضغط الدم. المدى في الجدول المرجعي 0.01–0.5 mcg/kg/دقيقة.',
    src: 'adrenInf'
  },
  {
    id: 'norad', kind: 'infusion', en: 'Noradrenaline', ar: 'مقوي وعائي أول اختيار في الصدمة',
    cls: 'مقوي وعائي', unit: 'mcg',
    min: 0.01, max: 0.1, bagAmount: 4, bagAmountUnit: 'mg', bagVolume: 250,
    note: 'يبدأ 0.01–0.1 mcg/kg/دقيقة ويُعاير كل 2–5 دقائق على MAP أعلى من 65. المرجع بيقول مفيش سقف محدد؛ ويُضاف مقوي ثانٍ عند 0.25 mcg/kg/دقيقة.',
    src: 'norad'
  },
  {
    id: 'dopamine', kind: 'infusion', en: 'Dopamine', ar: 'مقوي وعائي / مقوٍّ للقلب',
    cls: 'مقوي وعائي', unit: 'mcg',
    min: 2, max: 5, bagAmount: 200, bagAmountUnit: 'mg', bagVolume: 250,
    note: 'البداية 2–5 mcg/kg/دقيقة، وتزيد 5–10 كل مرة، وبحد أقصى 50 mcg/kg/دقيقة.',
    src: 'dopamine'
  }
];

window.CASES = [
  {
    id: 'c1',
    t: 'صعوبة مجرى هواء متوقعة',
    v: 'مريضة ٤٥ سنة، وزن ٨٥ كجم، Mallampati 4، فتح الفم أصبعين، المسافة الدرقية-الذقنية أصبعين، حركة رقبة محدودة. العملية: استئصال مرارة بالمنظار.',
    q: 'إيه أنسب خطة؟',
    opts: [
      'تنبيب عادي بعد تحريض كامل وتسريع، ولو فشل نعدّي لخطة تانية',
      'تجهيز عربة مجرى الهواء الصعب + خطة بديلة مكتوبة، والتفكير في تنبيب مستيقظ بالمنظار الليفي',
      'قناع حنجري بعد تحريض عميق وخلاص',
      'تأجيل العملية لحد ما تفقد وزن'
    ],
    a: 1,
    e: 'أربع علامات من فحص مجرى الهواء موجودة (Mallampati 3–4، فتح فم أقل من 3 أصابع، مسافة درقية-ذقنية أقل من 3 أصابع، حركة رقبة محدودة) وده ينبّه لاحتمال صعوبة. الخطة لازم تكون مكتوبة قبل التحريض، والبديل الآمن مع صعوبة متوقعة هو الحفاظ على التنفس التلقائي (تنبيب مستيقظ).',
    src: 'airway'
  },
  {
    id: 'c2',
    t: 'صدمة إنتانية في العناية',
    v: 'مريض ٧٠ كجم، ضغط ٨٥/٥٠، MAP ٦٢، لاكتات ٣٫٨، اشتباه صدمة إنتانية بعد ساعات من الحمى.',
    q: 'أول مقوي وعائي وأول خطوة؟',
    opts: [
      'دوبامين 20 mcg/kg/دقيقة فورًا',
      'نورأدرينالين يبدأ 0.01–0.1 mcg/kg/دقيقة مع تعويض حجم مناسب، والمعايرة على MAP > 65',
      'أدرينالين 1 mg وريد بلعة',
      'انتظار نتيجة المزرعة قبل أي دعم'
    ],
    a: 1,
    e: 'النورأدرينالين هو المقوي الأول في الصدمة غير المحددة، ويبدأ 0.01–0.1 mcg/kg/دقيقة ويُعاير كل 2–5 دقائق على MAP أعلى من 65. تعويض الحجم (30 mL/kg في الإنتان) يمشي معاه، وممنوع تأخير المقويات لحد ما يتثبت الخط المركزي — يمكن البدء من خط طرفي.',
    src: 'norad'
  },
  {
    id: 'c3',
    t: 'نقص أكسجين بعد التنبيب',
    v: 'مريض ٨٠ كجم، طول ١٧٥ سم، على PEEP 8 وFiO2 0.8، PaO2 = 96. صورة الصدر بها ارتشاحات ثنائية.',
    q: 'P/F كام وتصنيف الحالة؟',
    opts: [
      'P/F = 120 — ARDS متوسط الشدة',
      'P/F = 300 — طبيعي',
      'P/F = 480 — أكسجين زائد عن الحاجة',
      'مش ممكن نحسبها من غير PaCO2'
    ],
    a: 0,
    e: 'P/F = 96 ÷ 0.8 = 120، وده ARDS متوسط الشدة (100 < P/F ≤ 200 على PEEP ≥ 5). مع ARDS الهدف حجم شهيق 6 mL/kg من الوزن المتوقع، والوزن المتوقع لراجل ١٧٥ سم = 50 + 2.3 × (68.9 − 60) ≈ 70 كجم، يعني حوالي 420 mL.',
    src: 'berlin'
  },
  {
    id: 'c4',
    t: 'عدم انتظام ضربات القلب',
    v: 'أثناء العملية، المونيتور بيوضح ventricular fibrillation ومفيش نبض.',
    q: 'الترتيب الصح؟',
    opts: [
      'صدمة كهربائية فورًا، وإنعاش قلبي ضغطي، وأدرينالين 1 mg كل 3–5 دقائق',
      'أدرينالين 1 mg الأول وبعدها صدمة',
      'أتروبين 3 mg',
      'بيكربونات 8.4% بلعة'
    ],
    a: 0,
    e: 'في VF/pVT غير المنتبه: صدمة فورًا مع إنعاش قلبي عالي الجودة، وأدرينالين 1 mg وريد/داخل العظم كل 3–5 دقائق بعد الصدمة التانية. الصدمة هي العلاج الأساسي في النظم القابل للصدم، والأدرينالين بيحسّن فرص البقاء مع الإنعاش الجيد.',
    src: 'adrenArrest'
  },
  {
    id: 'c5',
    t: 'توقف تنفس بعد العملية',
    v: 'مريضة ٦٥ كجم، أخدت فنتانيل 2 mcg/kg وميدازولام، وجالها توقف تنفس في الاستشفاء مع SpO2 84%.',
    q: 'إيه أول حاجة تعملها؟',
    opts: [
      'تنبّه المريضة وتطلب منها تتنفس بعمق',
      'فتح مجرى الهواء، أكسجين، وتهوية بالمساعدة (bag-mask) وتقييم التنفس والوعي، ومراجعة آخر جرعات الأفيوني والمهدّئ',
      'نالوكسون 0.4 mg وخلاص، من غير تهوية',
      'استنى 5 دقائق تشوف هتتحسن لوحدها'
    ],
    a: 1,
    e: 'الأساس هو مجرى الهواء والأكسجين والتهوية، مش الدوا الأول. السبب الأشهر خليط أفيوني + بنزوديازيبين (الاثنان بيسببوا كبت تنفسي، والخليط بيزوده)، مع احتمال ضعف عضلي متبقي من المرخي. مراجعة آخر جرعة وتقييم قوة العضلات والوعي قبل التفكير في مضاد (نالوكسون أو فلومازينيل) — والمضاد لا يُغني عن التهوية.',
    src: 'fentanyl'
  }
];
