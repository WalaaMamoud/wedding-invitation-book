// يجهّز الصور الأصلية من assets-src إلى public/images:
// - التقويم: يغطي الشهر والأرقام والقلب القديم بلون الورق
// - الباقي: ضغط WebP
import sharp from "sharp";
import path from "node:path";

const SRC = path.resolve("assets-src");
const OUT = path.resolve("public/images");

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

async function plain(name, out, width = 1080, quality = 80) {
  await sharp(path.join(SRC, name))
    .resize({ width, withoutEnlargement: true })
    .webp({ quality })
    .toFile(path.join(OUT, out));
}

await calendar();
await plain("invite-couple.png", "invite-couple.webp", 1080, 88);
// صفحة الختام: الكوبري والبجع بس، من غير الكلام اللي كان مكتوب على الصورة فوق وتحت
await sharp(path.join(SRC, "closing-src.png"))
  .extract({ left: 0, top: 1000, width: 780, height: 895 })
  .webp({ quality: 84 })
  .toFile(path.join(OUT, "closing-bridge.webp"));
// رسمة القاعة لصفحة الـ Location (خلفيتها بيضا وبتختفي بـ mix-blend-multiply)
await plain("venue-building.png", "venue-building.webp", 1200, 84);
// صور صفحة الألبوم: كلها بنسبة 3:4 علشان الشبكة تبقى متساوية
for (const i of [1, 2, 3, 4]) {
  await sharp(path.join(SRC, `gallery-${i}.jpg`))
    .resize({ width: 720, height: 960, fit: "cover", position: "attention" })
    .webp({ quality: 82 })
    .toFile(path.join(OUT, `gallery-${i}.webp`));
}
// أول وآخر لقطة من فيديو البداية (بتطلع بـ scripts/make-video.mjs)
await sharp(path.join(SRC, "hero-first.png")).webp({ quality: 80 }).toFile(path.join(OUT, "hero-first.webp"));
await sharp(path.join(SRC, "hero-last.png")).webp({ quality: 82 }).toFile(path.join(OUT, "hero-last.webp"));
for (const f of ["calendar-card.webp", "invite-couple.webp", "venue-building.webp", "closing-bridge.webp", "hero-first.webp", "hero-last.webp", "gallery-1.webp", "gallery-2.webp", "gallery-3.webp", "gallery-4.webp"]) {
  const m = await sharp(path.join(OUT, f)).metadata();
  console.log(f, m.width, "x", m.height);
}
