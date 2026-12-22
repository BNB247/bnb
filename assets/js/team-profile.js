(function () {
  var box = document.getElementById("profile");
  var path = location.pathname.match(/\/team\/([^\/]+)\/?$/);
  var want = new URLSearchParams(location.search).get("m") || (path && path[1] !== "index.html" ? path[1] : "");
  try { want = decodeURIComponent(want); } catch (e) {}

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }
  function icon(cls) {
    var i = el("i", cls); i.setAttribute("aria-hidden", "true"); return i;
  }
  function link(parent, text, href, cls) {
    var a = el("a", cls, text); a.href = href; parent.appendChild(a); return a;
  }
  function photoUrl(u) {
    var d = String(u).match(/drive\.google\.com.*?(?:\/d\/|[?&]id=)([\w-]+)/);
    return d ? "https://drive.google.com/thumbnail?id=" + d[1] + "&sz=w600" : u;
  }
  function openShare(m, url, photo, opener) {
    var enc = encodeURIComponent(url), mobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    var wrap = el("div", "tpSheet"), panel = el("div", "tpPanel");
    panel.setAttribute("role", "dialog"); panel.setAttribute("aria-modal", "true"); panel.setAttribute("aria-label", "প্রোফাইল শেয়ার");
    function close() { wrap.remove(); document.removeEventListener("keydown", key); window.removeEventListener("popstate", close); opener.focus(); }
    function key(e) { if (e.key === "Escape") close(); }
    wrap.onclick = function (e) { if (e.target === wrap) close(); };
    document.addEventListener("keydown", key); window.addEventListener("popstate", close);

    var top = el("div", "tpSheetHead"), pic = el("img"), who = el("div"), x = el("button");
    pic.src = photo; pic.alt = "";
    who.appendChild(el("b", "", m.name)); who.appendChild(el("small", "", m.role || "Blood Network Baraikhali"));
    x.type = "button"; x.setAttribute("aria-label", "বন্ধ করুন"); x.appendChild(icon("fa-solid fa-xmark")); x.onclick = close;
    top.appendChild(pic); top.appendChild(who); top.appendChild(x); panel.appendChild(top);

    var row = el("div", "tpShare"), field = el("div", "tpLink"), input = el("input"), cp = el("button", "", "কপি");
    input.readOnly = true; input.value = url; input.setAttribute("aria-label", "প্রোফাইল লিংক"); cp.type = "button";
    function copy() {
      var fail = function () { input.select(); cp.textContent = "সিলেক্ট হয়েছে"; };
      if (!navigator.clipboard) return fail();
      navigator.clipboard.writeText(url).then(function () { cp.textContent = "কপি হয়েছে"; }, fail);
    }
    cp.onclick = copy;
    function option(ic, label, cls, href) {
      var o = href ? link(row, "", href, cls) : el("button", cls);
      if (href) { o.target = "_blank"; o.rel = "noopener noreferrer"; } else { o.type = "button"; row.appendChild(o); }
      o.appendChild(icon(ic)); o.appendChild(el("span", "", label)); return o;
    }
    var ms = option("fa-brands fa-facebook-messenger", "Messenger", "tpMs", mobile ? "fb-messenger://share/?link=" + enc : "https://www.messenger.com/");
    if (!mobile) ms.onclick = copy;
    option("fa-brands fa-whatsapp", "WhatsApp", "tpWa", "https://wa.me/?text=" + encodeURIComponent(m.name + " — " + url));
    option("fa-brands fa-facebook-f", "Facebook", "tpFb", "https://www.facebook.com/sharer/sharer.php?u=" + enc);
    if (navigator.share) option("fa-solid fa-ellipsis", "আরও", "").onclick = function () { navigator.share({ title: m.name, url: url }).catch(function () {}); };
    panel.appendChild(row);
    field.appendChild(input); field.appendChild(cp); panel.appendChild(field);
    wrap.appendChild(panel); document.body.appendChild(wrap); x.focus();
  }
  function date(v) {
    if (!v) return "";
    var d = new Date(v + "T00:00:00");
    return isNaN(d) ? v : d.toLocaleDateString("bn-BD", { day: "numeric", month: "long", year: "numeric" });
  }
  function message(text) {
    box.textContent = "";
    var c = el("div", "tpCard", text + " ");
    var back = link(c, "টিমের তালিকায় ফিরে যান", "../index.html#teamSection");
    back.onclick = function (e) { e.preventDefault(); location.assign(back.href); };
    box.appendChild(c);
  }

  fetch(BNB.config().databaseURL.replace(/\/$/, "") + "/landingPage/team.json")
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (data) {
      var team = Object.values(data || {}).filter(Boolean);
      var slugs = BNB.teamSlugs(team);
      var i = slugs.indexOf(want);
      if (i < 0) return message("এই নামে কোনো সদস্য পাওয়া যায়নি।");
      var m = team[i];
      // সুন্দর URL শুধু আসল ডোমেইনে; লোকালে ?m= থাকে, তাই রিফ্রেশেও কাজ করে
      if (/(^|\.)ourbnb\.org$/.test(location.hostname)) history.replaceState(history.state, "", "/team/" + encodeURIComponent(slugs[i]));
      document.title = m.name + " | Blood Network Baraikhali";
      box.textContent = "";

      var card = el("article", "tpCard"), head = el("div", "tpHead");
      var img = el("img", "tpPhoto");
      img.alt = m.name;
      img.onerror = function () { img.onerror = null; img.src = "../assets/images/icon-192.png"; };
      img.src = m.photo ? photoUrl(m.photo) : "../assets/images/icon-192.png";
      head.appendChild(img);
      var who = el("div", "tpWho"), h1 = el("h1", "", m.name), ok = el("span", "tpVerified");
      ok.appendChild(icon("fa-solid fa-circle-check"));
      ok.appendChild(document.createTextNode(" Verified"));
      h1.appendChild(ok); who.appendChild(h1);
      if (m.role) who.appendChild(el("p", "tpRole", m.role));
      who.appendChild(el("p", "tpOrg", "Blood Network Baraikhali"));
      head.appendChild(who); card.appendChild(head);

      var phone = String(m.phone || "").replace(/[^0-9+]/g, "");
      var wa = String(m.whatsapp || m.phone || "").replace(/[০-৯]/g, function (d) { return "০১২৩৪৫৬৭৮৯".indexOf(d); }).replace(/\D/g, "");
      if (/^01\d{9}$/.test(wa)) wa = "88" + wa;
      var act = el("div", "tpActions");
      function action(ic, label, href, cls, blank) {
        var x = href ? link(act, "", href, cls) : el("button", cls);
        if (!href) { x.type = "button"; act.appendChild(x); }
        if (blank) { x.target = "_blank"; x.rel = "noopener noreferrer"; }
        x.appendChild(icon(ic)); x.setAttribute("aria-label", label); x.title = label;
        return x;
      }
      if (phone) action("fa-solid fa-phone", "কল করুন", "tel:" + phone, "tpCall");
      if (wa.length >= 11) action("fa-brands fa-whatsapp", "WhatsApp", "https://wa.me/" + wa, "tpWa", true);
      if (/^https:\/\/m\.me\//i.test(m.messenger || "")) action("fa-brands fa-facebook-messenger", "Messenger", m.messenger, "tpMs", true);
      if (/^https:\/\//i.test(m.facebook || "")) action("fa-brands fa-facebook-f", "ফেসবুক প্রোফাইল", m.facebook, "tpFb", true);
      var share = action("fa-solid fa-share-nodes", "শেয়ার করুন", "", "");
      share.onclick = function () { openShare(m, "https://ourbnb.org/team/?m=" + encodeURIComponent(slugs[i]), img.src, share); };
      card.appendChild(act);

      function section(title) {
        var x = el("section", "tpSection"); x.appendChild(el("h2", "", title)); card.appendChild(x); return x;
      }
      if (m.about || m.bio) section("পরিচিতি").appendChild(el("p", "tpAbout", m.about || m.bio));
      var duties = String(m.duties || "").split("\n").map(function (d) { return d.trim(); }).filter(Boolean).join("\n");
      // শেষ তারিখ খালি (বা ভবিষ্যতের) হলে সদস্য সক্রিয়
      var former = !!m.endDate && m.endDate <= new Date().toLocaleDateString("en-CA");
      var facts = el("dl", "tpFacts");
      [["রক্তের গ্রুপ", m.bloodGroup], ["যোগদানের তারিখ", date(m.joinDate) || m.since], ["শেষ তারিখ", date(m.endDate)], ["অবস্থা", former ? "প্রাক্তন সদস্য" : "সক্রিয়"],
       ["পেশা", m.profession], ["ঠিকানা", m.address], ["ফোন", phone], ["ইমেইল", m.email], ["দায়িত্ব", duties]]
      // অ্যাডমিনের "আরও তথ্য": প্রতি লাইন "নাম: তথ্য"
      .concat(String(m.extraInfo || "").split("\n").map(function (line) {
        var x = line.match(/^([^:：]+)[:：](.+)$/);
        return x ? [x[1].trim(), x[2].trim()] : null;
      }).filter(Boolean))
      .forEach(function (f) {
        if (!f[1]) return;
        var row = el("div");
        row.appendChild(el("dt", "", f[0])); row.appendChild(el("dd", "", f[1]));
        facts.appendChild(row);
      });
      if (facts.firstChild) section("তথ্য").appendChild(facts);
      box.appendChild(card);
    })
    .catch(function () { message("প্রোফাইল লোড করা যায়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন।"); });
})();
