/* AM — لوحة التحكم (للأدمن بس) */
(function () {
  "use strict";

  var ICON = { arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 6l-6 6 6 6"/></svg>' };
  var DEFAULTS = { c1: "#B23A2E", c2: "#2F7D4F", c3: "#1F5F8B", c4: "#A8791A", c5: "#6B3FA0" };

  function safeName(name) {
    return String(name || "file").replace(/[^\w.\-]+/g, "-").replace(/^-+|-+$/g, "").slice(-80) || "file";
  }

  function options(list, selected) {
    return list.map(function (o) {
      return '<option value="' + esc(o.v) + '"' + (String(o.v) === String(selected) ? " selected" : "") + ">" + esc(o.t) + "</option>";
    }).join("");
  }

  function uniList(selected) {
    return options(S.universities.map(function (u) { return { v: u.id, t: u.name }; }), selected);
  }
  function facList(uniId, selected) {
    return options(facultiesOf(uniId).map(function (f) { return { v: f.id, t: f.name }; }), selected);
  }
  function adminScope(facId, deptId) {
    var d = deptId ? deptById(deptId) : null;
    if (d) return { from: Number(d.years_from) || 1, count: (d.year_count == null ? 4 : Number(d.year_count)), prep: !!d.prep_first };
    var f = facById(facId);
    return { from: 1, count: facYears(f), prep: isPrepFirst(f) };
  }
  function yearListFor(facId, deptId, selected) {
    var sc = adminScope(facId, deptId);
    var out = [];
    for (var y = sc.from; y < sc.from + Math.max(sc.count, 1); y++) {
      out.push({ v: y, t: (y === sc.from && sc.prep) ? "سنة إعدادية" : (YEAR_NAMES[y] || ("سنة " + y)) });
    }
    return options(out, selected);
  }
  function deptList(facId, selected) {
    var deps = departmentsOf(facId);
    if (!deps.length) return '<option value="">مفيش أقسام في الكلية دي</option>';
    return options(deps.map(function (d) { return { v: d.id, t: d.name }; }), selected);
  }
  function countOptions(selected) {
    return options([
      { v: 4, t: "٤ سنين" },
      { v: 5, t: "٥ سنين" },
      { v: 6, t: "٦ سنين" },
      { v: 0, t: "دراسات عليا — بدون سنوات" }
    ], selected);
  }
  function termList(selected) {
    return options([{ v: 1, t: TERM_NAMES[1] }, { v: 2, t: TERM_NAMES[2] }], selected);
  }
  function subjList(facId, deptId, year, term, selected) {
    var scope = deptId ? { kind: "d", id: deptId } : { kind: "f", id: facId };
    var subs = subjectsIn(scope, year, term);
    if (!subs.length) return '<option value="">مفيش مواد في الترم ده — ضيفها من تحت</option>';
    return options(subs.map(function (s) {
      return { v: s.id, t: s.name + (s.track ? " · " + s.track : "") };
    }), selected);
  }

  function materialLabel(m) {
    var sub = subjectById(m.subject_id);
    if (!sub) return "—";
    var f = facById(sub.faculty_id);
    var u = f ? uniOf(f) : null;
    var dep = sub.department_id ? deptById(sub.department_id) : null;
    var sc = adminScope(sub.faculty_id, sub.department_id || "");
    var yl = (Number(sub.year) === sc.from && sc.prep) ? "سنة إعدادية" : (YEAR_NAMES[sub.year] || ("سنة " + sub.year));
    return [u ? u.name : "", f ? f.name : "", dep ? dep.name : "", yl, TERM_NAMES[sub.term], sub.name].filter(Boolean).join(" · ");
  }

  function contentList() {
    if (!S.materials.length) return '<p class="empty-note">لسه مفيش حاجة مرفوعة. أول ملف ترفعه هيظهر هنا وفي صفحة المادة.</p>';
    return '<div class="admin-list">' + S.materials.map(function (it) {
      return (
        '<div class="admin-item">' +
          '<div class="info"><b>' + esc(it.title) + "</b><small>" + esc(materialLabel(it)) + " · " + (it.tab === "videos" ? "الشرح" : "الملفات") + "</small></div>" +
          '<span class="badge">' + (it.kind === "video" ? "فيديو" : "ملف") + "</span>" +
          '<button class="del" data-del="' + esc(it.id) + '">حذف</button>' +
        "</div>"
      );
    }).join("") + "</div>";
  }

  function renderAdmin(host, parts) {
    if (parts && parts[0] === "u" && parts[1]) return renderUserDetail(host, parts[1]);

    var colors = S.settings.colors || {};
    var swatches = COLOR_KEYS.map(function (k, i) {
      var v = colors[k] || DEFAULTS[k];
      return '<div class="swatch"><input type="color" id="col-' + k + '" value="' + esc(v) + '"><label>' + COLOR_LABELS[i] + "</label></div>";
    }).join("");

    var firstUni = S.universities.length ? S.universities[0].id : "";
    var firstFac = firstUni ? (facultiesOf(firstUni)[0] || {}).id || "" : "";

    host.innerHTML =
      '<div class="wrap">' +
        '<a class="back" href="#/">' + ICON.arrow + "الرئيسية</a>" +
        '<header class="subj-head"><span class="kicker" style="--ac:var(--c2)"><span class="dot"></span>الإدارة</span><h1>لوحة التحكم</h1></header>' +

        '<div class="panel">' +
          "<h2>ارفع ملف أو فيديو</h2>" +
          '<p class="msg" id="upMsg"></p>' +
          '<form id="upForm">' +
            '<label class="field"><span>الجامعة</span><select class="input" id="upUni">' + uniList(firstUni) + "</select></label>" +
            '<label class="field"><span>الكلية</span><select class="input" id="upFac">' + facList(firstUni, firstFac) + "</select></label>" +
            '<label class="field"><span>القسم</span><select class="input" id="upDept">' + deptList(firstFac, "") + "</select></label>" +
            '<div class="grid2">' +
              '<label class="field"><span>السنة</span><select class="input" id="upYear">' + yearListFor(firstFac, "", 1) + "</select></label>" +
              '<label class="field"><span>الترم</span><select class="input" id="upTerm">' + termList(1) + "</select></label>" +
            "</div>" +
            '<label class="field"><span>المادة</span><select class="input" id="upSubject">' + subjList(firstFac, 1, 1, "") + "</select></label>" +
            '<label class="field"><span>القسم</span><select class="input" id="upTab">' +
              '<option value="files">الملفات</option><option value="videos">الشرح</option></select></label>' +
            '<label class="field"><span>العنوان اللي هيظهر للطالب</span><input class="input" id="upTitle" placeholder="مثال: ملخص الفصل الأول"></label>' +
            '<label class="field"><span>سطر توضيحي (اختياري)</span><input class="input" id="upNote" placeholder="مثال: ١٢ صفحة PDF"></label>' +
            '<label class="field"><span>الملف (PDF أو صورة أو فيديو، لحد ٥٠ ميجا)</span><input class="input" id="upFile" type="file"></label>' +
            '<button class="btn" type="submit" id="upBtn">ارفع</button>' +
          "</form>" +
        "</div>" +

        '<div class="panel">' +
          "<h2>أضف مادة</h2>" +
          '<p class="msg" id="subMsg"></p>' +
          '<form id="subForm">' +
            '<label class="field"><span>الجامعة</span><select class="input" id="sbUni">' + uniList(firstUni) + "</select></label>" +
            '<label class="field"><span>الكلية</span><select class="input" id="sbFac">' + facList(firstUni, firstFac) + "</select></label>" +
            '<label class="field"><span>القسم</span><select class="input" id="sbDept">' + deptList(firstFac, "") + "</select></label>" +
            '<div class="grid2">' +
              '<label class="field"><span>السنة</span><select class="input" id="sbYear">' + yearListFor(firstFac, "", 1) + "</select></label>" +
              '<label class="field"><span>الترم</span><select class="input" id="sbTerm">' + termList(1) + "</select></label>" +
            "</div>" +
            '<label class="field"><span>اسم المادة</span><input class="input" id="sbName" placeholder="مثال: مبادئ الاقتصاد"></label>' +
            '<label class="field"><span>المسار / التخصص (اختياري)</span><input class="input" id="sbTrack" placeholder="مثال: مسار المحاسبة"></label>' +
            '<button class="btn ghost" type="submit" id="sbBtn">أضف المادة</button>' +
          "</form>" +
        "</div>" +

        '<div class="panel">' +
          "<h2>أضف جامعة</h2>" +
          '<p class="msg" id="uniMsg"></p>' +
          '<form id="uniForm">' +
            '<label class="field"><span>اسم الجامعة</span><input class="input" id="unName" placeholder="مثال: جامعة بنها"></label>' +
            '<div class="grid2">' +
              '<label class="field"><span>حرفان للشعار</span><input class="input" id="unMono" maxlength="3" placeholder="BU" dir="ltr"></label>' +
              '<label class="field"><span>الرابط (اختياري)</span><input class="input" id="unSlug" placeholder="banha" dir="ltr"></label>' +
            "</div>" +
            '<button class="btn ghost" type="submit" id="unBtn">أضف الجامعة</button>' +
          "</form>" +
        "</div>" +

        '<div class="panel">' +
          "<h2>أضف كلية</h2>" +
          '<p class="msg" id="facMsg"></p>' +
          '<form id="facForm">' +
            '<label class="field"><span>الجامعة</span><select class="input" id="fcUni">' + uniList(firstUni) + "</select></label>" +
            '<label class="field"><span>اسم الكلية</span><input class="input" id="fcName" placeholder="مثال: كلية الحقوق"></label>' +
            '<div class="grid2">' +
              '<label class="field"><span>عدد السنوات</span><select class="input" id="fcYears">' + countOptions(4) + "</select></label>" +
              '<label class="field"><span>أول سنة إعدادية؟</span><span class="chkrow"><input type="checkbox" id="fcPrep"><em>سنة إعدادية</em></span></label>' +
            "</div>" +
            '<button class="btn ghost" type="submit" id="fcBtn">أضف الكلية</button>' +
          "</form>" +
        "</div>" +

        '<div class="panel">' +
          "<h2>سنوات الكليات</h2>" +
          '<p class="msg" id="yrMsg"></p>' +
          '<form id="yrForm">' +
            '<label class="field"><span>الجامعة</span><select class="input" id="yrUni">' + uniList(firstUni) + "</select></label>" +
            '<label class="field"><span>الكلية</span><select class="input" id="yrFac">' + facList(firstUni, firstFac) + "</select></label>" +
            '<div class="grid2">' +
              '<label class="field"><span>عدد السنوات</span><select class="input" id="yrCount">' + countOptions(4) + "</select></label>" +
              '<label class="field"><span>أول سنة إعدادية؟</span><span class="chkrow"><input type="checkbox" id="yrPrep"><em>سنة إعدادية</em></span></label>' +
            "</div>" +
            '<button class="btn ghost" type="submit" id="yrBtn">احفظ السنوات</button>' +
          "</form>" +
        "</div>" +

        '<div class="panel">' +
          "<h2>الأقسام</h2>" +
          '<p class="msg" id="dpMsg"></p>' +
          '<form id="dpForm">' +
            '<label class="field"><span>الجامعة</span><select class="input" id="dpUni">' + uniList(firstUni) + "</select></label>" +
            '<label class="field"><span>الكلية</span><select class="input" id="dpFac">' + facList(firstUni, firstFac) + "</select></label>" +
            '<label class="field"><span>القسم</span><select class="input" id="dpSel"><option value="">قسم جديد</option>' + deptList(firstFac, "") + "</select></label>" +
            '<label class="field"><span>اسم القسم</span><input class="input" id="dpName" placeholder="مثال: برنامج هندسة الإنتاج"></label>' +
            '<div class="grid2">' +
              '<label class="field"><span>عدد سنوات القسم</span><select class="input" id="dpCount">' + countOptions(4) + "</select></label>" +
              '<label class="field"><span>يبدأ من سنة رقم</span><select class="input" id="dpFrom">' + options([{v:1,t:"1"},{v:2,t:"2"},{v:3,t:"3"},{v:4,t:"4"},{v:5,t:"5"},{v:6,t:"6"}], 1) + "</select></label>" +
            "</div>" +
            '<label class="field"><span>أول سنة إعدادية؟</span><span class="chkrow"><input type="checkbox" id="dpPrep"><em>سنة إعدادية</em></span></label>' +
            '<button class="btn ghost" type="submit" id="dpBtn">احفظ القسم</button>' +
          "</form>" +
        "</div>" +

        '<div class="panel">' +
          "<h2>ألوان الموقع</h2>" +
          '<p class="msg" id="colMsg"></p>' +
          '<div class="swatches">' + swatches + "</div>" +
          '<div style="height:14px"></div>' +
          '<button class="btn ghost" id="colSave">حفظ الألوان</button>' +
        "</div>" +

        '<div class="panel">' +
          "<h2>المحتوى الموجود</h2>" +
          '<div id="contentList">' + contentList() + "</div>" +
        "</div>" +

        '<div class="panel">' +
          "<h2>المستخدمين</h2>" +
          '<p class="stat" id="usersCount">—</p>' +
          '<label class="field"><span>دوّر برقم الموبايل أو الاسم</span>' +
            '<input class="input" id="userSearch" type="search" placeholder="01xxxxxxxxx"></label>' +
          '<p class="empty-note" id="usersNote" style="margin-bottom:10px">بيتحمّل…</p>' +
          '<div id="usersList"></div>' +
        "</div>" +

        '<div class="panel">' +
          "<h2>الحساب</h2>" +
          '<p class="empty-note" style="margin-bottom:12px">داخل باسم: ' + esc((S.session && S.session.user && S.session.user.email) || "") + "</p>" +
          '<button class="btn ghost" id="adminOut">خروج</button>' +
        "</div>" +

        '<footer class="foot"><span class="mark">AM</span><div class="line"><span>لوحة التحكم</span><span>' + esc(SITE_NAME) + "</span></div></footer>" +
      "</div>";
    document.title = "لوحة التحكم — " + SITE_NAME;

    wireAdmin(host);
  }

  function wireAdmin(host) {
    function $(id) { return document.getElementById(id); }

    /* ---- cascades ---- */
    function rebuildFac(uniSel, facSel, keep) {
      var facs = facultiesOf($(uniSel).value);
      $(facSel).innerHTML = facs.map(function (f) {
        return '<option value="' + esc(f.id) + '">' + esc(f.name) + "</option>";
      }).join("");
      if (keep) $(facSel).value = keep;
      return $(facSel).value;
    }
    function syncYears(yearSel, facSel, deptSel) {
      var facId = $(facSel).value;
      var deptId = deptSel ? $(deptSel).value : "";
      var prev = $(yearSel).value || "1";
      $(yearSel).innerHTML = yearListFor(facId, deptId, prev);
      if (!$(yearSel).value) $(yearSel).value = "1";
    }
    function rebuildDepts(facSel, deptSel) {
      $(deptSel).innerHTML = deptList($(facSel).value, "");
    }
    function rebuildSubjects() {
      syncYears("upYear", "upFac", "upDept");
      var facId = $("upFac").value;
      var deptId = $("upDept").value;
      var year = Number($("upYear").value);
      var term = Number($("upTerm").value);
      $("upSubject").innerHTML = subjList(facId, deptId, year, term, "");
    }

    function loadYears() {
      var f = facById($("yrFac").value);
      if (!f) return;
      $("yrCount").value = String(facYears(f));
      $("yrPrep").checked = isPrepFirst(f);
    }

    $("upUni").addEventListener("change", function () {
      rebuildFac("upUni", "upFac");
      rebuildDepts("upFac", "upDept");
      rebuildSubjects();
    });
    $("upFac").addEventListener("change", function () {
      rebuildDepts("upFac", "upDept");
      rebuildSubjects();
    });
    $("upDept").addEventListener("change", rebuildSubjects);
    $("upYear").addEventListener("change", rebuildSubjects);
    $("upTerm").addEventListener("change", rebuildSubjects);

    $("sbUni").addEventListener("change", function () {
      rebuildFac("sbUni", "sbFac");
      rebuildDepts("sbFac", "sbDept");
      syncYears("sbYear", "sbFac", "sbDept");
    });
    $("sbFac").addEventListener("change", function () {
      rebuildDepts("sbFac", "sbDept");
      syncYears("sbYear", "sbFac", "sbDept");
    });
    $("sbDept").addEventListener("change", function () { syncYears("sbYear", "sbFac", "sbDept"); });

    function loadDeptForm() {
      var d = $("dpSel").value ? deptById($("dpSel").value) : null;
      $("dpName").value = d ? d.name : "";
      $("dpCount").value = d ? String(d.year_count == null ? 4 : Number(d.year_count)) : "4";
      $("dpFrom").value = d ? String(Number(d.years_from) || 1) : "1";
      $("dpPrep").checked = d ? !!d.prep_first : false;
    }
    function rebuildDeptSel() {
      $("dpSel").innerHTML = '<option value="">قسم جديد</option>' + deptList($("dpFac").value, "");
      loadDeptForm();
    }
    $("dpUni").addEventListener("change", function () {
      rebuildFac("dpUni", "dpFac");
      rebuildDeptSel();
    });
    $("dpFac").addEventListener("change", rebuildDeptSel);
    $("dpSel").addEventListener("change", loadDeptForm);
    loadDeptForm();
    $("yrUni").addEventListener("change", function () {
      rebuildFac("yrUni", "yrFac");
      loadYears();
    });
    $("yrFac").addEventListener("change", loadYears);
    loadYears();
    $("fcUni").addEventListener("change", function () {});

    /* ---- upload ---- */
    $("upForm").addEventListener("submit", function (e) {
      e.preventDefault();
      var upMsg = $("upMsg");
      var file = $("upFile").files[0];
      var title = $("upTitle").value.trim();
      var note = $("upNote").value.trim();
      var facId = $("upFac").value;
      var year = Number($("upYear").value);
      var term = Number($("upTerm").value);
      var subjectId = $("upSubject").value;
      var tab = $("upTab").value;
      var btn = $("upBtn");

      upMsg.className = "msg";
      if (!subjectId) { upMsg.className = "msg err"; upMsg.textContent = "ضيف المادة الأول من خانة «أضف مادة» تحت."; return; }
      if (!file) { upMsg.className = "msg err"; upMsg.textContent = "اختار الملف الأول."; return; }
      if (file.size > 50 * 1024 * 1024) { upMsg.className = "msg err"; upMsg.textContent = "الملف أكبر من ٥٠ ميجا. اضغط الفيديو أو قسّمه."; return; }
      if (!title) title = file.name.replace(/\.[^.]+$/, "");

      var kind = /^video\//.test(file.type) || /\.(mp4|webm|mov|m4v)$/i.test(file.name) ? "video" : "file";
      var path = facId + "/" + year + "/" + term + "/" + subjectId + "/" + tab + "/" + Date.now() + "-" + safeName(file.name);

      btn.disabled = true;
      btn.textContent = "بيترفع… 0%";

      S.db.storage.from("materials").upload(path, file, {
        contentType: file.type || "application/octet-stream",
        upsert: false,
        onUploadProgress: function (p) {
          var pct = p && p.total ? Math.round((p.loaded / p.total) * 100) : 0;
          btn.textContent = "بيترفع… " + pct + "%";
        }
      }).then(function (res) {
        if (res.error) throw res.error;
        return S.db.from("materials").insert({
          subject_id: subjectId, tab: tab, title: title, note: note || null,
          kind: kind, storage_path: path, url: null, mime: file.type || null, size_bytes: file.size
        });
      }).then(function (res) {
        if (res && res.error) throw res.error;
        return loadData();
      }).then(function () {
        toast("تم الرفع ✓");
        renderAdmin(host);
      }).catch(function (err) {
        btn.disabled = false;
        btn.textContent = "ارفع";
        upMsg.className = "msg err";
        var m = (err && (err.message || err.error_description)) || "";
        upMsg.textContent = /row-level security|policy/i.test(m)
          ? "مش مسموح بالرفع من الحساب ده."
          : /maximum allowed size|exceeded|too large/i.test(m)
            ? "الملف أكبر من المساحة المسموحة."
            : (m || "الرفع فشل. جرّب تاني.");
      });
    });

    /* ---- add subject ---- */
    $("subForm").addEventListener("submit", function (e) {
      e.preventDefault();
      var msg = $("subMsg");
      var facId = $("sbFac").value;
      var deptId = $("sbDept").value;
      var year = Number($("sbYear").value);
      var term = Number($("sbTerm").value);
      var name = $("sbName").value.trim();
      var track = $("sbTrack").value.trim();
      var btn = $("sbBtn");
      msg.className = "msg";
      if (!facId) { msg.className = "msg err"; msg.textContent = "اختار الكلية الأول."; return; }
      if (name.length < 2) { msg.className = "msg err"; msg.textContent = "اكتب اسم المادة."; return; }
      btn.disabled = true;
      btn.textContent = "بيتحفظ…";
      var scope = deptId ? { kind: "d", id: deptId } : { kind: "f", id: facId };
      var ord = 100 + subjectsIn(scope, year, term).length;
      S.db.from("subjects").insert({
        faculty_id: facId, department_id: deptId || null, year: year, term: term, track: track || null, name: name, sort_order: ord
      }).then(function (res) {
        if (res && res.error) throw res.error;
        return loadData();
      }).then(function () {
        toast("المادة اتضافت ✓");
        renderAdmin(host);
      }).catch(function (err) {
        btn.disabled = false;
        btn.textContent = "أضف المادة";
        msg.className = "msg err";
        msg.textContent = (err && err.message) || "مش قادر أضيف المادة.";
      });
    });

    /* ---- save department ---- */
    $("dpForm").addEventListener("submit", function (e) {
      e.preventDefault();
      var msg = $("dpMsg");
      var facId = $("dpFac").value;
      var deptId = $("dpSel").value;
      var name = $("dpName").value.trim();
      var count = Number($("dpCount").value);
      var from = Number($("dpFrom").value) || 1;
      var prep = $("dpPrep").checked && count > 0;
      var btn = $("dpBtn");
      msg.className = "msg";
      if (!facId) { msg.className = "msg err"; msg.textContent = "اختار الكلية."; return; }
      if (name.length < 3) { msg.className = "msg err"; msg.textContent = "اكتب اسم القسم."; return; }
      btn.disabled = true;
      btn.textContent = "بيتحفظ…";
      var row = { faculty_id: facId, name: name, year_count: count, years_from: from, prep_first: prep };
      var job = deptId
        ? S.db.from("departments").update(row).eq("id", deptId)
        : S.db.from("departments").insert(row);
      job.then(function (res) {
        if (res && res.error) throw res.error;
        return loadData();
      }).then(function () {
        toast(deptId ? "القسم اتعدّل ✓" : "القسم اتضاف ✓");
        renderAdmin(host);
      }).catch(function (err) {
        btn.disabled = false;
        btn.textContent = "احفظ القسم";
        msg.className = "msg err";
        msg.textContent = /duplicate|unique/i.test((err && err.message) || "")
          ? "فيه قسم بالاسم ده في الكلية دي بالفعل."
          : ((err && err.message) || "مش قادر أحفظ القسم.");
      });
    });

    /* ---- add university ---- */
    $("uniForm").addEventListener("submit", function (e) {
      e.preventDefault();
      var msg = $("uniMsg");
      var name = $("unName").value.trim();
      var mono = ($("unMono").value.trim() || name.slice(0, 2)).toUpperCase();
      var slug = ($("unSlug").value.trim() || "u-" + Date.now().toString(36)).toLowerCase().replace(/[^a-z0-9-]/g, "");
      var btn = $("unBtn");
      msg.className = "msg";
      if (name.length < 3) { msg.className = "msg err"; msg.textContent = "اكتب اسم الجامعة."; return; }
      btn.disabled = true;
      btn.textContent = "بيتحفظ…";
      var ord = S.universities.length + 1;
      S.db.from("universities").insert({ slug: slug, name: name, monogram: mono.slice(0, 3), sort_order: ord }).then(function (res) {
        if (res && res.error) throw res.error;
        return loadData();
      }).then(function () {
        toast("الجامعة اتضافت ✓");
        renderAdmin(host);
      }).catch(function (err) {
        btn.disabled = false;
        btn.textContent = "أضف الجامعة";
        msg.className = "msg err";
        msg.textContent = /duplicate|unique/i.test((err && err.message) || "")
          ? "الرابط ده مستخدم قبل كده. غيّره."
          : ((err && err.message) || "مش قادر أضيف الجامعة.");
      });
    });

    /* ---- add faculty ---- */
    $("facForm").addEventListener("submit", function (e) {
      e.preventDefault();
      var msg = $("facMsg");
      var uniId = $("fcUni").value;
      var name = $("fcName").value.trim();
      var btn = $("fcBtn");
      msg.className = "msg";
      if (!uniId) { msg.className = "msg err"; msg.textContent = "اختار الجامعة."; return; }
      if (name.length < 3) { msg.className = "msg err"; msg.textContent = "اكتب اسم الكلية."; return; }
      btn.disabled = true;
      btn.textContent = "بيتحفظ…";
      var ord = facultiesOf(uniId).length + 1;
      var ycount = Number($("fcYears").value);
      var yprep = $("fcPrep").checked && ycount > 0;
      S.db.from("faculties").insert({ university_id: uniId, name: name, sort_order: ord, year_count: ycount, prep_first: yprep }).then(function (res) {
        if (res && res.error) throw res.error;
        return loadData();
      }).then(function () {
        toast("الكلية اتضافت ✓");
        renderAdmin(host);
      }).catch(function (err) {
        btn.disabled = false;
        btn.textContent = "أضف الكلية";
        msg.className = "msg err";
        msg.textContent = (err && err.message) || "مش قادر أضيف الكلية.";
      });
    });

    /* ---- save faculty years ---- */
    $("yrForm").addEventListener("submit", function (e) {
      e.preventDefault();
      var msg = $("yrMsg");
      var facId = $("yrFac").value;
      var count = Number($("yrCount").value);
      var prep = $("yrPrep").checked && count > 0;
      var btn = $("yrBtn");
      msg.className = "msg";
      if (!facId) { msg.className = "msg err"; msg.textContent = "اختار الكلية."; return; }
      btn.disabled = true;
      btn.textContent = "بيتحفظ…";
      S.db.from("faculties").update({ year_count: count, prep_first: prep }).eq("id", facId).then(function (res) {
        if (res && res.error) throw res.error;
        return loadData();
      }).then(function () {
        toast("سنوات الكلية اتحفظت ✓");
        renderAdmin(host);
      }).catch(function (err) {
        btn.disabled = false;
        btn.textContent = "احفظ السنوات";
        msg.className = "msg err";
        msg.textContent = (err && err.message) || "مش قادر أحفظ.";
      });
    });

    /* ---- delete content ---- */
    $("contentList").addEventListener("click", function (e) {
      var btn = e.target.closest("[data-del]");
      if (!btn) return;
      var id = btn.getAttribute("data-del");
      if (!confirm("تحذف العنصر ده؟")) return;
      btn.textContent = "…";
      var item = S.materials.filter(function (m) { return m.id === id; })[0];
      var chain = Promise.resolve();
      if (item && item.storage_path) {
        chain = S.db.storage.from("materials").remove([item.storage_path]).then(function () {});
      }
      chain.then(function () {
        return S.db.from("materials").delete().eq("id", id);
      }).then(function (res) {
        if (res && res.error) throw res.error;
        return loadData();
      }).then(function () {
        toast("اتحذف");
        renderAdmin(host);
      }).catch(function () {
        toast("الحذف فشل");
        btn.textContent = "حذف";
      });
    });

    /* ---- colours ---- */
    $("colSave").addEventListener("click", function () {
      var msg = $("colMsg");
      var colors2 = {};
      COLOR_KEYS.forEach(function (k) { colors2[k] = $("col-" + k).value; });
      msg.className = "msg";
      S.db.from("site_settings").update({ colors: colors2, updated_at: new Date().toISOString() }).eq("id", 1).then(function (res) {
        if (res.error) throw res.error;
        S.settings.colors = colors2;
        applyColors(colors2);
        msg.className = "msg ok";
        msg.textContent = "الألوان اتحفظت وظهرت على الموقع ✓";
      }).catch(function () {
        msg.className = "msg err";
        msg.textContent = "الحفظ فشل. جرّب تاني.";
      });
    });

    /* ---- users ---- */
    (function loadUsers() {
      var note = $("usersNote");
      var box = $("usersList");
      S.db.rpc("admin_users").then(function (res) {
        if (res.error) throw res.error;
        var rows = res.data || [];
        var cnt = $("usersCount");
        if (cnt) cnt.textContent = rows.length + " حساب";
        note.textContent = rows.length ? "كل اللي سجلوا في الموقع" : "لسه مفيش حسابات.";
        if (!rows.length) return;
        var renderRows = function (list) {
          if (!list.length) { box.innerHTML = '<p class="empty-note">مفيش حد بالرقم ده.</p>'; return; }
          box.innerHTML = '<div class="admin-list">' + list.map(function (u) {
            var pretty = prettyPhone(u.phone);
            var when = prettyDate(u.created_at);
            return '<a class="admin-item link" href="#/admin/u/' + esc(u.id) + '">' +
              '<div class="info"><b>' + esc(u.name || "من غير اسم") + '</b><small dir="ltr">' + esc(pretty) + " · سجل " + esc(when) + "</small></div>" +
              '<span class="badge">' + (u.opens || 0) + " فتح</span>" +
              (S.session && S.session.user && u.id === S.session.user.id ? '<span class="badge">إنت</span>' : "") +
              '<span class="chev"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 6l-6 6 6 6"/></svg></span></a>';
          }).join("") + "</div>";
        };
        renderRows(rows);
        var search = $("userSearch");
        if (search) search.addEventListener("input", function () {
          var q = search.value.replace(/[^\d]/g, "");
          var t = search.value.trim();
          var list = rows.filter(function (u) {
            if (q.length >= 3) return String(u.phone || "").indexOf(q) >= 0;
            if (!t) return true;
            return String(u.name || "").indexOf(t) >= 0;
          });
          renderRows(list);
        });
      }).catch(function () {
        note.textContent = "مش قادر أجيب قائمة المستخدمين دلوقتي.";
      });
    })();

    $("adminOut").addEventListener("click", function () {
      authSignOut().then(function () {
        S.session = null;
        location.hash = "#/";
        window.AM.route();
        toast("خرجت من الحساب");
      });
    });
  }

  function prettyPhone(p) {
    var v = String(p || "");
    return v.length === 12 && v.slice(0, 2) === "20" ? "0" + v.slice(2) : v;
  }
  function prettyDate(d) {
    if (!d) return "";
    return new Date(d).toLocaleDateString("ar-EG", { year: "numeric", month: "long", day: "numeric" });
  }
  function prettyTime(d) {
    if (!d) return "";
    return new Date(d).toLocaleString("ar-EG", { month: "long", day: "numeric", hour: "2-digit", minute: "2-digit" });
  }

  function renderUserDetail(host, id) {
    host.innerHTML = '<div class="wrap"><a class="back" href="#/admin">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 6l-6 6 6 6"/></svg>المستخدمين</a>' +
      '<p class="empty-note">بيتحمّل…</p></div>';

    Promise.all([
      S.db.rpc("admin_users"),
      S.db.rpc("admin_user_opens", { target: id })
    ]).then(function (res) {
      if (res[0].error) throw res[0].error;
      var u = (res[0].data || []).filter(function (x) { return x.id === id; })[0];
      if (!u) throw new Error("no_user");
      var opens = res[1] && res[1].data ? res[1].data : [];
      var isSelf = S.session && S.session.user && S.session.user.id === u.id;

      host.innerHTML =
        '<div class="wrap">' +
          '<a class="back" href="#/admin"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 6l-6 6 6 6"/></svg>المستخدمين</a>' +
          '<header class="subj-head"><span class="kicker" style="--ac:var(--c2)"><span class="dot"></span>مستخدم</span>' +
            "<h1>" + esc(u.name || "من غير اسم") + "</h1></header>" +
          '<div class="panel">' +
            '<div class="kv"><span>الموبايل</span><b dir="ltr">' + esc(prettyPhone(u.phone)) + "</b></div>" +
            '<div class="kv"><span>سجل في</span><b>' + esc(prettyDate(u.created_at)) + "</b></div>" +
            '<div class="kv"><span>آخر دخول</span><b>' + esc(prettyTime(u.last_sign_in_at) || "—") + "</b></div>" +
            '<div class="kv"><span>فتح</span><b>' + (u.opens || 0) + " صفحة مادة</b></div>" +
          "</div>" +
          (isSelf ? "" :
            '<div class="panel"><h2>إعادة تعيين كلمة السر</h2>' +
              '<p class="empty-note" style="margin-bottom:12px">الباسوردات متخزنة مشفّرة، ومحدش يقدر يقراها. الزرار ده بيعمل باسورد جديد ويوريهولك مرة واحدة.</p>' +
              '<p class="msg" id="pwMsg"></p>' +
              '<button class="btn" id="resetPw">إعادة تعيين كلمة السر</button>' +
              '<div id="pwBox"></div></div>') +
          (isSelf ? "" :
            '<div class="panel"><h2>حذف الحساب</h2>' +
              '<p class="empty-note" style="margin-bottom:12px">بيمسح الحساب وكل حاجة ليه. مش بيرجع.</p>' +
              '<button class="btn ghost" id="delUser" style="color:#C0322F">احذف الحساب</button></div>') +
          '<div class="panel"><h2>اللي فتحه</h2>' +
            (opens.length
              ? '<div class="admin-list">' + opens.map(function (o) {
                  return '<div class="admin-item"><div class="info"><b>' + esc(o.subject_name || o.subject_key) + "</b><small>" + esc(prettyTime(o.at)) + "</small></div></div>";
                }).join("") + "</div>"
              : '<p class="empty-note">لسه مفتحش حاجة.</p>') +
          "</div>" +
        "</div>";
      document.title = (u.name || "مستخدم") + " — لوحة التحكم";

      var del = document.getElementById("delUser");
      if (del) del.addEventListener("click", function () {
        if (!confirm("تحذف حساب " + (u.name || prettyPhone(u.phone)) + "؟")) return;
        del.disabled = true;
        del.textContent = "بيتحذف…";
        S.db.rpc("admin_delete_user", { target: id }).then(function (r) {
          if (r.error) throw r.error;
          toast("الحساب اتحذف");
          location.hash = "#/admin";
        }).catch(function () {
          del.disabled = false;
          del.textContent = "احذف الحساب";
          toast("الحذف فشل");
        });
      });

      var btn = document.getElementById("resetPw");
      if (btn) btn.addEventListener("click", function () {
        btn.disabled = true;
        btn.textContent = "لحظة…";
        var msg = document.getElementById("pwMsg");
        S.db.rpc("admin_set_password", { target: id }).then(function (r) {
          if (r.error) throw r.error;
          btn.textContent = "اعمل باسورد جديد";
          btn.disabled = false;
          msg.className = "msg ok";
          msg.textContent = "الباسورد اتغير. ابعتهوله، ومش هيظهر تاني بعد ما تقفل الصفحة.";
          document.getElementById("pwBox").innerHTML =
            '<div class="pw" id="pwValue" dir="ltr">' + esc(r.data) + "</div>" +
            '<button class="btn ghost small" id="pwCopy" style="width:auto">انسخ الباسورد</button>';
          var cp = document.getElementById("pwCopy");
          if (cp) cp.addEventListener("click", function () {
            var v = document.getElementById("pwValue").textContent;
            if (navigator.clipboard) navigator.clipboard.writeText(v).then(function () { toast("اتنسخ"); });
            else toast("اختاره وانسخه");
          });
        }).catch(function () {
          btn.disabled = false;
          btn.textContent = "إعادة تعيين كلمة السر";
          msg.className = "msg err";
          msg.textContent = "مش قادر أعمل باسورد جديد دلوقتي.";
        });
      });
    }).catch(function () {
      host.innerHTML = '<div class="wrap"><a class="back" href="#/admin">المستخدمين</a>' +
        '<p class="empty-note">مش قادر أجيب بيانات المستخدم ده.</p></div>';
    });
  }

  window.AM = window.AM || {};
  window.AM.renderAdmin = renderAdmin;
})();
