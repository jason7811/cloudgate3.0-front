# 상담데스크 채팅(consultation-desk/chat) 기능별 코드 흐름 및 Redux 사용 정리

각 기능에 대해 **어떤 코드의 어떤 함수에서 → 어떤 코드의 어떤 함수로** 이어지는지, 그리고 **리덕스가 어떻게 사용되는지** 하나씩 서술합니다.

---

## 0. 공통 진입점 및 Redux 구조

- **페이지**: `page.jsx`의 `ChatConsultationDeskPage`
- **Redux 슬라이스**: `src/store/chatSlice.js` (`name: 'chat'`)
- **주요 상태**: `currentChatRoomId`, `displayingChatRoomId`, `currentRoomDetail`, `currentChat`, `messageIdList`, `waitingChatRooms`, `chatListByStatus`, `totalElementsByStatus`, `pageByStatus`, `hasMoreByStatus`, `newMessageRoomIds`, `currentRoomDetailVersion`, `socketBeforeAgentByChatRoomId` 등

---

## 1. 채팅 인입(대기열 표시)

### 1-1. 소켓으로 채팅 인입 시

- **진입**: 서버 소켓 메시지 수신  
  → `page.jsx`의 `useEffect`에서 `subscribe(\/api/subscribe/desk/${workPlaceId}\, handleBrandMessage, subscriptionKey)` 로 구독.  
  `handleBrandMessage`는 `useBrandSocketHandler()` 훅이 반환한 함수.

- **흐름**:

  1. `page.jsx` → `useBrandSocketHandler()` (훅 호출)
  2. `useBrandSocketHandler.js`의 `handleBrandMessage(body)` 내부에서 `body.changeType` 분기
  3. `changeType`이 `INCOMING_CHAT_ROOM` / `INCOMING_CHAT_ROOM_CATEGORY` / `INCOMING_CHAT_ROOM_SEQUENTIALLY_ASSIGNMENT` 일 때  
     → `getRoomId(room)`으로 방 ID 추출 후 **`dispatch(addWaitingRoom(room))`** 호출

- **Redux**:

  - **액션**: `addWaitingRoom(room)` (chatSlice)
  - **상태**: `state.chat.waitingChatRooms` 배열에 해당 방이 없으면 추가

- **UI 반영**: `page.jsx`에서 `waitingChats = useSelector(state => state.chat?.waitingChatRooms ?? [])` 로 구독 → `Navbar`에 `waitingChats` 전달 → `Navbar.jsx`가 `InputChatCard` 목록으로 렌더.

### 1-2. 페이지 최초 로드 시 대기열

- **진입**: `page.jsx`의 `useEffect` (대기열 초기 로드)

- **흐름**:

  1. `api.waitingQue().getWaitingStatus({ sendData: { statuses: 'WAITING' } })` 호출
  2. 응답에서 `chatRooms` 등 배열 추출 후 **`dispatch(setWaitingChatRooms(list))`** 호출 (에러 시 빈 배열)

- **Redux**:
  - **액션**: `setWaitingChatRooms(list)` (chatSlice)
  - **상태**: `state.chat.waitingChatRooms` 전체 교체

---

## 2. 채팅방 선택(좌측 목록 카드 클릭)

- **진입**: `LeftMenu.jsx`에서 `ChatCard` 클릭  
  → `onClick={() => { handleChatCardClick(chatListItem.id); onSelectChatRoom?.(chatListItem.id, tab.value) }}`

- **흐름**:

  1. **`useLeftMenuController.js`**의 **`handleChatCardClick(chatRoomId)`**  
     → **`dispatch(clearNewMessageRoom(chatRoomId))`** 호출 (해당 방 새 메시지 뱃지 제거)  
     → 로컬 `setNewMessageStatus`로도 뱃지 off
  2. **`page.jsx`**에 전달된 **`handleSelectChatRoom`**  
     → **`dispatch(setDisplayingChatRoomId(chatRoomId))`**, **`dispatch(setCurrentChatRoomId(chatRoomId))`**, **`setSelectedFromTabValue(tabValue)`** 호출
  3. 선택된 방 ID는 **Redux** `displayingChatRoomId` / `currentChatRoomId` 로만 관리되며, page는 **`useSelector(state => state.chat?.displayingChatRoomId)`** 로 구독해 자식에 전달

