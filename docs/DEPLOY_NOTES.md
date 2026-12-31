# AI Tool Alley — 배포 노트 / 운영 문서

작성: 2026-12-30 · 로컬 완성본(0원, 외부 배포·결제·계정 로그인 없음)

## 1. 폴더 구성

```
ai-tool-alley/
├─ site/                        ← Cloudflare Pages 에 그대로 올리는 평면 폴더
│   ├─ index.html               ← 골목 페이지 (단일 HTML, 인라인 CSS/JS, 외부 CDN·폰트·이미지 0)
│   ├─ ads.json                 ← 41자리 데이터 (하우스 6 + 빈 유료 35). 배포 후 이 파일만 바꾸면 화면이 바뀜
│   ├─ config.js                ← 결제 URL 4개(Gumroad) + 문의 이메일. TBD → URL 로 교체
│   └─ _headers                 ← Cloudflare Pages 캐시 헤더 (ads.json·config.js no-cache)
├─ ai-tool-alley.zip            ← site/ 안 4개 파일을 루트에 평면으로 담은 배포용 zip
├─ screenshots/                 ← 전달용 스크린샷 (데스크톱 1280×720, 모바일 390×844, 모달)
├─ verify.py                    ← 자체 검증 스크립트 (Playwright Chromium, 로컬 http.server + file://)
├─ verify/                      ← verify-report.json + 보조 스크린샷 (가이드·유료 배지 프리뷰·모달 노트 등)
├─ tools/
│   ├─ gen_ads.py               ← ads.json 생성 스크립트 (슬롯 표·가격·하우스 6곳 정의)
│   └─ sync_fallback.py         ← ads.json → index.html 인라인 폴백 스냅샷 동기화
├─ GUMROAD_LISTINGS.md          ← Gumroad 상품 4종 영문 제목·설명 초안
├─ DEPLOY_NOTES.md              ← 이 문서
└─ README.md                    ← 한눈 요약
```

