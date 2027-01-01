export type OnboardingLang = "en" | "hi";

export interface OnboardingCopy {
  pageTitle: string;
  pageDescription: string;
  langLabel: string;
  unitLabel: string;
  back: string;
  saveLater: string;
  continue: string;
  skip: string;
  optional: string;
  recommended: string;
  saved: string;
  resumeTitle: string;
  resumeBody: (stepLabel: string) => string;
  resumeCta: string;
  startFreshCta: string;
  welcomeEyebrow: string;
  welcomeHeading: string;
  welcomeSub: string;
  pathBodyTitle: string;
  pathBodyMeta: string;
  pathBodyDesc: string;
  pathBodyCta: string;
  pathShirtTitle: string;
  pathShirtMeta: string;
  pathShirtDesc: string;
  pathShirtCta: string;
  pathQuickTitle: string;
  pathQuickMeta: string;
  pathQuickDesc: string;
  pathQuickCta: string;
  privacyNote: string;
  stepOf: (current: number, total: number) => string;
  profileTitle: string;
  profileDesc: string;
  useExistingProfile: string;
  createNewProfile: string;
  profileLabel: string;
  profileLabelHint: string;
  genderLabel: string;
  genderMale: string;
  genderFemale: string;
  genderOther: string;
  birthYearLabel: string;
  fitPrefLabel: string;
  fitSlim: string;
  fitRegular: string;
  fitRelaxed: string;
  defaultProfileLabel: string;
  profileSaveCta: string;
  profileNameRequired: string;
  measureSavedPrefix: string;
  measureNotSaved: string;
  measureChestTitle: string;
  measureChestDesc: string;
  measureChestTip: string;
  measureShoulderTitle: string;
  measureShoulderDesc: string;
  measureShoulderTip: string;
  measureWaistTitle: string;
  measureWaistDesc: string;
  measureWaistTip: string;
  measureEnterValid: (label: string) => string;
  measureRangeError: (label: string, min: number, max: number, unit: string) => string;
  measureSaveNext: (nextLabel: string) => string;
  measureSaveFinish: string;
  quickTitle: string;
  quickDesc: string;
  quickBrandLabel: string;
  quickCategoryLabel: string;
  quickChooseBrand: string;
  quickChooseCategory: string;
  quickNoChartTitle: string;
  quickNoChartBody: string;
  quickReferenceBanner: string;
  quickBasisBody: string;
  quickBasisBodyNote: string;
  quickBasisGarment: string;
  quickBasisGarmentNote: string;
  quickSizeCol: string;
  quickFlatNote: string;
  quickMeasureCta: string;
  quickShirtCta: string;
  doneTitle: string;
  doneSub: string;
  doneEmptyTitle: string;
  doneEmptySub: string;
  doneSavedHeading: string;
  donePrimaryCta: string;
  doneViewProfile: string;
  doneMeasureMore: string;
  doneBackToMeasure: string;
  doneShirtLink: string;
  doneNoGuessNote: string;
  stepLabels: {
    choose: string;
    profile: string;
    chest: string;
    shoulder: string;
    waist: string;
    quick_start: string;
    done: string;
  };
  dimLabels: {
    chest_cm: string;
    shoulder_cm: string;
    waist_cm: string;
  };
}

