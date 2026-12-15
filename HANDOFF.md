# 작업 인계 — 홈페이지 리뉴얼 (renewal)

마지막 갱신: 2026-12-15 · 다른 컴퓨터에서 이어서 할 때 이 파일부터 읽는다.
Claude 에게는 "HANDOFF.md 읽고 이어서 해" 라고 하면 된다.

## 1. 지금 상태 (한 줄)

리뉴얼 사이트가 **실서버(www.hamkkebom.com)에 올라가 있고 정상**이다. QA 3차 '높음' 5건 중 화면 문제 3건은 해결,
데스크톱 부드러움은 목표 충족(두 번째 스크롤부터), **저사양 휴대폰 부드러움만 목표 미달**로 남았다.

## 2. 배포 상태

| 항목 | 값 |
|---|---|
| 실서버 코드 | `main` = `c39b783` |
| 작업 브랜치 | `renewal` (= `c39b783` + 이 인계 문서 커밋) |
| 실서버 배포 | Vercel `dpl_6QCzTG31UkyCnRkTjVf7CD6caGF3` (READY) |
| 되돌릴 곳 | `dpl_6vrdNHx4P3BWMAbHR4hbbdVZr2Ta` (`fab3a3b`, AI 교육 추가판) — Vercel 에서 Instant Rollback |
| Vercel 프로젝트 | `hamkkebom-hompage-stone_ver` (`prj_nBwsrtJdMrhBpTJEp6GLWdU9GHY1`, 팀 `team_DIYEkYXCDyM8BsuxjMiNE0z5`) |

- `main` 에 push = **실서버 배포**. 그 밖의 브랜치 push = 미리보기 배포(Vercel 로그인 보호).
- **실서버 배포는 대표님 확인을 받은 뒤에만** 한다 (`renewal` → 미리보기 확인 → 승인 → `main` fast-forward).
- 저장소: origin `https://github.com/hamkkebom/hamkkebom_hompage.git` · backup `https://github.com/hamkkebom/hamkkebom_hompage-backup.git`

## 3. 다른 컴퓨터에서 시작하기

```powershell
git clone https://github.com/hamkkebom/hamkkebom_hompage.git
cd hamkkebom_hompage
git checkout renewal
npm install
```

- 환경변수: `.env.local` 은 저장소에 없다(커밋 금지). Vercel CLI 로 받거나(`npx vercel link` 후 `npx vercel env pull .env.local`) 기존 컴퓨터에서 직접 옮긴다.
- 개발 서버: `npm run dev` (3000). 실서버와 같은 조건 확인: `npm run build` 후 `npx next start -p 3010`.
- Node 22 이상 (측정 도구가 내장 WebSocket·fetch 를 쓴다). 기존 컴퓨터는 Node 24.

## 4. 최근 커밋