로컬 미리보기(서버, ads.json 실제 fetch):
`cd site && python3 -m http.server 8000` → `http://127.0.0.1:8000/`
`site/index.html` 을 파일 탐색기에서 더블클릭(file://)해도 동작 — 이때는 ads.json 대신 index.html 안에 동기화해 둔 **인라인 스냅샷**을 씁니다(콘솔 에러 없이).

## 2. Cloudflare Pages 업로드 순서 (0원, 권기남 님 측 작업)

1. Cloudflare 대시보드 → **Workers & Pages** → **Create application** → **Pages** → **Upload assets** (Direct Upload).
2. 프로젝트 이름 예: `ai-tool-alley` → 배포 주소는 `https://ai-tool-alley.pages.dev` 가 됩니다.
3. `site/` 폴더 **안의 4개 파일**(`index.html`, `ads.json`, `config.js`, `_headers`)을 그대로 드래그하거나, `ai-tool-alley.zip` 을 풀어 해당 폴더를 올립니다. (zip 루트가 곧 사이트 루트입니다.)
4. 배포 후: `/` → 골목 로드, `/ads.json` → 200, 간판 클릭 → 모달 확인.
5. 수정 배포: `ads.json`(또는 `config.js`)만 바꿔 다시 업로드. Git 연결을 쓰면 해당 파일 push 로 끝.
6. (선택) 커스텀 도메인 연결. 추적 스크립트·Analytics 스니펫은 넣지 않았습니다(외부 요청 0 유지).
7. `_headers` 는 Pages 가 사이트 파일로 노출하지 않고 헤더 설정으로만 사용합니다(`ads.json`·`config.js` 를 `no-cache` 로 즉시 반영).

## 3. Gumroad URL 4개 넣는 곳 (재빌드 불필요)

`site/config.js` → `window.ALLEY_CONFIG.checkout` 의 **TBD 네 곳**만 교체합니다.

```js
checkout: {
  signboard: "TBD",   // 간판  $15/mo   → Gumroad 상품 URL
  poster:    "TBD",   // 포스터 $39/mo  → Gumroad 상품 URL
  rooftop:   "TBD",   // 옥상 LED $99/mo → Gumroad 상품 URL
  founding:  "TBD"    // 창업자 명판 $79 1회 → Gumroad 상품 URL
}
```

- 키 이름은 `ads.json` 의 `tier` 값과 같습니다: `signboard` · `poster` · `rooftop` · `founding`.
- **값이 `TBD` 일 때(현재)**: 빈 자리 모달의 [이 자리 신청하기 ($15/mo)] 버튼을 누르면
  → 모달 안에 안내 표시: "온라인 결제는 아직 준비 중입니다. 열리면 이 버튼이 Gumroad 결제 페이지로 연결됩니다. 지금 신청·문의: hancum2080@gmail.com (제목에 sign-04 를 적어 주세요)."
  외부 이동·결제·요청은 일어나지 않습니다(버튼은 비활성이 아니라 안내 표시형).
- **값을 `https://…` URL 로 바꾸면**: 같은 버튼 라벨에 `↗` 가 붙고, 클릭 시 `window.open(url, '_blank', 'noopener')` 로 Gumroad 결제 페이지가 새 탭에서 열립니다. 모달 안에도 URL 안내가 표시됩니다.
- `contact_email`(기본 `hancum2080@gmail.com`, hancum.com 공개 문의 주소), `pending_note` 문구도 같은 파일에서 바꿀 수 있습니다.
- `TBD` 판정: `https://` 로 시작하고 `tbd` 가 아닌 값이면 라이브로 간주합니다.

## 4. `ads.json` 스키마와 상태·렌더 규칙

### 4.1 상단 구조

| 키 | 설명 |
|---|---|
| `version` | 2 |
| `updated` | 갱신 시각(ISO) |
| `site` | `id`·`name`·`tagline`·`utm_source`(`aitoolalley`)·`operator`(Plainstack)·`operator_url` |
| `states` | 상태별 렌더 규칙 요약 |
| `render_rules` | 이름·태그라인 글자 수, UTM, ★ 배지 규칙 |
| `capacity` | 만석 시 수치 ($693/월 런칭가, $1,369/월 정상가, 창업자 $790 1회) |
| `tiers[]` | `tier`·`code`(T1~T4)·`label`·`label_en`·`slots`·`price_usd`·`regular_usd`·`unit`·`unit_en`·`position`·`desc`·`open_title` |
| `slots[]` | 41개 레코드 |

### 4.2 슬롯 레코드

```json
{ "id": "sign-01", "tier": "signboard", "state": "house", "sponsored": false,
  "name": "Plainstack", "tagline": "Verified MCP servers & AI skills",
  "url": "https://plainstack.pages.dev", "color": "#6fe3ff",
  "start": "2026-12-30", "end": null, "buyer_email": null, "sale_id": null }
```

- `url` 은 **UTM 이 붙지 않은 기본 주소**입니다. 화면에서는 자동으로 붙습니다:
  `?utm_source=aitoolalley&utm_medium=<house|sponsored>&utm_campaign=slot_<id>&utm_content=<tier>`
  (house → `utm_medium=house`, paid·founding → `utm_medium=sponsored`. 빈 자리는 `https://<your-domain>/?…` 템플릿을 보여줍니다.)
- `sponsored` 는 `state` 가 `paid`/`founding` 이면 `true` (렌더링은 `state` 를 기준으로 판단).
- `buyer_email`·`sale_id` 는 운영자 내부 관리 필드입니다. 유료 스폰서가 들어와 값이 채워져도 **공개 모달의 `ads.json 레코드`에는 표시되지 않습니다**(2026-12-30 수정 — `index.html`의 `jsonHtml()`에서 두 키를 제외, 라벨에 "공개 필드 — buyer_email·sale_id 제외" 명시). `ads.json` 파일 자체에는 남으므로, 이 파일을 공개 저장소에 올리게 되면 두 필드를 비운 채로 올리세요.

### 4.3 상태 5종 (`state`) — 렌더 규칙

| state | 간판/포스터 렌더 | ★ 표시 | 모달 |
|---|---|---|---|
| `open` | 점선 테두리 + "Your spot here" + `$15/mo · reg $29` (등급별 문구) | 없음 | OPEN · 신청 받는 중, 가격·정상가·런칭가, UTM 템플릿, 신청 CTA |
| `house` | 일반 가게 간판처럼 렌더(점선·★ 없음) | 없음 | HOUSE · 자체 운영(무료 게재), 링크(utm_medium=house), "사이트 방문하기 ↗" |
| `paid` | 유료 스폰서 간판 — 간판 **상단 여백에 ★ SPONSORED 탭**(제목과 겹치지 않음) | 있음 | ★ SPONSORED · 유료 스폰서, 스폰서 링크 방문 CTA |
| `founding` | 창업자 벽 황동 명판에 `★ FOUNDING` 각인 + 이름 | 명판 각인 | ★ FOUNDING, "운영 기간 동안 게재" |
| `paused` | 빈 자리처럼 보이되 `PAUSED` (판매 문구 없음) | 없음 | PAUSED · 일시 중지, CTA 없음 |

- **하우스 애드 규칙**: 운영자(Plainstack)의 자사 서비스 6곳만 `house` 로 둡니다. 골목 상점 간판처럼 자연스럽게 배치되며 ★ 표기가 없습니다(기존 `house` 표시 없음 규칙 유지). 대신 모달에 "HOUSE · 자체 운영 · 무료 게재" 태그와 설명을 명시하고, 링크에는 `utm_medium=house` 를 붙여 유료(Sponsored)와 구분합니다. 유료 자리에는 항상 `★ SPONSORED` 가 붙습니다.
- **글자 수 규칙**: `name` 영문 18자(도메인 허용, 예 `resume.hancum.com`) / 한글 8자 — 넘치면 자동 축소, '.' 이 있으면 2줄 분할. `tagline` 영문 32자 / 한글 20자(포스터는 최대 3줄 자동 줄바꿈).
- **UTM 규칙**: 위 식 그대로. `utm_content` = tier(`signboard`/`poster`/`rooftop`/`founding`).

### 4.4 유료 판매가 생겼을 때 (운영 절차)

1. Gumroad 결제 확인 → 해당 빈 자리(`open`) 하나를 고릅니다.
2. `ads.json` 에서 그 레코드를 아래처럼 고칩니다(나머지 필드 유지):

```json
{ "id": "sign-04", "tier": "signboard", "state": "paid", "sponsored": true,
  "name": "Promptpond", "tagline": "Prompts that water themselves",
  "url": "https://<buyer-domain>", "color": "#6fe3ff",
  "start": "2027-01-02", "end": "2027-02-01",
  "buyer_email": "<buyer@email>", "sale_id": "GUMROAD-SALE-ID" }
```

3. `ads.json` 만 저장·업로드하면 다음 방문부터 ★ SPONSORED 간판과 모달이 적용됩니다.
4. 종료/해지 시 레코드를 `open` 으로 되돌리고 `name`·`tagline`·`url` 을 비웁니다(`color` 는 유지).
5. 로컬 file:// 로도 즉시 보고 싶다면 `python3 tools/sync_fallback.py` 로 인라인 스냅샷을 갱신합니다(배포본에는 불필요).
6. `ads.json` 형식이 잘못되면(41슬롯/4티어 불일치) 페이지는 인라인 스냅샷으로 폴백하고 콘솔 경고만 남깁니다.

### 4.5 현재 배치 (2026-12-30)

- 하우스 6: `sign-01` Plainstack · `sign-02` hancum.com · `sign-03` play.hancum.com · `sign-07` resume.hancum.com · `poster-01` tools.hancum.com · `poster-02` mbti.hancum.com
- 빈 유료 35: 간판 20(`sign-04`~`06`, `sign-08`~`24`) · 포스터 4(`poster-03`~`06`) · 옥상 LED 1(`roof-01`) · 창업자 명판 10(`founding-01`~`10`)

## 5. 남은 한계 / 주의

- **실제 결제 미연결**: Gumroad 4종 등록 전이라 `config.js` 네 값이 `TBD` 입니다. 등록 후 URL 치환만 남았습니다.
- **배포하지 않음**: Cloudflare Pages 업로드·도메인 확정은 권기남 님 측 작업입니다. 문서·Gumroad 초안의 사이트 링크는 실제 응답하는 `https://plainstack.pages.dev` 를 사용했습니다(골목 전용 주소가 생기면 그 링크만 교체).
- **하우스 URL 확인 범위**: 6개 URL 모두 2026-12-30 읽기 전용으로 응답(HTTP 200)과 페이지 내용을 확인해 한 줄 소개를 사실 기반으로 적었습니다. 다만 "외부 요청 0" 원칙 때문에 검증 스크립트는 이 링크를 실제로 열지 않습니다(미리보기 + 새 탭 링크까지만).
- **유료(paid)/창업자(founding) 상태**: 현재 데이터에 유료·창업자 슬롯이 0개라 실제 화면에는 아직 없습니다. 렌더 경로는 전 슬롯 변형(104개 레이아웃) 자동 겹침 검사로 확인했고, 육안 확인용 프리뷰는 `verify/desktop-paid-badge-preview.png`.
- **폰트**: 웹폰트를 쓰지 않아 OS 폰트에 따라 자폭이 조금 달라집니다. 검수는 헤드리스 Chromium + Noto Sans CJK KR 기준. 실제 Windows/macOS·iOS/Android 실기(터치·발열·사파리)는 미검증이고, Playwright 모바일 에뮬레이션(390×844, DPR 2, 터치)만 확인했습니다.
- **빗소리(Web Audio)**: 헤드리스에서는 소리를 들을 수 없어 토글 상태·라벨·`aria-pressed` 만 검증했습니다(기본 꺼짐, 파일 0).
- **신청 접수**: 결제 오픈 전에는 `contact_email` 로 수동 접수 안내만 표시합니다(자동 접수·폼 없음).
- **추적 없음**: 방문 통계·전환 추적 스크립트 없음. UTM 은 링크 구조로만 설계되어 있습니다.
- **file:// 폴백**: `ads.json` 수정 후 file:// 미리보기는 `tools/sync_fallback.py` 재실행이 필요합니다(배포본은 항상 ads.json fetch).
