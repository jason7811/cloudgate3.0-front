# 외부 API CORS 해결 가이드

## 개요

정적 배포 환경에서 외부 API(https://tess.himart.co.kr/aichatapi/) 호출 시 CORS 문제를 해결하는 방법입니다.

### 핵심 원칙
- **개발/프로덕션 모두 동일한 외부 API 주소 사용**: `https://tess.himart.co.kr/aichatapi/`
- **코드 변경 없이 환경별 자동 처리**

---

## 동작 방식

### 개발 환경 (localhost:3000)
```
브라우저 → /aichatapi/custinfoselect
         → [Next.js rewrites 프록시]
         → https://tess.himart.co.kr/aichatapi/custinfoselect
```
- Next.js 개발 서버의 `rewrites` 기능으로 자동 프록시
- CORS 문제 없음

### 프로덕션 (정적 배포)
```
브라우저 → https://tess.himart.co.kr/aichatapi/custinfoselect
         → [직접 호출]
```
- 정적 파일이므로 rewrites 작동하지 않음
- 외부 API 서버에서 CORS 허용 필요

---

## 사용 방법

### 1. API 함수 사용

```javascript
import { 
  getCustomerInfo, 
  getProductInfo, 
  getConsultHistory, 
  getSalesProductInfo 
} from '@/api/himart'

// 고객 조회
const customer = await getCustomerInfo('110047167')

// 상품 정보
const product = await getProductInfo('A6123E', '0000138610')

// 상담 이력
const history = await getConsultHistory('110047167')

// 세일즈툴 상품 정보
const salesProduct = await getSalesProductInfo('0000138610')
```

### 2. 새로운 API 추가

기존 API 목록:
- `/custinfoselect` - 고객 조회
- `/prdinfoselect` - 오프라인 상품 혜택 정보
- `/coninfoselect` - 상담 이력 조회
- `/saleprdselect` - 세일즈툴 상품 정보

새 API를 추가하려면 `src/api/himart/offlineApi.js`(오프라인 팀) 또는 `onlineApi.js`(온라인 팀)에 함수 추가:

```javascript
/**
 * 새로운 API 함수
 * @param {string} param - 파라미터
 * @returns {Promise} 응답 데이터
 */
export const getNewApiData = async (param) => {
  const response = await offlineApiClient.post('/newendpoint', {
    PARAM: param
  });
  return response.data;
};
```

또는 범용 함수 사용:

```javascript
import { postExternalApi } from '@/api/himart'

const result = await postExternalApi('/newendpoint', {
  PARAM1: 'value1',
  PARAM2: 'value2'
})
```

---

## 파일 구조

```
├── next.config.mjs              # rewrites 설정 (개발 환경 프록시)
├── .env.development             # 개발 환경 변수
├── .env.production              # 프로덕션 환경 변수
└── src/
    └── api/
        └── himart/
            ├── index.js         # himart API re-export
            ├── offlineApi.js    # 오프라인 팀 제공 API (tess.himart.co.kr/aichatapi)
            └── onlineApi.js     # 온라인 팀 제공 API (추가 예정)
```

---

## 환경별 설정

### next.config.mjs

```javascript
async rewrites() {
  return [
    {
      source: '/aichatapi/:path*',
      destination: 'https://tess.himart.co.kr/aichatapi/:path*'
    }
  ]
}
```

- 개발 모드에서만 작동
- `/aichatapi/*` 요청을 외부 API로 프록시

### src/api/himart/offlineApi.js (오프라인 팀)

```javascript
const BASE_URL = process.env.NODE_ENV === 'development' 
  ? '/aichatapi'  // 개발: 상대 경로 (rewrites 프록시)
  : 'https://tess.himart.co.kr/aichatapi';  // 프로덕션: 절대 경로
```

---

## 테스트

### 개발 환경 테스트

1. 개발 서버 실행:
```bash
pnpm run dev
```

2. http://localhost:3000/dashboard 접속

3. 외부 API 테스트 버튼 클릭

4. 브라우저 콘솔 확인:
```
[External API Request] POST /aichatapi/custinfoselect
[External API Response] 200 /custinfoselect
```

### 프로덕션 빌드 테스트

```bash
pnpm run build
```

빌드 완료 후 `out/` 폴더의 정적 파일 확인

---

## 주의사항

### ⚠️ 프로덕션 환경에서 CORS 필수

정적 배포 환경에서는 외부 API 서버(`https://tess.himart.co.kr`)에서 CORS를 허용해야 합니다.

백엔드에서 다음 헤더 추가 필요:
```
Access-Control-Allow-Origin: *
Access-Control-Allow-Methods: POST, OPTIONS
Access-Control-Allow-Headers: Content-Type, Authorization, Accept
```

### 대체 방안

만약 백엔드에서 CORS 허용이 불가능하다면:

1. **프록시 서버 구축** (Nginx, Cloudflare Workers 등)
2. **서버 사이드 렌더링 전환** (output: 'export' 제거)

---

## 문제 해결

### CORS 에러 발생 시

1. **개발 환경**:
   - Next.js 개발 서버 재시작: `pnpm run dev`
   - 브라우저 캐시 삭제
   - Network 탭에서 요청 URL 확인 (`/aichatapi/*`여야 함)

2. **프로덕션 환경**:
   - 백엔드 CORS 설정 확인
   - 브라우저 콘솔에서 정확한 에러 메시지 확인
   - OPTIONS 요청에 대한 응답 확인

### 네트워크 에러

```javascript
// 타임아웃 조정 (himart/offlineApi.js)
const offlineApiClient = axios.create({
  timeout: 60000  // 60초
});
```

---

## API 명세

### 공통 헤더

```
Accept: application/json
Content-Type: application/json
Authorization: a0b1c0d5e3f9g5h7i6j7k8l
```

### 1. 고객 조회

**엔드포인트**: `POST /custinfoselect`

**요청**:
```json
{
  "CUST_ID": "110047167"
}
```

### 2. 오프라인 상품 혜택 정보

**엔드포인트**: `POST /prdinfoselect`

**요청**:
```json
{
  "BRCH_ID": "A6123E",
  "PRD_ID": "0000138610"
}
```

### 3. 상담 이력 조회

**엔드포인트**: `POST /coninfoselect`

**요청**:
```json
{
  "CUST_ID": "110047167"
}
```

### 4. 세일즈툴 상품 정보

**엔드포인트**: `POST /saleprdselect`

**요청**:
```json
{
  "PRD_ID": "0000138610"
}
```

---

## 요약

✅ **개발/프로덕션 모두 동일한 API 주소 사용**
✅ **환경에 따라 자동으로 프록시/직접 호출 전환**
✅ **새로운 API 추가 용이**
✅ **정적 배포 유지**

⚠️ **프로덕션에서는 백엔드 CORS 허용 필수**
