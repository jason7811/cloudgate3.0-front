'use client'

import { useState, useEffect, useMemo } from 'react'

import Box from '@mui/material/Box'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import TableSortLabel from '@mui/material/TableSortLabel'
import Toolbar from '@mui/material/Toolbar'
import Typography from '@mui/material/Typography'
import Checkbox from '@mui/material/Checkbox'
import IconButton from '@mui/material/IconButton'
import Pagination from '@mui/material/Pagination'
import Select from '@mui/material/Select'
import MenuItem from '@mui/material/MenuItem'
import FormControl from '@mui/material/FormControl'
import { visuallyHidden } from '@mui/utils'
import { Divider } from '@mui/material'
import Button from '@mui/material/Button'

import { NoContentCard } from '@/components/cards/NoContentCard'

import dateFormatters from '@/utils/formatters/dateFormatter'

// * rowsPerPage 로컬 스토리지 키 및 기본값
export const ROWS_PER_PAGE_STORAGE_KEY = 'app.table.rowsPerPage'
export const DEFAULT_ROWS_PER_PAGE = 15

/** 로컬 스토리지에서 rowsPerPage 조회 (없으면 기본값 15) */
export function getStoredRowsPerPage() {
  if (typeof window === 'undefined') return DEFAULT_ROWS_PER_PAGE
  const stored = localStorage.getItem(ROWS_PER_PAGE_STORAGE_KEY)
  const num = parseInt(stored, 10)
  return Number.isNaN(num) ? DEFAULT_ROWS_PER_PAGE : num
}

