(function () {
  "use strict";

  const math = window.IPMath;

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (char) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    }[char]));
  }

  function bitRow(bits, prefix) {
    return bits.split("").map((bit, i) => {
      const cls = i < prefix ? "net" : "host";
      const gap = i > 0 && i % 8 === 0 ? " gap" : "";
      return `<span class="bit ${cls}${gap}">${bit}</span>`;
    }).join("");
  }

  function renderAnalysis(result) {
    if (!result.ok) return `<p class="tool-error">${escapeHtml(result.error)}</p>`;

    let range;
    if (result.special === "host") {
      range = "Prefix /32 je jedna jediná adresa. Žádná síť s víc počítači, žádný broadcast.";
    } else if (result.special === "p2p") {
      range = `Prefix /31 se používá na propojení dvou routerů. Použijí se obě adresy, ${result.first} a ${result.last}, a broadcast se nepočítá.`;
    } else {
      range = `Tahle adresa mluví napřímo se všemi použitelnými adresami od ${result.first} do ${result.last}. Cokoli jiného posílá na svou výchozí bránu.`;
    }

    const classNote = result.classfulPrefix && result.classfulPrefix !== result.prefix
      ? `${result.classful}. Historicky by třída ${result.classful} měla prefix /${result.classfulPrefix}. Ty máš /${result.prefix}. To je v pořádku, dneska se tak sítě dělí schválně a říká se tomu CIDR.`
      : result.classful;

    const broadcast = result.broadcast
      ? `<div><dt>Broadcast</dt><dd><code>${result.broadcast}</code></dd></div>`
      : `<div><dt>Broadcast</dt><dd>u /31 a /32 se nepoužívá</dd></div>`;

    return `
      <dl class="facts">
        <div><dt>Adresa</dt><dd><code>${result.ip}/${result.prefix}</code></dd></div>
        <div><dt>Maska</dt><dd><code>${result.mask}</code></dd></div>
        <div><dt>Wildcard</dt><dd><code>${result.wildcard}</code> <span class="muted">opačná maska, tu chce Cisco u OSPF a ACL</span></dd></div>
        <div><dt>Síť</dt><dd><code>${result.network}</code></dd></div>
        ${broadcast}
        <div><dt>První použitelná</dt><dd><code>${result.first}</code></dd></div>
        <div><dt>Poslední použitelná</dt><dd><code>${result.last}</code></dd></div>
        <div><dt>Adres celkem</dt><dd>${result.total.toLocaleString("cs-CZ")}</dd></div>
        <div><dt>Použitelných pro zařízení</dt><dd>${result.usable.toLocaleString("cs-CZ")}</dd></div>
        <div><dt>Bity síť / host</dt><dd>${result.prefix} / ${result.hostBits}</dd></div>
        <div><dt>Druh adresy</dt><dd>${escapeHtml(result.kind)}</dd></div>
        <div><dt>Třída (historie)</dt><dd>${escapeHtml(classNote)}</dd></div>
      </dl>
      <p class="bit-legend"><span class="swatch net"></span> síť <span class="swatch host"></span> hostitel</p>
      <p class="bits" aria-label="IP v dvojkové soustavě">${bitRow(result.bits, result.prefix)}</p>
      <p class="tool-say">${range}</p>
    `;
  }

  document.querySelectorAll("[data-tool=ip]").forEach((form) => {
    const out = form.querySelector(".tool-out");
    const run = () => {
      const ip = form.querySelector("[name=ip]").value;
      const prefix = Number(form.querySelector("[name=prefix]").value);
      out.innerHTML = renderAnalysis(math.analyze(ip, prefix));
    };
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      run();
    });
    run();
  });

  document.querySelectorAll("[data-tool=who]").forEach((form) => {
    const out = form.querySelector(".tool-out");
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const src = form.querySelector("[name=src]").value;
      const dst = form.querySelector("[name=dst]").value;
      const prefix = Number(form.querySelector("[name=prefix]").value);
      const result = math.analyze(src, prefix);
      if (!result.ok) {
        out.innerHTML = `<p class="tool-error">${escapeHtml(result.error)}</p>`;
        return;
      }
      if (math.parseIPv4(dst) === null) {
        out.innerHTML = `<p class="tool-error">Cíl není IPv4 adresa.</p>`;
        return;
      }
      const same = result.sameSubnet(dst);
      if (same) {
        out.innerHTML = `<p class="tool-say"><strong>Stejná síť.</strong> ${escapeHtml(src)} i ${escapeHtml(dst)} patří do ${result.network}/${result.prefix}. Počítač si přes ARP zjistí MAC adresu cíle a switch rámec přepne rovnou. Router se neptá.</p>`;
      } else {
        const other = math.analyze(dst, prefix);
        out.innerHTML = `<p class="tool-say"><strong>Jiná síť.</strong> Zdroj je v ${result.network}/${result.prefix}, cíl vychází do ${other.network}/${result.prefix}. Počítač rámec pošle na MAC adresu své brány. Rozhoduje router.</p>`;
      }
    });
  });

  document.querySelectorAll("[data-tool=bits]").forEach((box) => {
    const buttons = box.querySelectorAll("button");
    const out = box.querySelector("output");
    const paint = () => {
      let total = 0;
      buttons.forEach((button) => {
        if (button.getAttribute("aria-pressed") === "true") total += Number(button.dataset.value);
      });
      out.textContent = String(total);
    };
    buttons.forEach((button) => {
      button.addEventListener("click", () => {
        const on = button.getAttribute("aria-pressed") === "true";
        button.setAttribute("aria-pressed", on ? "false" : "true");
        paint();
      });
    });
    paint();
  });

  const OSI = {
    7: { name: "Aplikační", pdu: "data", text: "To, co používáš. Prohlížeč, e-mail, Discord. Protokoly: HTTP, HTTPS, DNS, DHCP, FTP, SSH. Tady se řeší jméno webu, ne kabely." },
    6: { name: "Prezentační", pdu: "data", text: "Překlad formátu. Šifrování, kódování, obrázky, komprese. V reálu to často dělá aplikace sama (třeba TLS u HTTPS). Na maturitu stačí: formát a šifrování." },
    5: { name: "Relační", pdu: "data", text: "Navázání, udržení a ukončení relace mezi aplikacemi. V praxi se o ní skoro nemluví, na modelu být musí. Řekni: dialog mezi dvěma programy." },
    4: { name: "Transportní", pdu: "segment (TCP) nebo datagram (UDP)", text: "Doručení správnému programu. Číslo portu. TCP je spolehlivé a naváže spojení. UDP jen odešle a neřeší, jestli to došlo. Router porty ke směrování nepotřebuje." },
    3: { name: "Síťová", pdu: "paket", text: "Adresa přes víc sítí. IPv4 a IPv6. Router čte cílovou IP a vybere další skok. Tady žije i ICMP, tedy ping." },
    2: { name: "Spojová", pdu: "rámec", text: "Jeden skok po drátě nebo po Wi-Fi. Ethernet, MAC adresa, switch. Switch nečte IP. Na konci skoku se rámec zahodí a další zařízení udělá nový." },
    1: { name: "Fyzická", pdu: "bity", text: "Elektřina, světlo, rádiové vlny. Konektory, kabely, frekvence. Žádné adresy. Buď signál je, nebo není." },
  };

  document.querySelectorAll("[data-tool=osi]").forEach((box) => {
    const detail = box.querySelector(".osi-detail");
    const show = (layer) => {
      const item = OSI[layer];
      box.querySelectorAll("button").forEach((button) => {
        button.setAttribute("aria-pressed", button.dataset.layer === String(layer) ? "true" : "false");
      });
      detail.innerHTML = `<p class="kicker">Vrstva ${layer} · PDU: ${item.pdu}</p><h3>${item.name}</h3><p>${item.text}</p>`;
    };
    box.querySelectorAll("button").forEach((button) => {
      button.addEventListener("click", () => show(button.dataset.layer));
    });
    show(3);
  });

  document.querySelectorAll("[data-copy]").forEach((button) => {
    button.addEventListener("click", async () => {
      const code = button.closest(".code").querySelector("code").innerText;
      try {
        await navigator.clipboard.writeText(code);
        const old = button.textContent;
        button.textContent = "Zkopírováno";
        setTimeout(() => { button.textContent = old; }, 1200);
      } catch (error) {
        button.textContent = "Označ to ručně";
      }
    });
  });

  document.querySelectorAll("[data-tool=lab]").forEach((list) => {
    const key = "psi-lab-" + list.dataset.lab;
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(key) || "{}"); } catch (error) { saved = {}; }
    list.querySelectorAll("input[type=checkbox]").forEach((box, i) => {
      box.checked = Boolean(saved[i]);
      box.addEventListener("change", () => {
        saved[i] = box.checked;
        localStorage.setItem(key, JSON.stringify(saved));
      });
    });
  });

  document.querySelectorAll("[data-tool=checklist]").forEach((list) => {
    const key = "psi-maturita-checks";
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(key) || "{}"); } catch (error) { saved = {}; }
    const boxes = list.querySelectorAll("input[type=checkbox]");
    const count = list.parentElement.querySelector("[data-count]");
    const paint = () => {
      const done = [...boxes].filter((box) => box.checked).length;
      if (count) count.textContent = `${done} / ${boxes.length}`;
    };
    boxes.forEach((box) => {
      box.checked = Boolean(saved[box.dataset.id]);
      box.addEventListener("change", () => {
        saved[box.dataset.id] = box.checked;
        localStorage.setItem(key, JSON.stringify(saved));
        paint();
      });
    });
    paint();
  });

  const search = document.getElementById("glossary-q");
  if (search) {
    const items = document.querySelectorAll(".glossary li");
    const empty = document.querySelector(".glossary-empty");
    search.addEventListener("input", () => {
      const q = search.value.trim().toLowerCase();
      let shown = 0;
      items.forEach((item) => {
        const hit = item.textContent.toLowerCase().includes(q);
        item.hidden = !hit;
        if (hit) shown += 1;
      });
      if (empty) empty.hidden = shown !== 0;
    });
  }

  document.querySelectorAll("[data-tool=quiz]").forEach((quiz) => {
    quiz.querySelectorAll("[data-check]").forEach((button) => {
      button.addEventListener("click", () => {
        const item = button.closest("li");
        const input = item.querySelector("input");
        const expected = item.dataset.answer.split("|").map((part) => part.trim().toLowerCase());
        const got = input.value.trim().toLowerCase().replace(/\s+/g, "");
        const normalized = expected.map((part) => part.replace(/\s+/g, ""));
        const ok = normalized.includes(got);
        item.classList.toggle("is-ok", ok);
        item.classList.toggle("is-bad", !ok);
        item.querySelector(".explain").hidden = false;
        const verdict = item.querySelector(".verdict");
        verdict.hidden = false;
        verdict.textContent = ok ? "Sedí." : "Ještě ne. Podívej se na postup pod tím a zkus to znova.";
      });
    });
  });
})();
