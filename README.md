# The Pipe Hotel — Seoul brochure preview

기존 PIPE 프로토타입의 흑백 에디토리얼 디자인을 유지한 지점·객실 소개 사이트입니다. 방문자는 자체 사이트에서 공간을 살펴본 뒤 실제 링크를 통해 기존 Guesty 공식 예약 페이지로 이동합니다. HTML, CSS, JavaScript ES modules를 사용하며 새 프레임워크·DB·예약 API는 도입하지 않았습니다.

## 실행과 검수

Node.js 22 이상과 npm을 사용합니다.

```sh
npm ci
npm run dev
```

기본 주소는 http://localhost:4173 입니다. `PORT=4176 npm run dev`처럼 포트를 변경할 수 있습니다. 개발 서버는 요청한 경로와 지점 쿼리에 맞는 소개 HTML을 렌더링합니다.

```sh
npm run check       # JavaScript 구문 검사, Node 테스트, 정적 빌드
npm run preview     # dist/의 실제 정적 빌드 결과를 확인
npm run test:e2e    # 실행 중인 로컬 서버를 Chromium으로 검수
```

Playwright 브라우저가 없는 경우 `npx playwright install chromium`으로 준비합니다. 별도 lint/typecheck 스크립트는 없습니다. 기존 JavaScript 구문 검사와 테스트, 빌드를 사용합니다.

```sh
BASE_URL=http://127.0.0.1:4176 CHECK_EXTERNAL_BOOKING=1 npm run test:e2e
```

`CHECK_EXTERNAL_BOOKING=1`은 비로그인 새 세션에서 기본 Guesty 주소의 접근까지만 확인합니다. 예약·결제는 제출하지 않습니다. 외부 연결의 통신 실패는 검수 실패로 기록됩니다.

## 페이지와 탐색

- `/`: 기존 히어로·브랜드 이야기·지점 카드·예약 안내·FAQ
- `/locations`: 지점 소개, 정적인 지점 필터, 동네 안내용 지도
- `/rooms`: 객실·공간 소개 카탈로그
- `/rooms?branch=yeonnam` 등: 지점 소개와 해당 지점의 객실 콘셉트
- `/rooms/standard-double`, `/rooms/twin`, `/rooms/superior`, `/rooms/studio`: 사진 갤러리·설명·시설·공식 예약 안내
- 알 수 없는 경로: HTTP 404와 복귀 링크

`branch`만 소개 지점을 식별합니다. 이전 날짜·인원·프로모션 쿼리는 무시하며 현재 URL의 마케팅 파라미터를 일괄 삭제하지 않습니다. 새 내부 탐색 링크에는 예약 조건을 붙이지 않습니다.

EN/KO 전환과 언어 저장을 유지합니다. 이전 `pipe-stay` 세션과 `pipe-currency` 설정만 정리하며 다른 저장소 데이터는 보존합니다. 요금·환율·할인·숙박일수 계산, 재고 검색, 데모 예약과 가짜 예약번호, 미작동 구독 폼, 샘플 후기는 제거했습니다.

## 공식 예약 링크

기본 주소: **https://book.thepipehotel.com/en**

`src/booking.js`의 공통 설정과 `src/views.js`의 재사용 `bookingLink` 렌더러가 모든 예약 CTA를 관리합니다. 확인된 지점·상품별 매핑은 아직 없으며 모든 CTA는 기본 주소로 연결됩니다.

매핑을 추가할 때에는 Guesty에서 영구 링크를 확인하고, 비로그인 새 세션에서 지점·상품 일치를 검증해야 합니다. 객실 키는 `branch/room` 형태로 지점을 포함합니다. 목적지는 정확한 객실 → 지점 → 기본 주소 순서로 선택합니다. 검색·세션·checkout URL이나 추측한 listing ID를 저장하지 않습니다.

지점·객실 안내에는 공식 페이지에서 지점과 날짜를 선택해야 한다는 설명을 표시합니다. 한국어에서는 현재 예약 페이지가 영어로 제공된다는 안내도 표시합니다. 미검증 `/ko`, `/ja` 경로는 생성하지 않습니다.

