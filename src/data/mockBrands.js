// 임시 브랜드 데이터
// TODO: API 연동 시 이 파일을 제거하고 실제 API에서 데이터를 가져오도록 수정

const mockBrands = [
  {
    id: 'daegu',
    name: '대구 지점',
    description: '대구 지점 페이지입니다.'
  },
  {
    id: 'seoul',
    name: '서울 지점',
    description: '서울 지점 페이지입니다.'
  }
]

/**
 * 브랜드 목록 호출
 * @returns {Promise<Array>} 브랜드 목록
 */
export const getBrands = async () => {
  // const response = await fetch('/api/brands')
  // return await response.json()

  // 임시 데이터 반환
  return Promise.resolve(mockBrands)
}

/**
 * 특정 브랜드 정보 호출
 * @param {string} brandId - 브랜드 ID
 * @returns {Promise<Object>} 브랜드 정보
 */
export const getBrandById = async brandId => {
  // const response = await fetch(`/api/brands/${brandId}`)
  // return await response.json()

  // 임시 데이터에서 찾기
  const brand = mockBrands.find(b => b.id === brandId)
  return Promise.resolve(brand || null)
}

export default mockBrands
