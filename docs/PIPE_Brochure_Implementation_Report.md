# PIPE 브로슈어 전환 구현·검수 보고서

검수일: 2026-12-03 (Asia/Seoul)

## 프로젝트 확인

- 로컬 저장소: `cnj-blueground-proto`
- GitHub: https://github.com/ckyw/cnj_bluegound
- Vercel 프로젝트: `cnj_bluegound`
- 기존 별칭: https://cnjbluegound.vercel.app/
- Vercel 배포 메타데이터에서 별칭과 저장소 `ckyw/cnj_bluegound`, `main`, 커밋 `dd07b91038b0d9f6938c01c1d88baf9540f478ee`의 연결 확인.
- 작업 브랜치: `codex/pipe-brochure-guesty`
- 저장소 내부 AGENTS.md는 없으며 상위 `AGENTS.md`를 적용.
- 기존 사용자 첨부 작업 지시서는 수정하지 않음.

## 구현 범위

기존 대형 타이포그래피, 흑백·녹색 포인트, 이미지, 지점 카드, 객실 갤러리, 지도, 브랜드 이야기와 FAQ 구조를 유지했다. 기존 `/locations`, `/rooms`, `/rooms/[slug]` 경로를 보존하고 `/rooms?branch=...`를 지점 소개·객실 카탈로그로 사용한다.

제거한 기능은 날짜·인원·객실 수 검색과 입력, 가격순 정렬, 데모 가격, 통화 선택과 고정 환율, 준비비·세금·총액 계산, 할인 코드, 예약 확인·완료 모달과 가짜 예약번호다. 미확인 취소 혜택·지원 시간·입실 시간과 샘플 후기, 작동하지 않는 뉴스레터 폼도 제거했다. 기존 운영 사이트에서 확인한 이메일을 문의 링크로 사용한다.

`src/booking.js`가 예약 설정과 EN/KO 문구, 선택적 추적 어댑터를 관리한다. `src/views.js`의 `bookingLink`를 모든 예약 CTA에서 재사용한다. 정확한 객실 → 지점 → 기본 주소 순서로 선택할 수 있지만 현재 검증된 지점·객실 매핑은 없으므로 모든 예약은 일반 예약 페이지로 이동한다.

모든 예약 링크는 같은 탭의 네이티브 `<a href>`다. 주요 소개 HTML과 예약 링크를 정적 빌드에 포함해 JavaScript가 꺼져 있어도 탐색과 예약 이동이 가능하다. 시각적 필터·언어 전환·갤러리 모달은 JavaScript로 제공한다. 정적 호스팅에서 쿼리별 지점 반영은 JavaScript가 담당한다.

EN/KO 전환과 언어 설정 저장을 유지했다. `pipe-stay`, `pipe-currency`만 정리하고 다른 브라우저 저장소 데이터는 보존한다. 옛 날짜·인원·프로모션 쿼리는 무시하고 새 내부 링크에는 붙이지 않는다. 현재 URL의 마케팅 파라미터는 일괄 삭제하지 않는다.

모바일 하단 CTA에는 safe-area·하단 여유 공간·44px 이상의 예약 터치 영역을 적용했다. 메뉴·갤러리 모달이 열리면 하단 CTA를 숨긴다. 갤러리는 방향키·Tab 순환·Escape 닫기·원래 버튼 포커스 복귀를 지원한다.

## 예약 CTA별 목적지

| 위치 / 이벤트 위치 키                  | 문구                                                    | 목적지                           | 대체 연결 여부                                          |
| -------------------------------------- | ------------------------------------------------------- | -------------------------------- | ------------------------------------------------------- |
| 데스크톱 헤더 / `header`               | BOOK YOUR STAY / 예약하기                               | https://book.thepipehotel.com/en | 기본 주소                                               |
| 모바일 메뉴 / `mobile-menu`            | BOOK YOUR STAY / 예약하기                               | https://book.thepipehotel.com/en | 기본 주소                                               |
| 홈 히어로 / `hero`                     | BOOK YOUR STAY / 예약하기                               | https://book.thepipehotel.com/en | 기본 주소; 모바일에서는 하단 CTA 우선                   |
| 홈 예약 안내 / `home-booking`          | BOOK YOUR STAY / 예약하기                               | https://book.thepipehotel.com/en | 기본 주소                                               |
| 지점 소개·카탈로그 / `location-detail` | CHECK AVAILABILITY / 요금 및 예약 가능 여부 확인        | https://book.thepipehotel.com/en | 지점 매핑 미확정으로 일반 페이지 대체                   |
| 객실 상세 / `room-detail`              | VIEW RATES & AVAILABILITY / 요금 및 예약 가능 여부 확인 | https://book.thepipehotel.com/en | 상품 매핑 미확정으로 일반 페이지 대체                   |
| 모바일 하단 / `mobile-bottom`          | VIEW RATES & BOOK / 요금 확인 및 예약                   | https://book.thepipehotel.com/en | 현재 지점·객실 컨텍스트를 기록하되 목적지는 일반 페이지 |
| 홈·소개 페이지 마지막 / `page-end`     | BOOK YOUR STAY / 예약하기                               | https://book.thepipehotel.com/en | 기본 주소                                               |

