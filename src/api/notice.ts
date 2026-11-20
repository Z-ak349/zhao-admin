import request from '@/utils/request'

export interface NoticeRow {
  id: number
  title: string
  type: 1 | 2
  status: 0 | 1
  author: string
  views: number
  content: string
  createTime: string
}

export function getNoticeList(params: {
  page: number
  size: number
  keyword?: string
  type?: number | ''
  status?: number | ''
}) {
  return request<{ list: NoticeRow[]; total: number }>({
    url: '/noticeList',
    method: 'get',
    params,
  })
}
