/* ============================================================
   BNB CORE — একটি মাত্র "সত্যের উৎস" (single source of truth)
   পাবলিক সাইট (index.html), ডোনার লিস্ট (list/) আর অ্যাডমিন (admin/)
   তিনটিই এই ফাইল থেকে একই Firebase কনফিগ, একই রক্তদান গণনার নিয়ম
   আর একই সারাংশ (siteStats) হিসাব ব্যবহার করে — তাই সংখ্যা সবখানে মিলে যায়।

   ডেটার প্রবাহ:
     donors (আসল তালিকা) ──► computeAggregateStats() ──► siteStats (সারাংশ)
                                                              │
                  ┌──────────────── লাইভ ────────────────────┤
              পাবলিক সাইট                 অ্যাডমিন         ডোনার লিস্ট
   লিস্ট বা অ্যাডমিন — যেটাই খোলা থাকুক — donors বদলালে siteStats নিজে মিলিয়ে দেয়।
   ============================================================ */
(function (w) {
  "use strict";

  /* ---- ১) একটাই Firebase কনফিগ (আগে তিন জায়গায় আলাদা কপি ছিল) ---- */
  var CFG_B64 = "eyJhcGlLZXkiOiJBSXphU3lDSDVvSEZ6dUM2cWJBalY3Y2dIV1FvcEh0R0ExODBqaVUiLCJhdXRoRG9tYWluIjoiYmxvb2QtbmV0d29yay1hODUxYi5maXJlYmFzZWFwcC5jb20iLCJkYXRhYmFzZVVSTCI6Imh0dHBzOi8vYmxvb2QtbmV0d29yay1hODUxYi1kZWZhdWx0LXJ0ZGIuYXNpYS1zb3V0aGVhc3QxLmZpcmViYXNlZGF0YWJhc2UuYXBwIiwicHJvamVjdElkIjoiYmxvb2QtbmV0d29yay1hODUxYiIsInN0b3JhZ2VCdWNrZXQiOiJibG9vZC1uZXR3b3JrLWE4NTFiLmZpcmViYXNlc3RvcmFnZS5hcHAiLCJtZXNzYWdpbmdTZW5kZXJJZCI6IjcxMzA1ODg2ODQyNCIsImFwcElkIjoiMTo3MTMwNTg4Njg0MjQ6d2ViOjU5OTQ0MWM5NTQ0OTBjYTVjYjE5ZmQiLCJtZWFzdXJlbWVudElkIjoiRy1TTDE2VEJKMkZRIn0=";
  function config() { return JSON.parse(atob(CFG_B64)); }

  /* ---- ২) একটাই গণনার নিয়ম ---- */
  /* সংগঠনের কাজ শুরু: ১৩ আগস্ট ২০২৬ — "মোট রক্তদান" শুধু এই তারিখ থেকে (ও পরের) রক্তদান গোনে। */
  var DONATION_COUNT_SINCE = "2026-08-13";
  var BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
  var ISO_DAY = /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/;

  function historyDate(entry) {
    return typeof entry === "string" ? entry : (entry && entry.date) || "";
  }
  function historyLocation(entry) {
    return typeof entry === "string" ? "" : (entry && entry.location) || "";
  }
  /* Firebase অ্যারেকে কখনো অবজেক্ট বানিয়ে ফেলে — দুই রূপই সামলায় */
  function toList(val) {
    if (Array.isArray(val)) return val.filter(Boolean);
    if (val && typeof val === "object" && !val._empty) return Object.keys(val).map(function (k) { return val[k]; }).filter(Boolean);
    return [];
  }

  /* একজন ডোনারের "গণনাযোগ্য" রক্তদান (১৩ আগস্ট ২০২৬ থেকে) */
  function countDonationsSince(d) {
    var hist = toList(d && d.donationHistory);
    if (hist.length) {
      return hist.filter(function (e) {
        var dt = String(historyDate(e)).slice(0, 10);
        return ISO_DAY.test(dt) && dt >= DONATION_COUNT_SINCE;
      }).length;
    }
    /* পূর্ণ ইতিহাস নেই (পুরনো/CSV): শেষ রক্তদান ১৩ আগস্ট ২০২৬ বা পরে হলে অন্তত ১টি ধরা হয় */
    var ld = String((d && d.lastDonateDate) || "").slice(0, 10);
    return (ISO_DAY.test(ld) && ld >= DONATION_COUNT_SINCE) ? 1 : 0;
  }

  /* donors তালিকা → siteStats সারাংশ (পাবলিক সাইট ও অ্যাডমিন দুজনেই এটাই পড়ে) */
  function computeAggregateStats(list) {
    var bloodGroups = {};
    BLOOD_GROUPS.forEach(function (g) { bloodGroups[g] = 0; });
    var totalDonations = 0, lastDonateDates = {};
    (list || []).forEach(function (d) {
      if (!d) return;
      totalDonations += countDonationsSince(d);
      var g = String(d.bloodGroup || "").trim().toUpperCase();
      if (Object.prototype.hasOwnProperty.call(bloodGroups, g)) bloodGroups[g]++;
      /* "গত ২৮ দিনে রক্তদান": ডোনারের সর্বশেষ তারিখ ধরে; শুধু বৈধ YYYY-MM-DD কী (ডেটাবেস রুলস অন্য কিছু নেয় না) */
      var ld = String(d.lastDonateDate || "").slice(0, 10);
      if (ISO_DAY.test(ld)) lastDonateDates[ld] = (lastDonateDates[ld] || 0) + 1;
    });
    return { donorCount: (list || []).filter(Boolean).length, totalDonations: totalDonations, bloodGroups: bloodGroups, lastDonateDates: lastDonateDates };
  }

  /* দুটি সারাংশ একই কি না — তুলনার ছাপ */
  function statsSig(s) {
    s = s || {};
    var bg = s.bloodGroups || {}, ld = s.lastDonateDates || {};
    return JSON.stringify([
      parseInt(s.donorCount, 10) || 0, parseInt(s.totalDonations, 10) || 0,
      BLOOD_GROUPS.map(function (g) { return parseInt(bg[g], 10) || 0; }),
      Object.keys(ld).sort().map(function (k) { return k + ":" + (parseInt(ld[k], 10) || 0); })
    ]);
  }

  /* ---- ৩) সারাংশ সার্ভারে মিলিয়ে রাখা (শুধু লগইন-করা অ্যাডমিন লিখতে পারে) ---- */
  function readStoredStats(db) {
    var s = db.ref("siteStats");
    return Promise.all([
      s.child("donorCount").once("value"), s.child("totalDonations").once("value"),
      s.child("bloodGroups").once("value"), s.child("lastDonateDates").once("value")
    ]).then(function (r) {
      return { donorCount: r[0].val(), totalDonations: r[1].val(), bloodGroups: r[2].val() || {}, lastDonateDates: r[3].val() || {} };
    });
  }
  /* সার্ভারে থাকা সারাংশ আসল তালিকার সাথে না মিললে ঠিক করে লেখে। না মিললে true দেয়। */
  function pushStatsIfChanged(db, stats) {
    return readStoredStats(db).then(function (stored) {
      if (statsSig(stored) === statsSig(stats)) return false;
      return db.ref("siteStats").update(stats).then(function () { return true; });
    });
  }

  /* ---- ৪) লাইভ ডোনার-সারাংশ (অ্যাডমিন ও লিস্টের জন্য) ----
     donors-এর child_added/changed/removed শোনে (একজন বদলালে শুধু সেই রেকর্ডই নামে),
     প্রতিটি পরিবর্তনের পর সারাংশ হিসাব করে onStats-এ দেয় এবং সার্ভারের siteStats মিলিয়ে দেয়।
     ফেরত দেয় { stop(), getDonors() }। */
  function watchDonorStats(db, onStats, opts) {
    opts = opts || {};
    var map = {}, ready = false, timer = null, stopped = false, lastPushedSig = "";
    var ref = db.ref("donors");

    function run() {
      if (stopped || !ready) return;
      var stats = computeAggregateStats(Object.keys(map).map(function (k) { return map[k]; }));
      try { onStats && onStats(stats); } catch (e) { console.log("onStats failed:", e); }
      if (opts.sync === false) return;
      var sig = statsSig(stats);
      if (sig === lastPushedSig) return;
      pushStatsIfChanged(db, stats).then(function () { lastPushedSig = sig; })
        .catch(function (err) { console.log("siteStats sync failed (retries on next change):", err); });
    }
    function schedule() { clearTimeout(timer); timer = setTimeout(run, 500); }
    function put(snap) { var v = snap.val(); if (v && typeof v === "object") { v.id = snap.key; map[snap.key] = v; } schedule(); }

    ref.on("child_added", put, function (err) { console.log("donors read failed:", err); });
    ref.on("child_changed", put);
    ref.on("child_removed", function (snap) { delete map[snap.key]; schedule(); });
    /* প্রথম পূর্ণ লোড শেষ হলেই "ready" — আগে আংশিক তালিকা দিয়ে সারাংশ লেখা হয় না */
    ref.once("value").then(function () { ready = true; run(); }).catch(function () {});

    return {
      stop: function () { stopped = true; clearTimeout(timer); ref.off("child_added", put); ref.off("child_changed", put); },
      getDonors: function () { return Object.keys(map).map(function (k) { return map[k]; }); },
      isReady: function () { return ready; }
    };
  }


  /* ---- ৫) ডোনেশন কার্ড (landingPage/donationRecords): প্রতি ডোনারের জন্য ঠিক একটি কার্ড ----
     কার্ডের সংখ্যা, তারিখ, মোট রক্তদান — সবই donors থেকে হিসাব হয়; হাতে আলাদা রাখা হয় না। */
  function genCardId() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function donorCardFields(donor) {
    var entries = toList(donor.donationHistory).filter(function (e) { return historyDate(e); });
    var sorted = entries.slice().sort(function (a, b) { return String(historyDate(b)).localeCompare(String(historyDate(a))); });
    return {
      total: sorted.length || (parseInt(donor.donationCount, 10) || 0),
      lastDate: sorted.length ? historyDate(sorted[0]) : String(donor.lastDonateDate || "").slice(0, 10),
      lastLoc: sorted.length ? historyLocation(sorted[0]) : "",
      dates: sorted.map(historyDate)
    };
  }
  function upsertCardInList(list, donor) {
    var f = donorCardFields(donor);
    var mine = list.filter(function (r) { return r.donorId === donor.id; });
    var others = list.filter(function (r) { return r.donorId !== donor.id; });
    if (!f.total) return { list: others, existed: mine.length > 0 };
    var keep = mine.find(function (r) { return r.image; }) ||
      mine.slice().sort(function (a, b) { return String(b.date || "").localeCompare(String(a.date || "")); })[0] || null;
    var legacy = [];
    mine.forEach(function (r) {
      if (r.donationNo && r.donationNo !== donor.donorNo) legacy.push(r.donationNo); // পুরনো নম্বরে পুরনো QR লিংক চলবে
      (r.legacyNos || []).forEach(function (x) { legacy.push(x); });
    });
    var card = Object.assign(
      { id: genCardId(), image: "", hidePhoto: false, name: donor.name || "",
        gender: String(donor.gender || "").toLowerCase() === "female" ? "বোন" : "ভাই" },
      keep || {},
      { donationNo: donor.donorNo || "", donorId: donor.id, bloodGroup: donor.bloodGroup || (keep && keep.bloodGroup) || "",
        visitCount: f.total, date: f.lastDate, donationDate: f.lastDate,
        hospitalName: f.lastLoc || (keep && keep.hospitalName) || "", donationDates: f.dates,
        legacyNos: Array.from(new Set(legacy)) }
    );
    if (!card.legacyNos.length) delete card.legacyNos;
    if (!card.donationDates.length) delete card.donationDates;
    return { list: others.concat([card]), existed: mine.length > 0 };
  }

  /* কার্ড ও ডোনার তুলনা করে অমিল খোঁজে (কিছু বদলায় না):
     orphans = ডোনার মুছে গেছে কিন্তু কার্ড রয়ে গেছে; stale = কার্ডের সংখ্যা/তারিখ/ID ডোনারের সাথে মেলে না
     (বা একই ডোনারের একাধিক কার্ড); missing = রক্তদান আছে কিন্তু কার্ড নেই; unlinked = ডোনারের সাথে যুক্ত নয় (এগুলো ছোঁয়া হয় না) */
  function checkCards(donors, cards) {
    var byId = {}; (donors || []).forEach(function (d) { if (d && d.id) byId[d.id] = d; });
    var seen = {}, out = { orphans: [], stale: [], missing: [], unlinked: 0 };
    toList(cards).forEach(function (r) {
      if (!r.donorId) { out.unlinked++; return; }
      var d = byId[r.donorId];
      if (!d) { out.orphans.push(r); return; }
      var f = donorCardFields(d);
      var dup = !!seen[r.donorId]; seen[r.donorId] = true;
      if (dup || !f.total || (parseInt(r.visitCount, 10) || 0) !== f.total || String(r.date || "") !== f.lastDate ||
          String(r.donationNo || "") !== String(d.donorNo || "") || (d.bloodGroup && r.bloodGroup !== d.bloodGroup)) {
        out.stale.push({ card: r, donor: d });
      }
    });
    Object.keys(byId).forEach(function (id) {
      if (!seen[id] && donorCardFields(byId[id]).total > 0) out.missing.push(byId[id]);
    });
    return out;
  }

  /* অমিল ঠিক করে (একটি transaction-এ, তাই দুই ডিভাইস একসাথে চালালেও নিরাপদ):
     • ডোনার-নেই কার্ড সরায়, • পুরনো কার্ড ডোনারের তথ্যে মিলিয়ে দেয় (ছবি/প্রদর্শন-নাম অক্ষত থাকে)
     • opts.createMissing === true হলেই শুধু নতুন কার্ড বানায় (কারণ কার্ড পাবলিক সাইটে নাম সহ দেখায়) */
  function reconcileCards(db, donors, opts) {
    opts = opts || {};
    var byId = {}; (donors || []).forEach(function (d) { if (d && d.id) byId[d.id] = d; });
    var summary = { removed: 0, fixed: 0, created: 0 };
    return db.ref("landingPage/donationRecords").transaction(function (cur) {
      summary = { removed: 0, fixed: 0, created: 0 };
      var list = toList(cur);
      var chk = checkCards(donors, list);
      var orphanIds = {}; chk.orphans.forEach(function (r) { orphanIds[r.id] = true; });
      list = list.filter(function (r) { if (r.donorId && !byId[r.donorId]) { summary.removed++; return false; } return true; });
      var done = {};
      chk.stale.forEach(function (x) {
        if (done[x.donor.id]) return; done[x.donor.id] = true;
        list = upsertCardInList(list, x.donor).list; summary.fixed++;
      });
      if (opts.createMissing) chk.missing.forEach(function (d) { list = upsertCardInList(list, d).list; summary.created++; });
      return list.length ? list : { _empty: true };
    }).then(function (res) {
      return { committed: res.committed, summary: summary, list: toList(res.snapshot.val()) };
    });
  }


  /* ---- ৬) রক্তের অনুরোধ খাতা (bloodRequests) ↔ ডোনারের রক্তদান-ইতিহাস ----
     একটি অনুরোধ "সম্পন্ন" করলে তাতে donorName/donationDate (আর নতুনগুলোতে donorId/donorNo) থাকে,
     কিন্তু ডোনারের donationHistory আলাদা রেকর্ড — তাই দুটো আলাদা হয়ে যেতে পারে। এখানে মিলিয়ে দেখা হয়। */
  function normName(s) { return String(s || "").replace(/\s+/g, " ").trim().toLowerCase(); }
  function indexDonors(donors) {
    var idx = { byId: {}, byNo: {}, byName: {} };
    (donors || []).forEach(function (d) {
      if (!d) return;
      if (d.id) idx.byId[d.id] = d;
      if (d.donorNo) idx.byNo[d.donorNo] = d;
      var n = normName(d.name); if (n) (idx.byName[n] = idx.byName[n] || []).push(d);
    });
    return idx;
  }
  /* অনুরোধের ডোনার খোঁজা: donorId → donorNo → (দুটোই না থাকলে) অনন্য নাম */
  function matchRequestDonor(idx, req) {
    if (req.donorId && idx.byId[req.donorId]) return { donor: idx.byId[req.donorId], via: "id" };
    if (req.donorNo && idx.byNo[req.donorNo]) return { donor: idx.byNo[req.donorNo], via: "no" };
    if (req.donorId || req.donorNo) return { gone: true };
    var n = normName(req.donorName);
    if (!n) return { none: true };
    var c = idx.byName[n] || [];
    if (c.length === 1) return { donor: c[0], via: "name" };
    if (c.length > 1) {
      /* একই নামের একাধিক ডোনার: যার ইতিহাসে ঠিক সেই রক্তদানের তারিখ আছে, শুধু সে-ই একজন হলে সেটাই ধরা হয় */
      var dt = day10(req.donationDate);
      var byDate = dt ? c.filter(function (d) { return toList(d.donationHistory).some(function (e) { return day10(historyDate(e)) === dt; }); }) : [];
      if (byDate.length === 1) return { donor: byDate[0], via: "name" };
      return { ambiguous: true };
    }
    return { gone: true };
  }
  function day10(v) { return String(v || "").slice(0, 10); }

  /* requests = অনুরোধের তালিকা (অ্যারে)। কিছু বদলায় না — শুধু হিসাব ও অমিলের তালিকা দেয়। */
  function checkRequests(donors, requests) {
    var idx = indexDonors(donors);
    var out = {
      counts: { total: 0, active: 0, completed: 0, cancelled: 0, returned: 0 },
      needLink: [], missingHistory: [], gone: [], ambiguous: [], noDonor: [], noDate: [], historyNoRequest: [],
      ledgerDonations: 0, historyDonations: 0
    };
    var covered = {};   // donorId|date — সম্পন্ন অনুরোধ দিয়ে যে রক্তদান ঢাকা পড়েছে
    toList(requests).forEach(function (r) {
      out.counts.total++;
      var st = r.status || "active";
      if (st === "completed") out.counts.completed++;
      else if (st === "cancelled") out.counts.cancelled++;
      else if (st === "returned") out.counts.returned++;
      else out.counts.active++;
      if (st !== "completed") return;
      var date = day10(r.donationDate);
      var m = matchRequestDonor(idx, r);
      if (m.none) { out.noDonor.push(r); return; }
      if (m.gone) { out.gone.push(r); return; }
      if (m.ambiguous) { out.ambiguous.push(r); return; }
      if (!date) { out.noDate.push(r); return; }
      covered[m.donor.id + "|" + date] = true;
      if (m.via === "name") out.needLink.push({ req: r, donor: m.donor });
      var has = toList(m.donor.donationHistory).some(function (e) { return day10(historyDate(e)) === date; });
      if (!has) out.missingHistory.push({ req: r, donor: m.donor, date: date });
    });
    out.ledgerDonations = out.counts.completed;
    out.historyDonations = computeAggregateStats(donors).totalDonations;
    (donors || []).forEach(function (d) {
      toList(d.donationHistory).forEach(function (e) {
        var dt = day10(historyDate(e));
        if (ISO_DAY.test(dt) && dt >= DONATION_COUNT_SINCE && !covered[d.id + "|" + dt]) out.historyNoRequest.push({ donor: d, date: dt });
      });
    });
    return out;
  }

  /* ঠিক করা:
     opts.link       → নাম দিয়ে মেলা সম্পন্ন অনুরোধে donorId/donorNo বসায় (পরে নাম বদলালেও যোগ ছিঁড়বে না)
     opts.addHistory → অনুরোধে রক্তদান আছে কিন্তু ডোনারের ইতিহাসে নেই — সেই তারিখ ইতিহাসে যোগ করে
                       (donationCount/lastDonateDate মিলিয়ে দেয়, আগে থেকে কার্ড থাকলে কার্ডও মেলায়; নতুন কার্ড বানায় না) */
  function reconcileRequests(db, donors, requests, opts) {
    opts = opts || {};
    var chk = checkRequests(donors, requests);
    var summary = { linked: 0, historyAdded: 0, cardsSynced: 0 };
    var chain = Promise.resolve();

    if (opts.link && chk.needLink.length) {
      chain = chain.then(function () {
        var upd = {};
        chk.needLink.forEach(function (x) {
          upd["bloodRequests/" + x.req.id + "/donorId"] = x.donor.id;
          if (x.donor.donorNo) upd["bloodRequests/" + x.req.id + "/donorNo"] = x.donor.donorNo;
        });
        return db.ref().update(upd).then(function () { summary.linked = chk.needLink.length; });
      });
    }

    var changed = {};
    if (opts.addHistory && chk.missingHistory.length) {
      var groups = {};
      chk.missingHistory.forEach(function (x) { (groups[x.donor.id] = groups[x.donor.id] || []).push(x); });
      Object.keys(groups).forEach(function (id) {
        chain = chain.then(function () {
          return db.ref("donors/" + id).transaction(function (cur) {
            if (!cur || typeof cur !== "object") return;           // ডোনার নেই — থামাও
            var h = toList(cur.donationHistory).slice(), added = 0;
            groups[id].forEach(function (x) {
              if (!h.some(function (e) { return day10(historyDate(e)) === x.date; })) {
                h.push({ date: x.date, location: x.req.hospital || "" }); added++;
              }
            });
            if (!added) return cur;
            h.sort(function (a, b) { return String(historyDate(b)).localeCompare(String(historyDate(a))); });
            cur.donationHistory = h; cur.donationCount = h.length; cur.lastDonateDate = day10(historyDate(h[0]));
            return cur;
          }).then(function (res) {
            if (res.committed && res.snapshot.val()) {
              var v = res.snapshot.val(); v.id = id; changed[id] = v;
              summary.historyAdded += groups[id].length;
            }
          });
        });
      });
    }

    return chain.then(function () {
      var ids = Object.keys(changed);
      if (!ids.length) return null;
      return db.ref("landingPage/donationRecords").transaction(function (cur) {
        var list = toList(cur), n = 0;
        ids.forEach(function (id) {
          if (list.some(function (r) { return r.donorId === id; })) { list = upsertCardInList(list, changed[id]).list; n++; }
        });
        summary.cardsSynced = n;
        return list.length ? list : { _empty: true };
      }).then(function (res) { return toList(res.snapshot.val()); });
    }).then(function (cards) {
      return { summary: summary, cards: cards, changedDonors: changed };
    });
  }


  /* ---- ৭) সব জায়গার সংখ্যা এক নিয়মে (লিস্ট ও অ্যাডমিন দুজনেই এই কোড ব্যবহার করে) ----
     emergencyRequests (ওয়েবসাইট থেকে আসা, অপেক্ষমাণ) + bloodRequests (খাতা) মিলিয়ে একটাই তালিকা;
     একই id দুই জায়গায় থাকলে খাতার রেকর্ডই জেতে। status না থাকলে "active"। */
  var REQ_STATUSES = ["active", "completed", "cancelled", "returned"];
  function normalizeRequest(r, src) {
    return Object.assign({}, r, { status: r.status || "active", source: r.source || src || "admin" });
  }
  function mergeRequests(emerg, blood) {
    var map = {};
    Object.keys(emerg || {}).forEach(function (k) { var r = emerg[k]; if (r && typeof r === "object") { var id = r.id || k; map[id] = normalizeRequest(Object.assign({}, r, { id: id }), "website"); } });
    Object.keys(blood || {}).forEach(function (k) { var r = blood[k]; if (r && typeof r === "object") { var id = r.id || k; map[id] = normalizeRequest(Object.assign({}, r, { id: id })); } });
    return Object.keys(map).map(function (k) { return map[k]; });
  }
  function countRequests(list) {
    var c = { total: (list || []).length, active: 0, completed: 0, cancelled: 0, returned: 0, bagsTotal: 0, bagsDone: 0 };
    (list || []).forEach(function (r) {
      var bags = parseInt(r.units, 10) || 0;
      c.bagsTotal += bags;
      if (r.status === "completed") { c.completed++; c.bagsDone += bags; }
      else if (r.status === "cancelled") c.cancelled++;
      else if (r.status === "returned") c.returned++;
      else c.active++;
    });
    return c;
  }

  /* ---- ৮) পূর্ণ মিল-যাচাই: কিছু বদলায় না, শুধু অমিলের তালিকা ও ঠিক করার উপায় দেয় ----
     ctx = { donors, stored:{donorCount,totalDonations,bloodGroups,lastDonateDates}, cards }
     ফেরত: { ok, rows:[{ ok, title, found, expected, items:[], fix, action }], info:{...} }
     row.action: "syncStats" | "fixCards" | "createCards" | "fixDonorFields" */
  function dName(d) { return (d && (d.donorNo || d.name || d.id)) || "?"; }
  function mapDiff(a, b) {
    var keys = {}, out = [];
    Object.keys(a || {}).forEach(function (k) { keys[k] = 1; });
    Object.keys(b || {}).forEach(function (k) { keys[k] = 1; });
    Object.keys(keys).sort().forEach(function (k) {
      var x = parseInt((a || {})[k], 10) || 0, y = parseInt((b || {})[k], 10) || 0;
      if (x !== y) out.push(k + " (সার্ভারে " + x + ", হওয়া উচিত " + y + ")");
    });
    return out;
  }
  function auditData(ctx) {
    ctx = ctx || {};
    var donors = (ctx.donors || []).filter(Boolean), stored = ctx.stored || {}, cards = toList(ctx.cards);
    var calc = computeAggregateStats(donors), rows = [];
    function add(ok, title, o) { o = o || {}; rows.push({ ok: !!ok, title: title, found: o.found, expected: o.expected, items: o.items || [], fix: o.fix || "", action: o.action || "" }); }

    /* পাবলিক সাইট শুধু siteStats পড়ে — তাই সেটা আসল donors-এর সাথে মেলা চাই */
    var storedCount = parseInt(stored.donorCount, 10), storedTotal = parseInt(stored.totalDonations, 10);
    add(storedCount === calc.donorCount, "পাবলিক সাইটে দেখানো মোট রক্তদাতার সংখ্যা আসল তালিকার সাথে মিলছে না",
      { found: isNaN(storedCount) ? "নেই" : storedCount, expected: calc.donorCount, action: "syncStats",
        fix: "\"সারাংশ মিলিয়ে দিন\" বাটনে চাপুন। (অ্যাডমিন খোলা থাকলে এটি নিজেই ঠিক হয়; না হলে Firebase Rules-এ siteStats লেখার অনুমতি আছে কি না দেখুন।)" });
    add(storedTotal === calc.totalDonations, "পাবলিক সাইটে দেখানো মোট রক্তদান আসল হিসাবের সাথে মিলছে না",
      { found: isNaN(storedTotal) ? "নেই" : storedTotal, expected: calc.totalDonations, action: "syncStats",
        fix: "\"সারাংশ মিলিয়ে দিন\" বাটনে চাপুন।" });
    var bgDiff = mapDiff(stored.bloodGroups, calc.bloodGroups);
    add(!bgDiff.length, "পাবলিক সাইটের রক্তের গ্রুপ-ভিত্তিক সংখ্যা আসল তালিকার সাথে মিলছে না",
      { items: bgDiff, action: "syncStats", fix: "\"সারাংশ মিলিয়ে দিন\" বাটনে চাপুন।" });
    var ldDiff = mapDiff(stored.lastDonateDates, calc.lastDonateDates);
    add(!ldDiff.length, "\"গত ২৮ দিনে রক্তদান\"-এর তারিখ-সারাংশ আসল তালিকার সাথে মিলছে না",
      { items: ldDiff.slice(0, 20), action: "syncStats", fix: "\"সারাংশ মিলিয়ে দিন\" বাটনে চাপুন।" });

    /* ডোনার রেকর্ডের নিজস্ব সমস্যা */
    var badGroup = donors.filter(function (d) { return BLOOD_GROUPS.indexOf(String(d.bloodGroup || "").trim().toUpperCase()) < 0; });
    add(!badGroup.length, "রক্তের গ্রুপ নেই বা ভুল এমন রক্তদাতা (গ্রুপ-ভিত্তিক যোগফল মিলবে না)",
      { found: badGroup.length, items: badGroup.map(dName),
        fix: "ডোনার লিস্ট অ্যাপে এই রক্তদাতাদের খুলে সঠিক রক্তের গ্রুপ (A+, A-, B+, B-, AB+, AB-, O+, O-) দিয়ে Save করুন।" });
    var noByNo = {}, dupNo = [];
    donors.forEach(function (d) { var n = String(d.donorNo || "").trim(); if (!n) return; if (noByNo[n]) { if (dupNo.indexOf(n) < 0) dupNo.push(n); } else noByNo[n] = 1; });
    add(!dupNo.length, "একই Donor ID (ABN-…) একাধিক রক্তদাতার আছে",
      { found: dupNo.length, items: dupNo, fix: "ডোনার লিস্টে ওই ID-র রক্তদাতাদের খুলে দেখুন — একজন হলে ডুপ্লিকেটটি মুছুন, দুজন আলাদা মানুষ হলে একজনের ID বদলে নতুন ID দিন।" });
    var noId = donors.filter(function (d) { return !String(d.donorNo || "").trim(); });
    add(!noId.length, "Donor ID (ABN-…) নেই এমন রক্তদাতা (তাদের কার্ড/অনুরোধ ঠিকমতো জোড়া লাগে না)",
      { found: noId.length, items: noId.map(dName), fix: "ডোনার লিস্টে ওই রক্তদাতাদের খুলে Save করলে ID বসে যায়; না বসলে নিজে নতুন ID দিন।" });
    var fieldBad = donors.filter(function (d) {
      var h = toList(d.donationHistory).filter(function (e) { return historyDate(e); });
      if (!h.length) return false;
      var latest = h.map(function (e) { return String(historyDate(e)).slice(0, 10); }).sort().pop();
      return (parseInt(d.donationCount, 10) || 0) !== h.length || String(d.lastDonateDate || "").slice(0, 10) !== latest;
    });
    add(!fieldBad.length, "রক্তদানের ইতিহাসের সাথে \"মোট রক্তদান\" বা \"শেষ রক্তদানের তারিখ\" মিলছে না",
      { found: fieldBad.length, items: fieldBad.map(dName), action: "fixDonorFields",
        fix: "\"রক্তদাতার সংখ্যা/তারিখ মেলান\" বাটনে চাপুন — ইতিহাস অনুযায়ী ঠিক হবে (ইতিহাস অপরিবর্তিত থাকবে)।" });
    var badDates = [];
    donors.forEach(function (d) { toList(d.donationHistory).forEach(function (e) { var dt = String(historyDate(e)).slice(0, 10); if (!ISO_DAY.test(dt)) badDates.push(dName(d) + " (" + (historyDate(e) || "খালি") + ")"); }); });
    add(!badDates.length, "রক্তদান ইতিহাসে ভুল ফরম্যাটের তারিখ (এগুলো মোট রক্তদানে গোনা হয় না)",
      { found: badDates.length, items: badDates, fix: "ডোনার লিস্টে ওই রক্তদাতার ইতিহাসে তারিখ YYYY-MM-DD (যেমন 2026-09-05) ফরম্যাটে ঠিক করুন।" });

    /* রক্তদান কার্ড (পাবলিক সাইটের "মোট রেকর্ড") */
    var chk = checkCards(donors, cards);
    add(!chk.orphans.length, "রক্তদাতা মুছে গেছে কিন্তু কার্ড রয়ে গেছে (পাবলিক সাইটে ভুতুড়ে কার্ড দেখায়)",
      { found: chk.orphans.length, items: chk.orphans.map(function (r) { return r.donationNo || r.name || "?"; }), action: "fixCards", fix: "\"কার্ডের অমিল ঠিক করুন\" বাটনে চাপুন — ডোনার-নেই কার্ড সরে যাবে।" });
    add(!chk.stale.length, "কার্ডের রক্তদান-সংখ্যা/তারিখ/ID রক্তদাতার সাথে মিলছে না, বা একই রক্তদাতার একাধিক কার্ড",
      { found: chk.stale.length, items: chk.stale.map(function (x) { return dName(x.donor); }), action: "fixCards", fix: "\"কার্ডের অমিল ঠিক করুন\" বাটনে চাপুন — কার্ড রক্তদাতার তথ্যে মিলবে, ছবি অপরিবর্তিত থাকবে।" });
    add(!chk.missing.length, "রক্তদান আছে কিন্তু কার্ড নেই (পাবলিক সাইটের মোট রেকর্ডে ধরা হচ্ছে না)",
      { found: chk.missing.length, items: chk.missing.map(dName), action: "createCards", fix: "\"কার্ড নেই এমন রক্তদাতার কার্ড বানান\" বাটনে চাপুন। (কার্ডে নাম পাবলিক সাইটে দেখায়, তাই নিজে থেকে বানানো হয় না।)" });

    var withDonation = donors.filter(function (d) { return donorCardFields(d).total > 0; }).length;
    return {
      ok: rows.every(function (r) { return r.ok; }), rows: rows,
      info: { donors: donors.length, totalDonations: calc.totalDonations, cards: cards.length, withDonation: withDonation, unlinkedCards: chk.unlinked }
    };
  }

  /* রক্তের অনুরোধ খাতা: ctx = { donors, emerg, blood, emergFailed, bloodFailed } */
  function auditRequests(ctx) {
    ctx = ctx || {};
    var rows = [];
    function add(ok, title, o) { o = o || {}; rows.push({ ok: !!ok, title: title, found: o.found, expected: o.expected, items: o.items || [], fix: o.fix || "", action: o.action || "" }); }
    if (ctx.bloodFailed) {
      add(false, "bloodRequests (অনুরোধ খাতা) পড়া যাচ্ছে না", { fix: "Firebase Rules-এ লগইন-করা অ্যাডমিনের জন্য bloodRequests-এ read অনুমতি দিন (Realtime Database → Rules)।" });
      return { ok: false, rows: rows, info: null, chk: null };
    }
    if (ctx.emergFailed) add(false, "ওয়েবসাইট থেকে আসা অপেক্ষমাণ অনুরোধ (emergencyRequests) পড়া যায়নি — চলমান সংখ্যা কম দেখাতে পারে", { fix: "Firebase Rules-এ অ্যাডমিনের জন্য emergencyRequests-এ read অনুমতি দিন।" });

    var all = mergeRequests(ctx.emerg, ctx.blood), c = countRequests(all);
    var chk = checkRequests(ctx.donors || [], all);
    var nm = function (r) { return (r.patientId || r.id) + (r.donorName ? " (" + r.donorName + ")" : ""); };

    var sum = c.active + c.completed + c.cancelled + c.returned;
    var unknown = all.filter(function (r) { return REQ_STATUSES.indexOf(r.status) < 0; });
    add(sum === c.total && !unknown.length, "অনুরোধের status অজানা — মোট সংখ্যা ভাগে মিলছে না (এগুলো \"চলমান\" গোনা হচ্ছে)",
      { found: unknown.length, items: unknown.map(function (r) { return nm(r) + " [" + r.status + "]"; }), fix: "ডোনার লিস্ট অ্যাপের Blood Requests-এ ওই অনুরোধ খুলে সঠিক অবস্থা (Active / Donated / Cancelled / Donor Return) বেছে Save করুন।" });

    var dupe = [];
    Object.keys(ctx.emerg || {}).forEach(function (k) { var r = ctx.emerg[k]; if (!r) return; var id = r.id || k; var b = ctx.blood && ctx.blood[id]; if (b) dupe.push({ id: id, label: (r.patientId || id) }); });
    add(!dupe.length, "একই অনুরোধ দুই জায়গায় আছে (অপেক্ষমাণ + খাতা) — একবারই গোনা হচ্ছে, কিন্তু পুরনো কপি রয়ে গেছে",
      { found: dupe.length, items: dupe.map(function (x) { return x.label; }), action: "removeEmergDupes", fix: "\"পুরনো অপেক্ষমাণ কপি মুছুন\" বাটনে চাপুন — খাতার রেকর্ড অক্ষত থাকবে।" });
    var keyBad = [];
    Object.keys(ctx.blood || {}).forEach(function (k) { var r = ctx.blood[k]; if (r && r.id && r.id !== k) keyBad.push(k + " ≠ " + r.id); });
    add(!keyBad.length, "খাতার কোনো রেকর্ডের id তার Firebase key-র সাথে মিলছে না (সম্পাদনা/মোছায় গোলমাল হতে পারে)",
      { found: keyBad.length, items: keyBad, fix: "Firebase Console → Realtime Database → bloodRequests-এ গিয়ে ওই রেকর্ডের id ফিল্ড key-র সমান করুন।" });

    var diff = chk.ledgerDonations - chk.historyDonations;
    var unmatched = chk.gone.length + chk.ambiguous.length + chk.noDonor.length + chk.noDate.length;
    add(diff === 0, "সম্পন্ন (Donated) অনুরোধের সংখ্যা ও রক্তদাতাদের ইতিহাসের মোট রক্তদান (১৩ আগস্ট ২০২৬ থেকে) সমান নয়",
      { found: chk.ledgerDonations, expected: chk.historyDonations,
        fix: "নিচের লাল সারিগুলো ঠিক করলে এই পার্থক্য মিটে যাবে (ইতিহাসে নেই এমন রক্তদান যোগ করুন, অথবা অনুরোধ ছাড়া ইতিহাসের রক্তদানের জন্য অনুরোধ যোগ করুন)।" });
    add(!chk.needLink.length, "সম্পন্ন অনুরোধে রক্তদাতার ID সংযুক্ত নেই (এখন শুধু নাম দিয়ে মিলছে — নাম বদলালে যোগ ছিঁড়ে যাবে)",
      { found: chk.needLink.length, items: chk.needLink.map(function (x) { return nm(x.req) + " → " + dName(x.donor); }), action: "link", fix: "\"রক্তদাতা সংযুক্ত করুন\" বাটনে চাপুন — অনুরোধে donorId/donorNo বসবে, আর কিছু বদলাবে না।" });
    add(!chk.missingHistory.length, "অনুরোধে রক্তদান আছে কিন্তু রক্তদাতার ইতিহাসে নেই",
      { found: chk.missingHistory.length, items: chk.missingHistory.map(function (x) { return dName(x.donor) + " · " + x.date; }), action: "history", fix: "\"ইতিহাসে রক্তদান যোগ করুন\" বাটনে চাপুন — মোট রক্তদান, শেষ তারিখ ও কার্ড মিলে যাবে।" });
    add(!chk.gone.length, "সম্পন্ন অনুরোধ, কিন্তু রক্তদাতা তালিকায় নেই (মুছে গেছে বা নাম মেলেনি)",
      { found: chk.gone.length, items: chk.gone.map(nm), fix: "এটি নিজে ঠিক হয় না: ডোনার লিস্টে রক্তদাতাকে আবার যোগ করুন (Restore) অথবা অনুরোধ খুলে সঠিক রক্তদাতা বেছে Save করুন।" });
    add(!chk.ambiguous.length, "একই নামে একাধিক রক্তদাতা — কোনজন বোঝা যায়নি",
      { found: chk.ambiguous.length, items: chk.ambiguous.map(nm), fix: "ডোনার লিস্টে অনুরোধটি খুলে তালিকা থেকে সঠিক রক্তদাতাকে আবার বেছে Save করুন (এতে ID বসে যাবে)।" });
    add(!chk.noDonor.length, "সম্পন্ন অনুরোধে রক্তদাতার নামই নেই",
      { found: chk.noDonor.length, items: chk.noDonor.map(nm), fix: "অনুরোধটি খুলে রক্তদাতা বেছে Save করুন, অথবা ভুল করে Donated হয়ে থাকলে অবস্থা বদলান।" });
    add(!chk.noDate.length, "সম্পন্ন অনুরোধে রক্তদানের তারিখ নেই",
      { found: chk.noDate.length, items: chk.noDate.map(nm), fix: "অনুরোধটি খুলে রক্তদানের তারিখ দিয়ে Save করুন।" });
    add(!chk.historyNoRequest.length, "ইতিহাসে রক্তদান আছে কিন্তু কোনো সম্পন্ন অনুরোধ নেই",
      { found: chk.historyNoRequest.length, items: chk.historyNoRequest.map(function (x) { return dName(x.donor) + " · " + x.date; }), fix: "ডোনার লিস্টের Blood Requests-এ ওই রক্তদানের জন্য অনুরোধ যোগ করে Donated করুন। (এটি নিজে থেকে বানানো হয় না, কারণ রোগীর তথ্য আপনাকে দিতে হবে।)" });

    return { ok: rows.every(function (r) { return r.ok; }), rows: rows, info: { counts: c, ledger: chk.ledgerDonations, history: chk.historyDonations }, chk: chk };
  }

  /* ডোনারের "মোট রক্তদান"/"শেষ রক্তদানের তারিখ" ইতিহাস অনুযায়ী মেলায় (ইতিহাস বদলায় না) */
  function fixDonorFields(db, donors) {
    var ids = (donors || []).filter(function (d) {
      var h = toList(d.donationHistory).filter(function (e) { return historyDate(e); });
      if (!h.length) return false;
      var latest = h.map(function (e) { return String(historyDate(e)).slice(0, 10); }).sort().pop();
      return (parseInt(d.donationCount, 10) || 0) !== h.length || String(d.lastDonateDate || "").slice(0, 10) !== latest;
    }).map(function (d) { return d.id; }), fixed = 0, chain = Promise.resolve();
    ids.forEach(function (id) {
      chain = chain.then(function () {
        return db.ref("donors/" + id).transaction(function (cur) {
          if (!cur || typeof cur !== "object") return;
          var h = toList(cur.donationHistory).filter(function (e) { return historyDate(e); });
          if (!h.length) return cur;
          cur.donationCount = h.length;
          cur.lastDonateDate = h.map(function (e) { return String(historyDate(e)).slice(0, 10); }).sort().pop();
          return cur;
        }).then(function (res) { if (res.committed) fixed++; });
      });
    });
    return chain.then(function () { return { fixed: fixed }; });
  }
  /* ওয়েবসাইট থেকে আসা অপেক্ষমাণ অনুরোধের পুরনো কপি মোছে, যদি একই id খাতায় থাকে */
  function removeEmergencyDupes(db, emerg, blood) {
    var upd = {}, n = 0;
    Object.keys(emerg || {}).forEach(function (k) { var r = emerg[k]; if (!r) return; var id = r.id || k; if (blood && blood[id]) { upd["emergencyRequests/" + k] = null; n++; } });
    if (!n) return Promise.resolve({ removed: 0 });
    return db.ref().update(upd).then(function () { return { removed: n }; });
  }

  w.BNB = {
    config: config,
    DONATION_COUNT_SINCE: DONATION_COUNT_SINCE,
    BLOOD_GROUPS: BLOOD_GROUPS,
    historyDate: historyDate,
    historyLocation: historyLocation,
    toList: toList,
    countDonationsSince: countDonationsSince,
    computeAggregateStats: computeAggregateStats,
    statsSig: statsSig,
    readStoredStats: readStoredStats,
    pushStatsIfChanged: pushStatsIfChanged,
    watchDonorStats: watchDonorStats,
    donorCardFields: donorCardFields,
    upsertCardInList: upsertCardInList,
    checkCards: checkCards,
    reconcileCards: reconcileCards,
    normName: normName,
    checkRequests: checkRequests,
    reconcileRequests: reconcileRequests,
    REQ_STATUSES: REQ_STATUSES,
    normalizeRequest: normalizeRequest,
    mergeRequests: mergeRequests,
    countRequests: countRequests,
    auditData: auditData,
    auditRequests: auditRequests,
    fixDonorFields: fixDonorFields,
    removeEmergencyDupes: removeEmergencyDupes
  };
})(window);
