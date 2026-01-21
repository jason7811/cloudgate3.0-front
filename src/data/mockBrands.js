// 임시 브랜드 데이터
// TODO: API 연동 시 이 파일을 제거하고 실제 API에서 데이터를 가져오도록 수정

const mockBrands = [
  {
    id: 'daegu',
    name: '대구 지점',
    description: '대구 지점 페이지입니다.',
    image: '/images/brand/himart.png'
  },
  {
    id: 'seoul',
    name: '서울 지점',
    description: '서울 지점 페이지입니다.'
  },
  {
    id: 'himart1',
    name: '롯데 하이마트 지점1',
    description: '롯데 하이마트 지점1 페이지입니다.'
  },
  {
    id: 'himart2',
    name: '롯데 하이마트 지점2',
    description: '롯데 하이마트 지점2 페이지입니다.'
  },
  {
    id: 'himart3',
    name: '롯데 하이마트 지점3',
    description: '롯데 하이마트 지점3 페이지입니다.'
  },
  {
    id: 'himart4',
    name: '롯데 하이마트 지점4',
    description: '롯데 하이마트 지점4 페이지입니다.'
  },
  {
    id: 'himart5',
    name: '롯데 하이마트 지점5',
    description: '롯데 하이마트 지점5 페이지입니다.',
    image: '/images/brand/himart.png'
  },
  {
    id: 'himart6',
    name: '롯데 하이마트 지점6',
    description: '롯데 하이마트 지점6 페이지입니다.'
  },
  {
    id: 'himart7',
    name: '롯데 하이마트 지점7',
    description: '롯데 하이마트 지점7 페이지입니다.',
    image: '/images/brand/himart.png'
  },
  {
    id: 'himart8',
    name: '롯데 하이마트 지점8',
    description: '롯데 하이마트 지점8 페이지입니다.',
    image: '/images/brand/himart.png'
  },
  {
    id: 'himart9',
    name: '롯데 하이마트 지점9',
    description: '롯데 하이마트 지점9 페이지입니다.',
    image: '/images/brand/himart.png'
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
