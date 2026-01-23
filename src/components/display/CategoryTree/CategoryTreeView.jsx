import { useState, useEffect, cloneElement, isValidElement } from 'react'

import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'
import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import ListItemButton from '@mui/material/ListItemButton'
import ListItemIcon from '@mui/material/ListItemIcon'
import ListItemText from '@mui/material/ListItemText'

import { AlertTwc } from '@/components/dialog/AlertTwc'
import UserCustomChip from '@/app/(dashboard)/brand/chat-counsel/_components/shared/UserCustomChip'
import LockedCustomChip from '@/app/(dashboard)/brand/counsel/_components/shared/LockedCustomChip'

// ============================================================================
// 상수 정의
// ============================================================================

const DEFAULT_CATEGORY_NAMES = ['[대분류]', '[중분류]', '[소분류]', '새 카테고리']

const DEPTH_PREFIX_MAP = {
  1: '[대분류]',
  2: '[중분류]',
  3: '[소분류]'
}

const ICON_SIZES = {
  PARENT_INDICATOR: '16px',
  FOLDER: '18px',
  ACTION: '20px',
  EMPTY_STATE: '24px'
}

const STYLE_VALUES = {
  INDENT_PER_LEVEL: 3,
  BASE_PADDING: 2,
  ICON_MARGIN: 1,
  ICON_SPACING: 0.5,
  MAX_DEPTH_FOR_ADD_BUTTON: 2
}

// ============================================================================
// 유틸리티 함수
// ============================================================================

/**
 * 카테고리 이름이 기본값(미입력 상태)인지 확인
 */
const isDefaultCategoryName = name => DEFAULT_CATEGORY_NAMES.includes(name)

/**
 * 재귀적으로 모든 children을 가진 카테고리 ID 수집
 */
const collectAllFolderIds = categories => {
  const folderIds = []

  const traverse = cats => {
    cats.forEach(cat => {
      if (cat.children?.length > 0) {
        const categoryId = cat?.data?.uuid || cat?.data?.id || cat.id
        folderIds.push(categoryId)
        traverse(cat.children)
      }
    })
  }

  traverse(categories)

  return folderIds
}

/**
 * 재귀적으로 특정 카테고리 찾기
 */
const findCategoryById = (categories, targetId) => {
  for (const cat of categories) {
    if (cat.id === targetId) return cat

    if (cat.children?.length > 0) {
      const found = findCategoryById(cat.children, targetId)

      if (found) return found
    }
  }

  return null
}

/**
 * 재귀적으로 자식(본인 제외) 중에 isUsed가 true인 항목이 있는지 확인
 */
const hasUsedDescendant = category => {
  // 자식이 없으면 false
  if (!category.children || category.children.length === 0) {
    return false
  }

  // 자식 중에 isUsed이거나, 그 자식의 후손 중에 isUsed가 있는지 확인
  return category.children.some(child => child.isUsed || hasUsedDescendant(child))
}

/**
 * Depth에 따른 접두사 반환
 */
const getDepthPrefix = level => DEPTH_PREFIX_MAP[level + 1] || ''

/**
 * 삭제 버튼 아이콘 결정 (기본 카테고리명이면 X, 아니면 휴지통)
 */
const getDeleteIcon = (name, category) => {
  if (isDefaultCategoryName(name) || category?.data?.isNew) {
    return 'tabler-circle-x'
  }
  return 'tabler-trash'
}

// ============================================================================
// Props 타입 정의 (JSDoc)
// ============================================================================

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
 * @param {boolean} props.showActionButtons - 추가/삭제 버튼 표시 여부 (기본값: true)
 * @param {boolean} props.showDepthPrefix - depth 접두사 표시 여부 (기본값: false)
 */
// ============================================================================
// CategoryItem 컴포넌트 - 개별 카테고리 아이템 렌더링
// ============================================================================

