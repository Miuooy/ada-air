// Ada Air? — app logic
// Privacy: the phone's location is only used inside this page to pick a district.
// Nothing is sent anywhere or stored.

(function () {
  "use strict";

  var HOUR = 60 * 60 * 1000;
  var TZ = "Asia/Kuala_Lumpur"; // Malaysia time, UTC+8 (same as Sabah)

  // ---------------------------------------------------------------------------
  // Districts (approximate district-centre coordinates)
  // ---------------------------------------------------------------------------
  // Kota Kinabalu is split into neighbourhoods (approximate centres), so people
  // in KK get an answer for their own area, e.g. UMS or Inanam.
  var KK_AREAS = [
    { id: "city",       name: "City Centre", lat: 5.980, lng: 116.073 },
    { id: "sembulan",   name: "Sembulan",    lat: 5.965, lng: 116.065 },
    { id: "tanjungaru", name: "Tanjung Aru", lat: 5.948, lng: 116.050 },
    { id: "kepayan",    name: "Kepayan",     lat: 5.940, lng: 116.080 },
    { id: "luyang",     name: "Luyang",      lat: 5.962, lng: 116.095 },
    { id: "likas",      name: "Likas",       lat: 5.995, lng: 116.087 },
    { id: "kolombong",  name: "Kolombong",   lat: 6.005, lng: 116.110 },
    { id: "inanam",     name: "Inanam",      lat: 5.995, lng: 116.130 },
    { id: "menggatal",  name: "Menggatal",   lat: 6.022, lng: 116.150 },
    { id: "alamesra",   name: "Alamesra",    lat: 6.025, lng: 116.112 },
    { id: "ums",        name: "UMS",         lat: 6.035, lng: 116.122 },
    { id: "sulaman",    name: "Sulaman",     lat: 6.048, lng: 116.115 },
    { id: "sepanggar",  name: "Sepanggar",   lat: 6.075, lng: 116.120 },
    { id: "telipok",    name: "Telipok",     lat: 6.105, lng: 116.190 }
  ];

  var DISTRICTS = [
    { name: "Kota Kinabalu", lat: 5.98, lng: 116.07, areas: KK_AREAS },
    { name: "Penampang",     lat: 5.92, lng: 116.11 },
    { name: "Putatan",       lat: 5.93, lng: 116.06 },
    { name: "Tuaran",        lat: 6.18, lng: 116.23 },
    { name: "Papar",         lat: 5.73, lng: 115.93 },
    { name: "Kota Belud",    lat: 6.35, lng: 116.43 },
    { name: "Kudat",         lat: 6.88, lng: 116.84 },
    { name: "Kota Marudu",   lat: 6.49, lng: 116.75 },
    { name: "Ranau",         lat: 5.95, lng: 116.66 },
    { name: "Keningau",      lat: 5.34, lng: 116.16 },
    { name: "Tenom",         lat: 5.12, lng: 115.95 },
    { name: "Beaufort",      lat: 5.35, lng: 115.75 },
    { name: "Sipitang",      lat: 5.08, lng: 115.55 },
    { name: "Sandakan",      lat: 5.84, lng: 118.12 },
    { name: "Kinabatangan",  lat: 5.57, lng: 117.95 },
    { name: "Lahad Datu",    lat: 5.03, lng: 118.33 },
    { name: "Semporna",      lat: 4.48, lng: 118.61 },
    { name: "Tawau",         lat: 4.25, lng: 117.89 }
  ];

  // ---------------------------------------------------------------------------
  // SAMPLE DATA — not real notices.
  // Times are hours relative to "now" (rounded down to the half hour), so the
  // page always has cuts that are happening now, coming up and ended.
  // end: null means the notice gave no end time.
  // In Kota Kinabalu, areaIds says which KK_AREAS a notice affects;
  // areas is the text shown to people (can name smaller places too).
  // ---------------------------------------------------------------------------
  var SAMPLE_NOTICES = [
    // Kota Kinabalu — has every state, for the demo.
    // Luyang, Kepayan and Tanjung Aru have no current cuts.
    { district: "Kota Kinabalu", start: -3, end: null,
      areaIds: ["likas", "sembulan", "city"],
      areas: ["Likas", "Taman Fu Yen", "Sembulan", "City Centre"],
      reason: "Kerja-kerja pembaikan paip bocor berdiameter 600mm di Jalan Tuaran. Bekalan air akan pulih secara berperingkat selepas kerja-kerja pembaikan selesai." },
    { district: "Kota Kinabalu", start: 7, end: 19,
      areaIds: ["ums", "alamesra", "sulaman", "sepanggar"],
      areas: ["UMS", "Alamesra", "Sulaman", "Kampung Sepanggar"],
      reason: "Kerja-kerja penyambungan paip baharu berdiameter 300mm di Jalan UMS." },
    { district: "Kota Kinabalu", start: -6, end: 4,
      areaIds: ["menggatal", "telipok"],
      areas: ["Menggatal", "Telipok", "Kampung Tobobon"],
      reason: "Kerja-kerja pembaikan paip bocor berdiameter 450mm di Jalan Telipok." },
    { district: "Kota Kinabalu", start: -30, end: -20,
      areaIds: ["inanam", "kolombong"],
      areas: ["Inanam", "Kolombong", "Taman Austral"],
      reason: "Kerosakan pam di Rumah Pam Inanam." },
    { district: "Kota Kinabalu", start: -200, end: -190, // ended over 7 days ago: must not show
      areaIds: ["tanjungaru"],
      areas: ["Tanjung Aru"],
      reason: "Kerja-kerja penggantian injap di Tangki Simpanan Bukit Padang." },

    // Penampang — now + ended
    { district: "Penampang", start: -2, end: 6,
      areas: ["Donggongon", "Kampung Hubah", "Taman Sri Penampang"],
      reason: "Kerja-kerja penyelenggaraan berjadual di Loji Rawatan Air Moyog." },
    { district: "Penampang", start: -96, end: -84,
      areas: ["Kampung Kolopis", "Taman Kasih"],
      reason: "Kerja-kerja pembersihan tangki simpanan air." },

    // Putatan — ended only (answer: no cuts)
    { district: "Putatan", start: -52, end: -44,
      areas: ["Taman Putatan", "Kampung Ketiau", "Lok Kawi"],
      reason: "Gangguan bekalan elektrik di Loji Rawatan Air Kasigui." },

    // Tuaran — coming up only
    { district: "Tuaran", start: 20, end: 32,
      areas: ["Bandar Tuaran", "Kampung Gayang"],
      reason: "Kerja-kerja penggantian injap utama di Jalan Tuaran-Tamparuli." },
    { district: "Tuaran", start: 50, end: null,
      areas: ["Tamparuli", "Kampung Rungus"],
      reason: "Kerja-kerja menaik taraf paip utama berdiameter 450mm." },

    // Papar — now
    { district: "Papar", start: -5, end: 3,
      areas: ["Bandar Papar", "Kampung Kinarut", "Kampung Benoni"],
      reason: "Paras air sungai rendah di muka sauk loji rawatan air." },

    // Sandakan — now + coming up
    { district: "Sandakan", start: -1, end: 9,
      areas: ["Batu 4", "Taman Mawar", "Batu Sapi"],
      reason: "Kerja-kerja pembaikan paip bocor berdiameter 450mm di Jalan Utara." },
    { district: "Sandakan", start: 26, end: 36,
      areas: ["Bandar Sandakan", "Kampung Buli Sim-Sim"],
      reason: "Kerja-kerja penyelenggaraan berjadual di loji rawatan air." },

    // Tawau — coming up
    { district: "Tawau", start: 4, end: 14,
      areas: ["Taman Megah Jaya", "Kampung Titingan"],
      reason: "Kerja-kerja penyambungan paip di Jalan Apas." },

    // Keningau — ended
    { district: "Keningau", start: -60, end: -48,
      areas: ["Bandar Keningau", "Kampung Apin-Apin"],
      reason: "Kerosakan paip utama akibat kerja-kerja pihak ketiga." }
  ];

  // Turn offsets into real times, once, when the page loads.
  var base = Math.floor(Date.now() / (HOUR / 2)) * (HOUR / 2);
  var NOTICES = SAMPLE_NOTICES.map(function (n, i) {
    return {
      id: i,
      district: n.district,
      areaIds: n.areaIds || [],
      areas: n.areas,
      reason: n.reason,
      start: base + n.start * HOUR,
      end: n.end === null ? null : base + n.end * HOUR
    };
  });

  // ---------------------------------------------------------------------------
  // Status rules
  // ---------------------------------------------------------------------------
  var WEEK = 7 * 24 * HOUR;

  function statusOf(n, now) {
    if (n.start > now) return "soon";
    if (n.end === null || now < n.end) return "now";
    if (n.end > now - WEEK) return "ended";
    return "old"; // ended more than 7 days ago: hidden
  }

  // ---------------------------------------------------------------------------
  // Malaysia-time formatting (works even if the phone is set to another zone)
  // ---------------------------------------------------------------------------
  var dayKeyFmt = new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" });
  var timeFmt = new Intl.DateTimeFormat("en-US", { timeZone: TZ, hour: "numeric", minute: "2-digit", hour12: true });
  var dateFmt = new Intl.DateTimeFormat("en-GB", { timeZone: TZ, weekday: "short", day: "numeric", month: "short" });

  function dayKey(ms) { return dayKeyFmt.format(ms); }

  function formatTime(ms) { return timeFmt.format(ms); } // e.g. "9:00 AM"

  function formatDay(ms, now) {
    var k = dayKey(ms);
    if (k === dayKey(now)) return "Today";
    if (k === dayKey(now + 24 * HOUR)) return "Tomorrow";
    if (k === dayKey(now - 24 * HOUR)) return "Yesterday";
    return dateFmt.format(ms).replace(",", ""); // e.g. "Thu 5 Dec"
  }

  // "Tomorrow, 12:00 AM" is easy to misread, so midnight is named after the
  // day that is ending: "Midnight tonight", "Midnight tomorrow night", "Thu 5 Dec, midnight".
  function formatWhen(ms, now) {
    if (formatTime(ms) === "12:00 AM") {
      var day = formatDay(ms - 60 * 1000, now);
      if (day === "Today") return "Midnight tonight";
      if (day === "Tomorrow") return "Midnight tomorrow night";
      if (day === "Yesterday") return "Midnight last night";
      return day + ", midnight";
    }
    return formatDay(ms, now) + ", " + formatTime(ms);
  }

  // For use inside a sentence: "Fill up before midnight tonight".
  function inSentence(text) {
    return text.indexOf("Midnight") === 0 ? "m" + text.slice(1) : text;
  }

  // End time: only the time if it is the same day as the start.
  function formatEnd(n, now) {
    if (n.end === null) return "No end time given";
    if (dayKey(n.end) === dayKey(n.start) && formatTime(n.start) !== "12:00 AM") return formatTime(n.end);
    return formatWhen(n.end, now);
  }

  // ---------------------------------------------------------------------------
  // Rendering
  // ---------------------------------------------------------------------------
  var STATUS_LABEL = { now: "Now", soon: "Coming up", ended: "Ended" };
  var STATUS_ORDER = { now: 0, soon: 1, ended: 2 };

  function el(tag, className, text) {
    var e = document.createElement(tag);
    if (className) e.className = className;
    if (text !== undefined) e.textContent = text;
    return e;
  }

  function row(label, value, extraClass) {
    var d = el("div", "notice-row");
    d.appendChild(el("dt", null, label));
    d.appendChild(el("dd", extraClass || null, value));
    return d;
  }

  function noticeCard(n, status, now) {
    var li = el("li", "notice notice-" + status);
    li.appendChild(el("span", "pill pill-" + status, STATUS_LABEL[status]));

    var dl = el("dl", "notice-times");
    dl.appendChild(row("Starts", formatWhen(n.start, now)));
    dl.appendChild(row(status === "ended" ? "Ended" : "Ends", formatEnd(n, now),
      n.end === null ? "no-end" : null));
    li.appendChild(dl);

    var areas = el("p", "notice-areas");
    areas.appendChild(el("strong", null, "Areas affected: "));
    areas.appendChild(document.createTextNode(n.areas.join(", ")));
    li.appendChild(areas);

    var reason = el("p", "notice-reason");
    reason.appendChild(el("strong", null, "Reason: "));
    var r = el("span", null, n.reason);
    r.lang = "ms";
    reason.appendChild(r);
    li.appendChild(reason);

    return li;
  }

  // What the user is looking at: a district, and in KK optionally one area.
  // null until location or the picker sets it.
  // source: "location", "picked" or "link" (shown under the area name).
  var current = null;

  function findArea(district, areaId) {
    var d = DISTRICTS.filter(function (x) { return x.name === district; })[0];
    if (!d || !d.areas || !areaId) return null;
    return d.areas.filter(function (a) { return a.id === areaId; })[0] || null;
  }

  function sortItems(items) {
    return items.sort(function (a, b) {
      if (a.status !== b.status) return STATUS_ORDER[a.status] - STATUS_ORDER[b.status];
      if (a.status === "ended") return b.n.end - a.n.end; // most recent first
      return a.n.start - b.n.start;
    });
  }

  // Notices for the current place, split into "mine" (the selected area, or
  // the whole district) and "other" (the rest of the district, KK only).
  function noticesFor(place, now) {
    var area = findArea(place.district, place.areaId);
    var mine = [], other = [];
    NOTICES.forEach(function (n) {
      if (n.district !== place.district) return;
      var status = statusOf(n, now);
      if (status === "old") return;
      var item = { n: n, status: status };
      if (!area || n.areaIds.indexOf(area.id) !== -1) mine.push(item);
      else other.push(item);
    });
    return { area: area, mine: sortItems(mine), other: sortItems(other) };
  }

  function fillList(id, items, now) {
    var list = document.getElementById(id);
    list.textContent = "";
    items.forEach(function (x) { list.appendChild(noticeCard(x.n, x.status, now)); });
  }

  // key: "current" or "ended". Shows the area's notices, then "Elsewhere in <district>".
  function fillPanel(key, mine, other, area, now) {
    fillList("list-" + key, mine, now);
    fillList("list-" + key + "-other", other, now);
    document.getElementById("elsewhere-" + key).hidden = other.length === 0;
    document.getElementById("elsewhere-" + key + "-title").textContent =
      "Elsewhere in " + current.district;
    document.getElementById("empty-" + key).textContent =
      (key === "current" ? "No water cuts now or coming up" : "No cuts ended in the past 7 days") +
      " in " + (area ? area.name : current.district) + ".";
  }

  function byStatus(items, statuses) {
    return items.filter(function (x) { return statuses.indexOf(x.status) !== -1; });
  }

  // The one big answer, based only on the user's own area (or district).
  var ANSWER = {
    now:  { cls: "answer-now",  icon: "🚱", title: "Water is cut now" },
    soon: { cls: "answer-soon", icon: "⏳", title: "Water cut coming up" },
    ok:   { cls: "answer-ok",   icon: "✅", title: "No water cuts reported" }
  };

  function renderAnswer(mine, placeName, now) {
    var nowCuts = byStatus(mine, ["now"]);
    var soonCuts = byStatus(mine, ["soon"]); // already sorted: earliest first
    var state, detail;

    if (nowCuts.length) {
      state = "now";
      // If several cuts overlap, water is back only when the last one ends.
      var open = nowCuts.filter(function (x) { return x.n.end === null; });
      if (open.length) {
        detail = "No end time given";
      } else {
        var last = nowCuts.reduce(function (a, b) { return b.n.end > a.n.end ? b : a; });
        detail = "Until " + inSentence(formatWhen(last.n.end, now));
      }
    } else if (soonCuts.length) {
      state = "soon";
      detail = "Fill up before " + inSentence(formatWhen(soonCuts[0].n.start, now));
    } else {
      state = "ok";
      detail = "Nothing now or coming up for " + placeName + ".";
    }

    var a = ANSWER[state];
    document.getElementById("answer").className = "answer " + a.cls;
    document.getElementById("answer-icon").textContent = a.icon;
    document.getElementById("answer-title").textContent = a.title;
    document.getElementById("answer-detail").textContent = detail;
  }

  var SOURCE_TEXT = {
    location: "From your location (approximate)",
    picked: "Chosen by you",
    link: "From the link you opened"
  };

  // Before an area is known: "finding" (waiting for location) or "none" (picker closed without a choice).
  function renderNoPlace(kind) {
    document.getElementById("area-name").textContent = kind === "finding" ? "Finding your area…" : "No area chosen";
    document.getElementById("area-source").textContent = "";
    document.getElementById("answer").className = "answer answer-loading";
    document.getElementById("answer-icon").textContent = kind === "finding" ? "📍" : "👆";
    document.getElementById("answer-title").textContent =
      kind === "finding" ? "Finding your area…" : "Choose your area";
    document.getElementById("answer-detail").textContent =
      kind === "finding" ? "Allow location when asked, or tap Change area." : "Tap Change area to see water cuts.";
    ["current", "ended"].forEach(function (key) {
      fillList("list-" + key, [], 0);
      document.getElementById("elsewhere-" + key).hidden = true;
      document.getElementById("empty-" + key).textContent = "Choose your area to see notices.";
    });
  }

  function render() {
    if (!current) return;
    var now = Date.now();
    var r = noticesFor(current, now);
    var placeName = r.area ? r.area.name : current.district;

    document.getElementById("area-name").textContent =
      r.area ? r.area.name + ", " + current.district : current.district;
    document.getElementById("area-source").textContent = SOURCE_TEXT[current.source] || "";

    renderAnswer(r.mine, placeName, now);
    fillPanel("current", byStatus(r.mine, ["now", "soon"]), byStatus(r.other, ["now", "soon"]), r.area, now);
    fillPanel("ended", byStatus(r.mine, ["ended"]), byStatus(r.other, ["ended"]), r.area, now);
  }

  // For testing (and shareable links): ?place=ums, ?place=Tuaran, ?place=Kota Kinabalu
  function placeFromUrl() {
    var q = new URLSearchParams(location.search).get("place");
    if (!q) return null;
    q = q.trim().toLowerCase();
    var area = KK_AREAS.filter(function (a) { return a.id === q || a.name.toLowerCase() === q; })[0];
    if (area) return { district: "Kota Kinabalu", areaId: area.id };
    var d = DISTRICTS.filter(function (x) { return x.name.toLowerCase() === q; })[0];
    return d ? { district: d.name, areaId: null } : null;
  }

  // ---------------------------------------------------------------------------
  // Location → nearest place. Runs only in this browser; coordinates are
  // never sent or saved.
  // ---------------------------------------------------------------------------
  var MAX_KM = 120;

  function distanceKm(lat1, lng1, lat2, lng2) {
    var R = 6371, toRad = Math.PI / 180;
    var dLat = (lat2 - lat1) * toRad, dLng = (lng2 - lng1) * toRad;
    var a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * toRad) * Math.cos(lat2 * toRad) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return 2 * R * Math.asin(Math.sqrt(a));
  }

  function inBox(lat, lng, b) {
    return lat >= b.s && lat <= b.n && lng >= b.w && lng <= b.e;
  }
  var SABAH_BOX = { s: 4.0, n: 7.5, w: 115.1, e: 119.3 };
  var LABUAN_BOX = { s: 5.15, n: 5.40, w: 115.05, e: 115.35 }; // separate territory, not Sabah

  // Candidate points: every district centre except KK, plus each KK area.
  // (Using KK areas instead of one KK centre means Telipok is matched to KK, not Tuaran.)
  var POINTS = [];
  DISTRICTS.forEach(function (d) {
    if (d.areas) {
      d.areas.forEach(function (a) { POINTS.push({ district: d.name, areaId: a.id, lat: a.lat, lng: a.lng }); });
    } else {
      POINTS.push({ district: d.name, areaId: null, lat: d.lat, lng: d.lng });
    }
  });

  // Returns { district, areaId } or null if the position is outside Sabah.
  function findPlace(lat, lng) {
    if (!inBox(lat, lng, SABAH_BOX) || inBox(lat, lng, LABUAN_BOX)) return null;
    var best = null, bestKm = Infinity;
    POINTS.forEach(function (p) {
      var km = distanceKm(lat, lng, p.lat, p.lng);
      if (km < bestKm) { bestKm = km; best = p; }
    });
    if (bestKm > MAX_KM) return null;
    return { district: best.district, areaId: best.areaId };
  }

  var MSG = {
    unsupported: "This browser can't share your location. Pick your area below.",
    denied: "Location is turned off for this page. Pick your area below.",
    failed: "We couldn't get your location. Pick your area below.",
    outside: "You seem to be outside Sabah. Pick an area below."
  };

  var locating = false;

  function locate() {
    if (!navigator.geolocation) { failLocate(MSG.unsupported); return; }
    locating = true;
    renderNoPlace("finding");
    navigator.geolocation.getCurrentPosition(function (pos) {
      locating = false;
      if (current && current.source === "picked") return; // user already chose by hand
      var place = findPlace(pos.coords.latitude, pos.coords.longitude);
      // pos is not kept: only the chosen district/area is used from here on.
      if (!place) { failLocate(MSG.outside); return; }
      place.source = "location";
      current = place;
      closePicker();
      render();
    }, function (err) {
      locating = false;
      if (current && current.source === "picked") return;
      failLocate(err && err.code === 1 ? MSG.denied : MSG.failed);
    }, { enableHighAccuracy: false, timeout: 10000, maximumAge: 10 * 60 * 1000 });
  }

  // Never a dead end: explain in one line and open the picker.
  function failLocate(message) {
    if (!current) renderNoPlace("none");
    openPicker(message);
  }

  // ---------------------------------------------------------------------------
  // Area picker
  // ---------------------------------------------------------------------------
  var picker = document.getElementById("picker");
  var changeBtn = document.getElementById("change-area-btn");

  function pickerOption(label, place, extraClass) {
    var b = el("button", "picker-option" + (extraClass ? " " + extraClass : ""), label);
    b.type = "button";
    b.dataset.district = place.district;
    b.dataset.area = place.areaId || "";
    b.addEventListener("click", function () { choosePlace(place); });
    return b;
  }

  function buildPicker() {
    var kk = document.getElementById("picker-kk");
    KK_AREAS.slice()
      .sort(function (a, b) { return a.name.localeCompare(b.name); })
      .forEach(function (a) {
        kk.appendChild(pickerOption(a.name, { district: "Kota Kinabalu", areaId: a.id }));
      });
    kk.appendChild(pickerOption("All of Kota Kinabalu", { district: "Kota Kinabalu", areaId: null }, "all-kk"));

    var others = document.getElementById("picker-districts");
    DISTRICTS
      .filter(function (d) { return d.name !== "Kota Kinabalu"; })
      .sort(function (a, b) { return a.name.localeCompare(b.name); })
      .forEach(function (d) {
        others.appendChild(pickerOption(d.name, { district: d.name, areaId: null }));
      });
  }

  // reason: optional one-line explanation (used when location didn't work).
  function openPicker(reason) {
    var r = document.getElementById("picker-reason");
    r.textContent = reason || "";
    r.hidden = !reason;

    var selected = null;
    picker.querySelectorAll(".picker-option").forEach(function (b) {
      var on = !!current && b.dataset.district === current.district && b.dataset.area === (current.areaId || "");
      if (on) { b.setAttribute("aria-current", "true"); selected = b; }
      else b.removeAttribute("aria-current");
    });

    if (!picker.open) picker.showModal();
    if (selected) selected.scrollIntoView({ block: "center" });
    (selected || picker.querySelector(".picker-option")).focus();
  }

  function closePicker() {
    if (picker.open) picker.close();
  }

  function choosePlace(place) {
    current = { district: place.district, areaId: place.areaId || null, source: "picked" };
    // A hand-picked area is not remembered: drop any ?place= so a reload starts fresh.
    if (location.search) history.replaceState(null, "", location.pathname);
    render();
    closePicker();
    window.scrollTo(0, 0);
  }

  buildPicker();
  changeBtn.addEventListener("click", function () { openPicker(); });
  document.getElementById("picker-close").addEventListener("click", closePicker);
  picker.addEventListener("close", function () {
    if (!current) renderNoPlace(locating ? "finding" : "none");
    changeBtn.focus();
  });

  var useLocationBtn = document.getElementById("use-location-btn");
  useLocationBtn.hidden = !navigator.geolocation;
  useLocationBtn.addEventListener("click", function () {
    document.getElementById("picker-reason").hidden = true;
    useLocationBtn.textContent = "📍 Finding your location…";
    useLocationBtn.disabled = true;
    // Keep the picker open while waiting, so the user can still pick by hand.
    var done = function () {
      useLocationBtn.textContent = "📍 Use my location again";
      useLocationBtn.disabled = false;
    };
    if (!navigator.geolocation) { done(); return; }
    locating = true;
    navigator.geolocation.getCurrentPosition(function (pos) {
      locating = false; done();
      var place = findPlace(pos.coords.latitude, pos.coords.longitude);
      if (!place) { openPicker(MSG.outside); return; }
      place.source = "location";
      current = place;
      if (location.search) history.replaceState(null, "", location.pathname);
      closePicker();
      render();
      window.scrollTo(0, 0);
    }, function (err) {
      locating = false; done();
      openPicker(err && err.code === 1 ? MSG.denied : MSG.failed);
    }, { enableHighAccuracy: false, timeout: 10000, maximumAge: 0 });
  });
  // Tap on the dark backdrop (laptop view) closes the picker.
  picker.addEventListener("click", function (e) {
    if (e.target !== picker) return;
    var r = picker.getBoundingClientRect();
    var inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    if (!inside) closePicker();
  });

  // ---------------------------------------------------------------------------
  // Tabs
  // ---------------------------------------------------------------------------
  var tabs = [
    { tab: document.getElementById("tab-current"), panel: document.getElementById("panel-current") },
    { tab: document.getElementById("tab-ended"), panel: document.getElementById("panel-ended") }
  ];

  function selectTab(index) {
    tabs.forEach(function (t, i) {
      var on = i === index;
      t.tab.setAttribute("aria-selected", on ? "true" : "false");
      t.tab.tabIndex = on ? 0 : -1;
      t.panel.hidden = !on;
    });
  }

  tabs.forEach(function (t, i) {
    t.tab.addEventListener("click", function () { selectTab(i); });
    t.tab.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        var next = (i + 1) % tabs.length;
        selectTab(next);
        tabs[next].tab.focus();
      }
    });
  });

  // ---------------------------------------------------------------------------
  // Start
  // ---------------------------------------------------------------------------
  // A ?place= link opens that place directly; otherwise ask for the location.
  var fromLink = placeFromUrl();
  if (fromLink) {
    fromLink.source = "link";
    current = fromLink;
    render();
  } else {
    locate();
  }
  setInterval(render, 60 * 1000); // statuses move from Coming up → Now → Ended on their own
})();
