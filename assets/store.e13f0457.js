/* الاتصال بالسيرفر، الجلسة، والبيانات المشتركة */
var S = {
  db: null,
  session: null,
  settings: { admin_id: null, colors: {} },
  profileName: "",
  universities: [],
  faculties: [],
  subjects: [],
  departments: [],
  terms: [],
  materials: [],
  loaded: false
};

if (window.supabase && window.supabase.createClient) {
  S.db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
}

/* ---------- helpers ---------- */
function esc(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
}

function toast(msg) {
  var el = document.getElementById("toast");
  if (!el) return;
  var span = el.querySelector("span");
  span.textContent = msg;
  el.classList.add("on");
  clearTimeout(toast._t);
  toast._t = setTimeout(function () { el.classList.remove("on"); }, 3200);
}

function phoneDigits(raw) {
  var d = String(raw || "").replace(/[^\d]/g, "");
  if (d.indexOf("00") === 0) d = d.slice(2);
  if (d.indexOf("20") === 0 && d.length >= 12) d = d.slice(2);
  d = d.replace(/^0+/, "");
  if (d.length === 10) d = "20" + d;
  return d;
}

function isValidPhone(raw) {
  return /^20(1[0125]\d{8})$/.test(phoneDigits(raw));
}

/* رقم الموبايل -> ايميل داخلي (المستخدم مش بيشوفه) */
function phoneEmail(raw) {
  return phoneDigits(raw) + "@" + PHONE_MAIL_DOMAIN;
}

function isAdmin() {
  return !!(S.session && S.settings.admin_id && S.session.user && S.session.user.id === S.settings.admin_id);
}

/* ---------- data ---------- */
function loadData() {
  if (!S.db) return Promise.resolve();
  var jobs = [
    S.db.from("site_settings").select("admin_id,colors").eq("id", 1).maybeSingle(),
    S.db.from("universities").select("id,slug,name,note,monogram,sort_order").order("sort_order", { ascending: true }),
    S.db.from("faculties").select("id,university_id,name,note,sort_order,year_count,prep_first").order("sort_order", { ascending: true }),
    S.db.from("subjects").select("id,faculty_id,department_id,year,term,track,name,sort_order").order("sort_order", { ascending: true }),
    S.db.from("departments").select("id,faculty_id,name,note,sort_order,year_count,years_from,prep_first").order("sort_order", { ascending: true }),
    S.db.from("term_meta").select("faculty_id,year,term,schedule_year,note,source"),
    S.db.from("materials").select("id,subject_id,tab,title,note,kind,storage_path,url,mime,created_at").order("created_at", { ascending: true })
  ];
  return Promise.all(jobs).then(function (res) {
    var st = res[0];
    if (st && st.data) S.settings = { admin_id: st.data.admin_id || null, colors: st.data.colors || {} };
    S.universities = (res[1] && res[1].data) || [];
    S.faculties = (res[2] && res[2].data) || [];
    S.subjects = (res[3] && res[3].data) || [];
    S.departments = (res[4] && res[4].data) || [];
    S.terms = (res[5] && res[5].data) || [];
    S.materials = (res[6] && res[6].data) || [];
    S.loaded = true;
    applyColors(S.settings.colors);
    var prof = S.session ? loadProfile() : Promise.resolve();
    return prof.then(signUrls);
  }).catch(function () {
    S.loaded = true;
  });
}

/* روابط الملفات بتتولد للطلبة المسجلين بس — الباسكت نفسه مقفول */
function signUrls() {
  if (!S.session) {
    S.materials.forEach(function (m) { m.url = null; });
    return Promise.resolve();
  }
  var paths = S.materials.map(function (m) { return m.storage_path; }).filter(Boolean);
  if (!paths.length) return Promise.resolve();
  var chunks = [];
  for (var i = 0; i < paths.length; i += 50) chunks.push(paths.slice(i, i + 50));
  return Promise.all(chunks.map(function (c) {
    return S.db.storage.from("materials").createSignedUrls(c, 3600).then(function (r) {
      return (r && r.data) || [];
    }).catch(function () { return []; });
  })).then(function (lists) {
    var map = {};
    lists.forEach(function (list) {
      list.forEach(function (x) { if (x && x.path && x.signedUrl) map[x.path] = x.signedUrl; });
    });
    S.materials.forEach(function (m) {
      if (m.storage_path && map[m.storage_path]) m.url = map[m.storage_path];
    });
  });
}

/* ---------- lookups ---------- */
function uniBySlug(slug) {
  for (var i = 0; i < S.universities.length; i++) if (S.universities[i].slug === slug) return S.universities[i];
  return null;
}
function facById(id) {
  for (var i = 0; i < S.faculties.length; i++) if (S.faculties[i].id === id) return S.faculties[i];
  return null;
}
function uniOf(fac) {
  if (!fac) return null;
  for (var i = 0; i < S.universities.length; i++) if (S.universities[i].id === fac.university_id) return S.universities[i];
  return null;
}
function facultiesOf(uniId) {
  return S.faculties.filter(function (f) { return f.university_id === uniId; });
}
function subjectById(id) {
  for (var i = 0; i < S.subjects.length; i++) if (S.subjects[i].id === id) return S.subjects[i];
  return null;
}
function subjectsOf(facId, year, term) {
  return S.subjects.filter(function (s) {
    if (s.faculty_id !== facId) return false;
    if (s.department_id) return false;
    if (year && Number(s.year) !== Number(year)) return false;
    if (term && Number(s.term) !== Number(term)) return false;
    return true;
  });
}

