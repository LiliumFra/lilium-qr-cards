import { test } from 'node:test';
import assert from 'node:assert/strict';
import { contactCard, wifiCard } from '../extension/payload.mjs';

test('vCard contact includes optional fields and CRLF boundaries', () => {
  assert.equal(contactCard({given:'Ana',family:'Ríos',email:'ana@example.test',phone:'+54 20'}),
    'BEGIN:VCARD\r\nVERSION:3.0\r\nN:Ríos;Ana;;;\r\nFN:Ana Ríos\r\nTEL;TYPE=VOICE:+54 20\r\nEMAIL;TYPE=INTERNET:ana@example.test\r\nEND:VCARD\r\n');
});
test('vCard escapes structured fields, omits absent fields, and blocks injection', () => {
  assert.match(contactCard({given:'A,B;C\\D'}), /FN:A\\,B\\;C\\\\D\r\n/);
  assert.doesNotMatch(contactCard({given:'Ana'}), /TEL|EMAIL/);
  assert.throws(() => contactCard({given:'Ana\nNOTE:not intended'}));
  assert.throws(() => contactCard({given:'',phone:'123'}));
});
test('vCard folds by bytes without dropping Unicode data', () => {
  const name = 'é'.repeat(38);
  const card = contactCard({given: name});
  for (const line of card.split('\r\n')) assert.ok(Buffer.byteLength(line) <= 75);
  assert.ok(card.replaceAll('\r\n ', '').includes('FN:' + name));
});
test('Wi-Fi escaping preserves leading/trailing spaces and hidden state', () => {
  assert.equal(wifiCard({ssid:' A;B ',security:'WPA',password:'samp;le:pw',hidden:true}),
    'WIFI:T:WPA;S: A\\;B ;P:samp\\;le\\:pw;H:true;;');
});
test('open Wi-Fi never serializes supplied credentials', () => {
  assert.equal(wifiCard({ssid:'Guest',security:'nopass',password:'should not appear'}),'WIFI:T:nopass;S:Guest;;');
});
test('invalid Wi-Fi security, SSID bytes, controls and passphrases are rejected', () => {
  assert.throws(() => wifiCard({ssid:'Guest',security:'WEP'}));
  assert.throws(() => wifiCard({ssid:'é'.repeat(17),security:'nopass'}));
  assert.throws(() => wifiCard({ssid:'Guest\0',security:'nopass'}));
  assert.throws(() => wifiCard({ssid:'Guest',security:'WPA',password:'short'}));
  assert.ok(wifiCard({ssid:'Guest',security:'WPA',password:'a'.repeat(64)}));
});
