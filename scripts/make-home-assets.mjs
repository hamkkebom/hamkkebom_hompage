// 홈 첫 페이지(스크롤 이야기) 보강 이미지 생성 스크립트
// 실행: node scripts/make-home-assets.mjs
// - public/renewal/ch4/*.webp           : 04 별님 장의 사람 사진 — 함께봄이 만든 「프리랜서 모집송」 영상 속 장면 (1200w · 800w)
// - public/renewal/ch1/thumbs/*.webp    : 모여드는 인화(컨택트시트)에 넣을 글자 없는 사람 스틸 (480x320)
// - src/components/renewal/lqip.ts      : 장면 사진(HEROES)의 24px LQIP (SSR 배경으로 깐다)
// 원본은 design-assets/renewal/ch1/works (저장소에서 제외된 원본 보관함)에 있다.
import sharp from "sharp";
import { mkdir, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PUB = path.join(ROOT, "public", "renewal");
const SRC = path.join(ROOT, "design-assets", "renewal", "ch1", "works");

/* 04 사람 사진. crop 은 원본 픽셀 기준 — 모집 영상 표지의 큰 글자(위쪽)를 덜어 내고 사람들만 남긴다 */
const CH4 = [
  { src: "still-freelancer-gather.webp", out: "freelancer-gather" },
  { src: "still-freelancer-singer.webp", out: "freelancer-singer" },
  { src: "works-freelancer-recruit.webp", out: "freelancer-crowd", crop: { left: 0, top: 236, width: 1200, height: 440 } },
];

/* 컨택트시트: 글자가 많은 썸네일 대신 사람 스틸 */
const THUMBS = [
  { src: "still-freelancer-gather.webp" },
  { src: "still-ai-content-ship.webp" },
  { src: "still-kkumkkum-friends.webp" },
];

/* LQIP 를 만들 장면 사진 (storyData HEROES 의 id → 원본) */
const LQIP = {
  h1: "ch1/archive/joseon-40-children.webp",
  h2: "ch1/archive/joseon-19-janggi.webp",
  h3: "ch1/archive/hulbert-frame-02-window.webp",
  h3p: "ch1/archive/hulbert-portrait.webp",
  h4: "ch1/archive/arirang-exhibition-poster.webp",
  hk: "ch1/platforms/aikkum-arirang-keyvisual.webp",
  h5: "ch1/platforms/arirang-entry-maskdance-crowd.webp",
};

const kb = async (f) => ((await stat(f)).size / 1024).toFixed(1) + "KB";

async function main() {
  const ch4Dir = path.join(PUB, "ch4");
  await mkdir(ch4Dir, { recursive: true });
  for (const c of CH4) {
    for (const w of [1200, 800]) {
      let img = sharp(path.join(SRC, c.src));
      if (c.crop) img = img.extract(c.crop);
      const out = path.join(ch4Dir, `${c.out}${w === 800 ? "-800" : ""}.webp`);
      await img.resize({ width: w }).webp({ quality: 74 }).toFile(out);
      const m = await sharp(out).metadata();
      console.log("ch4  ", path.basename(out), `${m.width}x${m.height}`, await kb(out));
    }
  }

  const thumbDir = path.join(PUB, "ch1", "thumbs");
  for (const t of THUMBS) {
    const out = path.join(thumbDir, t.src);
    await sharp(path.join(SRC, t.src)).resize(480, 320, { fit: "cover", position: sharp.strategy.attention }).webp({ quality: 70 }).toFile(out);
    console.log("thumb", t.src, await kb(out));
  }

  let total = 0;
  const lines = [];
  for (const [id, rel] of Object.entries(LQIP)) {
    const buf = await sharp(path.join(PUB, rel)).resize({ width: 24 }).webp({ quality: 40 }).toBuffer();
    const uri = `data:image/webp;base64,${buf.toString("base64")}`;
    total += uri.length;
    lines.push(`  ${id}: "${uri}",`);
  }
  const ts = `/* 자동 생성: node scripts/make-home-assets.mjs — 손으로 고치지 않는다.
   장면 사진의 24px 미리보기(LQIP). 사진이 아직 오지 않은 프레임에도 빈 종이 대신 흐린 사진이 보인다. */
export const LQIP: Record<string, string> = {
${lines.join("\n")}
};
`;
  await writeFile(path.join(ROOT, "src", "components", "renewal", "lqip.ts"), ts);
  console.log("lqip total", (total / 1024).toFixed(2) + "KB");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
