// Optional UI and independent QR-decoding checks: install jsdom and jsqr via npm.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');
const jsQR = require('jsqr');
const load = (file) => readFileSync(path.join(__dirname,'../extension',file),'utf8');

function decode(svg) {
  assert.ok(svg);
  const modules = Number(svg.getAttribute('viewBox').split(' ')[2]);
  const scale = 6, side = modules * scale, rgba = new Uint8ClampedArray(side * side * 4).fill(255);
  const d = svg.querySelector('path').getAttribute('d');
  for (const [,x,y] of d.matchAll(/M(\d+) (\d+)h1v1h-1z/g)) {
    for (let dy=0;dy<scale;dy++) for (let dx=0;dx<scale;dx++) {
      const pixel = ((Number(y)*scale+dy)*side + Number(x)*scale+dx)*4;
      rgba.fill(0,pixel,pixel+3);
    }
  }
  return jsQR(rgba,side,side)?.data;
}

test('offline popup renders and independently decodes contact and Wi-Fi payloads', async () => {
  const { contactCard, wifiCard } = await import('../extension/payload.mjs');
  const { drawCard } = await import('../extension/render.mjs');
  const { window } = new JSDOM(load('index.html'), {runScripts:'outside-only'});
  const { document, Event } = window;
  window.eval(load('vendor/qrcode.js'));
  window.contactCard = contactCard;
  window.wifiCard = wifiCard;
  window.drawCard = (payload) => drawCard(payload,document,window.qrcode);
  window.eval(load('app.mjs').replace(/^import .*\n/gm,''));
  const el = (id) => document.getElementById(id);
  const field = (name) => el('card').elements[name];
  const change = (target) => target.dispatchEvent(new Event('change',{bubbles:true}));
  const submit = () => el('card').dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));
  const svg = () => el('qr').querySelector('svg');
  field('given').value='Ana'; field('family').value='Ríos';
  submit();
  assert.equal(decode(svg()), contactCard({given:'Ana',family:'Ríos'}));
  field('given').dispatchEvent(new Event('input',{bubbles:true}));
  assert.equal(svg(),null);
  el('kind').value='wifi'; change(el('kind'));
  assert.equal(field('given').value,'');
  assert.equal(field('password').getAttribute('type'),'password');
  field('ssid').value=' QA;Wifi '; field('password').value='Only fictional!';
  submit();
  assert.equal(decode(svg()), wifiCard({ssid:' QA;Wifi ',password:'Only fictional!',security:'WPA'}));
  assert.equal(field('password').value,'');
  assert.doesNotMatch(svg().outerHTML,/Only fictional|Wifi/);
  field('security').value='nopass'; change(field('security'));
  assert.equal(field('password').disabled,true);
  submit();
  assert.equal(decode(svg()), 'WIFI:T:nopass;S: QA\\;Wifi ;;');
  el('card').reset();
  assert.equal(svg(),null);
  assert.equal(field('ssid').value,'');
  window.close();
});
