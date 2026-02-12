# 배포 후 캐시로 인한 변경사항 미반영 대응

## 현상

- 빌드 후 서버에 배포했는데 **로컬에서 개발한 내용이 서버에서 보이지 않음**
- 브라우저 네트워크 탭에서 `index.txt?_rsc=...` 등이 **200 (disk cache)** 또는 **304 Not Modified** 로 로드됨
- **네트워크 탭에서 "Disable cache"를 켜도** (디스크 캐시를 쓰지 않아도) **여전히 개발 내용이 서버에서 안 보이는 경우**

## 원인

### 브라우저 캐시인 경우

정적 export(`out`) 배포 시, 브라우저가 **HTML·RSC 페이로드(`.txt`)** 를 강하게 캐시해 두었다가 새로 배포된 파일을 요청하지 않고 **예전 캐시**를 사용할 수 있습니다.

- `200 (disk cache)` → 서버에 요청하지 않고 로컬 캐시 사용
- `304 Not Modified` → 서버가 “캐시 그대로 써도 된다”고 응답

### Disable cache를 켜도 안 보일 때 → 서버(또는 프록시) 쪽 문제

**"Disable cache"를 체크해도** 최신 내용이 안 보이면, 브라우저는 매번 서버에 요청을 보내는데 **서버(또는 앞단 리버스 프록시·CDN)가 구버전 파일을 내려주고 있다**는 뜻입니다.

- 웹서버(Nginx 등) 또는 프록시/CDN이 **HTML·RSC(.txt) 응답을 캐시**해 두고, 배포 후에도 그 캐시를 그대로 응답하는 경우
- 또는 **새 빌드가 실제로 해당 서버 경로에 반영되지 않은 경우** (배포 대상 서버/경로 불일치)

**확인 방법**: 개발자 도구 네트워크 탭에서 "Disable cache"를 켠 뒤 새로고침하고, `index.html` 또는 `index.txt?_rsc=...` 요청을 클릭한 다음 **Response(응답 본문)** 탭을 봅니다. 응답 내용이 **이전 빌드 내용**이면, **서버(또는 프록시/CDN)가 구버전을 주고 있는 것**이므로, 아래 "1. 서버(웹서버)에서 캐시 제어" 및 배포 절차 확인이 필요합니다.

## 프론트엔드에서 할 수 있는 것

정적 export(`output: 'export'`)에서는 **빌드 결과물이 그대로 파일로만 내려가기 때문에**, 응답 HTTP 헤더(Cache-Control 등)는 Next.js나 앱 코드로 설정할 수 없습니다. 아래만 적용 가능합니다.

| 항목 | 상태 | 설명 |
|------|------|------|
| **generateBuildId** | ✅ 적용됨 | `next.config.mjs`에서 `'build-' + Date.now()` 사용 → JS/CSS 청크 URL이 빌드마다 바뀌어 구버전 자산 참조 감소 |
| **HTML meta Cache-Control** | ✅ 적용됨 | 루트 `layout.jsx`의 `<meta http-equiv="Cache-Control" content="no-cache, ...">` → 일부 브라우저/프록시에서 HTML 문서 재검증 유도 (보조 수단) |
| **HTTP 헤더로 .html / .txt 캐시 제어** | ❌ 불가 | 정적 export 시 Next 설정으로는 불가. **반드시 웹서버(Nginx 등)에서 설정**해야 함 |

**정리**: 프론트엔드에서 할 수 있는 캐시 관련 조치는 **이미 모두 적용된 상태**입니다. 배포 후에도 구버전이 보이는 문제를 확실히 막으려면 **아래 1번(웹서버 설정)** 이 필수입니다.

---

## 해결 방법

### 1. 서버(웹서버)에서 캐시 제어 (권장, 근본 해결)

`out` 폴더를 서빙하는 웹서버에서 **문서/진입점**에는 캐시를 걸지 않거나, 항상 재검증하도록 설정합니다.

#### Nginx 예시

`out` 디렉터리를 서빙하는 `location` 안에 아래를 추가합니다.

