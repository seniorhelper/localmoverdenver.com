/* Blockhop damage log. Kept only in this browser's localStorage under one key; nothing is ever sent. */
(function () {
  "use strict";
  var root = document.getElementById("damage-log");
  if (!root) { return; }
  var KEY = "blockhop-damage-log-v1", MAX = 200, canSave = true, timer = null, seq = 0;
  var ROOMS = ["Living room", "Dining room", "Kitchen", "Bedroom 1", "Bedroom 2", "Bedroom 3", "Bathroom", "Office", "Laundry", "Basement", "Garage", "Outdoors", "Boxes", "Other"];
  var AFTER = [["", "Not checked yet"], ["same", "Same as before"], ["damaged", "New damage"], ["missing", "Missing"]];
  var STARTER = [["Living room", "Sofa"], ["Living room", "TV"], ["Dining room", "Dining table"], ["Bedroom 1", "Bed frame"], ["Bedroom 1", "Mattress"], ["Bedroom 1", "Dresser"], ["Office", "Desk"], ["Other", "Mirror or framed art"]];
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) { e.className = cls; } if (text !== undefined) { e.textContent = text; } return e; }
  function str(v, n) { return typeof v === "string" ? v.slice(0, n) : ""; }
  function row(r) {
    r = r && typeof r === "object" ? r : {};
    return { room: ROOMS.indexOf(r.room) > -1 ? r.room : "Living room", item: str(r.item, 80), before: str(r.before, 160), photo: r.photo === true,
      after: AFTER.some(function (a) { return a[0] === r.after; }) ? r.after : "", note: str(r.note, 160), noted: r.noted === true };
  }
  function blank() { return { meta: { mover: "", contract: "", load: "", deliv: "" }, rows: [row()] }; }
  function load() {
    var raw = null, d = blank();
    try { raw = window.localStorage.getItem(KEY); } catch (e) { canSave = false; }
    if (!raw) { return d; }
    try {
      var j = JSON.parse(raw);
      if (j && j.meta) { Object.keys(d.meta).forEach(function (k) { d.meta[k] = str(j.meta[k], 80); }); }
      if (j && Array.isArray(j.rows)) { d.rows = j.rows.slice(0, MAX).map(row); }
    } catch (e2) { say("The saved log could not be read, so this is a new one.", true); }
    return d;
  }
  function say(t, bad) { var m = $("dl-msg"); m.textContent = t; m.className = "r3-msg" + (bad ? " bad" : ""); }
  function save() {
    clearTimeout(timer); timer = null;
    try { window.localStorage.setItem(KEY, JSON.stringify(data)); canSave = true; }
    catch (e) { canSave = false; say("This browser is not saving the log. It will be lost when you close the page, so print it first.", true); }
  }
  function touch() { count(); clearTimeout(timer); timer = setTimeout(save, 250); }
  function used(r) { return !!(r.item || r.before || r.photo || r.after || r.note || r.noted); }
  function bad(r) { return r.after === "damaged" || r.after === "missing"; }
  function s(n, w) { return n + " " + w + (n === 1 ? "" : "s"); }
  function count() {
    var rs = data.rows.filter(used), ph = rs.filter(function (r) { return r.photo; }).length, pr = rs.filter(bad), op = pr.filter(function (r) { return !r.noted; }).length, box = $("dl-count");
    box.textContent = !rs.length ? "Nothing logged yet. Start with the pieces that would cost the most to replace." :
      s(rs.length, "item") + " logged, " + ph + " with a photo, " + s(pr.length, "problem") + " at delivery." + (op ? " " + op + " not yet noted on the mover's paperwork: do that before you sign." : "");
    box.classList.toggle("open", op > 0);
  }
  function opt(sel, v, t) { var o = el("option", "", t); o.value = v; sel.appendChild(o); }
  function field(id, label, node, cls) { var d = el("div", cls || ""), l = el("label", "", label); l.htmlFor = id; node.id = id; d.appendChild(l); d.appendChild(node); return d; }
  function input(val, max, ph, fn) { var i = el("input"); i.type = "text"; i.maxLength = max; i.placeholder = ph; i.autocomplete = "off"; i.value = val; i.addEventListener("input", function () { fn(i.value); touch(); }); return i; }
  function tick(id, label, on, fn) { var l = el("label", "r3-tick"), i = el("input"); i.type = "checkbox"; i.id = id; i.checked = on; i.addEventListener("change", function () { fn(i.checked); touch(); }); l.appendChild(i); l.appendChild(el("span", "", label)); return l; }
  function card(r) {
    var k = "dl-r" + (++seq), li = el("li", "r3-row" + (bad(r) ? " bad" : "")), top = el("div", "r3-rowtop"), room = el("select");
    ROOMS.forEach(function (n) { opt(room, n, n); }); room.value = r.room; room.addEventListener("change", function () { r.room = room.value; touch(); });
    top.appendChild(field(k + "-room", "Room", room));
    var item = input(r.item, 80, "Oak dresser, box 14", function (v) { r.item = v; }); top.appendChild(field(k + "-item", "Item", item, "r3-item"));
    var del = el("button", "r3-del", "Remove"); del.type = "button";
    del.addEventListener("click", function () {
      if (used(r) && !window.confirm("Remove " + (r.item || "this item") + " from the log?")) { return; }
      del.setAttribute("aria-label", "Remove"); data.rows.splice(data.rows.indexOf(r), 1); li.remove(); count(); save(); $("dl-add").focus();
    });
    item.addEventListener("input", function () { del.setAttribute("aria-label", "Remove " + (r.item || "item")); });
    del.setAttribute("aria-label", "Remove " + (r.item || "item")); top.appendChild(del); li.appendChild(top);
    var hv = el("div", "r3-halves"), b = el("fieldset"), a = el("fieldset"); b.appendChild(el("legend", "", "Before loading")); a.appendChild(el("legend", "", "At delivery"));
    b.appendChild(field(k + "-before", "Condition before", input(r.before, 160, "Small scratch, left side", function (v) { r.before = v; })));
    b.appendChild(tick(k + "-photo", "Photo taken", r.photo, function (v) { r.photo = v; }));
    var af = el("select"); AFTER.forEach(function (x) { opt(af, x[0], x[1]); }); af.value = r.after;
    af.addEventListener("change", function () { r.after = af.value; li.classList.toggle("bad", bad(r)); touch(); });
    a.appendChild(field(k + "-after", "Condition after", af));
    a.appendChild(field(k + "-note", "What changed", input(r.note, 160, "Back leg cracked", function (v) { r.note = v; }), "r3-gap"));
    a.appendChild(tick(k + "-noted", "Noted on the mover's paperwork", r.noted, function (v) { r.noted = v; }));
    hv.appendChild(b); hv.appendChild(a); li.appendChild(hv); return li;
  }
  function draw() {
    var list = $("dl-rows"); while (list.firstChild) { list.removeChild(list.firstChild); }
    data.rows.forEach(function (r) { list.appendChild(card(r)); });
    Array.prototype.forEach.call(root.querySelectorAll("[data-meta]"), function (i) { i.value = data.meta[i.getAttribute("data-meta")]; });
    count();
  }
  function room4(n) { if (data.rows.length + n > MAX) { say("The log holds " + MAX + " items. Print this one, then clear it to start another.", true); return false; } return true; }
  $("dl-add").addEventListener("click", function () {
    if (!room4(1)) { return; }
    var lastR = data.rows[data.rows.length - 1], r = row({ room: lastR ? lastR.room : "Living room" }), c = card(r);
    data.rows.push(r); $("dl-rows").appendChild(c); say(""); touch(); c.querySelector(".r3-item input").focus();
  });
  $("dl-starter").addEventListener("click", function () {
    var have = data.rows.map(function (r) { return r.room + "|" + r.item; }), more = STARTER.filter(function (x) { return have.indexOf(x[0] + "|" + x[1]) < 0; });
    if (!more.length) { say("Those items are already in your log."); return; }
    if (!room4(more.length)) { return; }
    data.rows = data.rows.filter(used).concat(more.map(function (x) { return row({ room: x[0], item: x[1] }); }));
    draw(); say(s(more.length, "item") + " added. Remove what you do not own."); save();
  });
  $("dl-clear").addEventListener("click", function () {
    if (!window.confirm("Delete the whole log from this browser? This cannot be undone.")) { return; }
    clearTimeout(timer); timer = null; data = blank(); draw();
    try { window.localStorage.removeItem(KEY); say("Your log is deleted from this browser."); } catch (e) { say("The page is cleared, but this browser would not let us delete saved data. Clear this site's data in your browser settings.", true); }
    $("dl-add").focus();
  });
  Array.prototype.forEach.call(root.querySelectorAll("[data-meta]"), function (i) { i.addEventListener("input", function () { data.meta[i.getAttribute("data-meta")] = i.value; touch(); }); });

  function sheet() {
    var box = $("dl-sheet"), m = data.meta, t = el("table"), h = el("thead"), tr = el("tr"), b = el("tbody"); while (box.firstChild) { box.removeChild(box.firstChild); }
    box.appendChild(el("h2", "", "Moving condition and damage log"));
    box.appendChild(el("p", "", "Mover: " + (m.mover || "____________________") + "   Contract or permit no.: " + (m.contract || "______________") + "   Loaded: " + (m.load || "__________") + "   Delivered: " + (m.deliv || "__________")));
    ["Room", "Item", "Condition before", "Photo", "Condition after", "What changed", "On mover's paperwork"].forEach(function (x) { var c = el("th", "", x); c.scope = "col"; tr.appendChild(c); });
    h.appendChild(tr); t.appendChild(h);
    data.rows.filter(used).forEach(function (r) {
      var q = el("tr"), lab = AFTER.filter(function (x) { return x[0] === r.after; })[0][1];
      [r.room, r.item, r.before, r.photo ? "Yes" : "", r.after ? lab : "", r.note, r.noted ? "Yes" : ""].forEach(function (v) { q.appendChild(el("td", "", v)); }); b.appendChild(q);
    });
    if (!b.firstChild) { for (var i = 0; i < 12; i++) { var e = el("tr"); for (var c = 0; c < 7; c++) { e.appendChild(el("td", "", "\u00a0")); } b.appendChild(e); } }
    t.appendChild(b); box.appendChild(t);
    box.appendChild(el("p", "", "Shown to crew lead (name, date and time): ______________________________"));
  }
  $("dl-print").addEventListener("click", function () { save(); sheet(); document.documentElement.classList.add("r3-printing"); window.print(); });
  window.addEventListener("afterprint", function () { document.documentElement.classList.remove("r3-printing"); });
  window.addEventListener("pagehide", function () { if (timer) { save(); } });
  document.addEventListener("visibilitychange", function () { if (document.hidden && timer) { save(); } });
  /* a second tab changed the log: show the newer copy instead of overwriting it */
  window.addEventListener("storage", function (e) { if (e.key === KEY) { clearTimeout(timer); timer = null; data = load(); draw(); say("Updated from another tab."); } });
  var data = load(); draw();
  if (!canSave) { say("This browser is blocking saved data. The log will be lost when you close the page, so print it first.", true); }
})();