const CategoryItem = ({
  category,
  level,
  selectedCategory,
  openFolders,
  hoveredItem,
  showActionButtons,
  showDepthPrefix,
  categoryCounselorMapping,
  maxDepth,
  onCategorySelect,
  onDeleteCategory,
  onAddCategory,
  onToggleFolder,
  onHover,
  categoryName = '분류'
}) => {
  // 상태 체크
  const categoryId = category.data?.uuid || category.data?.id || category.id
  const selectedCategoryId = selectedCategory?.data?.uuid || selectedCategory?.data?.id || selectedCategory?.id
  const isOpen = openFolders.has(categoryId)
  const isSelected = selectedCategoryId === categoryId
  const hasChildrenItems = category.children?.length > 0
  const hasParentItem = category.parent !== null && category.parent !== undefined
  const isHovered = hoveredItem === categoryId
  const hasCounselor = category.hasCounselor ?? false
  const isUsed = category.isUsed ?? false
  const hasUsedChild = hasUsedDescendant(category)

  // 권한 체크
  const isDepthExceeded = level >= maxDepth
  const canShowAddButton = level < STYLE_VALUES.MAX_DEPTH_FOR_ADD_BUTTON

  // 텍스트 표시 로직
  const name = category?.data?.name || category.name
  const depthPrefix =
    showDepthPrefix && !isDefaultCategoryName(name) && !category?.data?.isNew ? getDepthPrefix(level) : ''
  const isPlaceholderName = isDefaultCategoryName(name) || category?.data?.isNew

  // 이벤트 핸들러
  const handleClick = () => {
    onCategorySelect?.(category)

    if (hasChildrenItems) {
      onToggleFolder(categoryId)
    }
  }

  const handleIconClick = e => {
    if (hasChildrenItems) {
      e.stopPropagation()
      onToggleFolder(categoryId)
    }
  }

  const handleDelete = e => {
    e.stopPropagation()
    onDeleteCategory?.(categoryId)
  }

  const handleAdd = e => {
    e.stopPropagation()
    onAddCategory?.(categoryId)
  }

  return (
    <Box>
      <ListItem disablePadding>
        <ListItemButton
          selected={isSelected}
          onMouseEnter={() => onHover(categoryId)}
          onMouseLeave={() => onHover(null)}
          onClick={handleClick}
          sx={{
            px: STYLE_VALUES.BASE_PADDING,
            pl: STYLE_VALUES.BASE_PADDING + level * STYLE_VALUES.INDENT_PER_LEVEL,
            width: '100%',
            '&.Mui-selected': {
              backgroundColor: 'var(--mui-palette-primary-lightOpacity)',
              '&:hover': {
                backgroundColor: 'var(--mui-palette-primary-lightOpacity)'
              }
            }
          }}
        >
          {/* 아이콘 영역 */}
          <CategoryItemIcon
            hasParent={hasParentItem}
            hasChildren={hasChildrenItems}
            isOpen={isOpen}
            isActive={category.isActive}
            onClick={handleIconClick}
          />

          {/* 텍스트 영역 */}
          <CategoryItemText
            category={category}
            name={name}
            depthPrefix={depthPrefix}
            isPlaceholder={isPlaceholderName}
            isSelected={isSelected}
            isActive={category.isActive}
          />

          {/* 액션 영역 (버튼 또는 칩) */}
          <CategoryItemActions
            category={category}
            isHovered={isHovered}
            hasChildren={hasChildrenItems}
            canShowAddButton={canShowAddButton}
            showActionButtons={showActionButtons}
            categoryCounselorMapping={categoryCounselorMapping}
            hasCounselor={hasCounselor}
            isUsed={isUsed}
            hasUsedChild={hasUsedChild}
            onDelete={handleDelete}
            onAdd={handleAdd}
          />
        </ListItemButton>
      </ListItem>

      {/* 하위 카테고리 재귀 렌더링 */}
      {hasChildrenItems && isOpen && !isDepthExceeded && (
        <Box>
          {category.children.map(child => (
            <CategoryItem
              key={child?.data?.uuid || child?.data?.id || child.id}
              category={child}
              level={level + 1}
              selectedCategory={selectedCategory}
              openFolders={openFolders}
              hoveredItem={hoveredItem}
              showActionButtons={showActionButtons}
              showDepthPrefix={showDepthPrefix}
              categoryCounselorMapping={categoryCounselorMapping}
              maxDepth={maxDepth}
              onCategorySelect={onCategorySelect}
              onDeleteCategory={onDeleteCategory}
              onAddCategory={onAddCategory}
              onToggleFolder={onToggleFolder}
              onHover={onHover}
            />
          ))}
        </Box>
      )}
    </Box>
  )
}

// ============================================================================
// CategoryItem 서브 컴포넌트들
// ============================================================================

