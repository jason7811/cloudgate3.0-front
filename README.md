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
pnpm run dev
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

---

**템플릿 버전**: 4.0.0