/* ---------- departments ---------- */
function departmentsOf(facId) {
  return S.departments.filter(function (d) { return d.faculty_id === facId; });
}
function deptById(id) {
  for (var i = 0; i < S.departments.length; i++) if (S.departments[i].id === id) return S.departments[i];
  return null;
}
/* subjects inside a scope: a department, or a faculty that has no departments */
function subjectsIn(scope, year, term) {
  return S.subjects.filter(function (s) {
    if (scope.kind === "d") {
      if (s.department_id !== scope.id) return false;
    } else {
      if (s.faculty_id !== scope.id || s.department_id) return false;
    }
    if (year && Number(s.year) !== Number(year)) return false;
    if (term && Number(s.term) !== Number(term)) return false;
    return true;
  });
}
function materialsOf(subjectId, tab) {
  return S.materials.filter(function (m) {
    return m.subject_id === subjectId && m.tab === tab;
  });
}
function termMeta(facId, year, term) {
  for (var i = 0; i < S.terms.length; i++) {
    var t = S.terms[i];
    if (t.faculty_id === facId && Number(t.year) === Number(year) && Number(t.term) === Number(term)) return t;
  }
  return null;
}
/* عدد سنوات الكلية — خاصية في الكلية نفسها، مش رقم ثابت */
function facYears(f) {
  if (!f) return 4;
  var n = f.year_count;
  return (n === null || n === undefined || n === "") ? 4 : Number(n);
}
function isPrepFirst(f) { return !!(f && f.prep_first); }
function yearLabel(f, n) {
  n = Number(n);
  if (n === 1 && isPrepFirst(f)) return "سنة إعدادية";
  return YEAR_NAMES[n] || ("سنة " + n);
}
function facultySubjectCount(facId) {
  return subjectsOf(facId).length;
}
function materialCount(subjectId) {
  return S.materials.filter(function (m) { return m.subject_id === subjectId; }).length;
}

/* ---------- colours ---------- */
var COLOR_KEYS = ["c1", "c2", "c3", "c4", "c5"];
var COLOR_LABELS = ["اللون الأول", "اللون التاني", "اللون التالت", "اللون الرابع", "اللون الخامس"];

function luminance(hex) {
  var r = parseInt(hex.slice(1, 3), 16) / 255;
  var g = parseInt(hex.slice(3, 5), 16) / 255;
  var b = parseInt(hex.slice(5, 7), 16) / 255;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function applyColors(colors) {
  if (!colors) return;
  COLOR_KEYS.forEach(function (k) {
    var v = colors[k];
    if (v && /^#[0-9a-fA-F]{6}$/.test(v)) {
      document.documentElement.style.setProperty("--" + k, v);
      /* a very light accent can't carry text on a white page */
      document.documentElement.style.setProperty("--" + k + "-text", luminance(v) > 0.72 ? "var(--ink)" : "var(--" + k + ")");
    }
  });
}

/* ---------- auth ---------- */
function authSignUp(phone, password, name) {
  return S.db.auth.signUp({
    email: phoneEmail(phone),
    password: password,
    options: { data: { name: name } }
  });
}

function saveProfile(name) {
  if (!S.session || !S.session.user) return Promise.resolve();
  S.profileName = name || "";
  return S.db.from("profiles").upsert({
    id: S.session.user.id,
    name: name || null,
    phone: phoneDigits(S.session.user.email || "")
  }).then(function () {}).catch(function () {});
}

function loadProfile() {
  if (!S.session || !S.session.user) return Promise.resolve();
  return S.db.from("profiles").select("name").eq("id", S.session.user.id).maybeSingle().then(function (r) {
    if (r && r.data && r.data.name) S.profileName = r.data.name;
  }).catch(function () {});
}

function recordOpen(key, name) {
  if (!S.session || !S.session.user) return;
  var seen = "am-open-" + key;
  try { if (sessionStorage.getItem(seen)) return; sessionStorage.setItem(seen, "1"); } catch (e) {}
  S.db.from("user_opens").insert({ user_id: S.session.user.id, subject_key: key, subject_name: name }).then(function () {}).catch(function () {});
}
function authSignIn(phone, password) {
  return S.db.auth.signInWithPassword({ email: phoneEmail(phone), password: password });
}
function authSignOut() {
  return S.db.auth.signOut();
}
function authError(err) {
  var m = (err && (err.message || err.error_description || err.msg)) || "";
  if (/already registered|already been registered|User already/i.test(m)) return "الرقم ده معمول له حساب قبل كده. جرّب تسجل دخول.";
  if (/Invalid login credentials/i.test(m)) return "الرقم أو الباسورد غلط. جرّب تاني.";
  if (/Password should be at least/i.test(m)) return "الباسورد قصير. لازم ٦ حروف أو أرقام على الأقل.";
  if (/rate limit|Too many/i.test(m)) return "في محاولات كتير دلوقتي. استنى شوية وجرّب تاني.";
  if (/Unable to validate email/i.test(m)) return "اتأكد من رقم الموبايل.";
  return m || "حصلت مشكلة. جرّب تاني.";
}
