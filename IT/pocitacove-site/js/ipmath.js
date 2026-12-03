(function (root) {
  "use strict";

  function parseIPv4(input) {
    if (typeof input !== "string") return null;
    const parts = input.trim().split(".");
    if (parts.length !== 4) return null;
    let value = 0;
    for (const part of parts) {
      if (!/^\d{1,3}$/.test(part)) return null;
      const octet = Number(part);
      if (octet > 255) return null;
      value = value * 256 + octet;
    }
    return value >>> 0;
  }

  function formatIPv4(value) {
    const n = value >>> 0;
    return [24, 16, 8, 0].map((shift) => (n >>> shift) & 255).join(".");
  }

  function bitsOf(value) {
    return (value >>> 0).toString(2).padStart(32, "0");
  }

  function maskFromPrefix(prefix) {
    if (prefix <= 0) return 0;
    if (prefix >= 32) return 0xffffffff;
    return ((-1 << (32 - prefix)) >>> 0);
  }

  function kindOf(ip) {
    const a = (ip >>> 24) & 255;
    const b = (ip >>> 16) & 255;
    if (ip === 0xffffffff) return "omezený broadcast";
    if (a === 0) return "neurčená (0.0.0.0)";
    if (a === 127) return "loopback (smyčka v tom samém počítači)";
    if (a === 10) return "soukromá";
    if (a === 172 && b >= 16 && b <= 31) return "soukromá";
    if (a === 192 && b === 168) return "soukromá";
    if (a === 169 && b === 254) return "link-local (APIPA, DHCP nejspíš selhalo)";
    if (a >= 224 && a <= 239) return "multicast";
    if (a >= 240) return "rezervovaná";
    return "veřejná";
  }

  function classfulOf(ip) {
    const a = (ip >>> 24) & 255;
    if (a >= 1 && a <= 126) return { name: "A", classic: 8 };
    if (a >= 128 && a <= 191) return { name: "B", classic: 16 };
    if (a >= 192 && a <= 223) return { name: "C", classic: 24 };
    if (a === 127) return { name: "loopback", classic: 8 };
    if (a >= 224 && a <= 239) return { name: "D (multicast)", classic: null };
    return { name: "E (rezervovaná)", classic: null };
  }

  function analyze(ipText, prefix) {
    const ip = parseIPv4(ipText);
    const p = Number(prefix);
    if (ip === null) {
      return { ok: false, error: "Tohle není IPv4 adresa. Chci čtyři čísla od 0 do 255, třeba 192.168.1.10." };
    }
    if (!Number.isInteger(p) || p < 0 || p > 32) {
      return { ok: false, error: "Prefix (číslo za lomítkem) musí být celé číslo od 0 do 32." };
    }

    const mask = maskFromPrefix(p);
    const wildcard = (~mask) >>> 0;
    const network = (ip & mask) >>> 0;
    const broadcast = (network | wildcard) >>> 0;
    const hostBits = 32 - p;
    const total = hostBits >= 31 ? (p === 32 ? 1 : 2) : 2 ** hostBits;

    let usable;
    let first = null;
    let last = null;
    let special = null;

    if (p === 32) {
      special = "host";
      usable = 1;
      first = ip;
      last = ip;
    } else if (p === 31) {
      special = "p2p";
      usable = 2;
      first = network;
      last = broadcast;
    } else {
      usable = total - 2;
      first = network + 1;
      last = broadcast - 1;
    }

    const classic = classfulOf(ip);

    return {
      ok: true,
      ip: formatIPv4(ip),
      ipInt: ip,
      prefix: p,
      mask: formatIPv4(mask),
      wildcard: formatIPv4(wildcard),
      network: formatIPv4(network),
      broadcast: p >= 31 ? null : formatIPv4(broadcast),
      first: formatIPv4(first),
      last: formatIPv4(last),
      total,
      usable,
      special,
      kind: kindOf(ip),
      classful: classic.name,
      classfulPrefix: classic.classic,
      bits: bitsOf(ip),
      maskBits: bitsOf(mask),
      hostBits,
      sameSubnet(otherText) {
        const other = parseIPv4(otherText);
        if (other === null) return null;
        return (other & mask) >>> 0 === network;
      },
    };
  }

  const api = { parseIPv4, formatIPv4, bitsOf, maskFromPrefix, analyze };
  root.IPMath = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
