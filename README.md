# Lilium QR Cards

A Firefox toolbar popup for creating **contact cards (vCard)** and **Wi-Fi access cards** from fields you enter. It does not read websites, access tabs, send data across the network, or keep a history.

## How it works

- **Contact card:** enter a name and optionally add a phone number and email. The QR encodes a vCard, not a link to a web service.
- **Wi-Fi:** enter the network name and a WPA/WPA2 passphrase or select an open network. Password input is masked. Generating a QR clears the typed password; the QR itself contains it until cleared, edited or closed.
- Anyone who scans or photographs a Wi-Fi QR can read the credentials. Only share networks you control or have permission to share.
- No account, analytics, advertising, site permissions, clipboard access or data collection.

## Build and review

No npm dependencies or compilation are needed for extension packaging:

```sh
node --test tests/payload.test.mjs
(cd extension && zip -q -r ../lilium-qr-cards-1.0.0.zip .)
```

The ZIP's root contains `manifest.json`. To try it temporarily in Firefox 142+, open `about:debugging#/runtime/this-firefox`, select **Load Temporary Add-on**, and choose `extension/manifest.json`. Optionally run `web-ext lint --source-dir extension`. The complete readable encoder ships in the extension, with provenance under [third_party](third_party/README.md).

## Origins and license

Adapted from [Offline QR Code Generator](https://github.com/rugk/offline-qr-code), upstream commit `543e91d1b1545b38d501a5b3fa90abbe1467314c`. This edition replaces the URL/text and page/context-menu workflows with dedicated contact/Wi-Fi cards and retains the QR encoder used by the original project and replaces its SVG wrapper. The new interface, icon, manifest, and card serializers are provided by Lilium Labs. Original notices are retained in [LICENSE.md](LICENSE.md). This is not affiliated with the original extension or Mozilla.

## Optional test dependencies

Run `npm install --no-save jsdom jsqr` and then `node --test tests/popup.cjs` for a headless DOM test with independent QR decoding. It does not launch Firefox and is not a replacement for manual Firefox QA or Android scanner QA.