const CategoryItemIcon = ({ hasParent, hasChildren, isOpen, isActive, onClick }) => (
  <ListItemIcon
    sx={{
      display: 'flex',
      gap: STYLE_VALUES.ICON_SPACING,
      minWidth: 'auto',
      mr: STYLE_VALUES.ICON_MARGIN,
      ml: '16px',
      opacity: isActive === false ? 0.4 : 1
    }}
    onClick={onClick}
  >
    {hasParent && (
      <i
        className='tabler-chevron-down-left'
        style={{
          fontSize: ICON_SIZES.PARENT_INDICATOR,
          color: 'var(--mui-palette-secondary-light)'
        }}
      />
    )}
    {hasChildren && (
      <i
        className={isOpen ? 'tabler-folder-minus' : 'tabler-folder-plus'}
        style={{ fontSize: ICON_SIZES.FOLDER, cursor: 'pointer' }}
      />
    )}
  </ListItemIcon>
)

const CategoryItemText = ({ name, depthPrefix, isPlaceholder, isSelected, isActive, category }) => (
  <ListItemText
    primary={
      <Typography
        sx={{
          fontSize: '0.8125rem',
          lineHeight: 1.53846154,
          fontWeight: isSelected ? 500 : 400,
          display: 'block',
          opacity: isActive === false ? 0.4 : 1
        }}
      >
        {depthPrefix && (
          <Box
            component='span'
            sx={{
              color: 'var(--mui-palette-text-disabled)',
              marginRight: '4px'
            }}
          >
            {depthPrefix}
          </Box>
        )}
        <Box
          component='span'
          sx={{
            color: isPlaceholder
              ? 'var(--mui-palette-text-disabled) !important'
              : 'var(--mui-palette-text-primary) !important'
          }}
        >
          {category?.data?.isNew ? (name ? name : '새 카테고리') : name}
        </Box>
      </Typography>
    }
    sx={{ flex: 1 }}
  />
)

const CategoryItemActions = ({
  category,
  isHovered,
  hasChildren,
  canShowAddButton,
  showActionButtons,
  categoryCounselorMapping,
  hasCounselor,
  isUsed,
  hasUsedChild,
  onDelete,
  onAdd
}) => {
  const buttonStyle = {
    p: 0.5,
    opacity: isHovered ? 1 : 0,
    transition: 'opacity 0.2s',
    pointerEvents: isHovered ? 'auto' : 'none'
  }

  const name = category?.data?.name || category.name

  return (
    <Box
      sx={{
        display: 'flex',
        gap: STYLE_VALUES.ICON_SPACING,
        ml: STYLE_VALUES.ICON_MARGIN,
        width: '64px',
        flexShrink: 0,
        justifyContent: 'flex-end',
        alignItems: 'center',
        opacity: category.isActive === false ? 0.4 : 1
      }}
    >
      {showActionButtons ? (
        <>
          {/* 본인이 isUsed면 LockedCustomChip만 표시 */}
          {isUsed ? (
            <>
              {/* isUsed여도 추가 버튼은 생성 가능한 depth라면 표시 */}
              {canShowAddButton && (
                <IconButton size='small' sx={buttonStyle} onClick={onAdd}>
                  <i className='tabler-plus' style={{ fontSize: ICON_SIZES.ACTION }} />
                </IconButton>
              )}
              <LockedCustomChip />
            </>
          ) : (
            <>
              {/* 삭제 버튼 - 자식 중에 isUsed가 있으면 렌더링 안 함 */}
              {!hasUsedChild && (
                <IconButton size='small' sx={buttonStyle} onClick={onDelete}>
                  <i className={getDeleteIcon(name, category)} style={{ fontSize: ICON_SIZES.ACTION }} />
                </IconButton>
              )}

              {/* 추가 버튼 (조건부) */}
              {canShowAddButton && (
                <IconButton size='small' sx={buttonStyle} onClick={onAdd}>
                  <i className='tabler-plus' style={{ fontSize: ICON_SIZES.ACTION }} />
                </IconButton>
              )}
            </>
          )}
        </>
      ) : (
        // 상담사 수 칩 (hasCounselor가 true인 경우만)
        hasCounselor && (
          <UserCustomChip label={categoryCounselorMapping[category.id]?.length ?? 0} color='secondary.light' />
        )
      )}
    </Box>
  )
}

