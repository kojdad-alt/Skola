(function () {
  "use strict";

  const LESSONS = [
    { group: "Začni tady", file: "index.html", title: "Cesta od nuly", blurb: "Deset kroků. Klikni na jedničku a jdi po řadě.", minutes: 3 },
    { group: "Začni tady", file: "zaklady.html", title: "1. Co je síť", blurb: "LAN, WAN, topologie a proč učebna vypadá jako hvězda.", minutes: 12 },
    { group: "Začni tady", file: "ethernet.html", title: "2. Kabely a MAC", blurb: "Druhy drátů a adresa karty na jeden skok.", minutes: 14 },
    { group: "Začni tady", file: "zarizeni.html", title: "3. PC, switch, router", blurb: "Kdo čte MAC, kdo čte IP a proč hub už ve škole nepotkáš.", minutes: 14 },
    { group: "Začni tady", file: "ip.html", title: "4. IPv4 a IPv6", blurb: "Čtyři čísla, maska, brána a delší adresa IPv6.", minutes: 20 },
    { group: "Adresy a cesta", file: "paket.html", title: "Cesta jednoho paketu", blurb: "Od kliknutí na web po odpověď serveru, s konkrétními adresami.", minutes: 15 },
    { group: "Adresy a cesta", file: "modely.html", title: "OSI a TCP/IP", blurb: "Sedm vrstev lidsky. Tohle u maturity chtějí slyšet nahlas.", minutes: 14 },
    { group: "Přepínání a směrování", file: "switching.html", title: "Switch a VLAN", blurb: "Jak switch pozná kam to poslat, a k čemu je VLAN.", minutes: 16 },
    { group: "Přepínání a směrování", file: "routing.html", title: "Router a cesty", blurb: "Směrovací tabulka, statická cesta a výchozí brána.", minutes: 16 },
    { group: "Přepínání a směrování", file: "subnetting.html", title: "Subnetting bez paniky", blurb: "Počítání podsítí metodou, která funguje u tabule.", minutes: 25 },
    { group: "Přepínání a směrování", file: "protokoly.html", title: "TCP, UDP, DHCP, DNS, NAT", blurb: "Porty a protokoly, které se fakt objevují v otázkách.", minutes: 18 },
    { group: "Přepínání a směrování", file: "wifi.html", title: "Wi-Fi", blurb: "SSID, 2,4 a 5 GHz a proč je kabel pořád jistější.", minutes: 10 },
    { group: "Přepínání a směrování", file: "bezpecnost.html", title: "Zabezpečení sítě", blurb: "Firewall, ACL, hesla a co říct, když se zeptají na bezpečnost.", minutes: 14 },
    { group: "Cisco a lab", file: "cisco.html", title: "Co je v tom Ciscu", blurb: "Módy IOS, příkazy a šablona, kterou opíšeš do routeru.", minutes: 20 },
    { group: "Cisco a lab", file: "prikazy.html", title: "Příkazy a programy", blurb: "Ping, tracert, ipconfig, PuTTY. Klikneš na řádek a řekne se ti, co znamená.", minutes: 20 },
    { group: "Cisco a lab", file: "cli.html", title: "CLI trenažér", blurb: "Piš Cisco příkazy přímo v prohlížeči a hned vidíš výstup.", minutes: 20 },
    { group: "Cisco a lab", file: "packet-tracer.html", title: "Packet Tracer od nuly", blurb: "Dva laby: ping ve stejné síti a ping přes router.", minutes: 35 },
    { group: "Cisco a lab", file: "pt-zarizeni.html", title: "Všechna zařízení v Packet Traceru", blurb: "Routery, switche, moduly, kabely, servery a proč má každý jiné jméno portu.", minutes: 30 },
    { group: "Cisco a lab", file: "pt-fotky.html", title: "Packet Tracer obrazovky", blurb: "Skutečné obrazovky z programu a co kde najdeš.", minutes: 12 },
    { group: "Cisco a lab", file: "mini-lab.html", title: "Mini lab krok za krokem", blurb: "2 PC, switch, kabel, IP a ping přesné klikání od nuly.", minutes: 18 },
    { group: "Cisco a lab", file: "mini-lab-router.html", title: "Mini lab přes router", blurb: "Dvě sítě, default gateway a ping přes router. Tohle chtějí u maturity.", minutes: 25 },
    { group: "Procvičování", file: "test.html", title: "Test nanečisto", blurb: "Namíchané otázky, hned vysvětlení proč to je správně.", minutes: 15 },
    { group: "Procvičování", file: "diagnostika.html", title: "Nejde síť? Co teď", blurb: "Rozhodovací strom: co napsat a co má vyjít.", minutes: 10 },
    { group: "Procvičování", file: "chyby.html", title: "Typické chyby", blurb: "Vyhledávač chyb, které dělá skoro každý v Packet Traceru.", minutes: 10 },
    { group: "Procvičování", file: "karticky.html", title: "Kartičky na biflování", blurb: "Otočíš kartu a hned vidíš odpověď. Ideál před hodinou.", minutes: 12 },
    { group: "Procvičování", file: "simulace.html", title: "Maturitní simulace", blurb: "20 otázek, skóre a přesně co zopakovat.", minutes: 25 },
    { group: "Celé kurzy", file: "ccna.html", title: "Mapa CCNA 1, 2 a 3", blurb: "Rozcestník kurzů. Pod ním jsou tři kapitoly, modul po modulu.", minutes: 5 },
    { group: "Celé kurzy", file: "ccna1.html", title: "CCNA 1, modul po modulu", blurb: "Od fyzické vrstvy a číselných soustav po IPv6, ICMP a malou síť.", minutes: 45 },
    { group: "Celé kurzy", file: "ccna2.html", title: "CCNA 2, modul po modulu", blurb: "VLAN, STP, EtherChannel, DHCP, HSRP, wifi a statické cesty.", minutes: 45 },
    { group: "Celé kurzy", file: "ccna3.html", title: "CCNA 3, modul po modulu", blurb: "OSPF, ACL, NAT, WAN, VPN, QoS, správa, návrh a automatizace.", minutes: 45 },
    { group: "Na maturitu", file: "maturita.html", title: "Jak odpovědět u tabule", blurb: "Kostra odpovědi a odškrtávací seznam okruhů.", minutes: 12 },
    { group: "Na maturitu", file: "tahak.html", title: "Jedna stránka příkazů", blurb: "Masky, porty a příkazy, když už není čas číst kapitoly.", minutes: 5 },
    { group: "Na maturitu", file: "slovnik.html", title: "Slovník", blurb: "Když v hodině padne slovo a nikdo neví, co znamená.", minutes: 5 },
  ];

  const current = location.pathname.split("/").pop() || "index.html";
  const index = Math.max(0, LESSONS.findIndex((lesson) => lesson.file === current));

  const sidebar = document.getElementById("sidebar");
  if (sidebar) {
    const groups = [];
    LESSONS.forEach((lesson) => {
      const last = groups[groups.length - 1];
      if (!last || last.name !== lesson.group) groups.push({ name: lesson.group, items: [lesson] });
      else last.items.push(lesson);
    });

    const nav = groups.map((group) => {
      const links = group.items.map((lesson) => {
        const here = lesson.file === current;
        return `<a href="${lesson.file}" class="${here ? "is-here" : ""}" ${here ? 'aria-current="page"' : ""}>${lesson.title}</a>`;
      }).join("");
      return `<div class="nav-group"><p class="nav-label">${group.name}</p>${links}</div>`;
    }).join("");

    sidebar.innerHTML = `
      <a class="skola-zpet" href="../../">← Škola</a>
      <a class="brand" href="index.html">
        <span class="logo" aria-hidden="true">PSI</span>
        <span>Počítačové sítě<small>od nuly k maturitě</small></span>
      </a>
      <nav class="course-jump" aria-label="Kurzy">
        <a href="ccna1.html">CCNA 1</a>
        <a href="ccna2.html">CCNA 2</a>
        <a href="ccna3.html">CCNA 3</a>
      </nav>
      <button class="theme" id="theme" type="button"></button>
      <label class="finder">
        <span class="visually-hidden">Najdi kapitolu</span>
        <input id="find" type="search" placeholder="Najdi kapitolu" autocomplete="off">
      </label>
      <nav id="sitenav" aria-label="Kapitoly">${nav}</nav>
    `;

    const themeBtn = document.getElementById("theme");
    const paintTheme = () => {
      const dark = document.documentElement.getAttribute("data-theme") === "dark";
      themeBtn.textContent = dark ? "Světlý režim" : "Tmavý režim";
      themeBtn.setAttribute("aria-pressed", dark ? "true" : "false");
    };
    paintTheme();
    themeBtn.addEventListener("click", () => {
      const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      try { localStorage.setItem("psi-theme", next); } catch (e) {}
      paintTheme();
    });

    sidebar.querySelectorAll(".course-jump a").forEach((link) => {
      if (link.getAttribute("href") === current) {
        link.classList.add("is-here");
        link.setAttribute("aria-current", "page");
      }
    });

    const find = document.getElementById("find");
    find.addEventListener("input", () => {
      const q = find.value.trim().toLowerCase();
      sidebar.querySelectorAll(".nav-group").forEach((group) => {
        let any = false;
        group.querySelectorAll("a").forEach((link) => {
          const show = q.length === 0 || link.textContent.toLowerCase().includes(q);
          link.hidden = !show;
          if (show) any = true;
        });
        group.hidden = q.length > 0 && !any;
      });
    });
    const hereLink = sidebar.querySelector("#sitenav a.is-here");
    if (hereLink) hereLink.scrollIntoView({ block: "nearest" });
  }

  const menu = document.querySelector(".menu");
  if (menu && sidebar) {
    menu.addEventListener("click", () => {
      const open = sidebar.classList.toggle("open");
      menu.setAttribute("aria-expanded", open ? "true" : "false");
    });
    sidebar.addEventListener("click", (event) => {
      if (event.target.closest("a")) sidebar.classList.remove("open");
    });
  }

  const article = document.querySelector("article");
  if (article) {
    let pager = article.querySelector(".pager");
    if (!pager) {
      pager = document.createElement("nav");
      pager.className = "pager";
      pager.setAttribute("aria-label", "Další kapitola");
      article.appendChild(pager);
    }
    const prev = LESSONS[index - 1];
    const next = LESSONS[index + 1];
    pager.innerHTML = `
      ${prev ? `<a class="prev" href="${prev.file}"><span>Předchozí</span><strong>${prev.title}</strong></a>` : "<span></span>"}
      ${next ? `<a class="next" href="${next.file}"><span>Další</span><strong>${next.title}</strong></a>` : "<span></span>"}
    `;
  }

  const list = document.getElementById("lesson-list");
  if (list) {
    const groups = [];
    LESSONS.filter((lesson) => lesson.file !== "index.html").forEach((lesson) => {
      const last = groups[groups.length - 1];
      if (!last || last.name !== lesson.group) groups.push({ name: lesson.group, items: [lesson] });
      else last.items.push(lesson);
    });
    list.innerHTML = groups.map((group) => `
      <section class="group">
        <h2>${group.name}</h2>
        <div class="cards">
          ${group.items.map((lesson) => `
            <a class="card" href="${lesson.file}">
              <span class="mins">${lesson.minutes} min</span>
              <strong>${lesson.title}</strong>
              <span>${lesson.blurb}</span>
            </a>
          `).join("")}
        </div>
      </section>
    `).join("");
  }

  const here = document.querySelector(".here");
  if (here) {
    here.textContent = `${index + 1} / ${LESSONS.length}`;
  }

  const foot = document.createElement("footer");
  foot.className = "site-foot";
  foot.innerHTML = "Poznámky pro třídu, napsané vlastními slovy. Není to text Cisca ani oficiální maturitní otázky tvé školy. Úkoly z NetAcadu piš sám, tohle je na pochopení.";
  document.querySelector("main").appendChild(foot);

  document.querySelectorAll("article p").forEach((p) => {
    if (p.closest(".wire, .lede, .tool, .steps, .quiz, .cli-log")) return;
    if (p.children.length && p.querySelector("div, table, ul, ol, img")) return;
    const html = p.innerHTML.trim();
    if (html.length < 280) return;
    const parts = html.split(/(?<=[.!?])\s+(?=[A-ZÁČĎÉĚÍŇÓŘŠŤÚŮÝŽ„])/).filter(Boolean);
    if (parts.length < 3) return;
    const chunks = [];
    for (let i = 0; i < parts.length; i += 2) chunks.push(parts.slice(i, i + 2).join(" "));
    const frag = document.createDocumentFragment();
    chunks.forEach((part) => {
      const next = document.createElement("p");
      next.innerHTML = part;
      frag.appendChild(next);
    });
    p.replaceWith(frag);
  });

  document.querySelectorAll(".table-wrap table").forEach((table) => {
    const heads = Array.from(table.querySelectorAll("thead th")).map((th) => th.textContent.trim());
    const box = document.createElement("div");
    box.className = "wires";
    table.querySelectorAll("tbody tr").forEach((tr) => {
      const cells = Array.from(tr.children);
      const wire = document.createElement("div");
      wire.className = "wire";
      cells.forEach((cell, i) => {
        const text = cell.textContent.trim();
        if (!text) return;
        if (i === 0) {
          const h = document.createElement("h3");
          h.innerHTML = cell.innerHTML;
          wire.appendChild(h);
          return;
        }
        const line = document.createElement("p");
        if (heads[i]) {
          const label = document.createElement("strong");
          label.textContent = heads[i] + ": ";
          line.appendChild(label);
        }
        const rest = document.createElement("span");
        rest.innerHTML = cell.innerHTML;
        line.appendChild(rest);
        wire.appendChild(line);
      });
      box.appendChild(wire);
    });
    const wrap = table.closest(".table-wrap") || table;
    wrap.replaceWith(box);
  });
})();
