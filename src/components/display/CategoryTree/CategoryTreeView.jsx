import { useState, useEffect, cloneElement, isValidElement } from 'react'

import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'
import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import ListItemButton from '@mui/material/ListItemButton'
import ListItemIcon from '@mui/material/ListItemIcon'
import ListItemText from '@mui/material/ListItemText'

import CustomChip from '@/app/(dashboard)/brand/chat-counsel/_components/shared/CustomChip'
import { AlertTwc } from '@/components/dialog/AlertTwc'

/**
 * 범용 카테고리 트리 뷰 컴포넌트
 * @param {Object} props
 * @param {Array} props.categories - 카테고리 데이터 배열
 * @param {Object} props.selectedCategory - 현재 선택된 카테고리
 * @param {Function} props.onCategorySelect - 카테고리 선택 핸들러 (category) => void
 * @param {Function} props.onAddCategory - 카테고리 추가 핸들러 (parentId) => void
 * @param {Function} props.onDeleteCategory - 카테고리 삭제 핸들러 (categoryId) => void
 * @param {string} props.headerTitle - 헤더 제목 (기본값: "시작 메시지")
 * @param {Function} props.onHeaderClick - 헤더 클릭 핸들러 () => void
 * @param {ReactNode} props.headerAction - 헤더 액션 버튼 (예: + 버튼)
 * @param {number|string} props.headerHeight - 헤더 높이 (px 단위, 기본값: auto)
 * @param {number} props.maxRootCategories - 최상위 카테고리 최대 개수 (기본값: 50)
 * @param {number} props.maxDepth - 하위 분류 최대 뎁스 (기본값: 10)
 * @param {number} props.maxChildren - 각 카테고리의 최대 하위 항목 개수 (기본값: 10)
 * @param {Object} props.categoryCounselorMapping - 카테고리별 상담사 할당 매핑 { categoryId: [counselorIds] }
 * @param {boolean} props.showActionButtons - 추가/삭제 버튼 표시 여부 (기본값: true)
 */