| 커밋 | 내용 |
|---|---|
| `c39b783` | 숨은 사진에는 '사진 무게' 스프링을 쓰지 않음 · GSAP `force3D` 전역 설정을 이야기 화면에서만 (NEW-code-1) · 액자 사진 이동 0.6→0.5 (NEW-2) |
| `fab3a3b` | AI 콘텐츠사업에 「AI 교육 (개발 · 영상제작)」 추가 (이야기 03 부제, #business 카드, 서비스 카드, SEO 문구) |
| `fe9dd8d` | 스크롤 중 레이어 생성·문서 전체 다시 그리기 줄이기 (will-change 구간 지정, 고정 배경 제거, 그레인 숨김) |
| `9b6e3e9` | 사업 이름·#business 구조·일정·법적 문구 |

## 5. QA 3차 '높음' 5건

| 문제 | 상태 |
|---|---|
| A4 「봄」 글자 오른쪽 잘림 | 해결 (1440·1280·1024 확인) |
| E3 마지막 버튼이 헤더 밑으로 비침 | 해결 (고정이 풀리면 헤더 불투명) |
| NEW-2 액자 사진이 헐버트 얼굴 가림 | 해결 (멈춘 자리·움직이는 중 모두 수염까지 보임) |
| NEW-perf-1 데스크톱 p95 ≤ 20ms | 두 번째 스크롤부터 17ms 충족. 첫 스크롤 33~50ms (사진을 처음 그릴 때 GPU 래스터) |
| NEW-perf-2 휴대폰 p95 ≤ 33ms | **미달.** 375×812·DPR3·CPU 4배 느리게: p95 약 80~130ms. 늦추지 않으면 16.9ms |

### 남은 중·낮음 항목 (QA 4차 코드 리뷰)
- NEW-code-2: s5b 위성 사진 `sx` 0.28 → 0.25
- NEW-code-3: 장 id 이름 정리
- NEW-code-4: 장 경계 계산을 `chapterOf` 로 통일 (중복 제거)
- NEW-code-5: `HomeSections.tsx` 나투사 카드 성과 문구 완화
- NEW-code-6: 나투사 링크 대상 확인
- NEW-code-7: ISR 주석 · 공유 브리핑 기본값 정리

## 6. 남은 일 (대표님 결정·자료 필요)

1. **저사양 휴대폰 부드러움** — 코드 손질만으로는 목표에 못 미친다(아래 7절). 맞추려면 휴대폰 연출을 줄여야 한다
   (예: 벽 조각 24개 → 더 적게, 동시에 움직이는 요소 줄이기). 승인된 디자인이 바뀌므로 결정이 필요하다.
2. **교육 페이지 `/services/education`** — 아직 옛 디자인이고 AI 개발 교육 내용이 없다. 실제 커리큘럼 정보를 받아야 쓸 수 있다.
3. **실기기 확인** — 저가형 안드로이드 실기기에서 아직 못 봤다 (휴대폰 수치는 헤드리스 Chrome 측정값).

## 7. 성능 조사에서 알아낸 것 (휴대폰 작업을 이어갈 때)

- 휴대폰 4배 조건에서 **메인 스레드가 꽉 찬다**(약 5.9초 측정 중 5.5초 바쁨). 한 곳이 아니라 고르게 퍼져 있다:
  GSAP 타임라인 그리기(ScrollTrigger scrub 트윈이 `tl.totalProgress` 를 매 틱 호출) · 스타일 계산 약 0.7초 · Paint 0.55초 ·
  Layerize 0.5초 · Commit 0.25초 · scroll 이벤트 처리 0.6초.
- 프레임마다 스타일 계산이 약 2번: CSS 애니메이션이 프레임 시작에 스타일을 더럽히고, ScrollTrigger 의 scroll 핸들러가
  `pageYOffset` 을 읽어 강제 계산이 한 번 더 일어난다. 다만 비용은 4배 조건에서 프레임당 약 2ms 로 작다.
- 데스크톱 첫 스크롤의 느린 프레임은 JS 가 아니라 **GPU 래스터**(`RasterDecoderImpl::DoEndRasterCHROMIUM`) — 사진·레이어를 처음 그릴 때.
- 이미 해 둔 것: 구간별 will-change(CSS), 보이는 구간에서만 층 켜기(`gate`), 미리 칠하기(`prewarm`), transform 캐시 미리 채우기
  (`primeTransforms`), 기기 등급(`deviceTier`: 코어 ≤4 → lite) + 실행 중 등급 내리기(`governor`).
- 개발 빌드 전용 디버그: `window.__story`, `window.__feel`, 주소에 `?feel=debug`(오버레이), `?feel=a`(예전 손맛 값).
- 벽 조각: 데스크톱 삼각형 48개, 휴대폰 사각형 24개 (`storyData.ts` 의 `SHARDS` / `SHARDS_M`).

## 8. 측정 도구 (`scripts/perf/`)

설치할 것 없음. 결과는 저장소 밖 폴더나 `scripts/perf/out/`(git 무시)에 둔다.

```powershell
# 화면 확인 — 고정 구간 3%·28% 지점, 고정이 풀린 뒤 반 화면 아래
node scripts/perf/bench.mjs laptop http://localhost:3010/ scripts/perf/out --shots 0.03,0.28,1.5
# 데스크톱 부드러움 3회
node scripts/perf/bench.mjs desktop http://localhost:3010/ scripts/perf/out --runs 3
# 휴대폰(4배 느리게) + 트레이스 → 단계별 시간
node scripts/perf/bench.mjs phone http://localhost:3010/ scripts/perf/out --runs 1 --post --trace scripts/perf/out/t.json
node scripts/perf/summ.mjs scripts/perf/out/t.json
```

- `summ.mjs` 한 줄 요약 · `whole.mjs` 단계별·무효화 원인 · `analyze.mjs` 느린 프레임에서 어느 스레드가 바빴나 · `prof.mjs` JS 핫스팟 ·
  `feelcheck.mjs <url> <port>` 보이는 사진만 '무게'를 받는지 확인.
- 측정은 들쭉날쭉하다(같은 조건에서 p95 33~450ms). **고치기 전·후 빌드를 동시에 띄워 번갈아** 재야 비교가 된다:
  현재 `.next` 를 다른 폴더로 복사하고 `node_modules`·`public` 을 정션으로 걸어 `next start -p 3011` 로 띄운다.
  ⚠️ 그 폴더를 지울 때는 **정션부터 PowerShell `(Get-Item 경로).Delete()` 로 끊고** 지운다 — `rm -rf` 로 바로 지우면 원본 `node_modules` 까지 지워질 수 있다.
- 헤드리스 Chrome 에서는 터치 스크롤 합성(`--gesture`)이 움직이지 않는다. `--post` 가 실제 손가락 스크롤에 가장 가깝다.

## 9. 지킬 것

- 커밋 메시지: conventional 제목 + 트레일러(Constraint / Rejected / Directive / Confidence / Scope-risk / Not-tested).
- `.env*`, `.claude/launch.json` 의 로컬 수정, `.omc/` 폴더는 커밋하지 않는다.
- Git 이 줄끝을 CRLF 로 바꾸는 설정(`core.autocrlf=true`)이라 stash/pop 뒤 줄끝만 바뀐 파일이 생길 수 있다.
