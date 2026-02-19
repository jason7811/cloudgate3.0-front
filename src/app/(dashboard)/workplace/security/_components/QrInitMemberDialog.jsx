import React, { useEffect, useState, useMemo } from 'react'

import Dialog from '@mui/material/Dialog'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import InputAdornment from '@mui/material/InputAdornment'
import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import ListItemButton from '@mui/material/ListItemButton'
import ListItemText from '@mui/material/ListItemText'
import Radio from '@mui/material/Radio'
import CircularProgress from '@mui/material/CircularProgress'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import CustomDialogTitle from '@/components/dialog/BaseDialog/CustomDialogTitle'
import NoContentCard from '@/components/cards/NoContentCard'
import workplaceApi from '@/api/workplaceApi'

/**
 * QrInitMemberDialog (moved under workplace security components)
 * Props:
 * - open: boolean
 * - onClose: () => void
 * - workplaceId: string | number
 * - onSuccess: ({ accountId, account }) => void  (optional) called after successful reset
 */
export default function QrInitMemberDialog({ open, onClose, workplaceId, onSuccess }) {
  const [loading, setLoading] = useState(false)
  const [accounts, setAccounts] = useState([])
  const [search, setSearch] = useState('')
  const [selectedId, setSelectedId] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!open) return
    const load = async () => {
      if (!workplaceId) return
      setLoading(true)
      try {
        // include isQrInitialization=true as a query param per API requirement
        const res = await workplaceApi.securityManagement().getQRAccountList({
          workplaceId,
          sendData: { isQrInitialization: true }
        })
        const payload = res?.data?.data ?? res?.data ?? res ?? []
        let list = []
        if (Array.isArray(payload)) list = payload
        else if (Array.isArray(payload?.list)) list = payload.list
        else if (Array.isArray(payload?.accounts)) list = payload.accounts
        else if (Array.isArray(payload?.content)) list = payload.content
        else if (payload?.items && Array.isArray(payload.items)) list = payload.items
        else list = []

        console.log('Fetched QR init accounts ->', list)
        setAccounts(list)
        // Do not auto-select the first member. Selection must be explicit by the user
        // so the 초기화 button remains disabled until a member is chosen.
        setSelectedId(null)
      } catch (e) {
        setAccounts([])
      } finally {
        setLoading(false)
      }
    }

    // reset transient UI state when opened
    setSearch('')
    setSelectedId(null)

    load()
  }, [open, workplaceId])

  const filtered = useMemo(() => {
    if (!search) return accounts
    const q = search.trim().toLowerCase()
    return accounts.filter(acc => {
      const name = (acc.name || acc.fullName || acc.displayName || acc.username || acc.loginId || acc.email || '')
        .toString()
        .toLowerCase()
      return name.includes(q)
    })
  }, [accounts, search])

  const handleConfirm = async () => {
    if (!selectedId) return
    setSubmitting(true)
    try {
      await workplaceApi.securityManagement().patchQRReset({ accountId: selectedId })
      if (onSuccess) {
        const selected = accounts.find(a => (a.id ?? a.accountId) === selectedId) ?? null
        onSuccess({ accountId: selectedId, account: selected })
      }
      onClose()
    } catch (e) {
      onClose()
    } finally {
      setSubmitting(false)
    }
  }

  const handleClose = () => {
    // reset transient UI state when dialog is closed via Cancel or backdrop
    setSearch('')
    setSelectedId(null)
    onClose && onClose()
  }

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth={false}
      PaperProps={{ sx: { width: 600, height: 518, display: 'flex', flexDirection: 'column' } }}
    >
      <CustomDialogTitle title='QR 초기화 멤버 설정' />
      <DialogContent
        sx={{
          px: 6,
          pb: 4,
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          flex: 1,
          overflow: 'hidden'
        }}
      >
        <Box sx={{ mb: 2 }}>
          <Typography variant='body1' sx={{ color: 'text.secondary' }}>
            멤버를 찾아 초기화 설정해주세요.
          </Typography>
        </Box>

        <Typography
          variant='subtitle2'
          sx={{ color: 'text.primary', fontWeight: 600, mt: 3, mb: 3, textAlign: 'left' }}
        >
          멤버 검색
        </Typography>

        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', mb: 3 }}>
          <TextField
            fullWidth
            size='small'
            placeholder='멤버 이름을 입력하세요.'
            value={search}
            onChange={e => setSearch(e.target.value)}
            InputProps={{
              'aria-label': 'qr-member-search',
              startAdornment: (
                <InputAdornment position='start'>
                  <i className='tabler-search' style={{ color: 'var(--mui-palette-text-secondary)' }} />
                </InputAdornment>
              )
            }}
          />
          {loading && <CircularProgress size={20} />}
        </Box>

        <Typography
          variant='subtitle2'
          sx={{ color: 'text.primary', fontWeight: 600, mt: 3, mb: 3, textAlign: 'left' }}
        >
          초기화 멤버 선택
        </Typography>

        <Box
          sx={{
            border: 1,
            borderColor: 'customColors.inputBorder',
            borderRadius: '6px',
            width: '100%',
            minWidth: 0,
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            p: 1
          }}
        >
          {filtered.length === 0 && !loading ? (
            <Box sx={{ flex: 1, minHeight: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <NoContentCard message='검색 결과가 없습니다.' fullWidth shadow={false} />
            </Box>
          ) : (
            <List sx={{ overflow: 'auto', flex: 1, minHeight: 0 }}>
              {filtered.map(acc => {
                const id = acc.id ?? acc.accountId ?? acc.userId ?? null
                const name =
                  acc.name ?? acc.fullName ?? acc.displayName ?? acc.username ?? acc.loginId ?? acc.email ?? ''
                const account = acc.loginId ?? acc.username ?? acc.accountId ?? acc.userId ?? ''
                const primaryText = account ? `${name} (${account})` : name
                return (
                  <ListItem key={id} disablePadding sx={{ height: '36px' }}>
                    <ListItemButton
                      onClick={() => setSelectedId(id)}
                      sx={{ height: '100%', px: 1, display: 'flex', alignItems: 'center' }}
                    >
                      <Radio size='small' checked={selectedId === id} value={id} sx={{ mr: 1 }} />
                      <ListItemText primary={primaryText} primaryTypographyProps={{ variant: 'body2', noWrap: true }} />
                    </ListItemButton>
                  </ListItem>
                )
              })}
            </List>
          )}
        </Box>
      </DialogContent>
      <DialogActions sx={{ justifyContent: 'center', px: 6, pb: 4, textAlign: 'center' }}>
        <Button onClick={handleClose} color='inherit'>
          취소
        </Button>
        <Button onClick={handleConfirm} variant='contained' color='primary' disabled={selectedId == null || submitting}>
          초기화
        </Button>
      </DialogActions>
    </Dialog>
  )
}
