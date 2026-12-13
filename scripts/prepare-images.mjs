// يجهّز الصور الأصلية من assets-src إلى public/images:
// - الغلاف: يقص الحواف الرمادية ويعكس الصورة أفقياً (فتح عربي من اليمين)
// - التقويم: يغطي الشهر والأرقام والقلب القديم بلون الورق
// - الباقي: ضغط WebP
import sharp from "sharp";
import path from "node:path";

const SRC = path.resolve("assets-src");
const OUT = path.resolve("public/images");

async function trimGrey(file) {
  const img = sharp(path.join(SRC, file));
  const { data, info } = await img.clone().raw().removeAlpha().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const isGrey = (r, g, b) => Math.abs(r - g) < 8 && Math.abs(g - b) < 8 && r < 160;
  const rowGrey = (y) => {
    let n = 0;
    for (let x = 0; x < w; x += 4) {
      const i = (y * w + x) * 3;
      if (isGrey(data[i], data[i + 1], data[i + 2])) n++;
    }
    return n / (w / 4) > 0.6;
  };
  const colGrey = (x, y0, y1) => {
    let n = 0;
    for (let y = y0; y < y1; y += 4) {
      const i = (y * w + x) * 3;
      if (isGrey(data[i], data[i + 1], data[i + 2])) n++;
    }
    return n / ((y1 - y0) / 4) > 0.6;
  };
  let top = 0, bottom = h - 1;
  while (top < h && rowGrey(top)) top++;
  while (bottom > top && rowGrey(bottom)) bottom--;
  let left = 0, right = w - 1;
  while (left < w && colGrey(left, top, bottom)) left++;
  while (right > left && colGrey(right, top, bottom)) right--;
  // هامش أمان صغير يشيل أي بقايا رمادي على الحافة
  const pad = 6;
  return { left: left + pad, top: top + pad, width: right - left - pad * 2, height: bottom - top - pad * 2, w, h };
}

async function cover() {
  const box = await trimGrey("cover.png");
  console.log("cover crop", box);
  await sharp(path.join(SRC, "cover.png"))
    .extract({ left: box.left, top: box.top, width: box.width, height: box.height })
    .flop()
    .resize({ width: 1080, withoutEnlargement: true })
    .webp({ quality: 82 })
    .toFile(path.join(OUT, "cover.webp"));
}

async function calendar() {
  const file = path.join(SRC, "calendar.jpg");
  const meta = await sharp(file).metadata();
  const { data } = await sharp(file).raw().toBuffer({ resolveWithObject: true });
  const ch = meta.channels;
  const sample = (x0, y0, x1, y1) => {
    let r = 0, g = 0, b = 0, n = 0;
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const i = (y * meta.width + x) * ch;
      r += data[i]; g += data[i + 1]; b += data[i + 2]; n++;
    }
    return `rgb(${Math.round(r / n)},${Math.round(g / n)},${Math.round(b / n)})`;
  };
  // مناطق متقاسة على صورة 735×985
  const paper = sample(330, 296, 400, 312);
  const title = { x: 130, y: 128, w: 475, h: 100 };
  const grid = { x: 70, y: 312, w: 600, h: 372 };
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${meta.width}" height="${meta.height}">
    <defs><filter id="s" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="4"/></filter></defs>
    <rect x="${title.x}" y="${title.y}" width="${title.w}" height="${title.h}" rx="16" fill="${paper}" filter="url(#s)"/>
    <rect x="${grid.x}" y="${grid.y}" width="${grid.w}" height="${grid.h}" rx="16" fill="${paper}" filter="url(#s)"/>
  </svg>`;
  console.log("calendar paper", paper, meta.width, meta.height);
  const covered = await sharp(file)
    .composite([{ input: Buffer.from(svg), top: 0, left: 0 }])
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  // نشيل خلفية الصورة اللي برا الكارت: flood fill من الأطراف بلون الخلفية
  const { data: px, info } = covered;
  const W = info.width, H = info.height, C = info.channels;
  const at = (x, y) => (y * W + x) * C;
  const bgc = [px[at(4, 4)], px[at(4, 4) + 1], px[at(4, 4) + 2]];
  const near = (i, tol) => Math.abs(px[i] - bgc[0]) + Math.abs(px[i + 1] - bgc[1]) + Math.abs(px[i + 2] - bgc[2]) <= tol;
  const outside = new Uint8Array(W * H);
  // بنكمّل الملء طول ما البكسل قريب من جاره (الخلفية فيها تدرّج خفيف)، ونقف عند حافة الكارت
  const diff = (i, j) => Math.abs(px[i] - px[j]) + Math.abs(px[i + 1] - px[j + 1]) + Math.abs(px[i + 2] - px[j + 2]);
  const stack = [];
  for (let x = 0; x < W; x++) stack.push([x, 0, -1], [x, H - 1, -1]);
  for (let y = 0; y < H; y++) stack.push([0, y, -1], [W - 1, y, -1]);
  while (stack.length) {
    const [x, y, from] = stack.pop();
    if (x < 0 || y < 0 || x >= W || y >= H) continue;
    const k = y * W + x;
    if (outside[k]) continue;
    const i = at(x, y);
    if (!near(i, 48)) continue;
    if (from >= 0 && diff(i, from) > 5) continue;
    outside[k] = 1;
    stack.push([x + 1, y, i], [x - 1, y, i], [x, y + 1, i], [x, y - 1, i]);
  }
  console.log("outside px", outside.reduce((a, b) => a + b, 0), "of", W * H);
  const rgba = Buffer.alloc(W * H * 4);
  for (let k = 0; k < W * H; k++) {
    rgba[k * 4] = px[k * C]; rgba[k * 4 + 1] = px[k * C + 1]; rgba[k * 4 + 2] = px[k * C + 2];
    rgba[k * 4 + 3] = outside[k] ? 0 : 255;
  }
  // تنعيم حافة الألفا: أي بكسل جوه جنب بكسل برا ياخد نص شفافية
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const k = y * W + x;
    if (!outside[k] && (outside[k - 1] || outside[k + 1] || outside[k - W] || outside[k + W])) rgba[k * 4 + 3] = 140;
  }
  await sharp(rgba, { raw: { width: W, height: H, channels: 4 } })
    .webp({ quality: 86, alphaQuality: 90 })
    .toFile(path.join(OUT, "calendar-card.webp"));
  console.log("calendar bg", bgc);
}

async function plain(name, out, width = 1080) {
  await sharp(path.join(SRC, name))
    .resize({ width, withoutEnlargement: true })
    .webp({ quality: 80 })
    .toFile(path.join(OUT, out));
}

await cover();
await calendar();
await plain("swans.png", "swans.webp");
await plain("verse.png", "verse.webp");
await plain("venue.png", "venue.webp");
for (const f of ["cover.webp", "calendar-card.webp", "swans.webp", "verse.webp", "venue.webp"]) {
  const m = await sharp(path.join(OUT, f)).metadata();
  console.log(f, m.width, "x", m.height);
}
