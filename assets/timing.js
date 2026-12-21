/* Blockhop moving calendar: animated Denver month chart plus a date checker. Pure client-side.
   Weather: NWS Boulder "Denver Monthly Extremes" footnotes (average temperature and precipitation 1991-2020 DIA;
   average snowfall from the 1882-2020 historical record).
   Demand: Lugg, "Best time to move" (more than a million local moves over five years; 250,000+ moves for day-of-week):
   August about 23% above an average month and about half again as busy as December; last three days of a month about
   16% busier than mid-month; Friday and Saturday busiest, Thursday quietest, a gap of a little over 20%. */
(function () {
  "use strict";
  var root = document.getElementById("move-calendar");
  if (!root) { return; }
  var NS = "http://www.w3.org/2000/svg";
  var M = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var MF = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  var TEMP = [31.7, 32.7, 41.6, 47.8, 57.4, 68.2, 75.1, 72.9, 64.8, 51.1, 39.4, 31.2];
  var PREC = [0.38, 0.41, 0.86, 1.68, 2.16, 1.94, 2.14, 1.58, 1.35, 0.99, 0.64, 0.35];
  var SNOW = [6.5, 7.8, 11.5, 8.8, 1.7, 0, 0, 0, 1.0, 4.1, 7.4, 8.0];
  var SNOWTXT = ["6.5 in", "7.8 in", "11.5 in", "8.8 in", "1.7 in", "a trace", "none", "none", "1.0 in", "4.1 in", "7.4 in", "8.0 in"];
  var DEMAND = { 7: { hi: true, tag: "+23%", txt: "Busiest month in Lugg's national data: about 23% above an average month." },
    11: { hi: false, tag: "quiet", txt: "One of the quietest: in Lugg's data, August runs about half again as busy as December." } };

  function el(n, a, p) { var e = document.createElementNS(NS, n); for (var k in a) { e.setAttribute(k, String(a[k])); } if (p) { p.appendChild(e); } return e; }
  var svg = root.querySelector(".bh-svg");
  var W = 720, H = 300, L = 44, R = 44, T = 30, B = 46;
  var cw = (W - L - R) / 12;
  function yS(v) { return H - B - v / 12 * (H - T - B); }
  function yT(v) { return H - B - (v - 20) / 60 * (H - T - B); }
  var g = el("g", {}, svg);
  [0, 3, 6, 9, 12].forEach(function (v) {
    el("line", { x1: L, x2: W - R, y1: yS(v), y2: yS(v), "class": "bh-grid" }, g);
    el("text", { x: L - 8, y: yS(v) + 4, "class": "bh-ax", "text-anchor": "end" }, g).textContent = v + " in";
  });
  [20, 40, 60, 80].forEach(function (v) { el("text", { x: W - R + 8, y: yT(v) + 4, "class": "bh-ax t" }, g).textContent = v + "\u00b0F"; });
  // summer peak band (late spring through early fall)
  el("rect", { x: L + 4 * cw, y: T - 22, width: 5 * cw, height: 16, rx: 8, "class": "bh-peak" }, svg);
  el("text", { x: L + 6.5 * cw, y: T - 10, "class": "bh-peak-t", "text-anchor": "middle" }, svg).textContent = "Peak season";
  var cols = [];
  for (var i = 0; i < 12; i++) {
    var x = L + i * cw;
    var col = el("g", { "class": "bh-col" }, svg);
    el("rect", { x: x, y: T - 4, width: cw, height: H - T - B + 40, "class": "bh-hit" }, col);
    var b = el("rect", { x: x + cw * 0.22, y: yS(SNOW[i]), width: cw * 0.56, height: Math.max(H - B - yS(SNOW[i]), 0.01), rx: 3, "class": "bh-snow" }, col);
    b.style.setProperty("--d", (i * 45) + "ms");
    el("circle", { cx: x + cw / 2, cy: H - B + 30, r: (2 + PREC[i] * 3).toFixed(1), "class": "bh-rain" }, col);
    el("text", { x: x + cw / 2, y: H - B + 15, "class": "bh-m", "text-anchor": "middle" }, col).textContent = M[i];
    if (DEMAND[i]) { el("text", { x: x + cw / 2, y: yS(SNOW[i]) - 8, "class": "bh-dem " + (DEMAND[i].hi ? "hi" : "lo"), "text-anchor": "middle" }, col).textContent = DEMAND[i].tag; }
    cols.push(col);
  }
  var pts = TEMP.map(function (t, k) { return (L + k * cw + cw / 2).toFixed(1) + "," + yT(t).toFixed(1); }).join(" ");
  el("polyline", { points: pts, "class": "bh-temp", pathLength: 100 }, svg);
  TEMP.forEach(function (t, k) { el("circle", { cx: L + k * cw + cw / 2, cy: yT(t), r: 3.5, "class": "bh-tdot" }, svg); });

  function go() { root.classList.add("drawn"); }
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { go(); io.disconnect(); } }); }, { threshold: 0.25 });
    io.observe(svg);
  } else { go(); }

  var det = root.querySelector(".bh-detail"), msel = root.querySelector("#bh-month");
  function monthNote(i) {
    if (DEMAND[i]) { return DEMAND[i].txt; }
    if (i >= 4 && i <= 8) { return "Inside the late-spring-to-early-fall busy stretch. Book early and ask for a morning start."; }
    if (i === 2) { return "Denver's snowiest month on average, per the National Weather Service. Keep a backup date."; }
    return "Outside the summer rush, crews are usually easier to book. Watch the forecast.";
  }
  function showMonth(i) {
    cols.forEach(function (c, k) { c.classList.toggle("on", k === i); });
    det.querySelector(".bh-dm").textContent = MF[i];
    det.querySelector(".bh-dt").textContent = TEMP[i].toFixed(1) + "\u00b0F";
    det.querySelector(".bh-dp").textContent = PREC[i].toFixed(2) + " in";
    det.querySelector(".bh-ds").textContent = SNOWTXT[i];
    det.querySelector(".bh-dn").textContent = monthNote(i);
    if (msel.value !== String(i)) { msel.value = String(i); }
  }
  cols.forEach(function (c, i) { c.addEventListener("click", function () { showMonth(i); }); });
  msel.addEventListener("change", function () { showMonth(parseInt(msel.value, 10)); });

  var DOW = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  var dateIn = root.querySelector("#bh-date"), cards = root.querySelector(".bh-cards"), verdict = root.querySelector(".bh-verdict");
  function ordinal(n) { var s = ["th", "st", "nd", "rd"], v = n % 100; return s[(v - 20) % 10] || s[v] || s[0]; }
  function iso(d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function card(state, title, text) {
    var d = document.createElement("div"); d.className = "bh-card " + state;
    var s = document.createElement("span"); s.className = "bh-st"; s.textContent = state === "busy" ? "Busier" : state === "calm" ? "Calmer" : "Watch";
    var h = document.createElement("h4"); h.textContent = title;
    var p = document.createElement("p"); p.textContent = text;
    d.appendChild(s); d.appendChild(h); d.appendChild(p); cards.appendChild(d);
    return state === "busy" ? 1 : 0;
  }
  function check() {
    while (cards.firstChild) { cards.removeChild(cards.firstChild); }
    var v = dateIn.value;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) { verdict.textContent = "Pick a date to check it."; root.removeAttribute("data-summary"); return; }
    var p = v.split("-"), dt = new Date(+p[0], +p[1] - 1, +p[2]);
    var mo = dt.getMonth(), day = dt.getDate(), dow = dt.getDay(), last = new Date(dt.getFullYear(), mo + 1, 0).getDate();
    showMonth(mo);
    var busy = 0;
    if (mo >= 4 && mo <= 8) {
      busy += card("busy", "Season: " + MF[mo], mo === 7 ? "August is the busiest month in Lugg's data, about 23% above an average month. Book weeks ahead." : "Late spring through early fall is peak moving season. Book early and get a morning slot.");
    } else {
      busy += card(mo === 2 ? "watch" : "calm", "Season: " + MF[mo], mo === 11 ? "One of the quietest months; August runs about half again as busy. Crews are easier to book." :
        mo === 2 ? "Fewer moves, but March is Denver's snowiest month on average (" + SNOWTXT[2] + "). Keep a backup date." : "Outside the summer rush, so crews are usually easier to book.");
    }
    if (last - day <= 2) { busy += card("busy", "Month-end: the " + day + ordinal(day), "One of the last three days of the month, which run about 16% busier than mid-month (Lugg). Reserve elevators at both buildings now."); }
    else if (day <= 2) { busy += card("watch", "Lease turnover: the " + day + ordinal(day), "Right after the first, buildings are still clearing month-end moves. Confirm elevator and loading times."); }
    else if (day >= 10 && day <= 20) { busy += card("calm", "Mid-month: the " + day + ordinal(day), "The calm stretch of the month for crews, elevators and loading zones."); }
    else { busy += card("calm", "Time of month: the " + day + ordinal(day), "Away from the month-end crunch."); }
    if (dow === 5 || dow === 6) { busy += card("busy", "Day: " + DOW[dow], "Friday and Saturday are the busiest days by a clear margin, a little over 20% above Thursday (Lugg)."); }
    else if (dow === 4) { busy += card("calm", "Day: Thursday", "The quietest day of the week in Lugg's data. A good bet for open crews."); }
    else if (dow === 0) { busy += card("watch", "Day: Sunday", "Middle of the pack for demand. Check that both buildings allow Sunday moves."); }
    else { busy += card("calm", "Day: " + DOW[dow], "A weekday, so you miss the Friday and Saturday peak."); }
    if (SNOW[mo] >= 6) { card("watch", "Weather: " + MF[mo], "Average snowfall " + SNOWTXT[mo] + ", average temperature " + TEMP[mo].toFixed(1) + "\u00b0F (NWS Boulder). Plan for ice and a backup date."); }
    else if (PREC[mo] >= 1.5) { card("watch", "Weather: " + MF[mo], "One of the wetter months, " + PREC[mo].toFixed(2) + " in of precipitation on average (NWS Boulder). Start early to beat afternoon storms."); }
    else { card("calm", "Weather: " + MF[mo], "Average temperature " + TEMP[mo].toFixed(1) + "\u00b0F, " + PREC[mo].toFixed(2) + " in of precipitation, snowfall " + SNOWTXT[mo] + " (NWS Boulder)."); }
    var msg = busy >= 2 ? "Crunch date: " + busy + " busy signals line up. Book early, reserve elevators and ask for a morning start."
      : busy === 1 ? "Busier than ideal on one signal. Workable if you book early."
      : "Calm date: none of the busy signals line up. Good odds of open crews and quiet hallways.";
    verdict.textContent = msg;
    verdict.className = "bh-verdict " + (busy >= 2 ? "busy" : busy === 1 ? "watch" : "calm");
    root.setAttribute("data-summary", "Date checker: " + DOW[dow] + ", " + MF[mo] + " " + day + ", " + dt.getFullYear() + ". " + msg);
    root.setAttribute("data-date", v);
  }
  dateIn.addEventListener("change", check);
  dateIn.addEventListener("input", check);
  root.querySelector(".bh-shift").addEventListener("click", function () {
    var v = dateIn.value; if (!v) { dateIn.focus(); return; }
    var p = v.split("-"), base = new Date(+p[0], +p[1] - 1, +p[2]), today = new Date(), best = null, gap = Infinity;
    today.setHours(0, 0, 0, 0);
    for (var mOff = 0; mOff < 2 && !best; mOff++) {
      for (var d = 10; d <= 20; d++) {
        var c = new Date(base.getFullYear(), base.getMonth() + mOff, d);
        if (c >= today && c.getDay() >= 1 && c.getDay() <= 4) { var g2 = Math.abs(c - base); if (g2 < gap) { best = c; gap = g2; } }
      }
    }
    if (best) { dateIn.value = iso(best); check(); }
  });
  root.querySelector(".bh-send").addEventListener("click", function () {
    var f = document.querySelector("#quote form[data-lead]");
    if (!f) { location.href = "#quote"; return; }
    if (!root.getAttribute("data-summary")) { check(); }
    if (f.elements.notes) { f.elements.notes.value = (root.getAttribute("data-summary") || "").slice(0, 600); }
    if (f.elements.move_date && root.getAttribute("data-date")) { f.elements.move_date.value = root.getAttribute("data-date"); }
    var qc = document.getElementById("quote"), tip = qc.querySelector(".bh-prefilled"); if (tip) { tip.hidden = false; }
    qc.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    if (f.elements.name) { setTimeout(function () { f.elements.name.focus({ preventScroll: true }); }, 350); }
  });
  var now = new Date();
  dateIn.min = iso(now);
  dateIn.value = iso(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 30));
  check();
})();
