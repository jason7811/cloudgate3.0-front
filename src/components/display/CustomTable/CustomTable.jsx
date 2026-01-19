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
import { NoContentCard } from '@/components/cards/NoContentCard'
import Button from '@mui/material/Button'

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
                  variant='outlined'
                  color='secondary'
                  size='small'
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
                    variant='outlined'
                    color='secondary'
                    size='small'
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
        {/* <IconButton onClick={onDeleteClick} disabled={numSelected === 0 || !onDeleteClick} title='삭제'>
          <i className='tabler-trash' />
        </IconButton>
        <IconButton onClick={onAddClick} disabled={!onAddClick} title='추가'>
          <i className='tabler-plus' />
        </IconButton>
        {useSampleDownload && (
          <Button variant='tonal' color='success' onClick={onSampleDownloadClick}>
            액셀 다운로드
          </Button>
        )} */}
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
  // onAddClick,
  // onDeleteClick,
  emptyMessage = '등록된 데이터가 없습니다.',
  useSampleDownload = false,
  onSampleDownloadClick,
  disabled = false,
  isActionActive
}) {
  const [order, setOrder] = useState('asc')
  const [orderBy, setOrderBy] = useState(null)
  const [selected, setSelected] = useState([])
  const [page, setPage] = useState(1)
  const [rowsPerPage, setRowsPerPage] = useState(15)
  const [activeRowId, setActiveRowId] = useState(null)

  // 정렬 가능한 컬럼 ID 배열 생성 (headCells에서 sortable이 true인 것만)
  const sortableColumns = useMemo(() => {
    return headCells.filter(headCell => headCell.sortable === true).map(headCell => headCell.id)
  }, [headCells])

  const handleRequestSort = (event, property) => {
    if (!sortableColumns.includes(property)) return

    const isAsc = orderBy === property && order === 'asc'
    setOrder(isAsc ? 'desc' : 'asc')
    setOrderBy(property)
  }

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

  const handleClick = (event, id) => {
    const selectedIndex = selected.indexOf(id)
    let newSelected = []

    if (selectedIndex === -1) {
      newSelected = newSelected.concat(selected, id)
    } else if (selectedIndex === 0) {
      newSelected = newSelected.concat(selected.slice(1))
    } else if (selectedIndex === selected.length - 1) {
      newSelected = newSelected.concat(selected.slice(0, -1))
    } else if (selectedIndex > 0) {
      newSelected = newSelected.concat(selected.slice(0, selectedIndex), selected.slice(selectedIndex + 1))
    }
    console.log('선택된 항목:', newSelected)
    setSelected(newSelected)
    onSelectedChange?.(newSelected)
  }

  const handleChangePage = (event, value) => {
    setPage(value)
  }

  const handleChangeRowsPerPage = event => {
    setRowsPerPage(parseInt(event.target.value, 10))
    setPage(1)
  }

  // 모달이 닫히면 (isActionActive가 false가 되면) 하이라이트 해제
  useEffect(() => {
    if (isActionActive === false) {
      setActiveRowId(null)
    }
  }, [isActionActive])

  // 정렬 및 페이지네이션 적용
  const visibleRows = useMemo(() => {
    let sortedData = [...data]

    // isPinned이 true인 항목들을 먼저 분리 (정렬 제외)
    const pinnedItems = sortedData.filter(item => item.isPinned === true)
    const unpinnedItems = sortedData.filter(item => !item.isPinned || item.isPinned === false)

    // 일반 항목들만 정렬 적용 (고정된 항목은 정렬 제외)
    if (orderBy && sortableColumns.includes(orderBy)) {
      // headCell에서 sortKey가 있으면 그것을 사용, 없으면 orderBy 사용
      const headCell = headCells.find(hc => hc.id === orderBy)
      const actualSortKey = headCell?.sortKey || orderBy
      unpinnedItems.sort(getComparator(order, actualSortKey))
    }

    // 고정된 항목들은 항상 포함하고, 일반 항목들만 페이지네이션 적용
    const pinnedCount = pinnedItems.length
    const availableRowsPerPage = rowsPerPage - pinnedCount // 고정된 항목을 제외한 사용 가능한 행 수

    // 일반 항목들에 대한 페이지네이션 계산
    const unpinnedStartIndex = Math.max(0, (page - 1) * availableRowsPerPage)
    const unpinnedEndIndex = unpinnedStartIndex + availableRowsPerPage
    const unpinnedPageItems = unpinnedItems.slice(unpinnedStartIndex, unpinnedEndIndex)

    // 고정된 항목 + 해당 페이지의 일반 항목들
    return [...pinnedItems, ...unpinnedPageItems]
  }, [data, order, orderBy, page, rowsPerPage, headCells])

  // 페이지네이션 계산 (고정된 항목을 제외한 일반 항목들만 계산)
  const pinnedCount = useMemo(() => data.filter(item => item.isPinned === true).length, [data])
  const unpinnedCount = data.length - pinnedCount
  const availableRowsPerPage = Math.max(1, rowsPerPage - pinnedCount)
  const totalPages = Math.ceil(unpinnedCount / availableRowsPerPage) || 1

  return (
    <Box sx={{ width: '100%' }}>
      <EnhancedTableToolbar
        selected={selected}
        numSelected={selected.length}
        title={title}
        rowsPerPage={rowsPerPage}
        onRowsPerPageChange={handleChangeRowsPerPage}
        buttonList={buttonList}
        onButtonEvent={onButtonEvent}
        // onAddClick={onAddClick}
        // onDeleteClick={onDeleteClick}
        useSampleDownload={useSampleDownload}
        onSampleDownloadClick={onSampleDownloadClick}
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
                  <NoContentCard message={emptyMessage} sx={{ boxShadow: 'none' }} />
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
                      cursor: 'pointer',
                      ...(activeRowId === row.id && {
                        backgroundColor: 'primary.lightOpacity'
                      })
                    }}
                    onClick={event => {
                      // 체크박스 클릭 시에는 행 클릭 이벤트 발생하지 않도록
                      if (event.target.type !== 'checkbox' && !event.target.closest('input[type="checkbox"]')) {
                        setActiveRowId(row.id)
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
                      const cellContent = headCell.render ? headCell.render(cellValue, row) : cellValue
                      const isFirstCell = cellIndex === 0
                      const isPinned = row.isPinned === true
                      const showPinnedIcon = headCell.showPinnedIcon === true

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
                          {showPinnedIcon && isPinned ? (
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
          {data.length > 0 && (
            <Typography variant='body1' color='text.disabled'>
              총 {data.length}
            </Typography>
          )}
          {totalPages > 1 && (
            <Pagination
              count={totalPages}
              page={page}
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
