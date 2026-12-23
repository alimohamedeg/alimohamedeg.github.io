/* AM — منصتك للمذاكرة. Routes, views, and wiring. */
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
    open: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 14L20 4M14 4h6v6"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
    lock: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="9.5" rx="2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/></svg>'
  };

  window.AM = window.AM || {};
  window.AM.route = route;
  window.AM.icon = ICON;

  var ACCENTS = ["var(--c1)", "var(--c2)", "var(--c3)", "var(--c4)", "var(--c5)"];
  function accentFor(i) { return ACCENTS[i % ACCENTS.length]; }
  function numLabel(n) { return String(n).padStart(2, "0"); }

  function footerLine(left, right) {
    return '<footer class="foot"><span class="mark">AM</span><div class="line"><span>' +
      esc(left) + "</span><span>" + esc(right || SOURCE_NOTE) + "</span></div></footer>";
  }

  /* ---------- home: universities ---------- */
  /* مبنى محايد بأسلوب مجسّم — لونه من متغيّر الكارت */
  function buildingIcon() {
    var win = "";
    [26, 34, 42].forEach(function (y) {
      [26, 35].forEach(function (x) {
        win += '<rect x="' + x + '" y="' + y + '" width="5" height="5" rx="1.4" fill="#fff" opacity=".62"/>';
      });
    });
    return (
      '<svg viewBox="0 0 64 64" aria-hidden="true">' +
        '<ellipse cx="32" cy="57" rx="19" ry="3.4" fill="currentColor" opacity=".13"/>' +
        '<rect x="24" y="12" width="16" height="13" rx="4" fill="currentColor" opacity=".8"/>' +
        '<rect x="20" y="20" width="24" height="34" rx="6" fill="currentColor"/>' +
        '<rect x="20" y="20" width="6.5" height="34" rx="3" fill="#fff" opacity=".17"/>' +
        win +
        '<rect x="29" y="47" width="6" height="7" rx="2" fill="#fff" opacity=".5"/>' +
      "</svg>"
    );
  }

  function renderHome() {
    var cards = S.universities.map(function (u, i) {
      var en = (typeof UNI_EN !== "undefined" && UNI_EN[u.slug]) || "";
      return (
        '<a class="uni-card" href="#/u/' + esc(u.slug) + '" style="--uc:var(--uni-' + ((i % 6) + 1) + ')">' +
          '<div class="uni-top">' +
            '<span class="uni-ico">' + buildingIcon() + "</span>" +
            '<span class="uni-id">' +
              '<span class="uni-name">' + esc(u.name) + "</span>" +
              (en ? '<span class="uni-en" dir="ltr">' + esc(en) + "</span>" : "") +
              (u.note ? '<span class="uni-sub">' + esc(u.note) + "</span>" : "") +
            "</span>" +
          "</div>" +
          '<div class="uni-line"></div>' +
          '<div class="uni-cta"><span>ادخل لجامعتك</span>' +
            '<svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M14 6l-6 6 6 6"/></svg>' +
          "</div>" +
        "</a>"
      );
    }).join("");

    app.innerHTML =
      '<div class="wrap">' +
        '<section class="hero">' +
          '<span class="eyebrow">الجامعات</span>' +
          "<h1>موادك في كل الكليات، في مكان واحد</h1>" +
          "<p>اختار جامعتك، وبعدها الكلية، ووصل للملخصات وبنوك الأسئلة والشرح مرتبين بالسنة والترم.</p>" +
        "</section>" +
        '<section class="uni-list" aria-label="الجامعات">' + cards + "</section>" +
        footerLine(SITE_NAME) +
      "</div>";
    document.body.classList.add("pg-home");
    document.title = SITE_NAME;
  }

  /* ---------- university: its faculties ---------- */
  function renderUniversity(u) {
    var list = facultiesOf(u.id);
    var rows = list.map(function (f, j) {
      var n = facultySubjectCount(f.id);
      return (
        '<a class="row" href="#/f/' + esc(f.id) + '" style="--ac:' + accentFor(j) + '">' +
          '<span class="dot"></span><span class="t">' + esc(f.name) +
            (f.note ? '<span class="sub-note">' + esc(f.note) + "</span>" : "") + "</span>" +
          (n ? '<span class="n">' + n + " مادة</span>" : '<span class="n">لسه فاضي</span>') +
          ICON.chev +
        "</a>"
      );
    }).join("");

    app.innerHTML =
      '<div class="wrap">' +
        '<a class="back" href="#/">' + ICON.arrow + "الجامعات</a>" +
        '<header class="subj-head">' +
          '<span class="kicker" style="--ac:' + accentFor(0) + '"><span class="dot"></span>الكليات</span>' +
          "<h1>" + esc(u.name) + "</h1>" +
        "</header>" +
        (rows ? '<section class="rows" aria-label="الكليات">' + rows + "</section>"
              : '<p class="empty-note">الكليات لسه بتتضاف.</p>') +
        footerLine(u.name) +
      "</div>";
    document.title = u.name + " — " + SITE_NAME;
  }

  /* ---------- scopes: a faculty, or a department inside it ---------- */
  function facScope(f) {
    return { kind: "f", id: f.id, fac: f, from: 1, count: facYears(f), prep: isPrepFirst(f), name: f.name, base: "#/f/" + f.id };
  }
  function deptScope(d) {
    var f = facById(d.faculty_id);
    return {
      kind: "d", id: d.id, fac: f, dept: d,
      from: Number(d.years_from) || 1,
      count: (d.year_count === null || d.year_count === undefined) ? 4 : Number(d.year_count),
      prep: !!d.prep_first,
      name: d.name,
      base: "#/d/" + d.id
    };
  }
  function scopeYears(s) {
    var out = [];
    for (var n = s.from; n < s.from + s.count; n++) out.push(n);
    return out;
  }
  function scopeLabel(s, n) {
    if (Number(n) === s.from && s.prep) return "سنة إعدادية";
    return YEAR_NAMES[n] || ("سنة " + n);
  }
  function yearCards(s) {
    return scopeYears(s).map(function (n, i) {
      var cnt = subjectsIn(s, n).length;
      return (
        '<a class="card" href="' + esc(s.base) + "/y/" + n + '" style="--ac:' + accentFor(i) + ';--act:var(--c' + ((i % 5) + 1) + '-text)">' +
          '<svg class="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M14 6l-6 6 6 6"/></svg>' +
          '<div class="num">' + numLabel(n) + "</div>" +
          '<div class="name">' + esc(scopeLabel(s, n)) + "</div>" +
          '<div class="meta"><span class="ready">' + (cnt ? cnt + " مادة" : "لسه فاضي") + "</span> · ترمين</div>" +
        "</a>"
      );
    }).join("");
  }
  function scopeBody(s) {
    if (s.count > 0) return '<section class="cards">' + yearCards(s) + "</section>";
    return '<p class="empty-note" style="margin-top:0">الفرع ده دراسات عليا — مفيش فيه سنوات بكالوريوس.</p>';
  }

  /* ---------- faculty: departments if it has any, else its years ---------- */
  function renderFaculty(f) {
    var u = uniOf(f);
    var deps = departmentsOf(f.id);
    var body;
    var kicker = "السنوات";
    if (deps.length) {
      kicker = "الأقسام";
      body = '<section class="cards">' + deps.map(function (d, i) {
        var sc = deptScope(d);
        var cnt = subjectsIn(sc).length;
        var yearsTxt = sc.count === 1 ? "سنة واحدة" : (sc.count + " سنين");
        return (
          '<a class="card" href="#/d/' + esc(d.id) + '" style="--ac:' + accentFor(i) + ';--act:var(--c' + ((i % 5) + 1) + '-text)">' +
            '<svg class="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M14 6l-6 6 6 6"/></svg>' +
            '<div class="num">' + numLabel(i + 1) + "</div>" +
            '<div class="name">' + esc(d.name) + "</div>" +
            '<div class="meta"><span class="ready">' + (cnt ? cnt + " مادة" : "لسه فاضي") + "</span> · " + yearsTxt + "</div>" +
          "</a>"
        );
      }).join("") + "</section>";
    } else {
      body = scopeBody(facScope(f));
    }

    app.innerHTML =
      '<div class="wrap">' +
        '<a class="back" href="#/u/' + esc(u ? u.slug : "") + '">' + ICON.arrow + esc(u ? u.name : "رجوع") + "</a>" +
        '<header class="subj-head">' +
          '<span class="kicker" style="--ac:' + accentFor(1) + '"><span class="dot"></span>' + kicker + "</span>" +
          "<h1>" + esc(f.name) + "</h1>" +
          (f.note ? '<p class="fac-note">' + esc(f.note) + "</p>" : "") +
        "</header>" +
        body +
        footerLine(f.name, u ? u.name : SOURCE_NOTE) +
      "</div>";
    document.title = f.name + " — " + SITE_NAME;
  }

  /* ---------- department: its own years ---------- */
  function renderDept(d) {
    var s = deptScope(d);
    var f = s.fac;
    var u = f ? uniOf(f) : null;
    app.innerHTML =
      '<div class="wrap">' +
        '<a class="back" href="#/f/' + esc(f ? f.id : "") + '">' + ICON.arrow + esc(f ? f.name : "رجوع") + "</a>" +
        '<header class="subj-head">' +
          '<span class="kicker" style="--ac:' + accentFor(2) + '"><span class="dot"></span>' + esc(f ? f.name : "القسم") + "</span>" +
          "<h1>" + esc(d.name) + "</h1>" +
          (d.note ? '<p class="fac-note">' + esc(d.note) + "</p>" : "") +
        "</header>" +
        scopeBody(s) +
        footerLine(d.name, u ? u.name : SOURCE_NOTE) +
      "</div>";
    document.title = d.name + " — " + SITE_NAME;
  }


  /* ---------- year: two terms ---------- */
  function renderYear(s, year) {
    var f = s.fac;
    var u = uniOf(f);
    var cards = [1, 2].map(function (t, j) {
      var cnt = subjectsIn(s, year, t).length;
      var meta = termMeta(f.id, year, t);
      return (
        '<a class="card" href="' + esc(s.base) + "/y/" + year + "/t/" + t + '" style="--ac:' + accentFor(j + 1) + ';--act:var(--c' + ((j + 2) % 5 + 1) + '-text)">' +
          '<svg class="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M14 6l-6 6 6 6"/></svg>' +
          '<div class="num">' + numLabel(t) + "</div>" +
          '<div class="name">' + esc(TERM_NAMES[t]) + "</div>" +
          '<div class="meta"><span class="ready">' + (cnt ? cnt + " مادة" : "لسه فاضي") + "</span>" +
            (meta && meta.schedule_year ? " · " + esc(meta.schedule_year) : "") + "</div>" +
        "</a>"
      );
    }).join("");

    app.innerHTML =
      '<div class="wrap">' +
        '<a class="back" href="' + esc(s.base) + '">' + ICON.arrow + esc(s.name) + "</a>" +
        '<header class="subj-head">' +
          '<span class="kicker" style="--ac:' + accentFor(0) + '"><span class="dot"></span>' + esc(s.name) + "</span>" +
          "<h1>" + esc(scopeLabel(s, year)) + "</h1>" +
        "</header>" +
        '<section class="cards">' + cards + "</section>" +
        footerLine(scopeLabel(s, year), u ? u.name : SOURCE_NOTE) +
      "</div>";
    document.title = scopeLabel(s, year) + " · " + s.name + " — " + SITE_NAME;
  }

  /* ---------- term: subjects, grouped by track ---------- */
  function renderTerm(s, year, term) {
    var f = s.fac;
    var subs = subjectsIn(s, year, term);
    var meta = termMeta(f.id, year, term);
    var html = "";

    if (subs.length) {
      var groups = [];
      var byTrack = {};
      subs.forEach(function (x) {
        var k = x.track || "";
        if (!byTrack[k]) { byTrack[k] = []; groups.push(k); }
        byTrack[k].push(x);
      });
      groups.forEach(function (k, gi) {
        html += (k ? '<div class="track-lbl"><span class="dot" style="--ac:' + accentFor(gi) + '"></span>' + esc(k) + "</div>" : "");
        html += '<section class="rows">' + byTrack[k].map(function (x, j) {
          var n = materialCount(x.id);
          return (
            '<a class="row" href="' + esc(s.base) + "/y/" + year + "/t/" + term + "/s/" + esc(x.id) + '" style="--ac:' + accentFor(j) + '">' +
              '<span class="dot"></span><span class="t">' + esc(x.name) + "</span>" +
              (n ? '<span class="n">' + n + (n === 1 ? " عنصر" : " عناصر") + "</span>" : "") +
              ICON.chev +
            "</a>"
          );
        }).join("") + "</section>";
      });
    } else {
      html = '<p class="empty-note">مواد الترم ده لسه بتتضاف. أول ما تنزل هتلاقيها هنا مرتبة.</p>';
    }

    app.innerHTML =
      '<div class="wrap">' +
        '<a class="back" href="' + esc(s.base) + "/y/" + year + '">' + ICON.arrow + esc(scopeLabel(s, year)) + "</a>" +
        '<header class="subj-head">' +
          '<span class="kicker" style="--ac:' + accentFor(term) + '"><span class="dot"></span>' + esc(s.name) + "</span>" +
          "<h1>" + esc(TERM_NAMES[term]) + "</h1>" +
          (meta && meta.schedule_year ? '<p class="empty-note" style="margin-top:0">جدول ' + esc(meta.schedule_year) + "</p>" : "") +
        "</header>" +
        (meta && meta.note ? '<p class="empty-note">' + esc(meta.note) + "</p>" : "") +
        html +
        (meta && meta.source
          ? '<p class="empty-note">المصدر: <a href="' + esc(meta.source) + '" target="_blank" rel="noopener" style="text-decoration:underline">جدول الكلية المنشور</a></p>'
          : "") +
        footerLine(TERM_NAMES[term], s.name) +
      "</div>";
    document.title = TERM_NAMES[term] + " · " + s.name + " — " + SITE_NAME;
  }

  /* ---------- subject: files and videos (signed-in only) ---------- */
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

  function lockedCard(item) {
    return (
      '<a class="slot locked" href="#/auth/in" data-lock="1"><div>' +
        '<div class="t">' + esc(item.title) + "</div>" +
        (item.note ? '<div class="n">' + esc(item.note) + "</div>" : "") +
      '</div><span class="pill lock">' + ICON.lock + "دخول</span></a>"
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

  function renderSubject(s, sub, tab) {
    var f = s.fac;
    var isFiles = tab !== "videos";
    var list = materialsOf(sub.id, isFiles ? "files" : "videos");
    var signed = !!S.session;
    var body = list.length
      ? list.map(function (it) { return signed ? slotCard(it) : lockedCard(it); }).join("")
      : SLOT_TEMPLATES[isFiles ? "files" : "videos"].map(templateCard).join("");
    var base = s.base + "/y/" + sub.year + "/t/" + sub.term + "/s/" + esc(sub.id);
    var u = uniOf(f);
    if (signed) recordOpen(sub.id, sub.name);

    var gate = (!signed && list.length)
      ? '<div class="gate">' +
          '<span class="gate-ico">' + ICON.lock + "</span>" +
          "<b>الملفات دي لطلبة مسجلين</b>" +
          "<p>اعمل حسابك أو سجل دخولك عشان تفتح الملفات والفيديوهات. التصفح والمواد ظاهرة للكل.</p>" +
          '<div class="gate-btns">' +
            '<a class="btn" href="#/auth/up">حساب جديد</a>' +
            '<a class="btn ghost" href="#/auth/in">تسجيل الدخول</a>' +
          "</div>" +
        "</div>"
      : "";

    app.innerHTML =
      '<div class="wrap" style="--ac:' + accentFor(0) + '">' +
        '<a class="back" href="' + s.base + "/y/" + sub.year + "/t/" + sub.term + '">' +
          ICON.arrow + esc(TERM_NAMES[sub.term]) + "</a>" +
        '<header class="subj-head">' +
          '<span class="kicker"><span class="dot"></span>' + (isFiles ? "الملفات" : "الشرح") + "</span>" +
          "<h1>" + esc(sub.name) + "</h1>" +
        "</header>" +
        (sub.track ? '<p class="empty-note" style="margin-top:0">' + esc(sub.track) + "</p>" : "") +
        '<nav class="tabs" aria-label="أقسام المادة">' +
          '<a href="' + base + '" class="' + (isFiles ? "on" : "") + '"' + (isFiles ? ' aria-current="page"' : "") + ">" + ICON.files + "الملفات</a>" +
          '<a href="' + base + '/videos" class="' + (!isFiles ? "on" : "") + '"' + (!isFiles ? ' aria-current="page"' : "") + ">" + ICON.play + "الشرح</a>" +
        "</nav>" +
        gate +
        '<section class="slots" aria-label="' + (isFiles ? "الملفات" : "الشرح") + '">' + body + "</section>" +
        (list.length ? "" : '<p class="empty-note">الخانات دي بتتملي أول ما الملفات والفيديوهات تجهز.</p>') +
        footerLine(sub.name, s.name + (u ? " · " + u.name : "")) +
      "</div>";
    document.title = sub.name + " — " + SITE_NAME;

    Array.prototype.forEach.call(app.querySelectorAll("[data-lock]"), function (a) {
      a.addEventListener("click", function () {
        try { sessionStorage.setItem("am-after-auth", location.hash); } catch (e) {}
      });
    });
  }

  /* ---------- auth screen ---------- */
  function renderAuthChoice(note) {
    app.innerHTML =
      '<div class="wrap">' +
        '<section class="hero landing">' +
          "<h1>" + esc(SITE_NAME) + "</h1>" +
          "<p>مواد كل الكليات، مرتبة بالجامعة والكلية والسنة والترم. اعمل حسابك برقم الموبايل والباسورد وادخل على طول.</p>" +
        "</section>" +
        (note ? '<p class="msg err" style="display:block">' + esc(note) + "</p>" : "") +
        '<div class="choice">' +
          '<a class="btn big" href="#/auth/up">حساب جديد</a>' +
          '<a class="btn big ghost" href="#/auth/in">تسجيل الدخول</a>' +
        "</div>" +
        '<p class="empty-note">الدخول مجاني، ومفيش كود بيتبعت على الموبايل. تقدر تتصفح المواد من غير حساب، بس الملفات والشرح لطلبة مسجلين.</p>' +
        footerLine(SITE_NAME) +
      "</div>";
    document.title = SITE_NAME;
  }

  function renderAuth(mode, note) {
    var isUp = mode === "up";
    app.innerHTML =
      '<div class="wrap">' +
        '<section class="hero"><span class="eyebrow">' + esc(SITE_NAME) + "</span>" +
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
            (isUp ? '<label class="field"><span>اسمك</span><input class="input" id="name" type="text" autocomplete="name" placeholder="اكتب اسمك"></label>' : "") +
            '<label class="field"><span>رقم الموبايل</span>' +
              '<input class="input" id="phone" type="tel" inputmode="numeric" autocomplete="tel" placeholder="01xxxxxxxxx" dir="ltr"></label>' +
            '<label class="field"><span>الباسورد</span>' +
              '<input class="input" id="pass" type="password" autocomplete="' + (isUp ? "new-password" : "current-password") + '" placeholder="٦ حروف أو أرقام على الأقل" dir="ltr"></label>' +
            '<button class="btn" type="submit" id="authBtn">' + (isUp ? "اعمل الحساب وادخل" : "دخول") + "</button>" +
          "</form>" +
        "</div>" +
        '<p class="empty-note">لو نسيت الباسورد، كلم الدعم من الأيقونات اللي تحت.</p>' +
      "</div>";
    document.title = (isUp ? "حساب جديد" : "دخول") + " — " + SITE_NAME;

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
        '<p><a class="back" href="#/">' + ICON.arrow + "ارجع للجامعات</a></p>" +
      "</div>";
    document.title = "الصفحة مش موجودة — " + SITE_NAME;
  }

  /* ---------- router ---------- */
  function legacyRedirect(parts) {
    var cairo = uniBySlug("cairo");
    var fac = null;
    if (cairo) {
      facultiesOf(cairo.id).forEach(function (f) { if (/التجارة/.test(f.name)) fac = f; });
    }
    if (!fac) return renderNotFound();
    var year = Number(parts[1]) || 1;
    location.replace("#/f/" + fac.id + "/y/" + year + "/t/1");
  }

  function route() {
    document.body.classList.remove("pg-home");
    var hash = (location.hash || "#/").replace(/^#/, "");
    var parts = hash.split("/").filter(Boolean);

    if (parts[0] === "auth") {
      if (parts[1] === "up") return renderAuth("up");
      if (parts[1] === "in") return renderAuth("in");
      return renderAuthChoice();
    }

    if (parts.length === 0) return renderHome();

    if (parts[0] === "admin") {
      if (!S.session || !isAdmin()) return renderNotFound();
      return window.AM.renderAdmin(app, parts.slice(1));
    }

    if (parts[0] === "u" && parts[1]) {
      var u = uniBySlug(parts[1]);
      if (!u) return renderNotFound();
      return renderUniversity(u);
    }

    if (parts[0] === "f" && parts[1]) {
      var f = facById(parts[1]);
      if (!f) return renderNotFound();
      if (parts.length === 2) return renderFaculty(f);
      if (parts[2] === "y" && parts[3]) {
        var year = Number(parts[3]);
        if (!year || year < 1 || year > Math.max(facYears(f), 1)) return renderNotFound();
        if (parts.length === 4) return renderYear(facScope(f), year);
        if (parts[4] === "t" && parts[5]) {
          var term = Number(parts[5]);
          if (term !== 1 && term !== 2) return renderNotFound();
          if (parts.length === 6) return renderTerm(facScope(f), year, term);
          if (parts[6] === "s" && parts[7]) {
            var sub = subjectById(parts[7]);
            if (!sub) return renderNotFound();
            return renderSubject(facScope(f), sub, parts[8] === "videos" ? "videos" : "files");
          }
        }
      }
      return renderNotFound();
    }

    if (parts[0] === "d" && parts[1]) {
      var d = deptById(parts[1]);
      if (!d) return renderNotFound();
      var ds = deptScope(d);
      if (parts.length === 2) return renderDept(d);
      if (parts[2] === "y" && parts[3]) {
        var dy = Number(parts[3]);
        if (!dy || dy < ds.from || dy >= ds.from + ds.count) return renderNotFound();
        if (parts.length === 4) return renderYear(ds, dy);
        if (parts[4] === "t" && parts[5]) {
          var dt = Number(parts[5]);
          if (dt !== 1 && dt !== 2) return renderNotFound();
          if (parts.length === 6) return renderTerm(ds, dy, dt);
          if (parts[6] === "s" && parts[7]) {
            var dsub = subjectById(parts[7]);
            if (!dsub) return renderNotFound();
            return renderSubject(ds, dsub, parts[8] === "videos" ? "videos" : "files");
          }
        }
      }
      return renderNotFound();
    }

    if (parts[0] === "y" || parts[0] === "s") return legacyRedirect(parts);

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
    if (sub) sub.textContent = nm ? nm : SITE_NAME;
  }

  function buildDrawer() {
    var unis = S.universities.map(function (u, i) {
      return '<a href="#/u/' + esc(u.slug) + '"><span>' + esc(u.name) +
        '</span><span class="dot" style="background:' + accentFor(i) + '"></span></a>';
    }).join("");
    var adminLink = isAdmin() ? '<div class="lbl">الإدارة</div><a href="#/admin"><span>لوحة التحكم</span></a>' : "";
    var authLink = S.session
      ? '<a href="#" id="signOutLink"><span>خروج</span></a>'
      : '<a href="#/auth"><span>تسجيل الدخول / حساب جديد</span></a>';
    var nm = greetingName();
    drawerNav.innerHTML =
      (nm ? '<div class="hello">أهلاً ' + esc(nm) + "</div>" : "") +
      '<a href="#/">الرئيسية</a>' +
      '<div class="lbl">الجامعات</div>' + unis + adminLink +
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
  var lastThemeTap = 0;
  themeBtn.addEventListener("click", function () {
    /* one tap, one flip: ignore a duplicate event from the same tap */
    var now = Date.now();
    if (now - lastThemeTap < 350) return;
    lastThemeTap = now;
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

    var PIXEL = buildPixelGrid();
    var el = document.createElement("div");
    el.className = "splash" + (reduced ? " static" : "");
    el.setAttribute("role", "presentation");
    var grid = document.createElement("div");
    grid.className = "splash-grid";
    grid.style.gridTemplateColumns = "repeat(" + PIXEL[0].length + ", 1fr)";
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
