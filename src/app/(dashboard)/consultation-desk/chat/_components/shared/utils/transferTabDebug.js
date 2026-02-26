/**
 * 이관 탭 갱신 디버그 로그
 * - 브라우저 콘솔에서 [이관탭] 로 필터하면 확인 가능
 * - 개발 모드(NODE_ENV=development)에서만 출력. 항상 보려면 콘솔에서 __DEBUG_TRANSFER_TAB = true 후 새로고침
 *
 * 체크 방법:
 * 1. 상담중인 방에서 "이관" 실행 후 F12 → Console에서 "이관탭" 검색
 * 2. "1. setTakeOverPayload 호출됨" 이 안 나오면 → 다이얼로그 성공 콜백이 안 불림
 * 3. "2. LeftMenu effect 실행" 이 안 나오면 → takeOverPayload가 LeftMenu까지 전달 안 됨
 * 4. "3. 탭 이동 실패" + ACTIVE_방ID_샘플 나오면 → 그 배열에 이관한 chatRoomId가 있는지 비교
 */
const PREFIX = '[이관탭]'
const isDev =
  (typeof process !== 'undefined' && process.env.NODE_ENV === 'development') ||
  (typeof window !== 'undefined' && window.__DEBUG_TRANSFER_TAB)

function shouldLog() {
  return Boolean(isDev)
}

export function logTransferPayloadSet(chatRoomId, afterAgent, takeOverMemo) {
  if (!shouldLog()) return
  console.log(PREFIX, '1. 이관 성공 → setTakeOverPayload 호출됨', {
    chatRoomId,
    chatRoomIdType: typeof chatRoomId,
    afterAgent,
    takeOverMemo
  })
}

export function logTransferEffectStart(chatRoomId, skipReason) {
  if (!shouldLog()) return
  console.log(PREFIX, '2. LeftMenu effect 실행', {
    chatRoomId,
    skipReason: skipReason || null
  })
}

export function logTransferEffectResult(moveResult, fromStatus, activeIds, holdIds) {
  if (!shouldLog()) return
  if (moveResult) {
    console.log(PREFIX, '3. 탭 이동 성공', { fromStatus: moveResult.fromStatus, toStatus: moveResult.toStatus })
  } else {
    console.warn(PREFIX, '3. 탭 이동 실패 - ACTIVE/HOLD 목록에 해당 방 없음', {
      ACTIVE_목록_개수: activeIds.length,
      ACTIVE_방ID_샘플: activeIds.slice(0, 5),
      HOLD_목록_개수: holdIds.length,
      HOLD_방ID_샘플: holdIds.slice(0, 5),
      체크방법: '위 샘플에 이관한 chatRoomId가 있는지 확인 (타입/문자열 일치 여부)'
    })
  }
}