- **Redux**:

  - **액션**: `clearNewMessageRoom`, `setDisplayingChatRoomId`, `setCurrentChatRoomId` (chatSlice)
  - **상태**: `displayingChatRoomId` / `currentChatRoomId` 갱신, `newMessageRoomIds[chatRoomId]` 제거
  - **연쇄**: `setDisplayingChatRoomId` 시 chatSlice reducer에서 `displayingChatRoomId`가 바뀌면 `currentRoomDetail`을 null로 초기화 → ChatSection에서 상세/메시지 재조회 트리거

- **이어지는 동작**: `useChatSectionController.js`에서 `chatRoomId`(props) = `displayingChatRoomId`(Redux)로 바뀐 것을 감지 → `getMessageList`, `getChatRoomDetail`, `getBanWords` API 호출 후 `addChatMessages`, `setCurrentRoomDetail` 디스패치.

---

## 3. 상담 시작하기(Pick)

### 3-1. Navbar 대기열 카드 클릭

- **진입**: `Navbar.jsx`의 `InputChatCard`에서 `onClick={() => onChatStart?.(chat.chatRoomId)}`  
  → `page.jsx`에서 `onChatStart={handleWaitingChatSelect}` 이므로 **`handleWaitingChatSelect(chatRoomId)`** 호출.

- **흐름**:

  1. **`page.jsx`**의 **`handleWaitingChatSelect(chatRoomId)`**  
     → 내부에서 **`handleConfirmStartConsult(chatRoomId)`** 호출
  2. **`handleConfirmStartConsult`**  
     → `api.board().pickChatRoom({ sendData: { agentId, chatRoomId } })` 호출  
     → 성공 시:
     - **`dispatch(setDisplayingChatRoomId(chatRoomId))`**
     - **`dispatch(setCurrentChatRoomId(chatRoomId))`**
     - **`dispatch(pickRoomToActive(chatRoomId))`**
     - `setSelectedFromTabValue('ACTIVE')`
     - **`dispatch(incrementCurrentRoomDetailVersion())`**
     - `selectRoom()` (로컬 `setOptimisticChatStartRoomId` + **`dispatch(setDisplayingChatRoomId, setCurrentChatRoomId)`**)  
       → 응답 `code === -1040`이면 `showAlert`만 하고 디스패치 없음

- **Redux**:
  - **액션**: `setDisplayingChatRoomId`, `setCurrentChatRoomId`, `pickRoomToActive`, `incrementCurrentRoomDetailVersion` (chatSlice)
  - **상태**:
    - `pickRoomToActive`: 대기열/WAITING에서 해당 방 제거, ACTIVE에 추가, `currentRoomDetail`에 placeholder 설정
    - `incrementCurrentRoomDetailVersion`: ChatSection의 effect에서 방 상세 재조회 트리거

### 3-2. ChatSection 하단 "상담 시작하기" 버튼

- **진입**: `ChatSection.jsx`에서 `onStartConsult?.(chatRoomId)` 호출  
  → `page.jsx`에서 `onStartConsult={handleConfirmStartConsult}` 이므로 위와 동일하게 **`handleConfirmStartConsult(chatRoomId)`** 로 연결됨.

- **이후 흐름 및 Redux 사용**: 3-1과 동일.

---

## 4. 메시지 전송(텍스트 / 이미지·파일 / 템플릿)

### 4-1. 텍스트 메시지 전송

- **진입**: `ChatInputField.jsx`의 전송 버튼 클릭 또는 Enter → **`handleSendMessage()`**