지점 카드는 `/rooms?branch=myeongdong`, `/rooms?branch=dongdaemun`, `/rooms?branch=yeonnam`, `/rooms?branch=yongsan`으로 이동한다. 홈 보조 CTA는 `#locations`다. 지점·객실 상세에는 공식 페이지에서 지점과 날짜를 다시 선택해야 한다는 안내를 표시한다. 한국어에서는 영어 예약 화면 안내도 CTA 근처에 표시한다. `/ko`, `/ja`, listing ID 또는 임의의 필터 파라미터는 생성하지 않았다.

## 검수 결과

| 명령 / 확인                                                                | 결과                                                                                                          |
| -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `npm run check`                                                            | 통과: 소스 JavaScript 구문 검사, Node 테스트 9개, 7개 정적 경로와 404 빌드                                    |
| `BASE_URL=http://127.0.0.1:4176 CHECK_EXTERNAL_BOOKING=1 npm run test:e2e` | 통과: Chromium 사용자 여정 13개                                                                               |
| 375px·768px·1440px × EN/KO × 소개 URL 9개                                  | 54개 조합에서 가로 넘침, 미확인 가격·할인·예약 입력 잔존, 잘못된 CTA 주소 없음                                |
| 같은 탭 이동과 브라우저 뒤로가기                                           | 통과: Guesty 목적지로의 네이티브 링크 이동은 테스트용 응답으로 검증; 뒤로가기 후 지점 컨텍스트 확인           |
| JavaScript 비활성                                                          | 통과: 정적 빌드 경로 7개에 소개 HTML과 실제 예약 링크 포함, 홈 예약 링크 이동 확인                            |
| 키보드                                                                     | 통과: 메뉴·갤러리·FAQ, 갤러리 포커스 순환·Escape·복귀                                                         |
| 모바일                                                                     | 통과: 하단 CTA 터치 높이, 푸터 가림 없음, 메뉴·갤러리와 겹치지 않음                                           |
| 저장소 차단 / 추적 함수 오류                                               | 통과: 화면·언어 전환·예약 링크 정상, 다른 사용자 저장 데이터 보존                                             |
| 외부 Guesty 진입                                                           | 통과: 비로그인 새 브라우저 세션에서 HTTP 200, `PIPE HOSPITALITY GROUP PTE. LTD. \| Accommodation`, `/en` 유지 |
| 콘솔·자사 리소스                                                           | 런타임 오류 0, 실패한 자사 요청 0                                                                             |

별도 lint·TypeScript 검사 명령은 기존 프로젝트에 없다. Playwright는 Chromium에서 실행했고 실제 iOS Safari·다른 브라우저·실기기 검수는 수행하지 않았다. 외부 검증은 예약 페이지 접근까지만 진행했으며 실제 예약·결제·Guesty 설정 변경은 하지 않았다.

화면 캡처와 재현 가능한 검수 결과는 Git 제외 경로 `.tmp/verification.json`, `.tmp/brochure-*.png`, `.tmp/guesty-entry.png`에 저장했다. 수정 전 비교 자료는 `.tmp/before-home-desktop.png`, `.tmp/before-room-desktop.png`다.

## 분석과 미확정 항목

기존 GA4/GTM 설치가 없어 계정·ID를 추가하지 않았다. 기존 추적기가 있을 때만 `booking_handoff`를 전달하는 어댑터와 테스트를 추가했다. 실제 이벤트 수집·동의 설정은 미검증이다. 이벤트에 개인정보나 검색 쿼리를 넣지 않으며 예약 완료나 purchase로 처리하지 않는다.

운영 전 확인이 필요한 항목:

- Guesty 지점·상품별 영구 링크 및 언어별 지원 주소.
- 기존 시안 사진의 실제 지점·객실 일치, 객실 제원·침대 구성·시설·교통 안내.
- 운영 이용 약관·개인정보 안내와 확정 정책.
- 실제 분석 계정·동의 정책·전환 측정.

예시 콘텐츠 안내와 `noindex, nofollow`를 유지했다. 운영 배포·main 병합·DNS·운영 도메인·Guesty 관리자 설정은 변경하지 않았다. 원격 프리뷰를 만들 때에는 기존 비운영 브랜치 Git 연동만 사용한다.