function CategoryTreeView({
  categories = [],
  selectedCategory = null,
  onCategorySelect,
  onAddCategory,
  onDeleteCategory,
  headerTitle = '시작 메시지',
  onHeaderClick,
  headerAction,
  headerHeight,
  maxRootCategories = 50,
  maxDepth = 10,
  maxChildren = 10,
  categoryCounselorMapping = {},
  showActionButtons = true,
  findAgentsInCategoryIds = []
}) {
  const [openFolders, setOpenFolders] = useState(new Set())
  const [hoveredItem, setHoveredItem] = useState(null)

  // 모든 children이 있는 카테고리 ID를 수집하는 함수 (재귀)
  const getAllFolderIds = categoriesList => {
    const folderIds = []
    const collectIds = cats => {
      cats.forEach(cat => {
        if (cat.children && cat.children.length > 0) {
          folderIds.push(cat.data.uuid || cat.data.id)
          collectIds(cat.children)
        }
      })
    }
    collectIds(categoriesList)
    return folderIds
  }

  // 초기 로드 시 모든 폴더를 열어둠
  useEffect(() => {
    const allFolderIds = getAllFolderIds(categories)
    setOpenFolders(new Set(allFolderIds))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []) // 초기 마운트 시에만 실행

  const toggleFolder = categoryId => {
    setOpenFolders(prev => {
      const newSet = new Set(prev)
      if (newSet.has(categoryId)) {
        newSet.delete(categoryId)
      } else {
        newSet.add(categoryId)
      }
      return newSet
    })
  }

  // Alert 관련 state 및 함수
  const [alertOpen, setAlertOpen] = useState(false)
  const [alertMessage, setAlertMessage] = useState({
    title: '',
    message: '',
    process: '',
    callback: null,
    useCancel: false
  })

  // 카테고리 추가 핸들러 래퍼 - 부모 폴더를 자동으로 열어줌
  const handleAddCategory = parentId => {
    if (findAgentsInCategoryIds.current.includes(parentId)) {
      if (!alertOpen) {
        setAlertMessage({
          title: '',
          message:
            '상담사가 배정된 분류에 하위 분류 생성 시\n배정 상담사가 해지되며, 상담 진행 중인 상담사 화면의 새로고침이 필요합니다.',
          useCancel: true,
          callback: () => {
            setAlertOpen(false)
            if (parentId) {
              // 부모 폴더 열기
              setOpenFolders(prev => new Set([...prev, parentId]))
            }
            onAddCategory?.(parentId)
          }
        })
        setAlertOpen(true)
      }
      return
    } else {
      if (parentId) {
        // 부모 폴더 열기
        setOpenFolders(prev => new Set([...prev, parentId]))
      }
      onAddCategory?.(parentId)
    }
  }

  const isFolderOpen = categoryId => openFolders.has(categoryId)
  const hasChildren = category => category.children && category.children.length > 0
  const hasParent = category => category.data.parent !== null && category.data.parent !== undefined

  // 카테고리 추가 가능 여부 확인
  const canAddCategory = (parentId, level) => {
    // 최상위 카테고리인 경우
    if (!parentId) {
      return (categories?.length || 0) < maxRootCategories
    }

    // 하위 카테고리인 경우
    // 뎁스 제한 체크
    if (level >= maxDepth) {
      return false
    }

    // 부모 카테고리를 찾아서 하위 항목 개수 체크
    const findCategory = (cats, targetId) => {
      for (const cat of cats) {
        if (cat.data.uuid === targetId || cat.data.id === targetId) {
          return cat
        }
        if (cat.children && cat.children.length > 0) {
          const found = findCategory(cat.children, targetId)
          if (found) return found
        }
      }
      return null
    }

    const parentCategory = findCategory(categories, parentId)
    if (!parentCategory) return false

    const childrenCount = parentCategory.children?.length || 0
    return childrenCount < maxChildren
  }

  // 재귀적으로 카테고리를 렌더링하는 컴포넌트
  const CategoryItem = ({ category, level = 0 }) => {
    const isOpen = isFolderOpen(category.data.uuid || category.data.id)
    const hasChildrenItems = hasChildren(category)
    const hasParentItem = hasParent(category)

    // 뎁스 제한 체크
    const isDepthExceeded = level >= maxDepth
    const canAddChild = !isDepthExceeded && canAddCategory(category.data.uuid || category.data.id, level + 1)

    const isSelected = selectedCategory?.data.uuid
      ? selectedCategory?.data.uuid === category.data.uuid
      : selectedCategory?.data.id === category.data.id

    return (
      <Box>
        <ListItem disablePadding>
          <ListItemButton
            selected={isSelected}
            onMouseEnter={() => setHoveredItem(category.data.uuid || category.data.id)}
            onMouseLeave={() => setHoveredItem(null)}
            onClick={() => {
              onCategorySelect?.(category)
              // children이 있는 경우 폴더 토글도 함께 실행
              if (hasChildrenItems) {
                toggleFolder(category.data.uuid || category.data.id)
              }
            }}
            sx={{
              px: 2,
              pl: 2 + level * 3, // level에 따라 왼쪽 마진 증가
              width: '100%',
              '&.Mui-selected': {
                backgroundColor: 'var(--mui-palette-primary-lighterOpacity)',
                '&:hover': {
                  backgroundColor: 'var(--mui-palette-primary-lighterOpacity)'
                }
              }
            }}
          >
            <ListItemIcon
              sx={{ display: 'flex', gap: 0.5, minWidth: 'auto', mr: 1, ml: '16px' }}
              onClick={e => {
                if (hasChildrenItems) {
                  e.stopPropagation()
                  toggleFolder(category.data.uuid || category.data.id)
                }
              }}
            >
              {/* parent가 있으면 chevron-down-left 아이콘 */}
              {hasParentItem && (
                <i
                  className='tabler-chevron-down-left'
                  style={{
                    fontSize: '16px',
                    color: 'var(--mui-palette-secondary-light)'
                  }}
                />
              )}
              {/* children이 있으면 폴더 아이콘 (열림/닫힘 상태에 따라 변경) */}
              {hasChildrenItems && (
                <i
                  className={isOpen ? 'tabler-folder-minus' : 'tabler-folder-plus'}
                  style={{ fontSize: '18px', cursor: 'pointer' }}
                />
              )}
            </ListItemIcon>
            <ListItemText
              primary={
                <Typography
                  sx={{
                    fontSize: '0.8125rem',
                    lineHeight: 1.53846154,
                    fontWeight: isSelected ? 500 : 400,
                    color: category.data.isNew
                      ? 'var(--mui-palette-text-disabled) !important'
                      : 'var(--mui-palette-text-primary) !important',
                    display: 'block'
                  }}
                >
                  {!category.data.isNew ? category.data.name : '새 카테고리'}
                </Typography>
              }
              sx={{ flex: 1 }}
            />
            {/* 추가/삭제 버튼 또는 담당 상담사 수 칩 */}
            <Box
              sx={{
                display: 'flex',
                gap: 0.5,
                ml: 1,
                width: '64px',
                flexShrink: 0,
                justifyContent: 'flex-end',
                alignItems: 'center'
              }}
            >
              {showActionButtons ? (
                <>
                  <IconButton
                    size='small'
                    sx={{
                      p: 0.5,
                      opacity: hoveredItem === category.data.uuid || hoveredItem === category.data.id ? 1 : 0,
                      transition: 'opacity 0.2s',
                      pointerEvents:
                        hoveredItem === category.data.uuid || hoveredItem === category.data.id ? 'auto' : 'none'
                    }}
                    onClick={e => {
                      e.stopPropagation()
                      onDeleteCategory?.(category.data.uuid || category.data.id)
                    }}
                  >
                    <i
                      className={category.data.isNew ? 'tabler-circle-x' : 'tabler-trash'}
                      style={{ fontSize: '20px' }}
                    />
                  </IconButton>
                  <IconButton
                    size='small'
                    sx={{
                      p: 0.5,
                      opacity: hoveredItem === category.data.uuid || hoveredItem === category.data.id ? 1 : 0,
                      transition: 'opacity 0.2s',
                      pointerEvents:
                        hoveredItem === category.data.uuid || hoveredItem === category.data.id ? 'auto' : 'none'
                    }}
                    disabled={!canAddChild}
                    onClick={e => {
                      e.stopPropagation()
                      handleAddCategory(category.data.uuid || category.data.id)
                    }}
                  >
                    <i className='tabler-plus' style={{ fontSize: '20px' }} />
                  </IconButton>
                </>
              ) : (
                // 담당 상담사 수 칩 - 최하위 카테고리만 표시
                !hasChildrenItems && (
                  <CustomChip
                    label={
                      (categoryCounselorMapping[category.data.uuid]?.length ||
                        categoryCounselorMapping[category.data.id]?.length) ??
                      0
                    }
                    color='secondary.light'
                  />
                )
              )}
            </Box>
          </ListItemButton>
        </ListItem>
        {/* 하위 카테고리 재귀 렌더링 */}
        {hasChildrenItems && isOpen && !isDepthExceeded && (
          <Box>
            {category.children.map(child => (
              <CategoryItem key={child.data.uuid || child.data.id} category={child} level={level + 1} />
            ))}
          </Box>
        )}
      </Box>
    )
  }

  return (
    <Box
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden'
      }}
    >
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
      {/* 헤더 */}
      {(onHeaderClick || headerTitle || headerAction) && (
        <Box
          onClick={onHeaderClick}
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            p: 4,
            paddingLeft: '24px',
            flexShrink: 0,
            cursor: onHeaderClick ? 'pointer' : 'default',
            borderBottom: '1px solid var(--mui-palette-divider)',
            ...(headerHeight && {
              height: typeof headerHeight === 'number' ? `${headerHeight}px` : headerHeight,
              minHeight: typeof headerHeight === 'number' ? `${headerHeight}px` : headerHeight
            }),
            ...(onHeaderClick && {
              '&:hover': {
                backgroundColor: 'var(--mui-palette-action-hover)'
              }
            })
          }}
        >
          {headerTitle && (
            <Typography variant='body1Medium' color='text.primary' fontWeight={600}>
              {headerTitle}
            </Typography>
          )}
          <Box onClick={e => e.stopPropagation()}>
            {headerAction && isValidElement(headerAction)
              ? cloneElement(headerAction, { disabled: !canAddCategory(null, 0) })
              : headerAction}
          </Box>
        </Box>
      )}
      {/* 카테고리 리스트 */}
      <Box sx={{ flex: 1, overflowY: 'auto' }}>
        {categories.length === 0 ? (
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              height: '100%',
              p: 4,
              gap: '10px'
            }}
          >
            <i className='tabler-mood-empty' style={{ fontSize: '24px', color: 'var(--mui-palette-text-primary)' }} />
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.5 }}>
              <Typography variant='body2' color='text.secondary'>
                등록된 상담 분류가 없습니다.
              </Typography>
              <Typography variant='body2' color='text.secondary'>
                + 버튼을 클릭하여 상담 분류를 추가하세요.
              </Typography>
            </Box>
          </Box>
        ) : (
          <List sx={{ p: 0 }}>
            {categories.map(category => (
              <CategoryItem key={category.data.uuid || category.data.id} category={category} level={0} />
            ))}
          </List>
        )}
      </Box>
    </Box>
  )
}

export default CategoryTreeView
