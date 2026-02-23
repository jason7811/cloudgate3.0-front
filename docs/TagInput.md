# TagInput

자유 입력형 태그 입력 컴포넌트입니다. 텍스트를 입력한 뒤 **Enter**로 태그를 추가하고, 칩의 삭제 버튼으로 제거할 수 있습니다.

**경로**: `src/components/inputs/TagInput`

## 설치 / import

```jsx
import { TagInput } from '@/components/inputs/TagInput'
```

## Props

| Prop | 타입 | 기본값 | 필수 | 설명 |
|------|------|--------|------|------|
| `value` | `string[]` | `[]` | ✓ | 현재 태그 목록(문자열 배열). **controlled**로 사용합니다. |
| `onChange` | `(tags: string[]) => void` | - | ✓ | 태그 목록이 바뀔 때 호출됩니다. 새 배열을 인자로 받습니다. |
| `label` | `string` | `'태그'` | | 필드 위에 표시되는 라벨 텍스트 |
| `placeholder` | `string` | `'태그 입력'` | | 입력 필드 placeholder |
| `maxTags` | `number` | `20` | | 최대 태그 개수 (이 개수까지만 추가 가능) |
| `maxLengthPerTag` | `number` | `20` | | 태그 하나당 최대 글자 수 |

## 사용 방법

### 기본 사용 (controlled)

부모에서 `tags` state를 두고 `value` / `onChange`로 연결합니다.

```jsx
const [tags, setTags] = useState([])

<TagInput
  value={tags}
  onChange={setTags}
/>
```

### 옵션 지정

```jsx
<TagInput
  value={tags}
  onChange={setTags}
  label="키워드"
  placeholder="키워드를 입력 후 Enter"
  maxTags={10}
  maxLengthPerTag={15}
/>
```

### 폼 제출 시 태그 활용

```jsx
const [tags, setTags] = useState([])

const handleSubmit = () => {
  // tags는 문자열 배열: ['태그1', '태그2', ...]
  api.save({ ...formData, tags })
}

// ...
<TagInput value={tags} onChange={setTags} />
<Button onClick={handleSubmit}>저장</Button>
```

## 동작 요약

- **추가**: 입력란에 텍스트 입력 후 **Enter** → 앞뒤 공백 제거 후 중복이 아니고 `maxTags`/`maxLengthPerTag` 조건을 만족하면 태그로 추가
- **삭제**: 각 태그 칩의 삭제(×) 버튼 클릭
- **중복**: 동일한 문자열 태그는 추가되지 않음
- 입력 필드 너비는 입력 내용에 따라 자동으로 넓어짐

## 참고

- **TagSearch** (`@/components/forms/TagSearch`)는 API 기반 태그 **검색/선택**용입니다. 서버에서 태그 목록을 가져와 선택하는 경우에는 TagSearch를 사용하세요.
- TagInput은 **서버 없이** 사용자가 직접 문자열을 입력해 태그를 만드는 용도에 적합합니다.
