// بيشيل الخلفية البيضا من رسمة العريس والعروسة (ألوان مائية على ورق أبيض)
// الفكرة: نبدأ من أطراف الصورة ونمشي على كل البيكسلات البيضا المتوصلة ببعض (flood fill)،
// فالأبيض اللي جوه الرسمة نفسها (زي الفستان) مايتشالش، وبعدين نعمل حرف ناعم للقص.
import sharp from "sharp";
import path from "node:path";

const SRC = path.resolve("assets-src/couple-watercolor.jpg");
const OUT = path.resolve("public/images/couple-watercolor.webp");

const { data, info } = await sharp(SRC).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const { width: W, height: H } = info;
const isBg = (i) => {
  const r = data[i * 4], g = data[i * 4 + 1], b = data[i * 4 + 2];
  const mn = Math.min(r, g, b), mx = Math.max(r, g, b);
  return mn >= 234 && mx - mn <= 16;
};

const bg = new Uint8Array(W * H);
const stack = [];
for (let x = 0; x < W; x++) stack.push(x, (H - 1) * W + x);
for (let y = 0; y < H; y++) stack.push(y * W, y * W + W - 1);
while (stack.length) {
  const p = stack.pop();
  if (bg[p] || !isBg(p)) continue;
  bg[p] = 1;
  const x = p % W, y = (p / W) | 0;
  if (x > 0) stack.push(p - 1);
  if (x < W - 1) stack.push(p + 1);
  if (y > 0) stack.push(p - W);
  if (y < H - 1) stack.push(p + W);
}

// ماسك: 255 للرسمة و0 للخلفية، وبعدين blur خفيف علشان الحرف يبقى ناعم زي الألوان المائية
const mask = Buffer.alloc(W * H);
// كمان الأبيض الصافي اللي محبوس بين الورق (مش متوصل بالأطراف). الفستان كريمي فمش هيتأثر
const pureWhite = (p) => {
  const r = data[p * 4], g = data[p * 4 + 1], b = data[p * 4 + 2];
  return Math.min(r, g, b) >= 246 && Math.max(r, g, b) - Math.min(r, g, b) <= 8;
};
for (let p = 0; p < W * H; p++) mask[p] = bg[p] || pureWhite(p) ? 0 : 255;
const soft = await sharp(mask, { raw: { width: W, height: H, channels: 1 } }).blur(1.4).extractChannel(0).raw().toBuffer();
if (info.channels !== 4 || soft.length !== W * H) throw new Error(`unexpected channels ${info.channels} / ${soft.length}`);

// الأبيض اللي على الحرف بالظبط بيبقى نص شفاف كمان (علشان مايبانش خط أبيض حوالين الرسمة)
for (let p = 0; p < W * H; p++) {
  let a = soft[p];
  if (a < 255) {
    const mn = Math.min(data[p * 4], data[p * 4 + 1], data[p * 4 + 2]);
    if (mn > 225) a = Math.round(a * Math.max(0, (255 - mn) / 30));
  }
  data[p * 4 + 3] = a;
}

await sharp(data, { raw: { width: W, height: H, channels: 4 } })
  .trim({ threshold: 1 })
  .resize({ width: 800, withoutEnlargement: true })
  .webp({ quality: 85, alphaQuality: 90 })
  .toFile(OUT);
const m = await sharp(OUT).metadata();
console.log("couple-watercolor.webp", m.width, "x", m.height, "alpha:", m.hasAlpha, "bg pixels:", bg.reduce((a, b) => a + b, 0), "/", W * H);