- **흐름**:

  1. **`ChatInputField.jsx`**의 **`handleSendMessage`**  
     → `api.chatRoomTab().postSendTextChatMessage({ sendData: { chatRoomId, agentId, message, ... } })` 호출
  2. **실패 시**: `onSendFailed?.(trimmed)` 호출  
     → **`ChatSection.jsx`**의 **`handleSendFailed(text)`**  
     → **`dispatch(addLocalMessage({ chatRoomId, message }))`** (실패 메시지 객체에 `sendStatus: 'failed'` 포함)

- **Redux**:
  - **액션**: `addLocalMessage` (chatSlice) — 실패 시에만 사용
  - **상태**: `currentChat.chat`에 메시지 추가, `messageIdList`에는 temp id가 아닌 경우만 추가
  - **성공 시**: 서버 저장 후 소켓 `NEW_CHAT_MESSAGE`로 브로드캐스트 → `useBrandSocketHandler`에서 **`addNewMessageFromSocket`** 디스패치로 화면에 반영

### 4-2. 템플릿 "즉시 보내기"

- **진입**: `ChatInputField.jsx`의 **`useEffect`** (의존성: `templateMessage`)  
  → `templateMessage.action === 'send'`일 때 **`sendTemplateMessage()`** 실행

- **흐름**:

  1. **`sendTemplateMessage`**  
     → `api.chatRoomTab().postSendTextChatMessage(...)` 호출  
     → 실패 시 `onSendFailed?.(trimmed)` → 위와 동일하게 **`addLocalMessage`** 디스패치

- **Redux**: 4-1과 동일 (실패 시 `addLocalMessage`).

### 4-3. 이미지/파일 전송

- **진입**: `ChatInputField.jsx`에서 이미지 아이콘 클릭 → **`setIsFileSendDialogOpen(true)`**  
  → **`FileSendDialog.jsx`**에서 전송 실행 시 `api.chatRoomTab().postSendImageChatMessage` 또는 `postSendMultiFile` 호출.

- **Redux**: 메시지 목록 갱신은 소켓 `NEW_CHAT_MESSAGE` 수신 시 **`addNewMessageFromSocket`**로 처리. 파일 전송 직후 Redux를 직접 바꾸는 로직은 없음.

### 4-4. 실패 메시지 재전송

- **진입**: `ChatSection.jsx`의 **`handleRetryMessage(message)`** (ChatMessageList에서 호출)

- **흐름**:

  1. **`handleRetryMessage`**  
     → `api.chatRoomTab().postSendTextChatMessage(...)` 호출  
     → 성공 시 **`dispatch(removeMessage({ chatRoomId, messageId: message.id }))`**

- **Redux**:
  - **액션**: `removeMessage` (chatSlice)
  - **상태**: `currentChat.chat` 및 `messageIdList`에서 해당 메시지 제거

---

## 5. 상담 이관

### 5-1. 이관 다이얼로그 열기

- **진입 (채팅 영역)**: `ChatInputField.jsx`의 이관 아이콘 클릭 → **`handleTransferCounselClick`** → **`onOpenTransferDialog?.()`**  
  → `ChatSection.jsx`에서 `onOpenTransferDialog`가 page에서 넘긴 함수 → **`page.jsx`**에서 **`setTransferDialogOpen(true)`**, **`setTransferDialogPayload(null)`**

- **진입 (좌측 카드 메뉴)**: `ChatCard.jsx` 등에서 "상담 이관" 클릭 시 **`onOpenTransferDialog?.({ chatRoomId, brandId, agentId })`**  
  → **`page.jsx`**에서 **`setTransferDialogPayload(payload)`**, **`setTransferDialogOpen(true)`**

### 5-2. 이관 실행(API 및 낙관 업데이트)

- **진입**: **`TransferCounselDialog.jsx`**의 **`onSubmit(data)`** (폼 제출)

