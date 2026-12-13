// بيشيل الخلفية السودا والهالة البيضا من صورة الحمامتين والدبل
// - الأبيض الفاتح (الحمام والشريطة) بيفضل، والرمادي الغامق (الخلفية والهالة) بيختفي بالتدريج
// - الألوان المشبّعة (الدبل الدهب، المنقار، الرجلين) بتفضل كاملة
// - أي حتة جوه الرسمة اتشالت بالغلط (زي العين الغامقة) بترجع، لأنها مش متوصلة بأطراف الصورة
import sharp from "sharp";
import path from "node:path";

const SRC = path.resolve("assets-src/doves-rings.png");
const OUT = path.resolve("public/images/doves-rings.webp");

const { data, info } = await sharp(SRC).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const { width: W, height: H } = info;
const N = W * H;
const smooth = (e0, e1, x) => {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
};

const alpha = new Float32Array(N);
const sat = new Float32Array(N);
for (let p = 0; p < N; p++) {
  const r = data[p * 4], g = data[p * 4 + 1], b = data[p * 4 + 2];
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
  const lum = mx / 255;
  sat[p] = mx ? (mx - mn) / mx : 0;
  let a = smooth(0.7, 0.9, lum);
  // الدهب والرجلين مشبّعين أكتر بكتير من الهالة الدهبي اللي تحت الدبل
  if (mx > 70) a = Math.max(a, smooth(0.52, 0.66, sat[p]));
  alpha[p] = a;
}

// نرجّع الحتت اللي جوه الرسمة (مش متوصلة بأطراف الصورة)
const outside = new Uint8Array(N);
const stack = [];
for (let x = 0; x < W; x++) stack.push(x, (H - 1) * W + x);
for (let y = 0; y < H; y++) stack.push(y * W, y * W + W - 1);
while (stack.length) {
  const p = stack.pop();
  if (outside[p] || alpha[p] > 0.5) continue;
  outside[p] = 1;
  const x = p % W, y = (p / W) | 0;
  if (x > 0) stack.push(p - 1);
  if (x < W - 1) stack.push(p + 1);
  if (y > 0) stack.push(p - W);
  if (y < H - 1) stack.push(p + W);
}

// نملا بس الحتت الصغيرة (زي العين)؛ الحتت الكبيرة المحبوسة بين الجناح والشريطة دي خلفية
const fill = new Uint8Array(N);
const seen = new Uint8Array(N);
for (let s0 = 0; s0 < N; s0++) {
  if (seen[s0] || outside[s0] || alpha[s0] > 0.5) continue;
  const comp = [];
  const st = [s0];
  seen[s0] = 1;
  while (st.length) {
    const p = st.pop();
    comp.push(p);
    const x = p % W, y = (p / W) | 0;
    for (const q of [x > 0 ? p - 1 : -1, x < W - 1 ? p + 1 : -1, y > 0 ? p - W : -1, y < H - 1 ? p + W : -1]) {
      if (q >= 0 && !seen[q] && !outside[q] && alpha[q] <= 0.5) {
        seen[q] = 1;
        st.push(q);
      }
    }
  }
  if (comp.length < 1500) for (const p of comp) fill[p] = 1;
}

for (let p = 0; p < N; p++) {
  let a = alpha[p];
  if (fill[p]) a = 1; // حتة صغيرة جوه الرسمة
  // الحرف اللي نص شفاف ولونه رمادي (من الهالة): نخليه أبيض بدل رمادي علشان مايبانش وسخ على الخلفية الفاتحة
  if (a < 1 && sat[p] < 0.2) {
    for (let c = 0; c < 3; c++) data[p * 4 + c] = Math.min(255, Math.round(data[p * 4 + c] + (255 - data[p * 4 + c]) * (1 - a)));
  }
  data[p * 4 + 3] = Math.round(a * 255);
}

await sharp(data, { raw: { width: W, height: H, channels: 4 } })
  .trim({ threshold: 1 })
  .resize({ width: 900, withoutEnlargement: true })
  .webp({ quality: 86, alphaQuality: 92 })
  .toFile(OUT);
const m = await sharp(OUT).metadata();
console.log("doves-rings.webp", m.width, "x", m.height, "alpha:", m.hasAlpha);
