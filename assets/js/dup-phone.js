/* যোগদান ফর্ম: নম্বরটি আগে থেকে রেজিস্টার্ড থাকলে লাল সতর্কতা। শুধু phoneIndex/<নম্বর> পড়া হয় — কোনো নাম বা তথ্য নয়। */
(function () {
  var TEXT = "⚠ এই নম্বরে আগে থেকেই একজন রক্তদাতা রেজিস্টার্ড আছেন।";
  var acked = "", passing = false;
  function norm(v) {
    v = String(v || "").replace(/[০-৯]/g, function (d) { return d.charCodeAt(0) - 0x09E6; }).replace(/[\s\-()]/g, "");
    var m = /^(?:\+?88)?(01[3-9]\d{8})$/.exec(v);
    return m ? m[1] : "";
  }
  function exists(n) {
    var c = new AbortController(), t = setTimeout(function () { c.abort(); }, 4000);
    return fetch(BNB.config().databaseURL.replace(/\/$/, "") + "/phoneIndex/" + n + ".json", { signal: c.signal, cache: "no-store" })
      .then(function (r) { return r.ok ? r.json() : false; })
      .then(function (v) { return v === true; }, function () { return false; })   // যাচাই না করা গেলে ফর্ম আটকায় না
      .finally(function () { clearTimeout(t); });
  }
  function show(input, on, extra) {
    var box = document.getElementById("joinDupAlert");
    if (!box) {
      box = document.createElement("small"); box.id = "joinDupAlert"; box.setAttribute("role", "alert");
      box.style.cssText = "display:block;margin-top:6px;padding:8px 10px;border-radius:8px;background:#fde8e8;border:1px solid #d32f2f;color:#b00020;font-weight:700";
      input.parentNode.appendChild(box);
    }
    box.textContent = TEXT + (extra || "");
    box.style.display = on ? "block" : "none";
    input.style.borderColor = on ? "#d32f2f" : "";
  }
  document.addEventListener("input", function (e) {
    var input = e.target;
    if (input.id !== "joinMobile") return;
    var n = norm(input.value);
    show(input, false);
    if (n) exists(n).then(function (yes) { if (yes && norm(input.value) === n) show(input, true); });
  });
  document.addEventListener("reset", function (e) {
    var input = e.target.id === "joinDonorForm" && document.getElementById("joinMobile");
    if (input) { acked = ""; show(input, false); }
  });
  var busy = false;
  document.addEventListener("submit", function (e) {
    var form = e.target;
    if (form.id !== "joinDonorForm") return;
    if (passing) { passing = false; return; }
    var input = document.getElementById("joinMobile"), n = norm(input.value);
    if (!n || n === acked) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (busy) return;
    busy = true;
    exists(n).then(function (yes) {
      busy = false;
      if (norm(input.value) !== n) return;
      if (yes) { acked = n; show(input, true, " তবুও পাঠাতে চাইলে আবার \"রিকোয়েস্ট পাঠান\" চাপুন।"); input.focus(); return; }
      passing = true; form.requestSubmit(); passing = false;
    });
  }, true);
})();