모든 예약 CTA는 같은 탭에서 열리는 `<a href>`입니다. 빌드 시 주요 화면을 미리 HTML로 생성하므로 JavaScript를 비활성화해도 소개 탐색과 예약 링크를 사용할 수 있습니다. 언어 전환·시각적 필터·갤러리 모달은 JavaScript가 필요합니다. 정적 호스팅의 쿼리별 카탈로그 반영은 JavaScript로 보완합니다.

모바일 하단 CTA는 페이지의 지점·객실 컨텍스트를 사용합니다. safe-area와 푸터 여유 공간을 확보하고 메뉴·사진 모달이 열리면 숨깁니다. 갤러리는 방향키, Tab 순환, Escape, 트리거로의 포커스 복귀를 지원합니다.

## 분석과 콘텐츠 확인

GA4/GTM 계정이나 ID는 추가하지 않았습니다. 기존 `gtag` 또는 `dataLayer`가 있을 때만 `booking_handoff` 확장 지점이 동작합니다. 두 구조가 모두 있으면 `gtag` 한 번만 호출합니다. 추적 실패나 미설치 상태에서도 링크 이동을 지연하거나 막지 않습니다.

속성은 CTA 위치, 페이지 경로, 지점 키, 객실 키, 언어, 목적지 종류로 제한합니다. 예약 완료·purchase 이벤트를 만들지 않으며 날짜·이메일·결제정보·전체 쿼리는 보내지 않습니다. 실제 분석 수집과 동의 처리는 향후 운영 측 설정 후 검증해야 합니다.

사진·객실 제원·시설은 기존 시안 자료이며 운영 승인 전입니다. 카탈로그·상세와 푸터에 예시 안내를 표시합니다. 취소 혜택·할인·24시간 지원·체크인 시간 등 미확인 운영 정책은 표시하지 않습니다. 기존 운영 홈페이지에서 확인한 `contact@pipecompany.kr`만 문의 링크로 사용합니다. 지도의 축척·정확한 위치는 안내용입니다. 검색 색인은 기존처럼 `noindex, nofollow`로 유지합니다.

## 소스 구조

```text
src/
  index.html      공통 HTML shell
  app.js          언어, 필터, 모바일 메뉴, 갤러리와 이벤트
  views.js        공통 링크와 소개 화면의 순수 HTML 렌더러
  booking.js      검증된 예약 목적지, EN/KO 문구, 선택적 분석 어댑터
  catalogue.js    지점·객실 관계, 경로와 소개 링크
  ui.js           HTML escaping, 기존 이미지·아이콘 헬퍼
  data.js         승인 전 지점·객실 소개 자료
  styles.css      기존 반응형 디자인과 브로슈어 CTA 스타일
  assets/         기존 로컬 이미지와 SVG
scripts/
  render.mjs      HTML shell과 화면 렌더링 결합
  build.mjs       7개 경로와 404 HTML 생성
  serve.mjs       개발·정적 프리뷰 서버
  smoke.mjs       Playwright 사용자 여정 검수
  asset-sources.json  기존 이미지 원본 출처
  fetch-assets.py 원본 이미지 작업 사본 생성
 tests/
  booking.test.mjs 목적지 우선순위·레거시 URL·추적 장애·HTML 검수
```

검수 JSON과 화면 자료는 Git에서 제외한 `.tmp/`에 저장합니다. 원본 시안 폴더와 첨부 작업 지시서는 보존합니다.

## GitHub와 Vercel

저장소: https://github.com/ckyw/cnj_bluegound

기존 프로젝트 별칭: https://cnjbluegound.vercel.app/

Vercel 배포 메타데이터에서 위 별칭이 이 저장소의 `main` 커밋 `dd07b91038b0d9f6938c01c1d88baf9540f478ee`에 연결된 것을 2026-12-03 확인했습니다.

기존 설정은 Framework `Other`, Build Command `npm run build`, Output Directory `dist`, Node.js 22 이상입니다. 환경 변수는 필요 없습니다. `vercel.json`의 clean URL과 경로 설정을 유지합니다. 기존 Git 워크플로우에 따르면 `main` push는 production, 별도 브랜치 push는 preview 대상입니다. 이번 작업은 독립 브랜치의 검수·프리뷰만 대상으로 하며 main 병합, 운영 배포, DNS, Guesty 관리자 설정은 범위에 포함하지 않습니다.
