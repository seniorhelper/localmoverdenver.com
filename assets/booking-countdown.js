/* Blockhop booking countdown: works backward from a move date. Pure client-side; nothing sent, nothing stored.
   Sourced: Denver meter bagging, up to 72 hours to process and at least 1 week ahead (denvergov.org Street Parking);
   written estimate at least 24 hours before a scheduled move (4 CCR 723-6-6608); 45% of HireAHelper moves May to August
   (updated July 20, 2026); Lugg last three days of a month about 16% busier, Friday and Saturday busiest (November 11, 2026).
   Every other lead time is Blockhop's own planning suggestion and is tagged that way on the page. */
(function () {
  "use strict";
  var form = document.getElementById("bc-form");
  if (!form) { return; }
  var out = document.getElementById("bc-out"), acts = document.getElementById("bc-actions"), msg = document.getElementById("bc-msg"), dateIn = document.getElementById("bc-date");
  var plan = null, DAY = 86400000;
  var BOOK = [2, 3, 4, 5], PACK = [2, 3, 4, 5], SIZES = ["Studio or 1 bedroom", "2 bedrooms", "3 bedrooms", "4 or more bedrooms"];

  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) { e.className = cls; } if (text !== undefined) { e.textContent = text; } return e; }
  function p2(n) { return ("0" + n).slice(-2); }
  /* dates are UTC midnights, so clock changes never move a day */
  function parse(v) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || ""); if (!m) { return null; }
    var d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
    return d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3] ? d : null;
  }
  function iso(d) { return d.getUTCFullYear() + "-" + p2(d.getUTCMonth() + 1) + "-" + p2(d.getUTCDate()); }
  function nice(d, year) { var o = { timeZone: "UTC", weekday: "long", month: "long", day: "numeric" }; if (year) { o.year = "numeric"; } return d.toLocaleDateString("en-US", o); }
  function add(d, n) { return new Date(d.getTime() + n * DAY); }
  function today() { var t = new Date(); return new Date(Date.UTC(t.getFullYear(), t.getMonth(), t.getDate())); }
  function days(a, b) { return Math.round((b - a) / DAY); }
  /* office tasks: Saturday and Sunday move back to Friday */
  function weekday(d) { var w = d.getUTCDay(); return w === 6 ? add(d, -1) : w === 0 ? add(d, -2) : d; }

  function nextWeekday(d) { var w = d.getUTCDay(); return w === 6 ? add(d, 2) : w === 0 ? add(d, 1) : d; }

  function build(o, now) {
    var mv = o.date, mo = mv.getUTCMonth(), last = new Date(Date.UTC(mv.getUTCFullYear(), mo + 1, 0)).getUTCDate();
    var summer = mo >= 4 && mo <= 7, end = last - mv.getUTCDate() <= 2, dow = mv.getUTCDay();
    var book = BOOK[o.size] + (summer ? 1 : 0) + (end ? 1 : 0), packDays = PACK[o.size] * 7, steps = [], sig = [];
    if (summer) { sig.push("May to August date: 45% of HireAHelper's moves fall in these four months. The plan starts a week earlier."); }
    if (end) { sig.push("One of the last three days of the month: about 16% busier than mid-month in Lugg's data. The plan starts a week earlier."); }
    if (dow === 5 || dow === 6) { sig.push((dow === 5 ? "Friday" : "Saturday") + " date: Friday and Saturday are Lugg's busiest days. Ask about Thursday, its quietest."); }
    function step(back, title, text, opt) {
      opt = opt || {}; var d = add(mv, -back); if (opt.office) { d = weekday(d); } else if (opt.after) { d = nextWeekday(d); }
      steps.push({ d: d, title: title, text: text, src: !!opt.src, pack: opt.pack || "" });
    }
    step((book + 1) * 7, "Ask for quotes", o.bldg === "house" ? "Give every company the same facts: rooms, garage, stairs, heavy items and where the truck can stop." : "Give every company the same facts. Ask both buildings today for move hours, truck limits and insurance paperwork, and pass that on.");
    step(book * 7, "Compare written estimates and book", "Confirm the company's Colorado PUC permit before you pay a deposit. Get the date and arrival window in writing.");
    if (o.bldg === "elev") {
      step(book * 7 - 1, "Reserve the elevator or loading dock", "Do both buildings as soon as the mover confirms. Ask for a longer slot than you think you need, and get it in writing.", { after: true });
      step(10, "Send the building its insurance certificate", "If either building asked for a certificate of insurance, have the mover send it now and check that it arrived.", { office: true });
    }
    if (o.park === "meter") {
      step(14, "Request Denver meter bagging", "Two weeks is our cushion. Denver says to apply at least one week ahead and that requests take up to 72 hours, so the latest day is " + nice(add(mv, -7)) + ". Ask whether you also need a street occupancy permit.", { office: true, src: true });
    } else if (o.park === "street") {
      step(14, "Ask your city about the curb", "Find out whether a truck or container on your street needs a permit, and how long approval takes. Ask the mover who applies.", { office: true });
    }
    step(14, "Set up utilities, internet and mail", "Book start and stop dates for both homes, and file your change of address.", { office: true });
    if (o.pack === "self") {
      step(packDays, "Pack: storage, garage, books, off-season clothes", "Things you will not need before the move. Sort out what to sell, give away or toss as you go.", { pack: "storage, garage, books and off-season clothes" });
      if (packDays > 14) { step(Math.round(packDays / 14) * 7, "Pack: spare rooms, decor, extra linens", "Label each box with its new room. Photograph wall art and mirrors before you wrap them.", { pack: "spare rooms, decor and extra linens" }); }
      step(7, "Pack: living areas and most of the kitchen", "Keep out one pan, a few plates and what you use every day.", { pack: "living areas and most of the kitchen" });
      step(2, "Pack: bedrooms, bathroom and a first-night box", "Medicines, chargers, papers, bedding and basic tools ride in your car.", { pack: "bedrooms, bathroom and a first-night box" });
    } else {
      step(packDays, "Sort before the crew packs", "Sell, donate or toss what is not going. You pay to have it packed and moved otherwise.");
      step(7, "Mark what you will pack yourself", "Set aside medicines, papers, jewelry and chargers. Tell the mover which rooms and fragile pieces its crew is packing.");
    }
    step(7, "Confirm the plan with the mover", "Date, arrival window, crew size, truck length, parking and forms of payment, in writing.", { office: true });
    step(3, "Photograph furniture and start a damage log", "Note scratches that are already there, room by room, before anything is wrapped.");
    step(1, "Check that you have the written estimate", "Colorado requires it at least 24 hours before a scheduled in-state move. Reconfirm the start time and clear the path and the parking spot.", { src: true });
    step(0, "Moving day", "Read the contract before work starts. Walk through with the crew lead, and check every closet before the truck leaves.");

    var list = [], latePack = [];
    steps.forEach(function (s, i) {
      s.i = i; s.now = s.d < now;
      if (s.now && s.pack) { latePack.push(s); } else { list.push(s); }
    });
    if (latePack.length === 1) { list.push(latePack[0]); }
    if (latePack.length > 1) {
      list.push({ d: latePack[0].d, i: latePack[0].i, now: true, src: false, title: "Pack these rooms now", text: "First " + latePack.map(function (s) { return s.pack; }).join(". Then ") + "." });
    }
    list.forEach(function (s) { s.was = s.d; if (s.now) { s.d = now; } });
    list.sort(function (a, b) { return a.d - b.d || (b.now ? 1 : 0) - (a.now ? 1 : 0) || a.i - b.i; });
    return { o: o, steps: list, sig: sig, left: days(now, mv) };
  }

  function draw(p) {
    while (out.firstChild) { out.removeChild(out.firstChild); }
    var h = el("div", "r3-head"); h.appendChild(el("b", "", String(p.left)));
    h.appendChild(el("span", "", (p.left === 1 ? "day" : "days") + " until " + nice(p.o.date, true) + ". " + SIZES[p.o.size] + ".")); out.appendChild(h);
    var ul = el("ul", "r3-signals");
    p.sig.forEach(function (t) { ul.appendChild(el("li", "", t)); });
    if (!p.sig.length) { ul.appendChild(el("li", "calm", "No crunch signals on this date: outside May to August, away from month-end, and not a Friday or Saturday.")); }
    var late = p.steps.filter(function (s) { return s.now; }).length;
    if (late) { ul.appendChild(el("li", "", late + (late === 1 ? " step is" : " steps are") + " already due. Start at the top, and offer movers more than one possible day.")); }
    out.appendChild(ul);
    var ol = el("ol", "r3-plan");
    p.steps.forEach(function (s, n) {
      var move = s.title === "Moving day", li = el("li", s.now ? "now" : move ? "day" : "");
      li.style.setProperty("animation-delay", Math.min(n * 40, 400) + "ms");
      var t = el("time", "r3-when", s.now ? "Do this now (ideally by " + nice(s.was) + ")" : nice(s.d)); t.dateTime = iso(s.d);
      li.appendChild(t); li.appendChild(el("h3", "", s.title)); li.appendChild(el("p", "", s.text));
      if (!move) { li.appendChild(el("span", "r3-tag" + (s.src ? " src" : ""), s.src ? "Sourced" : "Our suggestion")); }
      ol.appendChild(li);
    });
    out.appendChild(ol); out.hidden = false; acts.hidden = false;
  }

  function hide() { out.hidden = true; acts.hidden = true; plan = null; }
  function fail(t) { hide(); msg.textContent = t; dateIn.setAttribute("aria-invalid", "true"); dateIn.focus(); }
  form.addEventListener("submit", function (e) {
    e.preventDefault(); msg.textContent = ""; dateIn.removeAttribute("aria-invalid");
    var d = parse(dateIn.value), now = today();
    if (!d) { return fail("Pick your move date first."); }
    if (d < now) { return fail("That date has passed. Pick today or a later day."); }
    if (days(now, d) > 730) { return fail("Pick a date within the next two years."); }
    plan = build({ date: d, size: parseInt($("bc-size").value, 10) || 0, bldg: $("bc-bldg").value, park: $("bc-park").value, pack: $("bc-pack").value }, now);
    draw(plan); out.style.setProperty("scroll-margin-top", "100px"); out.focus({ preventScroll: true }); out.scrollIntoView({ block: "start" });
  });
  form.addEventListener("change", function () { if (plan) { hide(); msg.textContent = "Choices changed. Press Build my plan to update the dates."; } });

  function esc(s) { return s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n"); }
  function fold(l) { var o = ""; while (l.length > 73) { o += l.slice(0, 73) + "\r\n "; l = l.slice(73); } return o + l; }
  function ics(p) {
    var stamp = new Date().toISOString().replace(/[-:]|\.\d{3}/g, ""), L = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Blockhop//Booking countdown//EN", "CALSCALE:GREGORIAN"];
    p.steps.forEach(function (s, i) {
      L.push("BEGIN:VEVENT", "UID:move-" + i + "-" + stamp + "@localmoverdenver.com", "DTSTAMP:" + stamp,
        "DTSTART;VALUE=DATE:" + iso(s.d).replace(/-/g, ""), "DTEND;VALUE=DATE:" + iso(add(s.d, 1)).replace(/-/g, ""),
        "SUMMARY:" + esc((s.title === "Moving day" ? "" : "Move: ") + s.title), "DESCRIPTION:" + esc(s.text), "TRANSP:TRANSPARENT", "END:VEVENT");
    });
    L.push("END:VCALENDAR"); return L.map(fold).join("\r\n") + "\r\n";
  }
  $("bc-cal").addEventListener("click", function () {
    if (!plan) { return; }
    var url = URL.createObjectURL(new Blob([ics(plan)], { type: "text/calendar;charset=utf-8" })), a = el("a");
    a.href = url; a.download = "moving-countdown.ics"; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
  });
  $("bc-print").addEventListener("click", function () { document.documentElement.classList.add("r3-printing"); window.print(); });
  window.addEventListener("afterprint", function () { document.documentElement.classList.remove("r3-printing"); });
  $("bc-send").addEventListener("click", function () {
    var f = document.querySelector("#quote form[data-lead]"); if (!f || !plan) { return; }
    f.elements.move_date.value = iso(plan.o.date); f.elements.home_size.value = SIZES[plan.o.size];
    if (!f.elements.notes.value) {
      f.elements.notes.value = ({ house: "House or townhome.", elev: "Elevator or loading dock at one end or both.", walk: "Apartment stairs, no elevator." })[plan.o.bldg] + " " +
        ({ drive: "Truck can use a driveway, dock or private lot.", meter: "Truck will need a metered Denver street.", street: "Truck or container will be on the street." })[plan.o.park] + " " +
        (plan.o.pack === "crew" ? "Please quote packing." : "We are packing.");
    }
    var tip = document.querySelector(".r3-prefilled"); if (tip) { tip.hidden = false; }
    $("quote").scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    setTimeout(function () { f.elements.name.focus({ preventScroll: true }); }, 350);
  });
  var n = today(); dateIn.min = iso(n); dateIn.max = iso(add(n, 730)); dateIn.value = iso(add(n, 42));
})();