- **흐름**:

  1. **`TransferCounselDialog`**  
     → `api.chatRoomTab().postTakeOverRoom({ sendData: { agentId, chatRoomId, nextAgentId, takeOverMemo } })` 호출  
     → 성공 시 **`onTransferSuccess?.(chatRoomId, afterAgent, takeOverMemo)`** 호출
  2. **`page.jsx`**의 **`onTransferSuccess`** (TransferCounselDialog / ChatSection 공통)  
     → **`setTakeOverPayload({ chatRoomId, afterAgent, takeOverMemo })`**  
     → 현재 선택 방이 이관한 방이면 **`dispatch(incrementCurrentRoomDetailVersion())`**  
     → (다이얼로그인 경우) **`setTransferDialogOpen(false)`**, **`setTransferDialogPayload(null)`**
  3. **`useLeftMenuController.js`**의 **useEffect** (의존성: `takeOverPayload?.chatRoomId` 등)  
     → `takeOverPayload`가 있으면 **`moveChatBetweenStatuses`**(leftMenuOptimisticUtils)로 ACTIVE 또는 HOLD → TRANSFER 이동 계산  
     → **`dispatch(replaceChatListByStatus(moveResult.chatListByStatus))`**  
     → **`dispatch(adjustTotalsForMoveAction({ fromStatus, toStatus }))`**  
     → afterAgent/takeOverMemo가 있으면 **`dispatch(mergeRoomPayload({ chatRoomId, payload: extra, statuses: ['TRANSFER'] }))`**  
     → **`onTakeOverHandled?.()`** 호출로 **`page.jsx`**에서 **`setTakeOverPayload(null)`**

- **Redux**:

  - **액션**: `incrementCurrentRoomDetailVersion`, `replaceChatListByStatus`, `adjustTotalsForMove`, `mergeRoomPayload` (chatSlice)
  - **상태**:
    - 좌측 목록: 해당 방이 ACTIVE/HOLD에서 사라지고 TRANSFER에 추가, total 조정, TRANSFER 탭의 해당 방에 afterAgent/takeOverMemo 병합
    - 현재 선택 방이 이관된 방이면 `currentRoomDetailVersion` 증가 → ChatSection에서 방 상세 재조회

- **소켓**: 서버에서 `TAKE_OVER_CHAT_ROOM` 또는 `CHAT_ROOM_STATUS_UPDATE` 수신 시 **`useBrandSocketHandler`**에서 **`removeRoomFromStatuses`**, **`setSocketBeforeAgent`**, **`addRoomToStatus`** 등으로 최종 목록/상태 동기화.

---

## 6. 담당자 배정

- **진입**: **`ChatNavbar.jsx`**의 **`assignAgentHandler`**  
  → "담당자 배정" 메뉴 클릭 시 호출.

- **흐름**:

  1. **`assignAgentHandler`**  
     → `setAssignAgentDialogOpen(true)`  
     → **`api.chatRoomTab().getCanAssignAgentList({ brandId, sendData: { exceptAgentIds } })`** 호출  
     → 응답으로 `setAssignAgentList(list)` (로컬 상태)
  2. **`AssignAgentDialog.jsx`**에서 상담사 선택 후 폼 제출 → **`onSubmit(data)`**  
     → **`api.chatRoomTab().postAssignAgent({ sendData: { agentId, chatRoomId, nextAgentId, takeOverMemo } })`** 호출  
     → 성공 시 **`reset`**, **`onClose()`** 만 호출 (현재 구현에서는 **`onSuccess()`는 호출하지 않음**)
  3. **`page.jsx`**에서 ChatSection에 **`onAssignAgentSuccess={() => dispatch(incrementCurrentRoomDetailVersion())}`** 를 넘기고, ChatNavbar → AssignAgentDialog에 **`onSuccess={onAssignAgentSuccess}`** 를 넘기지만, AssignAgentDialog가 onSuccess를 호출하지 않으므로 **담당자 배정 성공 시 Redux 갱신은 이루어지지 않음**.  
     → 상세/목록 갱신은 **소켓 `CHAT_ROOM_STATUS_UPDATE`** 수신 시 **`useBrandSocketHandler`**에서 **`incrementCurrentRoomDetailVersion`**, **`removeRoomFromStatuses`**, **`addRoomToStatus`** 등으로 처리됨.

