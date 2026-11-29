(function () {
  "use strict";

  const JOURNEY = [
    { name: "Ty", text: "Napíšeš seznam.cz. Počítač jméno nezná, potřebuje číslo. Zeptá se DNS." },
    { name: "Switch", text: "DNS není v učebně, takže rámec má MAC adresu brány. Switch se na IP nekouká a pošle rámec jen do routeru." },
    { name: "Router", text: "Router sundá MAC, podívá se na cílovou IP a vybere cestu ven. Tvoje soukromá adresa se tu přepíše na veřejnou." },
    { name: "Internet", text: "Cestou každý další router jen předá paket dál. MAC se mění na každém skoku, IP cíle zůstává." },
    { name: "Server", text: "Server odpoví. Odpověď se stejným způsobem vrátí k tobě a prohlížeč konečně kreslí stránku." },
  ];

  document.querySelectorAll("[data-tool=journey]").forEach((box) => {
    const hops = box.querySelector(".hops");
    const out = box.querySelector(".journey-text");
    hops.innerHTML = JOURNEY.map((step, i) => `${i ? '<span class="arrow" aria-hidden="true">→</span>' : ""}<button type="button" data-step="${i}">${step.name}</button>`).join("");
    const show = (index) => {
      hops.querySelectorAll("button").forEach((button) => {
        button.setAttribute("aria-pressed", button.dataset.step === String(index) ? "true" : "false");
      });
      out.textContent = JOURNEY[index].text;
    };
    hops.addEventListener("click", (event) => {
      const button = event.target.closest("button");
      if (button) show(Number(button.dataset.step));
    });
    show(0);
  });

  const ITEMS = [
    {
      group: "Programy",
      id: "cmd",
      label: "Příkazový řádek",
      lead: "Černé okno ve Windows, kde nepíšeš myší, ale příkazy.",
      text: "Otevřeš ho tak, že zmáčkneš klávesu Windows, napíšeš cmd a odentrueš. To okno je program, který jen předá, co napíšeš, jinému programu. Napíšeš ping a spustí se program ping. Napíšeš ipconfig a spustí se program ipconfig. Samo od sebe nic neopravuje. Když okno zavřeš, síť se nezmění.",
    },
    {
      group: "Programy",
      id: "ps",
      label: "PowerShell",
      lead: "Novější okno vedle příkazového řádku. Ping v něm funguje stejně.",
      text: "PowerShell umí víc než cmd, ale na síťové příkazy z maturity je to skoro totéž. ping, ipconfig, tracert i nslookup v něm pojede. Když učitel řekne „otevři příkazový řádek“, smíš otevřít i tohle.",
    },
    {
      group: "Programy",
      id: "putty",
      label: "PuTTY",
      lead: "Program, kterým se z Windows dostaneš do routeru nebo switche. V Packet Traceru ho nepotřebuješ.",
      text: "PuTTY je černé okno jako cmd, ale na druhém konci není tvůj počítač. Je tam Cisco. Tři způsoby připojení: SSH, port 22, přes síť a šifrovaně, to chceš. Telnet, port 23, taky přes síť, ale heslo jde čitelně, ve škole naživo ho nepoužívej. Serial je modrý konzolový kabel, žádná IP, v okně vybereš Serial, zapíšeš COM port ze Správce zařízení a rychlost 9600. Pak se objeví Router> a dál platí příkazy z kapitoly o Ciscu. V Packet Traceru je totéž okno záložka CLI, nebo u PC Desktop a Terminal. PuTTY tam nespouštíš.",
    },
    {
      group: "Programy",
      id: "shark",
      label: "Wireshark",
      lead: "Program, který ukáže kopii rámců, co prošly síťovou kartou.",
      text: "Každý řádek je jeden rámec. Rozklikneš ho a vidíš vrstvy: Ethernet, IP, TCP, a uvnitř třeba DNS. Filtr icmp ukáže jen ping, arp jen ARP, dns jen DNS. Ve škole ho učitel pouští, ať je vidět, co ping a ARP opravdu posílají. Na cizí síti bez dovolení ho nezapínej. Viděl bys provoz ostatních a to není cvičení, to je cizí věc.",
    },
    {
      group: "Windows",
      id: "ping",
      label: "ping",
      lead: "Zeptá se jedné adresy: jsi tam? a čtyřikrát počká na odpověď.",
      lines: [
        ["C:\\> ping 192.168.1.1", "Tohle jsi napsal ty. ping je program, za ním je adresa, koho se ptáš. Může to být i jméno, třeba seznam.cz, ale pak se nejdřív ptá DNS."],
        ["", "Prázdný řádek nic neznamená. Program si jen oddechl."],
        ["Příkaz PING na 192.168.1.1 s 32 bajty dat:", "Posílá krátké zprávy ICMP, každou o 32 bajtech. To není web a není to soubor. Je to jen ťuknutí na dveře."],
        ["Odpověď od 192.168.1.1: bajty=32 čas=1ms TTL=255", "Odpověď od znamená, že ta adresa žije a ozvala se. Bajty=32 znamená, že vrátila stejně velkou zprávu. Čas je, jak dlouho trvala cesta tam a zpět. TTL je kolik skoků přes router zpráva ještě smí; 255 obvykle znamená, že jsi blízko, třeba na bráně."],
        ["Odpověď od 192.168.1.1: bajty=32 čas=2ms TTL=255", "Druhý pokus. Ping jich posílá víc, ať jedna náhoda nerozhoduje."],
        ["Odpověď od 192.168.1.1: bajty=32 čas=1ms TTL=255", "Třetí pokus. Pořád stejná adresa, pořád žije."],
        ["Odpověď od 192.168.1.1: bajty=32 čas=1ms TTL=255", "Čtvrtý pokus. Na anglických Windows místo Odpověď od uvidíš Reply from. Je to totéž."],
        ["", ""],
        ["Statistika pingu pro 192.168.1.1:", "Souhrn pod čarou. Tohle čti, když se nechceš dívat na čtyři řádky."],
        ["    Pakety: Odeslané = 4, Přijaté = 4, Ztracené = 0", "Čtyři ven, čtyři zpátky, nic nezmizelo. Ztracené větší než nula znamená, že část cesty mlčí nebo je přetížená."],
        ["    (ztráta 0%)", "Nula procent je výhra. Sto procent je, že se neozval nikdo."],
      ],
    },
    {
      group: "Windows",
      id: "pingbad",
      label: "ping, když mlčí",
      lead: "Čtyři tečky, nebo hláška, že cesta neexistuje. To jsou dvě různé závady.",
      lines: [
        ["C:\\> ping 192.168.1.50", "Ptáš se adresy ve své síti, která neodpovídá."],
        ["Vypršel časový limit žádosti.", "Česky timeout. Zpráva odešla, odpověď nepřišla. Počítač je vypnutý, špatná IP, špatná VLAN, nebo firewall ping zahazuje. Kabel k tvé bráně přitom může být v pořádku."],
        ["Vypršel časový limit žádosti.", "Ping to zkusí víckrát. Pořád nic."],
        ["C:\\> ping 8.8.8.8", "Nový pokus, tentokrát ven z učebny."],
        ["Odpověď od 192.168.1.10: Cílový hostitel není dostupný.", "Tohle neříká osm osmiček. To říká tvůj vlastní počítač. Neví, kam to poslat, nebo brána neodpověděla. Zkontroluj výchozí bránu v ipconfig. Na angličtině je to Destination host unreachable."],
      ],
    },
    {
      group: "Windows",
      id: "tracert",
      label: "tracert",
      lead: "Ukáže routery po cestě. Ping řekne jen ano nebo ne, tracert řekne kudy.",
      lines: [
        ["C:\\> tracert 8.8.8.8", "Program se jmenuje tracert. Na Ciscu je to traceroute, bez er na konci. Ptáš se, kudy se jde na 8.8.8.8."],
        ["Výpis trasy k 8.8.8.8, nejvýše 30 směrování", "Zkusí nejvýš 30 routerů. Dál už by to byla zbloudilá cesta a stejně to ukončí."],
        ["  1    <1 ms    <1 ms    <1 ms  192.168.1.1", "První skok je tvoje brána. Tři časy jsou tři pokusy. Míň než milisekunda znamená, že router stojí ve stejné budově, ne v jiném státě."],
        ["  2     8 ms     9 ms     8 ms  203.0.113.1", "Druhý router, už venku ze školy. Časy jsou delší, protože paket dojel dál."],
        ["  3       *        *        *  Vypršel časový limit.", "Hvězdička znamená, že tenhle router nechtěl odpovědět. Trasa tím nemusí končit. Některé routery na traceroute mlčí schválně."],
        ["  4    14 ms    15 ms    13 ms  8.8.8.8", "Cíl. Trasování hotové. Když řada skončí u brány a dál jsou jen hvězdičky, ven to z učebny nejde."],
      ],
    },
    {
      group: "Windows",
      id: "ipconfig",
      label: "ipconfig",
      lead: "Řekne, jakou máš adresu, masku a bránu. Nic nemění.",
      lines: [
        ["C:\\> ipconfig", "Spustíš přehled všech síťových karet. /all přidá MAC, DHCP a DNS. To chceš, když tě zajímá víc než tři řádky."],
        ["Adaptér sítě Ethernet:", "Tohle je drátová karta. Pod tím bývá ještě Wi-Fi. Čti tu, která je opravdu připojená. Vypnutá karta má adresu prázdnou."],
        ["   Adresa IPv4. . . : 192.168.1.10", "Tvoje adresa v učebně. Když tu vidíš 169.254, DHCP nepřišlo a na internet nesáhneš."],
        ["   Maska podsítě . : 255.255.255.0", "Říká, že síť jsou první tři čísla. Spolužák 192.168.1.11 je soused. 192.168.2.11 už ne."],
        ["   Výchozí brána. . : 192.168.1.1", "Router, na který jde všechno mimo tvou síť. Prázdná brána znamená, že ven neodešleš nic, i když soused vedle tebe pingne."],
      ],
    },
    {
      group: "Windows",
      id: "nslookup",
      label: "nslookup",
      lead: "Zeptá se DNS: jaké číslo má tohle jméno? Prohlížeč to dělá sám, tady to vidíš.",
      lines: [
        ["C:\\> nslookup seznam.cz", "Jméno, které chceš přeložit. Když program vůbec nenaběhne, často nejde síť až k DNS serveru."],
        ["Server:   dns.google", "Kdo odpovídá. Není to seznam. Je to tvůj DNS server, tady veřejný Google DNS."],
        ["Address:  8.8.8.8", "Jeho IP. Má ji být stejná jako DNS v ipconfig /all. Když se ptáš špatného serveru, dostaneš špatnou nebo žádnou odpověď."],
        ["Název:    seznam.cz", "Jméno, na které se ptal. Někdy se ukáže i delší přezdívka, CNAME. Pořád je to ten web."],
        ["Address:  77.75.79.53", "Číslo, na které se prohlížeč potom připojí. Konkrétní číslo Seznamu se mění, důležité je, že nějaké přišlo. Když tu není nic, DNS mlčí a ping na 8.8.8.8 ti řekne, jestli je mrtvá celá cesta, nebo jen překlad jmen."],
      ],
    },
    {
      group: "Windows",
      id: "arp",
      label: "arp -a",
      lead: "Ukáže sešit, ve kterém má počítač k IP adresám MAC adresy sousedů.",
      lines: [
        ["C:\\> arp -a", "Vypíše ARP tabulku. Vzniká sama, když s někým v síti mluvíš. Není to seznam celé školy, jen koho jsi nedávno potřeboval."],
        ["Rozhraní: 192.168.1.10", "Tabulka patří téhle tvé adrese. Druhá karta, třeba wifi, má tabulku vlastní."],
        ["192.168.1.1    00-1a-2b-3c-4d-5e   dynamická", "Brána 192.168.1.1 má tuhle MAC. Dynamická znamená, že se to počítač naučil sám a po chvíli to zapomene. Pak se zeptá znovu."],
        ["192.168.1.255  ff-ff-ff-ff-ff-ff   statická", "Broadcast, zpráva všem v síti. MAC samé ff je schválně pro všechny. Statická znamená, že ji tam dal systém, ne že bys ji vypsal ty."],
      ],
    },
    {
      group: "Cisco",
      id: "brief",
      label: "show ip interface brief",
      lead: "První příkaz, když na routeru něco nejde. Jedna řádka na každý port.",
      lines: [
        ["R1# show ip interface brief", "Jsi v privilegovaném režimu, proto je tam mřížka. Příkaz nic nemění, jen ukáže."],
        ["Interface            IP-Address    OK? Method Status                 Protocol", "Hlavička sloupců. Interface je jméno portu. To jméno opisuj odsud, nevymýšlej ho."],
        ["GigabitEthernet0/0/0 192.168.1.1   YES manual up                     up", "Port do učebny. Adresa 192.168.1.1, zadaná ručně (manual). OK? YES znamená, že adresa na portu dává smysl. Status up je, že jsi ho zapnul. Protocol up je, že na druhém konci kabelu někdo je. Dvě up jsou výhra."],
        ["GigabitEthernet0/0/1 unassigned    YES unset  administratively down down", "Port bez adresy a vypnutý schválně. Administratively down znamená, že v konfiguraci pořád platí shutdown. Oprava je no shutdown a ip address. Když je status up a protocol down, kabel nebo druhá strana mlčí."],
      ],
    },
    {
      group: "Cisco",
      id: "route",
      label: "show ip route",
      lead: "Směrovací tabulka. Podle ní se router rozhoduje, kam paket poslat.",
      lines: [
        ["R1# show ip route", "Vypíše cesty, které router zná. Když tu cílová síť není a není tu ani výchozí cesta, paket zahodí."],
        ["Gateway of last resort is 203.0.113.1 to network 0.0.0.0", "Poslední záchrana. Cokoli neznámého pošle na 203.0.113.1. To je výchozí cesta, na počítači se jí říká brána."],
        ["S*    0.0.0.0/0 [1/0] via 203.0.113.1", "S je statická, hvězdička znamená, že je to ta výchozí. [1/0] je důvěra 1 a metrika 0. Via je soused, kterému se to předá."],
        ["C        192.168.1.0/24 is directly connected, GigabitEthernet0/0/0", "C je síť, která visí přímo na portu. Na tu se nejde přes další router. Ping na ni má jít, i když ven nejde nic."],
        ["L        192.168.1.1/32 is directly connected, GigabitEthernet0/0/0", "L je přímo adresa toho portu. /32 znamená jedna jediná adresa, ten router sám. Není to síť pro počítače."],
      ],
    },
    {
      group: "Cisco",
      id: "cping",
      label: "ping na routeru",
      lead: "Stejná otázka jako ve Windows, jen odpověď jsou vykřičníky a tečky.",
      lines: [
        ["R1# ping 192.168.2.10", "Router se ptá počítače ve druhé síti. Pět pokusů, ne čtyři."],
        ["!!!!!", "Každý vykřičník je jedna odpověď. Pět z pěti. Tečka místo vykřičníku je ticho, jako timeout ve Windows."],
        ["Success rate is 100 percent (5/5)", "Souhrn. 0 percent (0/5) znamená, že se neozval nikdo. Nejdřív pingni vlastní port, pak souseda, pak až něco za dalším routerem."],
      ],
    },
    {
      group: "Cisco",
      id: "mac",
      label: "show mac address-table",
      lead: "Sešit switche. Za kterým portem sedí která MAC. Na routeru tenhle příkaz není.",
      lines: [
        ["SW1# show mac address-table", "Jen na switchi. Router MAC tabulku switche nemá, má ARP."],
        ["Vlan   Mac Address     Type      Ports", "VLAN, adresa karty, jestli se ji switch naučil sám, a zásuvka."],
        ["10     3c22.fba1.0911  DYNAMIC   Fa0/1", "Počítač s touhle MAC je ve VLAN 10 v zásuvce FastEthernet0/1. DYNAMIC znamená naučené, po pěti minutách ticha to zmizí. Když tu MAC nevidíš, switch rámec pošle na všechny porty té VLAN."],
      ],
    },
    {
      group: "Cisco",
      id: "vlan",
      label: "show vlan brief",
      lead: "Které VLAN existují a které zásuvky v nich jsou.",
      lines: [
        ["SW1# show vlan brief", "Krátký přehled. Když je počítač ve špatné VLAN, má třeba správnou IP a ping na bránu stejně nejde, protože brána je ve VLAN vedle."],
        ["1    default   active   Fa0/3, Fa0/4", "VLAN 1 je výchozí. Porty, které jsi nikam nepřeřadil, skončí tady. Uživatelé by v ní ve škole sedět neměli."],
        ["10   Ucebna    active   Fa0/1, Fa0/2", "VLAN 10, jméno Ucebna, a dvě zásuvky. Trunk v tomhle výpisu často neuvidíš, trunk vozí víc VLAN a není členem jedné."],
      ],
    },
    {
      group: "Cisco",
      id: "cdp",
      label: "show cdp neighbors",
      lead: "Kdo sedí na druhém konci kabelu. Hodí se, když v racku nevíš, kam který drát vede.",
      lines: [
        ["R1# show cdp neighbors", "CDP je cisco protokol. Jednou za čas řekne sousedovi, kdo jsem a z jakého portu mluvím. Vypíše jen přímé sousedy, ne celou cestu jako traceroute."],
        ["Device ID  Local Intrfce  Holdtme  Capability  Platform  Port ID", "Jméno souseda, tvůj port, za jak dlouho záznam zmizí, co ten soused umí, jaký je to model, a jeho port."],
        ["SW1        Gig 0/0/0      150      S I         WS-C2960  Gig 0/1", "Na tvém Gi0/0/0 visí switch SW1, model 2960, a kabel u něj končí v GigabitEthernet0/1. S je switch, R by byl router. Když řádek chybí, kabel nejede, CDP je vypnuté, nebo na druhé straně není Cisco."],
      ],
    },
  ];

  const studio = document.querySelector("[data-tool=studio]");
  if (studio) {
    const chips = studio.querySelector(".studio-nav");
    const screen = studio.querySelector(".terminal");
    const help = studio.querySelector(".studio-help");
    const groups = [];
    ITEMS.forEach((item) => {
      const last = groups[groups.length - 1];
      if (!last || last.name !== item.group) groups.push({ name: item.group, items: [item] });
      else last.items.push(item);
    });
    chips.innerHTML = groups.map((group) => `
      <p class="chip-label">${group.name}</p>
      <div class="chips">${group.items.map((item) => `<button type="button" data-id="${item.id}">${item.label}</button>`).join("")}</div>
    `).join("");

    const show = (id) => {
      const item = ITEMS.find((entry) => entry.id === id);
      chips.querySelectorAll("button").forEach((button) => {
        button.setAttribute("aria-pressed", button.dataset.id === id ? "true" : "false");
      });
      if (item.lines) {
        screen.hidden = false;
        screen.innerHTML = item.lines.map((line, index) => {
          const visible = line[0].length ? line[0] : " ";
          return `<button type="button" data-line="${index}">${visible.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]))}</button>`;
        }).join("");
        const paint = (index) => {
          screen.querySelectorAll("button").forEach((button) => {
            button.classList.toggle("is-on", Number(button.dataset.line) === index);
          });
          help.innerHTML = `<strong>${item.label}</strong><p>${item.lines[index][1] || item.lead}</p>`;
        };
        screen.onclick = (event) => {
          const button = event.target.closest("button");
          if (button) paint(Number(button.dataset.line));
        };
        paint(0);
      } else {
        screen.hidden = true;
        screen.innerHTML = "";
        help.innerHTML = `<strong>${item.label}</strong><p>${item.lead}</p><p>${item.text}</p>`;
      }
    };
    chips.addEventListener("click", (event) => {
      const button = event.target.closest("button[data-id]");
      if (button) show(button.dataset.id);
    });
    show("ping");
  }

  document.querySelectorAll("[data-tool=pktfilter]").forEach((box) => {
    const q = box.querySelector("input[name=q]");
    const rows = box.querySelectorAll("[data-list] li");
    const empty = box.querySelector("[data-empty]");
    const paint = () => {
      const term = q.value.trim().toLowerCase();
      let shown = 0;
      rows.forEach((row) => {
        const bag = (row.dataset.k + " " + row.textContent).toLowerCase();
        const hit = term.length === 0 || bag.includes(term);
        row.hidden = !hit;
        if (hit) shown += 1;
      });
      if (empty) empty.hidden = shown !== 0;
    };
    q.addEventListener("input", paint);
    paint();
  });

  const BANK = [
    { q: "Když jde ping na 8.8.8.8, ale nejde seznam.cz, kde je nejspíš problém?", options: ["DNS", "Kabel", "Maska"], a: 0, why: "IP konektivita funguje. Selhává překlad jména na IP, tedy DNS." },
    { q: "Co znamená administratively down u interface na routeru?", options: ["Port je vypnutý v konfiguraci", "Kabel je přerušený", "Router nezná trasu"], a: 0, why: "Tuhle hlášku dává přímo konfigurace shutdown. Oprava je no shutdown." },
    { q: "Který příkaz na PC ukáže IP, masku a bránu?", options: ["ipconfig", "show ip route", "arp -a"], a: 0, why: "ipconfig je klientský příkaz ve Windows. show ip route je příkaz routeru." },
    { q: "Switch přeposílá rámec hlavně podle…", options: ["MAC adresy", "IP adresy", "portu TCP"], a: 0, why: "Switch vrstva 2 řeší MAC. IP řeší router." },
    { q: "Co dělá výchozí brána na PC?", options: ["Posílá provoz mimo vlastní síť", "Překládá domény", "Rozděluje VLAN"], a: 0, why: "Když cíl není ve stejné síti, jde paket na bránu." },
    { q: "Když je na kabelu mezi switchi oranžová chvíli po zapojení, často je to…", options: ["Spanning Tree přechod", "Určitě špatný kabel", "Rozbitý router"], a: 0, why: "STP port krátce zablokuje, než pustí forwarding." },
    { q: "Kde se v Packet Traceru nejčastěji dělá chyba u routeru?", options: ["Chybí no shutdown", "Chybí tabulátor", "Málo RAM"], a: 0, why: "Začátečníci zapomenou port zapnout, takže zůstane administratively down." },
    { q: "Který program ve Windows použiješ pro SSH do routeru mimo Packet Tracer?", options: ["PuTTY", "Kalkulačka", "Paint"], a: 0, why: "PuTTY je klient pro SSH, Telnet i serial konzoli." },
    { q: "Jaký příkaz na routeru rychle ukáže, jestli jsou porty up/up?", options: ["show ip interface brief", "show vlan brief", "tracert"], a: 0, why: "Brief výpis je první diagnostický krok na routeru." },
    { q: "Když dvě PC mají /24 a IP 192.168.1.10 a 192.168.2.10, mluví napřímo?", options: ["Ne, potřebují router", "Ano, stačí switch", "Jen když je DNS"], a: 0, why: "U /24 je síť první tři čísla. 1 a 2 jsou různé sítě." }
  ];

  document.querySelectorAll("[data-tool=mocktest]").forEach((box) => {
    const out = box.querySelector(".tool-out");
    const btn = box.querySelector("button[data-new]");
    const scoreEl = box.querySelector("[data-score]");
    let score = 0;
    let count = 0;

    const pick = () => BANK[Math.floor(Math.random() * BANK.length)];

    const ask = () => {
      const item = pick();
      out.innerHTML = `<p><strong>${item.q}</strong></p><div class="chips">${item.options.map((opt, i) => `<button type="button" data-opt="${i}">${opt}</button>`).join("")}</div><p class="muted" data-why hidden></p>`;
      const why = out.querySelector("[data-why]");
      out.querySelectorAll("button[data-opt]").forEach((option) => {
        option.addEventListener("click", () => {
          const i = Number(option.dataset.opt);
          const ok = i === item.a;
          if (ok) score += 1;
          count += 1;
          out.querySelectorAll("button[data-opt]").forEach((b) => { b.disabled = true; });
          option.style.background = ok ? "#1d6b3a" : "#9c3b32";
          if (!ok) out.querySelector(`button[data-opt="${item.a}"]`).style.background = "#1d6b3a";
          why.hidden = false;
          why.textContent = (ok ? "Správně. " : "Špatně. ") + item.why;
          if (scoreEl) scoreEl.textContent = `${score}/${count}`;
        });
      });
    };

    btn.addEventListener("click", ask);
    ask();
  });

  const FLOW = {
    start: {
      q: "Co přesně nefunguje?",
      options: [
        { label: "Nejde žádný web ani ping ven", next: "ipconfig" },
        { label: "Ping na IP jde, ale web na jméno ne", next: "dns" },
        { label: "V Packet Traceru to zčervenalo", next: "ptred" },
      ],
    },
    ipconfig: {
      q: "Spusť ipconfig. Vidíš adresu 169.254.x.x?",
      options: [
        { label: "Ano", done: "DHCP nepřišlo. Zkontroluj kabel/VLAN nebo server DHCP. V PT zkus u klienta přepnout DHCP znovu a na routeru show ip dhcp binding." },
        { label: "Ne", next: "gateway" },
      ],
    },
    gateway: {
      q: "Pingneš vlastní bránu? (např. ping 192.168.1.1)",
      options: [
        { label: "Ne", done: "Problém je lokálně: špatná IP, maska, brána nebo vypnutý port routeru. Na routeru dej show ip interface brief a hledej administratively down." },
        { label: "Ano", done: "Lokální síť je v pořádku. Zkus ping 8.8.8.8. Když ten nejde, hledej trasu/NAT/ACL na routeru (show ip route, show access-lists)." },
      ],
    },
    dns: {
      q: "Spusť nslookup seznam.cz. Vrátí IP adresu?",
      options: [
        { label: "Ne", done: "DNS server je špatně nebo nedostupný. Zkontroluj DNS v ipconfig /all a ping na DNS server." },
        { label: "Ano", done: "DNS funguje. Zkus web přes jiný prohlížeč nebo port 443 blokuje firewall/proxy." },
      ],
    },
    ptred: {
      q: "Co je červené?",
      options: [
        { label: "Kabel mezi zařízeními", done: "Zkus blesk (Automatically Choose), ověř správný typ portu a no shutdown na routeru." },
        { label: "Interface je administratively down", done: "V CLI: interface ..., no shutdown. Pak znovu show ip interface brief." },
        { label: "Procenta v .pka stojí, ale ping jde", done: "Hledej ve filtru .pka na stránce Packet Tracer: často chybí hostname/description/save." },
      ],
    },
  };

  document.querySelectorAll("[data-tool=diag]").forEach((box) => {
    const out = box.querySelector(".tool-out");
    const trail = box.querySelector("[data-trail]");
    const run = (key, path) => {
      const node = FLOW[key];
      if (!node) return;
      if (trail) trail.textContent = path.join(" → ");
      out.innerHTML = `<p><strong>${node.q}</strong></p><div class="chips">${node.options.map((opt, i) => `<button type="button" data-i="${i}">${opt.label}</button>`).join("")}</div>`;
      out.querySelectorAll("button").forEach((button) => {
        button.addEventListener("click", () => {
          const opt = node.options[Number(button.dataset.i)];
          if (opt.done) {
            if (trail) trail.textContent = [...path, opt.label].join(" → ");
            out.innerHTML = `<p><strong>Co udělej teď:</strong></p><p>${opt.done}</p><button type="button" data-restart>Začít znovu</button>`;
            out.querySelector("[data-restart]").addEventListener("click", () => run("start", ["Start"]));
          } else {
            run(opt.next, [...path, opt.label]);
          }
        });
      });
    };
    run("start", ["Start"]);
  });


  const CARDS = [
    { q: "Co dělá switch?", a: "Posílá rámce podle MAC adresy ve stejné síti (L2)." },
    { q: "Co dělá router?", a: "Posílá pakety mezi různými IP sítěmi (L3)." },
    { q: "K čemu je Default Gateway?", a: "Je to IP routeru ve tvé síti. Sem jde provoz mimo vlastní síť." },
    { q: "Co znamená /24?", a: "Maska 255.255.255.0. První 3 čísla = síť, poslední = host." },
    { q: "Co je administratively down?", a: "Port je vypnutý příkazem shutdown. Oprava: no shutdown." },
    { q: "Kdy použiješ ping?", a: "Když chceš zjistit, jestli cíl vůbec odpovídá (IP konektivita)." },
    { q: "Kdy použiješ tracert?", a: "Když chceš vidět, kudy paket jde a kde se ztrácí." },
    { q: "Co je DNS?", a: "Překlad jména (seznam.cz) na IP adresu." },
    { q: "K čemu je PuTTY?", a: "Program na SSH/Telnet/serial. Připojíš se jím na router mimo Packet Tracer." },
    { q: "Proč 192.168.1.10 a 192.168.2.10 spolu napřímo nemluví?", a: "U /24 jsou to jiné sítě. Potřebují router." },
    { q: "Co ukáže show ip interface brief?", a: "Rychlý přehled portů routeru: IP a jestli jsou up/up." },
    { q: "Co je ARP?", a: "Zjišťování MAC adresy k známé IP ve stejné síti." }
  ];

  document.querySelectorAll("[data-tool=flashcards]").forEach((box) => {
    const card = box.querySelector("[data-card]");
    const left = box.querySelector("[data-left]");
    const know = box.querySelector("[data-know]");
    let deck = CARDS.slice();
    let shown = null;
    let flipped = false;
    let known = 0;

    const paint = () => {
      if (left) left.textContent = String(deck.length);
      if (know) know.textContent = String(known);
      if (!deck.length) {
        card.textContent = "Hotovo. Všechno umíš. Obnov stránku a jed znovu.";
        return;
      }
      shown = deck[0];
      flipped = false;
      card.textContent = shown.q;
    };

    box.querySelector("[data-flip]").addEventListener("click", () => {
      if (!shown) return;
      flipped = !flipped;
      card.textContent = flipped ? shown.a : shown.q;
    });
    card.addEventListener("click", () => box.querySelector("[data-flip]").click());
    box.querySelector("[data-again]").addEventListener("click", () => {
      if (!shown) return;
      deck.push(deck.shift());
      paint();
    });
    box.querySelector("[data-ok]").addEventListener("click", () => {
      if (!shown) return;
      deck.shift();
      known += 1;
      paint();
    });
    paint();
  });


  const MATURA = [
    { q: "Co dělá switch?", options: ["Posílá podle MAC ve stejné síti", "Posílá mezi různými IP sítěmi", "Překládá DNS jména"], a: 0, why: "Switch je L2. Kouká na MAC.", topic: "zarizeni.html", label: "PC, switch, router" },
    { q: "Co dělá router?", options: ["Posílá mezi různými IP sítěmi", "Jen opakuje signál", "Ukládá hesla do DNS"], a: 0, why: "Router je L3. Čte IP a hledá cestu.", topic: "zarizeni.html", label: "PC, switch, router" },
    { q: "K čemu je Default Gateway?", options: ["Je to dveře ven z tvé sítě", "Je to Wi-Fi heslo", "Je to MAC switche"], a: 0, why: "Gateway = IP routeru ve tvé síti.", topic: "ip.html", label: "IP, maska, brána" },
    { q: "Co znamená maska 255.255.255.0?", options: ["/24", "/16", "/8"], a: 0, why: "Tři oktety na síť = /24.", topic: "subnetting.html", label: "Subnetting" },
    { q: "192.168.1.10/24 a 192.168.2.20/24 jsou…", options: ["v různých sítích", "ve stejné síti", "stejná adresa"], a: 0, why: "U /24 musí sedět první 3 čísla.", topic: "ip.html", label: "IP, maska, brána" },
    { q: "Ping na 8.8.8.8 jde, seznam.cz ne. Kde je problém?", options: ["DNS", "Kabel", "Maska"], a: 0, why: "IP funguje, překlad jména ne.", topic: "protokoly.html", label: "TCP, DNS, DHCP" },
    { q: "Co znamená administratively down?", options: ["Port je vypnutý v konfiguraci", "Kabel je přerušený", "Router nemá proud"], a: 0, why: "Oprava je no shutdown.", topic: "cisco.html", label: "Cisco IOS" },
    { q: "Který příkaz ukáže rychle stav portů routeru?", options: ["show ip interface brief", "tracert", "nslookup"], a: 0, why: "Tohle je první diagnostika na routeru.", topic: "prikazy.html", label: "Příkazy" },
    { q: "K čemu je PuTTY?", options: ["SSH/Telnet/serial klient", "Kreslení topologie", "Počítání subnetů"], a: 0, why: "PuTTY tě připojí na reálný router.", topic: "prikazy.html", label: "Příkazy" },
    { q: "ARP zjišťuje…", options: ["MAC k známé IP", "IP k známému DNS", "VLAN ID"], a: 0, why: "ARP = IP → MAC ve stejné síti.", topic: "ethernet.html", label: "Ethernet a MAC" },
    { q: "VLAN slouží hlavně k…", options: ["logickému rozdělení sítě na switche", "zrychlení Wi-Fi", "vypnutí DNS"], a: 0, why: "Jedna fyzická síť, víc logických.", topic: "switching.html", label: "Switch a VLAN" },
    { q: "NAT dělá co?", options: ["Překládá privátní IP na veřejnou", "Šifruje Wi-Fi", "Dělí VLAN"], a: 0, why: "Domácí router dělá NAT skoro vždy.", topic: "protokoly.html", label: "TCP, DNS, DHCP" },
    { q: "TCP vs UDP: co je spolehlivější?", options: ["TCP", "UDP", "Obě stejně"], a: 0, why: "TCP potvrzuje doručení, UDP ne.", topic: "protokoly.html", label: "TCP, DNS, DHCP" },
    { q: "OSI vrstva 3 je…", options: ["síťová (IP, router)", "fyzická", "aplikační"], a: 0, why: "L3 = IP a směrování.", topic: "modely.html", label: "OSI a TCP/IP" },
    { q: "Když chceš pingnout PC v jiné síti, musíš mít…", options: ["správnou default gateway", "stejnou MAC", "vypnutý DNS"], a: 0, why: "Bez brány paket neví kam ven.", topic: "mini-lab-router.html", label: "Mini lab přes router" },
    { q: "Copper Straight-Through typicky spojuje…", options: ["PC ↔ switch", "PC ↔ PC vždy", "jen servery"], a: 0, why: "PC/router k switchi = straight.", topic: "packet-tracer.html", label: "Packet Tracer" },
    { q: "show ip route ukáže…", options: ["směrovací tabulku", "MAC tabulku switche", "DNS cache"], a: 0, why: "Kde router ví, kam posílat sítě.", topic: "routing.html", label: "Router a cesty" },
    { q: "DHCP slouží k…", options: ["automatickému přidělení IP", "šifrování paketů", "měření latence"], a: 0, why: "Bez DHCP bys vše nastavoval ručně.", topic: "protokoly.html", label: "TCP, DNS, DHCP" },
    { q: "Firewall / ACL primárně…", options: ["filtruje provoz podle pravidel", "počítá subnety", "kreslí topologii"], a: 0, why: "Pustí/zakáže podle IP, portu, směru.", topic: "bezpecnost.html", label: "Zabezpečení" },
    { q: "U maturity řekneš cestu paketu na web nejlépe takto:", options: ["DNS → brána → routery → server → odpověď", "Jen Wi-Fi heslo a hotovo", "Jen MAC switche stačí"], a: 0, why: "Tohle je kostra odpovědi u tabule.", topic: "maturita.html", label: "Jak odpovídat u tabule" }
  ];

  document.querySelectorAll("[data-tool=matura]").forEach((box) => {
    const out = box.querySelector(".tool-out");
    const nextBtn = box.querySelector("[data-next]");
    const restartBtn = box.querySelector("[data-restart]");
    const progress = document.querySelector("[data-progress]");
    const live = document.querySelector("[data-live-score]");
    let i = 0;
    let score = 0;
    const misses = [];

    const finish = () => {
      nextBtn.hidden = true;
      restartBtn.hidden = false;
      if (progress) progress.textContent = "Hotovo";
      const pct = Math.round((score / MATURA.length) * 100);
      let grade = "Zopakuj základy a zkus znovu.";
      if (pct >= 90) grade = "Výborně. Tohle už umíš říct u tabule.";
      else if (pct >= 70) grade = "Dobré. Ještě vytáhni slabší témata níž.";
      else if (pct >= 50) grade = "Uprostřed. Drž se doporučení a pak jed znovu.";

      const uniq = [];
      misses.forEach((m) => {
        if (!uniq.find((u) => u.topic === m.topic)) uniq.push(m);
      });
      const rec = uniq.length
        ? `<h3>Co zopakovat</h3><ul>${uniq.map((m) => `<li><a href="${m.topic}">${m.label}</a></li>`).join("")}</ul>`
        : `<p>Nic zásadního. Můžeš jít rovnou na <a href="karticky.html">kartičky</a> nebo <a href="cli.html">CLI trenažér</a>.</p>`;

      out.innerHTML = `<p><strong>Skóre: ${score}/${MATURA.length} (${pct} %)</strong></p><p>${grade}</p>${rec}`;
    };

    const ask = () => {
      if (i >= MATURA.length) return finish();
      const item = MATURA[i];
      nextBtn.hidden = true;
      restartBtn.hidden = true;
      if (progress) progress.textContent = `Otázka ${i + 1} / ${MATURA.length}`;
      if (live) live.textContent = String(score);
      out.innerHTML = `<p><strong>${item.q}</strong></p><div class="chips">${item.options.map((opt, n) => `<button type="button" data-opt="${n}">${opt}</button>`).join("")}</div><p class="muted" data-why hidden></p>`;
      const why = out.querySelector("[data-why]");
      out.querySelectorAll("button[data-opt]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const n = Number(btn.dataset.opt);
          const ok = n === item.a;
          out.querySelectorAll("button[data-opt]").forEach((b) => { b.disabled = true; });
          btn.style.background = ok ? "#1d6b3a" : "#9c3b32";
          if (!ok) {
            const good = out.querySelector(`button[data-opt="${item.a}"]`);
            if (good) good.style.background = "#1d6b3a";
            misses.push(item);
          } else {
            score += 1;
            if (live) live.textContent = String(score);
          }
          why.hidden = false;
          why.textContent = (ok ? "Správně. " : "Špatně. ") + item.why;
          nextBtn.hidden = false;
        });
      });
    };

    nextBtn.addEventListener("click", () => {
      i += 1;
      ask();
    });
    restartBtn.addEventListener("click", () => {
      i = 0;
      score = 0;
      misses.length = 0;
      ask();
    });
    ask();
  });

  document.querySelectorAll("[data-tool=cli]").forEach((box) => {
    const log = box.querySelector("[data-log]");
    const help = box.querySelector("[data-help]");
    const form = box.querySelector("form");
    const input = box.querySelector("input[name=cmd]");
    const promptEl = box.querySelector("[data-prompt]");

    const ifaces = {
      "GigabitEthernet0/0": { ip: "192.168.1.1", mask: "255.255.255.0", up: true, admin: true },
      "GigabitEthernet0/1": { ip: "192.168.2.1", mask: "255.255.255.0", up: true, admin: true },
    };
    let mode = "user"; // user | enable | config | if
    let hostname = "R1";
    let currentIf = null;

    const prompt = () => {
      if (mode === "user") return hostname + ">";
      if (mode === "enable") return hostname + "#";
      if (mode === "config") return hostname + "(config)#";
      if (mode === "if") return hostname + "(config-if)#";
      return hostname + ">";
    };

    const say = (title, text) => {
      help.innerHTML = `<strong>${title}</strong><p>${text}</p>`;
    };

    const write = (line) => {
      log.textContent += line + "\n";
      log.scrollTop = log.scrollHeight;
    };

    const printBrief = () => {
      write("Interface              IP-Address      OK? Method Status                Protocol");
      Object.keys(ifaces).forEach((name) => {
        const i = ifaces[name];
        const status = i.admin ? (i.up ? "up" : "down") : "administratively down";
        const proto = i.admin && i.up ? "up" : "down";
        write(name.padEnd(22) + (i.ip || "unassigned").padEnd(16) + "YES manual " + status.padEnd(22) + proto);
      });
    };

    const run = (raw) => {
      const cmd = raw.trim().replace(/\s+/g, " ");
      const low = cmd.toLowerCase();
      write(prompt() + " " + cmd);
      promptEl.textContent = prompt();

      if (!cmd) return;

      if (low === "help" || low === "?") {
        write("Základní příkazy:");
        write("  enable");
        write("  show ip interface brief");
        write("  show ip route");
        write("  ping 192.168.2.20");
        write("  configure terminal");
        write("  interface GigabitEthernet0/0");
        write("  ip address 192.168.1.1 255.255.255.0");
        write("  no shutdown / shutdown");
        write("  end / exit");
        write("  hostname R1");
        say("Help", "Tohle je tahák příkazů. Zkus nejdřív enable a pak show ip interface brief.");
        return;
      }

      if (low === "enable" || low === "en") {
        mode = "enable";
        say("Enable", "Teď jsi v privilegovaném módu (#). Odtud jdeš do konfigurace.");
        return;
      }

      if (low === "exit") {
        if (mode === "if") mode = "config";
        else if (mode === "config") mode = "enable";
        else if (mode === "enable") mode = "user";
        say("Exit", "O krok zpět.");
        return;
      }

      if (low === "end") {
        mode = "enable";
        say("End", "Vyskakuješ rovnou do enable módu.");
        return;
      }

      if (low.startsWith("hostname ") && (mode === "config")) {
        hostname = cmd.split(" ")[1] || hostname;
        say("Hostname", "Jméno routeru je teď " + hostname + ".");
        return;
      }

      if ((low === "configure terminal" || low === "conf t" || low === "config t")) {
        if (mode === "user") {
          write("% Please enable first.");
          say("Nejdřív enable", "Bez enable do konfigurace nepůjdeš.");
          return;
        }
        mode = "config";
        say("Config", "Globální konfigurace. Odtud nastavuješ hostname a porty.");
        return;
      }

      if (low.startsWith("interface ") && (mode === "config" || mode === "if")) {
        const name = cmd.split(" ").slice(1).join(" ");
        if (!ifaces[name]) {
          write("% Invalid input detected.");
          say("Špatný port", "Zkus přesně: interface GigabitEthernet0/0");
          return;
        }
        currentIf = name;
        mode = "if";
        say("Interface", "Jsi na portu " + name + ". Teď ip address ... a no shutdown.");
        return;
      }

      if (low.startsWith("ip address ") && mode === "if" && currentIf) {
        const parts = cmd.split(" ");
        if (parts.length < 4) {
          write("% Incomplete command.");
          return;
        }
        ifaces[currentIf].ip = parts[2];
        ifaces[currentIf].mask = parts[3];
        say("IP na portu", "Port " + currentIf + " má teď " + parts[2] + " " + parts[3] + ".");
        return;
      }

      if ((low === "no shutdown" || low === "no shut") && mode === "if" && currentIf) {
        ifaces[currentIf].admin = true;
        ifaces[currentIf].up = true;
        say("no shutdown", "Port zapnutý. Tohle lidi zapomínají nejvíc.");
        return;
      }

      if ((low === "shutdown" || low === "shut") && mode === "if" && currentIf) {
        ifaces[currentIf].admin = false;
        ifaces[currentIf].up = false;
        say("shutdown", "Port vypnutý. Bude administratively down.");
        return;
      }

      if (low === "show ip interface brief" || low === "sh ip int br" || low === "show ip int brief") {
        if (mode === "user") {
          write("% Invalid input detected at '^' marker.");
          say("Nejdřív enable", "Tenhle show chce privilegovaný mód. Napiš enable.");
          return;
        }
        printBrief();
        say("show ip interface brief", "Hledej up/up. Když je administratively down, chybí no shutdown.");
        return;
      }

      if (low === "show ip route" || low === "sh ip route") {
        if (mode === "user") {
          write("% Invalid input detected at '^' marker.");
          say("Nejdřív enable", "Napiš enable a zkus znovu.");
          return;
        }
        write("Codes: C - connected, S - static");
        write("C    192.168.1.0/24 is directly connected, GigabitEthernet0/0");
        write("C    192.168.2.0/24 is directly connected, GigabitEthernet0/1");
        say("show ip route", "Connected sítě router zná sám, protože na nich má IP.");
        return;
      }

      if (low.startsWith("ping ")) {
        const target = cmd.split(" ")[1];
        const known = {
          "192.168.1.1": true,
          "192.168.2.1": true,
          "192.168.1.10": true,
          "192.168.2.20": true,
        };
        if (!known[target]) {
          write("Sending 5, 100-byte ICMP Echos ...");
          write(".....");
          write("Success rate is 0 percent (0/5)");
          say("Ping fail", "Tahle IP v našem labu není. Zkus 192.168.2.20");
          return;
        }
        const g0 = ifaces["GigabitEthernet0/0"];
        const g1 = ifaces["GigabitEthernet0/1"];
        if (!g0.admin || !g1.admin) {
          write("Sending 5, 100-byte ICMP Echos ...");
          write(".....");
          write("Success rate is 0 percent (0/5)");
          say("Port down", "Některý port je vypnutý. Zapni ho: conf t → interface ... → no shutdown.");
          return;
        }
        write("Type escape sequence to abort.");
        write("Sending 5, 100-byte ICMP Echos to " + target + ", timeout is 2 seconds:");
        write("!!!!!");
        write("Success rate is 100 percent (5/5), round-trip min/avg/max = 1/1/4 ms");
        say("Ping OK", "Cíl odpovídá. V reálu bys stejně ověřil i cestu přes bránu.");
        return;
      }

      write("% Unknown command. Napiš help");
      say("Neznámý příkaz", "Tenhle trenažér umí základní CCNA příkazy. Zkus help.");
    };

    write("Cisco IOS Simulation — napiš help");
    write("");
    promptEl.textContent = prompt();

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const val = input.value;
      input.value = "";
      run(val);
      promptEl.textContent = prompt();
    });

    box.querySelectorAll("[data-fill]").forEach((btn) => {
      btn.addEventListener("click", () => {
        input.value = btn.dataset.fill;
        input.focus();
      });
    });
  });

})();
