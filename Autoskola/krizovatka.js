// Tahákárna – Autoškola: křižovatky, které se samy projedou.
// Každá situace je <div class="scena" data-scena='{…}'> s textem (otázka, kroky, paragraf) přímo v HTML,
// tenhle skript do ní dokreslí plátno (SVG) a tlačítka Přehrát / Znovu / Ukázat odpověď.
// Souřadnice: plátno 400 × 400, střed křižovatky 200,200. Jízda vpravo.
//   rameno S = přijíždí zdola (jede nahoru), N = shora, E = zprava, W = zleva.
//   smer: "rovne" | "vlevo" | "vpravo"; nebo vlastní "cesta" (SVG path d).
//   typ: "auto" (výchozí) | "tram" | "sanitka"; krok = pořadí (stejný krok = jedou zároveň).
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var OBR = document.currentScript.src.replace(/[^/]*$/, "") + "znacky/obr/";
  var K = { S: 0, W: 1, N: 2, E: 3 };
  var RYCHLOST = 150;                                     // px za sekundu
  var SABLONY = {
    rovne: [["M", [220, 0]], ["L", [220, -80]]],
    vpravo: [["M", [220, 0]], ["L", [220, 250]], ["Q", [220, 220], [250, 220]], ["L", [480, 220]]],
    vlevo: [["M", [220, 0]], ["L", [220, 240]], ["Q", [220, 180], [160, 180]], ["L", [-80, 180]]]
  };

  function el(tag, a, rodic) {
    var e = document.createElementNS(NS, tag);
    for (var k in a) e.setAttribute(k, a[k]);
    if (rodic) rodic.appendChild(e);
    return e;
  }
  function rot(p, k) {
    var x = p[0], y = p[1];
    for (var i = 0; i < k; i++) { var dx = x - 200, dy = y - 200; x = 200 - dy; y = 200 + dx; }
    return [x, y];
  }
  function rotV(v, k) { var x = v[0], y = v[1]; for (var i = 0; i < k; i++) { var t = x; x = -y; y = t; } return [x, y]; }
  function n(x) { return Math.round(x * 10) / 10; }
  function delka(v) { return v.typ === "tram" ? 80 : 34; }

  function cesta(v) {
    if (v.cesta) return v.cesta;
    var k = K[v.rameno], sab = SABLONY[v.smer || "rovne"];
    var start = 251 + delka(v) / 2 + 46 * (v.za || 0);  // čelo vozu kousek před křižovatkou, „za“ = stojí ve frontě
    return sab.map(function (c, i) {
      var body = c.slice(1).map(function (p) {
        if (i === 0) p = [220, start];
        var r = rot(p, k);
        return n(r[0]) + " " + n(r[1]);
      });
      return c[0] + body.join(" ");
    }).join(" ");
  }

  function obdelnik(g, a, b, trida) {
    el("rect", { x: Math.min(a[0], b[0]), y: Math.min(a[1], b[1]), width: Math.abs(a[0] - b[0]), height: Math.abs(a[1] - b[1]), "class": trida }, g);
  }
  function cara(g, a, b, trida) { el("line", { x1: n(a[0]), y1: n(a[1]), x2: n(b[0]), y2: n(b[1]), "class": trida }, g); }

  // ---------- silnice ----------
  function krizovatka(g, sc) {
    var ramena = sc.ramena || ["S", "N", "E", "W"];
    el("rect", { x: 160, y: 160, width: 80, height: 80, "class": "as-silnice" }, g);
    ramena.forEach(function (r) {
      var k = K[r];
      obdelnik(g, rot([160, 240], k), rot([240, 430], k), "as-silnice");
      cara(g, rot([200, 252], k), rot([200, 430], k), "as-stred");
      var z = (sc.znacky || {})[r] || [];
      if (z.indexOf("p6") >= 0) cara(g, rot([202, 246], k), rot([238, 246], k), "as-stop");
      else if (z.indexOf("p4") >= 0) cara(g, rot([202, 246], k), rot([238, 246], k), "as-dej");
    });
  }
  function siroka(g) {
    obdelnik(g, [130, -10], [270, 410], "as-silnice");
    obdelnik(g, [-10, 165], [410, 235], "as-silnice");
    [[165, "as-stred"], [235, "as-stred"]].forEach(function (c) {
      cara(g, [c[0], 240], [c[0], 410], c[1]); cara(g, [c[0], -10], [c[0], 160], c[1]);
    });
    cara(g, [200, 240], [200, 410], "as-plna"); cara(g, [200, -10], [200, 160], "as-plna");
    cara(g, [-10, 200], [125, 200], "as-stred"); cara(g, [275, 200], [410, 200], "as-stred");
  }
  function kruhac(g) {
    obdelnik(g, [160, -10], [240, 410], "as-silnice");
    obdelnik(g, [-10, 160], [410, 240], "as-silnice");
    el("circle", { cx: 200, cy: 200, r: 100, "class": "as-silnice" }, g);
    el("circle", { cx: 200, cy: 200, r: 42, "class": "as-ostruvek" }, g);
    [0, 1, 2, 3].forEach(function (k) { cara(g, rot([200, 306], k), rot([200, 410], k), "as-stred"); });
  }
  function rovnaSilnice(g) {
    obdelnik(g, [160, -10], [240, 410], "as-silnice");
    cara(g, [200, -10], [200, 410], "as-stred");
  }
  function vyjezd(g) {
    rovnaSilnice(g);
    obdelnik(g, [240, 180], [410, 220], "as-vyjezd");
    cara(g, [241, 180], [241, 220], "as-obrubnik");
    obdelnik(g, [270, 228], [410, 300], "as-parkoviste");
  }
  function prekazka(g, p) {
    el("rect", { x: p[0], y: p[1], width: p[2], height: p[3], rx: 3, "class": "as-prekazka" }, g);
    for (var i = 0; i < p[3]; i += 12) el("rect", { x: p[0], y: p[1] + i, width: p[2], height: 6, "class": "as-prekazka-pruh" }, g);
  }

  // ---------- značky ----------
  var MISTO = { krizovatka: [264, 268], kruhac: [264, 324] };
  function znacky(g, sc) {
    var zakl = MISTO[sc.typ || "krizovatka"];
    Object.keys(sc.znacky || {}).forEach(function (r) {
      var k = K[r], p = zakl ? rot(zakl, k) : null, krok = rotV([0, 34], k);
      (sc.znacky[r] || []).forEach(function (z, i) {
        var x = p[0] + krok[0] * i, y = p[1] + krok[1] * i;
        if (z === "e2") return tabulka(g, x, y, sc, k);
        el("image", { href: OBR + z + ".svg", x: n(x - 15), y: n(y - 15), width: 30, height: 30 }, g);
      });
    });
    (sc.obrazky || []).forEach(function (o) {
      el("image", { href: OBR + o[0] + ".svg", x: o[1] - 15, y: o[2] - 15, width: 30, height: 30 }, g);
    });
  }
  function tabulka(g, x, y, sc, k) {
    // dodatková tabulka E 2 „Tvar křižovatky“: kreslí se z pohledu řidiče (jeho rameno je dole), hlavní silnice tlustě
    var s = 30, smer = { S: [0, 1], W: [-1, 0], N: [0, -1], E: [1, 0] };
    el("rect", { x: n(x - s / 2), y: n(y - s / 2), width: s, height: s, rx: 2, "class": "as-tabulka" }, g);
    (sc.ramena || ["S", "N", "E", "W"]).forEach(function (a) {
      var d = smer[a];
      for (var i = 0; i < k; i++) d = [d[1], -d[0]];
      var hl = (sc.hlavni || []).indexOf(a) >= 0;
      cara(g, [x, y], [x + d[0] * 12, y + d[1] * 12], hl ? "as-tab-hlavni" : "as-tab-vedlejsi");
    });
  }

  // ---------- vozidla ----------
  var BARVY = { A: "#2f6fdf", B: "#d9483b", C: "#1f9d6a", D: "#8a5cf6", T: "#f2c230" };
  function vuz(vrstva, popisky, v) {
    var g = el("g", { "class": "as-vuz" }, vrstva);
    var w = 20, h = delka(v), t = v.typ || "auto";
    var barva = v.barva || BARVY[v.id && v.id[0]] || "#5b6470";
    if (t === "sanitka") barva = "#ffffff";
    el("rect", { x: -w / 2, y: -h / 2, width: w, height: h, rx: t === "tram" ? 4 : 6, fill: barva, "class": "as-karoserie" }, g);
    if (t === "tram") {
      el("rect", { x: -w / 2, y: -4, width: w, height: 8, fill: "#d9483b" }, g);
      for (var i = -h / 2 + 8; i < h / 2 - 8; i += 16) el("rect", { x: -w / 2 + 3, y: i, width: w - 6, height: 6, rx: 1, "class": "as-okno" }, g);
    } else {
      el("rect", { x: -w / 2 + 3, y: -h / 2 + 6, width: w - 6, height: 7, rx: 2, "class": "as-okno" }, g);
      if (t === "sanitka") {
        el("rect", { x: -w / 2, y: 2, width: w, height: 4, fill: "#d9483b" }, g);
        el("rect", { x: -7, y: -3, width: 14, height: 5, rx: 1, "class": "as-majak" }, g);
      }
    }
    var bl = v.blinkr || (v.smer === "vlevo" ? "L" : v.smer === "vpravo" ? "P" : "");
    if (bl === "L") el("circle", { cx: -w / 2 + 2, cy: -h / 2 + 2, r: 3.2, "class": "as-blinkr" }, g);
    if (bl === "P") el("circle", { cx: w / 2 - 2, cy: -h / 2 + 2, r: 3.2, "class": "as-blinkr" }, g);
    var text = el("text", { "class": "as-stitek", "text-anchor": "middle", dy: "0.35em" }, popisky);
    text.textContent = v.id;
    return { g: g, text: text };
  }

  function poloha(path, s) {
    var L = path.getTotalLength();
    s = Math.max(0, Math.min(L, s));
    var p = path.getPointAtLength(s), q = path.getPointAtLength(Math.min(L, s + 1)), o = path.getPointAtLength(Math.max(0, s - 1));
    var uhel = Math.atan2(q.y - o.y, q.x - o.x) * 180 / Math.PI + 90;
    return { x: p.x, y: p.y, uhel: uhel };
  }
  function postav(vz, path, s) {
    var p = poloha(path, s);
    vz.g.setAttribute("transform", "translate(" + n(p.x) + " " + n(p.y) + ") rotate(" + n(p.uhel) + ")");
    vz.text.setAttribute("x", n(p.x)); vz.text.setAttribute("y", n(p.y));
  }
  function jed(vz, path, hotovo) {
    var L = path.getTotalLength(), T = L / RYCHLOST * 1000, t0 = null, jizda = {};
    vz.jizda = jizda;
    function snimek(t) {
      if (vz.jizda !== jizda) return;                                  // mezitím Znovu nebo nové Přehrát
      if (t0 === null) t0 = t;
      var p = Math.min(1, (t - t0) / T);
      postav(vz, path, L * (p < .2 ? p * p * 2.5 : p - .1) / .9);   // pomalý rozjezd, pak plynule
      if (p < 1) requestAnimationFrame(snimek); else hotovo();
    }
    requestAnimationFrame(snimek);
  }

  function scena(box) {
    var sc = JSON.parse(box.getAttribute("data-scena"));
    var platno = box.querySelector(".platno"), ovladani = box.querySelector(".ovladani"), kroky = box.querySelector(".kroky");
    var svg = el("svg", { viewBox: "0 0 400 400", role: "img", "aria-label": "Nákres situace: " + (box.querySelector("h3") || {}).textContent });
    el("rect", { x: 0, y: 0, width: 400, height: 400, "class": "as-trava" }, svg);
    var silnice = el("g", {}, svg), koleje = el("g", {}, svg), trasy = el("g", {}, svg), vozy = el("g", {}, svg), popisky = el("g", {}, svg);
    var typ = sc.typ || "krizovatka";
    if (typ === "krizovatka") krizovatka(silnice, sc);
    else if (typ === "siroka") siroka(silnice);
    else if (typ === "kruhac") kruhac(silnice);
    else if (typ === "silnice") rovnaSilnice(silnice);
    else if (typ === "vyjezd") vyjezd(silnice);
    if (sc.prekazka) prekazka(silnice, sc.prekazka);
    (sc.koleje || []).forEach(function (d) { el("path", { d: d, "class": "as-kolej" }, koleje); el("path", { d: d, "class": "as-kolej-vnitrek" }, koleje); });
    var auta = sc.vozidla.map(function (v) {
      var d = cesta(v);
      if (v.typ === "tram") { el("path", { d: d, "class": "as-kolej" }, koleje); el("path", { d: d, "class": "as-kolej-vnitrek" }, koleje); }
      var path = el("path", { d: d, "class": "as-trasa", stroke: v.typ === "sanitka" ? "#2f6fdf" : (v.barva || BARVY[v.id[0]] || "#5b6470") }, trasy);
      var vz = vuz(vozy, popisky, v);
      return { v: v, path: path, vz: vz };
    });
    znacky(silnice, sc);
    platno.appendChild(svg);

    function nastav() {
      auta.forEach(function (a) { a.vz.jizda = null; postav(a.vz, a.path, 0); });
      kroky.querySelectorAll("li").forEach(function (li) { li.classList.remove("ted"); });
    }
    nastav();

    var hraj = document.createElement("button"), znovu = document.createElement("button"), odp = document.createElement("button");
    hraj.type = znovu.type = odp.type = "button";
    hraj.className = "as-tl as-hlavni"; hraj.textContent = "▶ Přehrát";
    znovu.className = "as-tl"; znovu.textContent = "↺ Znovu";
    odp.className = "as-tl"; odp.textContent = "Ukázat odpověď";
    ovladani.appendChild(hraj); ovladani.appendChild(znovu); ovladani.appendChild(odp);

    var beh = 0;
    function odkryj() { kroky.classList.remove("skryte"); odp.hidden = true; }
    odp.addEventListener("click", odkryj);
    znovu.addEventListener("click", function () { beh++; nastav(); });
    hraj.addEventListener("click", function () {
      var muj = ++beh;
      nastav(); odkryj();
      var poradi = Array.from(new Set(auta.map(function (a) { return a.v.krok; }))).sort(function (a, b) { return a - b; });
      var li = kroky.querySelectorAll("li");
      (function dalsi(i) {
        if (muj !== beh || i >= poradi.length) { li.forEach(function (x) { x.classList.remove("ted"); }); return; }
        li.forEach(function (x, j) { x.classList.toggle("ted", j === i); });
        var skupina = auta.filter(function (a) { return a.v.krok === poradi[i]; }), zbyva = skupina.length;
        skupina.forEach(function (a) { jed(a.vz, a.path, function () { if (--zbyva === 0 && muj === beh) setTimeout(function () { dalsi(i + 1); }, 250); }); });
      })(0);
    });
  }

  function start() { document.querySelectorAll(".scena[data-scena]").forEach(scena); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