- **Redux**:
  - **직접 사용**: 배정 버튼/다이얼로그 열 때는 Redux 미사용.
  - **소켓 경로**: `CHAT_ROOM_STATUS_UPDATE` 시 `incrementCurrentRoomDetailVersion`, 목록 델타용 액션들.

---

## 7. 상담 보류 / 재개

### 7-1. 보류/재개 버튼 클릭(채팅 영역)

- **진입**: **`ChatInputField.jsx`**의 **`handleCounselPauseClick`** / **`handleResumeCounselClick`**  
  → **`openPauseAlert()`** / **`openResumeAlert()`** (useCounselHoldToggle)

- **흐름**:

  1. **`useCounselHoldToggle.js`**  
     → `openPauseAlert` / `openResumeAlert` 시 `showAlert`로 확인 다이얼로그 표시  
     → 확인 시 **`handleConfirm(buttonName)`**  
     → **`api.chatRoomTab().toggleChatRoomHold({ chatRoomId })`** 호출  
     → 성공 시 **`onSuccess?.(chatRoomId, modeRef.current)`**
  2. **`ChatInputField`**에서 **`onSuccess: () => onHoldSuccess?.(chatRoomId)`**  
     → **`ChatSection.jsx`**의 **`onHoldSuccess`**  
     → **`handleHoldSuccess()`** (useChatSectionController의 `refreshRoomDetail`) + **`onChatRoomHoldToggledFromParent?.(chatRoomId)`**
  3. **`page.jsx`**의 **`onChatRoomHoldToggledFromParent`** = **`handleHoldToggled(chatRoomId)`** (useChatEvents)  
     → **`setHoldToggleEvent(prev => ({ id: chatRoomId, seq: prev.seq + 1 }))`**
  4. **`useChatSectionController.js`**의 **useEffect** (의존성: `holdToggleEvent?.seq`, `chatRoomId`)  
     → **`api.chatRoomTab().getChatRoomDetail({ chatRoomId })`** 호출  
     → 성공 시 **`dispatch(setCurrentRoomDetail(detail))`**

- **Redux**:
  - **액션**: `setCurrentRoomDetail` (chatSlice)
  - **상태**: `currentRoomDetail` 갱신 (보류/재개 반영)
  - 목록 탭 이동(ACTIVE ↔ HOLD)은 소켓 **`CHAT_ROOM_STATUS_UPDATE`** 수신 시 **`useBrandSocketHandler`**에서 **`removeRoomFromStatuses`**, **`addRoomToStatus`** 로 처리.

### 7-2. 좌측 카드 메뉴에서 "상담 보류"

- **진입**: **`ChatCard.jsx`**에서 "상담 보류" 클릭 시 **`onHoldToggled?.(chatRoomId)`**  
  → **`page.jsx`**의 **`onChatRoomHoldToggledFromCard`** = **`handleHoldToggled(chatRoomId)`**  
  → **`setHoldToggleEvent({ id: chatRoomId, seq: prev.seq + 1 })`**  
  → 이후 동작은 7-1의 4번과 동일(useChatSectionController에서 상세 재조회 후 **`setCurrentRoomDetail`**).  
  (실제 보류 API 호출은 ChatCard에서 useCounselHoldToggle을 쓰는 경우 그 훅의 handleConfirm에서 이루어짐.)

---

## 8. 상담 종료

### 8-1. ChatNavbar 드롭다운 "상담 종료"

- **진입**: **`ChatNavbar.jsx`**의 **`counselEndHandler`**  
  → **`openCounselEndAlert({ beforeOpen: () => setDropdownOpen(false) })`** (useCounselEnd)

