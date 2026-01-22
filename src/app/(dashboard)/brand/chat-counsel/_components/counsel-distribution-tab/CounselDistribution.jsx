import { useState, useEffect, useRef } from 'react'
import { useSearchParams } from 'next/navigation'
import Grid from '@mui/material/Grid2'
import Box from '@mui/material/Box'
import { BaseCard, BaseCardContent } from '@/@brand/components'
import { Typography } from '@mui/material'
import Button from '@mui/material/Button'
import RadioGroup from '@mui/material/RadioGroup'
import { Radio } from '@mui/material'
import InputAdornment from '@mui/material/InputAdornment'
import Tooltip from '@mui/material/Tooltip'
import StyledRadioBox from '@/components/forms/RadioBox/styled/styledRadioBox'
import { SelectTwc } from '@/components/forms/SelectTwc'
import { AlertTwc } from '@/components/dialog/AlertTwc'
import { CategoryTreeView } from '@/components/display/CategoryTree'
import { SAMPLE_CATEGORIES, COUNSELOR_LIST, CATEGORY_COUNSELOR_MAPPING } from '../shared/mockData'
import CounselorInput from './CounselorInput'
import { CONTENT_WIDTH } from '@/@brand/config/sizeConfig'
import api from '@/api/brandApi'
import select from '@/@core/theme/overrides/select'

