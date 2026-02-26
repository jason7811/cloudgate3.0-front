'use client'

import { useState, useEffect, useMemo, useRef, useCallback } from 'react'

import { Box, Typography } from '@mui/material'
import Grid from '@mui/material/Grid2'
import Card from '@mui/material/Card'
import TabPanel from '@mui/lab/TabPanel'
import TabContext from '@mui/lab/TabContext'
import InputAdornment from '@mui/material/InputAdornment'
import Button from '@mui/material/Button'

import { SelectTwc } from '@/components/forms/SelectTwc'
import CustomTextField from '@/@core/components/mui/TextField'
import AppReactDatepicker from '@/components/inputs/DatePicker/AppReactDatepicker'

import {
  SEARCH_FILTER_OPTIONS,
  FILTER_MENU_OPTIONS,
  useLeftMenuController
} from '@/app/(dashboard)/consultation-desk/chat/_components/shared'
import { StatusTabBox, LeftMenuHeader, FilterMenuCustom, ChatCard } from './ui'

/** 정사각형 아이콘 버튼 (검색/필터/날짜 등 액션용) */
const CustomIconButton = ({ color = 'secondary', variant = 'outlined', size = 'small', onClick, icon }) => (
  <Button
    color={color}
    variant={variant}
    size={size}
    onClick={onClick}
    sx={{ minWidth: '30px', width: '30px', height: '30px', p: 0, borderRadius: '6px' }}
  >
    <i className={icon} style={{ fontSize: '20px' }} />
  </Button>
)

