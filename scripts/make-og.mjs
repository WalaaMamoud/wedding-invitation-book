// صورة Open Graph (1200×630) لمعاينة الواتساب: آخر لقطة من فيديو البداية (البجع عاملين قلب) + الاسمين
import sharp from "sharp";
import path from "node:path";

const W = 1200, H = 630;
const bg = await sharp(path.resolve("assets-src/hero-last.png"))
  .resize({ width: W, height: H, fit: "cover", position: "bottom" }) // البجع تحت والسما فوق للكتابة
  .toBuffer();

const overlay = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs>
    <radialGradient id="g" cx="50%" cy="45%" r="45%">
      <stop offset="0" stop-color="#fbf5e6" stop-opacity="0.92"/>
      <stop offset="0.7" stop-color="#fbf5e6" stop-opacity="0.55"/>
      <stop offset="1" stop-color="#fbf5e6" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <ellipse cx="600" cy="140" rx="470" ry="150" fill="url(#g)"/>
  <text x="600" y="140" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-style="italic" font-size="104" fill="#3c481b">Ahmed &amp; Sara</text>
  <line x1="470" y1="172" x2="560" y2="172" stroke="#b38f45" stroke-width="2"/>
  <path d="M600 160 L610 172 L600 184 L590 172 Z" fill="#b38f45"/>
  <line x1="640" y1="172" x2="730" y2="172" stroke="#b38f45" stroke-width="2"/>
  <text x="600" y="228" text-anchor="middle" font-family="Georgia, serif" font-size="40" letter-spacing="6" fill="#4d4137">12 . 03 . 2027</text>
</svg>`;

await sharp(bg)
  .composite([{ input: Buffer.from(overlay) }])
  .jpeg({ quality: 84, mozjpeg: true })
  .toFile(path.resolve("public/og.jpg"));
console.log("public/og.jpg ready");
