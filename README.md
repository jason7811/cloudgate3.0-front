# Vuexy MUI Next.js Admin Template

이 프로젝트는 Material-UI와 Next.js를 기반으로 한 관리자 대시보드 템플릿입니다.

## 📋 목차

- [기술 스택](#기술-스택)
- [시작하기](#시작하기)
- [스켈레톤 설계](#스켈레톤-설계)
- [프로젝트 구조](#프로젝트-구조)
- [주요 기능](#주요-기능)
- [개발 스크립트](#개발-스크립트)
- [설정](#설정)

## 🔧 기술 스택

### 핵심 프레임워크

| 기술          | 버전     | 용도                               |
| ------------- | -------- | ---------------------------------- |
| **Next.js**   | `15.1.2` | React 프레임워크 (App Router 사용) |
| **React**     | `18.3.1` | UI 라이브러리                      |
| **React DOM** | `18.3.1` | React DOM 렌더링                   |

### UI 라이브러리

| 기술                     | 버전            | 용도                            |
| ------------------------ | --------------- | ------------------------------- |
| **@mui/material**        | `6.2.1`         | Material-UI 컴포넌트 라이브러리 |
| **@mui/lab**             | `6.0.0-beta.19` | MUI 실험적 컴포넌트             |
| **@mui/material-nextjs** | `6.2.1`         | Next.js용 MUI 통합              |
| **@emotion/react**       | `11.14.0`       | CSS-in-JS 라이브러리            |
| **@emotion/styled**      | `11.14.0`       | 스타일드 컴포넌트               |
| **@emotion/cache**       | `11.14.0`       | Emotion 캐시 관리               |

### 스타일링

| 기술                    | 버전      | 용도                              |
| ----------------------- | --------- | --------------------------------- |
| **Tailwind CSS**        | `3.4.17`  | 유틸리티 우선 CSS 프레임워크      |
| **tailwindcss-logical** | `3.0.1`   | RTL 지원을 위한 Tailwind 플러그인 |
| **PostCSS**             | `8.4.49`  | CSS 변환 도구                     |
| **Autoprefixer**        | `10.4.20` | CSS 벤더 프리픽스 자동 추가       |
| **stylis**              | `4.3.4`   | CSS 전처리기                      |
| **stylis-plugin-rtl**   | `2.1.1`   | RTL 스타일 변환                   |

### 유틸리티 라이브러리

| 기술                        | 버전     | 용도               |
| --------------------------- | -------- | ------------------ |
| **@floating-ui/react**      | `0.27.2` | 플로팅 UI 포지셔닝 |
| **react-perfect-scrollbar** | `1.5.8`  | 커스텀 스크롤바    |
| **react-use**               | `17.6.0` | React 훅 모음      |
| **react-colorful**          | `5.6.1`  | 컬러 피커 컴포넌트 |
| **classnames**              | `2.5.1`  | 클래스 이름 조합   |

### 아이콘

| 기술               | 버전      | 용도                  |
| ------------------ | --------- | --------------------- |
| **@iconify/json**  | `2.2.286` | Iconify 아이콘 데이터 |
| **@iconify/tools** | `4.1.1`   | 아이콘 처리 도구      |
| **@iconify/utils** | `2.2.1`   | 아이콘 유틸리티       |

### 개발 도구

| 기술                       | 버전      | 용도                   |
| -------------------------- | --------- | ---------------------- |
| **ESLint**                 | `8.57.1`  | JavaScript/JSX 린터    |
| **eslint-config-next**     | `15.1.2`  | Next.js ESLint 설정    |
| **eslint-config-prettier** | `9.1.0`   | Prettier와 ESLint 통합 |
| **Prettier**               | `3.4.2`   | 코드 포맷터            |
| **Stylelint**              | `16.12.0` | CSS 린터               |
| **TSX**                    | `4.19.2`  | TypeScript 실행 도구   |

### 기타

| 기술                      | 버전    | 용도                       |
| ------------------------- | ------- | -------------------------- |
| **postcss-styled-syntax** | `0.7.0` | PostCSS 스타일드 문법 지원 |
| **server-only**           | `0.0.1` | 서버 전용 모듈 마커        |

## 🚀 시작하기

### 사전 요구사항

- **Node.js**: 18.x 이상
- **pnpm**: 패키지 매니저 (또는 npm, yarn)

### 설치

1. 의존성 설치:

```bash
pnpm install
# 또는
npm install
# 또는
yarn install
```

2. 개발 서버 실행:

```bash
pnpm dev
# 또는
npm run dev
# 또는
yarn dev
```

3. 브라우저에서 [http://localhost:3000](http://localhost:3000) 접속

### 빌드

프로덕션 빌드:

```bash
pnpm build
```

프로덕션 서버 실행:

```bash
pnpm start
```

## 🏗️ 스켈레톤 설계

### 스켈레톤 설계란?

스켈레톤 설계는 상세 기능 명세가 나오기 전에 프로젝트의 기본 골격을 설계하는 작업입니다. 이를 통해 향후 개발 방향을 명확히 하고, 팀 간 협업 시 공통된 구조를 공유할 수 있습니다.

### 현재 구현된 스켈레톤 구조

#### 1. 라우팅 구조 (App Router)

메뉴 트리를 기반으로 모든 페이지의 기본 스켈레톤을 생성했습니다:

```
app/
├── (blank-layout-pages)/      # 인증 관련 페이지
│   ├── login/                 # 로그인
│   └── signup/                # 회원가입
└── (dashboard)/                # 대시보드 레이아웃
    ├── dashboard/              # 대시보드
    │   └── profile/            # 프로필
    ├── consultation-desk/     # 상담데스크
    │   ├── chat/               # 채팅상담데스크
    │   ├── tickets/            # 티켓
    │   │   ├── my-tickets/     # 나에게 할당된 티켓
    │   │   └── all-tickets/    # 전체 티켓
    │   └── messages/           # 메시지
    │       ├── send/           # 메시지 발송
    │       ├── templates/      # 메시지 템플릿
    │       └── history/        # 메시지 발송 내역
    ├── consultation-analysis/  # 상담 분석
    │   ├── ticket-analysis/    # 티켓 분석
    │   ├── consultation-analysis/  # 상담 분석
    │   ├── message-analysis/   # 메시지 분석
    │   ├── performance-analysis/   # 성과 분석
    │   ├── survey-analysis/    # 설문조사 분석
    │   └── report-analysis/    # 리포트 분석
    ├── member-management/      # 회원 관리
    │   ├── accounts/           # 계정 관리
    │   ├── roles/              # 역할 관리
    │   └── attendance/        # 상담사 근태 관리
    ├── security/               # 보안 관리
    ├── brand-settings/         # 브랜드 설정
    │   ├── brand-management/   # 브랜드 관리
    │   ├── integration-management/  # 연동 관리
    │   ├── chat-consultation-management/  # 채팅 상담 관리
    │   ├── consultation-management/  # 상담 관리
    │   └── survey-management/  # 설문조사 관리
    └── design-system/          # 디자인 시스템
```

#### 2. 기능별 모듈 구조 (Features)

각 기능을 독립적인 모듈로 관리하기 위한 `features` 디렉토리를 준비했습니다:

```
features/
├── consultation-desk/      # 상담데스크 관련 기능
│   ├── components/         # 해당 기능의 컴포넌트
│   ├── hooks/              # 해당 기능의 훅
│   ├── utils/              # 해당 기능의 유틸리티
│   ├── types/              # TypeScript 타입 정의 (사용 시)
│   └── constants/          # 상수 정의
├── consultation-analysis/  # 상담 분석 관련 기능
├── member-management/      # 회원 관리 관련 기능
└── brand-settings/         # 브랜드 설정 관련 기능
```

> **참고**: 상세 기능 명세가 나오면 각 기능별로 필요한 컴포넌트, 훅, 유틸리티를 `features` 디렉토리에 추가하여 모듈화하여 관리할 수 있습니다.

#### 3. 디자인 시스템 페이지

프로젝트에서 사용하는 재사용 가능한 컴포넌트들을 전시하는 디자인 시스템 페이지를 구현했습니다.

- `/design-system` 경로에서 확인 가능
- 현재 전시 컴포넌트:
  - TextField
  - Button
  - Avatar
  - Badge
  - Chip
  - IconButton
  - Autocomplete
  - TabList

#### 4. 네비게이션 메뉴 데이터

메뉴 트리를 기반으로 네비게이션 메뉴 데이터를 구조화했습니다:

- `src/data/navigation/verticalMenuData.jsx` - 수직 메뉴 데이터
- `src/data/navigation/horizontalMenuData.jsx` - 수평 메뉴 데이터

### 다음 단계

상세 기능 명세가 나오면:

1. **기능 구현**: 각 페이지의 스켈레톤을 실제 기능으로 구현
2. **컴포넌트 개발**: `features` 디렉토리에 기능별 컴포넌트 추가
3. **API 연동**: 서버와의 통신 구조 설계 및 구현
4. **상태 관리**: 필요한 경우 전역 상태 관리 구조 추가
5. **테스트**: 단위 테스트 및 통합 테스트 추가

### 디렉토리 구조 설계 원칙

1. **기능별 모듈화**: 각 기능은 독립적인 폴더로 관리
2. **재사용성**: 공통 컴포넌트는 `@core/components`에 배치
3. **확장성**: 향후 기능 추가 시 기존 구조에 최소한의 영향만 미치도록 설계
4. **명확성**: 폴더 및 파일 명명은 명확하고 일관성 있게 유지

## 📁 프로젝트 구조

```
src/
├── @core/              # 핵심 공통 컴포넌트 및 유틸리티
│   ├── components/     # 재사용 가능한 컴포넌트
│   │   ├── mui/        # MUI 커스텀 컴포넌트
│   │   ├── custom-inputs/  # 커스텀 입력 컴포넌트
│   │   └── ...         # 기타 공통 컴포넌트
│   ├── contexts/       # React Context
│   ├── hooks/          # 커스텀 훅
│   ├── styles/         # 공통 스타일
│   ├── theme/          # 테마 설정
│   └── utils/          # 유틸리티 함수
├── @layouts/           # 레이아웃 컴포넌트
│   ├── components/     # 레이아웃별 컴포넌트
│   └── styles/         # 레이아웃 스타일
├── @menu/              # 메뉴 시스템
│   ├── components/     # 메뉴 컴포넌트
│   ├── contexts/       # 메뉴 컨텍스트
│   ├── hooks/          # 메뉴 훅
│   └── styles/         # 메뉴 스타일
├── app/                # Next.js App Router 페이지
│   ├── (blank-layout-pages)/  # 블랭크 레이아웃 페이지
│   │   ├── login/      # 로그인 페이지
│   │   └── signup/     # 회원가입 페이지
│   ├── (dashboard)/    # 대시보드 레이아웃
│   │   ├── dashboard/  # 대시보드 관련 페이지
│   │   ├── consultation-desk/  # 상담데스크 페이지
│   │   ├── consultation-analysis/  # 상담 분석 페이지
│   │   ├── member-management/  # 회원 관리 페이지
│   │   ├── security/   # 보안 관리 페이지
│   │   ├── brand-settings/  # 브랜드 설정 페이지
│   │   └── design-system/  # 디자인 시스템 페이지
│   └── layout.jsx      # 루트 레이아웃
├── assets/             # 정적 자산
│   └── iconify-icons/  # 아이콘 번들
├── components/          # 페이지 컴포넌트
├── configs/            # 설정 파일
├── data/               # 데이터 파일
│   └── navigation/    # 네비게이션 메뉴 데이터
├── features/           # 기능별 모듈 (스켈레톤 구조 준비 완료)
├── utils/              # 유틸리티
└── views/              # 뷰 컴포넌트
```

## ✨ 주요 기능

- ✅ **Next.js 15** App Router 사용
- ✅ **Material-UI v6** 완전 통합
- ✅ **다크/라이트 모드** 지원
- ✅ **RTL (Right-to-Left)** 지원
- ✅ **수평/수직 레이아웃** 선택 가능
- ✅ **반응형 디자인**
- ✅ **커스터마이저** - 실시간 테마 설정
- ✅ **완벽한 스크롤바** 지원
- ✅ **Iconify** 아이콘 시스템
- ✅ **Tailwind CSS** 유틸리티 클래스

## 🛠️ 개발 스크립트

| 명령어             | 설명                            |
| ------------------ | ------------------------------- |
| `pnpm dev`         | 개발 서버 실행 (Turbopack 사용) |
| `pnpm build`       | 프로덕션 빌드                   |
| `pnpm start`       | 프로덕션 서버 실행              |
| `pnpm lint`        | 코드 린팅                       |
| `pnpm lint:fix`    | 코드 린팅 및 자동 수정          |
| `pnpm format`      | Prettier로 코드 포맷팅          |
| `pnpm build:icons` | Iconify 아이콘 번들 생성        |

## ⚙️ 설정

### 테마 설정

`src/configs/themeConfig.js`에서 다음 항목을 설정할 수 있습니다:

- **mode**: `'system'`, `'light'`, `'dark'`
- **skin**: `'default'`, `'bordered'`
- **layout**: `'vertical'`, `'collapsed'`, `'horizontal'`
- **contentWidth**: `'compact'`, `'wide'`
- 네비게이션 바 설정
- 푸터 설정

> **참고**: 로컬 개발 서버에서 일부 설정 변경은 쿠키에 저장된 값 때문에 즉시 반영되지 않을 수 있습니다. 커스터마이저의 리셋 버튼을 사용하거나 브라우저 쿠키를 삭제해야 합니다.

### 경로 별칭 (Path Aliases)

`jsconfig.json`에 정의된 경로 별칭:

- `@/*` → `./src/*`
- `@core/*` → `./src/@core/*`
- `@layouts/*` → `./src/@layouts/*`
- `@menu/*` → `./src/@menu/*`
- `@assets/*` → `./src/assets/*`
- `@components/*` → `./src/components/*`
- `@configs/*` → `./src/configs/*`
- `@views/*` → `./src/views/*`

### Next.js 설정

`next.config.mjs`에서 설정 가능:

- **basePath**: 프로젝트 기본 경로 (환경 변수 `BASEPATH` 사용)
- **redirects**: URL 리다이렉션 설정

## 📝 라이선스

Commercial License

## 🔗 추가 리소스

- [Next.js 문서](https://nextjs.org/docs)
- [Material-UI 문서](https://mui.com/)
- [Tailwind CSS 문서](https://tailwindcss.com/docs)
- [Iconify 문서](https://iconify.design/)

---

**템플릿 버전**: 4.0.0
