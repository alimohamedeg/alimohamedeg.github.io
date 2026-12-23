/* محتوى الموقع: السنوات والمواد والخانات الافتراضية */

var YEARS = [
  {
    n: 1,
    name: "سنة أولى تجارة",
    short: "سنة أولى",
    accent: "var(--c1)",
    subjects: [
      { id: "accounting", name: "أساسيات المحاسبة المالية", short: "المحاسبة المالية", accent: "var(--c1)" },
      { id: "behavior", name: "السلوك التنظيمي", short: "السلوك التنظيمي", accent: "var(--c2)" },
      { id: "management", name: "مقدمة في الإدارة", short: "مقدمة في الإدارة", accent: "var(--c3)" },
      { id: "economics", name: "مبادئ الاقتصاد", short: "مبادئ الاقتصاد", accent: "var(--c4)" },
      { id: "creativity", name: "سيكولوجية الإبداع", short: "سيكولوجية الإبداع", accent: "var(--c5)" }
    ]
  },
  { n: 2, name: "سنة تانية تجارة", short: "سنة تانية", accent: "var(--c2)", subjects: [] },
  { n: 3, name: "سنة تالتة تجارة", short: "سنة تالتة", accent: "var(--c3)", subjects: [] },
  { n: 4, name: "سنة رابعة تجارة", short: "سنة رابعة", accent: "var(--c4)", subjects: [] }
];

/* الخانات اللي بتظهر لحد ما تتحط ملفات حقيقية */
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

function findYear(n) {
  for (var i = 0; i < YEARS.length; i++) if (YEARS[i].n === Number(n)) return YEARS[i];
  return null;
}
function findSubject(yearN, id) {
  var y = findYear(yearN);
  if (!y) return null;
  for (var i = 0; i < y.subjects.length; i++) if (y.subjects[i].id === id) return y.subjects[i];
  return null;
}