- **흐름**:

  1. **`useCounselEnd.js`**의 **`openCounselEndAlert`**  
     → 확인 알림 표시  
     → 확인 시 **`handleCounselEndConfirm(buttonName)`**  
     → **`api.chatRoomTab().postCloseChatRoom({ sendData: { chatRoomId } })`** 호출  
     → 성공 시 **`onChatRoomClosed?.(chatRoomId)`**
  2. **`ChatNavbar`**의 **`onChatRoomClosed`** (ChatSection에서 전달)  
     → **`setRoomDetail(prev => (prev ? { ...prev, status: 'SUMMARY_WAITING' } : null))`** (setRoomDetail은 useChatSectionController에서 Redux **`setCurrentRoomDetail`** 디스패치)  
     → **`onChatRoomClosedFromParent?.()`**
  3. **`page.jsx`**의 **`onChatRoomClosedFromParent`**  
     → **`setClosedChatRoomId(selectedChatRoomId)`** (useChatEvents, selectedChatRoomId는 Redux displayingChatRoomId)
  4. **`useLeftMenuController.js`**의 **useEffect** (의존성: `closedChatRoomId`)  
     → **`moveChatBetweenStatuses`**(ACTIVE → SUMMARY_WAITING)  
     → **`dispatch(replaceChatListByStatus(result.chatListByStatus))`**  
     → **`dispatch(adjustTotalsForMoveAction({ fromStatus, toStatus }))`**  
     → **`onClosedChatRoomHandled?.()`** → **`page.jsx`**에서 **`setClosedChatRoomId(null)`**

- **Redux**:
  - **액션**: `setCurrentRoomDetail`, `replaceChatListByStatus`, `adjustTotalsForMove` (chatSlice)
  - **상태**: 현재 방 상세의 status를 SUMMARY_WAITING으로 갱신, 좌측 목록에서 해당 방을 ACTIVE에서 제거 후 SUMMARY_WAITING에 추가, total 조정.
  - 소켓 **`CLOSE_CHAT_ROOM`** / **`CHAT_ROOM_STATUS_UPDATE`** 수신 시 **`useBrandSocketHandler`**에서 **`setChatRoomClosed`**, **`removeWaitingRoom`**, **`removeRoomFromStatuses`** 등으로 추가 반영.

### 8-2. 좌측 카드 메뉴 "상담 종료"

- **진입**: **`ChatCard.jsx`**에서 "상담 종료" 클릭 시 **`onChatRoomClosed?.(id)`**  
  → **`page.jsx`**의 **`onChatRoomClosedFromCard`**  
  → **`setClosedChatRoomId(id)`**  
  → useLeftMenuController의 동일 effect에서 위와 같이 **`replaceChatListByStatus`**, **`adjustTotalsForMove`** 디스패치.  
  (실제 종료 API는 카드에서 useCounselEnd를 사용하는 경우 해당 훅의 **`openCounselEndAlert`** → **`handleCounselEndConfirm`**에서 **`postCloseChatRoom`** 호출.)

---

## 9. 새 메시지 수신(소켓)

- **진입**: 소켓 **`NEW_CHAT_MESSAGE`** / **`NEW_CHAT_MESSAGE_BULK`**  
  → **`page.jsx`**의 구독 콜백 **`handleBrandMessage`** (useBrandSocketHandler 반환값)

- **흐름**:

  1. **`useBrandSocketHandler.js`**의 **`handleBrandMessage`**
     - **`addNewMessageFromSocket({ messageData: { chatRoomId, lastMessageInfo } })`**  
       → 현재 **표시 중인 방**(`displayingChatRoomId`)과 같은 방이면 **`currentChat.chat`** 및 **`messageIdList`**에 메시지 추가 (중복 id 제외)
     - 표시 중인 방이 아니면 **`addNewMessageRoom(roomId)`**  
       → **`newMessageRoomIds[roomId] = true`** (좌측 카드 새 메시지 뱃지용)
     - **`updateChatRoomLastMessage({ chatRoomId, lastMessageInfo })`**  
       → **`chatListByStatus`** 내 해당 방의 **`lastMessageInfo`** 갱신 (좌측 카드 미리보기)

- **Redux**:
  - **액션**: `addNewMessageFromSocket`, `addNewMessageRoom`, `updateChatRoomLastMessage` (chatSlice)
  - **상태**: `currentChat`, `messageIdList`, `newMessageRoomIds`, `chatListByStatus`(각 방의 lastMessageInfo)

