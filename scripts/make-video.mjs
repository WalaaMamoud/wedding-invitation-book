// يضغط فيديو البداية للموبايل ويطلّع أول وآخر لقطة منه.
// محتاج ffmpeg: npm i -D ffmpeg-static (أو ffmpeg متسطّب على الجهاز)
//   node scripts/make-video.mjs
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
let ff = "ffmpeg";
try { ff = require("ffmpeg-static"); } catch {}

const SRC = "assets-src/hero-original.mp4";
const run = (args) => execFileSync(ff, ["-hide_banner", "-loglevel", "error", "-y", ...args], { stdio: "inherit" });

// H.264 بدون صوت، faststart علشان يبدأ يشتغل قبل ما يتحمّل كله
run(["-i", SRC, "-an", "-c:v", "libx264", "-preset", "slow", "-crf", "26", "-pix_fmt", "yuv420p", "-profile:v", "high", "-movflags", "+faststart", "public/videos/hero.mp4"]);
run(["-i", SRC, "-frames:v", "1", "assets-src/hero-first.png"]);
run(["-ss", "5.0", "-i", SRC, "-frames:v", "1", "assets-src/hero-last.png"]);
console.log("public/videos/hero.mp4 + assets-src/hero-first.png + hero-last.png");