function CounselDistribution() {
  const [distributionType, setDistributionType] = useState('manual')
  const [selectedCounselor, setSelectedCounselor] = useState('AGENT_PICK')
  const [selectedAutoMethod, setSelectedAutoMethod] = useState('SEQUENTIALLY_ASSIGNMENT')

  const [categories, setCategories] = useState([])
  const [selectedCategory, setSelectedCategory] = useState(null)
  const [startMessage, setStartMessage] = useState('')

  const [optionForm, setOptionForm] = useState(null)
  const [availableAgents, setAvailableAgents] = useState([])

  const searchParams = useSearchParams()
  const brandId = searchParams.get('brandId')

  // Alert 관련 state 및 함수
  const [alertOpen, setAlertOpen] = useState(false)
  const [alertMessage, setAlertMessage] = useState({
    title: '',
    message: '',
    process: '',
    callback: null,
    useCancel: false
  })

  // 선택된 카테고리에 해당하는 상담사 목록 가져오기
  const getCounselorsForCategory = categoryId => {
    if (!categoryId) {
      return []
    }
    return selectedCategory.data.agents
  }

  const assignedCounselors =
    selectedCategory?.data.uuid || selectedCategory?.data.id
      ? getCounselorsForCategory(selectedCategory.data.uuid || selectedCategory.data.id)
      : []

  // 카테고리 선택 핸들러
  const handleCategorySelect = category => {
    setSelectedCategory(category)
    if (category.data.uuid === 'start-message') {
      setStartMessage(category.startMessage || '')
    }
  }

  useEffect(() => {
    api
      .counselManageApi()
      .getDistributionForm()
      .then(res => {
        setOptionForm(res.data)
      })
      .catch(error => {
        setAlertMessage({ title: '', message: error.message, process: 'error', useCancel: false })
        setAlertOpen(true)
      })

    api
      .counselManageApi()
      .getDistributionSettings({ brandId: brandId })
      .then(res => {
        const result = res.data
        setCategories(result.categories)
        setAvailableAgents(result.agents)
        setDistributionType(result.distributionOption.type === 'MANUAL' ? 'manual' : 'auto')
        setSelectedCounselor(
          result.distributionOption.type === 'MANUAL' ? result.distributionOption.option : 'AGENT_PICK'
        )
        setSelectedAutoMethod(
          result.distributionOption.type === 'AUTO' ? result.distributionOption.option : 'SEQUENTIALLY_ASSIGNMENT'
        )
      })
      .catch(error => {
        setAlertMessage({ title: '', message: error.message, process: 'error', useCancel: false })
        setAlertOpen(true)
      })
  }, [])

  // 카테고리 업데이트 핸들러
  const handleCategoryUpdate = (categoryId, updates) => {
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

  // 카테고리 추가 함수
  const handleAddCategory = (parentId = null) => {
    const newId = crypto.randomUUID()
    const newCategory = {
      data: {
        uuid: newId,
        name: '새 카테고리',
        type: parentId ? 'child' : 'parent',
        parent: parentId
      },
      children: []
    }

    if (parentId) {
      setCategories(prevCategories => {
        const cats = prevCategories || []
        const updateCategory = (catsList, targetId) => {
          return catsList.map(cat => {
            if (cat.data.uuid === targetId || cat.data.id === targetId) {
              return {
                ...cat,
                children: [...(cat.children || []), newCategory]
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
        return updateCategory(cats, parentId)
      })
    } else {
      setCategories(prev => {
        const prevCategories = prev || []
        return [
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
      })
    }
  }

  // 카테고리 삭제 함수
  const handleDeleteCategory = categoryId => {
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

    if (selectedCategory?.data.uuid === categoryId) {
      const startMessageCategory = {
        data: {
          uuid: 'start-message',
          name: '시작 메시지',
          startMessage: startMessage
        }
      }
      handleCategorySelect(startMessageCategory)
    }
  }

  // 카테고리가 로드되고 선택된 카테고리가 없으면 첫 번째 분류 선택
  useEffect(() => {
    if (categories && categories.length > 0 && !selectedCategory) {
      const firstCategory = categories[0]
      if (firstCategory) {
        handleCategorySelect(firstCategory)
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [categories])

  const manualList = optionForm
    ? optionForm
        .find(v => v.type === 'MANUAL')
        ?.options.map(v => {
          return { id: v.value, name: v.name }
        }) || []
    : []
  const autoList = optionForm
    ? optionForm
        .find(v => v.type === 'AUTO')
        ?.options.map(v => {
          return { id: v.value, name: v.name }
        }) || []
    : []

  const mappingInfos = useRef([]) //[{ categoryId: 11459, agentIds: [4245] }]

  const clickSaveButton = () => {
    api
      .counselManageApi()
      .saveDistributionSettings({
        brandId: brandId,
        sendData: {
          distributionOption: distributionType === 'manual' ? selectedCounselor : selectedAutoMethod,
          mappingInfos: mappingInfos.current
        }
      })
      .then(res => {
        const result = res.data
        setCategories(result.categories)
        setAvailableAgents(result.agents)
        setDistributionType(result.distributionOption.type === 'MANUAL' ? 'manual' : 'auto')
        setSelectedCounselor(
          result.distributionOption.type === 'MANUAL' ? result.distributionOption.option : 'AGENT_PICK'
        )
        setSelectedAutoMethod(
          result.distributionOption.type === 'AUTO' ? result.distributionOption.option : 'SEQUENTIALLY_ASSIGNMENT'
        )
      })
  }

  const changeAssignedCounselors = value => {
    const findIndex = mappingInfos.current.findIndex(v => v.categoryId === value.categoryId)
    if (findIndex !== -1) {
      mappingInfos.current[findIndex] = { ...mappingInfos.current[findIndex], agentIds: value.agentIds }
    } else {
      mappingInfos.current.push({ categoryId: value.categoryId, agentIds: value.agentIds })
    }

    handleCategoryUpdate(value.categoryId, {
      data: {
        ...selectedCategory.data,
        agents: availableAgents.filter(agent => value.agentIds.includes(agent.id))
      }
    })
  }

  const deleteAssignedCounselor = counselor => {
    const updatedAgentIds = assignedCounselors.filter(agent => agent.id !== counselor.id).map(agent => agent.id)

    const findIndex = mappingInfos.current.findIndex(
      v => v.categoryId === selectedCategory.data.uuid || selectedCategory.data.id
    )
    if (findIndex !== -1) {
      mappingInfos.current[findIndex] = { ...mappingInfos.current[findIndex], agentIds: updatedAgentIds }
    } else {
      mappingInfos.current.push({
        categoryId: selectedCategory.data.uuid || selectedCategory.data.id,
        agentIds: updatedAgentIds
      })
    }

    handleCategoryUpdate(selectedCategory.data.uuid || selectedCategory.data.id, {
      data: {
        ...selectedCategory.data,
        agents: availableAgents.filter(agent => updatedAgentIds.includes(agent.id))
      }
    })
  }

  return (
    <Grid container direction='column' spacing={6}>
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
      <Grid size={12}>
        <BaseCard>
          <BaseCardContent>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <Typography variant='h6'>배분 방식</Typography>
              <RadioGroup
                name='distribution-type-group'
                value={distributionType}
                onChange={e => setDistributionType(e.target.value)}
                sx={{ display: 'flex', flexDirection: 'column', gap: 6 }}
              >
                {/* 수동 배분 옵션 */}
                <StyledRadioBox
                  checked={distributionType === 'manual'}
                  padding='24px'
                  onClick={e => {
                    // 드롭다운 클릭 시에는 라디오 선택하지 않음
                    if (e.target.closest('[role="combobox"]') || e.target.closest('.MuiSelect-select')) {
                      return
                    }
                    setDistributionType('manual')
                  }}
                  sx={{ cursor: 'pointer' }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2, width: '100%' }}>
                    <Radio value='manual' checked={distributionType === 'manual'} onClick={e => e.stopPropagation()} />
                    <Box
                      sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 1 }}
                      onClick={e => {
                        if (e.target === e.currentTarget) {
                          setDistributionType('manual')
                        }
                      }}
                    >
                      <Typography variant='body1Medium' color='text.primary'>
                        수동 배분
                      </Typography>
                      <Typography variant='body2' color='text.subtitle'>
                        신규 상담건 인입 시 "대기 리스트"의 상담건을 상담사가 선택하여 상담 처리하는 방식
                      </Typography>
                    </Box>
                    <Box sx={{ width: '200px', flexShrink: 0 }} onClick={e => e.stopPropagation()}>
                      <SelectTwc
                        listData={{
                          id: 'counselor',
                          label: '',
                          data: manualList
                        }}
                        value={selectedCounselor}
                        callbackData={data => setSelectedCounselor(data.counselor || '')}
                        isDisabled={distributionType !== 'manual'}
                        InputProps={{
                          startAdornment: (
                            <InputAdornment position='start'>
                              <Tooltip
                                title={
                                  <img
                                    src={
                                      selectedCounselor === 'AGENT_PICK'
                                        ? '/images/tooltip/img_distribution_01.png'
                                        : '/images/tooltip/img_distribution_02.png'
                                    }
                                    width={400}
                                    alt=''
                                  />
                                }
                                placement='bottom'
                                componentsProps={{
                                  tooltip: {
                                    sx: {
                                      backgroundColor: 'transparent',
                                      padding: '10px',
                                      boxShadow: 'none',
                                      maxWidth: 'none'
                                    }
                                  }
                                }}
                              >
                                <i className='tabler-info-circle' style={{ fontSize: '20px', cursor: 'pointer' }} />
                              </Tooltip>
                            </InputAdornment>
                          )
                        }}
                      />
                    </Box>
                  </Box>
                </StyledRadioBox>

                {/* 자동 배분 옵션 */}
                <StyledRadioBox
                  checked={distributionType === 'auto'}
                  padding='24px'
                  onClick={e => {
                    // 드롭다운 클릭 시에는 라디오 선택하지 않음
                    if (e.target.closest('[role="combobox"]') || e.target.closest('.MuiSelect-select')) {
                      return
                    }
                    setDistributionType('auto')
                  }}
                  sx={{ cursor: 'pointer' }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2, width: '100%' }}>
                    <Radio value='auto' checked={distributionType === 'auto'} onClick={e => e.stopPropagation()} />
                    <Box
                      sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 1 }}
                      onClick={e => {
                        if (e.target === e.currentTarget) {
                          setDistributionType('auto')
                        }
                      }}
                    >
                      <Typography variant='body1Medium' color='text.primary'>
                        자동 배분
                      </Typography>
                      <Typography variant='body2' color='text.subtitle'>
                        신규 상담건 인입 시 설정된 조건에 따라 "할당 리스트"에 자동 배분되어 상담 처리하는 방식
                      </Typography>
                    </Box>
                    <Box sx={{ width: '200px', flexShrink: 0 }} onClick={e => e.stopPropagation()}>
                      <SelectTwc
                        listData={{
                          id: 'autoMethod',
                          label: '',
                          data: autoList
                        }}
                        value={selectedAutoMethod}
                        callbackData={data => setSelectedAutoMethod(data.autoMethod || '')}
                        isDisabled={distributionType !== 'auto'}
                        InputProps={{
                          startAdornment: (
                            <InputAdornment position='start'>
                              <Tooltip
                                title={
                                  <img
                                    src={
                                      selectedAutoMethod === 'SEQUENTIALLY_ASSIGNMENT'
                                        ? '/images/tooltip/img_distribution_03.png'
                                        : '/images/tooltip/img_distribution_04.png'
                                    }
                                    width={400}
                                    alt=''
                                  />
                                }
                                placement='bottom'
                                componentsProps={{
                                  tooltip: {
                                    sx: {
                                      backgroundColor: 'transparent',
                                      padding: 0,
                                      boxShadow: 'none',
                                      maxWidth: 'none'
                                    }
                                  }
                                }}
                              >
                                <i className='tabler-info-circle' style={{ fontSize: '20px', cursor: 'pointer' }} />
                              </Tooltip>
                            </InputAdornment>
                          )
                        }}
                      />
                    </Box>
                  </Box>
                </StyledRadioBox>
              </RadioGroup>
            </Box>
          </BaseCardContent>
        </BaseCard>
      </Grid>
      {((distributionType === 'manual' && selectedCounselor === 'CATEGORY_ASSIGNMENT') ||
        (distributionType === 'auto' && selectedAutoMethod === 'CATEGORY_AUTO_ASSIGNMENT')) && (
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
                  headerTitle='분류별 상담사 배분'
                  headerAction={
                    <Typography variant='InputLabel' color='text.subtitle'>
                      채팅 상담 분류별 상담사 분배를 제공
                    </Typography>
                  }
                  headerHeight={62}
                  showActionButtons={false}
                />
              </Grid>
              <CounselorInput
                categories={categories}
                selectedCategory={selectedCategory}
                onCategorySelect={handleCategorySelect}
                assignedCounselors={assignedCounselors}
                availableAgents={availableAgents}
                changeAssignedCounselors={changeAssignedCounselors}
                deleteAssignedCounselor={deleteAssignedCounselor}
              />
            </Grid>
          </BaseCardContent>
        </BaseCard>
      )}
      <Grid size={12} sx={{ width: CONTENT_WIDTH, display: 'flex', justifyContent: 'flex-end' }}>
        <Button
          variant='contained'
          color='primary'
          sx={{ width: 'fit-content', alignSelf: 'flex-end' }}
          onClick={clickSaveButton}
        >
          저장
        </Button>
      </Grid>
    </Grid>
  )
}
export default CounselDistribution