---

## 10. 좌측 메뉴: 탭·검색·필터·날짜·더보기·브랜드

### 10-1. 브랜드 선택 변경

- **진입**: **`LeftMenuHeader.jsx`**의 **`handleBrandSelectChange(data)`**  
  → **`onBrandSelectChange?.(data)`**  
  → **`useLeftMenuController.js`**의 **`handleSelectChange('brand', data)`**  
  → **`setBrandSelectValue(data.select)`**

- **흐름**:

  1. **`useLeftMenuController.js`**의 **useEffect** (의존성: `brandIds.join(',')`)  
     → `brandIds.length === 0`이면 **`dispatch(resetLeftMenuLists())`**  
     → 아니면 **`api.chatRoomList().getChatRoomListByStatus`** (MAIN_API_STATUS별), **`api.chatRoomList().getSummaryChatRoomListByStatus`** (SUMMARY_API_STATUS_MAP별) 호출  
     → 결과를 **`dispatch(setMainStatusResults({ results, totalElements }))`**

- **Redux**:
  - **액션**: `resetLeftMenuLists`, `setMainStatusResults` (chatSlice)
  - **상태**: `chatListByStatus`, `totalElementsByStatus`, `pageByStatus`, `hasMoreByStatus` (all 제외 탭들)

### 10-2. 전체(all) 탭: 필터·검색·날짜 변경

- **진입**: **`useLeftMenuController.js`**의 **`handleSelectChange('filter', data)`** / **`handleSearchKeyDown`** / **`handleOnChangeRange`** 등  
  → 각각 **`setFilterSelectValue`**, **`setSearchValue`**, **`setStartDateRange`** / **`setEndDateRange`** 호출

- **흐름**:

  1. **useEffect** (의존성: `brandIds`, `filterSelectValue`, `searchValue`, `startDateRange`, `endDateRange` 등)  
     → **`api.chatRoomList().getChatRoomListByStatus`** (isAll: true, statuses: `getAllTabStatusesFromFilter(filterSelectValue)`, searchType, keyword, startDate, endDate)  
     → **`dispatch(setAllTabResults({ list, total }))`**

- **Redux**:
  - **액션**: `setAllTabResults` (chatSlice)
  - **상태**: `chatListByStatus.all`, `totalElementsByStatus.all`, `pageByStatus.all`, `hasMoreByStatus.all`

### 10-3. 더보기

- **진입**: **`LeftMenu.jsx`**의 "더보기" 버튼  
  → **`handleLoadMore(tab.value)`** (useLeftMenuController)

- **흐름**:

  1. **`useLeftMenuController.js`**의 **`handleLoadMore(tabValue)`**  
     → `tabValue`가 `all`이면 **`getChatRoomListByStatus`** (동일 필터/검색/날짜, page: nextPage),  
     그 외면 **`getChatRoomListByStatus`** 또는 **`getSummaryChatRoomListByStatus`** (해당 탭, nextPage)  
     → **`dispatch(appendChatListForStatus({ status: tabValue, items: newList }))`**  
     → **`dispatch(setHasMoreForStatus({ status: tabValue, hasMore }))`**  
     → **`dispatch(setPageForStatus({ status: tabValue, page: nextPage }))`**

- **Redux**:
  - **액션**: `appendChatListForStatus`, `setHasMoreForStatus`, `setPageForStatus` (chatSlice)
  - **상태**: 해당 탭 리스트에 추가, hasMore/page 갱신

### 10-4. 탭 전환

- **진입**: **`StatusTabBox`**에서 탭 클릭  
  → **`setStatusTabValue(tab.value)`** (useLeftMenuController 반환)  
  → 활성 탭만 **`filteredChatList**를 사용하고, 비활성 탭은 **`chatListByStatus[tab.value]** 또는 검색 시 **`performSearch(chatListByStatus[tab.value], ...)`** 로 표시.  
  Redux는 **`chatListByStatus`**, **`totalElementsByStatus`** 등을 구독만 하고, 탭 값은 로컬 상태.

