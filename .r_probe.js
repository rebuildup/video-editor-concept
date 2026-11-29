const fs = require("fs");
const zlib = require("zlib");
const SRC = "/var/folders/1l/fmlzfnk57zndv1pxwwkw6xrc0000gn/T/tmp.PQv26PaxGg/app-composite.png";
const OUT = "/Users/rebui/work/strata-wt2/";
const buf = fs.readFileSync(SRC);

let pos = 8;
let idat = [];
let w = 0, h = 0, bitDepth = 0, colorType = 0;
while (pos < buf.length) {
  const len = buf.readUInt32BE(pos);
  const type = buf.toString("ascii", pos + 4, pos + 8);
  const data = buf.subarray(pos + 8, pos + 8 + len);
  if (type === "IHDR") {
    w = data.readUInt32BE(0); h = data.readUInt32BE(4);
    bitDepth = data[8]; colorType = data[9];
  } else if (type === "IDAT") idat.push(data);
  else if (type === "IEND") break;
  pos += 12 + len;
}
console.log("size", w, h, "bitDepth", bitDepth, "colorType", colorType);

const raw = zlib.inflateSync(Buffer.concat(idat));
const channels = colorType === 6 ? 4 : colorType === 2 ? 3 : colorType === 0 ? 1 : 4;
const bpp = channels * (bitDepth / 8);
const stride = w * bpp;
const out = Buffer.alloc(h * stride);
let rp = 0;
for (let y = 0; y < h; y++) {
  const ft = raw[rp++];
  const line = raw.subarray(rp, rp + stride); rp += stride;
  const o = y * stride;
  const prev = o - stride;
  for (let x = 0; x < stride; x++) {
    const a = x >= bpp ? out[o + x - bpp] : 0;
    const b = y > 0 ? out[prev + x] : 0;
    const c = (x >= bpp && y > 0) ? out[prev + x - bpp] : 0;
    let v = line[x];
    if (ft === 1) v += a;
    else if (ft === 2) v += b;
    else if (ft === 3) v += (a + b) >> 1;
    else if (ft === 4) {
      const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
      v += (pa <= pb && pa <= pc) ? a : (pb <= pc ? b : c);
    }
    out[o + x] = v & 0xff;
  }
}

function crc32(b) {
  let c, table = crc32.t;
  if (!table) {
    table = crc32.t = new Int32Array(256);
    for (let n = 0; n < 256; n++) { c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; table[n] = c; }
  }
  let crc = -1;
  for (let i = 0; i < b.length; i++) crc = (crc >>> 8) ^ table[(crc ^ b[i]) & 0xff];
  return (crc ^ -1) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
function writeCrop(name, x0, y0, x1, y1, scale) {
  const cw = x1 - x0, ch = y1 - y0;
  const ow = Math.round(cw * scale), oh = Math.round(ch * scale);
  const rows = [];
  for (let y = 0; y < oh; y++) {
    const sy = y0 + Math.floor(y / scale);
    const r = Buffer.alloc(1 + ow * 3);
    r[0] = 0;
    for (let x = 0; x < ow; x++) {
      const sx = x0 + Math.floor(x / scale);
      const si = sy * stride + sx * bpp;
      r[1 + x * 3] = out[si]; r[2 + x * 3] = out[si + 1]; r[3 + x * 3] = out[si + 2];
    }
    rows.push(r);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(ow, 0); ihdr.writeUInt32BE(oh, 4);
  ihdr[8] = 8; ihdr[9] = 2; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  const png = Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", ihdr),
    chunk("IDAT", zlib.deflateSync(Buffer.concat(rows))),
    chunk("IEND", Buffer.alloc(0)),
  ]);
  fs.writeFileSync(OUT + name, png);
  console.log("wrote", name, ow, oh);
}

writeCrop(".r_tlleft.png", 0, 600, 900, 940, 2);
writeCrop(".r_ruler.png", 200, 600, 1600, 700, 1.4);
writeCrop(".r_eff.png", 1280, 90, 1600, 470, 3);
writeCrop(".r_src.png", 1290, 130, 1600, 250, 6);
writeCrop(".r_proj.png", 0, 60, 290, 600, 2);
writeCrop(".r_top.png", 0, 0, 1600, 100, 1.5);
writeCrop(".r_viewer.png", 280, 95, 1280, 600, 1.3);
