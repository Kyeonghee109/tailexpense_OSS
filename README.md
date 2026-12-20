<div align="center">
  <img src="./public/brand/logo-mini.svg" alt="TailExpense Logo" width="100" height="100" />

# TailExpense OSS 💸

예산을 넘기기 **전에** 알려주는 가계부 웹앱

[🚀 배포 사이트](https://tailexpense-oss-rose.vercel.app/) • [📦 원본 오픈소스](https://github.com/tonmoydeb404/tailexpense)

</div>

## 📌 프로젝트 소개

TailExpense OSS는 오픈소스 가계부 앱 [TailExpense](https://github.com/tonmoydeb404/tailexpense)를 기반으로 기능을 확장한 팀 프로젝트입니다.

기존 TailExpense는 지출을 기록하고 결과를 차트로 보여주는 데 그쳤습니다. 이 프로젝트는 지출을 입력하는 시점에 **예산 소진율을 바로 알려주고**, **국가 물가지수와 내 소비 변화를 비교**해 과소비를 미리 막을 수 있도록 했습니다.

- **배포 URL:** https://tailexpense-oss-rose.vercel.app/
- **팀 저장소:** https://github.com/Kyeonghee109/tailexpense_OSS

## 📦 원본 오픈소스 출처

| 항목 | 내용 |
|---|---|
| 프로젝트 | TailExpense |
| 저장소 | https://github.com/tonmoydeb404/tailexpense |
| 원작자 | Tonmoy Deb ([@tonmoydeb404](https://github.com/tonmoydeb404)) |
| 라이선스 | MIT License (원본 README 기준) |

원본의 지출·예산·카테고리 관리, 대시보드, IndexedDB 저장 구조를 그대로 사용하고, 그 위에 아래의 기능을 추가했습니다.

## ✨ 주요 기능

### 기존 기능 (원본)

- **지출 관리:** 제목, 금액, 카테고리, 날짜로 지출을 등록·수정·삭제
- **예산 관리:** 월 단위 예산 설정
- **카테고리 관리:** 카테고리별 색상 지정
- ~~**지출 알림(Reminders):** 예정된 지출과 정기 결제 등록, 완료 시 지출로 자동 기록~~ → 반복 지출 기능으로 대체하며 삭제 ([#11](https://github.com/Kyeonghee109/tailexpense_OSS/pull/11))
- **대시보드:** 월별 예산·잔액·지출 요약, 도넛 차트, 연간 예산 대비 지출 막대 차트
- **로컬 저장:** 서버 없이 브라우저 IndexedDB에 데이터 저장
- **다크 모드 및 반응형 UI**

### 추가 기능 (팀 개발)

- **예산 임계치(80%, 100%) 도달 알림 및 시각적 경고**
  - 지출을 추가하거나 수정하면 해당 월의 누적 지출과 예산을 자동으로 비교합니다.
  - 소진율 80% 이상: 주의 알림, 대시보드 지출 막대 **주황색**
  - 소진율 100% 이상: 초과 경고와 초과 금액 표시, 대시보드 지출 막대 **빨간색**
- **물가지수 vs 내 소비지수 비교 (KOSIS API)**
  - 지출 등록 창에서 통계청 KOSIS 소비자물가지수를 품목별로 보여줍니다.
  - 물가 변동률과 내 지출 변동률을 비교해 안내합니다.
  - 대시보드의 **물가 대비 지출 분석** 차트가 카테고리별로 지난달 지출, 물가 상승분, 과소비를 나눠 보여주고, 과소비가 가장 큰 항목을 경고합니다.
- **반복 지출 자동 기록**
  - 지출 등록 시 "반복 지출로 등록"을 선택하거나 반복 지출 메뉴의 "새로 추가"를 누르면 매일·매주·매월·매년 주기로 자동 기록됩니다. 종료일도 지정할 수 있습니다.
  - 대시보드에 들어올 때, 1시간마다, 탭으로 돌아올 때 날짜가 된 지출을 자동으로 추가합니다.
  - 반복 지출 메뉴에서 반복 지출 목록을 보고 수정·일시정지·재개·삭제할 수 있습니다.
- **연령대별 지출 비교 (KOSIS API)**
  - 설정에서 연령대(20대~70대 이상)를 고르면 대시보드에 또래 평균과 이번 달 내 지출을 비교한 그래프가 나옵니다. 항목별 그래프에는 내 지출도 함께 표시됩니다.
  - 20대·30대는 통계청 가계금융복지조사(연간), 40대 이상은 가계동향조사(분기)를 사용합니다. 가구당 금액을 평균 가구원 수로 나눠 1인당으로 비교합니다.
  - 그래프에 통계 기준 시점(예: 2025년 연간, 2026년 3분기)과 통계청 갱신일을 표시합니다.
- **데이터 백업·복원 (내보내기 / 가져오기)**
  - 원본에는 설정 화면에 CSV·JSON·PDF 버튼과 파일 입력창만 있고 실제 동작은 구현되어 있지 않았습니다. 이 프로젝트에서 실제 기능을 구현했습니다.
  - **JSON 백업:** 카테고리·예산·지출·반복 지출 전체를 하나의 파일로 내보내고, 다른 기기나 브라우저에서 가져와 그대로 복원합니다. 같은 파일을 여러 번 가져와도 ID 기준으로 덮어써 중복이 생기지 않습니다.
  - **CSV 내보내기·가져오기:** 지출 내역을 엑셀에서 열 수 있는 CSV(한글 깨짐 방지 BOM 포함)로 내보내고, 날짜·항목·카테고리·금액 열이 있는 CSV를 가져옵니다. 없는 카테고리는 자동으로 만듭니다. 날짜(분 단위)·항목·금액·카테고리가 모두 같은 지출이 이미 있으면 중복으로 보고 건너뜁니다.
  - **PDF 보고서:** 월별 예산 대비 지출과 지출 내역을 보고서 형태로 만들어 인쇄 창에서 PDF로 저장합니다. (데스크톱 브라우저 지원. 모바일 브라우저에서는 인쇄 창이 열리지 않아 JSON·CSV 내보내기를 권장합니다.)
  - 가져오는 동안 로딩 표시, 완료 시 가져온 항목 수, 실패 시 오류 메시지를 보여줍니다.
  - 위치: **설정 → 데이터 관리**
- **한국어 UI와 사용성 개선**
  - 앱 전체를 한국어로 번역하고 Pretendard 폰트를 적용했습니다.
  - 지출·카테고리·예산 표에서 체크한 항목을 한 번에 삭제할 수 있습니다.
  - 예시 데이터를 중복으로 추가하기 전에 확인 창을 띄웁니다.

## 📱 화면

| 화면 | Desktop | Mobile |
|---|---|---|
| 대시보드 | <img src="./docs/screenshots/dashboard-desktop.png" width="480" /> | <img src="./docs/screenshots/dashboard-mobile.png" width="200" /> |
| 지출 목록 | <img src="./docs/screenshots/expenses-desktop.png" width="480" /> | <img src="./docs/screenshots/expenses-mobile.png" width="200" /> |
| 물가 대비 지출 분석 | <img src="./docs/screenshots/cpi-desktop.png" width="480" /> | <img src="./docs/screenshots/cpi-mobile.png" width="200" /> |
| 설정 · 데이터 관리 | <img src="./docs/screenshots/settings-desktop.png" width="480" /> | <img src="./docs/screenshots/settings-mobile.png" width="200" /> |

태블릿(768px)에서는 사이드바가 아이콘만 남는 형태로 줄어듭니다.

<img src="./docs/screenshots/dashboard-tablet.png" width="360" />

## 🎨 UI 프레임워크와 반응형 구현

- **CSS Framework:** Tailwind CSS 4의 유틸리티 클래스로 레이아웃·간격·색상을 구성했습니다.
- **UI 컴포넌트:** shadcn/ui 방식(Radix UI 기반)의 컴포넌트를 `src/components/ui`에 두고 사용합니다. 버튼, 카드, 표, 다이얼로그 등이 같은 스타일을 공유합니다.
- **테마 커스터마이징:** `src/styles/colors.css`의 CSS 변수로 라이트·다크 모드 색상을 관리하고, 한국어 가독성을 위해 기본 글꼴을 Pretendard로 바꿨습니다. 예산 소진율 경고는 주황·빨강으로 구분합니다.
- **반응형:**
  - Tailwind 반응형 접두사(`sm`·`md`·`lg`)로 화면 크기에 따라 그리드와 배치를 바꿉니다.
  - 데스크톱에서는 고정 사이드바, 태블릿에서는 아이콘만 남은 사이드바, 모바일에서는 하단 탭 바와 메뉴 버튼으로 여는 사이드바를 사용합니다.
  - 입력 창은 데스크톱에서 가운데 다이얼로그, 모바일에서 아래에서 올라오는 드로어로 열립니다(`responsive-modal`).
  - 지출·예산·카테고리 표는 데스크톱용 표와 모바일용 카드 목록을 따로 제공합니다(`desktop-view` / `mobile-view`).

## 💬 발표 피드백 및 반영

| 피드백 | 검토 내용 | 반영 결과 |
|---|---|---|
| 노트북과 휴대폰에서 같은 데이터를 볼 수 없다 (브라우저마다 따로 저장됨) | 로그인과 서버 동기화를 검토했지만, 가계부는 민감한 금융 정보라 서버 없이 기기에만 저장하는 원래 설계를 유지하고 일정도 고려해 이번 범위에서는 제외했습니다. | JSON 백업·복원으로 기기 간 데이터를 옮길 수 있게 했습니다. 실시간 동기화는 향후 과제로 남깁니다. |

> **기기 간 데이터 옮기기:** 기존 기기에서 **설정 → 데이터 관리 → JSON** 으로 내보낸 뒤, 새 기기에서 같은 화면의 **가져오기**로 파일을 선택합니다.

## 🔧 주요 변경 사항

| PR | 담당 | 내용 |
|---|---|---|
| [#1](https://github.com/Kyeonghee109/tailexpense_OSS/pull/1)~[#6](https://github.com/Kyeonghee109/tailexpense_OSS/pull/6) | 박주아 | 공공데이터 가격 API 연동 및 가격 비교 기능 |
| [#3](https://github.com/Kyeonghee109/tailexpense_OSS/pull/3) | 민경희 | 개발 환경 구축, React 19 호환 의존성 업데이트 |
| [#7](https://github.com/Kyeonghee109/tailexpense_OSS/pull/7) | 민경희 | 예산 임계치 알림 및 대시보드 경고 색상, 지출 수정 저장 버그 수정 |
| [#8](https://github.com/Kyeonghee109/tailexpense_OSS/pull/8) | 민경희 | Vercel 배포 오류 수정 (`pnpm-lock.yaml` 갱신) |
| [#9](https://github.com/Kyeonghee109/tailexpense_OSS/pull/9) | 박주아 | KOSIS 소비자물가지수 API 연동 및 비교 배너 |
| [#11](https://github.com/Kyeonghee109/tailexpense_OSS/pull/11) | 민경희 | 반복 지출 자동 기록 및 관리 화면, Reminders 삭제, 모바일 입력 창 스크롤 수정 |
| [#12](https://github.com/Kyeonghee109/tailexpense_OSS/pull/12) | 민경희 | 연령대별 지출 비교 (KOSIS 가계동향조사·가계금융복지조사) |
| [#13](https://github.com/Kyeonghee109/tailexpense_OSS/pull/13) | 민경희 | 지출 추이 일별 합계 표시, 예산 알림·물가 배너 해당 월 표시 |
| [#14](https://github.com/Kyeonghee109/tailexpense_OSS/pull/14) | 박주아 | 물가 대비 지출 분석 차트, 카테고리–물가 품목 연결 |
| [#15](https://github.com/Kyeonghee109/tailexpense_OSS/pull/15) | 박주아 | 물가상승률 계산 수정 |
| [#16](https://github.com/Kyeonghee109/tailexpense_OSS/pull/16) | 민경희 | 앱 전체 한국어화, 폰트·UI 정리, 물가 차트 디자인 통일, 일괄 삭제, 반복 지출 추가 버튼, 지난달 대비 계산 수정 |
| [#17](https://github.com/Kyeonghee109/tailexpense_OSS/pull/17) | 민경희 | README 갱신 |
| [#18](https://github.com/Kyeonghee109/tailexpense_OSS/pull/18) | 민경희 | 예시 데이터 날짜 보정, 중복 추가 방지 확인 창, 월별 예산 그래프 순서 수정 |
| [#19](https://github.com/Kyeonghee109/tailexpense_OSS/pull/19), [#20](https://github.com/Kyeonghee109/tailexpense_OSS/pull/20) | 박주아 | 데이터 내보내기·가져오기(JSON·CSV·PDF) 구현 및 오류 수정 |
| [#21](https://github.com/Kyeonghee109/tailexpense_OSS/pull/21) | 민경희 | Safari 등에서 이전 버전 페이지가 뜨는 문제 수정 (서비스워커 제거) |
| [#22](https://github.com/Kyeonghee109/tailexpense_OSS/pull/22) | 민경희 | 배포 환경에서도 예시 데이터 버튼 표시 (발표 시연용) |
| [#23](https://github.com/Kyeonghee109/tailexpense_OSS/pull/23) | 민경희 | README 보완, LICENSE 추가, 금액 정수 표시, CSV 파일 선택 오류 수정 |
| [#24](https://github.com/Kyeonghee109/tailexpense_OSS/pull/24) | 민경희 | CSV 가져오기 중복 방지 |
| [#25](https://github.com/Kyeonghee109/tailexpense_OSS/pull/25) | 박주아 | KOSIS 소비자물가지수 2025년 기준 개편 대응 (통계표 변경) |
| [#26](https://github.com/Kyeonghee109/tailexpense_OSS/pull/26) | 민경희 | 전체 테스트 후 버그 수정: 2글자 카테고리 허용, 같은 달 예산 중복 방지, 통화 목록에 나라 이름 표시, 도넛 차트 금액 넘침, 반복 지출 알림 한국어화, 예산 연도 범위, README 화면 캡처 |

**변경·추가된 주요 파일**

- `src/utils/budget-alert.ts`: 예산 소진율 계산과 임계치 알림
- `src/pages/dashboard/home/sections/budget-usage.tsx`: 소진율에 따른 막대 색상
- `src/components/modals/expense/create`, `update`: 지출 저장 후 임계치 검사
- `src/api/kosis-api.ts`, `src/components/cpi-banner.tsx`: KOSIS 물가지수 조회와 비교 배너
- `src/api/price-api.ts`, `src/components/price-comparison-box.tsx`: 공공데이터 생필품 가격 조회
- `vercel.json`, `vite.config.ts`: KOSIS API 프록시 설정
- `src/db/services/recurring-expense.ts`, `src/hooks/use-recurring-scheduler.ts`: 반복 지출 저장과 자동 기록 스케줄러
- `src/pages/dashboard/recurring`, `src/components/modals/recurring`: 반복 지출 관리 화면
- `src/api/kosis-household-api.ts`, `src/pages/dashboard/home/sections/age-comparison.tsx`: 연령대별 지출 통계 조회와 비교 그래프
- `src/pages/dashboard/home/sections/cpi-comparison-chart.tsx`, `src/utils/cpi-category-mapping.ts`: 물가 대비 지출 분석 차트와 카테고리–물가 품목 연결
- `src/components/common/bulk-delete-button.tsx`: 표 선택 삭제
- `src/utils/zod-ko.ts`: 입력 오류 메시지 한국어화
- `src/db/services/backup.ts`, `src/pages/dashboard/settings/sections/data-management`: 데이터 내보내기·가져오기

## 🚀 실행 방법

### 요구 사항

- Node.js 18 이상
- pnpm 9 (`npm install -g pnpm`)

### 설치 및 실행

```bash
git clone https://github.com/Kyeonghee109/tailexpense_OSS.git
cd tailexpense_OSS
pnpm install
pnpm dev
```

브라우저에서 http://localhost:5173 을 엽니다.

### 환경 변수

저장소의 `.env` 파일에는 DB 설정(`VITE_APP_DB_NAME`, `VITE_APP_DB_VERSION`)만 들어 있고 API 키는 없습니다. 프로젝트 루트에 `.env.local` 파일을 만들어 아래 키를 넣습니다. `.env.local`은 `.gitignore`에 포함되어 저장소에 올라가지 않습니다.

```bash
# KOSIS 공유서비스(https://kosis.kr/openapi/)에서 발급
VITE_KOSIS_API_KEY=KOSIS_인증키

# 공공데이터포털(https://www.data.go.kr/)의 생필품 가격 정보 API에서 발급
VITE_PRICE_API_KEY=공공데이터_인증키

# (선택) 배포 환경에서 예시 데이터 버튼을 숨기려면 false (개발 환경에서는 항상 표시)
# VITE_SHOW_SEED=false
```

> `VITE_`로 시작하는 값은 빌드 결과물에 포함되어 브라우저에서 볼 수 있습니다. 공개되면 안 되는 키는 넣지 마세요.

### 스크립트

| 명령어 | 설명 |
|---|---|
| `pnpm dev` | 개발 서버 실행 |
| `pnpm build` | 배포용 빌드 |
| `pnpm preview` | 빌드 결과 미리보기 |
| `pnpm lint` | ESLint 검사 |

> 이 프로젝트는 pnpm을 사용합니다. `npm install`을 쓰면 잠금 파일이 맞지 않아 Vercel 배포가 실패할 수 있습니다.

## ☁️ 배포

- **Vercel URL:** https://tailexpense-oss-rose.vercel.app/
- `main` 브랜치에 merge되면 Vercel이 자동으로 배포합니다.
- 환경 변수는 Vercel 프로젝트의 **Settings → Environment Variables**에 등록하고, 등록 후 **Redeploy**해야 적용됩니다.

## 🛠️ 기술 스택

React 19, TypeScript, Vite, Tailwind CSS 4, Radix UI, Recharts, React Hook Form + Zod, React Router 7, IndexedDB(idb)

## 👥 팀

| 이름 | 역할 |
|---|---|
| 민경희 | 예산 임계치 알림, 반복 지출, 연령대별 지출 비교, 한국어화·UI, 배포 및 환경 구축 |
| 박주아 | 공공데이터·KOSIS API 연동, 물가 대비 지출 분석, 데이터 내보내기·가져오기 |

## ⚠️ 한계 및 향후 계획

- **기기 간 실시간 동기화 없음:** 데이터가 각 브라우저에 저장되므로 기기를 바꾸면 JSON 백업으로 직접 옮겨야 합니다. 이후 로그인과 클라우드 DB(예: Supabase)를 붙여 동기화하는 것을 검토합니다. 데이터 처리는 `src/db/services`에 모여 있어 저장소만 바꾸는 방식으로 확장할 수 있습니다.
- **모바일 PDF 내보내기 미지원:** PDF 보고서는 숨긴 iframe에서 인쇄 창을 여는 방식이라 모바일 브라우저에서는 인쇄 창이 열리지 않습니다. 보고서를 새 탭으로 열어 공유·인쇄 메뉴로 저장하는 방식으로 개선할 수 있습니다.
- **알려진 문제 (향후 수정):**
  - 설정에서 연령대를 저장한 뒤 새로고침하면, 값은 저장되어 있지만 선택 칸에 "연령대 선택"으로 보입니다. 다른 메뉴에 다녀오면 정상으로 표시됩니다.
  - 모바일 카드 목록에는 선택 체크박스가 없어 일괄 삭제는 데스크톱·태블릿 화면에서만 할 수 있습니다.
  - 없는 주소로 들어가면 전용 안내 페이지 없이 기본 오류 화면이 나옵니다.
- **API 키 노출:** 서버 없이 브라우저에서 공공 API를 직접 호출하므로 키가 네트워크 요청에 보입니다. 서버리스 함수로 프록시하면 개선할 수 있습니다.

## 📄 License

원본 프로젝트 [tonmoydeb404/tailexpense](https://github.com/tonmoydeb404/tailexpense)의 라이선스(MIT)를 따릅니다. 원본 저장소에는 별도 LICENSE 파일이 없고 README에 MIT License로 명시되어 있어, 이 저장소의 [LICENSE](./LICENSE) 파일에 원작자 저작권 고지를 포함했습니다.
