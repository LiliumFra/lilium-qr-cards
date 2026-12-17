import { contactCard, wifiCard } from "./payload.mjs";
import { drawCard } from "./render.mjs";

const $ = (id) => document.getElementById(id);
const kind = $("kind"), form = $("card"), contact = $("contact"), wifi = $("wifi");
const password = form.elements.password, security = form.elements.security;
const output = $("result"), status = $("status"), qr = $("qr");

function discard() {
  output.hidden = true;
  qr.replaceChildren();
  status.textContent = "";
}

function sync() {
  const isWifi = kind.value === "wifi";
  contact.hidden = contact.disabled = isWifi;
  wifi.hidden = wifi.disabled = !isWifi;
  password.disabled = !isWifi || security.value !== "WPA";
  $("password-row").hidden = password.disabled;
  if (password.disabled) password.value = "";
}

kind.addEventListener("change", () => { form.reset(); sync(); discard(); });
form.addEventListener("reset", () => { discard(); queueMicrotask(sync); });
form.addEventListener("input", discard);
security.addEventListener("change", sync);
window.addEventListener("pagehide", () => { form.reset(); discard(); });
form.addEventListener("submit", (event) => {
  event.preventDefault();
  discard();
  const values = Object.fromEntries(new FormData(form));
  let payload;
  try {
    payload = kind.value === "wifi" ? wifiCard(values) : contactCard(values);
  } catch (error) {
    status.textContent = error.message;
    return;
  }
  try {
    const rendered = drawCard(payload);
    qr.append(rendered);
    output.hidden = false;
    status.textContent = "Ready to scan.";
  } catch {
    status.textContent = "Could not generate the QR card. Try shorter details.";
  } finally {
    password.value = "";
  }
});
sync();
