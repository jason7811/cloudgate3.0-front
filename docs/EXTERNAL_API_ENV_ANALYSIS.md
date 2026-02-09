# 외부 API 요청 방식 자동 전환 분석

## 목표

빌드/실행 환경에 따라 **프록시**(상대 경로) vs **직접 호출**(절대 URL)을 자동으로 선택하고,  
`externalApiDev.js` / `externalApiProd.js` 두 파일을 하나로 통합할 수 있는지 분석합니다.

---

## 현재 구조 요약

| 환경 | 사용 파일 | BASE_URL | rewrites |
|------|-----------|----------|----------|
| localhost (`pnpm dev`) | externalApiDev | `/aichatapi` (상대) | ✅ next.config rewrites → tess.himart.co.kr |
| 스테이징/실서비스 (정적 배포) | externalApiProd | `https://tess.himart.co.kr/aichatapi` | ❌ (정적 export 에서 rewrites 미적용) |

- **프록시 사용** = 개발(localhost) → CORS 없음  
- **프록시 미사용** = 실서비스 → API 서버 CORS 허용 필요

---

## 자동 전환 가능 여부: **가능**

두 가지 방식으로 환경에 따라 요청 방식을 바꿀 수 있습니다.

---

## 방식 1: 빌드 시점 환경 변수 (권장)

**NEXT_PUBLIC_*** 값을 빌드 시점에 박아서, 그에 따라 BASE_URL을 결정합니다.

- `next dev` → `.env.development` 로드 → 프록시 사용
- `next build` → `.env.production` 로드 → 직접 호출

### 설정 예시

```bash
# .env.development
NEXT_PUBLIC_USE_API_PROXY=true

# .env.production
NEXT_PUBLIC_USE_API_PROXY=false
```

### 코드 예시

```javascript
const basePath = process.env.NEXT_PUBLIC_BASEPATH ?? ''
const useProxy = process.env.NEXT_PUBLIC_USE_API_PROXY === 'true'

const BASE_URL = useProxy
  ? `${basePath}/aichatapi`
  : 'https://tess.himart.co.kr/aichatapi'
```

### 장점

- Next.js의 개발/프로덕션 환경 구분과 일치
- 한 번 빌드하면 동작이 고정되어 예측 가능
- SSR/빌드 시점에서도 `process.env`로 동일하게 사용 가능

### 단점

- `.env.development` / `.env.production` 에 변수 추가 필요 (기본값으로 처리 가능)

---

## 방식 2: 런타임(브라우저) hostname 감지

**실제 접속한 도메인**으로 프록시 여부를 결정합니다.

- `window.location.hostname === 'localhost'` → 상대 경로(프록시)
- 그 외(스테이징/실서비스 도메인) → 절대 URL(직접 호출)

### 코드 예시

```javascript
function getBaseURL() {
  if (typeof window === 'undefined') return `${basePath}/aichatapi` // SSR
  return window.location.hostname === 'localhost'
    ? `${basePath}/aichatapi`
    : 'https://tess.himart.co.kr/aichatapi'
}
const BASE_URL = getBaseURL()
```

### 장점

- **동일 빌드**를 로컬/스테이징/실서비스에 그대로 배포해도, 접속 URL만으로 동작 구분
- 별도 env 설정 없이 “localhost = 프록시, 그 외 = 직접” 규칙 하나로 통일

### 단점

- `next build` 후 `next start`로 로컬에서 프로덕션 빌드를 돌리면, hostname은 localhost인데 rewrites는 없어서 `/aichatapi` 404 가능 (일반적으로는 `pnpm dev`만 로컬에서 사용한다고 가정하면 무시 가능)
- axios 인스턴스 생성 시점에 이미 BASE_URL이 정해지므로, “실행 중에 도메인이 바뀌는” 경우는 고려하지 않아도 됨

---

## 방식 비교

| 항목 | 빌드 시점 env | 런타임 hostname |
|------|----------------|------------------|
| 설정 | .env에 NEXT_PUBLIC_USE_API_PROXY | 없음 |
| 빌드 | dev 빌드 / prod 빌드에 따라 동작 고정 | 하나의 빌드로 모든 환경 대응 가능 |
| SSR/빌드 타임 | 동일한 process.env로 처리 가능 | window 없음 → 기본값(예: 상대 경로) 필요 |
| 운영 예측 가능성 | 높음 | 보통 (localhost 규칙만 지키면 됨) |

---

## 결론 및 권장

- **자동 전환 가능**: 두 방식 모두 “실행/배포 환경에 따라 요청 방식이 바뀌는” 요구를 만족합니다.
- **권장**:  
  - **방식 1 (빌드 시점 env)**  
    - Next.js 관례와 맞고, dev/prod 구분이 명확함.  
    - `externalApiDev.js` / `externalApiProd.js`를 하나의 `externalApi.js`로 합치고,  
      `NEXT_PUBLIC_USE_API_PROXY` 로 BASE_URL만 분기하면 됩니다.
  - **방식 2 (런타임 hostname)**  
    - “같은 빌드로 여러 도메인에 배포”가 중요할 때 유용.  
    - 단일 `externalApi.js`에서 `getBaseURL()` 같은 런타임 분기만 넣으면 됩니다.

원하시면 `externalApi.js` 단일 파일로 합친 구체적인 패치(방식 1 또는 2 기준)도 작성해 드리겠습니다.
