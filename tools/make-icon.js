// Рисует icon.png 180x180: поле с центральным кругом. Запуск: node tools/make-icon.js
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const S = 180;
const raw = Buffer.alloc((S * 3 + 1) * S);
for (let y = 0; y < S; y++) {
  for (let x = 0; x < S; x++) {
    const d = Math.hypot(x + 0.5 - S / 2, y + 0.5 - S / 2);
    let c = Math.floor(y / 30) % 2 ? [15, 92, 56] : [18, 105, 64];
    if (Math.abs(y + 0.5 - S / 2) < 3 || Math.abs(d - 52) < 4) c = [244, 248, 244];
    if (d < 30) c = [255, 208, 46];
    raw.set(c, y * (S * 3 + 1) + 1 + x * 3);
  }
}
const crc = buf => {
  let c = ~0;
  for (const b of buf) { c ^= b; for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1)); }
  return ~c >>> 0;
};
const chunk = (type, data) => {
  const body = Buffer.concat([Buffer.from(type), data]);
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const sum = Buffer.alloc(4); sum.writeUInt32BE(crc(body));
  return Buffer.concat([len, body, sum]);
};
const head = Buffer.alloc(13);
head.writeUInt32BE(S, 0); head.writeUInt32BE(S, 4); head[8] = 8; head[9] = 2;
fs.writeFileSync(path.join(__dirname, '..', 'icon.png'), Buffer.concat([
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
  chunk('IHDR', head), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0)),
]));
