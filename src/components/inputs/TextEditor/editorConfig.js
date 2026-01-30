import { StarterKit } from '@tiptap/starter-kit'
import { Underline } from '@tiptap/extension-underline'
import { Placeholder } from '@tiptap/extension-placeholder'
import { TextAlign } from '@tiptap/extension-text-align'
import OrderedList from '@tiptap/extension-ordered-list'
import BulletList from '@tiptap/extension-bullet-list'
import ListItem from '@tiptap/extension-list-item'
import Image from '@tiptap/extension-image'
import Link from '@tiptap/extension-link'

// Link 설정 상수
const DISALLOWED_PROTOCOLS = ['ftp', 'file', 'mailto']
const ALLOWED_PROTOCOLS = ['http', 'https']
const DISALLOWED_DOMAINS = ['example-phishing.com', 'malicious-site.net']
const DISALLOWED_AUTOLINK_DOMAINS = ['example-no-autolink.com', 'another-no-autolink.com']

// URL 유효성 검사
const isAllowedUri = (url, ctx) => {
  try {
    const parsedUrl = url.includes(':') ? new URL(url) : new URL(`${ctx.defaultProtocol}://${url}`)

    if (!ctx.defaultValidate(parsedUrl.href)) return false

    const protocol = parsedUrl.protocol.replace(':', '')

    if (DISALLOWED_PROTOCOLS.includes(protocol)) return false

    const allowedProtocols = ctx.protocols.map(p => (typeof p === 'string' ? p : p.scheme))

    if (!allowedProtocols.includes(protocol)) return false

    const domain = parsedUrl.hostname

    if (DISALLOWED_DOMAINS.includes(domain)) return false

    return true
  } catch {
    return false
  }
}

// 자동 링크 검사
const shouldAutoLink = url => {
  try {
    const parsedUrl = url.includes(':') ? new URL(url) : new URL(`https://${url}`)
    const domain = parsedUrl.hostname

    return !DISALLOWED_AUTOLINK_DOMAINS.includes(domain)
  } catch {
    return false
  }
}

// 에디터 확장 설정
export const editorExtensions = [
  StarterKit.configure({
    orderedList: false,
    bulletList: false,
    listItem: false,
    underline: false,
    link: false
  }),
  Placeholder.configure({
    placeholder: '내용을 입력하세요.'
  }),
  TextAlign.configure({
    types: ['heading', 'paragraph']
  }),
  Underline,
  OrderedList,
  BulletList,
  ListItem,
  Image,
  Link.configure({
    openOnClick: false,
    autolink: true,
    defaultProtocol: 'https',
    protocols: ALLOWED_PROTOCOLS,
    isAllowedUri,
    shouldAutoLink
  })
]
