# 빌드 버전 표기 방법

헤더 사용자 메뉴(드롭다운) 하단에 표시되는 **현재 빌드 버전 정보**에 대한 설명입니다. 배포된 버전 확인 및 이슈 추적 시 참고용으로 사용합니다.

---

## 표시 위치 및 형식

- **위치**: 헤더 오른쪽 사용자 아이콘 클릭 → 드롭다운 **로그아웃 버튼 바로 아래**
- **표기 예시**: `v0.0.000 · build-1739123456789`

| 항목 | 설명 |
|------|------|
| **v0.0.000** | 앱 버전 (`package.json`의 `version`, 형식: v{major}.{minor}.{patch}) |
| **build-1739...** | 해당 빌드 시점 ID (빌드할 때마다 새로 생성) |

---

## 값의 출처

| 환경 변수 | 설정 위치 | 설명 |
|-----------|------------|------|
| `NEXT_PUBLIC_APP_VERSION` | `next.config.mjs` → `package.json`의 `version` 읽어서 주입 | 앱 버전 (예: 0.0.001) |
| `NEXT_PUBLIC_BUILD_ID` | `next.config.mjs` → 빌드 시 `'build-' + Date.now()` | 빌드 시점 식별자 |

- 두 값 모두 **빌드 시점**에 `next.config.mjs`에서 설정되며, 클라이언트 번들에 `NEXT_PUBLIC_*` 형태로 포함됩니다.
- 개발 서버(`pnpm run dev`)에서는 config 로드 시점의 값이 사용되고, **실제 배포용 빌드**(`pnpm run build` / `build:stg` / `build:prod`)를 실행할 때마다 `NEXT_PUBLIC_BUILD_ID`가 새로 생성됩니다.

---

## 앱 버전 변경 방법

**의도적으로 버전을 올릴 때**는 `package.json`의 `version`만 수정하면 됩니다.

```json
{
  "name": "vuexy-mui-nextjs-admin-template",
  "version": "0.0.001"
}
```

- **버전 형식**: `v0.0.000` 형태 (major.minor.patch). 예: `0.0.001`, `0.0.002`, `0.1.000` 등으로 변경 후 빌드하면, 드롭다운에 표시되는 **v0.0.000** 부분이 해당 값으로 바뀝니다.
- `NEXT_PUBLIC_APP_VERSION`은 `next.config.mjs`에서 `package.json`을 읽어 자동으로 넣으므로, **별도 env 파일이나 스크립트 수정은 필요 없습니다.**

---

## 빌드 ID (build-...)

- **역할**: “이 화면이 어떤 빌드 결과물인지” 구분할 때 사용 (배포/캐시 이슈 확인 등).
- **변경 시점**: `pnpm run build`(또는 `build:dev` / `build:stg` / `build:prod`)를 실행할 때마다 새로 생성됩니다.
- **형식**: `build-` + 타임스탬프 (예: `build-1739123456789`).
- 수동으로 변경하거나 맞출 필요는 없습니다.

---

## 관련 파일

| 파일 | 역할 |
|------|------|
| `package.json` | `version` 필드 → 앱 버전 소스 |
| `next.config.mjs` | `package.json` 읽기, `NEXT_PUBLIC_APP_VERSION` / `NEXT_PUBLIC_BUILD_ID` 주입 |
| `src/components/_template/layout/shared/UserDropdown.jsx` | 드롭다운 내 버전 텍스트 렌더링 |

---

## 요약

- **앱 버전만 바꿀 때**: `package.json`의 `version` 수정 후 빌드.
- **표시 위치**: 사용자 메뉴(드롭다운) → 로그아웃 버튼 아래.
- **표기**: `v{앱 버전} · {빌드 ID}` (둘 다 있을 때).