export const ONBOARDING_COPY: Record<OnboardingLang, OnboardingCopy> = {
  en: {
    pageTitle: "Easy onboarding",
    pageDescription:
      "Get your first verified size result in under 3 minutes. One step at a time, saved as you go — we never guess a size.",
    langLabel: "Language",
    unitLabel: "Unit",
    back: "Back",
    saveLater: "Save & finish later",
    continue: "Continue",
    skip: "Skip for now",
    optional: "Optional",
    recommended: "Recommended",
    saved: "Saved",
    resumeTitle: "Pick up where you left off",
    resumeBody: (stepLabel) => `You have saved onboarding progress at: ${stepLabel}.`,
    resumeCta: "Resume",
    startFreshCta: "Start over",
    welcomeEyebrow: "Under 3 minutes · No guesswork",
    welcomeHeading: "How would you like to start?",
    welcomeSub:
      "Choose the easiest path for you today. You can save and pause at any step, and switch between cm and inches anytime.",
    pathBodyTitle: "Measure my body",
    pathBodyMeta: "~90 sec · Best across brands",
    pathBodyDesc:
      "Use a soft measuring tape for chest, shoulder, and waist — one measurement per screen, saved immediately.",
    pathBodyCta: "Start with tape",
    pathShirtTitle: "Measure a shirt I love",
    pathShirtMeta: "~60 sec · No body profile needed",
    pathShirtDesc:
      "Lay one well-fitting shirt or T-shirt flat and match it directly against verified garment charts.",
    pathShirtCta: "Open Fits like my shirt",
    pathQuickTitle: "Quick start: browse verified charts",
    pathQuickMeta: "Reference only · Zero auto-fill",
    pathQuickDesc:
      "Check a brand's verified size ranges before measuring. We never pre-fill or save a chart midpoint as your measurement.",
    pathQuickCta: "View verified ranges",
    privacyNote:
      "Values are stored canonically in cm. You can export or delete your profile and measurements anytime from Account settings.",
    stepOf: (current, total) => `Step ${current} of ${total}`,
    profileTitle: "Who is this Fit Passport for?",
    profileDesc: "Pick an existing profile or create a quick one to save your measurements.",
    useExistingProfile: "Use an existing profile",
    createNewProfile: "Create a new profile",
    profileLabel: "Profile name",
    profileLabelHint: "For example: Me, Aarav, Priya",
    genderLabel: "Gender",
    genderMale: "Male",
    genderFemale: "Female",
    genderOther: "Other",
    birthYearLabel: "Birth year",
    fitPrefLabel: "Preferred fit",
    fitSlim: "Slim",
    fitRegular: "Regular",
    fitRelaxed: "Relaxed",
    defaultProfileLabel: "Use as my default profile",
    profileSaveCta: "Save & start measuring",
    profileNameRequired: "Enter a short name for this profile.",
    measureSavedPrefix: "Currently saved",
    measureNotSaved: "Not saved yet",
    measureChestTitle: "Chest circumference",
    measureChestDesc:
      "Wrap a soft tape around the fullest part of your chest, keeping it level across your back. Breathe normally — snug, not tight.",
    measureChestTip: "Tip: Ask a friend to help keep the tape level, or check in a mirror.",
    measureShoulderTitle: "Shoulder width",
    measureShoulderDesc:
      "Measure straight across the upper back from one shoulder bone tip (where a shirt seam sits) to the other.",
    measureShoulderTip: "Adding shoulder improves top recommendations, especially for structured shirts.",
    measureWaistTitle: "Waist circumference",
    measureWaistDesc:
      "Measure around your natural waistline (usually just above the navel) while standing relaxed.",
    measureWaistTip: "Don't pull your stomach in — measure comfortably for the best everyday fit.",
    measureEnterValid: (label) => `Enter a valid number for ${label.toLowerCase()}.`,
    measureRangeError: (label, min, max, unit) => `${label} must be between ${min} and ${max} ${unit}.`,
    measureSaveNext: (nextLabel) => `Save & next: ${nextLabel}`,
    measureSaveFinish: "Save & review summary",
    quickTitle: "Verified chart reference",
    quickDesc:
      "Inspect verified ranges for reference only. We never pre-fill or save chart midpoints as your body measurements.",
    quickBrandLabel: "Brand",
    quickCategoryLabel: "Category",
    quickChooseBrand: "Choose a brand",
    quickChooseCategory: "Choose a category",
    quickNoChartTitle: "No verified chart yet — we never guess",
    quickNoChartBody:
      "This brand and category combination does not have a verified size chart in NaapMitra yet. Try another brand, or measure a shirt you already wear in Fits like my shirt.",
    quickReferenceBanner:
      "Reference only: These numbers are published chart ranges, not your personal measurements. Nothing is saved to your profile from this screen.",
    quickBasisBody: "Body chart",
    quickBasisBodyNote: "Ranges below represent body measurements.",
    quickBasisGarment: "Garment chart (not body measurements)",
    quickBasisGarmentNote:
      "Ranges below are finished garment dimensions — do not treat them as your body measurements.",
    quickSizeCol: "Size",
    quickFlatNote: "flat width",
    quickMeasureCta: "Measure my body with a tape",
    quickShirtCta: "Match a shirt I love",
    doneTitle: "You're ready to find your size",
    doneSub:
      "Your saved measurements are ready to compare across every verified brand chart in NaapMitra.",
    doneEmptyTitle: "No measurements saved yet",
    doneEmptySub:
      "We never guess a size without real measurements. Add at least one body measurement, or match a shirt you already own.",
    doneSavedHeading: "Saved on this profile",
    donePrimaryCta: "See my size across brands",
    doneViewProfile: "Open full Fit Passport",
    doneMeasureMore: "Edit or add more measurements",
    doneBackToMeasure: "Measure my chest now",
    doneShirtLink: "Try Fits like my shirt instead",
    doneNoGuessNote:
      "Recommendations only use verified charts and your real saved measurements — never defaults or estimates.",
    stepLabels: {
      choose: "Choose path",
      profile: "Profile",
      chest: "Chest",
      shoulder: "Shoulder",
      waist: "Waist",
      quick_start: "Verified charts",
      done: "Summary",
    },
    dimLabels: {
      chest_cm: "Chest",
      shoulder_cm: "Shoulder",
      waist_cm: "Waist",
    },
  },
  hi: {
    pageTitle: "आसान ऑनबोर्डिंग",
    pageDescription:
      "3 मिनट से कम समय में अपना पहला सत्यापित साइज पाएं। एक बार में एक नाप, तुरंत सेव — हम कभी अंदाज़ा नहीं लगाते।",
    langLabel: "भाषा",
    unitLabel: "इकाई",
    back: "पीछे",
    saveLater: "सेव करें और बाद में पूरा करें",
    continue: "आगे बढ़ें",
    skip: "अभी छोड़ें",
    optional: "वैकल्पिक",
    recommended: "सुझाया गया",
    saved: "सेव हो गया",
    resumeTitle: "जहाँ छोड़ा था वहाँ से शुरू करें",
    resumeBody: (stepLabel) => `आपकी प्रगति इस चरण पर सेव है: ${stepLabel}।`,
    resumeCta: "जारी रखें",
    startFreshCta: "शुरू से",
    welcomeEyebrow: "3 मिनट से कम · बिना अंदाज़े के",
    welcomeHeading: "आप कैसे शुरू करना चाहते हैं?",
    welcomeSub:
      "आज के लिए सबसे आसान तरीका चुनें। किसी भी चरण पर रुक सकते हैं और कभी भी cm या इंच बदल सकते हैं।",
    pathBodyTitle: "अपना शरीर नापें",
    pathBodyMeta: "~90 सेकंड · सभी ब्रांड के लिए सबसे सही",
    pathBodyDesc:
      "सॉफ्ट टेप से छाती, कंधा और कमर नापें — हर स्क्रीन पर एक नाप, तुरंत सेव।",
    pathBodyCta: "टेप से शुरू करें",
    pathShirtTitle: "पसंदीदा शर्ट नापें",
    pathShirtMeta: "~60 सेकंड · बॉडी प्रोफाइल ज़रूरी नहीं",
    pathShirtDesc:
      "एक अच्छी फिट होने वाली शर्ट या टी-शर्ट को सपाट बिछाकर सीधे सत्यापित गारमेंट चार्ट से मिलान करें।",
    pathShirtCta: "Fits like my shirt खोलें",
    pathQuickTitle: "क्विक स्टार्ट: सत्यापित चार्ट देखें",
    pathQuickMeta: "केवल संदर्भ · कोई ऑटो-फिल नहीं",
    pathQuickDesc:
      "नापने से पहले ब्रांड की सत्यापित साइज रेंज देखें। हम चार्ट के मिडपॉइंट को कभी आपका नाप मानकर सेव नहीं करते।",
    pathQuickCta: "सत्यापित रेंज देखें",
    privacyNote:
      "सभी नाप cm में सुरक्षित सेव होते हैं। आप अकाउंट सेटिंग्स से कभी भी अपनी प्रोफाइल और नाप एक्सपोर्ट या डिलीट कर सकते हैं।",
    stepOf: (current, total) => `चरण ${current} / ${total}`,
    profileTitle: "यह Fit Passport किसके लिए है?",
    profileDesc: "पुरानी प्रोफाइल चुनें या अपने नाप सेव करने के लिए नई प्रोफाइल बनाएं।",
    useExistingProfile: "मौजूदा प्रोफाइल चुनें",
    createNewProfile: "नई प्रोफाइल बनाएं",
    profileLabel: "प्रोफाइल का नाम",
    profileLabelHint: "उदाहरण: मैं, आरव, प्रिया",
    genderLabel: "लिंग",
    genderMale: "पुरुष",
    genderFemale: "महिला",
    genderOther: "अन्य",
    birthYearLabel: "जन्म वर्ष",
    fitPrefLabel: "फिट पसंद",
    fitSlim: "स्लिम",
    fitRegular: "रेगुलर",
    fitRelaxed: "रिलैक्स्ड",
    defaultProfileLabel: "इसे मेरी डिफ़ॉल्ट प्रोफाइल बनाएं",
    profileSaveCta: "सेव करें और नापना शुरू करें",
    profileNameRequired: "इस प्रोफाइल के लिए एक छोटा नाम लिखें।",
    measureSavedPrefix: "अभी सेव है",
    measureNotSaved: "अभी सेव नहीं है",
    measureChestTitle: "छाती का घेरा (Chest)",
    measureChestDesc:
      "सॉफ्ट टेप को छाती के सबसे चौड़े हिस्से के चारों ओर सीधा रखें। सामान्य सांस लें — न बहुत ढीला, न बहुत कसा हुआ।",
    measureChestTip: "सुझाव: टेप सीधा रखने के लिए शीशे में देखें या किसी की मदद लें।",
    measureShoulderTitle: "कंधे की चौड़ाई (Shoulder)",
    measureShoulderDesc:
      "पीठ के ऊपरी हिस्से पर एक कंधे की हड्डी (जहाँ शर्ट की सिलाई आती है) से दूसरे कंधे तक सीधा नापें।",
    measureShoulderTip: "कंधे का नाप जोड़ने से शर्ट और टॉप का सुझाव और सटीक होता है।",
    measureWaistTitle: "कमर का घेरा (Waist)",
    measureWaistDesc:
      "सीधे खड़े होकर अपनी प्राकृतिक कमर (नाभि से थोड़ा ऊपर) के चारों ओर आराम से टेप से नापें।",
    measureWaistTip: "पेट अंदर न खींचें — रोज़ाना की आरामदायक फिट के लिए सामान्य खड़े रहें।",
    measureEnterValid: (label) => `${label} के लिए सही संख्या लिखें।`,
    measureRangeError: (label, min, max, unit) => `${label} ${min} और ${max} ${unit} के बीच होना चाहिए।`,
    measureSaveNext: (nextLabel) => `सेव करें और आगे: ${nextLabel}`,
    measureSaveFinish: "सेव करें और सारांश देखें",
    quickTitle: "सत्यापित चार्ट संदर्भ",
    quickDesc:
      "सत्यापित रेंज केवल देखने के लिए हैं। हम कभी भी चार्ट का मिडपॉइंट आपके नाप के रूप में पहले से नहीं भरते या सेव नहीं करते।",
    quickBrandLabel: "ब्रांड",
    quickCategoryLabel: "श्रेणी (Category)",
    quickChooseBrand: "ब्रांड चुनें",
    quickChooseCategory: "श्रेणी चुनें",
    quickNoChartTitle: "अभी कोई सत्यापित चार्ट नहीं — हम अंदाज़ा नहीं लगाते",
    quickNoChartBody:
      "इस ब्रांड और श्रेणी के लिए अभी NaapMitra में कोई सत्यापित साइज चार्ट नहीं है। दूसरा ब्रांड चुनें, या Fits like my shirt में अपनी पसंदीदा शर्ट नापें।",
    quickReferenceBanner:
      "केवल संदर्भ के लिए: ये ब्रांड की प्रकाशित रेंज हैं, आपके व्यक्तिगत नाप नहीं। इस स्क्रीन से आपकी प्रोफाइल में कुछ भी सेव नहीं होता।",
    quickBasisBody: "बॉडी चार्ट",
    quickBasisBodyNote: "नीचे दी गई रेंज शरीर के नाप दर्शाती हैं।",
    quickBasisGarment: "गारमेंट चार्ट (शरीर का नाप नहीं)",
    quickBasisGarmentNote:
      "नीचे दी गई रेंज तैयार कपड़े के नाप हैं — इन्हें अपने शरीर का नाप न मानें।",
    quickSizeCol: "साइज",
    quickFlatNote: "फ्लैट चौड़ाई",
    quickMeasureCta: "टेप से अपना शरीर नापें",
    quickShirtCta: "पसंदीदा शर्ट मिलान करें",
    doneTitle: "आप अपना साइज देखने के लिए तैयार हैं",
    doneSub:
      "आपके सेव किए गए नाप NaapMitra के सभी सत्यापित ब्रांड चार्ट से तुलना के लिए तैयार हैं।",
    doneEmptyTitle: "अभी कोई नाप सेव नहीं हुआ",
    doneEmptySub:
      "हम असली नाप के बिना कभी अंदाज़े से साइज नहीं बताते। कम से कम एक नाप जोड़ें, या अपनी पसंदीदा शर्ट से मिलान करें।",
    doneSavedHeading: "इस प्रोफाइल पर सेव किए गए नाप",
    donePrimaryCta: "सभी ब्रांड में मेरा साइज देखें",
    doneViewProfile: "पूरा Fit Passport खोलें",
    doneMeasureMore: "और नाप जोड़ें या बदलें",
    doneBackToMeasure: "अभी छाती का नाप जोड़ें",
    doneShirtLink: "इसके बजाय Fits like my shirt आज़माएं",
    doneNoGuessNote:
      "सुझाव केवल सत्यापित चार्ट और आपके असली सेव किए गए नाप पर आधारित होते हैं — कभी डिफ़ॉल्ट या अनुमान पर नहीं।",
    stepLabels: {
      choose: "तरीका चुनें",
      profile: "प्रोफाइल",
      chest: "छाती",
      shoulder: "कंधा",
      waist: "कमर",
      quick_start: "सत्यापित चार्ट",
      done: "सारांश",
    },
    dimLabels: {
      chest_cm: "छाती",
      shoulder_cm: "कंधा",
      waist_cm: "कमर",
    },
  },
};