const LeftMenu = ({
  selectedChatRoomId,
  optimisticChatStartRoomId,
  onOptimisticChatStartApplied,
  onSelectChatRoom,
  closedChatRoomId,
  onClosedChatRoomHandled,
  onChatRoomClosedFromCard,
  onChatRoomHoldToggledFromCard,
  onOpenTransferDialog,
  holdToggleEvent,
  onHoldToggleHandled,
  takeOverPayload,
  onTakeOverHandled
}) => {
  const {
    mapChatToListItem,
    getRoomId,
    socketBeforeAgentByChatRoomId,
    performSearch,
    formatDateToYYYYMMDD,
    brandSelectValue,
    chatListByStatus,
    newMessageStatus,
    statusTabValue,
    searchFilterSelectValue,
    searchValue,
    startDateRange,
    endDateRange,
    isDatePickerOpen,
    datePickerRef,
    filterMenuAnchorEl,
    isFilterMenuOpen,
    filterSelectValue,
    loadingByStatus,
    errorByStatus,
    hasMoreByStatus,
    loadingMoreByStatus,
    filteredChatList,
    statusTabList,
    allTabSearchResult,
    searchInputRef,
    setStatusTabValue,
    setIsDatePickerOpen,
    handleSelectChange,
    handleRefreshButtonClick,
    handleSearchKeyDown,
    handleOnChangeRange,
    handleFilterMenuToggle,
    handleChatCardClick,
    handleLoadMore
  } = useLeftMenuController({
    optimisticChatStartRoomId,
    closedChatRoomId,
    holdToggleEvent,
    onClosedChatRoomHandled,
    onHoldToggleHandled,
    takeOverPayload,
    onTakeOverHandled
  })

  // optimisticChatStartRoomId 클리어는 ChatSection에서 처리하지만, LeftMenu는 prop을 받아 유지(동작 동일)
  void onOptimisticChatStartApplied

  // (동시 상태 처리 로직은 useLeftMenuController로 이동)

  return (
    <Card sx={{ width: '360px', height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <Grid container sx={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
        <Grid size={12} sx={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
          <Box sx={{ flexShrink: 0 }}>
            <LeftMenuHeader
              brandSelectValue={brandSelectValue}
              onBrandSelectChange={data => handleSelectChange('brand', data)}
              onActionButtonClick={handleRefreshButtonClick}
            />
          </Box>
          <Box sx={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0, overflow: 'hidden' }}>
            <TabContext value={statusTabValue}>
              <Box
                borderBottom={1}
                borderColor='divider'
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  alignItems: 'center',
                  px: '12px',
                  gap: '10px',
                  overflow: 'visible',
                  paddingTop: '6px',
                  flexShrink: 0,
                  ...(statusTabValue !== 'all' && { paddingBottom: '10px' })
                }}
              >
                <Box sx={{ width: '100%', overflow: 'visible' }}>
                  <StatusTabBox tabList={statusTabList} activeTab={statusTabValue} onChange={setStatusTabValue} />
                </Box>
                <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                  <Box
                    sx={{
                      width: '100%',
                      display: 'flex',
                      flexDirection: 'row',
                      justifyContent: 'center',
                      alignItems: 'center',
                      gap: '5px'
                    }}
                  >
                    <Box
                      sx={{
                        flexShrink: 0,
                        '& .MuiInputBase-root': { height: '30px', minHeight: '30px', width: '110px' }
                      }}
                    >
                      <SelectTwc
                        listData={{
                          id: 'select',
                          data: SEARCH_FILTER_OPTIONS
                        }}
                        value={searchFilterSelectValue}
                        callbackData={data => handleSelectChange('searchFilter', data)}
                      />
                    </Box>
                    <Box
                      sx={{
                        flex: 1,
                        minWidth: 0,
                        '& .MuiInputBase-root': { height: '30px', minHeight: '30px' },
                        '& .MuiInputBase-inputAdornedStart': {
                          paddingInlineStart: '8px !important'
                        }
                      }}
                    >
                      <CustomTextField
                        inputRef={searchInputRef}
                        placeholder='검색어 입력'
                        onKeyDown={handleSearchKeyDown}
                        fullWidth
                        InputProps={{
                          startAdornment: (
                            <InputAdornment position='start'>
                              <i className='tabler-search' style={{ color: 'var(--mui-palette-text-secondary)' }} />
                            </InputAdornment>
                          )
                        }}
                      />
                    </Box>
                    <CustomIconButton
                      color='secondary'
                      variant='outlined'
                      size='small'
                      onClick={handleRefreshButtonClick}
                      icon='tabler-refresh'
                    />
                  </Box>
                  {/* 날짜 선택기 영역 - 전체 탭일 때만 표시 */}
                  {statusTabValue === 'all' && (
                    <>
                      {isDatePickerOpen && (
                        <Box
                          sx={{
                            display: 'flex',
                            flexDirection: 'row',
                            alignItems: 'center',
                            gap: '5px',
                            pt: '5px',
                            flexShrink: 0,
                            width: '100%',
                            '& .MuiInputBase-root': { height: '30px', minHeight: '30px' }
                          }}
                        >
                          <Box sx={{ flex: 1, minWidth: 0, width: '100%' }}>
                            <AppReactDatepicker
                              ref={datePickerRef}
                              selectsRange
                              monthsShown={2}
                              endDate={endDateRange}
                              selected={startDateRange}
                              startDate={startDateRange}
                              shouldCloseOnSelect={true}
                              id='date-range-picker-months'
                              onChange={handleOnChangeRange}
                              dateFormat='yyyy-MM-dd'
                              customInput={
                                <CustomTextField
                                  fullWidth
                                  placeholder='검색 기간'
                                  value={
                                    startDateRange && endDateRange
                                      ? `${formatDateToYYYYMMDD(startDateRange)} ~ ${formatDateToYYYYMMDD(endDateRange)}`
                                      : ''
                                  }
                                />
                              }
                            />
                          </Box>
                          <CustomIconButton
                            icon='tabler-calendar'
                            onClick={() => {
                              // react-datepicker의 내부 input 요소를 클릭하여 날짜 선택기 열기
                              if (datePickerRef.current) {
                                const input = datePickerRef.current.input
                                if (input) {
                                  input.click()
                                }
                              }
                            }}
                          />
                          <CustomIconButton icon='tabler-filter' onClick={e => handleFilterMenuToggle(e, 'open')} />
                          <FilterMenuCustom
                            listData={{
                              id: 'filter',
                              data: FILTER_MENU_OPTIONS
                            }}
                            value={filterSelectValue}
                            useAll={true}
                            anchorEl={filterMenuAnchorEl}
                            open={isFilterMenuOpen}
                            onClose={() => handleFilterMenuToggle(null, 'close')}
                            callbackData={data => handleSelectChange('filter', data)}
                          />
                        </Box>
                      )}
                      {/* 토글 버튼 */}
                      <Box
                        sx={{
                          display: 'flex',
                          justifyContent: 'center',
                          alignItems: 'center',
                          height: '30px',
                          width: '100%',
                          cursor: 'pointer'
                        }}
                        onClick={() => setIsDatePickerOpen(!isDatePickerOpen)}
                      >
                        <i
                          className={isDatePickerOpen ? 'tabler-chevron-up' : 'tabler-chevron-down'}
                          style={{ fontSize: '20px', color: 'var(--mui-palette-text-secondary)' }}
                        />
                      </Box>
                    </>
                  )}
                </Box>
              </Box>
              <Box sx={{ flex: 1, minHeight: 0, overflow: 'hidden' }}>
                {statusTabList.map(tab => {
                  const isActiveTab = tab.value === statusTabValue
                  const tabLoading = loadingByStatus[tab.value]
                  const tabError = errorByStatus[tab.value]
                  const listForTab = isActiveTab
                    ? filteredChatList
                    : searchValue?.trim()
                      ? performSearch(chatListByStatus[tab.value] ?? [], searchFilterSelectValue, searchValue)
                      : (chatListByStatus[tab.value] ?? [])
                  return (
                    <TabPanel
                      key={tab.value}
                      value={tab.value}
                      sx={{
                        height: '100%',
                        overflowY: 'auto',
                        p: 0,
                        '&[hidden]': {
                          display: 'none'
                        }
                      }}
                    >
                      {' '}
                      {tab.value === 'all' && searchValue?.trim() && (
                        <Box sx={{ pl: 6, pt: '14px' }}>
                          <Typography variant='h6' color='text.primary'>
                            검색 결과 (
                            <span style={{ color: 'var(--mui-palette-primary-main)' }}>
                              {allTabSearchResult?.total ?? 0}
                            </span>
                            )
                          </Typography>
                        </Box>
                      )}
                      <Box sx={{ display: 'flex', flexDirection: 'column', py: '10px', px: '12px' }}>
                        {tabLoading ? (
                          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 4 }}>
                            <Typography variant='body2' color='text.secondary'>
                              로딩 중...
                            </Typography>
                          </Box>
                        ) : tabError ? (
                          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 4 }}>
                            <Typography variant='body2' color='error'>
                              목록을 불러오지 못했습니다.
                            </Typography>
                          </Box>
                        ) : (
                          <>
                            {listForTab.map((chat, index) => {
                              const roomId = getRoomId(chat)
                              const socketBeforeAgent =
                                roomId != null ? socketBeforeAgentByChatRoomId[String(roomId)] : undefined
                              const chatWithSocketBeforeAgent =
                                socketBeforeAgent != null ? { ...chat, beforeAgent: socketBeforeAgent } : chat
                              const chatListItem = mapChatToListItem(chatWithSocketBeforeAgent)
                              const updatedChatListItem = {
                                ...chatListItem,
                                hasNewMessage: newMessageStatus[chatListItem.id] === true
                              }
                              return (
                                <ChatCard
                                  key={`${tab.value}-${chatListItem.id}-${index}`}
                                  data={updatedChatListItem}
                                  currentTab={tab.value}
                                  isSelected={
                                    selectedChatRoomId != null && String(selectedChatRoomId) === String(chatListItem.id)
                                  }
                                  onClick={() => {
                                    handleChatCardClick(chatListItem.id)
                                    onSelectChatRoom?.(chatListItem.id, tab.value)
                                  }}
                                  onChatRoomClosed={onChatRoomClosedFromCard}
                                  onHoldToggled={onChatRoomHoldToggledFromCard}
                                  onOpenTransferDialog={onOpenTransferDialog}
                                />
                              )
                            })}
                            {hasMoreByStatus[tab.value] && listForTab.length > 0 && (
                              <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
                                <Button
                                  variant='outlined'
                                  color='secondary'
                                  size='small'
                                  disabled={loadingMoreByStatus[tab.value]}
                                  onClick={() => handleLoadMore(tab.value)}
                                >
                                  {loadingMoreByStatus[tab.value] ? '로딩 중...' : '더보기'}
                                </Button>
                              </Box>
                            )}
                          </>
                        )}
                      </Box>
                    </TabPanel>
                  )
                })}
              </Box>
            </TabContext>
          </Box>
        </Grid>
      </Grid>
    </Card>
  )
}

export default LeftMenu
