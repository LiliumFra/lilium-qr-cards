const utf8 = new TextEncoder();
const bytes = (s) => utf8.encode(s).length;
const string = (value) => String(value ?? "");
const text = (value) => string(value).trim();
const vEscape = (value) => value.replaceAll("\\", "\\\\").replace(/\r\n|[\r\n]/g, "\\n").replaceAll(",", "\\,").replaceAll(";", "\\;");
const wifiEscape = (value) => value.replace(/[\\;,:"]/g, "\\$&");

function field(value, limit) {
  if (/[\u0000-\u001f\u007f]/u.test(value) || bytes(value) > limit) {
    throw new Error("A field contains unsupported characters or is too long.");
  }
  return value;
}

// Fold without slicing Unicode characters or counting UTF-16 code units.
function vLine(line) {
  let out = "", count = 0;
  for (const c of line) {
    const size = bytes(c);
    if (count + size > 75) { out += "\r\n "; count = 1; }
    out += c;
    count += size;
  }
  return out;
}

export function contactCard(input) {
  const given = vEscape(field(text(input.given), 100));
  const family = vEscape(field(text(input.family), 100));
  const phone = field(text(input.phone), 32);
  const email = field(text(input.email), 100);
  if (!given) throw new Error("Enter a given name.");
  if (phone && (!/^[+\d .()-]+$/.test(phone) || !/\d/.test(phone))) throw new Error("Enter a valid phone number.");
  if (email && !/^[^\s@]+@[^\s@]+$/.test(email)) throw new Error("Enter a valid email address.");
  const lines = ["BEGIN:VCARD", "VERSION:3.0", `N:${family};${given};;;`, `FN:${[given,family].filter(Boolean).join(" ")}`];
  if (phone) lines.push(`TEL;TYPE=VOICE:${phone}`);
  if (email) lines.push(`EMAIL;TYPE=INTERNET:${vEscape(email)}`);
  return lines.concat("END:VCARD", "").map(vLine).join("\r\n");
}

export function wifiCard(input) {
  const ssid = field(string(input.ssid), 32);
  const security = input.security;
  if (!ssid) throw new Error("Enter a network name.");
  if (!["WPA","nopass"].includes(security)) throw new Error("Choose a supported security option.");
  let credential = "";
  if (security === "WPA") {
    const secret = field(string(input.password), 64);
    if (!/^[0-9a-f]{64}$/i.test(secret) && (bytes(secret) < 8 || bytes(secret) > 63)) {
      throw new Error("Use an 8–63 byte passphrase or a 64-character hexadecimal key.");
    }
    credential = `P:${wifiEscape(secret)};`;
  }
  return `WIFI:T:${security};S:${wifiEscape(ssid)};${credential}${input.hidden ? "H:true;" : ""};`;
}
