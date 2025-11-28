import * as React from 'react'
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

function descendingComparator(a, b, orderBy) {
  if (b[orderBy] < a[orderBy]) {
    return -1
  }
  if (b[orderBy] > a[orderBy]) {
    return 1
  }
  return 0
}

function getComparator(order, orderBy) {
  return order === 'desc'
    ? (a, b) => descendingComparator(a, b, orderBy)
    : (a, b) => -descendingComparator(a, b, orderBy)
}

function EnhancedTableHead(props) {
  const { onSelectAllClick, order, orderBy, numSelected, rowCount, onRequestSort, headCells, sortableColumns } = props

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
            sx={{ marginLeft: '15px' }}
            inputProps={{
              'aria-label': 'select all'
            }}
          />
        </TableCell>
        {headCells.map(headCell => {
          const isSortable = sortableColumns && sortableColumns.includes(headCell.id)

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

function EnhancedTableToolbar(props) {
  const { numSelected, title, rowsPerPage, onRowsPerPageChange } = props

  return (
    <Toolbar
      disableGutters
      sx={{ paddingTop: '24px', paddingBottom: '24px', paddingLeft: '24px', paddingRight: '24px' }}
    >
      <Typography variant='h5' id='tableTitle' component='div'>
        {title}
      </Typography>

      <Box sx={{ display: 'flex', gap: 1, marginLeft: 'auto', alignItems: 'center' }}>
        <IconButton>
          <i className='tabler-trash' />
        </IconButton>
        <IconButton>
          <i className='tabler-plus' />
        </IconButton>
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

export default function CustomTable({ title, data = [], headCells = [], sortableColumns = [], renderCell = null }) {
  const [order, setOrder] = React.useState('asc')
  const [orderBy, setOrderBy] = React.useState(null)
  const [selected, setSelected] = React.useState([])
  const [page, setPage] = React.useState(1)
  const [rowsPerPage, setRowsPerPage] = React.useState(15)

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
      return
    }
    setSelected([])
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
    setSelected(newSelected)
  }

  const handleChangePage = (event, value) => {
    setPage(value)
  }

  const handleChangeRowsPerPage = event => {
    setRowsPerPage(parseInt(event.target.value, 10))
    setPage(1)
  }

  // 페이지네이션 계산
  const totalPages = Math.ceil(data.length / rowsPerPage)
  const startIndex = (page - 1) * rowsPerPage
  const endIndex = startIndex + rowsPerPage

  // 정렬 및 페이지네이션 적용
  const visibleRows = React.useMemo(() => {
    let sortedData = [...data]

    // 정렬 적용
    if (orderBy && sortableColumns.includes(orderBy)) {
      sortedData = sortedData.sort(getComparator(order, orderBy))
    }

    // 페이지네이션 적용
    return sortedData.slice(startIndex, endIndex)
  }, [data, order, orderBy, startIndex, endIndex, sortableColumns])

  return (
    <Box sx={{ width: '100%' }}>
      <EnhancedTableToolbar
        numSelected={selected.length}
        title={title}
        rowsPerPage={rowsPerPage}
        onRowsPerPageChange={handleChangeRowsPerPage}
      />
      <Divider />
      <TableContainer>
        <Table
          sx={{
            minWidth: 750,
            tableLayout: 'fixed',
            '& .MuiTableCell-root': {
              padding: '2px !important'
            }
          }}
          aria-labelledby='tableTitle'
          size='medium'
        >
          <EnhancedTableHead
            numSelected={selected.length}
            order={order}
            orderBy={orderBy}
            onSelectAllClick={handleSelectAllClick}
            onRequestSort={handleRequestSort}
            rowCount={data.length}
            headCells={headCells}
            sortableColumns={sortableColumns}
          />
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
                  sx={{ cursor: 'pointer' }}
                >
                  <TableCell padding='checkbox'>
                    <Checkbox
                      color='primary'
                      onClick={event => handleClick(event, row.id)}
                      checked={isItemSelected}
                      sx={{ marginLeft: '15px' }}
                      inputProps={{
                        'aria-labelledby': labelId
                      }}
                    />
                  </TableCell>
                  {headCells.map(headCell => {
                    const cellValue = row[headCell.id]
                    const cellContent = headCell.render ? headCell.render(cellValue, row) : cellValue

                    return (
                      <TableCell
                        key={headCell.id}
                        component={headCell.id === headCells[0]?.id ? 'th' : 'td'}
                        id={headCell.id === headCells[0]?.id ? labelId : undefined}
                        scope={headCell.id === headCells[0]?.id ? 'row' : undefined}
                        align={headCell.cellAlign || headCell.align || 'left'}
                        padding={headCell.disablePadding ? 'none' : 'normal'}
                        sx={{
                          typography: 'body2',
                          ...(headCell.width && {
                            width: headCell.width,
                            minWidth: headCell.width,
                            maxWidth: headCell.width
                          }),
                          ...(headCell.cellMargin && { margin: headCell.cellMargin })
                        }}
                      >
                        {cellContent}
                      </TableCell>
                    )
                  })}
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </TableContainer>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', px: 6, py: 4 }}>
        <Typography variant='body1' color='text.disabled'>
          총 {data.length}
        </Typography>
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
    </Box>
  )
}
