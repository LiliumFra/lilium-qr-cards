const ns = 'http://www.w3.org/2000/svg';

// The encoder emits a matrix only; user text never enters the DOM or attributes.
export function drawCard(text, document = globalThis.document, makeQr = globalThis.qrcode) {
  const code = makeQr(0, 'M');
  const previousEncoder = makeQr.stringToBytes;
  try {
    const encoder = new TextEncoder();
    makeQr.stringToBytes = value => Array.from(encoder.encode(value));
    code.addData(text, 'Byte');
    code.make();
  } finally {
    makeQr.stringToBytes = previousEncoder;
  }
  const count = code.getModuleCount(), margin = 4, total = count + 2 * margin;
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', `0 0 ${total} ${total}`);
  svg.setAttribute('shape-rendering','crispEdges');
  const background = document.createElementNS(ns, 'rect');
  background.setAttribute('width', total);
  background.setAttribute('height', total);
  background.setAttribute('fill', '#fff');
  const modules = document.createElementNS(ns, 'path');
  const cells = [];
  for (let row = 0; row < count; row++) {
    for (let col = 0; col < count; col++) {
      if (code.isDark(row, col)) cells.push(`M${col + margin} ${row + margin}h1v1h-1z`);
    }
  }
  modules.setAttribute('d', cells.join(''));
  modules.setAttribute('fill', '#111');
  svg.append(background, modules);
  return svg;
}
