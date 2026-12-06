// Tahákárna (https://kojdad-alt.github.io/Skola/): horní lišta s menu, vyhledávačem a černým režimem.
// Na stránku se přidá jedním řádkem na konec <head> (bez defer, ať černý režim neprobliká):  <script src="…/menu.js?v=5"></script>
// Po změně menu.js zvýšit ?v= na všech stránkách, jinak prohlížeče až 10 minut drží starou verzi.
// Černý režim: data-theme="dark" na <html>, uložený v localStorage pod „psi-theme“ (stejně jako Počítačové sítě).
// Vyhledávač si při prvním kliknutí do pole stáhne stránky označené „hledat“ a hledá v jejich textu
// (bez háčků a čárek, malá i velká písmena stejně). Nová stránka = nový řádek v MENU.
(function () {
  "use strict";

  var KOREN = new URL(".", document.currentScript.src).href;

  // ---------- černý režim (hned, ještě před vykreslením stránky) ----------
  function nastavMotiv(m, ulozit) {
    document.documentElement.setAttribute("data-theme", m);
    if (ulozit) { try { localStorage.setItem("psi-theme", m); } catch (e) {} }
  }
  var ulozeny = null;
  try { ulozeny = localStorage.getItem("psi-theme"); } catch (e) {}
  nastavMotiv(ulozeny || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"), false);

  var MENU = [
    { nazev: "IT", stranky: [
      { t: "Základní příkazy Ubuntu", u: "IT/ubuntu-prikazy/", hledat: true },
      { t: "Počítačové sítě", u: "IT/pocitacove-site/", hledat: "kapitoly" },
      { t: "Toulky světem", u: "IT/toulky-svetem/" },
      { t: "Skládačka webu", u: "IT/skladacka/" },
      { t: "Jednoduchý web", u: "IT/jednoduchy-web/" },
      { t: "Jednoduchý web – černý", u: "IT/jednoduchy-web-cerny/" }
    ] },
    { nazev: "Klasická", stranky: [
      { t: "Rozbory knih", u: "Klasicka/literatura/", hledat: [
        ["na-zapadni-fronte-klid/", "Na západní frontě klid"], ["starec-a-more/", "Stařec a moře"],
        ["srovnani/", "Srovnání"], ["slovnicek/", "Slovníček"]] },
      { t: "Angličtina", u: "Klasicka/anglictina/", hledat: [
        ["velka-britanie/", "United Kingdom"], ["usa/", "USA"], ["kanada/", "Canada"], ["maturita/", "Srovnání a maturita"]] },
      { t: "Absolutní nula", u: "Klasicka/absolutni-nula/" }
    ] },
    { nazev: "Autoškola", stranky: [
      { t: "Přednost v jízdě", u: "Autoskola/", hledat: [
        ["pravidla/", "Kdo jede první"], ["prava-ruka/", "Pravá ruka"], ["hlavni-a-vedlejsi/", "Hlavní a vedlejší"],
        ["protismer/", "Odbočování a protisměr"], ["tramvaje/", "Tramvaje"], ["kruhac-a-dalsi/", "Kruháč, výjezd, maják"], ["znacky/", "Značky"]] }
    ] }
  ];

  var BLOKY = "h1,h2,h3,h4,p,li,td,th,dt,dd,figcaption,pre,summary,blockquote";
  var MAX = 60;

  function norm(s) { return s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase(); }
  function esc(s) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function bezIndexu(p) { return p.replace(/index\.html$/, ""); }
  function radekLi(el) { return el.tagName === "LI" && !!el.querySelector(":scope > .popis"); }
  function cist(el) {
    // Části řádku v různých prvcích („pwd“ + „vypíše…“) jsou v HTML bez mezery – kde by se slepila slova, mezeru přidat.
    var w = el.ownerDocument.createTreeWalker(el, NodeFilter.SHOW_TEXT), t = "", rodic = null, n;
    while ((n = w.nextNode())) {
      var s = n.textContent;
      if (t && n.parentNode !== rodic && /[\p{L}\p{N})\].:;,!?]$/u.test(t) && /^[\p{L}\p{N}(]/u.test(s)) t += " ";
      t += s;
      rodic = n.parentNode;
    }
    return t.replace(/\s+/g, " ").trim();
  }

  // ---------- stažení a přečtení stránek ----------
  var korpus = null, nacitani = null;

  function stahni(u, stranka, skupina) {
    return fetch(KOREN + u).then(function (r) { return r.ok ? r.text() : ""; }).then(function (html) {
      var doc = new DOMParser().parseFromString(html, "text/html");
      doc.querySelectorAll("script,style,noscript,template").forEach(function (e) { e.remove(); });
      var out = [], h2 = "", h3 = "";
      doc.body.querySelectorAll(BLOKY).forEach(function (el, i) {
        var hl = /^H[1-4]$/.test(el.tagName);
        if (!hl && el.querySelector(BLOKY)) return;          // jen nejmenší bloky, ať se text neopakuje
        var text = cist(el);
        if (text.length < 2) return;
        var nadpis = el.tagName === "H3" ? h2 : hl ? "" : h2 + (h2 && h3 ? " › " : "") + h3;
        out.push({ u: u, stranka: stranka, skupina: skupina, nadpis: nadpis, text: text, n: norm(text), el: el, i: i, hl: hl });
        if (el.tagName === "H2") { h2 = text; h3 = ""; }
        if (el.tagName === "H3") h3 = text;
      });
      return out;
    }).catch(function () { return []; });
  }

  function stahniKapitoly(s, skupina) {
    // Počítačové sítě mají seznam kapitol v js/site.js (file: "…", title: "…").
    return fetch(KOREN + s.u + "js/site.js").then(function (r) { return r.ok ? r.text() : ""; }).then(function (js) {
      var soubory = [], m, re = /file:\s*"([^"]+)",\s*title:\s*"([^"]+)"/g;
      while ((m = re.exec(js))) soubory.push(m);
      if (!soubory.length) soubory.push([0, "index.html", s.t]);
      return Promise.all(soubory.map(function (f) { return stahni(s.u + f[1], s.t + " · " + f[2], skupina); }));
    }).then(function (a) { return [].concat.apply([], a); }).catch(function () { return []; });
  }

  function nacti() {
    if (nacitani) return nacitani;
    var ulohy = [];
    MENU.forEach(function (sk) {
      sk.stranky.forEach(function (s) {
        if (s.hledat === true) ulohy.push(stahni(s.u, s.t, sk.nazev));
        else if (s.hledat === "kapitoly") ulohy.push(stahniKapitoly(s, sk.nazev));
        else if (Array.isArray(s.hledat)) s.hledat.forEach(function (p) { ulohy.push(stahni(s.u + p[0], s.t + " · " + p[1], sk.nazev)); });
      });
    });
    nacitani = Promise.all(ulohy).then(function (vse) { korpus = [].concat.apply([], vse); return korpus; });
    return nacitani;
  }

  // ---------- hledání ----------
  function hledej(q) {
    var slova = norm(q).split(/\s+/).filter(Boolean);
    if (!slova.length) return { slova: slova, vys: [] };
    var vys = [];
    MENU.forEach(function (sk) {
      sk.stranky.forEach(function (s) {
        if (slova.every(function (w) { return norm(s.t).indexOf(w) >= 0; }))
          vys.push({ skore: 0, href: KOREN + s.u, kde: sk.nazev, text: s.t });
      });
    });
    (korpus || []).forEach(function (v) {
      if (!slova.every(function (w) { return v.n.indexOf(w) >= 0; })) return;
      var skore = v.hl ? 1 : 2;
      if (v.n.indexOf(slova[0]) === 0) skore -= 0.5;
      if (v.el.tagName === "TD" || v.el.tagName === "TH") skore += 0.6;   // tabulky (klávesnice ap.) až za řádky textu
      vys.push({ skore: skore, v: v });
    });
    vys.sort(function (a, b) { return a.skore - b.skore; });
    return { slova: slova, vys: vys };
  }

  function odkaz(v, slova) {
    var cil = v.el;
    if (radekLi(cil)) {                                   // u řádku skočit na tu část, kde slovo je
      var deti = Array.prototype.slice.call(cil.children);
      cil = deti.filter(function (d) { return norm(d.textContent).indexOf(slova[0]) >= 0; })[0] || deti[deti.length - 1];
    }
    var w = cil.textContent.replace(/\s+/g, " ").trim().split(" ");
    var enc = function (s) { return encodeURIComponent(s).replace(/-/g, "%2D"); };
    var frag = w.length <= 10 ? enc(w.join(" ")) : enc(w.slice(0, 5).join(" ")) + "," + enc(w.slice(-5).join(" "));
    return KOREN + v.u + "#:~:text=" + frag;
  }

  function useknout(text, slova) {
    if (text.length <= 170) return text;
    var p = Math.max(0, norm(text).indexOf(slova[0]));
    var od = Math.max(0, p - 60), po = Math.min(text.length, od + 170);
    return (od > 0 ? "…" : "") + text.slice(od, po).trim() + (po < text.length ? "…" : "");
  }

  function zvyrazni(text, slova) {
    var n = "", mapa = [], i, j;
    for (i = 0; i < text.length; i++) { var c = norm(text[i]); for (j = 0; j < c.length; j++) { n += c[j]; mapa.push(i); } }
    var zn = [];
    slova.forEach(function (w) {
      var p = 0;
      while ((p = n.indexOf(w, p)) >= 0) { for (var k = p; k < p + w.length; k++) zn[mapa[k]] = true; p += w.length; }
    });
    var out = "", v = false;
    for (i = 0; i < text.length; i++) {
      var z = !!zn[i];
      if (z !== v) { out += z ? "<mark>" : "</mark>"; v = z; }
      out += esc(text[i]);
    }
    return out + (v ? "</mark>" : "");
  }

  // ---------- vzhled ----------
  // Barvy bere lišta z proměnných stránky (--karta, --text…), takže sedí ke světlému i černému režimu.
  var CSS = [
    ":root{--skm-mark:#ffd9b8}",
    ":root[data-theme=dark]{color-scheme:dark;--pozadi:#121417;--karta:#1b1f25;--text:#e9eaec;--popis:#b9c1ca;--cara:#2c323a;--kod:#252a31;--akcent:#ff7a45;--akcent-text:#ff9a6b;--vysv:#2a1f19;--pozn:#21262d;--pozn-cara:#6b7785;--skm-mark:#7a3814}",
    ":root[data-theme=dark] .pozor{background:#361d1d;border-left-color:#e57373}",
    ":root[data-theme=dark] section{box-shadow:none;border:1px solid var(--cara)}",
    ".skm-lista{position:sticky;top:0;z-index:50;background:var(--karta,#fff);color:var(--text,#16191d);border-bottom:3px solid var(--akcent,#e95420);box-shadow:0 1px 3px rgba(0,0,0,.08);font-family:system-ui,-apple-system,'Segoe UI',Ubuntu,sans-serif;font-size:16px;line-height:1.4}",
    ".skm-vnitrek{max-width:1000px;margin:0 auto;padding:8px 16px;display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px}",
    ".skm-znacka{display:flex;align-items:center;gap:8px;font-weight:800;font-size:1.1rem;color:inherit;text-decoration:none;letter-spacing:-.01em}",
    ".skm-znacka img{width:28px;height:28px;display:block}",
    ".skm-hledat{flex:1 1 260px}",
    ".skm-hledat input{box-sizing:border-box;width:100%;font:inherit;padding:7px 12px;border:1px solid var(--cara,#c9d0d8);border-radius:8px;background:var(--kod,#f3f5f8);color:inherit}",
    ".skm-hledat input:focus{outline:2px solid var(--akcent,#e95420);outline-offset:1px}",
    ".skm-tlacitko{font:inherit;font-weight:700;padding:7px 14px;border:1px solid var(--cara,#c9d0d8);border-radius:8px;background:transparent;color:inherit;cursor:pointer}",
    ".skm-tlacitko:hover,.skm-tlacitko[aria-expanded=true]{background:var(--vysv,#fff6ef);border-color:var(--akcent,#e95420)}",
    ".skm-motiv{padding:7px 11px;min-width:40px}",
    ".skm-okno{max-width:1000px;margin:0 auto;padding:0 16px 12px;max-height:70vh;overflow:auto}",
    ".skm-okno[hidden]{display:none}",
    ".skm-skupiny{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:4px 24px}",
    ".skm-nazev{font-weight:700;color:var(--akcent-text,#b13d10);font-size:.85rem;letter-spacing:.05em;text-transform:uppercase;margin:10px 0 2px}",
    ".skm-okno a{display:block;padding:7px 10px;border-radius:6px;color:inherit;text-decoration:none}",
    ".skm-okno a:hover,.skm-okno a:focus,.skm-okno a.skm-tady{background:var(--vysv,#fff6ef)}",
    ".skm-okno a.skm-tady{font-weight:700}",
    ".skm-vysl{border-top:1px solid var(--cara,#e2e6eb)}",
    ".skm-kde{display:block;font-size:.8rem;color:var(--popis,#5a6470)}",
    ".skm-okno mark{background:var(--skm-mark);color:inherit;border-radius:3px;padding:0 1px}",
    ".skm-info{padding:8px 10px;color:var(--popis,#5a6470)}",
    ".skm-blik{animation:skm-blik 2.5s ease-out}",
    "[id]{scroll-margin-top:110px}",
    "@keyframes skm-blik{0%,40%{background:var(--skm-mark)}100%{background:transparent}}",
    "@media (max-width:700px){.skm-hledat{order:3;flex-basis:100%}.skm-menu-tl{margin-left:auto}}"
  ].join("\n");

  var styl = document.createElement("style");
  styl.textContent = CSS;
  document.head.appendChild(styl);
  if (!document.querySelector("link[rel~=icon]")) {
    document.head.insertAdjacentHTML("beforeend", '<link rel="icon" href="' + KOREN + 'vzhled/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="' + KOREN + 'vzhled/apple-touch-icon.png">');
  }

  function postav() {
    var tady = bezIndexu(location.pathname);
    var lista = document.createElement("header");
    lista.className = "skm-lista";
    lista.innerHTML =
      '<div class="skm-vnitrek">' +
        '<a class="skm-znacka" href="' + KOREN + '"><img src="' + KOREN + 'vzhled/favicon.svg" alt="">Tahákárna</a>' +
        '<div class="skm-hledat"><input type="search" placeholder="Hledat (příkaz, kniha, pojem…)" aria-label="Hledat ve všech stránkách" autocomplete="off"></div>' +
        '<button type="button" class="skm-tlacitko skm-menu-tl" aria-expanded="false">Menu</button>' +
        '<button type="button" class="skm-tlacitko skm-motiv"></button>' +
      '</div>' +
      '<div class="skm-okno skm-menu" hidden><div class="skm-skupiny">' +
        MENU.map(function (sk) {
          return '<div><div class="skm-nazev">' + esc(sk.nazev) + '</div>' + sk.stranky.map(function (s) {
            var url = new URL(s.u, KOREN);
            var je = tady.indexOf(bezIndexu(url.pathname)) === 0;
            return '<a href="' + url.href + '"' + (je ? ' class="skm-tady" aria-current="page"' : "") + ">" + esc(s.t) + "</a>";
          }).join("") + "</div>";
        }).join("") +
      "</div></div>" +
      '<div class="skm-okno skm-vysledky" hidden></div>';
    document.body.insertBefore(lista, document.body.firstChild);

    var pole = lista.querySelector("input");
    var tlacitko = lista.querySelector(".skm-menu-tl");
    var motivTl = lista.querySelector(".skm-motiv");
    var menu = lista.querySelector(".skm-menu");
    var okno = lista.querySelector(".skm-vysledky");
    var posledni = [];

    function popisMotivu() {
      var tmavy = document.documentElement.getAttribute("data-theme") === "dark";
      motivTl.textContent = tmavy ? "☀" : "☾";
      motivTl.title = tmavy ? "Světlý režim" : "Černý režim";
      motivTl.setAttribute("aria-label", motivTl.title);
    }
    popisMotivu();
    motivTl.addEventListener("click", function () {
      nastavMotiv(document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark", true);
      popisMotivu();
    });

    function zavriMenu() { menu.hidden = true; tlacitko.setAttribute("aria-expanded", "false"); }

    function vykresli() {
      var q = pole.value.trim();
      if (!q) { okno.hidden = true; okno.innerHTML = ""; return; }
      zavriMenu();
      okno.hidden = false;
      if (!korpus) { okno.innerHTML = '<div class="skm-info">Načítám stránky…</div>'; nacti().then(vykresli); return; }
      var r = hledej(q);
      posledni = r.vys;
      if (!r.vys.length) { okno.innerHTML = '<div class="skm-info">Nic jsem nenašel. Zkus jiné nebo kratší slovo.</div>'; return; }
      okno.innerHTML = '<div class="skm-info">Nalezeno: ' + r.vys.length + (r.vys.length > MAX ? " (ukazuju prvních " + MAX + ")" : "") + "</div>" +
        r.vys.slice(0, MAX).map(function (x, k) {
          if (!x.v) return '<a class="skm-vysl" href="' + x.href + '"><span class="skm-kde">' + esc(x.kde) + " · stránka</span>" + zvyrazni(x.text, r.slova) + "</a>";
          var v = x.v;
          var kde = v.skupina + " · " + v.stranka + (v.nadpis ? " › " + v.nadpis : "");
          return '<a class="skm-vysl" data-k="' + k + '" href="' + esc(odkaz(v, r.slova)) + '"><span class="skm-kde">' + esc(kde) + "</span>" + zvyrazni(useknout(v.text, r.slova), r.slova) + "</a>";
        }).join("");
    }

    var cekej;
    pole.addEventListener("input", function () { clearTimeout(cekej); cekej = setTimeout(vykresli, 120); });
    pole.addEventListener("focus", function () { nacti(); if (pole.value.trim()) vykresli(); });
    pole.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { pole.value = ""; vykresli(); pole.blur(); }
      if (e.key === "Enter") { var a = okno.querySelector("a"); if (a) a.click(); }
    });

    okno.addEventListener("click", function (e) {
      var a = e.target.closest("a[data-k]");
      if (!a) return;
      var v = posledni[+a.getAttribute("data-k")].v;
      if (bezIndexu(new URL(v.u, KOREN).pathname) !== tady) return;   // jiná stránka: normální odkaz
      e.preventDefault();                                                // tahle stránka: dojet na místo a bliknout
      var el = document.body.querySelectorAll(BLOKY)[v.i];
      okno.hidden = true;
      if (!el) return;
      el.scrollIntoView({ block: "center" });
      el.classList.remove("skm-blik"); void el.offsetWidth; el.classList.add("skm-blik");
    });

    tlacitko.addEventListener("click", function () {
      var otevrit = menu.hidden;
      okno.hidden = true;
      menu.hidden = !otevrit;
      tlacitko.setAttribute("aria-expanded", otevrit ? "true" : "false");
    });

    document.addEventListener("click", function (e) {
      if (!lista.contains(e.target)) { zavriMenu(); okno.hidden = true; }
    });
    document.addEventListener("keydown", function (e) {
      var pise = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName) || document.activeElement.isContentEditable;
      if (e.key === "/" && !pise) { e.preventDefault(); pole.focus(); }
      if (e.key === "Escape") { zavriMenu(); okno.hidden = true; }
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", postav);
  else postav();
})();