// ============================================================================
// 메인 컴포넌트
// ============================================================================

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
  showActionButtons = true,
  findAgentsInCategoryIds = { current: [] },
  showDepthPrefix = false,
  categoryName = '상담 분류가'
}) {
  // ============================================================================
  // State
  // ============================================================================

  const [openFolders, setOpenFolders] = useState(new Set())
  const [hoveredItem, setHoveredItem] = useState(null)

  // 모든 children이 있는 카테고리 ID를 수집하는 함수 (재귀)
  const getAllFolderIds = categoriesList => {
    const folderIds = []
    const collectIds = cats => {
      cats.forEach(cat => {
        if (cat.children && cat.children.length > 0) {
          folderIds.push(cat?.data?.uuid || cat?.data?.id || cat.id)
          collectIds(cat.children)
        }
      })
    }
    collectIds(categoriesList)
    return folderIds
  }

  useEffect(() => {
    if (categories.length > 0) {
      const allFolderIds = collectAllFolderIds(categories)

      setOpenFolders(new Set(allFolderIds))
    }
  }, [categories]) // categories 변경 시마다 실행

  // ============================================================================
  // 폴더 토글 핸들러
  // ============================================================================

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
  const hasParent = category => category?.data?.parent !== null && category?.data?.parent !== undefined

  const canAddCategory = (parentId, level) => {
    // 최상위 카테고리 추가
    if (!parentId) {
      return (categories?.length || 0) < maxRootCategories
    }

    // 하위 카테고리 추가 - 깊이 제한 체크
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
    const isOpen = isFolderOpen(category.data?.uuid || category.data?.id || category.id)
    const hasChildrenItems = hasChildren(category)
    const hasParentItem = hasParent(category)

    // 뎁스 제한 체크
    const isDepthExceeded = level >= maxDepth
    const canAddChild =
      !isDepthExceeded && canAddCategory(category.data?.uuid || category.data?.id || category.id, level + 1)

    const isSelected = selectedCategory?.data?.uuid
      ? selectedCategory?.data?.uuid === category?.data?.uuid
      : selectedCategory?.data?.id
        ? selectedCategory?.data?.id === category?.data?.id
        : selectedCategory?.id === category.id

    return (
      <Box>
        <ListItem disablePadding>
          <ListItemButton
            selected={isSelected}
            onMouseEnter={() => setHoveredItem(category?.data?.uuid || category?.data?.id || category.id)}
            onMouseLeave={() => setHoveredItem(null)}
            onClick={() => {
              onCategorySelect?.(category)
              // children이 있는 경우 폴더 토글도 함께 실행
              if (hasChildrenItems) {
                toggleFolder(category?.data?.uuid || category?.data?.id || category.id)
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
                  toggleFolder(category?.data?.uuid || category?.data?.id || category.id)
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
                    color: category?.data?.isNew
                      ? 'var(--mui-palette-text-disabled) !important'
                      : 'var(--mui-palette-text-primary) !important',
                    display: 'block'
                  }}
                >
                  {category?.data?.isNew
                    ? category?.data?.name
                      ? category?.data?.name
                      : '새 카테고리'
                    : category?.data?.name}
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
                      opacity:
                        hoveredItem === category?.data?.uuid ||
                        hoveredItem === category?.data?.id ||
                        hoveredItem === category.id
                          ? 1
                          : 0,
                      transition: 'opacity 0.2s',
                      pointerEvents:
                        hoveredItem === category?.data?.uuid ||
                        hoveredItem === category?.data?.id ||
                        hoveredItem === category.id
                          ? 'auto'
                          : 'none'
                    }}
                    onClick={e => {
                      e.stopPropagation()
                      onDeleteCategory?.(category?.data?.uuid || category?.data?.id || category.id)
                    }}
                  >
                    <i
                      className={category?.data?.isNew ? 'tabler-circle-x' : 'tabler-trash'}
                      style={{ fontSize: '20px' }}
                    />
                  </IconButton>
                  <IconButton
                    size='small'
                    sx={{
                      p: 0.5,
                      opacity:
                        hoveredItem === category?.data?.uuid ||
                        hoveredItem === category?.data?.id ||
                        hoveredItem === category.id
                          ? 1
                          : 0,
                      transition: 'opacity 0.2s',
                      pointerEvents:
                        hoveredItem === category?.data?.uuid ||
                        hoveredItem === category?.data?.id ||
                        hoveredItem === category.id
                          ? 'auto'
                          : 'none'
                    }}
                    disabled={!canAddChild}
                    onClick={e => {
                      e.stopPropagation()
                      handleAddCategory(category?.data?.uuid || category?.data?.id || category.id)
                    }}
                  >
                    <i className='tabler-plus' style={{ fontSize: '20px' }} />
                  </IconButton>
                </>
              ) : (
                // 담당 상담사 수 칩 - 최하위 카테고리만 표시
                !hasChildrenItems && <CustomChip label={category?.data?.agents?.length || 0} color='secondary.light' />
              )}
            </Box>
          </ListItemButton>
        </ListItem>
        {/* 하위 카테고리 재귀 렌더링 */}
        {hasChildrenItems && isOpen && !isDepthExceeded && (
          <Box>
            {category.children.map(child => (
              <CategoryItem key={child?.data?.uuid || child?.data?.id} category={child} level={level + 1} />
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
      <CategoryTreeHeader
        headerTitle={headerTitle}
        headerAction={headerAction}
        headerHeight={headerHeight}
        onHeaderClick={onHeaderClick}
        canAddRootCategory={canAddCategory(null, 0)}
      />

      {/* 카테고리 리스트 */}
      <CategoryTreeContent
        categories={categories}
        selectedCategory={selectedCategory}
        openFolders={openFolders}
        hoveredItem={hoveredItem}
        showActionButtons={showActionButtons}
        showDepthPrefix={showDepthPrefix}
        maxDepth={maxDepth}
        onCategorySelect={onCategorySelect}
        onDeleteCategory={onDeleteCategory}
        onAddCategory={handleAddCategory}
        onToggleFolder={toggleFolder}
        onHover={setHoveredItem}
        categoryName={categoryName}
      />
    </Box>
  )
}

// ============================================================================
// 헤더 컴포넌트
// ============================================================================

const CategoryTreeHeader = ({ headerTitle, headerAction, headerHeight, onHeaderClick, canAddRootCategory }) => {
  if (!onHeaderClick && !headerTitle && !headerAction) return null

  const heightStyles = headerHeight
    ? {
        height: typeof headerHeight === 'number' ? `${headerHeight}px` : headerHeight,
        minHeight: typeof headerHeight === 'number' ? `${headerHeight}px` : headerHeight
      }
    : {}

  const hoverStyles = onHeaderClick
    ? {
        '&:hover': {
          backgroundColor: 'var(--mui-palette-action-hover)'
        }
      }
    : {}

  return (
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
        ...heightStyles,
        ...hoverStyles
      }}
    >
      {headerTitle && (
        <Typography variant='body1Medium' color='text.primary' fontWeight={600}>
          {headerTitle}
        </Typography>
      )}
      <Box onClick={e => e.stopPropagation()}>
        {headerAction && isValidElement(headerAction)
          ? cloneElement(headerAction, { disabled: !canAddRootCategory })
          : headerAction}
      </Box>
    </Box>
  )
}

// ============================================================================
// 컨텐츠 컴포넌트 (리스트 또는 빈 상태)
// ============================================================================

const CategoryTreeContent = ({
  categories,
  selectedCategory,
  openFolders,
  hoveredItem,
  showActionButtons,
  showDepthPrefix,
  categoryCounselorMapping,
  maxDepth,
  onCategorySelect,
  onDeleteCategory,
  onAddCategory,
  onToggleFolder,
  onHover,
  categoryName = '분류'
}) => {
  if (categories.length === 0) {
    return <EmptyState categoryName={categoryName} />
  }

  return (
    <Box sx={{ flex: 1, overflowY: 'auto' }}>
      <List sx={{ p: 0 }}>
        {categories.map(category => (
          <CategoryItem
            key={category?.data?.uuid || category?.data?.id || category.id}
            category={category}
            level={0}
            selectedCategory={selectedCategory}
            openFolders={openFolders}
            hoveredItem={hoveredItem}
            showActionButtons={showActionButtons}
            showDepthPrefix={showDepthPrefix}
            categoryCounselorMapping={categoryCounselorMapping}
            maxDepth={maxDepth}
            onCategorySelect={onCategorySelect}
            onDeleteCategory={onDeleteCategory}
            onAddCategory={onAddCategory}
            onToggleFolder={onToggleFolder}
            onHover={onHover}
          />
        ))}
      </List>
    </Box>
  )
}

// ============================================================================
// 빈 상태 컴포넌트
// ============================================================================

const EmptyState = ({ categoryName = '분류' }) => (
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
    <i
      className='tabler-mood-empty'
      style={{ fontSize: ICON_SIZES.EMPTY_STATE, color: 'var(--mui-palette-text-primary)' }}
    />
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.5 }}>
      <Typography variant='body2' color='text.secondary'>
        등록된 {categoryName} 없습니다.
      </Typography>
      <Typography variant='body2' color='text.secondary'>
        + 버튼을 클릭하여 {categoryName}를 추가하세요.
      </Typography>
    </Box>
  </Box>
)

export default CategoryTreeView
