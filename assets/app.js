/* AM — مواد كلية التجارة جامعة القاهرة. Routes, views, and wiring. */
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

  var ACCENTS = ["var(--c1)", "var(--c2)", "var(--c3)", "var(--c4)", "var(--c5)"];

  function accentFor(i) { return ACCENTS[i % ACCENTS.length]; }

  function countSubjects(node) {
    var n = 0;
    (node.children || []).forEach(function (c) {
      n += c.type === "subject" ? 1 : countSubjects(c);
    });
    return n;
  }

  function subjectCount(level, key) {
    return S.slots.filter(function (s) {
      return Number(s.year) === Number(level) && s.subject === key;
    }).length;
  }

  function numLabel(n) { return String(n).padStart(2, "0"); }

  /* ---------- home ---------- */
  function renderHome() {
    var cards = LEVELS.map(function (lv, i) {
      var total = countSubjects(lv);
      return (
        '<a class="card" href="#/y/' + lv.n + '" style="--ac:' + accentFor(i) + ';--act:var(--' + 'c' + ((i % 5) + 1) + '-text)">' +
          '<svg class="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M14 6l-6 6 6 6"/></svg>' +
          '<div class="num">' + numLabel(lv.n) + "</div>" +
          '<div class="name">' + esc(lv.name) + "</div>" +
          '<div class="meta"><span class="ready">' + total + " مادة</span> · " + lv.children.length + " ترم</div>" +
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
        '<section class="cards" aria-label="المستويات">' + cards + "</section>" +
        '<footer class="foot">' +
          '<span class="mark">AM</span>' +
          '<div class="line"><span>كلية التجارة</span><span>' + esc(SOURCE_NOTE) + "</span></div>" +
        "</footer>" +
      "</div>";
    document.title = "مواد كلية التجارة جامعة القاهرة";
  }

  /* ---------- level: its terms ---------- */
  function renderLevel(lv, i) {
    var rows = lv.children.map(function (t, j) {
      var total = countSubjects(t);
      return (
        '<a class="card" href="#/y/' + lv.n + "/" + t.id + '" style="--ac:' + accentFor(i + j) + '">' +
          '<svg class="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M14 6l-6 6 6 6"/></svg>' +
          '<div class="num">' + numLabel(j + 1) + "</div>" +
          '<div class="name">' + esc(t.name) + "</div>" +
          '<div class="meta"><span class="ready">' + total + " مادة</span>" +
            (t.year ? " · " + esc(t.year) : "") + "</div>" +
        "</a>"
      );
    }).join("");

    app.innerHTML =
      '<div class="wrap">' +
        '<a class="back" href="#/">' + ICON.arrow + "السنين</a>" +
        '<header class="subj-head">' +
          '<span class="kicker" style="--ac:' + accentFor(i) + '"><span class="dot"></span>الترمات</span>' +
          "<h1>" + esc(lv.name) + "</h1>" +
        "</header>" +
        '<section class="cards">' + rows + "</section>" +
        '<footer class="foot"><span class="mark">AM</span><div class="line"><span>' + esc(lv.short) + "</span><span>كلية التجارة</span></div></footer>" +
      "</div>";
    document.title = lv.name + " — مواد كلية التجارة جامعة القاهرة";
  }

  /* ---------- group page: subjects and/or sub-groups ---------- */
  function renderGroup(lv, node, segs, trail) {
    var crumb = trail.map(function (t) { return t.name; }).filter(Boolean);
    var parentHref = "#/y/" + lv.n + (segs.length > 1 ? "/" + segs.slice(0, -1).join("/") : "");
    var items = (node.children || []).map(function (ch, j) {
      if (ch.type === "subject") {
        var key = segs.concat([ch.id]).join("/");
        var n = subjectCount(lv.n, key);
        return (
          '<a class="row" href="#/s/' + lv.n + "/" + key + '" style="--ac:' + accentFor(j) + '">' +
            '<span class="dot"></span><span class="t">' + esc(ch.name) + "</span>" +
            (n ? '<span class="n">' + n + (n === 1 ? " عنصر" : " عناصر") + "</span>" : "") +
            ICON.chev +
          "</a>"
        );
      }
      var cnt = countSubjects(ch);
      return (
        '<a class="row" href="#/y/' + lv.n + "/" + segs.concat([ch.id]).join("/") + '" style="--ac:' + accentFor(j) + '">' +
          '<span class="dot"></span><span class="t">' + esc(ch.name) + "</span>" +
          '<span class="n">' + cnt + " مادة</span>" + ICON.chev +
        "</a>"
      );
    }).join("");

    app.innerHTML =
      '<div class="wrap">' +
        '<a class="back" href="' + parentHref + '">' + ICON.arrow + (crumb.length ? esc(crumb[crumb.length - 1]) : "رجوع") + "</a>" +
        '<header class="subj-head">' +
          '<span class="kicker" style="--ac:' + accentFor(0) + '"><span class="dot"></span>' + esc(lv.short) + "</span>" +
          "<h1>" + esc(node.name) + "</h1>" +
          (node.year ? '<p class="empty-note" style="margin-top:0">جدول ' + esc(node.year) + "</p>" : "") +
        "</header>" +
        (node.note ? '<p class="empty-note">' + esc(node.note) + "</p>" : "") +
        '<section class="rows" aria-label="' + esc(node.name) + '">' + items + "</section>" +
        (node.source
          ? '<p class="empty-note">المصدر: <a href="' + esc(node.source) + '" target="_blank" rel="noopener" style="text-decoration:underline">جدول الكلية المنشور</a></p>'
          : "") +
        '<footer class="foot"><span class="mark">AM</span><div class="line"><span>' + esc(lv.short) + "</span><span>كلية التجارة</span></div></footer>" +
      "</div>";
    document.title = node.name + " — مواد كلية التجارة جامعة القاهرة";
  }

  /* ---------- subject ---------- */
  function slotCard(item) {
    if (item.kind === "video") {
      return (
        '<div class="slot ready"><div>' +
          '<div class="t">' + esc(item.title) + "</div>" +
          (item.note ? '<div class="n">' + esc(item.note) + "</div>" : "") +
          '<video controls preload="metadata" src="' + esc(item.url) + '"></video>' +
        '</div><span class="pill ready">جاهز</span></div>'
      );
    }
    return (
      '<div class="slot ready"><div>' +
        '<div class="t">' + esc(item.title) + "</div>" +
        (item.note ? '<div class="n">' + esc(item.note) + "</div>" : "") +
        '<a class="open" href="' + esc(item.url) + '" target="_blank" rel="noopener">افتح' + ICON.open + "</a>" +
      '</div><span class="pill ready">جاهز</span></div>'
    );
  }

  function templateCard(item) {
    return (
      '<div class="slot"><div>' +
        '<div class="t">' + esc(item.title) + "</div>" +
        '<div class="n">' + esc(item.note) + "</div>" +
      '</div><span class="pill">لسه فاضي</span></div>'
    );
  }

  function renderSubject(lv, sub, segs, trail, tab) {
    var isFiles = tab !== "videos";
    var key = segs.join("/");
    var real = S.slots.filter(function (s) {
      return Number(s.year) === Number(lv.n) && s.subject === key && s.tab === (isFiles ? "files" : "videos");
    });
    var html = real.length
      ? real.map(slotCard).join("")
      : SLOT_TEMPLATES[isFiles ? "files" : "videos"].map(templateCard).join("");
    var parentHref = "#/y/" + lv.n + (segs.length > 1 ? "/" + segs.slice(0, -1).join("/") : "");
    var backName = trail.length ? trail[trail.length - 1].name : lv.short;
    recordOpen(key, sub.name);

    app.innerHTML =
      '<div class="wrap" style="--ac:' + accentFor(0) + '">' +
        '<a class="back" href="' + parentHref + '">' + ICON.arrow + esc(backName) + "</a>" +
        '<header class="subj-head">' +
          '<span class="kicker"><span class="dot"></span>' + (isFiles ? "الملفات" : "الشرح") + "</span>" +
          "<h1>" + esc(sub.name) + "</h1>" +
        "</header>" +
        '<nav class="tabs" aria-label="أقسام المادة">' +
          '<a href="#/s/' + lv.n + "/" + key + '" class="' + (isFiles ? "on" : "") + '"' + (isFiles ? ' aria-current="page"' : "") + ">" + ICON.files + "الملفات</a>" +
          '<a href="#/s/' + lv.n + "/" + key + '/videos" class="' + (!isFiles ? "on" : "") + '"' + (!isFiles ? ' aria-current="page"' : "") + ">" + ICON.play + "الشرح</a>" +
        "</nav>" +
        '<section class="slots" aria-label="' + (isFiles ? "الملفات" : "الشرح") + '">' + html + "</section>" +
        (real.length ? "" : '<p class="empty-note">الخانات دي بتتملي أول ما الملفات والفيديوهات تجهز.</p>') +
        '<footer class="foot"><span class="mark">AM</span><div class="line"><span>' + esc(lv.short) + "</span><span>" + esc(sub.name) + "</span></div></footer>" +
      "</div>";
    document.title = sub.name + " — مواد كلية التجارة جامعة القاهرة";
  }

  /* ---------- auth screen ---------- */
  function renderAuthChoice(note) {
    app.innerHTML =
      '<div class="wrap">' +
        '<section class="hero"><span class="eyebrow">كلية التجارة · جامعة القاهرة</span>' +
          "<h1>موادك كلها في مكان واحد</h1>" +
          "<p>سنة ورا سنة: ملفات وشرح لكل مادة. ادخل بحسابك أو اعمل حساب في دقيقة.</p></section>" +
        (note ? '<p class="msg err" style="display:block">' + esc(note) + "</p>" : "") +
        '<div class="choice">' +
          '<a class="btn big" href="#/auth/up">حساب جديد</a>' +
          '<a class="btn big ghost" href="#/auth/in">تسجيل الدخول</a>' +
        "</div>" +
        '<p class="empty-note">رقم الموبايل والباسورد بس. مفيش كود بيتبعت، ومفيش انتظار موافقة.</p>' +
        '<footer class="foot"><span class="mark">AM</span><div class="line"><span>كلية التجارة</span><span>' + esc(SOURCE_NOTE) + "</span></div></footer>" +
      "</div>";
    document.title = "مواد كلية التجارة جامعة القاهرة";
  }

  function renderAuth(mode, note) {
    var isUp = mode === "up";
    app.innerHTML =
      '<div class="wrap">' +
        '<section class="hero"><span class="eyebrow">كلية التجارة · جامعة القاهرة</span>' +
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
            (isUp ? '<label class="field"><span>اسمك</span><input class="input" id="name" type="text" autocomplete="name" placeholder="اكتب اسمك"></label>' : '') +
            '<label class="field"><span>رقم الموبايل</span>' +
              '<input class="input" id="phone" type="tel" inputmode="numeric" autocomplete="tel" placeholder="01xxxxxxxxx" dir="ltr"></label>' +
            '<label class="field"><span>الباسورد</span>' +
              '<input class="input" id="pass" type="password" autocomplete="' + (isUp ? "new-password" : "current-password") + '" placeholder="٦ حروف أو أرقام على الأقل" dir="ltr"></label>' +
            '<button class="btn" type="submit" id="authBtn">' + (isUp ? "اعمل الحساب وادخل" : "دخول") + "</button>" +
          "</form>" +
        "</div>" +
        '<p class="empty-note">لو نسيت الباسورد، كلم الدعم من الأيقونات اللي تحت.</p>' +
      "</div>";
    document.title = (isUp ? "حساب جديد" : "دخول") + " — مواد كلية التجارة جامعة القاهرة";

    document.getElementById("tabIn").addEventListener("click", function () { location.hash = "#/auth/in"; });
    document.getElementById("tabUp").addEventListener("click", function () { location.hash = "#/auth/up"; });

    var msg = document.getElementById("authMsg");
    document.getElementById("authForm").addEventListener("submit", function (e) {
      e.preventDefault();
      var phone = document.getElementById("phone").value;
      var pass = document.getElementById("pass").value;
      var nameEl = document.getElementById("name");
      var name = nameEl ? nameEl.value.trim() : "";
      msg.className = "msg";
      if (isUp && name.length < 2) {
        msg.className = "msg err";
        msg.textContent = "اكتب اسمك الأول.";
        return;
      }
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
      var p = isUp ? authSignUp(phone, pass, name) : authSignIn(phone, pass);
      p.then(function (res) {
        if (res.error) throw res.error;
        return finishAuth(res, isUp, name);
      }).catch(function (err) {
        btn.disabled = false;
        btn.textContent = isUp ? "اعمل الحساب وادخل" : "دخول";
        msg.className = "msg err";
        msg.textContent = authError(err);
      });
    });
  }

  function finishAuth(res, isUp, name) {
    var s = res && res.data ? res.data.session : null;
    if (!s) {
      var msg = document.getElementById("authMsg");
      if (msg) {
        msg.className = "msg err";
        msg.textContent = "الحساب اتعمل بس محتاج تأكيد. كلم الدعم.";
      }
      return;
    }
    S.session = s;
    var pending = (isUp && name) ? saveProfile(name) : loadProfile();
    return pending.then(function () { return loadData(); }).then(function () {
      buildDrawer();
      paintGreeting();
      var back = sessionStorage.getItem("after-auth") || sessionStorage.getItem("am-after-auth") || "#/";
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
    document.title = "الصفحة مش موجودة — مواد كلية التجارة جامعة القاهرة";
  }

  /* ---------- router ---------- */
  function route() {
    var hash = (location.hash || "#/").replace(/^#/, "");
    var parts = hash.split("/").filter(Boolean);

    if (parts[0] === "auth") {
      if (parts[1] === "up") return renderAuth("up");
      if (parts[1] === "in") return renderAuth("in");
      return renderAuthChoice();
    }

    if (!S.session) {
      sessionStorage.setItem("am-after-auth", location.hash || "#/");
      return renderAuthChoice("الموقع ده لطلبة مسجلين. سجل دخولك أو اعمل حساب جديد في ثانية.");
    }

    if (parts.length === 0) return renderHome();

    if (parts[0] === "admin") {
      if (!isAdmin()) return renderNotFound();
      return window.AM.renderAdmin(app, parts.slice(1));
    }

    if (parts[0] === "y" && parts[1]) {
      var lv = findLevel(parts[1]);
      if (!lv) return renderNotFound();
      if (parts.length === 2) return renderLevel(lv, LEVELS.indexOf(lv));
      var segs = parts.slice(2);
      var r = resolvePath(lv.n, segs);
      if (!r) return renderNotFound();
      if (r.node.type === "subject") return renderSubject(lv, r.node, segs, r.trail, "files");
      return renderGroup(lv, r.node, segs, r.trail);
    }

    if (parts[0] === "s" && parts.length >= 3) {
      var lv2 = findLevel(parts[1]);
      if (!lv2) return renderNotFound();
      var segs2 = parts.slice(2);
      var tab = "files";
      if (segs2[segs2.length - 1] === "videos") { tab = "videos"; segs2 = segs2.slice(0, -1); }
      var r2 = resolvePath(lv2.n, segs2);
      if (!r2 || r2.node.type !== "subject") return renderNotFound();
      return renderSubject(lv2, r2.node, segs2, r2.trail, tab);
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

  function greetingName() {
    if (!S.session) return "";
    return S.profileName || "";
  }

  function paintGreeting() {
    var sub = document.querySelector(".brand .sub");
    var nm = greetingName();
    if (sub) sub.textContent = nm ? nm : "كلية التجارة";
  }

  function buildDrawer() {
    var years = LEVELS.map(function (lv, i) {
      return '<a href="#/y/' + lv.n + '"><span>' + esc(lv.name) + '</span><span class="dot" style="background:' + accentFor(i) + '"></span></a>';
    }).join("");
    var adminLink = isAdmin() ? '<div class="lbl">الإدارة</div><a href="#/admin"><span>لوحة التحكم</span></a>' : "";
    var authLink = S.session
      ? '<a href="#" id="signOutLink"><span>خروج</span></a>'
      : '<a href="#/auth"><span>تسجيل الدخول / حساب جديد</span></a>';
    var nm = greetingName();
    drawerNav.innerHTML =
      (nm ? '<div class="hello">أهلاً ' + esc(nm) + "</div>" : "") +
      '<a href="#/">الرئيسية</a>' +
      '<div class="lbl">السنوات</div>' + years + adminLink +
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


  /* ---------- splash: AM builds from cubes ---------- */
  function buildPixelGrid() {
    var cols = 30, rows = 10, cell = 4;
    var cv = document.createElement("canvas");
    cv.width = cols * cell; cv.height = rows * cell;
    var ctx = cv.getContext("2d");
    ctx.fillStyle = "#000";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = '500 ' + Math.round(rows * cell * 0.95) + 'px "Cormorant Garamond", Georgia, serif';
    if (ctx.letterSpacing !== undefined) ctx.letterSpacing = "2px";
    ctx.fillText("AM", cv.width / 2, cv.height / 2 + 1);
    var data = ctx.getImageData(0, 0, cv.width, cv.height).data;
    var grid = [];
    for (var r = 0; r < rows; r++) {
      var line = "";
      for (var c = 0; c < cols; c++) {
        var x = c * cell + 2, y = r * cell + 2;
        line += data[(y * cv.width + x) * 4 + 3] > 60 ? "1" : "0";
      }
      grid.push(line);
    }
    return grid;
  }
  function runSplash() {
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var seen = false;
    try { seen = sessionStorage.getItem("am-splash") === "1"; } catch (e) {}
    if (seen) return;
    try { sessionStorage.setItem("am-splash", "1"); } catch (e) {}

    var PIXEL = buildPixelGrid();
    var el = document.createElement("div");
    el.className = "splash" + (reduced ? " static" : "");
    el.setAttribute("role", "presentation");
    var grid = document.createElement("div");
    grid.className = "splash-grid";
    grid.style.gridTemplateColumns = "repeat(" + PIXEL[0].length + ", 1fr)";
    var cells = [];
    for (var r = 0; r < PIXEL.length; r++) {
      for (var c = 0; c < PIXEL[r].length; c++) {
        var cell = document.createElement("span");
        if (PIXEL[r].charAt(c) === "1") {
          cell.className = "cube";
          var dx = (Math.random() * 2 - 1) * 90;
          var dy = (Math.random() * 2 - 1) * 90;
          cell.style.setProperty("--dx", dx.toFixed(0) + "px");
          cell.style.setProperty("--dy", dy.toFixed(0) + "px");
          cell.style.animationDelay = (c * 42 + r * 12).toFixed(0) + "ms";
          cells.push(cell);
        } else {
          cell.className = "blank";
        }
        grid.appendChild(cell);
      }
    }
    el.appendChild(grid);
    document.body.appendChild(el);
    document.body.classList.add("splash-on");

    var closed = false;
    function done() {
      if (closed) return;
      closed = true;
      el.classList.add("done");
      document.body.classList.remove("splash-on");
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 450);
    }
    setTimeout(done, reduced ? 400 : 2300);
    el.addEventListener("click", done);
    document.addEventListener("keydown", done, { once: true });
    document.addEventListener("touchstart", done, { once: true, passive: true });
  }

  /* ---------- boot ---------- */
  runSplash();
  buildDrawer();
  paintGreeting();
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
    paintGreeting();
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
