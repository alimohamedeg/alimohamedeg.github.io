/* One place for everything that changes.
   Support number: put the phone in international format, digits only, e.g. "201001234567".
   Leave it empty and the two support buttons just say the number is coming. */
const SUPPORT_PHONE = "";

const SUBJECTS = [
  {
    id: "accounting",
    name: "أساسيات المحاسبة المالية",
    short: "المحاسبة المالية",
    accent: "var(--c1)",
    files: [
      { title: "ملخصات الفصول", note: "ملخص كل فصل في ملف PDF منفصل.", href: null },
      { title: "بنوك الأسئلة", note: "أسئلة كل فصل بالإجابات في الآخر.", href: null },
      { title: "امتحانات سابقة", note: "نماذج امتحانات للتدريب.", href: null }
    ],
    videos: [
      { title: "شرح الفصول", note: "فيديو لكل فصل، شرح مش قراءة.", href: null },
      { title: "حل الأسئلة", note: "حل بنك الأسئلة خطوة بخطوة.", href: null }
    ]
  },
  {
    id: "behavior",
    name: "السلوك التنظيمي",
    short: "السلوك التنظيمي",
    accent: "var(--c2)",
    files: [
      { title: "ملخصات الفصول", note: "ملخص كل فصل في ملف PDF منفصل.", href: null },
      { title: "بنوك الأسئلة", note: "أسئلة كل فصل بالإجابات في الآخر.", href: null },
      { title: "امتحانات سابقة", note: "نماذج امتحانات للتدريب.", href: null }
    ],
    videos: [
      { title: "شرح الفصول", note: "فيديو لكل فصل، شرح مش قراءة.", href: null },
      { title: "حل الأسئلة", note: "حل بنك الأسئلة خطوة بخطوة.", href: null }
    ]
  },
  {
    id: "management",
    name: "مقدمة في الإدارة",
    short: "مقدمة في الإدارة",
    accent: "var(--c3)",
    files: [
      { title: "ملخصات الفصول", note: "ملخص كل فصل في ملف PDF منفصل.", href: null },
      { title: "بنوك الأسئلة", note: "أسئلة كل فصل بالإجابات في الآخر.", href: null },
      { title: "امتحانات سابقة", note: "نماذج امتحانات للتدريب.", href: null }
    ],
    videos: [
      { title: "شرح الفصول", note: "فيديو لكل فصل، شرح مش قراءة.", href: null },
      { title: "حل الأسئلة", note: "حل بنك الأسئلة خطوة بخطوة.", href: null }
    ]
  },
  {
    id: "economics",
    name: "مبادئ الاقتصاد",
    short: "مبادئ الاقتصاد",
    accent: "var(--c4)",
    files: [
      { title: "ملخصات الفصول", note: "ملخص كل فصل في ملف PDF منفصل.", href: null },
      { title: "بنوك الأسئلة", note: "أسئلة كل فصل بالإجابات في الآخر.", href: null },
      { title: "امتحانات سابقة", note: "نماذج امتحانات للتدريب.", href: null }
    ],
    videos: [
      { title: "شرح الفصول", note: "فيديو لكل فصل، شرح مش قراءة.", href: null },
      { title: "حل الأسئلة", note: "حل بنك الأسئلة خطوة بخطوة.", href: null }
    ]
  },
  {
    id: "creativity",
    name: "سيكولوجية الإبداع",
    short: "سيكولوجية الإبداع",
    accent: "var(--c5)",
    files: [
      { title: "ملخصات الفصول", note: "ملخص كل فصل في ملف PDF منفصل.", href: null },
      { title: "بنوك الأسئلة", note: "أسئلة كل فصل بالإجابات في الآخر.", href: null },
      { title: "امتحانات سابقة", note: "نماذج امتحانات للتدريب.", href: null }
    ],
    videos: [
      { title: "شرح الفصول", note: "فيديو لكل فصل، شرح مش قراءة.", href: null },
      { title: "حل الأسئلة", note: "حل بنك الأسئلة خطوة بخطوة.", href: null }
    ]
  }
];