---

## 11. 오른쪽 메뉴(고객정보·템플릿·상담기록·AI FAQ 등)

- **진입**: **`ChatNavbar.jsx`**의 **`handleRightMenuClick(view)`**  
  → **`onRightMenuItemClick?.(view, payload)`**  
  → **`ChatSectionWithRightMenuController`** (page.jsx 내부)의 **`handleRightMenuItemClick`**  
  → **`openView?.(view, data)** (useRightMenuController Context)

- **흐름**:

  1. **`useRightMenuController.js`**의 **`openView(view, payload)`**  
     → Context 상태로 **`selectedView`**, **payload** 갱신
  2. **`RightMenu.jsx`**가 **`selectedView`**에 따라 해당 뷰(CustomerInfo, Template, CounselNote, AiFaqAssistant 등) 렌더
  3. 템플릿 "보내기" 등은 **`setTemplateMessage(text, 'send')`** 등으로 설정  
     → **ChatInputField**의 **useEffect**(templateMessage)에서 **postSendTextChatMessage** 호출 (4-2와 동일)

- **Redux**: 채팅 공통 상태는 주로 사용하지 않음. 일부 뷰에서 **`userInfo?.info?.agentId`**, **`workplaceSlice?.authority?.brandInfos`** 등만 구독.

---

## 12. 상담사 업무 상태 변경(LeftMenuHeader)

- **진입**: **`LeftMenuHeader.jsx`**의 **`handleButtonClick(code)`** (톡상담/상담 준비) 또는 **`handleMenuSelect(value)`** (회의중/식사중 등)  
  → **`api.board().patchWorkingStatus({ sendData: { workingStatus: code } })`** 호출  
  → 응답 **`workingStatus`**를 **`normalizeStatus(payload)`** 후 **`dispatch(setUserStatus(next))`**

- **Redux**:
  - **액션**: **`setUserStatus`** (userInfoSlice)
  - **상태**: **`state.userInfo.info.status`** 갱신 (code/desc 등)

---

## 13. 소켓 changeType → Redux 요약(useBrandSocketHandler)

| changeType                        | Redux 액션                                                                                               |
| --------------------------------- | -------------------------------------------------------------------------------------------------------- |
| INCOMING_CHAT_ROOM 등             | addWaitingRoom                                                                                           |
| REMOVE_WAIT_CHAT_ROOM             | removeWaitingRoom                                                                                        |
| REMOVE_ASSIGN_CHAT_ROOM           | removeRoomFromStatuses(ASSIGN)                                                                           |
| ASSIGN_CHAT_ROOM                  | addRoomToStatus(ASSIGN)                                                                                  |
| TAKE_OVER_CHAT_ROOM               | removeRoomFromStatuses(SUMMARY_WAITING, TRANSFER), setSocketBeforeAgent, addRoomToStatus(TAKE_OVER_ROOM) |
| TAKE*OVER_CHAT_ROOM_BY_MANAGER*\* | removeRoomFromStatuses(ACTIVE, TAKE_OVER_ROOM, TRANSFER)                                                 |
| NEW_CHAT_MESSAGE                  | addNewMessageFromSocket, addNewMessageRoom(선택 방 아닐 때), updateChatRoomLastMessage                   |
| CLOSE_CHAT_ROOM                   | setChatRoomClosed(선택 방일 때), removeWaitingRoom, removeRoomFromStatuses(전 상태)                      |
| CHAT_ROOM_STATUS_UPDATE           | incrementCurrentRoomDetailVersion(선택 방일 때), 상태별 removeRoomFromStatuses / addRoomToStatus         |
| \*\_BULK                          | 위와 동일 패턴의 벌크 처리                                                                               |

---

이 문서는 `src/app/(dashboard)/consultation-desk/chat` 및 `src/store/chatSlice.js` 기준으로 작성되었습니다.  
추가 기능이나 수정 사항이 있으면 해당 흐름을 위와 같은 형식으로 보완하면 됩니다.
