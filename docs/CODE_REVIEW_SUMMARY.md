# 프로젝트 코드 검토 요약

검토 일자: 2025-02 기준

## 수정 완료된 항목

### 1. FindAccountCard – 존재하지 않는 import (런타임 오류 가능)

- **파일**: `src/app/(blank-layout-pages)/(auth)/find-account/_components/FindAccountCard.jsx`
- **문제**: `AuthLink`를 `@/app/.../shared`에서 import 하지만, 해당 모듈에는 `AuthLink`가 export 되어 있지 않음. 실제로 컴포넌트 내부에서도 사용하지 않음.
- **조치**: `AuthLink` import 제거.

### 2. baseApi – basePath 미반영 (배포 환경 버그)

- **파일**: `src/api/baseApi.js`
- **문제**: `redirectToLogin()`에서 `window.location.href = '/login'`으로 고정. `NEXT_PUBLIC_BASEPATH`(예: `/cloudgate`)를 쓰는 환경에서는 로그인 페이지가 `/cloudgate/login`인데, 리다이렉트가 `/login`으로 가서 404 또는 잘못된 페이지로 이동할 수 있음.
- **조치**: `BASE_PATH` 상수 및 `getLoginPath()` 도입, `redirectToLogin()`에서 `getLoginPath()` 사용하도록 수정.

### 3. baseApi – ESLint default export 경고

- **파일**: `src/api/baseApi.js`
- **문제**: `import/no-anonymous-default-export` – 객체 리터럴을 바로 `export default` 하고 있음.
- **조치**: `baseApiClient` 변수에 할당 후 `export default baseApiClient` 로 변경.

---

## 참고 사항 (수정 없음)

### Next.js / 설정

- **rewrites + output: 'export'**: `next.config.mjs`에서 `output: 'export'` 사용 시 rewrites는 빌드 시 정적 export에 반영되지 않는다는 경고가 있음. 개발 시에만 rewrites가 동작하도록 이미 주석/분기로 설명되어 있어 의도된 구성으로 보임.
- **router.replace('/login')**: `useAuth`, `AuthProvider` 등에서 사용하는 `router.replace('/login')`은 Next.js 라우터가 basePath를 자동으로 붙이므로 별도 수정 불필요.

### ESLint

- `pnpm run lint` 시 다수의 스타일 규칙 위반이 있음:
  - `padding-line-between-statements`, `newline-before-return`, `lines-around-comment`, `import/order` 등.
- 빌드 설정에 `eslint.ignoreDuringBuilds: true`가 있어 빌드는 통과하지만, 일관된 코드 스타일을 위해 `pnpm run lint:fix` 실행 후 남는 항목을 수동으로 정리하는 것을 권장.

### 로직/훅

- **LoginCard.jsx**: `useCallback` 의존성 배열에 `dispatch`가 누락되었다는 `react-hooks/exhaustive-deps` 경고가 있음. 동작에는 큰 문제 없을 수 있으나, 의존성을 맞추거나 eslint-disable 주석을 명시적으로 두는 것을 권장.

---

## 요약

| 구분 | 내용 |
|------|------|
| **즉시 수정한 항목** | FindAccountCard `AuthLink` 제거, baseApi basePath 반영 및 default export 정리 |
| **권장** | `pnpm run lint:fix` 실행 후 남는 lint 수동 정리, LoginCard useCallback 의존성 검토 |
| **빌드** | 코드 변경으로 인한 빌드 실패 없음 (환경 네트워크 제한으로 인한 Google Fonts fetch 실패는 별도 이슈) |