```nginx
# HTML: 항상 재검증 (배포 시 바로 새 버전 로드)
location ~* \.html$ {
    add_header Cache-Control "no-cache, max-age=0, must-revalidate";
    try_files $uri $uri/ /index.html;
}

# RSC 페이로드 (.txt): 항상 재검증
location ~* \.txt$ {
    add_header Cache-Control "no-cache, max-age=0, must-revalidate";
}

# 해시된 JS/CSS는 URL이 빌드마다 바뀌므로 장기 캐시 가능 (선택)
location ~* \.[0-9a-f]{20,}\.(js|css)$ {
    add_header Cache-Control "public, max-age=31536000, immutable";
}
```

basePath를 쓰는 경우, 해당 prefix 아래 경로에 맞게 `location` 경로를 조정하면 됩니다.

실제 서버 설정 예시는 **`docs/nginx-cache-example.conf`** 를 참고하세요.

#### Apache 예시

`.htaccess` 또는 VirtualHost 설정:

```apache
<FilesMatch "\.(html|txt)$">
    Header set Cache-Control "no-cache, max-age=0, must-revalidate"
</FilesMatch>
```

위처럼 설정하면 배포 후 사용자가 페이지를 다시 열 때 **HTML·RSC를 서버에 다시 묻고**, 새 빌드가 반영됩니다.

### 2. 사용자 측 즉시 해결 (일회성)

배포 직후 “변경이 안 보인다”고 할 때:

- **강력 새로고침**: `Ctrl+Shift+R` (Windows/Linux) / `Cmd+Shift+R` (Mac)
- 또는 개발자 도구(F12) → 네트워크 탭 → **캐시 비활성화** 체크 후 새로고침

이렇게 하면 해당 PC에서는 캐시를 쓰지 않고 최신 자산을 받습니다.  
근본 해결은 **1번 서버 설정**입니다.

### 3. 빌드 ID 확인

`next.config.mjs` 에서 이미 빌드마다 다른 ID를 쓰고 있습니다:

```js
generateBuildId: async () => 'build-' + Date.now()
```

그래서 JS/CSS 청크 URL은 빌드할 때마다 바뀌지만, **진입점(HTML, RSC `.txt`)** 이 캐시되면 옛날 HTML이 로드되고, 그 HTML이 가리키는 옛날 자산을 계속 쓰게 됩니다.  
따라서 **진입점에 대한 캐시 완화(1번)** 가 필수입니다.

## 요약

| 대상              | 권장 Cache-Control                          | 이유 |
|-------------------|---------------------------------------------|------|
| `*.html`, `*.txt` | `no-cache, max-age=0, must-revalidate`     | 배포 시 바로 새 버전 반영 |
| 해시된 `.js/.css` | `public, max-age=31536000, immutable` (선택) | URL이 빌드마다 바뀌어 캐시해도 안전 |

서버에 **1번 설정**을 적용한 뒤 한 번 배포하면, 이후 배포부터는 사용자가 강력 새로고침 없이도 최신 내용을 보게 됩니다.

---

## RSC(React Server Components) 관련 참고

이 프로젝트는 **App Router + 정적 export**(`output: 'export'`)를 사용합니다.

- **RSC 역할**: Next.js가 빌드 시 각 라우트를 서버 컴포넌트처럼 pre-render 하고, 그 결과를 **HTML**과 **RSC 페이로드(`.txt`, `index.txt?_rsc=...`)** 로 `out` 폴더에 내보냅니다. 브라우저는 이 페이로드를 받아 클라이언트에서 hydration 합니다.
- **실제 코드 구성**: 대부분의 페이지·컴포넌트에 `'use client'`가 있어 **Client Component**로 동작합니다. `async` 서버 컴포넌트(서버에서 데이터 fetch)는 사용하지 않고, 루트·레이아웃만 서버 컴포넌트로 빌드됩니다.
- **RSC와 캐시**: 문제가 되는 것은 **RSC 페이로드(`.txt`)와 HTML**이 브라우저/프록시에 오래 캐시되는 것입니다. 위에서 안내한 대로 **HTML·`.txt`에 `Cache-Control: no-cache, max-age=0, must-revalidate`** 를 적용하면, RSC 관련 캐시로 인한 “배포해도 안 바뀐다” 현상이 해결됩니다.
- **basePath**: `next.config.mjs`의 `basePath`와 정적 export를 함께 쓰는 경우, RSC 요청 경로가 `{basePath}/...` 형태가 됩니다. Nginx 등에서 `location`을 설정할 때 basePath가 있다면 해당 prefix를 고려하면 됩니다.
