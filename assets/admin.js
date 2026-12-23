/* AM — لوحة التحكم (للأدمن بس) */
(function () {
  "use strict";

  var ICON = {
    arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 6l-6 6 6 6"/></svg>'
  };

  var DEFAULTS = { c1: "#B23A2E", c2: "#2F7D4F", c3: "#1F5F8B", c4: "#A8791A", c5: "#6B3FA0" };

  function safeName(name) {
    return String(name || "file")
      .replace(/[^\w.\-\u0600-\u06FF]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(-80) || "file";
  }

  function yearOptions(selected) {
    return YEARS.filter(function (y) { return y.subjects.length; }).map(function (y) {
      return '<option value="' + y.n + '"' + (Number(selected) === y.n ? " selected" : "") + ">" + esc(y.name) + "</option>";
    }).join("");
  }

  function subjectOptions(yearN, selected) {
    var y = findYear(yearN);
    if (!y || !y.subjects.length) return '<option value="">مفيش مواد للسنة دي بعد</option>';
    return y.subjects.map(function (s) {
      return '<option value="' + s.id + '"' + (selected === s.id ? " selected" : "") + ">" + esc(s.name) + "</option>";
    }).join("");
  }

  function contentList() {
    if (!S.slots.length) return '<p class="empty-note">لسه مفيش حاجة مرفوعة. أول ملف ترفعه هيظهر هنا وفي صفحة المادة.</p>';
    return '<div class="admin-list">' + S.slots.map(function (it) {
      var y = findYear(it.year);
      var sub = findSubject(it.year, it.subject);
      var label = (y ? y.short : "سنة " + it.year) + " · " + (sub ? sub.short : it.subject) + " · " + (it.tab === "videos" ? "الشرح" : "الملفات");
      return (
        '<div class="admin-item">' +
          '<div class="info"><b>' + esc(it.title) + "</b><small>" + esc(label) + "</small></div>" +
          '<span class="badge">' + (it.kind === "video" ? "فيديو" : "ملف") + "</span>" +
          '<button class="del" data-del="' + esc(it.id) + '" data-path="' + esc(it.url || "") + '">حذف</button>' +
        "</div>"
      );
    }).join("") + "</div>";
  }

  function renderAdmin(host) {
    var colors = S.settings.colors || {};
    var swatches = COLOR_KEYS.map(function (k, i) {
      var v = colors[k] || DEFAULTS[k];
      return '<div class="swatch"><input type="color" id="col-' + k + '" value="' + esc(v) + '"><label>' + COLOR_LABELS[i] + "</label></div>";
    }).join("");

    host.innerHTML =
      '<div class="wrap">' +
        '<a class="back" href="#/">' + ICON.arrow + "الرئيسية</a>" +
        '<header class="subj-head"><span class="kicker" style="--ac:var(--c2)"><span class="dot"></span>الإدارة</span><h1>لوحة التحكم</h1></header>' +

        '<div class="panel">' +
          "<h2>ارفع ملف أو فيديو</h2>" +
          '<p class="msg" id="upMsg"></p>' +
          '<form id="upForm">' +
            '<label class="field"><span>السنة</span><select class="input" id="upYear">' + yearOptions(1) + "</select></label>" +
            '<label class="field"><span>المادة</span><select class="input" id="upSubject">' + subjectOptions(1) + "</select></label>" +
            '<label class="field"><span>القسم</span><select class="input" id="upTab">' +
              '<option value="files">الملفات</option><option value="videos">الشرح</option></select></label>' +
            '<label class="field"><span>العنوان اللي هيظهر للطالب</span><input class="input" id="upTitle" placeholder="مثال: ملخص الفصل الأول"></label>' +
            '<label class="field"><span>سطر توضيحي (اختياري)</span><input class="input" id="upNote" placeholder="مثال: ١٢ صفحة PDF"></label>' +
            '<label class="field"><span>الملف (PDF أو صورة أو فيديو، لحد ٥٠ ميجا)</span><input class="input" id="upFile" type="file"></label>' +
            '<button class="btn" type="submit" id="upBtn">ارفع</button>' +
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
          "<h2>الحساب</h2>" +
          '<p class="empty-note" style="margin-bottom:12px">داخل باسم: ' + esc((S.session && S.session.user && S.session.user.email) || "") + "</p>" +
          '<button class="btn ghost" id="adminOut">خروج</button>' +
        "</div>" +

        '<footer class="foot"><span class="mark">AM</span><div class="line"><span>لوحة التحكم</span><span>كلية التجارة</span></div></footer>' +
      "</div>";
    document.title = "لوحة التحكم — مواد علي";

    /* --- year -> subjects --- */
    var yearSel = document.getElementById("upYear");
    var subSel = document.getElementById("upSubject");
    yearSel.addEventListener("change", function () {
      subSel.innerHTML = subjectOptions(yearSel.value, "");
    });

    /* --- upload --- */
    var upMsg = document.getElementById("upMsg");
    document.getElementById("upForm").addEventListener("submit", function (e) {
      e.preventDefault();
      var file = document.getElementById("upFile").files[0];
      var title = document.getElementById("upTitle").value.trim();
      var note = document.getElementById("upNote").value.trim();
      var year = Number(yearSel.value);
      var subject = subSel.value;
      var tab = document.getElementById("upTab").value;
      var btn = document.getElementById("upBtn");

      upMsg.className = "msg";
      if (!subject) { upMsg.className = "msg err"; upMsg.textContent = "مفيش مواد للسنة دي بعد."; return; }
      if (!file) { upMsg.className = "msg err"; upMsg.textContent = "اختار الملف الأول."; return; }
      if (file.size > 50 * 1024 * 1024) { upMsg.className = "msg err"; upMsg.textContent = "الملف أكبر من ٥٠ ميجا. اضغط الفيديو أو قسّمه."; return; }
      if (!title) title = file.name.replace(/\.[^.]+$/, "");

      var kind = /^video\//.test(file.type) || /\.(mp4|webm|mov|m4v)$/i.test(file.name) ? "video" : "file";
      var path = year + "/" + subject + "/" + tab + "/" + Date.now() + "-" + safeName(file.name);

      btn.disabled = true;
      btn.textContent = "بيترفع… 0%";
      upMsg.className = "msg";

      var opts = {
        contentType: file.type || "application/octet-stream",
        upsert: false,
        onUploadProgress: function (p) {
          var pct = p && p.total ? Math.round((p.loaded / p.total) * 100) : 0;
          btn.textContent = "بيترفع… " + pct + "%";
        }
      };

      S.db.storage.from("materials").upload(path, file, opts).then(function (res) {
        if (res.error) throw res.error;
        var pub = S.db.storage.from("materials").getPublicUrl(path).data.publicUrl;
        return S.db.from("slots").insert({
          year: year, subject: subject, tab: tab, title: title, note: note || null,
          kind: kind, storage_path: path, url: pub, mime: file.type || null, size_bytes: file.size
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
          : /maximum allowed size|exceeded/i.test(m)
            ? "الملف أكبر من المساحة المسموحة."
            : (m || "الرفع فشل. جرّب تاني.");
      });
    });

    /* --- delete --- */
    document.getElementById("contentList").addEventListener("click", function (e) {
      var btn = e.target.closest("[data-del]");
      if (!btn) return;
      var id = btn.getAttribute("data-del");
      if (!confirm("تحذف العنصر ده؟")) return;
      btn.textContent = "…";
      var item = S.slots.filter(function (s) { return s.id === id; })[0];
      var chain = Promise.resolve();
      if (item && item.url) {
        var path = decodeURIComponent(item.url.split("/materials/")[1] || "");
        if (path) chain = S.db.storage.from("materials").remove([path]).then(function () {});
      }
      chain.then(function () {
        return S.db.from("slots").delete().eq("id", id);
      }).then(function (res) {
        if (res && res.error) throw res.error;
        return loadData();
      }).then(function () {
        toast("اتحذف");
        renderAdmin(host);
      }).catch(function (err) {
        toast("الحذف فشل");
        btn.textContent = "حذف";
      });
    });

    /* --- colours --- */
    document.getElementById("colSave").addEventListener("click", function () {
      var msg = document.getElementById("colMsg");
      var colors = {};
      COLOR_KEYS.forEach(function (k) {
        colors[k] = document.getElementById("col-" + k).value;
      });
      msg.className = "msg";
      S.db.from("site_settings").update({ colors: colors, updated_at: new Date().toISOString() }).eq("id", 1).then(function (res) {
        if (res.error) throw res.error;
        S.settings.colors = colors;
        applyColors(colors);
        msg.className = "msg ok";
        msg.textContent = "الألوان اتحفظت وظهرت على الموقع ✓";
      }).catch(function (err) {
        msg.className = "msg err";
        msg.textContent = "الحفظ فشل. جرّب تاني.";
      });
    });

    /* --- sign out --- */
    document.getElementById("adminOut").addEventListener("click", function () {
      authSignOut().then(function () {
        S.session = null;
        location.hash = "#/";
        window.AM.route();
        toast("خرجت من الحساب");
      });
    });
  }

  window.AM = window.AM || {};
  window.AM.renderAdmin = renderAdmin;
})();
