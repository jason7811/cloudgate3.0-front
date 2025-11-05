# 코드 스타일 가이드 (Prettier + ESLint)

이 프로젝트에서 사용하는 Prettier와 ESLint 규칙을 상세히 설명합니다.

---

## 📋 목차

1. [Prettier 규칙](#prettier-규칙)
2. [ESLint 규칙](#eslint-규칙)
3. [Import 순서 규칙](#import-순서-규칙)
4. [실전 예시](#실전-예시)

---

## 🎨 Prettier 규칙

Prettier는 코드 포맷팅(들여쓰기, 따옴표, 줄바꿈 등)을 자동으로 처리합니다.

### 기본 설정

```json
{
  "arrowParens": "avoid", // 화살표 함수 괄호 제거
  "bracketSpacing": true, // 객체 중괄호 내부 공백 사용
  "bracketSameLine": false, // JSX 닫는 괄호를 새 줄에
  "jsxSingleQuote": true, // JSX에서 single quote 사용
  "printWidth": 120, // 한 줄 최대 길이 120자
  "semi": false, // 세미콜론 제거
  "singleQuote": true, // 작은따옴표 사용
  "tabWidth": 2, // 들여쓰기 2칸
  "trailingComma": "none", // 마지막 콤마 제거
  "useTabs": false // 스페이스 사용 (탭 사용 안 함)
}
```

### 상세 설명

#### 1. `arrowParens: "avoid"`

**효과**: 화살표 함수의 단일 매개변수에서 괄호 제거

```javascript
// ❌ 잘못된 예
const handleClick = (event) => { ... }

// ✅ 올바른 예
const handleClick = event => { ... }
```

#### 2. `bracketSpacing: true`

**효과**: 객체 리터럴의 중괄호 내부에 공백 추가

```javascript
// ✅ 올바른 예 (bracketSpacing: true)
const obj = { name: 'John', age: 30 }

// ❌ 잘못된 예 (bracketSpacing: false일 때)
const obj = { name: 'John', age: 30 }
```

**차이점**: 중괄호 `{ }` 안에 공백이 있는지 여부

- `{ name }` ← 공백 있음 (✅ 현재 설정)
- `{name}` ← 공백 없음 (❌ 다른 설정)

#### 3. `bracketSameLine: false`

**효과**: JSX 닫는 태그를 새 줄에 배치

```jsx
// ✅ 올바른 예
<Button
  variant="contained"
  className="custom-button"
>
  Click me
</Button>

// ❌ 잘못된 예
<Button
  variant="contained"
  className="custom-button">
  Click me
</Button>
```

#### 4. `jsxSingleQuote: true`

**효과**: JSX 속성에서 작은따옴표 사용

```jsx
// ✅ 올바른 예
<Button className='custom-button' onClick={handleClick}>

// ❌ 잘못된 예
<Button className="custom-button" onClick={handleClick}>
```

#### 5. `printWidth: 120`

**효과**: 한 줄이 120자를 넘으면 자동으로 줄바꿈

```javascript
// 120자 이내면 한 줄로
const shortUrl = 'https://example.com'

// 120자 넘으면 자동 줄바꿈
const longUrl = 'https://very-long-domain-name.com/very-long-path/to/some/resource/that/exceeds/120/characters'
```

#### 6. `semi: false`

**효과**: 세미콜론 제거

```javascript
// ✅ 올바른 예 (semi: false)
const name = 'John'
const age = 30

// ❌ 잘못된 예 (semi: true일 때)
const name = 'John'
const age = 30
```

**차이점**: 각 문장 끝에 세미콜론(`;`)이 있는지 여부

- `const name = 'John'` ← 세미콜론 없음 (✅ 현재 설정)
- `const name = 'John';` ← 세미콜론 있음 (❌ 다른 설정)

#### 7. `singleQuote: true`

**효과**: 문자열에 작은따옴표 사용

```javascript
// ✅ 올바른 예
const message = 'Hello, World!'
const name = 'John' // JSX에서만 큰따옴표 허용

// ❌ 잘못된 예
const message = 'Hello, World!'
```

#### 8. `tabWidth: 2`

**효과**: 들여쓰기 2칸 (스페이스 2개)

```javascript
// ✅ 올바른 예
if (condition) {
  const result = doSomething()
  return result
}
```

#### 9. `trailingComma: "none"`

**효과**: 마지막 콤마 제거

```javascript
// ✅ 올바른 예
const items = ['item1', 'item2', 'item3']

// ❌ 잘못된 예
const items = [
  'item1',
  'item2',
  'item3' // 마지막 콤마
]
```

---

## 🔍 ESLint 규칙

ESLint는 코드 품질과 스타일 일관성을 검사합니다.

### 확장된 규칙 세트

```javascript
extends: [
  'next/core-web-vitals',      // Next.js 권장 규칙
  'plugin:import/recommended',  // Import 문 규칙
  'prettier'                    // Prettier와 충돌 방지
]
```

### 비활성화된 규칙

#### 1. `jsx-a11y/alt-text: "off"`

**설명**: 이미지에 alt 텍스트 필수 규칙 비활성화

```jsx
// 이 규칙이 off이므로 alt 없어도 에러 없음
<img src='/logo.png' />
```

#### 2. `react/display-name: "off"`

**설명**: React 컴포넌트의 displayName 필수 규칙 비활성화

```jsx
// displayName 없어도 에러 없음
export default function MyComponent() {
  return <div>Hello</div>
}
```

#### 3. `react/no-children-prop: "off"`

**설명**: children을 prop으로 전달하는 것 허용

```jsx
// children을 prop으로 전달 가능
<MyComponent children={<div>Content</div>} />
```

#### 4. `@next/next/no-img-element: "off"`

**설명**: Next.js Image 컴포넌트 대신 일반 img 태그 사용 허용

#### 5. `@next/next/no-page-custom-font: "off"`

**설명**: 페이지별 커스텀 폰트 사용 허용

---

### 활성화된 주요 규칙

#### 1. `lines-around-comment`

**설명**: 주석 앞뒤에 빈 줄 필수

```javascript
// ✅ 올바른 예
const name = 'John'

// 이것은 주석입니다
const age = 30

// ❌ 잘못된 예
const name = 'John'
// 이것은 주석입니다
const age = 30
```

**예외**: 블록 시작, 객체 시작, 배열 시작 직후는 허용

```javascript
// ✅ 허용됨
const obj = {
  // 객체 내부 주석
  name: 'John'
}

const arr = [
  // 배열 내부 주석
  'item1'
]
```

#### 2. `padding-line-between-statements`

**설명**: 특정 문장 사이에 빈 줄 필수

##### 규칙 1: export 문 사이

```javascript
// ✅ 올바른 예
export const name = 'John'

export const age = 30

// ✅ 허용 (빈 줄 없어도 됨)
export const name = 'John'
export const age = 30
```

##### 규칙 2: 변수 선언 다음에는 항상 빈 줄

```javascript
// ✅ 올바른 예
const name = 'John'

function getName() {
  return name
}

// ❌ 잘못된 예
const name = 'John'
function getName() {
  return name
}
```

##### 규칙 3: 변수 선언끼리는 빈 줄 선택

```javascript
// ✅ 허용 (빈 줄 없어도 됨)
const name = 'John'
const age = 30

// ✅ 허용 (빈 줄 있어도 됨)
const name = 'John'

const age = 30
```

##### 규칙 4: 함수/다중 라인 선언 앞뒤에 빈 줄 필수

```javascript
// ✅ 올바른 예
const name = 'John'

function getName() {
  return name
}

const obj = {
  name: 'John',
  age: 30
}

// ❌ 잘못된 예
const name = 'John'
function getName() {
  return name
}
```

#### 3. `newline-before-return`

**설명**: return 문 앞에 빈 줄 필수

```javascript
// ✅ 올바른 예
function getName() {
  const name = 'John'

  return name
}

// ❌ 잘못된 예
function getName() {
  const name = 'John'
  return name
}
```

#### 4. `import/newline-after-import`

**설명**: import 문 다음에 빈 줄 필수

```javascript
// ✅ 올바른 예
import React from 'react'
import { Button } from '@mui/material'

const Component = () => {
  return <Button>Click</Button>
}

// ❌ 잘못된 예
import React from 'react'
import { Button } from '@mui/material'
const Component = () => {
  return <Button>Click</Button>
}
```

---

## 📦 Import 순서 규칙

`import/order` 규칙에 따라 import 문이 특정 순서로 정렬되어야 합니다.

### 순서 규칙

1. **Built-in 모듈** (Node.js 내장)
2. **External 모듈** (npm 패키지)
   - `react`가 가장 먼저
   - `next/**`가 그 다음
   - `~/**`가 그 다음
   - 나머지 외부 패키지
3. **Internal 모듈** (프로젝트 내부)
   - `@/**` 경로 사용
   - `parent`, `sibling`, `index` 순서

### 그룹 간 빈 줄 필수

각 그룹 사이에 빈 줄이 있어야 합니다.

```javascript
// ✅ 올바른 예
// Built-in (없음)

// External
import React from 'react'

import NextLink from 'next/link'

import { Button } from '@mui/material'
import { styled } from '@mui/material/styles'

// Internal
import { useBrand } from '@/contexts/BrandContext'
import LayoutWrapper from '@layouts/LayoutWrapper'
import Navigation from '@/components/template/layout/vertical/Navigation'
```

### 실제 예시

```javascript
// ✅ 올바른 예
'use client'

// React Imports
import { useEffect, useState } from 'react'

// Next Imports
import Link from 'next/link'

// MUI Imports
import { Button } from '@mui/material'
import { styled } from '@mui/material/styles'

// Component Imports
import { useBrand } from '@/contexts/BrandContext'
import LayoutWrapper from '@layouts/LayoutWrapper'

// Util Imports
import { formatDate } from '@/utils/formatters'

// Style Imports
import '@/app/globals.css'
```

### 주석 사용 권장

각 그룹에 주석을 추가하면 가독성이 좋아집니다:

```javascript
// React Imports
import { useState } from 'react'

// Next Imports
import Link from 'next/link'

// MUI Imports
import { Button } from '@mui/material'

// Component Imports
import MyComponent from '@/components/MyComponent'
```

---

## 💡 실전 예시

### 예시 1: 컴포넌트 파일

```jsx
'use client'

// React Imports
import { useState, useEffect } from 'react'

// Next Imports
import Link from 'next/link'

// MUI Imports
import { Button, Card } from '@mui/material'
import { styled } from '@mui/material/styles'

// Component Imports
import { useBrand } from '@/contexts/BrandContext'

// Util Imports
import { formatDate } from '@/utils/formatters'

// Styled Component
const StyledCard = styled(Card)(({ theme }) => ({
  padding: theme.spacing(2)
}))

// Component
export default function MyComponent() {
  const { brand } = useBrand()
  const [data, setData] = useState(null)

  useEffect(() => {
    // 데이터 로드
    setData({ name: 'John' })
  }, [])

  const handleClick = () => {
    console.log('Clicked')
  }

  return (
    <StyledCard>
      <Button onClick={handleClick}>Click me</Button>
    </StyledCard>
  )
}
```

### 예시 2: 유틸리티 함수

```javascript
// External Imports
import { format } from 'date-fns'

// Internal Imports
import { VALIDATION_SCHEMAS } from '@/utils/validation/validator'

// 날짜 포맷 함수
export const formatDate = date => {
  if (!date) return '-'

  const formatted = format(new Date(date), 'yyyy.MM.dd')

  return formatted
}

// 검증 함수
export const validateEmail = email => {
  return VALIDATION_SCHEMAS.email.isValidSync({ email })
}
```

### 예시 3: Hook

```javascript
'use client'

// React Imports
import { useState, useEffect } from 'react'

// MUI Imports
import { useTheme } from '@mui/material/styles'

// Custom Hook
export const useCustomHook = initialValue => {
  const theme = useTheme()
  const [value, setValue] = useState(initialValue)

  useEffect(() => {
    // 초기화 로직
    setValue(initialValue)
  }, [initialValue])

  const handleChange = newValue => {
    setValue(newValue)
  }

  return {
    value,
    handleChange
  }
}
```

---

## 🚀 사용 방법

### 자동 포맷팅 (VSCode)

1. **저장 시 자동 포맷팅**: 파일 저장하면 자동으로 Prettier 적용
2. **ESLint 자동 수정**: 저장 시 ESLint 에러도 자동 수정

### 수동 실행

```bash
# Prettier 포맷팅 확인
pnpm run format:check

# Prettier 포맷팅 적용
pnpm run format

# ESLint 확인
pnpm run lint

# ESLint 자동 수정
pnpm run lint:fix
```

---

## 📝 주요 포인트 요약

### Prettier 포인트

- ✅ 세미콜론 없음
- ✅ 작은따옴표 사용
- ✅ 화살표 함수 단일 매개변수 괄호 제거
- ✅ 한 줄 최대 120자
- ✅ 들여쓰기 2칸

### ESLint 포인트

- ✅ 주석 앞뒤 빈 줄 필수
- ✅ 변수 선언 다음 빈 줄 필수
- ✅ return 문 앞 빈 줄 필수
- ✅ import 그룹별 빈 줄 필수
- ✅ import 순서: react → next → 외부 → 내부

---

이 규칙들을 따르면 코드가 일관되고 읽기 쉬워집니다! 🎉
