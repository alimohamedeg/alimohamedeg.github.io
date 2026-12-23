/* محتوى الموقع: الثوابت والنصوص. الهيكل (جامعات/كليات/مواد) بقى في السيرفر. */

var SITE_NAME = "منصتك للمذاكرة";

var SLOT_TEMPLATES = {
  files: [
    { title: "ملخصات الفصول", note: "ملخص كل فصل في ملف PDF منفصل." },
    { title: "بنوك الأسئلة", note: "أسئلة كل فصل بالإجابات في الآخر." },
    { title: "امتحانات سابقة", note: "نماذج امتحانات للتدريب." }
  ],
  videos: [
    { title: "شرح الفصول", note: "فيديو لكل فصل، شرح مش قراءة." },
    { title: "حل الأسئلة", note: "حل بنك الأسئلة خطوة بخطوة." }
  ]
};

var SOURCE_NOTE = "الأسماء والمصادر من جداول الكليات المنشورة على مواقعها.";

var YEAR_NAMES = { 1: "سنة أولى", 2: "سنة تانية", 3: "سنة تالتة", 4: "سنة رابعة", 5: "سنة خامسة", 6: "سنة سادسة" };
var TERM_NAMES = { 1: "الترم الأول", 2: "الترم التاني" };

/* الأسماء الإنجليزية للجامعات (مفتاحها رابط الجامعة) */
var UNI_EN = {
  cairo: "Cairo University",
  helwan: "Helwan University (Capital University)",
  ainshams: "Ain Shams University",
  "modern-academy": "Modern Academy in Maadi",
  "mpc-university": "Media Production City University"
};