// * 날짜 포맷팅 헬퍼 함수
function formatDateCell(cellValue, dateLayout = 'vertical', timeFormat = 'HH:mm:ss') {
  if (!cellValue) return '-'

  const { date, time } = dateFormatters.dateTimeToObject(cellValue)

  if (!date) return '-'

  // timeFormat에 따라 시간 포맷팅 (HH:mm 또는 HH:mm:ss)
  let formattedTime = time

  if (time && timeFormat === 'HH:mm') {
    // HH:mm:ss에서 초 부분 제거
    formattedTime = time.substring(0, 5)
  }

  if (dateLayout === 'horizontal') {
    // 한 줄로 표시 (날짜 시간)
    return (
      <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
        <Typography variant='body2' color='text.primary'>
          {date}
        </Typography>
        {formattedTime && (
          <Typography variant='body2' color='text.secondary'>
            {formattedTime}
          </Typography>
        )}
      </Box>
    )
  } else {
    // 세로로 표시 (기본값)
    return (
      <Box sx={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', gap: '2px' }}>
        <Typography variant='body2' color='text.primary'>
          {date}
        </Typography>
        {formattedTime && (
          <Typography variant='body2' color='text.secondary'>
            {formattedTime}
          </Typography>
        )}
      </Box>
    )
  }
}

// * 정렬 비교 함수
function descendingComparator(a, b, orderBy) {
  if (b[orderBy] < a[orderBy]) {
    return -1
  }

  if (b[orderBy] > a[orderBy]) {
    return 1
  }

  return 0
}

// * 정렬 비교 함수 반환
function getComparator(order, orderBy) {
  return order === 'desc'
    ? (a, b) => descendingComparator(a, b, orderBy)
    : (a, b) => -descendingComparator(a, b, orderBy)
}

// * 테이블 툴바 컴포넌트
function EnhancedTableToolbar(props) {
  const { selected, title, rowsPerPage, onRowsPerPageChange, buttonList, onButtonEvent } = props

  return (
    <Toolbar
      disableGutters
      sx={{ paddingTop: '24px', paddingBottom: '24px', paddingLeft: '24px', paddingRight: '24px' }}
    >
      <Typography variant='h5' id='tableTitle' component='div'>
        {title}
      </Typography>
      {/* 버튼 */}
      <Box sx={{ display: 'flex', gap: '10px', marginLeft: 'auto', alignItems: 'center' }}>
        {buttonList &&
          buttonList.map(button => {
            const iconClass =
              button.icon ||
              (button.id === 'deleteRow' ? 'tabler-trash' : button.id === 'addRow' ? 'tabler-plus' : null)

            if (iconClass && button.name) {
              return (
                <Button
                  key={button.id}
                  variant={button.variant || 'outlined'}
                  color={button.color || 'secondary'}
                  startIcon={<i className={iconClass} />}
                  onClick={event => onButtonEvent?.(event, { id: button.id, selected: selected })}
                  disabled={button.useSelNum ? selected.length === 0 : false}
                >
                  {button.name}
                </Button>
              )
            } else {
              if (iconClass) {
                return (
                  <IconButton
                    key={button.id}
                    onClick={event => onButtonEvent?.(event, { id: button.id, selected: selected })}
                    disabled={button.id === 'deleteRow' ? selected.length === 0 : false}
                  >
                    <i className={iconClass} />
                  </IconButton>
                )
              }

              if (button.name) {
                return (
                  <Button
                    key={button.id}
                    variant={button.variant || 'outlined'}
                    color={button.color || 'secondary'}
                    onClick={event => onButtonEvent?.(event, { id: button.id, selected: selected })}
                    disabled={button.useSelNum ? selected.length === 0 : false}
                  >
                    {button.name}
                  </Button>
                )
              }
            }

            return null
          })}
        <FormControl size='small' sx={{ minWidth: 80 }}>
          <Select value={rowsPerPage} onChange={onRowsPerPageChange} displayEmpty sx={{ height: '36px' }}>
            <MenuItem value={15}>15</MenuItem>
            <MenuItem value={20}>20</MenuItem>
            <MenuItem value={25}>25</MenuItem>
            <MenuItem value={100}>100</MenuItem>
          </Select>
        </FormControl>
      </Box>
    </Toolbar>
  )
}

// * 테이블 헤더 컴포넌트
function EnhancedTableHead(props) {
  const { onSelectAllClick, order, orderBy, numSelected, rowCount, onRequestSort, headCells, disabled } = props

  const createSortHandler = property => event => {
    onRequestSort(event, property)
  }

  // 커스텀 정렬 아이콘 컴포넌트
  const CustomSortIcon = props => {
    const { direction } = props

    if (direction === 'desc') {
      return (
        <i
          className='tabler-chevron-down'
          style={{ fontSize: '20px', color: 'var(--mui-palette-text-primary)', marginLeft: '4px' }}
        />
      )
    } else if (direction === 'asc') {
      return (
        <i
          className='tabler-chevron-up'
          style={{ fontSize: '20px', color: 'var(--mui-palette-text-primary)', marginLeft: '4px' }}
        />
      )
    }

    return (
      <i
        className='tabler-chevron-down'
        style={{ fontSize: '20px', color: 'var(--mui-palette-text-primary)', marginLeft: '4px' }}
      />
    )
  }

  return (
    <TableHead height='54px'>
      <TableRow>
        <TableCell padding='checkbox' sx={{ padding: '10px' }}>
          <Checkbox
            color='primary'
            indeterminate={numSelected > 0 && numSelected < rowCount}
            checked={rowCount > 0 && numSelected === rowCount}
            onChange={onSelectAllClick}
            disabled={disabled}
            sx={{ marginLeft: '15px' }}
            inputProps={{
              'aria-label': 'select all'
            }}
          />
        </TableCell>
        {headCells.map(headCell => {
          const isSortable = headCell.sortable === true

          return (
            <TableCell
              key={headCell.id}
              align={headCell.headAlign || headCell.align || 'left'}
              padding={headCell.disablePadding ? 'none' : 'normal'}
              sortDirection={isSortable && orderBy === headCell.id ? order : false}
              sx={{
                typography: 'TableHeader',
                padding: headCell.disablePadding ? 'none' : '10px 16px',
                ...(headCell.width && { width: headCell.width, minWidth: headCell.width, maxWidth: headCell.width }),
                ...(headCell.headMargin && { margin: headCell.headMargin })
              }}
            >
              {isSortable ? (
                <TableSortLabel
                  active={orderBy === headCell.id}
                  direction={orderBy === headCell.id ? order : 'asc'}
                  onClick={createSortHandler(headCell.id)}
                  IconComponent={props => <CustomSortIcon direction={props.direction} />}
                  sx={{
                    justifyContent:
                      (headCell.headAlign || headCell.align || 'left') === 'center'
                        ? 'center'
                        : (headCell.headAlign || headCell.align || 'left') === 'right'
                          ? 'flex-end'
                          : 'flex-start'
                  }}
                >
                  {headCell.label}
                  {orderBy === headCell.id ? (
                    <Box component='span' sx={visuallyHidden}>
                      {order === 'desc' ? 'sorted descending' : 'sorted ascending'}
                    </Box>
                  ) : null}
                </TableSortLabel>
              ) : (
                headCell.label
              )}
            </TableCell>
          )
        })}
      </TableRow>
    </TableHead>
  )
}

// * 최종 컴포넌트
export default function CustomTable({
  title,
  data = [],
  headCells = [],
  onRowClick,
  buttonList,
  onButtonEvent,
  onSelectedChange,
  emptyMessage = '등록된 데이터가 없습니다.',
  disabled = false,
  isActionActive,
  onPageStateChange,
  totalCount,
  /** row 클릭 시 해당 행 배경색 하이라이트 여부 (기본: true) */
  highlightSelectedRow = true,
  /** URL/히스토리 복원 시 테이블 페이지 초기값 (뒤로가기 시 유지용) */
  initialPage,
  /** URL/히스토리 복원 시 페이지당 행 수 초기값 */
  initialRowsPerPage
}) {
  const [order, setOrder] = useState('asc')
  const [orderBy, setOrderBy] = useState(null)
  const [selected, setSelected] = useState([])
  const [internalPage, setInternalPage] = useState(() => {
    const p = Number(initialPage)
    return Number.isFinite(p) && p >= 1 ? p : 1
  })
  const [internalRowsPerPage, setInternalRowsPerPage] = useState(() => {
    const r = Number(initialRowsPerPage)
    return Number.isFinite(r) && r >= 1 ? r : getStoredRowsPerPage()
  })
  const [activeRowId, setActiveRowId] = useState(null)

  // 페이지네이션은 CustomTable 내부에서만 제어. 부모는 onPageStateChange로 필요 시 값만 읽어서 사용
  const effectivePage = internalPage
  const effectiveRowsPerPage = internalRowsPerPage

  // 정렬 가능한 컬럼 ID 배열 생성 (headCells에서 sortable이 true인 것만)
  const sortableColumns = useMemo(() => {
    return headCells.filter(headCell => headCell.sortable === true).map(headCell => headCell.id)
  }, [headCells])

  // 정렬 이벤트 핸들러
  const handleRequestSort = (event, property) => {
    if (!sortableColumns.includes(property)) return

    const isAsc = orderBy === property && order === 'asc'

    setOrder(isAsc ? 'desc' : 'asc')
    setOrderBy(property)
  }

  // 전체 선택 이벤트 핸들러
  const handleSelectAllClick = event => {
    if (event.target.checked) {
      const newSelected = data.map(n => n.id)

      setSelected(newSelected)
      onSelectedChange?.(newSelected)

      return
    }

    setSelected([])
    onSelectedChange?.([])
  }

  // 체크박스 클릭 이벤트 핸들러 (로직 단순화)
  const handleClick = (event, id) => {
    const selectedIndex = selected.indexOf(id)
    let newSelected = []

    if (selectedIndex === -1) {
      newSelected = [...selected, id]
    } else {
      newSelected = selected.filter(selectedId => selectedId !== id)
    }

    console.log('선택된 항목:', newSelected)
    setSelected(newSelected)
    onSelectedChange?.(newSelected)
  }

  // 현재 페이지 변경 (내부 state만 제어, 부모는 onPageStateChange로 필요 시 값만 구독)
  const handleChangePage = (event, value) => {
    setInternalPage(value)
    onPageStateChange?.(value, effectiveRowsPerPage)
  }

  // 페이지당 행 수 변경 (로컬 스토리지 저장 + 내부 state, 부모는 onPageStateChange로 필요 시 값만 구독)
  const handleChangeRowsPerPage = event => {
    const value = parseInt(event.target.value, 10)
    localStorage.setItem(ROWS_PER_PAGE_STORAGE_KEY, String(value))
    setInternalRowsPerPage(value)
    setInternalPage(1)
    onPageStateChange?.(1, value)
  }

  // 모달이 닫히면 (isActionActive가 false가 되면) 하이라이트 해제
  useEffect(() => {
    if (isActionActive === false) {
      setActiveRowId(null)
    }
  }, [isActionActive])

  // 서버 사이드 페이지네이션: totalCount가 있으면 data는 현재 페이지만 담고, totalCount로 총 페이지 계산
  const isServerSide = totalCount !== undefined && totalCount !== null

  // 정렬 및 페이지네이션 적용
  const visibleRows = useMemo(() => {
    if (isServerSide) {
      // 서버 사이드: data가 현재 페이지 데이터이므로 그대로 표시 (정렬만 적용 가능)
      let sortedData = [...data]
      const pinnedItems = sortedData.filter(item => item.isPin === true)
      const unpinnedItems = sortedData.filter(item => !item.isPin || item.isPin === false)
      if (orderBy && sortableColumns.includes(orderBy)) {
        const headCell = headCells.find(hc => hc.id === orderBy)
        const actualSortKey = headCell?.sortKey || orderBy
        unpinnedItems.sort(getComparator(order, actualSortKey))
      }
      return [...pinnedItems, ...unpinnedItems]
    }

    let sortedData = [...data]
    const pinnedItems = sortedData.filter(item => item.isPin === true)
    const unpinnedItems = sortedData.filter(item => !item.isPin || item.isPin === false)

    if (orderBy && sortableColumns.includes(orderBy)) {
      const headCell = headCells.find(hc => hc.id === orderBy)
      const actualSortKey = headCell?.sortKey || orderBy
      unpinnedItems.sort(getComparator(order, actualSortKey))
    }

    const pinnedCount = pinnedItems.length
    const availableRowsPerPage = effectiveRowsPerPage - pinnedCount
    const unpinnedStartIndex = Math.max(0, (effectivePage - 1) * availableRowsPerPage)
    const unpinnedEndIndex = unpinnedStartIndex + availableRowsPerPage
    const unpinnedPageItems = unpinnedItems.slice(unpinnedStartIndex, unpinnedEndIndex)
    return [...pinnedItems, ...unpinnedPageItems]
  }, [data, order, orderBy, effectivePage, effectiveRowsPerPage, headCells, isServerSide])

  // 페이지네이션 계산
  const pinnedCount = useMemo(() => data.filter(item => item.isPin === true).length, [data])
  const unpinnedCount = isServerSide ? totalCount : data.length - pinnedCount
  const availableRowsPerPage = Math.max(1, effectiveRowsPerPage - pinnedCount)
  const totalPages = Math.ceil(unpinnedCount / availableRowsPerPage) || 1

  return (
    <Box sx={{ width: '100%' }}>
      <EnhancedTableToolbar
        selected={selected}
        numSelected={selected.length}
        title={title}
        rowsPerPage={effectiveRowsPerPage}
        onRowsPerPageChange={handleChangeRowsPerPage}
        buttonList={buttonList}
        onButtonEvent={onButtonEvent}
      />
      <Divider />
      <TableContainer>
        <Table
          sx={{
            minWidth: 750,
            tableLayout: 'fixed',
            '& .MuiTableCell-root': {
              padding: '9px !important'
            }
          }}
          aria-labelledby='tableTitle'
          size='medium'
        >
          {headCells.length > 0 && (
            <EnhancedTableHead
              numSelected={selected.length}
              order={order}
              orderBy={orderBy}
              onSelectAllClick={handleSelectAllClick}
              onRequestSort={handleRequestSort}
              rowCount={data.length}
              headCells={headCells}
              disabled={disabled}
            />
          )}
          {visibleRows.length === 0 && headCells.length > 0 ? (
            <TableBody>
              <TableRow>
                <TableCell colSpan={headCells.length + 1} sx={{ padding: '0 !important', border: 'none' }}>
                  <NoContentCard message={emptyMessage} sx={{ boxShadow: 'none' }} fullWidth />
                </TableCell>
              </TableRow>
            </TableBody>
          ) : (
            <TableBody>
              {visibleRows.map((row, index) => {
                const isItemSelected = selected.includes(row.id)
                const labelId = `enhanced-table-checkbox-${index}`

                return (
                  <TableRow
                    hover
                    role='checkbox'
                    aria-checked={isItemSelected}
                    tabIndex={-1}
                    key={row.id}
                    sx={{
                      cursor: onRowClick ? 'pointer' : undefined,
                      ...(highlightSelectedRow && activeRowId === row.id && {
                        backgroundColor: 'primary.lightOpacity'
                      })
                    }}
                    onClick={event => {
                      // 체크박스 클릭 시에는 행 클릭 이벤트 발생하지 않도록
                      if (event.target.type !== 'checkbox' && !event.target.closest('input[type="checkbox"]')) {
                        if (highlightSelectedRow) setActiveRowId(row.id)
                        onRowClick?.(row)
                      }
                    }}
                  >
                    <TableCell padding='checkbox'>
                      <Checkbox
                        color='primary'
                        onClick={event => handleClick(event, row.id)}
                        checked={isItemSelected}
                        disabled={disabled}
                        sx={{ marginLeft: '15px' }}
                        inputProps={{
                          'aria-labelledby': labelId
                        }}
                      />
                    </TableCell>
                    {headCells.map((headCell, cellIndex) => {
                      const cellValue = row[headCell.id]

                      // render 함수가 있으면 우선 사용
                      let cellContent

                      if (headCell.render) {
                        cellContent = headCell.render(cellValue, row)
                      }

                      // type = date 인 경우 날짜 포맷팅
                      else if (headCell.type === 'date') {
                        cellContent = formatDateCell(cellValue, headCell.dateLayout, headCell.timeFormat)
                      } else {
                        cellContent = cellValue
                      }

                      const isFirstCell = cellIndex === 0
                      const isPin = !!row.isPin
                      const showPinnedIcon = headCell.showPinnedIcon === 'true'

                      return (
                        <TableCell
                          key={headCell.id}
                          component={isFirstCell ? 'th' : 'td'}
                          id={isFirstCell ? labelId : undefined}
                          scope={isFirstCell ? 'row' : undefined}
                          align={headCell.cellAlign || headCell.align || 'left'}
                          padding={headCell.disablePadding ? 'none' : 'normal'}
                          sx={{
                            typography: 'body2',
                            color: 'text.primary',
                            ...(headCell.width && {
                              width: headCell.width,
                              minWidth: headCell.width,
                              maxWidth: headCell.width
                            }),
                            ...(headCell.cellMargin && { margin: headCell.cellMargin })
                          }}
                        >
                          {showPinnedIcon && isPin ? (
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <i className='tabler-pin' style={{ fontSize: '20px' }} />
                              {cellContent}
                            </Box>
                          ) : (
                            cellContent
                          )}
                        </TableCell>
                      )
                    })}
                  </TableRow>
                )
              })}
            </TableBody>
          )}
        </Table>
      </TableContainer>
      {visibleRows.length > 0 && (
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', px: 6, py: 4 }}>
          {(data.length > 0 || (isServerSide && totalCount > 0)) && (
            <Typography variant='body1' color='text.disabled'>
              총 {isServerSide ? totalCount : data.length}건
            </Typography>
          )}
          {totalPages > 1 && (
            <Pagination
              count={totalPages}
              page={effectivePage}
              onChange={handleChangePage}
              variant='tonal'
              shape='rounded'
              size='small'
              color='primary'
              showFirstButton
              showLastButton
            />
          )}
        </Box>
      )}
    </Box>
  )
}
