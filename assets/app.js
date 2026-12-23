/* AM — مواد علي. Routes, views, and wiring. */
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
  var tgBtn = document.getElementById("tgBtn");
  var waBtn = document.getElementById("waBtn");

  var ICON = {
    arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 6l-6 6 6 6"/></svg>',
    chev: '<svg class="ch" viewBox="0 0 24 24" aria-hidden="true"><path d="M14 6l-6 6 6 6"/></svg>',
    files: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 3h6l5 5v13H8z"/><path d="M14 3v5h5"/></svg>',
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M10 8.5l6 3.5-6 3.5z"/></svg>',
    open: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 14L20 4M14 4h6v6"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>'
  };

  window.AM = window.AM || {};
  window.AM.route = route;
  window.AM.icon = ICON;

  /* ---------- home ---------- */
  function renderHome() {
    var cards = YEARS.map(function (y) {
      var n = String(y.n).padStart(2, "0");
      var count = y.subjects.length;
      var meta = count
        ? '<span class="ready">' + count + (count === 1 ? " مادة" : " مواد") + "</span>"
        : "المواد لسه بتتضاف";
      return (
        '<a class="card" href="#/y/' + y.n + '" style="--ac:' + y.accent + '">' +
          '<svg class="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M14 6l-6 6 6 6"/></svg>' +
          '<div class="num">' + n + "</div>" +
          '<div class="name">' + esc(y.name) + "</div>" +
          '<div class="meta">' + meta + "</div>" +
        "</a>"
      );
    }).join("");

    app.innerHTML =
      '<div class="wrap">' +
        '<section class="hero">' +
          '<span class="eyebrow">كلية التجارة</span>' +
          "<h1>موادك كلها في مكان واحد</h1>" +
          "<p>ملخصات وبنوك أسئلة وشرح لكل مادة، سنة ورا سنة، مرتبين وواضحين.</p>" +
        "</section>" +
        '<section class="cards" aria-label="السنوات">' + cards + "</section>" +
        '<footer class="foot">' +
          '<span class="mark">AM</span>' +
          '<div class="line"><span>كلية التجارة</span><span>المواد بتتضاف تدريجيًا</span></div>' +
        "</footer>" +
      "</div>";
    document.title = "مواد علي — كلية التجارة";
  }

  /* ---------- year ---------- */
  function renderYear(y) {
    var body;
    if (!y.subjects.length) {
      body = '<p class="empty-note">المواد لسه بتتضاف. أول ما تنزل مواد السنة دي هتلاقيها هنا، وكل مادة بملفاتها وشرحها.</p>';
    } else {
      body = '<div class="rows">' + y.subjects.map(function (s) {
        var f = slotsFor(y.n, s.id, "files").length;
        var v = slotsFor(y.n, s.id, "videos").length;
        var bits = [];
        if (f) bits.push(f + (f === 1 ? " ملف" : " ملفات"));
        if (v) bits.push(v + (v === 1 ? " فيديو" : " فيديوهات"));
        return (
          '<a class="row" href="#/s/' + y.n + "/" + s.id + '" style="--ac:' + s.accent + '">' +
            '<span class="dot"></span>' +
            '<span class="t">' + esc(s.name) + "</span>" +
            (bits.length ? '<span class="n">' + bits.join(" · ") + "</span>" : "") +
            ICON.chev +
          "</a>"
        );
      }).join("") + "</div>";
    }

    app.innerHTML =
      '<div class="wrap">' +
        '<a class="back" href="#/">' + ICON.arrow + "السنين</a>" +
        '<header class="subj-head">' +
          '<span class="kicker" style="--ac:' + y.accent + '"><span class="dot"></span>المواد</span>' +
          "<h1>" + esc(y.name) + "</h1>" +
        "</header>" +
        body +
        '<footer class="foot"><span class="mark">AM</span><div class="line"><span>' + esc(y.short) + "</span><span>كلية التجارة</span></div></footer>" +
      "</div>";
    document.title = y.name + " — مواد علي";
  }

  /* ---------- subject ---------- */
  function slotCard(item, isVideo) {
    if (isVideo) {
      return (
        '<div class="slot ready">' +
          "<div>" +
            '<div class="t">' + esc(item.title) + "</div>" +
            (item.note ? '<div class="n">' + esc(item.note) + "</div>" : "") +
            '<video controls preload="metadata" src="' + esc(item.url) + '"></video>' +
          "</div>" +
          '<span class="pill ready">جاهز</span>' +
        "</div>"
      );
    }
    return (
      '<div class="slot ready">' +
        "<div>" +
          '<div class="t">' + esc(item.title) + "</div>" +
          (item.note ? '<div class="n">' + esc(item.note) + "</div>" : "") +
          '<a class="open" href="' + esc(item.url) + '" target="_blank" rel="noopener">افتح' + ICON.open + "</a>" +
        "</div>" +
        '<span class="pill ready">جاهز</span>' +
      "</div>"
    );
  }

  function templateCard(item) {
    return (
      '<div class="slot">' +
        "<div>" +
          '<div class="t">' + esc(item.title) + "</div>" +
          '<div class="n">' + esc(item.note) + "</div>" +
        "</div>" +
        '<span class="pill">لسه فاضي</span>' +
      "</div>"
    );
  }

  function renderSubject(y, sub, tab) {
    var isFiles = tab !== "videos";
    var real = slotsFor(y.n, sub.id, isFiles ? "files" : "videos");
    var html = real.length
      ? real.map(function (it) { return slotCard(it, it.kind === "video"); }).join("")
      : SLOT_TEMPLATES[isFiles ? "files" : "videos"].map(templateCard).join("");

    app.innerHTML =
      '<div class="wrap" style="--ac:' + sub.accent + '">' +
        '<a class="back" href="#/y/' + y.n + '">' + ICON.arrow + esc(y.short) + "</a>" +
        '<header class="subj-head">' +
          '<span class="kicker"><span class="dot"></span>' + (isFiles ? "الملفات" : "الشرح") + "</span>" +
          "<h1>" + esc(sub.name) + "</h1>" +
        "</header>" +
        '<nav class="tabs" aria-label="أقسام المادة">' +
          '<a href="#/s/' + y.n + "/" + sub.id + '" class="' + (isFiles ? "on" : "") + '"' + (isFiles ? ' aria-current="page"' : "") + ">" + ICON.files + "الملفات</a>" +
          '<a href="#/s/' + y.n + "/" + sub.id + '/videos" class="' + (!isFiles ? "on" : "") + '"' + (!isFiles ? ' aria-current="page"' : "") + ">" + ICON.play + "الشرح</a>" +
        "</nav>" +
        '<section class="slots" aria-label="' + (isFiles ? "الملفات" : "الشرح") + '">' + html + "</section>" +
        (real.length
          ? ""
          : '<p class="empty-note">الخانات دي بتتملي أول ما الملفات والفيديوهات تجهز. كل خانة بتفضل ظاهرة بشكلها ده لحد ما تتحط.</p>') +
        '<footer class="foot"><span class="mark">AM</span><div class="line"><span>' + esc(y.short) + "</span><span>" + esc(sub.short) + "</span></div></footer>" +
      "</div>";
    document.title = sub.name + " — مواد علي";
  }

  /* ---------- auth screen ---------- */
  function renderAuth(mode, note) {
    var isUp = mode === "up";
    app.innerHTML =
      '<div class="wrap">' +
        '<section class="hero"><span class="eyebrow">مواد علي</span>' +
          "<h1>" + (isUp ? "اعمل حسابك في دقيقة" : "ادخل على موادك") + "</h1>" +
          "<p>رقم الموبايل والباسورد بس. مفيش كود بيتبعت، ومفيش انتظار موافقة.</p></section>" +
        (note ? '<p class="msg err" style="display:block">' + esc(note) + "</p>" : "") +
        '<div class="panel">' +
          '<div class="seg">' +
            '<button id="tabIn" class="' + (!isUp ? "on" : "") + '">دخول</button>' +
            '<button id="tabUp" class="' + (isUp ? "on" : "") + '">حساب جديد</button>' +
          "</div>" +
          '<p class="msg" id="authMsg"></p>' +
          '<form id="authForm">' +
            '<label class="field"><span>رقم الموبايل</span>' +
              '<input class="input" id="phone" type="tel" inputmode="numeric" autocomplete="tel" placeholder="01xxxxxxxxx" dir="ltr"></label>' +
            '<label class="field"><span>الباسورد</span>' +
              '<input class="input" id="pass" type="password" autocomplete="' + (isUp ? "new-password" : "current-password") + '" placeholder="٦ حروف أو أرقام على الأقل" dir="ltr"></label>' +
            '<button class="btn" type="submit" id="authBtn">' + (isUp ? "اعمل الحساب وادخل" : "دخول") + "</button>" +
          "</form>" +
        "</div>" +
        '<p class="empty-note">لو نسيت الباسورد، كلم الدعم من الأيقونات اللي تحت.</p>' +
      "</div>";
    document.title = (isUp ? "حساب جديد" : "دخول") + " — مواد علي";

    document.getElementById("tabIn").addEventListener("click", function () { location.hash = "#/auth"; });
    document.getElementById("tabUp").addEventListener("click", function () { location.hash = "#/auth/up"; });

    var msg = document.getElementById("authMsg");
    var form = document.getElementById("authForm");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var phone = document.getElementById("phone").value;
      var pass = document.getElementById("pass").value;
      msg.className = "msg";
      if (!isValidPhone(phone)) {
        msg.className = "msg err";
        msg.textContent = "اكتب رقم موبايل مصري صح، مثال: 01012345678";
        return;
      }
      if (!pass || pass.length < 6) {
        msg.className = "msg err";
        msg.textContent = "الباسورد لازم ٦ حروف أو أرقام على الأقل.";
        return;
      }
      var btn = document.getElementById("authBtn");
      btn.disabled = true;
      btn.textContent = "لحظة…";
      var p = isUp ? authSignUp(phone, pass) : authSignIn(phone, pass);
      p.then(function (res) {
        if (res.error) throw res.error;
        return finishAuth(res);
      }).catch(function (err) {
        btn.disabled = false;
        btn.textContent = isUp ? "اعمل الحساب وادخل" : "دخول";
        msg.className = "msg err";
        msg.textContent = authError(err);
      });
    });
  }

  function finishAuth(res) {
    var s = res && res.data ? res.data.session : null;
    if (!s) {
      return Promise.resolve().then(function () {
        var msg = document.getElementById("authMsg");
        if (msg) {
          msg.className = "msg err";
          msg.textContent = "الحساب اتعمل بس محتاج تأكيد. كلم الدعم.";
        }
      });
    }
    S.session = s;
    return loadData().then(function () {
      buildDrawer();
      var back = sessionStorage.getItem("am-after-auth") || "#/";
      sessionStorage.removeItem("am-after-auth");
      if (location.hash === back) route(); else location.hash = back;
    });
  }

  /* ---------- not found ---------- */
  function renderNotFound() {
    app.innerHTML =
      '<div class="wrap">' +
        '<section class="hero"><h1>الصفحة مش موجودة</h1><p>يمكن اللينك قديم أو فيه غلطة.</p></section>' +
        '<p><a class="back" href="#/">' + ICON.arrow + "ارجع للرئيسية</a></p>" +
      "</div>";
    document.title = "الصفحة مش موجودة — مواد علي";
  }

  /* ---------- router ---------- */
  function route() {
    var hash = (location.hash || "#/").replace(/^#/, "");
    var parts = hash.split("/").filter(Boolean);

    if (parts.length === 0) return renderHome();
    if (parts[0] === "auth") return renderAuth(parts[1] === "up" ? "up" : "in");

    if (!S.session) {
      sessionStorage.setItem("am-after-auth", location.hash || "#/");
      return renderAuth("in", "المحتوى ده لطلبة مسجلين. ادخل برقمك أو اعمل حساب جديد في ثانية.");
    }

    if (parts[0] === "admin") {
      if (!isAdmin()) return renderNotFound();
      return window.AM.renderAdmin(app);
    }
    if (parts[0] === "y" && parts[1]) {
      var y = findYear(parts[1]);
      return y ? renderYear(y) : renderNotFound();
    }
    if (parts[0] === "s" && parts[1] && parts[2]) {
      var yr = findYear(parts[1]);
      var sub = findSubject(parts[1], parts[2]);
      if (!yr || !sub) return renderNotFound();
      return renderSubject(yr, sub, parts[3] === "videos" ? "videos" : "files");
    }
    return renderNotFound();
  }

  /* ---------- drawer / theme / support ---------- */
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
    var years = YEARS.map(function (y) {
      return '<a href="#/y/' + y.n + '"><span>' + esc(y.name) + '</span><span class="dot" style="background:' + y.accent + '"></span></a>';
    }).join("");
    var adminLink = isAdmin() ? '<a href="#/admin"><span>لوحة التحكم</span></a>' : "";
    var authLink = S.session
      ? '<a href="#" id="signOutLink"><span>خروج</span></a>'
      : '<a href="#/auth"><span>دخول / حساب جديد</span></a>';
    drawerNav.innerHTML =
      '<a href="#/">الرئيسية</a>' +
      '<div class="lbl">السنوات</div>' + years +
      (adminLink ? '<div class="lbl">الإدارة</div>' + adminLink : "") +
      '<div class="lbl">التواصل</div>' +
      '<a href="#" id="drawerSupport"><span>الدعم</span></a>' + authLink;
    var ds = document.getElementById("drawerSupport");
    if (ds) ds.addEventListener("click", function (e) { e.preventDefault(); closeDrawer(); window.open("https://wa.me/" + SUPPORT_PHONE, "_blank", "noopener"); });
    var so = document.getElementById("signOutLink");
    if (so) so.addEventListener("click", function (e) {
      e.preventDefault();
      authSignOut().then(function () {
        S.session = null;
        closeDrawer();
        buildDrawer();
        location.hash = "#/";
        route();
        toast("خرجت من الحساب");
      });
    });
  }

  function applyTheme(t) {
    document.documentElement.dataset.theme = t;
    themeBtn.setAttribute("aria-pressed", t === "dark" ? "true" : "false");
    themeBtn.setAttribute("aria-label", t === "dark" ? "الوضع النهاري" : "الوضع الليلي");
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", t === "dark" ? "#000000" : "#FFFFFF");
  }
  themeBtn.addEventListener("click", function () {
    var next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(next);
    try { localStorage.setItem("am-theme", next); } catch (e) {}
  });

  tgBtn.addEventListener("click", function () { window.open("https://t.me/+" + SUPPORT_PHONE, "_blank", "noopener"); });
  waBtn.addEventListener("click", function () { window.open("https://wa.me/" + SUPPORT_PHONE, "_blank", "noopener"); });

  menuBtn.addEventListener("click", openDrawer);
  closeBtn.addEventListener("click", closeDrawer);
  scrim.addEventListener("click", closeDrawer);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeDrawer(); });
  drawerNav.addEventListener("click", function (e) { if (e.target.closest("a")) closeDrawer(); });
  window.addEventListener("hashchange", function () { route(); window.scrollTo(0, 0); });
  window.addEventListener("scroll", function () { hdr.classList.toggle("scrolled", window.scrollY > 6); }, { passive: true });

  /* ---------- boot ---------- */
  buildDrawer();
  applyTheme(document.documentElement.dataset.theme || "light");

  if (!S.db) {
    app.innerHTML = '<div class="wrap"><p class="empty-note">الموقع مش قادر يوصل للسيرفر. اتأكد من النت وجرّب تحديث الصفحة.</p></div>';
    return;
  }

  S.db.auth.getSession().then(function (r) {
    S.session = r && r.data ? r.data.session : null;
    return loadData();
  }).catch(function () {
    return loadData();
  }).then(function () {
    buildDrawer();
    route();
    hdr.classList.toggle("scrolled", window.scrollY > 6);
    S.db.auth.onAuthStateChange(function (evt, sess) {
      if (evt === "SIGNED_OUT") {
        S.session = null;
        buildDrawer();
        route();
      }
    });
  });

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("./sw.js").catch(function () {});
    });
  }
})();
