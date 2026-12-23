/* AM — مواد علي. Small vanilla app: hash routes, two views. */
(function () {
  "use strict";

  var app = document.getElementById("app");
  var hdr = document.getElementById("hdr");
  var drawer = document.getElementById("drawer");
  var scrim = document.getElementById("scrim");
  var menuBtn = document.getElementById("menuBtn");
  var closeBtn = document.getElementById("closeBtn");
  var themeBtn = document.getElementById("themeBtn");
  var drawerNav = document.getElementById("drawerNav");
  var toastEl = document.getElementById("toast");
  var tgBtn = document.getElementById("tgBtn");
  var waBtn = document.getElementById("waBtn");

  var ICON = {
    arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 6l-6 6 6 6"/></svg>',
    files: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 3h6l5 5v13H8z"/><path d="M14 3v5h5"/></svg>',
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M10 8.5l6 3.5-6 3.5z"/></svg>',
    open: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 14L20 4M14 4h6v6"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>'
  };

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function readyCount(list) {
    return list.filter(function (s) { return !!s.href; }).length;
  }
  function findSubject(id) {
    for (var i = 0; i < SUBJECTS.length; i++) if (SUBJECTS[i].id === id) return SUBJECTS[i];
    return null;
  }
  function metaLine(sub) {
    var f = readyCount(sub.files), v = readyCount(sub.videos);
    if (!f && !v) return "لسه مفيش ملفات ولا فيديوهات";
    var parts = [];
    if (f) parts.push(f + (f === 1 ? " ملف" : " ملفات"));
    if (v) parts.push(v + (v === 1 ? " فيديو" : " فيديوهات"));
    return '<span class="ready">' + parts.join(" · ") + "</span>";
  }

  /* ---------- views ---------- */

  function renderHome() {
    var cards = SUBJECTS.map(function (s, i) {
      var n = String(i + 1).padStart(2, "0");
      return (
        '<a class="card" href="#/s/' + s.id + '" style="--ac:' + s.accent + '">' +
          '<svg class="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M14 6l-6 6 6 6"/></svg>' +
          '<div class="num">' + n + "</div>" +
          '<div class="name">' + esc(s.name) + "</div>" +
          '<div class="meta">' + metaLine(s) + "</div>" +
        "</a>"
      );
    }).join("");

    app.innerHTML =
      '<div class="wrap">' +
        '<section class="hero">' +
          '<span class="eyebrow">سنة أولى · تجارة</span>' +
          "<h1>موادك كلها في مكان واحد</h1>" +
          "<p>ملخصات وبنوك أسئلة وشرح لكل مادة، مرتبين وواضحين.</p>" +
        "</section>" +
        '<section class="cards" aria-label="المواد">' + cards + "</section>" +
        '<footer class="foot">' +
          '<span class="mark">AM</span>' +
          '<div class="line"><span>سنة أولى تجارة</span><span>المواد بتتضاف تدريجيًا</span></div>' +
        "</footer>" +
      "</div>";
    document.title = "مواد علي — سنة أولى تجارة";
  }

  function slotHtml(sub, item) {
    var ready = !!item.href;
    return (
      '<div class="slot' + (ready ? " ready" : "") + '">' +
        "<div>" +
          '<div class="t">' + esc(item.title) + "</div>" +
          '<div class="n">' + esc(item.note) + "</div>" +
          (ready
            ? '<a class="open" href="' + esc(item.href) + '" target="_blank" rel="noopener">افتح' + ICON.open + "</a>"
            : "") +
        "</div>" +
        '<span class="pill' + (ready ? " ready" : "") + '">' + (ready ? "جاهز" : "لسه فاضي") + "</span>" +
      "</div>"
    );
  }

  function renderSubject(sub, tab) {
    var isFiles = tab !== "videos";
    var list = isFiles ? sub.files : sub.videos;
    var slots = list.map(function (it) { return slotHtml(sub, it); }).join("");
    var allEmpty = readyCount(sub.files) + readyCount(sub.videos) === 0;

    app.innerHTML =
      '<div class="wrap" style="--ac:' + sub.accent + '">' +
        '<a class="back" href="#/">' + ICON.arrow + "كل المواد</a>" +
        '<header class="subj-head">' +
          '<span class="kicker"><span class="dot"></span>' + (isFiles ? "الملفات" : "الشرح") + "</span>" +
          "<h1>" + esc(sub.name) + "</h1>" +
        "</header>" +
        '<nav class="tabs" aria-label="أقسام المادة">' +
          '<a href="#/s/' + sub.id + '" class="' + (isFiles ? "on" : "") + '"' + (isFiles ? ' aria-current="page"' : "") + ">" + ICON.files + "الملفات</a>" +
          '<a href="#/s/' + sub.id + '/videos" class="' + (!isFiles ? "on" : "") + '"' + (!isFiles ? ' aria-current="page"' : "") + ">" + ICON.play + "الشرح</a>" +
        "</nav>" +
        '<section class="slots" aria-label="' + (isFiles ? "الملفات" : "الشرح") + '">' + slots + "</section>" +
        (allEmpty
          ? '<p class="empty-note">الخانات دي بتتملي أول ما الملفات والفيديوهات تجهز. كل خانة بتفضل ظاهرة بشكلها ده لحد ما تتحط، عشان تعرف إيه اللي ناقص.</p>'
          : "") +
        '<footer class="foot"><span class="mark">AM</span><div class="line"><span>سنة أولى تجارة</span><span>' + esc(sub.short) + "</span></div></footer>" +
      "</div>";
    document.title = sub.name + " — مواد علي";
  }

  function renderNotFound() {
    app.innerHTML =
      '<div class="wrap">' +
        '<section class="hero"><h1>الصفحة مش موجودة</h1>' +
        '<p>يمكن اللينك قديم أو فيه غلطة.</p></section>' +
        '<p><a class="back" href="#/">' + ICON.arrow + "ارجع للرئيسية</a></p>" +
      "</div>";
    document.title = "الصفحة مش موجودة — مواد علي";
  }

  /* ---------- router ---------- */

  function route() {
    var hash = (location.hash || "#/").replace(/^#/, "");
    var parts = hash.split("/").filter(Boolean); // e.g. ["s","accounting","videos"]
    if (parts.length === 0) return renderHome();
    if (parts[0] === "s" && parts[1]) {
      var sub = findSubject(parts[1]);
      if (sub) return renderSubject(sub, parts[2] === "videos" ? "videos" : "files");
    }
    return renderNotFound();
  }

  function closeDrawer() {
    drawer.classList.remove("on");
    scrim.classList.remove("on");
    drawer.setAttribute("aria-hidden", "true");
    menuBtn.setAttribute("aria-expanded", "false");
    document.body.classList.remove("no-scroll");
  }
  function openDrawer() {
    drawer.classList.add("on");
    scrim.classList.add("on");
    drawer.setAttribute("aria-hidden", "false");
    menuBtn.setAttribute("aria-expanded", "true");
    document.body.classList.add("no-scroll");
  }

  function buildDrawer() {
    var links = SUBJECTS.map(function (s) {
      return '<a href="#/s/' + s.id + '"><span>' + esc(s.short) + '</span><span class="dot" style="background:' + s.accent + '"></span></a>';
    }).join("");
    drawerNav.innerHTML =
      '<a href="#/">الرئيسية</a>' +
      '<div class="lbl">المواد</div>' + links +
      '<div class="lbl">التواصل</div>' +
      '<a href="#" id="drawerSupport"><span>الدعم</span><span class="dot" style="background:var(--c3)"></span></a>';
    var ds = document.getElementById("drawerSupport");
    if (ds) ds.addEventListener("click", function (e) { e.preventDefault(); closeDrawer(); supportTap(); });
  }

  /* ---------- theme ---------- */

  function applyTheme(t) {
    document.documentElement.dataset.theme = t;
    themeBtn.setAttribute("aria-pressed", t === "dark" ? "true" : "false");
    themeBtn.setAttribute("aria-label", t === "dark" ? "الوضع النهاري" : "الوضع الليلي");
  }
  themeBtn.addEventListener("click", function () {
    var next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(next);
    try { localStorage.setItem("am-theme", next); } catch (e) {}
  });

  /* ---------- support ---------- */

  var toastTimer;
  function toast(msg) {
    var span = toastEl.querySelector("span");
    span.textContent = msg;
    toastEl.classList.add("on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("on"); }, 3200);
  }
  function supportTap() {
    if (!SUPPORT_PHONE) {
      toast("رقم الدعم لسه موصلش — هيشتغل أول ما يوصل.");
      return false;
    }
    return true;
  }
  tgBtn.addEventListener("click", function () {
    if (supportTap()) window.open("https://t.me/+" + SUPPORT_PHONE, "_blank", "noopener");
  });
  waBtn.addEventListener("click", function () {
    if (supportTap()) window.open("https://wa.me/" + SUPPORT_PHONE, "_blank", "noopener");
  });

  /* ---------- wiring ---------- */

  menuBtn.addEventListener("click", openDrawer);
  closeBtn.addEventListener("click", closeDrawer);
  scrim.addEventListener("click", closeDrawer);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeDrawer(); });
  drawerNav.addEventListener("click", function (e) {
    if (e.target.closest("a")) closeDrawer();
  });
  window.addEventListener("hashchange", function () {
    route();
    window.scrollTo(0, 0);
  });
  window.addEventListener("scroll", function () {
    hdr.classList.toggle("scrolled", window.scrollY > 6);
  }, { passive: true });

  buildDrawer();
  applyTheme(document.documentElement.dataset.theme || "light");
  route();
  hdr.classList.toggle("scrolled", window.scrollY > 6);

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("./sw.js").catch(function () {});
    });
  }
})();
