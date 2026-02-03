import { useState, useEffect, useRef } from 'react'
import { useSearchParams } from 'next/navigation'

import Grid from '@mui/material/Grid2'
import { RadioGroup, Radio } from '@mui/material'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'
import Button from '@mui/material/Button'

import BaseTitleCard from '@/@brand/components/BaseTitleCard'
import RadioBox from '@/components/forms/RadioBox/RadioBox'
import { BaseCard, BaseCardContent } from '@/@brand/components'
import { CONTENT_WIDTH } from '@brand/config/sizeConfig'
import { CategoryTreeView } from '@/components/display/CategoryTree'
import CategoryInput from './CategoryInput'
import { SAMPLE_CATEGORIES } from '../shared/mockData'
import { AlertTwc } from '@/components/dialog/AlertTwc'
import api from '@/api/brandApi'

function CounselCategory() {
  const [counselRegistration, setCounselRegistration] = useState('unused')
  const initCounselRegistration = useRef('unused')
  const [selectedCategory, setSelectedCategory] = useState(null)
  const [categoryName, setCategoryName] = useState('')
  const [categoryDescription, setCategoryDescription] = useState('')
  const [startMessage, setStartMessage] = useState('') // 시작 메시지

  // 카테고리 데이터 state
  const [categories, setCategories] = useState([])
  const [isModified, setIsModified] = useState(false)
  const saveDisabled =
    counselRegistration == 'used'
      ? !(categories && categories.length > 0 && isModified)
      : !(counselRegistration !== initCounselRegistration.current)

  // 초기 데이터 저장 (변경사항 추적용)
  const [initialCategories, setInitialCategories] = useState()
  const [initialStartMessage, setInitialStartMessage] = useState('')

  // Alert 관련 state 및 함수
  const [alertOpen, setAlertOpen] = useState(false)
  const [alertMessage, setAlertMessage] = useState({
    title: '',
    message: '',
    process: '',
    callback: null,
    useCancel: false
  })

  const searchParams = useSearchParams()
  const brandId = searchParams.get('brandId')

  // 카테고리 찾기 헬퍼 함수 (재귀)
  const findCategoryById = (categoriesList, id) => {
    for (const category of categoriesList) {
      if (category.data.uuid === id || category.data.id === id) {
        return { category, parentList: categoriesList }
      }

      if (category.children && category.children.length > 0) {
        const found = findCategoryById(category.children, id)

        if (found) return found
      }
    }

    return null
  }

  // "새 카테고리"가 있는지 확인하는 함수 (재귀)
  const hasNewCategory = categoriesList => {
    if (!categoriesList || categoriesList.length === 0) return false

    for (const category of categoriesList) {
      if (category.data.isNew) {
        return true
      }

      if (category.children && category.children.length > 0) {
        if (hasNewCategory(category.children)) {
          return true
        }
      }
    }

    return false
  }

  // 카테고리 업데이트 핸들러
  const handleCategoryUpdate = (categoryId, updates) => {
    setIsModified(true)
    setCategories(prevCategories => {
      const cats = prevCategories || []

      const updateCategory = (catsList, targetId) => {
        return catsList.map(cat => {
          if (cat.data.uuid === targetId || cat.data.id === targetId) {
            return {
              ...cat,
              ...updates
            }
          }

          if (cat.children && cat.children.length > 0) {
            return {
              ...cat,
              children: updateCategory(cat.children, targetId)
            }
          }

          return cat
        })
      }

      return updateCategory(cats, categoryId)
    })

    // selectedCategory도 업데이트
    if (selectedCategory?.data.uuid === categoryId || selectedCategory?.data.id === categoryId) {
      setSelectedCategory(prev => ({
        ...prev,
        ...updates
      }))
    }
  }

  const noNameCategoryList = useRef([])

  // 카테고리 추가 함수
  const handleAddCategory = (parentId = null) => {
    const newId = crypto.randomUUID()
    noNameCategoryList.current.push(newId)
    const newCategory = {
      data: {
        uuid: newId,
        name: '',
        type: parentId ? 'child' : 'parent',
        parent: parentId,
        categoryDescription: !parentId ? startMessage : '',
        isNew: true
      },
      children: []
    }

    if (parentId) {
      // 하위 카테고리 추가
      setCategories(prevCategories => {
        const cats = prevCategories || []

        const updateCategory = (catsList, targetId) => {
          return catsList.map(cat => {
            if (cat.data.uuid === targetId || cat.data.id === targetId) {
              const updated = {
                ...cat,
                children: [...(cat.children || []), newCategory]
              }

              return updated
            }

            if (cat.children && cat.children.length > 0) {
              return {
                ...cat,
                children: updateCategory(cat.children, targetId)
              }
            }

            return cat
          })
        }

        const updated = updateCategory(cats, parentId)

        // 상태 업데이트 후 새 카테고리 선택
        setTimeout(() => {
          handleCategorySelect(newCategory)
        }, 0)

        return updated
      })
    } else {
      // 최상위 카테고리 추가
      setCategories(prev => {
        const prevCategories = prev || []

        const updated = [
          ...prevCategories,
          {
            data: {
              ...newCategory.data,
              type: 'parent',
              parent: null
            },
            children: []
          }
        ]

        // 상태 업데이트 후 새 카테고리 선택
        setTimeout(() => {
          handleCategorySelect(newCategory)
        }, 0)

        return updated
      })
    }
  }

  const removeCategory = categoryId => {
    noNameCategoryList.current = noNameCategoryList.current.filter(id => id !== categoryId)
    setCategories(prevCategories => {
      const cats = prevCategories || []

      const deleteCategory = (catsList, targetId) => {
        return catsList
          .filter(cat => cat.data.uuid !== targetId && cat.data.id !== targetId)
          .map(cat => {
            if (cat.children && cat.children.length > 0) {
              return {
                ...cat,
                children: deleteCategory(cat.children, targetId)
              }
            }

            return cat
          })
      }

      return deleteCategory(cats, categoryId)
    })

    // 삭제된 카테고리가 선택되어 있으면 시작 메시지로 자동 선택
    if (selectedCategory?.data.uuid === categoryId || selectedCategory?.data.id === categoryId) {
      const startMessageCategory = {
        uuid: 'start-message',
        name: '시작 메시지',
        startMessage: startMessage
      }
      handleCategorySelect({
        data: startMessageCategory
      })
    }
  }

  const isRemovedCategory = useRef(false)

  // 카테고리 삭제 함수
  const handleDeleteCategory = categoryId => {
    if (!isRemovedCategory.current) {
      setAlertMessage({
        title: '',
        message:
          '분류명 수정 또는 삭제 시\n상담 진행 중인 상담사 화면의 새로고침이 필요하며,\n상담 통계의 집계 정보도 함께 변경됩니다.',
        useCancel: true,
        callback: () => {
          isRemovedCategory.current = true
          removeCategory(categoryId)
          setAlertOpen(false)
        }
      })
      setAlertOpen(true)
    } else {
      isRemovedCategory.current = true
      removeCategory(categoryId)
      setAlertOpen(false)
    }
  }

  const handleCategorySelect = category => {
    setSelectedCategory(category)
    if (category.data.uuid === 'start-message') {
      // 시작 메시지인 경우
      setStartMessage(category.data.startMessage || '')
    } else {
      setCategoryName(category.data.name)
      setCategoryDescription(category.data.categoryDescription || '')
    }
  }

  // 초기 로드 시 샘플 데이터 설정 및 시작 메시지 자동 선택
  useEffect(() => {
    api
      .chatConsultManageApi()
      .getConsultCategories({ brandId: brandId })
      .then(res => {
        const result = res.data
        setCounselRegistration(result.useCounselingCategory ? 'used' : 'unused')
        initCounselRegistration.current = result.useCounselingCategory ? 'used' : 'unused'
        setCategories(result.categories)
        setInitialCategories(JSON.parse(JSON.stringify(result.categories)))
        setStartMessage(
          result.categories && result.categories.length > 0 ? result.categories[0].data.categoryDescription : ''
        )
      })
      .catch(error => {
        setAlertMessage({ title: '', message: error.message, process: 'error', useCancel: false })
        setAlertOpen(true)
      })

    // 시작 메시지 자동 선택
    if (!selectedCategory) {
      const startMessageCategory = {
        data: {
          uuid: 'start-message',
          name: '시작 메시지',
          startMessage: startMessage
        }
      }

      setSelectedCategory(startMessageCategory)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []) // 초기 마운트 시에만 실행

  // 초기 데이터 저장 (categories가 처음 설정될 때)
  useEffect(() => {
    if (initialCategories === undefined && categories !== undefined) {
      setInitialCategories(JSON.parse(JSON.stringify(categories || [])))
      setInitialStartMessage(startMessage)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [categories])

  const setRootCategoryDescription = value => {
    setIsModified(true)
    setCategories(list => {
      return list.map(item => ({
        ...item,
        data: {
          ...item.data,
          categoryDescription: value
        }
      }))
    })
  }

  const save = () => {
    api
      .chatConsultManageApi()
      .saveConsultCategories({
        brandId,
        sendData: {
          useCounselingCategory: counselRegistration === 'used',
          categoryInfos: categories
        }
      })
      .then(res => {
        const result = res.data
        setCounselRegistration(result.useCounselingCategory ? 'used' : 'unused')
        initCounselRegistration.current = result.useCounselingCategory ? 'used' : 'unused'
        setCategories(result.categories)
        setInitialCategories(JSON.parse(JSON.stringify(result.categories)))
        setStartMessage(
          result.categories && result.categories.length > 0 ? result.categories[0].data.categoryDescription : ''
        )
        setIsModified(false)
        setAlertMessage({ title: '', message: '상담 분류가 저장되었습니다.', useCancel: false })
        setAlertOpen(true)
      })
      .catch(error => {
        setAlertMessage({ title: '', message: error.message, process: 'error', useCancel: false })
        setAlertOpen(true)
      })
  }

  const clickSaveButton = () => {
    if (noNameCategoryList.current.length > 0) {
      setAlertMessage({
        title: '',
        message: '작성하지 않은 상담 분류명이 존재합니다.\n상담 분류명 입력 후 다시 시도해주세요.',
        useCancel: false
      })
      setAlertOpen(true)
      return
    }
    save()
  }

  const collectIdsWithAgents = nodes => {
    const result = []

    const walk = list => {
      if (!Array.isArray(list)) return

      for (const node of list) {
        if (!node || typeof node !== 'object') continue

        const data = node.data

        // ✅ agents 배열이 있고, 길이가 1 이상일 때만
        if (Array.isArray(data?.agents) && data.agents.length > 0) {
          if (data.id != null) {
            result.push(data.id)
          }
        }

        // ✅ children 여부와 상관없이 재귀
        if (Array.isArray(node.children) && node.children.length > 0) {
          walk(node.children)
        }
      }
    }

    walk(nodes)
    return result
  }

  const findAgentsInCategoryIds = useRef([])
  findAgentsInCategoryIds.current = collectIdsWithAgents(categories)

  return (
    <Grid container direction='column' spacing={6} sx={{ width: '100%', minWidth: 0 }}>
      <AlertTwc
        title={alertMessage.title}
        message={alertMessage.message}
        isOpen={alertOpen}
        useCancel={alertMessage.useCancel !== undefined ? alertMessage.useCancel : true}
        setButton={{
          name: '확인',
          color: 'primary'
        }}
        callbackAlertEvent={event => {
          if (event !== 'cancel' && alertMessage.callback) {
            alertMessage.callback()
          } else {
            setAlertOpen(false)
          }
        }}
      />
      <BaseTitleCard title='상담 분류 사용 유무'>
        <Grid size={{ xs: 12 }}>
          <RadioGroup
            name='counsel-category-use-group'
            value={counselRegistration}
            onChange={e => {
              if (isModified && e.target.value === 'unused') {
                setAlertMessage({
                  title: '',
                  message: '수정된 내용이 초기화 됩니다.\n이동하시겠습니까?',
                  useCancel: true,
                  callback: () => {
                    setIsModified(false)
                    setCategories(initialCategories)
                    setCounselRegistration(e.target.value)
                    setAlertOpen(false)
                  }
                })
                setAlertOpen(true)
              } else {
                setCounselRegistration(e.target.value)
              }
            }}
            sx={{ display: 'block' }}
          >
            <Grid container columnSpacing={'24px'} rowSpacing={6}>
              <Grid size={{ xs: 12 }} sx={{ display: 'flex', flexDirection: 'column' }}>
                <RadioBox
                  value='unused'
                  label='사용 안 함'
                  caption="상담 분류 기능을 사용하지 않음 (생성된 상담 분류는 '사용함'으로 변경 시 사용 가능)"
                  control={<Radio />}
                />
              </Grid>
              <Grid size={{ xs: 12 }} sx={{ display: 'flex', flexDirection: 'column' }}>
                <RadioBox
                  value='used'
                  label='사용함'
                  caption='상담 분류는 최대 50개, 하위 분류는 최대 10개까지 등록 가능'
                  control={<Radio />}
                />
              </Grid>
            </Grid>
          </RadioGroup>
        </Grid>
      </BaseTitleCard>
      {counselRegistration === 'used' && (
        <BaseCard sx={{ height: '580px' }}>
          <BaseCardContent
            sx={{
              p: 0,
              height: '100%',
              '&:last-child': {
                paddingBottom: 0
              }
            }}
          >
            <Grid container sx={{ height: '100%' }}>
              {/* 왼쪽 패널: 카테고리 트리 뷰 */}
              <Grid
                size={{ xs: 6 }}
                sx={{
                  borderRight: '1px solid var(--mui-palette-divider)',
                  height: '100%'
                }}
              >
                <CategoryTreeView
                  categories={categories || []}
                  selectedCategory={selectedCategory}
                  onCategorySelect={handleCategorySelect}
                  onAddCategory={handleAddCategory}
                  onDeleteCategory={handleDeleteCategory}
                  headerTitle='시작 메시지'
                  onHeaderClick={() => {
                    handleCategorySelect({
                      data: {
                        uuid: 'start-message',
                        name: '시작 메시지',
                        startMessage: startMessage
                      }
                    })
                  }}
                  headerAction={
                    <IconButton
                      size='small'
                      sx={{ p: '5px' }}
                      onClick={e => {
                        e.stopPropagation()
                        handleAddCategory(null)
                      }}
                    >
                      <i className='tabler-plus' style={{ fontSize: '20px' }} />
                    </IconButton>
                  }
                  findAgentsInCategoryIds={findAgentsInCategoryIds}
                />
              </Grid>

              {/* 오른쪽 패널: 선택된 카테고리 편집 폼 */}
              <CategoryInput
                selectedCategory={selectedCategory}
                categories={categories || []}
                startMessage={startMessage}
                onStartMessageChange={value => {
                  setStartMessage(value)
                  setRootCategoryDescription(value)
                }}
                categoryName={categoryName}
                onCategoryNameChange={value => {
                  setCategoryName(value)
                  if (value) {
                    noNameCategoryList.current = noNameCategoryList.current.filter(
                      id => id !== (selectedCategory.data.uuid || selectedCategory.data.id)
                    )
                  } else {
                    if (!noNameCategoryList.current.includes(selectedCategory.data.uuid || selectedCategory.data.id)) {
                      noNameCategoryList.current.push(selectedCategory.data.uuid || selectedCategory.data.id)
                    }
                  }
                }}
                categoryDescription={categoryDescription}
                onCategoryDescriptionChange={setCategoryDescription}
                onCategoriesUpdate={handleCategoryUpdate}
              />
            </Grid>
          </BaseCardContent>
        </BaseCard>
      )}
      <Box sx={{ display: 'flex', width: CONTENT_WIDTH, justifyContent: 'flex-end' }}>
        <Button variant='contained' color='primary' onClick={clickSaveButton} disabled={saveDisabled}>
          저장
        </Button>
      </Box>
    </Grid>
  )
}

export default CounselCategory
