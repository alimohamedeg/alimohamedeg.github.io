/* AM — لوحة التحكم (للأدمن بس) */
(function () {
  "use strict";

  var ICON = { arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 6l-6 6 6 6"/></svg>' };
  var DEFAULTS = { c1: "#B23A2E", c2: "#2F7D4F", c3: "#1F5F8B", c4: "#A8791A", c5: "#6B3FA0" };

  function safeName(name) {
    return String(name || "file").replace(/[^\w.\-]+/g, "-").replace(/^-+|-+$/g, "").slice(-80) || "file";
  }

  function subjectSelect(selected) {
    return LEVELS.map(function (lv) {
      var subs = allSubjects().filter(function (s) { return s.level === lv.n; });
      return '<optgroup label="' + esc(lv.name) + '">' + subs.map(function (s) {
        var label = s.label.replace(lv.short + " · ", "");
        return '<option value="' + esc(s.level + "|" + s.key) + '"' + (selected === s.level + "|" + s.key ? " selected" : "") + ">" + esc(label) + "</option>";
      }).join("") + "</optgroup>";
    }).join("");
  }

  function labelFor(level, key) {
    var hit = allSubjects().filter(function (s) { return s.level === Number(level) && s.key === key; })[0];
    return hit ? hit.label : "سنة " + level + " · " + key;
  }

  function contentList() {
    if (!S.slots.length) return '<p class="empty-note">لسه مفيش حاجة مرفوعة. أول ملف ترفعه هيظهر هنا وفي صفحة المادة.</p>';
    return '<div class="admin-list">' + S.slots.map(function (it) {
      return (
        '<div class="admin-item">' +
          '<div class="info"><b>' + esc(it.title) + "</b><small>" + esc(labelFor(it.year, it.subject)) + " · " + (it.tab === "videos" ? "الشرح" : "الملفات") + "</small></div>" +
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

    host.innerHTML =
      '<div class="wrap">' +
        '<a class="back" href="#/">' + ICON.arrow + "الرئيسية</a>" +
        '<header class="subj-head"><span class="kicker" style="--ac:var(--c2)"><span class="dot"></span>الإدارة</span><h1>لوحة التحكم</h1></header>' +

        '<div class="panel">' +
          "<h2>ارفع ملف أو فيديو</h2>" +
          '<p class="msg" id="upMsg"></p>' +
          '<form id="upForm">' +
            '<label class="field"><span>المادة</span><select class="input" id="upSubject">' + subjectSelect("") + "</select></label>" +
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

        '<footer class="foot"><span class="mark">AM</span><div class="line"><span>لوحة التحكم</span><span>كلية التجارة</span></div></footer>' +
      "</div>";
    document.title = "لوحة التحكم — مواد كلية التجارة جامعة القاهرة";

    var upMsg = document.getElementById("upMsg");
    document.getElementById("upForm").addEventListener("submit", function (e) {
      e.preventDefault();
      var file = document.getElementById("upFile").files[0];
      var title = document.getElementById("upTitle").value.trim();
      var note = document.getElementById("upNote").value.trim();
      var sel = document.getElementById("upSubject").value;
      var tab = document.getElementById("upTab").value;
      var btn = document.getElementById("upBtn");

      upMsg.className = "msg";
      if (!sel) { upMsg.className = "msg err"; upMsg.textContent = "اختار المادة."; return; }
      if (!file) { upMsg.className = "msg err"; upMsg.textContent = "اختار الملف الأول."; return; }
      if (file.size > 50 * 1024 * 1024) { upMsg.className = "msg err"; upMsg.textContent = "الملف أكبر من ٥٠ ميجا. اضغط الفيديو أو قسّمه."; return; }
      if (!title) title = file.name.replace(/\.[^.]+$/, "");

      var parts = sel.split("|");
      var year = Number(parts[0]);
      var subject = parts.slice(1).join("|");
      var kind = /^video\//.test(file.type) || /\.(mp4|webm|mov|m4v)$/i.test(file.name) ? "video" : "file";
      var path = year + "/" + subject.replace(/\//g, "-") + "/" + tab + "/" + Date.now() + "-" + safeName(file.name);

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
        return S.db.from("slots").insert({
          year: year, subject: subject, tab: tab, title: title, note: note || null,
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

    document.getElementById("contentList").addEventListener("click", function (e) {
      var btn = e.target.closest("[data-del]");
      if (!btn) return;
      var id = btn.getAttribute("data-del");
      if (!confirm("تحذف العنصر ده؟")) return;
      btn.textContent = "…";
      var item = S.slots.filter(function (s) { return s.id === id; })[0];
      var chain = Promise.resolve();
      if (item && item.storage_path) {
        chain = S.db.storage.from("materials").remove([item.storage_path]).then(function () {});
      }
      chain.then(function () {
        return S.db.from("slots").delete().eq("id", id);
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

    document.getElementById("colSave").addEventListener("click", function () {
      var msg = document.getElementById("colMsg");
      var colors2 = {};
      COLOR_KEYS.forEach(function (k) { colors2[k] = document.getElementById("col-" + k).value; });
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

    /* --- users --- */
    (function loadUsers() {
      var note = document.getElementById("usersNote");
      var box = document.getElementById("usersList");
      S.db.rpc("admin_users").then(function (res) {
        if (res.error) throw res.error;
        var rows = res.data || [];
        var cnt = document.getElementById("usersCount");
        if (cnt) cnt.textContent = rows.length + (rows.length === 1 ? " حساب" : " حساب");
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
            '<span class="chev">' + '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 6l-6 6 6 6"/></svg>' + "</span></a>";
          }).join("") + "</div>";
        };
        renderRows(rows);
        var search = document.getElementById("userSearch");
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

    document.getElementById("adminOut").addEventListener("click", function () {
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
