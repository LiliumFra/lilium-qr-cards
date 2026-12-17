# QR encoder provenance

- [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator), 1.4.4, MIT.
- The original Offline QR Code Generator used kjua-svg 1.10.0, whose [upstream dependency lock](https://github.com/werthdavid/kjua/blob/5b7a61583bfc1d6faf4ec13c056c0670e3a3c4fb/package-lock.json) pins this encoder.
- Only the readable, unmodified `qrcode.js` from the [pinned npm tarball](https://registry.npmjs.org/qrcode-generator/-/qrcode-generator-1.4.4.tgz) ships. SHA-256: `18ae399f81182bc9de916e9c77b195df20cc58d6f2d55a62b085a299f1bf1780`.
- No remote scripts, minification or build steps. The extension builds its SVG from the QR matrix using DOM APIs.
