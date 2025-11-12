// 바이트 길이 계산 함수 (한글: 2바이트, 영문/숫자: 1바이트)
export const getByteLength = str => {
  if (!str) return 0

  let byteLength = 0
  for (let i = 0; i < str.length; i++) {
    const char = str.charAt(i)
    // 한글, 한자 등 (유니코드 범위: 0xAC00-0xD7A3, 0x4E00-0x9FFF 등)
    if (/[ㄱ-ㅎ|ㅏ-ㅣ|가-힣|一-龥]/.test(char)) {
      byteLength += 2
    } else {
      // 영문, 숫자, 특수문자 등
      byteLength += 1
    }
  }

  return byteLength
}
