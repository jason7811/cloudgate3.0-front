// Dropzone 설정
// FAQ용 - xlsx만, 2MB 제한
export const DROPZONE_CONFIG_FAQ = {
  type: 'FAQ', // 타입 추가
  maxFiles: 1,
  maxSize: 2000000, // 최대 파일 크기: 2MB
  accept: {
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': [] // .xlsx
  }
}

// Files용 - 여러 포맷, 20MB 제한
export const DROPZONE_CONFIG_FILES = {
  type: 'FILES', // 타입 추가
  maxFiles: 1,
  maxSize: 20000000, // 최대 파일 크기: 20MB
  accept: {
    'application/pdf': [],
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': [], // .xlsx
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': [], // .docx
    'text/plain': [] // .txt
  }
}

// 이미지용 - jpg, jpeg, gif, tiff, png
export const DROPZONE_CONFIG_IMAGE = {
  type: 'IMAGE',
  maxFiles: 1,
  maxSize: 10000000, // 최대 파일 크기: 10MB
  accept: {
    'image/jpeg': ['.jpg', '.jpeg'],
    'image/gif': ['.gif'],
    'image/tiff': ['.tiff'],
    'image/png': ['.png']
  }
}

// 상담 템플릿용 이미지 - jpg, jpeg, png, gif만 (tiff 제외)
export const DROPZONE_CONFIG_TEMPLATE_IMAGE = {
  type: 'TEMPLATE_IMAGE',
  accept: {
    'image/jpeg': ['.jpg', '.jpeg'],
    'image/png': ['.png'],
    'image/gif': ['.gif']
  }
}

/**
 * 에러 메시지 템플릿
 */
export const DROPZONE_ERROR_MESSAGES = {
  FAQ: {
    title: '파일 업로드 실패',
    fileTooLarge: '업로드 가능한 파일의 최대 용량은 2MB입니다.\n2MB 이하의 파일로 다시 업로드해 주세요.',
    invalidType: '지원하지 않는 파일 형식입니다. 지원되는 형식은 xlsx입니다.',
    unknown: '알 수 없는 오류로 업로드에 실패했습니다.'
  },
  FILES: {
    title: '데이터 업로드 실패',
    fileTooLarge: '업로드 가능한 학습 데이터의 최대 용량은 20MB입니다.\n20MB 이하의 파일로 다시 업로드해 주세요.',
    invalidType: '지원하지 않는 파일 형식입니다. 지원되는 형식은 pdf, xlsx, docx, txt입니다.',
    unknown: '알 수 없는 오류로 업로드에 실패했습니다.'
  },
  IMAGE: {
    title: '이미지 업로드 실패',
    fileTooLarge: '업로드 가능한 이미지의 최대 용량은 10MB입니다.\n10MB 이하의 이미지로 다시 업로드해 주세요.',
    invalidType: '지원하지 않는 이미지 형식입니다. 지원되는 형식은 jpg, jpeg, gif, tiff, png입니다.',
    unknown: '알 수 없는 오류로 업로드에 실패했습니다.'
  },
  TEMPLATE_IMAGE: {
    title: '이미지 업로드 실패',
    invalidType: '지원하지 않는 이미지 형식입니다. 지원되는 형식은 JPG, PNG, JPEG, GIF입니다.',
    unknown: '알 수 없는 오류로 업로드에 실패했습니다.'
  }
}
