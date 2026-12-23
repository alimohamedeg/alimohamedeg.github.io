/* الاتصال بالسيرفر، الجلسة، والبيانات المشتركة */
var S = {
  db: null,
  session: null,
  settings: { admin_id: null, colors: {} },
  profileName: "",
  slots: [],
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

/* رقم الموبايل -> إيميل داخلي (المستخدم مش بيشوفه) */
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
    S.db.from("slots").select("id,year,subject,tab,title,note,kind,storage_path,url,mime,created_at").order("created_at", { ascending: true })
  ];
  return Promise.all(jobs).then(function (res) {
    var st = res[0], sl = res[1];
    if (st && st.data) S.settings = { admin_id: st.data.admin_id || null, colors: st.data.colors || {} };
    if (sl && sl.data) S.slots = sl.data;
    S.loaded = true;
    applyColors(S.settings.colors);
    var prof = S.session ? loadProfile() : Promise.resolve();
    var paths = S.slots.map(function (x) { return x.storage_path; }).filter(Boolean);
    if (!paths.length) return prof;
    return S.db.storage.from("materials").createSignedUrls(paths, 3600).then(function (r) {
      if (!r || !r.data) return;
      var map = {};
      r.data.forEach(function (x) { if (x && x.path && x.signedUrl) map[x.path] = x.signedUrl; });
      S.slots.forEach(function (x) {
        if (x.storage_path && map[x.storage_path]) x.url = map[x.storage_path];
      });
    });
  }).catch(function () {
    S.loaded = true;
  });
}

function slotsFor(year, subjectId, tab) {
  return S.slots.filter(function (s) {
    return Number(s.year) === Number(year) && s.subject === subjectId && s.tab === tab;
  });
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
